import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import {
  AUDIO_TRACKS,
  GREEN_SCREEN_BGS,
  STUDIO_EFFECTS,
  STUDIO_STICKERS,
  TEMPLATES,
  bakeStudioImage,
  loadSavedTemplateIds,
  persistSavedTemplateIds,
  playTrackPreview,
  stopTrackPreview,
} from './studio.js';

const GRADIENT_PRESETS = [
  { id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg, #f97316 0%, #ec4899 55%, #8b5cf6 100%)' },
  { id: 'ocean', label: 'Ocean', css: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 55%, #4f46e5 100%)' },
  { id: 'emerald', label: 'Emerald', css: 'linear-gradient(135deg, #10b981 0%, #0d9488 55%, #0284c7 100%)' },
  { id: 'berry', label: 'Berry', css: 'linear-gradient(135deg, #db2777 0%, #9333ea 55%, #4338ca 100%)' },
  { id: 'midnight', label: 'Midnight', css: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)' },
  { id: 'amber', label: 'Amber', css: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)' },
];

const REACTION_META = {
  like: { emoji: '👍', label: 'Like', color: 'text-blue-600 dark:text-blue-400' },
  love: { emoji: '❤️', label: 'Love', color: 'text-rose-600 dark:text-rose-400' },
  haha: { emoji: '😂', label: 'Haha', color: 'text-amber-500 dark:text-amber-400' },
  wow: { emoji: '😮', label: 'Wow', color: 'text-amber-500 dark:text-amber-400' },
  sad: { emoji: '😢', label: 'Sad', color: 'text-indigo-500 dark:text-indigo-400' },
};

const TRENDING_TAGS = ['weekend', 'reels', 'travel', 'streetphotography', 'coffee', 'sunrise', 'dailyvibes', 'friends'];

const SAMPLE_POSTS = [
  {
    id: 'sample-post-1',
    ownerId: 'sample-user-1',
    authorName: 'Aarav Sharma',
    authorUsername: 'aaravcaptures',
    authorAvatar: '',
    type: 'photo',
    caption: 'Golden hour coffee catch-ups hit differently when the whole squad is finally in one city again ☕✨ #weekend #friends #rooftop #coffee',
    mediaUrl: '/assets/cafe.jpg',
    carousel: ['/assets/cafe.jpg', '/assets/coast.jpg', '/assets/neon.jpg'],
    audioLabel: 'Golden Hour Vibes · Siki Originals',
    location: 'Bandra Rooftop, Mumbai',
    tags: ['weekend', 'friends', 'rooftop', 'coffee'],
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-post-2',
    ownerId: 'sample-user-2',
    authorName: 'Meera Nair',
    authorUsername: 'meera.wanders',
    authorAvatar: '',
    type: 'reel',
    caption: 'Chasing sunrise curves along the coast — turn the sound up and breathe it in 🌊🚗 #travel #roadtrip #reels #sunrise',
    mediaUrl: '/assets/coast.jpg',
    audioLabel: 'Coastal Drift · Original Audio',
    location: 'Highway 1 Vista',
    tags: ['travel', 'roadtrip', 'reels', 'sunrise'],
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 145).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 145).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-post-3',
    ownerId: 'sample-user-3',
    authorName: 'Kabir Verma',
    authorUsername: 'kabir.frames',
    authorAvatar: '',
    type: 'text',
    caption: 'Hot take: Small daily wins with good people beat every viral moment. Share one thing that made you smile today! 🙌',
    bgGradient: 'linear-gradient(135deg, #db2777 0%, #9333ea 55%, #4338ca 100%)',
    location: 'Bengaluru, IN',
    tags: ['positivity', 'dailyvibes', 'community'],
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-post-4',
    ownerId: 'sample-user-4',
    authorName: 'Zoya Khan',
    authorUsername: 'zoyanights',
    authorAvatar: '',
    type: 'reel',
    caption: 'After-rain street lights and reflections turning the market into cinema 🌃📸 #streetphotography #nightlights #neon',
    mediaUrl: '/assets/neon.jpg',
    audioLabel: 'Shadow Bass King · Siki Beats',
    location: 'Night Market Lane',
    tags: ['streetphotography', 'nightlights', 'neon'],
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 540).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 540).toISOString(),
    isSample: true,
  },
];

const SAMPLE_STORIES = [
  {
    id: 'sample-story-1',
    ownerId: 'sample-user-1',
    authorName: 'Aarav',
    authorUsername: 'aaravcaptures',
    authorAvatar: '',
    caption: 'Rooftop vibes all evening ☕🌇',
    mediaUrl: '/assets/cafe.jpg',
    isLive: true,
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-story-2',
    ownerId: 'sample-user-2',
    authorName: 'Meera',
    authorUsername: 'meera.wanders',
    authorAvatar: '',
    caption: 'Morning mist over the ocean 🌊',
    mediaUrl: '/assets/coast.jpg',
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-story-3',
    ownerId: 'sample-user-4',
    authorName: 'Zoya',
    authorUsername: 'zoyanights',
    authorAvatar: '',
    caption: 'Neon walks after the rain 🌧️✨',
    mediaUrl: '/assets/neon.jpg',
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-story-4',
    ownerId: 'sample-user-3',
    authorName: 'Kabir',
    authorUsername: 'kabir.frames',
    authorAvatar: '',
    caption: 'Drop your favorite weekend playlist 🎧🔥',
    bgGradient: 'linear-gradient(135deg, #f97316 0%, #ec4899 55%, #8b5cf6 100%)',
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    isSample: true,
  },
];

const SAMPLE_GROUPS = [
  {
    id: 'sample-group-1',
    ownerId: 'sample-user-1',
    name: 'Weekend Photographers',
    description: 'Share street shots, rooftop sunsets, lighting tips, and photo walks across your city.',
    category: 'Photography',
    coverUrl: '/assets/neon.jpg',
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-group-2',
    ownerId: 'sample-user-2',
    name: 'Road Trip & Travel Club',
    description: 'Coastal routes, hidden cafes, sunrise viewpoints, and honest travel itineraries.',
    category: 'Travel',
    coverUrl: '/assets/coast.jpg',
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-group-3',
    ownerId: 'sample-user-3',
    name: 'Builders & Creators Hub',
    description: 'Daily wins, design feedback, creative reels, and connecting with makers worldwide.',
    category: 'Lifestyle',
    coverUrl: '/assets/cafe.jpg',
    isPublic: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    isSample: true,
  },
];

const state = {
  user: null,
  authReady: false,
  profileReady: false,
  activeTab: 'feed',
  profileSubTab: 'grid',
  viewedProfileUid: null,
  exploreQuery: '',
  friendsFilter: 'all',
  groupCategory: 'All',
  reelsFilter: 'all', // 'all' | 'friends'
  darkMode: window.localStorage.getItem('vs-theme') !== 'light',
  publicPosts: [],
  myPosts: [],
  publicStories: [],
  myStories: [],
  publicGroups: [],
  myGroups: [],
  profiles: [],
  reactions: [],
  comments: [],
  bookmarks: [],
  follows: [],
  groupMembers: [],
  conversations: [],
  messages: [],
  notifications: [],
  openComments: new Set(),
  openPickerPostId: null,
  carouselIdx: {},
  composerOpen: false,
  composerMode: 'post',
  composerPostStyle: 'photo',
  composerGradient: GRADIENT_PRESETS[0].css,
  composerMedia: '',
  composerGroupId: '',
  composerPublic: true,
  storyViewerIdx: null,
  storyTimer: null,
  activeChatUid: null,
  editProfileOpen: false,
  editAvatar: '',
  editCover: '',
  signInOpen: false,
  authError: '',
  showBrowserLink: window.self !== window.top,
  toast: null,
  toastTimer: null,
  seeding: false,
  exploreModalPost: null,
  reelMuted: true,
  pausedReels: new Set(),
  reelCommentPostId: null,
  reelBurstId: null,
  reelElapsed: {},
  // Siki Studio (Story / Reel Camera, Templates & Editor)
  studioOpen: false,
  studioScreen: 'camera', // 'camera' | 'editor'
  studioTab: 'story', // 'story' | 'reel' | 'templates'
  templatesSubTab: 'browse', // 'browse' | 'saved'
  savedTemplates: loadSavedTemplateIds(),
  studioFacing: 'environment',
  studioFlash: false,
  studioSpeed: '1×',
  studioTimerSec: 0,
  studioCountdown: 0,
  studioReelLength: 15,
  studioCreateTextMode: false,
  studioBoomerang: false,
  studioLayoutMode: false,
  studioLayoutImages: [],
  studioTouchUp: false,
  studioGreenBgId: 'none',
  studioEffectId: 'normal',
  studioAudioId: 'shadow-bass',
  studioFrameOn: false,
  studioOverlayText: '',
  studioStickers: [],
  studioCaption: '',
  studioMedia: '',
  studioGradient: GRADIENT_PRESETS[0].css,
  studioSheet: null, // null | 'audio' | 'effects' | 'stickers' | 'green'
  studioPublishing: false,
  cameraActive: false,
  drafts: {},
};

let cameraStream = null;
let studioCountdownTimer = null;
let lastTap = 0;

const isVideoUrl = (u) => Boolean(u && /\.(mp4|webm|m4v|mov)(\?.*)?$/i.test(u));
const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
const isSafeAsset = (u) => /^\/assets\/[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/.test(u);
const isSafeHttps = (u) => /^https:\/\/[^ \t\r\n"<>()]+$/i.test(u);
const isSafeDataImg = (u) => /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const safeMedia = (u) => (u && (isSafeAsset(u) || isSafeHttps(u) || isSafeDataImg(u)) ? u : '');
const safeAvatarRef = (u) => (u && !u.startsWith('data:') && (isSafeAsset(u) || isSafeHttps(u)) && u.length <= 2000 ? u : '');
const safeGrad = (g) =>
  g && /^linear-gradient\([0-9a-zA-Z ,#%().-]+\)$/.test(g)
    ? g
    : 'linear-gradient(135deg, #2563eb 0%, #9333ea 100%)';

const relTime = (iso) => {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 'now';
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const fmtSec = (s) => `${Math.floor(Math.max(0, Math.floor(s)) / 60)}:${String(Math.max(0, Math.floor(s)) % 60).padStart(2, '0')}`;
const extractTags = (txt) => Array.from(new Set((String(txt).match(/#([a-zA-Z0-9_]{2,24})/g) || []).map((t) => t.slice(1).toLowerCase()))).slice(0, 10);
const slugUser = (name, uid) => (String(name || 'member').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'member') + String(uid || '').slice(0, 4).toLowerCase();
const initials = (name) => {
  const p = String(name || 'U').trim().split(/\s+/);
  return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : (p[0] || 'U').slice(0, 2).toUpperCase();
};

const AV_GRADS = [
  'from-rose-500 to-orange-400',
  'from-violet-600 to-fuchsia-500',
  'from-blue-600 to-cyan-400',
  'from-emerald-500 to-teal-400',
  'from-amber-500 to-pink-500',
  'from-indigo-600 to-sky-500',
];

function avatarHtml(name, src, size = 'md', ring = false, closeFriends = false) {
  const sz = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-base',
    xl: 'h-24 w-24 text-2xl',
  }[size] || 'h-11 w-11 text-sm';
  let h = 0;
  for (let i = 0; i < String(name).length; i++) h = (h * 31 + String(name).charCodeAt(i)) % AV_GRADS.length;
  const ok = safeMedia(src);
  const inner = ok
    ? `<img src="${esc(ok)}" alt="${esc(name)}" class="${sz} rounded-full object-cover" referrerpolicy="no-referrer" />`
    : `<div class="${sz} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${AV_GRADS[Math.abs(h)]} font-bold text-white shadow-inner">${esc(initials(name))}</div>`;
  if (!ring && !closeFriends) return inner;
  const ringCls = closeFriends ? 'bg-emerald-500' : 'story-ring';
  return `<div class="${ringCls} inline-flex shrink-0 rounded-full p-[2.5px]"><div class="rounded-full bg-white p-[2px] dark:bg-[#090d16]">${inner}</div></div>`;
}

function toast(msg) {
  state.toast = msg;
  window.clearTimeout(state.toastTimer);
  render();
  state.toastTimer = window.setTimeout(() => {
    state.toast = null;
    render();
  }, 3000);
}

function applyTheme() {
  document.documentElement.classList.toggle('dark', state.darkMode);
  window.localStorage.setItem('vs-theme', state.darkMode ? 'dark' : 'light');
}

function normalizeLocalhostUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') url.hostname = 'localhost';
  return url.toString();
}

async function compressImage(file, maxDim = 900, maxLen = 440000) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Choose a JPG, PNG, or WebP photo.');
  const dataUrl = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ''));
    r.onerror = () => reject(new Error('Failed to read image file.'));
    r.readAsDataURL(file);
  });
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = dataUrl;
  });
  let w = img.width;
  let h = img.height;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.round(w * ratio);
    h = Math.round(h * ratio);
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  let q = 0.72;
  let out = c.toDataURL('image/jpeg', q);
  while (out.length > maxLen && q > 0.2) {
    q = Math.max(0.2, q - 0.1);
    out = c.toDataURL('image/jpeg', q);
    if (q === 0.2) break;
  }
  if (out.length > maxLen) throw new Error('Photo is still too large after compression. Try a smaller image.');
  return out;
}

// Camera stream lifecycle
function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
  state.cameraActive = false;
}

async function startCamera() {
  stopCamera();
  if (!navigator.mediaDevices?.getUserMedia) return;
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: state.studioFacing, width: { ideal: 720 }, height: { ideal: 1280 } },
      audio: false,
    });
    state.cameraActive = true;
    const vid = document.getElementById('studio-camera-video');
    if (vid) {
      vid.srcObject = cameraStream;
      await vid.play().catch(() => {});
    }
  } catch (_) {
    state.cameraActive = false;
  }
}

function captureCameraFrame() {
  const vid = document.getElementById('studio-camera-video');
  if (vid && cameraStream && vid.videoWidth > 0) {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 1280;
    const ctx = c.getContext('2d');
    const ir = vid.videoWidth / vid.videoHeight;
    const tr = c.width / c.height;
    let sx = 0, sy = 0, sw = vid.videoWidth, sh = vid.videoHeight;
    if (ir > tr) { sw = vid.videoHeight * tr; sx = (vid.videoWidth - sw) / 2; }
    else { sh = vid.videoWidth / tr; sy = (vid.videoHeight - sh) / 2; }
    ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  }
  return '';
}

function clearStudioCountdown() {
  if (studioCountdownTimer) {
    window.clearInterval(studioCountdownTimer);
    studioCountdownTimer = null;
  }
  state.studioCountdown = 0;
}

function scheduleStoryAdvance() {
  window.clearTimeout(state.storyTimer);
  if (state.storyViewerIdx === null) return;
  state.storyTimer = window.setTimeout(() => {
    if (state.storyViewerIdx === null) return;
    if (state.storyViewerIdx + 1 < getAllStories().length) {
      state.storyViewerIdx++;
      scheduleStoryAdvance();
    } else {
      state.storyViewerIdx = null;
    }
    render();
  }, 6000);
}

function openStudio(tab = 'story') {
  if (!ensureSignedIn()) return;
  clearStudioCountdown();
  stopTrackPreview();
  state.composerOpen = false;
  state.studioOpen = true;
  state.studioTab = tab;
  state.studioScreen = 'camera';
  state.studioSheet = null;
  state.studioMedia = '';
  state.studioStickers = [];
  state.studioOverlayText = '';
  state.studioCaption = '';
  state.studioLayoutImages = [];
  state.studioFrameOn = false;
  render();
  if (tab === 'story' || tab === 'reel') void startCamera();
}

function closeStudio() {
  clearStudioCountdown();
  stopCamera();
  stopTrackPreview();
  state.studioOpen = false;
  state.studioSheet = null;
  render();
}

function getSelectedAudio() {
  if (!state.studioAudioId) return null;
  return AUDIO_TRACKS.find((t) => t.id === state.studioAudioId) || null;
}

function getSelectedEffect() {
  return STUDIO_EFFECTS.find((f) => f.id === state.studioEffectId) || STUDIO_EFFECTS[0];
}

// Reel playback progress loop
window.setInterval(() => {
  if (state.activeTab !== 'reels' || state.studioOpen) return;
  document.querySelectorAll('[data-reel-card]').forEach((card) => {
    const id = card.getAttribute('data-reel-card');
    if (!id) return;
    const vid = card.querySelector('video');
    const bar = card.querySelector('[data-reel-progress]');
    const timeEl = card.querySelector('[data-reel-time]');
    if (vid) {
      if (vid.duration && !Number.isNaN(vid.duration)) {
        if (bar) bar.style.width = `${Math.min(100, (vid.currentTime / vid.duration) * 100)}%`;
        if (timeEl) timeEl.textContent = `${fmtSec(vid.currentTime)} / ${fmtSec(vid.duration)}`;
      }
      return;
    }
    if (state.pausedReels.has(id)) return;
    const next = (state.reelElapsed[id] || 0) + 0.25 >= 15 ? 0 : (state.reelElapsed[id] || 0) + 0.25;
    state.reelElapsed[id] = next;
    if (bar) bar.style.width = `${(next / 15) * 100}%`;
    if (timeEl) timeEl.textContent = `${fmtSec(next)} / 0:15`;
  });
}, 250);

if (window.location.hostname === '127.0.0.1') {
  window.location.replace(normalizeLocalhostUrl());
}
applyTheme();

const configRes = await fetch('/firebase-applet-config.json');
const firebaseConfig = await configRes.json();
const fbApp = initializeApp(firebaseConfig);
const db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(fbApp);

