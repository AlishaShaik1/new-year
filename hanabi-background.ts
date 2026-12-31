const SHORELINE_RATIO = 0.76;

type Position = { x: number; y: number; z: number };
type Velocity = { vx: number; vy: number; vz: number };
type ScreenPoint = { sx: number; sy: number };
type BurstType = 'grand' | 'rainbowPeony' | 'colorChange' | 'crossette' | 'willow' | 'silverTip';
type Palette = string[];
type Rocket = Position & {
  sx: number;
  sy: number;
  sz: number;
  tx: number;
  ty: number;
  tz: number;
  launchAt: number;
  flightMs: number;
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
type BurstFlash = Position & { radius: number; tint: ReturnType<typeof hexToRgb>; colorCss: string; alpha: number };
type WaterfrontLight = { x: number; y: number; radius: number; phase: number; color: string };
type ReflectionBand = { y: number; height: number; depth: number; sourceY: number; sourceHeight: number; opacity: number };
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
export type FireworkControls = {
  replayShow: () => void;
  destroy: () => void;
  launchCelebrationVolley: () => void;
  launchAtScreenPos: (x: number, y: number) => void;
};

// Color palettes for the different firework shells.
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


type HanabiBackgroundOptions = {
  getYear?: () => string;
  onLetterReady?: () => void;
  audio?: {
    playLaunch: () => void;
    playBoom: (power: number) => void;
    playCrackle: (count: number) => void;
  } | null;
};

export function mountHanabiBackground(canvas: HTMLCanvasElement, options: HanabiBackgroundOptions = {}): FireworkControls | undefined {
  const timers = new Set<number>();
  function schedule(action: () => void, delay: number) {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      action();
    }, delay);
    timers.add(timer);
  }

  function clearScheduledTimers() {
    for (const timer of timers) window.clearTimeout(timer);
    timers.clear();
  }

  // Offscreen canvases for the mirrored scene, static skyline and sampled text.
  const sceneCanvas = document.createElement('canvas');
  const skylineCanvas = document.createElement('canvas');
  const textSampleCanvas = document.createElement('canvas');
  const displayContext = canvas.getContext('2d', { alpha: false });
  const sceneContext = sceneCanvas.getContext('2d', { alpha: false });
  const skylineContext = skylineCanvas.getContext('2d');
  const textContext = textSampleCanvas.getContext('2d');
  if (!displayContext || !sceneContext || !skylineContext || !textContext) return;
  const ctx = displayContext;
  const sceneCtx = sceneContext;
  const skylineCtx = skylineContext;
  const textSampleCtx = textContext;

  type CachedGlyph = {
    advance: number;
    logicalW: number;
    logicalH: number;
    depth: HTMLCanvasElement;
    base: HTMLCanvasElement;
    sweep: HTMLCanvasElement;
  };
  const glyphCache = new Map<string, CachedGlyph>();
  const sparkSpriteCache = new Map<string, HTMLCanvasElement>();
  const flashSpriteCache = new Map<string, HTMLCanvasElement>();
  const STAR_BUCKETS = 5;
  const RIPPLE_BUCKETS = 6;
  const starBuckets: number[][] = Array.from({ length: STAR_BUCKETS }, () => []);
  const rippleBuckets: number[][] = Array.from({ length: RIPPLE_BUCKETS }, () => []);
  let destroyed = false;

  function clearGlyphCache() {
    glyphCache.clear();
  }

  function getSparkSprite(color: string) {
    let sprite = sparkSpriteCache.get(color);
    if (sprite) return sprite;
    const size = 32;
    const half = size / 2;
    sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      sctx.fillStyle = color;
      sctx.beginPath();
      sctx.arc(half, half, half - 1, 0, Math.PI * 2);
      sctx.fill();
    }
    sparkSpriteCache.set(color, sprite);
    return sprite;
  }

  function getFlashSprite(r: number, g: number, b: number) {
    const key = `${r},${g},${b}`;
    let sprite = flashSpriteCache.get(key);
    if (sprite) return sprite;
    const size = 192;
    const rad = size / 2;
    sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const fctx = sprite.getContext('2d');
    if (fctx) {
      const grad = fctx.createRadialGradient(rad, rad, 0, rad, rad, rad);
      const lightTint = [r, g, b].map((channel) => Math.round((channel + 255) / 2)).join(', ');
      grad.addColorStop(0, 'rgba(255, 245, 226, 0.58)');
      grad.addColorStop(0.27, `rgba(${r}, ${g}, ${b}, 0.24)`);
      grad.addColorStop(0.46, `rgba(${r}, ${g}, ${b}, 0.1)`);
      grad.addColorStop(0.64, `rgba(${lightTint}, 0.82)`);
      grad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, 0.36)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      fctx.fillStyle = grad;
      fctx.beginPath();
      fctx.arc(rad, rad, rad, 0, Math.PI * 2);
      fctx.fill();
    }
    flashSpriteCache.set(key, sprite);
    return sprite;
  }

  function getGlyphSprite(ch: string, fontSize: number, isHero: boolean): CachedGlyph {
    const key = `${ch}|${fontSize}|${isHero ? 1 : 0}|${dpr}`;
    const existing = glyphCache.get(key);
    if (existing) return existing;

    const font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
    sceneCtx.font = font;
    const charWidth = sceneCtx.measureText(ch).width;
    const advance = charWidth + (isHero ? fontSize * 0.04 : fontSize * 0.05);
    const pad = isHero ? 44 : 30;
    const logicalW = Math.ceil(charWidth + pad * 2);
    const logicalH = Math.ceil(fontSize * 1.45 + pad * 2);
    const pxW = Math.max(1, Math.ceil(logicalW * dpr));
    const pxH = Math.max(1, Math.ceil(logicalH * dpr));
    const cx = logicalW / 2;
    const cy = logicalH / 2;

    const makeCanvas = () => {
      const c = document.createElement('canvas');
      c.width = pxW;
      c.height = pxH;
      return c;
    };

    const depth = makeCanvas();
    const dctx = depth.getContext('2d');
    if (dctx) {
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx.font = font;
      dctx.textAlign = 'center';
      dctx.textBaseline = 'middle';
      dctx.fillStyle = '#5c3a0e';
      dctx.fillText(ch, cx, cy);
    }

    const drawFace = (canvasEl: HTMLCanvasElement, isSweep: boolean) => {
      const fctx = canvasEl.getContext('2d');
      if (!fctx) return;
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.font = font;
      fctx.textAlign = 'center';
      fctx.textBaseline = 'middle';
      fctx.shadowColor = isSweep
        ? 'rgba(255, 245, 200, 0.98)'
        : isHero
        ? 'rgba(255, 192, 52, 0.85)'
        : 'rgba(255, 218, 120, 0.75)';
      fctx.shadowBlur = (isHero ? 22 : 14) + (isSweep ? 18 : 0);

      const grad = fctx.createLinearGradient(0, cy - fontSize * 0.55, 0, cy + fontSize * 0.55);
      if (isHero) {
        grad.addColorStop(0, isSweep ? '#ffffff' : '#fff7cf');
        grad.addColorStop(0.32, '#ffd859');
        grad.addColorStop(0.54, '#fffbe8');
        grad.addColorStop(0.76, '#e69f1e');
        grad.addColorStop(1, '#ffe694');
      } else {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, isSweep ? '#ffffff' : '#ffefc0');
        grad.addColorStop(0.85, '#f5c24c');
        grad.addColorStop(1, '#fff5d6');
      }
      fctx.fillStyle = grad;
      fctx.fillText(ch, cx, cy);

      fctx.shadowBlur = 0;
      fctx.lineWidth = isHero ? 1.25 : 0.75;
      fctx.strokeStyle = isSweep ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 246, 210, 0.65)';
      fctx.strokeText(ch, cx, cy);
    };

    const base = makeCanvas();
    const sweep = makeCanvas();
    drawFace(base, false);
    drawFace(sweep, true);

    const entry = { advance, logicalW, logicalH, depth, base, sweep };
    glyphCache.set(key, entry);
    return entry;
  }

  let width = 0;
  let height = 0;
  let horizonY = 0;
  let dpr = 0;
  let riverGradient: CanvasGradient;
  let reflectionRange = 0;
  const reflectionBands: ReflectionBand[] = [];
  const waterfrontLights: WaterfrontLight[] = [];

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
  let showNeedsAnchor = true;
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
    skylineCanvas.width = Math.max(1, Math.floor(width * dpr));
    skylineCanvas.height = Math.max(1, Math.floor((horizonY + 12) * dpr));

    const sctx = skylineCtx;
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, skylineCanvas.width, skylineCanvas.height);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    waterfrontLights.length = 0;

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
    waterfrontLights.push({ x: towerX, y: clockY, radius: 13, phase: 0.8, color: '#ffd49a' });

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
        if (l % 2 === 0) {
          waterfrontLights.push({ x: lx, y: ly, radius: 4.5, phase: i * 2.4 + l * 0.8, color: '#ffd99a' });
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
  function getTextLayout(isCountdown: boolean) {
    if (isCountdown) {
      return {
        kind: 'countdown' as const,
        cw: Math.min(480, Math.max(260, Math.floor(width * 0.6))),
        ch: 240,
        countdownSize: Math.min(185, Math.floor(width * 0.28)),
      };
    }
    const topSize = Math.max(14, Math.min(54, Math.floor(width * 0.048)));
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
      const chars = Array.from(text);
      const glyphs = chars.map((ch) => getGlyphSprite(ch, fontSize, isHero));
      const totalW = glyphs.reduce((sum, g) => sum + g.advance, 0);
      let cursorX = -totalW / 2;

      // Animated brushed-gold spotlight sweep traveling left-to-right across the text
      const sweepCycle = ((now - textStartTime) % 3200) / 3200;
      const sweepX = -totalW * 0.7 + sweepCycle * totalW * 1.4;

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const glyph = glyphs[i];
        const charX = cursorX + glyph.advance / 2;
        cursorX += glyph.advance;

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
        sctx.translate(p.sx, p.sy);
        sctx.transform(charScale * perspX, Math.sin(rotY + spinY * 0.35) * 0.12, 0, charScale, 0, 0);

        const drawX = -glyph.logicalW / 2;
        const drawY = -glyph.logicalH / 2;

        // 1. Deep 3D Sculpted Gold Extrusion
        const depthSteps = isHero ? 7 : 4;
        const extX = (-rotY * 18 - spinY * 6) / depthSteps;
        const extY = (-rotX * 12 + 2.4) / depthSteps;
        for (let d = depthSteps; d >= 1; d--) {
          sctx.globalAlpha = alpha * (0.72 - d * 0.06);
          sctx.drawImage(glyph.depth, drawX + extX * d, drawY + extY * d, glyph.logicalW, glyph.logicalH);
        }

        // 2. Radiant Warm Glow + Metallic Liquid Gold Face with Moving Specular Sweep
        const distToSweep = Math.abs(charX - sweepX);
        const sweepBoost = Math.max(0, 1 - distToSweep / (totalW * 0.18));

        sctx.globalAlpha = alpha;
        sctx.drawImage(glyph.base, drawX, drawY, glyph.logicalW, glyph.logicalH);
        if (sweepBoost > 0.05) {
          sctx.globalAlpha = alpha * sweepBoost;
          sctx.drawImage(glyph.sweep, drawX, drawY, glyph.logicalW, glyph.logicalH);
        }

        sctx.restore();
      }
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
    const countFor = (count: number) => Math.min(remaining, count);
    const multiPals = pickDistinctPalettes(4);
    const palette = customPalette || multiPals[0];

    // Tint the brief glow with the same color family as the sparks.
    const tint = hexToRgb(palette[1]);
    flashes.push({
      x,
      y,
      z,
      radius: type === 'grand' ? 112 : 68,
      tint,
      colorCss: `rgb(${tint.r}, ${tint.g}, ${tint.b})`,
      alpha: 0.95,
    });
    addSkyGlow(palette[1], type === 'grand' ? 0.38 : 0.24);

    if (options.audio) {
      options.audio.playBoom(type === 'grand' ? 1.25 : 0.88);
      if (type === 'grand' || type === 'willow' || type === 'silverTip' || type === 'crossette') {
        schedule(() => options.audio?.playCrackle(type === 'grand' ? 10 : 6), 250);
      }
    }

    // 1. Grand Chrysanthemum with colorful satellite peony clusters
    if (type === 'grand') {
      const count = Math.min(Math.floor(remaining * 0.45), 220);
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

      const satCount = 8;
      const sparksPerSatellite = Math.min(42, Math.floor((remaining - count) / satCount));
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

  const STEP_MS = 1000 / 30;

  function launchRocket(
    targetX: number,
    targetY: number,
    targetZ = 0,
    type: BurstType = 'rainbowPeony',
    palette: Palette | null = null,
    flightMs?: number,
    launchAt = performance.now(),
  ) {
    const startX = targetX * 0.65;
    const startY = horizonY * 0.52; // relative to center
    const durationMs = flightMs ?? (48 + Math.floor(Math.random() * 16)) * STEP_MS;
    rockets.push({
      x: startX,
      y: startY,
      z: targetZ,
      sx: startX,
      sy: startY,
      sz: targetZ,
      tx: targetX,
      ty: targetY,
      tz: targetZ,
      launchAt,
      flightMs: durationMs,
      type,
      palette,
      trail: [],
    });
    options.audio?.playLaunch();
  }

  // Launch a lavish multi-colored celebration barrage (used on Open Letter or Fire Crackers!)
  function launchCelebrationVolley() {
    const spread = Math.min(360, width * 0.36);
    launchRocket(-spread * 0.88, -80, -40, 'rainbowPeony', HANABI_PALETTES.crimson);
    schedule(
      () => launchRocket(spread * 0.88, -90, -25, 'colorChange', HANABI_PALETTES.cyan),
      150
    );
    schedule(
      () => launchRocket(0, -115, 0, 'grand', HANABI_PALETTES.gold),
      310
    );
    schedule(
      () => launchRocket(-spread * 0.45, -60, 35, 'crossette', HANABI_PALETTES.magenta),
      520
    );
    schedule(
      () => launchRocket(spread * 0.45, -65, 25, 'crossette', HANABI_PALETTES.emerald),
      660
    );
    schedule(
      () => launchRocket(-spread * 0.7, -110, -50, 'willow', HANABI_PALETTES.gold),
      880
    );
    schedule(
      () => launchRocket(spread * 0.7, -110, -50, 'willow', HANABI_PALETTES.gold),
      1020
    );
  }

  // ========================================================================
  // CHOREOGRAPHED MULTI-COLOR NEW YEAR SHOW TIMELINE
  // ========================================================================
  function startShow() {
    clearScheduledTimers();
    showStartTime = performance.now();
    showNeedsAnchor = true;
    rockets = [];
    particles = [];
    flashes = [];
    textParticles = [];
    activeTextLines = [];
    textStartTime = 0;
    textMode = 'none';
    skyGlow.intensity = 0;
    const spread = Math.min(350, width * 0.35);

    scheduledEvents = [
      // Phase 1: Sparkling 3D Countdown (3 -> 2 -> 1) + Ascending Fuse Rocket rising from ground to burst 0.1s after '1'
      { time: 100, fired: false, fn: () => morphTextParticles(['3'], { isCountdown: true }) },
      {
        time: 400,
        fired: false,
        fn: () => launchRocket(0, -75, 0, 'grand', HANABI_PALETTES.gold, 2700, showStartTime + 400),
      },
      { time: 1050, fired: false, fn: () => morphTextParticles(['2'], { isCountdown: true }) },
      { time: 2000, fired: false, fn: () => morphTextParticles(['1'], { isCountdown: true }) },

      // Phase 2: Clear '1' at 3000ms (rocket hits target & bursts at 3100ms, 0.1s after '1' completes)
      {
        time: 3000,
        fired: false,
        fn: () => {
          textMode = 'none';
          activeTextLines = [];
          textParticles = [];
        },
      },
      {
        time: 3450,
        fired: false,
        fn: () => {
          launchRocket(-spread * 0.8, -85, -30, 'rainbowPeony', HANABI_PALETTES.crimson, 1350);
          launchRocket(spread * 0.8, -90, -20, 'colorChange', HANABI_PALETTES.cyan, 1350);
        },
      },
      {
        time: 4000,
        fired: false,
        fn: () => {
          launchRocket(-spread * 0.4, -110, 20, 'crossette', HANABI_PALETTES.magenta, 1350);
          launchRocket(spread * 0.4, -105, 10, 'crossette', HANABI_PALETTES.emerald, 1350);
          launchRocket(0, -130, -40, 'rainbowPeony', HANABI_PALETTES.violet, 1350);
        },
      },

      // Phase 3: Bold 3D Metallic + Glitter "Wishing You a Happy New Year 2027" (~0.4s post-countdown gap)
      {
        time: 4750,
        fired: false,
        fn: () => {
          morphTextParticles(['Wishing You a Happy New Year', options.getYear?.() ?? '2027'], {
            isCountdown: false,
          });
        },
      },
      {
        time: 5250,
        fired: false,
        fn: () => {
          launchRocket(-spread * 0.9, -65, -70, 'colorChange', HANABI_PALETTES.amber, 1400);
          launchRocket(spread * 0.9, -70, -70, 'rainbowPeony', HANABI_PALETTES.sapphire, 1400);
        },
      },
      {
        time: 6050,
        fired: false,
        fn: () => {
          launchRocket(-spread * 0.55, -125, -80, 'crossette', HANABI_PALETTES.magenta, 1300);
          launchRocket(spread * 0.55, -125, -80, 'silverTip', HANABI_PALETTES.cyan, 1300);
        },
      },
      {
        time: 6750,
        fired: false,
        fn: () => {
          launchRocket(-spread * 0.75, -95, -60, 'willow', HANABI_PALETTES.gold, 1300);
          launchRocket(0, -135, -90, 'rainbowPeony', HANABI_PALETTES.emerald, 1300);
          launchRocket(spread * 0.75, -95, -60, 'willow', HANABI_PALETTES.gold, 1300);
        },
      },

      // Phase 4: Reveal BIG Interactive 3D Woven Envelope quickly (~0.75s after greeting letters settle)
      {
        time: 7250,
        fired: false,
        fn: () => {
          options.onLetterReady?.();
        },
      },
    ];
  }

  const controls: Omit<FireworkControls, 'destroy'> = {
    replayShow: startShow,
    launchCelebrationVolley,
    launchAtScreenPos: (clientX: number, clientY: number) => {
      const bounds = canvas.getBoundingClientRect();
      const rx = clientX - bounds.left - width * 0.5;
      const ry = Math.min(horizonY * 0.3, clientY - bounds.top - horizonY * 0.48);
      const types: BurstType[] = ['rainbowPeony', 'colorChange', 'crossette', 'willow', 'grand', 'silverTip'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      const pal = SATELLITE_COLORS[Math.floor(Math.random() * SATELLITE_COLORS.length)];
      launchRocket(rx, ry, (Math.random() - 0.5) * 90, chosenType, pal);
    },
  };

  function handleResize() {
    const nextWidth = Math.max(2, canvas.clientWidth);
    const nextHeight = Math.max(2, canvas.clientHeight);
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;

    width = nextWidth;
    height = nextHeight;
    horizonY = Math.max(1, Math.floor(height * SHORELINE_RATIO));
    if (nextDpr !== dpr) clearGlyphCache();
    dpr = nextDpr;

    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    sceneCanvas.width = Math.max(1, Math.floor(width * dpr));
    sceneCanvas.height = Math.max(1, Math.floor(horizonY * dpr));
    sceneCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildReflectionBands();

    initStars();
    buildSkyline();
  }

  handleResize();
  startShow();
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(canvas);
  const handleFontsLoaded = () => clearGlyphCache();
  document.fonts?.addEventListener?.('loadingdone', handleFontsLoaded);
  document.fonts?.ready.then(() => {
    if (!destroyed) clearGlyphCache();
  });

  // Pointer listeners for 3D parallax
  function handlePointerMove(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    mouse.tx = ((e.clientX - bounds.left) / width - 0.5) * 2;
    mouse.ty = ((e.clientY - bounds.top) / height - 0.5) * 2;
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

  function buildReflectionBands() {
    const waterHeight = height - horizonY;
    reflectionRange = horizonY * 0.93;
    riverGradient = ctx.createLinearGradient(0, horizonY, 0, height);
    riverGradient.addColorStop(0, '#102841');
    riverGradient.addColorStop(0.41, '#0b1e36');
    riverGradient.addColorStop(1, '#060e20');

    // Sample more of the sky as the reflection approaches the foreground.
    reflectionBands.length = 0;
    const sourceDistance = (depth: number) => reflectionRange * (0.55 + 0.45 * depth) * depth;
    let topDistance = 0;
    for (let y = 0; y < waterHeight;) {
      const depth = y / waterHeight;
      const bandHeight = Math.min(3 + Math.floor(depth * 5), waterHeight - y);
      const bottomDistance = sourceDistance((y + bandHeight) / waterHeight);
      reflectionBands.push({
        y,
        height: bandHeight,
        depth,
        sourceY: Math.max(0, horizonY - bottomDistance),
        sourceHeight: Math.max(1, bottomDistance - topDistance),
        opacity: 0.81 * (1 - depth) ** 1.32,
      });
      y += bandHeight;
      topDistance = bottomDistance;
    }
  }

  function waveShift(y: number, depth: number, time: number) {
    return (Math.sin(y * 0.21 - time * 2.3) * 0.68 + Math.sin(y * 0.43 + time * 1.8) * 0.32) * (0.7 + depth * 10);
  }

  function drawLightRipples(x: number, y: number, color: string, spread: number, strength: number, phase: number, time: number) {
    const waterHeight = height - horizonY;
    const sourceDepth = (horizonY - y) / reflectionRange;
    if (sourceDepth < 0 || sourceDepth >= 1 || x < -spread || x > width + spread) return;

    // Invert the same curve used to draw the mirrored bands to align the glints with their source.
    const start = (Math.sqrt(0.55 ** 2 + 1.8 * sourceDepth) - 0.55) / 0.9;
    ctx.fillStyle = color;
    for (let i = 0; i < 7; i++) {
      const distance = i / 7;
      const depth = start + distance * Math.min(0.36, 1 - start);
      const row = depth * waterHeight;
      const pulse = 0.5 + 0.5 * Math.sin(time * 6.2 + phase + i * 2.25);
      const shimmer = pulse ** 3;
      const length = spread * (0.5 + depth) * (0.38 + shimmer * 0.65);
      const center = x + waveShift(row, depth, time);
      ctx.globalAlpha = strength * shimmer * (1 - distance * 0.75) * (1 - depth);
      ctx.fillRect(center - length * 0.5, horizonY + row, length, 0.65 + depth * 0.8);
    }
  }

  function drawRiver(now: number, rotY: number, rotX: number) {
    const waterHeight = height - horizonY;
    const time = now * 0.001;
    ctx.fillStyle = riverGradient;
    ctx.fillRect(0, horizonY, width, waterHeight);

    // The reflected surface samples the same live scene as the sky and skyline.
    ctx.save();
    ctx.translate(0, horizonY);
    ctx.scale(1, -1);
    ctx.globalCompositeOperation = 'screen';
    const srcW = sceneCanvas.width;
    for (const band of reflectionBands) {
      const shift = waveShift(band.y, band.depth, time);
      const overscan = band.depth * 11 + 1;
      const srcY = Math.max(0, Math.min(sceneCanvas.height - 1, band.sourceY * dpr));
      const srcH = Math.max(1, Math.min(sceneCanvas.height - srcY, band.sourceHeight * dpr));
      ctx.globalAlpha = band.opacity;
      ctx.drawImage(
        sceneCanvas, 0, srcY, srcW, srcH,
        shift - overscan, -band.y - band.height, width + overscan * 2, band.height
      );
    }
    ctx.restore();

    // Add brief highlights where waves pick up bridge lamps and new firework bursts.
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const light of waterfrontLights) {
      drawLightRipples(light.x, light.y, light.color, light.radius, 0.48, light.phase, time);
    }
    for (let i = Math.max(0, flashes.length - 5); i < flashes.length; i++) {
      const flash = flashes[i];
      const point = project3D(flash.x, flash.y, flash.z, rotY * 0.35, rotX * 0.35);
      drawLightRipples(point.sx, point.sy, flash.colorCss, flash.radius * 0.48, flash.alpha * 0.9, i * 2.9, time);
    }
    ctx.restore();

    // Fine surface ripples stay visible between bursts, batched by alpha bucket.
    ctx.save();
    ctx.fillStyle = '#86bded';
    for (let b = 0; b < RIPPLE_BUCKETS; b++) rippleBuckets[b].length = 0;
    const rippleCount = Math.min(riverRipples.length, Math.ceil(width / 5));
    for (let i = 0; i < rippleCount; i++) {
      const ripple = riverRipples[i];
      const pulse = 0.5 + 0.5 * Math.sin(ripple.phase + time * 1.2);
      const alpha = (0.06 + pulse * 0.21) * (0.65 + ripple.depth * 0.35);
      const bucket = Math.min(RIPPLE_BUCKETS - 1, Math.max(0, Math.floor((alpha / 0.32) * RIPPLE_BUCKETS)));
      rippleBuckets[bucket].push(i);
    }
    for (let b = 0; b < RIPPLE_BUCKETS; b++) {
      const list = rippleBuckets[b];
      if (list.length === 0) continue;
      ctx.globalAlpha = ((b + 0.5) / RIPPLE_BUCKETS) * 0.32;
      ctx.beginPath();
      for (let j = 0; j < list.length; j++) {
        const ripple = riverRipples[list[j]];
        const depth = ripple.depth;
        const y = horizonY + depth * waterHeight;
        const x = ripple.x * width + Math.sin(ripple.phase + time * 0.62) * (3 + depth * 12);
        const halfLength = (4 + depth * 32) * ripple.length;
        const thickness = 0.45 + depth * 0.95;
        ctx.moveTo(x - halfLength, y);
        ctx.quadraticCurveTo(x, y - thickness, x + halfLength, y);
        ctx.quadraticCurveTo(x, y + thickness, x - halfLength, y);
      }
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(180, 205, 245, 0.16)';
    ctx.fillRect(0, horizonY, width, 1);
  }

  // ========================================================================
  // MAIN RENDER LOOP (SMOOTH 60 FPS WITH DELTA-NORMALIZED 30-FPS REFERENCE PHYSICS)
  // ========================================================================
  const MIN_FRAME_MS = 1000 / 62;
  let lastAmbientBurst = performance.now();
  let lastRender = 0;

  function render(now: number) {
    animFrameId = requestAnimationFrame(render);
    if (document.hidden) {
      lastRender = now;
      return;
    }
    if (lastRender !== 0 && now - lastRender < MIN_FRAME_MS) return;
    const deltaMs = lastRender === 0 ? 1000 / 60 : now - lastRender;
    lastRender = now;
    const dt = Math.min(2.2, Math.max(0.15, deltaMs / STEP_MS));
    const trailScale = Math.min(2.4, Math.max(1, 1 / Math.max(0.42, dt)));
    if (showNeedsAnchor) {
      showStartTime = now;
      showNeedsAnchor = false;
    }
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
    if (elapsed > 8400 && now - lastAmbientBurst > 1450) {
      lastAmbientBurst = now;
      const spread = Math.min(370, width * 0.38);
      const burstCount = Math.random() > 0.42 ? 2 : 1;
      const types: BurstType[] = ['rainbowPeony', 'colorChange', 'crossette', 'willow', 'silverTip'];
      for (let b = 0; b < burstCount; b++) {
        const rx = (Math.random() - 0.5) * spread * 2;
        const ry = -45 - Math.random() * 105;
        const t = types[Math.floor(Math.random() * types.length)];
        const pal = SATELLITE_COLORS[Math.floor(Math.random() * SATELLITE_COLORS.length)];
        schedule(
          () => launchRocket(rx, ry, -40 - Math.random() * 90, t, pal),
          b * 240
        );
      }
    }

    // Smooth 3D camera parallax
    const parallaxEase = 1 - Math.pow(0.95, dt);
    mouse.x += (mouse.tx - mouse.x) * parallaxEase;
    mouse.y += (mouse.ty - mouse.y) * parallaxEase;
    const rotY = mouse.x * 0.14 + Math.sin(now * 0.00055) * 0.055;
    const rotX = mouse.y * 0.08 + Math.cos(now * 0.00045) * 0.025;

    // ----------------------------------------------------------------------
    // 1. DRAW SKY + FIREWORKS + SKYLINE ONTO OFFSCREEN SCENE CANVAS
    // ----------------------------------------------------------------------
    const sctx = sceneCtx;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
      skyGlow.intensity *= Math.pow(0.94, dt);
    }

    // Twinkling stars batched into alpha buckets to avoid hundreds of arc fills
    for (let b = 0; b < STAR_BUCKETS; b++) starBuckets[b].length = 0;
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      st.phase += st.speed * dt;
      const a = st.alpha * (0.55 + 0.45 * Math.sin(st.phase));
      const bucket = Math.min(STAR_BUCKETS - 1, Math.max(0, Math.floor(a * STAR_BUCKETS)));
      starBuckets[bucket].push(i);
    }
    for (let b = 0; b < STAR_BUCKETS; b++) {
      const list = starBuckets[b];
      if (list.length === 0) continue;
      sctx.fillStyle = `rgba(235, 244, 255, ${(b + 0.5) / STAR_BUCKETS})`;
      sctx.beginPath();
      for (let j = 0; j < list.length; j++) {
        const st = stars[list[j]];
        sctx.moveTo(st.x + st.r, st.y);
        sctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      }
      sctx.fill();
    }

    // Composite the halos normally so simultaneous bursts don't add up to a white disk.
    sctx.save();

    const flashAlphaDecay = Math.pow(0.86, dt);
    const flashRadiusGrowth = Math.pow(1.06, dt);
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      const p = project3D(f.x, f.y, f.z, rotY * 0.35, rotX * 0.35);
      const rad = f.radius * p.scale;
      const { r, g, b } = f.tint;
      const flashSprite = getFlashSprite(r, g, b);
      sctx.globalAlpha = f.alpha;
      sctx.drawImage(flashSprite, p.sx - rad, p.sy - rad, rad * 2, rad * 2);

      f.alpha *= flashAlphaDecay;
      f.radius *= flashRadiusGrowth;
      if (f.alpha < 0.02) flashes.splice(i, 1);
    }
    sctx.globalAlpha = 1;

    sctx.globalCompositeOperation = 'lighter';
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';

    // Ascending Fuse Rockets
    const maxRocketTrail = Math.round(14 * trailScale);
    const fuseTipSprite = getSparkSprite('#fffbe6');
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      const progress = Math.min(1, Math.max(0, (now - r.launchAt) / r.flightMs));
      const ease = 1 - Math.pow(1 - progress, 1.35);
      r.x = r.sx + (r.tx - r.sx) * ease;
      r.y = r.sy + (r.ty - r.sy) * ease;
      r.z = r.sz + (r.tz - r.sz) * ease;

      const p = project3D(r.x, r.y, r.z, rotY * 0.35, rotX * 0.35);
      r.trail.push({ sx: p.sx, sy: p.sy });
      while (r.trail.length > maxRocketTrail) r.trail.shift();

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
      const tipRad = Math.max(1.8, 2.8 * p.scale);
      sctx.drawImage(fuseTipSprite, p.sx - tipRad, p.sy - tipRad, tipRad * 2, tipRad * 2);

      if (progress >= 1) {
        spawnBurst(r.tx, r.ty, r.tz, r.type, r.palette);
        rockets.splice(i, 1);
      }
    }

    // 3D Firework Particles (with Color-Change & Crossette Mid-Air Splitting)
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      const dragFactor = Math.pow(pt.drag, dt);
      pt.vx *= dragFactor;
      pt.vy = pt.vy * dragFactor + pt.gravity * dt;
      pt.vz *= dragFactor;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      pt.life -= pt.decay * dt;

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
      const maxPtTrail = Math.round(pt.maxTrail * trailScale);
      while (pt.trail.length > maxPtTrail) pt.trail.shift();

      // Hengiku color transition in second half of spark's life
      const activeColor = pt.altColor && pt.life < 0.48 ? pt.altColor : pt.color;

      // Strobe twinkle
      const strobeMult = pt.strobe ? (Math.sin(now * 0.04 + i) > 0 ? 1 : 0.28) : 1;
      const alpha = Math.max(0, Math.min(1, pt.life * strobeMult));
      if (alpha <= 0.01) continue;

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

      // Draw bright spark core with pre-rendered circle sprite
      const sparkRad = Math.max(0.9, pt.size * p.scale);
      sctx.globalAlpha = alpha;
      sctx.drawImage(getSparkSprite(activeColor), p.sx - sparkRad, p.sy - sparkRad, sparkRad * 2, sparkRad * 2);
    }
    sctx.globalAlpha = 1;

    // 3D Sculpted Metallic Gold Text Core (100% Readable + 3D Depth & Glow)
    draw3DTextCore(sctx, rotY, rotX, now);

    // Dense 3D Sparkling Gold Glitter Overlay on top of the Text Core
    if (textParticles.length > 0 && textMode !== 'none') {
      const baseEase = textMode === 'countdown' ? 0.2 : 0.11;
      const ease = 1 - Math.pow(1 - baseEase, dt);
      const whiteSpark = getSparkSprite('#ffffff');
      for (let i = 0; i < textParticles.length; i++) {
        const tp = textParticles[i];
        tp.x += (tp.tx - tp.x) * ease;
        tp.y += (tp.ty - tp.y) * ease;
        tp.z += (tp.tz - tp.z) * ease;
        tp.alpha = Math.min(1, tp.alpha + 0.07 * dt);

        const p = project3D(tp.x, tp.y, tp.z, rotY, rotX);
        const twinkle = 0.5 + 0.5 * Math.sin(now * 0.01 + tp.phase);

        sctx.globalAlpha = tp.alpha * twinkle * 0.9;
        const r = tp.size * p.scale;
        sctx.drawImage(getSparkSprite(tp.goldTone), p.sx - r, p.sy - r, r * 2, r * 2);

        // Bright white diamond sparkle glints across the gold letters
        if (twinkle > 0.92 && i % 5 === 0) {
          const sr = r * 1.5;
          sctx.drawImage(whiteSpark, p.sx - sr, p.sy - sr, sr * 2, sr * 2);
        }
      }
      sctx.globalAlpha = 1;
    }

    sctx.restore();

    // Draw City Skyline, Mountains, Clock Tower & Arched Bridge on top of sky at 1:1 Retina pixels
    sctx.save();
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.drawImage(skylineCanvas, 0, 0);
    sctx.restore();

    // ----------------------------------------------------------------------
    // 2. COMPOSITE THE BACKGROUND SCENE AND THE RIVER
    // ----------------------------------------------------------------------
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(sceneCanvas, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawRiver(now, rotY, rotX);
    ctx.restore();
  }

  animFrameId = requestAnimationFrame(render);

  return {
    ...controls,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(animFrameId);
      clearScheduledTimers();
      resizeObserver.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', handleFontsLoaded);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    },
  };
}
