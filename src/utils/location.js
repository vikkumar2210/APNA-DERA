import { LISTING_STATUS } from '../data/localities.js';

/**
 * Computes great-circle distance in kilometers using the Haversine formula.
 * Returns null if any coordinate is missing or invalid (never invents distances).
 */
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lng1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lng2 !== 'number' ||
    Number.isNaN(lat1) ||
    Number.isNaN(lng1) ||
    Number.isNaN(lat2) ||
    Number.isNaN(lng2)
  ) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(distanceKm) {
  if (typeof distanceKm !== 'number' || Number.isNaN(distanceKm)) return null;
  if (distanceKm < 1) {
    return `~${Math.round(distanceKm * 1000)} m away`;
  }
  return `~${distanceKm.toFixed(1)} km away`;
}

/**
 * Security helper: Ensures only Approved listings are visible publicly.
 * Pending and Rejected entries are strictly excluded from public discovery views.
 */
export function getPubliclyVisibleRooms(rooms = []) {
  return rooms.filter((room) => room && room.listingStatus === LISTING_STATUS.APPROVED);
}

/**
 * Formats rent neatly for map price markers (e.g., 9500 -> "₹9.5k", 4500 -> "₹4.5k").
 */
export function formatCompactRent(rent) {
  if (typeof rent !== 'number' || Number.isNaN(rent)) return '₹—';
  if (rent >= 1000) {
    const val = rent / 1000;
    return `₹${Number.isInteger(val) ? val : val.toFixed(1)}k`;
  }
  return `₹${rent}`;
}
