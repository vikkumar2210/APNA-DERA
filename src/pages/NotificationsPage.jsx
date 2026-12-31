import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, MessageSquare, ShieldCheck, Info, Clock } from 'lucide-react';
import { useNotifications } from '../context/NotificationsContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import Button from '../components/common/Button';

const TYPE_ICONS = {
  CHAT_MESSAGE: MessageSquare,
  ENQUIRY: MessageSquare,
  LISTING_APPROVED: ShieldCheck,
  LISTING_REJECTED: ShieldCheck,
  LISTING_STATUS: Info,
  ACCOUNT: Info,
};

export default function NotificationsPage() {
  return (
    <ProtectedRoute
      title="Sign in to view Notifications"
      message="Stay updated on room enquiries, chat messages, listing review updates, and important account security alerts."
    >
      <NotificationsContent />
    </ProtectedRoute>
  );
}

function NotificationsContent() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState('all');

  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="py-10 lg:py-14">
      <div className="container-app max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2.5 text-3xl font-extrabold text-[#0B2A44]">
              <Bell className="h-7 w-7 text-[#14A38B]" />
              Notifications
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#14A38B] px-2.5 py-0.5 text-xs font-bold text-white">
                  {unreadCount} unread
                </span>
              )}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Real-time updates via Socket.IO when connected.
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={markAllAsRead}>
              <CheckCheck className="h-4 w-4 text-[#14A38B]" />
              Mark All Read
            </Button>
          )}
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filter === 'all'
                ? 'bg-[#0B2A44] text-white'
                : 'border border-[#DCE6EE] bg-white text-[#0B2A44]'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filter === 'unread'
                ? 'bg-[#14A38B] text-white'
                : 'border border-[#DCE6EE] bg-white text-[#0B2A44]'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD6E2] bg-white p-12 text-center">
              <Bell className="mx-auto h-10 w-10 text-slate-400" />
              <p className="mt-3 text-base font-extrabold text-[#0B2A44]">
                No notifications right now
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Updates about enquiries, chat messages, and listing statuses will appear here.
              </p>
            </div>
          ) : (
            visible.map((notif) => {
              const Icon = TYPE_ICONS[notif.type] || Info;
              return (
                <div
                  key={notif.id}
                  className={`flex items-start justify-between gap-4 rounded-2xl border p-4 shadow-soft transition ${
                    notif.isRead
                      ? 'border-[#E2E9F0] bg-white'
                      : 'border-[#14A38B]/40 bg-[#E6F6F3]/45'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        notif.isRead
                          ? 'bg-[#F5F8FA] text-slate-500'
                          : 'bg-[#14A38B] text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-[#0B2A44]">{notif.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {notif.message}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTime(notif.createdAt)}
                        </span>
                        {notif.link && (
                          <Link
                            to={notif.link}
                            onClick={() => !notif.isRead && markAsRead(notif.id)}
                            className="font-bold text-[#14A38B] hover:text-[#0B2A44]"
                          >
                            Open →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => markAsRead(notif.id)}
                      className="shrink-0 rounded-lg border border-[#14A38B]/30 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0E7A68] hover:bg-[#14A38B] hover:text-white"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
