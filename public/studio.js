// Siki Studio Module: Story Camera, Reel Camera, Templates Browser & Editor/Publish Screen

export const AUDIO_TRACKS = [
  {
    id: 'shadow-bass',
    title: 'Shadow Bass King',
    artist: 'Siki Beats',
    mood: 'Bass',
    emoji: '🎧',
    cover: '/assets/neon.jpg',
    chords: [[130.81, 196.0, 261.63], [146.83, 220.0, 293.66], [110.0, 164.81, 220.0], [123.47, 185.0, 246.94]],
    wave: 'triangle',
    tempo: 950,
  },
  {
    id: 'coastal-drift',
    title: 'Coastal Drift',
    artist: 'Original Audio',
    mood: 'Chill',
    emoji: '🌊',
    cover: '/assets/coast.jpg',
    chords: [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]],
    wave: 'sine',
    tempo: 1700,
  },
  {
    id: 'golden-hour',
    title: 'Golden Hour Vibes',
    artist: 'Siki Originals',
    mood: 'Acoustic',
    emoji: '☕',
    cover: '/assets/cafe.jpg',
    chords: [[293.66, 369.99, 440.0], [246.94, 293.66, 369.99], [196.0, 246.94, 293.66], [220.0, 277.18, 329.63]],
    wave: 'sine',
    tempo: 1400,
  },
  {
    id: 'abhi-kuch',
    title: 'Evening Echoes',
    artist: 'Soft Lo-Fi',
    mood: 'Romantic',
    emoji: '✨',
    cover: '/assets/siki-icon.jpg',
    chords: [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [261.63, 329.63, 392.0], [196.0, 246.94, 329.63]],
    wave: 'sine',
    tempo: 1950,
  },
  {
    id: 'midnight-pulse',
    title: 'Midnight Pulse',
    artist: 'Synth Wave',
    mood: 'Night',
    emoji: '🌃',
    cover: '/assets/neon.jpg',
    chords: [[164.81, 246.94, 329.63], [196.0, 293.66, 392.0], [146.83, 220.0, 293.66], [130.81, 196.0, 261.63]],
    wave: 'sawtooth',
    tempo: 1100,
  },
];

export const STUDIO_EFFECTS = [
  { id: 'normal', label: 'Normal', css: 'none', icon: '○' },
  { id: 'vivid', label: 'Vivid', css: 'contrast(1.15) saturate(1.35)', icon: '🔥' },
  { id: 'warm', label: 'Warm', css: 'sepia(0.28) saturate(1.25) brightness(1.06)', icon: '☀️' },
  { id: 'cool', label: 'Cool', css: 'hue-rotate(15deg) saturate(1.12) brightness(1.04)', icon: '❄️' },
  { id: 'cinema', label: 'Cinema', css: 'contrast(1.22) brightness(0.92) saturate(0.9)', icon: '🎬' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.18)', icon: '◐' },
  { id: 'dreamy', label: 'Dreamy', css: 'brightness(1.1) saturate(1.18) contrast(0.94)', icon: '✨' },
];

export const STUDIO_STICKERS = [
  '❤️', '🔥', '✨', '😍', '😂', '🎉', '👑', '💯', '🦋', '🌟',
  'VIBES', '2026', 'NEW', 'LIVE', 'MOOD', 'LOVE',
];

