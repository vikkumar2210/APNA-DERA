import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_OWNER_ENQUIRIES,
  DEMO_OWNER_ID,
  DEMO_OWNER_LISTINGS,
  DEMO_OWNER_PROFILE,
} from '../data/ownerDemoData';
import { LISTING_STATUS } from '../data/localities';
import {
  canOwnerModifyListing,
  createRoomListingRecord,
  hasImportantPublicChanges,
  resolveOwnerSubmissionStatus,
} from '../services/roomService';

const OwnerDashboardContext = createContext(null);
const LISTINGS_KEY = 'apna-dera-owner-listings-v1';
const PROFILE_KEY = 'apna-dera-owner-profile-v1';

/**
 * Step 03 Demo Workspace State Provider
 * ------------------------------------------------------------------------
 * Uses clearly labeled demo data persisted in localStorage so owners can
 * test Draft / Pending / Edit / Re-review / Rented / Deactivate / Delete
 * flows before the backend API is connected.
 *
 * SECURITY NOTE: Real ownership authorization & admin approval MUST be
 * enforced server-side when the backend launches.
 */
export function OwnerDashboardProvider({ children }) {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = window.localStorage.getItem(PROFILE_KEY);
      return saved ? { ...DEMO_OWNER_PROFILE, ...JSON.parse(saved) } : DEMO_OWNER_PROFILE;
    } catch {
      return DEMO_OWNER_PROFILE;
    }
  });

  const [listings, setListings] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LISTINGS_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEMO_OWNER_LISTINGS;
    } catch {
      return DEMO_OWNER_LISTINGS;
    }
  });

  const [enquiries] = useState(DEMO_OWNER_ENQUIRIES);

  useEffect(() => {
    try {
      window.localStorage.setItem(LISTINGS_KEY, JSON.stringify(listings));
    } catch {
      // ignore quota/storage errors
    }
  }, [listings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore quota/storage errors
    }
  }, [profile]);

  const ownerId = profile.ownerId || DEMO_OWNER_ID;

  // Enforce ownership scope when exposing listings & enquiries
  const myListings = useMemo(
    () => listings.filter((item) => canOwnerModifyListing(item, ownerId)),
    [listings, ownerId]
  );

  const myEnquiries = useMemo(
    () => enquiries.filter((enq) => enq.ownerId === ownerId),
    [enquiries, ownerId]
  );

  const stats = useMemo(() => {
    return {
      totalRooms: myListings.length,
      pending: myListings.filter((l) => l.listingStatus === LISTING_STATUS.PENDING).length,
      approved: myListings.filter((l) => l.listingStatus === LISTING_STATUS.APPROVED).length,
      rejected: myListings.filter((l) => l.listingStatus === LISTING_STATUS.REJECTED).length,
      draft: myListings.filter((l) => l.listingStatus === LISTING_STATUS.DRAFT).length,
      rented: myListings.filter((l) => l.listingStatus === LISTING_STATUS.RENTED).length,
      deactivated: myListings.filter((l) => l.listingStatus === LISTING_STATUS.DEACTIVATED).length,
      totalEnquiries: myEnquiries.length,
    };
  }, [myListings, myEnquiries]);

  const saveListing = useCallback(
    (input, intent = 'submit', existingRoomId = null) => {
      let resultRecord = null;
      let triggeredReReview = false;

      setListings((prev) => {
        const existing = existingRoomId
          ? prev.find((item) => item.roomId === existingRoomId)
          : null;

        if (existing && !canOwnerModifyListing(existing, ownerId)) {
          return prev;
        }

        const importantChanged = existing
          ? hasImportantPublicChanges(existing, input)
          : false;
        const nextStatus = resolveOwnerSubmissionStatus(
          existing?.listingStatus,
          intent,
          importantChanged
        );

        if (
          existing?.listingStatus === LISTING_STATUS.APPROVED &&
          nextStatus === LISTING_STATUS.PENDING
        ) {
          triggeredReReview = true;
        }

        const record = createRoomListingRecord(
          {
            ...input,
            listingStatus: nextStatus,
            adminRejectionReason:
              nextStatus === LISTING_STATUS.PENDING
                ? null
                : existing?.adminRejectionReason ?? null,
          },
          ownerId,
          existing
        );
        resultRecord = record;

        if (existing) {
          return prev.map((item) => (item.roomId === existing.roomId ? record : item));
        }
        return [record, ...prev];
      });

      return { record: resultRecord, triggeredReReview };
    },
    [ownerId]
  );

  const deleteListing = useCallback(
    (roomId) => {
      setListings((prev) =>
        prev.filter((item) => !(item.roomId === roomId && canOwnerModifyListing(item, ownerId)))
      );
    },
    [ownerId]
  );

  const markAsRented = useCallback(
    (roomId) => {
      setListings((prev) =>
        prev.map((item) =>
          item.roomId === roomId && canOwnerModifyListing(item, ownerId)
            ? {
                ...item,
                listingStatus: LISTING_STATUS.RENTED,
                availability: 'Upcoming',
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
    },
    [ownerId]
  );

  const deactivateListing = useCallback(
    (roomId) => {
      setListings((prev) =>
        prev.map((item) =>
          item.roomId === roomId && canOwnerModifyListing(item, ownerId)
            ? {
                ...item,
                listingStatus: LISTING_STATUS.DEACTIVATED,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
    },
    [ownerId]
  );

  const resubmitForReview = useCallback(
    (roomId) => {
      setListings((prev) =>
        prev.map((item) =>
          item.roomId === roomId && canOwnerModifyListing(item, ownerId)
            ? {
                ...item,
                listingStatus: LISTING_STATUS.PENDING,
                adminRejectionReason: null,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
    },
    [ownerId]
  );

  const updateProfile = useCallback((updates) => {
    setProfile((prev) => ({
      ...prev,
      name: updates.name ?? prev.name,
      email: updates.email ?? prev.email,
      phone: updates.phone ?? prev.phone,
      profilePhoto: updates.profilePhoto ?? prev.profilePhoto,
      preferredLanguage: updates.preferredLanguage ?? prev.preferredLanguage,
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setListings(DEMO_OWNER_LISTINGS);
    setProfile(DEMO_OWNER_PROFILE);
  }, []);

  return (
    <OwnerDashboardContext.Provider
      value={{
        profile,
        myListings,
        myEnquiries,
        stats,
        saveListing,
        deleteListing,
        markAsRented,
        deactivateListing,
        resubmitForReview,
        updateProfile,
        resetDemoData,
      }}
    >
      {children}
    </OwnerDashboardContext.Provider>
  );
}

export function useOwnerDashboard() {
  const ctx = useContext(OwnerDashboardContext);
  if (!ctx) {
    throw new Error('useOwnerDashboard must be used within an OwnerDashboardProvider');
  }
  return ctx;
}
