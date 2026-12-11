const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.get("/", (req, res) => {
  res.send("DUELIX SERVER ONLINE");
});

const rooms = {};

io.on("connection", (socket) => {
  socket.on("createRoom", () => {
    let code;
    do {
      code = Math.floor(1000 + Math.random() * 9000).toString();
    } while (rooms[code]);

    rooms[code] = [socket.id];
    socket.join(code);
    socket.emit("roomCreated", code);
  });

  socket.on("joinRoom", (code) => {
    if (!rooms[code] || rooms[code].length >= 2) {
      socket.emit("roomError", "Комната недоступна");
      return;
    }

    rooms[code].push(socket.id);
    socket.join(code);
    io.to(code).emit("playerJoined");
  });

  socket.on("disconnect", () => {
    for (const code in rooms) {
      rooms[code] = rooms[code].filter(id => id !== socket.id);
      if (rooms[code].length === 0) delete rooms[code];
    }
  });
});

server.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("DUELIX SERVER STARTED");
});