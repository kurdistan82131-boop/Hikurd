const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

let globalPosts = [];

// Health Check Endpoints
app.get('/', (req, res) => {
  res.status(200).send("24/7 Node Server is Active and Running!");
});

app.get('/ping', (req, res) => {
  res.status(200).send("PONG!");
});

// Social Media REST API
app.get('/api/posts', (req, res) => {
  res.json(globalPosts);
});

app.post('/api/posts', (req, res) => {
  const { author, text } = req.body;
  if (!text) return res.status(400).json({ error: "Text is required!" });

  const newPost = {
    id: 'post_' + Date.now(),
    author: author || 'User',
    text: text,
    likes: 0,
    time: new Date().toLocaleTimeString()
  };

  globalPosts.unshift(newPost);
  io.emit('new_global_post', newPost);
  res.json({ success: true, post: newPost });
});

// Realtime Game & Chat (Socket.io)
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('send_chat', (data) => {
    io.emit('receive_chat', data);
  });

  socket.on('player_move', (data) => {
    socket.broadcast.emit('remote_player_move', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

process.on('uncaughtException', (err) => {
  console.error('Handled exception:', err);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});