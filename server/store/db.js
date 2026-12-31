import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

export const INITIAL_LOCALITIES = [
  { id: 'kankarbagh', name: 'Kankarbagh', nameHi: 'कंकड़बाग', city: 'Patna, Bihar', coords: { lat: 25.5960, lng: 85.1585 }, active: true, tag: 'Families & Students', landmark: 'Main Road & Colony Parks Area' },
  { id: 'boring-road', name: 'Boring Road', nameHi: 'बोरिंग रोड', city: 'Patna, Bihar', coords: { lat: 25.6164, lng: 85.1157 }, active: true, tag: 'Students & Professionals', landmark: 'Boring Road Crossing Area' },
  { id: 'rajendra-nagar', name: 'Rajendra Nagar', nameHi: 'राजेंद्र नगर', city: 'Patna, Bihar', coords: { lat: 25.6020, lng: 85.1665 }, active: true, tag: 'Students & PG', landmark: 'Terminal & Coaching Zone' },
  { id: 'bailey-road', name: 'Bailey Road', nameHi: 'बेली रोड', city: 'Patna, Bihar', coords: { lat: 25.6096, lng: 85.0868 }, active: true, tag: 'Working Professionals', landmark: 'Nehru Path Corridor' },
  { id: 'danapur', name: 'Danapur', nameHi: 'दानापुर', city: 'Patna, Bihar', coords: { lat: 25.6290, lng: 85.0430 }, active: true, tag: 'Budget Friendly', landmark: 'Danapur Main & Cantt Area' },
  { id: 'patliputra', name: 'Patliputra', nameHi: 'पाटलिपुत्र', city: 'Patna, Bihar', coords: { lat: 25.6294, lng: 85.1127 }, active: true, tag: 'Quiet Residential', landmark: 'Patliputra Colony Area' },
  { id: 'ashiana-nagar', name: 'Ashiana Nagar', nameHi: 'आशियाना नगर', city: 'Patna, Bihar', coords: { lat: 25.6197, lng: 85.0778 }, active: true, tag: 'Families & Quiet Stays', landmark: 'Ashiana-Digha Road Area' },
  { id: 'saguna-more', name: 'Saguna More', nameHi: 'सगुना मोड़', city: 'Patna, Bihar', coords: { lat: 25.6145, lng: 85.0468 }, active: true, tag: 'Transit Hub', landmark: 'Saguna More Junction' },
  { id: 'phulwari-sharif', name: 'Phulwari Sharif', nameHi: 'फुलवारी शरीफ', city: 'Patna, Bihar', coords: { lat: 25.5736, lng: 85.0771 }, active: true, tag: 'Economical Rooms', landmark: 'AIIMS Road / Main Bazar Area' },
  { id: 'kadamkuan', name: 'Kadamkuan', nameHi: 'कदमकुआं', city: 'Patna, Bihar', coords: { lat: 25.6104, lng: 85.1497 }, active: true, tag: 'Old City & Students', landmark: 'Near Nala Road & Congress Maidan' },
  { id: 'gandhi-maidan', name: 'Gandhi Maidan', nameHi: 'गांधी मैदान', city: 'Patna, Bihar', coords: { lat: 25.6181, lng: 85.1445 }, active: true, tag: 'Central Patna', landmark: 'Near Gandhi Maidan Perimeter' },
  { id: 'exhibition-road', name: 'Exhibition Road', nameHi: 'एग्जीबिशन रोड', city: 'Patna, Bihar', coords: { lat: 25.6107, lng: 85.1419 }, active: true, tag: 'Commuters & Offices', landmark: 'Near Patna Junction & Flyover' },
];

