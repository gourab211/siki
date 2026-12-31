import React, { useRef, useState } from 'react';
import {
  Bookmark,
  Globe,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Music2,
  Play,
  Send,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import type { CommentItem, Post, Reaction, ReactionType } from '../types';
import { Avatar } from './Avatar';
import { REACTION_META, formatRelativeTime } from '../utils/media';

interface PostCardProps {
  post: Post;
  reactions: Reaction[];
  comments: CommentItem[];
  isBookmarked: boolean;
  currentUid?: string | null;
  onReact: (post: Post, type: ReactionType) => Promise<void>;
  onAddComment: (post: Post, text: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  onToggleBookmark: (post: Post) => Promise<void>;
  onShare: (post: Post) => void;
  onDeletePost: (postId: string) => Promise<void>;
  onOpenAuthor: (uid: string) => void;
  onTagClick: (tag: string) => void;
}

const REACTION_TYPES: ReactionType[] = ['like', 'love', 'haha', 'wow', 'sad'];

export const PostCard: React.FC<PostCardProps> = ({
  post,
  reactions,
  comments,
  isBookmarked,
  currentUid,
  onReact,
  onAddComment,
  onDeleteComment,
  onToggleBookmark,
  onShare,
  onDeletePost,
  onOpenAuthor,
  onTagClick,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const lastTapRef = useRef<number>(0);

  const myReaction = currentUid ? reactions.find((r) => r.ownerId === currentUid) : undefined;
  const distinctEmojis = Array.from(new Set(reactions.map((r) => REACTION_META[r.type]?.emoji))).slice(0, 3);

  const handleMediaClick = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      setHeartBurst(true);
      window.setTimeout(() => setHeartBurst(false), 900);
      if (!myReaction || myReaction.type !== 'love') {
        void onReact(post, 'love');
      }
    }
    lastTapRef.current = now;
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      await onAddComment(post, commentText.trim());
      setCommentText('');
      setShowComments(true);
    } finally {
      setSubmittingComment(false);
    }
  };

  const isOwner = Boolean(currentUid && post.ownerId === currentUid && !post.isSample);

  return (
    <article className="animate-fade-in overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-[#111827]">
      <header className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
        <button
          type="button"
          onClick={() => !post.isSample && onOpenAuthor(post.ownerId)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <Avatar name={post.authorName} src={post.authorAvatar} size="md" ring={post.type === 'reel'} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                {post.authorName}
              </span>
              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                @{post.authorUsername}
              </span>
              {post.isSample && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  Preview
                </span>
              )}
              {post.groupName && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                  <Users className="h-2.5 w-2.5" />
                  {post.groupName}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{formatRelativeTime(post.createdAt)}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                {post.isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                {post.isPublic ? 'Public' : 'Only me'}
              </span>
              {post.location && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 truncate">
                    <MapPin className="h-3 w-3" />
                    {post.location}
                  </span>
                </>
              )}
            </div>
          </div>
        </button>

        {isOwner && (
          <button
            type="button"
            onClick={() => void onDeletePost(post.id)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
            title="Delete post"
            aria-label="Delete post"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </header>

      {post.type === 'text' ? (
        <div
          onClick={handleMediaClick}
          className="relative flex min-h-[240px] cursor-pointer select-none items-center justify-center px-8 py-12 text-center"
          style={{
            background: post.bgGradient || 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
          }}
        >
          <p className="max-w-lg font-display text-2xl font-bold leading-snug text-white drop-shadow-sm sm:text-[26px]">
            {post.caption}
          </p>
          {heartBurst && (
            <Heart
              className="animate-heart-pop pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 fill-white text-white drop-shadow-xl"
            />
          )}
        </div>
      ) : (
        <>
          <div className="px-4 pb-3 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
            <p className="whitespace-pre-wrap">{post.caption}</p>
            {post.tags && post.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagClick(tag)}
                    className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {post.mediaUrl && (
            <div
              onClick={handleMediaClick}
              className={`relative cursor-pointer select-none overflow-hidden bg-slate-100 dark:bg-slate-900 ${
                post.type === 'reel' ? 'aspect-[4/5] max-h-[540px] w-full' : 'max-h-[540px] w-full'
              }`}
            >
              <img
                src={post.mediaUrl}
                alt={post.caption.slice(0, 80)}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              {post.type === 'reel' && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/20 to-transparent px-4 pb-3.5 pt-10 text-white">
                  <div className="inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs font-medium backdrop-blur">
                    <Music2 className="h-3.5 w-3.5" />
                    <span className="truncate">{post.audioLabel || 'Original Audio'}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                    <Play className="h-3 w-3 fill-white" />
                    Reel
                  </span>
                </div>
              )}
              {heartBurst && (
                <Heart
                  className="animate-heart-pop pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 fill-rose-500 text-rose-500 drop-shadow-2xl"
                />
              )}
            </div>
          )}
        </>
      )}

      {post.type === 'text' && post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pt-3">
          {post.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          {reactions.length > 0 ? (
            <>
              <span className="flex -space-x-1">
                {distinctEmojis.map((emoji) => (
                  <span
                    key={emoji}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] ring-2 ring-white dark:bg-slate-800 dark:ring-[#111827]"
                  >
                    {emoji}
                  </span>
                ))}
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {reactions.length}
              </span>
            </>
          ) : (
            <span>Be the first to react</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowComments((s) => !s)}
          className="hover:underline"
        >
          {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
        </button>
      </div>

      <div className="relative flex items-center justify-between border-t border-slate-100 px-2 py-1.5 dark:border-slate-800">
        <div
          className="relative flex-1"
          onMouseEnter={() => setShowPicker(true)}
          onMouseLeave={() => setShowPicker(false)}
        >
          {showPicker && (
            <div className="absolute bottom-full left-1 z-20 mb-1 flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
              {REACTION_TYPES.map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => {
                    setShowPicker(false);
                    void onReact(post, rt);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-lg transition-transform hover:-translate-y-1 hover:scale-125"
                  title={REACTION_META[rt].label}
                >
                  {REACTION_META[rt].emoji}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => void onReact(post, myReaction?.type || 'love')}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
              myReaction
                ? REACTION_META[myReaction.type].colorClass
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {myReaction ? (
              <span className="text-base leading-none">{REACTION_META[myReaction.type].emoji}</span>
            ) : (
              <Heart className="h-[18px] w-[18px]" />
            )}
            <span>{myReaction ? REACTION_META[myReaction.type].label : 'React'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowComments((s) => !s)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <MessageCircle className="h-[18px] w-[18px]" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={() => onShare(post)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Share2 className="h-[18px] w-[18px]" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={() => void onToggleBookmark(post)}
          className={`flex items-center justify-center rounded-xl px-3 py-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
            isBookmarked ? 'text-amber-500' : 'text-slate-600 dark:text-slate-300'
          }`}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Save post'}
          title={isBookmarked ? 'Saved' : 'Save post'}
        >
          <Bookmark className={`h-[18px] w-[18px] ${isBookmarked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {showComments && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="space-y-2.5">
            {comments.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No comments yet. Start the conversation below.
              </p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5">
                  <Avatar name={c.authorName} src={c.authorAvatar} size="xs" />
                  <div className="min-w-0 flex-1 rounded-2xl bg-white px-3 py-2 shadow-2xs dark:bg-[#111827]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                        {c.authorName}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400">
                          {formatRelativeTime(c.createdAt)}
                        </span>
                        {currentUid && c.ownerId === currentUid && (
                          <button
                            type="button"
                            onClick={() => void onDeleteComment(c.id)}
                            className="text-slate-400 hover:text-rose-500"
                            title="Delete comment"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {c.text}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleCommentSubmit} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={1000}
              placeholder="Write a comment..."
              className="flex-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={!commentText.trim() || submittingComment}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-fuchsia-600 text-white transition-opacity disabled:opacity-40"
              aria-label="Send comment"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