function getCurrentProfile() {
  if (!state.user) return null;
  const f = state.profiles.find((p) => p.uid === state.user.uid);
  if (f) return f;
  return {
    uid: state.user.uid,
    displayName: (state.user.displayName || 'Siki Member').slice(0, 80),
    username: slugUser(state.user.displayName || 'member', state.user.uid),
    bio: '',
    avatarUrl: safeAvatarRef(state.user.photoURL || ''),
    coverUrl: '',
    location: '',
    website: '',
    isPublic: true,
  };
}
function getLivePosts() {
  const m = new Map();
  for (const p of [...state.publicPosts, ...state.myPosts]) m.set(p.id, p);
  return Array.from(m.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
const getAllPosts = () => (getLivePosts().length ? getLivePosts() : SAMPLE_POSTS);
function getLiveStories() {
  const m = new Map();
  for (const s of [...state.publicStories, ...state.myStories]) m.set(s.id, s);
  return Array.from(m.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
const getAllStories = () => (getLiveStories().length ? getLiveStories() : SAMPLE_STORIES);
function getLiveGroups() {
  const m = new Map();
  for (const g of [...state.publicGroups, ...state.myGroups]) m.set(g.id, g);
  return Array.from(m.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
const getAllGroups = () => (getLiveGroups().length ? getLiveGroups() : SAMPLE_GROUPS);
const reactionsFor = (postId) => state.reactions.filter((r) => r.postId === postId);
const commentsFor = (postId) => state.comments.filter((c) => c.postId === postId).sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
const membersFor = (groupId) => state.groupMembers.filter((m) => m.groupId === groupId);
const isBookmarked = (postId) => state.bookmarks.some((b) => b.postId === postId);
const followingSet = () => (state.user ? new Set(state.follows.filter((f) => f.ownerId === state.user.uid).map((f) => f.targetUid)) : new Set());
const followerSet = () => (state.user ? new Set(state.follows.filter((f) => f.targetUid === state.user.uid).map((f) => f.ownerId)) : new Set());
const repostCountFor = (post) => {
  const tagKey = `repost_${post.id.slice(0, 14).toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  return getLivePosts().filter((p) => (p.tags || []).includes(tagKey)).length + (post.isSample ? 14 : 0);
};

function ensureSignedIn() {
  if (auth.currentUser && state.profileReady) return auth.currentUser;
  if (auth.currentUser && !state.profileReady) {
    toast('Setting up your profile, try again in a second...');
    return null;
  }
  state.authError = '';
  state.showBrowserLink = window.self !== window.top;
  state.signInOpen = true;
  render();
  return null;
}

const urlParams = new URLSearchParams(window.location.search);
const isNativeAuthFlow = urlParams.get('nativeAuth') === '1';
const nativeAuthState = urlParams.get('nativeState') || '';
let nativeAuthReturnUrl = '';

async function buildNativeAuthUrl(user) {
  const idToken = await user.getIdToken(true);
  const refreshToken = user.refreshToken || '';
  const frag = new URLSearchParams({
    idToken,
    refreshToken,
    uid: user.uid || '',
    name: user.displayName || 'Siki Member',
    email: user.email || '',
    photo: user.photoURL || '',
    state: nativeAuthState,
  });
  return `siki://auth#${frag.toString()}`;
}

async function completeNativeAuthIfNeeded(user) {
  if (!isNativeAuthFlow || !user) return;
  try {
    nativeAuthReturnUrl = await buildNativeAuthUrl(user);
    state.signInOpen = true;
    state.authError = '';
    render();
    window.location.href = nativeAuthReturnUrl;
  } catch (err) {
    state.authError = err?.message || 'Could not return to Siki app.';
    state.signInOpen = true;
    render();
  }
}

async function doGoogleSignIn() {
  if (window.location.hostname === '127.0.0.1') {
    window.location.replace(normalizeLocalhostUrl());
    return;
  }
  state.authError = '';
  try {
    if (isNativeAuthFlow && auth.currentUser) {
      await completeNativeAuthIfNeeded(auth.currentUser);
      return;
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const res = await signInWithPopup(auth, provider);
    if (isNativeAuthFlow) {
      await completeNativeAuthIfNeeded(res.user);
      return;
    }
    state.signInOpen = false;
    toast(`Welcome, ${(res.user.displayName || 'friend').split(' ')[0]}!`);
  } catch (err) {
    const code = err?.code || '';
    if (['auth/popup-blocked', 'auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/unauthorized-domain'].includes(code)) {
      state.showBrowserLink = true;
      state.authError = 'Pop-up sign-in was blocked or cancelled. Open Siki in Chrome to sign in.';
    } else {
      state.authError = err?.message || 'Sign-in failed.';
    }
    render();
  }
}

async function emitNotif(recipientUid, type, text, targetId) {
  const me = getCurrentProfile();
  if (!auth.currentUser || !me || !recipientUid || recipientUid === auth.currentUser.uid || recipientUid.startsWith('sample-')) return false;
  try {
    await addDoc(collection(db, 'notifications'), {
      recipientUid,
      ownerId: auth.currentUser.uid,
      actorName: me.displayName,
      actorAvatar: safeAvatarRef(me.avatarUrl),
      type,
      targetId: targetId || '',
      text: String(text).slice(0, 280),
      read: false,
      createdAt: new Date().toISOString(),
    });
    return true;
  } catch (err) {
    console.warn('emitNotif failed:', err);
    return false;
  }
}

// Public Firestore listeners
onSnapshot(query(collection(db, 'posts'), where('isPublic', '==', true)), (s) => { state.publicPosts = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); }, () => {});
onSnapshot(query(collection(db, 'stories'), where('isPublic', '==', true)), (s) => { state.publicStories = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); }, () => {});
onSnapshot(query(collection(db, 'groups'), where('isPublic', '==', true)), (s) => { state.publicGroups = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); }, () => {});
onSnapshot(query(collection(db, 'profiles'), where('isPublic', '==', true)), (s) => { state.profiles = s.docs.map((d) => ({ ...d.data(), uid: d.id })); render(); }, () => {});

let scopedUnsubs = [];
function clearScoped() {
  scopedUnsubs.forEach((u) => u());
  scopedUnsubs = [];
  state.profileReady = false;
  state.myPosts = [];
  state.myStories = [];
  state.myGroups = [];
  state.reactions = [];
  state.comments = [];
  state.bookmarks = [];
  state.follows = [];
  state.groupMembers = [];
  state.conversations = [];
  state.messages = [];
  state.notifications = [];
}

onAuthStateChanged(auth, async (u) => {
  clearScoped();
  state.user = u;
  state.authReady = true;
  if (!u) { render(); return; }

  const pRef = doc(db, 'profiles', u.uid);
  try {
    const snap = await getDoc(pRef);
    if (!snap.exists()) {
      const now = new Date().toISOString();
      const name = (u.displayName || 'Siki Member').slice(0, 80);
      await setDoc(pRef, {
        uid: u.uid,
        displayName: name,
        username: slugUser(name, u.uid),
        bio: 'New on Siki ✨',
        avatarUrl: safeAvatarRef(u.photoURL || ''),
        coverUrl: '',
        location: '',
        website: '',
        isPublic: true,
        createdAt: now,
        updatedAt: now,
      });
    }
    state.profileReady = true;
  } catch (err) { console.error('Profile init:', err); }

  const uid = u.uid;
  const sub = (q, cb) => scopedUnsubs.push(onSnapshot(q, cb, () => {}));
  sub(query(collection(db, 'posts'), where('ownerId', '==', uid)), (s) => { state.myPosts = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });
  sub(query(collection(db, 'stories'), where('ownerId', '==', uid)), (s) => { state.myStories = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });
  sub(query(collection(db, 'groups'), where('ownerId', '==', uid)), (s) => { state.myGroups = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });
  sub(query(collection(db, 'bookmarks'), where('ownerId', '==', uid)), (s) => { state.bookmarks = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });

  const rB = { a: [], b: [], c: [] };
  const fR = () => { const m = new Map(); [...rB.a, ...rB.b, ...rB.c].forEach((x) => m.set(x.id, x)); state.reactions = Array.from(m.values()); render(); };
  sub(query(collection(db, 'reactions'), where('postIsPublic', '==', true)), (s) => { rB.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); fR(); });
  sub(query(collection(db, 'reactions'), where('postOwnerId', '==', uid)), (s) => { rB.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); fR(); });
  sub(query(collection(db, 'reactions'), where('ownerId', '==', uid)), (s) => { rB.c = s.docs.map((d) => ({ id: d.id, ...d.data() })); fR(); });

  const cB = { a: [], b: [], c: [] };
  const fC = () => { const m = new Map(); [...cB.a, ...cB.b, ...cB.c].forEach((x) => m.set(x.id, x)); state.comments = Array.from(m.values()); render(); };
  sub(query(collection(db, 'comments'), where('postIsPublic', '==', true)), (s) => { cB.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); fC(); });
  sub(query(collection(db, 'comments'), where('postOwnerId', '==', uid)), (s) => { cB.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); fC(); });
  sub(query(collection(db, 'comments'), where('ownerId', '==', uid)), (s) => { cB.c = s.docs.map((d) => ({ id: d.id, ...d.data() })); fC(); });

  const fB = { a: [], b: [] };
  const fF = () => { const m = new Map(); [...fB.a, ...fB.b].forEach((x) => m.set(x.id, x)); state.follows = Array.from(m.values()); render(); };
  sub(query(collection(db, 'follows'), where('ownerId', '==', uid)), (s) => { fB.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); fF(); });
  sub(query(collection(db, 'follows'), where('targetUid', '==', uid)), (s) => { fB.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); fF(); });

  const mB = { a: [], b: [], c: [] };
  const fM = () => { const m = new Map(); [...mB.a, ...mB.b, ...mB.c].forEach((x) => m.set(x.id, x)); state.groupMembers = Array.from(m.values()); render(); };
  sub(query(collection(db, 'groupMembers'), where('groupIsPublic', '==', true)), (s) => { mB.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); fM(); });
  sub(query(collection(db, 'groupMembers'), where('groupOwnerId', '==', uid)), (s) => { mB.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); fM(); });
  sub(query(collection(db, 'groupMembers'), where('ownerId', '==', uid)), (s) => { mB.c = s.docs.map((d) => ({ id: d.id, ...d.data() })); fM(); });

  sub(query(collection(db, 'conversations'), where('participantIds', 'array-contains', uid)), (s) => {
    state.conversations = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    render();
  });
  sub(query(collection(db, 'messages'), where('participantIds', 'array-contains', uid)), (s) => { state.messages = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });
  sub(query(collection(db, 'notifications'), where('recipientUid', '==', uid)), (s) => {
    state.notifications = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    render();
  });
  render();
});

// Core Actions
async function seedStarter() {
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me || state.seeding) return;
  state.seeding = true;
  render();
  try {
    const now = new Date().toISOString();
    for (const p of SAMPLE_POSTS) {
      await addDoc(collection(db, 'posts'), {
        ownerId: u.uid,
        authorName: me.displayName,
        authorUsername: me.username,
        authorAvatar: me.avatarUrl || '',
        type: p.type,
        caption: p.caption,
        mediaUrl: p.mediaUrl || '',
        bgGradient: p.bgGradient || '',
        audioLabel: p.audioLabel || '',
        location: p.location || '',
        tags: (p.tags || []).slice(0, 10),
        groupId: '',
        groupName: '',
        isPublic: true,
        createdAt: now,
        updatedAt: now,
      });
    }
    for (const s of SAMPLE_STORIES.slice(0, 2)) {
      await addDoc(collection(db, 'stories'), {
        ownerId: u.uid,
        authorName: me.displayName,
        authorUsername: me.username,
        authorAvatar: me.avatarUrl || '',
        caption: s.caption || '',
        mediaUrl: s.mediaUrl || '',
        bgGradient: s.bgGradient || '',
        isPublic: true,
        expiresAt: new Date(Date.now() + 86400 * 1000).toISOString(),
        createdAt: now,
      });
    }
    for (const g of SAMPLE_GROUPS) {
      const ref = await addDoc(collection(db, 'groups'), {
        ownerId: u.uid,
        name: g.name,
        description: g.description,
        category: g.category,
        coverUrl: g.coverUrl || '',
        bgGradient: '',
        isPublic: true,
        createdAt: now,
      });
      await setDoc(doc(db, 'groupMembers', `${ref.id}_${u.uid}`), {
        groupId: ref.id,
        groupOwnerId: u.uid,
        groupIsPublic: true,
        ownerId: u.uid,
        memberName: me.displayName,
        memberAvatar: safeAvatarRef(me.avatarUrl),
        createdAt: now,
      });
    }
    toast('Sample feed, reels, stories & groups published!');
  } catch (err) {
    toast(err.message || 'Could not load sample feed.');
  } finally {
    state.seeding = false;
    render();
  }
}

async function publishFromStudio(target) {
  // target: 'story' | 'close_friends' | 'reel'
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me || state.studioPublishing) return;
  state.studioPublishing = true;
  render();
  try {
    const audio = getSelectedAudio();
    const effect = getSelectedEffect();
    const green = GREEN_SCREEN_BGS.find((g) => g.id === state.studioGreenBgId);
    const activeGrad = (green && green.css) || state.studioGradient;
    const isVideo = isVideoUrl(state.studioMedia);

    let finalMedia = state.studioMedia;
    if (!isVideo) {
      finalMedia = await bakeStudioImage({
        mediaUrl: state.studioMedia,
        layoutImages: state.studioLayoutImages,
        bgGradient: activeGrad,
        filterCss: effect.css,
        touchUp: state.studioTouchUp,
        frameOn: state.studioFrameOn,
        overlayText: state.studioOverlayText,
        stickers: state.studioStickers,
        isLayout: state.studioLayoutMode && state.studioLayoutImages.length >= 2,
      });
    }

    const now = new Date().toISOString();
    const caption = state.studioCaption.trim() || state.studioOverlayText.trim() || (target === 'reel' ? 'New reel on Siki ✨' : '');
    const audioLabel = audio ? `${audio.title} · ${audio.artist}`.slice(0, 100) : 'Original Audio';

    if (target === 'reel' || state.studioTab === 'reel') {
      await addDoc(collection(db, 'posts'), {
        ownerId: u.uid,
        authorName: me.displayName,
        authorUsername: me.username,
        authorAvatar: me.avatarUrl || '',
        type: 'reel',
        caption: caption.slice(0, 2200),
        mediaUrl: finalMedia,
        bgGradient: '',
        audioLabel,
        location: '',
        tags: extractTags(caption).concat(state.studioBoomerang ? ['boomerang'] : []).slice(0, 10),
        groupId: '',
        groupName: '',
        isPublic: target !== 'close_friends',
        createdAt: now,
        updatedAt: now,
      });
      state.activeTab = 'reels';
      toast(target === 'close_friends' ? 'Reel shared to Close Friends ★' : 'Reel published! 🎬');
    } else {
      await addDoc(collection(db, 'stories'), {
        ownerId: u.uid,
        authorName: me.displayName,
        authorUsername: me.username,
        authorAvatar: me.avatarUrl || '',
        caption: caption.slice(0, 240),
        mediaUrl: finalMedia,
        bgGradient: '',
        isPublic: target !== 'close_friends',
        expiresAt: new Date(Date.now() + 86400 * 1000).toISOString(),
        createdAt: now,
      });
      state.activeTab = 'feed';
      toast(target === 'close_friends' ? 'Shared to Close Friends ★' : 'Shared to Your story!');
    }
    closeStudio();
  } catch (err) {
    toast(err.message || 'Could not publish.');
  } finally {
    state.studioPublishing = false;
    render();
  }
}

