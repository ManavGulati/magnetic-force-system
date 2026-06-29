const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.post("/data", (req, res) => {
  console.log("Data received:", req.body);

  // Send to frontend
  io.emit("sensorData", req.body);

  res.send("OK");
});

server.listen(5000, "0.0.0.0", () => {
  console.log("Server running on port 5000");
});