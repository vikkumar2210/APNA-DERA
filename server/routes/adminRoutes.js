import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { CONFIG } from '../config.js';
import { USER_ROLES } from '../models/schemas.js';
import { getDb, persistDb, sanitizeUser } from '../store/db.js';
import {
  clearRefreshCookie,
  generateRefreshToken,
  hashToken,
  signAccessToken,
  verifyPassword,
} from '../utils/security.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { adminLoginLimiter } from '../middleware/rateLimiters.js';
import { recordAuditLog } from '../services/auditService.js';
import { createNotification } from '../services/notificationService.js';

const router = express.Router();

const VALID_LISTING_STATUSES = [
  'Draft',
  'Pending',
  'Approved',
  'Rejected',
  'Rented',
  'Deactivated',
];

const IMPORTANT_EDIT_FIELDS = ['title', 'description', 'type', 'rent', 'deposit', 'locality'];

function issueAdminSession(req, res, admin) {
  const db = getDb();
  const accessToken = signAccessToken(admin);
  const rawRefresh = generateRefreshToken();
  // Shorter refresh session for privileged admin access (24 hours)
  db.refreshSessions.push({
    id: crypto.randomUUID(),
    userId: admin.id,
    tokenHash: hashToken(rawRefresh),
    rememberMe: false,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
    revokedAt: null,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  });
  persistDb();
  res.cookie(CONFIG.refreshCookieName, rawRefresh, {
    httpOnly: true,
    sameSite: 'lax',
    secure: CONFIG.isProduction,
    maxAge: 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
  return accessToken;
}

// =========================================================================
// 1. PRIVATE SUPER ADMIN AUTH (No public registration route!)
// =========================================================================
router.post('/auth/login', adminLoginLimiter, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Admin email and password are required.' });
  }

  const db = getDb();
  const user = db.users.find((u) => u.email === email);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    recordAuditLog({
      adminId: user?.id || 'UNKNOWN',
      adminEmail: email,
      actionType: 'ADMIN_LOGIN_FAILED',
      targetType: 'AUTH',
      targetId: email,
      details: 'Failed admin login attempt (invalid credentials).',
    });
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  if (user.role !== USER_ROLES.SUPER_ADMIN) {
    recordAuditLog({
      adminId: user.id,
      adminEmail: email,
      actionType: 'ADMIN_LOGIN_UNAUTHORIZED',
      targetType: 'AUTH',
      targetId: user.id,
      details: 'Normal USER attempted to sign in to Super Admin portal.',
    });
    return res.status(403).json({ error: 'Forbidden: unauthorized account role.' });
  }

  if (user.accountStatus === 'Suspended') {
    return res.status(403).json({ error: 'This administrator account is suspended.' });
  }

  const accessToken = issueAdminSession(req, res, user);
  recordAuditLog({
    adminId: user.id,
    adminEmail: user.email,
    actionType: 'ADMIN_LOGIN_SUCCESS',
    targetType: 'AUTH',
    targetId: user.id,
    details: 'Super Admin signed in securely.',
  });

  return res.json({ admin: sanitizeUser(user), accessToken });
});

// Protect EVERY route below with server-side JWT + SUPER_ADMIN check
router.use(requireAuth, requireRole(USER_ROLES.SUPER_ADMIN));

router.post('/auth/logout', (req, res) => {
  const rawRefresh = req.cookies?.[CONFIG.refreshCookieName];
  if (rawRefresh) {
    const db = getDb();
    const tokenHash = hashToken(rawRefresh);
    const session = db.refreshSessions.find((s) => s.tokenHash === tokenHash);
    if (session) {
      session.revokedAt = new Date().toISOString();
      persistDb();
    }
  }
  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'ADMIN_LOGOUT',
    targetType: 'AUTH',
    targetId: req.user.id,
    details: 'Super Admin signed out.',
  });
  clearRefreshCookie(res);
  return res.json({ ok: true });
});

router.get('/auth/me', (req, res) => {
  return res.json({ admin: sanitizeUser(req.user) });
});

