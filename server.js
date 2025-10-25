const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {
  console.log("🟢 New user connected");

  socket.on("joinRoom", ({ username, room }) => {
    socket.join(room);
    socket.username = username;
    socket.room = room;

    console.log(`${username} joined room: ${room}`);

    // Notify others in the room
    socket.to(room).emit("user joined", username);
  });

  socket.on("chat message", (data) => {
    io.to(data.room).emit("chat message", {
      username: data.username,
      message: data.message,
    });
  });

  socket.on("disconnect", () => {
    if (socket.username && socket.room) {
      console.log(`${socket.username} left room: ${socket.room}`);
      io.to(socket.room).emit("user left", socket.username);
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
