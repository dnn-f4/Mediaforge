import { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Download,
  FlipHorizontal2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { GENERATED_SPRITES, type GeneratedSprite } from '../data/assets';

interface PropsRotationPreviewProps {
  onSelectSprite: (sprite: GeneratedSprite) => void;
}

type StudioTab = 'rotatable' | 'decor' | 'cgs';
type FloorSurface = 'checker' | 'wood' | 'stone';
type RotSheetId = 'set1' | 'set2' | 'outdoor' | 'workshop';
type DecorSheetId = 'extra' | 'extra2' | 'classic';

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface SheetCache {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  alpha: Uint8Array;
  gridBounds: Rect[][]; // [row][col] tight opaque bounds in pixel coords
}

const DIR_LABELS = ['Front', 'Right', 'Back', 'Left'] as const;

const ROTATABLE_SHEETS: Record<RotSheetId, { label: string; src: string; spriteId: string }> = {
  set1: {
    label: 'Living & Study',
    src: '/src/assets/images/p1_rotatable_furniture_set1_noshadow.png',
    spriteId: 'p1-rotatable-furniture-set1',
  },
  set2: {
    label: 'Bedroom & Kitchen',
    src: '/src/assets/images/p1_rotatable_furniture_set2_noshadow.png',
    spriteId: 'p1-rotatable-furniture-set2',
  },
  outdoor: {
    label: 'Outdoor & Garden',
    src: '/src/assets/images/p1_rotatable_outdoor_decor_v2_noshadow.png',
    spriteId: 'p1-rotatable-outdoor-decor',
  },
  workshop: {
    label: 'Workshop & Crafting',
    src: '/src/assets/images/p1_rotatable_workshop_props_v3_noshadow.png',
    spriteId: 'p1-rotatable-workshop-props',
  },
};

interface RotatableItem {
  sheet: RotSheetId;
  row: number;
  name: string;
  room: string;
  /** Maps logical [Front, Right, Back, Left] to actual column index in the generated row */
  colMap: [number, number, number, number];
}

// Visually verified column order per row so Rotate Right / Left always spins consistently
const ROTATABLE_ITEMS: RotatableItem[] = [
  { sheet: 'set1', row: 0, name: 'Burgundy Velvet Sofa', room: 'Living Room', colMap: [0, 3, 2, 1] },
  { sheet: 'set1', row: 1, name: 'Teal Reading Armchair', room: 'Living Room', colMap: [0, 3, 2, 1] },
  { sheet: 'set1', row: 2, name: 'Oak Dining Chair', room: 'Dining / Kitchen', colMap: [0, 1, 2, 3] },
  { sheet: 'set1', row: 3, name: 'Mahogany Bookshelf', room: 'Study / Bedroom', colMap: [0, 1, 2, 3] },
  { sheet: 'set2', row: 0, name: 'Oak Double Bed', room: 'Bedroom', colMap: [0, 3, 2, 1] },
  { sheet: 'set2', row: 1, name: 'Double-Door Wardrobe', room: 'Bedroom', colMap: [0, 1, 2, 3] },
  { sheet: 'set2', row: 2, name: 'Runner Dining Table', room: 'Dining Room', colMap: [0, 1, 2, 3] },
  { sheet: 'set2', row: 3, name: 'Brick Cooking Stove', room: 'Kitchen', colMap: [0, 1, 2, 3] },
  { sheet: 'outdoor', row: 0, name: 'Village Park Bench', room: 'Garden / Plaza', colMap: [0, 3, 2, 1] },
  { sheet: 'outdoor', row: 1, name: 'Oak Notice Signpost', room: 'Village Road', colMap: [0, 1, 2, 3] },
  { sheet: 'outdoor', row: 2, name: 'Flower Planter Box', room: 'Patio / Garden', colMap: [0, 1, 2, 3] },
  { sheet: 'outdoor', row: 3, name: 'Garden Mailbox', room: 'House Yard', colMap: [0, 3, 2, 1] },
  { sheet: 'workshop', row: 0, name: 'Blacksmith Forge & Anvil', room: 'Workshop', colMap: [0, 1, 2, 3] },
  { sheet: 'workshop', row: 1, name: 'Alchemy Cauldron Table', room: 'Workshop', colMap: [0, 1, 2, 3] },
  { sheet: 'workshop', row: 2, name: 'Carpenter Workbench', room: 'Workshop', colMap: [0, 1, 2, 3] },
  { sheet: 'workshop', row: 3, name: 'Mahogany Writing Desk', room: 'Study', colMap: [0, 1, 2, 3] },
];

interface DecorSheetItem {
  row: number;
  col: number;
  name: string;
  sheet: DecorSheetId;
  /** Optional explicit normalized crop box [x0, y0, x1, y1] for non-uniform sheets */
  normRect?: [number, number, number, number];
}

const DECOR_SHEET_SRCS: Record<DecorSheetId, { src: string; spriteId: string; label: string }> = {
  extra: {
    src: '/src/assets/images/p1_extra_decor_props_variety_v3_noshadow.png',
    spriteId: 'p1-extra-decor-props-variety',
    label: 'Extra Decor Set 1',
  },
  extra2: {
    src: '/src/assets/images/p1_extra_decor_props_variety_2_v2_noshadow.png',
    spriteId: 'p1-extra-decor-props-variety-2',
    label: 'Extra Decor Set 2',
  },
  classic: {
    src: '/src/assets/images/p1_living_room_kitchen_furniture_v2_noshadow.png',
    spriteId: 'p1-living-room-kitchen-furniture',
    label: 'Classic House Furniture',
  },
};

const DECOR_ITEMS: DecorSheetItem[] = [
  { sheet: 'extra', row: 0, col: 0, name: 'Stone Fireplace' },
  { sheet: 'extra', row: 0, col: 1, name: 'Persian Floor Rug' },
  { sheet: 'extra', row: 0, col: 2, name: 'Brass Floor Lamp' },
  { sheet: 'extra', row: 0, col: 3, name: 'Monstera Plant' },
  { sheet: 'extra', row: 1, col: 0, name: 'Vintage Gramophone' },
  { sheet: 'extra', row: 1, col: 1, name: 'Treasure Chest' },
  { sheet: 'extra', row: 1, col: 2, name: 'Fish Aquarium' },
  { sheet: 'extra', row: 1, col: 3, name: 'Tea Serving Cart' },
  { sheet: 'extra', row: 2, col: 0, name: 'Golden Harp' },
  { sheet: 'extra', row: 2, col: 1, name: 'Celestial Globe' },
  { sheet: 'extra', row: 2, col: 2, name: 'Purple Ottoman' },
  { sheet: 'extra', row: 2, col: 3, name: 'Royal Tapestry' },
  { sheet: 'extra', row: 3, col: 0, name: 'Stone Birdbath' },
  { sheet: 'extra', row: 3, col: 1, name: 'Rose Trellis Arch' },
  { sheet: 'extra', row: 3, col: 2, name: 'Patio Bistro Table' },
  { sheet: 'extra', row: 3, col: 3, name: 'Garden Lantern Post' },
  { sheet: 'extra2', row: 0, col: 0, name: 'Upright Piano' },
  { sheet: 'extra2', row: 0, col: 1, name: 'Brass Telescope' },
  { sheet: 'extra2', row: 0, col: 2, name: 'Armor & Weapon Rack' },
  { sheet: 'extra2', row: 0, col: 3, name: 'Wine Barrel Rack' },
  { sheet: 'extra2', row: 1, col: 0, name: 'Herb & Spice Shelf' },
  { sheet: 'extra2', row: 1, col: 1, name: 'Wicker Basket' },
  { sheet: 'extra2', row: 1, col: 2, name: 'Crystal Chandelier' },
  { sheet: 'extra2', row: 1, col: 3, name: 'Brass Wall Clock' },
  { sheet: 'extra2', row: 2, col: 0, name: 'Stone Wishing Well' },
  { sheet: 'extra2', row: 2, col: 1, name: 'Farm Hay Cart' },
  { sheet: 'extra2', row: 2, col: 2, name: 'Tulip Wheelbarrow' },
  { sheet: 'extra2', row: 2, col: 3, name: 'Picnic Blanket' },
  { sheet: 'extra2', row: 3, col: 0, name: 'Firewood Log Shelter' },
  { sheet: 'extra2', row: 3, col: 1, name: 'Stone Campfire Pit' },
  { sheet: 'extra2', row: 3, col: 2, name: 'Straw Scarecrow' },
  { sheet: 'extra2', row: 3, col: 3, name: 'Quilt Rocking Chair' },
  // Explicit regions for irregular Classic House Furniture sheet (prevents bed/island/table clipping)
  { sheet: 'classic', row: 0, col: 0, name: 'Red 2-Seat Sofa', normRect: [0.03, 0.03, 0.32, 0.24] },
  { sheet: 'classic', row: 0, col: 1, name: 'Green Armchair', normRect: [0.35, 0.03, 0.55, 0.24] },
  { sheet: 'classic', row: 0, col: 2, name: 'Coffee Tea Table', normRect: [0.57, 0.05, 0.80, 0.23] },
  { sheet: 'classic', row: 0, col: 3, name: 'Grandfather Clock', normRect: [0.82, 0.02, 0.96, 0.27] },
  { sheet: 'classic', row: 1, col: 0, name: 'Royal Canopy Bed', normRect: [0.03, 0.20, 0.36, 0.505] },
  { sheet: 'classic', row: 1, col: 1, name: 'Oak Wardrobe', normRect: [0.38, 0.23, 0.58, 0.50] },
  { sheet: 'classic', row: 1, col: 2, name: 'Vanity Mirror', normRect: [0.61, 0.23, 0.81, 0.50] },
  { sheet: 'classic', row: 1, col: 3, name: 'Brass Candelabra', normRect: [0.83, 0.27, 0.96, 0.49] },
  { sheet: 'classic', row: 2, col: 0, name: 'Wooden Icebox', normRect: [0.04, 0.49, 0.22, 0.74] },
  { sheet: 'classic', row: 2, col: 1, name: 'Kitchen Prep Island', normRect: [0.23, 0.52, 0.58, 0.76] },
  { sheet: 'classic', row: 2, col: 2, name: 'Copper Pot Rack', normRect: [0.585, 0.48, 0.735, 0.585] },
  { sheet: 'classic', row: 2, col: 3, name: '4-Seat Dining Table', normRect: [0.64, 0.545, 0.97, 0.80] },
  { sheet: 'classic', row: 3, col: 0, name: 'Stone Forge & Anvil', normRect: [0.03, 0.73, 0.30, 0.97] },
  { sheet: 'classic', row: 3, col: 1, name: 'Alchemy Cauldron', normRect: [0.29, 0.76, 0.50, 0.97] },
  { sheet: 'classic', row: 3, col: 2, name: 'Crafting Workbench', normRect: [0.50, 0.77, 0.70, 0.97] },
  { sheet: 'classic', row: 3, col: 3, name: 'Framed Painting', normRect: [0.70, 0.79, 0.84, 0.94] },
  { sheet: 'classic', row: 3, col: 3, name: 'Sakura Bonsai', normRect: [0.84, 0.79, 0.97, 0.96] },
];

interface CgPair {
  label: string;
  femaleId: string;
  maleId: string;
}

const DUAL_STORY_CGS: CgPair[] = [
  {
    label: 'Story CG #1: Awakening of Vharnox',
    femaleId: 'p1-story-cg-dragon-awakening',
    maleId: 'p1-story-cg-dragon-awakening-male',
  },
  {
    label: 'Story CG #2: Awakening Without Memories',
    femaleId: 'p1-story-cg-amnesia-awakening-female',
    maleId: 'p1-story-cg-amnesia-awakening',
  },
  {
    label: 'Story CG #4: Final Battle vs Vharnox',
    femaleId: 'p1-story-cg-final-dragon-battle',
    maleId: 'p1-story-cg-final-dragon-battle-male',
  },
];

const STANDALONE_EVENT_CGS: { label: string; subtitle: string; spriteId: string }[] = [
  {
    label: 'Story CG #3: Village Wedding at the Gazebo',
    subtitle: 'Sunset lakeside rose ceremony',
    spriteId: 'p1-story-cg-wedding-gazebo',
  },
  {
    label: 'Story CG #5: Newborn Family Scene',
    subtitle: 'Hearth-lit bedroom · Single cradle',
    spriteId: 'p1-story-cg-newborn-family',
  },
  {
    label: 'Story CG #6: Village Lantern Festival',
    subtitle: 'Night sky lanterns & fountain date',
    spriteId: 'p1-story-cg-village-lantern-festival',
  },
  {
    label: 'Event CG: Mika First Encounter',
    subtitle: 'Male MC × Mika · Crystal Grove',
    spriteId: 'p1-cg-mika-first-encounter',
  },
  {
    label: 'Family CG: Mika & Newborn Elf Baby',
    subtitle: 'Male MC × Mika · Fireplace cradle',
    spriteId: 'p1-cg-mika-newborn-family',
  },
  {
    label: 'Cinematic CG: Mika Blossom Promise',
    subtitle: 'Male MC × Mika · Close-up bokeh',
    spriteId: 'p1-cg-mika-cinematic-closeup',
  },
];

interface WeddingSlot {
  partner: string;
  role: string;
  spriteId?: string;
}

const WEDDINGS_FMC_X_MALE: WeddingSlot[] = [
  { partner: 'Kael', role: 'Dragon-Hunter Knight', spriteId: 'p1-wedding-cg-fmc-kael' },
  { partner: 'Darius', role: 'Tavern-Inn Keeper', spriteId: 'p1-wedding-cg-fmc-darius' },
  { partner: 'Rowan', role: 'Forest Ranger', spriteId: 'p1-wedding-cg-fmc-rowan' },
];

const WEDDINGS_MMC_X_FEMALE: WeddingSlot[] = [
  { partner: 'Mira', role: 'Village Baker', spriteId: 'p1-wedding-cg-mmc-mira' },
  { partner: 'Elara', role: 'Herbal Apothecary', spriteId: 'p1-wedding-cg-mmc-elara' },
  { partner: 'Sera', role: 'Guild Mage', spriteId: 'p1-wedding-cg-mmc-sera' },
  { partner: 'Rhea', role: 'Master Blacksmith', spriteId: 'p1-wedding-cg-mmc-rhea' },
  { partner: 'Lyra', role: 'Astronomer', spriteId: 'p1-wedding-cg-mmc-lyra' },
  { partner: 'Fiora', role: 'Boutique Tailor', spriteId: 'p1-wedding-cg-mmc-fiora' },
  { partner: 'Mika', role: 'Wandering Elf Mage', spriteId: 'p1-wedding-cg-mmc-mika' },
];

const HONEYMOON_FMC_X_MALE: WeddingSlot[] = [
  { partner: 'Kael', role: 'Foreheads touching · Candlelit hearth', spriteId: 'p1-honeymoon-cg-fmc-kael' },
  { partner: 'Darius', role: 'Hand over heart · Warm embrace', spriteId: 'p1-honeymoon-cg-fmc-darius' },
  { partner: 'Rowan', role: 'Soft forehead kiss · Moonlit bedroom', spriteId: 'p1-honeymoon-cg-fmc-rowan' },
];

const HONEYMOON_MMC_X_FEMALE: WeddingSlot[] = [
  { partner: 'Mira', role: 'Holding hands · Loose braid', spriteId: 'p1-honeymoon-cg-mmc-mira' },
  { partner: 'Elara', role: 'Tucking hair · Leaning close', spriteId: 'p1-honeymoon-cg-mmc-elara' },
  { partner: 'Sera', role: 'Glasses on nightstand · Tender moment', spriteId: 'p1-honeymoon-cg-mmc-sera' },
  { partner: 'Rhea', role: 'Head on shoulder · Hearth glow', spriteId: 'p1-honeymoon-cg-mmc-rhea' },
  { partner: 'Lyra', role: 'Foreheads touching · Starlit room', spriteId: 'p1-honeymoon-cg-mmc-lyra' },
  { partner: 'Fiora', role: 'Forehead kiss · Rose petals', spriteId: 'p1-honeymoon-cg-mmc-fiora' },
  { partner: 'Mika', role: 'Holding hands · Moonlit canopy bed', spriteId: 'p1-honeymoon-cg-mmc-mika' },
];

function isMagentaBgCandidate(r: number, g: number, b: number): boolean {
  // Matches pure #FF00FF plus JPEG-compressed magenta & faint purple floor shadows
  const isStrongMagenta = r > 155 && b > 145 && g < 110 && r + b - 2 * g > 175;
  const isPurpleShadow = r > 135 && b > 135 && g < 85 && Math.abs(r - b) < 55 && r + b - 2 * g > 150;
  return isStrongMagenta || isPurpleShadow;
}

function findValleyCut(
  profile: Int32Array,
  target: number,
  radius: number
): number {
  const start = Math.max(1, Math.floor(target - radius));
  const end = Math.min(profile.length - 2, Math.ceil(target + radius));
  let minVal = Number.POSITIVE_INFINITY;
  for (let i = start; i <= end; i++) {
    if (profile[i] < minVal) minVal = profile[i];
  }
  // Pick center of the widest run of pixels at/near the minimum density (clean empty gutter)
  const thresh = minVal + 2;
  let bestStart = target;
  let bestLen = 0;
  let runStart = -1;
  for (let i = start; i <= end + 1; i++) {
    const inside = i <= end && profile[i] <= thresh;
    if (inside && runStart === -1) {
      runStart = i;
    } else if (!inside && runStart !== -1) {
      const len = i - runStart;
      if (len > bestLen) {
        bestLen = len;
        bestStart = runStart;
      }
      runStart = -1;
    }
  }
  return bestLen > 0 ? Math.floor(bestStart + bestLen / 2) : Math.floor(target);
}

function tightTrimBounds(
  alpha: Uint8Array,
  imgW: number,
  region: Rect
): Rect {
  const xStart = Math.max(0, Math.floor(region.x0));
  const yStart = Math.max(0, Math.floor(region.y0));
  const xEnd = Math.min(imgW - 1, Math.floor(region.x1));
  const yEnd = Math.floor(region.y1);

  let minX = xEnd;
  let maxX = xStart;
  let minY = yEnd;
  let maxY = yStart;
  let found = false;

  // Reject single-pixel stray specks using 2-pixel neighborhood check
  for (let y = yStart; y <= yEnd; y++) {
    const rowOff = y * imgW;
    for (let x = xStart; x <= xEnd; x++) {
      if (alpha[rowOff + x] < 128) continue;
      let neighbors = 0;
      if (x > xStart && alpha[rowOff + x - 1] >= 128) neighbors++;
      if (x < xEnd && alpha[rowOff + x + 1] >= 128) neighbors++;
      if (y > yStart && alpha[rowOff - imgW + x] >= 128) neighbors++;
      if (y < yEnd && alpha[rowOff + imgW + x] >= 128) neighbors++;
      if (neighbors === 0) continue;

      found = true;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (!found) return region;
  return { x0: minX, y0: minY, x1: maxX + 1, y1: maxY + 1 };
}

/**
 * Flood-fills magenta background from the image outer edges (preserving internal purple/pink/rose colors),
 * performs gentle edge-only halo despill, and auto-detects clean 4x4 cell bounding boxes via valley projection.
 */
function buildSheetCache(img: HTMLImageElement): SheetCache {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const p = imgData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const tryEnqueue = (idx: number) => {
    if (visited[idx]) return;
    const o = idx * 4;
    if (isMagentaBgCandidate(p[o], p[o + 1], p[o + 2])) {
      visited[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  // Seed flood-fill from all 4 outer borders
  for (let x = 0; x < w; x++) {
    tryEnqueue(x);
    tryEnqueue((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    tryEnqueue(y * w);
    tryEnqueue(y * w + (w - 1));
  }

  // BFS flood-fill through connected background magenta
  while (qHead < qTail) {
    const idx = queue[qHead++];
    p[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) tryEnqueue(idx - 1);
    if (x < w - 1) tryEnqueue(idx + 1);
    if (y > 0) tryEnqueue(idx - w);
    if (y < h - 1) tryEnqueue(idx + w);
  }

  // Second pass: clear enclosed pockets of pure bright magenta (e.g. inside chair legs, harp strings, trellis arch)
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (p[o + 3] === 0) continue;
    const r = p[o];
    const g = p[o + 1];
    const b = p[o + 2];
    if (r > 210 && b > 200 && g < 65 && Math.abs(r - b) < 35) {
      p[o + 3] = 0;
    }
  }

  // Edge-only despill for clean anti-aliased JPEG fringes without altering interior purples/pinks
  const alpha = new Uint8Array(total);
  for (let i = 0; i < total; i++) alpha[i] = p[i * 4 + 3];

  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = rowOff + x;
      if (alpha[idx] === 0) continue;
      const touchesBg =
        alpha[idx - 1] === 0 ||
        alpha[idx + 1] === 0 ||
        alpha[idx - w] === 0 ||
        alpha[idx + w] === 0;
      if (!touchesBg) continue;
      const o = idx * 4;
      const r = p[o];
      const g = p[o + 1];
      const b = p[o + 2];
      if (r > 130 && b > 120 && g < 110 && r + b - 2 * g > 120) {
        p[o] = Math.min(r, g + 28);
        p[o + 2] = Math.min(b, g + 28);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Horizontal projection valleys -> 4 exact row bands
  const rowHist = new Int32Array(h);
  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    let count = 0;
    for (let x = 0; x < w; x++) if (alpha[rowOff + x] >= 128) count++;
    rowHist[y] = count;
  }

  const yCuts = [
    0,
    findValleyCut(rowHist, h * 0.25, h * 0.1),
    findValleyCut(rowHist, h * 0.5, h * 0.1),
    findValleyCut(rowHist, h * 0.75, h * 0.1),
    h - 1,
  ];

  // Within each row band, find vertical projection valleys -> 4 exact tight cells
  const gridBounds: Rect[][] = [];
  for (let r = 0; r < 4; r++) {
    const y0 = yCuts[r];
    const y1 = yCuts[r + 1];
    const colHist = new Int32Array(w);
    for (let y = y0; y <= y1; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) if (alpha[rowOff + x] >= 128) colHist[x]++;
    }
    const xCuts = [
      0,
      findValleyCut(colHist, w * 0.25, w * 0.1),
      findValleyCut(colHist, w * 0.5, w * 0.1),
      findValleyCut(colHist, w * 0.75, w * 0.1),
      w - 1,
    ];
    const rowCells: Rect[] = [];
    for (let c = 0; c < 4; c++) {
      rowCells.push(tightTrimBounds(alpha, w, { x0: xCuts[c], y0, x1: xCuts[c + 1], y1 }));
    }
    gridBounds.push(rowCells);
  }

  return { canvas, w, h, alpha, gridBounds };
}

function getFloorClass(floor: FloorSurface): string {
  if (floor === 'wood') {
    return 'bg-[repeating-linear-gradient(0deg,#c59a6b_0px,#c59a6b_28px,#b4885a_28px,#b4885a_30px)]';
  }
  if (floor === 'stone') {
    return 'bg-[repeating-conic-gradient(#d4d4cf_0%_25%,#c7c7c0_0%_50%)] bg-[length:36px_36px]';
  }
  return 'bg-[repeating-conic-gradient(#ecece8_0%_25%,#ffffff_0%_50%)] bg-[length:20px_20px]';
}

export function PropsRotationPreview({ onSelectSprite }: PropsRotationPreviewProps) {
  const [tab, setTab] = useState<StudioTab>('rotatable');
  const [floor, setFloor] = useState<FloorSurface>('wood');
  const [showGuides, setShowGuides] = useState(false);

  // 4-direction rotatable furniture state
  const [rotItemIdx, setRotItemIdx] = useState(0);
  const [dirIdx, setDirIdx] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [flipH, setFlipH] = useState(false);
  const rotCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotCachesRef = useRef<Partial<Record<RotSheetId, SheetCache>>>({});
  const [rotLoaded, setRotLoaded] = useState<Partial<Record<RotSheetId, boolean>>>({});

  // Decor props rotation state
  const [decorIdx, setDecorIdx] = useState(0);
  const [decorDeg, setDecorDeg] = useState(0);
  const [decorFlip, setDecorFlip] = useState(false);
  const decorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const decorCachesRef = useRef<Partial<Record<DecorSheetId, SheetCache>>>({});
  const [decorLoaded, setDecorLoaded] = useState<Partial<Record<DecorSheetId, boolean>>>({});

  useEffect(() => {
    (Object.keys(ROTATABLE_SHEETS) as RotSheetId[]).forEach((key) => {
      const img = new Image();
      img.onload = () => {
        rotCachesRef.current[key] = buildSheetCache(img);
        setRotLoaded((prev) => ({ ...prev, [key]: true }));
      };
      img.src = ROTATABLE_SHEETS[key].src;
    });

    (Object.keys(DECOR_SHEET_SRCS) as DecorSheetId[]).forEach((key) => {
      const img = new Image();
      img.onload = () => {
        decorCachesRef.current[key] = buildSheetCache(img);
        setDecorLoaded((prev) => ({ ...prev, [key]: true }));
      };
      img.src = DECOR_SHEET_SRCS[key].src;
    });
  }, []);

  useEffect(() => {
    if (!autoSpin || tab !== 'rotatable') return;
    const id = window.setInterval(() => {
      setDirIdx((prev) => (prev + 1) % 4);
    }, 900);
    return () => window.clearInterval(id);
  }, [autoSpin, tab]);

  // Render 4-direction rotatable sprite with shared row scale & bottom-baseline lock
  useEffect(() => {
    const item = ROTATABLE_ITEMS[rotItemIdx];
    const cache = rotCachesRef.current[item.sheet];
    const canvas = rotCanvasRef.current;
    if (tab !== 'rotatable' || !rotLoaded[item.sheet] || !cache || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 280;
    ctx.clearRect(0, 0, size, size);

    const rowBounds = cache.gridBounds[item.row];
    const actualCol = item.colMap[dirIdx];
    const rect = rowBounds[actualCol];
    const sw = Math.max(1, rect.x1 - rect.x0);
    const sh = Math.max(1, rect.y1 - rect.y0);

    // Lock uniform scale across all 4 angles of the same furniture piece so rotation never jumps in size
    let rowMaxDim = 1;
    for (let c = 0; c < 4; c++) {
      const rb = rowBounds[c];
      rowMaxDim = Math.max(rowMaxDim, rb.x1 - rb.x0, rb.y1 - rb.y0);
    }
    const maxDraw = size * 0.78;
    const scale = maxDraw / rowMaxDim;
    const dw = sw * scale;
    const dh = sh * scale;
    const baselineY = size * 0.88;

    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(size / 2, baselineY - dh / 2);
    if (flipH) ctx.scale(-1, 1);
    ctx.drawImage(cache.canvas, rect.x0, rect.y0, sw, sh, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    if (showGuides) {
      ctx.save();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.75)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(16, baselineY);
      ctx.lineTo(size - 16, baselineY);
      ctx.moveTo(size / 2, 16);
      ctx.lineTo(size / 2, size - 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.7)';
      ctx.strokeRect(size / 2 - dw / 2, baselineY - dh, dw, dh);
      ctx.restore();
    }
  }, [tab, rotLoaded, rotItemIdx, dirIdx, flipH, showGuides]);

  // Render decor prop with auto-bounds tight crop (or explicit normRect for irregular classic sheet)
  useEffect(() => {
    const canvas = decorCanvasRef.current;
    if (tab !== 'decor' || !canvas) return;
    const item = DECOR_ITEMS[decorIdx];
    const cache = decorCachesRef.current[item.sheet];
    if (!decorLoaded[item.sheet] || !cache) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 280;
    ctx.clearRect(0, 0, size, size);

    const rect: Rect = item.normRect
      ? tightTrimBounds(cache.alpha, cache.w, {
          x0: item.normRect[0] * cache.w,
          y0: item.normRect[1] * cache.h,
          x1: item.normRect[2] * cache.w,
          y1: item.normRect[3] * cache.h,
        })
      : cache.gridBounds[item.row][item.col];

    const sw = Math.max(1, rect.x1 - rect.x0);
    const sh = Math.max(1, rect.y1 - rect.y0);
    const maxDraw = size * 0.78;
    const scale = maxDraw / Math.max(sw, sh);
    const dw = sw * scale;
    const dh = sh * scale;

    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((decorDeg * Math.PI) / 180);
    if (decorFlip) ctx.scale(-1, 1);
    ctx.drawImage(cache.canvas, rect.x0, rect.y0, sw, sh, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    if (showGuides) {
      const rotW = decorDeg % 180 === 0 ? dw : dh;
      const rotH = decorDeg % 180 === 0 ? dh : dw;
      ctx.save();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.75)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(16, size / 2);
      ctx.lineTo(size - 16, size / 2);
      ctx.moveTo(size / 2, 16);
      ctx.lineTo(size / 2, size - 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.7)';
      ctx.strokeRect(size / 2 - rotW / 2, size / 2 - rotH / 2, rotW, rotH);
      ctx.restore();
    }
  }, [tab, decorLoaded, decorIdx, decorDeg, decorFlip, showGuides]);

  const exportCleanPng = (mode: 'rotatable' | 'decor', filename: string) => {
    const size = 280;
    const out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    if (mode === 'rotatable') {
      const item = ROTATABLE_ITEMS[rotItemIdx];
      const cache = rotCachesRef.current[item.sheet];
      if (!cache) return;
      const rowBounds = cache.gridBounds[item.row];
      const rect = rowBounds[item.colMap[dirIdx]];
      const sw = Math.max(1, rect.x1 - rect.x0);
      const sh = Math.max(1, rect.y1 - rect.y0);
      let rowMaxDim = 1;
      for (let c = 0; c < 4; c++) {
        const rb = rowBounds[c];
        rowMaxDim = Math.max(rowMaxDim, rb.x1 - rb.x0, rb.y1 - rb.y0);
      }
      const scale = (size * 0.78) / rowMaxDim;
      const dw = sw * scale;
      const dh = sh * scale;
      const baselineY = size * 0.88;
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      ctx.translate(size / 2, baselineY - dh / 2);
      if (flipH) ctx.scale(-1, 1);
      ctx.drawImage(cache.canvas, rect.x0, rect.y0, sw, sh, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    } else {
      const item = DECOR_ITEMS[decorIdx];
      const cache = decorCachesRef.current[item.sheet];
      if (!cache) return;
      const rect: Rect = item.normRect
        ? tightTrimBounds(cache.alpha, cache.w, {
            x0: item.normRect[0] * cache.w,
            y0: item.normRect[1] * cache.h,
            x1: item.normRect[2] * cache.w,
            y1: item.normRect[3] * cache.h,
          })
        : cache.gridBounds[item.row][item.col];
      const sw = Math.max(1, rect.x1 - rect.x0);
      const sh = Math.max(1, rect.y1 - rect.y0);
      const scale = (size * 0.78) / Math.max(sw, sh);
      const dw = sw * scale;
      const dh = sh * scale;
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.rotate((decorDeg * Math.PI) / 180);
      if (decorFlip) ctx.scale(-1, 1);
      ctx.drawImage(cache.canvas, rect.x0, rect.y0, sw, sh, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  const findSprite = (id?: string) =>
    id ? GENERATED_SPRITES.find((s) => s.id === id) ?? null : null;

  const activeRotItem = ROTATABLE_ITEMS[rotItemIdx];
  const activeDecor = DECOR_ITEMS[decorIdx];

  return (
    <section id="props-cgs" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              Interactive Showcase <span aria-hidden="true">·</span> Paket 9–12
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Rotatable Props, Dual-MC CGs &amp; Weddings
            </h2>
          </div>

          <div className="flex w-fit items-center gap-1 rounded-xl bg-[#edede8] p-1 overflow-x-auto max-w-full">
            {(
              [
                { id: 'rotatable', label: '4-Dir Props (16)' },
                { id: 'decor', label: `Decor Props (${DECOR_ITEMS.length})` },
                { id: 'cgs', label: 'All CGs & Weddings (10/10)' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#52525b] hover:text-[#161618]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* 1. True 4-Direction Rotatable Furniture */}
        {tab === 'rotatable' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col gap-4 rounded-2xl border border-[#e4e4e0] bg-white p-6">
              <div
                className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#e4e4e0] ${getFloorClass(floor)}`}
              >
                <canvas
                  ref={rotCanvasRef}
                  width={280}
                  height={280}
                  className="pixelated h-full w-full max-h-[280px] max-w-[280px]"
                />
                <span className="absolute top-3 left-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-medium text-[#161618] shadow-sm">
                  {DIR_LABELS[dirIdx]} {flipH ? '· Flipped' : ''}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDirIdx((p) => (p + 3) % 4)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-xs font-medium text-[#161618] hover:border-[#161618] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Left
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirIdx((p) => (p + 1) % 4)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#161618] px-3 py-2 text-xs font-medium text-white hover:bg-[#2a2a2e] cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    Rotate
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoSpin((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-xs font-medium text-[#161618] hover:border-[#161618] cursor-pointer"
                  >
                    {autoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {autoSpin ? 'Stop' : 'Spin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipH((p) => !p)}
                    title="Mirror Horizontally"
                    className={`inline-flex items-center rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                      flipH
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#2563eb]'
                        : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGuides((p) => !p)}
                    title="Toggle Bounds & Baseline Guides"
                    className={`inline-flex items-center rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                      showGuides
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#2563eb]'
                        : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                    }`}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    exportCleanPng(
                      'rotatable',
                      `${activeRotItem.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${DIR_LABELS[dirIdx].toLowerCase()}.png`
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  PNG
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-6 rounded-2xl border border-[#e4e4e0] bg-white p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#626269]">Auto-Aligned 4-Angle Furniture Sheet</p>
                    <h3 className="mt-0.5 text-xl font-semibold text-[#161618]">
                      {activeRotItem.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-[#edede8] p-1">
                    {(['wood', 'stone', 'checker'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFloor(f)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize cursor-pointer ${
                          floor === f ? 'bg-white text-[#161618] shadow-sm' : 'text-[#52525b]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {DIR_LABELS.map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setAutoSpin(false);
                        setDirIdx(idx);
                      }}
                      className={`rounded-xl border px-3 py-3 text-left transition-colors cursor-pointer ${
                        dirIdx === idx
                          ? 'border-[#161618] bg-[#161618] text-white'
                          : 'border-[#e4e4e0] bg-[#f7f7f5] text-[#161618] hover:border-[#161618]'
                      }`}
                    >
                      <p className="text-[11px] opacity-70">Angle {idx + 1}</p>
                      <p className="mt-0.5 text-sm font-semibold">{label}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-6">
                  <p className="text-xs font-medium text-[#626269]">
                    Select Prop ({ROTATABLE_ITEMS.length} true 4-direction sprites)
                  </p>
                  <div className="mt-2.5 grid max-h-[240px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    {ROTATABLE_ITEMS.map((item, idx) => (
                      <button
                        key={`${item.sheet}-${item.name}`}
                        type="button"
                        onClick={() => setRotItemIdx(idx)}
                        className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                          rotItemIdx === idx
                            ? 'border-[#2563eb] bg-[#eff6ff]'
                            : 'border-[#e4e4e0] bg-white hover:border-[#161618]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#161618]">{item.name}</p>
                        <p className="text-xs text-[#626269]">
                          {ROTATABLE_SHEETS[item.sheet].label} · 4 angles
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efefe9] pt-4">
                <p className="text-xs text-[#626269]">
                  Border flood-fill key, auto-valley slicing, normalized spin order &amp; baseline lock.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const s = findSprite(ROTATABLE_SHEETS[activeRotItem.sheet].spriteId);
                    if (s) onSelectSprite(s);
                  }}
                  className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
                >
                  Inspect Full Sheet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. All 49 Decor Props with Aspect-Preserving 90°/Flip Transform */}
        {tab === 'decor' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col gap-4 rounded-2xl border border-[#e4e4e0] bg-white p-6">
              <div
                className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#e4e4e0] ${getFloorClass(floor)}`}
              >
                <canvas
                  ref={decorCanvasRef}
                  width={280}
                  height={280}
                  className="pixelated h-full w-full max-h-[280px] max-w-[280px]"
                />
                <span className="absolute top-3 left-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-medium text-[#161618] shadow-sm">
                  {decorDeg}° {decorFlip ? '· Flipped' : ''}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDecorDeg((d) => (d + 270) % 360)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-xs font-medium text-[#161618] hover:border-[#161618] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    −90°
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecorDeg((d) => (d + 90) % 360)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#161618] px-3 py-2 text-xs font-medium text-white hover:bg-[#2a2a2e] cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    +90°
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecorFlip((p) => !p)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                      decorFlip
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#2563eb]'
                        : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    Mirror
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGuides((p) => !p)}
                    title="Toggle Bounds Guides"
                    className={`inline-flex items-center rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                      showGuides
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#2563eb]'
                        : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                    }`}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCleanPng(
                      'decor',
                      `${activeDecor.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${decorDeg}deg.png`
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  PNG
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#e4e4e0] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[#626269]">
                    {DECOR_SHEET_SRCS[activeDecor.sheet].label}
                  </p>
                  <h3 className="mt-0.5 text-xl font-semibold text-[#161618]">{activeDecor.name}</h3>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#edede8] p-1">
                  {(['wood', 'stone', 'checker'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFloor(f)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize cursor-pointer ${
                        floor === f ? 'bg-white text-[#161618] shadow-sm' : 'text-[#52525b]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid max-h-[300px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                {DECOR_ITEMS.map((item, idx) => (
                  <button
                    key={`${item.sheet}-${item.name}`}
                    type="button"
                    onClick={() => {
                      setDecorIdx(idx);
                      setDecorDeg(0);
                      setDecorFlip(false);
                    }}
                    className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      decorIdx === idx
                        ? 'border-[#2563eb] bg-[#eff6ff] font-semibold text-[#161618]'
                        : 'border-[#e4e4e0] bg-[#f7f7f5] text-[#52525b] hover:border-[#161618] hover:text-[#161618]'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#efefe9] pt-4 text-xs">
                <span className="text-[#626269]">
                  Auto-trimmed tight bounds with custom regions for Classic sheet (zero clipping).
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const s = findSprite(DECOR_SHEET_SRCS[activeDecor.sheet].spriteId);
                    if (s) onSelectSprite(s);
                  }}
                  className="font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
                >
                  Inspect Source Sheet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. Dual-MC Story CG Pairs & Split Marriage Matrix */}
        {tab === 'cgs' && (
          <div className="mt-8 space-y-8">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#161618]">
                Dual-MC Story CGs (Female MC &amp; Male MC Versions)
              </h3>
              <div className="grid grid-cols-1 gap-5">
                {DUAL_STORY_CGS.map((pair) => {
                  const fSprite = findSprite(pair.femaleId);
                  const mSprite = findSprite(pair.maleId);
                  return (
                    <div
                      key={pair.label}
                      className="rounded-2xl border border-[#e4e4e0] bg-white p-5"
                    >
                      <p className="text-sm font-semibold text-[#161618]">{pair.label}</p>
                      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                        {[
                          { label: 'Female MC', sprite: fSprite },
                          { label: 'Male MC', sprite: mSprite },
                        ].map((entry) => (
                          <button
                            key={entry.label}
                            type="button"
                            onClick={() => entry.sprite && onSelectSprite(entry.sprite)}
                            className="group relative overflow-hidden rounded-xl border border-[#e4e4e0] bg-[#161618] text-left cursor-pointer"
                          >
                            {entry.sprite && (
                              <img
                                src={entry.sprite.src}
                                alt={`${pair.label} — ${entry.label}`}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                            )}
                            <span className="absolute bottom-2.5 left-2.5 rounded-md bg-black/75 px-2.5 py-1 text-xs font-medium text-white">
                              {entry.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-[#161618]">
                  Story, Event &amp; Family CGs ({STANDALONE_EVENT_CGS.length}/{STANDALONE_EVENT_CGS.length} Ready)
                </h3>
                <p className="text-xs text-[#626269]">
                  Gazebo, Newborn Family, Lantern Festival &amp; Mika special events
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {STANDALONE_EVENT_CGS.map((item) => {
                  const sprite = findSprite(item.spriteId);
                  return sprite ? (
                    <button
                      key={item.spriteId}
                      type="button"
                      onClick={() => onSelectSprite(sprite)}
                      className="group overflow-hidden rounded-2xl border border-[#e4e4e0] bg-white text-left transition-colors hover:border-[#161618] cursor-pointer"
                    >
                      <img
                        src={sprite.src}
                        alt={item.label}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="px-4 py-3">
                        <p className="text-sm font-semibold text-[#161618]">{item.label}</p>
                        <p className="mt-0.5 text-xs text-[#626269]">{item.subtitle}</p>
                      </div>
                    </button>
                  ) : null;
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#e4e4e0] bg-white p-6">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[#2563eb]" />
                  <h3 className="text-base font-semibold text-[#161618]">
                    Female MC × Male NPCs ({WEDDINGS_FMC_X_MALE.filter((w) => w.spriteId).length}/3 Ready)
                  </h3>
                </div>
                <div className="mt-4 space-y-3">
                  {WEDDINGS_FMC_X_MALE.map((slot) => {
                    const sprite = findSprite(slot.spriteId);
                    return (
                      <div
                        key={slot.partner}
                        className="flex items-center gap-3 rounded-xl border border-[#e4e4e0] bg-[#f7f7f5] p-3"
                      >
                        {sprite ? (
                          <button
                            type="button"
                            onClick={() => onSelectSprite(sprite)}
                            className="w-24 shrink-0 overflow-hidden rounded-lg border border-[#d4d4cf] cursor-pointer"
                          >
                            <img
                              src={sprite.src}
                              alt={`Female MC × ${slot.partner}`}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="aspect-video w-full object-cover"
                            />
                          </button>
                        ) : (
                          <div className="flex aspect-video w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#d4d4cf] bg-white text-[11px] text-[#71717a]">
                            Queued
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#161618]">
                            Female MC × {slot.partner}
                          </p>
                          <p className="text-xs text-[#626269]">{slot.role}</p>
                        </div>
                        {sprite ? (
                          <button
                            type="button"
                            onClick={() => onSelectSprite(sprite)}
                            className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
                          >
                            View
                          </button>
                        ) : (
                          <span className="text-xs text-[#71717a]">Next batch</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#e4e4e0] bg-white p-6">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[#161618]" />
                  <h3 className="text-base font-semibold text-[#161618]">
                    Male MC × Female NPCs ({WEDDINGS_MMC_X_FEMALE.filter((w) => w.spriteId).length}/7 Ready)
                  </h3>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {WEDDINGS_MMC_X_FEMALE.map((slot) => {
                    const sprite = findSprite(slot.spriteId);
                    return sprite ? (
                      <button
                        key={slot.partner}
                        type="button"
                        onClick={() => onSelectSprite(sprite)}
                        className="group overflow-hidden rounded-xl border border-[#e4e4e0] bg-[#f7f7f5] text-left transition-colors hover:border-[#161618] cursor-pointer"
                      >
                        <img
                          src={sprite.src}
                          alt={`Male MC × ${slot.partner}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="px-3 py-2">
                          <p className="text-xs font-semibold text-[#161618]">
                            Male MC × {slot.partner}
                          </p>
                          <p className="text-[11px] text-[#626269]">{slot.role}</p>
                        </div>
                      </button>
                    ) : (
                      <div
                        key={slot.partner}
                        className="flex flex-col justify-center rounded-xl border border-dashed border-[#d4d4cf] bg-[#f7f7f5] px-4 py-3"
                      >
                        <p className="text-sm font-semibold text-[#161618]">
                          Male MC × {slot.partner}
                        </p>
                        <p className="text-xs text-[#626269]">{slot.role} · Queued</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-[#161618]">
                  Wedding-Night CGs — PG-13 Non-Explicit (10/10 Ready)
                </h3>
                <p className="text-xs text-[#626269]">
                  Candlelit cottage bedroom · Modest evening wear · Tender romantic moments
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#e4e4e0] bg-white p-6">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#2563eb]" />
                    <h4 className="text-base font-semibold text-[#161618]">
                      Female MC × Male NPCs ({HONEYMOON_FMC_X_MALE.filter((w) => w.spriteId).length}/3 Ready)
                    </h4>
                  </div>
                  <div className="mt-4 space-y-3">
                    {HONEYMOON_FMC_X_MALE.map((slot) => {
                      const sprite = findSprite(slot.spriteId);
                      return (
                        <div
                          key={`hm-${slot.partner}`}
                          className="flex items-center gap-3 rounded-xl border border-[#e4e4e0] bg-[#f7f7f5] p-3"
                        >
                          {sprite ? (
                            <button
                              type="button"
                              onClick={() => onSelectSprite(sprite)}
                              className="w-24 shrink-0 overflow-hidden rounded-lg border border-[#d4d4cf] cursor-pointer"
                            >
                              <img
                                src={sprite.src}
                                alt={`Wedding-Night: Female MC × ${slot.partner}`}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="aspect-video w-full object-cover"
                              />
                            </button>
                          ) : (
                            <div className="flex aspect-video w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#d4d4cf] bg-white text-[11px] text-[#71717a]">
                              Queued
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#161618]">
                              Female MC × {slot.partner}
                            </p>
                            <p className="text-xs text-[#626269]">{slot.role}</p>
                          </div>
                          {sprite ? (
                            <button
                              type="button"
                              onClick={() => onSelectSprite(sprite)}
                              className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
                            >
                              View
                            </button>
                          ) : (
                            <span className="text-xs text-[#71717a]">Next batch</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e4e4e0] bg-white p-6">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#161618]" />
                    <h4 className="text-base font-semibold text-[#161618]">
                      Male MC × Female NPCs ({HONEYMOON_MMC_X_FEMALE.filter((w) => w.spriteId).length}/7 Ready)
                    </h4>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {HONEYMOON_MMC_X_FEMALE.map((slot) => {
                      const sprite = findSprite(slot.spriteId);
                      return sprite ? (
                        <button
                          key={`hm-${slot.partner}`}
                          type="button"
                          onClick={() => onSelectSprite(sprite)}
                          className="group overflow-hidden rounded-xl border border-[#e4e4e0] bg-[#f7f7f5] text-left transition-colors hover:border-[#161618] cursor-pointer"
                        >
                          <img
                            src={sprite.src}
                            alt={`Wedding-Night: Male MC × ${slot.partner}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div className="px-3 py-2">
                            <p className="text-xs font-semibold text-[#161618]">
                              Male MC × {slot.partner}
                            </p>
                            <p className="text-[11px] text-[#626269]">{slot.role}</p>
                          </div>
                        </button>
                      ) : (
                        <div
                          key={`hm-${slot.partner}`}
                          className="flex flex-col justify-center rounded-xl border border-dashed border-[#d4d4cf] bg-[#f7f7f5] px-4 py-3"
                        >
                          <p className="text-sm font-semibold text-[#161618]">
                            Male MC × {slot.partner}
                          </p>
                          <p className="text-xs text-[#626269]">{slot.role} · Queued</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
