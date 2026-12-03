import React, { useState, useEffect } from 'react';
import { Bell, Shield, HelpCircle } from 'lucide-react';
import { User, ActivityLog } from '../types';
import { api } from '../services/api';
import { timeAgo } from '../utils/time';
import { APP_FULL_NAME, ORG_NAME } from '../config/brand';

interface TopBarProps {
  currentUser: User | null;
  onOpenGuide: () => void;
  onOpenFaq: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentUser,
  onOpenGuide,
  onOpenFaq,
}) => {
  const [helpOpen, setHelpOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<ActivityLog[]>([]);
  const [seenAt, setSeenAt] = useState<string | null>(null);

  const loadNotifications = async () => {
    if (!currentUser) return;
    try {
      const data = await api.getActivity(10);
      setNotifications(data.logs);
      setSeenAt(data.notifications_seen_at);
    } catch {
      setNotifications([]);
    }
  };

  // Refresh on user switch and every 30s so new activity shows up without a reload
  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, [currentUser?.user_id]);

  const unreadCount = notifications.filter(
    (n) => n.user_id !== currentUser?.user_id && (!seenAt || n.created_at > seenAt)
  ).length;

  const toggleNotifications = async () => {
    const opening = !notificationOpen;
    setNotificationOpen(opening);
    if (opening) {
      await loadNotifications();
    } else if (unreadCount > 0) {
      // Mark as read when the panel closes so unread items stay highlighted while open
      try {
        const res = await api.markNotificationsSeen();
        setSeenAt(res.notifications_seen_at);
      } catch {
        /* keep current unread state */
      }
    }
  };

  const getWorkspaceTitle = () => {
    if (currentUser?.role === 'admin') return 'Administrator Panel Workspace';
    if (currentUser?.role === 'organizer') return 'Organizer Panel Workspace';
    return 'Participant Portal Workspace';
  };

  const getRoleLabel = () => {
    if (currentUser?.role === 'admin') return 'Administrator';
    if (currentUser?.role === 'organizer') return 'Event Organizer';
    return 'Student / Participant';
  };

  return (
    <div className="no-print relative z-20">
      <header className="bg-[#003a17] text-white px-6 h-20 flex items-center justify-between">
        {/* Left: Workspace Title & System Subtitle */}
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
            {getWorkspaceTitle()}
          </h1>
          <div className="text-xs font-black text-[#FFC600] tracking-wider uppercase font-sans-app mt-0.5">
            {ORG_NAME ? `${ORG_NAME} · ` : ''}{APP_FULL_NAME}
          </div>
        </div>

        {/* Right: notification bell, help menu, signed-in role */}
        <div className="flex items-center gap-4">
          {/* Notification bell */}
          <div className="relative">
            <button
              onClick={toggleNotifications}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-stone-200 hover:text-white transition-colors relative"
              title="Recent Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-stone-200 text-stone-800 z-50 text-xs overflow-hidden">
                <div className="font-bold text-stone-900 border-b border-stone-100 px-3 py-2.5 flex justify-between items-center">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="whitespace-nowrap text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-stone-400">No activity yet.</div>
                ) : (
                  <div className="max-h-96 overflow-y-auto divide-y divide-stone-100">
                    {notifications.map((n) => {
                      const isUnread = n.user_id !== currentUser?.user_id && (!seenAt || n.created_at > seenAt);
                      return (
                        <div key={n.log_id} className={`px-3 py-2.5 ${isUnread ? 'bg-emerald-50/60' : ''}`}>
                          <div className="flex justify-between gap-2">
                            <span className="font-bold text-stone-900 truncate">
                              {n.user_id === currentUser?.user_id ? 'You' : n.actor_name}
                            </span>
                            <span className="text-[10px] text-stone-400 shrink-0">{timeAgo(n.created_at)}</span>
                          </div>
                          <div className="text-[11px] text-stone-600 mt-0.5">{n.description}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Help menu */}
          <div className="relative">
            <button
              onClick={() => setHelpOpen(!helpOpen)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#FFC600] transition-colors"
              title="Help"
              aria-label="Help"
            >
              <HelpCircle size={19} />
            </button>
            {helpOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-2xl border border-stone-200 text-stone-800 z-50 text-xs overflow-hidden py-1">
                <button
                  onClick={() => {
                    onOpenGuide();
                    setHelpOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-stone-50"
                >
                  <div className="font-bold text-stone-900">Getting started guide</div>
                  <div className="text-[11px] text-stone-500">Step-by-step walkthrough for your role</div>
                </button>
                <button
                  onClick={() => {
                    onOpenFaq();
                    setHelpOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-stone-50 border-t border-stone-100"
                >
                  <div className="font-bold text-stone-900">FAQ for this page</div>
                  <div className="text-[11px] text-stone-500">Common questions, answered</div>
                </button>
              </div>
            )}
          </div>

          {/* Signed-in role (read-only) */}
          <div className="hidden sm:flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-lg text-xs font-bold">
            <Shield size={15} className="text-[#FFC600]" />
            <span>{getRoleLabel()}</span>
          </div>
        </div>
      </header>

      <div className="h-1 bg-[#FFC600] w-full" />
    </div>
  );
};
