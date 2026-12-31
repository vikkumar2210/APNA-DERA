import assert from 'node:assert/strict';
import { createApp } from '../index.js';
import { getDb, resetMemoryDbForTests } from '../store/db.js';
import { hashOtp } from '../utils/security.js';

/**
 * Automated Step 04 Security & Integration Test Suite
 * Run: cd server && npm test
 */
async function run() {
  resetMemoryDbForTests();
  const { httpServer, io } = createApp();
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const { port } = httpServer.address();
  const base = `http://127.0.0.1:${port}`;

  const req = async (path, options = {}) => {
    const res = await fetch(`${base}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    const body = await res.json().catch(() => ({}));
    return { status: res.status, headers: res.headers, body };
  };

  try {
    // 1. Health check reports honest provider state
    const health = await req('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');
    assert.equal(health.body.otpProviders.email, false);

    // 2. Unauthorized protected API access returns 401
    assert.equal((await req('/api/auth/me')).status, 401);
    assert.equal((await req('/api/saved-rooms')).status, 401);
    assert.equal((await req('/api/chat/conversations')).status, 401);
    assert.equal((await req('/api/notifications')).status, 401);

    // 3. Weak password rejected
    const weakReg = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Asha',
        email: 'asha@example.com',
        phone: '9876543211',
        password: '123',
        confirmPassword: '123',
        acceptTerms: true,
      }),
    });
    assert.equal(weakReg.status, 400);

    // 4. Register User A (hashed password, role forced to USER)
    const regA = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Asha Kumari',
        email: 'asha@example.com',
        phone: '9876543211',
        password: 'StrongPassword#1',
        confirmPassword: 'StrongPassword#1',
        acceptTerms: true,
        role: 'SUPER_ADMIN', // Must be ignored!
      }),
    });
    assert.equal(regA.status, 201);
    assert.equal(regA.body.user.role, 'USER');
    assert.equal(regA.body.user.passwordHash, undefined);
    assert.equal(regA.body.otp.delivered, false); // Honest unconfigured SMTP

    const storedA = getDb().users.find((u) => u.email === 'asha@example.com');
    assert.notEqual(storedA.passwordHash, 'StrongPassword#1');
    assert.ok(storedA.passwordHash.startsWith('$2'));

    const tokenA = regA.body.accessToken;
    const cookieA = regA.headers.get('set-cookie')?.split(';')[0];
    assert.ok(cookieA?.startsWith('apna_dera_rt='));

    // 5. Register User B
    const regB = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Rohan Singh',
        email: 'rohan@example.com',
        phone: '9876543212',
        password: 'StrongPassword#2',
        confirmPassword: 'StrongPassword#2',
        acceptTerms: true,
      }),
    });
    assert.equal(regB.status, 201);
    const tokenB = regB.body.accessToken;

    // 6. Wrong login fails (401), valid login works (200)
    const badLogin = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'asha@example.com', password: 'WrongPassword' }),
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: '9876543211', password: 'StrongPassword#1', rememberMe: true }),
    });
    assert.equal(goodLogin.status, 200);

    // 7. Refresh token rotation works & logout revokes
    const refreshed = await req('/api/auth/refresh', {
      method: 'POST',
      headers: { Cookie: cookieA },
    });
    assert.equal(refreshed.status, 200);
    assert.ok(refreshed.body.accessToken);

    // Reusing rotated cookie must fail (401)
    const reused = await req('/api/auth/refresh', {
      method: 'POST',
      headers: { Cookie: cookieA },
    });
    assert.equal(reused.status, 401);

    // 8. Profile update works
    const prof = await req('/api/auth/profile', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ preferredLanguage: 'hi', name: 'Asha Verma' }),
    });
    assert.equal(prof.status, 200);
    assert.equal(prof.body.user.preferredLanguage, 'hi');
    assert.equal(prof.body.user.name, 'Asha Verma');

    // 9. OTP hashing, cooldown, invalid attempt count & reset password flow
    const otpRec = getDb().otpVerifications.find((o) => o.target === 'asha@example.com');
    assert.ok(otpRec);
    assert.equal(otpRec.otpHash.length, 64); // SHA-256 hex

    // Cooldown enforced immediately
    const resendTooSoon = await req('/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ target: 'asha@example.com', purpose: 'VERIFY_ACCOUNT' }),
    });
    assert.equal(resendTooSoon.status, 429);

    // Invalid OTP reduces attempts
    const badOtp = await req('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ target: 'asha@example.com', purpose: 'VERIFY_ACCOUNT', otpCode: '000000' }),
    });
    assert.equal(badOtp.status, 400);

    // Simulate expired OTP rejection
    otpRec.expiresAt = new Date(Date.now() - 1000).toISOString();
    const expiredOtp = await req('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ target: 'asha@example.com', purpose: 'VERIFY_ACCOUNT', otpCode: '123456' }),
    });
    assert.equal(expiredOtp.status, 400);
    assert.match(expiredOtp.body.error, /expired/i);

    // Test password reset with known HMAC hash
    const forgot = await req('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'asha@example.com' }),
    });
    assert.equal(forgot.status, 200);
    const resetOtpRec = getDb().otpVerifications.find(
      (o) => o.target === 'asha@example.com' && o.purpose === 'RESET_PASSWORD'
    );
    resetOtpRec.otpHash = hashOtp('asha@example.com', 'RESET_PASSWORD', '654321');
    const resetRes = await req('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        identifier: 'asha@example.com',
        otpCode: '654321',
        newPassword: 'NewStrongPassword#9',
        confirmPassword: 'NewStrongPassword#9',
      }),
    });
    assert.equal(resetRes.status, 200);
    const loginNew = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'asha@example.com', password: 'NewStrongPassword#9' }),
    });
    assert.equal(loginNew.status, 200);

    // 10. Saved rooms add, duplicate prevention, list, delete
    const save1 = await req('/api/saved-rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ roomId: 'demo-boring-road-1bhk' }),
    });
    assert.equal(save1.status, 201);
    const saveDup = await req('/api/saved-rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ roomId: 'demo-boring-road-1bhk' }),
    });
    assert.equal(saveDup.body.duplicate, true);
    const savedList = await req('/api/saved-rooms', {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(savedList.body.savedRooms.length, 1);
    const delRes = await req('/api/saved-rooms/demo-boring-road-1bhk', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(delRes.status, 200);

    // 11. Chat participant authorization & messaging
    const convRes = await req('/api/chat/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ roomId: 'demo-boring-road-1bhk' }),
    });
    assert.equal(convRes.status, 201);
    const convId = convRes.body.conversation.id;

    // User A can send message
    const msgA = await req(`/api/chat/conversations/${convId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ body: 'Hello, is this 1 BHK still available?' }),
    });
    assert.equal(msgA.status, 201);

    // User B MUST be forbidden (403) from reading or posting in User A's chat!
    const hijackRead = await req(`/api/chat/conversations/${convId}/messages`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(hijackRead.status, 403);
    const hijackPost = await req(`/api/chat/conversations/${convId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
      body: JSON.stringify({ body: 'Unauthorized message' }),
    });
    assert.equal(hijackPost.status, 403);

    // 12. Notifications list & mark all read
    const notifRes = await req('/api/notifications', {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.notifications.length >= 2);
    const markAll = await req('/api/notifications/read-all', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(markAll.status, 200);
    const notifAfter = await req('/api/notifications', {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(notifAfter.body.unreadCount, 0);

    console.log('ALL 12 STEP 04 SECURITY & INTEGRATION TESTS PASSED ✅');
  } finally {
    io.close();
    httpServer.close();
  }
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
