# APNA DERA

A dedicated room rental platform for **Patna, Bihar** — built strictly around room finding, room renting, direct owner connection, and admin-approved listings.

> **Current Status:** Frontend Preview (**Steps 01–03** complete). Listings shown use clearly labeled demo data. Backend authentication, database persistence, Cloudinary uploads, real-time chat, and Super Admin moderation are planned for upcoming steps.

## Features Implemented

### Step 01 · Website Foundation
- Responsive homepage with APNA DERA branding (`#0B2A44` Navy, `#14A38B` Teal, `#FFFFFF` White, `#F5F8FA` Surface)
- Hero section (`"Find Your Perfect Room, Right Around You."`), CTAs, and Patna room search UI
- Official 3 USP cards (*Location-Based Room Discovery*, *Direct Owner Connection*, *Admin-Approved Listings*)
- Popular Patna Localities, interactive *How It Works* tabs, *Recently Added Rooms* (demo listings), FAQ accordion, and footer
- English / Hindi (`EN` / `हिंदी`) language toggle persisted in `localStorage`
- All foundation routes: `/`, `/find-room`, `/room/:id`, `/rent-your-room`, `/login`, `/register`, `/forgot-password`, `/about`, `/contact`, `/admin/login`

### Step 02 · Location-Based Room Discovery & Map
- Browser Geolocation API support with clear permission-denied/error handling
- Default city `Patna, Bihar` with searchable autocomplete across **12 localities** (`src/data/localities.js`)
- Interactive **React Leaflet + OpenStreetMap** map with custom price markers, popups, locality highlight circles, and privacy radius rings (exact private addresses are never exposed)
- **List / Split / Map** view toggle, shareable URL query params, desktop sidebar filters, and slide-over mobile filter drawer
- Advanced filters: City, Locality, Min/Max Rent, Room Type (`Single Room`, `Shared Room`, `PG`, `1 BHK`, `2 BHK`), Furnishing, Bathroom, Facilities (`Food Available`, `Parking`, `Wi-Fi`, `AC`), Gender Preference, Availability
- Real Haversine distance sorting when GPS permission is granted, Save Favourite toggle (`localStorage`), multi-photo room details page, and Report Listing preview modal
- Public visibility filter enforcing `Approved`-only status (`Pending` and `Rejected` records are hidden)

### Step 03 · Room Owner Dashboard & Listing Management
- Integration-ready unified account registration/login validation (`src/services/authService.js`) — one account to both search and list rooms
- Responsive Owner Dashboard (`/owner/dashboard`) with sidebar, summary cards, and all 8 views:
  - Dashboard Overview
  - Add New Room (multi-section form A–G with approximate map preview & multi-photo upload/reorder/validation ready for Cloudinary)
  - My Listings / Pending / Approved / Rejected (search, status filter, pagination, rejection reason banner, Edit / Preview / Resubmit / Mark as Rented / Deactivate / Delete with confirmation dialogs)
  - My Enquiries (privacy-protected demo enquiries with Step 04 Chat CTA)
  - Profile Settings (photo preview, profile fields, preferred language sync, change password validation UI)
- Status workflow rules (`Draft`, `Pending`, `Approved`, `Rejected`, `Rented`, `Deactivated`) in `src/services/roomService.js`

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS v3, React Router DOM, Lucide React
- **Maps:** Leaflet + React Leaflet + OpenStreetMap

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Lint:

```bash
npm run lint
```

## Planned Environment Variables (Future Steps)
- `VITE_API_BASE_URL` — Backend REST API base URL
- `VITE_AUTH_API_URL` — Authentication service URL (Step 04)
- `VITE_CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name for room photo uploads
- `VITE_CLOUDINARY_UPLOAD_PRESET` — Cloudinary unsigned upload preset

## Notice
- No real passwords, tokens, or secrets are stored in this repository.
- Official brand logo can be dropped into `src/components/common/Logo.jsx` without changing layout code.
