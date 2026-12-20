export type KeyMode = 'magenta' | 'black' | 'none';

export interface SpriteBox {
  x: number;
  y: number;
  w: number;
  h: number;
  rowY0: number;
  rowY1: number;
}

/**
 * Chroma-keys flat #FF00FF magenta AND lighter pastel-pink cell backgrounds
 * (found on some monster sheets like Goblin Hexer / Bone Archmage / Thornwolf / Harpy)
 * into clean transparency with soft edge despill.
 */
export function keyMagentaToCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imageData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];

    const dist = Math.hypot(r - 255, g, b - 255);
    // Light pink cell wash detection: high R & B, close R/B, noticeably lower G
    const pinkDominance = Math.min(r, b) - g;
    const isLightPinkBg = r > 195 && b > 195 && Math.abs(r - b) < 42 && pinkDominance > 68;

    if (dist < 108 || (isLightPinkBg && pinkDominance > 88)) {
      d[i + 3] = 0;
    } else if (dist < 172 || isLightPinkBg) {
      const fDist = dist < 172 ? (dist - 108) / 64 : 1;
      const fPink = isLightPinkBg ? Math.max(0, Math.min(1, 1 - (pinkDominance - 68) / 22)) : 1;
      const f = Math.min(fDist, fPink);
      d[i + 3] = Math.round(d[i + 3] * f);
      if (r > g + 22 && b > g + 22) {
        d[i] = Math.min(r, Math.round(r * f + g * (1 - f)));
        d[i + 2] = Math.min(b, Math.round(b * f + g * (1 - f)));
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Converts a pure #000000 black additive VFX sheet into a transparent alpha PNG canvas
 * using un-premultiplied luminance extraction to eliminate dark boxes & JPEG 4:2:0 noise.
 */
export function keyBlackToAlphaCanvas(
  img: HTMLImageElement,
  noiseFloor = 14
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imageData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const maxC = Math.max(r, g, b);

    if (maxC <= noiseFloor) {
      d[i + 3] = 0;
      continue;
    }

    const alphaNorm = Math.min(1, (maxC - noiseFloor) / (255 - noiseFloor));
    const safeAlpha = Math.max(0.05, alphaNorm);
    d[i] = Math.min(255, Math.round(r / safeAlpha));
    d[i + 1] = Math.min(255, Math.round(g / safeAlpha));
    d[i + 2] = Math.min(255, Math.round(b / safeAlpha));
    d[i + 3] = Math.min(255, Math.round(alphaNorm * 255));
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Removes uniform thin drawn divider lines (e.g. Slime sheets with visible grid borders)
 * by clearing a small band around exact grid boundaries on a cloned canvas.
 */
export function eraseGridLines(
  source: HTMLCanvasElement,
  cols: number,
  rows: number,
  lineHalfWidth = 2
): HTMLCanvasElement {
  if (lineHalfWidth <= 0) return source;
  const clone = document.createElement('canvas');
  clone.width = source.width;
  clone.height = source.height;
  const ctx = clone.getContext('2d', { willReadFrequently: true });
  if (!ctx) return source;
  ctx.drawImage(source, 0, 0);

  const cellW = clone.width / cols;
  const cellH = clone.height / rows;

  for (let c = 1; c < cols; c++) {
    ctx.clearRect(Math.round(c * cellW) - lineHalfWidth, 0, lineHalfWidth * 2 + 1, clone.height);
  }
  for (let r = 1; r < rows; r++) {
    ctx.clearRect(0, Math.round(r * cellH) - lineHalfWidth, clone.width, lineHalfWidth * 2 + 1);
  }
  // Also trim outer sheet 1-2px border if drawn
  ctx.clearRect(0, 0, clone.width, Math.min(2, lineHalfWidth));
  ctx.clearRect(0, clone.height - Math.min(2, lineHalfWidth), clone.width, Math.min(2, lineHalfWidth));
  ctx.clearRect(0, 0, Math.min(2, lineHalfWidth), clone.height);
  ctx.clearRect(clone.width - Math.min(2, lineHalfWidth), 0, Math.min(2, lineHalfWidth), clone.height);

  return clone;
}

function mergeRanges(ranges: [number, number][], maxGap: number): [number, number][] {
  if (ranges.length <= 1) return ranges;
  const merged: [number, number][] = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const last = merged[merged.length - 1];
    const curr = ranges[i];
    if (curr[0] - last[1] <= maxGap) {
      last[1] = Math.max(last[1], curr[1]);
    } else {
      merged.push([curr[0], curr[1]]);
    }
  }
  return merged;
}

export interface AutoDetectOptions {
  /** Expected number of horizontal rows (enables valley-based row cutting so touching wingtips never merge rows) */
  expectedRows?: number;
  /** Expected max columns in a regular row (used only to split wide touching frames at deep vertical valleys) */
  expectedCols?: number;
  /** 0-indexed row numbers that legitimately contain wide multi-cell animations (e.g. horizontal beams) and must NOT be split */
  preserveWideRows?: number[];
  /** Minimum horizontal gap in px before splitting two adjacent sprites in the same row */
  colGapMerge?: number;
  /** Minimum vertical gap in px before splitting two rows when expectedRows is omitted */
  rowGapMerge?: number;
  /** Alpha cutoff for considering a pixel part of a sprite */
  alphaThreshold?: number;
}

/**
 * Splits a sprite sheet into exact horizontal row bands by finding the lowest
 * pixel-density valleys near each expected row boundary (preferring pure 0-pixel
 * gaps closest to the expected cut line). Prevents 1–3px gaps or touching wingtips
 * (e.g. Boss Vharnox, Fire/Earth ultimates) from collapsing multiple rows into one.
 */
function computeValleyRowBands(
  rowCounts: Int32Array,
  height: number,
  expectedRows: number
): [number, number][] {
  const cellH = height / expectedRows;
  const searchWindow = Math.max(12, Math.floor(cellH * 0.28));
  const cuts: number[] = [0];

  for (let k = 1; k < expectedRows; k++) {
    const center = Math.round(k * cellH);
    const lo = Math.max(cuts[cuts.length - 1] + 12, center - searchWindow);
    const hi = Math.min(height - 12, center + searchWindow);

    let bestY = center;
    let bestCount = Infinity;
    let bestDist = Infinity;

    for (let y = lo; y <= hi; y++) {
      const count = rowCounts[y];
      const dist = Math.abs(y - center);
      if (count < bestCount || (count === bestCount && dist < bestDist)) {
        bestCount = count;
        bestDist = dist;
        bestY = y;
      }
    }
    cuts.push(bestY);
  }
  cuts.push(height - 1);

  const bands: [number, number][] = [];
  for (let r = 0; r < expectedRows; r++) {
    const y0 = r === 0 ? 0 : cuts[r] + 1;
    const y1 = r === expectedRows - 1 ? height - 1 : cuts[r + 1];
    if (y1 > y0) {
      bands.push([y0, y1]);
    }
  }
  return bands;
}

/**
 * Splits a wide horizontal band of touching frames (e.g. 2–4 explosions/dragons
 * whose pixels barely kiss horizontally) at deep local pixel-density valleys
 * or near regular cell spacing when expectedCols is provided.
 */
function splitWideBandByValleys(
  band: [number, number],
  colCounts: Int32Array,
  targetCellW: number,
  rowHeight: number
): [number, number][] {
  const [start, end] = band;
  const width = end - start + 1;
  if (width <= targetCellW * 1.48) return [band];

  // Estimate how many sprites live in this wide band
  const pieceCount = Math.max(2, Math.round(width / targetCellW));
  const step = width / pieceCount;
  const win = Math.max(10, Math.floor(step * 0.25));
  const cuts: number[] = [];

  // Only accept cuts that sit in a meaningful valley (avoid slicing solid beams or centered sprites)
  for (let p = 1; p < pieceCount; p++) {
    const center = Math.round(start + p * step);
    const lo = Math.max((cuts.length > 0 ? cuts[cuts.length - 1] : start) + 20, center - win);
    const hi = Math.min(end - 20, center + win);
    if (hi <= lo) continue;

    let bestX = center;
    let bestVal = Infinity;
    let bestDist = Infinity;
    for (let x = lo; x <= hi; x++) {
      const val = colCounts[x];
      const dist = Math.abs(x - center);
      if (val < bestVal || (val === bestVal && dist < bestDist)) {
        bestVal = val;
        bestDist = dist;
        bestX = x;
      }
    }

    // Check local peak density around the cut to make sure it's a real dip or edge-touch
    if (bestVal <= rowHeight * 0.48) {
      cuts.push(bestX);
    }
  }

  if (cuts.length === 0) return [band];

  const pieces: [number, number][] = [];
  let prev = start;
  for (const c of cuts) {
    if (c - prev >= 12) pieces.push([prev, c - 1]);
    prev = c + 1;
  }
  if (end - prev >= 12) pieces.push([prev, end]);
  return pieces.length > 0 ? pieces : [band];
}

/**
 * Automatically detects exact, unclipped sprite bounding boxes row-by-row from
 * a chroma-keyed canvas using valley-aware horizontal & vertical alpha projections.
 */
export function detectSpriteRows(
  source: HTMLCanvasElement,
  options: AutoDetectOptions = {}
): SpriteBox[][] {
  const ctx = source.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const W = source.width;
  const H = source.height;
  const data = ctx.getImageData(0, 0, W, H).data;

  const alphaThreshold = options.alphaThreshold ?? 40;
  const rowGapMerge = options.rowGapMerge ?? 2;
  const colGapMerge = options.colGapMerge ?? 4;
  const minRowPixels = Math.max(2, Math.floor(W * 0.002));
  const preserveWide = new Set(options.preserveWideRows ?? []);

  // 1. Horizontal projection (opaque pixel count per scanline)
  const rowCounts = new Int32Array(H);
  for (let y = 0; y < H; y++) {
    let count = 0;
    const rowOffset = y * W * 4;
    for (let x = 0; x < W; x++) {
      if (data[rowOffset + x * 4 + 3] > alphaThreshold) {
        count++;
      }
    }
    rowCounts[y] = count;
  }

  // Always prefer valley-based row bands when expectedRows is known
  let rowBands: [number, number][];
  if (options.expectedRows && options.expectedRows >= 2) {
    rowBands = computeValleyRowBands(rowCounts, H, options.expectedRows);
  } else {
    let rawRowBands: [number, number][] = [];
    let inBand = false;
    let bandStart = 0;
    for (let y = 0; y < H; y++) {
      if (rowCounts[y] >= minRowPixels && !inBand) {
        inBand = true;
        bandStart = y;
      } else if (rowCounts[y] < minRowPixels && inBand) {
        inBand = false;
        rawRowBands.push([bandStart, y - 1]);
      }
    }
    if (inBand) rawRowBands.push([bandStart, H - 1]);
    rawRowBands = rawRowBands.filter(([y0, y1]) => y1 - y0 >= 5);
    rowBands = mergeRanges(rawRowBands, rowGapMerge);
  }

  // 2. Vertical projection inside each detected row band
  const detectedRows: SpriteBox[][] = [];
  const targetCellW =
    options.expectedCols && options.expectedCols >= 2 ? W / options.expectedCols : 0;

  for (let rowIdx = 0; rowIdx < rowBands.length; rowIdx++) {
    const [ry0, ry1] = rowBands[rowIdx];
    const colCounts = new Int32Array(W);
    for (let x = 0; x < W; x++) {
      let count = 0;
      for (let y = ry0; y <= ry1; y++) {
        if (data[(y * W + x) * 4 + 3] > alphaThreshold) {
          count++;
        }
      }
      colCounts[x] = count;
    }

    let rawColBands: [number, number][] = [];
    let cIn = false;
    let cStart = 0;
    for (let x = 0; x < W; x++) {
      if (colCounts[x] > 0 && !cIn) {
        cIn = true;
        cStart = x;
      } else if (colCounts[x] === 0 && cIn) {
        cIn = false;
        rawColBands.push([cStart, x - 1]);
      }
    }
    if (cIn) rawColBands.push([cStart, W - 1]);

    // Merge tiny internal gaps (detached sparkles, embers, floating books)
    const mergedBands = mergeRanges(rawColBands, colGapMerge);

    // Optionally split wide touching bands at deep valleys (skip designated wide beam rows)
    const finalBands: [number, number][] = [];
    const allowWideSplit = targetCellW > 0 && !preserveWide.has(rowIdx);
    const bandHeight = Math.max(1, ry1 - ry0 + 1);

    for (const band of mergedBands) {
      if (allowWideSplit && band[1] - band[0] + 1 > targetCellW * 1.48) {
        finalBands.push(...splitWideBandByValleys(band, colCounts, targetCellW, bandHeight));
      } else {
        finalBands.push(band);
      }
    }

    const boxes: SpriteBox[] = [];
    for (const [cx0, cx1] of finalBands) {
      const bw = cx1 - cx0 + 1;
      if (bw < 8) continue;

      let minY = ry1;
      let maxY = ry0;
      let opaquePixels = 0;

      for (let y = ry0; y <= ry1; y++) {
        const rowOffset = y * W * 4;
        for (let x = cx0; x <= cx1; x++) {
          if (data[rowOffset + x * 4 + 3] > alphaThreshold) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            opaquePixels++;
          }
        }
      }

      const bh = maxY - minY + 1;
      if (bh < 8 || opaquePixels < 18) continue;

      boxes.push({
        x: cx0,
        y: minY,
        w: bw,
        h: bh,
        rowY0: minY,
        rowY1: maxY,
      });
    }

    // Standardize baseline across the row band using the row's real content bounds
    if (boxes.length > 0) {
      let rowMinY = boxes[0].y;
      let rowMaxY = boxes[0].y + boxes[0].h - 1;
      for (const b of boxes) {
        if (b.y < rowMinY) rowMinY = b.y;
        if (b.y + b.h - 1 > rowMaxY) rowMaxY = b.y + b.h - 1;
      }
      for (const b of boxes) {
        b.rowY0 = rowMinY;
        b.rowY1 = rowMaxY;
      }
    }

    detectedRows.push(boxes);
  }

  return detectedRows;
}

/**
 * Detects whether a sliced cell in a keyed canvas has meaningful visible pixels.
 */
export function isCellNonEmpty(
  source: HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  trimPx: number
): boolean {
  const ctx = source.getContext('2d', { willReadFrequently: true });
  if (!ctx) return true;

  const rx = Math.max(0, Math.floor(sx + trimPx));
  const ry = Math.max(0, Math.floor(sy + trimPx));
  const rw = Math.max(1, Math.floor(sw - trimPx * 2));
  const rh = Math.max(1, Math.floor(sh - trimPx * 2));
  if (rx >= source.width || ry >= source.height) return false;

  const data = ctx.getImageData(
    rx,
    ry,
    Math.min(rw, source.width - rx),
    Math.min(rh, source.height - ry)
  ).data;

  let opaqueCount = 0;
  const totalSamples = Math.max(1, Math.floor(data.length / 16));
  const threshold = Math.max(3, Math.floor(totalSamples * 0.008));

  for (let i = 3; i < data.length; i += 16) {
    if (data[i] > 42) {
      opaqueCount++;
      if (opaqueCount >= threshold) return true;
    }
  }
  return false;
}

/**
 * Exports a black-background VFX image as a lossless transparent alpha PNG download.
 */
export function downloadKeyedVfxPng(
  src: string,
  filename: string,
  noiseFloor = 14
): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = keyBlackToAlphaCanvas(img, noiseFloor);
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to encode PNG blob.'));
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename.replace(/\.(jpg|jpeg|webp)$/i, '') + '_alpha.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          resolve();
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load source image.'));
    img.src = src;
  });
}