// =========================================================================
// 2. DASHBOARD OVERVIEW & ANALYTICS
// =========================================================================
router.get('/overview', (_req, res) => {
  const db = getDb();
  const nonAdminUsers = db.users.filter((u) => u.role === USER_ROLES.USER);
  const ownerIdSet = new Set(db.listings.map((l) => l.ownerId).filter(Boolean));
  const ownersCount = nonAdminUsers.filter((u) => ownerIdSet.has(u.id)).length || ownerIdSet.size;

  const statusDistribution = VALID_LISTING_STATUSES.map((status) => ({
    status,
    count: db.listings.filter((l) => l.listingStatus === status).length,
  }));

  const localityMap = {};
  db.listings.forEach((l) => {
    localityMap[l.locality] = (localityMap[l.locality] || 0) + 1;
  });
  const topLocalities = Object.entries(localityMap)
    .map(([locality, count]) => ({ locality, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Recent 7-day trend buckets from actual DB timestamps
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const trend = days.map((dateStr) => ({
    date: dateStr.slice(5),
    users: db.users.filter((u) => (u.createdAt || '').startsWith(dateStr)).length,
    listings: db.listings.filter((l) => (l.createdAt || '').startsWith(dateStr)).length,
    approvals: db.auditLogs.filter(
      (a) => a.actionType === 'LISTING_APPROVED' && (a.timestamp || '').startsWith(dateStr)
    ).length,
  }));

  return res.json({
    dataMode: db.listings.some((l) => l.isDemo) ? 'mixed-demo' : 'live',
    summary: {
      totalUsers: nonAdminUsers.length,
      totalOwners: ownersCount,
      totalListings: db.listings.length,
      pendingApprovals: db.listings.filter((l) => l.listingStatus === 'Pending').length,
      approvedRooms: db.listings.filter((l) => l.listingStatus === 'Approved').length,
      rejectedRooms: db.listings.filter((l) => l.listingStatus === 'Rejected').length,
      reportedListings: db.reports.filter((r) => r.status !== 'Resolved' && r.status !== 'Rejected').length,
      activeConversations: db.conversations.length,
    },
    analytics: {
      statusDistribution,
      topLocalities,
      trend,
    },
    recentAuditLogs: db.auditLogs.slice(0, 6),
  });
});

// =========================================================================
// 3 & 4. ROOM LISTING MANAGEMENT & APPROVAL WORKFLOW
// =========================================================================
router.get('/listings', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const locality = String(req.query.locality || '').trim().toLowerCase();
  const status = String(req.query.status || '').trim();
  const type = String(req.query.type || '').trim();
  const maxRent = req.query.maxRent ? Number(req.query.maxRent) : Infinity;

  const list = db.listings.filter((item) => {
    if (status && status !== 'ALL' && item.listingStatus !== status) return false;
    if (locality && item.locality.toLowerCase() !== locality) return false;
    if (type && item.type !== type) return false;
    if (Number(item.rent || 0) > maxRent) return false;
    if (q) {
      const hay = `${item.id} ${item.title} ${item.locality} ${item.type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return res.json({ listings: list });
});

router.get('/listings/pending', (_req, res) => {
  const db = getDb();
  const pending = db.listings.filter((item) => item.listingStatus === 'Pending');
  return res.json({ listings: pending });
});

router.patch('/listings/:id', (req, res) => {
  const db = getDb();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  const allowed = ['title', 'description', 'locality', 'rent', 'deposit', 'type', 'furnishing'];
  const changedImportant = IMPORTANT_EDIT_FIELDS.some(
    (k) => req.body?.[k] !== undefined && String(req.body[k]) !== String(listing[k])
  );

  allowed.forEach((field) => {
    if (req.body?.[field] !== undefined) {
      listing[field] =
        field === 'rent' || field === 'deposit'
          ? Number(req.body[field]) || 0
          : String(req.body[field]).trim();
    }
  });
  listing.updatedAt = new Date().toISOString();
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'LISTING_EDITED',
    targetType: 'LISTING',
    targetId: listing.id,
    details: `Edited "${listing.title}"${changedImportant ? ' (public details changed)' : ''}.`,
  });

  return res.json({ listing });
});

router.post('/listings/:id/approve', (req, res) => {
  const db = getDb();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  // Prevent self-approval if an admin ever owns a listing
  if (listing.ownerId === req.user.id) {
    return res.status(403).json({ error: 'Owners cannot approve their own listing.' });
  }

  listing.listingStatus = 'Approved';
  listing.adminRejectionReason = null;
  listing.reviewedByAdminId = req.user.id;
  listing.reviewedAt = new Date().toISOString();
  listing.updatedAt = listing.reviewedAt;
  persistDb();

  createNotification({
    userId: listing.ownerId,
    type: 'LISTING_APPROVED',
    title: 'Room Listing Approved',
    message: `"${listing.title}" has been approved by APNA DERA Admin and is now publicly visible.`,
    link: `/room/${listing.id}`,
  });

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'LISTING_APPROVED',
    targetType: 'LISTING',
    targetId: listing.id,
    details: `Approved listing "${listing.title}" in ${listing.locality}.`,
  });

  return res.json({ listing });
});

router.post('/listings/:id/reject', (req, res) => {
  const reason = String(req.body?.reason || '').trim();
  if (reason.length < 5) {
    return res.status(400).json({ error: 'Please provide a clear rejection reason (min 5 characters).' });
  }

  const db = getDb();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  listing.listingStatus = 'Rejected';
  listing.adminRejectionReason = reason;
  listing.reviewedByAdminId = req.user.id;
  listing.reviewedAt = new Date().toISOString();
  listing.updatedAt = listing.reviewedAt;
  persistDb();

  createNotification({
    userId: listing.ownerId,
    type: 'LISTING_REJECTED',
    title: 'Room Listing Rejected',
    message: `"${listing.title}" was rejected: ${reason}`,
    link: '/owner/dashboard/rejected',
  });

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'LISTING_REJECTED',
    targetType: 'LISTING',
    targetId: listing.id,
    details: `Rejected "${listing.title}". Reason: ${reason}`,
  });

  return res.json({ listing });
});

router.post('/listings/:id/status', (req, res) => {
  const nextStatus = String(req.body?.status || '');
  if (!['Rented', 'Deactivated', 'Pending', 'Draft'].includes(nextStatus)) {
    return res.status(400).json({ error: 'Use /approve or /reject for approval actions; allowed statuses: Rented, Deactivated, Pending, Draft.' });
  }

  const db = getDb();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  const oldStatus = listing.listingStatus;
  listing.listingStatus = nextStatus;
  listing.updatedAt = new Date().toISOString();
  persistDb();

  createNotification({
    userId: listing.ownerId,
    type: 'LISTING_STATUS',
    title: 'Listing Status Updated',
    message: `"${listing.title}" changed from ${oldStatus} to ${nextStatus}.`,
    link: '/owner/dashboard/listings',
  });

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'LISTING_STATUS_CHANGED',
    targetType: 'LISTING',
    targetId: listing.id,
    details: `${oldStatus} -> ${nextStatus} for "${listing.title}".`,
  });

  return res.json({ listing });
});

router.delete('/listings/:id', (req, res) => {
  const db = getDb();
  const idx = db.listings.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Listing not found.' });
  const [removed] = db.listings.splice(idx, 1);
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'LISTING_DELETED',
    targetType: 'LISTING',
    targetId: removed.id,
    details: `Removed listing "${removed.title}" (${removed.locality}).`,
  });

  return res.json({ ok: true, id: removed.id });
});

// =========================================================================
// 5 & 6. USER & ROOM OWNER MANAGEMENT (Unified account system — no password hashes!)
// =========================================================================
router.get('/users', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const status = String(req.query.status || '').trim();

  const list = db.users
    .filter((u) => {
      const accStatus = u.accountStatus || 'Active';
      if (status && status !== 'ALL' && accStatus !== status) return false;
      if (q) {
        const hay = `${u.id} ${u.name} ${u.email} ${u.phone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .map((u) => ({
      ...sanitizeUser(u),
      accountStatus: u.accountStatus || 'Active',
      listingCount: db.listings.filter((l) => l.ownerId === u.id).length,
      reportCount: db.reports.filter((r) => r.targetId === u.id).length,
    }));

  return res.json({ users: list });
});

router.patch('/users/:id/status', (req, res) => {
  const nextStatus = req.body?.status;
  if (!['Active', 'Suspended'].includes(nextStatus)) {
    return res.status(400).json({ error: 'Status must be Active or Suspended.' });
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  if (user.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot suspend your own administrator account.' });
  }

  user.accountStatus = nextStatus;
  user.updatedAt = new Date().toISOString();
  if (nextStatus === 'Suspended') {
    db.refreshSessions.forEach((s) => {
      if (s.userId === user.id && !s.revokedAt) s.revokedAt = user.updatedAt;
    });
  }
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: nextStatus === 'Suspended' ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
    targetType: 'USER',
    targetId: user.id,
    details: `Account ${user.email} set to ${nextStatus}.`,
  });

  return res.json({ user: sanitizeUser(user) });
});

router.get('/owners', (_req, res) => {
  const db = getDb();
  const ownerIds = [...new Set(db.listings.map((l) => l.ownerId).filter(Boolean))];

  const owners = ownerIds.map((ownerId) => {
    const account = db.users.find((u) => u.id === ownerId);
    const ownerListings = db.listings.filter((l) => l.ownerId === ownerId);
    return {
      ownerId,
      name: account ? account.name : 'Demo Room Owner',
      email: account ? account.email : 'demo-owner@preview',
      phone: account ? account.phone : 'Hidden (Demo)',
      accountStatus: account ? account.accountStatus || 'Active' : 'Active',
      isRegisteredAccount: Boolean(account),
      listingCount: ownerListings.length,
      approvedCount: ownerListings.filter((l) => l.listingStatus === 'Approved').length,
      pendingCount: ownerListings.filter((l) => l.listingStatus === 'Pending').length,
      rejectedCount: ownerListings.filter((l) => l.listingStatus === 'Rejected').length,
      listings: ownerListings.map((l) => ({
        id: l.id,
        title: l.title,
        locality: l.locality,
        rent: l.rent,
        listingStatus: l.listingStatus,
      })),
    };
  });

  return res.json({ owners });
});

// =========================================================================
// 7. PATNA LOCALITY MANAGEMENT
// =========================================================================
const localitySchema = z.object({
  name: z.string().trim().min(2).max(60),
  nameHi: z.string().trim().max(80).optional().default(''),
  tag: z.string().trim().max(60).optional().default('Patna Locality'),
  landmark: z.string().trim().max(100).optional().default(''),
  lat: z.number().min(24).max(27).optional(),
  lng: z.number().min(83).max(88).optional(),
});

router.get('/localities', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const list = q
    ? db.localities.filter((loc) =>
        `${loc.name} ${loc.nameHi} ${loc.landmark}`.toLowerCase().includes(q)
      )
    : db.localities;
  return res.json({ localities: list });
});

router.post('/localities', (req, res) => {
  const parsed = localitySchema.safeParse({
    ...req.body,
    lat: req.body?.lat !== undefined && req.body?.lat !== '' ? Number(req.body.lat) : undefined,
    lng: req.body?.lng !== undefined && req.body?.lng !== '' ? Number(req.body.lng) : undefined,
  });
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid locality data.' });
  }
  const db = getDb();
  const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (db.localities.some((loc) => loc.id === slug || loc.name.toLowerCase() === parsed.data.name.toLowerCase())) {
    return res.status(409).json({ error: 'Locality already exists.' });
  }

  const locality = {
    id: slug,
    name: parsed.data.name,
    nameHi: parsed.data.nameHi || parsed.data.name,
    city: 'Patna, Bihar',
    coords:
      parsed.data.lat !== undefined && parsed.data.lng !== undefined
        ? { lat: parsed.data.lat, lng: parsed.data.lng }
        : { lat: 25.6093, lng: 85.1235 },
    active: true,
    tag: parsed.data.tag,
    landmark: parsed.data.landmark,
  };
  db.localities.push(locality);
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'LOCALITY_ADDED',
    targetType: 'LOCALITY',
    targetId: locality.id,
    details: `Added Patna locality "${locality.name}".`,
  });

  return res.status(201).json({ locality });
});

router.patch('/localities/:id', (req, res) => {
  const db = getDb();
  const loc = db.localities.find((l) => l.id === req.params.id);
  if (!loc) return res.status(404).json({ error: 'Locality not found.' });

  if (req.body?.name) loc.name = String(req.body.name).trim();
  if (req.body?.nameHi !== undefined) loc.nameHi = String(req.body.nameHi).trim();
  if (req.body?.tag !== undefined) loc.tag = String(req.body.tag).trim();
  if (req.body?.landmark !== undefined) loc.landmark = String(req.body.landmark).trim();
  if (req.body?.lat !== undefined && req.body?.lng !== undefined) {
    const lat = Number(req.body.lat);
    const lng = Number(req.body.lng);
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      loc.coords = { lat, lng };
    }
  }
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'LOCALITY_UPDATED',
    targetType: 'LOCALITY',
    targetId: loc.id,
    details: `Updated locality "${loc.name}".`,
  });

  return res.json({ locality: loc });
});

