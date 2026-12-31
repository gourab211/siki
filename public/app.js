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
    caption: 'Chasing sunrise curves along the coast — breathe it in 🌊🚗 #travel #roadtrip #reels #sunrise',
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
    type: 'photo',
    caption: 'After-rain street lights and reflections turning the market into cinema 🌃📸 #streetphotography #nightlights #neon',
    mediaUrl: '/assets/neon.jpg',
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
  darkMode: window.localStorage.getItem('vs-theme') === 'dark',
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
};

const isVideoUrl = (u) => Boolean(u && /\.(mp4|webm|m4v|mov)(\?.*)?$/i.test(u));

let audioCtx = null;
let musicInterval = null;
function stopAmbientMusic() {
  if (musicInterval) {
    window.clearInterval(musicInterval);
    musicInterval = null;
  }
}
function playChordStep(step) {
  try {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];
    const now = audioCtx.currentTime;
    for (const freq of chords[step % chords.length]) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.9);
    }
  } catch (_) {}
}
function startAmbientMusic() {
  stopAmbientMusic();
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    let step = 0;
    playChordStep(step++);
    musicInterval = window.setInterval(() => {
      if (state.activeTab !== 'reels' || state.reelMuted) {
        stopAmbientMusic();
        return;
      }
      playChordStep(step++);
    }, 1900);
  } catch (_) {}
}

window.setInterval(() => {
  if (state.activeTab !== 'reels') return;
  document.querySelectorAll('[data-reel-card]').forEach((card) => {
    const id = card.getAttribute('data-reel-card');
    if (!id) return;
    const vid = card.querySelector('video');
    const bar = card.querySelector('[data-reel-progress]');
    const timeEl = card.querySelector('[data-reel-time]');
    if (vid) {
      if (vid.duration && !Number.isNaN(vid.duration)) {
        const pct = Math.min(100, (vid.currentTime / vid.duration) * 100);
        if (bar) bar.style.width = `${pct}%`;
        if (timeEl) timeEl.textContent = `${fmtSec(vid.currentTime)} / ${fmtSec(vid.duration)}`;
      }
      return;
    }
    if (state.pausedReels.has(id)) return;
    const prev = state.reelElapsed[id] || 0;
    const next = prev + 0.25 >= 15 ? 0 : prev + 0.25;
    state.reelElapsed[id] = next;
    if (bar) bar.style.width = `${(next / 15) * 100}%`;
    if (timeEl) timeEl.textContent = `${fmtSec(next)} / 0:15`;
  });
}, 250);

function fmtSec(s) {
  const n = Math.max(0, Math.floor(s));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
}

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

const extractTags = (txt) =>
  Array.from(new Set((String(txt).match(/#([a-zA-Z0-9_]{2,24})/g) || []).map((t) => t.slice(1).toLowerCase()))).slice(0, 10);

const slugUser = (name, uid) =>
  (String(name || 'member').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'member') +
  String(uid || '').slice(0, 4).toLowerCase();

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

function avatarHtml(name, src, size = 'md', ring = false) {
  const sz = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-24 w-24 text-2xl',
  }[size] || 'h-11 w-11 text-sm';
  let h = 0;
  for (let i = 0; i < String(name).length; i++) h = (h * 31 + String(name).charCodeAt(i)) % AV_GRADS.length;
  const ok = safeMedia(src);
  const inner = ok
    ? `<img src="${esc(ok)}" alt="${esc(name)}" class="${sz} rounded-full object-cover" referrerpolicy="no-referrer" />`
    : `<div class="${sz} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${AV_GRADS[Math.abs(h)]} font-bold text-white shadow-inner">${esc(initials(name))}</div>`;
  if (!ring) return inner;
  return `<div class="story-ring inline-flex shrink-0 rounded-full p-[2.5px]"><div class="rounded-full bg-white p-[2px] dark:bg-[#090d16]">${inner}</div></div>`;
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
  while (out.length > maxLen && q > 0.3) {
    q -= 0.1;
    out = c.toDataURL('image/jpeg', q);
  }
  if (out.length > maxLen + 40000) throw new Error('Photo is still too large after compression.');
  return out;
}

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

function getAllPosts() {
  const lp = getLivePosts();
  return lp.length ? lp : SAMPLE_POSTS;
}

function getLiveStories() {
  const m = new Map();
  for (const s of [...state.publicStories, ...state.myStories]) m.set(s.id, s);
  return Array.from(m.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

function getAllStories() {
  const ls = getLiveStories();
  return ls.length ? ls : SAMPLE_STORIES;
}

function getLiveGroups() {
  const m = new Map();
  for (const g of [...state.publicGroups, ...state.myGroups]) m.set(g.id, g);
  return Array.from(m.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

function getAllGroups() {
  const lg = getLiveGroups();
  return lg.length ? lg : SAMPLE_GROUPS;
}

function reactionsFor(postId) {
  return state.reactions.filter((r) => r.postId === postId);
}

function commentsFor(postId) {
  return state.comments.filter((c) => c.postId === postId).sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
}

function membersFor(groupId) {
  return state.groupMembers.filter((m) => m.groupId === groupId);
}

function isBookmarked(postId) {
  return state.bookmarks.some((b) => b.postId === postId);
}

function followingSet() {
  if (!state.user) return new Set();
  return new Set(state.follows.filter((f) => f.ownerId === state.user.uid).map((f) => f.targetUid));
}

function followerSet() {
  if (!state.user) return new Set();
  return new Set(state.follows.filter((f) => f.targetUid === state.user.uid).map((f) => f.ownerId));
}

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

async function doGoogleSignIn() {
  if (window.location.hostname === '127.0.0.1') {
    window.location.replace(normalizeLocalhostUrl());
    return;
  }
  state.authError = '';
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const res = await signInWithPopup(auth, provider);
    state.signInOpen = false;
    toast(`Welcome, ${(res.user.displayName || 'friend').split(' ')[0]}!`);
  } catch (err) {
    const code = err?.code || '';
    if (['auth/popup-blocked', 'auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/unauthorized-domain'].includes(code)) {
      state.showBrowserLink = true;
      state.authError = 'Pop-up sign-in was blocked or cancelled. Open Siki in a browser tab to sign in.';
    } else {
      state.authError = err?.message || 'Sign-in failed.';
    }
    render();
  }
}

async function emitNotif(recipientUid, type, text, targetId) {
  const me = getCurrentProfile();
  if (!auth.currentUser || !me || !recipientUid || recipientUid === auth.currentUser.uid || recipientUid.startsWith('sample-')) return;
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
  } catch (_) {}
}

// Public listeners
onSnapshot(query(collection(db, 'posts'), where('isPublic', '==', true)), (snap) => {
  state.publicPosts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  render();
}, () => {});

onSnapshot(query(collection(db, 'stories'), where('isPublic', '==', true)), (snap) => {
  state.publicStories = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  render();
}, () => {});

onSnapshot(query(collection(db, 'groups'), where('isPublic', '==', true)), (snap) => {
  state.publicGroups = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  render();
}, () => {});

onSnapshot(query(collection(db, 'profiles'), where('isPublic', '==', true)), (snap) => {
  state.profiles = snap.docs.map((d) => ({ ...d.data(), uid: d.id }));
  render();
}, () => {});

// Authenticated listeners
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
  if (!u) {
    render();
    return;
  }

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
  } catch (err) {
    console.error('Profile init error:', err);
  }

  const uid = u.uid;
  const sub = (q, cb) => scopedUnsubs.push(onSnapshot(q, cb, (e) => console.warn('Listener:', e.message)));

  sub(query(collection(db, 'posts'), where('ownerId', '==', uid)), (s) => { state.myPosts = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });
  sub(query(collection(db, 'stories'), where('ownerId', '==', uid)), (s) => { state.myStories = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });
  sub(query(collection(db, 'groups'), where('ownerId', '==', uid)), (s) => { state.myGroups = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });
  sub(query(collection(db, 'bookmarks'), where('ownerId', '==', uid)), (s) => { state.bookmarks = s.docs.map((d) => ({ id: d.id, ...d.data() })); render(); });

  const rBuckets = { a: [], b: [], c: [] };
  const flushR = () => { const m = new Map(); for (const x of [...rBuckets.a, ...rBuckets.b, ...rBuckets.c]) m.set(x.id, x); state.reactions = Array.from(m.values()); render(); };
  sub(query(collection(db, 'reactions'), where('postIsPublic', '==', true)), (s) => { rBuckets.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushR(); });
  sub(query(collection(db, 'reactions'), where('postOwnerId', '==', uid)), (s) => { rBuckets.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushR(); });
  sub(query(collection(db, 'reactions'), where('ownerId', '==', uid)), (s) => { rBuckets.c = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushR(); });

  const cBuckets = { a: [], b: [], c: [] };
  const flushC = () => { const m = new Map(); for (const x of [...cBuckets.a, ...cBuckets.b, ...cBuckets.c]) m.set(x.id, x); state.comments = Array.from(m.values()); render(); };
  sub(query(collection(db, 'comments'), where('postIsPublic', '==', true)), (s) => { cBuckets.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushC(); });
  sub(query(collection(db, 'comments'), where('postOwnerId', '==', uid)), (s) => { cBuckets.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushC(); });
  sub(query(collection(db, 'comments'), where('ownerId', '==', uid)), (s) => { cBuckets.c = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushC(); });

  const fBuckets = { a: [], b: [] };
  const flushF = () => { const m = new Map(); for (const x of [...fBuckets.a, ...fBuckets.b]) m.set(x.id, x); state.follows = Array.from(m.values()); render(); };
  sub(query(collection(db, 'follows'), where('ownerId', '==', uid)), (s) => { fBuckets.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushF(); });
  sub(query(collection(db, 'follows'), where('targetUid', '==', uid)), (s) => { fBuckets.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushF(); });

  const mBuckets = { a: [], b: [], c: [] };
  const flushM = () => { const m = new Map(); for (const x of [...mBuckets.a, ...mBuckets.b, ...mBuckets.c]) m.set(x.id, x); state.groupMembers = Array.from(m.values()); render(); };
  sub(query(collection(db, 'groupMembers'), where('groupIsPublic', '==', true)), (s) => { mBuckets.a = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushM(); });
  sub(query(collection(db, 'groupMembers'), where('groupOwnerId', '==', uid)), (s) => { mBuckets.b = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushM(); });
  sub(query(collection(db, 'groupMembers'), where('ownerId', '==', uid)), (s) => { mBuckets.c = s.docs.map((d) => ({ id: d.id, ...d.data() })); flushM(); });

  sub(query(collection(db, 'conversations'), where('participantIds', 'array-contains', uid)), (s) => {
    state.conversations = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    render();
  });
  sub(query(collection(db, 'messages'), where('participantIds', 'array-contains', uid)), (s) => {
    state.messages = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    render();
  });
  sub(query(collection(db, 'notifications'), where('recipientUid', '==', uid)), (s) => {
    state.notifications = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    render();
  });

  render();
});

// Actions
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
        tags: p.tags || [],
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
    toast('Sample feed, stories & groups published!');
  } catch (err) {
    console.error(err);
    toast(err.message || 'Could not load sample feed.');
  } finally {
    state.seeding = false;
    render();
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
    if (existing && existing.type === type) {
      await deleteDoc(doc(db, 'reactions', rId));
    } else if (existing) {
      await updateDoc(doc(db, 'reactions', rId), { type });
    } else {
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
  } catch (err) {
    toast(err.message || 'Reaction failed.');
  }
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
  } catch (err) {
    toast(err.message || 'Could not post comment.');
  }
}

