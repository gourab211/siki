import type { ReactionType } from '../types';

export const GRADIENT_PRESETS: { id: string; label: string; css: string }[] = [
  { id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg, #f97316 0%, #ec4899 55%, #8b5cf6 100%)' },
  { id: 'ocean', label: 'Ocean', css: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 55%, #4f46e5 100%)' },
  { id: 'emerald', label: 'Emerald', css: 'linear-gradient(135deg, #10b981 0%, #0d9488 55%, #0284c7 100%)' },
  { id: 'berry', label: 'Berry', css: 'linear-gradient(135deg, #db2777 0%, #9333ea 55%, #4338ca 100%)' },
  { id: 'midnight', label: 'Midnight', css: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)' },
  { id: 'amber', label: 'Amber', css: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)' },
];

export const REACTION_META: Record<ReactionType, { emoji: string; label: string; colorClass: string }> = {
  like: { emoji: '👍', label: 'Like', colorClass: 'text-blue-600 dark:text-blue-400' },
  love: { emoji: '❤️', label: 'Love', colorClass: 'text-rose-600 dark:text-rose-400' },
  haha: { emoji: '😂', label: 'Haha', colorClass: 'text-amber-500 dark:text-amber-400' },
  wow: { emoji: '😮', label: 'Wow', colorClass: 'text-amber-500 dark:text-amber-400' },
  sad: { emoji: '😢', label: 'Sad', colorClass: 'text-indigo-500 dark:text-indigo-400' },
};

export function makeReactionId(postId: string, uid: string): string {
  return `${postId}_${uid}`;
}

export function makeBookmarkId(uid: string, postId: string): string {
  return `${uid}_${postId}`;
}

export function makeFollowId(ownerId: string, targetUid: string): string {
  return `${ownerId}_${targetUid}`;
}

export function makeGroupMemberId(groupId: string, uid: string): string {
  return `${groupId}_${uid}`;
}

export function makeConversationId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('__');
}

export function slugUsername(name: string, uid: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 18);
  const suffix = uid.slice(0, 4).toLowerCase();
  return (base || 'member') + suffix;
}

export function isSafeMediaUrl(url: string): boolean {
  if (!url) return false;
  if (/^\/assets\/[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/.test(url)) return true;
  if (/^https:\/\/\S+$/i.test(url)) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)) return true;
  return false;
}

export function safeAvatarRef(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('data:')) return '';
  if (/^\/assets\/[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/.test(url)) return url;
  if (/^https:\/\/\S+$/i.test(url) && url.length <= 2000) return url;
  return '';
}

export function formatRelativeTime(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 'now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#([a-zA-Z0-9_]{2,24})/g) || [];
  const unique = Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase())));
  return unique.slice(0, 10);
}

/**
 * Compresses an uploaded image file client-side to a crisp JPEG data URL
 * guaranteed to fit comfortably below the 500,000-char Firestore field bound.
 */
export async function compressImageFile(file: File, maxDimension = 920): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, or WebP image file.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = dataUrl;
  });

  let width = img.width;
  let height = img.height;
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas compression unavailable.');
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.72;
  let output = canvas.toDataURL('image/jpeg', quality);
  while (output.length > 420_000 && quality > 0.32) {
    quality -= 0.1;
    output = canvas.toDataURL('image/jpeg', quality);
  }
  if (output.length > 480_000) {
    throw new Error('Image is still too large after compression. Try a smaller photo.');
  }
  return output;
}
