import { X, MapPin, ShieldAlert, CheckCircle2, Users, BedDouble } from 'lucide-react';
import { sanitizeListingForPublicPreview } from '../../services/roomService';
import OwnerStatusBadge from './OwnerStatusBadge';
import Button from '../common/Button';

export default function ListingPreviewModal({ listing, open, onClose }) {
  if (!open || !listing) return null;

  // Strip private streetArea before rendering the public preview
  const publicData = sanitizeListingForPublicPreview(listing);
  const coverImage =
    publicData.images && publicData.images.length > 0 ? publicData.images[0].url : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-[#0B2A44]/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-elevated">
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E9F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-extrabold text-[#0B2A44]">
              Public Listing Preview
            </h2>
            <OwnerStatusBadge status={publicData.listingStatus || 'Draft'} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#F5F8FA] hover:text-[#0B2A44]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Exact private street/house address is automatically hidden from public view. Only approved listings appear publicly after admin review.
            </span>
          </div>

          {coverImage ? (
            <div className="overflow-hidden rounded-2xl border border-[#E2E9F0]">
              <img
                src={coverImage}
                alt={publicData.title}
                className="h-60 w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-[#CBD6E2] bg-[#F5F8FA] text-xs font-semibold text-slate-500">
              No photo attached yet
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-extrabold text-[#0B2A44]">
                  {publicData.title || 'Untitled Room'}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                  <MapPin className="h-4 w-4 text-[#14A38B]" />
                  {publicData.locality || 'Patna'}, Patna, Bihar (Approximate Area)
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-[#0B2A44]">
                  ₹{Number(publicData.monthlyRent || 0).toLocaleString('en-IN')}
                  <span className="text-xs font-medium text-slate-500"> / mo</span>
                </p>
                <p className="text-xs text-slate-500">
                  Deposit: ₹{Number(publicData.deposit || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {publicData.landmark && (
              <p className="mt-2 text-xs font-semibold text-slate-500">
                Nearby Landmark: {publicData.landmark}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#F5F8FA] p-4 text-xs sm:grid-cols-3">
            <div>
              <span className="text-slate-500">Room Type</span>
              <p className="mt-0.5 flex items-center gap-1 font-bold text-[#0B2A44]">
                <BedDouble className="h-3.5 w-3.5 text-[#14A38B]" />
                {publicData.roomType || '—'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Furnishing</span>
              <p className="mt-0.5 font-bold text-[#0B2A44]">
                {publicData.furnishing || '—'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Bathroom</span>
              <p className="mt-0.5 font-bold text-[#0B2A44]">
                {publicData.bathroom || '—'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Accommodation</span>
              <p className="mt-0.5 font-bold text-[#0B2A44]">
                {publicData.accommodationType || 'Independent'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Maintenance</span>
              <p className="mt-0.5 font-bold text-[#0B2A44]">
                {publicData.maintenanceCharges
                  ? `₹${Number(publicData.maintenanceCharges).toLocaleString('en-IN')}`
                  : 'None'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Minimum Stay</span>
              <p className="mt-0.5 font-bold text-[#0B2A44]">
                {publicData.minimumStay || 'Flexible'}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-[#0B2A44]">Description</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {publicData.description || 'No description provided yet.'}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-[#0B2A44]">Facilities</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {(publicData.facilities || []).length > 0 ? (
                publicData.facilities.map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#E6F6F3] px-2.5 py-1 text-xs font-semibold text-[#0E7A68]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {f}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">No facilities selected</span>
              )}
              {publicData.otherFacilities && (
                <span className="rounded-lg bg-[#F5F8FA] px-2.5 py-1 text-xs font-semibold text-[#0B2A44]">
                  {publicData.otherFacilities}
                </span>
              )}
            </div>
          </div>

          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-[#0B2A44]">
              <Users className="h-4 w-4 text-[#14A38B]" />
              Preferred Tenants
            </h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {(publicData.tenantPreferences || ['Any']).map((pref) => (
                <span
                  key={pref}
                  className="rounded-full border border-[#DCE6EE] bg-white px-3 py-1 text-xs font-semibold text-[#0B2A44]"
                >
                  {pref}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E2E9F0] bg-[#F5F8FA] px-6 py-3.5">
          <Button variant="navy" size="sm" onClick={onClose}>
            Close Preview
          </Button>
        </div>
      </div>
    </div>
  );
}
