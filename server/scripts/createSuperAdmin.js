import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { getDb, persistDb } from '../store/db.js';
import { hashPassword } from '../utils/security.js';
import { USER_ROLES } from '../models/schemas.js';
import { recordAuditLog } from '../services/auditService.js';

dotenv.config();

/**
 * Secure Server-Side Super Admin Setup Script
 * --------------------------------------------------------------------------
 * Creates or updates the initial SUPER_ADMIN account strictly from
 * environment variables. NEVER hardcode credentials in source code!
 *
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD="StrongPassword#123" ADMIN_PHONE=9876543210 npm run create-admin
 */
async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'APNA DERA Super Admin').trim();
  const phone = (process.env.ADMIN_PHONE || '').trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set a valid ADMIN_EMAIL environment variable.');
  }
  if (!password || password.length < 12) {
    throw new Error('Set ADMIN_PASSWORD environment variable (minimum 12 characters).');
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error('Set a valid 10-digit Indian mobile number in ADMIN_PHONE.');
  }

  const db = getDb();
  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();
  const existing = db.users.find((u) => u.email === email);

  if (existing) {
    existing.name = name;
    existing.phone = phone;
    existing.passwordHash = passwordHash;
    existing.role = USER_ROLES.SUPER_ADMIN;
    existing.accountStatus = 'Active';
    existing.isVerified = true;
    existing.updatedAt = now;
    persistDb();
    recordAuditLog({
      adminId: existing.id,
      adminEmail: existing.email,
      actionType: 'ADMIN_BOOTSTRAP_UPDATED',
      targetType: 'USER',
      targetId: existing.id,
      details: 'Super Admin credentials updated via protected server-side setup script.',
    });
    console.log(`Updated SUPER_ADMIN account: ${email}`);
  } else {
    const adminUser = {
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      passwordHash,
      role: USER_ROLES.SUPER_ADMIN,
      accountStatus: 'Active',
      isVerified: true,
      profileImage: '',
      preferredLanguage: 'en',
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(adminUser);
    persistDb();
    recordAuditLog({
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      actionType: 'ADMIN_BOOTSTRAP_CREATED',
      targetType: 'USER',
      targetId: adminUser.id,
      details: 'Initial Super Admin created via protected server-side setup script.',
    });
    console.log(`Created SUPER_ADMIN account: ${email}`);
  }
}

main().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
