import { Server } from 'socket.io';
import { CONFIG } from './config.js';
import { getDb } from './store/db.js';
import { verifyAccessToken } from './utils/security.js';

export function setupSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: CONFIG.clientOrigin,
      credentials: true,
    },
  });

  // Authenticate every socket handshake via JWT access token
  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      String(socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const payload = verifyAccessToken(token);
      socket.userId = payload.sub;
      socket.userRole = payload.role;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    // Private user room for real-time notifications
    socket.join(`user:${socket.userId}`);

    socket.on('chat:join', ({ conversationId } = {}) => {
      if (!conversationId) return;
      const db = getDb();
      const conv = db.conversations.find((c) => c.id === conversationId);
      if (!conv || !conv.participantIds.includes(socket.userId)) {
        socket.emit('chat:error', { error: 'Not authorized to join this conversation.' });
        return;
      }
      socket.join(`conv:${conversationId}`);
    });

    socket.on('chat:leave', ({ conversationId } = {}) => {
      if (conversationId) {
        socket.leave(`conv:${conversationId}`);
      }
    });
  });

  return io;
}
