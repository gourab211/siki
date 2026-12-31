import React from 'react';
import { Bell, CheckCheck, Heart, MessageCircle, Sparkles, Trash2, UserPlus, Users } from 'lucide-react';
import type { NotificationItem, NotificationType } from '../types';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/media';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  currentUid?: string | null;
  onMarkRead: (id: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRequireSignIn: () => void;
}

const NOTIF_ICON: Record<NotificationType, React.ReactNode> = {
  like: <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />,
  comment: <MessageCircle className="h-3.5 w-3.5 text-blue-500" />,
  follow: <UserPlus className="h-3.5 w-3.5 text-indigo-500" />,
  message: <MessageCircle className="h-3.5 w-3.5 text-fuchsia-500" />,
  group_join: <Users className="h-3.5 w-3.5 text-emerald-500" />,
  story_reply: <Sparkles className="h-3.5 w-3.5 text-amber-500" />,
};

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  currentUid,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onRequireSignIn,
}) => {
  if (!currentUid) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs dark:border-slate-800 dark:bg-[#111827]">
        <Bell className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
        <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
          Stay in the loop
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Sign in to see reactions, comments, follows, and story replies.
        </p>
        <button
          type="button"
          onClick={onRequireSignIn}
          className="mt-4 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Notifications
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void onMarkAllRead()}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
          >
            <CheckCheck className="h-3.5 w-3.5 text-blue-600" />
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#111827]">
          <Bell className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            No notifications yet
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && void onMarkRead(n.id)}
              className={`flex cursor-pointer items-center gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                !n.read ? 'bg-blue-50/50 dark:bg-blue-500/10' : ''
              }`}
            >
              <div className="relative">
                <Avatar name={n.actorName} src={n.actorAvatar} size="sm" />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-xs dark:bg-[#111827]">
                  {NOTIF_ICON[n.type]}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  <span className="font-bold">{n.actorName}</span> {n.text}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">{formatRelativeTime(n.createdAt)}</p>
              </div>
              {!n.read && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void onDelete(n.id);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/15"
                title="Remove notification"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
