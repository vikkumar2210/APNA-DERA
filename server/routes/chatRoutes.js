import crypto from 'node:crypto';
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { chatMessageLimiter } from '../middleware/rateLimiters.js';
import { findPublicRoomById, getDb, persistDb } from '../store/db.js';
import { createNotification } from '../services/notificationService.js';

const router = express.Router();

let ioRef = null;
export function attachChatSocket(io) {
  ioRef = io;
}

function enrichConversation(conv, currentUserId, db) {
  const msgs = db.messages.filter((m) => m.conversationId === conv.id);
  const unreadCount = msgs.filter(
    (m) => m.receiverId === currentUserId && m.status !== 'read'
  ).length;
  const otherUserId = conv.participantIds.find((id) => id !== currentUserId) || conv.ownerId;
  const otherUser = db.users.find((u) => u.id === otherUserId);

  return {
    ...conv,
    unreadCount,
    otherPartyName: otherUser ? otherUser.name : 'Room Owner (Demo Listing)',
  };
}

// GET /api/chat/conversations — strictly scoped to authenticated participant
router.get('/conversations', requireAuth, (req, res) => {
  const db = getDb();
  const list = db.conversations
    .filter((c) => c.participantIds.includes(req.user.id))
    .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt))
    .map((c) => enrichConversation(c, req.user.id, db));
  return res.json({ conversations: list });
});

// POST /api/chat/conversations — open/create conversation for an Approved room listing
router.post('/conversations', requireAuth, (req, res) => {
  const roomId = String(req.body?.roomId || '').trim();
  const room = findPublicRoomById(roomId);
  if (!room) {
    return res.status(404).json({ error: 'Approved room listing not found.' });
  }

  const db = getDb();
  const ownerId = room.ownerId;
  const seekerId = req.user.id;

  if (ownerId === seekerId) {
    return res.status(400).json({ error: 'You cannot start a chat with yourself.' });
  }

  let conv = db.conversations.find(
    (c) => c.roomId === roomId && c.seekerId === seekerId && c.ownerId === ownerId
  );

  if (!conv) {
    const now = new Date().toISOString();
    conv = {
      id: crypto.randomUUID(),
      roomId: room.id,
      roomTitle: room.title,
      roomLocality: room.locality,
      seekerId,
      ownerId,
      participantIds: [seekerId, ownerId],
      lastMessagePreview: '',
      lastMessageAt: now,
      createdAt: now,
    };
    db.conversations.push(conv);
    persistDb();

    createNotification({
      userId: ownerId,
      type: 'ENQUIRY',
      title: 'New Room Enquiry',
      message: `${req.user.name} started an enquiry for "${room.title}".`,
      link: `/chat/${conv.id}`,
    });
  }

  return res.status(201).json({
    conversation: enrichConversation(conv, req.user.id, db),
  });
});

// GET /api/chat/conversations/:id/messages — participant authorization enforced
router.get('/conversations/:id/messages', requireAuth, (req, res) => {
  const db = getDb();
  const conv = db.conversations.find((c) => c.id === req.params.id);
  if (!conv) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }
  if (!conv.participantIds.includes(req.user.id)) {
    return res.status(403).json({ error: 'Forbidden: you are not a participant in this conversation.' });
  }

  const messages = db.messages
    .filter((m) => m.conversationId === conv.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return res.json({
    conversation: enrichConversation(conv, req.user.id, db),
    messages,
  });
});

// POST /api/chat/conversations/:id/messages — rate-limited & participant-checked
router.post('/conversations/:id/messages', requireAuth, chatMessageLimiter, (req, res) => {
  const body = String(req.body?.body || '').trim();
  if (!body) {
    return res.status(400).json({ error: 'Message text cannot be empty.' });
  }
  if (body.length > 2000) {
    return res.status(400).json({ error: 'Message exceeds 2,000 character limit.' });
  }

  const db = getDb();
  const conv = db.conversations.find((c) => c.id === req.params.id);
  if (!conv) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }
  if (!conv.participantIds.includes(req.user.id)) {
    return res.status(403).json({ error: 'Forbidden: you cannot send messages in this conversation.' });
  }

  const receiverId = conv.participantIds.find((id) => id !== req.user.id);
  const now = new Date().toISOString();
  const message = {
    id: crypto.randomUUID(),
    conversationId: conv.id,
    senderId: req.user.id,
    receiverId,
    body,
    status: 'sent',
    readAt: null,
    createdAt: now,
  };

  db.messages.push(message);
  conv.lastMessagePreview = body.slice(0, 120);
  conv.lastMessageAt = now;
  persistDb();

  if (ioRef) {
    ioRef.to(`conv:${conv.id}`).emit('chat:message', message);
  }

  createNotification({
    userId: receiverId,
    type: 'CHAT_MESSAGE',
    title: 'New Chat Message',
    message: `${req.user.name} sent a message regarding "${conv.roomTitle}".`,
    link: `/chat/${conv.id}`,
  });

  return res.status(201).json({ message });
});

// POST /api/chat/conversations/:id/read — marks incoming messages read
router.post('/conversations/:id/read', requireAuth, (req, res) => {
  const db = getDb();
  const conv = db.conversations.find((c) => c.id === req.params.id);
  if (!conv) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }
  if (!conv.participantIds.includes(req.user.id)) {
    return res.status(403).json({ error: 'Forbidden.' });
  }

  const now = new Date().toISOString();
  let updated = 0;
  db.messages.forEach((m) => {
    if (m.conversationId === conv.id && m.receiverId === req.user.id && m.status !== 'read') {
      m.status = 'read';
      m.readAt = now;
      updated += 1;
    }
  });
  if (updated > 0) {
    persistDb();
    if (ioRef) {
      ioRef.to(`conv:${conv.id}`).emit('chat:read', {
        conversationId: conv.id,
        readerId: req.user.id,
        readAt: now,
      });
    }
  }

  return res.json({ ok: true, updated });
});

export default router;
