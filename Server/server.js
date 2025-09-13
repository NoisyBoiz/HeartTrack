const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config(); // Load biến môi trường từ file .env

const auth = require("./routers/auth.routers.js");
const user = require("./routers/users.routers.js");
const health = require("./routers/healths.routers.js");

const { handlePostHealth } = require("./controllers/health.controllers.js");
const { getProfile } = require("./controllers/user.controllers.js");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/auth", auth);
app.use("/user", user);
app.use("/health", health);

const { spawn } = require("child_process");
const { error } = require("console");

function predictHeartRisk(data) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn("python", ["predict.py", ...data]);

    pythonProcess.stdout.on("data", (data) => {
      try {
        const result = JSON.parse(data.toString());
        resolve(result);
      } catch (error) {
        reject(error);
      }
    });

    pythonProcess.stderr.on("data", (data) => {
      reject(data.toString());
    });

    pythonProcess.on("error", (error) => {
      reject(error);
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        reject(`Process exited with code ${code}`);
      }
    });
  });
}

const server = http.createServer(app);
const io = socketIo(server, { 
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });

  socket.on("listen", (_id) => {
    socket.join(_id);
    console.log(`${socket.id} joined room for: ${_id}`);
  });

  socket.on("sendHealths", async (data) => {
    console.log(`📩 Healths received: ${data.id} ${data.hr} ${data.spo2}`);
    if (await handlePostHealth(data.id, data.hr, data.spo2)) {
      const profile = await getProfile(data.id);

      if(!profile) {
        io.to(data.id).emit("healths", {heartRate: data.hr, spo2: data.spo2, predict: null});
        return;
      }

      if(!profile.dob || !profile.weight || !profile.height || !profile.gender) {
        io.to(data.id).emit("healths", {heartRate: data.hr, spo2: data.spo2, predict: "Vui lòng cập nhật thông tin cá nhân để dự đoán"});
        return;
      }

      age = profile.dob ? new Date().getFullYear() - new Date(profile.dob).getFullYear() : 0,
      BMI = Math.round(profile.weight / ((profile.height / 100) ** 2) * 100)/100,
      sex = profile.gender ? 1 : 0,
      smoke = profile.smoke ? 1 : 0,
      alcohol =  profile.alcohol ? 1 : 0,
      heartRate = data.hr,
      spo2 = data.spo2

      predictHeartRisk([age, sex, BMI, smoke, alcohol, heartRate, spo2])
      .then((resuls) => {
        console.log("Dự đoán:", resuls.predict);
        io.to(data.id).emit("healths", {heartRate: data.hr, spo2: data.spo2, predict: resuls.predict})
      })
      .catch((error) => {
        console.error("❌ Lỗi:", error);
        io.to(data.id).emit("healths", {heartRate: data.hr, spo2: data.spo2, predict: null})
      });


      // const inputData = {
      //   age: age,
      //   BMI: BMI,
      //   sex: sex,
      //   smoke: smoke,
      //   alcohol: alcohol,
      //   heartRate: heartRate,
      //   spo2: spo2,
      // };
      // axios.post("http://localhost:5000/predict", inputData)
      // .then((response) => {
      //   let predict = response.data.prediction
      //   io.to(data.id).emit("healths", {heartRate: data.hr, spo2: data.spo2, predict: predict});
      // })
      // .catch((error) => {
      //   console.error("❌ Lỗi:", error.message);
      // });
    }
  });
});

const dbURI = process.env.MONGODB_URI || "mongodb://localhost:27017/embedded";
mongoose
  .connect(dbURI)
  .then(() => {
    console.log("✅ Successfully connected to MongoDB");
  })
  .catch((error) => {
    console.error("❌ MongoDB connection error:", error.message);
  });

const PORT = process.env.SERVER_PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