router.patch('/localities/:id/toggle', (req, res) => {
  const db = getDb();
  const loc = db.localities.find((l) => l.id === req.params.id);
  if (!loc) return res.status(404).json({ error: 'Locality not found.' });

  loc.active = !loc.active;
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: loc.active ? 'LOCALITY_ACTIVATED' : 'LOCALITY_DEACTIVATED',
    targetType: 'LOCALITY',
    targetId: loc.id,
    details: `${loc.name} set to ${loc.active ? 'Active' : 'Inactive'}.`,
  });

  return res.json({ locality: loc });
});

// =========================================================================
// 8. REPORTS & COMPLAINT MANAGEMENT
// =========================================================================
router.get('/reports', (req, res) => {
  const db = getDb();
  const category = String(req.query.category || '').trim();
  const list = category
    ? db.reports.filter((r) => r.category === category)
    : db.reports;
  return res.json({ reports: list });
});

router.patch('/reports/:id', (req, res) => {
  const status = String(req.body?.status || '');
  if (!['Open', 'Under Review', 'Resolved', 'Rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid report status.' });
  }
  const db = getDb();
  const report = db.reports.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found.' });

  report.status = status;
  report.resolutionNote = String(req.body?.resolutionNote || report.resolutionNote || '').trim();
  report.updatedAt = new Date().toISOString();
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'REPORT_UPDATED',
    targetType: 'REPORT',
    targetId: report.id,
    details: `Report "${report.reason}" marked ${status}. ${report.resolutionNote}`.trim(),
  });

  return res.json({ report });
});

