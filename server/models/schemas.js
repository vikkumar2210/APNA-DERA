/**
 * APNA DERA — Step 04 Production Database Schemas & Indexes
 * ------------------------------------------------------------------------
 * Mongoose/MongoDB-ready schema specifications for all 7 required entities:
 *   1. Users
 *   2. OtpVerification
 *   3. RefreshSessions
 *   4. Conversations
 *   5. Messages
 *   6. Notifications
 *   7. SavedRooms
 *
 * SECURITY:
 * - Never store plaintext passwords or raw OTP values.
 * - Normal users hold role "USER" (can both find rooms & manage own listings).
 * - Only backend-assigned "SUPER_ADMIN" can perform admin moderation (Step 05).
 */

export const USER_ROLES = {
  USER: 'USER',
  SUPER_ADMIN: 'SUPER_ADMIN',
};

export const SCHEMA_SPECS = {
  Users: {
    fields: {
      id: 'String (UUID, primary key)',
      name: 'String (required, min 2, max 80)',
      email: 'String (required, unique, lowercase, indexed)',
      phone: 'String (required, unique, 10-digit Indian mobile, indexed)',
      passwordHash: 'String (bcrypt hash, 12 rounds — never returned in API responses)',
      role: 'Enum ["USER", "SUPER_ADMIN"] (default: "USER")',
      isVerified: 'Boolean (default: false — verified via OTP)',
      profileImage: 'String (optional URL)',
      preferredLanguage: 'Enum ["en", "hi"] (default: "en")',
      createdAt: 'Date (ISO timestamp)',
      updatedAt: 'Date (ISO timestamp)',
    },
    indexes: [
      { email: 1, unique: true },
      { phone: 1, unique: true },
      { role: 1 },
    ],
  },

  OtpVerification: {
    fields: {
      id: 'String (UUID)',
      target: 'String (lowercase email or 10-digit phone, indexed)',
      purpose: 'Enum ["VERIFY_ACCOUNT", "RESET_PASSWORD"]',
      otpHash: 'String (HMAC-SHA256 hash — raw OTP never persisted)',
      attempts: 'Number (max 5)',
      verified: 'Boolean (default: false)',
      expiresAt: 'Date (TTL index, +10 minutes)',
      resendAvailableAt: 'Date (+60 seconds cooldown)',
      createdAt: 'Date',
    },
    indexes: [
      { target: 1, purpose: 1 },
      { expiresAt: 1, expireAfterSeconds: 0 },
    ],
  },

  RefreshSessions: {
    fields: {
      id: 'String (UUID)',
      userId: 'String (FK -> Users.id, indexed)',
      tokenHash: 'String (SHA-256 hash of refresh token, unique)',
      rememberMe: 'Boolean',
      userAgent: 'String',
      revokedAt: 'Date | null',
      expiresAt: 'Date (TTL index)',
      createdAt: 'Date',
    },
    indexes: [
      { tokenHash: 1, unique: true },
      { userId: 1, revokedAt: 1 },
      { expiresAt: 1, expireAfterSeconds: 0 },
    ],
  },

  Conversations: {
    fields: {
      id: 'String (UUID)',
      roomId: 'String (indexed)',
      roomTitle: 'String',
      roomLocality: 'String',
      seekerId: 'String (FK -> Users.id, indexed)',
      ownerId: 'String (FK -> Users.id, indexed)',
      participantIds: 'Array<String> ([seekerId, ownerId])',
      lastMessagePreview: 'String',
      lastMessageAt: 'Date (indexed)',
      createdAt: 'Date',
    },
    indexes: [
      { roomId: 1, seekerId: 1, ownerId: 1, unique: true },
      { participantIds: 1, lastMessageAt: -1 },
    ],
  },

  Messages: {
    fields: {
      id: 'String (UUID)',
      conversationId: 'String (FK -> Conversations.id, indexed)',
      senderId: 'String (FK -> Users.id)',
      receiverId: 'String (FK -> Users.id, indexed)',
      body: 'String (required, max 2000 chars)',
      status: 'Enum ["sent", "delivered", "read"]',
      readAt: 'Date | null',
      createdAt: 'Date (indexed)',
    },
    indexes: [
      { conversationId: 1, createdAt: 1 },
      { receiverId: 1, status: 1 },
    ],
  },

  Notifications: {
    fields: {
      id: 'String (UUID)',
      userId: 'String (FK -> Users.id, indexed)',
      type: 'Enum ["ENQUIRY", "CHAT_MESSAGE", "LISTING_APPROVED", "LISTING_REJECTED", "LISTING_STATUS", "ACCOUNT"]',
      title: 'String',
      message: 'String',
      link: 'String (optional client route)',
      isRead: 'Boolean (default: false, indexed)',
      createdAt: 'Date (indexed)',
    },
    indexes: [
      { userId: 1, isRead: 1, createdAt: -1 },
    ],
  },

  SavedRooms: {
    fields: {
      id: 'String (UUID)',
      userId: 'String (FK -> Users.id, indexed)',
      roomId: 'String (indexed)',
      roomSnapshot: 'Object (sanitized public summary — no private address)',
      createdAt: 'Date',
    },
    indexes: [
      { userId: 1, roomId: 1, unique: true },
    ],
  },
};
