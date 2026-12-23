import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Cloud,
  DoorOpen,
  Download,
  ExternalLink,
  Grid,
  Layers,
  MapPin,
  MessageCircle,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Tag,
  Users,
} from 'lucide-react';
import { GENERATED_SPRITES, type GeneratedSprite } from '../data/assets';
import { InteriorRoomModal } from './InteriorRoomModal';
import {
  BIOME_TILE_CROPS,
  SEASON_LABELS,
  SPRITE_CROPS,
  TIME_SETTINGS,
  VILLAGE_GRID_H,
  VILLAGE_GRID_W,
  VILLAGE_PRESETS,
  VILLAGE_TILE_PX,
  buildVillageLayoutJson,
  resolveSeasonalCropKey,
  type GossipGroupDef,
  type GossipMemberDef,
  type NpcPatrolDef,
  type PlayerHouseStage,
  type SeasonId,
  type SpriteCropDef,
  type TimeOfDay,
  type VillagePlacement,
  type VillagePresetId,
} from '../data/villageLayout';

interface VillageTemplatePlannerProps {
  onSelectSprite: (sprite: GeneratedSprite) => void;
}

interface CutoutSprite {
  canvas: HTMLCanvasElement;
  shadowMap: Map<string, HTMLCanvasElement>;
  w: number;
  h: number;
}

interface WalkSheetFrames {
  canvas: HTMLCanvasElement;
  cellW: number;
  cellH: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  civic: 'Pusat Desa',
  shop: 'Toko',
  npc: 'Rumah NPC',
  farm: 'Pertanian',
  landmark: 'Landmark',
  infra: 'Infrastruktur',
};

function isMagentaBg(r: number, g: number, b: number): boolean {
  return r >= 188 && b >= 188 && g <= 85 && Math.abs(r - b) <= 56;
}

function isPurpleShadowRim(r: number, g: number, b: number): boolean {
  return (
    r >= 98 &&
    r <= 230 &&
    b >= 98 &&
    b <= 230 &&
    g <= 75 &&
    Math.abs(r - b) <= 46 &&
    r > g + 44 &&
    b > g + 44
  );
}

