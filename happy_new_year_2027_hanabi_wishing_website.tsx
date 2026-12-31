import React, { useState, useEffect, useRef, useCallback } from 'react';
import aparnaPhoto from './assets/aparna.jpeg';

const SHORELINE_RATIO = 0.76;
const DEFAULT_RECIPIENT = 'Aparna';

type IconProps = { className?: string };
type LetterStage = 'hidden' | 'envelope' | 'opening' | 'reading' | 'swirling' | 'lantern';
type WishStyle = React.CSSProperties & Record<`--${string}`, string | number>;
type Position = { x: number; y: number; z: number };
type Velocity = { vx: number; vy: number; vz: number };
type ScreenPoint = { sx: number; sy: number };
type BurstType = 'grand' | 'rainbowPeony' | 'colorChange' | 'crossette' | 'willow' | 'silverTip';
type Palette = string[];
type Rocket = Position & Velocity & {
  tx: number;
  ty: number;
  tz: number;
  age: number;
  duration: number;
  type: BurstType;
  palette: Palette | null;
  trail: ScreenPoint[];
};
type FireworkParticle = Position & Velocity & {
  drag: number;
  gravity: number;
  life: number;
  decay: number;
  color: string;
  altColor?: string;
  splitPalette?: Palette;
  size: number;
  trail: ScreenPoint[];
  maxTrail: number;
  strobe: boolean;
};
type BurstFlash = Position & { radius: number; tint: ReturnType<typeof hexToRgb>; alpha: number };
type Star = { x: number; y: number; r: number; alpha: number; phase: number; speed: number };
type TextParticle = Position & {
  tx: number;
  ty: number;
  tz: number;
  driftAngle: number;
  driftSpeed: number;
  size: number;
  phase: number;
  goldTone: string;
  alpha: number;
};
type FireworkControls = {
  replayShow: () => void;
  launchCelebrationVolley: () => void;
  launchAtScreenPos: (x: number, y: number) => void;
};
type LetterProps = {
  stage: Exclude<LetterStage, 'hidden'>;
  onOpen: () => void;
  onStageChange: (stage: LetterStage) => void;
  onClose: () => void;
  friendName: string;
  senderName: string;
  yearText: string;
  wishMessage: string;
};

