import React, { useState } from 'react';
import { Bookmark, Heart, MessageCircle, Music2, Plus, Send, Share2, X } from 'lucide-react';
import type { CommentItem, Post, Reaction, ReactionType } from '../types';
import { Avatar } from './Avatar';

interface ReelsViewProps {
  reels: Post[];
  reactionsByPost: Record<string, Reaction[]>;
  commentsByPost: Record<string, CommentItem[]>;
  bookmarkedIds: Set<string>;
  followingIds: Set<string>;
  currentUid?: string | null;
  onReact: (post: Post, type: ReactionType) => Promise<void>;
  onAddComment: (post: Post, text: string) => Promise<void>;
  onToggleBookmark: (post: Post) => Promise<void>;
  onToggleFollow: (targetUid: string, targetName: string) => Promise<void>;
  onShare: (post: Post) => void;
  onCreateReel: () => void;
}

export const ReelsView: React.FC<ReelsViewProps> = ({
  reels,
  reactionsByPost,
  commentsByPost,
  bookmarkedIds,
  followingIds,
  currentUid,
  onReact,
  onAddComment,
  onToggleBookmark,
  onToggleFollow,
  onShare,
  onCreateReel,
}) => {
  const [commentReel, setCommentReel] = useState<Post | null>(null);
  const [commentText, setCommentText] = useState('');

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentReel || !commentText.trim()) return;
    await onAddComment(commentReel, commentText.trim());
    setCommentText('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Reels</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Short-form visual moments from creators & friends
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateReel}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          New Reel
        </button>
      </div>

      {reels.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#111827]">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No reels yet</p>
          <button
            type="button"
            onClick={onCreateReel}
            className="mt-3 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Publish the first reel
          </button>
        </div>
      ) : (
        <div className="mx-auto flex max-w-[420px] flex-col gap-6">
          {reels.map((reel) => {
            const list = reactionsByPost[reel.id] || [];
            const comments = commentsByPost[reel.id] || [];
            const likedByMe = currentUid ? list.some((r) => r.ownerId === currentUid) : false;
            const isFollowing = followingIds.has(reel.ownerId);
            const saved = bookmarkedIds.has(reel.id);

            return (
              <div
                key={reel.id}
                className="relative aspect-[9/14] w-full overflow-hidden rounded-3xl bg-slate-950 shadow-xl"
              >
                {reel.mediaUrl ? (
                  <img
                    src={reel.mediaUrl}
                    alt={reel.caption}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{
                      background:
                        reel.bgGradient || 'linear-gradient(160deg, #ec4899 0%, #6366f1 100%)',
                    }}
                  />
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/80" />

                <div className="absolute right-3 bottom-20 flex flex-col items-center gap-4 text-white">
                  <button
                    type="button"
                    onClick={() => void onReact(reel, 'love')}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60">
                      <Heart
                        className={`h-6 w-6 ${likedByMe ? 'fill-rose-500 text-rose-500' : 'text-white'}`}
                      />
                    </span>
                    <span className="text-[11px] font-semibold">{list.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCommentReel(reel)}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60">
                      <MessageCircle className="h-6 w-6" />
                    </span>
                    <span className="text-[11px] font-semibold">{comments.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void onToggleBookmark(reel)}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60"
                  >
                    <Bookmark className={`h-5 w-5 ${saved ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onShare(reel)}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60"
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="absolute inset-x-4 bottom-5 pr-16 text-white">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={reel.authorName} src={reel.authorAvatar} size="sm" />
                    <span className="text-sm font-bold">{reel.authorName}</span>
                    {!reel.isSample && currentUid !== reel.ownerId && (
                      <button
                        type="button"
                        onClick={() => void onToggleFollow(reel.ownerId, reel.authorName)}
                        className={`rounded-full px-3 py-0.5 text-[11px] font-bold transition-colors ${
                          isFollowing
                            ? 'bg-white/25 text-white'
                            : 'bg-white text-slate-900 hover:bg-slate-200'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-snug text-white/95">
                    {reel.caption}
                  </p>
                  <div className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium backdrop-blur">
                    <Music2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{reel.audioLabel || 'Original Audio'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {commentReel && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center">
          <div className="flex max-h-[75vh] w-full max-w-md flex-col rounded-3xl bg-white shadow-2xl dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Reel Comments</h3>
              <button
                type="button"
                onClick={() => setCommentReel(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {(commentsByPost[commentReel.id] || []).length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">No comments yet.</p>
              ) : (
                (commentsByPost[commentReel.id] || []).map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <Avatar name={c.authorName} src={c.authorAvatar} size="xs" />
                    <div className="rounded-2xl bg-slate-100 px-3 py-2 text-xs dark:bg-slate-800">
                      <span className="font-bold text-slate-900 dark:text-white">{c.authorName}</span>
                      <p className="mt-0.5 text-slate-700 dark:text-slate-300">{c.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={submitComment}
              className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-pink-600 to-indigo-600 text-white disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
