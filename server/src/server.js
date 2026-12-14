import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase, getDbStatus } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';
import { getAiReadiness } from './ai/geminiClassifier.js';
import { processUpcomingBookingReminders } from './services/intelligenceService.js';
import { gzipCompressionMiddleware, telemetryMiddleware } from './middleware/telemetryMiddleware.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import intelligenceRoutes from './routes/intelligenceRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const allowedOrigins = env.clientUrl
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      const isVercel = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleanOrigin);
      const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanOrigin);
      if (env.nodeEnv !== 'production' || allowedOrigins.includes(cleanOrigin) || isVercel || isLocal) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${cleanOrigin}`));
    },
    credentials: true
  })
);
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(telemetryMiddleware);
app.use(gzipCompressionMiddleware);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' }
});

const aiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many AI classification requests. Please pause briefly.' }
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'CampusCare AI API',
      database: getDbStatus(),
      ai: getAiReadiness(),
      timestamp: new Date().toISOString()
    },
    message: 'System healthy'
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/intelligence', intelligenceRoutes);
app.use('/api/analytics', analyticsRoutes);

const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use(errorHandler);

async function bootstrap() {
  await connectDatabase();
  await seedDatabase();

  // Check upcoming resource slot reminders (30 min, 15 min, 5 min) every 30 seconds
  const reminderTimer = setInterval(() => {
    processUpcomingBookingReminders().catch((err) => {
      console.warn('Reminder scheduler error:', err.message);
    });
  }, 30000);
  reminderTimer.unref();

  const server = app.listen(env.port, () => {
    console.log(`CampusCare AI server (PID ${process.pid}) running on http://localhost:${env.port}`);
  });

  const gracefulShutdown = async (signal) => {
    console.log(`[Server] Received ${signal}. Closing HTTP server and DB connections...`);
    clearInterval(reminderTimer);
    server.close(async () => {
      await disconnectDatabase().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('Failed to start CampusCare AI server:', err);
  process.exit(1);
});
