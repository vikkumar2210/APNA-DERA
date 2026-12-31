import { useCallback, useEffect, useState } from 'react';
import { Search, UserX, UserCheck, AlertCircle } from 'lucide-react';
import { adminApi } from '../../services/adminService';
import ConfirmDialog from '../owner/ConfirmDialog';

export default function AdminPeopleView({ mode = 'users', onChanged }) {
  const [users, setUsers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmState, setConfirmState] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (mode === 'users') {
        const res = await adminApi.listUsers(
          new URLSearchParams({
            ...(query ? { q: query } : {}),
            ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
          }).toString()
        );
        setUsers(res.users || []);
      } else {
        const res = await adminApi.listOwners();
        setOwners(res.owners || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [mode, query, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleUserStatus = async (userId, nextStatus) => {
    try {
      await adminApi.setUserStatus(userId, nextStatus);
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
          {mode === 'users' ? 'User Management' : 'Room Owner Management'}
        </h1>
        <p className="text-sm text-slate-600">
          {mode === 'users'
            ? 'Unified user accounts. Password hashes and authentication tokens are never exposed.'
            : 'Room owners use the exact same unified USER account — no second account system exists.'}
        </p>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {mode === 'users' && (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-soft sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by user ID, name, email, or mobile..."
                className="input-field pl-9"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field sm:w-44"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#DCE6EE] bg-white p-10 text-center text-sm font-semibold text-slate-500">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD6E2] bg-white p-12 text-center text-sm font-semibold text-slate-500">
              No registered users found yet. Register via /register to see live records.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#DCE6EE] bg-white shadow-soft">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="border-b border-[#E2E9F0] bg-[#F5F8FA] font-bold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3.5">User</th>
                    <th className="px-3 py-3.5">Contact</th>
                    <th className="px-3 py-3.5">Role / Status</th>
                    <th className="px-3 py-3.5">Listings</th>
                    <th className="px-3 py-3.5">Joined</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {users.map((u) => {
                    const isSuspended = u.accountStatus === 'Suspended';
                    return (
                      <tr key={u.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-[#0B2A44]">{u.name}</p>
                          <p className="font-mono text-[10px] text-slate-400">{u.id}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="text-[#0B2A44]">{u.email}</p>
                          <p className="text-slate-500">{u.phone}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="mr-1.5 rounded bg-[#0B2A44]/10 px-2 py-0.5 text-[10px] font-bold text-[#0B2A44]">
                            {u.role}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isSuspended
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-[#E6F6F3] text-[#0E7A68]'
                            }`}
                          >
                            {u.accountStatus}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 font-bold text-[#0B2A44]">
                          {u.listingCount}
                        </td>
                        <td className="px-3 py-3.5 text-slate-500">
                          {new Date(u.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {u.role !== 'SUPER_ADMIN' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: isSuspended ? 'Reactivate Account?' : 'Suspend Account?',
                                  message: `${isSuspended ? 'Restore' : 'Revoke sessions and suspend'} access for ${u.email}?`,
                                  variant: isSuspended ? 'primary' : 'danger',
                                  confirmLabel: isSuspended ? 'Reactivate' : 'Suspend',
                                  onConfirm: () =>
                                    handleToggleUserStatus(
                                      u.id,
                                      isSuspended ? 'Active' : 'Suspended'
                                    ),
                                })
                              }
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                                isSuspended
                                  ? 'bg-[#E6F6F3] text-[#0E7A68]'
                                  : 'border border-rose-200 bg-rose-50 text-rose-700'
                              }`}
                            >
                              {isSuspended ? (
                                <>
                                  <UserCheck className="h-3.5 w-3.5" /> Reactivate
                                </>
                              ) : (
                                <>
                                  <UserX className="h-3.5 w-3.5" /> Suspend
                                </>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {mode === 'owners' && (
        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-[#DCE6EE] bg-white p-10 text-center text-sm font-semibold text-slate-500">
              Loading room owners...
            </div>
          ) : owners.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD6E2] bg-white p-12 text-center text-sm font-semibold text-slate-500">
              No room owners with listings found yet.
            </div>
          ) : (
            owners.map((owner) => (
              <div
                key={owner.ownerId}
                className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0B2A44]">
                      {owner.name}
                      {!owner.isRegisteredAccount && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          DEMO OWNER
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {owner.email} · {owner.phone} · ID: <span className="font-mono">{owner.ownerId}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded-lg bg-[#F5F8FA] px-2.5 py-1 text-[#0B2A44]">
                      Total: {owner.listingCount}
                    </span>
                    <span className="rounded-lg bg-[#E6F6F3] px-2.5 py-1 text-[#0E7A68]">
                      Approved: {owner.approvedCount}
                    </span>
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700">
                      Pending: {owner.pendingCount}
                    </span>
                    <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700">
                      Rejected: {owner.rejectedCount}
                    </span>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 border-t border-[#EDF2F7] pt-3 sm:grid-cols-2 lg:grid-cols-3">
                  {owner.listings.slice(0, 6).map((l) => (
                    <div key={l.id} className="rounded-xl bg-[#F5F8FA] p-2.5 text-xs">
                      <p className="truncate font-bold text-[#0B2A44]">{l.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {l.locality} · ₹{Number(l.rent).toLocaleString('en-IN')}/mo · {l.listingStatus}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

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
