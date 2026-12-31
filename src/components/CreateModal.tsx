import React, { useState } from 'react';
import { Film, Globe, ImagePlus, Link2, Lock, MapPin, Music2, Sparkles, Type, Users, X } from 'lucide-react';
import type { Group, PostType } from '../types';
import { GRADIENT_PRESETS, compressImageFile, isSafeMediaUrl } from '../utils/media';

export type ComposerMode = 'post' | 'reel' | 'story' | 'group';

interface CreateModalProps {
  open: boolean;
  initialMode: ComposerMode;
  groups: Group[];
  defaultGroupId?: string;
  onClose: () => void;
  onCreatePost: (payload: {
    type: PostType;
    caption: string;
    mediaUrl?: string;
    bgGradient?: string;
    audioLabel?: string;
    location?: string;
    groupId?: string;
    groupName?: string;
    isPublic: boolean;
  }) => Promise<void>;
  onCreateStory: (payload: {
    caption: string;
    mediaUrl?: string;
    bgGradient?: string;
    isPublic: boolean;
  }) => Promise<void>;
  onCreateGroup: (payload: {
    name: string;
    description: string;
    category: string;
    coverUrl?: string;
    bgGradient?: string;
    isPublic: boolean;
  }) => Promise<void>;
}

const GROUP_CATEGORIES = ['Photography', 'Travel', 'Lifestyle', 'Tech', 'Food', 'Music', 'Fitness', 'Gaming'];

