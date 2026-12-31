import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDb, persistDb } from '../store/db.js';

const router = express.Router();

// GET /api/notifications
router.get('/', requireAuth, (req, res) => {
  const db = getDb();
  const notifications = db.notifications
    .filter((n) => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  return res.json({ notifications, unreadCount });
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', requireAuth, (req, res) => {
  const db = getDb();
  const item = db.notifications.find(
    (n) => n.id === req.params.id && n.userId === req.user.id
  );
  if (!item) {
    return res.status(404).json({ error: 'Notification not found.' });
  }
  item.isRead = true;
  persistDb();
  return res.json({ notification: item });
});

// POST /api/notifications/read-all
router.post('/read-all', requireAuth, (req, res) => {
  const db = getDb();
  let updated = 0;
  db.notifications.forEach((n) => {
    if (n.userId === req.user.id && !n.isRead) {
      n.isRead = true;
      updated += 1;
    }
  });
  if (updated > 0) persistDb();
  return res.json({ ok: true, updated });
});

export default router;
