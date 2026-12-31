import crypto from 'node:crypto';
import { getDb, persistDb } from '../store/db.js';

/**
 * Append-only immutable audit log service.
 * There are intentionally NO edit or delete operations exposed anywhere.
 */
export function recordAuditLog({
  adminId,
  adminEmail = '',
  actionType,
  targetType = 'SYSTEM',
  targetId = '',
  details = '',
}) {
  const db = getDb();
  const entry = {
    id: crypto.randomUUID(),
    actionType,
    adminId: adminId || 'SYSTEM',
    adminEmail,
    targetType,
    targetId: String(targetId || ''),
    details: String(details || '').slice(0, 500),
    timestamp: new Date().toISOString(),
  };
  db.auditLogs.unshift(entry);
  persistDb();
  return entry;
}