function buildCutout(
  img: HTMLImageElement,
  def: SpriteCropDef,
  rect: { x0: number; y0: number; x1: number; y1: number },
  maxDim = 280
): CutoutSprite | null {
  const sx = Math.max(0, Math.floor(rect.x0 * img.naturalWidth));
  const sy = Math.max(0, Math.floor(rect.y0 * img.naturalHeight));
  const rawW = Math.max(
    1,
    Math.min(img.naturalWidth - sx, Math.ceil((rect.x1 - rect.x0) * img.naturalWidth))
  );
  const rawH = Math.max(
    1,
    Math.min(img.naturalHeight - sy, Math.ceil((rect.y1 - rect.y0) * img.naturalHeight))
  );

  // Downscale large source crops once during cutout creation to cut GPU memory by >85%
  // while keeping sprites crisp above their rendered pixel size on the blueprint canvas.
  const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
  const sw = Math.max(1, Math.round(rawW * scale));
  const sh = Math.max(1, Math.round(rawH * scale));

  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = sh;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!tctx) {
    tmp.width = 0;
    tmp.height = 0;
    return null;
  }
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(img, sx, sy, rawW, rawH, 0, 0, sw, sh);

  if (def.opaqueTile) {
    const out = document.createElement('canvas');
    out.width = sw;
    out.height = sh;
    const octx = out.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = false;
      octx.drawImage(tmp, 0, 0);
    }
    tmp.width = 0;
    tmp.height = 0;
    return { canvas: out, shadowMap: new Map(), w: sw, h: sh };
  }

  const imgData = tctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;
  const N = sw * sh;
  const visited = new Uint8Array(N);
  const queue = new Int32Array(N);
  let head = 0;
  let tail = 0;

  const trySeed = (idx: number) => {
    if (visited[idx]) return;
    const o = idx * 4;
    if (isMagentaBg(d[o], d[o + 1], d[o + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < sw; x++) {
    trySeed(x);
    trySeed((sh - 1) * sw + x);
  }
  for (let y = 0; y < sh; y++) {
    trySeed(y * sw);
    trySeed(y * sw + (sw - 1));
  }
  for (let i = 0; i < N; i++) {
    if (visited[i]) continue;
    const o = i * 4;
    if (d[o] >= 224 && d[o + 1] <= 48 && d[o + 2] >= 224 && Math.abs(d[o] - d[o + 2]) <= 32) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % sw;
    const y = (idx - x) / sw;
    const pushIf = (ni: number) => {
      if (visited[ni]) return;
      const o = ni * 4;
      const r = d[o];
      const g = d[o + 1];
      const b = d[o + 2];
      if (isMagentaBg(r, g, b) || (def.stripPurpleRim && isPurpleShadowRim(r, g, b))) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    };
    if (x > 0) pushIf(idx - 1);
    if (x < sw - 1) pushIf(idx + 1);
    if (y > 0) pushIf(idx - sw);
    if (y < sh - 1) pushIf(idx + sw);
  }

  for (let i = 0; i < N; i++) {
    if (visited[i]) {
      d[i * 4 + 3] = 0;
    } else {
      const o = i * 4;
      const r = d[o];
      const g = d[o + 1];
      const b = d[o + 2];
      if (r > g + 36 && b > g + 36) {
        const x = i % sw;
        const y = (i - x) / sw;
        const touchesBg =
          (x > 0 && visited[i - 1]) ||
          (x < sw - 1 && visited[i + 1]) ||
          (y > 0 && visited[i - sw]) ||
          (y < sh - 1 && visited[i + sw]);
        if (touchesBg) {
          d[o] = Math.round(r * 0.45);
          d[o + 2] = Math.round(b * 0.45);
          d[o + 3] = Math.round(d[o + 3] * 0.65);
        }
      }
    }
  }

  tctx.putImageData(imgData, 0, 0);

  let minX = sw;
  let minY = sh;
  let maxX = 0;
  let maxY = 0;
  let found = false;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }
  if (!found) {
    tmp.width = 0;
    tmp.height = 0;
    return null;
  }

  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = tw;
  out.height = th;
  const octx = out.getContext('2d');
  if (!octx) {
    tmp.width = 0;
    tmp.height = 0;
    return null;
  }
  octx.imageSmoothingEnabled = false;
  octx.drawImage(tmp, minX, minY, tw, th, 0, 0, tw, th);
  tmp.width = 0;
  tmp.height = 0;
  return { canvas: out, shadowMap: new Map(), w: tw, h: th };
}

/**
 * Generates and caches a crisp solid-tinted silhouette copy of a sprite cutout
 * so projected building/tree/NPC shadows match their exact real contour (turrets,
 * chimneys, gables, canopies, ears, etc.) instead of generic ovals.
 */
function getSilhouetteCanvas(cutout: CutoutSprite, rgb: string): HTMLCanvasElement {
  const cached = cutout.shadowMap.get(rgb);
  if (cached) return cached;
  // Keep at most 1 silhouette tint per sprite to prevent GPU backing-store bloat across time-of-day toggles
  if (cutout.shadowMap.size >= 1) {
    for (const old of cutout.shadowMap.values()) {
      old.width = 0;
      old.height = 0;
    }
    cutout.shadowMap.clear();
  }
  const c = document.createElement('canvas');
  const maxSil = 180;
  const sc = Math.min(1, maxSil / Math.max(cutout.w, cutout.h));
  c.width = Math.max(1, Math.round(cutout.w * sc));
  c.height = Math.max(1, Math.round(cutout.h * sc));
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cutout.canvas, 0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  cutout.shadowMap.set(rgb, c);
  return c;
}

/** Cleanly strips #FF00FF (plus JPEG magenta ringing) from a 4×4 character walk sheet once for live village NPCs */
function buildWalkSheet(img: HTMLImageElement): WalkSheetFrames | null {
  const rawW = img.naturalWidth;
  const rawH = img.naturalHeight;
  if (!rawW || !rawH) return null;
  const scale = Math.min(1, 256 / Math.max(rawW, rawH));
  const w = Math.max(4, Math.round((rawW * scale) / 4) * 4);
  const h = Math.max(4, Math.round((rawH * scale) / 4) * 4);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    c.width = 0;
    c.height = 0;
    return null;
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    if (d[o + 3] < 20) continue;
    const r = d[o];
    const g = d[o + 1];
    const b = d[o + 2];
    if (
      isMagentaBg(r, g, b) ||
      (r >= 150 && b >= 150 && g <= 115 && r > g + 55 && b > g + 55 && Math.abs(r - b) <= 64)
    ) {
      d[o + 3] = 0;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return { canvas: c, cellW: w / 4, cellH: h / 4 };
}

function rectsOverlap(a: VillagePlacement, b: VillagePlacement): boolean {
  if (a.layer === 'ground' || b.layer === 'ground') return false;
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function inRects(
  x: number,
  y: number,
  rects: { x: number; y: number; w: number; h: number }[]
): boolean {
  return rects.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
}

/** Deterministic 0..1 hash for organic, non-flickering terrain details */
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Smooth bilinear value noise for organic biome edges and ground clustering */
function vnoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Helper to tile a cutout seamlessly at large macro scale inside current clip region */
function drawMacroTiled(
  ctx: CanvasRenderingContext2D,
  cutout: CutoutSprite | null,
  x: number,
  y: number,
  w: number,
  h: number,
  tileW: number,
  tileH: number,
  fallbackHex: string
): void {
  if (!cutout) {
    ctx.fillStyle = fallbackHex;
    ctx.fillRect(x, y, w, h);
    return;
  }
  const iw = Math.max(1, Math.round(tileW));
  const ih = Math.max(1, Math.round(tileH));
  const startX = Math.floor(x / iw) * iw;
  const startY = Math.floor(y / ih) * ih;
  for (let py = startY; py < y + h; py += ih) {
    for (let px = startX; px < x + w; px += iw) {
      ctx.drawImage(cutout.canvas, Math.floor(px), Math.floor(py), iw + 1, ih + 1);
    }
  }
}

/** Crisp RPG pixel-art micro-detail: grass tuft or wildflower cluster */
function drawMeadowDetail(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  season: SeasonId,
  seed: number
): void {
  if (season === 'winter') {
    ctx.fillStyle = 'rgba(182, 206, 228, 0.72)';
    ctx.fillRect(px, py + 2, 5, 2);
    ctx.fillRect(px + 2, py, 3, 2);
    return;
  }
  const bladeColor = season === 'autumn' ? '#9e7c36' : season === 'summer' ? '#3d7d34' : '#4f8c3c';
  const hiColor = season === 'autumn' ? '#c8a24b' : '#7ac25a';
  ctx.fillStyle = bladeColor;
  ctx.fillRect(px, py + 2, 2, 4);
  ctx.fillRect(px + 3, py + 1, 2, 5);
  ctx.fillRect(px + 6, py + 3, 2, 3);
  ctx.fillStyle = hiColor;
  ctx.fillRect(px + 3, py, 2, 2);
  // Sparse wildflowers
  if (seed > 0.72) {
    const flowerPalette =
      season === 'spring'
        ? ['#fef08a', '#f9a8d4', '#ffffff', '#93c5fd']
        : season === 'summer'
        ? ['#fde047', '#ffffff', '#fb923c', '#a78bfa']
        : ['#ea580c', '#f59e0b', '#b91c1c', '#d97706'];
    const col = flowerPalette[Math.floor(seed * 97) % flowerPalette.length];
    ctx.fillStyle = col;
    ctx.fillRect(px + 2, py - 2, 3, 3);
    ctx.fillRect(px + 7, py + 1, 2, 2);
    if (season !== 'autumn') {
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(px + 3, py - 1, 1, 1);
    }
  }
}

/** Delicate riverbank reed / cattail cluster */
function drawReeds(ctx: CanvasRenderingContext2D, px: number, py: number, seed: number): void {
  ctx.fillStyle = 'rgba(20, 46, 30, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px + 5, py + 9, 7, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const h1 = 9 + Math.floor(seed * 5);
  const h2 = 7 + Math.floor(((seed * 13) % 1) * 4);
  ctx.fillStyle = '#3b6b35';
  ctx.fillRect(px + 2, py + 8 - h1, 2, h1);
  ctx.fillRect(px + 6, py + 8 - h2, 2, h2);
  ctx.fillRect(px + 9, py + 8 - (h2 - 2), 1, h2 - 2);
  ctx.fillStyle = '#689f4e';
  ctx.fillRect(px + 1, py + 8 - h1 + 2, 1, 4);
  ctx.fillRect(px + 7, py + 8 - h2 + 1, 1, 4);
  // Brown cattail head
  if (seed > 0.35) {
    ctx.fillStyle = '#6b3f23';
    ctx.fillRect(px + 1, py + 8 - h1 + 1, 4, 4);
  }
}

/** Small mossy shoreline boulder cluster */
function drawBoulderCluster(ctx: CanvasRenderingContext2D, px: number, py: number, size: number, mossy: boolean): void {
  ctx.fillStyle = 'rgba(20, 32, 38, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 1, py + size * 0.45, size * 0.95, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c6670';
  ctx.beginPath();
  ctx.roundRect(px - size * 0.8, py - size * 0.4, size * 1.6, size * 0.95, size * 0.42);
  ctx.fill();
  ctx.fillStyle = '#8b96a0';
  ctx.beginPath();
  ctx.roundRect(px - size * 0.65, py - size * 0.35, size * 1.15, size * 0.55, size * 0.3);
  ctx.fill();
  if (mossy) {
    ctx.fillStyle = '#4c8244';
    ctx.fillRect(px - size * 0.55, py - size * 0.35, size * 0.85, 3);
    ctx.fillStyle = '#6fa85c';
    ctx.fillRect(px - size * 0.4, py - size * 0.35, size * 0.45, 2);
  }
}

/** Floating lilypad with optional soft blossom on the Crystal Lagoon */
function drawLilyPad(ctx: CanvasRenderingContext2D, px: number, py: number, r: number, hasFlower: boolean, angle: number): void {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(12, 46, 52, 0.32)';
  ctx.beginPath();
  ctx.ellipse(1, 2, r + 0.5, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#266d4a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, 0.25, Math.PI * 2 - 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b9b64';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r * 0.76, 0.35, Math.PI * 2 - 0.55);
  ctx.closePath();
  ctx.fill();
  if (hasFlower) {
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.arc(-r * 0.15, -r * 0.12, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-r * 0.15, -r * 0.12, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws an organic wavy closed path for the Crystal Lagoon & Gazebo island */
function traceLagoonPath(
  ctx: CanvasRenderingContext2D,
  lx: number,
  ly: number,
  lw: number,
  lh: number,
  inset = 0
): void {
  const x0 = lx + inset;
  const y0 = ly + inset;
  const x1 = lx + lw + 12; // extends seamlessly off SE map edge
  const y1 = ly + lh + 12;
  ctx.beginPath();
  // Top shore curving gently down from east river bank
  ctx.moveTo(x0 + 40, y0);
  ctx.bezierCurveTo(x0 + lw * 0.38, y0 - 8, x0 + lw * 0.72, y0 + 14, x1, y0 + 4);
  ctx.lineTo(x1, y1);
  // Bottom/west sandy bay curving smoothly around tropical beach
  ctx.lineTo(x0 + 12, y1);
  ctx.bezierCurveTo(x0 - 22, y0 + lh * 0.74, x0 + 26, y0 + lh * 0.52, x0 - 4, y0 + lh * 0.32);
  ctx.bezierCurveTo(x0 - 16, y0 + lh * 0.14, x0 + 12, y0 + 4, x0 + 40, y0);
  ctx.closePath();
}

function traceGazeboIslandPath(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  pad = 0
): void {
  const cx = gx + gw / 2;
  const cy = gy + gh / 2;
  const rx = gw / 2 + pad;
  const ry = gh / 2 + pad;
  ctx.beginPath();
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      Math.sin(a * 3 + 0.6) * 0.065 +
      Math.cos(a * 5 - 0.8) * 0.032;
    const px = cx + Math.cos(a) * rx * wobble;
    const py = cy + Math.sin(a) * ry * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** Computes ping-pong (or closed-loop) position, facing row, and running hop along an NPC patrol path */
function samplePatrol(
  npc: NpcPatrolDef,
  elapsedSec: number
): { x: number; y: number; row: number; col: number; dx: number; dy: number; hopPx: number } {
  const pts = npc.waypoints;
  if (pts.length === 1) {
    return { x: pts[0].x, y: pts[0].y, row: 0, col: 0, dx: 0, dy: 0, hopPx: 0 };
  }
  const segPts = npc.loop ? [...pts, pts[0]] : pts;
  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < segPts.length - 1; i++) {
    const len = Math.hypot(segPts[i + 1].x - segPts[i].x, segPts[i + 1].y - segPts[i].y);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen <= 0.001) {
    return { x: pts[0].x, y: pts[0].y, row: 0, col: 0, dx: 0, dy: 0, hopPx: 0 };
  }

  let dist = 0;
  let forward = true;
  if (npc.loop) {
    dist = (elapsedSec * npc.speed + npc.phase * totalLen) % totalLen;
    forward = true;
  } else {
    const raw = (elapsedSec * npc.speed + npc.phase * totalLen * 2) % (totalLen * 2);
    forward = raw <= totalLen;
    dist = forward ? raw : totalLen * 2 - raw;
  }

  let sx = segPts[0].x;
  let sy = segPts[0].y;
  let dx = 1;
  let dy = 0;
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (dist <= len || i === segLens.length - 1) {
      const t = len > 0 ? Math.min(1, Math.max(0, dist / len)) : 0;
      const a = segPts[i];
      const b = segPts[i + 1];
      sx = a.x + (b.x - a.x) * t;
      sy = a.y + (b.y - a.y) * t;
      dx = forward ? b.x - a.x : a.x - b.x;
      dy = forward ? b.y - a.y : a.y - b.y;
      break;
    }
    dist -= len;
  }

  let row = 0; // Down
  if (Math.abs(dx) >= Math.abs(dy)) {
    row = dx >= 0 ? 2 : 1; // Right / Left (standard 4x4 RPG order)
  } else {
    row = dy >= 0 ? 0 : 3; // Down / Up
  }
  const strideFps = npc.isRunning ? 9.5 : 5;
  const col = Math.floor(elapsedSec * strideFps + npc.phase * 10) % 4;
  const hopPx = npc.isRunning ? Math.abs(Math.sin(elapsedSec * 15 + npc.phase * 22)) * 2.5 : 0;
  return { x: sx, y: sy, row, col, dx, dy, hopPx };
}

function createInitialParticles(count: number, w: number, h: number): AmbientParticle[] {
  const list: AmbientParticle[] = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * w,
      y: (Math.sin(i * 78.233) * 43758.5453 % 1 + 1) % 1 * h,
      vx: 10 + (i % 7) * 3.5,
      vy: 14 + (i % 5) * 4.5,
      size: 2.2 + (i % 4) * 1.1,
      phase: i * 1.17,
      alpha: 0.45 + (i % 4) * 0.14,
    });
  }
  return list;
}

const PIXEL_CLOUD_PX = 6;
const PIXEL_CLOUD_MASKS: string[][] = [
  // Wide billowy RPG cumulus (# = solid shadow, . = dither edge pixel)
  [
    '............####..####............',
    '.........################.........',
    '......######################......',
    '....##########################....',
    '..##############################..',
    '.################################.',
    '.#################################',
    '##################################',
    '##################################',
    '.################################.',
    '..##############################..',
    '....#####.##############.#####....',
    '......#.....##########.....#......',
  ],
  // Swept two-lobe drifting cloud
  [
    '........####..............',
    '.....##########...####....',
    '...##############.######..',
    '.#########################',
    '##########################',
    '##########################',
    '.########################.',
    '...#####################..',
    '......####..########..#...',
  ],
  // Long thin valley wisp
  [
    '...........######..####..............',
    '.......####################..###.....',
    '...################################..',
    '.####################################',
    '.###################################.',
    '...#.############################....',
    '........#######..#########..#........',
  ],
  // Compact puffy shadow patch
  [
    '......######......',
    '...############...',
    '.################.',
    '##################',
    '##################',
    '.################.',
    '...####.##.####...',
  ],
];

const pixelCloudStampCache = new Map<string, HTMLCanvasElement>();

function getPixelCloudStamp(variant: number, rgb: string, alpha: number): HTMLCanvasElement {
  const idx = ((variant % PIXEL_CLOUD_MASKS.length) + PIXEL_CLOUD_MASKS.length) % PIXEL_CLOUD_MASKS.length;
  const key = `${idx}|${rgb}|${alpha.toFixed(2)}`;
  const cached = pixelCloudStampCache.get(key);
  if (cached) return cached;

  const mask = PIXEL_CLOUD_MASKS[idx];
  const rows = mask.length;
  const cols = mask[0].length;
  const c = document.createElement('canvas');
  c.width = cols * PIXEL_CLOUD_PX;
  c.height = rows * PIXEL_CLOUD_PX;
  const g = c.getContext('2d');
  if (g) {
    g.imageSmoothingEnabled = false;
    // Outer soft pixel fringe (checker-dithered for authentic 16-bit feel)
    const solidFill = `rgba(${rgb}, ${alpha})`;
    const rimFill = `rgba(${rgb}, ${(alpha * 0.56).toFixed(3)})`;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        if (mask[r][col] !== '#') continue;
        const isEdge =
          r === 0 ||
          r === rows - 1 ||
          col === 0 ||
          col === cols - 1 ||
          mask[r - 1][col] !== '#' ||
          mask[r + 1][col] !== '#' ||
          mask[r][col - 1] !== '#' ||
          mask[r][col + 1] !== '#';
        g.fillStyle = isEdge ? rimFill : solidFill;
        g.fillRect(col * PIXEL_CLOUD_PX, r * PIXEL_CLOUD_PX, PIXEL_CLOUD_PX, PIXEL_CLOUD_PX);
        // Subtle outer dither pixel stipple on trailing edges
        if (isEdge && ((r + col) % 2 === 0)) {
          if (r > 0 && mask[r - 1][col] !== '#') {
            g.fillStyle = `rgba(${rgb}, ${(alpha * 0.28).toFixed(3)})`;
            g.fillRect(col * PIXEL_CLOUD_PX, (r - 1) * PIXEL_CLOUD_PX, PIXEL_CLOUD_PX, PIXEL_CLOUD_PX);
          }
          if (r < rows - 1 && mask[r + 1][col] !== '#') {
            g.fillStyle = `rgba(${rgb}, ${(alpha * 0.28).toFixed(3)})`;
            g.fillRect(col * PIXEL_CLOUD_PX, (r + 1) * PIXEL_CLOUD_PX, PIXEL_CLOUD_PX, PIXEL_CLOUD_PX);
          }
        }
      }
    }
  }
  pixelCloudStampCache.set(key, c);
  return c;
}

export function VillageTemplatePlanner({ onSelectSprite }: VillageTemplatePlannerProps) {
  const [presetId, setPresetId] = useState<VillagePresetId>('valley');
  const [season, setSeason] = useState<SeasonId>('spring');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [houseStage, setHouseStage] = useState<PlayerHouseStage>('s2');
  const [showGrid, setShowGrid] = useState(false);
  const [showZones, setShowZones] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showNpcs, setShowNpcs] = useState(true);
  const [showGossip, setShowGossip] = useState(true);
  const [showShadows, setShowShadows] = useState(true);
  const [showCloudShadows, setShowCloudShadows] = useState(true);
  const [isAnimating, setIsAnimating] = useState(true);

  const activePreset = useMemo(
    () => VILLAGE_PRESETS.find((p) => p.id === presetId) ?? VILLAGE_PRESETS[0],
    [presetId]
  );

  const [placements, setPlacements] = useState<VillagePlacement[]>(() =>
    activePreset.placements.map((p) => ({ ...p }))
  );
  const [selectedId, setSelectedId] = useState<string>('town_hall');
  const [enteredId, setEnteredId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef<{ dx: number; dy: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const groundCacheRef = useRef<HTMLCanvasElement | null>(null);
  const groundCacheKeyRef = useRef<string>('');
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const cutoutsRef = useRef<Map<string, CutoutSprite>>(new Map());
  const walkSheetsRef = useRef<Map<string, WalkSheetFrames>>(new Map());
  const particlesRef = useRef<AmbientParticle[]>(
    createInitialParticles(42, VILLAGE_GRID_W * VILLAGE_TILE_PX, VILLAGE_GRID_H * VILLAGE_TILE_PX)
  );
  const timeRef = useRef(0);

  const [assetsReadyCount, setAssetsReadyCount] = useState(0);
  const [totalSrcCount, setTotalSrcCount] = useState(0);

  const spriteMap = useMemo(
    () => new Map(GENERATED_SPRITES.map((s) => [s.id, s])),
    []
  );

  // Respect prefers-reduced-motion on first load
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setIsAnimating(false);
    }
  }, []);

  const handleSelectPreset = (nextId: VillagePresetId) => {
    setPresetId(nextId);
    const next = VILLAGE_PRESETS.find((p) => p.id === nextId) ?? VILLAGE_PRESETS[0];
    setPlacements(next.placements.map((p) => ({ ...p })));
    setSelectedId('town_hall');
    groundCacheKeyRef.current = '';
  };

  // Preload all unique image assets (buildings, props, biome tiles, walking NPCs)
  // Batch progress updates so the ground layer isn't rebuilt 50+ times during startup.
  useEffect(() => {
    const srcSet = new Set<string>();
    Object.values(BIOME_TILE_CROPS).forEach((c) => srcSet.add(c.src));
    Object.values(SPRITE_CROPS).forEach((c) => srcSet.add(c.src));
    VILLAGE_PRESETS.forEach((p) => {
      p.npcPatrols.forEach((n) => srcSet.add(n.walkSrc));
      p.gossipGroups.forEach((g) => g.members.forEach((m) => srcSet.add(m.walkSrc)));
    });
    const uniqueSrcs = Array.from(srcSet);
    setTotalSrcCount(uniqueSrcs.length);
    let loaded = 0;
    let lastReported = 0;
    let cancelled = false;

    const flush = (force = false) => {
      if (cancelled) return;
      if (force || loaded === uniqueSrcs.length || loaded - lastReported >= 10) {
        lastReported = loaded;
        setAssetsReadyCount(loaded);
      }
    };

    const CONCURRENCY = 6;
    let nextIdx = 0;

    const loadOne = (src: string, attempt: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        if (imagesRef.current.has(src)) {
          loaded++;
          flush();
          resolve();
          return;
        }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.decoding = 'async';
        img.onload = () => {
          if (!cancelled) {
            imagesRef.current.set(src, img);
            loaded++;
            flush();
          }
          resolve();
        };
        img.onerror = () => {
          if (cancelled) {
            resolve();
            return;
          }
          if (attempt < 1) {
            setTimeout(() => {
              loadOne(src, attempt + 1).then(resolve);
            }, 350);
          } else {
            loaded++;
            flush();
            resolve();
          }
        };
        img.src = src;
      });

    const runWorker = async () => {
      while (!cancelled && nextIdx < uniqueSrcs.length) {
        const idx = nextIdx++;
        await loadOne(uniqueSrcs[idx], 0);
      }
    };

    const workers = Math.min(CONCURRENCY, uniqueSrcs.length);
    for (let w = 0; w < workers; w++) {
      void runWorker();
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Release offscreen canvas backing stores on unmount
  useEffect(() => {
    const cutouts = cutoutsRef.current;
    const sheets = walkSheetsRef.current;
    return () => {
      for (const co of cutouts.values()) {
        for (const s of co.shadowMap.values()) {
          s.width = 0;
          s.height = 0;
        }
        co.shadowMap.clear();
        co.canvas.width = 0;
        co.canvas.height = 0;
      }
      cutouts.clear();
      for (const sh of sheets.values()) {
        sh.canvas.width = 0;
        sh.canvas.height = 0;
      }
      sheets.clear();
      if (groundCacheRef.current) {
        groundCacheRef.current.width = 0;
        groundCacheRef.current.height = 0;
        groundCacheRef.current = null;
      }
    };
  }, []);

  const getCutout = useCallback(
    (cropKey: string, useNight: boolean, fromBiome = false): CutoutSprite | null => {
      const def = fromBiome ? BIOME_TILE_CROPS[cropKey] : SPRITE_CROPS[cropKey];
      if (!def) return null;
      const mode = useNight && def.night ? 'night' : 'day';
      const cacheKey = `${fromBiome ? 'b:' : 's:'}${cropKey}:${mode}`;
      if (cutoutsRef.current.has(cacheKey)) {
        return cutoutsRef.current.get(cacheKey) ?? null;
      }
      const img = imagesRef.current.get(def.src);
      if (!img || !img.complete || img.naturalWidth === 0) return null;
      const rect = mode === 'night' && def.night ? def.night : def.day;
      const maxDim = fromBiome ? 160 : 280;
      const cutout = buildCutout(img, def, rect, maxDim);
      if (cutout) cutoutsRef.current.set(cacheKey, cutout);
      return cutout;
    },
    []
  );

  const getWalkSheet = useCallback((walkSrc: string): WalkSheetFrames | null => {
    if (walkSheetsRef.current.has(walkSrc)) {
      return walkSheetsRef.current.get(walkSrc) ?? null;
    }
    const img = imagesRef.current.get(walkSrc);
    if (!img || !img.complete || img.naturalWidth === 0) return null;
    const sheet = buildWalkSheet(img);
    if (sheet) walkSheetsRef.current.set(walkSrc, sheet);
    return sheet;
  }, []);

  const resolvedPlacements = useMemo(() => {
    return placements.map((p) => {
      if (p.id !== 'player_house') return p;
      if (houseStage === 's3') {
        return {
          ...p,
          cropKey: 'player_house_s3',
          w: 7,
          h: 4,
          x: Math.max(1, Math.min(p.x, 8)),
          label: 'Rumah Player (Stage 3 Grand Estate)',
        };
      }
      if (houseStage === 's2') {
        return {
          ...p,
          cropKey: 'player_house_s2',
          w: 5,
          h: 4,
          label: 'Rumah Player (Stage 2 Upgrade)',
        };
      }
      return {
        ...p,
        cropKey: 'player_house_s1',
        w: 5,
        h: 4,
        label: 'Rumah Player (Stage 1 Starter)',
      };
    });
  }, [placements, houseStage]);

  const overlapIds = useMemo(() => {
    const ids = new Set<string>();
    for (let i = 0; i < resolvedPlacements.length; i++) {
      for (let j = i + 1; j < resolvedPlacements.length; j++) {
        if (rectsOverlap(resolvedPlacements[i], resolvedPlacements[j])) {
          ids.add(resolvedPlacements[i].id);
          ids.add(resolvedPlacements[j].id);
        }
      }
    }
    return ids;
  }, [resolvedPlacements]);

  const selectedPlacement = useMemo(
    () => resolvedPlacements.find((p) => p.id === selectedId) ?? null,
    [resolvedPlacements, selectedId]
  );

  /** Builds cached static terrain canvas using REAL biome tile sprites with organic coastlines, zero checkerboards & autotiled roads! */
  const ensureGroundLayer = useCallback((): HTMLCanvasElement => {
    const T = VILLAGE_TILE_PX;
    const W = VILLAGE_GRID_W * T;
    const H = VILLAGE_GRID_H * T;
    const key = `${presetId}:${season}:${assetsReadyCount}`;
    if (groundCacheRef.current && groundCacheKeyRef.current === key) {
      return groundCacheRef.current;
    }

    const gc = groundCacheRef.current ?? document.createElement('canvas');
    if (gc.width !== W || gc.height !== H) {
      gc.width = W;
      gc.height = H;
    }
    const ctx = gc.getContext('2d');
    if (!ctx) return gc;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = season === 'winter' ? '#dbe8f4' : season === 'autumn' ? '#9c8f4c' : '#7cb052';
    ctx.fillRect(0, 0, W, H);

    const getTile = (k: string) => getCutout(k, false, true);

    // Precompute road & zone masks for neighbor-aware rounded autotiling
    const roadMask: boolean[][] = Array.from({ length: VILLAGE_GRID_H }, () =>
      Array(VILLAGE_GRID_W).fill(false)
    );
    for (const r of activePreset.roads) {
      for (let y = Math.max(0, r.y); y < Math.min(VILLAGE_GRID_H, r.y + r.h); y++) {
        for (let x = Math.max(0, r.x); x < Math.min(VILLAGE_GRID_W, r.x + r.w); x++) {
          roadMask[y][x] = true;
        }
      }
    }
    const isRoad = (x: number, y: number) =>
      x >= 0 && x < VILLAGE_GRID_W && y >= 0 && y < VILLAGE_GRID_H && roadMask[y][x];

    const forestPatch = activePreset.biomePatches.find((b) => b.biome === 'forest');
    const beachPatch = activePreset.biomePatches.find((b) => b.biome === 'beach');
    const isForestCoord = (tx: number, ty: number) => {
      if (!forestPatch) return false;
      if (ty < forestPatch.y || ty > forestPatch.y + forestPatch.h + 1) return false;
      const wobble = Math.sin(ty * 0.48) * 1.4 + (vnoise(tx * 0.35, ty * 0.35) - 0.5) * 2.2;
      return tx >= forestPatch.x + wobble;
    };

    const isInWater = (tx: number, ty: number) =>
      inRects(tx, ty, activePreset.waterRects) ||
      inRects(tx, ty, activePreset.enchantedWaterRects) ||
      inRects(tx, ty, activePreset.beachWaterRects);

    // 1. Base Meadow (or Snowy Tundra) — unified seamless tone (ZERO checkerboard!)
    const baseGrass = getTile(season === 'winter' ? 'snow_ground_0' : 'meadow_grass_0');
    const baseTuft = getTile(season === 'winter' ? 'snow_ground_1' : 'meadow_tuft');
    const clover = getTile(season === 'winter' ? 'snow_ground_0' : 'meadow_clover');
    const flowerTile = getTile(season === 'winter' ? 'snow_ground_1' : 'meadow_flower');
    const pebbleTile = getTile('meadow_pebble');

    // Draw base seamlessly at 2×2 macro scale so individual micro-tiles don't stamp lines
    drawMacroTiled(
      ctx,
      baseGrass,
      0,
      0,
      W,
      H,
      T * 2,
      T * 2,
      season === 'winter' ? '#e1edf5' : '#7cb052'
    );

    // Gentle organic noise patches of lawn variation (soft dappled sunlight + clover)
    for (let y = 0; y < VILLAGE_GRID_H; y++) {
      for (let x = 0; x < VILLAGE_GRID_W; x++) {
        const n = vnoise(x * 0.22, y * 0.22);
        if (season !== 'winter') {
          if (n > 0.62 && baseTuft) {
            ctx.save();
            ctx.globalAlpha = 0.55;
            ctx.drawImage(baseTuft.canvas, x * T, y * T, T, T);
            ctx.restore();
          } else if (n < 0.28) {
            ctx.fillStyle = season === 'autumn' ? 'rgba(130, 88, 22, 0.08)' : 'rgba(42, 92, 32, 0.07)';
            ctx.fillRect(x * T, y * T, T, T);
          } else if (n > 0.78) {
            ctx.fillStyle = 'rgba(255, 248, 196, 0.07)';
            ctx.fillRect(x * T, y * T, T, T);
          }
          const h = hash2(x, y);
          if (h > 0.94 && clover) {
            ctx.save();
            ctx.globalAlpha = 0.85;
            ctx.drawImage(clover.canvas, x * T, y * T, T, T);
            ctx.restore();
          } else if (h > 0.91 && h <= 0.94 && season === 'spring' && flowerTile) {
            ctx.save();
            ctx.globalAlpha = 0.78;
            ctx.drawImage(flowerTile.canvas, x * T, y * T, T, T);
            ctx.restore();
          } else if (h < 0.025 && pebbleTile) {
            ctx.save();
            ctx.globalAlpha = 0.48;
            ctx.drawImage(pebbleTile.canvas, x * T, y * T, T, T);
            ctx.restore();
          }
        } else if (n > 0.66) {
          ctx.fillStyle = 'rgba(170, 200, 228, 0.14)';
          ctx.fillRect(x * T, y * T, T, T);
        }
      }
    }

    // Seasonal atmospheric tint over meadow (keeps real pixel art grain crisp)
    if (season === 'autumn') {
      ctx.fillStyle = 'rgba(196, 134, 42, 0.30)';
      ctx.fillRect(0, 0, W, H);
    } else if (season === 'summer') {
      ctx.fillStyle = 'rgba(34, 126, 48, 0.12)';
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Organic Enchanted Forest Biome (scalloped western edge ONLY — zero dark line across road!)
    if (forestPatch && season !== 'winter') {
      const fgFlat = getTile('forest_grass_0');
      const fgTuft = getTile('forest_grass_1');
      const shroom = getTile('forest_shroom');
      const leaves = getTile('forest_leaves');
      const topY = forestPatch.y * T;
      const botY = (forestPatch.y + forestPatch.h + 1) * T;

      const traceWestEdge = () => {
        for (let py = botY; py >= topY; py -= 10) {
          const ty = py / T;
          const wobble =
            Math.sin(ty * 0.48) * 1.45 + (vnoise(forestPatch.x * 0.35, ty * 0.35) - 0.5) * 2.1;
          const wx = (forestPatch.x + wobble) * T;
          if (py === botY) ctx.moveTo(wx, py);
          else ctx.lineTo(wx, py);
        }
      };

      // Soft mossy transition ONLY along the western scalloped edge (open path, no bottom bar!)
      ctx.save();
      ctx.beginPath();
      traceWestEdge();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(54, 114, 58, 0.24)';
      ctx.lineWidth = 28;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(42, 98, 48, 0.32)';
      ctx.lineWidth = 14;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(W + 4, topY);
      ctx.lineTo(W + 4, botY);
      for (let py = botY; py >= topY; py -= 10) {
        const ty = py / T;
        const wobble =
          Math.sin(ty * 0.48) * 1.45 + (vnoise(forestPatch.x * 0.35, ty * 0.35) - 0.5) * 2.1;
        ctx.lineTo((forestPatch.x + wobble) * T, py);
      }
      ctx.closePath();
      ctx.clip();
      drawMacroTiled(ctx, fgFlat, (forestPatch.x - 3) * T, topY, W - (forestPatch.x - 3) * T, botY - topY, T * 2, T * 2, '#246d32');

      // Subtle dappled forest moss canopy shadow & organic leaf/mushroom patches
      for (let y = forestPatch.y; y <= forestPatch.y + forestPatch.h; y++) {
        for (let x = forestPatch.x - 2; x < VILLAGE_GRID_W; x++) {
          const n = vnoise(x * 0.34 + 11, y * 0.34 + 5);
          const h = hash2(x + 7, y + 19);
          if (n > 0.6 && fgTuft) {
            ctx.save();
            ctx.globalAlpha = 0.65;
            ctx.drawImage(fgTuft.canvas, x * T, y * T, T, T);
            ctx.restore();
          }
          if (n < 0.36 && leaves) {
            ctx.save();
            ctx.globalAlpha = 0.58;
            ctx.drawImage(leaves.canvas, x * T, y * T, T, T);
            ctx.restore();
          } else if (h > 0.945 && shroom && !isRoad(x, y)) {
            ctx.save();
            ctx.globalAlpha = 0.9;
            ctx.drawImage(shroom.canvas, x * T, y * T, T, T);
            ctx.restore();
          }
        }
      }

      // Soft shaded eastern woodland canopy framing the Dungeon exit
      const eastShadow = ctx.createLinearGradient(W - 110, 0, W, 0);
      eastShadow.addColorStop(0, 'rgba(10, 32, 20, 0)');
      eastShadow.addColorStop(1, 'rgba(8, 28, 18, 0.34)');
      ctx.fillStyle = eastShadow;
      ctx.fillRect(W - 110, topY, 110, botY - topY);
      ctx.restore();
    }

    // 3. Elevated North Civic Terrace Cliff Wall & Retaining Stairs (with crisp cast drop shadow!)
    const cliffA = getTile('meadow_cliff_face');
    const cliffB = getTile('meadow_cliff_face_2');
    for (const c of activePreset.cliffBands) {
      // Soft shadow cast onto lower grass terrace
      const shadowGrad = ctx.createLinearGradient(0, (c.y + 1) * T, 0, (c.y + 1.85) * T);
      shadowGrad.addColorStop(0, 'rgba(28, 44, 22, 0.38)');
      shadowGrad.addColorStop(1, 'rgba(28, 44, 22, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(c.x * T - 2, (c.y + 1) * T - 1, c.w * T + 4, T * 0.85);

      for (let x = c.x; x < c.x + c.w; x++) {
        const t = (x * 7) % 3 === 0 ? cliffB : cliffA;
        if (t) {
          ctx.drawImage(t.canvas, x * T, c.y * T - 2, T, T + 5);
        } else {
          ctx.fillStyle = '#8b683e';
          ctx.fillRect(x * T, c.y * T, T, T);
        }
      }
      // Subtle winter snow cap on top lip of cliff
      if (season === 'winter') {
        ctx.fillStyle = 'rgba(236, 246, 255, 0.85)';
        ctx.fillRect(c.x * T, c.y * T - 2, c.w * T, 5);
      }
    }
    for (const s of activePreset.cliffStairs) {
      const sx = s.x * T;
      const sy = s.y * T;
      const sw = s.w * T;
      // Grand limestone stepped civic staircase matching Alun-Alun & Balai Desa!
      ctx.fillStyle = 'rgba(28, 34, 24, 0.30)';
      ctx.fillRect(sx - 5, sy + T, sw + 10, 7);
      // Warm stone risers & treads
      const stepsCount = 5;
      const stepH = (T + 4) / stepsCount;
      for (let i = 0; i < stepsCount; i++) {
        const yStep = sy - 1 + i * stepH;
        ctx.fillStyle = season === 'winter' ? (i % 2 === 0 ? '#dce5ef' : '#cfdbe8') : i % 2 === 0 ? '#dfd9cc' : '#d2cbbd';
        ctx.fillRect(sx, yStep, sw, stepH);
        ctx.fillStyle = season === 'winter' ? '#8b9cb0' : '#857d72';
        ctx.fillRect(sx, yStep + stepH - 2, sw, 2);
      }
      // Side stone balustrades with warm gold/lantern caps
      for (const bx of [sx - 7, sx + sw - 1]) {
        ctx.fillStyle = '#5c554c';
        ctx.fillRect(bx, sy - 6, 8, T + 12);
        ctx.fillStyle = season === 'winter' ? '#cbd5e1' : '#b8b0a2';
        ctx.fillRect(bx + 1, sy - 5, 6, T + 8);
        ctx.fillStyle = '#f5e1a4';
        ctx.fillRect(bx + 2, sy - 4, 4, 4);
      }
    }

    // 4. Lush Farmland Pasture & Soil Beds (grass pasture with worn grazing patch, hay & trough!)
    const soilDry = getTile('farm_soil_dry');
    for (let idx = 0; idx < activePreset.farmSoilRects.length; idx++) {
      const r = activePreset.farmSoilRects[idx];
      const rx = r.x * T;
      const ry = r.y * T;
      const rw = r.w * T;
      const rh = r.h * T;
      if (idx === 0) {
        // Upper livestock pasture: keep lush green grass, add soft worn dirt grazing ovals + trough & hay!
        ctx.save();
        ctx.fillStyle = season === 'winter' ? 'rgba(182, 198, 214, 0.35)' : 'rgba(164, 122, 68, 0.34)';
        ctx.beginPath();
        ctx.ellipse(rx + rw * 0.34, ry + rh * 0.56, rw * 0.28, rh * 0.36, -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(rx + rw * 0.72, ry + rh * 0.42, rw * 0.16, rh * 0.24, 0.08, 0, Math.PI * 2);
        ctx.fill();
        // Cute wooden water trough
        const tx = rx + rw * 0.54;
        const ty = ry + 10;
        ctx.fillStyle = 'rgba(32, 48, 22, 0.30)';
        ctx.fillRect(tx - 1, ty + 9, 26, 4);
        ctx.fillStyle = '#6b4222';
        ctx.fillRect(tx, ty, 24, 10);
        ctx.fillStyle = '#48a4c8';
        ctx.fillRect(tx + 2, ty + 2, 20, 6);
        ctx.fillStyle = '#a6d8ee';
        ctx.fillRect(tx + 4, ty + 3, 9, 2);
        // Golden hay bales beside barn
        for (const [hx, hy] of [
          [rx + rw * 0.12, ry + rh - 22],
          [rx + rw * 0.18, ry + rh - 18],
        ]) {
          ctx.fillStyle = 'rgba(42, 40, 18, 0.26)';
          ctx.fillRect(hx + 1, hy + 10, 15, 3);
          ctx.fillStyle = '#b48224';
          ctx.fillRect(hx, hy, 15, 11);
          ctx.fillStyle = '#e5b94c';
          ctx.fillRect(hx, hy, 15, 7);
          ctx.fillStyle = '#8b5e18';
          ctx.fillRect(hx + 4, hy, 2, 11);
          ctx.fillRect(hx + 10, hy, 2, 11);
        }
        ctx.restore();
      } else {
        // Lower tilled vegetable garden soil bed with crisp bevel frame
        ctx.save();
        ctx.fillStyle = season === 'winter' ? 'rgba(130, 148, 168, 0.35)' : 'rgba(66, 98, 42, 0.32)';
        ctx.beginPath();
        ctx.roundRect(rx - 4, ry - 4, rw + 8, rh + 8, 10);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, 7);
        ctx.clip();
        drawMacroTiled(ctx, soilDry, rx, ry, rw, rh, T * 3, T * 3, '#9b7046');
        if (season === 'winter') {
          ctx.fillStyle = 'rgba(232, 242, 250, 0.55)';
          ctx.fillRect(rx, ry, rw, rh);
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(72, 46, 22, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, 7);
        ctx.stroke();
      }
    }

    // 5. Truly Natural Organic Worn Dirt Roads (undulating edges, flared intersections, grass tufts & dappled soil!)
    const meadowDirt = getTile(season === 'winter' ? 'snow_road' : 'meadow_dirt');

    const traceRoadEdgeWobble = (tctx: CanvasRenderingContext2D, expand: number) => {
      // Base rounded rects
      for (const r of activePreset.roads) {
        tctx.beginPath();
        tctx.roundRect(
          r.x * T - expand,
          r.y * T - expand,
          r.w * T + expand * 2,
          r.h * T + expand * 2,
          10 + Math.max(0, expand)
        );
        tctx.fill();
      }
      // Flared organic curves at intersections (where horizontal & vertical segments meet!)
      for (let y = 0; y < VILLAGE_GRID_H; y++) {
        for (let x = 0; x < VILLAGE_GRID_W; x++) {
          if (isRoad(x, y)) continue;
          const n = isRoad(x, y - 1);
          const s = isRoad(x, y + 1);
          const w = isRoad(x - 1, y);
          const e = isRoad(x + 1, y);
          const rad = 11 + expand;
          if (n && w) {
            tctx.beginPath();
            tctx.arc(x * T + 2, y * T + 2, rad, 0, Math.PI * 2);
            tctx.fill();
          }
          if (n && e) {
            tctx.beginPath();
            tctx.arc((x + 1) * T - 2, y * T + 2, rad, 0, Math.PI * 2);
            tctx.fill();
          }
          if (s && w) {
            tctx.beginPath();
            tctx.arc(x * T + 2, (y + 1) * T - 2, rad, 0, Math.PI * 2);
            tctx.fill();
          }
          if (s && e) {
            tctx.beginPath();
            tctx.arc((x + 1) * T - 2, (y + 1) * T - 2, rad, 0, Math.PI * 2);
            tctx.fill();
          }
        }
      }
      // Organic undulating lobes along EVERY exposed edge (eliminates straight ruler lines!)
      for (let y = 0; y < VILLAGE_GRID_H; y++) {
        for (let x = 0; x < VILLAGE_GRID_W; x++) {
          if (!isRoad(x, y)) continue;
          const n = isRoad(x, y - 1);
          const s = isRoad(x, y + 1);
          const w = isRoad(x - 1, y);
          const e = isRoad(x + 1, y);
          const seed = hash2(x * 2.13, y * 3.71);
          if (!n) {
            const bulge = (vnoise(x * 0.55, y * 0.55) - 0.35) * 6.5;
            tctx.beginPath();
            tctx.ellipse(x * T + T * (0.35 + seed * 0.3), y * T + 3 - expand * 0.4, 12 + seed * 6 + expand, Math.max(4, 6 + bulge + expand), 0, 0, Math.PI * 2);
            tctx.fill();
          }
          if (!s) {
            const bulge = (vnoise(x * 0.55 + 7, y * 0.55) - 0.35) * 6.5;
            tctx.beginPath();
            tctx.ellipse(x * T + T * (0.3 + seed * 0.4), (y + 1) * T - 3 + expand * 0.4, 12 + seed * 6 + expand, Math.max(4, 6 + bulge + expand), 0, 0, Math.PI * 2);
            tctx.fill();
          }
          if (!w) {
            const bulge = (vnoise(x * 0.55, y * 0.55 + 13) - 0.35) * 6.5;
            tctx.beginPath();
            tctx.ellipse(x * T + 3 - expand * 0.4, y * T + T * (0.3 + seed * 0.4), Math.max(4, 6 + bulge + expand), 12 + seed * 6 + expand, 0, 0, Math.PI * 2);
            tctx.fill();
          }
          if (!e) {
            const bulge = (vnoise(x * 0.55 + 19, y * 0.55 + 5) - 0.35) * 6.5;
            tctx.beginPath();
            tctx.ellipse((x + 1) * T - 3 + expand * 0.4, y * T + T * (0.35 + seed * 0.3), Math.max(4, 6 + bulge + expand), 12 + seed * 6 + expand, 0, 0, Math.PI * 2);
            tctx.fill();
          }
        }
      }
    };

    // Reuse a SINGLE offscreen scratch canvas for road halo, lip, and textured body, then free it immediately.
    const scratchCanvas = document.createElement('canvas');
    scratchCanvas.width = W;
    scratchCanvas.height = H;
    const sctx = scratchCanvas.getContext('2d');
    if (sctx) {
      // Pass 5a: Soft mossy worn grass border tucked around the road edges
      sctx.clearRect(0, 0, W, H);
      sctx.globalCompositeOperation = 'source-over';
      sctx.fillStyle =
        season === 'winter' ? 'rgba(130, 152, 178, 0.34)' : season === 'autumn' ? 'rgba(116, 86, 36, 0.34)' : 'rgba(62, 98, 42, 0.36)';
      traceRoadEdgeWobble(sctx, 4.5);
      ctx.drawImage(scratchCanvas, 0, 0);

      // Pass 5b: Shaded damp earth lip around organic road silhouette (NO sharp border stroke!)
      sctx.clearRect(0, 0, W, H);
      sctx.fillStyle =
        season === 'winter' ? '#95a5b8' : season === 'autumn' ? '#966b38' : '#8f6e40';
      traceRoadEdgeWobble(sctx, 1.5);
      ctx.drawImage(scratchCanvas, 0, 0);

      // Pass 5c: Main organic road body with macro-tiled pure dirt + dappled moisture & sunlit worn crown!
      sctx.clearRect(0, 0, W, H);
      sctx.fillStyle = '#000';
      traceRoadEdgeWobble(sctx, -0.5);
      sctx.globalCompositeOperation = 'source-in';

      drawMacroTiled(
        sctx,
        meadowDirt,
        0,
        0,
        W,
        H,
        T * 2.6,
        T * 1.45,
        season === 'winter' ? '#a6aec4' : '#e2b166'
      );

      // Organic moisture & sunlit dirt mottling via smooth value noise (removes flat uniform fill!)
      for (let y = 0; y < VILLAGE_GRID_H; y++) {
        for (let x = 0; x < VILLAGE_GRID_W; x++) {
          if (!isRoad(x, y)) continue;
          const n = vnoise(x * 0.42 + 4.1, y * 0.42 + 2.7);
          const distToEdge =
            (isRoad(x, y - 1) ? 1 : 0) +
            (isRoad(x, y + 1) ? 1 : 0) +
            (isRoad(x - 1, y) ? 1 : 0) +
            (isRoad(x + 1, y) ? 1 : 0);
          if (distToEdge === 4 && n > 0.48) {
            // Subtle sunlit worn footpath crown down the center
            sctx.fillStyle =
              season === 'winter'
                ? 'rgba(230, 238, 248, 0.22)'
                : `rgba(255, 236, 186, ${0.14 + (n - 0.48) * 0.28})`;
            sctx.beginPath();
            sctx.ellipse(x * T + T / 2, y * T + T / 2, T * 0.72, T * 0.65, 0, 0, Math.PI * 2);
            sctx.fill();
          } else if (n < 0.34 || distToEdge <= 2) {
            // Slightly darker damp soil near shaded road shoulders
            sctx.fillStyle =
              season === 'winter'
                ? 'rgba(92, 108, 128, 0.14)'
                : `rgba(122, 82, 34, ${distToEdge <= 2 ? 0.17 : 0.10})`;
            sctx.beginPath();
            sctx.ellipse(x * T + T / 2, y * T + T / 2, T * 0.68, T * 0.68, 0, 0, Math.PI * 2);
            sctx.fill();
          }
        }
      }

      // Smooth horizontal gradient transition into rich mossy forest trail (NO sharp seam line!)
      if (forestPatch && season !== 'winter') {
        const fadeStart = (forestPatch.x - 4) * T;
        const fadeEnd = (forestPatch.x + 5) * T;
        const fGrad = sctx.createLinearGradient(fadeStart, 0, fadeEnd, 0);
        fGrad.addColorStop(0, 'rgba(90, 68, 42, 0)');
        fGrad.addColorStop(0.55, 'rgba(84, 62, 38, 0.42)');
        fGrad.addColorStop(1, 'rgba(72, 52, 32, 0.70)');
        sctx.fillStyle = fGrad;
        sctx.fillRect(fadeStart, 0, W - fadeStart, (forestPatch.y + forestPatch.h + 1) * T);
      }

      // Natural broken gravel pebbles clustered mostly along worn shoulders
      for (let y = 0; y < VILLAGE_GRID_H; y++) {
        for (let x = 0; x < VILLAGE_GRID_W; x++) {
          if (!isRoad(x, y)) continue;
          const isEdge =
            !isRoad(x, y - 1) || !isRoad(x, y + 1) || !isRoad(x - 1, y) || !isRoad(x + 1, y);
          const count = isEdge ? 3 : 1;
          for (let i = 0; i < count; i++) {
            const h = hash2(x * 3.7 + i * 1.9, y * 2.9 + i * 4.3);
            if (h > (isEdge ? 0.42 : 0.76)) {
              const px = x * T + Math.floor(hash2(x + i, y * 5) * (T - 4));
              const py = y * T + Math.floor(hash2(x * 5, y + i) * (T - 4));
              sctx.fillStyle =
                h > 0.85
                  ? 'rgba(244, 232, 204, 0.56)'
                  : season === 'winter'
                  ? 'rgba(96, 112, 134, 0.42)'
                  : 'rgba(130, 92, 46, 0.44)';
              sctx.fillRect(px, py, h > 0.78 ? 3 : 2, 2);
            }
          }
        }
      }

      // Scattered weathered flat flagstones at natural high-traffic crossroads (plaza exits & bridge ends!)
      const flagstoneSpots: [number, number][] = [
        [25, 22], [38.5, 22], [31.5, 14], [31.5, 25], [31.5, 31],
        [31.5, 9], [16, 22], [48, 22], [8, 31],
      ];
      for (const [fx, fy] of flagstoneSpots) {
        for (let k = 0; k < 4; k++) {
          const sx = fx * T + (hash2(fx + k, fy) - 0.5) * 26;
          const sy = fy * T + (hash2(fx, fy + k) - 0.5) * 20;
          sctx.fillStyle = 'rgba(72, 60, 44, 0.28)';
          sctx.beginPath();
          sctx.ellipse(sx, sy + 1.5, 6.5, 3.2, hash2(k, fx) * 0.6, 0, Math.PI * 2);
          sctx.fill();
          sctx.fillStyle = season === 'winter' ? '#cad4e0' : '#cdc5b4';
          sctx.beginPath();
          sctx.ellipse(sx, sy, 6, 2.8, hash2(k, fx) * 0.6, 0, Math.PI * 2);
          sctx.fill();
        }
      }

      sctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(scratchCanvas, 0, 0);
    }
    scratchCanvas.width = 0;
    scratchCanvas.height = 0;

    // Pass 5d: Delicate encroaching grass tufts & tiny wildflowers overhanging road edges!
    for (let y = 0; y < VILLAGE_GRID_H; y++) {
      for (let x = 0; x < VILLAGE_GRID_W; x++) {
        if (!isRoad(x, y)) continue;
        const n = isRoad(x, y - 1);
        const s = isRoad(x, y + 1);
        const w = isRoad(x - 1, y);
        const e = isRoad(x + 1, y);
        if (n && s && w && e) continue;
        const inF = isForestCoord(x, y);
        const bladeCol =
          season === 'winter'
            ? '#e2edf6'
            : inF
            ? '#2d7a3c'
            : season === 'autumn'
            ? '#b08538'
            : '#5c9a42';
        const hiCol =
          season === 'winter'
            ? '#f8fbff'
            : inF
            ? '#47a052'
            : season === 'autumn'
            ? '#d1a64b'
            : '#7ec15a';

        const tuftOn = (tx: number, ty: number, seed: number) => {
          ctx.fillStyle = bladeCol;
          ctx.fillRect(tx, ty, 2, 4);
          ctx.fillRect(tx + 2, ty + 1, 2, 3);
          ctx.fillStyle = hiCol;
          ctx.fillRect(tx + 1, ty - 1, 2, 2);
          if (season === 'spring' && !inF && seed > 0.88) {
            ctx.fillStyle = seed > 0.94 ? '#fef08a' : '#fbcfe8';
            ctx.fillRect(tx + 1, ty - 2, 2, 2);
          }
        };

        const h = hash2(x * 1.7, y * 2.9);
        if (!n && h > 0.28) tuftOn(x * T + Math.floor(h * 14), y * T - 1, h);
        if (!s && h > 0.32) tuftOn(x * T + Math.floor(((h * 7) % 1) * 14), (y + 1) * T - 4, h);
        if (!w && h > 0.44) tuftOn(x * T - 1, y * T + Math.floor(((h * 13) % 1) * 14), h);
        if (!e && h > 0.44) tuftOn((x + 1) * T - 4, y * T + Math.floor(((h * 17) % 1) * 14), h);
      }
    }

    // Auto-draw organic slightly curved flagstone entry paths connecting building doorways to nearest road
    for (const p of activePreset.placements) {
      if (p.layer === 'ground' || p.id === 'fountain' || p.id === 'gazebo' || p.id === 'east_gate') continue;
      const doorX = Math.round(p.x + p.w / 2);
      const doorY = p.y + p.h;
      let targetY = -1;
      for (let dy = 0; dy <= 3; dy++) {
        if (isRoad(doorX, doorY + dy)) {
          targetY = doorY + dy;
          break;
        }
      }
      if (targetY > doorY) {
        const px = (p.x + p.w / 2) * T;
        let idx = 0;
        for (let sy = doorY * T + 2; sy < targetY * T + 8; sy += 9) {
          const wob = Math.sin(idx * 1.8 + p.x) * 3.5;
          const rw = 6.2 + hash2(p.x + idx, sy) * 2.2;
          ctx.fillStyle = 'rgba(54, 46, 36, 0.28)';
          ctx.beginPath();
          ctx.ellipse(px + wob, sy + 2, rw + 0.6, 3.6, wob * 0.04, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = season === 'winter' ? '#cbd5e1' : idx % 2 === 0 ? '#dad3c4' : '#cfc7b7';
          ctx.beginPath();
          ctx.ellipse(px + wob, sy, rw, 3.2, wob * 0.04, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = season === 'winter' ? '#f1f5f9' : '#eee9dc';
          ctx.beginPath();
          ctx.ellipse(px + wob - 1, sy - 0.8, rw * 0.6, 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
          idx++;
        }
      }
    }

    // 6. Handcrafted Warm Medieval Limestone Central Plaza (Alun-Alun)
    for (const r of activePreset.plazaRects) {
      const px = r.x * T;
      const py = r.y * T;
      const pw = r.w * T;
      const ph = r.h * T;
      // Outer drop shadow & curb frame
      ctx.fillStyle = 'rgba(42, 42, 38, 0.28)';
      ctx.beginPath();
      ctx.roundRect(px - 6, py - 4, pw + 12, ph + 11, 14);
      ctx.fill();
      ctx.fillStyle = season === 'winter' ? '#7b8998' : '#787268';
      ctx.beginPath();
      ctx.roundRect(px - 4, py - 4, pw + 8, ph + 8, 12);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 10);
      ctx.clip();

      // Alternating subtle limestone flagstones (warm medieval palette matching buildings!)
      const tileW = T;
      const tileH = T * 0.75;
      for (let y = py; y < py + ph + tileH; y += tileH) {
        const rowIdx = Math.floor((y - py) / tileH);
        const offsetX = rowIdx % 2 === 0 ? 0 : tileW / 2;
        for (let x = px - tileW; x < px + pw + tileW; x += tileW) {
          const h = hash2(x * 0.13, y * 0.17);
          let col = '#d7d1c5';
          if (season === 'winter') {
            col = h > 0.65 ? '#cfd8e3' : h < 0.28 ? '#bcc8d6' : '#c6d1de';
          } else {
            col = h > 0.7 ? '#dfd9cc' : h < 0.24 ? '#cbc4b7' : '#d5cfc2';
          }
          ctx.fillStyle = col;
          ctx.fillRect(x + offsetX + 1, y + 1, tileW - 2, tileH - 2);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(x + offsetX + 1, y + 1, tileW - 2, 2);
        }
      }

      // Mortar tint & decorative fountain compass rings
      const cx = px + pw / 2;
      const cy = py + ph / 2;
      ctx.strokeStyle = season === 'winter' ? '#78889b' : '#8b8378';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 72, 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = season === 'winter' ? '#e2ebf4' : '#ece6d9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 68, 50, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = season === 'winter' ? 'rgba(92,108,128,0.45)' : 'rgba(120,110,96,0.42)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 86, 66, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Recessed inner curb border highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);
      ctx.restore();
    }

    // 7. Tropical Beach Sand & Curved Coastline (drawn BEFORE water/river so edges blend organically!)
    const sandSmooth = getTile('beach_sand');
    const sandWavy = getTile('beach_sand_wavy');
    const surfTile = getTile('beach_surf');
    const oceanTile = getTile('beach_water');
    if (beachPatch) {
      const bx = beachPatch.x * T;
      const by = (beachPatch.y - 1) * T;
      const bw = beachPatch.w * T + 26;
      const bh = (beachPatch.h + 2) * T;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bx - 4, by);
      for (let px = bx; px <= bx + bw; px += 14) {
        const wob = Math.sin(px * 0.045) * 6;
        ctx.lineTo(px, by + wob + 10);
      }
      ctx.lineTo(bx + bw, by + bh);
      ctx.lineTo(bx - 4, by + bh);
      ctx.closePath();
      ctx.clip();

      // Seamless sunlit tropical sand base + organic wind-swept dune ripples (ZERO grid seams!)
      ctx.fillStyle = '#f2dfa8';
      ctx.fillRect(bx - 4, by, bw + 8, bh);
      // Soft rolling warm/cool sand tone modulation
      const sandGrad = ctx.createLinearGradient(0, by, 0, by + bh);
      sandGrad.addColorStop(0, 'rgba(222, 186, 118, 0.34)');
      sandGrad.addColorStop(0.28, 'rgba(255, 245, 208, 0.25)');
      sandGrad.addColorStop(0.75, 'rgba(244, 214, 152, 0.16)');
      sandGrad.addColorStop(1, 'rgba(196, 148, 78, 0.24)');
      ctx.fillStyle = sandGrad;
      ctx.fillRect(bx - 4, by, bw + 8, bh);

      // Gentle hand-swept horizontal dune ridges spanning seamlessly across the full beach
      for (let row = 0; row < 5; row++) {
        const ryBase = by + 22 + row * 24;
        ctx.beginPath();
        for (let px = bx - 4; px <= bx + bw + 4; px += 12) {
          const wave = Math.sin(px * 0.028 + row * 2.1) * 5 + Math.cos(px * 0.011 - row) * 4;
          if (px === bx - 4) ctx.moveTo(px, ryBase + wave);
          else ctx.lineTo(px, ryBase + wave);
        }
        ctx.strokeStyle = 'rgba(198, 160, 94, 0.24)';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 248, 222, 0.32)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      // Fine organic sand grain speckles (subtle texture with zero repeating grid!)
      for (let i = 0; i < 240; i++) {
        const gx = Math.round(bx + hash2(i * 1.3, 4.7) * bw);
        const gy = Math.round(by + 10 + hash2(i * 2.1, 8.3) * (bh - 20));
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 250, 228, 0.42)' : 'rgba(182, 144, 82, 0.28)';
        ctx.fillRect(gx, gy, i % 5 === 0 ? 2 : 1, 1);
      }
      // Keep tile references alive without creating grid borders
      void sandSmooth;
      void sandWavy;
      // Warm golden-amber wet sand shoreline gradient right above the ocean surf!
      const wetGrad = ctx.createLinearGradient(0, (beachPatch.y + beachPatch.h - 4.2) * T, 0, (beachPatch.y + beachPatch.h - 2.3) * T);
      wetGrad.addColorStop(0, 'rgba(186, 134, 62, 0)');
      wetGrad.addColorStop(1, 'rgba(164, 114, 48, 0.36)');
      ctx.fillStyle = wetGrad;
      ctx.fillRect(bx - 4, (beachPatch.y + beachPatch.h - 4.2) * T, bw + 8, 2.2 * T);

      // Sparse crisp seashells, tiny pebbles & starfish (non-repeating!)
      for (let i = 0; i < 24; i++) {
        const sx = (beachPatch.x + 1 + hash2(i, 3.3) * (beachPatch.w - 3)) * T;
        const sy = (beachPatch.y + 0.5 + hash2(i, 9.7) * 2.8) * T;
        if (sx > 28 * T && sx < 35.5 * T) continue; // keep pier approach clear
        ctx.fillStyle = i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#fef3c7' : '#93c5fd';
        ctx.fillRect(Math.round(sx), Math.round(sy), 3, 2);
        ctx.fillStyle = 'rgba(138, 108, 62, 0.38)';
        ctx.fillRect(Math.round(sx), Math.round(sy + 2), 3, 1);
      }
      ctx.restore();
    }

    // 8. Scenic River with REAL Earthen Cliff Banks, Grass Overhang & Calm Cerulean Water!
    const riverTile = getTile(season === 'winter' ? 'snow_water' : 'meadow_water');
    for (const r of activePreset.waterRects) {
      const rx = r.x * T;
      const ry = r.y * T;
      const rw = r.w * T + 18;
      const rh = r.h * T;

      // North overhanging grass shadow + brown earthen riverbank wall
      ctx.fillStyle = season === 'winter' ? '#6a7f96' : '#58823c';
      ctx.fillRect(rx - 2, ry - 4, rw, 6);
      ctx.fillStyle = season === 'winter' ? '#7a8a9c' : '#8d623b';
      ctx.fillRect(rx - 2, ry + 1, rw, 10);
      ctx.fillStyle = season === 'winter' ? '#58697a' : '#654428';
      ctx.fillRect(rx - 2, ry + 8, rw, 4);

      // South sandy lip transition into Tropical Beach
      ctx.fillStyle = season === 'winter' ? '#8ea0b2' : '#c7a46b';
      ctx.fillRect(rx - 2, ry + rh - 2, rw, 7);

      // Calm cerulean water fill (macro-scaled — ZERO grid dash pattern!)
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx - 2, ry + 10, rw, rh - 10);
      ctx.clip();
      drawMacroTiled(ctx, riverTile, rx, ry + 10, rw, rh, T * 3.5, T * 3, '#549bc8');
      // Soft depth shading gradient (darker beneath north bank overhang!)
      const depthGrad = ctx.createLinearGradient(0, ry + 10, 0, ry + rh);
      depthGrad.addColorStop(0, 'rgba(18, 56, 86, 0.36)');
      depthGrad.addColorStop(0.28, 'rgba(18, 56, 86, 0.08)');
      depthGrad.addColorStop(0.82, 'rgba(110, 210, 232, 0.14)');
      depthGrad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
      ctx.fillStyle = depthGrad;
      ctx.fillRect(rx - 2, ry + 10, rw, rh - 10);

      // Crisp gentle shoreline foam line on north & south banks
      ctx.fillStyle = 'rgba(235, 249, 255, 0.72)';
      for (let fx = rx; fx < rx + rw; fx += 10) {
        const wob = Math.round(Math.sin(fx * 0.08) * 1.5);
        ctx.fillRect(fx, ry + 11 + wob, 8, 2);
        ctx.fillRect(fx + 2, ry + rh - 3 - wob, 7, 2);
      }
      ctx.restore();

      // Grass tuft overhang scallops along top lip
      ctx.fillStyle = season === 'winter' ? '#e8f2fa' : '#65a244';
      for (let gx = rx; gx < rx + rw; gx += 9) {
        const drop = 2 + Math.floor(hash2(gx, ry) * 3);
        ctx.fillRect(gx, ry - 1, 7, drop + 2);
      }

      // Riverbank reeds/cattails & coastal pebbles
      for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
        const h = hash2(x, r.y * 5.3);
        if (h > 0.86 && (x < 5 || (x > 11 && x < 27) || x > 37)) {
          drawReeds(ctx, x * T + 4, ry + 2, h);
        }
        if (h < 0.08 && x > 11 && x < 27) {
          drawBoulderCluster(ctx, x * T + 10, ry + rh - 2, 6 + h * 30, true);
        }
      }
    }

    // 9. Tropical Ocean Water & Properly Oriented South-Facing Surf Foam!
    for (const r of activePreset.beachWaterRects) {
      const ox = r.x * T;
      const oy = r.y * T;
      const ow = r.w * T + 22;
      const oh = r.h * T;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ox - 2, oy - 4, ow, oh + 6);
      ctx.clip();
      // Draw ocean blue base first
      drawMacroTiled(ctx, oceanTile, ox, oy + 12, ow, oh, T * 2.6, T * 2.6, '#0ec5cb');
      // Draw properly oriented south-facing surf (sand TOP -> white foam -> turquoise ocean!)
      for (let sx = ox; sx < ox + ow; sx += T * 2) {
        if (surfTile) {
          ctx.drawImage(surfTile.canvas, sx, oy - 6, T * 2, T * 1.45);
        }
      }
      // Smooth ocean depth darkening toward map edge
      const seaGrad = ctx.createLinearGradient(0, oy + 10, 0, oy + oh);
      seaGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      seaGrad.addColorStop(1, 'rgba(6, 78, 112, 0.34)');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(ox, oy + 10, ow, oh);
      ctx.restore();
    }

    // 10. Seamless Organic Curved Crystal Lagoon (ZERO checkerboard, curved sandy bay!)
    const crystalWater = getTile('crystal_water');
    for (const r of activePreset.enchantedWaterRects) {
      const lx = r.x * T;
      const ly = r.y * T;
      const lw = r.w * T;
      const lh = r.h * T;

      // Soft curved shoreline outer bank (mossy stone + sand transition where it meets beach!)
      ctx.save();
      traceLagoonPath(ctx, lx, ly, lw, lh, -8);
      ctx.fillStyle = season === 'winter' ? '#95abc0' : '#7ea070';
      ctx.fill();
      traceLagoonPath(ctx, lx, ly, lw, lh, -3);
      ctx.fillStyle = season === 'winter' ? '#b8cde0' : '#cbb98b';
      ctx.fill();

      // Clip interior & fill with FULL 512×512 seamless crystal water at large scale!
      traceLagoonPath(ctx, lx, ly, lw, lh, 0);
      ctx.clip();
      drawMacroTiled(ctx, crystalWater, lx - 40, ly - 20, lw + 80, lh + 60, 260, 260, '#268692');

      // Deep luminous teal radial center glow + cool edge shading
      const lagGrad = ctx.createRadialGradient(
        lx + lw * 0.52,
        ly + lh * 0.5,
        28,
        lx + lw * 0.52,
        ly + lh * 0.5,
        Math.max(lw, lh) * 0.72
      );
      lagGrad.addColorStop(0, 'rgba(72, 210, 224, 0.22)');
      lagGrad.addColorStop(0.65, 'rgba(18, 92, 108, 0.12)');
      lagGrad.addColorStop(1, 'rgba(10, 52, 68, 0.36)');
      ctx.fillStyle = lagGrad;
      ctx.fillRect(lx - 40, ly - 20, lw + 80, lh + 60);

      // Soft shimmering inner shoreline foam contour
      traceLagoonPath(ctx, lx, ly, lw, lh, 2);
      ctx.strokeStyle = 'rgba(205, 250, 252, 0.52)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();

      // Mossy coastal boulders softening the curved bay where Beach, River & Lagoon meet
      drawBoulderCluster(ctx, lx - 2, ly + 8, 9, true);
      drawBoulderCluster(ctx, lx + 12, ly + 2, 6.5, true);
      drawBoulderCluster(ctx, lx + 2, ly + lh * 0.55, 10, false);
      drawBoulderCluster(ctx, lx - 6, ly + lh * 0.76, 8, false);
      drawBoulderCluster(ctx, lx + 10, ly + lh * 0.86, 6, false);

      // Charming floating lilypads & lotus blossoms across the calm lagoon!
      const pads: [number, number, number, boolean, number][] = [
        [lx + 42, ly + 52, 9, true, 0.4],
        [lx + 58, ly + 66, 6.5, false, 1.8],
        [lx + lw * 0.18, ly + lh * 0.76, 10, true, 2.5],
        [lx + lw * 0.24, ly + lh * 0.82, 7, false, 0.9],
        [lx + lw * 0.82, ly + lh * 0.22, 9.5, true, 4.1],
        [lx + lw * 0.88, ly + lh * 0.78, 8.5, false, 3.0],
        [lx + lw * 0.78, ly + lh * 0.86, 7, true, 1.2],
      ];
      for (const [px, py, rad, fl, ang] of pads) {
        drawLilyPad(ctx, px, py, rad, fl, ang);
      }
    }

    // Wooden Beach Pier planks leading out to Tropical Sea (plus stepping-stone connector from bridge!)
    const pierTile = getTile('beach_pier');
    for (const r of activePreset.pierRects) {
      const px = r.x * T;
      const py = r.y * T;
      const pw = r.w * T;
      const ph = r.h * T;
      // Seamless sandy flagstone walkway bridging South Stone Bridge (y~36.5) down to the pier!
      const pathTop = (r.y - 2.6) * T;
      ctx.save();
      ctx.fillStyle = 'rgba(176, 138, 86, 0.28)';
      ctx.beginPath();
      ctx.roundRect(px + 2, pathTop, pw - 4, py - pathTop + 6, 8);
      ctx.fill();
      for (let sy = pathTop + 6; sy < py - 2; sy += 14) {
        const row = Math.round(sy / 14);
        const stones = row % 2 === 0 ? [0.18, 0.52, 0.82] : [0.32, 0.68];
        for (let si = 0; si < stones.length; si++) {
          const sx = px + pw * stones[si] + (hash2(row, si) - 0.5) * 6;
          const sw = 18 + Math.round(hash2(si, row) * 8);
          const sh = 9 + Math.round(hash2(row + 5, si) * 3);
          ctx.fillStyle = 'rgba(92, 74, 52, 0.34)';
          ctx.beginPath();
          ctx.roundRect(sx - sw / 2 + 1, sy + 2, sw, sh, 3);
          ctx.fill();
          ctx.fillStyle = row % 2 === 0 ? '#a8a296' : '#969085';
          ctx.beginPath();
          ctx.roundRect(sx - sw / 2, sy, sw, sh, 3);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 252, 240, 0.28)';
          ctx.fillRect(Math.round(sx - sw / 2 + 2), Math.round(sy + 1), sw - 4, 2);
        }
      }
      ctx.restore();

      // Soft dark cast shadow on sand & water below pier
      ctx.fillStyle = 'rgba(14, 42, 62, 0.34)';
      ctx.fillRect(px + 3, py + 4, pw, ph + 4);
      // Timber side rails
      ctx.fillStyle = '#5c3b20';
      ctx.fillRect(px - 2, py, pw + 4, ph);
      // Draw seamless horizontal wooden plank rows across full pier width (ZERO vertical seams!)
      for (let y = r.y; y < r.y + r.h; y++) {
        if (pierTile) ctx.drawImage(pierTile.canvas, px, y * T, pw, T);
        else {
          ctx.fillStyle = '#9c6e44';
          ctx.fillRect(px, y * T, pw, T);
        }
      }
      // Corner mooring posts
      const postPts: [number, number][] = [
        [px - 2, py + 4],
        [px + pw - 5, py + 4],
        [px - 2, py + ph - 12],
        [px + pw - 5, py + ph - 12],
      ];
      for (const [ppx, ppy] of postPts) {
        ctx.fillStyle = '#4e3119';
        ctx.fillRect(ppx, ppy, 7, 11);
        ctx.fillStyle = '#a37143';
        ctx.fillRect(ppx + 1, ppy, 5, 4);
      }
    }

    // 11. Organic Gazebo Crystal Island inside the Lagoon! (macro-scale real crystal meadow!)
    const gazeboObj = activePreset.placements.find((p) => p.id === 'gazebo');
    if (gazeboObj) {
      const gx = (gazeboObj.x - 2.6) * T;
      const gy = (gazeboObj.y - 1.35) * T;
      const gw = (gazeboObj.w + 5.2) * T;
      const gh = (gazeboObj.h + 2.9) * T;

      ctx.save();
      // White water foam halo around organic island
      traceGazeboIslandPath(ctx, gx, gy, gw, gh, 9);
      ctx.fillStyle = 'rgba(210, 252, 255, 0.42)';
      ctx.fill();
      // Wet rocky stone shore rim
      traceGazeboIslandPath(ctx, gx, gy, gw, gh, 4.5);
      ctx.fillStyle = '#6c7c8f';
      ctx.fill();
      traceGazeboIslandPath(ctx, gx, gy, gw, gh, 1.5);
      ctx.fillStyle = '#9cb0c2';
      ctx.fill();

      // Seamless full-scale Crystal Grove meadow texture!
      traceGazeboIslandPath(ctx, gx, gy, gw, gh, 0);
      ctx.clip();
      const islTile = getTile('crystal_grass') ?? baseGrass;
      drawMacroTiled(ctx, islTile, gx - 20, gy - 20, gw + 40, gh + 40, 240, 240, '#8e99d6');

      // Subtle warm glow spotlight under the Sakura Gazebo
      const icx = gx + gw / 2;
      const icy = gy + gh / 2;
      const ig = ctx.createRadialGradient(icx, icy + 6, 8, icx, icy + 6, gw * 0.48);
      ig.addColorStop(0, 'rgba(255, 232, 248, 0.28)');
      ig.addColorStop(1, 'rgba(100, 110, 168, 0.16)');
      ctx.fillStyle = ig;
      ctx.fillRect(gx - 20, gy - 20, gw + 40, gh + 40);
      ctx.restore();

      // Cute stepping stones linking north boardwalk onto island
      for (let i = 0; i < 3; i++) {
        const sx = gx + gw * 0.48 + (i % 2 === 0 ? -3 : 3);
        const sy = gy + i * 11 - 6;
        ctx.fillStyle = 'rgba(62, 66, 98, 0.28)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e5e0f0';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 7.5, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawBoulderCluster(ctx, gx + 12, gy + gh - 8, 6.5, true);
    }

    // 12. Wooden Farm Fences (with real gap openings & grounded post shadows!)
    for (const f of activePreset.farmFenceRects) {
      const drawPost = (tx: number, ty: number) => {
        if (inRects(tx, ty, activePreset.farmFenceGaps)) return;
        ctx.fillStyle = 'rgba(32, 48, 22, 0.30)';
        ctx.fillRect(tx * T + 8, ty * T + 15, 9, 4);
        ctx.fillStyle = '#623c1e';
        ctx.fillRect(tx * T + 7, ty * T + 5, 8, 13);
        ctx.fillStyle = '#b47c44';
        ctx.fillRect(tx * T + 8, ty * T + 6, 6, 9);
      };
      for (let x = f.x; x <= f.x + f.w; x++) {
        if (!inRects(x, f.y, activePreset.farmFenceGaps)) {
          ctx.fillStyle = '#8c5a2d';
          ctx.fillRect(x * T, f.y * T + 10, T, 4);
          if (x % 2 === 0) drawPost(x, f.y);
        }
        if (!inRects(x, f.y + f.h, activePreset.farmFenceGaps)) {
          ctx.fillStyle = '#8c5a2d';
          ctx.fillRect(x * T, (f.y + f.h) * T + 10, T, 4);
          if (x % 2 === 0) drawPost(x, f.y + f.h);
        }
      }
      for (let y = f.y; y <= f.y + f.h; y++) {
        if (!inRects(f.x, y, activePreset.farmFenceGaps)) {
          ctx.fillStyle = '#8c5a2d';
          ctx.fillRect(f.x * T + 9, y * T, 4, T);
          if (y % 2 === 0) drawPost(f.x, y);
        }
        if (!inRects(f.x + f.w, y, activePreset.farmFenceGaps)) {
          ctx.fillStyle = '#8c5a2d';
          ctx.fillRect((f.x + f.w) * T + 9, y * T, 4, T);
          if (y % 2 === 0) drawPost(f.x + f.w, y);
        }
      }
    }

    // 13. Real Furrowed Farmland Crop Plots (with neat raised timber planter edging!)
    const furrowDry = getTile('farm_furrow_dry');
    const furrowWet = getTile('farm_furrow_wet');
    for (const plot of activePreset.cropPlots) {
      const px = plot.x * T;
      const py = plot.y * T;
      const pw = plot.w * T;
      const ph = plot.h * T;
      ctx.fillStyle = 'rgba(42, 26, 12, 0.36)';
      ctx.fillRect(px - 2, py - 2, pw + 4, ph + 5);
      ctx.fillStyle = '#6c4724';
      ctx.fillRect(px - 2, py - 2, pw + 4, ph + 4);
      const soil = plot.watered ? furrowWet : furrowDry;
      for (let pyIdx = plot.y; pyIdx < plot.y + plot.h; pyIdx++) {
        for (let pxIdx = plot.x; pxIdx < plot.x + plot.w; pxIdx++) {
          if (soil) ctx.drawImage(soil.canvas, pxIdx * T, pyIdx * T, T, T);
        }
      }
    }

    // 14. Rich Hand-crafted Micro-Terrain Scatter on Open Meadow Lawns (tufts & wildflowers!)
    for (let y = 1; y < VILLAGE_GRID_H - 1; y++) {
      for (let x = 1; x < VILLAGE_GRID_W - 1; x++) {
        if (isRoad(x, y) || isInWater(x, y) || isForestCoord(x, y)) continue;
        if (inRects(x, y, activePreset.plazaRects) || inRects(x, y, activePreset.farmSoilRects)) continue;
        if (beachPatch && y >= beachPatch.y - 1 && x >= beachPatch.x && x < beachPatch.x + beachPatch.w) continue;
        if (activePreset.cliffBands.some((c) => y === c.y && x >= c.x && x < c.x + c.w)) continue;
        if (activePreset.cliffStairs.some((s) => y === s.y && x >= s.x && x < s.x + s.w)) continue;
        const nearBuilding = activePreset.placements.some(
          (p) => x >= p.x - 0.3 && x < p.x + p.w + 0.3 && y >= p.y - 0.3 && y < p.y + p.h + 0.5
        );
        if (nearBuilding) continue;
        const seed = hash2(x * 1.9, y * 2.3);
        if (seed > 0.72) {
          drawMeadowDetail(
            ctx,
            x * T + Math.floor(hash2(x, y + 4) * 12),
            y * T + Math.floor(hash2(x + 9, y) * 12),
            season,
            seed
          );
        }
      }
    }

    // 15. Grounded Ambient Occlusion Soft Contact Beds Under Buildings (makes sprites sit INTO terrain!)
    for (const p of activePreset.placements) {
      if (p.layer === 'ground' || p.id === 'fountain') continue;
      const fx = (p.x + p.w / 2) * T;
      const fy = (p.y + p.h + (p.yOffsetTiles ?? 0)) * T - 2;
      const rx = p.w * T * 0.48;
      const ry = Math.max(6, p.h * 2.2);
      const ao = ctx.createRadialGradient(fx, fy, 4, fx, fy, rx);
      ao.addColorStop(0, 'rgba(28, 36, 20, 0.28)');
      ao.addColorStop(1, 'rgba(28, 36, 20, 0)');
      ctx.fillStyle = ao;
      ctx.beginPath();
      ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    groundCacheRef.current = gc;
    groundCacheKeyRef.current = key;
    return gc;
  }, [activePreset, season, presetId, assetsReadyCount, getCutout]);

  /** Draws one complete frame (terrain + live ripples + silhouette shadows + Y-sorted sprites + NPCs + smoke + particles + light!) */
  const renderFrame = useCallback(
    (elapsedSec: number, dt: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const T = VILLAGE_TILE_PX;
      const W = VILLAGE_GRID_W * T;
      const H = VILLAGE_GRID_H * T;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Always reset transform/blend/alpha and clear + paint opaque base so lighting passes can never accumulate.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = season === 'winter' ? '#dbe8f4' : season === 'autumn' ? '#9c8f4c' : '#7cb052';
      ctx.fillRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = false;

      const ts = TIME_SETTINGS[timeOfDay];

      // 1. Blit cached real-biome ground layer
      const groundCanvas = ensureGroundLayer();
      ctx.drawImage(groundCanvas, 0, 0);

      // 2. Live water life: shimmer ripples, swimming fish silhouettes, bridge wakes, breathing beach surf & bobbing rowboat!
      ctx.save();
      ctx.fillStyle =
        timeOfDay === 'night' ? 'rgba(155, 224, 255, 0.24)' : 'rgba(255, 255, 255, 0.34)';
      for (const r of activePreset.waterRects) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(r.x * T, r.y * T + 12, r.w * T, Math.max(8, r.h * T - 16));
        ctx.clip();
        // Lazy swimming river fish silhouettes
        for (let f = 0; f < 3; f++) {
          const fx = r.x * T + ((f * 260 + elapsedSec * (11 + f * 3)) % (r.w * T - 20));
          const fy = r.y * T + 26 + f * 11 + Math.sin(elapsedSec * 2 + f * 2) * 3;
          ctx.fillStyle = 'rgba(16, 62, 92, 0.34)';
          ctx.beginPath();
          ctx.ellipse(fx, fy, 6, 2.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(fx - 5, fy);
          ctx.lineTo(fx - 10, fy - 3);
          ctx.lineTo(fx - 10, fy + 3);
          ctx.closePath();
          ctx.fill();
        }
        // Flowing river white shimmer ripples
        ctx.fillStyle = timeOfDay === 'night' ? 'rgba(155, 224, 255, 0.24)' : 'rgba(255, 255, 255, 0.38)';
        for (let i = 0; i < Math.ceil(r.w / 3.2); i++) {
          const rx = r.x * T + ((i * 78 + elapsedSec * 18 + (r.y % 5) * 19) % (r.w * T - 18));
          const ry = r.y * T + 14 + ((i * 23) % Math.max(8, r.h * T - 20));
          ctx.fillRect(Math.round(rx), Math.round(ry), 10 + (i % 3) * 4, 2);
        }
        // Gentle white flow wakes past bridge supports
        for (const p of resolvedPlacements) {
          if (p.layer !== 'ground' || p.y > r.y + r.h || p.y + p.h < r.y) continue;
          const wx = (p.x + p.w) * T + 2;
          const wy = (r.y + 1.5) * T;
          const pulse = Math.sin(elapsedSec * 4) * 3;
          ctx.fillStyle = 'rgba(240, 252, 255, 0.55)';
          ctx.fillRect(wx, wy - 9, 10 + pulse, 2);
          ctx.fillRect(wx, wy + 7, 12 - pulse, 2);
        }
        ctx.restore();
      }
      const gazRef = activePreset.placements.find((p) => p.id === 'gazebo');
      for (const r of activePreset.enchantedWaterRects) {
        ctx.save();
        traceLagoonPath(ctx, r.x * T, r.y * T, r.w * T, r.h * T, 4);
        ctx.clip();
        // Glowing koi/crystal fish gliding peacefully around Gazebo island
        for (let f = 0; f < 3; f++) {
          const ang = elapsedSec * (0.28 + f * 0.08) + f * 2.1;
          const cx = (r.x + r.w * 0.5) * T + Math.cos(ang) * 116;
          const cy = (r.y + r.h * 0.52) * T + Math.sin(ang) * 76;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang + Math.PI / 2);
          ctx.fillStyle = f === 0 ? 'rgba(255, 192, 130, 0.55)' : 'rgba(130, 240, 255, 0.45)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 5.5, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = timeOfDay === 'night' ? 'rgba(165, 238, 255, 0.34)' : 'rgba(255, 255, 255, 0.36)';
        for (let i = 0; i < Math.ceil(r.w / 2.2); i++) {
          const rx = r.x * T + 12 + ((i * 64 + elapsedSec * 8) % Math.max(16, r.w * T - 24));
          const ry = r.y * T + 16 + ((i * 41) % Math.max(16, r.h * T - 28));
          if (gazRef) {
            const igx = (gazRef.x - 2.6) * T;
            const igy = (gazRef.y - 1.35) * T;
            const igw = (gazRef.w + 5.2) * T;
            const igh = (gazRef.h + 2.9) * T;
            if (rx > igx && rx < igx + igw && ry > igy && ry < igy + igh) continue;
          }
          const alpha = 0.25 + 0.55 * Math.max(0, Math.sin(elapsedSec * 2.5 + i * 1.7));
          ctx.globalAlpha = alpha;
          ctx.fillRect(Math.round(rx), Math.round(ry), 7 + (i % 3) * 3, 2);
        }
        // Bobbing miniature wooden rowboat moored in quiet lagoon corner!
        const boatX = (r.x + 3.8) * T;
        const boatY = (r.y + r.h - 2.9) * T + Math.sin(elapsedSec * 2.1) * 1.8;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(10, 42, 54, 0.32)';
        ctx.beginPath();
        ctx.ellipse(boatX, boatY + 4, 15, 6.5, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(boatX, boatY);
        ctx.rotate(-0.18 + Math.sin(elapsedSec * 1.6) * 0.04);
        ctx.fillStyle = '#5c381c';
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9c6334';
        ctx.beginPath();
        ctx.ellipse(0, -1, 11.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c28b56';
        ctx.fillRect(-3, -4, 3, 7);
        ctx.fillRect(3, -4, 2, 7);
        ctx.restore();
        ctx.restore();
      }
      // Breathing white shoreline surf rolling onto Tropical Beach (clipped cleanly around wooden pier!)
      for (const r of activePreset.beachWaterRects) {
        const tide = Math.sin(elapsedSec * 1.6) * 3.5;
        const hitsPier = (px: number, py: number, pw = 22) =>
          activePreset.pierRects.some(
            (pr) =>
              px + pw > pr.x * T - 3 &&
              px < (pr.x + pr.w) * T + 3 &&
              py > pr.y * T - 4 &&
              py < (pr.y + pr.h) * T + 4
          );
        ctx.fillStyle = 'rgba(240, 253, 255, 0.62)';
        for (let sx = r.x * T; sx < (r.x + r.w) * T; sx += 26) {
          const wob = Math.sin(sx * 0.04 + elapsedSec * 1.4) * 2;
          const sy = r.y * T + 5 + tide + wob;
          if (hitsPier(sx, sy, 22)) continue;
          ctx.fillRect(sx, sy, 22, 3);
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        for (let i = 0; i < Math.ceil(r.w / 3); i++) {
          const rx = r.x * T + ((i * 74 + Math.sin(elapsedSec + i) * 14) % Math.max(16, r.w * T - 18));
          const ry = r.y * T + 18 + ((i * 29) % Math.max(8, r.h * T - 20));
          const rw = 14 + (i % 3) * 5;
          if (hitsPier(rx, ry, rw)) continue;
          ctx.fillRect(Math.round(rx), Math.round(ry), rw, 2);
        }
      }
      ctx.restore();

      // 3. Ground layer placements (Bridges) with crisp dark water contact shadow
      for (const p of resolvedPlacements) {
        if (p.layer !== 'ground') continue;
        const cutout = getCutout(p.cropKey, ts.useNightSprites);
        if (cutout) {
          if (showShadows) {
            ctx.save();
            ctx.globalAlpha = 0.28;
            const sil = getSilhouetteCanvas(cutout, ts.shadowRgb);
            ctx.drawImage(sil, p.x * T + 4, p.y * T + 6, p.w * T, p.h * T);
            ctx.restore();
          }
          ctx.drawImage(cutout.canvas, p.x * T, p.y * T, p.w * T, p.h * T);
        }
      }

      // 4. Mature crop sprites on furrowed rows
      for (const plot of activePreset.cropPlots) {
        const cutout = getCutout(plot.cropKey, ts.useNightSprites);
        if (!cutout) continue;
        for (let py = plot.y; py < plot.y + plot.h; py++) {
          for (let px = plot.x; px < plot.x + plot.w; px++) {
            const sway = isAnimating ? Math.sin(elapsedSec * 2 + px * 0.9 + py * 0.6) * 1.1 : 0;
            ctx.drawImage(cutout.canvas, px * T + sway, py * T - 2, T, T);
          }
        }
      }

      // 5. Optional Zone Overlay
      if (showZones) {
        for (const z of activePreset.zones) {
          ctx.fillStyle = z.color;
          ctx.fillRect(z.x * T, z.y * T, z.w * T, z.h * T);
          ctx.save();
          ctx.strokeStyle = z.stroke;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(z.x * T + 1, z.y * T + 1, z.w * T - 2, z.h * T - 2);
          ctx.restore();
          ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
          ctx.fillStyle = z.stroke;
          ctx.fillText(z.label, z.x * T + 6, z.y * T + 14);
        }
      }

      // 6. Optional Tile Grid
      if (showGrid) {
        ctx.strokeStyle = 'rgba(22, 22, 24, 0.14)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= VILLAGE_GRID_W; x++) {
          ctx.beginPath();
          ctx.moveTo(x * T + 0.5, 0);
          ctx.lineTo(x * T + 0.5, H);
          ctx.stroke();
        }
        for (let y = 0; y <= VILLAGE_GRID_H; y++) {
          ctx.beginPath();
          ctx.moveTo(0, y * T + 0.5);
          ctx.lineTo(W, y * T + 0.5);
          ctx.stroke();
        }
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.fillStyle = 'rgba(22, 22, 24, 0.65)';
        for (let x = 0; x < VILLAGE_GRID_W; x += 5) ctx.fillText(String(x), x * T + 3, 11);
        for (let y = 5; y < VILLAGE_GRID_H; y += 5) ctx.fillText(String(y), 3, y * T + 11);
      }

      // 7. Build Y-Sorted Draw Queue (Buildings + Props/Trees + Walking NPCs + Gossiping Villagers!)
      type DrawItem =
        | { kind: 'building'; sortY: number; p: VillagePlacement }
        | { kind: 'decor'; sortY: number; x: number; y: number; cropKey: string; scale: number; isTree: boolean; isCampfire: boolean }
        | { kind: 'npc'; sortY: number; npc: NpcPatrolDef; x: number; y: number; row: number; col: number; dx: number; dy: number; hopPx: number }
        | { kind: 'gossip_member'; sortY: number; group: GossipGroupDef; member: GossipMemberDef; memberIdx: number; x: number; y: number; isSpeaking: boolean };

      const drawList: DrawItem[] = [];
      for (const p of resolvedPlacements) {
        if (p.layer === 'ground') continue;
        drawList.push({ kind: 'building', sortY: p.y + p.h, p });
      }
      for (const d of activePreset.decors) {
        const cropKey = !d.fixed && d.seasonalSlot
          ? resolveSeasonalCropKey(d.seasonalSlot, season)
          : d.cropKey;
        const scale = d.scale ?? 1.5;
        drawList.push({
          kind: 'decor',
          sortY: d.y + 0.9,
          x: d.x,
          y: d.y,
          cropKey,
          scale,
          isTree: cropKey.includes('tree') || cropKey.includes('pine') || cropKey.includes('oak') || cropKey.includes('sakura') || cropKey === 'palm_tree',
          isCampfire: cropKey === 'campfire',
        });
      }
      if (showNpcs) {
        for (const npc of activePreset.npcPatrols) {
          const pos = samplePatrol(npc, elapsedSec);
          drawList.push({
            kind: 'npc',
            sortY: pos.y,
            npc,
            x: pos.x,
            y: pos.y,
            row: pos.row,
            col: pos.col,
            dx: pos.dx,
            dy: pos.dy,
            hopPx: pos.hopPx,
          });
        }
      }
      if (showGossip) {
        for (const group of activePreset.gossipGroups) {
          const turnIndex = Math.floor((elapsedSec + group.phaseSec) / group.cycleSec);
          const activeIdx = ((turnIndex % group.members.length) + group.members.length) % group.members.length;
          group.members.forEach((member, memberIdx) => {
            const mx = group.x + member.dx;
            const my = group.y + member.dy;
            drawList.push({
              kind: 'gossip_member',
              sortY: my,
              group,
              member,
              memberIdx,
              x: mx,
              y: my,
              isSpeaking: memberIdx === activeIdx,
            });
          });
        }
      }
      drawList.sort((a, b) => a.sortY - b.sortY);

      // PASS A: TRUE Silhouette-Matched Projected Shadows (drawn cleanly UNDER all sprites!)
      if (showShadows) {
        ctx.save();
        ctx.globalAlpha = ts.shadowAlpha;
        for (const item of drawList) {
          if (item.kind === 'building') {
            const p = item.p;
            const cutout = getCutout(p.cropKey, ts.useNightSprites);
            if (!cutout) continue;
            const targetW = p.w * T * (p.drawScale ?? 1.02);
            const ratio = cutout.h / cutout.w;
            const targetH = Math.min(targetW * ratio, (p.h + 2.4) * T);
            const drawW = targetH / ratio;
            const footX = (p.x + p.w / 2) * T;
            const footY = (p.y + p.h + (p.yOffsetTiles ?? 0)) * T - 2;
            const sil = getSilhouetteCanvas(cutout, ts.shadowRgb);
            ctx.save();
            ctx.translate(footX, footY);
            ctx.transform(1, 0, ts.skewX, ts.scaleY, 0, 0);
            ctx.drawImage(sil, -drawW / 2, -targetH, drawW, targetH);
            ctx.restore();
          } else if (item.kind === 'decor') {
            const cutout = getCutout(item.cropKey, ts.useNightSprites);
            if (!cutout) continue;
            const sizePx = item.scale * T;
            const ratio = cutout.h / cutout.w;
            const dw = ratio > 1 ? sizePx / ratio : sizePx;
            const dh = ratio > 1 ? sizePx : sizePx * ratio;
            const footX = item.x * T + T / 2;
            const footY = item.y * T + T - 2;
            const sil = getSilhouetteCanvas(cutout, ts.shadowRgb);
            ctx.save();
            ctx.translate(footX, footY);
            ctx.transform(1, 0, ts.skewX * (item.isTree ? 1.08 : 0.72), ts.scaleY * (item.isTree ? 1.0 : 0.75), 0, 0);
            ctx.drawImage(sil, -dw / 2, -dh, dw, dh);
            ctx.restore();
          } else if (item.kind === 'npc') {
            const px = item.x * T;
            const py = item.y * T;
            const scale = item.npc.scale ?? 1;
            const shrink = item.npc.isRunning ? 1 - (item.hopPx / 12) : 1;
            ctx.fillStyle = `rgb(${ts.shadowRgb})`;
            ctx.beginPath();
            ctx.ellipse(px + (ts.skewX * -6), py - 1, 7 * scale * shrink, 3.2 * scale * shrink, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (item.kind === 'gossip_member') {
            const px = item.x * T;
            const py = item.y * T;
            ctx.fillStyle = `rgb(${ts.shadowRgb})`;
            ctx.beginPath();
            ctx.ellipse(px + (ts.skewX * -6), py - 1, 7, 3.2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // PASS B: Actual Sprites, Trees, Campfire & Walking NPCs
      for (const item of drawList) {
        if (item.kind === 'building') {
          const p = item.p;
          const isSelected = p.id === selectedId;
          const isOverlap = overlapIds.has(p.id);
          const cutout = getCutout(p.cropKey, ts.useNightSprites);
          if (cutout) {
            const targetW = p.w * T * (p.drawScale ?? 1.02);
            const ratio = cutout.h / cutout.w;
            const targetH = Math.min(targetW * ratio, (p.h + 2.4) * T);
            const drawW = targetH / ratio;
            const dx = (p.x + p.w / 2) * T - drawW / 2;
            const dy = (p.y + p.h + (p.yOffsetTiles ?? 0)) * T - targetH;
            ctx.drawImage(cutout.canvas, Math.round(dx), Math.round(dy), Math.round(drawW), Math.round(targetH));
          } else {
            ctx.fillStyle = '#d4d4cf';
            ctx.fillRect(p.x * T, p.y * T, p.w * T, p.h * T);
          }

          if (isSelected || isOverlap) {
            ctx.save();
            ctx.strokeStyle = isOverlap ? '#dc2626' : '#2563eb';
            ctx.lineWidth = 3;
            ctx.strokeRect(p.x * T + 1, p.y * T + 1, p.w * T - 2, p.h * T - 2);
            ctx.fillStyle = isOverlap ? 'rgba(220, 38, 38, 0.14)' : 'rgba(37, 99, 235, 0.08)';
            ctx.fillRect(p.x * T, p.y * T, p.w * T, p.h * T);
            ctx.restore();
          }
        } else if (item.kind === 'decor') {
          const cutout = getCutout(item.cropKey, ts.useNightSprites);
          if (!cutout) continue;
          const sizePx = item.scale * T;
          const ratio = cutout.h / cutout.w;
          const dw = ratio > 1 ? sizePx / ratio : sizePx;
          const dh = ratio > 1 ? sizePx : sizePx * ratio;
          const dx = item.x * T + (T - dw) / 2;
          const dy = item.y * T + T - dh;
          if (item.isTree && isAnimating) {
            const sway = Math.sin(elapsedSec * 1.4 + item.x * 0.8 + item.y * 0.5) * 0.018;
            ctx.save();
            ctx.translate(dx + dw / 2, dy + dh);
            ctx.transform(1, 0, sway, 1, 0, 0);
            ctx.drawImage(cutout.canvas, Math.round(-dw / 2), Math.round(-dh), Math.round(dw), Math.round(dh));
            ctx.restore();
          } else {
            ctx.drawImage(cutout.canvas, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
          }
          if (item.isCampfire) {
            const pulse = 0.72 + Math.sin(elapsedSec * 9) * 0.18;
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            const fg = ctx.createRadialGradient(dx + dw / 2, dy + dh * 0.55, 2, dx + dw / 2, dy + dh * 0.55, 34);
            fg.addColorStop(0, `rgba(255, 190, 90, ${pulse * 0.65})`);
            fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(dx + dw / 2, dy + dh * 0.55, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (item.kind === 'npc') {
          const sheet = getWalkSheet(item.npc.walkSrc);
          const px = item.x * T;
          const py = item.y * T;
          const scale = item.npc.scale ?? 1;
          const dh = Math.round(30 * scale);

          // Trailing heel dust puffs for energetic running children
          if (item.npc.isRunning && isAnimating) {
            const dLen = Math.hypot(item.dx, item.dy) || 1;
            const bx = -item.dx / dLen;
            const by = -item.dy / dLen;
            ctx.save();
            for (let k = 0; k < 2; k++) {
              const pPhase = (elapsedSec * 4.5 + item.npc.phase * 10 + k * 0.5) % 1;
              const dist = 5 + pPhase * 11;
              const rad = (1.6 + pPhase * 2.2) * scale;
              ctx.fillStyle = `rgba(245, 240, 224, ${(1 - pPhase) * 0.55})`;
              ctx.beginPath();
              ctx.arc(px + bx * dist + (k - 0.5) * 3, py - 1 + by * (dist * 0.5) - pPhase * 2.5, rad, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }

          if (sheet) {
            const dw = (sheet.cellW / sheet.cellH) * dh;
            ctx.drawImage(
              sheet.canvas,
              item.col * sheet.cellW,
              item.row * sheet.cellH,
              sheet.cellW,
              sheet.cellH,
              Math.round(px - dw / 2),
              Math.round(py - dh + 3 - item.hopPx),
              Math.round(dw),
              Math.round(dh)
            );
          } else {
            ctx.fillStyle = item.npc.color;
            ctx.beginPath();
            ctx.arc(px, py - 8 - item.hopPx, 6 * scale, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (item.kind === 'gossip_member') {
          const sheet = getWalkSheet(item.member.walkSrc);
          // Conversational lean toward group center + talking nod bounce
          const toCx = item.group.x - item.x;
          const toCy = item.group.y - item.y;
          const distC = Math.hypot(toCx, toCy) || 1;
          const talkWave = isAnimating
            ? Math.sin(elapsedSec * (item.isSpeaking ? 9.5 : 3.2) + item.memberIdx * 2.1 + item.group.phaseSec)
            : 0;
          const leanAmt = item.isSpeaking ? 1.8 + talkWave * 0.9 : Math.max(0, talkWave) * 0.5;
          const bobY = item.isSpeaking && isAnimating ? Math.abs(Math.sin(elapsedSec * 7.5 + item.group.phaseSec)) * 1.9 : 0;
          const px = item.x * T + (toCx / distC) * leanAmt;
          const py = item.y * T + (toCy / distC) * (leanAmt * 0.5);
          if (sheet) {
            const dh = 30;
            const dw = (sheet.cellW / sheet.cellH) * dh;
            // Subtle idle stance (column 0, or quick gesture frame while actively speaking)
            const animCol = item.isSpeaking && isAnimating && Math.sin(elapsedSec * 4.5 + item.group.phaseSec) > 0.35 ? 1 : 0;
            ctx.drawImage(
              sheet.canvas,
              animCol * sheet.cellW,
              item.member.facingRow * sheet.cellH,
              sheet.cellW,
              sheet.cellH,
              Math.round(px - dw / 2),
              Math.round(py - dh + 3 - bobY),
              Math.round(dw),
              Math.round(dh)
            );
          } else {
            ctx.fillStyle = item.member.color;
            ctx.beginPath();
            ctx.arc(px, py - 8 - bobY, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 8. Soft Rising Chimney Smoke Puffs + Sparkling Central Fountain Water Jets!
      ctx.save();
      for (const p of resolvedPlacements) {
        if (p.chimney) {
          const cx = (p.x + p.w * p.chimney.rx) * T;
          const cy = (p.y + p.h * (p.chimney.ry - 0.18)) * T;
          for (let k = 0; k < 4; k++) {
            const age = (elapsedSec * 0.55 + k * 0.25 + p.x * 0.07) % 1;
            const sx = cx + Math.sin(age * 5 + p.y) * 6 + age * 12;
            const sy = cy - age * 28;
            const sr = 3.2 + age * 5.8;
            ctx.fillStyle = p.chimney.color
              ? p.chimney.color.replace(/[\d.]+\)$/, `${(1 - age) * 0.5})`)
              : `rgba(242, 244, 248, ${(1 - age) * 0.52})`;
            ctx.beginPath();
            ctx.arc(sx, sy, sr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Expanding fountain ripples & shimmering mist droplets
        if (p.id === 'fountain') {
          const fx = (p.x + p.w / 2) * T;
          const fy = (p.y + p.h * 0.56) * T;
          for (let rIdx = 0; rIdx < 2; rIdx++) {
            const phase = (elapsedSec * 0.65 + rIdx * 0.5) % 1;
            ctx.strokeStyle = `rgba(235, 252, 255, ${(1 - phase) * 0.68})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(fx, fy + 4, 14 + phase * 36, 9 + phase * 22, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          for (let dIdx = 0; dIdx < 6; dIdx++) {
            const tDrop = (elapsedSec * 1.9 + dIdx * 0.17) % 1;
            const side = dIdx % 2 === 0 ? 1 : -1;
            const dx = fx + side * tDrop * 18;
            const dy = fy - 24 + tDrop * tDrop * 32 - Math.sin(tDrop * Math.PI) * 10;
            ctx.fillStyle = `rgba(224, 250, 255, ${(1 - tDrop) * 0.9})`;
            ctx.fillRect(Math.round(dx), Math.round(dy), 2, 2);
          }
        }
      }
      ctx.restore();

      // 8b. Ambient Crystal Shimmer Halos & Butterflies near Sakura / Crystal landmarks!
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const crystalPulse = 0.55 + Math.sin(elapsedSec * 2.6) * 0.35;
      for (const d of activePreset.decors) {
        if (d.cropKey !== 'wild_crystal_ore' && d.cropKey !== 'wild_crystal_tree' && d.cropKey !== 'wild_glow_shroom') continue;
        const cx = d.x * T + T * 0.5;
        const cy = d.y * T - T * 0.25;
        const rad = d.cropKey === 'wild_crystal_tree' ? 46 : 26;
        const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        cg.addColorStop(0, `rgba(110, 231, 255, ${crystalPulse * (timeOfDay === 'night' ? 0.55 : 0.26)})`);
        cg.addColorStop(1, 'rgba(110, 231, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Darting Spring/Summer Butterflies around lawns & sakura trees
      if (season === 'spring' || season === 'summer') {
        ctx.save();
        for (let b = 0; b < 5; b++) {
          const baseX = (14 + b * 9) * T;
          const baseY = (11 + (b % 3) * 8) * T;
          const bx = baseX + Math.sin(elapsedSec * 0.8 + b * 2.1) * 42;
          const by = baseY + Math.cos(elapsedSec * 1.15 + b * 1.5) * 24;
          const flap = Math.abs(Math.sin(elapsedSec * 16 + b * 3));
          ctx.fillStyle = b % 2 === 0 ? '#fef08a' : '#f9a8d4';
          ctx.beginPath();
          ctx.ellipse(bx - 2, by, 2.5 * flap + 0.8, 2.2, -0.3, 0, Math.PI * 2);
          ctx.ellipse(bx + 2, by, 2.5 * flap + 0.8, 2.2, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 8c. Pixel-Art Drifting Cloud Shadows across the whole valley (classic 16-bit RPG depth!)
      if (showCloudShadows) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const cloudPlans = [
          { variant: 0, speed: 12, xOff: 80, yBase: 88, scale: 1.85 },
          { variant: 1, speed: 15.5, xOff: 620, yBase: 268, scale: 1.7 },
          { variant: 2, speed: 10.5, xOff: 1040, yBase: 452, scale: 1.8 },
          { variant: 3, speed: 14, xOff: 300, yBase: 632, scale: 1.95 },
          { variant: 0, speed: 13.2, xOff: 920, yBase: 760, scale: 1.45 },
          { variant: 1, speed: 11.2, xOff: 1280, yBase: 144, scale: 1.5 },
        ];
        for (let cl = 0; cl < cloudPlans.length; cl++) {
          const cp = cloudPlans[cl];
          const stamp = getPixelCloudStamp(cp.variant, ts.cloudShadowRgb, ts.cloudShadowAlpha);
          const cw = Math.round(stamp.width * cp.scale);
          const ch = Math.round(stamp.height * cp.scale);
          const spanW = W + cw + 180;
          const rawX = ((elapsedSec * cp.speed + cp.xOff) % spanW) - cw - 90;
          const rawY = cp.yBase + Math.sin(elapsedSec * 0.14 + cl * 1.7) * 18 + Math.cos(elapsedSec * 0.08 + cl) * 8;
          // Snap cloud shadow to crisp pixel grid so edges stay razor sharp while drifting
          const snapStep = Math.max(2, Math.round(PIXEL_CLOUD_PX * cp.scale * 0.5));
          const cx = Math.round(rawX / snapStep) * snapStep;
          const cy = Math.round(rawY / snapStep) * snapStep;
          ctx.drawImage(stamp, cx, cy, cw, ch);
        }
        ctx.restore();
      }

      // 8d. Peaceful Flapping Birds Gliding Across the Valley with Pixel-Snapped Ground Shadows
      if (timeOfDay !== 'night') {
        ctx.save();
        for (let br = 0; br < 4; br++) {
          const speed = 28 + br * 6;
          const bx = ((elapsedSec * speed + br * 380) % (W + 180)) - 90;
          const by = 80 + br * 190 + Math.sin(elapsedSec * 1.4 + br * 2.2) * 18;
          const flap = Math.sin(elapsedSec * 9 + br * 1.9) * 3.5;
          // Far pixel-snapped shadow shifted by sun angle
          const sx = Math.round((bx + ts.skewX * -32) / 2) * 2;
          const sy = Math.round((by + 54) / 2) * 2;
          ctx.fillStyle = `rgba(${ts.shadowRgb}, 0.22)`;
          ctx.fillRect(sx - 6, sy, 12, 2);
          ctx.fillRect(sx - 3, sy - 2, 6, 6);
          // Bird wings silhouette
          ctx.strokeStyle = timeOfDay === 'sunset' ? '#4a2038' : '#2c353d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx - 7, by + flap);
          ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
          ctx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by + flap);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 9. Cinematic Multi-Layer Time-of-Day Lighting & Color Grading
      // 9a. Multiply tint for deep shadows (rich dusk plum / cozy midnight indigo)
      if (!ts.multiplyTint.endsWith(', 0)')) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = ts.multiplyTint;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // 9b. Subtle ambient atmospheric wash
      if (ts.ambientVeil !== 'rgba(255, 255, 255, 0)') {
        ctx.fillStyle = ts.ambientVeil;
        ctx.fillRect(0, 0, W, H);
      }

      // 9c. Split-tone directional lighting (warm key side vs cool ambient fill side)
      {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const keyFromLeft = timeOfDay === 'morning' || timeOfDay === 'day';
        const kGrad = ctx.createLinearGradient(
          keyFromLeft ? 0 : W * 0.9,
          0,
          keyFromLeft ? W * 0.78 : W * 0.12,
          H * 0.85
        );
        kGrad.addColorStop(0, ts.keyLightColor);
        kGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
        kGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = kGrad;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();

        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        const fGrad = ctx.createLinearGradient(
          keyFromLeft ? W : 0,
          H,
          keyFromLeft ? W * 0.25 : W * 0.75,
          H * 0.15
        );
        fGrad.addColorStop(0, ts.coolFillColor);
        fGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = fGrad;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // 9d. Midday sunlit clearing contrast (subtle overlay warmth between cloud shadows)
      if (timeOfDay === 'day') {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        const noonGlow = ctx.createRadialGradient(W * 0.44, H * 0.38, 40, W * 0.44, H * 0.38, W * 0.62);
        noonGlow.addColorStop(0, 'rgba(255, 248, 200, 0.20)');
        noonGlow.addColorStop(0.6, 'rgba(255, 242, 185, 0.06)');
        noonGlow.addColorStop(1, 'rgba(20, 48, 56, 0.12)');
        ctx.fillStyle = noonGlow;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // 9e. Animated Diagonal God Rays / Sunbeams (Morning & Sunset) or Silvery Moonbeam (Night!)
      if (ts.showSunRays || timeOfDay === 'night') {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const isNightBeam = timeOfDay === 'night';
        const beamRgb = isNightBeam ? ts.moonBeamColor : ts.sunRayColor;
        const beamCount = isNightBeam ? 3 : 5;
        const slant = timeOfDay === 'morning' ? 260 : timeOfDay === 'sunset' ? -280 : -150;
        const baseAlpha = isNightBeam ? 0.085 : timeOfDay === 'sunset' ? 0.14 : 0.11;

        for (let i = 0; i < beamCount; i++) {
          const drift = Math.sin(elapsedSec * 0.32 + i * 1.4) * 34;
          const xTop = (isNightBeam ? 440 + i * 320 : 120 + i * 285) + drift;
          const widthTop = isNightBeam ? 130 + (i % 2) * 55 : 95 + (i % 3) * 42;
          const widthBot = widthTop * 1.9;
          const shimmer = 0.72 + Math.sin(elapsedSec * 0.7 + i * 2.1) * 0.28;

          const rg = ctx.createLinearGradient(xTop, 0, xTop + slant, H * 0.92);
          rg.addColorStop(0, `rgba(${beamRgb}, ${(baseAlpha * shimmer).toFixed(3)})`);
          rg.addColorStop(0.55, `rgba(${beamRgb}, ${(baseAlpha * shimmer * 0.42).toFixed(3)})`);
          rg.addColorStop(1, `rgba(${beamRgb}, 0)`);

          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(xTop, -20);
          ctx.lineTo(xTop + widthTop, -20);
          ctx.lineTo(xTop + slant + widthBot, H + 20);
          ctx.lineTo(xTop + slant, H + 20);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 9f. Specular Sun/Moon Shimmer Glints over River, Crystal Lagoon & Tropical Sea
      if (timeOfDay === 'sunset' || timeOfDay === 'night' || timeOfDay === 'morning') {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const glintColor =
          timeOfDay === 'night'
            ? 'rgba(176, 224, 255, 0.45)'
            : timeOfDay === 'sunset'
              ? 'rgba(255, 196, 110, 0.52)'
              : 'rgba(255, 244, 196, 0.42)';
        ctx.fillStyle = glintColor;
        for (const r of [...activePreset.waterRects, ...activePreset.beachWaterRects]) {
          for (let g = 0; g < 10; g++) {
            const pulse = Math.sin(elapsedSec * 3.1 + g * 1.9 + r.y);
            if (pulse < 0.25) continue;
            const gx = Math.round(((r.x + ((g * 4.3 + Math.sin(elapsedSec * 0.4 + g) * 0.8) % Math.max(2, r.w - 2))) * T) / 2) * 2;
            const gy = Math.round(((r.y + 0.55 + ((g * 0.9) % Math.max(1, r.h - 0.8))) * T) / 2) * 2;
            const gw = 4 + Math.round(pulse * 8);
            const blocked =
              activePreset.pierRects.some(
                (pr) => gx + gw > pr.x * T - 2 && gx < (pr.x + pr.w) * T + 2 && gy > pr.y * T - 2 && gy < (pr.y + pr.h) * T + 2
              ) ||
              resolvedPlacements.some(
                (bp) => bp.layer === 'ground' && gx + gw > bp.x * T && gx < (bp.x + bp.w) * T && gy > bp.y * T && gy < (bp.y + bp.h) * T
              );
            if (blocked) continue;
            ctx.globalAlpha = (pulse - 0.25) * 0.9;
            ctx.fillRect(gx, gy, gw, 2);
          }
        }
        ctx.restore();
      }

      // 9g. Luminous Warm Window, Hearth, Lantern, Fountain & Mystic Landmark Glows
      if (ts.lanternIntensity > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const li = ts.lanternIntensity;
        for (const p of resolvedPlacements) {
          const phase = p.x * 1.3 + p.y * 0.9;
          const flicker = isAnimating ? 0.92 + Math.sin(elapsedSec * 6.8 + phase) * 0.08 : 1;

          // Cozy warm building window/hearth light pools
          if (p.nightGlow) {
            const gx = (p.x + p.w * p.nightGlow.rx) * T;
            const gy = (p.y + p.h * p.nightGlow.ry) * T;
            const rad = p.nightGlow.radius * flicker * (0.85 + li * 0.25);
            const g = ctx.createRadialGradient(gx, gy, 3, gx, gy, rad);
            g.addColorStop(0, `rgba(255, 232, 168, ${(0.56 * li).toFixed(3)})`);
            g.addColorStop(0.32, `rgba(255, 192, 92, ${(0.28 * li).toFixed(3)})`);
            g.addColorStop(0.7, `rgba(255, 146, 56, ${(0.10 * li).toFixed(3)})`);
            g.addColorStop(1, 'rgba(255, 140, 48, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(gx, gy, rad, 0, Math.PI * 2);
            ctx.fill();
          }

          // Special atmospheric landmark bounce lighting!
          if (p.id === 'fountain') {
            const fx = (p.x + p.w / 2) * T;
            const fy = (p.y + p.h * 0.56) * T;
            const fg = ctx.createRadialGradient(fx, fy, 8, fx, fy, 92);
            fg.addColorStop(0, `rgba(110, 238, 255, ${(0.34 * li).toFixed(3)})`);
            fg.addColorStop(0.55, `rgba(56, 189, 248, ${(0.12 * li).toFixed(3)})`);
            fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(fx, fy, 92, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.id === 'magic_academy') {
            const ax = (p.x + p.w / 2) * T;
            const ay = (p.y + p.h * 0.45) * T;
            const ag = ctx.createRadialGradient(ax, ay, 8, ax, ay, 88);
            ag.addColorStop(0, `rgba(167, 139, 250, ${(0.28 * li).toFixed(3)})`);
            ag.addColorStop(1, 'rgba(139, 92, 246, 0)');
            ctx.fillStyle = ag;
            ctx.beginPath();
            ctx.arc(ax, ay, 88, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.id === 'cathedral') {
            const cx = (p.x + p.w / 2) * T;
            const cy = (p.y + p.h * 0.42) * T;
            const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 86);
            cg.addColorStop(0, `rgba(255, 226, 150, ${(0.32 * li).toFixed(3)})`);
            cg.addColorStop(1, 'rgba(255, 200, 120, 0)');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(cx, cy, 86, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.id === 'gazebo') {
            const gzX = (p.x + p.w / 2) * T;
            const gzY = (p.y + p.h * 0.52) * T;
            const gg = ctx.createRadialGradient(gzX, gzY, 6, gzX, gzY, 108);
            gg.addColorStop(0, `rgba(255, 204, 218, ${(0.26 * li).toFixed(3)})`);
            gg.addColorStop(0.5, `rgba(255, 198, 132, ${(0.14 * li).toFixed(3)})`);
            gg.addColorStop(1, 'rgba(255, 180, 120, 0)');
            ctx.fillStyle = gg;
            ctx.beginPath();
            ctx.arc(gzX, gzY, 108, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.id === 'bridge_south_stone' && p.cropKey === 'bridge_stone_v') {
            // 4 warm glowing lantern posts flanking the vertical cobblestone bridge
            const posts: [number, number][] = [
              [0.10, 0.14], [0.90, 0.14],
              [0.10, 0.60], [0.90, 0.60],
            ];
            for (const [rx, ry] of posts) {
              const bx = (p.x + p.w * rx) * T;
              const by = (p.y + p.h * ry) * T;
              const bg = ctx.createRadialGradient(bx, by, 2, bx, by, 44 * flicker);
              bg.addColorStop(0, `rgba(255, 236, 172, ${(0.72 * li).toFixed(3)})`);
              bg.addColorStop(0.45, `rgba(255, 182, 82, ${(0.28 * li).toFixed(3)})`);
              bg.addColorStop(1, 'rgba(255, 140, 48, 0)');
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.arc(bx, by, 44 * flicker, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Individual street lanterns with independent flicker & pixel-crisp glowing wick core!
        for (const d of activePreset.decors) {
          if (d.seasonalSlot !== 'lantern' && d.cropKey !== 'lamp_baskets') continue;
          const phase = d.x * 1.9 + d.y * 1.3;
          const lf = isAnimating ? 0.88 + Math.sin(elapsedSec * 7.8 + phase) * 0.12 : 1;
          const lx = Math.round(d.x * T + T * 0.5);
          const ly = Math.round(d.y * T - T * 0.1);
          const rad = 64 * lf * (0.85 + li * 0.25);
          const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
          g.addColorStop(0, `rgba(255, 240, 178, ${(0.78 * li).toFixed(3)})`);
          g.addColorStop(0.28, `rgba(255, 192, 88, ${(0.36 * li).toFixed(3)})`);
          g.addColorStop(0.68, `rgba(255, 148, 52, ${(0.12 * li).toFixed(3)})`);
          g.addColorStop(1, 'rgba(255, 140, 48, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, rad, 0, Math.PI * 2);
          ctx.fill();
          // Tiny warm pixel flame hotspot
          ctx.fillStyle = `rgba(255, 250, 214, ${(0.92 * li).toFixed(3)})`;
          ctx.fillRect(lx - 1, ly - 1, 2, 2);
        }
        ctx.restore();
      }

      // 10. Floating Seasonal Ambient Particles (Petals / Fireflies / Leaves / Snow!)
      ctx.save();
      const particles = particlesRef.current;
      for (const pt of particles) {
        if (isAnimating && dt > 0) {
          pt.x += (pt.vx + Math.sin(elapsedSec * 1.6 + pt.phase) * 14) * dt;
          pt.y += (timeOfDay === 'night' && season !== 'winter' ? Math.sin(elapsedSec * 2 + pt.phase) * 8 : pt.vy) * dt;
          if (pt.x > W + 10) pt.x = -10;
          if (pt.x < -10) pt.x = W + 10;
          if (pt.y > H + 10) pt.y = -10;
          if (pt.y < -10) pt.y = H + 10;
        }
        if (timeOfDay === 'night' && season !== 'winter') {
          const blink = 0.25 + Math.max(0, Math.sin(elapsedSec * 3.4 + pt.phase)) * 0.75;
          const fx = Math.round(pt.x / 2) * 2;
          const fy = Math.round(pt.y / 2) * 2;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = `rgba(206, 255, 120, ${(blink * 0.35).toFixed(3)})`;
          ctx.fillRect(fx - 4, fy - 4, 8, 8);
          ctx.fillStyle = `rgba(246, 255, 178, ${blink.toFixed(3)})`;
          ctx.fillRect(fx - 1, fy - 1, 2, 2);
          ctx.restore();
        } else if (season === 'spring') {
          ctx.fillStyle = `rgba(255, 186, 206, ${pt.alpha})`;
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, pt.size * 1.2, pt.size * 0.7, pt.phase + elapsedSec, 0, Math.PI * 2);
          ctx.fill();
        } else if (season === 'autumn') {
          ctx.fillStyle = pt.phase % 2 > 1 ? `rgba(224, 94, 42, ${pt.alpha})` : `rgba(234, 152, 46, ${pt.alpha})`;
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, pt.size * 1.3, pt.size * 0.8, pt.phase + elapsedSec * 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (season === 'winter') {
          ctx.fillStyle = `rgba(255, 255, 255, ${pt.alpha})`;
          ctx.fillRect(Math.round(pt.x / 2) * 2, Math.round(pt.y / 2) * 2, 2, 2);
        } else {
          ctx.fillStyle = `rgba(255, 248, 210, ${pt.alpha * 0.65})`;
          ctx.fillRect(Math.round(pt.x / 2) * 2, Math.round(pt.y / 2) * 2, 2, 2);
        }
      }
      ctx.restore();

      // 11. Tailored Vignette Frame for Cinema-Grade Depth
      const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.7);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, ts.vignetteColor);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // 12. Optional NPC Floating Name Tags (skip non-interactable ambient children!)
      if (showNpcs && showLabels) {
        ctx.font = '600 9.5px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (const npc of activePreset.npcPatrols) {
          if (npc.nonInteractable) continue;
          const pos = samplePatrol(npc, elapsedSec);
          const nx = pos.x * T;
          const ny = pos.y * T - 32;
          const tw = ctx.measureText(npc.name).width;
          ctx.fillStyle = 'rgba(22, 22, 24, 0.72)';
          ctx.beginPath();
          ctx.roundRect(nx - tw / 2 - 4, ny - 8, tw + 8, 12, 3);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.fillText(npc.name, nx, ny + 1);
        }
        ctx.textAlign = 'left';
      }

      // 12b. Animated Gossip Speech Bubbles & Whisper Dots (above active speakers)
      if (showGossip) {
        ctx.save();
        for (const group of activePreset.gossipGroups) {
          const totalT = elapsedSec + group.phaseSec;
          const turnIndex = Math.floor(totalT / group.cycleSec);
          const turnProgress = (totalT % group.cycleSec) / group.cycleSec;
          const activeIdx = ((turnIndex % group.members.length) + group.members.length) % group.members.length;
          const speaker = group.members[activeIdx];
          const sx = (group.x + speaker.dx) * T;
          const floatOffset = isAnimating ? Math.sin(elapsedSec * 4.2 + group.phaseSec) * 1.6 : 0;
          const sy = (group.y + speaker.dy) * T - 38 + floatOffset;

          // Smooth pop-in / fade-out envelope for each gossip turn
          const env = isAnimating
            ? turnProgress < 0.1
              ? turnProgress / 0.1
              : turnProgress > 0.86
                ? (1 - turnProgress) / 0.14
                : 1
            : 1;
          ctx.globalAlpha = Math.max(0, Math.min(1, env));

          // Alternate between crisp whisper dots bubble and short gossip line bubble
          const showTextLine = showLabels && turnIndex % 2 === 0;
          if (showTextLine) {
            const line = group.lines[((turnIndex >> 1) % group.lines.length + group.lines.length) % group.lines.length];
            ctx.font = '600 9px ui-sans-serif, system-ui, sans-serif';
            const tw = ctx.measureText(line).width;
            const bw = tw + 14;
            const bh = 16;
            const bx = Math.max(6, Math.min(W - bw - 6, sx - bw / 2));
            const by = sy - bh;
            ctx.fillStyle = 'rgba(255, 252, 240, 0.96)';
            ctx.strokeStyle = 'rgba(120, 88, 52, 0.68)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 6);
            ctx.fill();
            ctx.stroke();
            // Speech tail pointing down to speaker
            ctx.beginPath();
            ctx.moveTo(sx - 3, by + bh - 0.5);
            ctx.lineTo(sx, by + bh + 4);
            ctx.lineTo(sx + 3, by + bh - 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#3b2b1d';
            ctx.textAlign = 'left';
            ctx.fillText(line, bx + 7, by + 11);
          } else {
            // Compact animated gossip ellipsis bubble (works cleanly even when Labels are off!)
            const bw = 26;
            const bh = 14;
            const bx = sx - bw / 2;
            const by = sy - bh;
            ctx.fillStyle = 'rgba(255, 252, 240, 0.95)';
            ctx.strokeStyle = 'rgba(120, 88, 52, 0.65)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 7);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(sx - 2.5, by + bh - 0.5);
            ctx.lineTo(sx, by + bh + 3.5);
            ctx.lineTo(sx + 2.5, by + bh - 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            for (let d = 0; d < 3; d++) {
              const pulse = isAnimating ? Math.max(0, Math.sin(elapsedSec * 7.5 - d * 0.9)) : 0.4;
              ctx.fillStyle = d === 0 ? '#ea580c' : d === 1 ? '#b45309' : '#78350f';
              ctx.beginPath();
              ctx.arc(sx - 6 + d * 6, by + bh / 2 - pulse * 1.6, 1.55 + pulse * 0.45, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Subtle listener reaction mark (tiny "!" / "~" above non-speaking neighbor)
          const listenerIdx = (activeIdx + 1) % group.members.length;
          const listener = group.members[listenerIdx];
          if (turnProgress > 0.35 && turnProgress < 0.78) {
            const lx = (group.x + listener.dx) * T + 7;
            const ly = (group.y + listener.dy) * T - 33 + floatOffset * 0.5;
            ctx.fillStyle = turnIndex % 2 === 0 ? '#f97316' : '#ec4899';
            ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(turnIndex % 2 === 0 ? '!' : '♪', lx, ly);
          }
        }
        ctx.restore();
      }

      // 13. Optional Building Labels
      if (showLabels) {
        ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (const p of resolvedPlacements) {
          const cx = (p.x + p.w / 2) * T;
          const cy = (p.y + p.h) * T + 12;
          const text = p.shortLabel;
          const tw = ctx.measureText(text).width;
          ctx.fillStyle =
            p.id === selectedId
              ? 'rgba(37, 99, 235, 0.94)'
              : 'rgba(18, 20, 24, 0.80)';
          ctx.beginPath();
          ctx.roundRect(cx - tw / 2 - 6, cy - 10, tw + 12, 15, 4);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(text, cx, cy + 1);
        }
        ctx.textAlign = 'left';
      }

      // 14. Cardinal Biome Exit Signs
      ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
      const exitBadges = [
        { text: '↑ Pegunungan & Akademi', x: 32 * T, y: 18, align: 'center' as const },
        { text: '↓ Pantai Tropis & Dermaga', x: 32 * T, y: H - 10, align: 'center' as const },
        { text: '← Lahan Pertanian', x: 10, y: 22.7 * T, align: 'left' as const },
        { text: 'Hutan Sihir & Dungeon →', x: W - 10, y: 28.6 * T, align: 'right' as const },
      ];
      for (const eb of exitBadges) {
        const tw = ctx.measureText(eb.text).width;
        const bx = eb.align === 'center' ? eb.x - tw / 2 - 8 : eb.align === 'right' ? eb.x - tw - 16 : eb.x;
        ctx.fillStyle = 'rgba(18, 20, 24, 0.84)';
        ctx.beginPath();
        ctx.roundRect(bx, eb.y - 13, tw + 16, 19, 5);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText(eb.text, bx + 8, eb.y);
      }
    },
    [
      activePreset,
      resolvedPlacements,
      season,
      timeOfDay,
      showGrid,
      showZones,
      showLabels,
      showNpcs,
      showGossip,
      showShadows,
      showCloudShadows,
      isAnimating,
      selectedId,
      overlapIds,
      ensureGroundLayer,
      getCutout,
      getWalkSheet,
    ]
  );

  // Smooth animation loop (or single static draw when paused)
  useEffect(() => {
    if (!isAnimating) {
      renderFrame(timeRef.current, 0);
      return;
    }
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      timeRef.current += dt;
      renderFrame(timeRef.current, dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnimating, renderFrame]);

  const getTileCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { tx: 0, ty: 0 };
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (canvas.width / rect.width);
    const py = (e.clientY - rect.top) * (canvas.height / rect.height);
    return { tx: px / VILLAGE_TILE_PX, ty: py / VILLAGE_TILE_PX };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { tx, ty } = getTileCoords(e);
    const hit = [...resolvedPlacements]
      .sort((a, b) => b.y + b.h - (a.y + a.h))
      .find((p) => tx >= p.x && tx <= p.x + p.w && ty >= p.y - 1 && ty <= p.y + p.h);

    if (hit) {
      setSelectedId(hit.id);
      if (hit.layer !== 'ground') {
        dragOffsetRef.current = { dx: tx - hit.x, dy: ty - hit.y };
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const tx = ((e.clientX - rect.left) / rect.width) * VILLAGE_GRID_W;
    const ty = ((e.clientY - rect.top) / rect.height) * VILLAGE_GRID_H;
    const hit = [...resolvedPlacements]
      .reverse()
      .find(
        (p) =>
          p.interiorId &&
          tx >= p.x &&
          tx <= p.x + p.w &&
          ty >= p.y &&
          ty <= p.y + p.h
      );
    if (hit) {
      setSelectedId(hit.id);
      setEnteredId(hit.id);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragOffsetRef.current) return;
    const { tx, ty } = getTileCoords(e);
    const nextX = Math.max(0, Math.min(VILLAGE_GRID_W - 2, Math.round(tx - dragOffsetRef.current.dx)));
    const nextY = Math.max(0, Math.min(VILLAGE_GRID_H - 2, Math.round(ty - dragOffsetRef.current.dy)));
    setPlacements((prev) =>
      prev.map((p) =>
        p.id === selectedId
          ? { ...p, x: Math.min(nextX, VILLAGE_GRID_W - p.w), y: Math.min(nextY, VILLAGE_GRID_H - p.h) }
          : p
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      setIsDragging(false);
      dragOffsetRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const nudgeSelected = (dx: number, dy: number) => {
    setPlacements((prev) =>
      prev.map((p) => {
        if (p.id !== selectedId) return p;
        return {
          ...p,
          x: Math.max(0, Math.min(VILLAGE_GRID_W - p.w, p.x + dx)),
          y: Math.max(0, Math.min(VILLAGE_GRID_H - p.h, p.y + dy)),
        };
      })
    );
  };

  const handleResetLayout = () => {
    setPlacements(activePreset.placements.map((p) => ({ ...p })));
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `aetheria_village_${presetId}_${season}_${timeOfDay}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleExportJson = () => {
    const json = buildVillageLayoutJson(activePreset, resolvedPlacements, season, houseStage);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aetheria_village_layout_${presetId}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const selectedSpriteObj = useMemo(() => {
    if (!selectedPlacement) return null;
    const crop = SPRITE_CROPS[selectedPlacement.cropKey];
    if (!crop) return null;
    return spriteMap.get(crop.assetId) ?? null;
  }, [selectedPlacement, spriteMap]);

  const enteredPlacement = useMemo(
    () => (enteredId ? resolvedPlacements.find((p) => p.id === enteredId) ?? null : null),
    [enteredId, resolvedPlacements]
  );

  const enteredInteriorSprite = useMemo(() => {
    if (!enteredPlacement?.interiorId) return null;
    if (enteredPlacement.id === 'player_house') {
      if (houseStage === 's1') {
        return (
          spriteMap.get('p1-room-template-player-house-s1') ??
          spriteMap.get(enteredPlacement.interiorId) ??
          null
        );
      }
      if (houseStage === 's3') {
        return (
          spriteMap.get('p1-room-template-player-house-s3') ??
          spriteMap.get(enteredPlacement.interiorId) ??
          null
        );
      }
    }
    return spriteMap.get(enteredPlacement.interiorId) ?? null;
  }, [enteredPlacement, spriteMap, houseStage]);

  return (
    <section
      id="village-template"
      className="scroll-mt-20 border-t border-[#e4e4e0] bg-[#f7f7f5] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              Starter Village Master Plan <span aria-hidden="true">·</span> 64×44 Tiles · Live Biome Preview
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618] [text-wrap:balance]">
              Template Susunan Desa
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525b]">
              Integrasi penuh aset biome asli (Tebing Meadow, Farmland, Enchanted Forest, Crystal
              Grove &amp; Pantai Tropis), bayangan siluet yang mengikuti bentuk asli tiap bangunan
              sesuai arah matahari, plus kehidupan desa animasi (NPC berjalan, asap cerobong, riak
              air, dan partikel musim).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportPng}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-3.5 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh Blueprint PNG
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#161618] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2e] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export village_layout.json
            </button>
          </div>
        </div>

        {/* Preset + Time + Season + Stage Controls */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-fit items-center gap-1 overflow-x-auto rounded-xl bg-[#edede8] p-1 max-w-full">
            {VILLAGE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  presetId === preset.id
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#52525b] hover:text-[#161618]'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 4-phase Time of Day */}
            <div className="flex items-center gap-1 rounded-xl bg-[#edede8] p-1">
              {(
                [
                  { id: 'morning', label: 'Pagi', icon: Sunrise },
                  { id: 'day', label: 'Siang', icon: Sun },
                  { id: 'sunset', label: 'Senja', icon: Sunset },
                  { id: 'night', label: 'Malam', icon: Moon },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTimeOfDay(id)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    timeOfDay === id
                      ? 'bg-white text-[#161618] shadow-sm'
                      : 'text-[#52525b] hover:text-[#161618]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Season */}
            <div className="flex items-center gap-1 rounded-xl bg-[#edede8] p-1">
              {(['spring', 'summer', 'autumn', 'winter'] as SeasonId[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeason(s)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    season === s
                      ? 'bg-white text-[#161618] shadow-sm'
                      : 'text-[#52525b] hover:text-[#161618]'
                  }`}
                >
                  {SEASON_LABELS[s]}
                </button>
              ))}
            </div>

            {/* Player House Stage */}
            <div className="flex items-center gap-1 rounded-xl bg-[#edede8] p-1">
              {(['s1', 's2', 's3'] as PlayerHouseStage[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setHouseStage(st)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium uppercase transition-colors cursor-pointer ${
                    houseStage === st
                      ? 'bg-white text-[#161618] shadow-sm'
                      : 'text-[#52525b] hover:text-[#161618]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Description + Overlay Toggles */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-xs leading-relaxed text-[#52525b]">
            {activePreset.description}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsAnimating((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isAnimating
                  ? 'border-[#2563eb] bg-[#2563eb] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              {isAnimating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isAnimating ? 'Live' : 'Diam'}
            </button>
            <button
              type="button"
              onClick={() => setShowShadows((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showShadows
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Bayangan Siluet
            </button>
            <button
              type="button"
              onClick={() => setShowCloudShadows((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showCloudShadows
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              <Cloud className="h-3.5 w-3.5" />
              Awan Pixel
            </button>
            <button
              type="button"
              onClick={() => setShowNpcs((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showNpcs
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              NPC
            </button>
            <button
              type="button"
              onClick={() => setShowGossip((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showGossip
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
              title="Tampilkan animasi warga sedang bergosip"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Gosip
            </button>
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showLabels
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
              Label
            </button>
            <button
              type="button"
              onClick={() => setShowZones((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showZones
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Zona
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showGrid
                  ? 'border-[#161618] bg-[#161618] text-white'
                  : 'border-[#d4d4cf] bg-white text-[#52525b] hover:text-[#161618]'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={handleResetLayout}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d4d4cf] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52525b] transition-colors hover:border-[#161618] hover:text-[#161618] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Main Immersive Blueprint Canvas */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#e4e4e0] bg-white">
          <div className="relative overflow-x-auto bg-[#e9e9e5]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onDoubleClick={handleDoubleClick}
              className={`block h-auto w-full min-w-[820px] pixelated touch-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-pointer'
              }`}
              aria-label="Interactive immersive starter village map with biomes and silhouette shadows"
            />
          </div>

          {/* Bottom Inspector Strip */}
          <div className="border-t border-[#e4e4e0] bg-white p-5 lg:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              {selectedPlacement ? (
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#626269]">
                    <span>{CATEGORY_LABELS[selectedPlacement.category] ?? selectedPlacement.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Tile ({selectedPlacement.x}, {selectedPlacement.y})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Footprint {selectedPlacement.w}×{selectedPlacement.h}
                    </span>
                    {assetsReadyCount < totalSrcCount && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Memuat aset {assetsReadyCount}/{totalSrcCount}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-[#161618]">
                    {selectedPlacement.label}
                  </h3>
                  <p className="text-xs text-[#52525b]">
                    {selectedPlacement.ownerOrRole}
                    {selectedPlacement.interiorId && (
                      <span className="ml-2 text-[#626269]">
                        · Klik 2× bangunan di peta atau tekan Masuki
                      </span>
                    )}
                    {overlapIds.has(selectedPlacement.id) && (
                      <span className="ml-2 font-medium text-red-600">
                        · Peringatan: bertumpuk dengan bangunan lain
                      </span>
                    )}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#626269]">
                  Klik salah satu bangunan di peta untuk melihat koordinat tile dan mengatur posisinya.
                </p>
              )}

              {selectedPlacement && (
                <div className="flex flex-wrap items-center gap-3">
                  {selectedPlacement.layer !== 'ground' && (
                    <div className="flex items-center gap-1 rounded-xl bg-[#f1f1ed] p-1">
                      <button
                        type="button"
                        onClick={() => nudgeSelected(-1, 0)}
                        aria-label="Geser kiri"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#161618] shadow-xs hover:bg-[#e4e4e0] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeSelected(0, -1)}
                        aria-label="Geser atas"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#161618] shadow-xs hover:bg-[#e4e4e0] cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeSelected(0, 1)}
                        aria-label="Geser bawah"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#161618] shadow-xs hover:bg-[#e4e4e0] cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeSelected(1, 0)}
                        aria-label="Geser kanan"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#161618] shadow-xs hover:bg-[#e4e4e0] cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {selectedPlacement.interiorId && spriteMap.has(selectedPlacement.interiorId) && (
                    <button
                      type="button"
                      onClick={() => setEnteredId(selectedPlacement.id)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#161618] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2d2d32] cursor-pointer"
                    >
                      <DoorOpen className="h-3.5 w-3.5" />
                      Masuki Bangunan
                    </button>
                  )}

                  {selectedSpriteObj && (
                    <button
                      type="button"
                      onClick={() => onSelectSprite(selectedSpriteObj)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d4d4cf] bg-white px-3.5 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618] cursor-pointer"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Lihat Sprite Asli
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Biome & Zone Index */}
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#efefe9] pt-5 sm:grid-cols-2 lg:grid-cols-3">
              {activePreset.zones.map((z) => (
                <div key={z.id} className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    style={{ color: z.stroke }}
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#161618]">{z.label}</p>
                    <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#626269]">
                      Tile ({z.x},{z.y}) · {z.w}×{z.h}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {enteredPlacement && enteredInteriorSprite && (
        <InteriorRoomModal
          placement={enteredPlacement}
          interiorSprite={enteredInteriorSprite}
          timeOfDay={timeOfDay}
          onClose={() => setEnteredId(null)}
          onInspectInteriorAsset={(sprite) => {
            setEnteredId(null);
            onSelectSprite(sprite);
          }}
        />
      )}
    </section>
  );
}