async function toggleBookmark(post) {
  if (post.isSample) {
    toast('Load Sample Feed or publish a post to bookmark.');
    return;
  }
  const u = ensureSignedIn();
  if (!u) return;
  const bId = `${u.uid}_${post.id}`;
  try {
    if (isBookmarked(post.id)) {
      await deleteDoc(doc(db, 'bookmarks', bId));
      toast('Removed from Saved.');
    } else {
      await setDoc(doc(db, 'bookmarks', bId), { ownerId: u.uid, postId: post.id, createdAt: new Date().toISOString() });
      toast('Saved to your profile!');
    }
  } catch (err) {
    toast(err.message || 'Bookmark failed.');
  }
}

async function toggleFollow(targetUid, targetName) {
  const u = ensureSignedIn();
  if (!u || u.uid === targetUid) return;
  const fId = `${u.uid}_${targetUid}`;
  try {
    if (followingSet().has(targetUid)) {
      await deleteDoc(doc(db, 'follows', fId));
      toast(`Unfollowed ${targetName}`);
    } else {
      await setDoc(doc(db, 'follows', fId), { ownerId: u.uid, targetUid, createdAt: new Date().toISOString() });
      await emitNotif(targetUid, 'follow', 'started following you', u.uid);
      toast(`Following ${targetName}!`);
    }
  } catch (err) {
    toast(err.message || 'Follow action failed.');
  }
}

