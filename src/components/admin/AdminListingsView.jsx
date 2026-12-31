import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  Edit3,
  CheckCheck,
  PowerOff,
  AlertCircle,
  X,
} from 'lucide-react';
import { adminApi } from '../../services/adminService';
import OwnerStatusBadge from '../owner/OwnerStatusBadge';
import ConfirmDialog from '../owner/ConfirmDialog';
import Button from '../common/Button';

export default function AdminListingsView({ pendingOnly = false, onChanged }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(pendingOnly ? 'Pending' : 'ALL');
  const [typeFilter, setTypeFilter] = useState('');

  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [editModal, setEditModal] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = pendingOnly
        ? await adminApi.listPending()
        : await adminApi.listListings(
            new URLSearchParams({
              ...(query ? { q: query } : {}),
              ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
              ...(typeFilter ? { type: typeFilter } : {}),
            }).toString()
          );
      setListings(res.listings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [pendingOnly, query, statusFilter, typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (item) => {
    try {
      await adminApi.approveListing(item.id);
      load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim() || rejectReason.trim().length < 5) {
      setError('Enter a clear rejection reason (minimum 5 characters).');
      return;
    }
    try {
      await adminApi.rejectListing(rejectModal.id, rejectReason.trim());
      setRejectModal(null);
      setRejectReason('');
      load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminApi.editListing(editModal.id, {
        title: editModal.title,
        locality: editModal.locality,
        rent: editModal.rent,
        deposit: editModal.deposit,
        description: editModal.description,
      });
      setEditModal(null);
      load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await adminApi.setListingStatus(id, status);
      load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteListing(id);
      setConfirmState(null);
      load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B2A44]">
          {pendingOnly ? 'Pending Approvals' : 'Room Listings Management'}
        </h1>
        <p className="text-sm text-slate-600">
          {pendingOnly
            ? 'Review submitted rooms before publishing. All approvals & rejections are recorded in immutable audit logs.'
            : 'Search, filter, edit, approve, reject, deactivate, mark rented, or remove listings.'}
        </p>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!pendingOnly && (
        <div className="grid gap-3 rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-soft sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, ID, or locality..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="ALL">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Rented">Rented</option>
            <option value="Deactivated">Deactivated</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All Room Types</option>
            <option value="Single Room">Single Room</option>
            <option value="Shared Room">Shared Room</option>
            <option value="PG">PG</option>
            <option value="1 BHK">1 BHK</option>
            <option value="2 BHK">2 BHK</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#DCE6EE] bg-white p-10 text-center text-sm font-semibold text-slate-500">
          Loading listings...
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD6E2] bg-white p-12 text-center text-sm font-semibold text-slate-500">
          {pendingOnly ? 'No pending listings waiting for review.' : 'No listings match your search.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#DCE6EE] bg-white shadow-soft">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-[#E2E9F0] bg-[#F5F8FA] font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Room / ID</th>
                <th className="px-3 py-3.5">Locality</th>
                <th className="px-3 py-3.5">Rent / Deposit</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F7]">
              {listings.map((item) => (
                <tr key={item.id} className="align-top hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#0B2A44]">{item.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {item.id} · {item.type} {item.isDemo ? '· DEMO' : ''}
                    </p>
                    {item.adminRejectionReason && (
                      <p className="mt-1 rounded bg-rose-50 px-2 py-1 text-[10px] text-rose-700">
                        Rejection reason: {item.adminRejectionReason}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3.5 font-semibold text-[#0B2A44]">{item.locality}</td>
                  <td className="px-3 py-3.5">
                    <p className="font-extrabold text-[#0B2A44]">₹{Number(item.rent).toLocaleString('en-IN')}/mo</p>
                    <p className="text-[10px] text-slate-500">Dep: ₹{Number(item.deposit || 0).toLocaleString('en-IN')}</p>
                  </td>
                  <td className="px-3 py-3.5">
                    <OwnerStatusBadge status={item.listingStatus} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {item.listingStatus !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(item)}
                          title="Approve Listing"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#14A38B] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#108974]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                      )}
                      {item.listingStatus !== 'Rejected' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectReason('');
                            setRejectModal(item);
                          }}
                          title="Reject Listing"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-600 hover:text-white"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditModal({ ...item })}
                        title="Edit"
                        className="rounded-lg border border-[#DCE6EE] p-1.5 text-[#0B2A44] hover:border-[#14A38B]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, 'Rented')}
                        title="Mark Rented"
                        className="rounded-lg border border-sky-200 bg-sky-50 p-1.5 text-sky-700"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, 'Deactivated')}
                        title="Deactivate"
                        className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600"
                      >
                        <PowerOff className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            title: 'Delete Listing Permanently?',
                            message: `Remove "${item.title}" from the platform? This action is audit-logged.`,
                            onConfirm: () => handleDelete(item.id),
                          })
                        }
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
      )}

      {/* Reject Reason Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#0B2A44]/60 backdrop-blur-sm" onClick={() => setRejectModal(null)} />
          <form onSubmit={handleRejectSubmit} className="relative z-10 w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-extrabold text-[#0B2A44]">Reject Listing</h3>
              <button type="button" onClick={() => setRejectModal(null)} className="text-slate-400 hover:text-[#0B2A44]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Provide a clear reason for rejecting <strong>{rejectModal.title}</strong>. This reason will be visible to the room owner.
            </p>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Missing clear bathroom photos or rent discrepancy..."
              className="input-field"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setRejectModal(null)}>Cancel</Button>
              <Button type="submit" variant="navy" size="sm">Confirm Rejection</Button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#0B2A44]/60 backdrop-blur-sm" onClick={() => setEditModal(null)} />
          <form onSubmit={handleEditSubmit} className="relative z-10 w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-extrabold text-[#0B2A44]">Edit Listing Details</h3>
              <button type="button" onClick={() => setEditModal(null)} className="text-slate-400 hover:text-[#0B2A44]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="label-field">Title</label>
                <input
                  className="input-field"
                  value={editModal.title}
                  onChange={(e) => setEditModal({ ...editModal, title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-field">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    className="input-field"
                    value={editModal.rent}
                    onChange={(e) => setEditModal({ ...editModal, rent: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-field">Deposit (₹)</label>
                  <input
                    type="number"
                    className="input-field"
                    value={editModal.deposit}
                    onChange={(e) => setEditModal({ ...editModal, deposit: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="label-field">Description</label>
                <textarea
                  rows={3}
                  className="input-field"
                  value={editModal.description || ''}
                  onChange={(e) => setEditModal({ ...editModal, description: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditModal(null)}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm">Save Changes</Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
