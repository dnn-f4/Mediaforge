import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DoorOpen, ExternalLink, Shield, X } from 'lucide-react';
import type { GeneratedSprite } from '../data/assets';
import {
  DEFAULT_INTERIOR_CONFIG,
  INTERIOR_LAYOUTS,
  type InteriorCollider,
  type InteriorOccluder,
} from '../data/interiorLayout';
import type { TimeOfDay, VillagePlacement } from '../data/villageLayout';

interface InteriorRoomModalProps {
  placement: VillagePlacement;
  interiorSprite: GeneratedSprite;
  timeOfDay: TimeOfDay;
  onClose: () => void;
  onInspectInteriorAsset?: (sprite: GeneratedSprite) => void;
}

interface CleanWalkSheet {
  canvas: HTMLCanvasElement;
  cellW: number;
  cellH: number;
}

interface BakedOccluder {
  occ: InteriorOccluder;
  canvas: HTMLCanvasElement;
  maskCanvas: HTMLCanvasElement | null;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

const CANVAS_W = 960;
const CANVAS_H = 540;
const MC_WALK_SRC = '/src/assets/images/p1_mc_female_walk_4x4_clean.png';

// Compact boot-level collision hitbox (normalized to 16:9 canvas)
const PLAYER_HALF_W = 0.011;
const PLAYER_HALF_H = 0.010;
const NPC_HALF_W = 0.016;
const NPC_HALF_H = 0.012;
// Visual rendered sprite half-width (matches dh≈66px / CANVAS_W=960) for accurate 2.5D overlap checks
const PLAYER_VIS_HALF_W = 0.036;
const NPC_VIS_HALF_W = 0.036;

const OWNER_NPC_BY_BUILDING: Record<string, { name: string; src: string }> = {
  shop_bakery: { name: 'Mira', src: '/src/assets/images/p1_npc_mira_walk_4x4_1797757813916.jpg' },
  house_mira: { name: 'Mira', src: '/src/assets/images/p1_npc_mira_walk_4x4_1797757813916.jpg' },
  shop_apothecary: { name: 'Elara', src: '/src/assets/images/p1_npc_elara_walk_4x4_1797758038001.jpg' },
  house_elara: { name: 'Elara', src: '/src/assets/images/p1_npc_elara_walk_4x4_1797758038001.jpg' },
  shop_blacksmith: { name: 'Rhea', src: '/src/assets/images/p1_npc_rhea_walk_4x4_1797758039428.jpg' },
  house_rhea: { name: 'Rhea', src: '/src/assets/images/p1_npc_rhea_walk_4x4_1797758039428.jpg' },
  house_darius: { name: 'Darius', src: '/src/assets/images/p1_npc_darius_walk_4x4_1797758036537.jpg' },
  guild: { name: 'Aldric', src: '/src/assets/images/p1_npc_aldric_guildmaster_walk_4x4_1797870677548.jpg' },
  house_rowan: { name: 'Rowan', src: '/src/assets/images/p1_npc_rowan_walk_4x4_1797758041504.jpg' },
  house_kael: { name: 'Kael', src: '/src/assets/images/p1_npc_kael_walk_4x4_1797758034164.jpg' },
  house_lyra: { name: 'Lyra', src: '/src/assets/images/p1_npc_lyra_walk_4x4_1797736639931.jpg' },
  house_sera: { name: 'Sera', src: '/src/assets/images/p1_npc_sera_walk_4x4_1797757816227.jpg' },
  house_fiora: { name: 'Fiora', src: '/src/assets/images/p1_npc_fiora_walk_4x4_1797758039567.jpg' },
};

const SHARED_TEMPLATE_IDS = new Set([
  'house_lyra',
  'house_rhea',
  'house_mira',
  'house_elara',
  'house_sera',
]);

function isStrictMagenta(r: number, g: number, b: number): boolean {
  return r >= 175 && b >= 175 && g <= 105 && Math.abs(r - b) <= 68;
}

/** Matches JPEG-compressed magenta halos/fringes safely when constrained to edge-seeded BFS */
function isSoftMagenta(r: number, g: number, b: number): boolean {
  return (
    isStrictMagenta(r, g, b) ||
    (r >= 92 && b >= 92 && r > g + 30 && b > g + 30 && Math.abs(r - b) <= 84)
  );
}

/** Removes 1px magenta halo fringes adjacent to transparency and despills remaining slight purple tint */
function cleanupMagentaHalo(
  d: Uint8ClampedArray,
  w: number,
  h: number,
  passes = 2
): void {
  const N = w * h;
  for (let pass = 0; pass < passes; pass++) {
    const toClear: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const o = idx * 4;
        if (d[o + 3] <= 20) continue;
        const nearTrans =
          (x > 0 && d[(idx - 1) * 4 + 3] <= 20) ||
          (x < w - 1 && d[(idx + 1) * 4 + 3] <= 20) ||
          (y > 0 && d[(idx - w) * 4 + 3] <= 20) ||
          (y < h - 1 && d[(idx + w) * 4 + 3] <= 20);
        if (!nearTrans) continue;
        const r = d[o];
        const g = d[o + 1];
        const b = d[o + 2];
        if (r > g + 22 && b > g + 22 && Math.abs(r - b) <= 84) {
          if (r > g + 38 && b > g + 38) {
            toClear.push(o);
          } else {
            // Soft despill on border pixel
            const neutral = Math.round(Math.min(r, b) * 0.65 + g * 0.35);
            d[o] = Math.min(r, neutral + 6);
            d[o + 2] = Math.min(b, neutral + 6);
            d[o + 1] = Math.max(g, Math.round(neutral * 0.92));
          }
        }
      }
    }
    for (let i = 0; i < toClear.length; i++) {
      d[toClear[i] + 3] = 0;
    }
    if (toClear.length === 0 && pass >= 0 && N > 0) break;
  }
}