// =========================================================================
// 9. CHAT REPORTS & NOTIFICATIONS (Privacy-first: metadata only by default!)
// =========================================================================
router.get('/chat-reports', (_req, res) => {
  const db = getDb();
  const metadata = db.conversations.map((c) => ({
    id: c.id,
    roomId: c.roomId,
    roomTitle: c.roomTitle,
    roomLocality: c.roomLocality,
    participantCount: c.participantIds.length,
    messageCount: db.messages.filter((m) => m.conversationId === c.id).length,
    lastMessageAt: c.lastMessageAt,
    createdAt: c.createdAt,
    // Private message text intentionally omitted by default!
  }));
  const reports = db.reports.filter((r) => r.category === 'CHAT');
  return res.json({ conversationsMetadata: metadata, chatReports: reports });
});

router.post('/conversations/:id/inspect-messages', (req, res) => {
  const reason = String(req.body?.reason || '').trim();
  if (reason.length < 10) {
    return res.status(400).json({
      error: 'A complaint investigation reason (min 10 chars) is required before accessing message contents.',
    });
  }
  const db = getDb();
  const conv = db.conversations.find((c) => c.id === req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found.' });

  const messages = db.messages.filter((m) => m.conversationId === conv.id);

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'CHAT_MESSAGE_INSPECTION',
    targetType: 'CONVERSATION',
    targetId: conv.id,
    details: `Authorized message inspection for "${conv.roomTitle}". Reason: ${reason}`,
  });

  return res.json({ conversationId: conv.id, messages });
});

