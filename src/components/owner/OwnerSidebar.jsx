import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ListChecks,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  UserCog,
  Search,
  X,
} from 'lucide-react';
import { useOwnerDashboard } from '../../context/OwnerDashboardContext';

export const OWNER_SECTIONS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'add-room', label: 'Add New Room', icon: PlusCircle },
  { id: 'listings', label: 'My Listings', icon: ListChecks, countKey: 'totalRooms' },
  { id: 'pending', label: 'Pending Listings', icon: Clock, countKey: 'pending' },
  { id: 'approved', label: 'Approved Listings', icon: CheckCircle2, countKey: 'approved' },
  { id: 'rejected', label: 'Rejected Listings', icon: XCircle, countKey: 'rejected' },
  { id: 'enquiries', label: 'My Enquiries', icon: MessageSquare, countKey: 'totalEnquiries' },
  { id: 'profile', label: 'Profile Settings', icon: UserCog },
];

export default function OwnerSidebar({
  activeSection,
  onSelectSection,
  isMobile = false,
  onCloseMobile,
}) {
  const { profile, stats } = useOwnerDashboard();

  const handleClick = (id) => {
    onSelectSection(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <div
      className={`flex h-full flex-col bg-[#0B2A44] text-white ${
        isMobile ? 'w-72' : 'rounded-2xl shadow-card'
      }`}
    >
      {/* Profile Mini Header */}
      <div className="flex items-start justify-between gap-2 border-b border-white/10 p-5">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#5EEAD4]">
            Owner Workspace
          </p>
          <p className="mt-1 truncate text-sm font-extrabold text-white">
            {profile.name}
          </p>
          <p className="truncate text-[11px] text-slate-300">{profile.email}</p>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close dashboard menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 p-3" aria-label="Owner dashboard navigation">
        {OWNER_SECTIONS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const count = item.countKey ? stats[item.countKey] : null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleClick(item.id)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                active
                  ? 'bg-[#14A38B] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof count === 'number' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-white/25 text-white'
                      : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Unified Account Footer Link */}
      <div className="border-t border-white/10 p-3">
        <Link
          to="/find-room"
          onClick={onCloseMobile}
          className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-[#5EEAD4] transition hover:bg-white/10"
        >
          <Search className="h-4 w-4" />
          Switch to Find Rooms
        </Link>
      </div>
    </div>
  );
}
