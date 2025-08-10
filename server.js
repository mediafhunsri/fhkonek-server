const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-room", (roomId, userId) => {
    socket.join(roomId);
    socket.to(roomId).emit("user-connected", userId);

    socket.on("signal", (data) => {
      io.to(data.to).emit("signal", {
        from: socket.id,
        signal: data.signal
      });
    });

    socket.on("message", (message) => {
      io.to(roomId).emit("message", { user: socket.id, text: message });
    });

    socket.on("disconnect", () => {
      socket.to(roomId).emit("user-disconnected", userId);
      console.log("User disconnected:", socket.id);
    });
  });
});

app.get("/", (req, res) => {
  res.send("FH Konek Signalling Server Running");
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