router.get('/notifications', (_req, res) => {
  const db = getDb();
  return res.json({ notifications: db.notifications.slice(0, 100) });
});

router.post('/announcements', (req, res) => {
  const title = String(req.body?.title || '').trim();
  const message = String(req.body?.message || '').trim();
  if (!title || !message) {
    return res.status(400).json({ error: 'Announcement title and message are required.' });
  }

  const db = getDb();
  const targetUsers = db.users.filter((u) => u.role === USER_ROLES.USER);
  targetUsers.forEach((user) => {
    createNotification({
      userId: user.id,
      type: 'ACCOUNT',
      title,
      message,
      link: '/notifications',
    });
  });

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'ANNOUNCEMENT_SENT',
    targetType: 'PLATFORM',
    targetId: 'ALL_USERS',
    details: `Sent "${title}" to ${targetUsers.length} user(s).`,
  });

  return res.status(201).json({ ok: true, recipients: targetUsers.length });
});

// =========================================================================
// 10. WEBSITE CONTENT MANAGEMENT
// =========================================================================
router.get('/content', (_req, res) => {
  const db = getDb();
  return res.json({ content: db.siteContent });
});

router.put('/content', (req, res) => {
  const db = getDb();
  const allowed = [
    'heroHeading',
    'heroDescription',
    'bannerNotice',
    'featuredLocalities',
    'aboutContent',
    'contactEmail',
    'contactPhone',
    'termsContent',
    'privacyContent',
    'faqs',
  ];
  allowed.forEach((key) => {
    if (req.body?.[key] !== undefined) {
      db.siteContent[key] = req.body[key];
    }
  });
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'CONTENT_UPDATED',
    targetType: 'SITE_CONTENT',
    targetId: 'global',
    details: 'Updated public website content via Super Admin CMS.',
  });

  return res.json({ content: db.siteContent });
});

