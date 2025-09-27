// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = 5000;
app.use(express.json());
app.use(express.static(__dirname));

let tasks = [];
let nextId = 1;

// Get all tasks
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

// Add new task
app.post("/tasks", (req, res) => {
  const { title, description, deadline } = req.body;
  if (!title || !description || !deadline) {
    return res.status(400).json({ error: "All fields required" });
  }

  const task = { id: nextId++, title, description, deadline, status: "Pending" };
  tasks.push(task);

  io.emit("tasks updated", tasks); // update all clients
  res.status(201).json(task);
});

// Update task (complete or edit)
app.put("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: "Task not found" });

  tasks[index] = { ...tasks[index], ...req.body };
  io.emit("tasks updated", tasks);
  res.json(tasks[index]);
});

// Delete task
app.delete("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  tasks = tasks.filter(t => t.id !== id);
  io.emit("tasks updated", tasks);
  res.json({ success: true });
});

// Socket.io
io.on("connection", socket => {
  console.log("Client connected");
  socket.emit("tasks updated", tasks);
});

server.listen(3000, () => console.log("Server running at http://localhost:3000"));