export const GREEN_SCREEN_BGS = [
  { id: 'none', label: 'Off', css: '' },
  { id: 'neon', label: 'Neon', css: 'linear-gradient(135deg, #4f46e5 0%, #ec4899 60%, #f97316 100%)' },
  { id: 'ocean', label: 'Ocean', css: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 55%, #1e1b4b 100%)' },
  { id: 'emerald', label: 'Forest', css: 'linear-gradient(135deg, #10b981 0%, #047857 55%, #064e3b 100%)' },
  { id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg, #fb7185 0%, #f59e0b 65%, #7c3aed 100%)' },
];

export const TEMPLATES = [
  {
    id: 'recap-2026',
    title: 'favorites of 2026',
    subtitle: 'moments',
    author: 'siki.originals',
    category: 'Recap',
    cover: '/assets/cafe.jpg',
    audioId: 'golden-hour',
    overlayText: 'favorites of 2026 ✨',
    gradient: 'linear-gradient(135deg, #f97316 0%, #ec4899 55%, #6366f1 100%)',
    sticker: '2026',
    featured: true,
  },
  {
    id: 'thankful-year',
    title: 'Super thankful',
    subtitle: 'year recap',
    author: 'siki.creators',
    category: 'Recap',
    cover: '/assets/coast.jpg',
    audioId: 'coastal-drift',
    overlayText: 'Super thankful for every moment this year ❤️',
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 55%, #4f46e5 100%)',
    sticker: '❤️',
    featured: true,
  },
  {
    id: 'night-dump',
    title: 'Night out dump',
    subtitle: 'reels',
    author: 'zoyanights',
    category: 'Trending',
    cover: '/assets/neon.jpg',
    audioId: 'shadow-bass',
    overlayText: 'After rain city lights 🌃',
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #9333ea 60%, #ec4899 100%)',
    sticker: '🔥',
    featured: false,
  },
  {
    id: 'weekend-vibes',
    title: 'Weekend dump',
    subtitle: 'story',
    author: 'aaravcaptures',
    category: 'Trending',
    cover: '/assets/cafe.jpg',
    audioId: 'abhi-kuch',
    overlayText: 'Weekend well spent ☕✨',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
    sticker: 'VIBES',
    featured: false,
  },
  {
    id: 'best-friends',
    title: 'Day with squad',
    subtitle: 'collage',
    author: 'kabir.frames',
    category: 'Friends',
    cover: '/assets/siki-icon.jpg',
    audioId: 'midnight-pulse',
    overlayText: 'Good people, best memories 👑',
    gradient: 'linear-gradient(135deg, #db2777 0%, #7c3aed 100%)',
    sticker: '👑',
    featured: false,
  },
  {
    id: 'road-trip',
    title: 'Coastal escape',
    subtitle: 'travel',
    author: 'meera.wanders',
    category: 'Travel',
    cover: '/assets/coast.jpg',
    audioId: 'coastal-drift',
    overlayText: 'Next stop: everywhere 🌊',
    gradient: 'linear-gradient(135deg, #10b981 0%, #0284c7 100%)',
    sticker: '🦋',
    featured: false,
  },
];

let studioAudioCtx = null;
let studioAudioTimer = null;

export function stopTrackPreview() {
  if (studioAudioTimer) {
    window.clearInterval(studioAudioTimer);
    studioAudioTimer = null;
  }
}

export function playTrackPreview(track) {
  stopTrackPreview();
  if (!track) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!studioAudioCtx) studioAudioCtx = new AC();
    if (studioAudioCtx.state === 'suspended') void studioAudioCtx.resume();
    let idx = 0;
    const tick = () => {
      try {
        const now = studioAudioCtx.currentTime;
        const chord = track.chords[idx % track.chords.length];
        idx++;
        for (const freq of chord) {
          const osc = studioAudioCtx.createOscillator();
          const gain = studioAudioCtx.createGain();
          osc.type = track.wave || 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(track.wave === 'sawtooth' ? 0.014 : 0.028, now + 0.12);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + (track.tempo / 1000) * 0.95);
          osc.connect(gain);
          gain.connect(studioAudioCtx.destination);
          osc.start(now);
          osc.stop(now + track.tempo / 1000);
        }
      } catch (_) {}
    };
    tick();
    studioAudioTimer = window.setInterval(tick, track.tempo || 1500);
  } catch (_) {}
}

