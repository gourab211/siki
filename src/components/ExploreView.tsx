import React, { useMemo, useState } from 'react';
import { Film, Heart, MessageCircle, Search, X } from 'lucide-react';
import type { CommentItem, Post, Profile, Reaction } from '../types';
import { Avatar } from './Avatar';
import { TRENDING_TAGS } from '../utils/starterData';

interface ExploreViewProps {
  posts: Post[];
  profiles: Profile[];
  reactionsByPost: Record<string, Reaction[]>;
  commentsByPost: Record<string, CommentItem[]>;
  initialTag?: string;
  onClearTag?: () => void;
  onOpenAuthor: (uid: string) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  posts,
  profiles,
  reactionsByPost,
  commentsByPost,
  initialTag = '',
  onClearTag,
  onOpenAuthor,
}) => {
  const [query, setQuery] = useState(initialTag ? `#${initialTag}` : '');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  React.useEffect(() => {
    if (initialTag) setQuery(`#${initialTag}`);
  }, [initialTag]);

  const normalized = query.trim().toLowerCase().replace(/^#/, '');

  const filteredPosts = useMemo(() => {
    if (!normalized) return posts;
    return posts.filter(
      (p) =>
        p.caption.toLowerCase().includes(normalized) ||
        p.authorName.toLowerCase().includes(normalized) ||
        p.authorUsername.toLowerCase().includes(normalized) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(normalized))
    );
  }, [posts, normalized]);

  const filteredProfiles = useMemo(() => {
    if (!normalized) return [];
    return profiles
      .filter(
        (pr) =>
          pr.displayName.toLowerCase().includes(normalized) ||
          pr.username.toLowerCase().includes(normalized) ||
          pr.bio.toLowerCase().includes(normalized)
      )
      .slice(0, 6);
  }, [profiles, normalized]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value && onClearTag) onClearTag();
          }}
          placeholder="Search posts, #hashtags, or creators..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-sm text-slate-900 shadow-2xs focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-white"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onClearTag?.();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {TRENDING_TAGS.map((tag) => {
          const active = normalized === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(active ? '' : `#${tag}`)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'
              }`}
            >
              #{tag}
            </button>
          );
        })}
      </div>

      {filteredProfiles.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">People</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filteredProfiles.map((p) => (
              <button
                key={p.uid}
                type="button"
                onClick={() => onOpenAuthor(p.uid)}
                className="flex items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                <Avatar name={p.displayName} src={p.avatarUrl} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {p.displayName}
                  </p>
                  <p className="truncate text-xs text-slate-500">@{p.username}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#111827]">
          No posts match “{query}”. Try another hashtag or clear search.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
          {filteredPosts.map((post) => {
            const reactCount = (reactionsByPost[post.id] || []).length;
            const commentCount = (commentsByPost[post.id] || []).length;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => setSelectedPost(post)}
                className="group relative aspect-square overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800"
              >
                {post.mediaUrl ? (
                  <img
                    src={post.mediaUrl}
                    alt={post.caption.slice(0, 40)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center p-4 text-center"
                    style={{
                      background:
                        post.bgGradient || 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                    }}
                  >
                    <p className="line-clamp-4 font-display text-xs font-bold text-white sm:text-sm">
                      {post.caption}
                    </p>
                  </div>
                )}

                {post.type === 'reel' && (
                  <span className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white backdrop-blur">
                    <Film className="h-3.5 w-3.5" />
                  </span>
                )}

                <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="flex items-center gap-1 text-xs font-bold text-white">
                    <Heart className="h-4 w-4 fill-white" />
                    {reactCount}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-bold text-white">
                    <MessageCircle className="h-4 w-4 fill-white" />
                    {commentCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#111827]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Avatar name={selectedPost.authorName} src={selectedPost.authorAvatar} size="sm" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {selectedPost.authorName}
                  </p>
                  <p className="text-xs text-slate-500">@{selectedPost.authorUsername}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {selectedPost.mediaUrl ? (
              <img
                src={selectedPost.mediaUrl}
                alt={selectedPost.caption}
                className="max-h-[420px] w-full object-cover"
              />
            ) : (
              <div
                className="flex min-h-[220px] items-center justify-center p-8 text-center"
                style={{
                  background:
                    selectedPost.bgGradient || 'linear-gradient(135deg, #2563eb 0%, #9333ea 100%)',
                }}
              >
                <p className="font-display text-xl font-bold text-white">{selectedPost.caption}</p>
              </div>
            )}
            <div className="space-y-2 p-4">
              {selectedPost.mediaUrl && (
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {selectedPost.caption}
                </p>
              )}
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span>{(reactionsByPost[selectedPost.id] || []).length} reactions</span>
                <span>{(commentsByPost[selectedPost.id] || []).length} comments</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
