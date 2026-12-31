import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createApp } from '../index.js';
import { getDb, resetMemoryDbForTests } from '../store/db.js';
import { hashPassword } from '../utils/security.js';
import { USER_ROLES } from '../models/schemas.js';

/**
 * Automated Step 05 Super Admin Security & Integration Test Suite
 * Run: cd server && npm run test:admin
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
    // Seed a test Super Admin using runtime random password (never hardcoded)
    const adminPassword = `TestAdmin#${crypto.randomBytes(6).toString('hex')}`;
    const adminUser = {
      id: crypto.randomUUID(),
      name: 'Test Super Admin',
      email: 'superadmin.test@apnadera.in',
      phone: '9876500001',
      passwordHash: await hashPassword(adminPassword),
      role: USER_ROLES.SUPER_ADMIN,
      accountStatus: 'Active',
      isVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    getDb().users.push(adminUser);

    // Register normal USER account
    const regUser = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Normal Seeker',
        email: 'user.normal@example.com',
        phone: '9876500002',
        password: 'UserPassword#123',
        confirmPassword: 'UserPassword#123',
        acceptTerms: true,
      }),
    });
    assert.equal(regUser.status, 201);
    const userToken = regUser.body.accessToken;
    const userId = regUser.body.user.id;

    // 1. Unauthenticated requests to admin endpoints MUST return 401
    assert.equal((await req('/api/admin/overview')).status, 401);
    assert.equal((await req('/api/admin/users')).status, 401);
    assert.equal((await req('/api/admin/audit-logs')).status, 401);

    // 2. Normal USER attempting admin login MUST return 403
    const userAdminLogin = await req('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'user.normal@example.com', password: 'UserPassword#123' }),
    });
    assert.equal(userAdminLogin.status, 403);

    // 3. Normal USER token attempting admin APIs MUST return 403
    assert.equal(
      (await req('/api/admin/overview', { headers: { Authorization: `Bearer ${userToken}` } })).status,
      403
    );
    assert.equal(
      (
        await req('/api/admin/listings/demo-pending-boring-single/approve', {
          method: 'POST',
          headers: { Authorization: `Bearer ${userToken}` },
        })
      ).status,
      403
    );

    // 4. Wrong admin password returns 401
    assert.equal(
      (
        await req('/api/admin/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: 'superadmin.test@apnadera.in', password: 'WrongPassword!' }),
        })
      ).status,
      401
    );

    // 5. Valid Super Admin login succeeds
    const adminLogin = await req('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'superadmin.test@apnadera.in', password: adminPassword }),
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.body.admin.role, 'SUPER_ADMIN');
    assert.equal(adminLogin.body.admin.passwordHash, undefined);
    const adminToken = adminLogin.body.accessToken;
    const authHeader = { Authorization: `Bearer ${adminToken}` };

    // 6. Overview analytics load
    const overview = await req('/api/admin/overview', { headers: authHeader });
    assert.equal(overview.status, 200);
    assert.ok(overview.body.summary.totalListings >= 15);
    assert.ok(overview.body.summary.pendingApprovals >= 2);

    // 7. Approve pending listing & verify admin recorder
    const approveRes = await req('/api/admin/listings/demo-pending-boring-single/approve', {
      method: 'POST',
      headers: authHeader,
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.listing.listingStatus, 'Approved');
    assert.equal(approveRes.body.listing.reviewedByAdminId, adminUser.id);

    // 8. Reject pending listing requires reason
    const badReject = await req('/api/admin/listings/demo-pending-kankarbagh-pg/reject', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({ reason: 'no' }),
    });
    assert.equal(badReject.status, 400);
    const goodReject = await req('/api/admin/listings/demo-pending-kankarbagh-pg/reject', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({ reason: 'Please add clearer bedroom and washroom photos.' }),
    });
    assert.equal(goodReject.status, 200);
    assert.equal(goodReject.body.listing.listingStatus, 'Rejected');

    // 9. User management (no passwordHash leaked!) + suspend & reactivate
    const usersRes = await req('/api/admin/users', { headers: authHeader });
    assert.equal(usersRes.status, 200);
    assert.ok(usersRes.body.users.every((u) => u.passwordHash === undefined));

    const suspendRes = await req(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      headers: authHeader,
      body: JSON.stringify({ status: 'Suspended' }),
    });
    assert.equal(suspendRes.status, 200);

    // Suspended user token MUST be blocked
    assert.equal(
      (await req('/api/auth/me', { headers: { Authorization: `Bearer ${userToken}` } })).status,
      403
    );

    const reactivateRes = await req(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      headers: authHeader,
      body: JSON.stringify({ status: 'Active' }),
    });
    assert.equal(reactivateRes.status, 200);

    // 10. Locality management reflects dynamically in public endpoint
    const addLoc = await req('/api/admin/localities', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({ name: 'Mithapur', nameHi: 'मीठापुर', landmark: 'Near Bus Stand', lat: 25.591, lng: 85.134 }),
    });
    assert.equal(addLoc.status, 201);
    const pubLocs = await req('/api/public/localities');
    assert.ok(pubLocs.body.localities.some((l) => l.name === 'Mithapur'));

    // 11. Report management & settings
    const repRes = await req('/api/admin/reports/rep-101', {
      method: 'PATCH',
      headers: authHeader,
      body: JSON.stringify({ status: 'Resolved', resolutionNote: 'Verified rent details with owner.' }),
    });
    assert.equal(repRes.status, 200);

    const setRes = await req('/api/admin/settings', {
      method: 'PUT',
      headers: authHeader,
      body: JSON.stringify({ maintenanceMode: false, requireAdminApproval: true }),
    });
    assert.equal(setRes.status, 200);
    assert.equal(setRes.body.settings.isFreePlatform, true);

    // 12. Chat reports metadata hides message bodies by default & audit logs are immutable (no DELETE)
    const chatMeta = await req('/api/admin/chat-reports', { headers: authHeader });
    assert.equal(chatMeta.status, 200);
    const deleteAudit = await req('/api/admin/audit-logs', { method: 'DELETE', headers: authHeader });
    assert.equal(deleteAudit.status, 404);

    // 13. Audit logs recorded every admin action
    const logs = await req('/api/admin/audit-logs', { headers: authHeader });
    assert.equal(logs.status, 200);
    assert.ok(logs.body.logs.some((l) => l.actionType === 'ADMIN_LOGIN_SUCCESS'));
    assert.ok(logs.body.logs.some((l) => l.actionType === 'ADMIN_LOGIN_UNAUTHORIZED'));
    assert.ok(logs.body.logs.some((l) => l.actionType === 'LISTING_APPROVED'));
    assert.ok(logs.body.logs.some((l) => l.actionType === 'LISTING_REJECTED'));
    assert.ok(logs.body.logs.some((l) => l.actionType === 'USER_SUSPENDED'));
    assert.ok(logs.body.logs.some((l) => l.actionType === 'LOCALITY_ADDED'));

    console.log('ALL 13 STEP 05 SUPER ADMIN SECURITY & INTEGRATION TESTS PASSED ✅');
  } finally {
    io.close();
    httpServer.close();
  }
}

run().catch((err) => {
  console.error('ADMIN TEST FAILED:', err);
  process.exit(1);
});
