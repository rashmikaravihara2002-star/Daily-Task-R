import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import taskRoutes from './routes/taskRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect Database (Async)
await connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Routes
app.use('/api/tasks', taskRoutes);

// Root Health Check Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Task Manager API is running smoothly'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong on the server',
    error: err.message
  });
});

app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`Server started successfully!`);
  console.log(`Local address: http://localhost:${PORT}`);
  console.log(`Tasks API:     http://localhost:${PORT}/api/tasks`);
  console.log(`======================================================\n`);
});
