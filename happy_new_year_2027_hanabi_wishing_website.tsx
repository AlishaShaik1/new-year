import React, { useState, useEffect, useRef, useCallback } from 'react';

const SHORELINE_RATIO = 0.76;

// ============================================================================
// REACT 18-SAFE INLINE SVG ICON COMPONENTS (NO EXTERNAL ICON MISMATCHES)
// ============================================================================
const IconBase = ({ children, className = 'w-4 h-4' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Volume2 = ({ className }) => (
  <IconBase className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </IconBase>
);

const VolumeX = ({ className }) => (
  <IconBase className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="22" y1="9" x2="16" y2="15" />
    <line x1="16" y1="9" x2="22" y2="15" />
  </IconBase>
);

const RotateCcw = ({ className }) => (
  <IconBase className={className}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </IconBase>
);

const Mail = ({ className }) => (
  <IconBase className={className}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </IconBase>
);

const Sparkles = ({ className }) => (
  <IconBase className={className}>
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    <path d="M20 3v4" />
    <path d="M22 5h-4" />
    <path d="M4 17v2" />
    <path d="M5 18H3" />
  </IconBase>
);

const Settings2 = ({ className }) => (
  <IconBase className={className}>
    <path d="M20 7h-9" />
    <path d="M14 17H5" />
    <circle cx="17" cy="17" r="3" />
    <circle cx="7" cy="7" r="3" />
  </IconBase>
);

const Upload = ({ className }) => (
  <IconBase className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </IconBase>
);

const X = ({ className }) => (
  <IconBase className={className}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </IconBase>
);

const Camera = ({ className }) => (
  <IconBase className={className}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </IconBase>
);

const Play = ({ className }) => (
  <IconBase className={className}>
    <polygon points="6 3 20 12 6 21 6 3" />
  </IconBase>
);

const Pause = ({ className }) => (
  <IconBase className={className}>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </IconBase>
);

const PartyPopper = ({ className }) => (
  <IconBase className={className}>
    <path d="M5.8 11.3 2 22l10.7-3.79" />
    <path d="M4 3h.01" />
    <path d="M22 8h.01" />
    <path d="M15 2h.01" />
    <path d="M22 20h.01" />
    <path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" />
    <path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17" />
    <path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7" />
    <path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z" />
  </IconBase>
);

const Flame = ({ className }) => (
  <IconBase className={className}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </IconBase>
);

const ArrowLeft = ({ className }) => (
  <IconBase className={className}>
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </IconBase>
);

// ============================================================================
// COLOR PALETTES FOR AUTHENTIC MULTI-COLOR JAPANESE HANABI SHELLS
// ============================================================================
const HANABI_PALETTES = {
  gold: ['#fff8d6', '#ffd859', '#f5b027', '#ff981a'],
  crimson: ['#ffe0e6', '#ff4d6d', '#e01e37', '#ff85a1'],
  cyan: ['#e0fbff', '#38f2ff', '#00b4d8', '#90e0ef'],
  magenta: ['#ffe3f8', '#ff4fd8', '#d90368', '#ff99e6'],
  emerald: ['#e0fff0', '#38ff9c', '#06d6a0', '#80ffdb'],
  violet: ['#f0e6ff', '#b57bff', '#7b2cbf', '#d0a8ff'],
  amber: ['#fff0db', '#ffae33', '#fb8500', '#ffd166'],
  sapphire: ['#e0f0ff', '#4da6ff', '#2563eb', '#93c5fd'],
  silver: ['#ffffff', '#e2ecff', '#b8d0f8', '#f8fafc'],
};

const SATELLITE_COLORS = [
  HANABI_PALETTES.crimson,
  HANABI_PALETTES.cyan,
  HANABI_PALETTES.magenta,
  HANABI_PALETTES.emerald,
  HANABI_PALETTES.violet,
  HANABI_PALETTES.amber,
  HANABI_PALETTES.sapphire,
  HANABI_PALETTES.gold,
];

// Safe Hex-to-RGB helper for real-time dynamic sky & building lighting
function hexToRgb(hex) {
  if (typeof hex !== 'string') return { r: 255, g: 215, b: 120 };
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 255, g: 215, b: 120 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

// Elegant Midnight-Navy & Champagne-Gold Default Portrait SVG (replaced when user uploads a photo)
const DEFAULT_FRIEND_AVATAR = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs>
      <radialGradient id="bg" cx="50%" cy="38%" r="65%">
        <stop offset="0%" stop-color="#2c4482"/>
        <stop offset="55%" stop-color="#111d42"/>
        <stop offset="100%" stop-color="#060b1d"/>
      </radialGradient>
      <radialGradient id="aura" cx="50%" cy="42%" r="42%">
        <stop offset="0%" stop-color="#ffe694" stop-opacity="0.72"/>
        <stop offset="50%" stop-color="#f5a623" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#f5a623" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff6d1"/>
        <stop offset="50%" stop-color="#ffd257"/>
        <stop offset="100%" stop-color="#d98a16"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg)"/>
    <circle cx="200" cy="175" r="140" fill="url(#aura)"/>
    <g fill="#fff4c4" opacity="0.85">
      <circle cx="72" cy="78" r="2.2"/>
      <circle cx="328" cy="92" r="2.6"/>
      <circle cx="110" cy="138" r="1.6"/>
      <circle cx="298" cy="155" r="1.8"/>
      <circle cx="88" cy="252" r="1.8"/>
      <circle cx="322" cy="242" r="2.2"/>
      <path d="M200 44 L204 58 L218 62 L204 66 L200 80 L196 66 L182 62 L196 58 Z"/>
    </g>
    <circle cx="200" cy="154" r="46" fill="url(#gold)" opacity="0.92"/>
    <path d="M112 316 C116 246 154 218 200 218 C246 218 284 246 288 316 Z" fill="url(#gold)" opacity="0.88"/>
    <text x="200" y="362" text-anchor="middle" fill="#ffe9a6" font-family="Georgia, serif" font-style="italic" font-size="18" opacity="0.88">Upload Friend's Photo</text>
  </svg>`
)}`;

// ============================================================================
// SYNTHESIZED WEB AUDIO HANABI FIREWORKS SOUND ENGINE
// ============================================================================
class HanabiAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this.ensureContext();
    }
  }

  playLaunch() {
    if (!this.enabled) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.36);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  playBoom(power = 1) {
    if (!this.enabled) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Deep sub-bass thump
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115 * Math.min(1.2, power), now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.48);
      oscGain.gain.setValueAtTime(0.22 * power, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.55);

      // Filtered burst noise
      const dur = 0.62;
      const bufferSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.14));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + dur);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.24 * Math.min(1.3, power), now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  playCrackle(count = 6) {
    if (!this.enabled) return;
    try {
      this.ensureContext();
      if (!this.ctx) return;
      for (let i = 0; i < count; i++) {
        const delay = Math.random() * 0.55;
        const start = this.ctx.currentTime + delay;
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.03);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let j = 0; j < bufferSize; j++) {
          data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.25));
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(1900 + Math.random() * 1600, start);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.055, start);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.03);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.ctx.destination);
        src.start(start);
      }
    } catch {
      // Ignore audio errors on restricted devices
    }
  }
}

