import React, { useState } from 'react';
import { Check, Plus, Users } from 'lucide-react';
import type { Group, GroupMember, Post } from '../types';

interface CommunitiesViewProps {
  groups: Group[];
  membersByGroup: Record<string, GroupMember[]>;
  posts: Post[];
  currentUid?: string | null;
  onCreateGroup: () => void;
  onToggleJoin: (group: Group) => Promise<void>;
  onPostInGroup: (groupId: string) => void;
}

export const CommunitiesView: React.FC<CommunitiesViewProps> = ({
  groups,
  membersByGroup,
  posts,
  currentUid,
  onCreateGroup,
  onToggleJoin,
  onPostInGroup,
}) => {
  const [category, setCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(groups.map((g) => g.category)))];
  const filtered = category === 'All' ? groups : groups.filter((g) => g.category === category);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Communities
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Join groups built around your favorite hobbies & topics
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateGroup}
          className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          New Group
        </button>
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              category === cat
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-400 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {filtered.map((group) => {
          const members = membersByGroup[group.id] || [];
          const joined = currentUid ? members.some((m) => m.ownerId === currentUid) : false;
          const groupPostCount = posts.filter((p) => p.groupId === group.id).length;

          return (
            <div
              key={group.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-[#111827]"
            >
              <div
                className="relative h-32 w-full bg-slate-200 dark:bg-slate-800"
                style={
                  !group.coverUrl
                    ? {
                        background:
                          group.bgGradient || 'linear-gradient(135deg, #2563eb 0%, #9333ea 100%)',
                      }
                    : undefined
                }
              >
                {group.coverUrl && (
                  <img src={group.coverUrl} alt={group.name} className="h-full w-full object-cover" />
                )}
                <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                  {group.category}
                </span>
                {group.isSample && (
                  <span className="absolute right-3 top-3 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    Preview
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {group.name}
                </h3>
                <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {group.description}
                </p>

                <div className="mt-3 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {members.length} {members.length === 1 ? 'member' : 'members'}
                  </span>
                  <span>·</span>
                  <span>{groupPostCount} posts</span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void onToggleJoin(group)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors ${
                      joined
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {joined ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Joined
                      </>
                    ) : (
                      'Join Group'
                    )}
                  </button>
                  {joined && !group.isSample && (
                    <button
                      type="button"
                      onClick={() => onPostInGroup(group.id)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Post
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
