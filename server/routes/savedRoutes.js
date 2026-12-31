import crypto from 'node:crypto';
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { findPublicRoomById, getDb, persistDb } from '../store/db.js';

const router = express.Router();

// GET /api/saved-rooms
router.get('/', requireAuth, (req, res) => {
  const db = getDb();
  const items = db.savedRooms
    .filter((entry) => entry.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json({ savedRooms: items });
});

// POST /api/saved-rooms (duplicate-safe)
router.post('/', requireAuth, (req, res) => {
  const roomId = String(req.body?.roomId || '').trim();
  const room = findPublicRoomById(roomId);
  if (!room) {
    return res.status(404).json({ error: 'Approved public room listing not found.' });
  }

  const db = getDb();
  const existing = db.savedRooms.find(
    (entry) => entry.userId === req.user.id && entry.roomId === roomId
  );
  if (existing) {
    return res.json({ savedRoom: existing, duplicate: true });
  }

  const record = {
    id: crypto.randomUUID(),
    userId: req.user.id,
    roomId,
    roomSnapshot: {
      id: room.id,
      title: room.title,
      locality: room.locality,
      rent: room.rent,
      deposit: room.deposit,
      type: room.type,
    },
    createdAt: new Date().toISOString(),
  };

  db.savedRooms.push(record);
  persistDb();
  return res.status(201).json({ savedRoom: record, duplicate: false });
});

// DELETE /api/saved-rooms/:roomId
router.delete('/:roomId', requireAuth, (req, res) => {
  const roomId = String(req.params.roomId || '').trim();
  const db = getDb();
  const before = db.savedRooms.length;
  db.savedRooms = db.savedRooms.filter(
    (entry) => !(entry.userId === req.user.id && entry.roomId === roomId)
  );
  if (db.savedRooms.length !== before) {
    persistDb();
  }
  return res.json({ ok: true, roomId });
});

export default router;