// =========================================================================
// 11. WEBSITE SETTINGS (Free Platform — NO payments or subscriptions!)
// =========================================================================
router.get('/settings', (_req, res) => {
  const db = getDb();
  return res.json({ settings: db.siteSettings });
});

router.put('/settings', (req, res) => {
  const db = getDb();
  const allowed = [
    'websiteName',
    'logoUrl',
    'brandNavy',
    'brandTeal',
    'contactEmail',
    'supportPhone',
    'defaultCity',
    'defaultState',
    'defaultCountry',
    'defaultLanguage',
    'maintenanceMode',
    'requireAdminApproval',
    'enablePlatformNotifications',
  ];
  allowed.forEach((key) => {
    if (req.body?.[key] !== undefined) {
      db.siteSettings[key] = req.body[key];
    }
  });
  db.siteSettings.isFreePlatform = true;
  persistDb();

  recordAuditLog({
    adminId: req.user.id,
    adminEmail: req.user.email,
    actionType: 'SETTINGS_UPDATED',
    targetType: 'SITE_SETTINGS',
    targetId: 'global',
    details: `Updated settings (maintenanceMode=${db.siteSettings.maintenanceMode}, requireAdminApproval=${db.siteSettings.requireAdminApproval}).`,
  });

  return res.json({ settings: db.siteSettings });
});

// =========================================================================
// 12. IMMUTABLE AUDIT LOGS (Read-only — NO edit or delete routes!)
// =========================================================================
router.get('/audit-logs', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const actionType = String(req.query.actionType || '').trim();

  const logs = db.auditLogs.filter((entry) => {
    if (actionType && actionType !== 'ALL' && entry.actionType !== actionType) return false;
    if (q) {
      const hay = `${entry.actionType} ${entry.adminEmail} ${entry.targetId} ${entry.details}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return res.json({ logs });
});

export default router;
