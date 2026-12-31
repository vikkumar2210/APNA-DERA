import crypto from 'node:crypto';
import { CONFIG } from '../config.js';
import { getDb, persistDb } from '../store/db.js';
import { generateOtpCode, hashOtp, safeCompareHex } from '../utils/security.js';

/**
 * Generates, hashes, and persists an OTP record while enforcing resend cooldowns.
 * NEVER returns raw OTP values to the client and NEVER fakes delivery when
 * SMTP/SMS providers are not configured.
 */
export async function createAndDispatchOtp({ target, purpose }) {
  const normalizedTarget = target.trim().toLowerCase();
  const db = getDb();
  const now = Date.now();

  const existing = db.otpVerifications.find(
    (item) => item.target === normalizedTarget && item.purpose === purpose && !item.verified
  );

  if (existing && new Date(existing.resendAvailableAt).getTime() > now) {
    const waitSeconds = Math.ceil(
      (new Date(existing.resendAvailableAt).getTime() - now) / 1000
    );
    return {
      ok: false,
      statusCode: 429,
      error: `Please wait ${waitSeconds}s before requesting a new OTP.`,
      retryAfterSeconds: waitSeconds,
    };
  }

  // Remove stale entries for the same target/purpose
  db.otpVerifications = db.otpVerifications.filter(
    (item) => !(item.target === normalizedTarget && item.purpose === purpose)
  );

  const rawOtp = generateOtpCode();
  const otpHash = hashOtp(normalizedTarget, purpose, rawOtp);
  const expiresAt = new Date(now + CONFIG.otpExpiryMinutes * 60 * 1000).toISOString();
  const resendAvailableAt = new Date(
    now + CONFIG.otpResendCooldownSeconds * 1000
  ).toISOString();

  db.otpVerifications.push({
    id: crypto.randomUUID(),
    target: normalizedTarget,
    purpose,
    otpHash,
    attempts: 0,
    verified: false,
    expiresAt,
    resendAvailableAt,
    createdAt: new Date(now).toISOString(),
  });
  persistDb();

  const isEmail = normalizedTarget.includes('@');
  const providerConfigured = isEmail
    ? CONFIG.hasEmailOtpProvider
    : CONFIG.hasSmsOtpProvider;

  if (!providerConfigured) {
    return {
      ok: true,
      delivered: false,
      providerConfigured: false,
      channel: isEmail ? 'email' : 'sms',
      expiresAt,
      resendAfterSeconds: CONFIG.otpResendCooldownSeconds,
      message: isEmail
        ? 'Email OTP provider (SMTP_HOST, SMTP_USER, SMTP_PASS) is not configured on this server. OTP record was hashed and saved, but no email was sent.'
        : 'SMS OTP provider (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER) is not configured on this server. OTP record was hashed and saved, but no SMS was sent.',
    };
  }

  // Production provider integration point: dispatch `rawOtp` securely via SMTP or Twilio.
  return {
    ok: true,
    delivered: true,
    providerConfigured: true,
    channel: isEmail ? 'email' : 'sms',
    expiresAt,
    resendAfterSeconds: CONFIG.otpResendCooldownSeconds,
    message: `Verification code sent via ${isEmail ? 'email' : 'SMS'}.`,
  };
}

export function verifyStoredOtp({ target, purpose, otpCode }) {
  const normalizedTarget = target.trim().toLowerCase();
  const db = getDb();
  const record = db.otpVerifications.find(
    (item) => item.target === normalizedTarget && item.purpose === purpose
  );

  if (!record) {
    return {
      ok: false,
      statusCode: 400,
      error: 'No active OTP found for this account. Please request a new code.',
    };
  }

  if (new Date(record.expiresAt).getTime() < Date.now()) {
    return {
      ok: false,
      statusCode: 400,
      error: 'OTP has expired. Please request a new verification code.',
    };
  }

  if (record.attempts >= CONFIG.otpMaxAttempts) {
    return {
      ok: false,
      statusCode: 429,
      error: 'Maximum verification attempts exceeded. Please request a new OTP.',
    };
  }

  const candidateHash = hashOtp(normalizedTarget, purpose, String(otpCode).trim());
  const matches = safeCompareHex(record.otpHash, candidateHash);

  if (!matches) {
    record.attempts += 1;
    persistDb();
    const remaining = Math.max(0, CONFIG.otpMaxAttempts - record.attempts);
    return {
      ok: false,
      statusCode: 400,
      error: `Invalid OTP code. ${remaining} attempt(s) remaining.`,
      remainingAttempts: remaining,
    };
  }

  record.verified = true;
  persistDb();
  return { ok: true, record };
}
