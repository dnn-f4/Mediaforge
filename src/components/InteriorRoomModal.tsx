import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DoorOpen, ExternalLink, Shield, X } from 'lucide-react';
import type { GeneratedSprite } from '../data/assets';
import {
  DEFAULT_INTERIOR_CONFIG,
  INTERIOR_LAYOUTS,
  type InteriorCollider,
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

const CANVAS_W = 960;
const CANVAS_H = 540;
const MC_WALK_SRC = '/src/assets/images/p1_mc_female_walk_4x4_clean.png';

// Compact boot-level collision hitbox (normalized to 16:9 canvas)
const PLAYER_HALF_W = 0.012;
const PLAYER_HALF_H = 0.010;
const NPC_HALF_W = 0.016;
const NPC_HALF_H = 0.012;

const OWNER_NPC_BY_BUILDING: Record<string, { name: string; src: string }> = {
  shop_bakery: { name: 'Mira', src: '/src/assets/images/p1_npc_mira_walk_4x4_1797757813916.jpg' },
  house_mira: { name: 'Mira', src: '/src/assets/images/p1_npc_mira_walk_4x4_1797757813916.jpg' },
  shop_apothecary: { name: 'Elara', src: '/src/assets/images/p1_npc_elara_walk_4x4_1797758038001.jpg' },
  house_elara: { name: 'Elara', src: '/src/assets/images/p1_npc_elara_walk_4x4_1797758038001.jpg' },
  house_darius: { name: 'Darius', src: '/src/assets/images/p1_npc_darius_walk_4x4_1797758036537.jpg' },
  guild: { name: 'Aldric', src: '/src/assets/images/p1_npc_aldric_guildmaster_walk_4x4_1797870677548.jpg' },
  house_rowan: { name: 'Rowan', src: '/src/assets/images/p1_npc_rowan_walk_4x4_1797758041504.jpg' },
  house_kael: { name: 'Kael', src: '/src/assets/images/p1_npc_kael_walk_4x4_1797758034164.jpg' },
  house_lyra: { name: 'Lyra', src: '/src/assets/images/p1_npc_lyra_walk_4x4_1797736639931.jpg' },
  house_sera: { name: 'Sera', src: '/src/assets/images/p1_npc_sera_walk_4x4_1797757816227.jpg' },
};

const SHARED_TEMPLATE_IDS = new Set([
  'house_lyra',
  'house_rowan',
  'house_rhea',
  'house_mira',
  'house_elara',
  'house_fiora',
  'house_sera',
  'house_kael',
]);

function isMagentaBg(r: number, g: number, b: number): boolean {
  return r >= 188 && b >= 188 && g <= 85 && Math.abs(r - b) <= 56;
}

/** Builds a clean room canvas, optionally flood-filling away outer #FF00FF backdrop margins */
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
    if (isMagentaBg(d[o], d[o + 1], d[o + 2])) {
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
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] <= 20) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    if (
      isMagentaBg(r, g, b) ||
      (r >= 150 && b >= 150 && g <= 115 && r > g + 55 && b > g + 55 && Math.abs(r - b) <= 64)
    ) {
      d[i + 3] = 0;
    }
  }
  ctx.putImageData(data, 0, 0);
  return {
    canvas: c,
    cellW: w / 4,
    cellH: h / 4,
  };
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
      ? '/assets/audio/community_cc0/Farming_World_SFX/door_open_wood.wav'
      : '/assets/audio/community_cc0/Farming_World_SFX/door_close_wood.wav';
  const audio = new Audio(url);
  audio.volume = 0.45;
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

  // Load interior background image (with magenta cleanup if needed) + MC & optional owner NPC walk sheets
  useEffect(() => {
    let cancelled = false;
    setRoomLoaded(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      if (roomCanvasRef.current) {
        roomCanvasRef.current.width = 0;
        roomCanvasRef.current.height = 0;
      }
      roomCanvasRef.current = buildRoomCanvas(img, Boolean(config.stripMagenta));
      setRoomLoaded(true);
    };
    img.src = interiorSprite.src;

    const mcImg = new Image();
    mcImg.crossOrigin = 'anonymous';
    mcImg.onload = () => {
      if (cancelled) return;
      if (mcSheetRef.current) {
        mcSheetRef.current.canvas.width = 0;
        mcSheetRef.current.canvas.height = 0;
      }
      mcSheetRef.current = buildKeyedWalkSheet(mcImg);
    };
    mcImg.src = MC_WALK_SRC;

    npcSheetRef.current = null;
    if (ownerNpc) {
      const nImg = new Image();
      nImg.crossOrigin = 'anonymous';
      nImg.onload = () => {
        if (cancelled) return;
        if (npcSheetRef.current) {
          npcSheetRef.current.canvas.width = 0;
          npcSheetRef.current.canvas.height = 0;
        }
        npcSheetRef.current = buildKeyedWalkSheet(nImg);
      };
      nImg.src = ownerNpc.src;
    }

    return () => {
      cancelled = true;
      if (roomCanvasRef.current) {
        roomCanvasRef.current.width = 0;
        roomCanvasRef.current.height = 0;
        roomCanvasRef.current = null;
      }
      if (mcSheetRef.current) {
        mcSheetRef.current.canvas.width = 0;
        mcSheetRef.current.canvas.height = 0;
        mcSheetRef.current = null;
      }
      if (npcSheetRef.current) {
        npcSheetRef.current.canvas.width = 0;
        npcSheetRef.current.canvas.height = 0;
        npcSheetRef.current = null;
      }
    };
  }, [interiorSprite.src, ownerNpc, config.stripMagenta]);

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

          // Auto-exit ONLY when walking down strictly through the open doorway slot!
          if (vy > 0.35 && p.x >= ez.xMin && p.x <= ez.xMax && p.y >= ez.yMin) {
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
            if (wantExit || (p.x >= ez.xMin && p.x <= ez.xMax && p.y >= ez.yMin)) {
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

        // 2a. Player MC
        const mx = CANVAS_W * p.x;
        const my = CANVAS_H * p.y;
        queue.push({
          sortY: p.y,
          draw: () => {
            // Soft grounded contact shadow under boots
            ctx.fillStyle = 'rgba(18, 14, 22, 0.36)';
            ctx.beginPath();
            ctx.ellipse(mx, my - 2, 16, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            const sheet = mcSheetRef.current;
            if (sheet) {
              const dh = 66;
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
              ctx.arc(mx, my - 24, 14, 0, Math.PI * 2);
              ctx.fill();
            }
          },
        });

        // 2b. Optional Owner NPC
        if (ownerNpc && npcSheetRef.current) {
          const nx = CANVAS_W * config.npcSpot.x;
          const ny = CANVAS_H * config.npcSpot.y;
          const bob = Math.sin(elapsed * 2.2) * 1.4;
          const sheet = npcSheetRef.current;
          queue.push({
            sortY: config.npcSpot.y,
            draw: () => {
              ctx.fillStyle = 'rgba(18, 14, 22, 0.34)';
              ctx.beginPath();
              ctx.ellipse(nx, ny - 2, 16, 6, 0, 0, Math.PI * 2);
              ctx.fill();
              const dh = 62;
              const dw = (sheet.cellW / sheet.cellH) * dh;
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
              ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
              ctx.textAlign = 'center';
              const tw = ctx.measureText(ownerNpc.name).width;
              ctx.fillStyle = 'rgba(22, 22, 26, 0.78)';
              ctx.beginPath();
              ctx.roundRect(nx - tw / 2 - 6, ny - dh - 17 + bob, tw + 12, 15, 4);
              ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.fillText(ownerNpc.name, nx, ny - dh - 6 + bob);
              ctx.textAlign = 'left';
            },
          });
        }

        // 2c. Separated 2.5D Prop & Archway Foreground Slices!
        // Only draws the exact cropped prop slice in front of characters standing behind `sortY`.
        if (roomCanvas) {
          for (const occ of config.occluders) {
            queue.push({
              sortY: occ.sortY,
              draw: () => {
                const mcBehind =
                  p.y < occ.sortY &&
                  p.x + PLAYER_HALF_W * 2.2 > occ.x &&
                  p.x - PLAYER_HALF_W * 2.2 < occ.x + occ.w &&
                  p.y > occ.y - 0.08;
                const npcBehind =
                  Boolean(ownerNpc) &&
                  config.npcSpot.y < occ.sortY &&
                  config.npcSpot.x + 0.04 > occ.x &&
                  config.npcSpot.x - 0.04 < occ.x + occ.w &&
                  config.npcSpot.y > occ.y - 0.08;

                // Fast-path: no character is behind this prop, base room art already shows it seamlessly
                if (!mcBehind && !npcBehind) return;

                const sx = Math.round(occ.x * CANVAS_W);
                const sy = Math.round(occ.y * CANVAS_H);
                const sw = Math.round(occ.w * CANVAS_W);
                const sh = Math.round(occ.h * CANVAS_H);

                ctx.save();
                if (occ.isArch && mcBehind) {
                  // Smooth cutaway transparency so player remains crisp behind a door leaf
                  ctx.globalAlpha = 0.56;
                }
                ctx.drawImage(roomCanvas, sx, sy, sw, sh, sx, sy, sw, sh);
                ctx.restore();
              },
            });
          }
        }

        queue.sort((a, b) => a.sortY - b.sortY);
        for (const item of queue) item.draw();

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

          // 2.5D Y-sort split lines
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
          ctx.lineWidth = 1.5;
          for (const occ of config.occluders) {
            const ly = occ.sortY * CANVAS_H;
            ctx.beginPath();
            ctx.moveTo(occ.x * CANVAS_W, ly);
            ctx.lineTo((occ.x + occ.w) * CANVAS_W, ly);
            ctx.stroke();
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
    const cb = ez.clickBox;
    const clickedExitPill =
      nx >= ez.matX && nx <= ez.matX + ez.matW && ny >= ez.matY && ny <= ez.matY + 0.05;
    const clickedDoor =
      cb && nx >= cb.x && nx <= cb.x + cb.w && ny >= cb.y && ny <= cb.y + cb.h;
    stuckTimeRef.current = 0;
    if (clickedExitPill || clickedDoor) {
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
