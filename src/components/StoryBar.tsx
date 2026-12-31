import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Send, Trash2, X } from 'lucide-react';
import type { Story } from '../types';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/media';

interface StoryBarProps {
  stories: Story[];
  currentUid?: string | null;
  currentUserName?: string;
  currentUserAvatar?: string;
  onAddStory: () => void;
  onDeleteStory: (storyId: string) => void;
  onReplyStory: (story: Story, text: string) => Promise<void>;
}

export const StoryBar: React.FC<StoryBarProps> = ({
  stories,
  currentUid,
  currentUserName = 'You',
  currentUserAvatar,
  onAddStory,
  onDeleteStory,
  onReplyStory,
}) => {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const activeStory = viewerIndex !== null ? stories[viewerIndex] : null;

  useEffect(() => {
    if (viewerIndex === null) return;
    const timer = window.setTimeout(() => {
      setViewerIndex((prev) => {
        if (prev === null) return null;
        return prev + 1 < stories.length ? prev + 1 : null;
      });
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [viewerIndex, stories.length]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStory || !replyText.trim() || sendingReply) return;
    setSendingReply(true);
    try {
      await onReplyStory(activeStory, replyText.trim());
      setReplyText('');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
        <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={onAddStory}
            className="group flex shrink-0 flex-col items-center gap-1.5 text-center focus:outline-none"
          >
            <div className="relative">
              <Avatar name={currentUserName} src={currentUserAvatar} size="lg" />
              <span className="absolute -right-0.5 -bottom-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-gradient-to-tr from-blue-600 to-fuchsia-600 text-white shadow-sm transition-transform group-hover:scale-110 dark:border-[#111827]">
                <Plus className="h-3.5 w-3.5" />
              </span>
            </div>
            <span className="max-w-[70px] truncate text-xs font-medium text-slate-700 dark:text-slate-300">
              Add story
            </span>
          </button>

          {stories.map((story, index) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setViewerIndex(index)}
              className="group flex shrink-0 flex-col items-center gap-1.5 text-center focus:outline-none"
            >
              <div className="transition-transform group-hover:scale-[1.04]">
                <Avatar name={story.authorName} src={story.authorAvatar} size="lg" ring />
              </div>
              <span className="max-w-[70px] truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                {story.authorName.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {activeStory && viewerIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm">
          <div className="relative flex h-[min(86vh,700px)] w-full max-w-sm flex-col overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
            <div className="absolute inset-x-3 top-3 z-20 flex gap-1">
              {stories.map((s, idx) => (
                <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                  {idx < viewerIndex ? (
                    <div className="h-full w-full bg-white" />
                  ) : idx === viewerIndex ? (
                    <div key={activeStory.id} className="animate-story-progress h-full bg-white" />
                  ) : null}
                </div>
              ))}
            </div>

            <div className="absolute inset-x-4 top-7 z-20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Avatar name={activeStory.authorName} src={activeStory.authorAvatar} size="sm" />
                <div>
                  <p className="text-sm font-semibold text-white">{activeStory.authorName}</p>
                  <p className="text-[11px] text-white/75">{formatRelativeTime(activeStory.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {currentUid && activeStory.ownerId === currentUid && !activeStory.isSample && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteStory(activeStory.id);
                      setViewerIndex(null);
                    }}
                    className="rounded-full bg-black/40 p-2 text-white/90 hover:bg-rose-600"
                    title="Delete story"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewerIndex(null)}
                  className="rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
                  aria-label="Close story viewer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className="relative flex flex-1 items-center justify-center overflow-hidden"
              style={
                !activeStory.mediaUrl
                  ? { background: activeStory.bgGradient || 'linear-gradient(135deg, #ec4899, #6366f1)' }
                  : undefined
              }
            >
              {activeStory.mediaUrl ? (
                <img
                  src={activeStory.mediaUrl}
                  alt={activeStory.caption || activeStory.authorName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <p className="px-8 text-center font-display text-2xl font-bold leading-snug text-white">
                  {activeStory.caption || 'New moment'}
                </p>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/65" />

              {activeStory.mediaUrl && activeStory.caption && (
                <p className="absolute inset-x-5 bottom-20 text-center text-base font-semibold text-white drop-shadow">
                  {activeStory.caption}
                </p>
              )}

              {viewerIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setViewerIndex(viewerIndex - 1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white hover:bg-black/55"
                  aria-label="Previous story"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              {viewerIndex < stories.length - 1 && (
                <button
                  type="button"
                  onClick={() => setViewerIndex(viewerIndex + 1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white hover:bg-black/55"
                  aria-label="Next story"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {!activeStory.isSample && (
              <form
                onSubmit={handleReplySubmit}
                className="absolute inset-x-3 bottom-3 z-20 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  maxLength={240}
                  placeholder={`Reply to ${activeStory.authorName.split(' ')[0]}...`}
                  className="flex-1 rounded-full border border-white/30 bg-black/40 px-4 py-2 text-sm text-white placeholder-white/65 backdrop-blur focus:border-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim() || sendingReply}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 disabled:opacity-40"
                  aria-label="Send story reply"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