/** Builds a clean room canvas, optionally flood-filling away outer #FF00FF backdrop margins & purple fringes */
function buildRoomCanvas(img: HTMLImageElement, stripMagenta: boolean): HTMLCanvasElement | null {
  const c = document.createElement('canvas');
  c.width = CANVAS_W;
  c.height = CANVAS_H;
  const ctx = c.getContext('2d', { willReadFrequently: stripMagenta });
  if (!ctx) {
    c.width = 0;
    c.height = 0;
    return null;
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);

  if (!stripMagenta) return c;

  const imgData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
  const d = imgData.data;
  const N = CANVAS_W * CANVAS_H;
  const visited = new Uint8Array(N);
  const queue = new Int32Array(N);
  let head = 0;
  let tail = 0;

  const trySeed = (idx: number) => {
    if (visited[idx]) return;
    const o = idx * 4;
    if (isSoftMagenta(d[o], d[o + 1], d[o + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < CANVAS_W; x++) {
    trySeed(x);
    trySeed((CANVAS_H - 1) * CANVAS_W + x);
  }
  for (let y = 0; y < CANVAS_H; y++) {
    trySeed(y * CANVAS_W);
    trySeed(y * CANVAS_W + CANVAS_W - 1);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % CANVAS_W;
    const y = (idx - x) / CANVAS_W;
    if (x > 0) trySeed(idx - 1);
    if (x < CANVAS_W - 1) trySeed(idx + 1);
    if (y > 0) trySeed(idx - CANVAS_W);
    if (y < CANVAS_H - 1) trySeed(idx + CANVAS_W);
  }

  for (let i = 0; i < N; i++) {
    if (visited[i]) d[i * 4 + 3] = 0;
  }
  cleanupMagentaHalo(d, CANVAS_W, CANVAS_H, 2);
  ctx.putImageData(imgData, 0, 0);
  return c;
}

function buildKeyedWalkSheet(img: HTMLImageElement): CleanWalkSheet | null {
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
  const data = ctx.getImageData(0, 0, w, h);
  const d = data.data;
  const cellW = w / 4;
  const cellH = h / 4;

  // Stage 1: Clear unmistakable neon magenta anywhere inside the sheet (gaps between legs/arms/staffs)
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] <= 20) continue;
    if (isStrictMagenta(d[i], d[i + 1], d[i + 2])) {
      d[i + 3] = 0;
    }
  }

  // Stage 2: Edge-seeded BFS per 4x4 cell to strip softer JPEG-bled magenta background safely
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x0 = Math.round(col * cellW);
      const y0 = Math.round(row * cellH);
      const x1 = Math.min(w, Math.round((col + 1) * cellW));
      const y1 = Math.min(h, Math.round((row + 1) * cellH));
      let head = 0;
      let tail = 0;

      const trySeed = (x: number, y: number) => {
        if (x < x0 || x >= x1 || y < y0 || y >= y1) return;
        const idx = y * w + x;
        if (visited[idx]) return;
        const o = idx * 4;
        if (d[o + 3] <= 20 || isSoftMagenta(d[o], d[o + 1], d[o + 2])) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = x0; x < x1; x++) {
        trySeed(x, y0);
        trySeed(x, y1 - 1);
      }
      for (let y = y0; y < y1; y++) {
        trySeed(x0, y);
        trySeed(x1 - 1, y);
      }
      while (head < tail) {
        const idx = queue[head++];
        const x = idx % w;
        const y = (idx - x) / w;
        trySeed(x - 1, y);
        trySeed(x + 1, y);
        trySeed(x, y - 1);
        trySeed(x, y + 1);
      }
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = y * w + x;
          if (visited[idx]) d[idx * 4 + 3] = 0;
        }
      }
    }
  }

  // Stage 3: Remove leftover JPEG purple halo fringes & despill edges around hair/boots/cloak
  cleanupMagentaHalo(d, w, h, 4);
  ctx.putImageData(data, 0, 0);
  return {
    canvas: c,
    cellW,
    cellH,
  };
}

/**
 * Pre-bakes every 2.5D InteriorOccluder into an alpha-cutout sprite canvas ONCE per room load.
 * Applies optional geometric clipping (ellipse/poly) and outline-aware BFS floor stripping
 * so ONLY real opaque prop pixels (cake, register, leaves, scales, tables, chairs, arches)
 * ever occlude characters behind them — never opaque floor or wall rectangles.
 */
