import {
  LayoutDashboard,
  Building2,
  ClipboardCheck,
  Users,
  Home,
  MapPin,
  Flag,
  MessageSquareWarning,
  Bell,
  FileText,
  Settings,
  ScrollText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'listings', label: 'Room Listings', icon: Building2 },
  { id: 'pending', label: 'Pending Approvals', icon: ClipboardCheck, badgeKey: 'pendingApprovals' },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'owners', label: 'Room Owners', icon: Home },
  { id: 'localities', label: 'Localities', icon: MapPin },
  { id: 'reports', label: 'Reports & Complaints', icon: Flag, badgeKey: 'reportedListings' },
  { id: 'chat-reports', label: 'Chat Reports', icon: MessageSquareWarning },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'content', label: 'Website Content', icon: FileText },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'logs', label: 'Activity Logs', icon: ScrollText },
];

export default function AdminSidebar({
  admin,
  activeSection,
  onSelect,
  onLogout,
  summary = {},
  collapsed = false,
  onToggleCollapse,
  isMobile = false,
  onCloseMobile,
}) {
  return (
    <div
      className={`flex h-full flex-col bg-[#0B2A44] text-white transition-all duration-200 ${
        isMobile ? 'w-72' : collapsed ? 'w-[76px] rounded-2xl' : 'w-64 rounded-2xl'
      } shadow-card`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 p-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14A38B] text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight">APNA DERA</p>
              <p className="truncate text-[10px] font-bold uppercase tracking-widest text-[#5EEAD4]">
                Super Admin
              </p>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close admin menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-2.5" aria-label="Super Admin navigation">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const badgeVal = item.badgeKey ? summary[item.badgeKey] : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                if (onCloseMobile) onCloseMobile();
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                active
                  ? 'bg-[#14A38B] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </span>
              {(!collapsed || isMobile) && badgeVal > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-white/25 text-white' : 'bg-amber-400 text-[#0B2A44]'
                  }`}
                >
                  {badgeVal}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin Profile + Logout */}
      <div className="border-t border-white/10 p-3 space-y-2">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl bg-white/5 px-3 py-2">
            <p className="truncate text-xs font-bold text-white">{admin?.name || 'Super Admin'}</p>
            <p className="truncate text-[10px] text-slate-300">{admin?.email}</p>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/20 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}
