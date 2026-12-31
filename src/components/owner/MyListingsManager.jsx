import { useMemo, useState } from 'react';
import {
  Search,
  Edit3,
  Eye,
  Trash2,
  CheckCheck,
  PowerOff,
  Send,
  AlertTriangle,
  PlusCircle,
} from 'lucide-react';
import { useOwnerDashboard } from '../../context/OwnerDashboardContext';
import { LISTING_STATUS } from '../../data/localities';
import OwnerStatusBadge from './OwnerStatusBadge';
import ConfirmDialog from './ConfirmDialog';
import ListingPreviewModal from './ListingPreviewModal';
import Button from '../common/Button';

const PAGE_SIZE = 5;

export default function MyListingsManager({
  fixedStatus = null,
  heading = 'My Listings',
  onEdit,
  onAddNew,
}) {
  const {
    myListings,
    deleteListing,
    markAsRented,
    deactivateListing,
    resubmitForReview,
  } = useOwnerDashboard();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(fixedStatus || 'ALL');
  const [page, setPage] = useState(1);
  const [previewListing, setPreviewListing] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const effectiveStatus = fixedStatus || statusFilter;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return myListings.filter((item) => {
      if (effectiveStatus !== 'ALL' && item.listingStatus !== effectiveStatus) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.locality} ${item.roomType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [myListings, effectiveStatus, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const formatDate = (iso) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  const openConfirm = (action, room) => {
    if (action === 'delete') {
      setConfirmState({
        title: 'Delete Listing?',
        message: `Are you sure you want to permanently delete "${room.title}" from your demo workspace?`,
        confirmLabel: 'Delete Listing',
        variant: 'danger',
        onConfirm: () => {
          deleteListing(room.roomId);
          setConfirmState(null);
        },
      });
    } else if (action === 'rented') {
      setConfirmState({
        title: 'Mark as Rented?',
        message: `"${room.title}" will be marked as Rented and removed from active availability.`,
        confirmLabel: 'Mark as Rented',
        variant: 'primary',
        onConfirm: () => {
          markAsRented(room.roomId);
          setConfirmState(null);
        },
      });
    } else if (action === 'deactivate') {
      setConfirmState({
        title: 'Deactivate Listing?',
        message: `"${room.title}" will be temporarily deactivated. Reactivating requires admin re-review.`,
        confirmLabel: 'Deactivate',
        variant: 'danger',
        onConfirm: () => {
          deactivateListing(room.roomId);
          setConfirmState(null);
        },
      });
    } else if (action === 'resubmit') {
      setConfirmState({
        title: 'Submit for Admin Review?',
        message: `"${room.title}" will move to Pending status for Super Admin verification.`,
        confirmLabel: 'Submit for Review',
        variant: 'primary',
        onConfirm: () => {
          resubmitForReview(room.roomId);
          setConfirmState(null);
        },
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2A44]">{heading}</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {filtered.length} listing(s) shown · Owners cannot self-approve listings.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={onAddNew}>
          <PlusCircle className="h-4 w-4" />
          Add New Room
        </Button>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-soft sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, locality, or room type..."
            className="input-field pl-10"
          />
        </div>
        {!fixedStatus && (
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter listings by status"
            className="input-field sm:w-48"
          >
            <option value="ALL">All Statuses</option>
            {Object.values(LISTING_STATUS).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Empty State */}
      {paginated.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD6E2] bg-white p-12 text-center">
          <h3 className="text-base font-extrabold text-[#0B2A44]">
            No listings found in this view
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or create a new Patna room listing.
          </p>
          <Button variant="primary" size="sm" className="mt-5" onClick={onAddNew}>
            <PlusCircle className="h-4 w-4" />
            Add New Room
          </Button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#DCE6EE] bg-white shadow-soft lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E9F0] bg-[#F5F8FA] text-xs font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Room</th>
                  <th className="px-4 py-3.5">Locality</th>
                  <th className="px-4 py-3.5">Rent</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {paginated.map((room) => (
                  <tr key={room.roomId} className="align-top transition hover:bg-[#F8FAFC]">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {room.images?.[0]?.url && (
                            <img
                              src={room.images[0].url}
                              alt={room.title}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#0B2A44]">{room.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {room.roomType} · {room.furnishing}
                          </p>
                          {room.listingStatus === LISTING_STATUS.REJECTED &&
                            room.adminRejectionReason && (
                              <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-800">
                                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                                <span>{room.adminRejectionReason}</span>
                              </p>
                            )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-semibold text-[#0B2A44]">
                      {room.locality}
                    </td>
                    <td className="px-4 py-4 font-extrabold text-[#0B2A44]">
                      ₹{Number(room.monthlyRent).toLocaleString('en-IN')}
                      <span className="block text-[11px] font-medium text-slate-500">
                        / month
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <OwnerStatusBadge status={room.listingStatus} />
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      {formatDate(room.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewListing(room)}
                          title="Preview"
                          className="rounded-lg border border-[#DCE6EE] p-1.5 text-[#0B2A44] hover:border-[#14A38B] hover:text-[#14A38B]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(room)}
                          title="Edit"
                          className="rounded-lg border border-[#DCE6EE] p-1.5 text-[#0B2A44] hover:border-[#14A38B] hover:text-[#14A38B]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        {(room.listingStatus === LISTING_STATUS.REJECTED ||
                          room.listingStatus === LISTING_STATUS.DRAFT ||
                          room.listingStatus === LISTING_STATUS.DEACTIVATED) && (
                          <button
                            type="button"
                            onClick={() => openConfirm('resubmit', room)}
                            title="Submit for Approval"
                            className="rounded-lg border border-[#14A38B]/40 bg-[#E6F6F3] p-1.5 text-[#0E7A68] hover:bg-[#14A38B] hover:text-white"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {room.listingStatus !== LISTING_STATUS.RENTED && (
                          <button
                            type="button"
                            onClick={() => openConfirm('rented', room)}
                            title="Mark as Rented"
                            className="rounded-lg border border-sky-200 bg-sky-50 p-1.5 text-sky-700 hover:bg-sky-600 hover:text-white"
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {room.listingStatus !== LISTING_STATUS.DEACTIVATED && (
                          <button
                            type="button"
                            onClick={() => openConfirm('deactivate', room)}
                            title="Deactivate"
                            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-600 hover:text-white"
                          >
                            <PowerOff className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openConfirm('delete', room)}
                          title="Delete"
                          className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="space-y-4 lg:hidden">
            {paginated.map((room) => (
              <div
                key={room.roomId}
                className="rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-soft"
              >
                <div className="flex gap-3">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {room.images?.[0]?.url && (
                      <img
                        src={room.images[0].url}
                        alt={room.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-extrabold text-[#0B2A44]">
                        {room.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {room.locality} · {room.roomType}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0B2A44]">
                        ₹{Number(room.monthlyRent).toLocaleString('en-IN')}/mo
                      </span>
                      <OwnerStatusBadge status={room.listingStatus} />
                    </div>
                  </div>
                </div>

                {room.listingStatus === LISTING_STATUS.REJECTED &&
                  room.adminRejectionReason && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>{room.adminRejectionReason}</span>
                    </div>
                  )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF2F7] pt-3">
                  <span className="text-[11px] text-slate-500">
                    Added {formatDate(room.createdAt)}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewListing(room)}
                      className="rounded-lg border border-[#DCE6EE] px-2.5 py-1 text-xs font-bold text-[#0B2A44]"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(room)}
                      className="rounded-lg border border-[#14A38B]/40 bg-[#E6F6F3] px-2.5 py-1 text-xs font-bold text-[#0E7A68]"
                    >
                      Edit
                    </button>
                    {room.listingStatus !== LISTING_STATUS.RENTED && (
                      <button
                        type="button"
                        onClick={() => openConfirm('rented', room)}
                        className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700"
                      >
                        Rented
                      </button>
                    )}
                    {room.listingStatus !== LISTING_STATUS.DEACTIVATED && (
                      <button
                        type="button"
                        onClick={() => openConfirm('deactivate', room)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-600"
                      >
                        Deactivate
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openConfirm('delete', room)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-[#DCE6EE] bg-white px-4 py-3 text-xs font-semibold text-slate-600 shadow-soft">
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <ListingPreviewModal
        open={Boolean(previewListing)}
        listing={previewListing}
        onClose={() => setPreviewListing(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
