import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import { verifyTransporter } from './config/email.js';
import authRoutes from './routes/authRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import ContactMessage from './models/ContactMessage.js';
import { errorHandler } from './middleware/errorHandler.js';
import { autoSeedIfEmpty } from './utils/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env reliably whether placed in /server/.env or project root /.env
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

let isSeeded = false;
let dbInitError = null;

// Spec-compliant CORS supporting CLIENT_URL (http://localhost:5173) and local dev hosts
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        process.env.NODE_ENV !== 'production'
      ) {
        return callback(null, true);
      }
      return callback(new Error('CORS policy: Origin not allowed'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Static folder for uploaded photographs
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

// Health Check Endpoint (always responsive even while DB connects/seeds)
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    status: 'healthy',
    platform: 'CivicLens API',
    version: '2.0.0',
    db: dbState,
    seeded: isSeeded,
    dbError: dbInitError,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Contact Us Form Submission API (persists to MongoDB)
app.post('/api/contact', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your name, email, and message.'
      });
    }

    const referenceId = `INQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    await ContactMessage.create({
      referenceId,
      name: name.trim(),
      email: email.trim(),
      subject: subject?.trim() || 'General Inquiry',
      message: message.trim()
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been saved. Thank you for contacting CivicLens.',
      referenceId
    });
  } catch (error) {
    next(error);
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Catch-all 404 for undefined API endpoints
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' not found.`
  });
});

// Global Error Handler
app.use(errorHandler);

// Start HTTP listener immediately so PORT 5000 never refuses connections while DB initializes
const startServer = () => {
  app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`  CIVICLENS REST API Server running on port ${PORT}`);
    console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`  Health Check: http://localhost:${PORT}/api/health`);
    console.log('====================================================');
  });

  (async () => {
    try {
      await connectDB();
      await verifyTransporter();
      await autoSeedIfEmpty();
      isSeeded = true;
      dbInitError = null;
    } catch (error) {
      dbInitError = error.message;
      console.error(`Database initialization warning: ${error.message}`);
    }
  })();
};

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server.js') || process.argv[1].endsWith('server'));
if (isDirectRun) {
  startServer();
}

export default app;
