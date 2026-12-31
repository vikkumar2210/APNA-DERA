import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { CONFIG } from './config.js';
import { setupSocketServer } from './socket.js';
import { attachNotificationEmitter } from './services/notificationService.js';
import authRoutes, { } from './routes/authRoutes.js';
import savedRoutes from './routes/savedRoutes.js';
import chatRoutes, { attachChatSocket } from './routes/chatRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();
  const httpServer = http.createServer(app);
  const io = setupSocketServer(httpServer);

  attachNotificationEmitter(io);
  attachChatSocket(io);

  app.use(helmet());
  app.use(
    cors({
      origin: CONFIG.clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Health & Provider Status (never exposes secrets)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'APNA DERA API (Step 05)',
      database: CONFIG.mongoUriConfigured ? 'mongodb-configured' : 'local-json-dev-store',
      otpProviders: {
        email: CONFIG.hasEmailOtpProvider,
        sms: CONFIG.hasSmsOtpProvider,
      },
      socketIo: true,
    });
  });

  app.use('/api/public', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/saved-rooms', savedRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);

  // 404 handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized error handler
  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    return res.status(status).json({
      error: CONFIG.isProduction && status === 500
        ? 'Internal server error.'
        : err.message || 'Internal server error.',
    });
  });

  return { app, httpServer, io };
}

// Start server when executed directly
const isDirectRun = process.argv[1] && process.argv[1].endsWith('index.js');
if (isDirectRun) {
  const { httpServer } = createApp();
  httpServer.listen(CONFIG.port, '127.0.0.1', () => {
    console.log(`APNA DERA Step 04 API listening on http://127.0.0.1:${CONFIG.port}`);
    if (!CONFIG.hasEmailOtpProvider && !CONFIG.hasSmsOtpProvider) {
      console.log('Notice: SMTP/SMS OTP providers are not configured. OTP delivery will honestly report unconfigured.');
    }
  });
}
