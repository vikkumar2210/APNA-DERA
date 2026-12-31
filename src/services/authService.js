/**
 * Integration-Ready Account & Session Service Layer (Step 03)
 * --------------------------------------------------------------------------
 * IMPORTANT:
 * Authentication backend is NOT connected yet in Step 03 (scheduled for Step 04).
 * This file provides strict form validation and clean API contract stubs.
 * It does NOT simulate secure authentication or store real passwords/tokens.
 */

export const IS_AUTH_BACKEND_CONNECTED = Boolean(import.meta.env?.VITE_AUTH_API_URL);

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export function validateUnifiedRegistration(form) {
  const errors = {};
  if (!form.name?.trim() || form.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!EMAIL_REGEX.test((form.email || '').trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!INDIAN_MOBILE_REGEX.test((form.phone || '').trim())) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!form.password || form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }
  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!form.acceptTerms) {
    errors.acceptTerms = 'Please accept the Terms and Conditions to continue.';
  }
  return errors;
}

export function validateLoginForm(identifier, password) {
  const errors = {};
  const trimmed = (identifier || '').trim();
  const looksLikeEmail = EMAIL_REGEX.test(trimmed);
  const looksLikePhone = INDIAN_MOBILE_REGEX.test(trimmed);
  if (!trimmed) {
    errors.identifier = 'Please enter your email address or 10-digit mobile number.';
  } else if (!looksLikeEmail && !looksLikePhone) {
    errors.identifier = 'Enter a valid email address or 10-digit Indian mobile number.';
  }
  if (!password) {
    errors.password = 'Please enter your password.';
  }
  return errors;
}

/**
 * Integration stubs for Step 04 backend hookup.
 * Throw clear informational errors rather than simulating fake auth success.
 */
export async function registerAccountApi(_payload) {
  throw new Error(
    'Authentication backend is not connected in Step 03. Wire VITE_AUTH_API_URL in Step 04.'
  );
}

export async function loginAccountApi(_credentials) {
  throw new Error(
    'Authentication backend is not connected in Step 03. Wire VITE_AUTH_API_URL in Step 04.'
  );
}

export async function changePasswordApi(_payload) {
  throw new Error(
    'Password change requires the live authentication backend (Step 04).'
  );
}