function bakeOccluderCanvases(
  roomCanvas: HTMLCanvasElement,
  occluders: InteriorOccluder[]
): BakedOccluder[] {
  const roomCtx = roomCanvas.getContext('2d', { willReadFrequently: true });
  if (!roomCtx) return [];
  const fullData = roomCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;

  const sampleRoomRgb = (nx: number, ny: number): [number, number, number] => {
    const px = Math.max(0, Math.min(CANVAS_W - 1, Math.round(nx * CANVAS_W)));
    const py = Math.max(0, Math.min(CANVAS_H - 1, Math.round(ny * CANVAS_H)));
    const i = (py * CANVAS_W + px) * 4;
    return [fullData[i], fullData[i + 1], fullData[i + 2]];
  };

  return occluders.map((occ) => {
    const sx = Math.max(0, Math.min(CANVAS_W - 1, Math.round(occ.x * CANVAS_W)));
    const sy = Math.max(0, Math.min(CANVAS_H - 1, Math.round(occ.y * CANVAS_H)));
    const sw = Math.max(1, Math.min(CANVAS_W - sx, Math.round(occ.w * CANVAS_W)));
    const sh = Math.max(1, Math.min(CANVAS_H - sy, Math.round(occ.h * CANVAS_H)));

    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext('2d', { willReadFrequently: Boolean(occ.stripFloor) });
    if (!ctx) {
      return { occ, canvas: c, maskCanvas: null, sx, sy, sw, sh };
    }

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(roomCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

    // 0. Clear excluded rects (walls/dividers/shelves behind prop so they never bleed over characters)
    if (occ.excludeRects && occ.excludeRects.length > 0) {
      for (const er of occ.excludeRects) {
        const ex = Math.round(er.x * CANVAS_W) - sx;
        const ey = Math.round(er.y * CANVAS_H) - sy;
        const ew = Math.round(er.w * CANVAS_W);
        const eh = Math.round(er.h * CANVAS_H);
        ctx.clearRect(ex, ey, ew, eh);
      }
    }

    // 1. Optional geometric silhouette mask (ellipse / polygon)
    if (occ.clipShape === 'ellipse') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.beginPath();
      ctx.ellipse(sw / 2, sh / 2, sw / 2, sh / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (occ.clipShape === 'poly' && occ.clipPoints && occ.clipPoints.length >= 3) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.beginPath();
      occ.clipPoints.forEach(([px, py], i) => {
        const lx = px * CANVAS_W - sx;
        const ly = py * CANVAS_H - sy;
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      });
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Outline-aware floor/background BFS stripping (stops hard at crisp dark outlines)
    if (occ.stripFloor && occ.stripFloor.samples.length > 0) {
      const cfg = occ.stripFloor;
      const tolSq = (cfg.tol ?? 54) * (cfg.tol ?? 54);
      const outlineLuma = cfg.outlineLuma ?? 60;
      const solidLimit =
        cfg.solidY !== undefined
          ? Math.max(0, Math.min(sh, Math.round(cfg.solidY * CANVAS_H) - sy))
          : sh;
      const edges = cfg.edges ?? ['top', 'left', 'right'];
      const sampleColors = cfg.samples
        .map(([ax, ay]) => sampleRoomRgb(ax, ay))
        .filter(([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b >= outlineLuma);

      if (solidLimit > 0 && sampleColors.length > 0) {
        const imgData = ctx.getImageData(0, 0, sw, sh);
        const d = imgData.data;
        const n = sw * sh;
        const visited = new Uint8Array(n);
        const queue = new Int32Array(n);
        let head = 0;
        let tail = 0;

        const isRemovableFloor = (idx: number): boolean => {
          const o = idx * 4;
          if (d[o + 3] <= 20) return false;
          const r = d[o];
          const g = d[o + 1];
          const b = d[o + 2];
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          // Hard-stop at crisp dark pixel-art prop outlines
          if (luma < outlineLuma) return false;
          for (let s = 0; s < sampleColors.length; s++) {
            const sr = sampleColors[s][0];
            const sg = sampleColors[s][1];
            const sb = sampleColors[s][2];
            const dr = r - sr;
            const dg = g - sg;
            const db = b - sb;
            if (dr * dr + dg * dg + db * db <= tolSq) return true;
          }
          return false;
        };

        const trySeed = (lx: number, ly: number) => {
          if (lx < 0 || lx >= sw || ly < 0 || ly >= solidLimit) return;
          const idx = ly * sw + lx;
          if (visited[idx]) return;
          if (isRemovableFloor(idx)) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        };

        if (edges.includes('top')) {
          for (let lx = 0; lx < sw; lx++) trySeed(lx, 0);
        }
        if (edges.includes('bottom') && solidLimit === sh) {
          for (let lx = 0; lx < sw; lx++) trySeed(lx, sh - 1);
        }
        if (edges.includes('left')) {
          for (let ly = 0; ly < solidLimit; ly++) trySeed(0, ly);
        }
        if (edges.includes('right')) {
          for (let ly = 0; ly < solidLimit; ly++) trySeed(sw - 1, ly);
        }

        while (head < tail) {
          const idx = queue[head++];
          const lx = idx % sw;
          const ly = (idx - lx) / sw;
          if (lx > 0) trySeed(lx - 1, ly);
          if (lx < sw - 1) trySeed(lx + 1, ly);
          if (ly > 0) trySeed(lx, ly - 1);
          if (ly + 1 < solidLimit) trySeed(lx, ly + 1);
        }

        for (let i = 0; i < n; i++) {
          if (visited[i]) d[i * 4 + 3] = 0;
        }
        ctx.putImageData(imgData, 0, 0);
      }
    }

    // 3. Pre-bake crisp translucent cyan silhouette mask for "Cek Barrier" inspection
    let maskCanvas: HTMLCanvasElement | null = null;
    const mc = document.createElement('canvas');
    mc.width = sw;
    mc.height = sh;
    const mctx = mc.getContext('2d');
    if (mctx) {
      mctx.drawImage(c, 0, 0);
      mctx.globalCompositeOperation = 'source-in';
      mctx.fillStyle = occ.isDoor
        ? 'rgba(16, 185, 129, 0.30)'
        : occ.isArch
          ? 'rgba(192, 132, 252, 0.34)'
          : 'rgba(56, 189, 248, 0.28)';
      mctx.fillRect(0, 0, sw, sh);
      maskCanvas = mc;
    }

    return { occ, canvas: c, maskCanvas, sx, sy, sw, sh };
  });
}

function overlapsBox(
  px: number,
  py: number,
  halfW: number,
  halfH: number,
  b: { x: number; y: number; w: number; h: number }
): boolean {
  return (
    px + halfW > b.x &&
    px - halfW < b.x + b.w &&
    py + halfH > b.y &&
    py - halfH < b.y + b.h
  );
}

function overlapsEllipse(
  px: number,
  py: number,
  halfW: number,
  halfH: number,
  b: { x: number; y: number; w: number; h: number }
): boolean {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const rx = b.w / 2 + halfW * 0.85;
  const ry = b.h / 2 + halfH * 0.85;
  if (rx <= 0 || ry <= 0) return false;
  const dx = (px - cx) / rx;
  const dy = (py - cy) / ry;
  return dx * dx + dy * dy < 1;
}

function pointInPoly(px: number, py: number, pts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function overlapsPoly(
  px: number,
  py: number,
  halfW: number,
  halfH: number,
  pts: [number, number][]
): boolean {
  if (pts.length < 3) return false;
  // Check center + 4 corners of boot hitbox against polygon
  if (
    pointInPoly(px, py, pts) ||
    pointInPoly(px - halfW, py - halfH, pts) ||
    pointInPoly(px + halfW, py - halfH, pts) ||
    pointInPoly(px - halfW, py + halfH, pts) ||
    pointInPoly(px + halfW, py + halfH, pts)
  ) {
    return true;
  }
  return false;
}

function overlapsCollider(
  px: number,
  py: number,
  halfW: number,
  halfH: number,
  c: InteriorCollider
): boolean {
  if (c.shape === 'poly' && c.points && c.points.length >= 3) {
    return overlapsPoly(px, py, halfW, halfH, c.points);
  }
  const bx = c.x ?? 0;
  const by = c.y ?? 0;
  const bw = c.w ?? 0;
  const bh = c.h ?? 0;
  if (c.shape === 'ellipse') {
    return overlapsEllipse(px, py, halfW, halfH, { x: bx, y: by, w: bw, h: bh });
  }
  return overlapsBox(px, py, halfW, halfH, { x: bx, y: by, w: bw, h: bh });
}

/**
 * Resolves smooth 2D movement with axis-separated sliding against outer room walls,
 * shape-matched furniture/door barriers (rect, ellipse, poly), and the room owner NPC.
 */
function moveWithCollision(
  oldX: number,
  oldY: number,
  dx: number,
  dy: number,
  walkArea: { xMin: number; xMax: number; yMin: number; yMax: number },
  colliders: InteriorCollider[],
  npcBox: { x: number; y: number; w: number; h: number } | null
): { x: number; y: number; blocked: boolean } {
  const isBlocked = (nx: number, ny: number): boolean => {
    if (
      nx - PLAYER_HALF_W < walkArea.xMin ||
      nx + PLAYER_HALF_W > walkArea.xMax ||
      ny - PLAYER_HALF_H < walkArea.yMin ||
      ny + PLAYER_HALF_H > walkArea.yMax
    ) {
      return true;
    }
    for (const c of colliders) {
      if (overlapsCollider(nx, ny, PLAYER_HALF_W, PLAYER_HALF_H, c)) return true;
    }
    if (npcBox && overlapsEllipse(nx, ny, PLAYER_HALF_W, PLAYER_HALF_H, npcBox)) return true;
    return false;
  };

  let nx = oldX;
  let ny = oldY;
  let blocked = false;

  if (dx !== 0) {
    const tryX = oldX + dx;
    if (!isBlocked(tryX, ny)) nx = tryX;
    else blocked = true;
  }
  if (dy !== 0) {
    const tryY = oldY + dy;
    if (!isBlocked(nx, tryY)) ny = tryY;
    else blocked = true;
  }
  return { x: nx, y: ny, blocked };
}

function playDoorSfx(kind: 'open' | 'close'): void {
  const url =
    kind === 'open'
      ? '/assets/audio/community_cc0/Farming_World_SFX/door_open_wood.wav?v=2'
      : '/assets/audio/community_cc0/Farming_World_SFX/door_close_wood.wav';
  const audio = new Audio(url);
  audio.volume = kind === 'open' ? 0.65 : 0.5;
  audio.play().catch(() => {});
}

export function InteriorRoomModal({
  placement,
  interiorSprite,
  timeOfDay,
  onClose,
  onInspectInteriorAsset,
}: InteriorRoomModalProps) {
  const config = useMemo(
    () => INTERIOR_LAYOUTS[interiorSprite.id] ?? DEFAULT_INTERIOR_CONFIG,
    [interiorSprite.id]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const roomCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bakedOccludersRef = useRef<BakedOccluder[]>([]);
  const occAlphaRef = useRef<number[]>([]);
  const mcSheetRef = useRef<CleanWalkSheet | null>(null);
  const npcSheetRef = useRef<CleanWalkSheet | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const posRef = useRef({
    x: config.spawn.x,
    y: config.spawn.y,
    row: 3,
    col: 0,
    moving: false,
  });
  const targetRef = useRef<{ x: number; y: number; exitOnArrive?: boolean } | null>(null);
  const stuckTimeRef = useRef(0);
  const exitingRef = useRef(false);

  const [roomLoaded, setRoomLoaded] = useState(false);
  const [showBarriers, setShowBarriers] = useState(false);

  const ownerNpc = OWNER_NPC_BY_BUILDING[placement.id] ?? null;

  // Reset spawn coordinates cleanly whenever room changes
  useEffect(() => {
    posRef.current = {
      x: config.spawn.x,
      y: config.spawn.y,
      row: 3,
      col: 0,
      moving: false,
    };
    targetRef.current = null;
    stuckTimeRef.current = 0;
  }, [config]);

  const triggerExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    playDoorSfx('close');
    onClose();
  }, [onClose]);

  // Play wooden door open sound & bind keyboard controls
  useEffect(() => {
    playDoorSfx('open');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerExit();
        return;
      }
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        targetRef.current = null;
        stuckTimeRef.current = 0;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerExit]);

  // Load interior background image (magenta cleanup + pre-baked 2.5D prop cutouts) & walk sheets
  useEffect(() => {
    let cancelled = false;
    setRoomLoaded(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const room = buildRoomCanvas(img, Boolean(config.stripMagenta));
      roomCanvasRef.current = room;
      const baked = room ? bakeOccluderCanvases(room, config.occluders) : [];
      bakedOccludersRef.current = baked;
      occAlphaRef.current = baked.map((b) => (b.occ.isDoor ? 0.92 : 1));
      setRoomLoaded(true);
    };
    img.src = interiorSprite.src;

    const mcImg = new Image();
    mcImg.crossOrigin = 'anonymous';
    mcImg.onload = () => {
      if (cancelled) return;
      mcSheetRef.current = buildKeyedWalkSheet(mcImg);
    };
    mcImg.src = MC_WALK_SRC;

    npcSheetRef.current = null;
    if (ownerNpc) {
      const nImg = new Image();
      nImg.crossOrigin = 'anonymous';
      nImg.onload = () => {
        if (cancelled) return;
        npcSheetRef.current = buildKeyedWalkSheet(nImg);
      };
      nImg.src = ownerNpc.src;
    }

    return () => {
      cancelled = true;
      roomCanvasRef.current = null;
      bakedOccludersRef.current = [];
      occAlphaRef.current = [];
      mcSheetRef.current = null;
      npcSheetRef.current = null;
    };
  }, [interiorSprite.src, ownerNpc, config.stripMagenta, config.occluders]);

  // Live 60fps 2.5D Y-sorted interior render loop with wall/prop collision barriers
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const npcBox = ownerNpc
      ? {
          x: config.npcSpot.x - NPC_HALF_W,
          y: config.npcSpot.y - NPC_HALF_H,
          w: NPC_HALF_W * 2,
          h: NPC_HALF_H * 2,
        }
      : null;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        // Full state reset & clear every frame
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.imageSmoothingEnabled = false;

        // Movement input (WASD / Arrow keys or tap-to-walk)
        const keys = keysRef.current;
        let vx = 0;
        let vy = 0;
        if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
        if (keys.has('arrowright') || keys.has('d')) vx += 1;
        if (keys.has('arrowup') || keys.has('w')) vy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) vy += 1;

        const p = posRef.current;
        const speed = 0.24;
        const ez = config.exitZone;

        if (vx !== 0 || vy !== 0) {
          const len = Math.hypot(vx, vy);
          vx /= len;
          vy /= len;
          p.row = Math.abs(vx) >= Math.abs(vy) ? (vx >= 0 ? 2 : 1) : vy >= 0 ? 0 : 3;

          const moved = moveWithCollision(
            p.x,
            p.y,
            vx * speed * dt,
            vy * speed * dt,
            config.walkArea,
            config.colliders,
            npcBox
          );
          p.x = moved.x;
          p.y = moved.y;
          p.moving = true;

          // Auto-exit ONLY when deliberately walking downward past the very bottom doorway threshold
          if (vy > 0.5 && p.x >= ez.xMin && p.x <= ez.xMax && p.y >= ez.yMin) {
            triggerExit();
            return;
          }
        } else if (targetRef.current) {
          const wantExit = Boolean(targetRef.current.exitOnArrive);
          const dx = targetRef.current.x - p.x;
          const dy = targetRef.current.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.018) {
            targetRef.current = null;
            stuckTimeRef.current = 0;
            p.moving = false;
            if (wantExit) {
              triggerExit();
              return;
            }
          } else {
            p.row = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 2 : 1) : dy >= 0 ? 0 : 3;
            const stepX = (dx / dist) * speed * dt;
            const stepY = (dy / dist) * speed * dt;
            const moved = moveWithCollision(
              p.x,
              p.y,
              stepX,
              stepY,
              config.walkArea,
              config.colliders,
              npcBox
            );
            const actualDist = Math.hypot(moved.x - p.x, moved.y - p.y);
            p.x = moved.x;
            p.y = moved.y;
            p.moving = actualDist > 0.0002;
            if (wantExit && p.x >= ez.xMin && p.x <= ez.xMax && p.y >= ez.yMin) {
              triggerExit();
              return;
            }
            if (moved.blocked && actualDist < 0.0005) {
              stuckTimeRef.current += dt;
              if (stuckTimeRef.current > 0.2) {
                targetRef.current = null;
                stuckTimeRef.current = 0;
                p.moving = false;
              }
            } else {
              stuckTimeRef.current = 0;
            }
          }
        } else {
          p.moving = false;
        }

        p.col = p.moving ? Math.floor(elapsed * 7) % 4 : 0;

        // PASS 1: Dark room surround & full base interior floor/walls
        ctx.fillStyle = '#121016';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        const roomCanvas = roomCanvasRef.current;
        if (roomCanvas) {
          ctx.drawImage(roomCanvas, 0, 0, CANVAS_W, CANVAS_H);
        }

        // PASS 2: True 2.5D Y-sorted Queue (Separated Props + Owner NPC + Player MC!)
        type DrawEntry = { sortY: number; draw: () => void };
        const queue: DrawEntry[] = [];

        // Per-room visual character scaling matched to chair & doorway proportions
        const charScale = config.charScale ?? 1;
        const mcDh = Math.round(66 * charScale);
        const npcDh = Math.round(62 * charScale);
        const mcHNorm = mcDh / CANVAS_H;
        const npcHNorm = npcDh / CANVAS_H;
        const mcVisHalfW = PLAYER_VIS_HALF_W * charScale;
        const npcVisHalfW = NPC_VIS_HALF_W * charScale;
        const shadowRx = Math.round(16 * charScale);
        const shadowRy = Math.round(6 * charScale);

        // 2a. Player MC
        const mx = CANVAS_W * p.x;
        const my = CANVAS_H * p.y;
        queue.push({
          sortY: p.y,
          draw: () => {
            // Soft grounded contact shadow under boots
            ctx.fillStyle = 'rgba(18, 14, 22, 0.36)';
            ctx.beginPath();
            ctx.ellipse(mx, my - 2, shadowRx, shadowRy, 0, 0, Math.PI * 2);
            ctx.fill();
            const sheet = mcSheetRef.current;
            if (sheet && sheet.canvas.width > 0 && sheet.canvas.height > 0) {
              const dh = mcDh;
              const dw = (sheet.cellW / sheet.cellH) * dh;
              ctx.drawImage(
                sheet.canvas,
                p.col * sheet.cellW,
                p.row * sheet.cellH,
                sheet.cellW,
                sheet.cellH,
                Math.round(mx - dw / 2),
                Math.round(my - dh),
                Math.round(dw),
                Math.round(dh)
              );
            } else {
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath();
              ctx.arc(mx, my - Math.round(24 * charScale), Math.round(14 * charScale), 0, Math.PI * 2);
              ctx.fill();
            }
          },
        });

        // 2b. Optional Owner NPC (sprite only; crisp name tag draws in dedicated pass above props)
        let npcTag: { name: string; x: number; y: number } | null = null;
        if (
          ownerNpc &&
          npcSheetRef.current &&
          npcSheetRef.current.canvas.width > 0 &&
          npcSheetRef.current.canvas.height > 0
        ) {
          const nx = CANVAS_W * config.npcSpot.x;
          const ny = CANVAS_H * config.npcSpot.y;
          const bob = Math.sin(elapsed * 2.2) * 1.4;
          const sheet = npcSheetRef.current;
          const dh = npcDh;
          const dw = (sheet.cellW / sheet.cellH) * dh;
          npcTag = { name: ownerNpc.name, x: nx, y: ny - dh + bob };
          queue.push({
            sortY: config.npcSpot.y,
            draw: () => {
              ctx.fillStyle = 'rgba(18, 14, 22, 0.34)';
              ctx.beginPath();
              ctx.ellipse(nx, ny - 2, shadowRx, shadowRy, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.drawImage(
                sheet.canvas,
                0,
                0,
                sheet.cellW,
                sheet.cellH,
                Math.round(nx - dw / 2),
                Math.round(ny - dh + bob),
                Math.round(dw),
                Math.round(dh)
              );
            },
          });
        }

        // 2c. Pre-baked Silhouette-Masked 2.5D Prop, Archway & 360° Pass-Through Door Layers!
        const bakedList = bakedOccludersRef.current;
        for (let bi = 0; bi < bakedList.length; bi++) {
          const baked = bakedList[bi];
          const { occ, canvas: occCanvas, sx, sy } = baked;
          if (!occCanvas.width || !occCanvas.height) continue;

          queue.push({
            sortY: occ.sortY,
            draw: () => {
              if (occ.isDoor) {
                // 360° pass-through door: fade translucent whenever MC or NPC overlaps from ANY direction
                const mcOverlap =
                  p.x + mcVisHalfW > occ.x &&
                  p.x - mcVisHalfW < occ.x + occ.w &&
                  p.y > occ.y &&
                  p.y - mcHNorm < occ.y + occ.h;
                const npcOverlap =
                  Boolean(ownerNpc) &&
                  config.npcSpot.x + npcVisHalfW > occ.x &&
                  config.npcSpot.x - npcVisHalfW < occ.x + occ.w &&
                  config.npcSpot.y > occ.y &&
                  config.npcSpot.y - npcHNorm < occ.y + occ.h;

                const targetAlpha = mcOverlap || npcOverlap ? 0.36 : 1;
                const cur = occAlphaRef.current[bi] ?? 1;
                const next = cur + (targetAlpha - cur) * Math.min(1, dt * 12);
                occAlphaRef.current[bi] = next;

                if (!mcOverlap && !npcOverlap && next > 0.99) return;
                ctx.save();
                ctx.globalAlpha = next;
                ctx.drawImage(occCanvas, sx, sy);
                ctx.restore();
                return;
              }

              const mcBehind =
                p.y < occ.sortY &&
                p.x + mcVisHalfW > occ.x &&
                p.x - mcVisHalfW < occ.x + occ.w &&
                p.y > occ.y;
              const npcBehind =
                Boolean(ownerNpc) &&
                config.npcSpot.y < occ.sortY &&
                config.npcSpot.x + npcVisHalfW > occ.x &&
                config.npcSpot.x - npcVisHalfW < occ.x + occ.w &&
                config.npcSpot.y > occ.y;

              if (!mcBehind && !npcBehind) return;

              ctx.save();
              if (occ.isArch && mcBehind) {
                ctx.globalAlpha = 0.50;
              }
              ctx.drawImage(occCanvas, sx, sy);
              ctx.restore();
            },
          });
        }

        queue.sort((a, b) => a.sortY - b.sortY);
        for (const item of queue) item.draw();

        // PASS 2.5: Crisp NPC name badge floating cleanly above hair/crown & tall props
        if (npcTag) {
          ctx.save();
          ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
          ctx.textAlign = 'center';
          const tw = ctx.measureText(npcTag.name).width;
          ctx.fillStyle = 'rgba(22, 22, 26, 0.86)';
          ctx.beginPath();
          ctx.roundRect(npcTag.x - tw / 2 - 6, npcTag.y - 26, tw + 12, 16, 4);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.fillText(npcTag.name, npcTag.x, npcTag.y - 14.5);
          ctx.textAlign = 'left';
          ctx.restore();
        }

        // PASS 3: Optional visual barrier & 2.5D depth overlay (toggleable via header button)
        if (showBarriers) {
          const wa = config.walkArea;
          ctx.save();
          // Walkable room boundary
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(
            wa.xMin * CANVAS_W,
            wa.yMin * CANVAS_H,
            (wa.xMax - wa.xMin) * CANVAS_W,
            (wa.yMax - wa.yMin) * CANVAS_H
          );
          ctx.setLineDash([]);

          // Shape-matched colliders (rect, ellipse, poly)
          for (const c of config.colliders) {
            const fill =
              c.kind === 'wall'
                ? 'rgba(245, 158, 11, 0.30)'
                : c.kind === 'door'
                  ? 'rgba(168, 85, 247, 0.32)'
                  : 'rgba(239, 68, 68, 0.28)';
            const stroke =
              c.kind === 'wall' ? '#f59e0b' : c.kind === 'door' ? '#c084fc' : '#f87171';
            ctx.fillStyle = fill;
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.5;
            if (c.shape === 'poly' && c.points && c.points.length >= 3) {
              ctx.beginPath();
              c.points.forEach(([px, py], i) => {
                if (i === 0) ctx.moveTo(px * CANVAS_W, py * CANVAS_H);
                else ctx.lineTo(px * CANVAS_W, py * CANVAS_H);
              });
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else if (c.shape === 'ellipse') {
              const bx = (c.x ?? 0) * CANVAS_W;
              const by = (c.y ?? 0) * CANVAS_H;
              const bw = (c.w ?? 0) * CANVAS_W;
              const bh = (c.h ?? 0) * CANVAS_H;
              ctx.beginPath();
              ctx.ellipse(bx + bw / 2, by + bh / 2, bw / 2, bh / 2, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else {
              const bx = (c.x ?? 0) * CANVAS_W;
              const by = (c.y ?? 0) * CANVAS_H;
              const bw = (c.w ?? 0) * CANVAS_W;
              const bh = (c.h ?? 0) * CANVAS_H;
              ctx.fillRect(bx, by, bw, bh);
              ctx.strokeRect(bx, by, bw, bh);
            }
          }

          // Real baked 2.5D occluder silhouette masks + Y-sort split lines / pass-through door outlines
          for (const baked of bakedOccludersRef.current) {
            if (baked.maskCanvas) {
              ctx.drawImage(baked.maskCanvas, baked.sx, baked.sy);
            }
            if (baked.occ.isDoor) {
              ctx.save();
              ctx.strokeStyle = 'rgba(52, 211, 153, 0.95)';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 4]);
              ctx.strokeRect(
                baked.occ.x * CANVAS_W,
                baked.occ.y * CANVAS_H,
                baked.occ.w * CANVAS_W,
                baked.occ.h * CANVAS_H
              );
              ctx.restore();
            } else {
              const ly = baked.occ.sortY * CANVAS_H;
              ctx.strokeStyle = baked.occ.isArch
                ? 'rgba(192, 132, 252, 0.95)'
                : 'rgba(56, 189, 248, 0.95)';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(baked.occ.x * CANVAS_W, ly);
              ctx.lineTo((baked.occ.x + baked.occ.w) * CANVAS_W, ly);
              ctx.stroke();
            }
          }

          // Open exit opening
          ctx.fillStyle = 'rgba(16, 185, 129, 0.34)';
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2;
          ctx.fillRect(
            ez.xMin * CANVAS_W,
            ez.yMin * CANVAS_H,
            (ez.xMax - ez.xMin) * CANVAS_W,
            (ez.yMax - ez.yMin) * CANVAS_H
          );
          ctx.strokeRect(
            ez.xMin * CANVAS_W,
            ez.yMin * CANVAS_H,
            (ez.xMax - ez.xMin) * CANVAS_W,
            (ez.yMax - ez.yMin) * CANVAS_H
          );

          // Player boot hitbox
          ctx.fillStyle = 'rgba(34, 211, 238, 0.55)';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.fillRect(
            (p.x - PLAYER_HALF_W) * CANVAS_W,
            (p.y - PLAYER_HALF_H) * CANVAS_H,
            PLAYER_HALF_W * 2 * CANVAS_W,
            PLAYER_HALF_H * 2 * CANVAS_H
          );
          ctx.strokeRect(
            (p.x - PLAYER_HALF_W) * CANVAS_W,
            (p.y - PLAYER_HALF_H) * CANVAS_H,
            PLAYER_HALF_W * 2 * CANVAS_W,
            PLAYER_HALF_H * 2 * CANVAS_H
          );
          ctx.restore();
        }

        // PASS 4: Clean pulsing doorway exit pill placed below the doormat (never covers WELCOME text!)
        const matPulse = 0.72 + Math.sin(elapsed * 3.5) * 0.16;
        ctx.save();
        ctx.fillStyle = `rgba(255, 232, 165, ${matPulse.toFixed(3)})`;
        ctx.strokeStyle = 'rgba(28, 20, 14, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(CANVAS_W * ez.matX, CANVAS_H * ez.matY, CANVAS_W * ez.matW, 19, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(28, 20, 14, 0.92)';
        ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↓ Pintu Keluar', CANVAS_W * (ez.matX + ez.matW / 2), CANVAS_H * ez.matY + 13);
        ctx.textAlign = 'left';
        ctx.restore();

        // PASS 5: Time-of-Day Interior Lighting synced with the Village!
        if (timeOfDay === 'morning') {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const mg = ctx.createLinearGradient(0, 0, CANVAS_W * 0.7, CANVAS_H * 0.8);
          mg.addColorStop(0, 'rgba(255, 232, 176, 0.20)');
          mg.addColorStop(1, 'rgba(255, 232, 176, 0)');
          ctx.fillStyle = mg;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.restore();
        } else if (timeOfDay === 'sunset') {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = 'rgba(232, 162, 128, 0.20)';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.restore();
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const wg = ctx.createRadialGradient(
            CANVAS_W * 0.5,
            CANVAS_H * 0.5,
            40,
            CANVAS_W * 0.5,
            CANVAS_H * 0.5,
            380
          );
          wg.addColorStop(0, 'rgba(255, 198, 118, 0.22)');
          wg.addColorStop(1, 'rgba(255, 140, 62, 0)');
          ctx.fillStyle = wg;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.restore();
        } else if (timeOfDay === 'night') {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = 'rgba(72, 84, 138, 0.44)';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.restore();
          const fl = 0.92 + Math.sin(elapsed * 6.5) * 0.08;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const ng = ctx.createRadialGradient(
            CANVAS_W * 0.5,
            CANVAS_H * 0.48,
            28,
            CANVAS_W * 0.5,
            CANVAS_H * 0.48,
            340 * fl
          );
          ng.addColorStop(0, 'rgba(255, 214, 132, 0.40)');
          ng.addColorStop(0.55, 'rgba(255, 166, 72, 0.14)');
          ng.addColorStop(1, 'rgba(255, 140, 52, 0)');
          ctx.fillStyle = ng;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [config, ownerNpc, showBarriers, timeOfDay, triggerExit]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ez = config.exitZone;
    const clickedExitPill =
      nx >= ez.matX && nx <= ez.matX + ez.matW && ny >= ez.matY && ny <= ez.matY + 0.05;
    stuckTimeRef.current = 0;
    if (clickedExitPill) {
      targetRef.current = {
        x: (ez.xMin + ez.xMax) / 2,
        y: Math.min(config.walkArea.yMax - PLAYER_HALF_H, ez.yMin + 0.015),
        exitOnArrive: true,
      };
      return;
    }
    targetRef.current = {
      x: Math.max(config.walkArea.xMin + PLAYER_HALF_W, Math.min(config.walkArea.xMax - PLAYER_HALF_W, nx)),
      y: Math.max(config.walkArea.yMin + PLAYER_HALF_H, Math.min(config.walkArea.yMax - PLAYER_HALF_H, ny)),
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Interior ${placement.label}`}
      onClick={triggerExit}
    >
      <div
        className="w-full max-w-5xl overflow-hidden rounded-2xl border border-[#2f2f35] bg-[#161618] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272c] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
              <DoorOpen className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-white">{placement.label}</h3>
                {SHARED_TEMPLATE_IDS.has(placement.id) && (
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                    Template Interior Bersama
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-zinc-400">
                {placement.ownerOrRole} · WASD / Panah atau klik lantai · Props 2.5D &amp; barrier aktif
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBarriers((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showBarriers
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-[#323238] bg-[#202024] text-zinc-200 hover:border-zinc-400 hover:text-white'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              {showBarriers ? 'Sembunyikan Barrier' : 'Cek Barrier'}
            </button>
            {onInspectInteriorAsset && (
              <button
                type="button"
                onClick={() => onInspectInteriorAsset(interiorSprite)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#323238] bg-[#202024] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-400 hover:text-white cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Lihat Aset
              </button>
            )}
            <button
              type="button"
              onClick={triggerExit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#161618] transition-colors hover:bg-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Keluar (Esc)
            </button>
          </div>
        </div>

        {/* Playable 16:9 Interior Canvas */}
        <div className="relative bg-[#111113]">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onClick={handleCanvasClick}
            className="block h-auto w-full cursor-pointer pixelated"
          />
          {!roomLoaded && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#121016]/85 text-xs font-medium text-zinc-300">
              Memuat interior...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
