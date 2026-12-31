import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { CONFIG } from '../config.js';

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, CONFIG.bcryptRounds);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    CONFIG.accessTokenSecret,
    { expiresIn: CONFIG.accessTokenTtl }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, CONFIG.accessTokenSecret);
}

export function generateRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(target, purpose, otpCode) {
  return crypto
    .createHmac('sha256', CONFIG.otpHmacSecret)
    .update(`${target}:${purpose}:${otpCode}`)
    .digest('hex');
}

export function safeCompareHex(hexA, hexB) {
  if (typeof hexA !== 'string' || typeof hexB !== 'string') return false;
  const bufA = Buffer.from(hexA, 'hex');
  const bufB = Buffer.from(hexB, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function setRefreshCookie(res, rawRefreshToken, rememberMe = false) {
  const days = rememberMe ? CONFIG.refreshTokenRememberDays : CONFIG.refreshTokenDays;
  res.cookie(CONFIG.refreshCookieName, rawRefreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: CONFIG.isProduction,
    maxAge: days * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

export function clearRefreshCookie(res) {
  res.clearCookie(CONFIG.refreshCookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: CONFIG.isProduction,
    path: '/api/auth',
  });
}
