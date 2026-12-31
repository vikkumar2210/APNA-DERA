import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { CONFIG } from '../config.js';
import { USER_ROLES } from '../models/schemas.js';
import { getDb, persistDb, sanitizeUser } from '../store/db.js';
import {
  clearRefreshCookie,
  generateRefreshToken,
  hashPassword,
  hashToken,
  setRefreshCookie,
  signAccessToken,
  verifyPassword,
} from '../utils/security.js';
import { createAndDispatchOtp, verifyStoredOtp } from '../services/otpService.js';
import { createNotification } from '../services/notificationService.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter, otpLimiter, registerLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Enter a valid email address.').toLowerCase(),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  confirmPassword: z.string(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms and Conditions.' }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
});

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your email or 10-digit mobile number.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional().default(false),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
  profileImage: z.string().url().or(z.literal('')).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  path: ['confirmPassword'],
  message: 'New passwords do not match.',
});

function issueSession(req, res, user, rememberMe = false) {
  const db = getDb();
  const accessToken = signAccessToken(user);
  const rawRefresh = generateRefreshToken();
  const days = rememberMe ? CONFIG.refreshTokenRememberDays : CONFIG.refreshTokenDays;

  db.refreshSessions.push({
    id: crypto.randomUUID(),
    userId: user.id,
    tokenHash: hashToken(rawRefresh),
    rememberMe: Boolean(rememberMe),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
    revokedAt: null,
    expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  });
  persistDb();
  setRefreshCookie(res, rawRefresh, rememberMe);
  return accessToken;
}

// POST /api/auth/register
router.post('/register', registerLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid registration data.',
      issues: parsed.error.issues,
    });
  }

  const { name, email, phone, password } = parsed.data;
  const db = getDb();

  if (db.users.some((u) => u.email === email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  if (db.users.some((u) => u.phone === phone)) {
    return res.status(409).json({ error: 'An account with this mobile number already exists.' });
  }

  const now = new Date().toISOString();
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    phone,
    passwordHash: await hashPassword(password),
    // SECURITY: Public registration ALWAYS creates a standard USER account.
    role: USER_ROLES.USER,
    accountStatus: 'Active',
    isVerified: false,
    profileImage: '',
    preferredLanguage: 'en',
    createdAt: now,
    updatedAt: now,
  };

  db.users.push(user);
  persistDb();

  createNotification({
    userId: user.id,
    type: 'ACCOUNT',
    title: 'Welcome to APNA DERA',
    message: 'Your unified account lets you both search rooms and list your own rooms in Patna.',
    link: '/profile',
  });

  const otpResult = await createAndDispatchOtp({
    target: email,
    purpose: 'VERIFY_ACCOUNT',
  });

  const accessToken = issueSession(req, res, user, false);
  return res.status(201).json({
    user: sanitizeUser(user),
    accessToken,
    otp: otpResult,
  });
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login input.' });
  }

  const { identifier, password, rememberMe } = parsed.data;
  const normalized = identifier.toLowerCase();
  const db = getDb();

  const user = db.users.find((u) => u.email === normalized || u.phone === identifier);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  if (!passwordValid) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }
  if (user.accountStatus === 'Suspended') {
    return res.status(403).json({ error: 'This account has been suspended. Please contact support.' });
  }

  const accessToken = issueSession(req, res, user, rememberMe);
  return res.json({
    user: sanitizeUser(user),
    accessToken,
  });
});

// POST /api/auth/refresh (rotates refresh token on every use)
router.post('/refresh', (req, res) => {
  const rawRefresh = req.cookies?.[CONFIG.refreshCookieName];
  if (!rawRefresh) {
    return res.status(401).json({ error: 'No active refresh session.' });
  }

  const db = getDb();
  const tokenHash = hashToken(rawRefresh);
  const session = db.refreshSessions.find((s) => s.tokenHash === tokenHash);

  if (!session || session.revokedAt || new Date(session.expiresAt).getTime() < Date.now()) {
    clearRefreshCookie(res);
    return res.status(401).json({ error: 'Refresh session expired or revoked.' });
  }

  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    clearRefreshCookie(res);
    return res.status(401).json({ error: 'Session user no longer exists.' });
  }

  // Rotate refresh session
  session.revokedAt = new Date().toISOString();
  const accessToken = issueSession(req, res, user, session.rememberMe);
  return res.json({ user: sanitizeUser(user), accessToken });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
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
  clearRefreshCookie(res);
  return res.json({ ok: true });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

// PATCH /api/auth/profile
router.patch('/profile', requireAuth, (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
  }

  const db = getDb();
  const user = req.user;
  const { name, phone, preferredLanguage, profileImage } = parsed.data;

  if (phone && phone !== user.phone) {
    if (db.users.some((u) => u.phone === phone && u.id !== user.id)) {
      return res.status(409).json({ error: 'Mobile number already registered to another account.' });
    }
    user.phone = phone;
  }
  if (name !== undefined) user.name = name;
  if (preferredLanguage !== undefined) user.preferredLanguage = preferredLanguage;
  if (profileImage !== undefined) user.profileImage = profileImage;
  user.updatedAt = new Date().toISOString();
  persistDb();

  return res.json({ user: sanitizeUser(user) });
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password input.' });
  }

  const user = req.user;
  const matches = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!matches) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  user.passwordHash = await hashPassword(parsed.data.newPassword);
  user.updatedAt = new Date().toISOString();

  // Revoke other active refresh sessions for security
  const db = getDb();
  db.refreshSessions.forEach((s) => {
    if (s.userId === user.id && !s.revokedAt) {
      s.revokedAt = new Date().toISOString();
    }
  });
  persistDb();

  createNotification({
    userId: user.id,
    type: 'ACCOUNT',
    title: 'Password Updated',
    message: 'Your APNA DERA account password was changed successfully.',
    link: '/profile',
  });

  const accessToken = issueSession(req, res, user, false);
  return res.json({ ok: true, accessToken, message: 'Password changed successfully.' });
});