export const CreateModal: React.FC<CreateModalProps> = ({
  open,
  initialMode,
  groups,
  defaultGroupId = '',
  onClose,
  onCreatePost,
  onCreateStory,
  onCreateGroup,
}) => {
  const [mode, setMode] = useState<ComposerMode>(initialMode);
  const [postStyle, setPostStyle] = useState<'photo' | 'text'>('photo');
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [gradient, setGradient] = useState(GRADIENT_PRESETS[0].css);
  const [audioLabel, setAudioLabel] = useState('Original Audio');
  const [location, setLocation] = useState('');
  const [groupId, setGroupId] = useState(defaultGroupId);
  const [isPublic, setIsPublic] = useState(true);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupCategory, setGroupCategory] = useState('Lifestyle');
  const [error, setError] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (open) {
      setMode(initialMode);
      setGroupId(defaultGroupId);
      setError('');
    }
  }, [open, initialMode, defaultGroupId]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      setMediaUrl(compressed);
      setUrlInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const applyUrlInput = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!isSafeMediaUrl(trimmed)) {
      setError('Enter a valid http(s) image URL.');
      return;
    }
    setMediaUrl(trimmed);
    setError('');
  };

  const resetAndClose = () => {
    setCaption('');
    setMediaUrl('');
    setUrlInput('');
    setLocation('');
    setGroupName('');
    setGroupDescription('');
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'group') {
        if (!groupName.trim() || !groupDescription.trim()) {
          setError('Please enter a group name and short description.');
          return;
        }
        await onCreateGroup({
          name: groupName.trim(),
          description: groupDescription.trim(),
          category: groupCategory,
          coverUrl: mediaUrl || undefined,
          bgGradient: mediaUrl ? undefined : gradient,
          isPublic,
        });
      } else if (mode === 'story') {
        if (!mediaUrl && !caption.trim()) {
          setError('Add a photo or write a message for your story.');
          return;
        }
        await onCreateStory({
          caption: caption.trim(),
          mediaUrl: mediaUrl || undefined,
          bgGradient: mediaUrl ? undefined : gradient,
          isPublic,
        });
      } else if (mode === 'reel') {
        if (!caption.trim()) {
          setError('Add a caption for your reel.');
          return;
        }
        await onCreatePost({
          type: 'reel',
          caption: caption.trim(),
          mediaUrl: mediaUrl || '/assets/coast.jpg',
          audioLabel: audioLabel.trim() || 'Original Audio',
          location: location.trim() || undefined,
          isPublic,
        });
      } else {
        if (!caption.trim()) {
          setError('Write something to share with your feed.');
          return;
        }
        const selectedGroup = groups.find((g) => g.id === groupId);
        await onCreatePost({
          type: postStyle === 'text' ? 'text' : mediaUrl ? 'photo' : 'text',
          caption: caption.trim(),
          mediaUrl: postStyle === 'photo' && mediaUrl ? mediaUrl : undefined,
          bgGradient: postStyle === 'text' || !mediaUrl ? gradient : undefined,
          location: location.trim() || undefined,
          groupId: selectedGroup && !selectedGroup.isSample ? selectedGroup.id : undefined,
          groupName: selectedGroup && !selectedGroup.isSample ? selectedGroup.name : undefined,
          isPublic,
        });
      }
      resetAndClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while publishing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="animate-fade-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-[#111827]/95">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Create on Siki
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                { id: 'post', label: 'Post', Icon: ImagePlus },
                { id: 'reel', label: 'Reel', Icon: Film },
                { id: 'story', label: 'Story', Icon: Sparkles },
                { id: 'group', label: 'Group', Icon: Users },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                  mode === id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {mode === 'post' && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPostStyle('photo')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  postStyle === 'photo'
                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Photo Post
              </button>
              <button
                type="button"
                onClick={() => setPostStyle('text')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  postStyle === 'text'
                    ? 'border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                Status Card
              </button>
            </div>
          )}

          {mode === 'group' ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Community Name
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  maxLength={80}
                  placeholder="e.g., Delhi Street Photographers"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Category
                </label>
                <select
                  value={groupCategory}
                  onChange={(e) => setGroupCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {GROUP_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Description
                </label>
                <textarea
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  maxLength={400}
                  rows={3}
                  placeholder="What is this community about?"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {mode === 'story' ? 'Story text or caption' : 'Caption (#hashtags supported)'}
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={mode === 'story' ? 240 : 2200}
                rows={mode === 'story' ? 2 : 3}
                placeholder={
                  mode === 'reel'
                    ? 'Describe your reel and add #hashtags...'
                    : mode === 'story'
                      ? 'Share what is happening right now...'
                      : "What's on your mind? Add #hashtags to get discovered..."
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          )}

          {(mode !== 'post' || postStyle === 'photo') && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:bg-blue-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-blue-500/10">
                  <ImagePlus className="h-4 w-4 text-blue-500" />
                  {compressing ? 'Optimizing...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <div className="flex min-w-[200px] flex-1 items-center gap-1.5">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-2.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={applyUrlInput}
                    className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Use
                  </button>
                </div>
              </div>

              {mediaUrl && (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                  <img src={mediaUrl} alt="Upload preview" className="max-h-52 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setMediaUrl('')}
                    className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
                    aria-label="Remove image"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {((mode === 'post' && (postStyle === 'text' || !mediaUrl)) ||
            (mode === 'story' && !mediaUrl) ||
            (mode === 'group' && !mediaUrl)) && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Card Backdrop
              </p>
              <div className="flex flex-wrap gap-2">
                {GRADIENT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setGradient(preset.css)}
                    className={`h-8 w-8 rounded-full transition-transform ${
                      gradient === preset.css
                        ? 'scale-110 ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-[#111827]'
                        : 'hover:scale-105'
                    }`}
                    style={{ background: preset.css }}
                    title={preset.label}
                  />
                ))}
              </div>
              {(mode === 'post' || mode === 'story') && caption.trim() && (
                <div
                  className="mt-3 flex min-h-[110px] items-center justify-center rounded-2xl px-6 py-5 text-center"
                  style={{ background: gradient }}
                >
                  <p className="font-display text-lg font-bold text-white drop-shadow-sm">{caption}</p>
                </div>
              )}
            </div>
          )}

          {mode === 'reel' && (
            <div className="relative">
              <Music2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={audioLabel}
                onChange={(e) => setAudioLabel(e.target.value)}
                maxLength={100}
                placeholder="Audio track label"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          )}

          {(mode === 'post' || mode === 'reel') && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  maxLength={80}
                  placeholder="Add location (optional)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              {mode === 'post' && groups.some((g) => !g.isSample) && (
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="">Share to Main Feed</option>
                  {groups
                    .filter((g) => !g.isSample)
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        Group: {g.name}
                      </option>
                    ))}
                </select>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setIsPublic((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {isPublic ? <Globe className="h-3.5 w-3.5 text-emerald-500" /> : <Lock className="h-3.5 w-3.5 text-amber-500" />}
              {isPublic ? 'Public visibility' : 'Only me'}
            </button>

            <button
              type="submit"
              disabled={submitting || compressing}
              className="rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-500/25 transition-all hover:brightness-110 disabled:opacity-50"
            >
              {submitting
                ? 'Publishing...'
                : mode === 'group'
                  ? 'Create Group'
                  : mode === 'story'
                    ? 'Share Story'
                    : mode === 'reel'
                      ? 'Publish Reel'
                      : 'Post Now'}
            </button>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