export async function bakeStudioImage({
  mediaUrl,
  layoutImages = [],
  bgGradient = 'linear-gradient(135deg, #f97316 0%, #ec4899 55%, #8b5cf6 100%)',
  filterCss = 'none',
  touchUp = false,
  frameOn = false,
  overlayText = '',
  stickers = [],
  isLayout = false,
}) {
  const W = 720;
  const H = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Parse up to 2-3 hex colors from gradient
  const hexes = String(bgGradient).match(/#[0-9a-fA-F]{6}/g) || ['#4f46e5', '#ec4899'];
  const grad = ctx.createLinearGradient(0, 0, W, H);
  if (hexes.length >= 3) {
    grad.addColorStop(0, hexes[0]);
    grad.addColorStop(0.55, hexes[1]);
    grad.addColorStop(1, hexes[2]);
  } else {
    grad.addColorStop(0, hexes[0]);
    grad.addColorStop(1, hexes[1] || hexes[0]);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const loadImg = (src) =>
    new Promise((resolve) => {
      if (!src) return resolve(null);
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });

  const drawCover = (im, x, y, w, h) => {
    const ir = im.width / im.height;
    const tr = w / h;
    let sx = 0, sy = 0, sw = im.width, sh = im.height;
    if (ir > tr) {
      sw = im.height * tr;
      sx = (im.width - sw) / 2;
    } else {
      sh = im.width / tr;
      sy = (im.height - sh) / 2;
    }
    ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h);
  };

  const fullFilter = [
    filterCss && filterCss !== 'none' ? filterCss : '',
    touchUp ? 'brightness(1.07) contrast(0.95) saturate(1.08)' : '',
  ].filter(Boolean).join(' ') || 'none';

  ctx.save();
  ctx.filter = fullFilter;

  if (isLayout && layoutImages.length >= 2) {
    const imgs = await Promise.all(layoutImages.slice(0, 4).map(loadImg));
    const validImgs = imgs.filter(Boolean);
    if (validImgs.length === 1) {
      drawCover(validImgs[0], 0, 0, W, H);
    } else if (validImgs.length === 2) {
      drawCover(validImgs[0], 0, 0, W, H / 2 - 4);
      drawCover(validImgs[1], 0, H / 2 + 4, W, H / 2 - 4);
    } else if (validImgs.length >= 3) {
      const cells = [
        [0, 0, W / 2 - 3, H / 2 - 3],
        [W / 2 + 3, 0, W / 2 - 3, H / 2 - 3],
        [0, H / 2 + 3, W / 2 - 3, H / 2 - 3],
        [W / 2 + 3, H / 2 + 3, W / 2 - 3, H / 2 - 3],
      ];
      validImgs.slice(0, 4).forEach((im, i) => {
        const [x, y, cw, ch] = cells[i];
        drawCover(im, x, y, cw, ch);
      });
    }
  } else if (mediaUrl) {
    const im = await loadImg(mediaUrl);
    if (im) drawCover(im, 0, 0, W, H);
  }
  ctx.restore();

  if (touchUp) {
    const glow = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, W * 0.85);
    glow.addColorStop(0, 'rgba(255,240,245,0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  if (frameOn) {
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, W - 48, H - 48);
  }

  if (overlayText) {
    ctx.save();
    const raw = String(overlayText).trim().slice(0, 120);
    ctx.font = 'bold 40px "Plus Jakarta Sans", Inter, sans-serif';
    const maxW = W - 128;
    const words = raw.split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (lines.length === 2) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < 3) lines.push(cur);
    const boxH = Math.max(108, lines.length * 52 + 44);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(48, H * 0.42 - boxH / 2, W - 96, boxH);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startY = H * 0.42 - ((lines.length - 1) * 52) / 2;
    lines.forEach((line, i) => ctx.fillText(line, W / 2, startY + i * 52, maxW));
    ctx.restore();
  }

  const drawRoundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  if (stickers.length > 0) {
    stickers.forEach((st, idx) => {
      ctx.save();
      const x = W * (0.24 + ((idx * 0.27) % 0.56));
      const y = H * (0.22 + ((idx * 0.19) % 0.46));
      if (/^[A-Z0-9]+$/.test(st)) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        drawRoundRect(x - 86, y - 34, 172, 68, 22);
        ctx.fill();
        ctx.fillStyle = '#111827';
        ctx.font = '800 34px "Plus Jakarta Sans", Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st, x, y);
      } else {
        ctx.font = '96px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st, x, y);
      }
      ctx.restore();
    });
  }

  let q = 0.7;
  let out = canvas.toDataURL('image/jpeg', q);
  while (out.length > 420000 && q > 0.32) {
    q -= 0.08;
    out = canvas.toDataURL('image/jpeg', q);
  }
  return out;
}

export function loadSavedTemplateIds() {
  try {
    return new Set(JSON.parse(window.localStorage.getItem('siki-saved-templates') || '[]'));
  } catch {
    return new Set();
  }
}

export function persistSavedTemplateIds(set) {
  try {
    window.localStorage.setItem('siki-saved-templates', JSON.stringify(Array.from(set)));
  } catch {}
}
