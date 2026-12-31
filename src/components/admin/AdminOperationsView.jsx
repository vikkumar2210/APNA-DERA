import { useCallback, useEffect, useState } from 'react';
import {
  Flag,
  MessageSquareWarning,
  Bell,
  ScrollText,
  Send,
  Lock,
  Search,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { adminApi } from '../../services/adminService';
import Button from '../common/Button';

export default function AdminOperationsView({ section, onChanged }) {
  const [reports, setReports] = useState([]);
  const [chatData, setChatData] = useState({ conversationsMetadata: [], chatReports: [] });
  const [notifications, setNotifications] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logQuery, setLogQuery] = useState('');
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Audited Chat Message Inspection Modal
  const [inspectTarget, setInspectTarget] = useState(null);
  const [inspectReason, setInspectReason] = useState('');
  const [inspectedMessages, setInspectedMessages] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      if (section === 'reports') {
        const res = await adminApi.listReports();
        setReports(res.reports || []);
      } else if (section === 'chat-reports') {
        const res = await adminApi.listChatReports();
        setChatData(res);
      } else if (section === 'notifications') {
        const res = await adminApi.listNotifications();
        setNotifications(res.notifications || []);
      } else if (section === 'logs') {
        const res = await adminApi.listAuditLogs(logQuery ? `q=${encodeURIComponent(logQuery)}` : '');
        setLogs(res.logs || []);
      }
    } catch (err) {
      setError(err.message);
    }
  }, [section, logQuery]);

  useEffect(() => {
    load();
  }, [load]);

  const handleReportStatus = async (id, status) => {
    try {
      await adminApi.updateReport(id, { status });
      load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const res = await adminApi.sendAnnouncement(announcement.title, announcement.message);
      setAnnouncement({ title: '', message: '' });
      setFeedback(`Announcement sent to ${res.recipients} registered user account(s).`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleInspectSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await adminApi.inspectConversationMessages(
        inspectTarget.id,
        inspectReason.trim()
      );
      setInspectedMessages(res.messages || []);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl bg-[#E6F6F3] px-4 py-2.5 text-xs font-semibold text-[#0E7A68]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* REPORTS & COMPLAINTS */}
      {section === 'reports' && (
        <>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B2A44]">
              <Flag className="h-6 w-6 text-[#14A38B]" /> Reports &amp; Complaints
            </h1>
            <p className="text-sm text-slate-600">
              Review reported listings, pricing complaints, duplicates, and suspicious accounts.
            </p>
          </div>

          <div className="space-y-3">
            {reports.map((rep) => (
              <div key={rep.id} className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#0B2A44] px-2 py-0.5 text-[10px] font-bold text-white">
                        {rep.category}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                        {rep.status}
                      </span>
                      {rep.isDemo && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          DEMO
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-sm font-extrabold text-[#0B2A44]">{rep.reason}</h2>
                    <p className="text-xs font-semibold text-[#0E7A68]">{rep.targetTitle}</p>
                    <p className="mt-1 text-xs text-slate-600">{rep.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Under Review', 'Resolved', 'Rejected'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleReportStatus(rep.id, st)}
                        className="rounded-lg border border-[#DCE6EE] bg-[#F5F8FA] px-2.5 py-1 text-[11px] font-bold text-[#0B2A44] hover:border-[#14A38B] hover:bg-[#E6F6F3]"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* CHAT REPORTS (Privacy-first metadata) */}
      {section === 'chat-reports' && (
        <>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B2A44]">
              <MessageSquareWarning className="h-6 w-6 text-[#14A38B]" /> Chat Reports &amp; Metadata
            </h1>
            <p className="text-sm text-slate-600">
              Private chat messages are hidden by default. Access requires an investigation reason and creates an immutable audit log entry.
            </p>
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-[#14A38B]/25 bg-[#E6F6F3] p-4 text-xs text-[#0B2A44]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#14A38B]" />
            <span>
              Privacy Control Active: Only conversation metadata (room, participant count, message count, timestamp) is displayed below.
            </span>
          </div>

          <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft">
            <h2 className="text-sm font-extrabold text-[#0B2A44]">
              Conversation Metadata ({chatData.conversationsMetadata.length})
            </h2>
            {chatData.conversationsMetadata.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No active conversations recorded yet.</p>
            ) : (
              <div className="mt-3 divide-y divide-[#EDF2F7] text-xs">
                {chatData.conversationsMetadata.map((conv) => (
                  <div key={conv.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-[#0B2A44]">{conv.roomTitle}</p>
                      <p className="text-slate-500">
                        {conv.roomLocality} · {conv.messageCount} messages · {conv.participantCount} participants
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setInspectTarget(conv);
                        setInspectReason('');
                        setInspectedMessages(null);
                      }}
                    >
                      Investigate (Audited)
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* NOTIFICATIONS & ANNOUNCEMENTS */}
      {section === 'notifications' && (
        <>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B2A44]">
              <Bell className="h-6 w-6 text-[#14A38B]" /> Platform Notifications
            </h1>
            <p className="text-sm text-slate-600">
              Broadcast important announcements to registered APNA DERA users.
            </p>
          </div>

          <form onSubmit={handleSendAnnouncement} className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft">
            <h2 className="text-sm font-extrabold text-[#0B2A44]">Send Platform Announcement</h2>
            <input
              type="text"
              required
              placeholder="Announcement Title"
              value={announcement.title}
              onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
              className="input-field"
            />
            <textarea
              rows={3}
              required
              placeholder="Announcement message for Patna room seekers and owners..."
              value={announcement.message}
              onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
              className="input-field"
            />
            <Button type="submit" variant="primary" size="sm">
              <Send className="h-4 w-4" /> Send Announcement
            </Button>
          </form>

          <div className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft">
            <h2 className="text-sm font-extrabold text-[#0B2A44]">Recent Notifications ({notifications.length})</h2>
            <div className="mt-3 divide-y divide-[#EDF2F7] text-xs">
              {notifications.length === 0 ? (
                <p className="py-3 text-slate-500">No platform notifications yet.</p>
              ) : (
                notifications.slice(0, 15).map((n) => (
                  <div key={n.id} className="py-2.5">
                    <p className="font-bold text-[#0B2A44]">{n.title}</p>
                    <p className="text-slate-600">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* IMMUTABLE AUDIT LOGS */}
      {section === 'logs' && (
        <>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B2A44]">
              <ScrollText className="h-6 w-6 text-[#14A38B]" /> Immutable Activity Logs
            </h1>
            <p className="text-sm text-slate-600">
              Read-only audit trail. Logs cannot be edited or deleted through the admin dashboard.
            </p>
          </div>

          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={logQuery}
              onChange={(e) => setLogQuery(e.target.value)}
              placeholder="Search action, admin email, target..."
              className="input-field pl-9"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#DCE6EE] bg-white shadow-soft">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-[#E2E9F0] bg-[#F5F8FA] font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-3 py-3">Admin</th>
                  <th className="px-3 py-3">Target</th>
                  <th className="px-3 py-3">Details</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {logs.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#E6F6F3] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0E7A68]">
                        {entry.actionType}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-medium text-[#0B2A44]">{entry.adminEmail || entry.adminId}</td>
                    <td className="px-3 py-3 font-mono text-[10px] text-slate-500">
                      {entry.targetType}:{entry.targetId}
                    </td>
                    <td className="px-3 py-3 text-slate-700">{entry.details}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(entry.timestamp).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Audited Chat Inspection Modal */}
      {inspectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#0B2A44]/60 backdrop-blur-sm" onClick={() => setInspectTarget(null)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated space-y-4">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-extrabold text-[#0B2A44]">
                Authorized Chat Investigation
              </h3>
              <button type="button" onClick={() => setInspectTarget(null)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Viewing messages for <strong>{inspectTarget.roomTitle}</strong> will be permanently recorded in Activity Logs.
            </p>
            {!inspectedMessages ? (
              <form onSubmit={handleInspectSubmit} className="space-y-3">
                <textarea
                  rows={2}
                  required
                  value={inspectReason}
                  onChange={(e) => setInspectReason(e.target.value)}
                  placeholder="Enter complaint ticket / investigation reason (min 10 chars)..."
                  className="input-field"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setInspectTarget(null)}>Cancel</Button>
                  <Button type="submit" variant="navy" size="sm">Confirm &amp; Log Access</Button>
                </div>
              </form>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl bg-[#F5F8FA] p-3 text-xs">
                {inspectedMessages.length === 0 ? (
                  <p className="text-slate-500">No messages in this conversation.</p>
                ) : (
                  inspectedMessages.map((m) => (
                    <div key={m.id} className="rounded-lg bg-white p-2.5 shadow-sm">
                      <p className="font-mono text-[10px] text-slate-400">{m.senderId} · {new Date(m.createdAt).toLocaleString('en-IN')}</p>
                      <p className="mt-0.5 text-[#0B2A44]">{m.body}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
