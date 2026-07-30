import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, BookOpen, CheckCheck, X, Check, AlertCircle, ChevronRight } from 'lucide-react';
import api from '../services/api';

const POLL_INTERVAL_MS = 30_000; // poll every 30s

const typeStyles = {
  book_issued: {
    icon: '📚',
    bg: 'from-emerald-500/10 to-emerald-500/5',
    border: 'border-emerald-500/20',
    badge: 'bg-emerald-500/20 text-emerald-300',
    dot: 'bg-emerald-400',
  },
  book_approved: {
    icon: '✅',
    bg: 'from-blue-500/10 to-blue-500/5',
    border: 'border-blue-500/20',
    badge: 'bg-blue-500/20 text-blue-300',
    dot: 'bg-blue-400',
  },
  book_rejected: {
    icon: '❌',
    bg: 'from-rose-500/10 to-rose-500/5',
    border: 'border-rose-500/20',
    badge: 'bg-rose-500/20 text-rose-300',
    dot: 'bg-rose-400',
  },
  book_due_soon: {
    icon: '⏰',
    bg: 'from-amber-500/10 to-amber-500/5',
    border: 'border-amber-500/20',
    badge: 'bg-amber-500/20 text-amber-300',
    dot: 'bg-amber-400',
  },
};

function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);
  const bellRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const [notifRes, countRes] = await Promise.all([
        api.get('/notifications/?page_size=20'),
        api.get('/notifications/unread-count/'),
      ]);
      setNotifications(notifRes.data.results ?? notifRes.data);
      setUnreadCount(countRes.data.unread_count ?? 0);
    } catch {
      // silently fail – don't interrupt the student's workflow
    }
  }, []);

  // Initial load + polling
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Close panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        bellRef.current &&
        !bellRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/mark-read/`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const handleMarkAllRead = async () => {
    setLoading(true);
    try {
      await api.post('/notifications/mark-all-read/');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {}
    setLoading(false);
  };

  const unreadNotifs = notifications.filter((n) => !n.is_read);
  const readNotifs = notifications.filter((n) => n.is_read);

  return (
    <div className="relative" id="notification-bell-container">
      {/* Bell Button */}
      <button
        ref={bellRef}
        id="notification-bell-btn"
        onClick={() => setOpen((prev) => !prev)}
        className={`relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200 ${
          open
            ? 'bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
        }`}
        aria-label="Notifications"
      >
        <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'animate-[wiggle_1s_ease-in-out_infinite]' : ''}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold bg-gradient-to-tr from-blue-500 to-cyan-400 text-white rounded-full px-1 shadow-lg shadow-blue-500/40 ring-2 ring-slate-950 animate-[pulse_2s_ease-in-out_infinite]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {open && (
        <div
          ref={panelRef}
          id="notification-panel"
          className="absolute right-0 mt-3 w-96 max-h-[500px] flex flex-col bg-slate-900/95 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl shadow-black/50 z-[9999] overflow-hidden"
          style={{
            animation: 'slideDown 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-md shadow-blue-500/30">
                <Bell className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-100">Notifications</p>
                {unreadCount > 0 && (
                  <p className="text-[10px] text-blue-400 font-medium">
                    {unreadCount} unread
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  disabled={loading}
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-blue-400 px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors font-medium"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  All read
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="overflow-y-auto flex-1 custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center">
                  <Bell className="w-7 h-7 text-slate-600" />
                </div>
                <p className="text-slate-400 text-sm font-medium">No notifications yet</p>
                <p className="text-slate-600 text-xs">
                  You'll be notified when your book borrow requests are updated.
                </p>
              </div>
            ) : (
              <div>
                {/* Unread */}
                {unreadNotifs.length > 0 && (
                  <div>
                    <p className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      New
                    </p>
                    {unreadNotifs.map((n) => (
                      <NotificationItem
                        key={n.id}
                        notification={n}
                        onMarkRead={handleMarkRead}
                      />
                    ))}
                  </div>
                )}

                {/* Read */}
                {readNotifs.length > 0 && (
                  <div>
                    <p className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      Earlier
                    </p>
                    {readNotifs.map((n) => (
                      <NotificationItem
                        key={n.id}
                        notification={n}
                        onMarkRead={handleMarkRead}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="border-t border-slate-800/80 px-4 py-2.5">
              <p className="text-[10px] text-slate-600 text-center">
                Showing last {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          15% { transform: rotate(-15deg); }
          30% { transform: rotate(12deg); }
          45% { transform: rotate(-8deg); }
          60% { transform: rotate(5deg); }
          75% { transform: rotate(-3deg); }
        }
      `}</style>
    </div>
  );
}

function NotificationItem({ notification: n, onMarkRead }) {
  const style = typeStyles[n.notification_type] ?? typeStyles.book_issued;

  return (
    <div
      className={`group relative mx-2 my-1 rounded-xl border transition-all duration-200 ${
        n.is_read
          ? 'bg-slate-900/30 border-slate-800/40 opacity-70'
          : `bg-gradient-to-r ${style.bg} ${style.border}`
      }`}
    >
      <div className="flex items-start gap-3 px-3 py-3">
        {/* Unread indicator dot */}
        {!n.is_read && (
          <div
            className={`mt-1 w-2 h-2 rounded-full shrink-0 ${style.dot} shadow-lg`}
          />
        )}
        {n.is_read && <div className="mt-1 w-2 h-2 shrink-0" />}

        {/* Icon */}
        <div className="text-lg leading-none mt-0.5 shrink-0">{style.icon}</div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-semibold leading-snug ${n.is_read ? 'text-slate-400' : 'text-slate-100'}`}>
            {n.title}
          </p>
          <p className={`text-[11px] mt-0.5 leading-relaxed ${n.is_read ? 'text-slate-600' : 'text-slate-400'}`}>
            {n.message}
          </p>
          <p className="text-[10px] text-slate-600 mt-1">{timeAgo(n.created_at)}</p>
        </div>

        {/* Mark read button */}
        {!n.is_read && (
          <button
            onClick={() => onMarkRead(n.id)}
            title="Mark as read"
            className="shrink-0 mt-0.5 p-1 rounded-lg text-slate-600 hover:text-blue-400 hover:bg-blue-500/10 transition-colors opacity-0 group-hover:opacity-100"
          >
            <Check className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
