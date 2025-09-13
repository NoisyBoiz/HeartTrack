# ECG Heart Rate Monitoring System

## 🩺 Overview
This project is an **IoT-based heart rate monitoring system** that enables real-time ECG signal acquisition, processing, and visualization.  
It consists of three main components:
1. **ECG (ESP32 Firmware)** – Written in **C++**, responsible for collecting ECG data from sensors and sending it to the server via WiFi.
2. **Mobile Application** – Built with **React Native**, provides an intuitive interface for users to monitor heart activity and receive alerts.
3. **Backend Server** – Developed in **Node.js**, handles data storage, processing, and communication between ESP32 devices and the mobile app.

## 📂 Project Structure
```
├── ECG/                        # Firmware code for ESP32 (C++)
│   ├── include/                # Header files
│   ├── lib/                    # Libraries
│   ├── src/                    # Main C++ source code
│   ├── .vscode/                # VSCode configuration
│   └── platformio.ini          # PlatformIO configuration file
│
├── Mobile/                     # Mobile application (React Native)
│   ├── app/                    # Main app logic
│   ├── assets/                 # Images, fonts, etc.
│   ├── components/             # Reusable UI components
│   ├── constants/              # Global constants
│   ├── container/              # Screen containers
│   ├── hooks/                  # Custom React hooks
│   ├── scripts/                # Utility scripts
│   ├── app.json
│   ├── CONST.tsx
│   └── tsconfig.json
│
├── Server/                     # Backend server (Node.js)
│   ├── controllers/            # Business logic for APIs
│   ├── models/                 # Database models
│   ├── routers/                # API routes
│   ├── utils/                  # Utility functions
│   ├── .env                    # Environment variables
│   ├── heart_model.pkl         # Model for heart analysis
│   └── package.json
```

## ✨ Features
### **1. ESP32 Firmware (ECG)**
- Real-time ECG signal acquisition from sensors.
- WiFi connectivity to send data to the backend.
- Efficient and low-power implementation using **C++** and **PlatformIO**.

### **2. Mobile Application**
- Live ECG visualization and heart rate monitoring.
- User-friendly interface built with **React Native**.
- Notifications and alerts for abnormal heart activity.
- Cross-platform support: Android & iOS.

### **3. Backend Server**
- REST API for device ↔ mobile app communication.
- Stores ECG data securely in a database.
- Integrates a **Machine Learning model** (`heart_model.pkl`) to predict potential heart issues.
- Scalable and modular architecture with Express.js.

---

## 🛠 Tech Stack
| Layer          | Technology |
|----------------|------------|
| **Firmware**   | C++, PlatformIO, ESP32 |
| **Mobile App** | React Native, TypeScript |
| **Backend**    | Node.js, Express.js |
| **Database**   | MongoDB |
| **ML Model**   | Python (trained model exported to `.pkl`) |
| **Protocols**  | HTTP, WebSocket (real-time communication) |

## 🚀 Getting Started

### **1. Prerequisites**
Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18+)
- [React Native CLI](https://reactnative.dev/docs/environment-setup)
- [PlatformIO](https://platformio.org/) for ESP32 development
- [MongoDB](https://www.mongodb.com/)
- Python (for machine learning model if you need to retrain)

---

### **2. Clone the Repository**
```
git clone https://github.com/NoisyBoiz/HeartTrack.git
cd HeartTrack
```

---

### **3. Setup the ESP32**

#### **3.1. Hardware Setup**

Below are the wiring connections for ESP32 with the TFT-ST7789 display and MAX30100 heart rate sensor.

**a. ESP32 ↔ TFT-ST7789**

| ESP32 Pin | TFT-ST7789 Pin |
|-----------|----------------|
| VCC       | VCC            |
| GND       | GND            |
| D5        | CS             |
| D2        | RESET          |
| D4        | DC             |
| D23       | SDI (MOSI)     |
| D18       | SCK (CLK)      |
| VCC       | LED (Backlight)|

> **Note:**  
> - `LED` pin of TFT should be connected to `VCC` through a current limiting resistor (e.g., 100Ω) to protect the backlight.  
> - Use 3.3V for the display as ESP32 logic level is 3.3V.


**b. ESP32 ↔ MAX30100**

| ESP32 Pin | MAX30100 Pin |
|-----------|--------------|
| VCC       | VIN          |
| GND       | GND          |
| D22 (SCL) | SCL          |
| D21 (SDA) | SDA          |

> **Note:**
> - MAX30100 uses **I2C communication**, make sure to use **pull-up resistors (4.7kΩ - 10kΩ)** on SCL and SDA lines if the module doesn’t already include them.  
> - Power the MAX30100 module with **3.3V** to avoid damaging the sensor.

**Below is the wiring diagram for ESP32 connections.**

<p align="center">
  <img src="./Images/wiring.png" alt="Wiring Diagram" width="300">
</p>

---
#### **3.1. Firmware Setup**

Open the ECG/ folder with PlatformIO in VSCode.

Configure WiFi credentials in src/main.cpp:

```
#define WIFI_SSID "YourNetworkSSID"
#define WIFI_PASSWORD "YourNetworkPassword"
#define SERVER_IP "192.168.1.100"
#define SERVER_PORT 5000
#define USER_ID "67e04c6557e62022e1793ff9"
```

Upload code to the ESP32

---

### **4. Setup the Backend (Server)**
```
cd Server
npm install
```
Create a .env file in the Server/ folder:
```
SERVER_PORT=5000
JWT_SECRET=YourJWTKey
MONGODB_URI=YourDBURI
```

Start the server:
```
npm run dev
```

---

### **5. Setup the Mobile App**
```
cd Mobile
npm install
```

Create a .env file in the Mobile/ folder: 
```
SERVER_URL=http://192.168.1.1:5000
```

Run the app:
```
npm run android   # For Android
npm run ios       # For iOS
```

Make sure the backend server is running before starting the mobile app.
