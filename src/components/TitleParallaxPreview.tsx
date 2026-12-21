import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Music,
  VolumeX,
  X,
} from 'lucide-react';
import { BGM_ASSETS } from '../data/assets';

interface LayerConfig {
  id: string;
  label: string;
  src: string;
  keyMagenta: boolean;
  despillClouds?: boolean;
  speed: number;
  yOffset: number;
}

const COMPACT_LOGO_SRC = '/src/assets/images/p1_logo_aetheria_compact_1797828907954.jpg';
const CLASSIC_LOGO_SRC = '/src/assets/images/p1_logo_aetheria_demo_1797735356994.jpg';
const STATIC_BG_SRC = '/src/assets/images/p1_title_screen_bg_v3_1797833362628.jpg';
const MC_MALE_WALK_SRC = '/src/assets/images/p1_mc_male_walk_4x4_clean.png';
const MC_FEMALE_WALK_SRC = '/src/assets/images/p1_mc_female_walk_4x4_clean.png';
const REFERENCE_SRC = '/assets/aistudio/image_7e18e36e.png';

const LAYERS: LayerConfig[] = [
  {
    id: 'l0',
    label: 'L0 Sky',
    src: '/src/assets/images/title_l0_sky_sunrise_1797716558237.jpg',
    keyMagenta: false,
    speed: 0.04,
    yOffset: 0,
  },
  {
    id: 'l2',
    label: 'L2 Islands',
    src: '/src/assets/images/title_l2_floating_islands_1797716555453.jpg',
    keyMagenta: true,
    despillClouds: true,
    speed: 0.14,
    yOffset: -24,
  },
  {
    id: 'l4',
    label: 'L4 Far Hills',
    src: '/src/assets/images/title_l4_far_hills_1797716560212.jpg',
    keyMagenta: true,
    speed: 0.28,
    yOffset: 10,
  },
  {
    id: 'l6',
    label: 'L6 Blossom Hills',
    src: '/src/assets/images/title_l6_mid_hills_blossom_1797716561360.jpg',
    keyMagenta: true,
    speed: 0.52,
    yOffset: 28,
  },
  {
    id: 'l7',
    label: 'L7 Foreground',
    src: '/src/assets/images/title_l7_foreground_heroes_1797716560811.jpg',
    keyMagenta: true,
    speed: 0.04, // Keep baked heroes nearly static to avoid seam breaks
    yOffset: 0,
  },
];

const MENU_ITEMS = [
  { id: 'play', label: 'Play' },
  { id: 'credits', label: 'Credits' },
  { id: 'quit', label: 'Quit' },
] as const;

type MenuAction = (typeof MENU_ITEMS)[number]['id'];

const PIXEL_CURSOR_GRID = [
  'OO.....',
  'OHO....',
  'OHFO...',
  'OHFFO..',
  'OHFFFO.',
  'OHFFFFO',
  'OFFFFO.',
  'OSFFO..',
  'OSFO...',
  'OSO....',
  'OO.....',
];

const PIXEL_CURSOR_COLORS: Record<string, string> = {
  O: '#1d1424',
  H: '#fef08a',
  F: '#fde047',
  S: '#eab308',
};

function PixelMenuCursor({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 7 11"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className ?? ''}`}
    >
      {PIXEL_CURSOR_GRID.flatMap((row, y) =>
        row.split('').map((ch, x) => {
          const fill = PIXEL_CURSOR_COLORS[ch];
          return fill ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} /> : null;
        })
      )}
    </svg>
  );
}

