#include <Adafruit_ST7789.h>
#include <Wire.h>
#include <XPT2046_Touchscreen.h>
#include <WiFi.h>
#include <SocketIoClient.h>
#include "MAX30100_PulseOximeter.h"

#define TFT_CS 5
#define TFT_RST 2
#define TFT_DC 4
#define WIDTH 320
#define HEIGHT 240
#define bgColor 0x0000
#define textColor 0xFFFF
#define red 0xF800

#define WIFI_SSID "YourNetworkSSID"
#define WIFI_PASSWORD "YourNetworkPassword"
#define SERVER_IP "192.168.1.100"
#define SERVER_PORT 5000
#define USER_ID "67e04c6557e62022e1793ff9"

// --- HeartSensor Class ---
class HeartSensor {
public:
    PulseOximeter pox;
    static const int AVG_WINDOW = 10;
    float hrBuffer[AVG_WINDOW];
    uint8_t spo2Buffer[AVG_WINDOW];
    int bufferIndex = 0;
    int zeroCount = 0;
    float hr = 0;
    uint8_t spo2 = 0;
    bool update = false;
    unsigned long lastReport = 0;
    portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;

    HeartSensor() {}

    bool begin() {
        return pox.begin();
    }

    void setLedCurrent(uint8_t curr) {
        pox.setIRLedCurrent(curr);
    }

    void setOnBeatDetected(void (*callback)()) {
        pox.setOnBeatDetectedCallback(callback);
    }

    void initAvgBuffer(float hrVal, uint8_t spo2Val) {
        for (int i = 0; i < AVG_WINDOW; i++) {
            hrBuffer[i] = hrVal;
            spo2Buffer[i] = spo2Val;
        }
    }

    float getAvg(float* arr, int len) {
        float sum = 0;
        for (int i = 0; i < len; i++) sum += arr[i];
        return sum / len;
    }

    uint8_t getAvgUint8(uint8_t* arr, int len) {
        int sum = 0;
        for (int i = 0; i < len; i++) sum += arr[i];
        return sum / len;
    }

    void updateSensor() {
        pox.update();
        if (millis() - lastReport > 500) {
            lastReport = millis();
            float rawHr = pox.getHeartRate();
            uint8_t rawSpO2 = pox.getSpO2();
            portENTER_CRITICAL(&mux);
            if (rawHr > 40 && rawHr < 180 && rawSpO2 > 70 && rawSpO2 <= 100) {
                zeroCount = 0;
                hrBuffer[bufferIndex] = rawHr;
                spo2Buffer[bufferIndex] = rawSpO2;
                bufferIndex = (bufferIndex + 1) % AVG_WINDOW;
                hr = getAvg(hrBuffer, AVG_WINDOW);
                spo2 = getAvgUint8(spo2Buffer, AVG_WINDOW);
                update = true;
            } else {
                if (zeroCount < 2) {
                    zeroCount++;
                } else {
                    bufferIndex = 0;
                    hr = 0;
                    spo2 = 0;
                    update = true;
                }
            }
            portEXIT_CRITICAL(&mux);
        }
    }
};

// --- Display Class ---
class Display {
public:
    Adafruit_ST7789 tft;
    int width, height;
    float prevHr = -1;
    uint8_t prevSpo2 = 255;

    Display(int cs, int dc, int rst, int w, int h) : tft(cs, dc, rst), width(w), height(h) {}

    void begin() {
        tft.init(height, width);
        tft.invertDisplay(false);
        tft.setRotation(1);
        tft.setTextSize(2);
        tft.fillRect(0, 0, width, height, bgColor);
        tft.setTextColor(textColor);
    }

    void showInit() {
        tft.setCursor(0, 70);
        tft.print("Heart Rate: ");
        tft.setCursor(0, 140);
        tft.print("SpO2: ");
    }

    void update(float hr, uint8_t spo2) {
        if (hr != prevHr) {
            tft.fillRect(160, 70, 160, 30, bgColor);
            tft.setCursor(160, 70);
            tft.print(hr);
            prevHr = hr;
        }
        if (spo2 != prevSpo2) {
            tft.fillRect(160, 140, 160, 30, bgColor);
            tft.setCursor(160, 140);
            tft.print(spo2);
            prevSpo2 = spo2;
        }
    }
};

// --- Network Class ---
class Network {
public:
    SocketIoClient socketIO;
    String userId;
    const char* ssid;
    const char* password;
    const char* serverAddress;
    uint16_t serverPort;
    unsigned long lastSend = 0;

    Network(const char* ssid, const char* password, const char* serverAddress, uint16_t port, String userId)
        : ssid(ssid), password(password), serverAddress(serverAddress), serverPort(port), userId(userId) {}

    void begin() {
        WiFi.begin(ssid, password);
        while (WiFi.status() != WL_CONNECTED) {
            delay(1000);
        }
        socketIO.begin(serverAddress, serverPort);
        socketIO.on("message", [](const char* payload, size_t length) {
            Serial.print("Data received: ");
            Serial.write((uint8_t*)payload, length);
            Serial.println();
        });
    }

    void sendHealth(float hr, uint8_t spo2) {
        if (millis() - lastSend > 2000) {
            lastSend = millis();
            if (hr > 40 && spo2 > 70) {
                char buffer[128];
                snprintf(buffer, sizeof(buffer), "{\"id\":\"%s\",\"hr\":%.2f,\"spo2\":%d}", userId.c_str(), hr, spo2);
                socketIO.emit("sendHealths", buffer);
            }
        }
    }

    void loop() {
        socketIO.loop();
    }
};

// --- Global Instances ---
HeartSensor heartSensor;
Display display(TFT_CS, TFT_DC, TFT_RST, WIDTH, HEIGHT);
Network network(WIFI_SSID, WIFI_PASSWORD, SERVER_IP, SERVER_PORT, USER_ID);

void onBeatDetected() {
  Serial.println("Nhịp tim được phát hiện!");
}

void max30100Task(void *parameter) {
    while (1) {
        heartSensor.updateSensor();
        vTaskDelay(50 / portTICK_PERIOD_MS);
    }
}

void setup() {
    Serial.begin(115200);
    display.begin();
    display.showInit();
    network.begin();

    if (!heartSensor.begin()) {
        display.tft.setTextColor(red);
        display.tft.setCursor(0, 0);
        display.tft.print("Cannot find MAX30100 sensor!");
        delay(5000);
        ESP.restart();
    }
    heartSensor.setLedCurrent(MAX30100_LED_CURR_46_8MA);
    heartSensor.setOnBeatDetected(onBeatDetected);
    heartSensor.initAvgBuffer(75, 97);

    xTaskCreatePinnedToCore(
        max30100Task,
        "MAX30100_Task",
        4096,
        NULL,
        5,
        NULL,
        1
    );
}

void loop() {
    network.loop();
    if (heartSensor.update) {
        display.update(heartSensor.hr, heartSensor.spo2);
        network.sendHealth(heartSensor.hr, heartSensor.spo2);
        heartSensor.update = false;
    }
}