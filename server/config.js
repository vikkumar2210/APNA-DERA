import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

function resolveSecret(envKey) {
  const value = process.env[envKey];
  if (value && value.length >= 32) {
    return value;
  }
  if (isProduction) {
    throw new Error(
      `Missing or weak required secret environment variable: ${envKey} (min 32 characters).`
    );
  }
  // Ephemeral random secret for local development only — never hardcoded.
  return crypto.randomBytes(48).toString('hex');
}

export const CONFIG = {
  isProduction,
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173',
  accessTokenSecret: resolveSecret('JWT_ACCESS_SECRET'),
  refreshTokenSecret: resolveSecret('JWT_REFRESH_SECRET'),
  otpHmacSecret: resolveSecret('OTP_HMAC_SECRET'),
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTokenDays: Number(process.env.REFRESH_TOKEN_DAYS || 7),
  refreshTokenRememberDays: Number(process.env.REFRESH_TOKEN_REMEMBER_DAYS || 30),
  otpExpiryMinutes: 10,
  otpResendCooldownSeconds: 60,
  otpMaxAttempts: 5,
  bcryptRounds: 12,
  mongoUriConfigured: Boolean(process.env.MONGODB_URI),
  hasEmailOtpProvider: Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  ),
  hasSmsOtpProvider: Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER
  ),
  refreshCookieName: 'apna_dera_rt',
};
