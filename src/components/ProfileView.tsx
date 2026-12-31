import React, { useState } from 'react';
import {
  Bookmark,
  Edit3,
  Film,
  Globe,
  Grid3x3,
  ImagePlus,
  LayoutList,
  LogOut,
  MapPin,
  MessageCircle,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { CommentItem, Post, Profile, Reaction, ReactionType } from '../types';
import { Avatar } from './Avatar';
import { PostCard } from './PostCard';
import { compressImageFile } from '../utils/media';

interface ProfileViewProps {
  profile: Profile | null;
  isSelf: boolean;
  currentUid?: string | null;
  posts: Post[];
  savedPosts: Post[];
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
  reactionsByPost: Record<string, Reaction[]>;
  commentsByPost: Record<string, CommentItem[]>;
  bookmarkedIds: Set<string>;
  onUpdateProfile: (updates: {
    displayName: string;
    username: string;
    bio: string;
    location: string;
    website: string;
    avatarUrl: string;
    coverUrl: string;
  }) => Promise<void>;
  onToggleFollow: (targetUid: string, targetName: string) => Promise<void>;
  onMessageProfile: (profile: Profile) => void;
  onReact: (post: Post, type: ReactionType) => Promise<void>;
  onAddComment: (post: Post, text: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  onToggleBookmark: (post: Post) => Promise<void>;
  onShare: (post: Post) => void;
  onDeletePost: (postId: string) => Promise<void>;
  onTagClick: (tag: string) => void;
  onOpenAuthor: (uid: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  isSelf,
  currentUid,
  posts,
  savedPosts,
  followerCount,
  followingCount,
  isFollowing,
  reactionsByPost,
  commentsByPost,
  bookmarkedIds,
  onUpdateProfile,
  onToggleFollow,
  onMessageProfile,
  onReact,
  onAddComment,
  onDeleteComment,
  onToggleBookmark,
  onShare,
  onDeletePost,
  onTagClick,
  onOpenAuthor,
  onSignIn,
  onSignOut,
}) => {
  const [subTab, setSubTab] = useState<'grid' | 'feed' | 'reels' | 'saved'>('grid');
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  if (!profile) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-fuchsia-600 text-2xl font-bold text-white">
          V
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
          Create your Siki profile
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
          Customize your cover banner, bio, avatar, share posts & reels, and save favorites.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-5 rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-110"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  const openEdit = () => {
    setDisplayName(profile.displayName);
    setUsername(profile.username);
    setBio(profile.bio || '');
    setLocation(profile.location || '');
    setWebsite(profile.website || '');
    setAvatarUrl(profile.avatarUrl || '');
    setCoverUrl(profile.coverUrl || '');
    setEditError('');
    setEditing(true);
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>, target: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditError('');
    try {
      const compressed = await compressImageFile(file, target === 'avatar' ? 280 : 920);
      if (target === 'avatar' && compressed.length > 145_000) {
        setEditError('Avatar image is too large. Please pick a simpler or smaller photo.');
        return;
      }
      if (target === 'avatar') setAvatarUrl(compressed);
      else setCoverUrl(compressed);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !username.trim()) {
      setEditError('Name and username are required.');
      return;
    }
    setSaving(true);
    try {
      await onUpdateProfile({
        displayName: displayName.trim(),
        username: username.trim().toLowerCase().replace(/[^a-z0-9._]/g, ''),
        bio: bio.trim(),
        location: location.trim(),
        website: website.trim(),
        avatarUrl,
        coverUrl,
      });
      setEditing(false);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const reelPosts = posts.filter((p) => p.type === 'reel');
  const displayedList =
    subTab === 'saved' ? savedPosts : subTab === 'reels' ? reelPosts : posts;

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-[#111827]">
        <div
          className="h-36 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 sm:h-48"
          style={
            profile.coverUrl
              ? { backgroundImage: `url(${profile.coverUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
              : undefined
          }
        />

        <div className="px-5 pb-5">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
            <div className="rounded-full bg-white p-1 shadow-md dark:bg-[#111827]">
              <Avatar name={profile.displayName} src={profile.avatarUrl} size="xl" />
            </div>

            <div className="flex items-center gap-2 pt-2">
              {isSelf ? (
                <>
                  <button
                    type="button"
                    onClick={openEdit}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-500/15"
                    title="Sign out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void onToggleFollow(profile.uid, profile.displayName)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                      isFollowing
                        ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isFollowing ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onMessageProfile(profile)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Message
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="mt-3">
            <h1 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              {profile.displayName}
            </h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              @{profile.username}
            </p>
            {profile.bio && (
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {profile.bio}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              {profile.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                </span>
              )}
              {profile.website && (
                <a
                  href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {profile.website.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-6 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white">{posts.length}</span>{' '}
              <span className="text-xs text-slate-500">posts</span>
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white">{followerCount}</span>{' '}
              <span className="text-xs text-slate-500">followers</span>
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white">{followingCount}</span>{' '}
              <span className="text-xs text-slate-500">following</span>
            </div>
          </div>
        </div>

        <div className="flex border-t border-slate-100 dark:border-slate-800">
          {(
            [
              { id: 'grid', label: 'Grid', Icon: Grid3x3 },
              { id: 'feed', label: 'Feed', Icon: LayoutList },
              { id: 'reels', label: 'Reels', Icon: Film },
              ...(isSelf ? [{ id: 'saved', label: 'Saved', Icon: Bookmark }] : []),
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-3 text-xs font-bold transition-colors ${
                subTab === id
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {displayedList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#111827]">
          {subTab === 'saved'
            ? 'Posts you bookmark will show up privately right here.'
            : subTab === 'reels'
              ? 'No reels published yet.'
              : 'No posts yet.'}
        </div>
      ) : subTab === 'grid' || subTab === 'reels' ? (
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
          {displayedList.map((post) => (
            <div
              key={post.id}
              className="relative aspect-square overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800"
            >
              {post.mediaUrl ? (
                <img src={post.mediaUrl} alt={post.caption} className="h-full w-full object-cover" />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center p-4 text-center"
                  style={{
                    background:
                      post.bgGradient || 'linear-gradient(135deg, #2563eb 0%, #9333ea 100%)',
                  }}
                >
                  <p className="line-clamp-4 font-display text-xs font-bold text-white">
                    {post.caption}
                  </p>
                </div>
              )}
              {post.type === 'reel' && (
                <span className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white">
                  <Film className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {displayedList.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              reactions={reactionsByPost[post.id] || []}
              comments={commentsByPost[post.id] || []}
              isBookmarked={bookmarkedIds.has(post.id)}
              currentUid={currentUid}
              onReact={onReact}
              onAddComment={onAddComment}
              onDeleteComment={onDeleteComment}
              onToggleBookmark={onToggleBookmark}
              onShare={onShare}
              onDeletePost={onDeletePost}
              onOpenAuthor={onOpenAuthor}
              onTagClick={onTagClick}
            />
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Edit Profile
              </h3>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5 p-5">
              <div className="flex items-center gap-3">
                <Avatar name={displayName || profile.displayName} src={avatarUrl} size="lg" />
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Avatar
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleImagePick(e, 'avatar')}
                      className="hidden"
                    />
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Cover Banner
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleImagePick(e, 'cover')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                placeholder="Display Name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={40}
                placeholder="Username"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={280}
                rows={3}
                placeholder="Tell people about yourself..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={80}
                placeholder="City / Location"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                maxLength={160}
                placeholder="Website (https://...)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />

              {editError && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-500/15">
                  {editError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-fuchsia-600 py-2.5 text-sm font-bold text-white shadow-sm disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
