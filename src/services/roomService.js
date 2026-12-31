import { LISTING_STATUS } from '../data/localities.js';

/**
 * Integration-Ready Room & Media Service Layer (Step 03)
 * --------------------------------------------------------------------------
 * Configuration reads from Vite environment variables so zero secrets are
 * hardcoded. Backend API & Cloudinary upload endpoints can be plugged in
 * directly when Step 04 / backend services are deployed.
 */
export const SERVICE_CONFIG = {
  apiBaseUrl: import.meta.env?.VITE_API_BASE_URL || '',
  cloudinaryCloudName: import.meta.env?.VITE_CLOUDINARY_CLOUD_NAME || '',
  cloudinaryUploadPreset: import.meta.env?.VITE_CLOUDINARY_UPLOAD_PRESET || '',
  isBackendConnected: Boolean(import.meta.env?.VITE_API_BASE_URL),
  isCloudinaryConfigured: Boolean(
    import.meta.env?.VITE_CLOUDINARY_CLOUD_NAME &&
      import.meta.env?.VITE_CLOUDINARY_UPLOAD_PRESET
  ),
};

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_ROOM_IMAGES = 8;

export function validateRoomImageFile(file) {
  if (!file) return 'No file selected.';
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}" is unsupported. Please upload JPG, PNG, or WebP images only.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB size limit.`;
  }
  return null;
}

/**
 * Prepares a Cloudinary unsigned upload FormData payload (ready for backend/cloud integration).
 * Does not transmit anything until VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET are set.
 */
export function buildCloudinaryUploadPayload(file, folder = 'apna-dera/rooms') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', SERVICE_CONFIG.cloudinaryUploadPreset || 'YOUR_UNSIGNED_PRESET');
  formData.append('folder', folder);
  return formData;
}

/**
 * Fields that affect public room representation. If an owner modifies any of
 * these on an Approved listing, the listing MUST return to Pending for re-review.
 */
const IMPORTANT_PUBLIC_FIELDS = [
  'title',
  'description',
  'roomType',
  'monthlyRent',
  'deposit',
  'locality',
  'facilities',
  'tenantPreferences',
  'images',
];

export function hasImportantPublicChanges(previousListing, updatedDraft) {
  if (!previousListing) return false;
  return IMPORTANT_PUBLIC_FIELDS.some((field) => {
    const prevVal = previousListing[field];
    const nextVal = updatedDraft[field];
    return JSON.stringify(prevVal) !== JSON.stringify(nextVal);
  });
}

/**
 * Security helper: owners can NEVER directly assign Approved status.
 * Client-side check only — MUST be enforced again on the backend server.
 */
export function resolveOwnerSubmissionStatus(currentStatus, intent, importantChanged = false) {
  if (intent === 'draft') {
    return LISTING_STATUS.DRAFT;
  }
  if (currentStatus === LISTING_STATUS.APPROVED && !importantChanged) {
    return LISTING_STATUS.APPROVED;
  }
  return LISTING_STATUS.PENDING;
}

export function canOwnerModifyListing(listing, ownerId) {
  if (!listing || !ownerId) return false;
  return listing.ownerId === ownerId;
}

/**
 * Builds a clean room listing record matching the Step 03 data structure.
 * Note: Passwords or private auth tokens are NEVER stored in listing documents.
 */
export function createRoomListingRecord(input, ownerId, existing = null) {
  const now = new Date().toISOString();
  return {
    ownerId,
    roomId: existing?.roomId || `room-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    isDemo: true,
    title: input.title.trim(),
    description: input.description.trim(),
    roomType: input.roomType,
    accommodationType: input.accommodationType || 'Independent',
    monthlyRent: Number(input.monthlyRent) || 0,
    deposit: Number(input.deposit) || 0,
    maintenanceCharges: input.maintenanceCharges ? Number(input.maintenanceCharges) : 0,
    availableFrom: input.availableFrom || '',
    minimumStay: input.minimumStay || '',
    city: 'Patna, Bihar',
    locality: input.locality,
    // Private owner address field — MUST be stripped before public API responses!
    streetArea: (input.streetArea || '').trim(),
    landmark: (input.landmark || '').trim(),
    approxLocation: `${input.locality}, Patna (Approximate Area)`,
    coordinates: input.coordinates || null,
    furnishing: input.furnishing || 'Furnished',
    bathroom: input.bathroom || 'Attached Bathroom',
    facilities: Array.isArray(input.facilities) ? input.facilities : [],
    otherFacilities: (input.otherFacilities || '').trim(),
    tenantPreferences: Array.isArray(input.tenantPreferences) ? input.tenantPreferences : ['Any'],
    images: Array.isArray(input.images) ? input.images : [],
    availability: input.availability || 'Available Now',
    listingStatus: input.listingStatus || LISTING_STATUS.DRAFT,
    adminRejectionReason: input.adminRejectionReason ?? null,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

/**
 * Strips private fields (such as exact streetArea) when rendering public previews.
 */
export function sanitizeListingForPublicPreview(listing) {
  if (!listing) return null;
  const { streetArea: _hiddenStreetArea, ...publicFields } = listing;
  return publicFields;
}
