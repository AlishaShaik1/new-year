import React, { useState, useEffect, useRef, useCallback } from 'react';
import { mountHanabiBackground, type FireworkControls } from './hanabi-background';

declare const __HANABI_PHOTO__: string | undefined;

const DEFAULT_RECIPIENT = 'Aparna';
const DEFAULT_PHOTO = typeof __HANABI_PHOTO__ === 'string' ? __HANABI_PHOTO__ : '';

type IconProps = { className?: string };
type LetterStage = 'hidden' | 'envelope' | 'opening' | 'reading' | 'swirling' | 'lantern';
type WishStyle = React.CSSProperties & Record<`--${string}`, string | number>;
type LetterProps = {
  stage: Exclude<LetterStage, 'hidden'>;
  onOpen: () => void;
  onStageChange: (stage: LetterStage) => void;
  onClose: () => void;
  friendPhoto: string;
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
    if (!canvas || !drawingContext || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = drawingContext;

    // A bounded Retina-crisp surface and two batched strokes keep the short effects smooth at 60 FPS.
    const width = 660;
    const height = 490;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
      if (now - lastFrame < 15 && progress < 1) return;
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
  friendPhoto, friendName, senderName, yearText, wishMessage,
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
          pointer-events: none; color: #fff0e9; isolation: isolate;
        }
        .wish-experience::before {
          content: ''; position: absolute; inset: 0; z-index: -1;
          background: radial-gradient(ellipse at 50% 49%, #452045bc, #0b091bd9 72%, #070715eb);
          opacity: .46; transition: opacity .8s;
        }
        .stage-opening::before { opacity: .74; }
        .stage-reading::before, .stage-swirling::before, .stage-lantern::before { opacity: .94; }
        .wish-scroll {
          position: absolute; inset: 0; display: grid;
          padding: max(76px, calc(env(safe-area-inset-top) + 62px)) clamp(14px, 4vw, 44px)
            max(24px, calc(env(safe-area-inset-bottom) + 16px));
          overflow-y: auto; overflow-x: hidden;
          scroll-behavior: smooth; overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch; touch-action: pan-y;
          pointer-events: auto;
        }
        .stage-swirling .wish-scroll { pointer-events: none; overflow: hidden; }
        .wish-envelope {
          position: absolute; left: 50%; bottom: var(--cover-bottom);
          width: var(--cover-width); aspect-ratio: 1.64; transform: translateX(-50%);
          perspective: 1100px; transition: bottom .75s ease, transform .75s ease;
          will-change: transform, bottom;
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
          opacity: 0; display: grid; place-content: center;
          justify-items: center; row-gap: 5px; padding: clamp(7px, 1.6vw, 16px);
          background: linear-gradient(130deg, #733b60, #261931);
          border: 1px solid var(--gold); border-radius: 5px;
          font: clamp(21px, 4.25vw, 47px)/1.18 'Great Vibes', Georgia, serif;
          color: var(--gold); overflow: hidden;
        }
        .wish-keepsake.has-photo { place-content: stretch; grid-template-rows: auto minmax(0, 1fr); }
        .wish-keepsake-title { text-align: center; max-width: 100%; overflow-wrap: anywhere; }
        .wish-keepsake img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
        .stage-opening .wish-flap { animation: wish-flip 1.06s .22s ease-in-out both; will-change: transform, opacity; }
        .stage-opening .wish-rose { animation: wish-seal-release .72s ease both; will-change: transform, opacity; }
        .stage-opening .wish-petal { animation: wish-petal-release .72s ease-out both; }
        .stage-opening .wish-pocket, .stage-opening .wish-envelope-base,
        .stage-opening .wish-fold, .stage-opening .wish-cover-name { animation: wish-pocket-away 3.5s ease both; }
        .stage-opening .wish-keepsake { animation: wish-card-lift 3.5s cubic-bezier(.22,.68,.28,1) both; will-change: transform, opacity; }
        .wish-paper {
          width: min(740px, 100%); align-self: center; justify-self: center; position: relative;
          isolation: isolate; padding: 42px clamp(28px, 6vw, 66px) 38px;
          border: 1px solid #b18967; border-radius: 16px;
          background:
            radial-gradient(ellipse at 50% -12%, #754450a6, transparent 46%),
            repeating-linear-gradient(128deg, #f0bfac09 0 1px, transparent 1px 5px),
            linear-gradient(155deg, #3d2339, #261a31 39%, #151327 100%);
          box-shadow: 0 26px 90px #060411c9, 0 0 32px #d985ab20, inset 0 0 0 5px #160e2166;
          transform: translateZ(0); backface-visibility: hidden; contain: layout style;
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
          to { opacity: 1; transform: translateZ(0); }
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
          .wish-paper {
            padding: 31px 20px 26px; border-radius: 13px;
            box-shadow: 0 16px 38px #060411c9, 0 0 20px #d985ab20, inset 0 0 0 5px #160e2166;
          }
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
              <div className={friendPhoto ? 'wish-keepsake has-photo' : 'wish-keepsake'}>
                <p className="wish-keepsake-title">Happy New Year {recipientName}</p>
                {friendPhoto && <img src={friendPhoto} alt="" decoding="async" />}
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

      {(reading || swirling || stage === 'lantern') && (
        <div className="wish-scroll">
          {(reading || swirling) && (
            <article className="wish-paper" aria-label="Your New Year letter" aria-hidden={swirling || undefined}>
              <button className="wish-close" ref={closeRef} onClick={onClose} disabled={swirling} aria-label="Close letter">×</button>
              <header className="wish-letter-heading">
                <span className="wish-crest" aria-hidden="true">✦</span>
                <p className="wish-paper-header">New Year · {yearText}</p>
                <h2 className="wish-salutation">Hey, {recipientName} <span className="wish-heart">❤️</span></h2>
              </header>
              {friendPhoto && <img className="wish-photo" src={friendPhoto} alt={recipientName} decoding="async" />}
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
                {friendPhoto ? (
                  <div className="wish-lantern-portrait">
                    <img src={friendPhoto} alt={recipientName} decoding="async" />
                  </div>
                ) : (
                  <span aria-hidden="true">✧</span>
                )}
              </div>
              <div className="wish-actions">
                <button onClick={() => onStageChange('reading')}>Read again</button>
                <button onClick={onClose}>Back to the fireworks</button>
              </div>
            </div>
          )}
        </div>
      )}
      {swirling && <WishThreads mode="vortex" words={swirlingWords} />}
    </div>
  );
}

export default function App() {
  // Personalization state
  const [friendName, setFriendName] = useState(DEFAULT_RECIPIENT);
  const [senderName, setSenderName] = useState('Alisha');
  const [yearText, setYearText] = useState('2027');
  const [wishMessage, setWishMessage] = useState(
    "Happy New Year! ✨🎉 I’m really glad we got to know each other, and stepping into another New Year together makes it even more special. Our little chit-chats, random talks, and nonstop laughs have made ordinary days so much more fun and meaningful 💛🌙\n\nLet’s make 2027 extra joyful and full of unforgettable memories together — endless fun talks, gossip, random stories, silly jokes, and trolling each other every chance we get 😜💬 From daily reels sharing and funny arguments to those playful little fights where you get a tiny bit angry at me 😂 (never for too long though 🙈), every moment with you is my favorite❤️\n\nI hope this year brings you endless happiness, plenty of reasons to smile, and the strength to achieve everything you dream of — along with the courage to try new things and a few lovely surprises along the way 🌟💫 I’ll always be cheering you on. Here’s to an amazing year for both of us, and I hope we stay just like this together for many, many long years ahead 💖🫶✨"
  );

  // UI & Show state
  const [soundOn, setSoundOn] = useState(false);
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const background = mountHanabiBackground(canvas, {
      audio: audioRef.current,
      getYear: () => yearRef.current,
      onLetterReady: () => setLetterStage((stage) => stage === 'hidden' ? 'envelope' : stage),
    });
    if (!background) return;
    engineRef.current = background;
    return () => {
      background.destroy();
      engineRef.current = null;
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
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900/75 sm:bg-slate-900/55 hover:bg-slate-800/80 border border-white/15 sm:backdrop-blur-md text-xs font-medium text-amber-100 transition active:scale-95"
        >
          {soundOn ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          <span className="hidden sm:inline">{soundOn ? 'Sound On' : 'Sound Off'}</span>
        </button>

        <button
          onClick={handleReplay}
          title="Replay New Year Show"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900/75 sm:bg-slate-900/55 hover:bg-slate-800/80 border border-white/15 sm:backdrop-blur-md text-xs font-medium text-slate-100 transition active:scale-95"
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
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-amber-500/25 sm:bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/40 sm:backdrop-blur-md text-xs font-medium text-amber-100 transition active:scale-95"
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
          friendPhoto={DEFAULT_PHOTO}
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