// ============================================================================
// UNIFIED SEAMLESS 3D LETTER EXPERIENCE (EXACT VIDEO CHOREOGRAPHY IN GOLD & NAVY)
// Stages: envelope (particle assembly) -> opening (3D flap + card rise + envelope tilt-away)
//      -> reading (BIG illuminated photo + line-by-line script letter)
//      -> swirling (actual words & gold fibers whirl in a 3D tornado vortex)
//      -> lantern (woven 3D golden sky lantern with friend's photo + rising fleet)
// ============================================================================
function CinematicLetter3DExperience({
  stage, onOpen, onStageChange, onClose, onOpenCustomize, onUploadPhotoClick,
  friendPhoto, friendName, senderName, yearText, wishMessage,
}) {
  useEffect(() => {
    const durations = { opening: 2600, swirling: 2400 };
    const nextStage = { opening: 'reading', swirling: 'lantern' };
    if (!durations[stage]) return;
    const timer = setTimeout(() => onStageChange(nextStage[stage]), durations[stage]);
    return () => clearTimeout(timer);
  }, [stage, onStageChange]);

  const closed = stage === 'envelope';
  const opening = stage === 'opening';
  const swirling = stage === 'swirling';
  const lantern = stage === 'lantern';
  const hasPhoto = friendPhoto !== DEFAULT_FRIEND_AVATAR;

  return (
    <div className={'wish-experience stage-' + stage}>
      <style>{`
        .wish-experience{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:82px 20px 28px;perspective:1200px;pointer-events:none}
        .stage-reading,.stage-swirling,.stage-lantern{pointer-events:auto;background:rgba(3,9,23,.8);overflow:auto}
        .wish-envelope{position:absolute;left:50%;top:48%;width:min(620px,88vw);aspect-ratio:1.65;transform:translate(-50%,-36%);perspective:1200px}
        .wish-envelope-back{position:absolute;inset:0;border:1px solid #d7b671;border-radius:8px;background:linear-gradient(130deg,#263b54,#0b192c);box-shadow:0 20px 60px #0008}
        .wish-envelope-front{position:absolute;inset:0;z-index:3;clip-path:polygon(0 0,50% 55%,100% 0,100% 100%,0 100%);background:linear-gradient(135deg,#34475d,#14243c 55%,#293b52);border:1px solid #d7b671;border-radius:7px}
        .wish-flap{position:absolute;inset:0 0 auto;height:60%;z-index:5;transform-origin:top;backface-visibility:visible;clip-path:polygon(0 0,100% 0,50% 100%);background:linear-gradient(160deg,#536078,#243951);border-top:1px solid #f0d398}
        .wish-weave{position:absolute;inset:0;opacity:.18;background:repeating-linear-gradient(0deg,transparent 0 14px,#ebc983 15px,transparent 16px),repeating-linear-gradient(90deg,transparent 0 21px,#e9c77e 22px,transparent 23px);border-radius:inherit}
        .wish-seal{position:absolute;left:50%;top:53%;z-index:6;transform:translate(-50%,-50%);width:70px;height:70px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 25%,#ffe7b0,#b98a3c);box-shadow:0 3px 12px #0005,inset 0 0 0 5px #d4ab68;color:#62441f;font:36px Georgia}
        .wish-address{position:absolute;bottom:9%;left:0;right:0;z-index:4;text-align:center;color:#f4e4bf;font:clamp(24px,3vw,36px) 'Great Vibes',Georgia,serif}
        .wish-open{position:absolute;inset:0;z-index:8;pointer-events:auto;border-radius:8px;cursor:pointer}
        .wish-open:focus-visible{outline:3px solid #ffe0a0;outline-offset:8px}
        .wish-prompt{position:absolute;top:calc(48% + min(24vw,250px));color:#f0dbb1;font:12px system-ui;letter-spacing:.16em}
        .wish-rising-card{position:absolute;inset:12% 9%;z-index:2;background:linear-gradient(135deg,#f9efd8,#dbc49a);border-radius:4px;display:grid;place-items:center;color:#6c512c;font:clamp(28px,5vw,48px) 'Great Vibes',Georgia;opacity:0}
        .stage-opening .wish-flap{animation:flap-open .85s ease forwards}
        .stage-opening .wish-seal{animation:seal-release .55s ease forwards}
        .stage-opening .wish-rising-card{animation:card-lift 2.6s ease forwards}
        .stage-opening .wish-envelope-front,.stage-opening .wish-envelope-back,.stage-opening .wish-address{animation:envelope-away 2.6s ease forwards}
        .wish-paper{position:relative;pointer-events:auto;width:min(780px,100%);margin:auto;border:1px solid #c7a467;border-radius:10px;padding:38px clamp(24px,5vw,64px);background:linear-gradient(135deg,#172c44,#0b172b 65%,#1d2c42);color:#f5ead3;box-shadow:0 24px 80px #0008,inset 0 0 0 7px #d3b77a15;animation:paper-forward 1s ease both}
        .wish-paper h2{font:clamp(32px,5vw,48px) 'Great Vibes',Georgia;margin:16px 0 24px;color:#f4d593}
        .wish-eyebrow{font:11px system-ui;letter-spacing:.22em;color:#dac28f;text-transform:uppercase}
        .wish-copy{font:clamp(18px,2vw,22px)/1.8 Georgia;margin:0 0 20px;white-space:pre-wrap;overflow-wrap:anywhere;animation:words-appear .9s ease both}
        .wish-signature{margin-top:25px;padding-top:18px;border-top:1px solid #c7a46755;font:24px/1.5 'Great Vibes',Georgia;color:#f4d593}
        .wish-photo{display:block;width:100%;max-height:280px;object-fit:cover;border-radius:5px;margin:20px 0;border:1px solid #c7a46766}
        .wish-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:26px;pointer-events:auto}
        .wish-actions button{padding:10px 17px;border:1px solid #b99c65;border-radius:24px;font:13px system-ui;color:#f3dfb4;background:#16263b;cursor:pointer}
        .wish-actions .wish-primary{background:#e9ca8b;color:#243044}
        .wish-close{position:absolute;right:18px;top:12px;color:#eddbb5;font:28px Georgia;cursor:pointer}
        .stage-swirling .wish-paper{animation:paper-unravel 2.4s ease forwards;pointer-events:none}
        .wish-vortex{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;overflow:hidden}
        .wish-thread{position:absolute;width:min(580px,80vw);height:16px;border-top:2px solid #e9c47c;border-radius:50%;opacity:0;animation:thread-swirl 2.4s ease both;animation-delay:calc(var(--i) * 18ms)}
        .wish-lantern-scene{text-align:center;pointer-events:auto;align-self:center;color:#f5dfb3}
        .wish-lantern{position:relative;margin:40px auto;width:min(300px,60vw);height:370px;border-radius:42% 42% 22% 22%;overflow:hidden;background:repeating-linear-gradient(90deg,transparent 0 35px,#f4d79840 36px,transparent 38px),linear-gradient(#ad623d,#e1a24b 65%,#fff0a1);box-shadow:0 0 65px #e4a94b55;animation:lantern-rise 2s ease both,lantern-float 5s 2s ease-in-out infinite}
        .wish-lantern img{width:80%;height:60%;object-fit:cover;margin:60px auto 0;border-radius:25%;mix-blend-mode:luminosity;opacity:.8}
        .wish-lantern:after{content:'';position:absolute;bottom:0;left:18%;right:18%;height:22px;border-radius:50%;background:#fff4be;box-shadow:0 0 35px #ffdd73}
        .wish-lantern-message{padding:140px 28px 0;font:32px 'Great Vibes',Georgia;color:#633d24}
        .wish-lantern-scene h2{font:36px 'Great Vibes',Georgia}
        @keyframes flap-open{to{transform:rotateX(180deg);z-index:1}}
        @keyframes seal-release{to{opacity:0;transform:translate(-50%,-50%) scale(1.6)}}
        @keyframes card-lift{0%,22%{opacity:0;transform:translateY(0)}35%{opacity:1}70%{opacity:1;transform:translateY(-65%) rotateX(-12deg)}100%{opacity:0;transform:translateY(-85%) rotateX(0) scale(1.3)}}
        @keyframes envelope-away{0%,50%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(90px) rotateX(45deg)}}
        @keyframes paper-forward{from{opacity:0;transform:translateY(30px) rotateX(10deg) scale(.88)}to{opacity:1;transform:none}}
        @keyframes words-appear{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        @keyframes paper-unravel{0%{opacity:1;transform:none}65%{opacity:.25;transform:scale(.7) rotateY(20deg)}100%{opacity:0;transform:scale(.25) translateY(-100px)}}
        @keyframes thread-swirl{0%{opacity:0;transform:translateY(calc(var(--i) * 9px - 130px)) rotateY(0) scale(1)}25%{opacity:.8}100%{opacity:0;transform:translateY(-80px) rotateY(650deg) scale(.25)}}
        @keyframes lantern-rise{from{opacity:0;transform:translateY(130px) scale(.55)}to{opacity:1;transform:none}}
        @keyframes lantern-float{50%{transform:translateY(-18px) rotate(2deg)}}
        @media(max-width:540px){.wish-experience{padding:80px 14px 24px}.wish-paper{padding:30px 24px}.wish-copy{font-size:18px}.wish-seal{width:52px;height:52px;font-size:28px}.wish-lantern{height:300px}}
        @media(prefers-reduced-motion:reduce){.wish-experience *{animation-duration:.01ms!important;animation-iteration-count:1!important}}
      `}</style>
      {(closed || opening) && <>
        <div className="wish-envelope">
          <div className="wish-envelope-back" />
          <div className="wish-rising-card">Happy New Year</div>
          <div className="wish-envelope-front"><div className="wish-weave" /></div>
          <div className="wish-flap"><div className="wish-weave" /></div>
          <span className="wish-seal">✦</span>
          <span className="wish-address">for {friendName}</span>
          <button className="wish-open" onClick={onOpen} disabled={opening} aria-label="Open your New Year letter" />
        </div>
        {closed && <span className="wish-prompt">A LITTLE WISH, JUST FOR YOU · TAP TO OPEN</span>}
      </>}
      {(stage === 'reading' || swirling) && <article className="wish-paper" role="dialog" aria-modal="true" aria-label="Your New Year letter">
        <button className="wish-close" onClick={onClose} aria-label="Close letter" autoFocus>×</button>
        <p className="wish-eyebrow">A little note for {yearText}</p>
        {hasPhoto && <img className="wish-photo" src={friendPhoto} alt={friendName} />}
        <h2>{friendName === 'Best Friend' ? 'Hey, you.' : 'Dear ' + friendName + ','}</h2>
        {wishMessage.split(/\n\s*\n/).map((paragraph, index) => <p className="wish-copy" style={{animationDelay: (0.4 + index * 0.55) + 's'}} key={index}>{paragraph}</p>)}
        <div className="wish-signature">Here’s to more good memories,<br />{senderName}</div>
        <div className="wish-actions">
          <button className="wish-primary" onClick={() => onStageChange('swirling')}>Send this wish into the sky ✦</button>
          <button onClick={onUploadPhotoClick}>Add a photo</button>
          <button onClick={onOpenCustomize}>Personalize</button>
        </div>
      </article>}
      {swirling && <div className="wish-vortex" aria-hidden="true">{Array.from({length:32}, (_, i) => <span className="wish-thread" style={{'--i':i}} key={i} />)}</div>}
      {lantern && <div className="wish-lantern-scene">
        <h2>May your year glow a little brighter.</h2>
        <div className="wish-lantern">{hasPhoto ? <img src={friendPhoto} alt={friendName} /> : <p className="wish-lantern-message">Good things<br />are on their way.</p>}</div>
        <div className="wish-actions"><button onClick={() => onStageChange('reading')}>Read again</button><button onClick={onClose}>Back to the fireworks</button></div>
      </div>}
    </div>
  );
}