// ============================================================================
// REACT 18-SAFE INLINE SVG ICON COMPONENTS (NO EXTERNAL ICON MISMATCHES)
// ============================================================================
const IconBase = ({ children, className = 'w-4 h-4' }: React.PropsWithChildren<IconProps>) => (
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

const Volume2 = ({ className }: IconProps) => (
  <IconBase className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </IconBase>
);

const VolumeX = ({ className }: IconProps) => (
  <IconBase className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="22" y1="9" x2="16" y2="15" />
    <line x1="16" y1="9" x2="22" y2="15" />
  </IconBase>
);

const RotateCcw = ({ className }: IconProps) => (
  <IconBase className={className}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </IconBase>
);

const Mail = ({ className }: IconProps) => (
  <IconBase className={className}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </IconBase>
);

const Sparkles = ({ className }: IconProps) => (
  <IconBase className={className}>
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    <path d="M20 3v4" />
    <path d="M22 5h-4" />
    <path d="M4 17v2" />
    <path d="M5 18H3" />
  </IconBase>
);

const X = ({ className }: IconProps) => (
  <IconBase className={className}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </IconBase>
);

const Camera = ({ className }: IconProps) => (
  <IconBase className={className}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </IconBase>
);

const Play = ({ className }: IconProps) => (
  <IconBase className={className}>
    <polygon points="6 3 20 12 6 21 6 3" />
  </IconBase>
);

const Pause = ({ className }: IconProps) => (
  <IconBase className={className}>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </IconBase>
);

const PartyPopper = ({ className }: IconProps) => (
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

const Flame = ({ className }: IconProps) => (
  <IconBase className={className}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </IconBase>
);

const ArrowLeft = ({ className }: IconProps) => (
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

const FIREWORK_PARTICLE_LIMIT = 740;

// Safe Hex-to-RGB helper for real-time dynamic sky & building lighting
function hexToRgb(hex: string) {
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

// ============================================================================
// SYNTHESIZED WEB AUDIO HANABI FIREWORKS SOUND ENGINE
// ============================================================================
class HanabiAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const browser = window as Window & { webkitAudioContext?: typeof AudioContext };
      const AudioCtx = window.AudioContext || browser.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(flag: boolean) {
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

const WISH_PETAL_COUNT = 21;
const WISH_LANTERNS = [
  [8, 37, 0.34, 0.16], [19, 79, 0.43, 1.1], [31, 54, 0.26, 0.75],
  [68, 67, 0.36, 0.5], [80, 49, 0.48, 0.2], [93, 78, 0.3, 1.35],
];

let wishWeaveTexture = '';

function makeWishWeave() {
  if (wishWeaveTexture) return wishWeaveTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 650;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  for (let pass = 0; pass < 3; pass++) {
    ctx.strokeStyle = ['#ff89bb77', '#fbd1d268', '#ffc5905c'][pass];
    ctx.lineWidth = [0.85, 0.55, 0.65][pass];
    ctx.beginPath();
    for (let index = 0; index < 540; index++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const length = 20 + Math.random() * 210;
      const slant = (Math.random() - 0.5) * 10;
      ctx.moveTo(x, y);
      if (index % 3 === 0) ctx.lineTo(x + slant, y + length);
      else ctx.lineTo(x + length, y + slant);
    }
    ctx.stroke();
  }
  wishWeaveTexture = 'url("' + canvas.toDataURL() + '")';
  return wishWeaveTexture;
}

function WishThreads({ mode, words = [] }: { mode: 'weave' | 'vortex'; words?: string[] }) {
  const threadCanvas = useRef<HTMLCanvasElement>(null);
  const isVortex = mode === 'vortex';
  const wordsRef = useRef(words);
  wordsRef.current = words;

  useEffect(() => {
    const canvas = threadCanvas.current;
    const drawingContext = canvas?.getContext('2d');
    if (!drawingContext || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = drawingContext;

    // A bounded surface and two batched strokes keep the short effects inexpensive.
    const width = 660;
    const height = 490;
    const centerX = width / 2;
    const centerY = height / 2;
    const fibers = Array.from({ length: 228 }, (_, index) => {
      const angle = Math.random() * Math.PI * 2;
      return {
        x: (Math.random() - 0.5) * 393,
        y: (Math.random() - 0.5) * 237,
        angle,
        length: 16 + Math.random() * 78,
        distance: 240 + Math.random() * 260,
        delay: Math.random() * 0.25,
        vertical: index % 3 === 0,
      };
    });
    const labels = wordsRef.current;
    const duration = isVortex ? 2850 : 1450;
    const start = performance.now();
    let frameId = 0;
    let lastFrame = 0;

    function draw(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      if (progress < 1) frameId = requestAnimationFrame(draw);
      if (now - lastFrame < 31 && progress < 1) return;
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);
      const glow = isVortex
        ? Math.sin(Math.PI * progress) ** 0.75
        : Math.min(1, progress * 7) * (1 - progress);

      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        ctx.lineWidth = pass === 0 ? 0.85 : 1.3;
        ctx.strokeStyle = pass === 0 ? '#f375b6' : '#ffd39b';
        ctx.globalAlpha = glow * (pass === 0 ? 0.8 : 0.68);
        for (let i = pass; i < fibers.length; i += 2) {
          const fiber = fibers[i];
          let x, y, dx, dy;
          if (isVortex) {
            const orbit = fiber.angle + progress * (12 + fiber.y / 42);
            const radius = (118 + Math.abs(fiber.x) * 0.58) * (1 - progress * 0.65);
            x = centerX + Math.cos(orbit) * radius;
            y = centerY + fiber.y * (1 - progress * 0.63) + Math.sin(orbit) * 32 - progress * 39;
            dx = Math.sin(orbit) * fiber.length;
            dy = -Math.cos(orbit) * fiber.length * 0.22;
          } else {
            const travel = Math.max(0, progress - fiber.delay) / (1 - fiber.delay);
            const remaining = (1 - travel) ** 3;
            x = centerX + fiber.x + Math.cos(fiber.angle) * fiber.distance * remaining;
            y = centerY + fiber.y + Math.sin(fiber.angle) * fiber.distance * remaining;
            const direction = fiber.angle * remaining + (fiber.vertical ? Math.PI / 2 : 0);
            dx = Math.cos(direction) * fiber.length;
            dy = Math.sin(direction) * fiber.length;
          }
          ctx.moveTo(x - dx / 2, y - dy / 2);
          ctx.lineTo(x + dx / 2, y + dy / 2);
        }
        ctx.stroke();
      }

      if (isVortex) {
        ctx.font = 'italic 18px Georgia';
        ctx.fillStyle = '#ffdfb2';
        ctx.globalAlpha = glow * 0.88;
        labels.forEach((word, index) => {
          const orbit = index * 2.4 + progress * 13;
          const radius = 185 * (1 - progress * 0.72);
          ctx.fillText(word, centerX + Math.cos(orbit) * radius,
            centerY + Math.sin(orbit) * 43 + (index - labels.length / 2) * 13 * (1 - progress) - progress * 50);
        });
      }
    }
    frameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameId);
  }, [isVortex]);

  return <canvas ref={threadCanvas} className={isVortex ? 'wish-vortex' : 'wish-assembly'}
    width={660} height={490} aria-hidden="true" />;
}

function CinematicLetter3DExperience({
  stage, onOpen, onStageChange, onClose,
  friendName, senderName, yearText, wishMessage,
}: LetterProps) {
  const envelopeRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lanternHeadingRef = useRef<HTMLHeadingElement>(null);
  const recipient = friendName.trim() || DEFAULT_RECIPIENT;
  const recipientName = recipient.charAt(0).toUpperCase() + recipient.slice(1);
  const closed = stage === 'envelope';
  const opening = stage === 'opening';
  const reading = stage === 'reading';
  const swirling = stage === 'swirling';

  useEffect(() => {
    if (closed) envelopeRef.current?.style.setProperty('--wish-weave', makeWishWeave());
  }, [closed]);

  useEffect(() => {
    if (reading) closeRef.current?.focus({ preventScroll: true });
    if (stage === 'lantern') lanternHeadingRef.current?.focus({ preventScroll: true });
    if (!opening && !swirling) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = opening ? 3500 : 2850;
    const timer = window.setTimeout(
      () => onStageChange(opening ? 'reading' : 'lantern'),
      reducedMotion ? 0 : duration,
    );
    return () => window.clearTimeout(timer);
  }, [opening, reading, stage, swirling, onStageChange]);

  const paragraphs = wishMessage.split(/\n\s*\n/);
  const fragments = wishMessage.match(/[\p{L}’'-]{4,}/gu) || [];
  const wordStride = Math.max(1, Math.floor(fragments.length / 12));
  const swirlingWords = fragments.filter((_, index) => index % wordStride === 0).slice(0, 12);

  return (
    <div className={'wish-experience stage-' + stage} onKeyDown={(event) => {
      if (event.key === 'Escape') onClose();
    }}>
      <style>{`
        .wish-experience {
          --rose: #f7a0c7;
          --gold: #f9dca5;
          --cover-width: min(680px, calc(100% - 32px), 93dvh);
          --cover-bottom: calc(24% + max(38px, 5dvh));
          position: fixed; inset: 0; z-index: 30;
          display: grid;
          padding: max(76px, calc(env(safe-area-inset-top) + 62px)) clamp(14px, 4vw, 44px)
            max(24px, calc(env(safe-area-inset-bottom) + 16px));
          pointer-events: none; color: #fff0e9; isolation: isolate;
        }
        .wish-experience::before {
          content: ''; position: fixed; inset: 0; z-index: -1;
          background: radial-gradient(ellipse at 50% 49%, #452045bc, #0b091bd9 72%, #070715eb);
          opacity: .46; transition: opacity .8s;
        }
        .stage-opening::before { opacity: .74; }
        .stage-reading::before, .stage-swirling::before, .stage-lantern::before { opacity: .94; }
        .stage-reading, .stage-lantern { overflow: auto; overscroll-behavior: contain; pointer-events: auto; }
        .wish-envelope {
          position: absolute; left: 50%; bottom: var(--cover-bottom);
          width: var(--cover-width); aspect-ratio: 1.64; transform: translateX(-50%);
          perspective: 1100px; transition: bottom .75s ease, transform .75s ease;
        }
        .stage-opening .wish-envelope { bottom: 22%; transform: translateX(-50%) scale(.94); }
        .wish-envelope-shell { position: absolute; inset: 0; animation: wish-weave-in 1.45s ease both; }
        .wish-envelope-base, .wish-pocket, .wish-flap {
          position: absolute; inset: 0;
          background-image: var(--wish-weave, none), radial-gradient(ellipse at 50% 40%, #a94275, #2b173f 87%);
          background-size: cover;
        }
        .wish-envelope-base {
          border: 1px solid #ffafda; border-radius: 5px;
          box-shadow: 0 0 24px #f77cb07d, 0 20px 80px #110a1fd0, inset 0 0 38px #d05a9277;
        }
        .wish-pocket {
          z-index: 4; inset: 1px; clip-path: polygon(0 0, 50% 57%, 100% 0, 100% 100%, 0 100%);
          border-bottom: 1px solid #f2a4c5; border-radius: 4px;
        }
        .wish-fold {
          position: absolute; inset: 0; z-index: 5;
          background: linear-gradient(33deg, transparent 49.8%, #ffb1d1c9 50%, transparent 50.2%) bottom left / 51% 48% no-repeat,
            linear-gradient(-33deg, transparent 49.8%, #ffb1d1c9 50%, transparent 50.2%) bottom right / 51% 48% no-repeat;
          pointer-events: none;
        }
        .wish-flap {
          z-index: 6; bottom: auto; height: 61%; transform-origin: top;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          border-top: 1px solid #ffcae4; filter: brightness(1.28);
        }
        .wish-flap::after { content: ''; position: absolute; inset: 0; border: 1px solid #ffedcf; }
        .wish-rose {
          position: absolute; z-index: 7; top: 56%; left: 50%; transform: translate(-50%, -50%);
          width: clamp(55px, 13%, 94px); aspect-ratio: 1; border-radius: 50%;
          background: radial-gradient(circle, #f67a99 4%, #b82c64 43%, #601839 73%, transparent 74%);
          filter: drop-shadow(0 0 15px #ff76ab9c);
        }
        .wish-petal {
          position: absolute; inset: 50% 39% 12%; border-radius: 50% 30% 62% 40%;
          transform-origin: 50% 0;
          transform: rotate(var(--petal-angle)) scale(var(--petal-size));
          background: linear-gradient(130deg, #531439 6%, #c94476 48%, #ff9fb3 80%, #92224d 100%);
          box-shadow: inset 0 0 1px #fbc39e;
        }
        .wish-cover-name {
          position: absolute; z-index: 5; bottom: 10%; width: 100%; padding: 0 16px;
          text-align: center; font: clamp(25px, 4vw, 45px)/1.15 'Great Vibes', Georgia, serif;
          text-shadow: 0 0 10px #6b1948; overflow-wrap: anywhere;
        }
        .wish-open {
          position: absolute; z-index: 8; inset: 0; border-radius: 6px;
          pointer-events: auto; cursor: pointer;
        }
        .wish-open:focus-visible { outline: 2px solid var(--gold); outline-offset: 6px; }
        .wish-open-label {
          position: absolute; top: calc(100% + 16px); left: 0; right: 0;
          color: var(--gold); font: 600 12px/1.4 Inter, system-ui, sans-serif;
          letter-spacing: .14em; text-transform: uppercase;
        }
        .wish-assembly, .wish-vortex {
          position: absolute; pointer-events: none; object-fit: fill;
        }
        .wish-assembly { width: 166%; height: 200%; max-width: none; left: -33%; top: -50%; z-index: 9; }
        .wish-vortex { width: min(700px, 113vw); height: auto; left: 50%; top: 47%; transform: translate(-50%, -50%); z-index: 12; }
        .wish-keepsake {
          position: absolute; left: 10%; right: 10%; top: 5%; bottom: 5%; z-index: 3;
          opacity: 0; display: grid; grid-template-rows: auto minmax(0, 1fr);
          justify-items: center; row-gap: 5px; padding: clamp(7px, 1.6vw, 16px);
          background: linear-gradient(130deg, #733b60, #261931);
          border: 1px solid var(--gold); border-radius: 5px;
          font: clamp(21px, 4.25vw, 47px)/1.18 'Great Vibes', Georgia, serif;
          color: var(--gold); overflow: hidden;
        }
        .wish-keepsake-title { text-align: center; max-width: 100%; overflow-wrap: anywhere; }
        .wish-keepsake img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
        .stage-opening .wish-flap { animation: wish-flip 1.06s .22s ease-in-out both; }
        .stage-opening .wish-rose { animation: wish-seal-release .72s ease both; }
        .stage-opening .wish-petal { animation: wish-petal-release .72s ease-out both; }
        .stage-opening .wish-pocket, .stage-opening .wish-envelope-base,
        .stage-opening .wish-fold, .stage-opening .wish-cover-name { animation: wish-pocket-away 3.5s ease both; }
        .stage-opening .wish-keepsake { animation: wish-card-lift 3.5s cubic-bezier(.22,.68,.28,1) both; }
        .wish-paper {
          width: min(740px, 100%); align-self: center; justify-self: center; position: relative;
          isolation: isolate; padding: 42px clamp(28px, 6vw, 66px) 38px;
          border: 1px solid #b18967; border-radius: 16px;
          background:
            radial-gradient(ellipse at 50% -12%, #754450a6, transparent 46%),
            repeating-linear-gradient(128deg, #f0bfac09 0 1px, transparent 1px 5px),
            linear-gradient(155deg, #3d2339, #261a31 39%, #151327 100%);
          box-shadow: 0 26px 90px #060411c9, 0 0 32px #d985ab20, inset 0 0 0 5px #160e2166;
          animation: wish-paper-turn .95s cubic-bezier(.18,.72,.26,1) both;
        }
        .wish-paper::before {
          content: ''; position: absolute; inset: 9px; z-index: -1;
          border: 1px solid #edc89346; border-radius: 10px; pointer-events: none;
          background:
            radial-gradient(circle, #f6d398 0 1.5px, transparent 2.5px) top 5px left 5px / 8px 8px no-repeat,
            radial-gradient(circle, #f6d398 0 1.5px, transparent 2.5px) top 5px right 5px / 8px 8px no-repeat,
            radial-gradient(circle, #f6d398 0 1.5px, transparent 2.5px) bottom 5px left 5px / 8px 8px no-repeat,
            radial-gradient(circle, #f6d398 0 1.5px, transparent 2.5px) bottom 5px right 5px / 8px 8px no-repeat;
        }
        .wish-letter-heading { display: grid; justify-items: center; text-align: center; }
        .wish-crest {
          display: grid; place-items: center; position: relative;
          width: 53px; height: 53px; margin-bottom: 13px;
          border: 1px solid #ecc68e; border-radius: 50%; color: #ffe3ab;
          background: radial-gradient(circle at 35% 22%, #a77374, #5b304f 55%, #2a1736);
          box-shadow: 0 0 18px #f3ac9a28, inset 0 0 0 3px #4d284b, inset 0 0 0 4px #efc69485;
          font: 27px/1 Georgia, serif; text-shadow: 0 0 10px #ffc9806b;
        }
        .wish-crest::before, .wish-crest::after {
          content: ''; position: absolute; top: 50%; width: clamp(32px, 12vw, 99px); height: 1px;
        }
        .wish-crest::before { right: calc(100% + 12px); background: linear-gradient(90deg, transparent, #f3ca9a9c); }
        .wish-crest::after { left: calc(100% + 12px); background: linear-gradient(90deg, #f3ca9a9c, transparent); }
        .wish-paper-header {
          color: #f7bece; font: 600 10px/1.5 Inter, system-ui, sans-serif;
          letter-spacing: .28em; text-transform: uppercase;
        }
        .wish-photo {
          display: block; width: auto; height: auto; max-width: 100%; max-height: min(430px, 48dvh);
          object-fit: contain; border-radius: 4px; border: 1px solid #f2b8cd80; margin: 19px auto 22px;
        }
        .wish-salutation, .wish-lantern-heading {
          color: var(--gold); font: clamp(35px, 6vw, 54px)/1.14 'Great Vibes', Georgia, serif;
          margin: 20px 0;
        }
        .wish-salutation .wish-heart { font-family: system-ui, sans-serif; font-size: .61em; vertical-align: .12em; }
        .wish-letter-heading .wish-salutation {
          margin: 10px 0 22px; max-width: 100%; overflow-wrap: anywhere;
          color: #ffe3ac; text-shadow: 0 1px 12px #f4b98735;
        }
        .wish-message {
          position: relative; max-width: 58ch; margin-inline: auto; padding: 19px clamp(14px, 3vw, 28px);
          border-block: 1px solid #ecc29036; text-align: left;
          background: linear-gradient(90deg, transparent, #170f2373 14% 86%, transparent);
        }
        .wish-paragraph {
          font: clamp(16px, 1.75vw, 19px)/1.65 Georgia, serif; margin: 0 0 14px;
          white-space: pre-wrap; overflow-wrap: anywhere;
          animation: wish-ink .9s ease both; animation-delay: var(--ink-delay);
        }
        .wish-paragraph:last-child { margin-bottom: 0; }
        .wish-paragraph:first-child::first-letter {
          float: left; margin: .04em .17em 0 0;
          font: 2.7em/.83 Georgia, serif; color: #f5ce93;
        }
        .wish-signature {
          color: #f6d6b0; margin-top: 18px;
          font: 25px/1.28 'Great Vibes', Georgia, serif; animation: wish-ink .9s ease both;
          animation-delay: var(--ink-delay);
        }
        .wish-sender { display: block; margin-top: 3px; color: #ffe3a8; font-size: 37px; }
        .wish-letter-footer { text-align: center; }
        .wish-letter-footer .wish-actions { justify-content: center; margin-top: 18px; }
        .wish-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 24px; }
        .wish-actions button {
          padding: 10px 15px; border-radius: 22px; border: 1px solid #f4c2d075;
          color: #ffe8ed; background: #fff1; cursor: pointer; font: 500 13px Inter, system-ui, sans-serif;
        }
        .wish-actions .wish-release {
          background: linear-gradient(125deg, #f9e1ac 4%, #e2ad74 55%, #f1d39e 100%);
          border-color: #f5dca8; color: #2f1b25; font-weight: 700;
          box-shadow: 0 4px 16px #ecb78336, inset 0 1px 0 #fff2cd;
        }
        .wish-actions button:hover { border-color: #ffe2aa; filter: brightness(1.1); }
        .wish-actions button:focus-visible, .wish-close:focus-visible { outline: 2px solid #f9dca5; outline-offset: 3px; }
        .wish-close {
          position: absolute; right: 12px; top: 11px; display: grid; place-items: center;
          width: 40px; height: 40px; border-radius: 50%; background: #fff1;
          font: 24px/1 Georgia, serif; color: var(--gold); cursor: pointer;
        }
        .stage-swirling .wish-paper { animation: wish-unravel 2.1s ease both; }
        .stage-swirling .wish-paper .wish-paragraph, .stage-swirling .wish-paper .wish-signature { animation: none; }
        .wish-lantern-scene {
          position: relative; align-self: center; justify-self: stretch; text-align: center;
          display: grid; justify-items: center; min-height: 420px;
        }
        .wish-lantern {
          position: relative; overflow: hidden; isolation: isolate;
          width: min(410px, 79vw, max(280px, 62dvh)); aspect-ratio: 0.85;
          border-radius: 46% 46% 31% 31% / 34% 34% 46% 46%;
          background: repeating-linear-gradient(93deg, transparent 0 18px, #9d336b49 19px 20px),
            repeating-linear-gradient(0deg, transparent 0 13px, #ffd5a449 14px 15px),
            radial-gradient(ellipse at 50% 93%, #fff3be, #efa465 48%, #ba5b85 79%, #58264a 100%);
          box-shadow: 0 8px 62px #ef976b8c, inset 0 -12px 22px #fff0be88;
          color: #572846; display: grid; place-items: center;
          animation: wish-rise 2.7s cubic-bezier(.17,.56,.25,1) both;
        }
        .wish-lantern-portrait {
          position: absolute; inset: 12% 10% 14%;
          display: flex; align-items: center; justify-content: center;
        }
        .wish-lantern-portrait img {
          display: block; width: auto; height: auto; max-width: 100%; max-height: 100%;
          object-fit: contain; filter: sepia(.12) saturate(.94); opacity: .94;
          mask-image: linear-gradient(90deg, transparent, #000 13% 87%, transparent),
            linear-gradient(180deg, transparent, #000 10% 83%, transparent);
          mask-composite: intersect;
        }
        .wish-lantern-portrait::after {
          content: ''; position: absolute; inset: -16% -13%; pointer-events: none;
          background:
            repeating-linear-gradient(93deg, transparent 0 18px, #64334d31 19px 20px),
            linear-gradient(0deg, #fff0aaca 5%, transparent 38% 72%, #ef90a558);
        }
        .wish-lantern::after {
          position: absolute; content: ''; height: 5%; bottom: 3%; left: 24%; right: 24%;
          border-radius: 50%; background: #fff7c3; box-shadow: 0 0 20px #fff3bd;
        }
        .wish-lantern-fleet { position: absolute; inset: -5% 0 0; pointer-events: none; overflow: hidden; }
        .wish-lantern-fleet .wish-lantern {
          position: absolute; width: calc(140px * var(--scale)); left: var(--x); top: var(--y);
          animation: wish-rise 4s var(--delay) ease both; opacity: .65;
        }
        .wish-lantern-scene .wish-actions { justify-content: center; position: relative; }
        @keyframes wish-weave-in { 0%, 15% { opacity: 0; } 100% { opacity: 1; } }
        @keyframes wish-seal-release {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          36% { opacity: 1; transform: translate(-50%, -52%) scale(1.12); }
          100% { opacity: 0; transform: translate(-50%, -62%) scale(1.67) rotate(17deg); }
        }
        @keyframes wish-petal-release {
          from { transform: rotate(var(--petal-angle)) scale(var(--petal-size)); }
          to { transform: rotate(var(--petal-angle)) translateY(46px) scale(.35); }
        }
        @keyframes wish-flip {
          0% { transform: rotateX(0); z-index: 6; opacity: 1; }
          50% { transform: rotateX(90deg); z-index: 6; opacity: 1; }
          51% { z-index: 2; }
          76% { transform: rotateX(180deg); z-index: 2; opacity: 1; }
          100% { transform: rotateX(180deg); z-index: 2; opacity: 0; visibility: hidden; }
        }
        @keyframes wish-pocket-away {
          0%, 54% { transform: none; opacity: 1; }
          90%, 100% { transform: translateY(26%) rotateX(39deg) scale(.84); opacity: 0; }
        }
        @keyframes wish-card-lift {
          0%, 31% { opacity: 0; transform: none; }
          44% { opacity: 1; transform: translateY(-23%) rotateX(-19deg); }
          65% { opacity: 1; transform: translateY(-69%) rotateX(14deg) scale(1.03); }
          83% { opacity: 1; transform: translateY(-36%) rotateX(0) scale(1.24); }
          100% { opacity: .15; transform: translateY(-28%) scale(1.32); }
        }
        @keyframes wish-paper-turn {
          from { opacity: .15; transform: perspective(1000px) translateY(-13px) rotateX(8deg) scale(.91); }
          to { opacity: 1; transform: none; }
        }
        @keyframes wish-ink {
          from { opacity: 0; clip-path: inset(0 100% 0 0); }
          to { opacity: 1; clip-path: inset(0); }
        }
        @keyframes wish-unravel {
          0% { opacity: 1; transform: none; }
          100% { opacity: 0; transform: translateY(-24px) rotate(-6deg) scale(.5); }
        }
        @keyframes wish-rise {
          from { opacity: 0; transform: translateY(114px) scale(.62); }
          to { transform: translateY(-10px); }
        }
        @media (max-width: 540px) {
          .wish-paper { padding: 31px 20px 26px; border-radius: 13px; }
          .wish-crest { width: 44px; height: 44px; margin-bottom: 10px; font-size: 23px; }
          .wish-letter-heading .wish-salutation { margin-bottom: 16px; }
          .wish-message { padding-block: 14px; }
          .wish-close { width: 44px; height: 44px; top: 7px; right: 7px; }
          .wish-paragraph { line-height: 1.6; }
          .wish-actions button { min-height: 44px; }
          .wish-actions .wish-release { flex-basis: 100%; }
          .wish-lantern-scene { min-height: 350px; }
          .wish-lantern-fleet .wish-lantern { width: calc(95px * var(--scale)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .wish-experience::before, .wish-envelope { transition: none; }
          .wish-experience * { animation: none !important; }
        }
      `}</style>

      {(closed || opening) && (
        <div className="wish-envelope" ref={envelopeRef}>
          <div className="wish-envelope-shell" aria-hidden="true">
            <div className="wish-envelope-base" />
            {opening && (
              <div className="wish-keepsake">
                <p className="wish-keepsake-title">Happy New Year {recipientName}</p>
                <img src={aparnaPhoto} alt="" />
              </div>
            )}
            <div className="wish-pocket" />
            <div className="wish-fold" />
            <div className="wish-flap" />
            <div className="wish-rose">
              {Array.from({ length: WISH_PETAL_COUNT }, (_, index) => (
                <span className="wish-petal" key={index} style={{
                  '--petal-angle': (index * 137.5) + 'deg',
                  '--petal-size': 1.08 - index * 0.037,
                } as WishStyle} />
              ))}
            </div>
            <span className="wish-cover-name">For {recipientName}</span>
          </div>
          {closed && <WishThreads mode="weave" />}
          {closed && (
            <button className="wish-open" onClick={onOpen}>
              <span className="wish-open-label">Open your letter</span>
            </button>
          )}
        </div>
      )}

      {(reading || swirling) && (
        <article className="wish-paper" aria-label="Your New Year letter" aria-hidden={swirling || undefined}>
          <button className="wish-close" ref={closeRef} onClick={onClose} disabled={swirling} aria-label="Close letter">×</button>
          <header className="wish-letter-heading">
            <span className="wish-crest" aria-hidden="true">✦</span>
            <p className="wish-paper-header">New Year · {yearText}</p>
            <h2 className="wish-salutation">Hey, {recipientName} <span className="wish-heart">❤️</span></h2>
          </header>
          <img className="wish-photo" src={aparnaPhoto} alt="Aparna" />
          <div className="wish-message">
            {paragraphs.map((paragraph, index) => (
              <p className="wish-paragraph" style={{ '--ink-delay': (0.45 + index * 0.52) + 's' } as WishStyle} key={index}>{paragraph}</p>
            ))}
          </div>
          <footer className="wish-letter-footer">
            <p className="wish-signature" style={{ '--ink-delay': (0.45 + paragraphs.length * 0.52) + 's' } as WishStyle}>
              Here’s to more good memories,<span className="wish-sender">{senderName}</span>
            </p>
            {reading && (
              <div className="wish-actions">
                <button className="wish-release" onClick={() => onStageChange('swirling')}>Release the lantern</button>
              </div>
            )}
          </footer>
        </article>
      )}
      {swirling && <WishThreads mode="vortex" words={swirlingWords} />}
      {stage === 'lantern' && (
        <div className="wish-lantern-scene">
          <div className="wish-lantern-fleet" aria-hidden="true">
            {WISH_LANTERNS.map(([x, y, scale, delay]) => (
              <div className="wish-lantern" key={x} style={{
                '--x': x + '%', '--y': y + '%', '--scale': scale, '--delay': delay + 's',
              } as WishStyle} />
            ))}
          </div>
          <h2 className="wish-lantern-heading" tabIndex={-1} ref={lanternHeadingRef}>Here’s to a brighter {yearText}.</h2>
          <div className="wish-lantern">
            <div className="wish-lantern-portrait"><img src={aparnaPhoto} alt="Aparna" /></div>
          </div>
          <div className="wish-actions">
            <button onClick={() => onStageChange('reading')}>Read again</button>
            <button onClick={onClose}>Back to the fireworks</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  // Personalization state
  const [friendName, setFriendName] = useState(DEFAULT_RECIPIENT);
  const [senderName, setSenderName] = useState('Alisha');
  const [yearText, setYearText] = useState('2027');
  const [wishMessage, setWishMessage] = useState(
    "Happy New Year! I’m really glad we got to know each other. Our little conversations and random laughs have made ordinary days a lot more fun.\n\nI hope this year brings you plenty of reasons to smile, the courage to try something new, and a few lovely surprises along the way. I’ll be cheering you on.\n\nHere’s to more good conversations, silly jokes, and memories worth keeping. Hope 2027 is kind to you — you deserve a really good year."
  );

  // UI & Show state
  const [soundOn, setSoundOn] = useState(false);
  const [showPhase, setShowPhase] = useState('countdown'); // countdown | fireworks | text | letterReady
  // Unified 3D Letter Stage: 'hidden' | 'envelope' | 'opening' | 'reading' | 'swirling' | 'lantern'
  const [letterStage, setLetterStage] = useState<LetterStage>('hidden');
  const [customizeOpen, setCustomizeOpen] = useState(false);

  // Refs for canvas engine & audio
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HanabiAudioEngine | null>(null);
  const engineRef = useRef<FireworkControls | null>(null);
  const yearRef = useRef(yearText);

  useEffect(() => {
    function openEditorFromLink() {
      if (window.location.hash !== '#edit') return;
      const previewUrl = new URL(window.location.href);
      previewUrl.hash = '';
      window.history.replaceState(window.history.state, '', previewUrl);
      setCustomizeOpen(true);
    }

    openEditorFromLink();
    window.addEventListener('hashchange', openEditorFromLink);
    return () => window.removeEventListener('hashchange', openEditorFromLink);
  }, []);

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

  // ==========================================================================
  // MAIN 3D HANABI, RAY-TRACED REFLECTIONS & SKYLINE CANVAS ENGINE
  // ==========================================================================
  useEffect(() => {
    const displayCanvas = canvasRef.current;
    if (!displayCanvas) return;
    const canvas = displayCanvas;

    // Offscreen canvases for the mirrored scene, static skyline and sampled text.
    const sceneCanvas = document.createElement('canvas');
    const skylineCanvas = document.createElement('canvas');
    const textSampleCanvas = document.createElement('canvas');
    const displayContext = canvas.getContext('2d');
    const sceneContext = sceneCanvas.getContext('2d');
    const skylineContext = skylineCanvas.getContext('2d');
    const textContext = textSampleCanvas.getContext('2d');
    if (!displayContext || !sceneContext || !skylineContext || !textContext) return;
    const ctx = displayContext;
    const sceneCtx = sceneContext;
    const skylineCtx = skylineContext;
    const textSampleCtx = textContext;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let horizonY = Math.floor(height * SHORELINE_RATIO);
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    // 3D Camera & Mouse Parallax state
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const focalLength = 720;

    // Ambient sky glow from firework bursts.
    const skyGlow = { r: 0, g: 0, b: 0, intensity: 0 };

    // Scene Entities
    let stars: Star[] = [];
    let rockets: Rocket[] = [];
    let particles: FireworkParticle[] = [];
    let flashes: BurstFlash[] = [];
    let textParticles: TextParticle[] = [];

    // Show Timeline State
    let showStartTime = performance.now();
    let scheduledEvents: { time: number; fired: boolean; fn: () => void }[] = [];
    let textMode: 'none' | 'countdown' | 'greeting' = 'none';
    let activeTextLines: string[] = [];
    let textStartTime = 0;
    let animFrameId: number;

    // Seeded pseudo-random generator for stable, realistic architectural skyline
    function createRng(seed: number) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }

    // Project 3D (x, y, z) relative to sky center into 2D screen coordinates
    function project3D(x: number, y: number, z: number, rotY = 0, rotX = 0) {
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

      const sctx = skylineCtx;
      sctx.clearRect(0, 0, skylineCanvas.width, skylineCanvas.height);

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
      const drawRidge = (amp1: number, amp2: number, baseH: number, topCol: string, botCol: string, seedOff: number) => {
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
      const drawBuilding = (bx: number, bw: number, bh: number, layer: 'far' | 'near') => {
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
    function getTextLayout(isCountdown: boolean) {
      if (isCountdown) {
        return {
          kind: 'countdown' as const,
          cw: Math.min(480, Math.max(260, Math.floor(width * 0.6))),
          ch: 240,
          countdownSize: Math.min(185, Math.floor(width * 0.28)),
        };
      }
      const topSize = Math.max(12, Math.min(54, Math.floor(width * 0.044)));
      const heroSize = Math.max(78, Math.min(168, Math.floor(width * 0.145)));
      return {
        kind: 'greeting' as const,
        cw: Math.min(1140, Math.max(360, Math.floor(width * 0.94))),
        ch: Math.max(260, Math.floor(topSize * 2.5 + heroSize * 1.45)),
        topSize,
        heroSize,
      };
    }

    function sampleTextTo3D(lines: string[], { isCountdown = false } = {}) {
      const layout = getTextLayout(isCountdown);
      const { cw, ch } = layout;

      textSampleCanvas.width = cw;
      textSampleCanvas.height = ch;
      const tctx = textSampleCtx;
      tctx.clearRect(0, 0, cw, ch);
      tctx.textAlign = 'center';
      tctx.textBaseline = 'middle';
      tctx.fillStyle = '#ffffff';

      if (layout.kind === 'countdown') {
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

    function morphTextParticles(lines: string[], { isCountdown = false } = {}) {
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
    function easeOutBack(t: number) {
      const c1 = 1.45;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    // Draw Cinematic Per-Character 3D Kinetic Reveal + Volumetric Light Sweep Gold Text
    function draw3DTextCore(sctx: CanvasRenderingContext2D, rotY: number, rotX: number, now: number) {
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

      const drawAnimated3DLine = (text: string, fontSize: number, yOffset3D: number, isHero: boolean, delayStart: number, staggerMs: number) => {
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

      if (layout.kind === 'countdown') {
        drawAnimated3DLine(activeTextLines[0], layout.countdownSize, -30, true, 0, 0);
      } else {
        drawAnimated3DLine(activeTextLines[0], layout.topSize, -layout.ch * 0.28 - 22, false, 0, 38);
        drawAnimated3DLine(activeTextLines[1], layout.heroSize, layout.ch * 0.16 - 22, true, 520, 115);
      }
    }

    // ========================================================================
    // 3D MULTI-COLOR HANABI FIREWORK LAUNCH & BURST PHYSICS
    // ========================================================================
    function addSkyGlow(hex: string, amount = 0.28) {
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

    function spawnBurst(x: number, y: number, z: number, type: BurstType = 'rainbowPeony', customPalette: Palette | null = null) {
      const remaining = FIREWORK_PARTICLE_LIMIT - particles.length;
      if (remaining < 12) return;
      const density = width < 640 ? 0.73 : 1;
      const countFor = (count: number) => Math.min(remaining, Math.round(count * density));
      const multiPals = pickDistinctPalettes(4);
      const palette = customPalette || multiPals[0];

      // Tint the brief glow with the same color family as the sparks.
      flashes.push({
        x,
        y,
        z,
        radius: type === 'grand' ? 112 : 68,
        tint: hexToRgb(palette[1]),
        alpha: 0.95,
      });
      addSkyGlow(palette[1], type === 'grand' ? 0.38 : 0.24);

      if (audioRef.current) {
        audioRef.current.playBoom(type === 'grand' ? 1.25 : 0.88);
        if (type === 'grand' || type === 'willow' || type === 'silverTip' || type === 'crossette') {
          setTimeout(() => audioRef.current?.playCrackle(type === 'grand' ? 10 : 6), 250);
        }
      }

      // 1. Grand Chrysanthemum with colorful satellite peony clusters
      if (type === 'grand') {
        const count = Math.min(Math.floor(remaining * 0.45), Math.round(220 * density));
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
            altColor: i % 3 === 0 ? HANABI_PALETTES.gold[1] : multiPals[i % multiPals.length][3],
            size: 2.3 + Math.random() * 1.4,
            trail: [],
            maxTrail: 9,
            strobe: i % 4 === 0,
          });
        }

        const satCount = width < 640 ? 6 : 8;
        const sparksPerSatellite = Math.min(Math.round(42 * density), Math.floor((remaining - count) / satCount));
        for (let s = 0; s < satCount; s++) {
          const angle = (s / satCount) * Math.PI * 2;
          const sx = x + Math.cos(angle) * 74;
          const sy = y + Math.sin(angle) * 56;
          const sz = z + (Math.random() - 0.5) * 64;
          const satPal = SATELLITE_COLORS[s];
          for (let j = 0; j < sparksPerSatellite; j++) {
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
              color: satPal[j % 4 === 0 ? 3 : 1],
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
        const count = countFor(175);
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
            color: bandPal[i % 4 === 0 ? 3 : 1],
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
        const count = countFor(155);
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
        const count = countFor(34);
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
        const count = countFor(150);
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
      const count = countFor(150);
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

    function launchRocket(targetX: number, targetY: number, targetZ = 0, type: BurstType = 'rainbowPeony', palette: Palette | null = null) {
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
            setLetterStage((stage) => stage === 'hidden' ? 'envelope' : stage);
          },
        },
      ];
    }

    // Expose engine methods to React UI
    engineRef.current = {
      replayShow: startShow,
      launchCelebrationVolley,
      launchAtScreenPos: (clientX: number, clientY: number) => {
        const rx = clientX - width * 0.5;
        const ry = Math.min(horizonY * 0.3, clientY - horizonY * 0.48);
        const types: BurstType[] = ['rainbowPeony', 'colorChange', 'crossette', 'willow', 'grand', 'silverTip'];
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
    function handlePointerMove(e: PointerEvent) {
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

    function drawRiver(now: number) {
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

    function render(now: number) {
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
        const types: BurstType[] = ['rainbowPeony', 'colorChange', 'crossette', 'willow', 'silverTip'];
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

      // Composite the halos normally so simultaneous bursts don't add up to a white disk.
      sctx.save();

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const p = project3D(f.x, f.y, f.z, rotY * 0.35, rotX * 0.35);
        const rad = f.radius * p.scale;
        const grad = sctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, rad);
        const { r, g, b } = f.tint;
        // A pale, tinted rim expands around the colored trails.
        const lightTint = [r, g, b].map((channel) => Math.round((channel + 255) / 2)).join(', ');
        grad.addColorStop(0, `rgba(255, 245, 226, ${f.alpha * 0.58})`);
        grad.addColorStop(0.27, `rgba(${r}, ${g}, ${b}, ${f.alpha * 0.24})`);
        grad.addColorStop(0.46, `rgba(${r}, ${g}, ${b}, ${f.alpha * 0.1})`);
        grad.addColorStop(0.64, `rgba(${lightTint}, ${f.alpha * 0.82})`);
        grad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, ${f.alpha * 0.36})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        sctx.fillStyle = grad;
        sctx.beginPath();
        sctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        sctx.fill();

        f.alpha *= 0.86;
        f.radius *= 1.06;
        if (f.alpha < 0.02) flashes.splice(i, 1);
      }

      sctx.globalCompositeOperation = 'lighter';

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
            const subCount = Math.min(7, FIREWORK_PARTICLE_LIMIT - particles.length + 1);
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
          const trailWidth = Math.max(0.8, pt.size * p.scale * 0.76);
          sctx.beginPath();
          sctx.moveTo(pt.trail[0].sx, pt.trail[0].sy);
          for (let t = 1; t < pt.trail.length; t++) {
            sctx.lineTo(pt.trail[t].sx, pt.trail[t].sy);
          }
          // A wide, low-alpha stroke adds color around the bright filament.
          sctx.globalAlpha = alpha * 0.28;
          sctx.lineWidth = trailWidth * 2.5;
          sctx.stroke();
          sctx.globalAlpha = alpha * 0.8;
          sctx.lineWidth = trailWidth;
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

  // Replay entire show
  const handleReplay = useCallback(() => {
    setCustomizeOpen(false);
    setLetterStage('hidden');
    engineRef.current?.replayShow();
  }, []);

  // Click or tap anywhere on the night sky to launch a custom multi-color Hanabi shell
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (customizeOpen || (letterStage !== 'hidden' && letterStage !== 'envelope')) return;
      engineRef.current?.launchAtScreenPos(e.clientX, e.clientY);
    },
    [customizeOpen, letterStage]
  );

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-[#02040d] select-none font-sans text-white">
      {/* Google Fonts & Custom Keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Great+Vibes&family=Inter:wght@300;400;500;600&display=swap');

        .font-cinzel { font-family: 'Cinzel', Georgia, serif; }
        .font-script { font-family: 'Great Vibes', cursive; }
        .font-inter { font-family: 'Inter', system-ui, sans-serif; }

        .hanabi-toolbar { top: max(12px, env(safe-area-inset-top)); right: max(12px, env(safe-area-inset-right)); }
        @media (max-width: 639px) {
          .hanabi-toolbar button { min-width: 44px; min-height: 44px; justify-content: center; }
        }
        @media (min-width: 640px) {
          .hanabi-toolbar { top: max(24px, env(safe-area-inset-top)); right: max(24px, env(safe-area-inset-right)); }
        }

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

      {/* TOP-RIGHT SLEEK GLASSMORPHIC CONTROLS */}
      <div className="hanabi-toolbar fixed z-40 flex items-center gap-1 sm:gap-2">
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
            } else if (letterStage === 'lantern') {
              setLetterStage('reading');
            }
          }}
          title="Open Surprise Letter"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/40 backdrop-blur-md text-xs font-medium text-amber-100 transition active:scale-95"
        >
          <Mail className="w-4 h-4 text-amber-300" />
          <span className="hidden sm:inline">Open Letter</span>
        </button>

      </div>

      {/* UNIFIED BIG 3D ENVELOPE -> LETTER -> WORD-SWIRL TORNADO -> SKY LANTERN EXPERIENCE */}
      {letterStage !== 'hidden' && (
        <CinematicLetter3DExperience
          stage={letterStage}
          onOpen={handleOpenEnvelope}
          onStageChange={setLetterStage}
          onClose={() => setLetterStage('hidden')}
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