async function toggleJoinGroup(group) {
  if (group.isSample) {
    toast('Load Sample Feed or create a group to join.');
    return;
  }
  const u = ensureSignedIn();
  const me = getCurrentProfile();
  if (!u || !me) return;
  const mId = `${group.id}_${u.uid}`;
  const joined = state.groupMembers.some((m) => m.id === mId);
  try {
    if (joined) {
      await deleteDoc(doc(db, 'groupMembers', mId));
      toast(`Left ${group.name}`);
    } else {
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
  } catch (err) {
    toast(err.message || 'Group action failed.');
  }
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
    const existsConv = state.conversations.some((c) => c.id === convId);
    if (existsConv) {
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
  } catch (err) {
    toast(err.message || 'Message failed.');
  }
}

function renderStoryBar() {
  const stories = getAllStories();
  const me = getCurrentProfile();
  return `
    <section class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
      <div class="no-scrollbar flex items-center gap-3 overflow-x-auto pb-1">
        <button data-action="open-composer" data-mode="story" class="group flex shrink-0 flex-col items-center gap-1.5 text-center">
          <div class="relative">
            ${avatarHtml(me?.displayName || 'You', me?.avatarUrl, 'lg')}
            <span class="absolute -right-0.5 -bottom-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-gradient-to-tr from-blue-600 to-fuchsia-600 text-xs font-bold text-white shadow-sm dark:border-[#111827]">+</span>
          </div>
          <span class="max-w-[70px] truncate text-xs font-medium text-slate-700 dark:text-slate-300">Add story</span>
        </button>
        ${stories.map((s, idx) => `
          <button data-action="view-story" data-idx="${idx}" class="group flex shrink-0 flex-col items-center gap-1.5 text-center">
            <div class="transition-transform group-hover:scale-105">${avatarHtml(s.authorName, s.authorAvatar, 'lg', true)}</div>
            <span class="max-w-[70px] truncate text-xs font-medium text-slate-700 dark:text-slate-300">${esc(s.authorName.split(' ')[0])}</span>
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
  const distinct = Array.from(new Set(reacts.map((r) => REACTION_META[r.type]?.emoji).filter(Boolean))).slice(0, 3);
  const showCmts = state.openComments.has(post.id);
  const isOwner = state.user && post.ownerId === state.user.uid && !post.isSample;
  const pickerOpen = state.openPickerPostId === post.id;

  return `
    <article class="animate-fade-in overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]" data-post-id="${esc(post.id)}">
      <header class="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
        <button data-action="${post.isSample ? '' : 'open-profile'}" data-uid="${esc(post.ownerId)}" class="flex min-w-0 items-center gap-3 text-left">
          ${avatarHtml(post.authorName, post.authorAvatar, 'md', post.type === 'reel')}
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="truncate text-sm font-bold text-slate-900 dark:text-slate-100">${esc(post.authorName)}</span>
              <span class="truncate text-xs text-slate-500">@${esc(post.authorUsername)}</span>
              ${post.isSample ? `<span class="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">Preview</span>` : ''}
              ${post.groupName ? `<span class="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">👥 ${esc(post.groupName)}</span>` : ''}
            </div>
            <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <span>${esc(relTime(post.createdAt))}</span><span>·</span>
              <span>${post.isPublic ? '🌐 Public' : '🔒 Only me'}</span>
              ${post.location ? `<span>·</span><span class="truncate">📍 ${esc(post.location)}</span>` : ''}
            </div>
          </div>
        </button>
        ${isOwner ? `<button data-action="delete-post" data-id="${esc(post.id)}" class="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15" title="Delete post">🗑</button>` : ''}
      </header>

      ${post.type === 'text' ? `
        <div data-action="dbl-like" data-id="${esc(post.id)}" class="relative flex min-h-[230px] cursor-pointer select-none items-center justify-center px-8 py-12 text-center" style="background:${esc(safeGrad(post.bgGradient))}">
          <p class="max-w-lg font-display text-2xl font-bold leading-snug text-white drop-shadow">${esc(post.caption)}</p>
        </div>
      ` : `
        <div class="px-4 pb-3 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
          <p class="whitespace-pre-wrap">${esc(post.caption)}</p>
          ${post.tags?.length ? `<div class="mt-2 flex flex-wrap gap-1.5">${post.tags.map((t) => `<button data-action="tag-search" data-tag="${esc(t)}" class="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">#${esc(t)}</button>`).join('')}</div>` : ''}
        </div>
        ${safeMedia(post.mediaUrl) ? `
          <div data-action="dbl-like" data-id="${esc(post.id)}" class="relative cursor-pointer select-none overflow-hidden bg-slate-100 dark:bg-slate-900 ${post.type === 'reel' ? 'aspect-[4/5] max-h-[520px]' : 'max-h-[520px]'} w-full">
            ${isVideoUrl(post.mediaUrl)
              ? `<video src="${esc(safeMedia(post.mediaUrl))}" class="h-full w-full object-cover" playsinline loop muted controls preload="metadata"></video>`
              : `<img src="${esc(safeMedia(post.mediaUrl))}" alt="${esc(post.caption.slice(0, 60))}" class="h-full w-full object-cover ${post.type === 'reel' ? 'reel-motion-a' : ''}" loading="lazy" />`}
            ${post.type === 'reel' ? `<div class="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/20 to-transparent px-4 pb-3 pt-10 text-white"><span class="rounded-full bg-black/40 px-3 py-1 text-xs font-medium backdrop-blur">♪ ${esc(post.audioLabel || 'Original Audio')}</span><button type="button" data-action="nav" data-tab="reels" class="pointer-events-auto rounded-full bg-white/25 px-3 py-1 text-[11px] font-semibold backdrop-blur hover:bg-white/40">▶ Watch Reel</button></div>` : ''}
          </div>
        ` : ''}
      `}

      ${post.type === 'text' && post.tags?.length ? `<div class="flex flex-wrap gap-1.5 px-4 pt-3">${post.tags.map((t) => `<button data-action="tag-search" data-tag="${esc(t)}" class="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">#${esc(t)}</button>`).join('')}</div>` : ''}

      <div class="flex items-center justify-between px-4 py-2.5 text-xs text-slate-500">
        <div class="flex items-center gap-1.5">
          ${reacts.length ? `<span class="flex -space-x-1">${distinct.map((e) => `<span class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] ring-2 ring-white dark:bg-slate-800 dark:ring-[#111827]">${e}</span>`).join('')}</span><span class="font-semibold text-slate-700 dark:text-slate-300">${reacts.length}</span>` : `<span>Be the first to react</span>`}
        </div>
        <button data-action="toggle-comments" data-id="${esc(post.id)}" class="hover:underline">${cmts.length} ${cmts.length === 1 ? 'comment' : 'comments'}</button>
      </div>

      <div class="relative flex items-center justify-between border-t border-slate-100 px-2 py-1.5 dark:border-slate-800">
        <div class="relative flex-1">
          ${pickerOpen ? `
            <div class="absolute bottom-full left-1 z-20 mb-1 flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
              ${Object.entries(REACTION_META).map(([k, v]) => `<button data-action="pick-react" data-id="${esc(post.id)}" data-type="${k}" class="flex h-8 w-8 items-center justify-center rounded-full text-lg transition-transform hover:-translate-y-1 hover:scale-125" title="${v.label}">${v.emoji}</button>`).join('')}
            </div>
          ` : ''}
          <button data-action="toggle-picker" data-id="${esc(post.id)}" class="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 ${myReact ? REACTION_META[myReact.type]?.color : 'text-slate-600 dark:text-slate-300'}">
            <span>${myReact ? REACTION_META[myReact.type]?.emoji : '🤍'}</span>
            <span>${myReact ? REACTION_META[myReact.type]?.label : 'React'}</span>
          </button>
        </div>
        <button data-action="toggle-comments" data-id="${esc(post.id)}" class="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">💬 Comment</button>
        <button data-action="share-post" data-id="${esc(post.id)}" class="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">↗ Share</button>
        <button data-action="bookmark-post" data-id="${esc(post.id)}" class="rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${saved ? 'text-amber-500' : 'text-slate-500'}" title="${saved ? 'Saved' : 'Save'}">${saved ? '🔖' : '📑'}</button>
      </div>

      ${showCmts ? `
        <div class="border-t border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div class="space-y-2.5">
            ${cmts.length === 0 ? `<p class="text-xs text-slate-500">No comments yet. Say something nice!</p>` : cmts.map((c) => `
              <div class="flex items-start gap-2.5">
                ${avatarHtml(c.authorName, c.authorAvatar, 'xs')}
                <div class="min-w-0 flex-1 rounded-2xl bg-white px-3 py-2 shadow-sm dark:bg-[#111827]">
                  <div class="flex items-center justify-between gap-2">
                    <span class="truncate text-xs font-bold">${esc(c.authorName)}</span>
                    <div class="flex items-center gap-1.5">
                      <span class="text-[10px] text-slate-400">${esc(relTime(c.createdAt))}</span>
                      ${state.user && (c.ownerId === state.user.uid || c.postOwnerId === state.user.uid) ? `<button data-action="delete-comment" data-id="${esc(c.id)}" class="text-[10px] text-slate-400 hover:text-rose-500">✕</button>` : ''}
                    </div>
                  </div>
                  <p class="mt-0.5 text-xs text-slate-700 dark:text-slate-300">${esc(c.text)}</p>
                </div>
              </div>
            `).join('')}
          </div>
          <form data-form="comment" data-id="${esc(post.id)}" class="mt-3 flex items-center gap-2">
            <input name="text" type="text" maxlength="1000" placeholder="Write a comment..." class="flex-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-white" />
            <button type="submit" class="rounded-full bg-gradient-to-tr from-blue-600 to-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white">Send</button>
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
      <div class="space-y-4">
        ${renderStoryBar()}
        <div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div class="flex items-center gap-3">
            ${avatarHtml(me?.displayName || 'Guest', me?.avatarUrl, 'md')}
            <button data-action="open-composer" data-mode="post" class="flex-1 rounded-full bg-slate-100 px-4 py-2.5 text-left text-sm text-slate-500 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-400">
              ${me ? `What's on your mind, ${esc(me.displayName.split(' ')[0])}?` : 'Share a photo, thought, or reel...'}
            </button>
          </div>
          <div class="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button data-action="open-composer" data-mode="post" class="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">🖼 Photo</button>
            <button data-action="open-composer" data-mode="reel" class="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">🎬 Reel</button>
            <button data-action="open-composer" data-mode="story" class="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">✨ Story</button>
          </div>
        </div>
        ${livePosts.length === 0 ? `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-blue-50 to-fuchsia-50 px-4 py-3 dark:border-indigo-500/30 dark:from-indigo-500/10 dark:to-fuchsia-500/10">
            <div>
              <p class="text-xs font-bold text-indigo-900 dark:text-indigo-200">Showing community preview posts</p>
              <p class="text-[11px] text-indigo-700/80 dark:text-indigo-300/80">Create your own post or load these starters to react, comment & save live.</p>
            </div>
            <button data-action="seed-starter" ${state.seeding ? 'disabled' : ''} class="rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50">${state.seeding ? 'Loading...' : 'Load Sample Feed'}</button>
          </div>
        ` : ''}
        <div class="space-y-4">${posts.map(renderPostCard).join('')}</div>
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
              ${safeMedia(p.mediaUrl) ? `<img src="${esc(safeMedia(p.mediaUrl))}" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />` : `<div class="flex h-full w-full items-center justify-center p-4 text-center" style="background:${esc(safeGrad(p.bgGradient))}"><p class="line-clamp-4 font-display text-xs font-bold text-white">${esc(p.caption)}</p></div>`}
              ${p.type === 'reel' ? `<span class="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white">▶</span>` : ''}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (state.activeTab === 'reels') {
    const reels = posts.filter((p) => p.type === 'reel');
    const list = reels.length ? reels : posts.slice(0, 3);
    return `
      <div class="space-y-5">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="font-display text-xl font-bold">Reels</h2>
            <p class="text-xs text-slate-500">Tap to play/pause · Double-tap to like · Tap 🔇 for sound</p>
          </div>
          <button data-action="open-composer" data-mode="reel" class="rounded-full bg-gradient-to-r from-pink-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm">+ New Reel</button>
        </div>
        <div class="mx-auto flex max-w-[420px] flex-col gap-6 snap-y snap-mandatory">
          ${list.map((r, idx) => {
            const rs = reactionsFor(r.id);
            const liked = state.user && rs.some((x) => x.ownerId === state.user.uid);
            const cs = commentsFor(r.id);
            const paused = state.pausedReels.has(r.id);
            const hasVideo = isVideoUrl(r.mediaUrl);
            const isFollowing = fSet.has(r.ownerId);
            const elapsed = state.reelElapsed[r.id] || 0;
            const pct = Math.min(100, (elapsed / 15) * 100);
            const motionCls = idx % 2 === 0 ? 'reel-motion-a' : 'reel-motion-b';
            return `
              <div data-reel-card="${esc(r.id)}" class="snap-center relative aspect-[9/15] w-full overflow-hidden rounded-3xl bg-slate-950 shadow-2xl select-none">
                <div data-action="reel-tap" data-id="${esc(r.id)}" class="absolute inset-0 cursor-pointer overflow-hidden">
                  ${hasVideo
                    ? `<video src="${esc(safeMedia(r.mediaUrl))}" class="h-full w-full object-cover" playsinline loop ${paused ? '' : 'autoplay'} ${state.reelMuted ? 'muted' : ''}></video>`
                    : safeMedia(r.mediaUrl)
                      ? `<img src="${esc(safeMedia(r.mediaUrl))}" class="h-full w-full object-cover ${motionCls} ${paused ? 'reel-paused' : ''}" />`
                      : `<div class="h-full w-full ${motionCls} ${paused ? 'reel-paused' : ''}" style="background:${esc(safeGrad(r.bgGradient))}"></div>`}
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/85"></div>
                  ${paused ? `<div class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-black/55 text-2xl text-white backdrop-blur shadow-xl">▶</div>` : ''}
                  ${state.reelBurstId === r.id ? `<div class="animate-heart-pop pointer-events-none absolute left-1/2 top-1/2 text-7xl drop-shadow-2xl">❤️</div>` : ''}
                </div>

                <div class="absolute inset-x-4 top-4 z-10 flex items-center justify-between">
                  <span class="rounded-full bg-black/45 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">${paused ? '❚❚ Paused' : '▶ Playing'}</span>
                  <button data-action="reel-toggle-mute" class="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-base text-white backdrop-blur hover:bg-black/65" title="Toggle sound">${state.reelMuted ? '🔇' : '🔊'}</button>
                </div>

                <div class="absolute right-3 bottom-24 z-10 flex flex-col items-center gap-4 text-white">
                  <button data-action="pick-react" data-id="${esc(r.id)}" data-type="love" class="flex flex-col items-center gap-1"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-xl backdrop-blur hover:bg-black/65">${liked ? '❤️' : '🤍'}</span><span class="text-[11px] font-semibold">${rs.length}</span></button>
                  <button data-action="open-reel-comments" data-id="${esc(r.id)}" class="flex flex-col items-center gap-1"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-lg backdrop-blur hover:bg-black/65">💬</span><span class="text-[11px] font-semibold">${cs.length}</span></button>
                  <button data-action="bookmark-post" data-id="${esc(r.id)}" class="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-lg backdrop-blur hover:bg-black/65">${isBookmarked(r.id) ? '🔖' : '📑'}</button>
                  <button data-action="share-post" data-id="${esc(r.id)}" class="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-lg backdrop-blur hover:bg-black/65">↗</button>
                </div>

                <div class="absolute inset-x-4 bottom-7 z-10 pr-16 text-white">
                  <div class="flex items-center gap-2.5">
                    ${avatarHtml(r.authorName, r.authorAvatar, 'sm')}
                    <span class="text-sm font-bold">${esc(r.authorName)}</span>
                    ${!r.isSample && (!state.user || state.user.uid !== r.ownerId) ? `<button data-action="toggle-follow" data-uid="${esc(r.ownerId)}" data-name="${esc(r.authorName)}" class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${isFollowing ? 'bg-white/25 text-white' : 'bg-white text-slate-900'}">${isFollowing ? 'Following' : 'Follow'}</button>` : ''}
                  </div>
                  <p class="mt-2 line-clamp-3 text-sm leading-snug text-white/95">${esc(r.caption)}</p>
                  <div class="mt-2.5 flex items-center gap-2">
                    <span class="inline-flex max-w-[75%] items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-[11px] backdrop-blur">
                      <span class="inline-block ${paused ? '' : 'animate-spin-slow'}">💿</span>
                      <span class="truncate">${esc(r.audioLabel || 'Original Audio')}</span>
                    </span>
                    <span data-reel-time class="text-[11px] font-semibold text-white/80">${fmtSec(elapsed)} / 0:15</span>
                  </div>
                </div>

                <div class="absolute inset-x-3 bottom-3 z-10 h-1 overflow-hidden rounded-full bg-white/30">
                  <div data-reel-progress class="h-full rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-400 transition-all duration-200" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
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
      <div class="flex h-[calc(100vh-150px)] min-h-[460px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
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

  // Profile tab
  const targetUid = state.viewedProfileUid || state.user?.uid;
  const prof = targetUid && state.user && targetUid === state.user.uid ? getCurrentProfile() : state.profiles.find((p) => p.uid === targetUid) || null;
  if (!prof) {
    return `<div class="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111827]"><h2 class="font-display text-xl font-bold">Create your Siki profile</h2><p class="mt-1 text-xs text-slate-500">Customize your cover banner, bio, avatar, share posts & reels.</p><button data-action="open-signin" class="mt-5 rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-600 px-6 py-2.5 text-sm font-bold text-white">Sign in with Google</button></div>`;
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
      ${showList.length === 0 ? `<div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#111827]">Nothing here yet.</div>` : state.profileSubTab === 'feed' || state.profileSubTab === 'saved' ? `<div class="space-y-4">${showList.map(renderPostCard).join('')}</div>` : `<div class="grid grid-cols-2 gap-1.5 sm:grid-cols-3">${showList.map((p) => `<div class="aspect-square overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800">${safeMedia(p.mediaUrl) ? `<img src="${esc(safeMedia(p.mediaUrl))}" class="h-full w-full object-cover" />` : `<div class="flex h-full w-full items-center justify-center p-4 text-center" style="background:${esc(safeGrad(p.bgGradient))}"><p class="line-clamp-4 font-display text-xs font-bold text-white">${esc(p.caption)}</p></div>`}</div>`).join('')}</div>`}
    </div>
  `;
}

function renderModals() {
  let html = '';

  if (state.storyViewerIdx !== null) {
    const stories = getAllStories();
    const s = stories[state.storyViewerIdx];
    if (s) {
      html += `
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm">
          <div class="relative flex h-[min(85vh,680px)] w-full max-w-sm flex-col overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
            <div class="absolute inset-x-3 top-3 z-20 flex gap-1">
              ${stories.map((_, i) => `<div class="h-1 flex-1 overflow-hidden rounded-full bg-white/30">${i < state.storyViewerIdx ? `<div class="h-full w-full bg-white"></div>` : i === state.storyViewerIdx ? `<div class="animate-story-progress h-full bg-white"></div>` : ''}</div>`).join('')}
            </div>
            <div class="absolute inset-x-4 top-7 z-20 flex items-center justify-between text-white">
              <div class="flex items-center gap-2">${avatarHtml(s.authorName, s.authorAvatar, 'sm')}<div><p class="text-sm font-semibold">${esc(s.authorName)}</p><p class="text-[11px] text-white/75">${esc(relTime(s.createdAt))}</p></div></div>
              <div class="flex gap-1.5">
                ${state.user && s.ownerId === state.user.uid && !s.isSample ? `<button data-action="delete-story" data-id="${esc(s.id)}" class="rounded-full bg-black/40 p-2 text-xs hover:bg-rose-600">🗑</button>` : ''}
                <button data-action="close-story" class="rounded-full bg-black/40 px-2.5 py-1.5 text-xs hover:bg-black/60">✕</button>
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

  if (state.composerOpen) {
    const liveGroups = getLiveGroups();
    html += `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div class="animate-fade-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
          <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2 class="font-display text-lg font-bold">Create on Siki</h2>
            <button data-action="close-composer" class="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">✕</button>
          </div>
          <div class="px-5 pt-4">
            <div class="grid grid-cols-4 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              ${[['post', 'Post'], ['reel', 'Reel'], ['story', 'Story'], ['group', 'Group']].map(([m, l]) => `<button data-action="composer-mode" data-mode="${m}" class="rounded-xl py-2 text-xs font-semibold ${state.composerMode === m ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white' : 'text-slate-500'}">${l}</button>`).join('')}
            </div>
          </div>
          <form data-form="composer" class="space-y-4 p-5">
            ${state.composerMode === 'group' ? `
              <input name="groupName" required maxlength="80" placeholder="Community Name" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              <select name="groupCategory" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                ${['Photography', 'Travel', 'Lifestyle', 'Tech', 'Food', 'Music', 'Fitness', 'Gaming'].map((c) => `<option value="${c}">${c}</option>`).join('')}
              </select>
              <textarea name="groupDesc" required maxlength="400" rows="3" placeholder="What is this community about?" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"></textarea>
            ` : `
              ${state.composerMode === 'post' ? `<div class="flex gap-2"><button type="button" data-action="post-style" data-style="photo" class="flex-1 rounded-xl border py-2 text-xs font-semibold ${state.composerPostStyle === 'photo' ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' : 'border-slate-200 dark:border-slate-700'}">🖼 Photo Post</button><button type="button" data-action="post-style" data-style="text" class="flex-1 rounded-xl border py-2 text-xs font-semibold ${state.composerPostStyle === 'text' ? 'border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300' : 'border-slate-200 dark:border-slate-700'}">✨ Status Card</button></div>` : ''}
              <textarea name="caption" rows="3" maxlength="${state.composerMode === 'story' ? 240 : 2200}" placeholder="What's on your mind? Add #hashtags..." class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"></textarea>
            `}
            ${(state.composerMode !== 'post' || state.composerPostStyle === 'photo') ? `
              <div class="space-y-2">
                <div class="flex flex-wrap gap-2">
                  <label class="cursor-pointer rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold hover:border-blue-500 dark:border-slate-700">📷 Upload Photo<input id="composer-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" /></label>
                  <input id="composer-url" type="url" placeholder="${state.composerMode === 'reel' ? 'Paste https:// .mp4/.webm video or image URL...' : 'Or paste https:// image URL...'}" class="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
                </div>
                ${state.composerMedia ? `<div class="relative overflow-hidden rounded-2xl"><img src="${esc(state.composerMedia)}" class="max-h-48 w-full object-cover" /><button type="button" data-action="clear-composer-media" class="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white">✕</button></div>` : ''}
              </div>
            ` : ''}
            <div class="flex flex-wrap gap-2">
              ${GRADIENT_PRESETS.map((g) => `<button type="button" data-action="pick-gradient" data-css="${esc(g.css)}" class="h-7 w-7 rounded-full ${state.composerGradient === g.css ? 'ring-2 ring-blue-500 ring-offset-2' : ''}" style="background:${g.css}" title="${g.label}"></button>`).join('')}
            </div>
            ${state.composerMode === 'reel' ? `<input name="audioLabel" maxlength="100" value="Original Audio" placeholder="Audio label" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" />` : ''}
            ${state.composerMode === 'post' || state.composerMode === 'reel' ? `
              <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input name="location" maxlength="80" placeholder="Add location (optional)" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
                ${state.composerMode === 'post' && liveGroups.length ? `<select name="groupId" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"><option value="">Main Feed</option>${liveGroups.map((g) => `<option value="${esc(g.id)}" ${state.composerGroupId === g.id ? 'selected' : ''}>Group: ${esc(g.name)}</option>`).join('')}</select>` : ''}
              </div>
            ` : ''}
            <div class="flex items-center justify-between pt-2">
              <button type="button" data-action="toggle-composer-public" class="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">${state.composerPublic ? '🌐 Public' : '🔒 Only me'}</button>
              <button type="submit" class="rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 px-5 py-2.5 text-sm font-bold text-white shadow-md">Publish</button>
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
          <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h3 class="font-display text-base font-bold">Edit Profile</h3>
            <button data-action="close-edit-profile" class="text-slate-400 hover:text-slate-700">✕</button>
          </div>
          <form data-form="edit-profile" class="space-y-3 p-5">
            <div class="flex items-center gap-3">
              ${avatarHtml(prof.displayName, state.editAvatar || prof.avatarUrl, 'lg')}
              <div class="flex flex-wrap gap-2">
                <label class="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">Avatar<input id="edit-avatar-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" /></label>
                <label class="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">Cover Banner<input id="edit-cover-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" /></label>
              </div>
            </div>
            <input name="displayName" value="${esc(prof.displayName)}" required maxlength="80" placeholder="Display Name" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <input name="username" value="${esc(prof.username)}" required maxlength="40" placeholder="Username" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <textarea name="bio" maxlength="280" rows="3" placeholder="Bio" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white">${esc(prof.bio || '')}</textarea>
            <input name="location" value="${esc(prof.location || '')}" maxlength="80" placeholder="City / Location" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <input name="website" value="${esc(prof.website || '')}" maxlength="160" placeholder="https://your-site.com" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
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
          <div class="flex items-center justify-between px-4 py-3">
            <div class="flex items-center gap-2">${avatarHtml(p.authorName, p.authorAvatar, 'sm')}<div><p class="text-sm font-bold">${esc(p.authorName)}</p><p class="text-xs text-slate-500">@${esc(p.authorUsername)}</p></div></div>
            <button data-action="close-explore-modal" class="text-slate-400">✕</button>
          </div>
          ${safeMedia(p.mediaUrl) ? `<img src="${esc(safeMedia(p.mediaUrl))}" class="max-h-[420px] w-full object-cover" />` : `<div class="flex min-h-[200px] items-center justify-center p-8 text-center" style="background:${esc(safeGrad(p.bgGradient))}"><p class="font-display text-xl font-bold text-white">${esc(p.caption)}</p></div>`}
          <div class="p-4 text-sm">${safeMedia(p.mediaUrl) ? `<p>${esc(p.caption)}</p>` : ''}<p class="mt-2 text-xs text-slate-500">${reactionsFor(p.id).length} reactions · ${commentsFor(p.id).length} comments</p></div>
        </div>
      </div>
    `;
  }

  if (state.reelCommentPostId) {
    const rp = getAllPosts().find((x) => x.id === state.reelCommentPostId);
    if (rp) {
      const rcs = commentsFor(rp.id);
      html += `
        <div data-action="close-reel-comments" class="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-3 sm:items-center backdrop-blur-sm">
          <div class="flex max-h-[75vh] w-full max-w-md flex-col rounded-3xl bg-white shadow-2xl dark:bg-[#111827]" onclick="event.stopPropagation()">
            <div class="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <h3 class="text-sm font-bold">Reel Comments (${rcs.length})</h3>
              <button data-action="close-reel-comments" class="rounded-full px-2 py-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">✕</button>
            </div>
            <div class="flex-1 space-y-3 overflow-y-auto p-4">
              ${rcs.length === 0 ? `<p class="py-8 text-center text-xs text-slate-500">No comments yet. Be the first!</p>` : rcs.map((c) => `
                <div class="flex items-start gap-2.5">
                  ${avatarHtml(c.authorName, c.authorAvatar, 'xs')}
                  <div class="min-w-0 flex-1 rounded-2xl bg-slate-100 px-3 py-2 text-xs dark:bg-slate-800">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold">${esc(c.authorName)}</span>
                      <span class="text-[10px] text-slate-400">${esc(relTime(c.createdAt))}</span>
                    </div>
                    <p class="mt-0.5 text-slate-700 dark:text-slate-300">${esc(c.text)}</p>
                  </div>
                </div>
              `).join('')}
            </div>
            <form data-form="comment" data-id="${esc(rp.id)}" class="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
              <input name="text" type="text" maxlength="1000" placeholder="Add a comment..." class="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              <button type="submit" class="rounded-full bg-gradient-to-tr from-pink-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white">Send</button>
            </form>
          </div>
        </div>
      `;
    }
  }

  if (state.signInOpen) {
    const isAndroidWv = /; wv\)/i.test(navigator.userAgent || '');
    html += `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div class="relative w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
          <button data-action="close-signin" class="absolute right-4 top-4 text-slate-400 hover:text-slate-700">✕</button>
          <img src="/assets/siki-icon.jpg" alt="Siki" class="mx-auto h-16 w-16 rounded-2xl object-cover shadow-lg ring-2 ring-indigo-500/30" />
          <h2 class="mt-4 font-display text-xl font-extrabold">Join Siki</h2>
          <p class="mt-1.5 text-xs leading-relaxed text-slate-500">Sign in with Google to share posts, stories & reels, react, comment, follow friends, join groups, and chat live.</p>
          <button data-action="google-signin" class="mt-5 w-full rounded-2xl bg-slate-900 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-900">Sign in with Google</button>
          ${(state.showBrowserLink || isAndroidWv) ? `<a href="${esc(normalizeLocalhostUrl())}" target="_blank" rel="noopener noreferrer" class="mt-3 inline-block text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">Open Siki in Chrome to Sign In ↗</a>` : ''}
          ${state.authError ? `<p class="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">${esc(state.authError)}</p>` : ''}
        </div>
      </div>
    `;
  }

  if (state.toast) {
    html += `<div class="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xl lg:bottom-6 dark:bg-white dark:text-slate-900">${esc(state.toast)}</div>`;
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
    ['explore', '🧭', 'Explore'],
    ['reels', '🎬', 'Reels'],
    ['communities', '👥', 'Groups'],
    ['friends', '🤝', 'Friends'],
    ['messages', '💬', 'Messages'],
    ['notifications', '🔔', 'Activity', unread],
    ['profile', '👤', 'Profile'],
  ];

  const root = document.getElementById('app');
  if (!root) return;
  root.innerHTML = `
    <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <header class="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-[#0f1623]/90">
        <button data-action="nav" data-tab="feed" class="flex items-center gap-2">
          <img src="/assets/siki-icon.jpg" alt="Siki" class="h-8 w-8 rounded-xl object-cover shadow-sm ring-1 ring-slate-200 dark:ring-slate-700" />
          <span class="font-display text-lg font-extrabold bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">Siki</span>
        </button>
        <div class="flex items-center gap-1.5">
          <button data-action="toggle-theme" class="rounded-full p-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">${state.darkMode ? '☀️' : '🌙'}</button>
          <button data-action="nav" data-tab="notifications" class="relative rounded-full p-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">🔔${unread ? `<span class="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500"></span>` : ''}</button>
          <button data-action="nav" data-tab="messages" class="rounded-full p-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">💬</button>
        </div>
      </header>

      <div class="mx-auto flex max-w-[1380px] gap-6 px-3 pb-24 pt-4 sm:px-6 lg:pb-10 lg:pt-6">
        <aside class="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col justify-between lg:flex">
          <div class="space-y-6">
            <button data-action="nav" data-tab="feed" class="flex items-center gap-2.5 px-3">
              <img src="/assets/siki-icon.jpg" alt="Siki" class="h-10 w-10 rounded-2xl object-cover shadow-md ring-1 ring-slate-200 dark:ring-slate-700" />
              <div class="text-left">
                <p class="font-display text-xl font-extrabold leading-none bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">Siki</p>
                <p class="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Feed · Reels · Groups</p>
              </div>
            </button>
            <nav class="space-y-1">
              ${nav.map(([id, icon, label, badge]) => `<button data-action="nav" data-tab="${id}" class="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${state.activeTab === id ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white' : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800/60'}"><span class="flex items-center gap-3"><span>${icon}</span>${label}</span>${badge ? `<span class="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">${badge}</span>` : ''}</button>`).join('')}
            </nav>
            <button data-action="open-composer" data-mode="post" class="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 py-3 text-sm font-bold text-white shadow-lg hover:brightness-110">+ Create Post</button>
          </div>
          <div class="space-y-3">
            <button data-action="toggle-theme" class="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold dark:border-slate-800 dark:bg-[#111827]"><span>${state.darkMode ? '☀️ Light mode' : '🌙 Dark mode'}</span><span class="text-[10px] text-slate-400">${state.darkMode ? 'ON' : 'OFF'}</span></button>
            ${state.authReady ? (me ? `<button data-action="open-profile" data-uid="${esc(me.uid)}" class="flex w-full items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-2.5 text-left dark:border-slate-800 dark:bg-[#111827]">${avatarHtml(me.displayName, me.avatarUrl, 'sm')}<div class="min-w-0 flex-1"><p class="truncate text-xs font-bold">${esc(me.displayName)}</p><p class="truncate text-[11px] text-slate-500">@${esc(me.username)}</p></div></button>` : `<button data-action="open-signin" class="w-full rounded-2xl border border-blue-200 bg-blue-50 py-2.5 text-xs font-bold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">Sign in with Google</button>`) : ''}
          </div>
        </aside>

        <main class="mx-auto w-full min-w-0 max-w-[660px] flex-1">${renderMainContent()}</main>

        <aside class="sticky top-6 hidden h-fit w-72 shrink-0 space-y-4 xl:block">
          <section class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <h3 class="font-display text-sm font-bold">Trending Topics</h3>
            <div class="mt-3 flex flex-wrap gap-1.5">${TRENDING_TAGS.map((t) => `<button data-action="tag-search" data-tag="${t}" class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-blue-100 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300">#${t}</button>`).join('')}</div>
          </section>
          <section class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <div class="flex items-center justify-between"><h3 class="font-display text-sm font-bold">People to Follow</h3><button data-action="nav" data-tab="friends" class="text-xs font-semibold text-blue-600 hover:underline">See all</button></div>
            ${suggested.length === 0 ? `<p class="mt-3 text-xs text-slate-500">New creators who join will appear here.</p>` : `<div class="mt-3 space-y-3">${suggested.map((p) => `<div class="flex items-center gap-2.5"><button data-action="open-profile" data-uid="${esc(p.uid)}" class="flex min-w-0 flex-1 items-center gap-2 text-left">${avatarHtml(p.displayName, p.avatarUrl, 'sm')}<div class="min-w-0"><p class="truncate text-xs font-bold">${esc(p.displayName)}</p><p class="truncate text-[11px] text-slate-500">@${esc(p.username)}</p></div></button><button data-action="toggle-follow" data-uid="${esc(p.uid)}" data-name="${esc(p.displayName)}" class="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">Follow</button></div>`).join('')}</div>`}
          </section>
        </aside>
      </div>

      <nav class="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-[#0f1623]/95">
        <button data-action="nav" data-tab="feed" class="flex flex-col items-center gap-0.5 px-3 py-1 text-xs ${state.activeTab === 'feed' ? 'text-blue-600' : 'text-slate-500'}"><span class="text-lg">🏠</span><span class="text-[10px] font-semibold">Home</span></button>
        <button data-action="nav" data-tab="explore" class="flex flex-col items-center gap-0.5 px-3 py-1 text-xs ${state.activeTab === 'explore' ? 'text-blue-600' : 'text-slate-500'}"><span class="text-lg">🧭</span><span class="text-[10px] font-semibold">Explore</span></button>
        <button data-action="open-composer" data-mode="post" class="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-fuchsia-600 text-xl font-bold text-white shadow-md">+</button>
        <button data-action="nav" data-tab="reels" class="flex flex-col items-center gap-0.5 px-3 py-1 text-xs ${state.activeTab === 'reels' ? 'text-blue-600' : 'text-slate-500'}"><span class="text-lg">🎬</span><span class="text-[10px] font-semibold">Reels</span></button>
        <button data-action="nav" data-tab="profile" class="flex flex-col items-center gap-0.5 px-3 py-1 text-xs ${state.activeTab === 'profile' ? 'text-blue-600' : 'text-slate-500'}"><span class="text-lg">👤</span><span class="text-[10px] font-semibold">Profile</span></button>
      </nav>
    </div>
    ${renderModals()}
  `;

  // Bind dynamic file & search listeners
  const es = document.getElementById('explore-search');
  if (es) {
    es.addEventListener('input', (e) => {
      state.exploreQuery = e.target.value;
      render();
      const ref = document.getElementById('explore-search');
      if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
    });
  }
  const cf = document.getElementById('composer-file');
  if (cf) {
    cf.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        state.composerMedia = await compressImage(f, 900, 440000);
        render();
      } catch (err) { toast(err.message); }
    });
  }
  const ea = document.getElementById('edit-avatar-file');
  if (ea) {
    ea.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try { state.editAvatar = await compressImage(f, 280, 140000); render(); } catch (err) { toast(err.message); }
    });
  }
  const ec = document.getElementById('edit-cover-file');
  if (ec) {
    ec.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try { state.editCover = await compressImage(f, 920, 440000); render(); } catch (err) { toast(err.message); }
    });
  }
}

let lastTap = 0;
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const act = btn.dataset.action;
  if (!act) return;
  if (act === 'delete-notif') e.stopPropagation();

  if (act === 'nav') {
    if (btn.dataset.tab === 'profile') state.viewedProfileUid = state.user?.uid || null;
    state.activeTab = btn.dataset.tab;
    if (state.activeTab !== 'reels') stopAmbientMusic();
    else if (!state.reelMuted) startAmbientMusic();
    render();
  } else if (act === 'reel-tap') {
    const id = btn.dataset.id;
    const now = Date.now();
    if (now - lastTap < 300) {
      lastTap = 0;
      state.pausedReels.delete(id);
      state.reelBurstId = id;
      const p = getAllPosts().find((x) => x.id === id);
      if (p) void reactToPost(p, 'love');
      window.setTimeout(() => {
        if (state.reelBurstId === id) {
          state.reelBurstId = null;
          render();
        }
      }, 900);
      render();
    } else {
      lastTap = now;
      if (state.pausedReels.has(id)) {
        state.pausedReels.delete(id);
        if (!state.reelMuted) startAmbientMusic();
      } else {
        state.pausedReels.add(id);
        stopAmbientMusic();
      }
      render();
    }
  } else if (act === 'reel-toggle-mute') {
    state.reelMuted = !state.reelMuted;
    if (state.reelMuted) stopAmbientMusic();
    else startAmbientMusic();
    render();
  } else if (act === 'open-reel-comments') {
    state.reelCommentPostId = btn.dataset.id;
    render();
  } else if (act === 'close-reel-comments') {
    state.reelCommentPostId = null;
    render();
  } else if (act === 'toggle-theme') {
    state.darkMode = !state.darkMode;
    applyTheme();
    render();
  } else if (act === 'open-signin') {
    state.authError = '';
    state.showBrowserLink = window.self !== window.top;
    state.signInOpen = true;
    render();
  } else if (act === 'close-signin') {
    state.signInOpen = false;
    render();
  } else if (act === 'google-signin') {
    await doGoogleSignIn();
  } else if (act === 'signout') {
    await signOut(auth);
    toast('Signed out.');
  } else if (act === 'seed-starter') {
    await seedStarter();
  } else if (act === 'open-composer') {
    if (!ensureSignedIn()) return;
    state.composerMode = btn.dataset.mode || 'post';
    state.composerGroupId = btn.dataset.gid || '';
    state.composerMedia = '';
    state.composerOpen = true;
    render();
  } else if (act === 'close-composer') {
    state.composerOpen = false;
    render();
  } else if (act === 'composer-mode') {
    state.composerMode = btn.dataset.mode;
    render();
  } else if (act === 'post-style') {
    state.composerPostStyle = btn.dataset.style;
    render();
  } else if (act === 'pick-gradient') {
    state.composerGradient = btn.dataset.css;
    render();
  } else if (act === 'clear-composer-media') {
    state.composerMedia = '';
    render();
  } else if (act === 'toggle-composer-public') {
    state.composerPublic = !state.composerPublic;
    render();
  } else if (act === 'toggle-picker') {
    state.openPickerPostId = state.openPickerPostId === btn.dataset.id ? null : btn.dataset.id;
    render();
  } else if (act === 'pick-react') {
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
    await deleteDoc(doc(db, 'comments', btn.dataset.id));
  } else if (act === 'delete-post') {
    await deleteDoc(doc(db, 'posts', btn.dataset.id));
    toast('Post deleted.');
  } else if (act === 'bookmark-post') {
    const p = getAllPosts().find((x) => x.id === btn.dataset.id);
    if (p) await toggleBookmark(p);
  } else if (act === 'share-post') {
    const url = `${window.location.origin}/?post=${encodeURIComponent(btn.dataset.id)}`;
    navigator.clipboard?.writeText(url);
    toast('Post link copied!');
  } else if (act === 'tag-search') {
    state.exploreQuery = `#${btn.dataset.tag}`;
    state.activeTab = 'explore';
    render();
  } else if (act === 'open-explore-post') {
    state.exploreModalPost = getAllPosts().find((x) => x.id === btn.dataset.id) || null;
    render();
  } else if (act === 'close-explore-modal') {
    state.exploreModalPost = null;
    render();
  } else if (act === 'group-cat') {
    state.groupCategory = btn.dataset.cat;
    render();
  } else if (act === 'join-group') {
    const g = getAllGroups().find((x) => x.id === btn.dataset.id);
    if (g) await toggleJoinGroup(g);
  } else if (act === 'friends-filter') {
    state.friendsFilter = btn.dataset.filter;
    render();
  } else if (act === 'toggle-follow') {
    await toggleFollow(btn.dataset.uid, btn.dataset.name);
  } else if (act === 'open-profile') {
    state.viewedProfileUid = btn.dataset.uid;
    state.activeTab = 'profile';
    render();
  } else if (act === 'profile-subtab') {
    state.profileSubTab = btn.dataset.tab;
    render();
  } else if (act === 'start-chat' || act === 'select-chat') {
    state.activeChatUid = btn.dataset.uid;
    state.activeTab = 'messages';
    render();
  } else if (act === 'read-notif') {
    await updateDoc(doc(db, 'notifications', btn.dataset.id), { read: true });
  } else if (act === 'mark-all-read') {
    for (const n of state.notifications.filter((x) => !x.read)) {
      await updateDoc(doc(db, 'notifications', n.id), { read: true });
    }
    toast('All caught up!');
  } else if (act === 'delete-notif') {
    await deleteDoc(doc(db, 'notifications', btn.dataset.id));
  } else if (act === 'view-story') {
    state.storyViewerIdx = Number(btn.dataset.idx);
    window.clearTimeout(state.storyTimer);
    state.storyTimer = window.setTimeout(() => {
      if (state.storyViewerIdx !== null && state.storyViewerIdx + 1 < getAllStories().length) {
        state.storyViewerIdx++;
      } else state.storyViewerIdx = null;
      render();
    }, 6000);
    render();
  } else if (act === 'close-story') {
    window.clearTimeout(state.storyTimer);
    state.storyViewerIdx = null;
    render();
  } else if (act === 'prev-story') {
    state.storyViewerIdx = Math.max(0, state.storyViewerIdx - 1);
    render();
  } else if (act === 'next-story') {
    state.storyViewerIdx = state.storyViewerIdx + 1 < getAllStories().length ? state.storyViewerIdx + 1 : null;
    render();
  } else if (act === 'delete-story') {
    await deleteDoc(doc(db, 'stories', btn.dataset.id));
    state.storyViewerIdx = null;
    toast('Story deleted.');
  } else if (act === 'open-edit-profile') {
    const p = getCurrentProfile();
    state.editAvatar = p?.avatarUrl || '';
    state.editCover = p?.coverUrl || '';
    state.editProfileOpen = true;
    render();
  } else if (act === 'close-edit-profile') {
    state.editProfileOpen = false;
    render();
  }
});

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  const fd = new FormData(form);

  if (kind === 'comment') {
    const p = getAllPosts().find((x) => x.id === form.dataset.id);
    if (p) await addComment(p, String(fd.get('text') || ''));
    form.reset();
  } else if (kind === 'message') {
    const recipient = state.profiles.find((p) => p.uid === state.activeChatUid);
    if (recipient) await sendMessage(recipient, String(fd.get('text') || ''));
    form.reset();
  } else if (kind === 'story-reply') {
    const txt = String(fd.get('text') || '').trim();
    if (txt) {
      await emitNotif(form.dataset.owner, 'story_reply', `replied to your story: "${txt}"`, form.dataset.id);
      toast('Story reply sent!');
      form.reset();
    }
  } else if (kind === 'composer') {
    const u = ensureSignedIn();
    const me = getCurrentProfile();
    if (!u || !me) return;
    const now = new Date().toISOString();
    const urlInput = document.getElementById('composer-url')?.value?.trim() || '';
    const media = state.composerMedia || (isSafeHttps(urlInput) ? urlInput : '');
    try {
      if (state.composerMode === 'group') {
        const name = String(fd.get('groupName') || '').trim();
        const desc = String(fd.get('groupDesc') || '').trim();
        const cat = String(fd.get('groupCategory') || 'Lifestyle');
        if (!name || !desc) { toast('Enter group name and description.'); return; }
        const ref = await addDoc(collection(db, 'groups'), {
          ownerId: u.uid,
          name: name.slice(0, 80),
          description: desc.slice(0, 400),
          category: cat,
          coverUrl: media,
          bgGradient: media ? '' : state.composerGradient,
          isPublic: state.composerPublic,
          createdAt: now,
        });
        await setDoc(doc(db, 'groupMembers', `${ref.id}_${u.uid}`), {
          groupId: ref.id,
          groupOwnerId: u.uid,
          groupIsPublic: state.composerPublic,
          ownerId: u.uid,
          memberName: me.displayName,
          memberAvatar: safeAvatarRef(me.avatarUrl),
          createdAt: now,
        });
        state.activeTab = 'communities';
        toast(`Group "${name}" created!`);
      } else if (state.composerMode === 'story') {
        const caption = String(fd.get('caption') || '').trim();
        if (!caption && !media) { toast('Add a photo or caption.'); return; }
        await addDoc(collection(db, 'stories'), {
          ownerId: u.uid,
          authorName: me.displayName,
          authorUsername: me.username,
          authorAvatar: me.avatarUrl || '',
          caption: caption.slice(0, 240),
          mediaUrl: media,
          bgGradient: media ? '' : state.composerGradient,
          isPublic: state.composerPublic,
          expiresAt: new Date(Date.now() + 86400 * 1000).toISOString(),
          createdAt: now,
        });
        toast('Story shared!');
      } else {
        const caption = String(fd.get('caption') || '').trim();
        if (!caption) { toast('Write a caption first.'); return; }
        const gid = String(fd.get('groupId') || '');
        const grp = gid ? getLiveGroups().find((g) => g.id === gid) : null;
        const type = state.composerMode === 'reel' ? 'reel' : (state.composerPostStyle === 'text' || !media ? 'text' : 'photo');
        const isPub = grp && !grp.isPublic ? false : state.composerPublic;
        await addDoc(collection(db, 'posts'), {
          ownerId: u.uid,
          authorName: me.displayName,
          authorUsername: me.username,
          authorAvatar: me.avatarUrl || '',
          type,
          caption: caption.slice(0, 2200),
          mediaUrl: type === 'text' ? '' : (media || (type === 'reel' ? '/assets/coast.jpg' : '')),
          bgGradient: type === 'text' ? state.composerGradient : '',
          audioLabel: type === 'reel' ? String(fd.get('audioLabel') || 'Original Audio').slice(0, 100) : '',
          location: String(fd.get('location') || '').slice(0, 80),
          tags: extractTags(caption),
          groupId: grp ? grp.id : '',
          groupName: grp ? grp.name : '',
          isPublic: isPub,
          createdAt: now,
          updatedAt: now,
        });
        state.activeTab = type === 'reel' ? 'reels' : 'feed';
        toast(type === 'reel' ? 'Reel published!' : 'Post shared!');
      }
      state.composerOpen = false;
      state.composerMedia = '';
      render();
    } catch (err) {
      toast(err.message || 'Publish failed.');
    }
  } else if (kind === 'edit-profile') {
    const u = ensureSignedIn();
    if (!u) return;
    try {
      const updates = {
        displayName: String(fd.get('displayName') || '').trim().slice(0, 80),
        username: String(fd.get('username') || '').trim().toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 40),
        bio: String(fd.get('bio') || '').trim().slice(0, 280),
        location: String(fd.get('location') || '').trim().slice(0, 80),
        website: String(fd.get('website') || '').trim().slice(0, 160),
        avatarUrl: state.editAvatar || '',
        coverUrl: state.editCover || '',
        updatedAt: new Date().toISOString(),
      };
      await updateDoc(doc(db, 'profiles', u.uid), updates);
      state.editProfileOpen = false;
      toast('Profile saved!');
      render();
    } catch (err) {
      toast(err.message || 'Could not update profile.');
    }
  }
});

render();