// POST /api/auth/otp/send
router.post('/otp/send', otpLimiter, async (req, res) => {
  const target = String(req.body?.target || '').trim().toLowerCase();
  const purpose = req.body?.purpose === 'RESET_PASSWORD' ? 'RESET_PASSWORD' : 'VERIFY_ACCOUNT';

  if (!target) {
    return res.status(400).json({ error: 'Email or mobile number is required.' });
  }

  const result = await createAndDispatchOtp({ target, purpose });
  if (!result.ok) {
    return res.status(result.statusCode || 400).json(result);
  }
  return res.json(result);
});

// POST /api/auth/otp/verify
router.post('/otp/verify', otpLimiter, (req, res) => {
  const target = String(req.body?.target || '').trim().toLowerCase();
  const purpose = req.body?.purpose === 'RESET_PASSWORD' ? 'RESET_PASSWORD' : 'VERIFY_ACCOUNT';
  const otpCode = String(req.body?.otpCode || '').trim();

  if (!target || !/^\d{6}$/.test(otpCode)) {
    return res.status(400).json({ error: 'Valid target and 6-digit OTP code are required.' });
  }

  const check = verifyStoredOtp({ target, purpose, otpCode });
  if (!check.ok) {
    return res.status(check.statusCode || 400).json(check);
  }

  if (purpose === 'VERIFY_ACCOUNT') {
    const db = getDb();
    const user = db.users.find((u) => u.email === target || u.phone === target);
    if (user) {
      user.isVerified = true;
      user.updatedAt = new Date().toISOString();
      persistDb();
    }
  }

  return res.json({ ok: true, verified: true, message: 'OTP verified successfully.' });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', otpLimiter, async (req, res) => {
  const identifier = String(req.body?.identifier || '').trim().toLowerCase();
  if (!identifier) {
    return res.status(400).json({ error: 'Registered email or mobile number is required.' });
  }

  const db = getDb();
  const user = db.users.find((u) => u.email === identifier || u.phone === identifier);

  // Prevent account enumeration while dispatching OTP if the account exists
  if (!user) {
    return res.json({
      ok: true,
      delivered: false,
      providerConfigured: CONFIG.hasEmailOtpProvider || CONFIG.hasSmsOtpProvider,
      message:
        'If an account matches this email or mobile number, an OTP reset step will be initiated.',
    });
  }

  const otpResult = await createAndDispatchOtp({
    target: identifier,
    purpose: 'RESET_PASSWORD',
  });
  if (!otpResult.ok) {
    return res.status(otpResult.statusCode || 429).json(otpResult);
  }
  return res.json(otpResult);
});

// POST /api/auth/reset-password
router.post('/reset-password', otpLimiter, async (req, res) => {
  const target = String(req.body?.identifier || '').trim().toLowerCase();
  const otpCode = String(req.body?.otpCode || '').trim();
  const newPassword = String(req.body?.newPassword || '');
  const confirmPassword = String(req.body?.confirmPassword || '');

  if (!target || !/^\d{6}$/.test(otpCode)) {
    return res.status(400).json({ error: 'Valid account and 6-digit OTP are required.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const db = getDb();
  const verifiedRecord = db.otpVerifications.find(
    (item) =>
      item.target === target &&
      item.purpose === 'RESET_PASSWORD' &&
      new Date(item.expiresAt).getTime() > Date.now()
  );

  if (!verifiedRecord?.verified) {
    const verifyAttempt = verifyStoredOtp({
      target,
      purpose: 'RESET_PASSWORD',
      otpCode,
    });
    if (!verifyAttempt.ok) {
      return res.status(verifyAttempt.statusCode || 400).json(verifyAttempt);
    }
  }

  const user = db.users.find((u) => u.email === target || u.phone === target);
  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  user.passwordHash = await hashPassword(newPassword);
  user.updatedAt = new Date().toISOString();

  // Invalidate used OTP & revoke all existing refresh sessions
  db.otpVerifications = db.otpVerifications.filter(
    (item) => !(item.target === target && item.purpose === 'RESET_PASSWORD')
  );
  db.refreshSessions.forEach((s) => {
    if (s.userId === user.id && !s.revokedAt) {
      s.revokedAt = new Date().toISOString();
    }
  });
  persistDb();

  createNotification({
    userId: user.id,
    type: 'ACCOUNT',
    title: 'Password Reset Complete',
    message: 'Your password was reset via OTP verification. All older sessions were signed out.',
    link: '/login',
  });

  return res.json({ ok: true, message: 'Password updated successfully. Please sign in.' });
});

export default router;