function keyOutMagentaClean(
  img: HTMLImageElement,
  despillClouds = false,
  trim = false
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return c;
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const dist = Math.hypot(r - 255, g, b - 255);
    const pinkDominance = Math.min(r, b) - g;
    const isPastelMagenta = r > 185 && b > 185 && Math.abs(r - b) < 48 && pinkDominance > 55;

    if (dist < 110 || (despillClouds && isPastelMagenta && pinkDominance > 78)) {
      d[i + 3] = 0;
    } else if (dist < 178 || (despillClouds && isPastelMagenta)) {
      const fDist = dist < 178 ? (dist - 110) / 68 : 1;
      const fPink =
        despillClouds && isPastelMagenta
          ? Math.max(0, Math.min(1, 1 - (pinkDominance - 55) / 26))
          : 1;
      const f = Math.min(fDist, fPink);
      d[i + 3] = Math.round(d[i + 3] * f);
      // Soft despill removes pink/purple halos around clouds & logo outlines
      if (r > g + 16 && b > g + 16) {
        const neutral = Math.min(r, b, g + 18);
        d[i] = Math.round(r * f + neutral * (1 - f));
        d[i + 2] = Math.round(b * f + neutral * (1 - f));
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  if (!trim) return c;

  // Auto-trim empty transparent margin for sharp centered logo rendering & PNG export
  let minX = c.width;
  let minY = c.height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < c.height; y++) {
    const rowOff = y * c.width * 4;
    for (let x = 0; x < c.width; x++) {
      if (d[rowOff + x * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return c;

  const pad = 10;
  const tx = Math.max(0, minX - pad);
  const ty = Math.max(0, minY - pad);
  const tw = Math.min(c.width - tx, maxX - minX + 1 + pad * 2);
  const th = Math.min(c.height - ty, maxY - minY + 1 + pad * 2);

  const trimmed = document.createElement('canvas');
  trimmed.width = tw;
  trimmed.height = th;
  const tctx = trimmed.getContext('2d');
  tctx?.drawImage(c, tx, ty, tw, th, 0, 0, tw, th);
  return trimmed;
}

/**
 * Strict chroma-key for clean PNG hero sheets so silver-lavender hair and gems stay untouched.
 */
function keyPureMagentaStrict(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return c;
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const dist = Math.hypot(r - 255, g, b - 255);
    if (dist < 88) {
      d[i + 3] = 0;
    } else if (dist < 138 && r > g + 42 && b > g + 42) {
      const f = (dist - 88) / 50;
      d[i + 3] = Math.round(d[i + 3] * f);
      d[i] = Math.min(r, Math.round(r * f + g * (1 - f)));
      d[i + 2] = Math.min(b, Math.round(b * f + g * (1 - f)));
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

interface HeroFrame {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
}

/**
 * Extracts Row 2 (right-facing walk cycle, 4 frames) from a clean 4×4 PNG sheet,
 * bottom-aligned to the boot baseline and downscaled crisply for authentic pixel look.
 */
function extractRightWalkFrames(sheet: HTMLCanvasElement, targetHeight = 96): HeroFrame[] {
  const cols = 4;
  const rows = 4;
  const cellW = Math.floor(sheet.width / cols);
  const cellH = Math.floor(sheet.height / rows);
  const row = 2; // Right-facing walk row
  const ctx = sheet.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const bounds: { sx: number; sy: number; sw: number; sh: number; bottomOffset: number }[] = [];
  let maxH = 1;

  for (let col = 0; col < cols; col++) {
    const ox = col * cellW;
    const oy = row * cellH;
    const data = ctx.getImageData(ox, oy, cellW, cellH).data;
    let minX = cellW, minY = cellH, maxX = 0, maxY = 0;
    let found = false;
    for (let y = 0; y < cellH; y++) {
      for (let x = 0; x < cellW; x++) {
        if (data[(y * cellW + x) * 4 + 3] > 32) {
          found = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (!found) continue;
    const sw = maxX - minX + 1;
    const sh = maxY - minY + 1;
    if (sh > maxH) maxH = sh;
    bounds.push({ sx: ox + minX, sy: oy + minY, sw, sh, bottomOffset: maxY });
  }

  // Downsample first to chunky crisp pixel sprite (~48px tall) so canvas upscale stays razor pixelated
  const pixelTall = 42;
  const scale = targetHeight / maxH;
  const pixelScale = pixelTall / maxH;

  return bounds.map((b) => {
    const pw = Math.max(1, Math.round(b.sw * pixelScale));
    const ph = Math.max(1, Math.round(b.sh * pixelScale));
    const out = document.createElement('canvas');
    out.width = pw;
    out.height = ph;
    const octx = out.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = false;
      octx.drawImage(sheet, b.sx, b.sy, b.sw, b.sh, 0, 0, pw, ph);
    }
    return {
      canvas: out,
      w: Math.round(b.sw * scale),
      h: Math.round(b.sh * scale),
    };
  });
}

/**
 * Draws a crisp scrolling pixelated village dirt road along the bottom edge
 * with overhanging grass lip, stepping pebbles, and passing meadow flowers.
 */
function drawPixelRoad(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scrollPx: number
): void {
  const px = 4; // Crisp 4px world-pixel grid
  const roadTop = h - 76;
  const roadBottom = h - 22;
  const cycleW = 320;
  const offset = ((Math.floor(scrollPx / px) * px) % cycleW + cycleW) % cycleW;

  // Base meadow ground under/behind the road
  ctx.fillStyle = '#4c8e43';
  ctx.fillRect(0, roadTop - 12, w, 12);
  ctx.fillStyle = '#3a7234';
  ctx.fillRect(0, roadBottom, w, h - roadBottom);

  // Packed sunlit dirt road base
  ctx.fillStyle = '#c89b62';
  ctx.fillRect(0, roadTop, w, roadBottom - roadTop);
  ctx.fillStyle = '#d9b179';
  ctx.fillRect(0, roadTop + px * 2, w, px * 4);
  ctx.fillStyle = '#a87c47';
  ctx.fillRect(0, roadBottom - px * 2, w, px * 2);

  // Dark crisp border lip between road & grass
  ctx.fillStyle = '#2d4f27';
  ctx.fillRect(0, roadTop - px, w, px);
  ctx.fillRect(0, roadBottom, w, px);

  // Tile repeating pixel grass tufts, pebbles, cart tracks, and tiny flowers
  for (let startX = -offset; startX < w + cycleW; startX += cycleW) {
    // Top grass overhang tufts
    ctx.fillStyle = '#5fa652';
    for (let i = 0; i < 8; i++) {
      const gx = startX + i * 40 + ((i % 2) * 8);
      ctx.fillRect(gx, roadTop - px * 2, px * 4, px * 2);
      ctx.fillRect(gx + px, roadTop, px * 2, px);
    }

    // Subtle stepping pebbles on the road
    const pebbles: [number, number, number][] = [
      [24, roadTop + 16, 2],
      [78, roadTop + 32, 3],
      [134, roadTop + 12, 2],
      [196, roadTop + 38, 2],
      [244, roadTop + 20, 3],
      [292, roadTop + 34, 2],
    ];
    for (const [ox, py, size] of pebbles) {
      ctx.fillStyle = '#926a3c';
      ctx.fillRect(startX + ox, py, px * size, px);
      ctx.fillStyle = '#e8c997';
      ctx.fillRect(startX + ox, py - px, px * Math.max(1, size - 1), px);
    }

    // Dashed wheel-rut highlight line
    ctx.fillStyle = '#b98d54';
    ctx.fillRect(startX + 12, roadTop + 24, px * 8, px);
    ctx.fillRect(startX + 116, roadTop + 24, px * 11, px);
    ctx.fillRect(startX + 236, roadTop + 24, px * 9, px);

    // Lower grass fringe & passing wildflowers
    const flowers: [number, string][] = [
      [36, '#fff4b8'],
      [112, '#f9a8d4'],
      [188, '#ffffff'],
      [268, '#fde047'],
    ];
    for (const [fx, color] of flowers) {
      ctx.fillStyle = '#4f9145';
      ctx.fillRect(startX + fx - px, roadBottom + px, px * 3, px * 2);
      ctx.fillStyle = color;
      ctx.fillRect(startX + fx, roadBottom + px, px, px);
    }
    ctx.fillStyle = '#31622b';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(startX + i * 54 + 14, roadBottom + px * 3, px * 3, px);
    }
  }
}

function drawWalkingHeroes(
  ctx: CanvasRenderingContext2D,
  maleFrames: HeroFrame[],
  femaleFrames: HeroFrame[],
  frameIdx: number,
  roadFeetY: number
): void {
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;

  const drawHero = (frames: HeroFrame[], centerX: number, fIdx: number, bobOffset: number) => {
    if (frames.length === 0) return;
    const safeIdx = ((Math.floor(fIdx) % frames.length) + frames.length) % frames.length;
    const f = frames[safeIdx];
    if (!f) return;
    const bob = (safeIdx % 2 === 1 ? -3 : 0) + bobOffset;
    const dx = Math.round(centerX - f.w / 2);
    const dy = Math.round(roadFeetY - f.h + bob);

    // Grounded dark pixel shadow oval
    ctx.fillStyle = 'rgba(32, 22, 14, 0.34)';
    ctx.fillRect(Math.round(centerX - f.w * 0.34), roadFeetY - 6, Math.round(f.w * 0.68), 8);
    ctx.fillRect(Math.round(centerX - f.w * 0.24), roadFeetY - 8, Math.round(f.w * 0.48), 12);

    ctx.drawImage(f.canvas, dx, dy, f.w, f.h);
  };

  // Female MC walking slightly behind, Male MC leading slightly ahead on the village road
  drawHero(femaleFrames, 240, (frameIdx + 2) % 4, 0);
  drawHero(maleFrames, 336, frameIdx, 1);

  ctx.imageSmoothingEnabled = prevSmooth;
}

function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to export PNG'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, 'image/png');
  });
}

export function TitleParallaxPreview() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const processedRef = useRef<Record<string, HTMLCanvasElement | HTMLImageElement>>({});
  const staticBgRef = useRef<HTMLImageElement | null>(null);
  const heroFramesRef = useRef<{ male: HeroFrame[]; female: HeroFrame[] }>({
    male: [],
    female: [],
  });
  const animRef = useRef<{ frameIdx: number }>({ frameIdx: 0 });
  const logosRef = useRef<{ compact: HTMLCanvasElement | null; classic: HTMLCanvasElement | null }>({
    compact: null,
    classic: null,
  });
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);

  const [bgMode, setBgMode] = useState<'static' | 'legacy'>('static');
  const [logoMode, setLogoMode] = useState<'compact' | 'classic'>('compact');
  const [visible, setVisible] = useState<Record<string, boolean>>({
    l0: true,
    l2: true,
    l4: true,
    l6: true,
    l7: false,
  });
  const [ready, setReady] = useState(false);
  const [logoReady, setLogoReady] = useState(false);
  const [logoUrls, setLogoUrls] = useState<{ compact: string | null; classic: string | null }>({
    compact: null,
    classic: null,
  });
  const [showUiOverlay, setShowUiOverlay] = useState(true);
  const [showReference, setShowReference] = useState(false);
  const [showPetals, setShowPetals] = useState(true);
  const [showHeroes, setShowHeroes] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState<MenuAction>('play');
  const [activeModal, setActiveModal] = useState<'none' | 'play' | 'credits'>('none');
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'none' | 'title' | 'logo' | 'cursor'>('none');

  // Load compact v2 bg, legacy 5-layer parallax, both logos & both MC walk sheets
  useEffect(() => {
    let cancelled = false;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    const staticBgPromise = loadImg(STATIC_BG_SRC).then((img) => {
      if (!cancelled && img) {
        staticBgRef.current = img;
      }
    });

    const layerPromises = LAYERS.map((layer) =>
      loadImg(layer.src).then((img) => {
        if (!cancelled && img) {
          const keyed = layer.keyMagenta
            ? keyOutMagentaClean(img, Boolean(layer.despillClouds))
            : img;
          processedRef.current[layer.id] = keyed;
        }
      })
    );

    const logosPromise = Promise.all([loadImg(COMPACT_LOGO_SRC), loadImg(CLASSIC_LOGO_SRC)]).then(
      ([compactImg, classicImg]) => {
        if (cancelled) return;
        const compactKeyed = compactImg ? keyOutMagentaClean(compactImg, false, true) : null;
        const classicKeyed = classicImg ? keyOutMagentaClean(classicImg, false, true) : null;
        logosRef.current = { compact: compactKeyed, classic: classicKeyed };
        setLogoUrls({
          compact: compactKeyed ? compactKeyed.toDataURL('image/png') : null,
          classic: classicKeyed ? classicKeyed.toDataURL('image/png') : null,
        });
        setLogoReady(Boolean(compactKeyed || classicKeyed));
      }
    );

    const heroesPromise = Promise.all([loadImg(MC_MALE_WALK_SRC), loadImg(MC_FEMALE_WALK_SRC)]).then(
      ([maleImg, femaleImg]) => {
        if (cancelled) return;
        heroFramesRef.current = {
          male: maleImg ? extractRightWalkFrames(keyPureMagentaStrict(maleImg), 104) : [],
          female: femaleImg ? extractRightWalkFrames(keyPureMagentaStrict(femaleImg), 98) : [],
        };
      }
    );

    Promise.all([staticBgPromise, ...layerPromises, logosPromise, heroesPromise]).then(() => {
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
      if (bgmAudioRef.current) {
        bgmAudioRef.current.pause();
        bgmAudioRef.current.currentTime = 0;
      }
    };
  }, []);

  // Draw static pixel-art landscape (parallax & scrolling disabled) + optional heroes/petals
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    let rafId = 0;

    const petals = Array.from({ length: bgMode === 'static' ? 14 : 24 }, (_, i) => ({
      x: (i * 97) % w,
      y: (i * 53) % (h - 76),
      speedX: 0.45 + (i % 5) * 0.16,
      speedY: 0.28 + (i % 4) * 0.14,
      size: 3 + (i % 2) * 2,
      phase: i * 0.9,
    }));

    let lastTime = 0;
    let animClock = 0;

    const draw = (now: number) => {
      const dt = lastTime === 0 ? 0 : Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;
      animClock += dt;

      const walkFrameIdx = showHeroes ? ((Math.floor(animClock * 5) % 4) + 4) % 4 : 0;
      animRef.current.frameIdx = walkFrameIdx;

      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;

      if (bgMode === 'static') {
        if (staticBgRef.current) {
          ctx.drawImage(staticBgRef.current, 0, 0, w, h);
        }
      } else {
        for (const layer of LAYERS) {
          if (!visible[layer.id]) continue;
          const img = processedRef.current[layer.id];
          if (!img) continue;
          ctx.drawImage(img, 0, layer.yOffset, w, h);
        }
      }

      if (showHeroes) {
        if (bgMode === 'legacy') {
          drawPixelRoad(ctx, w, h, 0);
        }
        drawWalkingHeroes(
          ctx,
          heroFramesRef.current.male,
          heroFramesRef.current.female,
          walkFrameIdx,
          bgMode === 'static' ? h - 22 : h - 38
        );
      }

      if (showPetals) {
        for (const p of petals) {
          p.x -= p.speedX * (dt * 60) + dt * 14;
          p.y += (p.speedY + Math.sin(now * 0.002 + p.phase) * 0.25) * (dt * 60);
          if (p.x < -12) p.x = w + 12;
          if (p.y > h - 60) p.y = -12;
          const px = Math.round(p.x / 2) * 2;
          const py = Math.round(p.y / 2) * 2;
          ctx.fillStyle = 'rgba(255, 214, 226, 0.88)';
          ctx.fillRect(px, py, p.size * 2, p.size);
        }
      }

      if (showPetals || showHeroes) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ready, bgMode, visible, showPetals, showHeroes]);

  const toggleLayer = (id: string) => {
    setVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTitleBgm = async () => {
    const titleBgm = BGM_ASSETS[0];
    if (!titleBgm) return;
    if (!bgmAudioRef.current) {
      const audio = new Audio(titleBgm.url);
      audio.loop = true;
      audio.volume = 0.55;
      bgmAudioRef.current = audio;
    }
    if (bgmPlaying) {
      bgmAudioRef.current.pause();
      bgmAudioRef.current.currentTime = 0;
      setBgmPlaying(false);
      return;
    }
    try {
      await bgmAudioRef.current.play();
      setBgmPlaying(true);
    } catch {
      setBgmPlaying(false);
    }
  };

  const handleMenuClick = async (action: MenuAction) => {
    setHoveredMenu(action);
    if (action === 'play') {
      setActiveModal('play');
      if (!bgmPlaying) {
        try {
          await toggleTitleBgm();
        } catch {
          // Audio playback may be blocked if user hasn't interacted properly
        }
      }
    } else if (action === 'credits') {
      setActiveModal('credits');
    } else {
      if (bgmAudioRef.current) {
        bgmAudioRef.current.pause();
        bgmAudioRef.current.currentTime = 0;
      }
      setBgmPlaying(false);
      setActiveModal('none');
      setStatusNote('Quit triggered — returned to Title Screen archive preview.');
      setTimeout(() => setStatusNote(null), 3200);
    }
  };

  const handleDownloadTitlePng = async () => {
    if (!ready || exporting !== 'none') return;
    setExporting('title');
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = 1280;
      exportCanvas.height = 720;
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;

      if (bgMode === 'static') {
        if (staticBgRef.current) ctx.drawImage(staticBgRef.current, 0, 0, 1280, 720);
      } else {
        for (const layer of LAYERS) {
          if (!visible[layer.id]) continue;
          const img = processedRef.current[layer.id];
          if (!img) continue;
          ctx.drawImage(img, 0, layer.yOffset, 1280, 720);
        }
      }
      if (showHeroes) {
        if (bgMode === 'legacy') {
          drawPixelRoad(ctx, 1280, 720, 0);
        }
        drawWalkingHeroes(
          ctx,
          heroFramesRef.current.male,
          heroFramesRef.current.female,
          animRef.current.frameIdx,
          bgMode === 'static' ? 720 - 22 : 720 - 38
        );
      }

      if (showUiOverlay) {
        const logo = logoMode === 'compact' ? logosRef.current.compact : logosRef.current.classic;
        if (logo) {
          const targetW = logoMode === 'compact' ? 500 : 450;
          const targetH = Math.round((logo.height / logo.width) * targetW);
          const lx = Math.round((1280 - targetW) / 2);
          const ly = logoMode === 'compact' ? 116 : 62;
          ctx.imageSmoothingEnabled = logoMode === 'classic';
          ctx.drawImage(logo, lx, ly, targetW, targetH);
          ctx.imageSmoothingEnabled = false;
        }

        try {
          await document.fonts.ready;
        } catch {
          // fallback font ok
        }
        ctx.font = '700 30px "Silkscreen", "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        const menuStartY = logoMode === 'compact' ? 378 : 398;
        MENU_ITEMS.forEach((item, idx) => {
          const y = menuStartY + idx * 54;
          ctx.lineWidth = 7;
          ctx.strokeStyle = '#1d1424';
          ctx.strokeText(item.label, 640, y);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(item.label, 640, y);
        });
      }

      const bgTag = bgMode === 'static' ? 'v3_static' : 'legacy_static';
      await downloadCanvasPng(
        exportCanvas,
        showUiOverlay ? `aetheria_title_${bgTag}_clean.png` : `aetheria_title_bg_${bgTag}.png`
      );
      setStatusNote(
        showUiOverlay
          ? `Exported clean 1280×720 Title Screen PNG (aetheria_title_${bgTag}_clean.png).`
          : `Exported clean 1280×720 background PNG (aetheria_title_bg_${bgTag}.png).`
      );
      setTimeout(() => setStatusNote(null), 3500);
    } finally {
      setExporting('none');
    }
  };

  const handleDownloadLogoPng = async () => {
    const logo = logoMode === 'compact' ? logosRef.current.compact : logosRef.current.classic;
    if (!logo || exporting !== 'none') return;
    setExporting('logo');
    const fname =
      logoMode === 'compact' ? 'aetheria_logo_compact_alpha.png' : 'aetheria_logo_gold_alpha.png';
    try {
      await downloadCanvasPng(logo, fname);
      setStatusNote(`Exported trimmed transparent logo PNG (${fname}).`);
      setTimeout(() => setStatusNote(null), 3500);
    } finally {
      setExporting('none');
    }
  };

  const handleDownloadCursorPng = async () => {
    if (exporting !== 'none') return;
    setExporting('cursor');
    try {
      const scale = 8;
      const c = document.createElement('canvas');
      c.width = PIXEL_CURSOR_GRID[0].length * scale;
      c.height = PIXEL_CURSOR_GRID.length * scale;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      PIXEL_CURSOR_GRID.forEach((row, y) => {
        row.split('').forEach((ch, x) => {
          const fill = PIXEL_CURSOR_COLORS[ch];
          if (fill) {
            ctx.fillStyle = fill;
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        });
      });
      await downloadCanvasPng(c, 'aetheria_ui_cursor_pixel.png');
      setStatusNote('Exported standalone pixel-art cursor PNG (aetheria_ui_cursor_pixel.png).');
      setTimeout(() => setStatusNote(null), 3500);
    } finally {
      setExporting('none');
    }
  };

  const activeLogoUrl = logoMode === 'compact' ? logoUrls.compact : logoUrls.classic;

  return (
    <section id="title-preview" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              Section 14 <span aria-hidden="true">·</span> Reference Layout Composite
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Title Screen Preview (Static)
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52525b]">
              Regenerated crisp pixel-art landscape (<span className="font-medium text-[#161618]">v3</span>)
              with parallax disabled, centered <span className="font-medium text-[#161618]">AETHERIA</span> logo,
              and stacked outlined English menu over bright open sky.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowUiOverlay((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-xs font-medium text-[#161618] hover:border-[#161618] cursor-pointer"
            >
              {showUiOverlay ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {showUiOverlay ? 'UI Overlay On' : 'UI Overlay Off'}
            </button>
            <button
              type="button"
              onClick={() => setShowReference((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                showReference
                  ? 'border-[#2563eb] bg-[#eff6ff] text-[#2563eb]'
                  : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
              }`}
            >
              {showReference ? 'Hide Reference' : 'Compare Reference'}
            </button>
            <button
              type="button"
              onClick={toggleTitleBgm}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                bgmPlaying
                  ? 'border-[#2563eb] bg-[#2563eb] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
              }`}
            >
              {bgmPlaying ? <VolumeX className="h-3.5 w-3.5" /> : <Music className="h-3.5 w-3.5" />}
              {bgmPlaying ? 'Stop Title BGM' : 'Play Title BGM'}
            </button>
          </div>
        </div>

        {/* Mode toggles (Compact v2 vs Legacy 5-Layer + Logo style) + Clean PNG export */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-[#edede8] p-1">
              <button
                type="button"
                onClick={() => setBgMode('static')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  bgMode === 'static'
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#71717a] hover:text-[#161618]'
                }`}
              >
                Static v3 Scene
              </button>
              <button
                type="button"
                onClick={() => setBgMode('legacy')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  bgMode === 'legacy'
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#71717a] hover:text-[#161618]'
                }`}
              >
                Legacy 5-Layer (Static)
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-[#edede8] p-1">
              <button
                type="button"
                onClick={() => setLogoMode('compact')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  logoMode === 'compact'
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#71717a] hover:text-[#161618]'
                }`}
              >
                Compact Logo
              </button>
              <button
                type="button"
                onClick={() => setLogoMode('classic')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  logoMode === 'classic'
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#71717a] hover:text-[#161618]'
                }`}
              >
                Classic Grimoire
              </button>
            </div>

            <span className="whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-[#f6f6f2] px-3 py-1.5 text-xs font-medium text-[#52525b]">
              Parallax Off
            </span>
            <button
              type="button"
              onClick={() => setShowHeroes((h) => !h)}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showHeroes
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              Heroes {showHeroes ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setShowPetals((p) => !p)}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showPetals
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              Petals {showPetals ? 'On' : 'Off'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadCursorPng}
              disabled={exporting !== 'none'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3.5 py-2 text-xs font-medium text-[#161618] hover:border-[#161618] disabled:opacity-50 cursor-pointer"
            >
              {exporting === 'cursor' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Cursor Pixel PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadLogoPng}
              disabled={!logoReady || exporting !== 'none'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3.5 py-2 text-xs font-medium text-[#161618] hover:border-[#161618] disabled:opacity-50 cursor-pointer"
            >
              {exporting === 'logo' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Logo Alpha PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadTitlePng}
              disabled={!ready || exporting !== 'none'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#161618] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2a2a2e] disabled:opacity-50 cursor-pointer"
            >
              {exporting === 'title' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Download Clean Title PNG
            </button>
          </div>
        </div>

        {bgMode === 'legacy' && (
          <div className="mt-3 flex flex-wrap items-center gap-1 rounded-xl bg-[#edede8] p-1 w-fit">
            {LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => toggleLayer(layer.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  visible[layer.id]
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#71717a] hover:text-[#161618]'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        )}

        {statusNote && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#eff6ff] px-3 py-1.5 text-xs font-medium text-[#1d4ed8]">
            <Check className="h-3.5 w-3.5" />
            {statusNote}
          </p>
        )}

        {/* Main Composite Canvas + Optional Reference Comparison */}
        <div
          className={`mt-6 grid gap-5 ${
            showReference ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
          }`}
        >
          <div
            className={`relative overflow-hidden rounded-2xl border border-[#e4e4e0] bg-[#dbeafe] ${
              showReference ? 'lg:col-span-8' : ''
            }`}
          >
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="pixelated block aspect-video w-full"
            />

            {/* Reference-Matched Centered Logo & Stacked Vertical Menu */}
            {ready && showUiOverlay && (
              <div
                className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-start ${
                  logoMode === 'compact' ? 'pt-[15.5%]' : 'pt-[7.5%]'
                }`}
              >
                {activeLogoUrl && (
                  <img
                    src={activeLogoUrl}
                    alt="Aetheria"
                    className={`select-none drop-shadow-[0_5px_0_rgba(22,16,32,0.45)] ${
                      logoMode === 'compact'
                        ? 'pixelated w-[39%] max-w-[500px]'
                        : 'w-[35%] max-w-[440px]'
                    }`}
                  />
                )}

                <nav
                  aria-label="Title screen menu preview"
                  className={`pointer-events-auto flex flex-col items-center gap-2 sm:gap-3 ${
                    logoMode === 'compact' ? 'mt-[4.8%]' : 'mt-[3%]'
                  }`}
                >
                  {MENU_ITEMS.map((item) => {
                    const isFocused = hoveredMenu === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setHoveredMenu(item.id)}
                        onClick={() => handleMenuClick(item.id)}
                        className={`relative inline-flex items-center justify-center px-3 py-0.5 text-lg font-bold tracking-wide transition-transform duration-150 cursor-pointer sm:text-2xl lg:text-[28px] ${
                          isFocused
                            ? 'scale-105 text-[#fef08a]'
                            : 'text-white hover:scale-105 hover:text-[#fef08a]'
                        }`}
                      >
                        {isFocused && (
                          <PixelMenuCursor className="absolute right-full top-1/2 mr-2.5 h-4 w-auto -translate-y-1/2 sm:mr-3.5 sm:h-5 lg:h-6" />
                        )}
                        <span
                          style={{
                            fontFamily: '"Silkscreen", "Courier New", monospace',
                            textShadow:
                              '-3px -3px 0 #1d1424, 3px -3px 0 #1d1424, -3px 3px 0 #1d1424, 3px 3px 0 #1d1424, 0 4px 0 #1d1424',
                          }}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            )}

            {/* Interactive Play Preview Modal */}
            {activeModal === 'play' && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0f1018]/75 p-4 backdrop-blur-[2px]">
                <div className="w-full max-w-md rounded-2xl border-2 border-[#c89d54] bg-[#2a1f16]/95 p-6 text-center text-[#fdf6e7] shadow-2xl">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#f6d58e]">
                    New Adventure · Ring 0 Safe Village
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white">
                    Aetheria: Demo Version
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#e6dac3]">
                    Medieval RPG Town Theme (Adoni Cipher) is playing. Select your next studio section to inspect
                    the world, animations, or newly generated interiors &amp; biome autotiles.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    <a
                      href="#structure"
                      onClick={() => setActiveModal('none')}
                      className="rounded-lg bg-[#d4a44a] px-4 py-2 text-xs font-semibold text-[#1e150e] hover:bg-[#e5ba62]"
                    >
                      Open World Structure
                    </a>
                    <a
                      href="#animations"
                      onClick={() => setActiveModal('none')}
                      className="rounded-lg border border-[#a88959] px-4 py-2 text-xs font-semibold text-[#fdf6e7] hover:bg-[#3e2f22]"
                    >
                      Preview Animations
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveModal('none')}
                      className="rounded-lg border border-[#6e5a44] px-4 py-2 text-xs font-medium text-[#d6c8b0] hover:text-white cursor-pointer"
                    >
                      Back to Title
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Credits Modal */}
            {activeModal === 'credits' && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0f1018]/78 p-4 backdrop-blur-[2px]">
                <div className="relative w-full max-w-md rounded-2xl border-2 border-[#c89d54] bg-[#1e1824]/95 p-6 text-left text-[#f5f0ff] shadow-2xl">
                  <button
                    type="button"
                    onClick={() => setActiveModal('none')}
                    aria-label="Close credits"
                    className="absolute right-4 top-4 rounded-md p-1 text-[#bfb4d6] hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#f6d58e]">
                    Credits
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">
                    Aetheria: Demo Version
                  </h3>
                  <dl className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#d9d2eb]">
                    <div>
                      <dt className="font-semibold text-white">Sprites, Portraits, Interiors &amp; CGs</dt>
                      <dd>Generated HD-2D / 3/4 Oblique Archive (Paket 1–15)</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Town Background Music (Loop)</dt>
                      <dd>Medieval RPG Town Theme — Adoni Cipher</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Sound Effects Pack</dt>
                      <dd>RPG Essentials Free SFX (48 WAV files)</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Temporary Synth BGM &amp; Weather Ambience</dt>
                      <dd>Procedural Web Audio API loops (exportable as 44.1 kHz WAV)</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Title Screen UI Layout</dt>
                      <dd>Centered emblem + stacked outlined menu matching user reference</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => setActiveModal('none')}
                    className="mt-5 w-full rounded-lg bg-[#d4a44a] py-2 text-xs font-semibold text-[#1e150e] hover:bg-[#e5ba62] cursor-pointer"
                  >
                    Close Credits
                  </button>
                </div>
              </div>
            )}

            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#f1f1ed] text-sm text-[#626269]">
                Compositing title screen layers &amp; logo...
              </div>
            )}
          </div>

          {showReference && (
            <div className="flex flex-col justify-between rounded-2xl border border-[#e4e4e0] bg-white p-4 lg:col-span-4">
              <div>
                <p className="text-xs font-semibold text-[#161618]">Your Layout Reference</p>
                <p className="mt-1 text-xs leading-relaxed text-[#626269]">
                  Centered pixel emblem in the upper sky + 3 stacked white outlined buttons below
                  over bright open clouds, framed by foreground scenery.
                </p>
                <img
                  src={REFERENCE_SRC}
                  alt="User-supplied title screen layout reference"
                  className="mt-3 w-full rounded-xl border border-[#e4e4e0] object-cover"
                />
              </div>
              <p className="mt-3 text-[11px] text-[#71717a]">
                Saved at <span className="font-mono">/assets/aistudio/image_7e18e36e.png</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
