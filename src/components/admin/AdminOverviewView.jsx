import {
  Users,
  Home,
  Building2,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Flag,
  MessageSquare,
  TrendingUp,
  MapPin,
  ScrollText,
  ShieldAlert,
} from 'lucide-react';

export default function AdminOverviewView({ data, onNavigate }) {
  const summary = data?.summary || {};
  const analytics = data?.analytics || { statusDistribution: [], topLocalities: [], trend: [] };
  const logs = data?.recentAuditLogs || [];

  const cards = [
    { label: 'Total Registered Users', value: summary.totalUsers ?? 0, icon: Users, color: 'bg-[#0B2A44]/10 text-[#0B2A44]', go: 'users' },
    { label: 'Total Room Owners', value: summary.totalOwners ?? 0, icon: Home, color: 'bg-indigo-100 text-indigo-700', go: 'owners' },
    { label: 'Total Room Listings', value: summary.totalListings ?? 0, icon: Building2, color: 'bg-sky-100 text-sky-700', go: 'listings' },
    { label: 'Pending Approvals', value: summary.pendingApprovals ?? 0, icon: ClipboardCheck, color: 'bg-amber-100 text-amber-700', go: 'pending' },
    { label: 'Approved Rooms', value: summary.approvedRooms ?? 0, icon: CheckCircle2, color: 'bg-[#E6F6F3] text-[#14A38B]', go: 'listings' },
    { label: 'Rejected Rooms', value: summary.rejectedRooms ?? 0, icon: XCircle, color: 'bg-rose-100 text-rose-700', go: 'listings' },
    { label: 'Reported Listings', value: summary.reportedListings ?? 0, icon: Flag, color: 'bg-orange-100 text-orange-700', go: 'reports' },
    { label: 'Active Conversations', value: summary.activeConversations ?? 0, icon: MessageSquare, color: 'bg-teal-100 text-[#0E7A68]', go: 'chat-reports' },
  ];

  const maxStatus = Math.max(1, ...analytics.statusDistribution.map((s) => s.count));
  const maxLocality = Math.max(1, ...analytics.topLocalities.map((l) => l.count));
  const maxTrend = Math.max(
    1,
    ...analytics.trend.flatMap((t) => [t.users, t.listings, t.approvals])
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2A44]">
            Admin Dashboard Overview
          </h1>
          <p className="text-sm text-slate-600">
            Platform metrics, approval queues, and audit activity for APNA DERA Patna.
          </p>
        </div>
        {data?.dataMode === 'mixed-demo' && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            <ShieldAlert className="h-3.5 w-3.5" />
            Includes Clearly Marked Demo Seed Data
          </span>
        )}
      </div>

      {/* 8 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.go)}
              className="flex flex-col rounded-2xl border border-[#DCE6EE] bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-[#14A38B]/40 hover:shadow-card"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-3.5 text-3xl font-extrabold text-[#0B2A44]">{card.value}</p>
              <p className="mt-1 text-xs font-semibold text-slate-600">{card.label}</p>
            </button>
          );
        })}
      </div>

      {/* Analytics Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Room Status Distribution */}
        <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft lg:col-span-4">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A44]">
            <Building2 className="h-4 w-4 text-[#14A38B]" />
            Room Status Distribution
          </h2>
          <div className="mt-4 space-y-3">
            {analytics.statusDistribution.map((item) => (
              <div key={item.status}>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span className="text-[#0B2A44]">{item.status}</span>
                  <span className="text-slate-500">{item.count}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#F5F8FA]">
                  <div
                    className={`h-full rounded-full ${
                      item.status === 'Approved'
                        ? 'bg-[#14A38B]'
                        : item.status === 'Pending'
                          ? 'bg-amber-400'
                          : item.status === 'Rejected'
                            ? 'bg-rose-500'
                            : 'bg-[#0B2A44]'
                    }`}
                    style={{ width: `${(item.count / maxStatus) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Day Activity Trend */}
        <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft lg:col-span-4">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A44]">
            <TrendingUp className="h-4 w-4 text-[#14A38B]" />
            7-Day Activity Trend
          </h2>
          <div className="mt-5 flex h-44 items-end justify-between gap-2">
            {analytics.trend.map((day) => (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-36 w-full items-end justify-center gap-0.5">
                  <div
                    title={`Users: ${day.users}`}
                    className="w-2 rounded-t bg-[#0B2A44]"
                    style={{ height: `${Math.max(6, (day.users / maxTrend) * 100)}%` }}
                  />
                  <div
                    title={`Listings: ${day.listings}`}
                    className="w-2 rounded-t bg-[#14A38B]"
                    style={{ height: `${Math.max(6, (day.listings / maxTrend) * 100)}%` }}
                  />
                  <div
                    title={`Approvals: ${day.approvals}`}
                    className="w-2 rounded-t bg-amber-400"
                    style={{ height: `${Math.max(6, (day.approvals / maxTrend) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-500">{day.date}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-3 text-[10px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#0B2A44]" /> Users</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#14A38B]" /> Listings</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /> Approvals</span>
          </div>
        </div>

        {/* Top Localities */}
        <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft lg:col-span-4">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A44]">
            <MapPin className="h-4 w-4 text-[#14A38B]" />
            Top Patna Localities
          </h2>
          <div className="mt-4 space-y-3">
            {analytics.topLocalities.map((loc) => (
              <div key={loc.locality}>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span className="text-[#0B2A44]">{loc.locality}</span>
                  <span className="text-slate-500">{loc.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F5F8FA]">
                  <div
                    className="h-full rounded-full bg-[#14A38B]"
                    style={{ width: `${(loc.count / maxLocality) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Audit Activity */}
      <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A44]">
            <ScrollText className="h-4 w-4 text-[#14A38B]" />
            Recent Admin Activity Logs
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('logs')}
            className="text-xs font-bold text-[#14A38B] hover:text-[#0B2A44]"
          >
            View All Logs →
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">No admin actions recorded yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-[#EDF2F7] text-xs">
            {logs.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="rounded bg-[#E6F6F3] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0E7A68]">
                    {entry.actionType}
                  </span>
                  <span className="ml-2 text-slate-700">{entry.details}</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(entry.timestamp).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
