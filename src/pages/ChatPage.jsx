import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  ArrowLeft,
  Check,
  CheckCheck,
  MapPin,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { chatApi, getSocket } from '../services/chatService';
import ProtectedRoute from '../components/common/ProtectedRoute';

export default function ChatPage() {
  return (
    <ProtectedRoute
      title="Sign in to access Direct Owner Chat"
      message="Only authenticated conversation participants can access chat history and send messages. Backend validates room & participant permissions on every request."
    >
      <ChatContent />
    </ProtectedRoute>
  );
}

function ChatContent() {
  const { conversationId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const data = await chatApi.listConversations();
      setConversations(data.conversations || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // If navigated with ?roomId=... open/create conversation securely
  useEffect(() => {
    const roomId = searchParams.get('roomId');
    if (!roomId) return;
    let active = true;
    chatApi
      .openConversation(roomId)
      .then((res) => {
        if (!active) return;
        loadConversations();
        navigate(`/chat/${res.conversation.id}`, { replace: true });
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [searchParams, navigate, loadConversations]);

  // Load selected conversation history & join Socket.IO room
  useEffect(() => {
    if (!conversationId) {
      setActiveConv(null);
      setMessages([]);
      return;
    }

    let active = true;
    setError('');
    chatApi
      .getMessages(conversationId)
      .then((res) => {
        if (!active) return;
        setActiveConv(res.conversation);
        setMessages(res.messages || []);
        chatApi.markRead(conversationId).catch(() => {});
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    const socket = getSocket();
    if (socket) {
      socket.emit('chat:join', { conversationId });
      const handleIncoming = (msg) => {
        if (msg.conversationId === conversationId) {
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
          if (msg.receiverId === user?.id) {
            chatApi.markRead(conversationId).catch(() => {});
          }
        }
        loadConversations();
      };
      const handleRead = (payload) => {
        if (payload.conversationId === conversationId) {
          setMessages((prev) =>
            prev.map((m) =>
              m.senderId === user?.id ? { ...m, status: 'read', readAt: payload.readAt } : m
            )
          );
        }
      };
      socket.on('chat:message', handleIncoming);
      socket.on('chat:read', handleRead);

      return () => {
        active = false;
        socket.emit('chat:leave', { conversationId });
        socket.off('chat:message', handleIncoming);
        socket.off('chat:read', handleRead);
      };
    }

    return () => {
      active = false;
    };
  }, [conversationId, user?.id, loadConversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !conversationId) return;
    setError('');
    setSending(true);
    try {
      const res = await chatApi.sendMessage(conversationId, draft.trim());
      setMessages((prev) =>
        prev.some((m) => m.id === res.message.id) ? prev : [...prev, res.message]
      );
      setDraft('');
      loadConversations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="py-6 lg:py-10">
      <div className="container-app">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0B2A44]">
              Direct Owner Chat
            </h1>
            <p className="text-xs text-slate-600">
              Real-time Socket.IO messaging · Authenticated participants only.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F3] px-3 py-1 text-xs font-bold text-[#0E7A68]">
            <Lock className="h-3.5 w-3.5" />
            Participant Authorized
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid min-h-[540px] overflow-hidden rounded-3xl border border-[#DCE6EE] bg-white shadow-card md:grid-cols-12">
          {/* Conversations Sidebar */}
          <aside
            className={`border-r border-[#E2E9F0] md:col-span-4 ${
              conversationId ? 'hidden md:flex md:flex-col' : 'flex flex-col'
            }`}
          >
            <div className="border-b border-[#E2E9F0] bg-[#F5F8FA] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B2A44]">
              Conversations ({conversations.length})
            </div>

            <div className="flex-1 divide-y divide-[#EDF2F7] overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-8 text-center">
                  <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-bold text-[#0B2A44]">No conversations yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Open any Patna room listing and tap &ldquo;Chat With Owner&rdquo; to start a conversation.
                  </p>
                  <Link
                    to="/find-room"
                    className="mt-4 inline-block rounded-xl bg-[#14A38B] px-4 py-2 text-xs font-bold text-white"
                  >
                    Browse Rooms
                  </Link>
                </div>
              ) : (
                conversations.map((conv) => {
                  const active = conv.id === conversationId;
                  return (
                    <Link
                      key={conv.id}
                      to={`/chat/${conv.id}`}
                      className={`block px-4 py-3.5 transition ${
                        active ? 'bg-[#E6F6F3]' : 'hover:bg-[#F5F8FA]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[#0B2A44]">
                          {conv.otherPartyName}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="rounded-full bg-[#14A38B] px-2 py-0.5 text-[10px] font-bold text-white">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] font-semibold text-[#0E7A68]">
                        {conv.roomTitle}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {conv.lastMessagePreview || 'Conversation started'}
                      </p>
                    </Link>
                  );
                })
              )}
            </div>
          </aside>

          {/* Active Chat Thread */}
          <section
            className={`flex flex-col md:col-span-8 ${
              conversationId ? 'flex' : 'hidden md:flex'
            }`}
          >
            {!activeConv ? (
              <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                <MessageSquare className="h-10 w-10 text-slate-300" />
                <p className="mt-3 text-base font-extrabold text-[#0B2A44]">
                  Select a conversation
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Every chat stays linked to a specific room listing so both seekers and owners keep full context.
                </p>
              </div>
            ) : (
              <>
                {/* Room Context Header */}
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E9F0] bg-[#0B2A44] px-4 py-3 text-white">
                  <div className="flex min-w-0 items-center gap-3">
                    <Link
                      to="/chat"
                      className="rounded-lg p-1 text-slate-200 hover:bg-white/10 md:hidden"
                      aria-label="Back to conversations"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold">
                        {activeConv.otherPartyName}
                      </p>
                      <p className="flex items-center gap-1 truncate text-[11px] text-[#5EEAD4]">
                        <MapPin className="h-3 w-3" />
                        {activeConv.roomTitle} · {activeConv.roomLocality}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/room/${activeConv.roomId}`}
                    className="shrink-0 rounded-lg border border-white/25 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/10"
                  >
                    View Room
                  </Link>
                </div>

                {/* Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto bg-[#F5F8FA] p-4">
                  {messages.length === 0 ? (
                    <p className="py-10 text-center text-xs text-slate-500">
                      No messages yet. Say hello to start discussing this room!
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const isMine = msg.senderId === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                              isMine
                                ? 'rounded-br-sm bg-[#0B2A44] text-white'
                                : 'rounded-bl-sm bg-white text-[#0B2A44]'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                isMine ? 'text-slate-300' : 'text-slate-400'
                              }`}
                            >
                              <span>{formatTime(msg.createdAt)}</span>
                              {isMine &&
                                (msg.status === 'read' ? (
                                  <CheckCheck className="h-3.5 w-3.5 text-[#5EEAD4]" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                {/* Composer */}
                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-[#E2E9F0] bg-white p-3"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message about this room..."
                    maxLength={2000}
                    className="input-field flex-1"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#14A38B] px-4 text-sm font-bold text-white transition hover:bg-[#108974] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
