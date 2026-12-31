import crypto from 'node:crypto';
import { getDb, persistDb } from '../store/db.js';

let socketEmitter = null;

export function attachNotificationEmitter(io) {
  socketEmitter = io;
}

export function createNotification({ userId, type, title, message, link = '' }) {
  const db = getDb();
  const notification = {
    id: crypto.randomUUID(),
    userId,
    type,
    title,
    message,
    link,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(notification);
  persistDb();

  if (socketEmitter) {
    socketEmitter.to(`user:${userId}`).emit('notification:new', notification);
  }
  return notification;
}
