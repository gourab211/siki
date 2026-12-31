import React, { useState } from 'react';
import { MessageCircle, Search, UserCheck, UserPlus } from 'lucide-react';
import type { Profile } from '../types';
import { Avatar } from './Avatar';

interface FriendsViewProps {
  profiles: Profile[];
  currentUid?: string | null;
  followingIds: Set<string>;
  followerIds: Set<string>;
  onToggleFollow: (targetUid: string, targetName: string) => Promise<void>;
  onStartMessage: (profile: Profile) => void;
  onOpenProfile: (uid: string) => void;
}

export const FriendsView: React.FC<FriendsViewProps> = ({
  profiles,
  currentUid,
  followingIds,
  followerIds,
  onToggleFollow,
  onStartMessage,
  onOpenProfile,
}) => {
  const [filter, setFilter] = useState<'all' | 'following' | 'followers'>('all');
  const [search, setSearch] = useState('');

  const others = profiles.filter((p) => p.uid !== currentUid);
  const filtered = others.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.displayName.toLowerCase().includes(search.toLowerCase()) ||
      p.username.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'following') return followingIds.has(p.uid);
    if (filter === 'followers') return followerIds.has(p.uid);
    return true;
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Friends & Creators
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Follow people, connect with friends, and start conversations
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find people by name or @username..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-white"
          />
        </div>

        <div className="flex gap-1.5 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
          {(
            [
              { id: 'all', label: 'Discover' },
              { id: 'following', label: `Following (${followingIds.size})` },
              { id: 'followers', label: `Followers (${followerIds.size})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === t.id
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#111827]">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No people found here yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Invite friends to sign in on VibeSphere and their profiles will appear right here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((person) => {
            const isFollowing = followingIds.has(person.uid);
            const followsYou = followerIds.has(person.uid);
            return (
              <div
                key={person.uid}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]"
              >
                <button
                  type="button"
                  onClick={() => onOpenProfile(person.uid)}
                  className="flex items-center gap-3 text-left"
                >
                  <Avatar name={person.displayName} src={person.avatarUrl} size="md" ring={followsYou} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {person.displayName}
                    </p>
                    <p className="truncate text-xs text-slate-500">@{person.username}</p>
                    {followsYou && (
                      <span className="mt-0.5 inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                        Follows you
                      </span>
                    )}
                  </div>
                </button>

                {person.bio && (
                  <p className="mt-2.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                    {person.bio}
                  </p>
                )}

                <div className="mt-3.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void onToggleFollow(person.uid, person.displayName)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors ${
                      isFollowing
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        Follow
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartMessage(person)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    title="Send message"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Message
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
