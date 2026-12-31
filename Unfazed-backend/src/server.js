require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const connectDB = require("./config/db");
const { initChatSocket } = require("./sockets/chatSocket");

const PORT = process.env.PORT || 5000;

connectDB();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

initChatSocket(io);

server.listen(PORT, () => {
  console.log(`Unfazed API + Socket.io running on port ${PORT}`);
});
