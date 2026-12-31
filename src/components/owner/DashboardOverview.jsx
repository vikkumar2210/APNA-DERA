import {
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  PlusCircle,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { useOwnerDashboard } from '../../context/OwnerDashboardContext';
import OwnerStatusBadge from './OwnerStatusBadge';
import Button from '../common/Button';
import { LISTING_STATUS } from '../../data/localities';

export default function DashboardOverview({ onNavigate, onEditListing }) {
  const { stats, myListings, myEnquiries } = useOwnerDashboard();

  const summaryCards = [
    {
      label: 'Total Rooms',
      value: stats.totalRooms,
      icon: Building2,
      color: 'bg-[#0B2A44]/10 text-[#0B2A44]',
      target: 'listings',
    },
    {
      label: 'Pending Approval',
      value: stats.pending,
      icon: Clock,
      color: 'bg-amber-100 text-amber-700',
      target: 'pending',
    },
    {
      label: 'Approved Listings',
      value: stats.approved,
      icon: CheckCircle2,
      color: 'bg-[#E6F6F3] text-[#14A38B]',
      target: 'approved',
    },
    {
      label: 'Rejected Listings',
      value: stats.rejected,
      icon: XCircle,
      color: 'bg-rose-100 text-rose-700',
      target: 'rejected',
    },
    {
      label: 'Total Enquiries',
      value: stats.totalEnquiries,
      icon: MessageSquare,
      color: 'bg-sky-100 text-sky-700',
      target: 'enquiries',
    },
  ];

  const rejectedItems = myListings.filter(
    (item) => item.listingStatus === LISTING_STATUS.REJECTED
  );

  return (
    <div className="space-y-6">
      {/* Greeting + Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2A44]">
            Dashboard Overview
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Track your room listings, approval statuses, and demo enquiries in Patna.
          </p>
        </div>
        <Button variant="primary" onClick={() => onNavigate('add-room')}>
          <PlusCircle className="h-4 w-4" />
          Add New Room
        </Button>
      </div>

      {/* 5 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="flex flex-col rounded-2xl border border-[#DCE6EE] bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-[#14A38B]/40 hover:shadow-card"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-extrabold text-[#0B2A44]">
                {card.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600">{card.label}</p>
            </button>
          );
        })}
      </div>

      {/* Rejected Action Callout */}
      {rejectedItems.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h3 className="text-sm font-extrabold text-rose-900">
                  {rejectedItems.length} listing requires changes before re-submission
                </h3>
                <p className="mt-1 text-xs text-rose-800">
                  {rejectedItems[0].adminRejectionReason}
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onEditListing(rejectedItems[0])}
            >
              Edit &amp; Resubmit
            </Button>
          </div>
        </div>
      )}

      {/* Two Column Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Listings */}
        <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#0B2A44]">
              Recent Listings
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('listings')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#14A38B] hover:text-[#0B2A44]"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-[#EDF2F7]">
            {myListings.slice(0, 4).map((item) => (
              <div key={item.roomId} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {item.images?.[0]?.url && (
                      <img
                        src={item.images[0].url}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#0B2A44]">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.locality} · ₹{Number(item.monthlyRent).toLocaleString('en-IN')}/mo
                    </p>
                  </div>
                </div>
                <OwnerStatusBadge status={item.listingStatus} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Enquiries */}
        <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#0B2A44]">
              Recent Enquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#14A38B] hover:text-[#0B2A44]"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {myEnquiries.slice(0, 3).map((enq) => (
              <div
                key={enq.id}
                className="rounded-xl border border-[#EDF2F7] bg-[#F5F8FA] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#0B2A44]">
                    {enq.seekerDisplayName}
                  </p>
                  <span className="rounded-full bg-[#E6F6F3] px-2 py-0.5 text-[10px] font-bold text-[#0E7A68]">
                    {enq.status}
                  </span>
                </div>
                <p className="mt-1 truncate text-[11px] font-semibold text-slate-500">
                  {enq.roomTitle}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {enq.messagePreview}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Extra Status Breakdown Row */}
      <div className="grid gap-3 rounded-2xl border border-[#DCE6EE] bg-white p-4 text-xs shadow-soft sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl bg-[#F5F8FA] px-4 py-3">
          <span className="font-semibold text-slate-600">Drafts</span>
          <span className="text-sm font-extrabold text-[#0B2A44]">{stats.draft}</span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-[#F5F8FA] px-4 py-3">
          <span className="font-semibold text-slate-600">Marked Rented</span>
          <span className="text-sm font-extrabold text-[#0B2A44]">{stats.rented}</span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-[#F5F8FA] px-4 py-3">
          <span className="font-semibold text-slate-600">Deactivated</span>
          <span className="text-sm font-extrabold text-[#0B2A44]">{stats.deactivated}</span>
        </div>
      </div>
    </div>
  );
}
