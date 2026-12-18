
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import connectDB from './config/db.js';

import adminAuthRouter from './routes/admin.auth.route.js';
import feedbackRouter from './routes/feedback.route.js';
import adminRouter from './routes/admin.route.js';

import { errorHandler, notFound } from './middleware/error.middleware.js'

const app = express();
const PORT = process.env.PORT || 8080;

// CORS configuration
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

// Global middleware
app.use(express.json());

// Base route
app.get('/', (req, res) => {
  res.json({ msg: 'Welcome to Our Server. OK' });
});

// Post for user feedback 
app.use('/api/feedback', feedbackRouter);

// Post api for user auth 
app.use('/api/auth', adminAuthRouter);


app.use('/api/admin', adminRouter);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
