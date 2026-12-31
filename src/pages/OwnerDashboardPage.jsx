import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Menu, ShieldAlert } from 'lucide-react';
import { LISTING_STATUS } from '../data/localities';
import { useOwnerDashboard } from '../context/OwnerDashboardContext';
import OwnerSidebar, { OWNER_SECTIONS } from '../components/owner/OwnerSidebar';
import DashboardOverview from '../components/owner/DashboardOverview';
import RoomListingForm from '../components/owner/RoomListingForm';
import MyListingsManager from '../components/owner/MyListingsManager';
import EnquiriesSection from '../components/owner/EnquiriesSection';
import ProfileSettings from '../components/owner/ProfileSettings';

const VALID_SECTION_IDS = OWNER_SECTIONS.map((s) => s.id);

export default function OwnerDashboardPage() {
  const { section } = useParams();
  const navigate = useNavigate();
  const { saveListing } = useOwnerDashboard();

  const activeSection = VALID_SECTION_IDS.includes(section) ? section : 'overview';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);

  useEffect(() => {
    if (section && !VALID_SECTION_IDS.includes(section)) {
      navigate('/owner/dashboard', { replace: true });
    }
  }, [section, navigate]);

  const handleSelectSection = (id) => {
    if (id !== 'add-room') {
      setEditingListing(null);
    }
    navigate(id === 'overview' ? '/owner/dashboard' : `/owner/dashboard/${id}`);
  };

  const handleEditListing = (listing) => {
    setEditingListing(listing);
    navigate('/owner/dashboard/add-room');
  };

  const handleAddNew = () => {
    setEditingListing(null);
    navigate('/owner/dashboard/add-room');
  };

  const currentMeta =
    OWNER_SECTIONS.find((s) => s.id === activeSection) || OWNER_SECTIONS[0];

  return (
    <div className="py-6 lg:py-8">
      <div className="container-app">
        {/* Demo Workspace Notice */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <span className="inline-flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>STEP 03 DEMO WORKSPACE:</strong> Managing clearly labeled local demo listings. Live authentication backend, server-side RBAC, Cloudinary uploads &amp; real-time chat (Step 04) are not connected yet.
            </span>
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2A44] px-3 py-1.5 text-xs font-bold text-white lg:hidden"
          >
            <Menu className="h-3.5 w-3.5" />
            {currentMeta.label}
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24">
              <OwnerSidebar
                activeSection={activeSection}
                onSelectSection={handleSelectSection}
              />
            </div>
          </aside>

          {/* Active Section Content */}
          <div className="min-w-0 lg:col-span-9">
            {activeSection === 'overview' && (
              <DashboardOverview
                onNavigate={handleSelectSection}
                onEditListing={handleEditListing}
              />
            )}
            {activeSection === 'add-room' && (
              <RoomListingForm
                key={editingListing?.roomId || 'new-room'}
                editingListing={editingListing}
                onSave={saveListing}
                onCancelEdit={(target = 'listings') => {
                  setEditingListing(null);
                  handleSelectSection(target);
                }}
              />
            )}
            {activeSection === 'listings' && (
              <MyListingsManager
                heading="My Listings"
                onEdit={handleEditListing}
                onAddNew={handleAddNew}
              />
            )}
            {activeSection === 'pending' && (
              <MyListingsManager
                fixedStatus={LISTING_STATUS.PENDING}
                heading="Pending Approval Listings"
                onEdit={handleEditListing}
                onAddNew={handleAddNew}
              />
            )}
            {activeSection === 'approved' && (
              <MyListingsManager
                fixedStatus={LISTING_STATUS.APPROVED}
                heading="Approved Listings"
                onEdit={handleEditListing}
                onAddNew={handleAddNew}
              />
            )}
            {activeSection === 'rejected' && (
              <MyListingsManager
                fixedStatus={LISTING_STATUS.REJECTED}
                heading="Rejected Listings"
                onEdit={handleEditListing}
                onAddNew={handleAddNew}
              />
            )}
            {activeSection === 'enquiries' && <EnquiriesSection />}
            {activeSection === 'profile' && <ProfileSettings />}
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0B2A44]/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full shadow-elevated">
            <OwnerSidebar
              activeSection={activeSection}
              onSelectSection={handleSelectSection}
              isMobile
              onCloseMobile={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