export default function App() {
  // Personalization state
  const [friendName, setFriendName] = useState('Best Friend');
  const [senderName, setSenderName] = useState('Your Friend');
  const [yearText, setYearText] = useState('2027');
  const [wishMessage, setWishMessage] = useState(
    "Happy New Year! I’m really glad we got to know each other. Our little conversations and random laughs have made ordinary days a lot more fun.\n\nI hope this year brings you plenty of reasons to smile, the courage to try something new, and a few lovely surprises along the way. I’ll be cheering you on.\n\nHere’s to more good conversations, silly jokes, and memories worth keeping. Hope 2027 is kind to you — you deserve a really good year."
  );
  const [friendPhoto, setFriendPhoto] = useState(DEFAULT_FRIEND_AVATAR);

  // UI & Show state
  const [soundOn, setSoundOn] = useState(false);
  const [showPhase, setShowPhase] = useState('countdown'); // countdown | fireworks | text | letterReady
  // Unified 3D Letter Stage: 'hidden' | 'envelope' | 'opening' | 'reading' | 'swirling' | 'lantern'
  const [letterStage, setLetterStage] = useState('hidden');
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);

  // Refs for canvas engine & audio
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const engineRef = useRef(null);
  const fileInputRef = useRef(null);
  const yearRef = useRef(yearText);

  useEffect(() => {
    yearRef.current = yearText;
  }, [yearText]);

  // Initialize Audio Engine once
  useEffect(() => {
    audioRef.current = new HanabiAudioEngine();
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.setEnabled(next);
      }
      return next;
    });
  }, []);

  // Photo upload handler using FileReader
  const handlePhotoUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setFriendPhoto(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  // ==========================================================================
  // MAIN 3D HANABI, RAY-TRACED REFLECTIONS & SKYLINE CANVAS ENGINE
  // ==========================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Offscreen canvases for scene reflection, ray-traced building glass reflections & static skyline
    const sceneCanvas = document.createElement('canvas');
    const sceneCtx = sceneCanvas.getContext('2d');
    const skylineCanvas = document.createElement('canvas');
    const skylineCtx = skylineCanvas.getContext('2d');
    const glassMaskCanvas = document.createElement('canvas');
    const glassMaskCtx = glassMaskCanvas.getContext('2d');
    const buildingReflCanvas = document.createElement('canvas');
    const buildingReflCtx = buildingReflCanvas.getContext('2d');
    const textSampleCanvas = document.createElement('canvas');
    const textSampleCtx = textSampleCanvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let horizonY = Math.floor(height * SHORELINE_RATIO);
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    // 3D Camera & Mouse Parallax state
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const focalLength = 720;

    // Ambient sky glow & architectural metadata for real-time ray-traced reflections
    let skyGlow = { r: 0, g: 0, b: 0, intensity: 0 };
    let buildingsMeta = [];
    let staticCityLights = [];
    let bridgeSpansMeta = [];

    // Scene Entities
    let stars = [];
    let rockets = [];
    let particles = [];
    let flashes = [];
    let textParticles = [];

    // Show Timeline State
    let showStartTime = performance.now();
    let scheduledEvents = [];
    let textMode = 'none'; // 'none' | 'countdown' | 'greeting'
    let activeTextLines = [];
    let textStartTime = 0;
    let animFrameId = null;

    // Seeded pseudo-random generator for stable, realistic architectural skyline
    function createRng(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }

    // Project 3D (x, y, z) relative to sky center into 2D screen coordinates
    function project3D(x, y, z, rotY = 0, rotX = 0) {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = z * cosY + x * sinY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = z1 * cosX + y * sinX;

      const scale = focalLength / Math.max(120, focalLength + z2);
      return {
        sx: width * 0.5 + x1 * scale,
        sy: horizonY * 0.48 + y2 * scale,
        scale,
      };
    }

    // Generate twinkling background night sky stars
    function initStars() {
      const count = Math.min(220, Math.floor((width * horizonY) / 3800));
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * (horizonY * 0.88),
          r: 0.5 + Math.random() * 1.35,
          alpha: 0.25 + Math.random() * 0.75,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.035,
        });
      }
    }

    // Pre-render Photorealistic Layered City Skyline, Skyscrapers, Landmark Clock Tower & Steel Arch Bridge
    function buildSkyline() {
      skylineCanvas.width = width;
      skylineCanvas.height = horizonY + 12;
      glassMaskCanvas.width = width;
      glassMaskCanvas.height = horizonY + 12;
      buildingReflCanvas.width = width;
      buildingReflCanvas.height = horizonY + 12;

      const sctx = skylineCtx;
      const gctx = glassMaskCtx;
      sctx.clearRect(0, 0, skylineCanvas.width, skylineCanvas.height);
      gctx.clearRect(0, 0, glassMaskCanvas.width, glassMaskCanvas.height);

      buildingsMeta = [];
      staticCityLights = [];
      bridgeSpansMeta = [];

      const rand = createRng(2027);

      // 0. Subtle Atmospheric City Light-Pollution Dome along the Horizon
      const horizonGlow = sctx.createLinearGradient(0, horizonY - 190, 0, horizonY);
      horizonGlow.addColorStop(0, 'rgba(18, 34, 72, 0)');
      horizonGlow.addColorStop(0.65, 'rgba(22, 40, 82, 0.28)');
      horizonGlow.addColorStop(0.92, 'rgba(58, 72, 118, 0.36)');
      horizonGlow.addColorStop(1, 'rgba(255, 196, 115, 0.16)');
      sctx.fillStyle = horizonGlow;
      sctx.fillRect(0, horizonY - 190, width, 190);

      // 1. Layered Distant Misty Mountain Silhouettes
      const drawRidge = (amp1, amp2, baseH, topCol, botCol, seedOff) => {
        sctx.beginPath();
        sctx.moveTo(0, horizonY);
        const steps = 42;
        for (let i = 0; i <= steps; i++) {
          const px = (i / steps) * width;
          const h =
            Math.sin(i * 0.36 + seedOff) * amp1 +
            Math.cos(i * 0.92 + seedOff * 1.4) * amp2 +
            Math.sin(i * 1.8 + seedOff) * (amp2 * 0.35) +
            baseH;
          sctx.lineTo(px, horizonY - Math.max(14, h));
        }
        sctx.lineTo(width, horizonY);
        sctx.closePath();
        const grad = sctx.createLinearGradient(0, horizonY - (baseH + amp1 + amp2), 0, horizonY);
        grad.addColorStop(0, topCol);
        grad.addColorStop(1, botCol);
        sctx.fillStyle = grad;
        sctx.fill();
      };
      drawRidge(26, 14, 62, 'rgba(14, 24, 52, 0.72)', 'rgba(6, 11, 26, 0.92)', 0.5);
      drawRidge(18, 10, 38, 'rgba(9, 17, 38, 0.85)', 'rgba(4, 8, 20, 0.98)', 2.4);

      // Helper to draw a realistic architectural skyscraper with 3D shading, setbacks, spires & micro-windows
      const drawBuilding = (bx, bw, bh, layer) => {
        const by = horizonY - bh;
        const isFar = layer === 'far';
        const style = Math.floor(rand() * 4); // 0: setback tower, 1: glass curtain-wall, 2: tapered crown, 3: modern spire

        // 3D Facade gradient (subtle rim light on left, deeper night shadow on right)
        const bGrad = sctx.createLinearGradient(bx, by, bx + bw, by);
        if (isFar) {
          bGrad.addColorStop(0, '#0e1832');
          bGrad.addColorStop(0.7, '#091024');
          bGrad.addColorStop(1, '#060b19');
        } else {
          bGrad.addColorStop(0, '#14203d');
          bGrad.addColorStop(0.22, '#0c1429');
          bGrad.addColorStop(0.82, '#070c1b');
          bGrad.addColorStop(1, '#040712');
        }

        // Main building shaft
        sctx.fillStyle = bGrad;
        sctx.fillRect(bx, by, bw, bh);

        // Register skyscraper glass facade & geometry for real-time ray-traced reflections
        // Register skyscraper glass facade & geometry for subtle real-time reflections
        if (!isFar) {
          buildingsMeta.push({
            x: bx,
            y: by,
            w: bw,
            h: bh,
            style,
          });
          // Subtle reflective glass curtain wall mask (dialed down for realistic midnight facades)
          gctx.fillStyle = style === 1 || style === 2 ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.22)';
          const paneStep = 4.5;
          for (let px = bx + 2; px < bx + bw - 3; px += paneStep) {
            gctx.fillRect(px, by + 3, 2.5, Math.max(0, bh - 8));
          }
        } else {
          gctx.fillStyle = 'rgba(255,255,255,0.1)';
          gctx.fillRect(bx + 2, by + 4, Math.max(0, bw - 4), Math.max(0, bh - 8));
        }

        // Subtle roof architectural detail
        if (style === 0 && bw > 22) {
          // Art-deco stepped setback crown
          const tier1W = bw * 0.72;
          const tier1H = Math.min(22, bh * 0.22);
          sctx.fillStyle = bGrad;
          sctx.fillRect(bx + (bw - tier1W) / 2, by - tier1H, tier1W, tier1H);

          const tier2W = bw * 0.4;
          const tier2H = Math.min(12, tier1H * 0.7);
          sctx.fillRect(bx + (bw - tier2W) / 2, by - tier1H - tier2H, tier2W, tier2H);

          // Fine antenna spire + red aviation warning beacon
          if (!isFar && bh > 80) {
            const spireX = bx + bw / 2;
            const spireTop = by - tier1H - tier2H - 18 - rand() * 14;
            sctx.strokeStyle = 'rgba(160, 185, 230, 0.45)';
            sctx.lineWidth = 1;
            sctx.beginPath();
            sctx.moveTo(spireX, by - tier1H - tier2H);
            sctx.lineTo(spireX, spireTop);
            sctx.stroke();

            const bGlow = sctx.createRadialGradient(spireX, spireTop, 0.4, spireX, spireTop, 5);
            bGlow.addColorStop(0, 'rgba(255, 70, 90, 0.95)');
            bGlow.addColorStop(1, 'rgba(255, 40, 60, 0)');
            sctx.fillStyle = bGlow;
            sctx.beginPath();
            sctx.arc(spireX, spireTop, 5, 0, Math.PI * 2);
            sctx.fill();
          }
        } else if (style === 2 && bw > 18) {
          // Slanted contemporary glass crown
          sctx.beginPath();
          sctx.moveTo(bx, by);
          sctx.lineTo(bx + bw, by - Math.min(18, bw * 0.48));
          sctx.lineTo(bx + bw, by);
          sctx.closePath();
          sctx.fillStyle = isFar ? '#0d1730' : '#162445';
          sctx.fill();

          // Subtle illuminated architectural crown edge
          if (!isFar) {
            sctx.strokeStyle = 'rgba(180, 215, 255, 0.32)';
            sctx.lineWidth = 1;
            sctx.beginPath();
            sctx.moveTo(bx, by);
            sctx.lineTo(bx + bw, by - Math.min(18, bw * 0.48));
            sctx.stroke();
          }
        } else if (style === 3 && !isFar && bw > 20) {
          // Rooftop penthouse + subtle glowing accent bar
          const phW = bw * 0.65;
          sctx.fillStyle = '#0a1124';
          sctx.fillRect(bx + (bw - phW) / 2, by - 7, phW, 7);
          sctx.fillStyle = rand() > 0.5 ? 'rgba(255, 224, 145, 0.45)' : 'rgba(130, 200, 255, 0.4)';
          sctx.fillRect(bx + 2, by + 1, bw - 4, 1.4);
        }

        // Subtle left-edge rim highlight for realistic 3D building depth
        if (!isFar) {
          sctx.fillStyle = 'rgba(145, 185, 245, 0.14)';
          sctx.fillRect(bx, by, 1, bh);
        }

        // Realistic Micro-Window Grids & Lit Office Floor Strips
        const padX = 3;
        const padY = 5;
        const winW = isFar ? 1.5 : 2.2;
        const winH = isFar ? 1.4 : 2.0;
        const stepX = isFar ? 3.5 : 4.5;
        const stepY = isFar ? 4.5 : 5.6;

        const cols = Math.floor((bw - padX * 2) / stepX);
        const rows = Math.floor((bh - padY * 2) / stepY);

        for (let r = 0; r < rows; r++) {
          // Occasional dark mechanical floor every ~9 floors
          if (r > 0 && r % 9 === 0) continue;

          // Entire office floor glow probability (realistic skyscrapers often have lit office bands)
          const floorLitChance = rand();
          const isLitOfficeBand = !isFar && floorLitChance > 0.84;
          const floorTintWarm = rand() > 0.32;

          for (let c = 0; c < cols; c++) {
            const lit = isLitOfficeBand ? rand() > 0.18 : rand() > (isFar ? 0.72 : 0.62);
            if (!lit) continue;

            const wx = bx + padX + c * stepX;
            const wy = by + padY + r * stepY;
            const brightness = isFar ? 0.18 + rand() * 0.25 : 0.35 + rand() * 0.55;

            if (floorTintWarm || rand() > 0.35) {
              sctx.fillStyle = `rgba(255, ${208 + Math.floor(rand() * 38)}, ${130 + Math.floor(rand() * 65)}, ${brightness})`;
            } else {
              sctx.fillStyle = `rgba(${155 + Math.floor(rand() * 55)}, ${210 + Math.floor(rand() * 40)}, 255, ${brightness * 0.85})`;
            }
            sctx.fillRect(wx, wy, isLitOfficeBand ? stepX - 1.2 : winW, winH);
          }
        }
      };

      // 2. Far Background High-Rise Layer (Dense Metropolitan Depth)
      const farCount = Math.max(38, Math.floor(width / 24));
      for (let i = 0; i < farCount; i++) {
        const bw = 18 + rand() * 28;
        const bx = (i / farCount) * width - 8 + (rand() - 0.5) * 14;
        // Taller near city center & flanks, varied organic silhouette
        const edgeBoost = Math.sin((i / farCount) * Math.PI) * 35;
        const bh = 38 + rand() * 88 + edgeBoost * rand();
        drawBuilding(bx, bw, bh, 'far');
      }

      // Soft haze between far and foreground layers for photorealistic depth
      const midHaze = sctx.createLinearGradient(0, horizonY - 120, 0, horizonY);
      midHaze.addColorStop(0, 'rgba(10, 20, 46, 0)');
      midHaze.addColorStop(1, 'rgba(12, 24, 52, 0.32)');
      sctx.fillStyle = midHaze;
      sctx.fillRect(0, horizonY - 120, width, 120);

      // 3. Foreground Detailed Skyscrapers
      const nearCount = Math.max(30, Math.floor(width / 32));
      const towerCenterX = Math.max(66, width * 0.145);
      for (let i = 0; i < nearCount; i++) {
        const bw = 20 + rand() * 34;
        const bx = (i / nearCount) * width - 6 + (rand() - 0.5) * 12;
        // Keep a slight scenic framing gap around the hero landmark clock tower
        if (Math.abs(bx + bw / 2 - towerCenterX) < 28) continue;
        const bh = 26 + rand() * 96;
        drawBuilding(bx, bw, bh, 'near');
      }

      // 4. Photorealistic Gothic-Modern Landmark Clock Tower (Left Scenic Anchor)
      const towerX = towerCenterX;
      const towerW = Math.max(28, Math.min(42, width * 0.032));
      const towerH = Math.max(135, Math.min(205, horizonY * 0.37));
      const towerTop = horizonY - towerH;

      // Architectural upward warm floodlight glow on the tower
      const floodGlow = sctx.createRadialGradient(
        towerX,
        towerTop + 56,
        6,
        towerX,
        towerTop + 80,
        towerW * 2.8
      );
      floodGlow.addColorStop(0, 'rgba(255, 210, 125, 0.24)');
      floodGlow.addColorStop(0.55, 'rgba(255, 190, 95, 0.07)');
      floodGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = floodGlow;
      sctx.beginPath();
      sctx.arc(towerX, towerTop + 72, towerW * 2.8, 0, Math.PI * 2);
      sctx.fill();

      // Tower Stone/Steel Shaft with 3D Shading
      const tGrad = sctx.createLinearGradient(towerX - towerW / 2, towerTop, towerX + towerW / 2, towerTop);
      tGrad.addColorStop(0, '#242f4f');
      tGrad.addColorStop(0.28, '#161f38');
      tGrad.addColorStop(0.75, '#0c1224');
      tGrad.addColorStop(1, '#070b17');

      // Wider stepped base
      const baseW = towerW * 1.24;
      sctx.fillStyle = tGrad;
      sctx.fillRect(towerX - baseW / 2, horizonY - towerH * 0.24, baseW, towerH * 0.24);
      // Main tall shaft
      sctx.fillRect(towerX - towerW / 2, towerTop + 36, towerW, towerH - 36);

      // Vertical architectural buttress ribs & subtle golden uplighting
      sctx.strokeStyle = 'rgba(255, 220, 145, 0.26)';
      sctx.lineWidth = 1;
      for (const offset of [-0.48, -0.24, 0.24, 0.48]) {
        const rx = towerX + towerW * offset;
        sctx.beginPath();
        sctx.moveTo(rx, towerTop + 38);
        sctx.lineTo(rx, horizonY);
        sctx.stroke();
      }

      // Tall narrow recessed gothic shaft windows
      for (let row = 0; row < 4; row++) {
        const wy = towerTop + 82 + row * 22;
        if (wy > horizonY - 18) break;
        for (const ox of [-0.26, 0, 0.26]) {
          sctx.fillStyle = 'rgba(255, 214, 130, 0.42)';
          sctx.fillRect(towerX + towerW * ox - 1.5, wy, 3, 12);
        }
      }

      // Belfry & Clock Chamber (slightly wider ornate cornice)
      const belfryW = towerW * 1.12;
      const belfryY = towerTop + 34;
      const belfryH = 38;
      sctx.fillStyle = '#1b2645';
      sctx.fillRect(towerX - belfryW / 2, belfryY, belfryW, belfryH);
      sctx.strokeStyle = 'rgba(255, 218, 138, 0.5)';
      sctx.lineWidth = 1.1;
      sctx.strokeRect(towerX - belfryW / 2, belfryY, belfryW, belfryH);

      // Tiered Architectural Roof & Slender Finial Spire (Instead of flat triangle)
      const roofBaseY = belfryY;
      // Lower Mansard Slope
      sctx.beginPath();
      sctx.moveTo(towerX - belfryW / 2 - 2, roofBaseY);
      sctx.lineTo(towerX - towerW * 0.32, roofBaseY - 18);
      sctx.lineTo(towerX + towerW * 0.32, roofBaseY - 18);
      sctx.lineTo(towerX + belfryW / 2 + 2, roofBaseY);
      sctx.closePath();
      const roofGrad = sctx.createLinearGradient(towerX - belfryW / 2, roofBaseY - 18, towerX + belfryW / 2, roofBaseY);
      roofGrad.addColorStop(0, '#2a375e');
      roofGrad.addColorStop(0.5, '#192340');
      roofGrad.addColorStop(1, '#0d1326');
      sctx.fillStyle = roofGrad;
      sctx.fill();
      sctx.strokeStyle = 'rgba(255, 224, 150, 0.42)';
      sctx.lineWidth = 0.9;
      sctx.stroke();

      // Upper Lantern & Steep Spire
      sctx.fillStyle = 'rgba(255, 224, 145, 0.55)';
      sctx.fillRect(towerX - towerW * 0.16, roofBaseY - 26, towerW * 0.32, 8);
      sctx.beginPath();
      sctx.moveTo(towerX - towerW * 0.22, roofBaseY - 26);
      sctx.lineTo(towerX, roofBaseY - 52);
      sctx.lineTo(towerX + towerW * 0.22, roofBaseY - 26);
      sctx.closePath();
      sctx.fillStyle = '#1d294a';
      sctx.fill();
      sctx.strokeStyle = 'rgba(255, 226, 155, 0.52)';
      sctx.stroke();

      // Fine Pinnacle Needle + Warm Beacon
      sctx.strokeStyle = 'rgba(255, 232, 170, 0.7)';
      sctx.lineWidth = 1;
      sctx.beginPath();
      sctx.moveTo(towerX, roofBaseY - 52);
      sctx.lineTo(towerX, roofBaseY - 66);
      sctx.stroke();

      const tipGlow = sctx.createRadialGradient(towerX, roofBaseY - 66, 0.5, towerX, roofBaseY - 66, 5);
      tipGlow.addColorStop(0, '#fff7d6');
      tipGlow.addColorStop(1, 'rgba(255, 210, 110, 0)');
      sctx.fillStyle = tipGlow;
      sctx.beginPath();
      sctx.arc(towerX, roofBaseY - 66, 5, 0, Math.PI * 2);
      sctx.fill();

      // Detailed Illuminated Clock Dial
      const clockY = belfryY + belfryH * 0.5;
      const clockR = towerW * 0.31;
      const cGlow = sctx.createRadialGradient(towerX, clockY, clockR * 0.4, towerX, clockY, clockR * 2.5);
      cGlow.addColorStop(0, 'rgba(255, 224, 140, 0.55)');
      cGlow.addColorStop(1, 'rgba(255, 200, 100, 0)');
      sctx.fillStyle = cGlow;
      sctx.beginPath();
      sctx.arc(towerX, clockY, clockR * 2.5, 0, Math.PI * 2);
      sctx.fill();

      // Bronze Bezel + Warm Ivory Dial
      sctx.fillStyle = '#d4a348';
      sctx.beginPath();
      sctx.arc(towerX, clockY, clockR + 1.5, 0, Math.PI * 2);
      sctx.fill();

      sctx.fillStyle = '#fff5d6';
      sctx.beginPath();
      sctx.arc(towerX, clockY, clockR, 0, Math.PI * 2);
      sctx.fill();

      // Delicate 12-hour tick marks
      sctx.strokeStyle = '#3b2b10';
      sctx.lineWidth = 0.8;
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2;
        sctx.beginPath();
        sctx.moveTo(towerX + Math.cos(a) * (clockR * 0.72), clockY + Math.sin(a) * (clockR * 0.72));
        sctx.lineTo(towerX + Math.cos(a) * (clockR * 0.92), clockY + Math.sin(a) * (clockR * 0.92));
        sctx.stroke();
      }
      // Fine Midnight Hands
      sctx.strokeStyle = '#181828';
      sctx.lineWidth = 1.2;
      sctx.beginPath();
      sctx.moveTo(towerX, clockY);
      sctx.lineTo(towerX, clockY - clockR * 0.68);
      sctx.stroke();

      // Add landmark clock tower to subtle real-time reflection metadata
      buildingsMeta.push({
        x: towerX - towerW / 2,
        y: towerTop + 34,
        w: towerW,
        h: towerH - 34,
        style: 0,
      });
      gctx.fillStyle = 'rgba(255,255,255,0.34)';
      gctx.fillRect(towerX - towerW * 0.35, towerTop + 36, towerW * 0.7, towerH - 42);
      staticCityLights.push({
        x: towerX,
        y: clockY,
        r: 255,
        g: 224,
        b: 140,
        intensity: 0.75,
        spread: 26,
      });

      // 5. Realistic Waterfront Promenade & Multi-Span Steel Arch Bridge
      const bridgeDeckY = horizonY - 11;
      const spanCount = Math.max(5, Math.floor(width / 170));
      const spanW = width / spanCount;

      // Dark waterfront embankment line
      sctx.fillStyle = '#040814';
      sctx.fillRect(0, horizonY - 4, width, 6);

      // Steel Bridge Arches, Vertical Hanger Cables & Piers
      for (let i = 0; i < spanCount; i++) {
        const ax = i * spanW;
        const archPeak = bridgeDeckY - Math.min(26, spanW * 0.16);
        bridgeSpansMeta.push({ ax, spanW, bridgeDeckY, archPeak });

        // Stone/concrete bridge pier at span boundary
        sctx.fillStyle = '#0d152a';
        sctx.fillRect(ax - 2.5, bridgeDeckY - 2, 5, horizonY - bridgeDeckY + 4);

        // Delicate vertical steel suspender cables
        sctx.strokeStyle = 'rgba(130, 165, 225, 0.22)';
        sctx.lineWidth = 0.7;
        const cables = 10;
        for (let c = 1; c < cables; c++) {
          const t = c / cables;
          const cx = ax + t * spanW;
          // Quadratic bezier height at t
          const cy =
            (1 - t) * (1 - t) * bridgeDeckY +
            2 * (1 - t) * t * (bridgeDeckY - (bridgeDeckY - archPeak) * 2) +
            t * t * bridgeDeckY;
          sctx.beginPath();
          sctx.moveTo(cx, bridgeDeckY);
          sctx.lineTo(cx, cy);
          sctx.stroke();
        }

        // Crisp slender steel arch rib
        sctx.strokeStyle = 'rgba(155, 190, 245, 0.48)';
        sctx.lineWidth = 1.5;
        sctx.beginPath();
        sctx.moveTo(ax, bridgeDeckY);
        sctx.quadraticCurveTo(
          ax + spanW * 0.5,
          bridgeDeckY - (bridgeDeckY - archPeak) * 2,
          ax + spanW,
          bridgeDeckY
        );
        sctx.stroke();

        // Crisp pinpoint warm golden bridge streetlamps (realistic small lights)
        const lampsPerSpan = 6;
        for (let l = 0; l < lampsPerSpan; l++) {
          const lx = ax + ((l + 0.5) / lampsPerSpan) * spanW;
          const ly = bridgeDeckY - 2.5;
          const halo = sctx.createRadialGradient(lx, ly, 0.4, lx, ly, 5.5);
          halo.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
          halo.addColorStop(0.4, 'rgba(255, 198, 105, 0.35)');
          halo.addColorStop(1, 'rgba(255, 175, 70, 0)');
          sctx.fillStyle = halo;
          sctx.beginPath();
          sctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
          sctx.fill();

          sctx.fillStyle = '#fff9e6';
          sctx.beginPath();
          sctx.arc(lx, ly, 1.15, 0, Math.PI * 2);
          sctx.fill();

          if (l % 2 === 0) {
            staticCityLights.push({
              x: lx,
              y: ly,
              r: 255,
              g: 215,
              b: 125,
              intensity: 0.34,
              spread: 9,
            });
          }
        }
      }

      // Crisp horizontal bridge deck girder + glowing warm road stripe
      sctx.fillStyle = '#0e172e';
      sctx.fillRect(0, bridgeDeckY, width, 3.2);
      sctx.fillStyle = 'rgba(255, 215, 135, 0.32)';
      sctx.fillRect(0, bridgeDeckY - 0.5, width, 0.9);
    }

    // ========================================================================
    // SAMPLE TEXT INTO DENSE 3D SPARKLING GOLD PARTICLE COORDINATES
    // ========================================================================
    function getTextLayout(isCountdown) {
      if (isCountdown) {
        return {
          cw: Math.min(480, Math.max(260, Math.floor(width * 0.6))),
          ch: 240,
          countdownSize: Math.min(185, Math.floor(width * 0.28)),
        };
      }
      const topSize = Math.max(24, Math.min(54, Math.floor(width * 0.044)));
      const heroSize = Math.max(78, Math.min(168, Math.floor(width * 0.145)));
      return {
        cw: Math.min(1140, Math.max(360, Math.floor(width * 0.94))),
        ch: Math.max(260, Math.floor(topSize * 2.5 + heroSize * 1.45)),
        topSize,
        heroSize,
      };
    }

    function sampleTextTo3D(lines, options = {}) {
      const { isCountdown = false } = options;
      const layout = getTextLayout(isCountdown);
      const { cw, ch } = layout;

      textSampleCanvas.width = cw;
      textSampleCanvas.height = ch;
      const tctx = textSampleCtx;
      tctx.clearRect(0, 0, cw, ch);
      tctx.textAlign = 'center';
      tctx.textBaseline = 'middle';
      tctx.fillStyle = '#ffffff';

      if (isCountdown) {
        tctx.font = `700 ${layout.countdownSize}px "Cinzel", Georgia, serif`;
        tctx.fillText(lines[0], cw / 2, ch / 2);
      } else {
        tctx.font = `700 ${layout.topSize}px "Cinzel", Georgia, serif`;
        tctx.fillText(lines[0], cw / 2, ch * 0.25);

        tctx.font = `700 ${layout.heroSize}px "Cinzel", Georgia, serif`;
        tctx.fillText(lines[1], cw / 2, ch * 0.68);
      }

      const imgData = tctx.getImageData(0, 0, cw, ch).data;
      // Tighter sampling so dense golden glitter outlines every letter vividly
      const step = isCountdown ? 6 : 7;
      const points = [];

      for (let y = 0; y < ch; y += step) {
        for (let x = 0; x < cw; x += step) {
          const alpha = imgData[(y * cw + x) * 4 + 3];
          if (alpha > 110) {
            const isHero = !isCountdown && y > ch * 0.42;
            points.push({
              tx: x - cw / 2,
              ty: y - ch / 2 - (isCountdown ? 30 : 28),
              tz: (Math.random() - 0.5) * (isCountdown ? 20 : 24),
              isHero,
            });
          }
        }
      }
      return points;
    }

    function morphTextParticles(lines, options = {}) {
      const { isCountdown = false } = options;
      const targets = sampleTextTo3D(lines, { isCountdown });
      textMode = isCountdown ? 'countdown' : 'greeting';
      activeTextLines = lines;
      textStartTime = performance.now();

      // Use delicate orbiting golden stardust embers instead of dense blobs blocking the letters
      const stride = isCountdown ? 3 : 5;
      const newParticles = [];
      for (let i = 0; i < targets.length; i += stride) {
        const t = targets[i];
        const angle = Math.random() * Math.PI * 2;
        const radius = 140 + Math.random() * 240;
        newParticles.push({
          x: t.tx + Math.cos(angle) * radius,
          y: t.ty + Math.sin(angle) * radius * 0.55,
          z: (Math.random() - 0.5) * 320 + 110,
          tx: t.tx,
          ty: t.ty,
          tz: t.tz,
          driftAngle: Math.random() * Math.PI * 2,
          driftSpeed: 0.002 + Math.random() * 0.003,
          size: t.isHero ? 1.1 + Math.random() * 1.1 : 0.9 + Math.random() * 0.85,
          phase: Math.random() * Math.PI * 2,
          goldTone: Math.random() > 0.35 ? '#ffe484' : '#ffffff',
          alpha: 0,
        });
      }
      textParticles = newParticles;
    }

    // Easing helper for crisp 3D kinetic letter fly-in
    function easeOutBack(t) {
      const c1 = 1.45;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    // Draw Cinematic Per-Character 3D Kinetic Reveal + Volumetric Light Sweep Gold Text
    function draw3DTextCore(sctx, rotY, rotX, now) {
      if (textMode === 'none' || activeTextLines.length === 0) return;

      const isCountdown = textMode === 'countdown';
      const layout = getTextLayout(isCountdown);
      const elapsed = Math.max(0, now - textStartTime);

      // Subtle volumetric golden light rays behind hero "2027"
      if (!isCountdown) {
        const rayAlpha = Math.min(1, elapsed / 1400) * 0.24;
        const center = project3D(0, -10, 0, rotY, rotX);
        sctx.save();
        sctx.globalCompositeOperation = 'lighter';
        const rayGrad = sctx.createRadialGradient(
          center.sx,
          center.sy,
          12,
          center.sx,
          center.sy,
          Math.min(460, width * 0.44)
        );
        rayGrad.addColorStop(0, `rgba(255, 224, 130, ${rayAlpha})`);
        rayGrad.addColorStop(0.45, `rgba(245, 175, 55, ${rayAlpha * 0.42})`);
        rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sctx.fillStyle = rayGrad;
        sctx.beginPath();
        sctx.arc(center.sx, center.sy, Math.min(460, width * 0.44), 0, Math.PI * 2);
        sctx.fill();
        sctx.restore();
      }

      const drawAnimated3DLine = (text, fontSize, yOffset3D, isHero, delayStart, staggerMs) => {
        sctx.save();
        sctx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';

        // Measure per-character positions for individual 3D kinetic animation
        const chars = Array.from(text);
        const widths = chars.map((ch) => sctx.measureText(ch).width + (isHero ? fontSize * 0.04 : fontSize * 0.05));
        const totalW = widths.reduce((sum, w) => sum + w, 0);
        let cursorX = -totalW / 2;

        // Animated brushed-gold spotlight sweep traveling left-to-right across the text
        const sweepCycle = ((now - textStartTime) % 3200) / 3200;
        const sweepX = -totalW * 0.7 + sweepCycle * totalW * 1.4;

        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          const cw = widths[i];
          const charX = cursorX + cw / 2;
          cursorX += cw;

          if (ch === ' ') continue;

          const charElapsed = elapsed - (delayStart + i * staggerMs);
          if (charElapsed <= 0) continue;

          const dur = isCountdown ? 460 : isHero ? 880 : 680;
          const rawT = Math.min(1, charElapsed / dur);
          const easeT = easeOutBack(rawT);
          const alpha = Math.min(1, rawT * 1.85);

          // 3D Kinetic Entrance: Fly in from foreground Z with 3D spin + smooth living wave once settled
          const waveY = rawT >= 1 ? Math.sin(now * 0.0024 - i * 0.32) * (isHero ? 4.5 : 2.5) : 0;
          const zFly = (1 - easeT) * (isCountdown ? -340 : 280);
          const yFly = (1 - easeT) * (isHero ? 42 : -26);
          const spinY = (1 - Math.min(1, rawT * 1.15)) * (i % 2 === 0 ? 1.25 : -1.25);

          const p = project3D(charX, yOffset3D + yFly + waveY, zFly, rotY, rotX);
          const charScale = Math.max(0.05, p.scale * (0.25 + 0.75 * Math.min(1.12, easeT)));
          const perspX = Math.max(0.08, Math.cos(rotY * 0.9 + spinY));

          sctx.save();
          sctx.globalAlpha = alpha;
          sctx.translate(p.sx, p.sy);
          sctx.transform(charScale * perspX, Math.sin(rotY + spinY * 0.35) * 0.12, 0, charScale, 0, 0);

          // 1. Deep 3D Sculpted Gold Extrusion
          const depthSteps = isHero ? 7 : 4;
          const extX = (-rotY * 18 - spinY * 6) / depthSteps;
          const extY = (-rotX * 12 + 2.4) / depthSteps;
          for (let d = depthSteps; d >= 1; d--) {
            sctx.fillStyle = `rgba(${130 - d * 12}, ${82 - d * 8}, 14, ${0.72 - d * 0.06})`;
            sctx.fillText(ch, extX * d, extY * d);
          }

          // 2. Radiant Warm Glow + Metallic Liquid Gold Face with Moving Specular Sweep
          const distToSweep = Math.abs(charX - sweepX);
          const sweepBoost = Math.max(0, 1 - distToSweep / (totalW * 0.18));

          sctx.shadowColor =
            sweepBoost > 0.3
              ? 'rgba(255, 245, 200, 0.98)'
              : isHero
              ? 'rgba(255, 192, 52, 0.85)'
              : 'rgba(255, 218, 120, 0.75)';
          sctx.shadowBlur = (isHero ? 22 : 14) + sweepBoost * 18;

          const grad = sctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
          if (isHero) {
            grad.addColorStop(0, sweepBoost > 0.4 ? '#ffffff' : '#fff7cf');
            grad.addColorStop(0.32, '#ffd859');
            grad.addColorStop(0.54, '#fffbe8');
            grad.addColorStop(0.76, '#e69f1e');
            grad.addColorStop(1, '#ffe694');
          } else {
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.45, sweepBoost > 0.35 ? '#ffffff' : '#ffefc0');
            grad.addColorStop(0.85, '#f5c24c');
            grad.addColorStop(1, '#fff5d6');
          }
          sctx.fillStyle = grad;
          sctx.fillText(ch, 0, 0);

          // 3. Crisp Specular Rim Edge Highlight
          sctx.shadowBlur = 0;
          sctx.lineWidth = isHero ? 1.25 : 0.75;
          sctx.strokeStyle =
            sweepBoost > 0.35
              ? 'rgba(255, 255, 255, 0.95)'
              : 'rgba(255, 246, 210, 0.65)';
          sctx.strokeText(ch, 0, 0);

          sctx.restore();
        }
        sctx.restore();
      };

      if (isCountdown) {
        drawAnimated3DLine(activeTextLines[0], layout.countdownSize, -30, true, 0, 0);
      } else {
        drawAnimated3DLine(activeTextLines[0], layout.topSize, -layout.ch * 0.28 - 22, false, 0, 38);
        drawAnimated3DLine(activeTextLines[1], layout.heroSize, layout.ch * 0.16 - 22, true, 520, 115);
      }
    }

    // ========================================================================
    // 3D MULTI-COLOR HANABI FIREWORK LAUNCH & BURST PHYSICS
    // ========================================================================
    function addSkyGlow(hex, amount = 0.28) {
      const rgb = hexToRgb(hex);
      skyGlow.r = Math.min(255, skyGlow.r * 0.5 + rgb.r * 0.8);
      skyGlow.g = Math.min(255, skyGlow.g * 0.5 + rgb.g * 0.8);
      skyGlow.b = Math.min(255, skyGlow.b * 0.5 + rgb.b * 0.8);
      skyGlow.intensity = Math.min(0.45, skyGlow.intensity + amount);
    }

    function pickDistinctPalettes(count = 3) {
      const pool = [...SATELLITE_COLORS];
      const result = [];
      for (let i = 0; i < count && pool.length > 0; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        result.push(pool.splice(idx, 1)[0]);
      }
      return result;
    }

    function spawnBurst(x, y, z, type = 'rainbowPeony', customPalette = null) {
      if (particles.length > 700) return;
      const multiPals = pickDistinctPalettes(4);
      const palette = customPalette || multiPals[0];

      // Core flash
      flashes.push({
        x,
        y,
        z,
        radius: type === 'grand' ? 120 : 72,
        color: palette[0],
        alpha: 0.95,
      });
      addSkyGlow(palette[1], type === 'grand' ? 0.38 : 0.24);

      if (audioRef.current) {
        audioRef.current.playBoom(type === 'grand' ? 1.25 : 0.88);
        if (type === 'grand' || type === 'willow' || type === 'silverTip' || type === 'crossette') {
          setTimeout(() => audioRef.current?.playCrackle(type === 'grand' ? 10 : 6), 250);
        }
      }

      // 1. Grand Chrysanthemum + 8 Vibrant Multi-Colored Satellite Peony Clusters
      if (type === 'grand') {
        const count = 80;
        for (let i = 0; i < count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 5.5 + Math.random() * 2.5;
          const ringColor =
            i % 3 === 0 ? HANABI_PALETTES.gold[i % 4] : multiPals[i % multiPals.length][1];
          particles.push({
            x,
            y,
            z,
            vx: Math.sin(phi) * Math.cos(theta) * speed,
            vy: Math.sin(phi) * Math.sin(theta) * speed,
            vz: Math.cos(phi) * speed,
            drag: 0.968,
            gravity: 0.042,
            life: 1.0,
            decay: 0.008 + Math.random() * 0.0045,
            color: ringColor,
            altColor: HANABI_PALETTES.gold[1],
            size: 2.3 + Math.random() * 1.4,
            trail: [],
            maxTrail: 9,
            strobe: i % 4 === 0,
          });
        }

        // 8 vibrant inner multi-colored satellite clusters
        const satCount = 4;
        for (let s = 0; s < satCount; s++) {
          const angle = (s / satCount) * Math.PI * 2;
          const sx = x + Math.cos(angle) * 74;
          const sy = y + Math.sin(angle) * 56;
          const sz = z + (Math.random() - 0.5) * 64;
          const satPal = SATELLITE_COLORS[s % SATELLITE_COLORS.length];
          for (let j = 0; j < 20; j++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const speed = 2.0 + Math.random() * 1.5;
            particles.push({
              x: sx,
              y: sy,
              z: sz,
              vx: Math.sin(phi) * Math.cos(theta) * speed,
              vy: Math.sin(phi) * Math.sin(theta) * speed,
              vz: Math.cos(phi) * speed,
              drag: 0.962,
              gravity: 0.036,
              life: 1.0,
              decay: 0.011 + Math.random() * 0.006,
              color: satPal[j % 3],
              size: 2.0 + Math.random() * 1.1,
              trail: [],
              maxTrail: 5,
              strobe: j % 5 === 0,
            });
          }
        }
        return;
      }

      // 2. Multi-Color Rainbow Concentric Peony (3 Distinct Vibrant Color Rings + Sparkling Core)
      if (type === 'rainbowPeony') {
        const count = 65;
        for (let i = 0; i < count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const band = i % 3; // 0: inner core, 1: mid ring, 2: outer vivid ring
          const speed =
            band === 0
              ? 2.1 + Math.random() * 0.8
              : band === 1
              ? 3.7 + Math.random() * 0.9
              : 5.2 + Math.random() * 1.2;
          const bandPal = multiPals[band];
          particles.push({
            x,
            y,
            z,
            vx: Math.sin(phi) * Math.cos(theta) * speed,
            vy: Math.sin(phi) * Math.sin(theta) * speed,
            vz: Math.cos(phi) * speed,
            drag: 0.966,
            gravity: 0.042,
            life: 1.0,
            decay: 0.009 + Math.random() * 0.005,
            color: bandPal[i % 3],
            altColor: multiPals[(band + 1) % 3][1],
            size: 2.0 + Math.random() * 1.3,
            trail: [],
            maxTrail: 8,
            strobe: band === 2 && i % 4 === 0,
          });
        }
        return;
      }

      // 3. Japanese Hengiku (Color-Changing Multi-Hue Chrysanthemum)
      if (type === 'colorChange') {
        const count = 60;
        for (let i = 0; i < count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 4.2 + Math.random() * 1.9;
          const sector = Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 4) % 4;
          const startPal = multiPals[sector];
          const endPal = multiPals[(sector + 2) % 4];
          particles.push({
            x,
            y,
            z,
            vx: Math.sin(phi) * Math.cos(theta) * speed,
            vy: Math.sin(phi) * Math.sin(theta) * speed,
            vz: Math.cos(phi) * speed,
            drag: 0.967,
            gravity: 0.043,
            life: 1.0,
            decay: 0.0085 + Math.random() * 0.0045,
            color: startPal[1],
            altColor: endPal[1],
            size: 2.1 + Math.random() * 1.2,
            trail: [],
            maxTrail: 10,
            strobe: i % 5 === 0,
          });
        }
        return;
      }

      // 4. Splitting Multi-Color Crossette (Comets that burst into colorful mini-stars mid-air!)
      if (type === 'crossette') {
        const count = 34;
        for (let i = 0; i < count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 4.2 + Math.random() * 1.6;
          const pal = SATELLITE_COLORS[i % SATELLITE_COLORS.length];
          particles.push({
            x,
            y,
            z,
            vx: Math.sin(phi) * Math.cos(theta) * speed,
            vy: Math.sin(phi) * Math.sin(theta) * speed,
            vz: Math.cos(phi) * speed,
            drag: 0.965,
            gravity: 0.044,
            life: 1.0,
            decay: 0.022,
            color: pal[1],
            size: 2.8,
            trail: [],
            maxTrail: 8,
            strobe: false,
            splitPalette: pal,
          });
        }
        return;
      }

      // 5. Golden & Rainbow-Tipped Willow / Kamuro Rain
      if (type === 'willow') {
        const count = 60;
        for (let i = 0; i < count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 3.2 + Math.random() * 2.9;
          const tipPal = multiPals[i % multiPals.length];
          particles.push({
            x,
            y,
            z,
            vx: Math.sin(phi) * Math.cos(theta) * speed,
            vy: Math.sin(phi) * Math.sin(theta) * speed - 0.6,
            vz: Math.cos(phi) * speed,
            drag: 0.974,
            gravity: 0.066,
            life: 1.0,
            decay: 0.0055 + Math.random() * 0.0035,
            color: HANABI_PALETTES.gold[i % 4],
            altColor: tipPal[1],
            size: 2.0 + Math.random() * 1.1,
            trail: [],
            maxTrail: 14,
            strobe: i % 4 === 0,
          });
        }
        return;
      }

      // 6. Silver-Tipped Double Ring Multi-Color Bouquet
      const count = 60;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const isInner = i % 3 === 0;
        const speed = isInner ? 2.5 + Math.random() * 1.0 : 4.4 + Math.random() * 1.9;
        particles.push({
          x,
          y,
          z,
          vx: Math.sin(phi) * Math.cos(theta) * speed,
          vy: Math.sin(phi) * Math.sin(theta) * speed,
          vz: Math.cos(phi) * speed,
          drag: 0.966,
          gravity: 0.044,
          life: 1.0,
          decay: 0.0095 + Math.random() * 0.0055,
          color: isInner ? multiPals[1][1] : palette[i % 3],
          altColor: HANABI_PALETTES.silver[0],
          size: 2.0 + Math.random() * 1.2,
          trail: [],
          maxTrail: 8,
          strobe: i % 3 === 0,
        });
      }
    }

    function launchRocket(targetX, targetY, targetZ = 0, type = 'rainbowPeony', palette = null) {
      const startY = horizonY * 0.52; // relative to center
      const duration = 48 + Math.floor(Math.random() * 16);
      rockets.push({
        x: targetX * 0.65,
        y: startY,
        z: targetZ,
        tx: targetX,
        ty: targetY,
        tz: targetZ,
        vx: (targetX - targetX * 0.65) / duration,
        vy: (targetY - startY) / duration,
        vz: 0,
        age: 0,
        duration,
        type,
        palette,
        trail: [],
      });
      audioRef.current?.playLaunch();
    }

    // Launch a lavish multi-colored celebration barrage (used on Open Letter or Fire Crackers!)
    function launchCelebrationVolley() {
      const spread = Math.min(360, width * 0.36);
      launchRocket(-spread * 0.88, -80, -40, 'rainbowPeony', HANABI_PALETTES.crimson);
      setTimeout(
        () => launchRocket(spread * 0.88, -90, -25, 'colorChange', HANABI_PALETTES.cyan),
        150
      );
      setTimeout(
        () => launchRocket(0, -115, 0, 'grand', HANABI_PALETTES.gold),
        310
      );
      setTimeout(
        () => launchRocket(-spread * 0.45, -60, 35, 'crossette', HANABI_PALETTES.magenta),
        520
      );
      setTimeout(
        () => launchRocket(spread * 0.45, -65, 25, 'crossette', HANABI_PALETTES.emerald),
        660
      );
      setTimeout(
        () => launchRocket(-spread * 0.7, -110, -50, 'willow', HANABI_PALETTES.gold),
        880
      );
      setTimeout(
        () => launchRocket(spread * 0.7, -110, -50, 'willow', HANABI_PALETTES.gold),
        1020
      );
    }

    // ========================================================================
    // CHOREOGRAPHED MULTI-COLOR NEW YEAR SHOW TIMELINE
    // ========================================================================
    function startShow() {
      showStartTime = performance.now();
      rockets = [];
      particles = [];
      flashes = [];
      textParticles = [];
      activeTextLines = [];
      textStartTime = 0;
      textMode = 'none';
      setShowPhase('countdown');
      setLetterStage('hidden');
      const spread = Math.min(350, width * 0.35);

      scheduledEvents = [
        // Phase 1: Sparkling 3D Countdown (3 -> 2 -> 1) + Ascending Fuse Rockets
        { time: 150, fired: false, fn: () => morphTextParticles(['3'], { isCountdown: true }) },
        {
          time: 380,
          fired: false,
          fn: () => launchRocket(0, -75, 0, 'grand', HANABI_PALETTES.gold),
        },
        { time: 1150, fired: false, fn: () => morphTextParticles(['2'], { isCountdown: true }) },
        { time: 2150, fired: false, fn: () => morphTextParticles(['1'], { isCountdown: true }) },

        // Phase 2: Midnight Grand Multi-Color Chrysanthemum + Vivid Sky Bouquet
        {
          time: 3050,
          fired: false,
          fn: () => {
            textMode = 'none';
            activeTextLines = [];
            textParticles = [];
            setShowPhase('fireworks');
            spawnBurst(0, -75, 0, 'grand', HANABI_PALETTES.gold);
          },
        },
        {
          time: 3550,
          fired: false,
          fn: () => {
            launchRocket(-spread * 0.8, -85, -30, 'rainbowPeony', HANABI_PALETTES.crimson);
            launchRocket(spread * 0.8, -90, -20, 'colorChange', HANABI_PALETTES.cyan);
          },
        },
        {
          time: 4300,
          fired: false,
          fn: () => {
            launchRocket(-spread * 0.4, -110, 20, 'crossette', HANABI_PALETTES.magenta);
            launchRocket(spread * 0.4, -105, 10, 'crossette', HANABI_PALETTES.emerald);
            launchRocket(0, -130, -40, 'rainbowPeony', HANABI_PALETTES.violet);
          },
        },

        // Phase 3: Bold 3D Metallic + Glitter "Wishing You a Happy New Year 2027"
        {
          time: 5400,
          fired: false,
          fn: () => {
            setShowPhase('text');
            morphTextParticles(['Wishing You a Happy New Year', yearRef.current], {
              isCountdown: false,
            });
          },
        },
        {
          time: 6000,
          fired: false,
          fn: () => {
            launchRocket(-spread * 0.9, -65, -70, 'colorChange', HANABI_PALETTES.amber);
            launchRocket(spread * 0.9, -70, -70, 'rainbowPeony', HANABI_PALETTES.sapphire);
          },
        },
        {
          time: 7200,
          fired: false,
          fn: () => {
            launchRocket(-spread * 0.55, -125, -80, 'crossette', HANABI_PALETTES.magenta);
            launchRocket(spread * 0.55, -125, -80, 'silverTip', HANABI_PALETTES.cyan);
          },
        },
        {
          time: 8500,
          fired: false,
          fn: () => {
            launchRocket(-spread * 0.75, -95, -60, 'willow', HANABI_PALETTES.gold);
            launchRocket(0, -135, -90, 'rainbowPeony', HANABI_PALETTES.emerald);
            launchRocket(spread * 0.75, -95, -60, 'willow', HANABI_PALETTES.gold);
          },
        },

        // Phase 4: Reveal BIG Interactive 3D Woven Envelope
        {
          time: 10200,
          fired: false,
          fn: () => {
            setShowPhase('letterReady');
            setLetterStage('envelope');
          },
        },
      ];
    }

    // Expose engine methods to React UI
    engineRef.current = {
      replayShow: startShow,
      launchCelebrationVolley,
      launchAtScreenPos: (clientX, clientY) => {
        const rx = clientX - width * 0.5;
        const ry = Math.min(horizonY * 0.3, clientY - horizonY * 0.48);
        const types = ['rainbowPeony', 'colorChange', 'crossette', 'willow', 'grand', 'silverTip'];
        const chosenType = types[Math.floor(Math.random() * types.length)];
        const pal = SATELLITE_COLORS[Math.floor(Math.random() * SATELLITE_COLORS.length)];
        launchRocket(rx, ry, (Math.random() - 0.5) * 90, chosenType, pal);
      },
    };

    // Resize Handler
    function handleResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      horizonY = Math.floor(height * SHORELINE_RATIO);
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      sceneCanvas.width = width;
      sceneCanvas.height = horizonY;

      initStars();
      buildSkyline();
    }

    handleResize();
    startShow();

    // Pointer listeners for 3D parallax
    function handlePointerMove(e) {
      mouse.tx = (e.clientX / width - 0.5) * 2;
      mouse.ty = (e.clientY / height - 0.5) * 2;
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove);

    const rippleRandom = createRng(2701);
    const riverRipples = Array.from({ length: 100 }, () => ({
      x: rippleRandom(),
      depth: rippleRandom(),
      length: 0.4 + rippleRandom() * 0.6,
      phase: rippleRandom() * Math.PI * 2,
    }));

    function drawRiver(now) {
      const waterHeight = height - horizonY;
      const time = now * 0.001;
      const water = ctx.createLinearGradient(0, horizonY, 0, height);
      water.addColorStop(0, '#12263f');
      water.addColorStop(0.42, '#0e213b');
      water.addColorStop(1, '#07142a');
      ctx.fillStyle = water;
      ctx.fillRect(0, horizonY, width, waterHeight);

      // Flip only the background scene at the shoreline, then distort it in shallow bands.
      const reflectionScale = 0.6;
      const reflectionHeight = Math.min(waterHeight, horizonY * reflectionScale);
      ctx.save();
      ctx.translate(0, horizonY);
      ctx.scale(1, -1);
      ctx.globalCompositeOperation = 'screen';
      for (let y = 0; y < reflectionHeight;) {
        const depth = y / waterHeight;
        const bandHeight = Math.min(4 + Math.floor(depth * 4), reflectionHeight - y);
        const sourceY = Math.max(0, horizonY - (y + bandHeight) / reflectionScale);
        const swell = Math.sin(y * 0.18 - time * 2.1) * 0.65 + Math.sin(y * 0.47 + time * 1.7) * 0.35;
        const shift = swell * (0.6 + depth * 9);
        const overscan = depth * 10 + 1;
        ctx.globalAlpha = 0.78 * Math.pow(1 - depth, 1.3);
        ctx.drawImage(
          sceneCanvas, 0, sourceY, width, bandHeight / reflectionScale,
          shift - overscan, -y - bandHeight, width + overscan * 2, bandHeight
        );
        y += bandHeight;
      }
      ctx.restore();

      // Broken ribbons of light make the reflected surface read as moving water.
      ctx.save();
      ctx.fillStyle = '#86bded';
      const rippleCount = Math.min(riverRipples.length, Math.ceil(width / 5));
      for (let i = 0; i < rippleCount; i++) {
        const ripple = riverRipples[i];
        const depth = ripple.depth;
        const pulse = 0.5 + 0.5 * Math.sin(ripple.phase + time * 1.2);
        const y = horizonY + depth * waterHeight;
        const x = ripple.x * width + Math.sin(ripple.phase + time * 0.62) * (3 + depth * 12);
        const halfLength = (4 + depth * 32) * ripple.length;
        const thickness = 0.45 + depth * 0.95;
        ctx.globalAlpha = (0.06 + pulse * 0.21) * (0.65 + depth * 0.35);
        ctx.beginPath();
        ctx.moveTo(x - halfLength, y);
        ctx.quadraticCurveTo(x, y - thickness, x + halfLength, y);
        ctx.quadraticCurveTo(x, y + thickness, x - halfLength, y);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = 'rgba(180, 205, 245, 0.16)';
      ctx.fillRect(0, horizonY, width, 1);
    }

    // ========================================================================
    // MAIN 60 FPS RENDER LOOP
    // ========================================================================
    let lastAmbientBurst = performance.now();
    let lastRender = 0;

    function render(now) {
      animFrameId = requestAnimationFrame(render);
      if (document.hidden || now - lastRender < 1000 / 30) return;
      lastRender = now;
      const elapsed = now - showStartTime;

      // Trigger scheduled choreography events
      for (let i = 0; i < scheduledEvents.length; i++) {
        const ev = scheduledEvents[i];
        if (!ev.fired && elapsed >= ev.time) {
          ev.fired = true;
          ev.fn();
        }
      }

      // Rich multi-colored ambient fireworks continuously lighting the sky after the main show
      if (elapsed > 11200 && now - lastAmbientBurst > 1450) {
        lastAmbientBurst = now;
        const spread = Math.min(370, width * 0.38);
        const burstCount = Math.random() > 0.42 ? 2 : 1;
        const types = ['rainbowPeony', 'colorChange', 'crossette', 'willow', 'silverTip'];
        for (let b = 0; b < burstCount; b++) {
          const rx = (Math.random() - 0.5) * spread * 2;
          const ry = -45 - Math.random() * 105;
          const t = types[Math.floor(Math.random() * types.length)];
          const pal = SATELLITE_COLORS[Math.floor(Math.random() * SATELLITE_COLORS.length)];
          setTimeout(
            () => launchRocket(rx, ry, -40 - Math.random() * 90, t, pal),
            b * 240
          );
        }
      }

      // Smooth 3D camera parallax
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      const rotY = mouse.x * 0.14 + Math.sin(now * 0.00055) * 0.055;
      const rotX = mouse.y * 0.08 + Math.cos(now * 0.00045) * 0.025;

      // ----------------------------------------------------------------------
      // 1. DRAW SKY + FIREWORKS + SKYLINE ONTO OFFSCREEN SCENE CANVAS
      // ----------------------------------------------------------------------
      const sctx = sceneCtx;
      const skyGrad = sctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#02040d');
      skyGrad.addColorStop(0.6, '#050b1f');
      skyGrad.addColorStop(1, '#0a1633');
      sctx.fillStyle = skyGrad;
      sctx.fillRect(0, 0, width, horizonY);

      // Dynamic ambient sky glow from bursts
      if (skyGlow.intensity > 0.004) {
        const gGrad = sctx.createRadialGradient(
          width * 0.5,
          horizonY * 0.45,
          20,
          width * 0.5,
          horizonY * 0.45,
          width * 0.68
        );
        gGrad.addColorStop(
          0,
          `rgba(${Math.floor(skyGlow.r)}, ${Math.floor(skyGlow.g)}, ${Math.floor(skyGlow.b)}, ${skyGlow.intensity})`
        );
        gGrad.addColorStop(1, 'rgba(0,0,0,0)');
        sctx.fillStyle = gGrad;
        sctx.fillRect(0, 0, width, horizonY);
        skyGlow.intensity *= 0.94;
      }

      // Twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        st.phase += st.speed;
        const a = st.alpha * (0.55 + 0.45 * Math.sin(st.phase));
        sctx.fillStyle = `rgba(235, 244, 255, ${a})`;
        sctx.beginPath();
        sctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        sctx.fill();
      }

      // Additive blending for glowing rockets, flashes, fireworks & 3D text
      sctx.save();
      sctx.globalCompositeOperation = 'lighter';

      // Core Burst Flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const p = project3D(f.x, f.y, f.z, rotY * 0.35, rotX * 0.35);
        const rad = f.radius * p.scale;
        const grad = sctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, rad);
        grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
        grad.addColorStop(0.35, f.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sctx.fillStyle = grad;
        sctx.beginPath();
        sctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        sctx.fill();

        f.alpha *= 0.84;
        f.radius *= 1.06;
        if (f.alpha < 0.02) flashes.splice(i, 1);
      }

      // Ascending Fuse Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.age++;
        r.x += r.vx;
        r.y += r.vy;
        r.z += r.vz;

        const p = project3D(r.x, r.y, r.z, rotY * 0.35, rotX * 0.35);
        r.trail.push({ sx: p.sx, sy: p.sy });
        if (r.trail.length > 14) r.trail.shift();

        // Luminous ascending fuse tail
        if (r.trail.length > 1) {
          for (let t = 1; t < r.trail.length; t++) {
            const frac = t / r.trail.length;
            sctx.strokeStyle = `rgba(255, 224, 130, ${frac * 0.85})`;
            sctx.lineWidth = Math.max(1, frac * 2.6 * p.scale);
            sctx.beginPath();
            sctx.moveTo(r.trail[t - 1].sx, r.trail[t - 1].sy);
            sctx.lineTo(r.trail[t].sx, r.trail[t].sy);
            sctx.stroke();
          }
        }

        // Glowing fuse tip
        sctx.fillStyle = '#fffbe6';
        sctx.beginPath();
        sctx.arc(p.sx, p.sy, Math.max(1.8, 2.8 * p.scale), 0, Math.PI * 2);
        sctx.fill();

        if (r.age >= r.duration) {
          spawnBurst(r.x, r.y, r.z, r.type, r.palette);
          rockets.splice(i, 1);
        }
      }

      // 3D Firework Particles (with Color-Change & Crossette Mid-Air Splitting)
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.vx *= pt.drag;
        pt.vy = pt.vy * pt.drag + pt.gravity;
        pt.vz *= pt.drag;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.z += pt.vz;
        pt.life -= pt.decay;

        if (pt.life <= 0) {
          // Crossette mid-air split into colorful mini-stars!
          if (pt.splitPalette) {
            const subCount = 7;
            for (let k = 0; k < subCount; k++) {
              const a = (k / subCount) * Math.PI * 2 + Math.random() * 0.4;
              const elev = (Math.random() - 0.5) * Math.PI;
              const sp = 1.6 + Math.random() * 1.1;
              particles.push({
                x: pt.x,
                y: pt.y,
                z: pt.z,
                vx: Math.cos(elev) * Math.cos(a) * sp,
                vy: Math.cos(elev) * Math.sin(a) * sp,
                vz: Math.sin(elev) * sp,
                drag: 0.955,
                gravity: 0.04,
                life: 0.85,
                decay: 0.018 + Math.random() * 0.008,
                color: pt.splitPalette[k % pt.splitPalette.length],
                size: 1.7,
                trail: [],
                maxTrail: 5,
                strobe: k % 2 === 0,
              });
            }
          }
          particles.splice(i, 1);
          continue;
        }

        const p = project3D(pt.x, pt.y, pt.z, rotY * 0.35, rotX * 0.35);
        pt.trail.push({ sx: p.sx, sy: p.sy });
        if (pt.trail.length > pt.maxTrail) pt.trail.shift();

        // Hengiku color transition in second half of spark's life
        const activeColor = pt.altColor && pt.life < 0.48 ? pt.altColor : pt.color;

        // Strobe twinkle
        const strobeMult = pt.strobe ? (Math.sin(now * 0.04 + i) > 0 ? 1 : 0.28) : 1;
        const alpha = Math.max(0, Math.min(1, pt.life * strobeMult));

        // Draw luminous trail
        if (pt.trail.length > 1) {
          sctx.strokeStyle = activeColor;
          sctx.globalAlpha = alpha * 0.72;
          sctx.lineWidth = Math.max(0.8, pt.size * p.scale * 0.76);
          sctx.beginPath();
          sctx.moveTo(pt.trail[0].sx, pt.trail[0].sy);
          for (let t = 1; t < pt.trail.length; t++) {
            sctx.lineTo(pt.trail[t].sx, pt.trail[t].sy);
          }
          sctx.stroke();
        }

        // Draw bright spark core
        sctx.globalAlpha = alpha;
        sctx.fillStyle = activeColor;
        sctx.beginPath();
        sctx.arc(p.sx, p.sy, Math.max(0.9, pt.size * p.scale), 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.globalAlpha = 1;

      // 3D Sculpted Metallic Gold Text Core (100% Readable + 3D Depth & Glow)
      draw3DTextCore(sctx, rotY, rotX, now);

      // Dense 3D Sparkling Gold Glitter Overlay on top of the Text Core
      if (textParticles.length > 0 && textMode !== 'none') {
        const ease = textMode === 'countdown' ? 0.2 : 0.11;
        for (let i = 0; i < textParticles.length; i++) {
          const tp = textParticles[i];
          tp.x += (tp.tx - tp.x) * ease;
          tp.y += (tp.ty - tp.y) * ease;
          tp.z += (tp.tz - tp.z) * ease;
          tp.alpha = Math.min(1, tp.alpha + 0.07);

          const p = project3D(tp.x, tp.y, tp.z, rotY, rotX);
          const twinkle = 0.5 + 0.5 * Math.sin(now * 0.01 + tp.phase);

          sctx.globalAlpha = tp.alpha * twinkle * 0.9;
          sctx.fillStyle = tp.goldTone;
          const r = tp.size * p.scale;
          sctx.beginPath();
          sctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
          sctx.fill();

          // Bright white diamond sparkle glints across the gold letters
          if (twinkle > 0.92 && i % 5 === 0) {
            sctx.fillStyle = '#ffffff';
            sctx.beginPath();
            sctx.arc(p.sx, p.sy, r * 1.5, 0, Math.PI * 2);
            sctx.fill();
          }
        }
        sctx.globalAlpha = 1;
      }

      sctx.restore();

      // Draw City Skyline, Mountains, Clock Tower & Arched Bridge on top of sky
      sctx.drawImage(skylineCanvas, 0, 0);

      // ----------------------------------------------------------------------
      // 2. COMPOSITE THE BACKGROUND SCENE AND THE RIVER
      // ----------------------------------------------------------------------
      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.drawImage(sceneCanvas, 0, 0, width, horizonY);
      drawRiver(now);

      ctx.restore();
    }

    animFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  // Open BIG 3D Envelope -> Celebratory Fireworks -> Seamless 3D Opening & Letter Reveal
  const handleOpenEnvelope = useCallback(() => {
    setLetterStage('opening');
    engineRef.current?.launchCelebrationVolley();
  }, []);

  // Stable callback so 3D letter canvas never resets when stage changes
  const handleFireCrackers = useCallback(() => {
    engineRef.current?.launchCelebrationVolley();
  }, []);

  // Replay entire show
  const handleReplay = useCallback(() => {
    setCustomizeOpen(false);
    setLetterStage('hidden');
    engineRef.current?.replayShow();
  }, []);

  // Click or tap anywhere on the night sky to launch a custom multi-color Hanabi shell
  const handleCanvasClick = useCallback(
    (e) => {
      if (customizeOpen || (letterStage !== 'hidden' && letterStage !== 'envelope')) return;
      setShowHint(false);
      engineRef.current?.launchAtScreenPos(e.clientX, e.clientY);
    },
    [customizeOpen, letterStage]
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#02040d] select-none font-sans text-white">
      {/* Hidden Global Photo File Input (accessible from both Letter & Customize Drawer) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* Google Fonts & Custom Keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Great+Vibes&family=Inter:wght@300;400;500;600&display=swap');

        .font-cinzel { font-family: 'Cinzel', Georgia, serif; }
        .font-script { font-family: 'Great Vibes', cursive; }
        .font-inter { font-family: 'Inter', system-ui, sans-serif; }

        @keyframes fadeInSoft {
          0% { opacity: 0; transform: translateY(-10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fadeInSoft 1s ease-out both; }
      `}</style>

      {/* FULL-SCREEN 3D HANABI & CITYLINE CANVAS */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block w-full h-full cursor-crosshair"
      />

      {/* TOP-LEFT SUBTLE BRANDING / INTERACTION HINT */}
      <div className="pointer-events-none fixed top-4 left-4 sm:top-6 sm:left-6 z-20 flex flex-col gap-1">
        <div className="flex items-center gap-2 text-amber-200/90">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span className="font-cinzel text-xs sm:text-sm tracking-[0.22em] uppercase">
            Hanabi {yearText}
          </span>
        </div>
        {showHint && (
          <p className="font-inter text-[11px] sm:text-xs text-slate-300/75">
            Tap anywhere in the sky to launch fireworks
          </p>
        )}
      </div>

      {/* TOP-RIGHT SLEEK GLASSMORPHIC CONTROLS */}
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40 flex items-center gap-2">
        <button
          onClick={toggleSound}
          title={soundOn ? 'Mute Fireworks' : 'Enable Firework Sound'}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900/55 hover:bg-slate-800/75 border border-white/15 backdrop-blur-md text-xs font-medium text-amber-100 transition active:scale-95"
        >
          {soundOn ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          <span className="hidden sm:inline">{soundOn ? 'Sound On' : 'Sound Off'}</span>
        </button>

        <button
          onClick={handleReplay}
          title="Replay New Year Show"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900/55 hover:bg-slate-800/75 border border-white/15 backdrop-blur-md text-xs font-medium text-slate-100 transition active:scale-95"
        >
          <RotateCcw className="w-4 h-4 text-amber-200" />
          <span className="hidden md:inline">Replay</span>
        </button>

        <button
          onClick={() => {
            if (letterStage === 'hidden') {
              setLetterStage('envelope');
            } else if (letterStage === 'envelope') {
              handleOpenEnvelope();
            } else {
              setLetterStage('reading');
            }
          }}
          title="Open Surprise Letter"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/40 backdrop-blur-md text-xs font-medium text-amber-100 transition active:scale-95"
        >
          <Mail className="w-4 h-4 text-amber-300" />
          <span className="hidden sm:inline">Open Letter</span>
        </button>

        <button
          onClick={() => setCustomizeOpen(true)}
          title="Customize Name, Wish & Photo"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900/55 hover:bg-slate-800/75 border border-white/15 backdrop-blur-md text-xs font-medium text-slate-100 transition active:scale-95"
        >
          <Settings2 className="w-4 h-4 text-amber-200" />
          <span className="hidden md:inline">Customize</span>
        </button>
      </div>

      {/* UNIFIED BIG 3D ENVELOPE -> LETTER -> WORD-SWIRL TORNADO -> SKY LANTERN EXPERIENCE */}
      {letterStage !== 'hidden' && (
        <CinematicLetter3DExperience
          stage={letterStage}
          onOpen={handleOpenEnvelope}
          onStageChange={setLetterStage}
          onClose={() => setLetterStage('hidden')}
          onFireCrackers={handleFireCrackers}
          onOpenCustomize={() => setCustomizeOpen(true)}
          onUploadPhotoClick={() => fileInputRef.current?.click()}
          friendPhoto={friendPhoto}
          friendName={friendName}
          senderName={senderName}
          yearText={yearText}
          wishMessage={wishMessage}
        />
      )}

      {/* CUSTOMIZE SLIDE-OVER MODAL */}
      {customizeOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#0b1126] border-l border-amber-300/25 p-6 overflow-y-auto flex flex-col gap-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <h3 className="font-cinzel text-base tracking-wider text-amber-100 uppercase">
                  Personalize Wish
                </h3>
              </div>
              <button
                onClick={() => setCustomizeOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Friend's Photo Upload */}
            <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10">
              <img
                src={friendPhoto}
                alt="Preview"
                className="w-16 h-16 rounded-full object-cover border-2 border-amber-300/60"
              />
              <div className="flex-1">
                <p className="text-xs font-medium text-amber-100 mb-1.5">Friend&apos;s Photo</p>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/35 text-xs text-amber-100 cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Form Inputs */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Friend&apos;s Name</label>
                <input
                  type="text"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-300/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Your Name</label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-300/60"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Year</label>
                  <input
                    type="text"
                    value={yearText}
                    onChange={(e) => setYearText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-300/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">New Year Wish Message</label>
                <textarea
                  rows={6}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-sm text-white leading-relaxed focus:outline-none focus:border-amber-300/60 resize-none"
                />
              </div>
            </div>

            <div className="mt-auto pt-4 flex gap-3">
              <button
                onClick={handleReplay}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-semibold text-sm shadow-lg hover:brightness-110 transition active:scale-95"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                Preview Show
              </button>
              <button
                onClick={() => setCustomizeOpen(false)}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-sm text-white transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