export const PUBLIC_ROOMS_INDEX = [
  { id: 'demo-boring-road-1bhk', title: 'Bright Furnished 1 BHK Near Crossing', locality: 'Boring Road', rent: 9500, deposit: 9500, type: '1 BHK', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-20T10:00:00Z' },
  { id: 'demo-kankarbagh-single', title: 'Quiet Single Room for Study', locality: 'Kankarbagh', rent: 4500, deposit: 4500, type: 'Single Room', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-21T10:00:00Z' },
  { id: 'demo-rajendra-nagar-pg', title: 'Student PG with Meals & Wi-Fi', locality: 'Rajendra Nagar', rent: 6200, deposit: 6200, type: 'PG', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-22T10:00:00Z' },
  { id: 'demo-bailey-road-2bhk', title: 'Spacious Semi-furnished 2 BHK Flat', locality: 'Bailey Road', rent: 15500, deposit: 31000, type: '2 BHK', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-23T10:00:00Z' },
  { id: 'demo-patliputra-1bhk', title: 'Modern Independent 1 BHK Suite', locality: 'Patliputra', rent: 8500, deposit: 8500, type: '1 BHK', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-24T10:00:00Z' },
  { id: 'demo-ashiana-nagar-2bhk', title: 'Bright Family 2 BHK Apartment', locality: 'Ashiana Nagar', rent: 12800, deposit: 25600, type: '2 BHK', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-25T10:00:00Z' },
  { id: 'demo-danapur-single', title: 'Affordable Unfurnished Single Room', locality: 'Danapur', rent: 3500, deposit: 3500, type: 'Single Room', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-26T10:00:00Z' },
  { id: 'demo-saguna-more-shared', title: 'Twin Shared Room Near Junction', locality: 'Saguna More', rent: 4200, deposit: 4200, type: 'Shared Room', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-26T12:00:00Z' },
  { id: 'demo-phulwari-sharif-pg', title: 'Girls PG with Food & Wi-Fi', locality: 'Phulwari Sharif', rent: 5800, deposit: 5800, type: 'PG', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-27T10:00:00Z' },
  { id: 'demo-kadamkuan-shared', title: 'Student Shared Room Near Market', locality: 'Kadamkuan', rent: 3900, deposit: 3900, type: 'Shared Room', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-27T14:00:00Z' },
  { id: 'demo-gandhi-maidan-1bhk', title: 'Central AC 1 BHK Near Maidan', locality: 'Gandhi Maidan', rent: 11800, deposit: 23600, type: '1 BHK', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-28T10:00:00Z' },
  { id: 'demo-exhibition-road-single', title: 'Furnished Single Room with AC', locality: 'Exhibition Road', rent: 7400, deposit: 7400, type: 'Single Room', ownerId: 'demo-owner-patna-01', listingStatus: 'Approved', isDemo: true, createdAt: '2026-12-28T12:00:00Z' },
];

const INITIAL_DEMO_ADMIN_LISTINGS = [
  ...PUBLIC_ROOMS_INDEX.map((r) => ({
    ...r,
    description: 'Demo approved Patna room listing used for preview and discovery.',
    facilities: ['Wi-Fi', 'Water Supply'],
    furnishing: 'Furnished',
    adminRejectionReason: null,
    reviewedByAdminId: null,
    reviewedAt: null,
    updatedAt: r.createdAt,
  })),
  {
    id: 'demo-pending-boring-single',
    title: 'Airy Single Room Near Boring Canal Rd',
    locality: 'Boring Road',
    rent: 5200,
    deposit: 5200,
    type: 'Single Room',
    ownerId: 'demo-owner-patna-01',
    listingStatus: 'Pending',
    isDemo: true,
    description: 'Submitted demo listing awaiting Super Admin review before going live.',
    facilities: ['Wi-Fi', 'Parking'],
    furnishing: 'Semi-furnished',
    adminRejectionReason: null,
    reviewedByAdminId: null,
    reviewedAt: null,
    createdAt: '2026-12-30T09:00:00Z',
    updatedAt: '2026-12-30T09:00:00Z',
  },
  {
    id: 'demo-pending-kankarbagh-pg',
    title: 'Study-Friendly PG Near Kendriya Vidyalaya',
    locality: 'Kankarbagh',
    rent: 6000,
    deposit: 6000,
    type: 'PG',
    ownerId: 'demo-owner-patna-01',
    listingStatus: 'Pending',
    isDemo: true,
    description: 'Submitted demo PG awaiting verification of rent and included meals.',
    facilities: ['Food Available', 'Wi-Fi'],
    furnishing: 'Furnished',
    adminRejectionReason: null,
    reviewedByAdminId: null,
    reviewedAt: null,
    createdAt: '2026-12-30T11:30:00Z',
    updatedAt: '2026-12-30T11:30:00Z',
  },
  {
    id: 'demo-rejected-rajendra-pg',
    title: 'Twin Sharing PG (Missing Clear Photos)',
    locality: 'Rajendra Nagar',
    rent: 5600,
    deposit: 5600,
    type: 'PG',
    ownerId: 'demo-owner-patna-01',
    listingStatus: 'Rejected',
    isDemo: true,
    description: 'Demo rejected listing showing rejection reason workflow.',
    facilities: ['Food Available'],
    furnishing: 'Furnished',
    adminRejectionReason: 'Please add clear daylight photos and clarify whether electricity is included.',
    reviewedByAdminId: 'system-seed-demo',
    reviewedAt: '2026-12-28T15:00:00Z',
    createdAt: '2026-12-25T08:00:00Z',
    updatedAt: '2026-12-28T15:00:00Z',
  },
];

const INITIAL_DEMO_REPORTS = [
  {
    id: 'rep-101',
    isDemo: true,
    category: 'LISTING',
    reason: 'Incorrect rental prices',
    targetId: 'demo-boring-road-1bhk',
    targetTitle: 'Bright Furnished 1 BHK Near Crossing',
    reporterLabel: 'Demo User',
    description: 'Sample complaint: electricity charges need clarification.',
    status: 'Open',
    resolutionNote: '',
    createdAt: '2026-12-29T10:15:00Z',
    updatedAt: '2026-12-29T10:15:00Z',
  },
  {
    id: 'rep-102',
    isDemo: true,
    category: 'CHAT',
    reason: 'Suspicious chat message',
    targetId: 'conv-demo-meta',
    targetTitle: 'Chat report · Kankarbagh Single Room',
    reporterLabel: 'Demo User',
    description: 'Sample chat report awaiting authorized investigation.',
    status: 'Under Review',
    resolutionNote: '',
    createdAt: '2026-12-30T08:40:00Z',
    updatedAt: '2026-12-30T10:00:00Z',
  },
];

const INITIAL_SITE_CONTENT = {
  heroHeading: 'Find Your Perfect Room, Right Around You.',
  heroDescription:
    'A calm, clutter-free way to discover student rooms, single rooms, PG stays, and family flats across Patna — built around direct owner connection and admin-approved listings.',
  bannerNotice:
    'APNA DERA is a free room rental platform starting in Patna, Bihar.',
  featuredLocalities: ['Boring Road', 'Kankarbagh', 'Bailey Road', 'Rajendra Nagar'],
  aboutContent:
    'APNA DERA focuses strictly on helping room seekers find rooms and owners list rentals in Patna, Bihar — with zero buy/sell marketplace clutter.',
  contactEmail: 'hello@apnadera.in',
  contactPhone: '+91 (placeholder)',
  termsContent:
    'Users must submit accurate room details. Only admin-approved listings are visible publicly. Abuse or spam leads to suspension.',
  privacyContent:
    'Private residential addresses and passwords are never exposed publicly. Chat content is restricted to authorized conversation participants.',
  faqs: [
    {
      id: 'faq-1',
      question: 'What is APNA DERA?',
      answer: 'APNA DERA is a free room rental platform focused on Patna, Bihar.',
    },
    {
      id: 'faq-2',
      question: 'Are listings reviewed before publishing?',
      answer: 'Yes. Every submitted listing must be approved by an authorized Super Admin before appearing publicly.',
    },
  ],
};

const INITIAL_SITE_SETTINGS = {
  websiteName: 'APNA DERA',
  logoUrl: '',
  brandNavy: '#0B2A44',
  brandTeal: '#14A38B',
  contactEmail: 'hello@apnadera.in',
  supportPhone: '+91 (placeholder)',
  defaultCity: 'Patna',
  defaultState: 'Bihar',
  defaultCountry: 'India',
  defaultLanguage: 'en',
  maintenanceMode: false,
  requireAdminApproval: true,
  enablePlatformNotifications: true,
  isFreePlatform: true,
};

function createEmptyDb() {
  return {
    users: [],
    otpVerifications: [],
    refreshSessions: [],
    conversations: [],
    messages: [],
    notifications: [],
    savedRooms: [],
    listings: structuredClone(INITIAL_DEMO_ADMIN_LISTINGS),
    localities: structuredClone(INITIAL_LOCALITIES),
    reports: structuredClone(INITIAL_DEMO_REPORTS),
    auditLogs: [],
    siteContent: structuredClone(INITIAL_SITE_CONTENT),
    siteSettings: structuredClone(INITIAL_SITE_SETTINGS),
  };
}

let memoryDb = null;

function ensureLoaded() {
  if (memoryDb) return memoryDb;
  const defaults = createEmptyDb();
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      memoryDb = {
        ...defaults,
        ...parsed,
        listings: Array.isArray(parsed.listings) && parsed.listings.length > 0 ? parsed.listings : defaults.listings,
        localities: Array.isArray(parsed.localities) && parsed.localities.length > 0 ? parsed.localities : defaults.localities,
        reports: Array.isArray(parsed.reports) ? parsed.reports : defaults.reports,
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        siteContent: parsed.siteContent ? { ...defaults.siteContent, ...parsed.siteContent } : defaults.siteContent,
        siteSettings: parsed.siteSettings ? { ...defaults.siteSettings, ...parsed.siteSettings } : defaults.siteSettings,
      };
    } else {
      memoryDb = defaults;
    }
  } catch {
    memoryDb = defaults;
  }
  return memoryDb;
}

export function getDb() {
  return ensureLoaded();
}

export function persistDb() {
  if (!memoryDb) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(memoryDb, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function resetMemoryDbForTests() {
  memoryDb = createEmptyDb();
}

export function findPublicRoomById(roomId) {
  const db = getDb();
  return (
    db.listings.find((r) => r.id === roomId && r.listingStatus === 'Approved') ||
    PUBLIC_ROOMS_INDEX.find((r) => r.id === roomId && r.listingStatus === 'Approved') ||
    null
  );
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _removed, ...safe } = user;
  return safe;
}