async function repostPost(post) {
  if (!post.isPublic) {
    toast('Private posts cannot be reposted.');
    return;
  }
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me) return;
  try {
    const now = new Date().toISOString();
    const tagKey = `repost_${post.id.slice(0, 14).toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const tags = Array.from(new Set(['repost', tagKey, ...(post.tags || [])])).slice(0, 10);
    const cleanCaption = String(post.caption || '').replace(/^(Reposted from @[a-zA-Z0-9._-]+:\s*)+/i, '');
    await addDoc(collection(db, 'posts'), {
      ownerId: u.uid,
      authorName: me.displayName,
      authorUsername: me.username,
      authorAvatar: me.avatarUrl || '',
      type: post.type,
      caption: `Reposted from @${post.authorUsername}: ${cleanCaption}`.slice(0, 2200),
      mediaUrl: post.type === 'text' ? '' : (post.mediaUrl || ''),
      bgGradient: post.type === 'text' ? safeGrad(post.bgGradient) : '',
      audioLabel: post.audioLabel || '',
      location: post.location || '',
      tags,
      groupId: '',
      groupName: '',
      isPublic: true,
      createdAt: now,
      updatedAt: now,
    });
    toast('Reposted to your feed! 🔁');
  } catch (err) {
    toast(err.message || 'Repost failed.');
  }
}

async function reactToPost(post, type) {
  if (post.isSample) {
    if (ensureSignedIn()) toast('Click "Load Sample Feed" to react on live posts!');
    return;
  }
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me) return;
  const rId = `${post.id}_${u.uid}`;
  const existing = state.reactions.find((r) => r.id === rId);
  try {
    if (existing && existing.type === type) await deleteDoc(doc(db, 'reactions', rId));
    else if (existing) await updateDoc(doc(db, 'reactions', rId), { type });
    else {
      await setDoc(doc(db, 'reactions', rId), {
        postId: post.id,
        postOwnerId: post.ownerId,
        postIsPublic: Boolean(post.isPublic),
        ownerId: u.uid,
        userName: me.displayName,
        userAvatar: safeAvatarRef(me.avatarUrl),
        type,
        createdAt: new Date().toISOString(),
      });
      if (post.isPublic) await emitNotif(post.ownerId, 'like', 'reacted to your post', post.id);
    }
  } catch (err) { toast(err.message || 'Reaction failed.'); }
}

async function addComment(post, text) {
  if (post.isSample) {
    if (ensureSignedIn()) toast('Load Sample Feed or publish a post to comment!');
    return;
  }
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me || !text.trim()) return;
  try {
    await addDoc(collection(db, 'comments'), {
      postId: post.id,
      postOwnerId: post.ownerId,
      postIsPublic: Boolean(post.isPublic),
      ownerId: u.uid,
      authorName: me.displayName,
      authorUsername: me.username,
      authorAvatar: safeAvatarRef(me.avatarUrl),
      text: text.trim().slice(0, 1000),
      createdAt: new Date().toISOString(),
    });
    state.openComments.add(post.id);
    if (post.isPublic) await emitNotif(post.ownerId, 'comment', `commented: "${text.trim().slice(0, 70)}"`, post.id);
  } catch (err) { toast(err.message || 'Could not post comment.'); }
}

async function toggleBookmark(post) {
  if (post.isSample) { toast('Load Sample Feed or publish a post to save.'); return; }
  const u = ensureSignedIn();
  if (!u) return;
  const bId = `${u.uid}_${post.id}`;
  try {
    if (isBookmarked(post.id)) { await deleteDoc(doc(db, 'bookmarks', bId)); toast('Removed from Saved.'); }
    else { await setDoc(doc(db, 'bookmarks', bId), { ownerId: u.uid, postId: post.id, createdAt: new Date().toISOString() }); toast('Saved to your profile!'); }
  } catch (err) { toast(err.message || 'Bookmark failed.'); }
}

async function toggleFollow(targetUid, targetName) {
  const u = ensureSignedIn();
  if (!u || u.uid === targetUid) return;
  const fId = `${u.uid}_${targetUid}`;
  try {
    if (followingSet().has(targetUid)) { await deleteDoc(doc(db, 'follows', fId)); toast(`Unfollowed ${targetName}`); }
    else {
      await setDoc(doc(db, 'follows', fId), { ownerId: u.uid, targetUid, createdAt: new Date().toISOString() });
      await emitNotif(targetUid, 'follow', 'started following you', u.uid);
      toast(`Following ${targetName}!`);
    }
  } catch (err) { toast(err.message || 'Follow action failed.'); }
}

async function toggleJoinGroup(group) {
  if (group.isSample) { toast('Load Sample Feed or create a group to join.'); return; }
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me) return;
  const mId = `${group.id}_${u.uid}`;
  const joined = state.groupMembers.some((m) => m.id === mId);
  try {
    if (joined) { await deleteDoc(doc(db, 'groupMembers', mId)); toast(`Left ${group.name}`); }
    else {
      await setDoc(doc(db, 'groupMembers', mId), {
        groupId: group.id,
        groupOwnerId: group.ownerId,
        groupIsPublic: Boolean(group.isPublic),
        ownerId: u.uid,
        memberName: me.displayName,
        memberAvatar: safeAvatarRef(me.avatarUrl),
        createdAt: new Date().toISOString(),
      });
      if (group.isPublic) await emitNotif(group.ownerId, 'group_join', `joined ${group.name}`, group.id);
      toast(`Joined ${group.name}!`);
    }
  } catch (err) { toast(err.message || 'Group action failed.'); }
}

async function sendMessage(recipient, text) {
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me || !recipient || !text.trim()) return;
  const participantIds = [u.uid, recipient.uid].sort();
  const convId = participantIds.join('__');
  const now = new Date().toISOString();
  try {
    const convRef = doc(db, 'conversations', convId);
    if (state.conversations.some((c) => c.id === convId)) {
      await updateDoc(convRef, { lastMessage: text.trim().slice(0, 500), lastSenderId: u.uid, updatedAt: now });
    } else {
      await setDoc(convRef, {
        participantIds,
        participantNames: { [u.uid]: me.displayName, [recipient.uid]: recipient.displayName },
        participantAvatars: { [u.uid]: safeAvatarRef(me.avatarUrl), [recipient.uid]: safeAvatarRef(recipient.avatarUrl) },
        lastMessage: text.trim().slice(0, 500),
        lastSenderId: u.uid,
        createdAt: now,
        updatedAt: now,
      });
    }
    await addDoc(collection(db, 'messages'), {
      conversationId: convId,
      ownerId: u.uid,
      recipientId: recipient.uid,
      participantIds,
      text: text.trim().slice(0, 1500),
      createdAt: now,
    });
    await emitNotif(recipient.uid, 'message', 'sent you a message', convId);
  } catch (err) { toast(err.message || 'Message failed.'); }
}

// Rendering Components
function renderStoryBar() {
  const stories = getAllStories();
  const me = getCurrentProfile();
  return `
    <section class="py-2">
      <div class="no-scrollbar flex items-center gap-3.5 overflow-x-auto px-1 pb-1">
        <button data-action="open-studio" data-tab="story" class="group flex shrink-0 flex-col items-center gap-1.5 text-center">
          <div class="relative">
            ${avatarHtml(me?.displayName || 'Your story', me?.avatarUrl, 'lg')}
            <span class="absolute -right-0.5 -bottom-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-sm font-bold text-white shadow-sm dark:border-[#090d16] dark:bg-white dark:text-slate-900">+</span>
          </div>
          <span class="max-w-[74px] truncate text-[11px] font-medium text-slate-700 dark:text-slate-300">Your story</span>
        </button>
        ${stories.map((s, idx) => `
          <button data-action="view-story" data-idx="${idx}" class="group flex shrink-0 flex-col items-center gap-1.5 text-center">
            <div class="relative transition-transform group-hover:scale-105">
              ${avatarHtml(s.authorName, s.authorAvatar, 'lg', true, !s.isPublic)}
              ${s.isLive ? `<span class="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-rose-600 px-1.5 py-[1px] text-[9px] font-extrabold tracking-wide text-white dark:border-[#090d16]">LIVE</span>` : ''}
              ${!s.isPublic ? `<span class="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-[9px] text-white dark:border-[#090d16]">★</span>` : ''}
            </div>
            <span class="max-w-[74px] truncate text-[11px] font-medium text-slate-700 dark:text-slate-300">${esc(s.authorUsername || s.authorName.split(' ')[0])}</span>
          </button>
        `).join('')}
      </div>
    </section>
  `;
}

function renderPostCard(post) {
  const reacts = reactionsFor(post.id);
  const cmts = commentsFor(post.id);
  const myReact = state.user ? reacts.find((r) => r.ownerId === state.user.uid) : null;
  const saved = isBookmarked(post.id);
  const reposts = repostCountFor(post);
  const showCmts = state.openComments.has(post.id);
  const isOwner = state.user && post.ownerId === state.user.uid && !post.isSample;
  const pickerOpen = state.openPickerPostId === post.id;
  const carousel = Array.isArray(post.carousel) && post.carousel.length > 1 ? post.carousel : null;
  const cIdx = carousel ? (state.carouselIdx[post.id] || 0) % carousel.length : 0;
  const activeMedia = carousel ? carousel[cIdx] : post.mediaUrl;

  return `
    <article class="animate-fade-in overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0e1420]" data-post-id="${esc(post.id)}">
      <header class="flex items-center justify-between gap-3 px-3.5 py-2.5">
        <button data-action="${post.isSample ? '' : 'open-profile'}" data-uid="${esc(post.ownerId)}" class="flex min-w-0 items-center gap-2.5 text-left">
          ${avatarHtml(post.authorName, post.authorAvatar, 'sm', true)}
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="truncate text-sm font-bold">${esc(post.authorUsername || post.authorName)}</span>
              ${post.isSample ? `<span class="rounded bg-indigo-500/15 px-1.5 py-[1px] text-[9px] font-bold text-indigo-500 dark:text-indigo-300">Preview</span>` : ''}
            </div>
            <p class="truncate text-[11px] text-slate-500 dark:text-slate-400">
              ${post.audioLabel ? `♪ ${esc(post.audioLabel)}` : esc(post.location || relTime(post.createdAt))}
            </p>
          </div>
        </button>
        <div class="flex items-center gap-1">
          ${isOwner ? `<button data-action="delete-post" data-id="${esc(post.id)}" class="rounded-lg p-1.5 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15" title="Delete">🗑</button>` : `<span class="px-2 text-slate-400">⋯</span>`}
        </div>
      </header>

      ${post.type === 'text' ? `
        <div data-action="dbl-like" data-id="${esc(post.id)}" class="relative flex min-h-[250px] cursor-pointer select-none items-center justify-center px-8 py-12 text-center" style="background:${esc(safeGrad(post.bgGradient))}">
          <p class="max-w-lg font-display text-2xl font-bold leading-snug text-white drop-shadow">${esc(post.caption)}</p>
        </div>
      ` : safeMedia(activeMedia) ? `
        <div data-action="dbl-like" data-id="${esc(post.id)}" class="relative cursor-pointer select-none overflow-hidden bg-slate-950 ${post.type === 'reel' ? 'aspect-[4/5] max-h-[540px]' : 'aspect-[4/5] max-h-[520px]'} w-full">
          ${isVideoUrl(activeMedia)
            ? `<video src="${esc(safeMedia(activeMedia))}" class="h-full w-full object-cover" playsinline loop muted controls preload="metadata"></video>`
            : `<img src="${esc(safeMedia(activeMedia))}" alt="${esc(post.caption.slice(0, 60))}" class="h-full w-full object-cover ${post.type === 'reel' ? 'reel-motion-a' : ''}" loading="lazy" />`}
          ${carousel ? `
            <span class="pointer-events-none absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur">${cIdx + 1}/${carousel.length}</span>
            ${cIdx > 0 ? `<button type="button" data-action="carousel-step" data-id="${esc(post.id)}" data-dir="-1" class="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 px-2.5 py-1.5 text-sm text-white backdrop-blur">‹</button>` : ''}
            ${cIdx < carousel.length - 1 ? `<button type="button" data-action="carousel-step" data-id="${esc(post.id)}" data-dir="1" class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 px-2.5 py-1.5 text-sm text-white backdrop-blur">›</button>` : ''}
            <div class="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">${carousel.map((_, i) => `<span class="h-1.5 w-1.5 rounded-full ${i === cIdx ? 'bg-white' : 'bg-white/40'}"></span>`).join('')}</div>
          ` : ''}
          ${post.type === 'reel' ? `<button type="button" data-action="nav" data-tab="reels" class="absolute right-3 bottom-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">▶ Watch Reel</button>` : ''}
        </div>
      ` : ''}

      <div class="relative flex items-center justify-between px-3 pt-2.5 pb-1">
        <div class="flex items-center gap-3.5">
          <div class="relative">
            ${pickerOpen ? `
              <div class="absolute bottom-full left-0 z-20 mb-1 flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                ${Object.entries(REACTION_META).map(([k, v]) => `<button data-action="pick-react" data-id="${esc(post.id)}" data-type="${k}" class="flex h-8 w-8 items-center justify-center rounded-full text-lg hover:scale-125 transition-transform">${v.emoji}</button>`).join('')}
              </div>
            ` : ''}
            <button data-action="toggle-picker" data-id="${esc(post.id)}" class="flex items-center gap-1 text-lg ${myReact ? REACTION_META[myReact.type]?.color : ''}">
              <span>${myReact ? REACTION_META[myReact.type]?.emoji : '🤍'}</span>
              <span class="text-xs font-bold">${reacts.length}</span>
            </button>
          </div>
          <button data-action="toggle-comments" data-id="${esc(post.id)}" class="flex items-center gap-1 text-lg"><span>💬</span><span class="text-xs font-bold">${cmts.length}</span></button>
          <button data-action="repost-post" data-id="${esc(post.id)}" class="flex items-center gap-1 text-lg" title="Repost"><span>🔁</span><span class="text-xs font-bold">${reposts}</span></button>
          <button data-action="share-post" data-id="${esc(post.id)}" class="text-lg" title="Share">✈</button>
        </div>
        <button data-action="bookmark-post" data-id="${esc(post.id)}" class="text-lg ${saved ? 'text-amber-500' : ''}" title="${saved ? 'Saved' : 'Save'}">${saved ? '🔖' : '📑'}</button>
      </div>

      <div class="px-3.5 pb-3 text-[13px] leading-relaxed">
        ${post.type !== 'text' ? `<p><span class="font-bold mr-1.5">${esc(post.authorUsername || post.authorName)}</span>${esc(post.caption)}</p>` : ''}
        ${post.tags?.length ? `<div class="mt-1 flex flex-wrap gap-1.5">${post.tags.slice(0, 6).map((t) => `<button data-action="tag-search" data-tag="${esc(t)}" class="text-xs font-semibold text-blue-500 hover:underline dark:text-blue-400">#${esc(t)}</button>`).join('')}</div>` : ''}
        <p class="mt-1 text-[10px] uppercase tracking-wider text-slate-400">${esc(relTime(post.createdAt))}${post.groupName ? ` · 👥 ${esc(post.groupName)}` : ''}</p>
      </div>

      ${showCmts ? `
        <div class="border-t border-slate-100 bg-slate-50/70 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div class="space-y-2.5">
            ${cmts.length === 0 ? `<p class="text-xs text-slate-500">No comments yet.</p>` : cmts.map((c) => `
              <div class="flex items-start gap-2">
                ${avatarHtml(c.authorName, c.authorAvatar, 'xs')}
                <div class="min-w-0 flex-1 rounded-2xl bg-white px-3 py-2 shadow-sm dark:bg-[#111827]">
                  <div class="flex items-center justify-between gap-2">
                    <span class="truncate text-xs font-bold">${esc(c.authorName)}</span>
                    ${state.user && (c.ownerId === state.user.uid || c.postOwnerId === state.user.uid) ? `<button data-action="delete-comment" data-id="${esc(c.id)}" class="text-[10px] text-slate-400 hover:text-rose-500">✕</button>` : ''}
                  </div>
                  <p class="mt-0.5 text-xs text-slate-700 dark:text-slate-300">${esc(c.text)}</p>
                </div>
              </div>
            `).join('')}
          </div>
          <form data-form="comment" data-id="${esc(post.id)}" class="mt-3 flex items-center gap-2">
            <input name="text" type="text" maxlength="1000" placeholder="Add a comment..." class="flex-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-white" />
            <button type="submit" class="rounded-full bg-gradient-to-tr from-blue-600 to-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white">Post</button>
          </form>
        </div>
      ` : ''}
    </article>
  `;
}

function renderMainContent() {
  const posts = getAllPosts();
  const livePosts = getLivePosts();
  const groups = getAllGroups();
  const me = getCurrentProfile();
  const fSet = followingSet();
  const flSet = followerSet();

  if (state.activeTab === 'feed') {
    return `
      <div class="space-y-3.5">
        ${renderStoryBar()}
        ${livePosts.length === 0 ? `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-blue-50 to-fuchsia-50 px-4 py-3 dark:border-indigo-500/30 dark:from-indigo-500/10 dark:to-fuchsia-500/10">
            <div>
              <p class="text-xs font-bold text-indigo-900 dark:text-indigo-200">Preview Feed Active</p>
              <p class="text-[11px] text-indigo-700/80 dark:text-indigo-300/80">Load starters to test live Likes, Reposts, Comments & Close Friends.</p>
            </div>
            <button data-action="seed-starter" ${state.seeding ? 'disabled' : ''} class="rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50">${state.seeding ? 'Loading...' : 'Load Sample Feed'}</button>
          </div>
        ` : ''}
        <div class="space-y-4">${posts.map(renderPostCard).join('')}</div>
      </div>
    `;
  }

  if (state.activeTab === 'reels') {
    const allReels = posts.filter((p) => p.type === 'reel');
    const baseList = allReels.length ? allReels : posts.slice(0, 3);
    const list = state.reelsFilter === 'friends'
      ? baseList.filter((r) => fSet.has(r.ownerId) || r.ownerId === state.user?.uid)
      : baseList;
    const friendsFallback = state.reelsFilter === 'friends' && list.length === 0;
    const shown = friendsFallback ? baseList : list;

    return `
      <div class="space-y-3">
        <div class="flex items-center justify-between px-1">
          <button data-action="open-studio" data-tab="reel" class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200/80 text-xl font-bold dark:bg-slate-800">+</button>
          <div class="flex items-center gap-5">
            <button data-action="reels-filter" data-filter="all" class="font-display text-lg font-extrabold ${state.reelsFilter === 'all' ? 'text-slate-900 dark:text-white' : 'text-slate-400'}">Reels ▾</button>
            <button data-action="reels-filter" data-filter="friends" class="flex items-center gap-1.5 font-display text-lg font-bold ${state.reelsFilter === 'friends' ? 'text-slate-900 dark:text-white' : 'text-slate-400'}">
              Friends
              <span class="flex -space-x-1.5"><span class="h-5 w-5 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 ring-2 ring-slate-950"></span><span class="h-5 w-5 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 ring-2 ring-slate-950"></span></span>
            </button>
          </div>
          <button data-action="reel-toggle-mute" class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200/80 text-base dark:bg-slate-800">${state.reelMuted ? '🔇' : '🔊'}</button>
        </div>
        ${friendsFallback ? `<p class="rounded-xl bg-indigo-50 px-3 py-2 text-center text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">No friends' reels yet — showing all reels</p>` : ''}

        <div class="mx-auto flex max-w-[430px] flex-col gap-5 snap-y snap-mandatory">
          ${shown.map((r, idx) => {
            const rs = reactionsFor(r.id);
            const liked = state.user && rs.some((x) => x.ownerId === state.user.uid);
            const cs = commentsFor(r.id);
            const reposts = repostCountFor(r);
            const paused = state.pausedReels.has(r.id);
            const hasVideo = isVideoUrl(r.mediaUrl);
            const isFollowing = fSet.has(r.ownerId);
            const elapsed = state.reelElapsed[r.id] || 0;
            const motionCls = idx % 2 === 0 ? 'reel-motion-a' : 'reel-motion-b';
            return `
              <div data-reel-card="${esc(r.id)}" class="snap-center relative aspect-[9/16] w-full overflow-hidden rounded-3xl bg-black shadow-2xl select-none">
                <div data-action="reel-tap" data-id="${esc(r.id)}" class="absolute inset-0 cursor-pointer overflow-hidden">
                  ${hasVideo
                    ? `<video src="${esc(safeMedia(r.mediaUrl))}" class="h-full w-full object-cover" playsinline loop ${paused ? '' : 'autoplay'} ${state.reelMuted ? 'muted' : ''}></video>`
                    : safeMedia(r.mediaUrl)
                      ? `<img src="${esc(safeMedia(r.mediaUrl))}" class="h-full w-full object-cover ${motionCls} ${paused ? 'reel-paused' : ''}" />`
                      : `<div class="h-full w-full ${motionCls} ${paused ? 'reel-paused' : ''}" style="background:${esc(safeGrad(r.bgGradient))}"></div>`}
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/90"></div>
                  ${paused ? `<div class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-black/55 text-2xl text-white backdrop-blur">▶</div>` : ''}
                  ${state.reelBurstId === r.id ? `<div class="animate-heart-pop pointer-events-none absolute left-1/2 top-1/2 text-7xl">❤️</div>` : ''}
                </div>

                <!-- Right action rail (Image 5 style) -->
                <div class="absolute right-3 bottom-20 z-10 flex flex-col items-center gap-4 text-white">
                  <button data-action="pick-react" data-id="${esc(r.id)}" data-type="love" class="flex flex-col items-center gap-0.5"><span class="text-2xl drop-shadow">${liked ? '❤️' : '🤍'}</span><span class="text-[11px] font-bold">${rs.length ? rs.length : 'Likes'}</span></button>
                  <button data-action="open-reel-comments" data-id="${esc(r.id)}" class="flex flex-col items-center gap-0.5"><span class="text-2xl drop-shadow">💬</span><span class="text-[11px] font-bold">${cs.length}</span></button>
                  <button data-action="repost-post" data-id="${esc(r.id)}" class="flex flex-col items-center gap-0.5"><span class="text-2xl drop-shadow">🔁</span><span class="text-[11px] font-bold">${reposts}</span></button>
                  <button data-action="share-post" data-id="${esc(r.id)}" class="flex flex-col items-center gap-0.5"><span class="text-2xl drop-shadow">✈</span></button>
                  <button data-action="bookmark-post" data-id="${esc(r.id)}" class="flex flex-col items-center gap-0.5"><span class="text-2xl drop-shadow">${isBookmarked(r.id) ? '🔖' : '📑'}</span><span class="text-[11px] font-bold">${isBookmarked(r.id) ? 'Saved' : 'Save'}</span></button>
                </div>

                <!-- Bottom user, follow, caption, liked-by (Image 5 style) -->
                <div class="absolute inset-x-4 bottom-6 z-10 pr-16 text-white">
                  <div class="flex items-center gap-2.5">
                    ${avatarHtml(r.authorName, r.authorAvatar, 'sm', true)}
                    <span class="text-sm font-bold">${esc(r.authorUsername || r.authorName)}</span>
                    ${!r.isSample && (!state.user || state.user.uid !== r.ownerId) ? `<button data-action="toggle-follow" data-uid="${esc(r.ownerId)}" data-name="${esc(r.authorName)}" class="rounded-lg border border-white/60 px-2.5 py-0.5 text-[11px] font-bold ${isFollowing ? 'bg-white/25' : 'bg-black/25'}">${isFollowing ? 'Following' : 'Follow'}</button>` : r.isSample ? `<button data-action="open-studio" data-tab="reel" class="rounded-lg border border-white/60 px-2.5 py-0.5 text-[11px] font-bold">Remix</button>` : ''}
                  </div>
                  <p class="mt-2 line-clamp-2 text-[13px] leading-snug text-white/95">${esc(r.caption)}</p>
                  <div class="mt-2 flex items-center gap-2 text-[11px] text-white/80">
                    <span class="inline-block ${paused ? '' : 'animate-spin-slow'}">💿</span>
                    <span class="truncate">${esc(r.audioLabel || 'Original Audio')}</span>
                    <span data-reel-time class="ml-auto shrink-0 font-semibold">${fmtSec(elapsed)} / 0:15</span>
                  </div>
                </div>

                <div class="absolute inset-x-3 bottom-2.5 z-10 h-1 overflow-hidden rounded-full bg-white/30">
                  <div data-reel-progress class="h-full rounded-full bg-white transition-all duration-200" style="width:${Math.min(100, (elapsed / 15) * 100)}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  if (state.activeTab === 'explore') {
    const q = state.exploreQuery.trim().toLowerCase().replace(/^#/, '');
    const filtered = !q ? posts : posts.filter((p) => p.caption.toLowerCase().includes(q) || p.authorName.toLowerCase().includes(q) || (p.tags || []).some((t) => t.toLowerCase().includes(q)));
    return `
      <div class="space-y-4">
        <input id="explore-search" type="text" value="${esc(state.exploreQuery)}" placeholder="Search posts, #hashtags, or creators..." class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-white" />
        <div class="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          ${TRENDING_TAGS.map((t) => `<button data-action="tag-search" data-tag="${t}" class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${q === t ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'}">#${t}</button>`).join('')}
        </div>
        <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
          ${filtered.map((p) => `
            <button data-action="open-explore-post" data-id="${esc(p.id)}" class="group relative aspect-square overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800">
              ${safeMedia(p.mediaUrl)
                ? isVideoUrl(p.mediaUrl)
                  ? `<video src="${esc(safeMedia(p.mediaUrl))}" class="h-full w-full object-cover" muted playsinline preload="metadata"></video>`
                  : `<img src="${esc(safeMedia(p.mediaUrl))}" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />`
                : `<div class="flex h-full w-full items-center justify-center p-4 text-center" style="background:${esc(safeGrad(p.bgGradient))}"><p class="line-clamp-4 font-display text-xs font-bold text-white">${esc(p.caption)}</p></div>`}
              ${p.type === 'reel' ? `<span class="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white">▶</span>` : ''}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (state.activeTab === 'communities') {
    const cats = ['All', ...Array.from(new Set(groups.map((g) => g.category)))];
    const filtered = state.groupCategory === 'All' ? groups : groups.filter((g) => g.category === state.groupCategory);
    return `
      <div class="space-y-5">
        <div class="flex items-center justify-between">
          <div><h2 class="font-display text-xl font-bold">Communities</h2><p class="text-xs text-slate-500">Groups built around shared hobbies & topics</p></div>
          <button data-action="open-composer" data-mode="group" class="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white">+ New Group</button>
        </div>
        <div class="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          ${cats.map((c) => `<button data-action="group-cat" data-cat="${esc(c)}" class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${state.groupCategory === c ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'}">${esc(c)}</button>`).join('')}
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          ${filtered.map((g) => {
            const mems = membersFor(g.id);
            const joined = state.user && mems.some((m) => m.ownerId === state.user.uid);
            return `
              <div class="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                <div class="relative h-32 w-full" style="${!safeMedia(g.coverUrl) ? `background:${esc(safeGrad(g.bgGradient))}` : ''}">
                  ${safeMedia(g.coverUrl) ? `<img src="${esc(safeMedia(g.coverUrl))}" class="h-full w-full object-cover" />` : ''}
                  <span class="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">${esc(g.category)}</span>
                </div>
                <div class="flex flex-1 flex-col p-4">
                  <h3 class="font-display text-base font-bold">${esc(g.name)}</h3>
                  <p class="mt-1 flex-1 text-xs text-slate-500">${esc(g.description)}</p>
                  <p class="mt-3 text-xs text-slate-500">👥 ${mems.length} ${mems.length === 1 ? 'member' : 'members'}</p>
                  <div class="mt-3 flex gap-2">
                    <button data-action="join-group" data-id="${esc(g.id)}" class="flex-1 rounded-xl py-2 text-xs font-bold ${joined ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' : 'bg-blue-600 text-white hover:bg-blue-700'}">${joined ? '✓ Joined' : 'Join Group'}</button>
                    ${joined && !g.isSample ? `<button data-action="open-composer" data-mode="post" data-gid="${esc(g.id)}" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700">Post</button>` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  if (state.activeTab === 'friends') {
    const others = state.profiles.filter((p) => p.uid !== state.user?.uid);
    const list = others.filter((p) => (state.friendsFilter === 'following' ? fSet.has(p.uid) : state.friendsFilter === 'followers' ? flSet.has(p.uid) : true));
    return `
      <div class="space-y-4">
        <div><h2 class="font-display text-xl font-bold">Friends & Creators</h2><p class="text-xs text-slate-500">Follow people and start real-time conversations</p></div>
        <div class="flex gap-1.5 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
          ${[['all', 'Discover'], ['following', `Following (${fSet.size})`], ['followers', `Followers (${flSet.size})`]].map(([id, label]) => `<button data-action="friends-filter" data-filter="${id}" class="flex-1 rounded-lg py-1.5 text-xs font-semibold ${state.friendsFilter === id ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white' : 'text-slate-600 dark:text-slate-400'}">${label}</button>`).join('')}
        </div>
        ${list.length === 0 ? `<div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#111827]">No people found yet. Invite friends to join Siki!</div>` : `
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            ${list.map((p) => {
              const ing = fSet.has(p.uid);
              return `
                <div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
                  <button data-action="open-profile" data-uid="${esc(p.uid)}" class="flex items-center gap-3 text-left">
                    ${avatarHtml(p.displayName, p.avatarUrl, 'md', flSet.has(p.uid))}
                    <div class="min-w-0"><p class="truncate text-sm font-bold">${esc(p.displayName)}</p><p class="truncate text-xs text-slate-500">@${esc(p.username)}</p></div>
                  </button>
                  <p class="mt-2 line-clamp-2 text-xs text-slate-500">${esc(p.bio || '')}</p>
                  <div class="mt-3 flex gap-2">
                    <button data-action="toggle-follow" data-uid="${esc(p.uid)}" data-name="${esc(p.displayName)}" class="flex-1 rounded-xl py-2 text-xs font-bold ${ing ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' : 'bg-blue-600 text-white'}">${ing ? 'Following' : 'Follow'}</button>
                    <button data-action="start-chat" data-uid="${esc(p.uid)}" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700">💬 Chat</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  }

  if (state.activeTab === 'messages') {
    if (!state.user) {
      return `<div class="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111827]"><h2 class="font-display text-lg font-bold">Real-time Direct Messages</h2><p class="mt-1 text-xs text-slate-500">Sign in with Google to chat 1-on-1 with friends.</p><button data-action="open-signin" class="mt-4 rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-600 px-6 py-2.5 text-sm font-bold text-white">Sign in with Google</button></div>`;
    }
    const others = state.profiles.filter((p) => p.uid !== state.user.uid);
    const active = others.find((p) => p.uid === state.activeChatUid) || null;
    const convId = active ? [state.user.uid, active.uid].sort().join('__') : null;
    const msgs = convId ? state.messages.filter((m) => m.conversationId === convId).sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || '')) : [];
    return `
      <div class="flex h-[calc(100vh-170px)] min-h-[440px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <aside class="flex w-28 shrink-0 flex-col border-r border-slate-100 sm:w-60 dark:border-slate-800">
          <div class="border-b border-slate-100 px-3 py-3 dark:border-slate-800"><h2 class="font-display text-sm font-bold">Messages</h2></div>
          <div class="flex-1 overflow-y-auto p-2 space-y-1">
            ${others.length === 0 ? `<p class="p-3 text-center text-[11px] text-slate-400">No other members yet.</p>` : others.map((p) => `<button data-action="select-chat" data-uid="${esc(p.uid)}" class="flex w-full items-center gap-2 rounded-2xl p-2 text-left ${active?.uid === p.uid ? 'bg-blue-50 dark:bg-blue-500/15' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}">${avatarHtml(p.displayName, p.avatarUrl, 'sm')}<span class="hidden truncate text-xs font-bold sm:block">${esc(p.displayName)}</span></button>`).join('')}
          </div>
        </aside>
        <section class="flex flex-1 flex-col">
          ${!active ? `<div class="flex flex-1 items-center justify-center p-6 text-center text-xs text-slate-400">Select someone on the left to chat live.</div>` : `
            <header class="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3 dark:border-slate-800">${avatarHtml(active.displayName, active.avatarUrl, 'sm')}<div><p class="text-sm font-bold">${esc(active.displayName)}</p><p class="text-xs text-slate-500">@${esc(active.username)}</p></div></header>
            <div class="flex-1 space-y-2 overflow-y-auto bg-slate-50/60 p-4 dark:bg-slate-900/40">
              ${msgs.length === 0 ? `<p class="py-12 text-center text-xs text-slate-400">Say hello to ${esc(active.displayName.split(' ')[0])} 👋</p>` : msgs.map((m) => `<div class="flex flex-col ${m.ownerId === state.user.uid ? 'items-end' : 'items-start'}"><div class="max-w-[78%] rounded-2xl px-3.5 py-2 text-sm ${m.ownerId === state.user.uid ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white' : 'bg-white text-slate-800 shadow-sm dark:bg-slate-800 dark:text-slate-100'}">${esc(m.text)}</div><span class="mt-0.5 text-[10px] text-slate-400">${esc(relTime(m.createdAt))}</span></div>`).join('')}
            </div>
            <form data-form="message" class="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
              <input name="text" type="text" maxlength="1500" placeholder="Write a message..." class="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              <button type="submit" class="rounded-full bg-gradient-to-tr from-blue-600 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white">Send</button>
            </form>
          `}
        </section>
      </div>
    `;
  }

  if (state.activeTab === 'notifications') {
    if (!state.user) {
      return `<div class="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111827]"><h2 class="font-display text-lg font-bold">Notifications</h2><p class="mt-1 text-xs text-slate-500">Sign in to see reactions, comments, follows, and replies.</p><button data-action="open-signin" class="mt-4 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white">Sign in with Google</button></div>`;
    }
    const unread = state.notifications.filter((n) => !n.read).length;
    return `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div><h2 class="font-display text-xl font-bold">Notifications</h2><p class="text-xs text-slate-500">${unread ? `${unread} unread` : 'All caught up'}</p></div>
          ${unread ? `<button data-action="mark-all-read" class="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#111827]">Mark all read</button>` : ''}
        </div>
        ${state.notifications.length === 0 ? `<div class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#111827]">No notifications yet.</div>` : `
          <div class="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]">
            ${state.notifications.map((n) => `
              <div data-action="read-notif" data-id="${esc(n.id)}" class="flex cursor-pointer items-center gap-3 px-4 py-3 ${!n.read ? 'bg-blue-50/50 dark:bg-blue-500/10' : ''}">
                ${avatarHtml(n.actorName, n.actorAvatar, 'sm')}
                <div class="min-w-0 flex-1"><p class="text-xs"><strong>${esc(n.actorName)}</strong> ${esc(n.text)}</p><p class="text-[11px] text-slate-400">${esc(relTime(n.createdAt))}</p></div>
                ${!n.read ? `<span class="h-2.5 w-2.5 rounded-full bg-blue-600"></span>` : ''}
                <button data-action="delete-notif" data-id="${esc(n.id)}" class="text-xs text-slate-400 hover:text-rose-500">✕</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  // Profile
  const targetUid = state.viewedProfileUid || state.user?.uid;
  const prof = targetUid && state.user && targetUid === state.user.uid ? getCurrentProfile() : state.profiles.find((p) => p.uid === targetUid) || null;
  if (!prof) {
    return `<div class="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111827]"><img src="/assets/siki-icon.jpg" alt="Siki" class="mx-auto h-16 w-16 rounded-2xl object-cover shadow-md" /><h2 class="mt-4 font-display text-xl font-bold">Create your Siki profile</h2><p class="mt-1 text-xs text-slate-500">Customize your cover banner, bio, avatar, share stories, templates & reels.</p><button data-action="open-signin" class="mt-5 rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-600 px-6 py-2.5 text-sm font-bold text-white">Sign in with Google</button></div>`;
  }
  const isSelf = state.user && prof.uid === state.user.uid;
  const pPosts = livePosts.filter((p) => p.ownerId === prof.uid);
  const savedList = livePosts.filter((p) => isBookmarked(p.id));
  const showList = state.profileSubTab === 'saved' ? savedList : state.profileSubTab === 'reels' ? pPosts.filter((p) => p.type === 'reel') : pPosts;
  return `
    <div class="space-y-4">
      <section class="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div class="h-36 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 sm:h-48" style="${safeMedia(prof.coverUrl) ? `background-image:url('${esc(safeMedia(prof.coverUrl))}');background-size:cover;background-position:center;` : ''}"></div>
        <div class="px-5 pb-5">
          <div class="-mt-12 flex flex-wrap items-end justify-between gap-3">
            <div class="rounded-full bg-white p-1 shadow-md dark:bg-[#111827]">${avatarHtml(prof.displayName, prof.avatarUrl, 'xl')}</div>
            <div class="flex gap-2 pt-2">
              ${isSelf ? `<button data-action="open-edit-profile" class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold dark:border-slate-700">Edit Profile</button><button data-action="signout" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:text-rose-600 dark:border-slate-700">Sign out</button>` : `<button data-action="toggle-follow" data-uid="${esc(prof.uid)}" data-name="${esc(prof.displayName)}" class="rounded-xl px-4 py-2 text-xs font-bold ${fSet.has(prof.uid) ? 'bg-slate-100 text-slate-700 dark:bg-slate-800' : 'bg-blue-600 text-white'}">${fSet.has(prof.uid) ? 'Following' : 'Follow'}</button><button data-action="start-chat" data-uid="${esc(prof.uid)}" class="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold dark:border-slate-700">Message</button>`}
            </div>
          </div>
          <h1 class="mt-3 font-display text-xl font-extrabold">${esc(prof.displayName)}</h1>
          <p class="text-xs text-slate-500">@${esc(prof.username)}</p>
          ${prof.bio ? `<p class="mt-2 text-sm text-slate-700 dark:text-slate-300">${esc(prof.bio)}</p>` : ''}
          ${prof.location ? `<p class="mt-1.5 text-xs text-slate-500">📍 ${esc(prof.location)}</p>` : ''}
          <div class="mt-4 flex gap-6 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
            <span><strong>${pPosts.length}</strong> <span class="text-xs text-slate-500">posts</span></span>
            ${isSelf ? `<span><strong>${flSet.size}</strong> <span class="text-xs text-slate-500">followers</span></span><span><strong>${fSet.size}</strong> <span class="text-xs text-slate-500">following</span></span>` : ''}
          </div>
        </div>
        <div class="flex border-t border-slate-100 dark:border-slate-800">
          ${[['grid', 'Grid'], ['feed', 'Feed'], ['reels', 'Reels'], ...(isSelf ? [['saved', 'Saved']] : [])].map(([id, label]) => `<button data-action="profile-subtab" data-tab="${id}" class="flex-1 border-b-2 py-3 text-xs font-bold ${state.profileSubTab === id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'}">${label}</button>`).join('')}
        </div>
      </section>
      ${showList.length === 0 ? `<div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#111827]">Nothing here yet.</div>` : state.profileSubTab === 'feed' || state.profileSubTab === 'saved' ? `<div class="space-y-4">${showList.map(renderPostCard).join('')}</div>` : `<div class="grid grid-cols-2 gap-1.5 sm:grid-cols-3">${showList.map((p) => `<button data-action="open-explore-post" data-id="${esc(p.id)}" class="relative aspect-square overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800">${safeMedia(p.mediaUrl) ? (isVideoUrl(p.mediaUrl) ? `<video src="${esc(safeMedia(p.mediaUrl))}" class="h-full w-full object-cover" muted playsinline preload="metadata"></video>` : `<img src="${esc(safeMedia(p.mediaUrl))}" class="h-full w-full object-cover" />`) : `<div class="flex h-full w-full items-center justify-center p-4 text-center" style="background:${esc(safeGrad(p.bgGradient))}"><p class="line-clamp-4 font-display text-xs font-bold text-white">${esc(p.caption)}</p></div>`}${p.type === 'reel' ? `<span class="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white">▶</span>` : ''}</button>`).join('')}</div>`}
    </div>
  `;
}

// ==========================================
// FULL-SCREEN SIKI STUDIO (Images 1, 2, 3, 4)
// ==========================================
function renderStudioOverlay() {
  if (!state.studioOpen) return '';
  const me = getCurrentProfile();
  const audio = getSelectedAudio();
  const effect = getSelectedEffect();
  const green = GREEN_SCREEN_BGS.find((g) => g.id === state.studioGreenBgId);
  const fullFilter = [
    effect.css !== 'none' ? effect.css : '',
    state.studioTouchUp ? 'brightness(1.08) contrast(0.94) saturate(1.08)' : '',
  ].filter(Boolean).join(' ') || 'none';

  // --- TEMPLATES BROWSER (Image 4) ---
  if (state.studioScreen === 'camera' && state.studioTab === 'templates') {
    const shownTpls = state.templatesSubTab === 'saved'
      ? TEMPLATES.filter((t) => state.savedTemplates.has(t.id))
      : TEMPLATES;
    const featured = shownTpls.filter((t) => t.featured);
    const others = shownTpls.filter((t) => !t.featured);

    return `
      <div class="fixed inset-0 z-50 flex flex-col bg-[#0b0d12] text-white">
        <header class="flex items-center justify-between px-4 py-3.5">
          <button data-action="close-studio" class="text-2xl leading-none">✕</button>
          <div class="flex items-center gap-6">
            <button data-action="templates-subtab" data-tab="browse" class="font-display text-base font-bold ${state.templatesSubTab === 'browse' ? 'text-white' : 'text-slate-500'}">Browse</button>
            <button data-action="templates-subtab" data-tab="saved" class="font-display text-base font-bold ${state.templatesSubTab === 'saved' ? 'text-white' : 'text-slate-500'}">Saved (${state.savedTemplates.size})</button>
          </div>
          <span class="w-6"></span>
        </header>

        <div class="flex-1 overflow-y-auto px-4 pb-24">
          <div class="mb-4 flex items-center justify-between rounded-2xl bg-white/5 px-3.5 py-2.5">
            <div>
              <p class="text-sm font-bold">End of year recap</p>
              <p class="text-[11px] text-slate-400">Pick a 2026 template & add your photos</p>
            </div>
            <button data-action="use-template" data-id="recap-2026" class="rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold">Try now</button>
          </div>

          ${featured.length > 0 ? `
            <div class="mb-6 grid grid-cols-2 gap-3">
              ${featured.map((t) => `
                <div class="relative aspect-[9/14] overflow-hidden rounded-2xl bg-slate-900">
                  <img src="${esc(t.cover)}" class="h-full w-full object-cover" />
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70"></div>
                  <div class="absolute inset-x-3 top-3 flex items-center gap-2"><span class="h-6 w-6 rounded-full bg-white/25 backdrop-blur"></span><span class="truncate text-xs font-bold">${esc(t.author)}</span></div>
                  <button data-action="use-template" data-id="${esc(t.id)}" class="absolute inset-0 flex items-center justify-center px-3 text-center">
                    <div class="rounded-2xl bg-white/90 px-4 py-3 text-slate-900 shadow-lg">
                      <p class="font-display text-sm font-extrabold text-rose-600">${esc(t.title)}</p>
                      <p class="text-[11px] font-bold">${esc(t.subtitle)}</p>
                    </div>
                  </button>
                  <button data-action="toggle-save-template" data-id="${esc(t.id)}" class="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-sm backdrop-blur">${state.savedTemplates.has(t.id) ? '🔖' : '📑'}</button>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${shownTpls.length === 0 ? `
            <h3 class="mb-3 font-display text-base font-bold">Saved templates</h3>
            <p class="py-12 text-center text-xs text-slate-500">No saved templates yet. Tap 📑 on any template to save it!</p>
          ` : others.length > 0 ? `
            <h3 class="mb-3 font-display text-base font-bold">${state.templatesSubTab === 'saved' ? 'Saved templates' : 'Recommended for you'}</h3>
            <div class="grid grid-cols-2 gap-3">
              ${others.map((t) => `
                <div class="relative aspect-[9/14] overflow-hidden rounded-2xl bg-slate-900">
                  <img src="${esc(t.cover)}" class="h-full w-full object-cover" />
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80"></div>
                  <button data-action="use-template" data-id="${esc(t.id)}" class="absolute inset-x-3 bottom-3 text-left">
                    <p class="font-display text-sm font-extrabold text-white">${esc(t.title)}</p>
                    <p class="text-[11px] text-white/75">@${esc(t.author)}</p>
                  </button>
                  <button data-action="toggle-save-template" data-id="${esc(t.id)}" class="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-sm backdrop-blur">${state.savedTemplates.has(t.id) ? '🔖' : '📑'}</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        ${renderStudioBottomTabs()}
      </div>
    `;
  }

  // --- EDITOR & PUBLISH SCREEN (Image 1) ---
  if (state.studioScreen === 'editor') {
    const activeGrad = (green && green.css) || state.studioGradient;
    const isVid = isVideoUrl(state.studioMedia);
    return `
      <div class="fixed inset-0 z-50 flex flex-col bg-black text-white">
        <div class="relative flex-1 overflow-hidden rounded-b-3xl" style="background:${esc(safeGrad(activeGrad))}">
          ${state.studioLayoutMode && state.studioLayoutImages.length >= 2 ? `
            <div class="grid h-full w-full ${state.studioLayoutImages.length === 2 ? 'grid-rows-2' : 'grid-cols-2 grid-rows-2'} gap-1 bg-white" style="filter:${esc(fullFilter)}">
              ${state.studioLayoutImages.slice(0, 4).map((src) => `<img src="${esc(src)}" class="h-full w-full object-cover" />`).join('')}
            </div>
          ` : isVid ? `
            <video src="${esc(safeMedia(state.studioMedia))}" class="h-full w-full object-cover" playsinline autoplay loop muted></video>
          ` : state.studioMedia ? `
            <img src="${esc(safeMedia(state.studioMedia))}" class="h-full w-full object-cover ${state.studioBoomerang ? 'reel-motion-a' : ''}" style="filter:${esc(fullFilter)}" />
          ` : `<div class="h-full w-full" style="background:${esc(safeGrad(activeGrad))}"></div>`}

          ${state.studioFrameOn ? `<div class="pointer-events-none absolute inset-4 rounded-2xl border-[6px] border-white/90"></div>` : ''}
          ${state.studioOverlayText ? `<div class="pointer-events-none absolute inset-x-6 top-[42%] -translate-y-1/2 rounded-2xl bg-black/45 px-4 py-3 text-center backdrop-blur"><p class="font-display text-2xl font-extrabold text-white">${esc(state.studioOverlayText)}</p></div>` : ''}
          ${state.studioStickers.map((st, i) => `
            <button data-action="remove-sticker" data-idx="${i}" class="absolute z-10 drop-shadow-xl" style="left:${22 + ((i * 25) % 55)}%;top:${20 + ((i * 18) % 44)}%;" title="Tap to remove">
              ${/^[A-Z0-9]+$/.test(st)
                ? `<span class="rounded-xl bg-white/95 px-3 py-1 font-display text-lg font-extrabold text-slate-900 shadow">${esc(st)}</span>`
                : `<span class="text-5xl">${esc(st)}</span>`}
            </button>
          `).join('')}

          <!-- Top Bar (Image 1) -->
          <div class="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
            <button data-action="studio-back-camera" class="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-xl backdrop-blur">←</button>
            <div class="flex flex-col items-center">
              <div class="flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 backdrop-blur">
                ${audio ? `<img src="${esc(audio.cover)}" class="h-6 w-6 rounded-md object-cover" />` : `<span class="text-xs">🎵</span>`}
                <button data-action="studio-sheet" data-sheet="audio" class="max-w-[150px] truncate text-xs font-bold">${audio ? esc(audio.title) : 'Add audio'}</button>
                ${audio ? `<button data-action="studio-clear-audio" class="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-black">×</button>` : ''}
              </div>
              <span class="mt-1 text-[10px] font-medium text-white/80 drop-shadow">${audio ? 'Suggested audio' : 'Original audio'}</span>
            </div>
            <span class="w-10"></span>
          </div>

          <!-- Right Tool Rail (Image 1) -->
          <div class="absolute right-3 top-16 z-20 flex flex-col gap-3">
            <label class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/45 text-lg backdrop-blur" title="Change Photo"><input id="editor-replace-photo" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />🖼</label>
            <button data-action="studio-sheet" data-sheet="stickers" class="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-lg backdrop-blur" title="Stickers">😊</button>
            <button data-action="studio-sheet" data-sheet="audio" class="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-lg backdrop-blur" title="Music">🎵</button>
            <button data-action="studio-sheet" data-sheet="effects" class="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-lg backdrop-blur" title="Effects">✨</button>
            <button data-action="studio-toggle-frame" class="flex h-10 w-10 items-center justify-center rounded-full ${state.studioFrameOn ? 'bg-indigo-600' : 'bg-black/45'} text-lg backdrop-blur" title="Frame">⧉</button>
          </div>

          <!-- Caption overlay input (Image 1) -->
          <div class="absolute inset-x-4 bottom-4 z-20">
            <input id="studio-caption-input" type="text" value="${esc(state.studioCaption)}" maxlength="240" placeholder="Add a caption..." class="w-full rounded-2xl bg-black/40 px-4 py-3 text-sm text-white placeholder-white/75 backdrop-blur focus:bg-black/60 focus:outline-none" />
          </div>

          ${renderStudioSheet()}
        </div>

        <!-- Bottom Publish Bar (Image 1) -->
        <footer class="flex items-center gap-2 bg-black px-3 py-3.5">
          <button data-action="studio-publish" data-target="story" ${state.studioPublishing ? 'disabled' : ''} class="flex flex-1 items-center justify-center gap-2 rounded-full bg-white/15 px-3 py-3 text-xs font-bold text-white hover:bg-white/25 disabled:opacity-50">
            ${avatarHtml(me?.displayName || 'You', me?.avatarUrl, 'xs')}
            <span>${state.studioTab === 'reel' ? 'Share Reel' : 'Your story'}</span>
          </button>
          <button data-action="studio-publish" data-target="close_friends" ${state.studioPublishing ? 'disabled' : ''} class="flex flex-1 items-center justify-center gap-2 rounded-full bg-white/15 px-3 py-3 text-xs font-bold text-white hover:bg-white/25 disabled:opacity-50">
            <span class="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs text-white">★</span>
            <span>Close Friends</span>
          </button>
          <button data-action="studio-publish" data-target="${state.studioTab === 'reel' ? 'reel' : 'story'}" ${state.studioPublishing ? 'disabled' : ''} class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xl font-bold text-white shadow-lg disabled:opacity-50">
            ${state.studioPublishing ? '…' : '›'}
          </button>
        </footer>
      </div>
    `;
  }

  // --- CAMERA STUDIO: STORY (Image 2) & REEL (Image 3) ---
  const isReel = state.studioTab === 'reel';
  const activeGrad = (green && green.css) || state.studioGradient;
  return `
    <div class="fixed inset-0 z-50 flex flex-col bg-black text-white">
      <div class="relative flex-1 overflow-hidden rounded-b-3xl" style="background:${esc(safeGrad(activeGrad))}">
        <video id="studio-camera-video" autoplay playsinline muted class="h-full w-full object-cover ${state.cameraActive && !state.studioCreateTextMode ? '' : 'hidden'}" style="filter:${esc(fullFilter)}"></video>

        ${!state.cameraActive || state.studioCreateTextMode ? `
          <div class="flex h-full w-full flex-col items-center justify-center px-6 text-center">
            ${state.studioCreateTextMode ? `
              <input id="studio-text-input" type="text" value="${esc(state.studioOverlayText)}" maxlength="120" placeholder="Type your story..." class="w-full max-w-sm bg-transparent text-center font-display text-3xl font-extrabold text-white placeholder-white/70 focus:outline-none" />
              <div class="mt-6 flex flex-wrap justify-center gap-2">${GRADIENT_PRESETS.map((g) => `<button data-action="studio-gradient" data-css="${esc(g.css)}" class="h-7 w-7 rounded-full ring-2 ${state.studioGradient === g.css ? 'ring-white' : 'ring-transparent'}" style="background:${g.css}"></button>`).join('')}</div>
            ` : `
              <img src="/assets/siki-icon.jpg" class="mb-4 h-20 w-20 rounded-3xl object-cover shadow-2xl ring-2 ring-white/30" />
              <p class="font-display text-lg font-bold">Camera Preview</p>
              <p class="mt-1 max-w-xs text-xs text-white/75">Allow camera access, tap the shutter to use a styled card, or pick a photo/video from your Gallery below.</p>
            `}
          </div>
        ` : ''}

        ${state.studioLayoutMode && state.studioLayoutImages.length > 0 ? `
          <div class="absolute right-3 top-20 z-20 rounded-2xl bg-black/70 p-2 backdrop-blur shadow-lg">
            <p class="px-1 text-[10px] font-bold">Layout ${state.studioLayoutImages.length}/4</p>
            <div class="mt-1 grid grid-cols-2 gap-1">
              ${state.studioLayoutImages.map((src) => `<img src="${esc(src)}" class="h-10 w-8 rounded object-cover" />`).join('')}
            </div>
            ${state.studioLayoutImages.length >= 2 ? `<button data-action="studio-layout-done" class="mt-1.5 w-full rounded-lg bg-indigo-600 px-2 py-1 text-[10px] font-bold text-white">Next ›</button>` : ''}
          </div>
        ` : ''}

        ${state.studioCountdown > 0 ? `<div class="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/40 font-display text-8xl font-black text-white">${state.studioCountdown}</div>` : ''}

        <!-- Top Controls (Images 2 & 3) -->
        <div class="absolute inset-x-4 top-4 z-20 flex items-center justify-between">
          <button data-action="close-studio" class="flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-2xl backdrop-blur">✕</button>
          <div class="flex items-center gap-2">
            <button data-action="studio-toggle-flash" class="flex h-10 w-10 items-center justify-center rounded-full ${state.studioFlash ? 'bg-amber-400 text-black' : 'bg-black/35 text-white'} text-base backdrop-blur" title="Flash">⚡</button>
            ${isReel ? `
              <button data-action="studio-cycle-speed" class="flex h-10 min-w-[44px] items-center justify-center rounded-full bg-black/35 px-2.5 text-xs font-bold backdrop-blur">${state.studioSpeed}</button>
              <button data-action="studio-cycle-timer" class="flex h-10 min-w-[44px] items-center justify-center rounded-full ${state.studioTimerSec ? 'bg-indigo-600' : 'bg-black/35'} px-2.5 text-xs font-bold backdrop-blur">${state.studioTimerSec ? `${state.studioTimerSec}s` : '⏱'}</button>
            ` : ''}
          </div>
          <button data-action="studio-sheet" data-sheet="effects" class="flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-lg backdrop-blur" title="Settings & Effects">⚙</button>
        </div>

        ${isReel ? `
          <div class="absolute inset-x-0 top-16 z-20 flex justify-center">
            <button data-action="studio-sheet" data-sheet="audio" class="flex items-center gap-2 rounded-full bg-black/45 px-4 py-1.5 text-xs font-bold backdrop-blur">
              <span>🎵</span><span>${audio ? esc(audio.title) : 'Add audio'}</span>
            </button>
          </div>
        ` : ''}

        <!-- Left Tool Rail (Images 2 & 3) -->
        <div class="absolute left-4 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-4">
          ${isReel ? `
            <button data-action="studio-sheet" data-sheet="audio" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-base backdrop-blur">♪</span><span class="text-xs font-bold drop-shadow">Audio</span></button>
            <button data-action="studio-sheet" data-sheet="effects" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-base backdrop-blur">✨</span><span class="text-xs font-bold drop-shadow">Effects</span></button>
            <button data-action="studio-sheet" data-sheet="green" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full ${state.studioGreenBgId !== 'none' ? 'bg-indigo-600' : 'bg-black/35'} text-base backdrop-blur">🧑</span><span class="text-xs font-bold drop-shadow">Green screen</span></button>
            <button data-action="studio-toggle-touchup" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full ${state.studioTouchUp ? 'bg-pink-500' : 'bg-black/35'} text-base backdrop-blur">🪄</span><div class="leading-tight"><span class="inline-block rounded bg-sky-500 px-1 text-[8px] font-extrabold">NEW</span><p class="text-xs font-bold drop-shadow">Touch up</p></div></button>
            <button data-action="studio-cycle-length" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-white/80 bg-black/35 text-xs font-extrabold backdrop-blur">${state.studioReelLength}</span><span class="text-xs font-bold drop-shadow">Length</span></button>
          ` : `
            <button data-action="studio-toggle-text" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full ${state.studioCreateTextMode ? 'bg-indigo-600' : 'bg-black/35'} font-display text-sm font-extrabold backdrop-blur">Aa</span><span class="text-xs font-bold drop-shadow">Create</span></button>
            <button data-action="studio-toggle-boomerang" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full ${state.studioBoomerang ? 'bg-pink-600' : 'bg-black/35'} text-lg backdrop-blur">∞</span><span class="text-xs font-bold drop-shadow">Boomerang</span></button>
            <button data-action="studio-toggle-layout" class="flex items-center gap-2.5 text-left"><span class="flex h-9 w-9 items-center justify-center rounded-full ${state.studioLayoutMode ? 'bg-blue-600' : 'bg-black/35'} text-base backdrop-blur">⊞</span><span class="text-xs font-bold drop-shadow">Layout</span></button>
          `}
        </div>

        <!-- Shutter + Effects Bubbles (Images 2 & 3) -->
        <div class="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-5">
          <button data-action="studio-shutter" class="flex h-[74px] w-[74px] items-center justify-center rounded-full border-4 border-white bg-transparent p-1 transition-transform active:scale-90">
            <span class="h-full w-full rounded-full ${isReel ? 'bg-gradient-to-tr from-pink-500 to-indigo-500' : 'bg-white'}"></span>
          </button>
          <div class="absolute right-6 flex items-center gap-2">
            <button data-action="studio-quick-effect" data-id="vivid" class="flex h-11 w-11 items-center justify-center rounded-full border-2 ${state.studioEffectId === 'vivid' ? 'border-white scale-110' : 'border-white/50'} bg-gradient-to-br from-blue-500 to-orange-400 text-lg">🔥</button>
            <button data-action="studio-quick-effect" data-id="warm" class="flex h-10 w-10 items-center justify-center rounded-full border ${state.studioEffectId === 'warm' ? 'border-white scale-110' : 'border-white/40'} bg-gradient-to-br from-emerald-600 to-amber-500 text-sm">☀️</button>
          </div>
        </div>

        ${renderStudioSheet()}
      </div>

      ${renderStudioBottomTabs()}
    </div>
  `;
}

function renderStudioBottomTabs() {
  return `
    <footer class="flex items-center justify-between bg-black px-5 py-4">
      <label class="flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-white/40 bg-white/10" title="Gallery">
        <img src="/assets/cafe.jpg" class="h-full w-full object-cover" />
        <input id="studio-gallery-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
      </label>
      <div class="flex items-center gap-5 font-display text-xs font-extrabold tracking-widest">
        <button data-action="studio-tab" data-tab="story" class="${state.studioTab === 'story' ? 'text-white' : 'text-white/45'}">STORY</button>
        <button data-action="studio-tab" data-tab="reel" class="${state.studioTab === 'reel' ? 'text-white' : 'text-white/45'}">REEL</button>
        <button data-action="studio-tab" data-tab="templates" class="${state.studioTab === 'templates' ? 'text-white' : 'text-white/45'}">TEMPLATES</button>
      </div>
      <button data-action="studio-flip-camera" class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl" title="Flip camera">🔄</button>
    </footer>
  `;
}

function renderStudioSheet() {
  if (!state.studioSheet) return '';
  if (state.studioSheet === 'audio') {
    return `
      <div class="absolute inset-x-0 bottom-0 z-30 max-h-[55%] overflow-y-auto rounded-t-3xl bg-[#14171f]/95 p-4 backdrop-blur-lg">
        <div class="mb-3 flex items-center justify-between"><h4 class="font-display text-sm font-bold">Select Audio</h4><button data-action="studio-sheet-close" class="text-slate-400">✕</button></div>
        <div class="space-y-2">
          ${AUDIO_TRACKS.map((t) => `
            <button data-action="studio-pick-audio" data-id="${esc(t.id)}" class="flex w-full items-center gap-3 rounded-2xl p-2 text-left ${state.studioAudioId === t.id ? 'bg-indigo-600/30 ring-1 ring-indigo-500' : 'hover:bg-white/10'}">
              <img src="${esc(t.cover)}" class="h-11 w-11 rounded-xl object-cover" />
              <div class="min-w-0 flex-1"><p class="truncate text-xs font-bold">${esc(t.title)}</p><p class="text-[11px] text-slate-400">${esc(t.artist)} · ${esc(t.mood)}</p></div>
              <span class="text-sm">${state.studioAudioId === t.id ? '🔊' : '▶'}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }
  if (state.studioSheet === 'effects') {
    return `
      <div class="absolute inset-x-0 bottom-0 z-30 rounded-t-3xl bg-[#14171f]/95 p-4 backdrop-blur-lg">
        <div class="mb-3 flex items-center justify-between"><h4 class="font-display text-sm font-bold">Effects & Filters</h4><button data-action="studio-sheet-close" class="text-slate-400">✕</button></div>
        <div class="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          ${STUDIO_EFFECTS.map((f) => `<button data-action="studio-pick-effect" data-id="${f.id}" class="flex shrink-0 flex-col items-center gap-1 rounded-2xl px-3.5 py-2.5 text-xs font-bold ${state.studioEffectId === f.id ? 'bg-indigo-600' : 'bg-white/10'}"><span class="text-lg">${f.icon}</span><span>${f.label}</span></button>`).join('')}
        </div>
      </div>
    `;
  }
  if (state.studioSheet === 'stickers') {
    return `
      <div class="absolute inset-x-0 bottom-0 z-30 max-h-[45%] overflow-y-auto rounded-t-3xl bg-[#14171f]/95 p-4 backdrop-blur-lg">
        <div class="mb-3 flex items-center justify-between"><h4 class="font-display text-sm font-bold">Add Stickers</h4><button data-action="studio-sheet-close" class="text-slate-400">✕</button></div>
        <div class="grid grid-cols-4 gap-2">
          ${STUDIO_STICKERS.map((st) => `<button data-action="studio-add-sticker" data-st="${esc(st)}" class="flex h-12 items-center justify-center rounded-2xl bg-white/10 ${/^[A-Z0-9]+$/.test(st) ? 'text-xs font-extrabold' : 'text-2xl'} hover:bg-white/20">${esc(st)}</button>`).join('')}
        </div>
      </div>
    `;
  }
  if (state.studioSheet === 'green') {
    return `
      <div class="absolute inset-x-0 bottom-0 z-30 rounded-t-3xl bg-[#14171f]/95 p-4 backdrop-blur-lg">
        <div class="mb-3 flex items-center justify-between"><h4 class="font-display text-sm font-bold">Green Screen Backdrops</h4><button data-action="studio-sheet-close" class="text-slate-400">✕</button></div>
        <div class="flex gap-3">
          ${GREEN_SCREEN_BGS.map((g) => `<button data-action="studio-pick-green" data-id="${g.id}" class="flex h-14 flex-1 items-center justify-center rounded-2xl border-2 text-xs font-bold ${state.studioGreenBgId === g.id ? 'border-white' : 'border-white/20'}" style="${g.css ? `background:${g.css}` : 'background:#1f2937'}">${g.label}</button>`).join('')}
        </div>
      </div>
    `;
  }
  return '';
}

function renderModals() {
  let html = renderStudioOverlay();

  if (state.storyViewerIdx !== null) {
    const stories = getAllStories();
    const s = stories[state.storyViewerIdx];
    if (s) {
      html += `
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 backdrop-blur-sm">
          <div class="relative flex h-[min(86vh,700px)] w-full max-w-sm flex-col overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
            <div class="absolute inset-x-3 top-3 z-20 flex gap-1">${stories.map((_, i) => `<div class="h-1 flex-1 overflow-hidden rounded-full bg-white/30">${i < state.storyViewerIdx ? `<div class="h-full w-full bg-white"></div>` : i === state.storyViewerIdx ? `<div class="animate-story-progress h-full bg-white"></div>` : ''}</div>`).join('')}</div>
            <div class="absolute inset-x-4 top-7 z-20 flex items-center justify-between text-white">
              <div class="flex items-center gap-2">${avatarHtml(s.authorName, s.authorAvatar, 'sm')}<div><p class="text-sm font-semibold">${esc(s.authorName)}</p><p class="text-[11px] text-white/75">${esc(relTime(s.createdAt))}${!s.isPublic ? ' · ★ Close Friends' : ''}</p></div></div>
              <div class="flex gap-1.5">
                ${state.user && s.ownerId === state.user.uid && !s.isSample ? `<button data-action="delete-story" data-id="${esc(s.id)}" class="rounded-full bg-black/40 p-2 text-xs hover:bg-rose-600">🗑</button>` : ''}
                <button data-action="close-story" class="rounded-full bg-black/40 px-2.5 py-1.5 text-xs">✕</button>
              </div>
            </div>
            <div class="relative flex flex-1 items-center justify-center overflow-hidden" style="${!safeMedia(s.mediaUrl) ? `background:${esc(safeGrad(s.bgGradient))}` : ''}">
              ${safeMedia(s.mediaUrl) ? `<img src="${esc(safeMedia(s.mediaUrl))}" class="h-full w-full object-cover" />` : `<p class="px-8 text-center font-display text-2xl font-bold text-white">${esc(s.caption)}</p>`}
              <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/65"></div>
              ${safeMedia(s.mediaUrl) && s.caption ? `<p class="absolute inset-x-5 bottom-20 text-center text-base font-semibold text-white drop-shadow">${esc(s.caption)}</p>` : ''}
              ${state.storyViewerIdx > 0 ? `<button data-action="prev-story" class="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 px-3 py-2 text-white">‹</button>` : ''}
              ${state.storyViewerIdx < stories.length - 1 ? `<button data-action="next-story" class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 px-3 py-2 text-white">›</button>` : ''}
            </div>
            ${!s.isSample ? `<form data-form="story-reply" data-id="${esc(s.id)}" data-owner="${esc(s.ownerId)}" class="absolute inset-x-3 bottom-3 z-20 flex gap-2"><input name="text" type="text" maxlength="200" placeholder="Reply to story..." class="flex-1 rounded-full border border-white/30 bg-black/40 px-4 py-2 text-xs text-white placeholder-white/70 focus:outline-none" /><button type="submit" class="rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-900">Send</button></form>` : ''}
          </div>
        </div>
      `;
    }
  }

  if (state.reelCommentPostId) {
    const rp = getAllPosts().find((x) => x.id === state.reelCommentPostId);
    if (rp) {
      const rcs = commentsFor(rp.id);
      html += `
        <div data-action="close-reel-comments" class="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-3 sm:items-center backdrop-blur-sm">
          <div class="flex max-h-[75vh] w-full max-w-md flex-col rounded-3xl bg-white shadow-2xl dark:bg-[#111827]" onclick="event.stopPropagation()">
            <div class="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800"><h3 class="text-sm font-bold">Comments (${rcs.length})</h3><button data-action="close-reel-comments" class="text-slate-400">✕</button></div>
            <div class="flex-1 space-y-3 overflow-y-auto p-4">${rcs.length === 0 ? `<p class="py-8 text-center text-xs text-slate-500">No comments yet.</p>` : rcs.map((c) => `<div class="flex items-start gap-2.5">${avatarHtml(c.authorName, c.authorAvatar, 'xs')}<div class="min-w-0 flex-1 rounded-2xl bg-slate-100 px-3 py-2 text-xs dark:bg-slate-800"><div class="flex items-center justify-between gap-2"><span class="truncate font-bold">${esc(c.authorName)}</span>${state.user && (c.ownerId === state.user.uid || c.postOwnerId === state.user.uid) ? `<button data-action="delete-comment" data-id="${esc(c.id)}" class="text-[10px] text-slate-400 hover:text-rose-500">✕</button>` : ''}</div><p class="mt-0.5">${esc(c.text)}</p></div></div>`).join('')}</div>
            <form data-form="comment" data-id="${esc(rp.id)}" class="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800"><input name="text" type="text" maxlength="1000" placeholder="Add a comment..." class="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" /><button type="submit" class="rounded-full bg-gradient-to-tr from-pink-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white">Send</button></form>
          </div>
        </div>
      `;
    }
  }

  if (state.composerOpen) {
    const liveGroups = getLiveGroups();
    html += `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div class="animate-fade-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
          <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800"><h2 class="font-display text-lg font-bold">Create on Siki</h2><button data-action="close-composer" class="text-slate-400">✕</button></div>
          <div class="px-5 pt-4 flex gap-2">
            <button data-action="open-studio" data-tab="story" class="flex-1 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 py-2 text-xs font-bold text-white">📸 Open Camera Studio</button>
            <button data-action="open-studio" data-tab="templates" class="flex-1 rounded-xl bg-white/10 border border-slate-200 py-2 text-xs font-bold dark:border-slate-700">✨ Templates</button>
          </div>
          <form data-form="composer" class="space-y-4 p-5">
            ${state.composerMode === 'group' ? `
              <input name="groupName" required maxlength="80" placeholder="Community Name" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              <select name="groupCategory" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white">${['Photography', 'Travel', 'Lifestyle', 'Tech', 'Food', 'Music', 'Fitness', 'Gaming'].map((c) => `<option value="${c}">${c}</option>`).join('')}</select>
              <textarea name="groupDesc" required maxlength="400" rows="3" placeholder="What is this community about?" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"></textarea>
            ` : `
              <textarea name="caption" rows="3" maxlength="2200" placeholder="What's on your mind? Add #hashtags..." class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"></textarea>
              <div class="flex flex-wrap gap-2">
                <label class="cursor-pointer rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700">📷 Upload Photo<input id="composer-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" /></label>
                <input id="composer-url" type="url" placeholder="Or paste https:// .mp4 / image URL..." class="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              </div>
              ${state.composerMedia ? `<div class="relative overflow-hidden rounded-2xl"><img src="${esc(state.composerMedia)}" class="max-h-48 w-full object-cover" /><button type="button" data-action="clear-composer-media" class="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white">✕</button></div>` : ''}
              <input name="location" maxlength="80" placeholder="Add location (optional)" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              ${liveGroups.length ? `<select name="groupId" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"><option value="">Main Feed</option>${liveGroups.map((g) => `<option value="${esc(g.id)}" ${state.composerGroupId === g.id ? 'selected' : ''}>Group: ${esc(g.name)}</option>`).join('')}</select>` : ''}
            `}
            <div class="flex items-center justify-between">
              <button type="button" data-action="toggle-composer-public" class="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">${state.composerPublic ? '🌐 Public' : '🔒 Only me'}</button>
              <button type="submit" class="rounded-xl bg-gradient-to-r from-blue-600 to-fuchsia-600 px-5 py-2.5 text-sm font-bold text-white">Publish</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  if (state.editProfileOpen) {
    const prof = getCurrentProfile();
    html += `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div class="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
          <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800"><h3 class="font-display text-base font-bold">Edit Profile</h3><button data-action="close-edit-profile" class="text-slate-400">✕</button></div>
          <form data-form="edit-profile" class="space-y-3 p-5">
            <div class="flex items-center gap-3">${avatarHtml(prof.displayName, state.editAvatar || prof.avatarUrl, 'lg')}<div class="flex flex-wrap gap-2"><label class="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">Avatar<input id="edit-avatar-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" /></label><label class="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">Cover<input id="edit-cover-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" /></label></div></div>
            <input name="displayName" value="${esc(prof.displayName)}" required maxlength="80" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <input name="username" value="${esc(prof.username)}" required maxlength="40" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <textarea name="bio" maxlength="280" rows="3" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white">${esc(prof.bio || '')}</textarea>
            <input name="location" value="${esc(prof.location || '')}" maxlength="80" placeholder="Location" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <input name="website" value="${esc(prof.website || '')}" maxlength="160" placeholder="https://..." class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <button type="submit" class="w-full rounded-xl bg-gradient-to-r from-blue-600 to-fuchsia-600 py-2.5 text-sm font-bold text-white">Save Changes</button>
          </form>
        </div>
      </div>
    `;
  }

  if (state.exploreModalPost) {
    const p = state.exploreModalPost;
    html += `
      <div data-action="close-explore-modal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
        <div class="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#111827]" onclick="event.stopPropagation()">
          <div class="flex items-center justify-between px-4 py-3"><div class="flex items-center gap-2">${avatarHtml(p.authorName, p.authorAvatar, 'sm')}<div><p class="text-sm font-bold">${esc(p.authorName)}</p><p class="text-xs text-slate-500">@${esc(p.authorUsername)}</p></div></div><button data-action="close-explore-modal" class="text-slate-400">✕</button></div>
          ${safeMedia(p.mediaUrl)
            ? isVideoUrl(p.mediaUrl)
              ? `<video src="${esc(safeMedia(p.mediaUrl))}" class="max-h-[420px] w-full bg-black object-cover" controls playsinline autoplay loop></video>`
              : `<img src="${esc(safeMedia(p.mediaUrl))}" class="max-h-[420px] w-full object-cover" />`
            : `<div class="flex min-h-[200px] items-center justify-center p-8 text-center" style="background:${esc(safeGrad(p.bgGradient))}"><p class="font-display text-xl font-bold text-white">${esc(p.caption)}</p></div>`}
          <div class="p-4 text-sm">${safeMedia(p.mediaUrl) ? `<p>${esc(p.caption)}</p>` : ''}<p class="mt-2 text-xs text-slate-500">${reactionsFor(p.id).length} likes · ${commentsFor(p.id).length} comments</p></div>
        </div>
      </div>
    `;
  }

  if (state.signInOpen) {
    const isAndroidWv = /; wv\)/i.test(navigator.userAgent || '');
    html += `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div class="relative w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
          <button data-action="close-signin" class="absolute right-4 top-4 text-slate-400">✕</button>
          <img src="/assets/siki-icon.jpg" alt="Siki" class="mx-auto h-16 w-16 rounded-2xl object-cover shadow-lg ring-2 ring-indigo-500/30" />
          <h2 class="mt-4 font-display text-xl font-extrabold">${isNativeAuthFlow ? 'Sign in to Siki App' : 'Join Siki'}</h2>
          <p class="mt-1.5 text-xs text-slate-500">${nativeAuthReturnUrl ? 'Signed in! Tap below if Siki app did not open automatically.' : 'Sign in with Google for Stories, Camera Studio, Templates, Reels, Groups & live Chat.'}</p>
          ${nativeAuthReturnUrl
            ? `<a href="${esc(nativeAuthReturnUrl)}" class="mt-5 block w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-3 text-sm font-bold text-white shadow-lg">Return to Siki App →</a>`
            : `<button data-action="google-signin" class="mt-5 w-full rounded-2xl bg-slate-900 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-900">${isNativeAuthFlow && auth.currentUser ? 'Continue to Siki App →' : 'Sign in with Google'}</button>`}
          ${(state.showBrowserLink || isAndroidWv) ? `<a href="${esc(normalizeLocalhostUrl())}" target="_blank" rel="noopener noreferrer" class="mt-3 inline-block text-xs font-semibold text-blue-500 hover:underline">Open Siki in Chrome to Sign In ↗</a>` : ''}
          ${state.authError ? `<p class="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">${esc(state.authError)}</p>` : ''}
        </div>
      </div>
    `;
  }

  if (state.toast) {
    html += `<div class="fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xl lg:bottom-6 dark:bg-white dark:text-slate-900">${esc(state.toast)}</div>`;
  }
  return html;
}

function render() {
  const me = getCurrentProfile();
  const unread = state.notifications.filter((n) => !n.read).length;
  const fSet = followingSet();
  const suggested = state.profiles.filter((p) => p.uid !== state.user?.uid && !fSet.has(p.uid)).slice(0, 4);
  const nav = [
    ['feed', '🏠', 'Home'],
    ['explore', '🔍', 'Search'],
    ['reels', '🎬', 'Reels'],
    ['communities', '👥', 'Groups'],
    ['friends', '🤝', 'Friends'],
    ['messages', '✈', 'Messages'],
    ['notifications', '♡', 'Activity', unread],
    ['profile', '👤', 'Profile'],
  ];

  const root = document.getElementById('app');
  if (!root) return;
  const activeEl = document.activeElement;
  let focusSnap = null;
  if (activeEl && root.contains(activeEl) && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') && activeEl.type !== 'file') {
    const form = activeEl.closest('form[data-form]');
    focusSnap = {
      id: activeEl.id || '',
      formKind: form?.dataset.form || '',
      formId: form?.dataset.id || '',
      name: activeEl.name || '',
      value: activeEl.value,
      start: typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null,
      end: typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null,
    };
    if (focusSnap.formKind && focusSnap.name) {
      state.drafts[`${focusSnap.formKind}:${focusSnap.formId}:${focusSnap.name}`] = focusSnap.value;
    }
  }
  root.innerHTML = `
    <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <!-- Mobile Header (Image 6 style: + | Siki | Heart) -->
      <header class="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/95 px-4 py-3 backdrop-blur lg:hidden dark:border-slate-800/80 dark:bg-[#090d16]/95">
        <button data-action="open-studio" data-tab="story" class="flex h-9 w-9 items-center justify-center rounded-full text-2xl font-light hover:bg-slate-100 dark:hover:bg-slate-800" title="Create">+</button>
        <button data-action="nav" data-tab="feed" class="flex items-center gap-2">
          <img src="/assets/siki-icon.jpg" alt="Siki" class="h-7 w-7 rounded-lg object-cover shadow-sm" />
          <span class="font-display text-xl font-extrabold tracking-tight">Siki</span>
        </button>
        <div class="flex items-center gap-1">
          <button data-action="toggle-theme" class="rounded-full p-1.5 text-sm">${state.darkMode ? '☀️' : '🌙'}</button>
          <button data-action="nav" data-tab="notifications" class="relative flex h-9 w-9 items-center justify-center rounded-full text-xl hover:bg-slate-100 dark:hover:bg-slate-800">♡${unread ? `<span class="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500"></span>` : ''}</button>
        </div>
      </header>

      <div class="mx-auto flex max-w-[1380px] gap-6 px-2.5 pb-28 pt-2 sm:px-6 lg:pb-10 lg:pt-6">
        <aside class="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col justify-between lg:flex">
          <div class="space-y-5">
            <button data-action="nav" data-tab="feed" class="flex items-center gap-2.5 px-3">
              <img src="/assets/siki-icon.jpg" alt="Siki" class="h-10 w-10 rounded-2xl object-cover shadow-md" />
              <div class="text-left">
                <p class="font-display text-xl font-extrabold leading-none">Siki</p>
                <p class="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Stories · Reels · Groups</p>
              </div>
            </button>
            <nav class="space-y-1">
              ${nav.map(([id, icon, label, badge]) => `<button data-action="nav" data-tab="${id}" class="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${state.activeTab === id ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white' : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800/60'}"><span class="flex items-center gap-3"><span>${icon}</span>${label}</span>${badge ? `<span class="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">${badge}</span>` : ''}</button>`).join('')}
            </nav>
            <button data-action="open-studio" data-tab="story" class="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 py-3 text-sm font-bold text-white shadow-lg hover:brightness-110">📸 Camera Studio</button>
            <button data-action="open-studio" data-tab="templates" class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 text-xs font-bold hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827]">✨ Templates</button>
          </div>
          <div class="space-y-2.5">
            <button data-action="toggle-theme" class="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold dark:border-slate-800 dark:bg-[#111827]"><span>${state.darkMode ? '☀️ Light mode' : '🌙 Dark mode'}</span><span class="text-[10px] text-slate-400">${state.darkMode ? 'ON' : 'OFF'}</span></button>
            ${state.authReady ? (me ? `<button data-action="open-profile" data-uid="${esc(me.uid)}" class="flex w-full items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-2.5 text-left dark:border-slate-800 dark:bg-[#111827]">${avatarHtml(me.displayName, me.avatarUrl, 'sm')}<div class="min-w-0 flex-1"><p class="truncate text-xs font-bold">${esc(me.displayName)}</p><p class="truncate text-[11px] text-slate-500">@${esc(me.username)}</p></div></button>` : `<button data-action="open-signin" class="w-full rounded-2xl border border-blue-200 bg-blue-50 py-2.5 text-xs font-bold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">Sign in with Google</button>`) : ''}
          </div>
        </aside>

        <main class="mx-auto w-full min-w-0 max-w-[600px] flex-1">${renderMainContent()}</main>

        <aside class="sticky top-6 hidden h-fit w-72 shrink-0 space-y-4 xl:block">
          <section class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <h3 class="font-display text-sm font-bold">Trending</h3>
            <div class="mt-3 flex flex-wrap gap-1.5">${TRENDING_TAGS.map((t) => `<button data-action="tag-search" data-tag="${t}" class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">#${t}</button>`).join('')}</div>
          </section>
          <section class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div class="flex items-center justify-between"><h3 class="font-display text-sm font-bold">People to Follow</h3><button data-action="nav" data-tab="friends" class="text-xs font-semibold text-blue-500">See all</button></div>
            ${suggested.length === 0 ? `<p class="mt-3 text-xs text-slate-500">New creators appear here.</p>` : `<div class="mt-3 space-y-3">${suggested.map((p) => `<div class="flex items-center gap-2.5"><button data-action="open-profile" data-uid="${esc(p.uid)}" class="flex min-w-0 flex-1 items-center gap-2 text-left">${avatarHtml(p.displayName, p.avatarUrl, 'sm')}<div class="min-w-0"><p class="truncate text-xs font-bold">${esc(p.displayName)}</p><p class="truncate text-[11px] text-slate-500">@${esc(p.username)}</p></div></button><button data-action="toggle-follow" data-uid="${esc(p.uid)}" data-name="${esc(p.displayName)}" class="rounded-lg bg-blue-500/15 px-2.5 py-1 text-[11px] font-bold text-blue-500">Follow</button></div>`).join('')}</div>`}
          </section>
        </aside>
      </div>

      <!-- Floating Pill Bottom Navigation Bar (Images 5 & 6 style) -->
      <nav class="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#12161f]/90 px-3 py-2 shadow-2xl backdrop-blur-xl lg:hidden">
        <button data-action="nav" data-tab="feed" class="flex h-10 w-12 items-center justify-center rounded-full text-lg ${state.activeTab === 'feed' ? 'bg-white/20 text-white' : 'text-white/70'}" aria-label="Home">🏠</button>
        <button data-action="nav" data-tab="reels" class="flex h-10 w-12 items-center justify-center rounded-full text-lg ${state.activeTab === 'reels' ? 'bg-white/20 text-white' : 'text-white/70'}" aria-label="Reels">▶</button>
        <button data-action="nav" data-tab="messages" class="flex h-10 w-12 items-center justify-center rounded-full text-lg ${state.activeTab === 'messages' ? 'bg-white/20 text-white' : 'text-white/70'}" aria-label="Messages">✈</button>
        <button data-action="nav" data-tab="explore" class="flex h-10 w-12 items-center justify-center rounded-full text-lg ${state.activeTab === 'explore' ? 'bg-white/20 text-white' : 'text-white/70'}" aria-label="Search">🔍</button>
        <button data-action="nav" data-tab="profile" class="relative flex h-10 w-12 items-center justify-center rounded-full ${state.activeTab === 'profile' ? 'bg-white/20' : ''}" aria-label="Profile">
          ${avatarHtml(me?.displayName || 'Me', me?.avatarUrl, 'xs')}
          ${unread ? `<span class="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-rose-500"></span>` : ''}
        </button>
      </nav>
    </div>
    ${renderModals()}
  `;

  // Bind dynamic inputs
  const es = document.getElementById('explore-search');
  if (es) es.addEventListener('input', (e) => { state.exploreQuery = e.target.value; render(); });
  const sci = document.getElementById('studio-caption-input');
  if (sci) sci.addEventListener('input', (e) => { state.studioCaption = e.target.value; });
  const sti = document.getElementById('studio-text-input');
  if (sti) sti.addEventListener('input', (e) => { state.studioOverlayText = e.target.value; });
  const sgf = document.getElementById('studio-gallery-file');
  if (sgf) {
    sgf.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      try {
        const compressed = await compressImage(f, 920, 440000);
        if (state.studioLayoutMode) {
          state.studioLayoutImages.push(compressed);
          if (state.studioLayoutImages.length >= 2) {
            state.studioMedia = compressed;
            if (state.studioLayoutImages.length >= 4) { stopCamera(); state.studioScreen = 'editor'; }
          }
          toast(`Added photo ${state.studioLayoutImages.length}/4`);
          render();
        } else {
          state.studioMedia = compressed;
          stopCamera();
          state.studioScreen = 'editor';
          render();
        }
      } catch (err) { toast(err.message); }
    });
  }
  const erp = document.getElementById('editor-replace-photo');
  if (erp) {
    erp.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      try {
        state.studioMedia = await compressImage(f, 920, 440000);
        state.studioLayoutMode = false;
        state.studioLayoutImages = [];
        render();
      } catch (err) { toast(err.message); }
    });
  }
  const cf = document.getElementById('composer-file');
  if (cf) cf.addEventListener('change', async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { try { state.composerMedia = await compressImage(f, 900, 440000); render(); } catch (err) { toast(err.message); } } });
  const ea = document.getElementById('edit-avatar-file');
  if (ea) ea.addEventListener('change', async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { try { state.editAvatar = await compressImage(f, 280, 140000); render(); } catch (err) { toast(err.message); } } });
  const ec = document.getElementById('edit-cover-file');
  if (ec) ec.addEventListener('change', async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { try { state.editCover = await compressImage(f, 920, 440000); render(); } catch (err) { toast(err.message); } } });

  // Restore saved form drafts so live snapshot updates don't wipe typed text
  root.querySelectorAll('form[data-form] input[name], form[data-form] textarea[name]').forEach((el) => {
    const form = el.closest('form[data-form]');
    const key = `${form?.dataset.form || ''}:${form?.dataset.id || ''}:${el.name}`;
    if (key in state.drafts && el.type !== 'file') el.value = state.drafts[key];
  });
  if (focusSnap) {
    let targetEl = null;
    if (focusSnap.id) {
      targetEl = document.getElementById(focusSnap.id);
    } else if (focusSnap.formKind && focusSnap.name) {
      const sel = focusSnap.formId
        ? `form[data-form="${focusSnap.formKind}"][data-id="${focusSnap.formId}"] [name="${focusSnap.name}"]`
        : `form[data-form="${focusSnap.formKind}"] [name="${focusSnap.name}"]`;
      targetEl = root.querySelector(sel);
    }
    if (targetEl) {
      if (targetEl.value !== focusSnap.value) targetEl.value = focusSnap.value;
      targetEl.focus({ preventScroll: true });
      if (focusSnap.start !== null && focusSnap.end !== null && typeof targetEl.setSelectionRange === 'function') {
        try { targetEl.setSelectionRange(focusSnap.start, focusSnap.end); } catch (_) {}
      }
    }
  }

  // Keep live camera preview attached across re-renders
  const camVid = document.getElementById('studio-camera-video');
  if (camVid && cameraStream && camVid.srcObject !== cameraStream) {
    camVid.srcObject = cameraStream;
    void camVid.play().catch(() => {});
  }
}

document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el || !el.name || el.type === 'file') return;
  const form = el.closest?.('form[data-form]');
  if (!form) return;
  state.drafts[`${form.dataset.form}:${form.dataset.id || ''}:${el.name}`] = el.value;
});

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const act = btn.dataset.action;
  if (!act) return;
  if (act === 'delete-notif') e.stopPropagation();

  // Studio actions
  if (act === 'open-studio') { openStudio(btn.dataset.tab || 'story'); return; }
  if (act === 'close-studio') { closeStudio(); return; }
  if (act === 'studio-layout-done') {
    if (state.studioLayoutImages.length === 0) {
      toast('Capture or pick at least 1 photo first.');
      return;
    }
    if (state.studioLayoutImages.length === 1) {
      state.studioMedia = state.studioLayoutImages[0];
      state.studioLayoutMode = false;
      state.studioLayoutImages = [];
    }
    stopCamera();
    state.studioScreen = 'editor';
    render();
    return;
  }
  if (act === 'studio-tab') {
    clearStudioCountdown();
    state.studioTab = btn.dataset.tab;
    state.studioScreen = 'camera';
    state.studioSheet = null;
    if (state.studioTab !== 'story') state.studioCreateTextMode = false;
    if (state.studioTab === 'templates') stopCamera();
    else void startCamera();
    render();
    return;
  }
  if (act === 'studio-back-camera') {
    clearStudioCountdown();
    state.studioScreen = 'camera';
    state.studioSheet = null;
    render();
    void startCamera();
    return;
  }
  if (act === 'studio-flip-camera') {
    state.studioFacing = state.studioFacing === 'environment' ? 'user' : 'environment';
    void startCamera();
    return;
  }
  if (act === 'studio-toggle-flash') { state.studioFlash = !state.studioFlash; render(); return; }
  if (act === 'studio-cycle-speed') {
    const sp = ['0.5×', '1×', '1.5×', '2×'];
    state.studioSpeed = sp[(sp.indexOf(state.studioSpeed) + 1) % sp.length];
    render();
    return;
  }
  if (act === 'studio-cycle-timer') {
    const ts = [0, 3, 10];
    state.studioTimerSec = ts[(ts.indexOf(state.studioTimerSec) + 1) % ts.length];
    render();
    return;
  }
  if (act === 'studio-cycle-length') {
    const ls = [15, 30, 60, 90];
    state.studioReelLength = ls[(ls.indexOf(state.studioReelLength) + 1) % ls.length];
    render();
    return;
  }
  if (act === 'studio-toggle-text') { state.studioCreateTextMode = !state.studioCreateTextMode; render(); return; }
  if (act === 'studio-toggle-boomerang') { state.studioBoomerang = !state.studioBoomerang; toast(state.studioBoomerang ? 'Boomerang ON ∞' : 'Boomerang OFF'); return; }
  if (act === 'studio-toggle-layout') {
    state.studioLayoutMode = !state.studioLayoutMode;
    state.studioLayoutImages = [];
    toast(state.studioLayoutMode ? 'Layout mode ON: snap or pick 2-4 photos!' : 'Layout mode OFF');
    return;
  }
  if (act === 'studio-toggle-touchup') { state.studioTouchUp = !state.studioTouchUp; toast(state.studioTouchUp ? 'Touch up glow ON ✨' : 'Touch up OFF'); return; }
  if (act === 'studio-toggle-frame') { state.studioFrameOn = !state.studioFrameOn; render(); return; }
  if (act === 'studio-gradient') { state.studioGradient = btn.dataset.css; render(); return; }
  if (act === 'studio-sheet') { state.studioSheet = state.studioSheet === btn.dataset.sheet ? null : btn.dataset.sheet; render(); return; }
  if (act === 'studio-sheet-close') { state.studioSheet = null; render(); return; }
  if (act === 'studio-pick-audio') {
    state.studioAudioId = btn.dataset.id;
    playTrackPreview(getSelectedAudio());
    state.studioSheet = null;
    render();
    return;
  }
  if (act === 'studio-clear-audio') { stopTrackPreview(); state.studioAudioId = ''; toast('Audio cleared'); return; }
  if (act === 'studio-pick-effect' || act === 'studio-quick-effect') { state.studioEffectId = btn.dataset.id; state.studioSheet = null; render(); return; }
  if (act === 'studio-pick-green') { state.studioGreenBgId = btn.dataset.id; state.studioSheet = null; render(); return; }
  if (act === 'studio-add-sticker') { state.studioStickers.push(btn.dataset.st); state.studioSheet = null; render(); return; }
  if (act === 'remove-sticker') { state.studioStickers.splice(Number(btn.dataset.idx), 1); render(); return; }
  if (act === 'templates-subtab') { state.templatesSubTab = btn.dataset.tab; render(); return; }
  if (act === 'toggle-save-template') {
    const id = btn.dataset.id;
    if (state.savedTemplates.has(id)) state.savedTemplates.delete(id);
    else state.savedTemplates.add(id);
    persistSavedTemplateIds(state.savedTemplates);
    render();
    return;
  }
  if (act === 'use-template') {
    const tpl = TEMPLATES.find((t) => t.id === btn.dataset.id);
    if (!tpl) return;
    clearStudioCountdown();
    stopCamera();
    state.studioTab = 'reel';
    state.studioMedia = tpl.cover;
    state.studioGradient = tpl.gradient;
    state.studioOverlayText = tpl.overlayText;
    state.studioStickers = tpl.sticker ? [tpl.sticker] : [];
    state.studioAudioId = tpl.audioId || 'golden-hour';
    state.studioScreen = 'editor';
    playTrackPreview(getSelectedAudio());
    render();
    return;
  }
  if (act === 'studio-shutter') {
    const snap = async () => {
      if (!state.studioOpen || state.studioScreen !== 'camera') return;
      const frame = captureCameraFrame();
      if (state.studioLayoutMode && frame) {
        state.studioLayoutImages.push(frame);
        if (state.studioLayoutImages.length >= 2) {
          state.studioMedia = frame;
          if (state.studioLayoutImages.length >= 4) { stopCamera(); state.studioScreen = 'editor'; }
        }
        toast(`Captured slot ${state.studioLayoutImages.length}/4`);
        render();
        return;
      }
      state.studioMedia = frame || (state.studioCreateTextMode ? '' : '/assets/siki-icon.jpg');
      stopCamera();
      state.studioScreen = 'editor';
      render();
    };
    if (state.studioTimerSec > 0) {
      if (studioCountdownTimer) { clearStudioCountdown(); render(); return; }
      let c = state.studioTimerSec;
      state.studioCountdown = c;
      render();
      studioCountdownTimer = window.setInterval(() => {
        c--;
        if (c <= 0) {
          clearStudioCountdown();
          void snap();
        } else {
          state.studioCountdown = c;
          render();
        }
      }, 1000);
    } else {
      await snap();
    }
    return;
  }
  if (act === 'studio-publish') { await publishFromStudio(btn.dataset.target); return; }

  // Core app actions
  if (act === 'nav') {
    if (btn.dataset.tab === 'profile') state.viewedProfileUid = state.user?.uid || null;
    state.activeTab = btn.dataset.tab;
    if (state.activeTab !== 'reels') stopTrackPreview();
    else if (!state.reelMuted) playTrackPreview(AUDIO_TRACKS[1]);
    render();
  } else if (act === 'reels-filter') { state.reelsFilter = btn.dataset.filter; render(); }
  else if (act === 'carousel-step') {
    const p = getAllPosts().find((x) => x.id === btn.dataset.id);
    if (p?.carousel?.length) {
      const cur = state.carouselIdx[p.id] || 0;
      state.carouselIdx[p.id] = (cur + Number(btn.dataset.dir) + p.carousel.length) % p.carousel.length;
      render();
    }
  } else if (act === 'repost-post') {
    const p = getAllPosts().find((x) => x.id === btn.dataset.id);
    if (p) await repostPost(p);
  } else if (act === 'reel-tap') {
    const id = btn.dataset.id;
    const now = Date.now();
    if (now - lastTap < 300) {
      lastTap = 0;
      state.pausedReels.delete(id);
      state.reelBurstId = id;
      const p = getAllPosts().find((x) => x.id === id);
      if (p) void reactToPost(p, 'love');
      window.setTimeout(() => { if (state.reelBurstId === id) { state.reelBurstId = null; render(); } }, 900);
      render();
    } else {
      lastTap = now;
      if (state.pausedReels.has(id)) { state.pausedReels.delete(id); if (!state.reelMuted) playTrackPreview(AUDIO_TRACKS[1]); }
      else { state.pausedReels.add(id); stopTrackPreview(); }
      render();
    }
  } else if (act === 'reel-toggle-mute') {
    state.reelMuted = !state.reelMuted;
    if (state.reelMuted) stopTrackPreview();
    else playTrackPreview(AUDIO_TRACKS[1]);
    render();
  } else if (act === 'open-reel-comments') { state.reelCommentPostId = btn.dataset.id; render(); }
  else if (act === 'close-reel-comments') { state.reelCommentPostId = null; render(); }
  else if (act === 'toggle-theme') { state.darkMode = !state.darkMode; applyTheme(); render(); }
  else if (act === 'open-signin') { state.authError = ''; state.showBrowserLink = window.self !== window.top; state.signInOpen = true; render(); }
  else if (act === 'close-signin') { state.signInOpen = false; render(); }
  else if (act === 'google-signin') { await doGoogleSignIn(); }
  else if (act === 'signout') { try { await signOut(auth); toast('Signed out.'); } catch (err) { toast(err.message || 'Sign out failed.'); } }
  else if (act === 'seed-starter') { await seedStarter(); }
  else if (act === 'open-composer') {
    if (!ensureSignedIn()) return;
    Object.keys(state.drafts).forEach((k) => { if (k.startsWith('composer:')) delete state.drafts[k]; });
    state.composerMode = btn.dataset.mode || 'post';
    state.composerGroupId = btn.dataset.gid || '';
    state.composerMedia = '';
    state.composerOpen = true;
    render();
  } else if (act === 'close-composer') { state.composerOpen = false; render(); }
  else if (act === 'clear-composer-media') { state.composerMedia = ''; render(); }
  else if (act === 'toggle-composer-public') { state.composerPublic = !state.composerPublic; render(); }
  else if (act === 'toggle-picker') { state.openPickerPostId = state.openPickerPostId === btn.dataset.id ? null : btn.dataset.id; render(); }
  else if (act === 'pick-react') {
    const p = getAllPosts().find((x) => x.id === btn.dataset.id);
    state.openPickerPostId = null;
    if (p) await reactToPost(p, btn.dataset.type);
    render();
  } else if (act === 'dbl-like') {
    const now = Date.now();
    if (now - lastTap < 320) {
      const p = getAllPosts().find((x) => x.id === btn.dataset.id);
      if (p) await reactToPost(p, 'love');
    }
    lastTap = now;
  } else if (act === 'toggle-comments') {
    const id = btn.dataset.id;
    if (state.openComments.has(id)) state.openComments.delete(id);
    else state.openComments.add(id);
    render();
  } else if (act === 'delete-comment') {
    try { await deleteDoc(doc(db, 'comments', btn.dataset.id)); }
    catch (err) { toast(err.message || 'Could not delete comment.'); }
  } else if (act === 'delete-post') {
    const pid = btn.dataset.id;
    try {
      await deleteDoc(doc(db, 'posts', pid));
      if (state.exploreModalPost?.id === pid) state.exploreModalPost = null;
      if (state.reelCommentPostId === pid) state.reelCommentPostId = null;
      toast('Post deleted.');
    } catch (err) { toast(err.message || 'Could not delete post.'); }
  } else if (act === 'bookmark-post') { const p = getAllPosts().find((x) => x.id === btn.dataset.id); if (p) await toggleBookmark(p); }
  else if (act === 'share-post') {
    const url = `${window.location.origin}/?post=${encodeURIComponent(btn.dataset.id)}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      toast('Link copied!');
    } catch {
      toast('Share link: ' + url);
    }
  } else if (act === 'tag-search') { state.exploreQuery = `#${btn.dataset.tag}`; state.activeTab = 'explore'; render(); }
  else if (act === 'open-explore-post') { state.exploreModalPost = getAllPosts().find((x) => x.id === btn.dataset.id) || null; render(); }
  else if (act === 'close-explore-modal') { state.exploreModalPost = null; render(); }
  else if (act === 'group-cat') { state.groupCategory = btn.dataset.cat; render(); }
  else if (act === 'join-group') { const g = getAllGroups().find((x) => x.id === btn.dataset.id); if (g) await toggleJoinGroup(g); }
  else if (act === 'friends-filter') { state.friendsFilter = btn.dataset.filter; render(); }
  else if (act === 'toggle-follow') { await toggleFollow(btn.dataset.uid, btn.dataset.name); }
  else if (act === 'open-profile') { state.viewedProfileUid = btn.dataset.uid; state.activeTab = 'profile'; render(); }
  else if (act === 'profile-subtab') { state.profileSubTab = btn.dataset.tab; render(); }
  else if (act === 'start-chat' || act === 'select-chat') { state.activeChatUid = btn.dataset.uid; state.activeTab = 'messages'; render(); }
  else if (act === 'read-notif') {
    const n = state.notifications.find((x) => x.id === btn.dataset.id);
    if (n?.read) return;
    try { await updateDoc(doc(db, 'notifications', btn.dataset.id), { read: true }); }
    catch (err) { toast(err.message || 'Could not update notification.'); }
  } else if (act === 'mark-all-read') {
    try {
      const unread = state.notifications.filter((x) => !x.read);
      for (const n of unread) await updateDoc(doc(db, 'notifications', n.id), { read: true });
      toast('All caught up!');
    } catch (err) { toast(err.message || 'Could not mark all read.'); }
  } else if (act === 'delete-notif') {
    try { await deleteDoc(doc(db, 'notifications', btn.dataset.id)); }
    catch (err) { toast(err.message || 'Could not delete notification.'); }
  } else if (act === 'view-story') {
    state.storyViewerIdx = Number(btn.dataset.idx);
    scheduleStoryAdvance();
    render();
  } else if (act === 'close-story') { window.clearTimeout(state.storyTimer); state.storyViewerIdx = null; render(); }
  else if (act === 'prev-story') {
    state.storyViewerIdx = Math.max(0, state.storyViewerIdx - 1);
    scheduleStoryAdvance();
    render();
  } else if (act === 'next-story') {
    if (state.storyViewerIdx + 1 < getAllStories().length) {
      state.storyViewerIdx++;
      scheduleStoryAdvance();
    } else {
      window.clearTimeout(state.storyTimer);
      state.storyViewerIdx = null;
    }
    render();
  } else if (act === 'delete-story') {
    try {
      await deleteDoc(doc(db, 'stories', btn.dataset.id));
      window.clearTimeout(state.storyTimer);
      state.storyViewerIdx = null;
      toast('Story deleted.');
      render();
    } catch (err) { toast(err.message || 'Could not delete story.'); }
  } else if (act === 'open-edit-profile') {
    Object.keys(state.drafts).forEach((k) => { if (k.startsWith('edit-profile:')) delete state.drafts[k]; });
    const p = getCurrentProfile();
    state.editAvatar = p?.avatarUrl || '';
    state.editCover = p?.coverUrl || '';
    state.editProfileOpen = true;
    render();
  } else if (act === 'close-edit-profile') { state.editProfileOpen = false; render(); }
});

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  const fid = form.dataset.id || '';
  const fd = new FormData(form);
  const clearFormDrafts = (k, id = '') => {
    const prefix = `${k}:${id}:`;
    Object.keys(state.drafts).forEach((key) => { if (key.startsWith(prefix)) delete state.drafts[key]; });
  };

  if (kind === 'comment') {
    const p = getAllPosts().find((x) => x.id === fid);
    if (p) await addComment(p, String(fd.get('text') || ''));
    clearFormDrafts('comment', fid);
    form.reset();
  } else if (kind === 'message') {
    const recipient = state.profiles.find((p) => p.uid === state.activeChatUid);
    if (recipient) await sendMessage(recipient, String(fd.get('text') || ''));
    clearFormDrafts('message', fid);
    form.reset();
  } else if (kind === 'story-reply') {
    const u = ensureSignedIn();
    if (!u) return;
    const txt = String(fd.get('text') || '').trim();
    if (!txt) return;
    if (form.dataset.owner === u.uid) {
      toast('You cannot reply to your own story.');
      return;
    }
    const ok = await emitNotif(form.dataset.owner, 'story_reply', `replied to your story: "${txt}"`, form.dataset.id);
    if (ok) {
      clearFormDrafts('story-reply', fid);
      toast('Story reply sent!');
      form.reset();
    } else {
      toast('Could not send story reply.');
    }
  } else if (kind === 'composer') {
    const u = ensureSignedIn();
    const me = getCurrentProfile();
    if (!u || !me) return;
    const now = new Date().toISOString();
    const urlInput = document.getElementById('composer-url')?.value?.trim() || '';
    if (!state.composerMedia && urlInput && !isSafeHttps(urlInput)) {
      toast('Enter a valid https:// media URL (or leave empty).');
      return;
    }
    const media = state.composerMedia || urlInput;
    try {
      if (state.composerMode === 'group') {
        const name = String(fd.get('groupName') || '').trim();
        const desc = String(fd.get('groupDesc') || '').trim();
        const cat = String(fd.get('groupCategory') || 'Lifestyle');
        if (!name || !desc) { toast('Enter group name and description.'); return; }
        const ref = await addDoc(collection(db, 'groups'), { ownerId: u.uid, name: name.slice(0, 80), description: desc.slice(0, 400), category: cat, coverUrl: media, bgGradient: media ? '' : state.composerGradient, isPublic: state.composerPublic, createdAt: now });
        await setDoc(doc(db, 'groupMembers', `${ref.id}_${u.uid}`), { groupId: ref.id, groupOwnerId: u.uid, groupIsPublic: state.composerPublic, ownerId: u.uid, memberName: me.displayName, memberAvatar: safeAvatarRef(me.avatarUrl), createdAt: now });
        state.activeTab = 'communities';
        toast(`Group "${name}" created!`);
      } else {
        const caption = String(fd.get('caption') || '').trim();
        if (!caption) { toast('Write a caption first.'); return; }
        const gid = String(fd.get('groupId') || '');
        const grp = gid ? getLiveGroups().find((g) => g.id === gid) : null;
        const type = isVideoUrl(media) ? 'reel' : (media ? 'photo' : 'text');
        await addDoc(collection(db, 'posts'), {
          ownerId: u.uid,
          authorName: me.displayName,
          authorUsername: me.username,
          authorAvatar: me.avatarUrl || '',
          type,
          caption: caption.slice(0, 2200),
          mediaUrl: type === 'text' ? '' : media,
          bgGradient: type === 'text' ? state.composerGradient : '',
          audioLabel: type === 'reel' ? 'Original Audio' : '',
          location: String(fd.get('location') || '').slice(0, 80),
          tags: extractTags(caption),
          groupId: grp ? grp.id : '',
          groupName: grp ? grp.name : '',
          isPublic: grp && !grp.isPublic ? false : state.composerPublic,
          createdAt: now,
          updatedAt: now,
        });
        state.activeTab = type === 'reel' ? 'reels' : 'feed';
        toast('Published!');
      }
      clearFormDrafts('composer', '');
      state.composerOpen = false;
      state.composerMedia = '';
      render();
    } catch (err) { toast(err.message || 'Publish failed.'); }
  } else if (kind === 'edit-profile') {
    const u = ensureSignedIn();
    if (!u) return;
    const displayName = String(fd.get('displayName') || '').trim().slice(0, 80);
    const username = String(fd.get('username') || '').trim().toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 40);
    const bio = String(fd.get('bio') || '').trim().slice(0, 280);
    const location = String(fd.get('location') || '').trim().slice(0, 80);
    const website = String(fd.get('website') || '').trim().slice(0, 160);
    if (!displayName) { toast('Display name cannot be empty.'); return; }
    if (!username) { toast('Username must include letters or numbers.'); return; }
    if (website && !/^(https:\/\/)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/[^ \t\r\n"<>()]*)?$/.test(website)) {
      toast('Enter a valid website URL (e.g. https://example.com).');
      return;
    }
    try {
      await updateDoc(doc(db, 'profiles', u.uid), {
        displayName,
        username,
        bio,
        location,
        website,
        avatarUrl: state.editAvatar || '',
        coverUrl: state.editCover || '',
        updatedAt: new Date().toISOString(),
      });
      clearFormDrafts('edit-profile', '');
      state.editProfileOpen = false;
      toast('Profile saved!');
      render();
    } catch (err) { toast(err.message || 'Could not update profile.'); }
  }
});

if (isNativeAuthFlow) state.signInOpen = true;
render();
