import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import logRoutes from './routes/logRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Load env configurations
dotenv.config();

const app = express();

// CORS Settings
app.use(cors({
  origin: process.env.CLIENT_URL || true, // Allow production Vercel URL or dynamically reflect origin for dev/VS Code
  credentials: true
}));

// Request Logger
app.use((req, res, next) => {
  console.log(`[INCOMING] ${req.method} ${req.url}`);
  next();
});

// Body Parsers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Core API endpoints
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/activities', activityRoutes);

// Base sanity check
app.get('/api', (req, res) => {
  res.json({ success: true, message: 'InternTrack Pro API is fully operational.' });
});

// Handling Errors
app.use(notFound);
app.use(errorHandler);

export default app;
