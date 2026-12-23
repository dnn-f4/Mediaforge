export type ColliderShape = 'rect' | 'ellipse' | 'poly';

export interface InteriorCollider {
  /** Axis-aligned bounds (required for rect/ellipse; optional fallback for poly) */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  /** Geometric shape matching the prop silhouette */
  shape?: ColliderShape;
  /** Polygon vertices [[x, y], ...] normalized (0..1) when shape === 'poly' */
  points?: [number, number][];
  kind?: 'wall' | 'prop' | 'door';
  label?: string;
}

export interface OccluderFloorStrip {
  /** Normalized [x, y] sample points on bare floor/rug directly outside the prop */
  samples: [number, number][];
  /** Euclidean RGB color distance tolerance against closest floor sample (default 54) */
  tol?: number;
  /** Pixel luminance below which BFS hard-stops at crisp dark pixel-art outlines (default 60) */
  outlineLuma?: number;
  /** Normalized Y below which pixels are guaranteed solid prop body (never stripped) */
  solidY?: number;
  /** Which edges of the slice seed the BFS (default ['top', 'left', 'right']) */
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

/**
 * Defines a prop/wall slice extracted from the room template image and pre-baked
 * with an optional geometric clip and outline-aware floor-removal alpha mask,
 * then re-drawn in Y-sorted order alongside the player and NPCs for true 2.5D
 * foreground/background occlusion without opaque floor rectangles chopping sprites.
 *
 * When player foot Y < sortY -> the prop draws IN FRONT of the player.
 * When player foot Y >= sortY -> the player draws IN FRONT of the prop.
 */
export interface InteriorOccluder {
  x: number;
  y: number;
  w: number;
  h: number;
  sortY: number;
  /** Subtle translucency when the player stands directly behind a tall arch/pillar */
  isArch?: boolean;
  /** Pass-through door/gate: fades translucent whenever player/NPC overlaps from ANY direction */
  isDoor?: boolean;
  /** Normalized rectangles cleared before background stripping so walls/shelves behind never bleed into prop slices */
  excludeRects?: { x: number; y: number; w: number; h: number }[];
  /** Optional geometric clip applied before background stripping */
  clipShape?: 'rect' | 'ellipse' | 'poly';
  /** Normalized polygon vertices [[x, y], ...] when clipShape === 'poly' */
  clipPoints?: [number, number][];
  /** Outline-aware background/floor stripping baked once per room load */
  stripFloor?: OccluderFloorStrip;
}

export interface RoomInteriorConfig {
  walkArea: { xMin: number; xMax: number; yMin: number; yMax: number };
  exitZone: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    matX: number;
    matW: number;
    matY: number;
    /** Optional clickable visual zone covering the whole door/gate art */
    clickBox?: { x: number; y: number; w: number; h: number };
  };
  spawn: { x: number; y: number };
  npcSpot: { x: number; y: number };
  /** Visual MC/NPC scale factor (1.0 = dh 66px) tuned to match each room's chairs & doorways */
  charScale?: number;
  stripMagenta?: boolean;
  colliders: InteriorCollider[];
  occluders: InteriorOccluder[];
}

export const DEFAULT_INTERIOR_CONFIG: RoomInteriorConfig = {
  walkArea: { xMin: 0.10, xMax: 0.90, yMin: 0.40, yMax: 0.85 },
  exitZone: {
    xMin: 0.45,
    xMax: 0.55,
    yMin: 0.81,
    yMax: 0.86,
    matX: 0.435,
    matW: 0.13,
    matY: 0.945,
  },
  spawn: { x: 0.50, y: 0.72 },
  npcSpot: { x: 0.50, y: 0.48 },
  colliders: [],
  occluders: [],
};

/**
 * Pixel-verified floor boundaries, shape-matched prop/wall barriers (rect, ellipse, poly),
 * natural doorway openings, and silhouette-masked 2.5D Y-sorted prop layers for all 12 rooms.
 * All coordinates are normalized (0..1) relative to the 16:9 (960x540) interior canvas.
 */
export const INTERIOR_LAYOUTS: Record<string, RoomInteriorConfig> = {
  'p1-room-template-player-house': {
    // Lower bound extends through the doorway opening; flanking wall colliders seal left/right walls
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.372, yMax: 0.910 },
    charScale: 1.32,
    exitZone: {
      xMin: 0.452,
      xMax: 0.548,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.658, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.482, y: 0.725 },
    npcSpot: { x: 0.560, y: 0.465 },
    colliders: [
      // Left kitchen wall props & potted plants
      { x: 0.104, y: 0.335, w: 0.068, h: 0.058, shape: 'ellipse', kind: 'prop', label: 'Pot Biru & Terakota' },
      { x: 0.106, y: 0.378, w: 0.036, h: 0.044, shape: 'ellipse', kind: 'prop', label: 'Pot Putih Kiri Atas' },
      { x: 0.100, y: 0.422, w: 0.054, h: 0.261, kind: 'prop', label: 'Meja Dapur / Sink / Kompor' },
      { x: 0.104, y: 0.770, w: 0.044, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri Bawah' },
      { x: 0.150, y: 0.785, w: 0.040, h: 0.065, shape: 'ellipse', kind: 'prop', label: 'Pot Putih Bawah' },
      // Back wall furniture (fireplace, bookshelf, desk + round stool, chest, corner plant)
      { x: 0.208, y: 0.340, w: 0.098, h: 0.062, kind: 'prop', label: 'Perapian' },
      { x: 0.316, y: 0.340, w: 0.070, h: 0.060, kind: 'prop', label: 'Rak Buku' },
      { x: 0.395, y: 0.340, w: 0.104, h: 0.060, kind: 'prop', label: 'Meja Belajar' },
      { x: 0.422, y: 0.398, w: 0.036, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar' },
      { x: 0.550, y: 0.340, w: 0.060, h: 0.058, kind: 'prop', label: 'Peti' },
      { x: 0.620, y: 0.345, w: 0.040, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Pot Pojok' },
      // Living room / bedroom divider wall (open passage y=0.715..0.855)
      { x: 0.666, y: 0.080, w: 0.048, h: 0.638, kind: 'wall', label: 'Dinding Sekat' },
      { x: 0.614, y: 0.642, w: 0.044, h: 0.062, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah' },
      // Bedroom furniture
      { x: 0.752, y: 0.340, w: 0.114, h: 0.172, kind: 'prop', label: 'Tempat Tidur' },
      { x: 0.872, y: 0.340, w: 0.036, h: 0.060, kind: 'prop', label: 'Nakas & Lampu' },
      // Flanking lower walls outside doorway opening (door itself is 100% passable & translucent)
      { x: 0.090, y: 0.856, w: 0.358, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.552, y: 0.856, w: 0.365, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      {
        x: 0.098,
        y: 0.388,
        w: 0.062,
        h: 0.314,
        sortY: 0.702,
      },
      {
        x: 0.098,
        y: 0.680,
        w: 0.098,
        h: 0.180,
        sortY: 0.855,
        stripFloor: {
          samples: [[0.165, 0.700], [0.185, 0.710], [0.192, 0.760], [0.192, 0.800]],
          tol: 56,
          outlineLuma: 56,
          solidY: 0.822,
          edges: ['top', 'right'],
        },
      },
      {
        x: 0.666,
        y: 0.420,
        w: 0.048,
        h: 0.298,
        sortY: 0.718,
        isArch: true,
      },
      // Middle potted plant with exact floor-plank alpha stripping
      {
        x: 0.604,
        y: 0.494,
        w: 0.064,
        h: 0.214,
        sortY: 0.706,
        stripFloor: {
          samples: [[0.608, 0.505], [0.662, 0.505], [0.608, 0.560], [0.662, 0.650], [0.610, 0.650]],
          tol: 56,
          outlineLuma: 58,
          solidY: 0.678,
        },
      },
      // Bedroom bed with clean top headboard cutout
      {
        x: 0.750,
        y: 0.268,
        w: 0.120,
        h: 0.248,
        sortY: 0.514,
        stripFloor: {
          samples: [[0.768, 0.278], [0.852, 0.278], [0.808, 0.278]],
          tol: 52,
          outlineLuma: 56,
          solidY: 0.340,
        },
      },
      // Full doorway & open wooden door leaf — passable 360° & turns translucent on overlap
      {
        x: 0.446,
        y: 0.662,
        w: 0.106,
        h: 0.258,
        sortY: 0.920,
        isDoor: true,
      },
    ],
  },

  'p1-room-template-player-house-s1': {
    // Compact single-room starter cottage centered inside wide dark void
    walkArea: { xMin: 0.335, xMax: 0.665, yMin: 0.325, yMax: 0.908 },
    charScale: 1.56,
    exitZone: {
      xMin: 0.452,
      xMax: 0.548,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.658, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.500, y: 0.580 },
    npcSpot: { x: 0.500, y: 0.450 },
    colliders: [
      { x: 0.334, y: 0.320, w: 0.060, h: 0.320, kind: 'prop', label: 'Perapian Kecil' },
      { x: 0.335, y: 0.780, w: 0.041, h: 0.074, shape: 'ellipse', kind: 'prop', label: 'Pot Terakota Kiri' },
      { x: 0.382, y: 0.788, w: 0.036, h: 0.066, shape: 'ellipse', kind: 'prop', label: 'Pot Putih Kiri' },
      { x: 0.584, y: 0.285, w: 0.081, h: 0.229, kind: 'prop', label: 'Tempat Tidur' },
      { x: 0.594, y: 0.528, w: 0.062, h: 0.100, kind: 'prop', label: 'Peti Kayu' },
      { x: 0.620, y: 0.780, w: 0.042, h: 0.074, shape: 'ellipse', kind: 'prop', label: 'Pot Kanan' },
      { x: 0.566, y: 0.768, w: 0.044, h: 0.086, kind: 'prop', label: 'Nakas Kecil' },
      { x: 0.320, y: 0.856, w: 0.128, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.552, y: 0.856, w: 0.130, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      { x: 0.334, y: 0.320, w: 0.060, h: 0.320, sortY: 0.640 },
      {
        x: 0.334,
        y: 0.655,
        w: 0.086,
        h: 0.199,
        sortY: 0.854,
        stripFloor: {
          samples: [[0.340, 0.665], [0.415, 0.665], [0.415, 0.745], [0.378, 0.720]],
          tol: 56,
          outlineLuma: 56,
          solidY: 0.822,
          edges: ['top', 'right'],
        },
      },
      { x: 0.584, y: 0.278, w: 0.082, h: 0.236, sortY: 0.514 },
      {
        x: 0.614,
        y: 0.620,
        w: 0.052,
        h: 0.234,
        sortY: 0.854,
        stripFloor: {
          samples: [[0.618, 0.630], [0.660, 0.630], [0.618, 0.720]],
          tol: 56,
          outlineLuma: 56,
          solidY: 0.818,
          edges: ['top', 'left'],
        },
      },
      { x: 0.448, y: 0.660, w: 0.104, h: 0.258, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-player-house-s3': {
    // Grand upgraded Stage 3 manor house — pixel-verified barriers & 2.5D occluders across all 4 zones
    walkArea: { xMin: 0.082, xMax: 0.922, yMin: 0.388, yMax: 0.906 },
    charScale: 1.00,
    exitZone: {
      xMin: 0.444,
      xMax: 0.556,
      yMin: 0.878,
      yMax: 0.912,
      matX: 0.436,
      matW: 0.128,
      matY: 0.946,
      clickBox: { x: 0.442, y: 0.659, w: 0.116, h: 0.275 },
    },
    spawn: { x: 0.500, y: 0.610 },
    npcSpot: { x: 0.500, y: 0.480 },
    colliders: [
      // Left kitchen & pantry wing (pixel-verified per prop)
      { x: 0.082, y: 0.285, w: 0.044, h: 0.115, kind: 'prop', label: 'Tong & Bumbu Kiri' },
      { x: 0.128, y: 0.320, w: 0.056, h: 0.072, kind: 'prop', label: 'Tungku Kayu' },
      { x: 0.185, y: 0.318, w: 0.054, h: 0.072, kind: 'prop', label: 'Wastafel Dapur' },
      { x: 0.240, y: 0.320, w: 0.046, h: 0.072, kind: 'prop', label: 'Meja Saji Kecil' },
      { x: 0.244, y: 0.398, w: 0.039, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Tong Kecil Dapur' },
      { x: 0.082, y: 0.422, w: 0.046, h: 0.282, kind: 'prop', label: 'Kompor & Meja Kiri' },
      { x: 0.164, y: 0.506, w: 0.056, h: 0.211, kind: 'prop', label: 'Meja Persiapan' },
      { x: 0.082, y: 0.706, w: 0.042, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Tong Kiri Atas' },
      { x: 0.082, y: 0.770, w: 0.042, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Tong Kiri Bawah' },
      { x: 0.125, y: 0.770, w: 0.041, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Tong Tengah' },
      { x: 0.166, y: 0.772, w: 0.054, h: 0.080, kind: 'prop', label: 'Peti Dapur' },
      // Kitchen divider walls, serving bench & floor lanterns (passages y=0.463..0.524 and y=0.748..0.854)
      { x: 0.285, y: 0.080, w: 0.038, h: 0.383, kind: 'wall', label: 'Sekat Dapur Atas' },
      { x: 0.251, y: 0.515, w: 0.027, h: 0.198, kind: 'prop', label: 'Meja Saji Dapur' },
      { x: 0.279, y: 0.524, w: 0.044, h: 0.207, kind: 'wall', label: 'Pilar Dapur Bawah' },
      { x: 0.290, y: 0.702, w: 0.024, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Lentera Dapur Bawah' },
      // Central grand hall
      { x: 0.324, y: 0.440, w: 0.028, h: 0.045, shape: 'ellipse', kind: 'prop', label: 'Lentera Hall Kiri Atas' },
      { x: 0.320, y: 0.365, w: 0.036, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Pot Putih Kiri Atas' },
      { x: 0.356, y: 0.365, w: 0.034, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Pot Coklat Kiri Atas' },
      { x: 0.390, y: 0.330, w: 0.060, h: 0.072, kind: 'prop', label: 'Rak Buku Kiri' },
      { x: 0.453, y: 0.330, w: 0.094, h: 0.072, kind: 'prop', label: 'Perapian Besar' },
      { x: 0.548, y: 0.330, w: 0.062, h: 0.072, kind: 'prop', label: 'Rak Buku Kanan' },
      { x: 0.614, y: 0.335, w: 0.088, h: 0.080, kind: 'prop', label: 'Meja Alkimia & Studi' },
      { x: 0.640, y: 0.415, w: 0.033, h: 0.058, shape: 'ellipse', kind: 'prop', label: 'Bangku Studi' },
      { x: 0.674, y: 0.460, w: 0.030, h: 0.053, shape: 'ellipse', kind: 'prop', label: 'Lentera Kanan Atas' },
      { x: 0.322, y: 0.650, w: 0.047, h: 0.057, shape: 'ellipse', kind: 'prop', label: 'Pot Hall Kiri' },
      { x: 0.644, y: 0.650, w: 0.047, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Pot Hall Kanan' },
      { x: 0.674, y: 0.698, w: 0.029, h: 0.050, shape: 'ellipse', kind: 'prop', label: 'Lentera Hall Kanan' },
      // Floor lanterns flanking double welcome doors
      { x: 0.414, y: 0.790, w: 0.028, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Lentera Pintu Kiri' },
      { x: 0.556, y: 0.790, w: 0.028, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Lentera Pintu Kanan' },
      // Right master bedroom divider & furniture
      { x: 0.698, y: 0.080, w: 0.049, h: 0.413, kind: 'wall', label: 'Sekat Kamar Utama' },
      { x: 0.751, y: 0.320, w: 0.035, h: 0.073, kind: 'prop', label: 'Nakas Kiri' },
      { x: 0.785, y: 0.295, w: 0.093, h: 0.190, kind: 'prop', label: 'Ranjang Kanopi Raja' },
      { x: 0.879, y: 0.320, w: 0.038, h: 0.073, kind: 'prop', label: 'Nakas Kanan' },
      // Lower-right private library reading nook (open doorway x=0.817..0.850)
      { x: 0.698, y: 0.542, w: 0.119, h: 0.048, kind: 'wall', label: 'Dinding Perpustakaan Kiri' },
      { x: 0.850, y: 0.542, w: 0.072, h: 0.048, kind: 'wall', label: 'Dinding Perpustakaan Kanan' },
      { x: 0.698, y: 0.589, w: 0.049, h: 0.263, kind: 'wall', label: 'Sisi Perpustakaan Kiri' },
      { x: 0.748, y: 0.583, w: 0.069, h: 0.215, kind: 'prop', label: 'Rak Baca Kiri' },
      { x: 0.850, y: 0.583, w: 0.069, h: 0.145, kind: 'prop', label: 'Rak Baca Kanan' },
      { x: 0.854, y: 0.728, w: 0.063, h: 0.124, kind: 'prop', label: 'Kursi Baca' },
      // Flanking lower walls outside double welcome doors
      { x: 0.076, y: 0.854, w: 0.368, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.556, y: 0.854, w: 0.372, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      { x: 0.164, y: 0.504, w: 0.058, h: 0.215, sortY: 0.718 },
      { x: 0.250, y: 0.515, w: 0.029, h: 0.200, sortY: 0.715 },
      { x: 0.279, y: 0.524, w: 0.044, h: 0.207, sortY: 0.730, isArch: true },
      {
        x: 0.320,
        y: 0.548,
        w: 0.052,
        h: 0.160,
        sortY: 0.706,
        stripFloor: {
          samples: [[0.325, 0.560], [0.366, 0.560], [0.325, 0.640], [0.366, 0.640]],
          tol: 54,
          outlineLuma: 56,
          solidY: 0.675,
        },
      },
      {
        x: 0.644,
        y: 0.548,
        w: 0.048,
        h: 0.158,
        sortY: 0.706,
        stripFloor: {
          samples: [[0.648, 0.560], [0.688, 0.560], [0.648, 0.640], [0.688, 0.640]],
          tol: 54,
          outlineLuma: 56,
          solidY: 0.675,
        },
      },
      { x: 0.698, y: 0.340, w: 0.049, h: 0.153, sortY: 0.493, isArch: true },
      {
        x: 0.785,
        y: 0.174,
        w: 0.093,
        h: 0.311,
        sortY: 0.485,
        stripFloor: {
          samples: [[0.790, 0.195], [0.872, 0.195], [0.792, 0.265], [0.870, 0.265]],
          tol: 52,
          outlineLuma: 52,
          solidY: 0.295,
        },
      },
      { x: 0.698, y: 0.542, w: 0.119, h: 0.048, sortY: 0.590, isArch: true },
      { x: 0.850, y: 0.542, w: 0.072, h: 0.048, sortY: 0.590, isArch: true },
      { x: 0.444, y: 0.659, w: 0.113, h: 0.252, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-house-rowan': {
    // Woodland Ranger Cabin for Rowan — pine logs, bow rack, hunting map desk, empty green rug
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.388, yMax: 0.908 },
    charScale: 1.24,
    exitZone: {
      xMin: 0.452,
      xMax: 0.548,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.658, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.482, y: 0.725 },
    npcSpot: { x: 0.560, y: 0.485 },
    colliders: [
      { x: 0.102, y: 0.330, w: 0.038, h: 0.050, shape: 'ellipse', kind: 'prop', label: 'Pakis Atas Kiri' },
      { x: 0.148, y: 0.340, w: 0.046, h: 0.060, shape: 'ellipse', kind: 'prop', label: 'Pakis Atas Kanan' },
      { x: 0.102, y: 0.400, w: 0.042, h: 0.055, shape: 'ellipse', kind: 'prop', label: 'Pakis Tengah Kiri' },
      { x: 0.102, y: 0.460, w: 0.044, h: 0.212, kind: 'prop', label: 'Rak Bangku Kayu' },
      { x: 0.102, y: 0.770, w: 0.044, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Pot Terakota Kiri' },
      { x: 0.150, y: 0.780, w: 0.040, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Putih Kiri' },
      { x: 0.198, y: 0.785, w: 0.062, h: 0.068, kind: 'prop', label: 'Kayu Bakar Bawah' },
      { x: 0.264, y: 0.768, w: 0.064, h: 0.084, kind: 'prop', label: 'Peti Kayu Kiri' },
      { x: 0.330, y: 0.768, w: 0.064, h: 0.084, kind: 'prop', label: 'Peti Kayu Kanan' },
      { x: 0.205, y: 0.340, w: 0.098, h: 0.074, kind: 'prop', label: 'Perapian Batu' },
      { x: 0.312, y: 0.350, w: 0.076, h: 0.064, kind: 'prop', label: 'Tumpukan Kayu' },
      { x: 0.400, y: 0.340, w: 0.118, h: 0.068, kind: 'prop', label: 'Rak Busur & Anak Panah' },
      { x: 0.542, y: 0.340, w: 0.124, h: 0.072, kind: 'prop', label: 'Meja Peta Berburu' },
      { x: 0.666, y: 0.080, w: 0.052, h: 0.630, kind: 'wall', label: 'Dinding Kayu Sekat' },
      { x: 0.672, y: 0.792, w: 0.042, h: 0.066, kind: 'wall', label: 'Ujung Sekat Bawah' },
      { x: 0.612, y: 0.642, w: 0.044, h: 0.066, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah' },
      { x: 0.716, y: 0.340, w: 0.036, h: 0.066, kind: 'prop', label: 'Nakas Lentera Kiri' },
      { x: 0.756, y: 0.300, w: 0.112, h: 0.205, kind: 'prop', label: 'Tempat Tidur Ranger' },
      { x: 0.872, y: 0.340, w: 0.038, h: 0.066, kind: 'prop', label: 'Nakas Kanan' },
      { x: 0.784, y: 0.770, w: 0.074, h: 0.084, kind: 'prop', label: 'Meja Lentera' },
      { x: 0.866, y: 0.780, w: 0.044, h: 0.074, shape: 'ellipse', kind: 'prop', label: 'Pakis Sudut' },
      { x: 0.090, y: 0.856, w: 0.358, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.552, y: 0.856, w: 0.365, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      {
        x: 0.604,
        y: 0.515,
        w: 0.058,
        h: 0.194,
        sortY: 0.706,
        stripFloor: {
          samples: [[0.608, 0.525], [0.656, 0.525], [0.608, 0.600], [0.656, 0.600]],
          tol: 54,
          outlineLuma: 54,
          solidY: 0.675,
        },
      },
      { x: 0.666, y: 0.420, w: 0.052, h: 0.290, sortY: 0.710, isArch: true },
      { x: 0.756, y: 0.268, w: 0.114, h: 0.238, sortY: 0.506 },
      { x: 0.446, y: 0.662, w: 0.106, h: 0.258, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-house-kael': {
    // Knight Adventurer Residence for Kael — crest banners, armor stand, weapon rack, empty crimson-slate rug
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.398, yMax: 0.908 },
    charScale: 1.24,
    exitZone: {
      xMin: 0.446,
      xMax: 0.554,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.434,
      matW: 0.132,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.658, w: 0.118, h: 0.280 },
    },
    spawn: { x: 0.482, y: 0.725 },
    npcSpot: { x: 0.560, y: 0.485 },
    colliders: [
      { x: 0.106, y: 0.335, w: 0.030, h: 0.042, shape: 'ellipse', kind: 'prop', label: 'Kandelabra Kiri 1' },
      { x: 0.160, y: 0.335, w: 0.030, h: 0.042, shape: 'ellipse', kind: 'prop', label: 'Kandelabra Kiri 2' },
      { x: 0.098, y: 0.455, w: 0.052, h: 0.240, kind: 'prop', label: 'Rak Pedang & Perisai' },
      { x: 0.150, y: 0.770, w: 0.052, h: 0.084, kind: 'prop', label: 'Stand Zirah Baja' },
      { x: 0.210, y: 0.340, w: 0.096, h: 0.068, kind: 'prop', label: 'Perapian Kesatria' },
      { x: 0.402, y: 0.340, w: 0.074, h: 0.068, kind: 'prop', label: 'Peti Perang' },
      { x: 0.524, y: 0.340, w: 0.106, h: 0.080, kind: 'prop', label: 'Meja Peta Taktis' },
      { x: 0.634, y: 0.335, w: 0.028, h: 0.042, shape: 'ellipse', kind: 'prop', label: 'Kandelabra Tengah' },
      { x: 0.666, y: 0.080, w: 0.052, h: 0.632, kind: 'wall', label: 'Dinding Batu Sekat' },
      { x: 0.720, y: 0.335, w: 0.028, h: 0.042, shape: 'ellipse', kind: 'prop', label: 'Kandelabra Kamar' },
      { x: 0.756, y: 0.300, w: 0.110, h: 0.205, kind: 'prop', label: 'Tempat Tidur Crimson' },
      { x: 0.870, y: 0.340, w: 0.038, h: 0.066, kind: 'prop', label: 'Nakas Lampu' },
      { x: 0.858, y: 0.785, w: 0.048, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Pot Tanaman' },
      { x: 0.090, y: 0.856, w: 0.350, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.558, y: 0.856, w: 0.360, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      {
        x: 0.146,
        y: 0.648,
        w: 0.060,
        h: 0.204,
        sortY: 0.850,
        stripFloor: {
          samples: [[0.150, 0.658], [0.202, 0.658], [0.150, 0.720], [0.202, 0.720]],
          tol: 54,
          outlineLuma: 52,
          solidY: 0.768,
        },
      },
      { x: 0.666, y: 0.420, w: 0.052, h: 0.292, sortY: 0.712, isArch: true },
      { x: 0.756, y: 0.268, w: 0.112, h: 0.238, sortY: 0.506 },
      { x: 0.440, y: 0.662, w: 0.118, h: 0.258, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-house-fiora': {
    // Cozy Village Tailor Boutique & Home for Fiora — fabric shelves, dress mannequins, sewing desk, vanity & rose bed
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.388, yMax: 0.908 },
    charScale: 1.24,
    exitZone: {
      xMin: 0.448,
      xMax: 0.552,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.436,
      matW: 0.128,
      matY: 0.946,
      clickBox: { x: 0.444, y: 0.658, w: 0.112, h: 0.280 },
    },
    spawn: { x: 0.482, y: 0.725 },
    npcSpot: { x: 0.500, y: 0.485 },
    colliders: [
      { x: 0.102, y: 0.340, w: 0.068, h: 0.055, shape: 'ellipse', kind: 'prop', label: 'Pot Biru & Hijau' },
      { x: 0.172, y: 0.345, w: 0.044, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Keranjang Benang Atas' },
      { x: 0.222, y: 0.320, w: 0.090, h: 0.082, kind: 'prop', label: 'Rak Gulungan Kain' },
      { x: 0.322, y: 0.355, w: 0.054, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Manekin Gaun Hijau' },
      { x: 0.394, y: 0.355, w: 0.030, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Manekin Krem' },
      { x: 0.440, y: 0.355, w: 0.054, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Manekin Gaun Mawar' },
      { x: 0.556, y: 0.355, w: 0.042, h: 0.048, shape: 'ellipse', kind: 'prop', label: 'Pot Mawar' },
      { x: 0.606, y: 0.360, w: 0.058, h: 0.118, kind: 'prop', label: 'Cermin Tinggi' },
      { x: 0.102, y: 0.392, w: 0.044, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Keranjang Benang Tengah' },
      { x: 0.098, y: 0.455, w: 0.056, h: 0.135, kind: 'prop', label: 'Meja Kain Kiri' },
      { x: 0.154, y: 0.540, w: 0.112, h: 0.095, kind: 'prop', label: 'Rak Kain Lipat' },
      { x: 0.104, y: 0.608, w: 0.044, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Keranjang Benang 1' },
      { x: 0.104, y: 0.684, w: 0.044, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Keranjang Benang 2' },
      { x: 0.104, y: 0.774, w: 0.044, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Keranjang Benang 3' },
      { x: 0.196, y: 0.665, w: 0.042, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Bangku Jahit' },
      { x: 0.154, y: 0.755, w: 0.124, h: 0.096, kind: 'prop', label: 'Meja Jahit' },
      { x: 0.286, y: 0.785, w: 0.052, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Keranjang Benang Kanan' },
      { x: 0.400, y: 0.790, w: 0.042, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Pot Mawar Pintu' },
      { x: 0.666, y: 0.080, w: 0.052, h: 0.630, kind: 'wall', label: 'Dinding Sekat Pastel' },
      { x: 0.616, y: 0.655, w: 0.044, h: 0.058, shape: 'ellipse', kind: 'prop', label: 'Pot Mawar Tengah' },
      { x: 0.756, y: 0.300, w: 0.112, h: 0.205, kind: 'prop', label: 'Tempat Tidur Mawar' },
      { x: 0.870, y: 0.340, w: 0.038, h: 0.066, kind: 'prop', label: 'Nakas Pastel' },
      { x: 0.822, y: 0.765, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Rias' },
      { x: 0.862, y: 0.660, w: 0.052, h: 0.180, kind: 'prop', label: 'Meja Rias' },
      { x: 0.090, y: 0.856, w: 0.354, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.556, y: 0.856, w: 0.362, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      { x: 0.154, y: 0.520, w: 0.114, h: 0.115, sortY: 0.635 },
      {
        x: 0.612,
        y: 0.545,
        w: 0.052,
        h: 0.168,
        sortY: 0.712,
        stripFloor: {
          samples: [[0.616, 0.555], [0.658, 0.555], [0.616, 0.625], [0.658, 0.625]],
          tol: 56,
          outlineLuma: 60,
          solidY: 0.680,
        },
      },
      { x: 0.666, y: 0.420, w: 0.052, h: 0.290, sortY: 0.710, isArch: true },
      { x: 0.756, y: 0.268, w: 0.114, h: 0.238, sortY: 0.506 },
      { x: 0.444, y: 0.662, w: 0.112, h: 0.258, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-bakery': {
    // Open upper corridor (yMin=0.382) so MC walks cleanly past Etalase Kue behind the cashier counter
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.382, yMax: 0.910 },
    charScale: 1.32,
    exitZone: {
      xMin: 0.452,
      xMax: 0.548,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.658, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.482, y: 0.725 },
    // Centered cleanly behind the cashier counter between the cash register & tiered cake
    npcSpot: { x: 0.558, y: 0.478 },
    colliders: [
      // Left bakery kitchen back row
      { x: 0.100, y: 0.340, w: 0.098, h: 0.062, kind: 'prop', label: 'Oven Roti' },
      { x: 0.230, y: 0.340, w: 0.068, h: 0.062, kind: 'prop', label: 'Rak Roti' },
      { x: 0.298, y: 0.340, w: 0.076, h: 0.042, shape: 'ellipse', kind: 'prop', label: 'Karung Tepung' },
      // Prep island & bottom sacks/lamp table/plants (pixel-verified bounds!)
      { x: 0.098, y: 0.542, w: 0.114, h: 0.150, kind: 'prop', label: 'Meja Adonan' },
      { x: 0.100, y: 0.735, w: 0.098, h: 0.112, shape: 'ellipse', kind: 'prop', label: 'Karung Tepung Bawah' },
      { x: 0.252, y: 0.752, w: 0.036, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Karung Kecil' },
      { x: 0.285, y: 0.714, w: 0.052, h: 0.140, kind: 'prop', label: 'Meja Lampu' },
      { x: 0.334, y: 0.778, w: 0.044, h: 0.076, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      { x: 0.392, y: 0.778, w: 0.042, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Pintu' },
      // Display case + cashier counter (wide walkable lane y=0.382..0.428 past Etalase Kue!)
      { x: 0.330, y: 0.428, w: 0.122, h: 0.160, kind: 'prop', label: 'Etalase Kue' },
      { x: 0.452, y: 0.456, w: 0.214, h: 0.138, kind: 'prop', label: 'Meja Kasir' },
      { x: 0.526, y: 0.345, w: 0.038, h: 0.044, shape: 'ellipse', kind: 'prop', label: 'Pot Belakang' },
      { x: 0.566, y: 0.340, w: 0.098, h: 0.056, kind: 'prop', label: 'Rak Roti Belakang' },
      // Divider wall ends at y=0.700 so MC walks freely past y=0.700..0.768 into the right-side café room!
      { x: 0.666, y: 0.080, w: 0.052, h: 0.620, kind: 'wall', label: 'Dinding Sekat' },
      // Upper-right café round table + chairs
      { x: 0.718, y: 0.362, w: 0.046, h: 0.072, kind: 'prop', label: 'Kursi Atas Kiri' },
      { x: 0.776, y: 0.354, w: 0.076, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Meja Kafe Atas' },
      { x: 0.856, y: 0.362, w: 0.046, h: 0.072, kind: 'prop', label: 'Kursi Atas Kanan' },
      // Bottom-mid café table + chairs (leg/pedestal hitboxes so corridor y=0.700..0.768 leads into café room!)
      { x: 0.570, y: 0.774, w: 0.044, h: 0.068, kind: 'prop', label: 'Kursi Kiri' },
      { x: 0.628, y: 0.768, w: 0.064, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Meja Kafe Tengah' },
      { x: 0.704, y: 0.774, w: 0.044, h: 0.068, kind: 'prop', label: 'Kursi Kanan' },
      // Bottom-right café table + chairs
      { x: 0.782, y: 0.774, w: 0.044, h: 0.068, kind: 'prop', label: 'Kursi Ujung' },
      { x: 0.832, y: 0.768, w: 0.064, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Meja Kafe Kanan' },
      // Flanking lower walls outside doorway opening (door itself is 100% passable & translucent)
      { x: 0.090, y: 0.856, w: 0.358, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.552, y: 0.856, w: 0.365, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // Kitchen prep island
      { x: 0.098, y: 0.538, w: 0.116, h: 0.158, sortY: 0.694 },
      // Lamp table + lamp shade (stripped cleanly of cream/orange checkered tiles!)
      {
        x: 0.282,
        y: 0.642,
        w: 0.056,
        h: 0.212,
        sortY: 0.852,
        stripFloor: {
          samples: [[0.286, 0.650], [0.332, 0.650], [0.286, 0.700], [0.332, 0.700]],
          tol: 62,
          outlineLuma: 56,
          solidY: 0.718,
          edges: ['top', 'left', 'right'],
        },
      },
      // Front potted plants with clean wood-floor silhouette cutouts
      {
        x: 0.328,
        y: 0.662,
        w: 0.062,
        h: 0.194,
        sortY: 0.854,
        stripFloor: {
          samples: [[0.332, 0.672], [0.384, 0.672], [0.332, 0.760], [0.384, 0.760]],
          tol: 56,
          outlineLuma: 58,
          solidY: 0.822,
        },
      },
      {
        x: 0.390,
        y: 0.728,
        w: 0.058,
        h: 0.130,
        sortY: 0.854,
        stripFloor: {
          samples: [[0.394, 0.735], [0.442, 0.735], [0.394, 0.800], [0.442, 0.800]],
          tol: 56,
          outlineLuma: 58,
          solidY: 0.824,
        },
      },
      // Pastry display case (glass top stripped cleanly of surrounding floor)
      {
        x: 0.326,
        y: 0.398,
        w: 0.130,
        h: 0.192,
        sortY: 0.588,
        stripFloor: {
          samples: [[0.332, 0.408], [0.448, 0.408], [0.390, 0.408]],
          tol: 56,
          outlineLuma: 60,
          solidY: 0.456,
        },
      },
      // Cashier counter split into 3 clean layers so baseboard (y=0.337) & bread shelf NEVER cross MC/Mira!
      {
        x: 0.452,
        y: 0.454,
        w: 0.218,
        h: 0.143,
        sortY: 0.594,
      },
      {
        x: 0.454,
        y: 0.414,
        w: 0.068,
        h: 0.058,
        sortY: 0.595,
        stripFloor: {
          samples: [[0.460, 0.418], [0.514, 0.418], [0.518, 0.440]],
          tol: 58,
          outlineLuma: 56,
          solidY: 0.456,
        },
      },
      {
        x: 0.586,
        y: 0.368,
        w: 0.074,
        h: 0.118,
        sortY: 0.595,
        excludeRects: [{ x: 0.564, y: 0.330, w: 0.032, h: 0.078 }],
        stripFloor: {
          samples: [[0.594, 0.376], [0.652, 0.376], [0.592, 0.422], [0.654, 0.422]],
          tol: 58,
          outlineLuma: 56,
          solidY: 0.456,
        },
      },
      // Divider wall
      { x: 0.666, y: 0.420, w: 0.052, h: 0.280, sortY: 0.700, isArch: true },
      // Upper-right café table + chairs with exact wood-floor cutout
      {
        x: 0.716,
        y: 0.285,
        w: 0.188,
        h: 0.168,
        sortY: 0.448,
        excludeRects: [{ x: 0.664, y: 0.280, w: 0.054, h: 0.440 }],
        stripFloor: {
          samples: [[0.768, 0.292], [0.854, 0.292], [0.808, 0.292], [0.720, 0.420], [0.896, 0.420]],
          tol: 56,
          outlineLuma: 60,
          solidY: 0.410,
        },
      },
      // Bottom-mid café table + chairs — excludeRects erases Dinding Sekat so the wall bar NEVER cuts MC's chest!
      {
        x: 0.564,
        y: 0.678,
        w: 0.186,
        h: 0.174,
        sortY: 0.848,
        excludeRects: [{ x: 0.664, y: 0.420, w: 0.056, h: 0.298 }],
        stripFloor: {
          samples: [[0.608, 0.684], [0.735, 0.684], [0.654, 0.684], [0.568, 0.690], [0.742, 0.690]],
          tol: 58,
          outlineLuma: 58,
          solidY: 0.800,
        },
      },
      // Bottom-right café table + chairs with exact wood-floor cutout
      {
        x: 0.778,
        y: 0.676,
        w: 0.128,
        h: 0.176,
        sortY: 0.848,
        stripFloor: {
          samples: [[0.822, 0.684], [0.898, 0.684], [0.782, 0.690]],
          tol: 56,
          outlineLuma: 60,
          solidY: 0.800,
        },
      },
      // Full doorway & open wooden door leaf — passable 360° & turns translucent on overlap
      { x: 0.446, y: 0.660, w: 0.106, h: 0.260, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-blacksmith': {
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.398, yMax: 0.910 },
    charScale: 1.24,
    exitZone: {
      xMin: 0.452,
      xMax: 0.548,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.442,
      matW: 0.116,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.658, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.50, y: 0.55 },
    npcSpot: { x: 0.34, y: 0.45 },
    colliders: [
      { x: 0.208, y: 0.340, w: 0.102, h: 0.062, kind: 'prop', label: 'Tungku Api' },
      { x: 0.318, y: 0.340, w: 0.078, h: 0.062, kind: 'prop', label: 'Peti Arang' },
      { x: 0.415, y: 0.340, w: 0.185, h: 0.058, kind: 'prop', label: 'Rak Senjata' },
      { x: 0.610, y: 0.340, w: 0.052, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Stand Armor' },
      { x: 0.100, y: 0.520, w: 0.044, h: 0.180, kind: 'prop', label: 'Bangku' },
      { x: 0.100, y: 0.775, w: 0.050, h: 0.074, shape: 'ellipse', kind: 'prop', label: 'Brazier Kiri' },
      { x: 0.156, y: 0.750, w: 0.088, h: 0.098, kind: 'prop', label: 'Peti Arang Bawah' },
      { x: 0.202, y: 0.562, w: 0.072, h: 0.086, shape: 'ellipse', kind: 'prop', label: 'Landasan Tempa' },
      { x: 0.290, y: 0.548, w: 0.102, h: 0.090, kind: 'prop', label: 'Bak Air' },
      { x: 0.668, y: 0.080, w: 0.044, h: 0.530, kind: 'wall', label: 'Dinding Sekat' },
      { x: 0.610, y: 0.642, w: 0.052, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Brazier Kanan' },
      { x: 0.668, y: 0.620, w: 0.128, h: 0.088, kind: 'prop', label: 'Meja Kasir' },
      { x: 0.715, y: 0.340, w: 0.062, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Tumpukan Ingot Atas' },
      { x: 0.782, y: 0.340, w: 0.120, h: 0.096, kind: 'prop', label: 'Meja Kerja' },
      { x: 0.848, y: 0.455, w: 0.056, h: 0.255, kind: 'prop', label: 'Rak Logam' },
      { x: 0.778, y: 0.790, w: 0.074, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Ingot Bawah' },
      { x: 0.858, y: 0.770, w: 0.048, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Tong Palu' },
      { x: 0.090, y: 0.856, w: 0.356, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.554, y: 0.856, w: 0.365, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // Anvil on stump — strip slate stone floor around anvil horn
      {
        x: 0.194,
        y: 0.498,
        w: 0.088,
        h: 0.156,
        sortY: 0.648,
        stripFloor: {
          samples: [[0.200, 0.505], [0.276, 0.505], [0.200, 0.565], [0.276, 0.565]],
          tol: 44,
          outlineLuma: 42,
          solidY: 0.618,
        },
      },
      // Quenching water trough
      { x: 0.288, y: 0.522, w: 0.106, h: 0.120, sortY: 0.638 },
      // Glowing brazier with flame cutout
      {
        x: 0.604,
        y: 0.548,
        w: 0.062,
        h: 0.175,
        sortY: 0.720,
        stripFloor: {
          samples: [[0.608, 0.558], [0.660, 0.558], [0.608, 0.620], [0.660, 0.620]],
          tol: 44,
          outlineLuma: 42,
          solidY: 0.692,
        },
      },
      // Blacksmith counter with coins on top (sample pure stone floor right above counter lip)
      {
        x: 0.666,
        y: 0.568,
        w: 0.132,
        h: 0.142,
        sortY: 0.708,
        stripFloor: {
          samples: [[0.720, 0.576], [0.750, 0.576], [0.785, 0.576]],
          tol: 44,
          outlineLuma: 42,
          solidY: 0.618,
        },
      },
      { x: 0.668, y: 0.400, w: 0.044, h: 0.210, sortY: 0.610, isArch: true },
      // Closed iron door — passable 360° & turns translucent on overlap
      { x: 0.446, y: 0.662, w: 0.108, h: 0.260, sortY: 0.922, isDoor: true },
    ],
  },

  'p1-room-template-apothecary': {
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.398, yMax: 0.910 },
    charScale: 1.24,
    exitZone: {
      xMin: 0.452,
      xMax: 0.548,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.658, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.482, y: 0.725 },
    npcSpot: { x: 0.615, y: 0.515 },
    colliders: [
      { x: 0.115, y: 0.365, w: 0.098, h: 0.126, shape: 'ellipse', kind: 'prop', label: 'Kuali Ramuan' },
      { x: 0.232, y: 0.340, w: 0.152, h: 0.094, kind: 'prop', label: 'Meja Racik Atas' },
      { x: 0.344, y: 0.398, w: 0.040, h: 0.230, kind: 'prop', label: 'Meja Racik Sisi' },
      { x: 0.234, y: 0.618, w: 0.150, h: 0.088, kind: 'prop', label: 'Meja Racik Bawah' },
      { x: 0.100, y: 0.562, w: 0.042, h: 0.145, kind: 'prop', label: 'Rak Ramuan Kiri' },
      { x: 0.102, y: 0.775, w: 0.044, h: 0.075, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      { x: 0.148, y: 0.790, w: 0.038, h: 0.062, shape: 'ellipse', kind: 'prop', label: 'Pot Putih' },
      { x: 0.396, y: 0.770, w: 0.042, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Pot Pintu' },
      { x: 0.394, y: 0.352, w: 0.040, h: 0.060, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah 1' },
      { x: 0.442, y: 0.352, w: 0.036, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah 2' },
      { x: 0.494, y: 0.352, w: 0.038, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah 3' },
      { x: 0.544, y: 0.340, w: 0.358, h: 0.064, kind: 'prop', label: 'Rak Botol Obat' },
      // Cashier counter & glass display & right bench (pixel-verified front lip)
      { x: 0.538, y: 0.530, w: 0.192, h: 0.118, kind: 'prop', label: 'Meja Timbangan' },
      { x: 0.735, y: 0.494, w: 0.130, h: 0.154, kind: 'prop', label: 'Etalase' },
      { x: 0.870, y: 0.460, w: 0.036, h: 0.160, kind: 'prop', label: 'Meja Kanan' },
      { x: 0.876, y: 0.395, w: 0.028, h: 0.044, shape: 'ellipse', kind: 'prop', label: 'Pot Biru Pojok' },
      { x: 0.772, y: 0.790, w: 0.132, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Pot Kanan Bawah' },
      { x: 0.872, y: 0.690, w: 0.036, h: 0.092, shape: 'ellipse', kind: 'prop', label: 'Pot Samping Kanan' },
      { x: 0.090, y: 0.856, w: 0.358, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.552, y: 0.856, w: 0.365, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // Round glowing cauldron
      {
        x: 0.112,
        y: 0.275,
        w: 0.106,
        h: 0.215,
        sortY: 0.488,
        clipShape: 'ellipse',
      },
      // Lower U-lab table with mortar & pestle sticking up
      {
        x: 0.230,
        y: 0.548,
        w: 0.158,
        h: 0.160,
        sortY: 0.706,
        stripFloor: {
          samples: [[0.240, 0.556], [0.305, 0.556], [0.320, 0.575]],
          tol: 48,
          outlineLuma: 52,
          solidY: 0.618,
        },
      },
      // Scale counter — strip wood + green rug cleanly around golden balance scale & register!
      {
        x: 0.534,
        y: 0.435,
        w: 0.198,
        h: 0.218,
        sortY: 0.648,
        stripFloor: {
          samples: [[0.560, 0.445], [0.650, 0.445], [0.710, 0.445], [0.625, 0.460], [0.690, 0.470]],
          tol: 58,
          outlineLuma: 62,
          solidY: 0.542,
        },
      },
      // Display case with bread/bottles
      {
        x: 0.732,
        y: 0.462,
        w: 0.136,
        h: 0.190,
        sortY: 0.648,
        stripFloor: {
          samples: [[0.738, 0.472], [0.800, 0.472], [0.860, 0.472]],
          tol: 58,
          outlineLuma: 60,
          solidY: 0.502,
        },
      },
      // Front doorway plant with wood-floor alpha mask
      {
        x: 0.388,
        y: 0.645,
        w: 0.056,
        h: 0.206,
        sortY: 0.848,
        stripFloor: {
          samples: [[0.394, 0.655], [0.438, 0.655], [0.394, 0.740], [0.438, 0.740]],
          tol: 56,
          outlineLuma: 58,
          solidY: 0.818,
        },
      },
      // Full doorway & open swinging door leaf — passable 360° & turns translucent on overlap
      { x: 0.446, y: 0.660, w: 0.106, h: 0.260, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-guild-hall': {
    walkArea: { xMin: 0.048, xMax: 0.952, yMin: 0.415, yMax: 0.895 },
    charScale: 1.04,
    exitZone: {
      xMin: 0.448,
      xMax: 0.552,
      yMin: 0.862,
      yMax: 0.900,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.61 },
    npcSpot: { x: 0.50, y: 0.368 },
    colliders: [
      { x: 0.405, y: 0.340, w: 0.190, h: 0.090, shape: 'ellipse', kind: 'prop', label: 'Meja Resepsionis' },
      { x: 0.048, y: 0.340, w: 0.088, h: 0.195, shape: 'poly', points: [[0.048, 0.340], [0.132, 0.340], [0.132, 0.400], [0.068, 0.535], [0.048, 0.535]], kind: 'wall', label: 'Papan Misi Kiri' },
      { x: 0.145, y: 0.340, w: 0.118, h: 0.062, kind: 'prop', label: 'Papan Misi Belakang' },
      { x: 0.728, y: 0.340, w: 0.148, h: 0.062, kind: 'prop', label: 'Lemari Piala & Rak' },
      { x: 0.878, y: 0.340, w: 0.072, h: 0.165, shape: 'poly', points: [[0.878, 0.340], [0.952, 0.340], [0.952, 0.505], [0.922, 0.505], [0.878, 0.410]], kind: 'wall', label: 'Rak Kanan' },
      { x: 0.062, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 1' },
      { x: 0.096, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Misi Kiri' },
      { x: 0.220, y: 0.625, w: 0.036, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Lilin Kiri' },
      { x: 0.104, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Kiri' },
      { x: 0.266, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Misi Tengah' },
      { x: 0.388, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 2' },
      { x: 0.274, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Tengah' },
      { x: 0.602, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 3' },
      { x: 0.638, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Misi Kanan' },
      { x: 0.774, y: 0.625, w: 0.036, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Lilin Kanan' },
      { x: 0.644, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Kanan' },
      { x: 0.810, y: 0.578, w: 0.032, h: 0.050, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 4' },
      { x: 0.846, y: 0.515, w: 0.072, h: 0.145, kind: 'prop', label: 'Meja Ujung' },
      { x: 0.922, y: 0.525, w: 0.030, h: 0.140, kind: 'prop', label: 'Bangku Ujung' },
      { x: 0.882, y: 0.710, w: 0.068, h: 0.095, shape: 'ellipse', kind: 'prop', label: 'Tong Minuman' },
      { x: 0.052, y: 0.745, w: 0.048, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      // Flanking lower walls outside double doors
      { x: 0.040, y: 0.818, w: 0.400, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.560, y: 0.818, w: 0.400, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // Reception desk curved U-shaped silhouette — crisp open bay above y=0.322 so Aldric stands cleanly visible with no brick wall over him
      {
        x: 0.400,
        y: 0.280,
        w: 0.200,
        h: 0.152,
        sortY: 0.432,
        clipShape: 'poly',
        clipPoints: [
          [0.400, 0.280],
          [0.448, 0.280],
          [0.452, 0.318],
          [0.482, 0.326],
          [0.482, 0.322],
          [0.518, 0.322],
          [0.518, 0.326],
          [0.548, 0.318],
          [0.552, 0.280],
          [0.598, 0.280],
          [0.598, 0.432],
          [0.400, 0.432],
        ],
      },
      // Mission tables with tight silhouette cutouts
      { x: 0.094, y: 0.530, w: 0.122, h: 0.106, sortY: 0.632 },
      { x: 0.264, y: 0.530, w: 0.122, h: 0.106, sortY: 0.632 },
      { x: 0.636, y: 0.530, w: 0.122, h: 0.106, sortY: 0.632 },
      { x: 0.102, y: 0.672, w: 0.102, h: 0.066, sortY: 0.735 },
      { x: 0.272, y: 0.672, w: 0.102, h: 0.066, sortY: 0.735 },
      { x: 0.642, y: 0.672, w: 0.102, h: 0.066, sortY: 0.735 },
      // Double doors — passable 360° & turns translucent on overlap
      { x: 0.438, y: 0.715, w: 0.124, h: 0.205, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-tavern-inn': {
    walkArea: { xMin: 0.048, xMax: 0.952, yMin: 0.400, yMax: 0.895 },
    charScale: 1.12,
    exitZone: {
      xMin: 0.448,
      xMax: 0.552,
      yMin: 0.862,
      yMax: 0.900,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.61 },
    npcSpot: { x: 0.50, y: 0.468 },
    colliders: [
      { x: 0.155, y: 0.340, w: 0.098, h: 0.056, kind: 'prop', label: 'Perapian' },
      { x: 0.320, y: 0.340, w: 0.362, h: 0.090, shape: 'poly', points: [[0.320, 0.340], [0.682, 0.340], [0.682, 0.398], [0.652, 0.430], [0.352, 0.430], [0.320, 0.398]], kind: 'prop', label: 'Meja Bar' },
      { x: 0.692, y: 0.340, w: 0.040, h: 0.030, shape: 'ellipse', kind: 'prop', label: 'Tong' },
      { x: 0.734, y: 0.080, w: 0.220, h: 0.665, kind: 'wall', label: 'Area Kamar & Tangga' },
      { x: 0.086, y: 0.514, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kiri Atas L' },
      { x: 0.118, y: 0.462, w: 0.080, h: 0.105, shape: 'ellipse', kind: 'prop', label: 'Meja Kiri Atas' },
      { x: 0.200, y: 0.514, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kiri Atas R' },
      { x: 0.082, y: 0.736, w: 0.034, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Stool Kiri Bawah L' },
      { x: 0.112, y: 0.684, w: 0.080, h: 0.104, shape: 'ellipse', kind: 'prop', label: 'Meja Kiri Bawah' },
      { x: 0.286, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Atas L' },
      { x: 0.318, y: 0.520, w: 0.080, h: 0.108, shape: 'ellipse', kind: 'prop', label: 'Meja Tengah Atas' },
      { x: 0.400, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Atas R' },
      { x: 0.264, y: 0.736, w: 0.034, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Bawah L' },
      { x: 0.296, y: 0.684, w: 0.080, h: 0.104, shape: 'ellipse', kind: 'prop', label: 'Meja Tengah Bawah' },
      { x: 0.378, y: 0.736, w: 0.034, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Bawah R' },
      { x: 0.572, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kanan L' },
      { x: 0.606, y: 0.522, w: 0.080, h: 0.108, shape: 'ellipse', kind: 'prop', label: 'Meja Kanan' },
      { x: 0.688, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kanan R' },
      { x: 0.040, y: 0.818, w: 0.400, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.560, y: 0.818, w: 0.400, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      {
        x: 0.318,
        y: 0.260,
        w: 0.366,
        h: 0.172,
        sortY: 0.428,
        clipShape: 'poly',
        clipPoints: [
          [0.320, 0.260],
          [0.682, 0.260],
          [0.682, 0.402],
          [0.654, 0.432],
          [0.350, 0.432],
          [0.318, 0.402],
        ],
      },
      // 5 round candlelit tables — outline-aware brown-plank stripping so zero horizontal cuts hit MC
      {
        x: 0.114,
        y: 0.435,
        w: 0.088,
        h: 0.145,
        sortY: 0.576,
        stripFloor: {
          samples: [[0.120, 0.442], [0.194, 0.442], [0.120, 0.545], [0.194, 0.545]],
          tol: 48,
          outlineLuma: 38,
          solidY: 0.545,
        },
      },
      {
        x: 0.108,
        y: 0.660,
        w: 0.088,
        h: 0.140,
        sortY: 0.796,
        stripFloor: {
          samples: [[0.114, 0.668], [0.188, 0.668], [0.114, 0.768], [0.188, 0.768]],
          tol: 48,
          outlineLuma: 38,
          solidY: 0.765,
        },
      },
      {
        x: 0.314,
        y: 0.495,
        w: 0.088,
        h: 0.145,
        sortY: 0.636,
        stripFloor: {
          samples: [[0.320, 0.502], [0.394, 0.502], [0.320, 0.605], [0.394, 0.605]],
          tol: 48,
          outlineLuma: 38,
          solidY: 0.605,
        },
      },
      {
        x: 0.292,
        y: 0.660,
        w: 0.088,
        h: 0.140,
        sortY: 0.796,
        stripFloor: {
          samples: [[0.298, 0.668], [0.372, 0.668], [0.298, 0.768], [0.372, 0.768]],
          tol: 48,
          outlineLuma: 38,
          solidY: 0.765,
        },
      },
      {
        x: 0.602,
        y: 0.495,
        w: 0.088,
        h: 0.145,
        sortY: 0.636,
        stripFloor: {
          samples: [[0.608, 0.502], [0.682, 0.502], [0.608, 0.605], [0.682, 0.605]],
          tol: 48,
          outlineLuma: 38,
          solidY: 0.605,
        },
      },
      // Double doors — passable 360° & turns translucent on overlap
      { x: 0.438, y: 0.715, w: 0.124, h: 0.205, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-magic-academy': {
    walkArea: { xMin: 0.048, xMax: 0.952, yMin: 0.420, yMax: 0.895 },
    charScale: 1.04,
    exitZone: {
      xMin: 0.448,
      xMax: 0.552,
      yMin: 0.862,
      yMax: 0.900,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.60 },
    npcSpot: { x: 0.50, y: 0.470 },
    colliders: [
      { x: 0.376, y: 0.340, w: 0.248, h: 0.118, shape: 'poly', points: [[0.376, 0.340], [0.624, 0.340], [0.624, 0.415], [0.588, 0.458], [0.412, 0.458], [0.376, 0.415]], kind: 'prop', label: 'Podium & Bola Langit' },
      { x: 0.048, y: 0.340, w: 0.072, h: 0.160, shape: 'poly', points: [[0.048, 0.340], [0.120, 0.340], [0.120, 0.410], [0.068, 0.500], [0.048, 0.500]], kind: 'wall', label: 'Rak Buku Sisi Kiri' },
      { x: 0.880, y: 0.340, w: 0.072, h: 0.160, shape: 'poly', points: [[0.880, 0.340], [0.952, 0.340], [0.952, 0.500], [0.928, 0.500], [0.880, 0.410]], kind: 'wall', label: 'Rak Buku Sisi Kanan' },
      { x: 0.062, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 1' },
      { x: 0.096, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Studi Kiri' },
      { x: 0.220, y: 0.625, w: 0.036, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Lilin Kiri' },
      { x: 0.104, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Kiri' },
      { x: 0.266, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Studi Tengah' },
      { x: 0.274, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Tengah' },
      { x: 0.602, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 2' },
      { x: 0.638, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Studi Kanan' },
      { x: 0.774, y: 0.625, w: 0.036, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Lilin Kanan' },
      { x: 0.644, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Kanan' },
      { x: 0.810, y: 0.578, w: 0.032, h: 0.050, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 3' },
      { x: 0.846, y: 0.515, w: 0.072, h: 0.145, kind: 'prop', label: 'Meja Ujung' },
      { x: 0.922, y: 0.525, w: 0.030, h: 0.140, kind: 'prop', label: 'Bangku Ujung' },
      { x: 0.882, y: 0.710, w: 0.068, h: 0.095, shape: 'ellipse', kind: 'prop', label: 'Tong' },
      { x: 0.056, y: 0.745, w: 0.130, h: 0.075, shape: 'ellipse', kind: 'prop', label: 'Pojok Baca' },
      { x: 0.252, y: 0.790, w: 0.135, h: 0.038, kind: 'prop', label: 'Meja Kecil' },
      { x: 0.040, y: 0.818, w: 0.400, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.560, y: 0.818, w: 0.400, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // Study desks with lamps/inkwells/quills cleanly masked against floor
      {
        x: 0.092,
        y: 0.495,
        w: 0.126,
        h: 0.140,
        sortY: 0.632,
        stripFloor: {
          samples: [[0.140, 0.502], [0.168, 0.502], [0.100, 0.502]],
          tol: 46,
          outlineLuma: 48,
          solidY: 0.545,
        },
      },
      {
        x: 0.262,
        y: 0.495,
        w: 0.126,
        h: 0.140,
        sortY: 0.632,
        stripFloor: {
          samples: [[0.310, 0.502], [0.338, 0.502], [0.270, 0.502]],
          tol: 46,
          outlineLuma: 48,
          solidY: 0.545,
        },
      },
      {
        x: 0.634,
        y: 0.495,
        w: 0.126,
        h: 0.140,
        sortY: 0.632,
        stripFloor: {
          samples: [[0.680, 0.502], [0.710, 0.502], [0.642, 0.502]],
          tol: 46,
          outlineLuma: 48,
          solidY: 0.545,
        },
      },
      // Front benches
      { x: 0.102, y: 0.672, w: 0.102, h: 0.066, sortY: 0.735 },
      { x: 0.272, y: 0.672, w: 0.102, h: 0.066, sortY: 0.735 },
      { x: 0.642, y: 0.672, w: 0.102, h: 0.066, sortY: 0.735 },
      // Double doors — passable 360° & turns translucent on overlap
      { x: 0.438, y: 0.715, w: 0.124, h: 0.205, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-cathedral': {
    walkArea: { xMin: 0.052, xMax: 0.948, yMin: 0.425, yMax: 0.890 },
    charScale: 1.02,
    exitZone: {
      xMin: 0.448,
      xMax: 0.552,
      yMin: 0.858,
      yMax: 0.895,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.60 },
    npcSpot: { x: 0.50, y: 0.495 },
    colliders: [
      { x: 0.352, y: 0.340, w: 0.296, h: 0.145, shape: 'poly', points: [[0.352, 0.340], [0.648, 0.340], [0.648, 0.455], [0.625, 0.485], [0.375, 0.485], [0.352, 0.455]], kind: 'prop', label: 'Altar' },
      { x: 0.052, y: 0.560, w: 0.088, h: 0.165, shape: 'ellipse', kind: 'prop', label: 'Air Mancur Kiri' },
      { x: 0.860, y: 0.560, w: 0.088, h: 0.165, shape: 'ellipse', kind: 'prop', label: 'Air Mancur Kanan' },
      { x: 0.194, y: 0.080, w: 0.044, h: 0.350, kind: 'wall', label: 'Pilar Kiri Atas' },
      { x: 0.194, y: 0.675, w: 0.042, h: 0.145, kind: 'wall', label: 'Pilar Kiri Bawah' },
      { x: 0.764, y: 0.080, w: 0.044, h: 0.350, kind: 'wall', label: 'Pilar Kanan Atas' },
      { x: 0.764, y: 0.675, w: 0.042, h: 0.145, kind: 'wall', label: 'Pilar Kanan Bawah' },
      { x: 0.276, y: 0.540, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kiri 1' },
      { x: 0.276, y: 0.618, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kiri 2' },
      { x: 0.276, y: 0.695, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kiri 3' },
      { x: 0.276, y: 0.768, w: 0.124, h: 0.046, kind: 'prop', label: 'Bangku Kiri 4' },
      { x: 0.600, y: 0.540, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kanan 1' },
      { x: 0.600, y: 0.618, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kanan 2' },
      { x: 0.600, y: 0.695, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kanan 3' },
      { x: 0.600, y: 0.768, w: 0.124, h: 0.046, kind: 'prop', label: 'Bangku Kanan 4' },
      { x: 0.044, y: 0.818, w: 0.396, h: 0.085, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.560, y: 0.818, w: 0.396, h: 0.085, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // Pews stripped cleanly of cream marble background along curved tops & side corners
      ...[0.515, 0.592, 0.670, 0.744].flatMap((y): InteriorOccluder[] => [
        {
          x: 0.272,
          y,
          w: 0.132,
          h: 0.075,
          sortY: y + 0.073,
          stripFloor: {
            samples: [[0.276, y + 0.008], [0.400, y + 0.008], [0.338, y + 0.004]],
            tol: 58,
            outlineLuma: 62,
            solidY: y + 0.030,
          },
        },
        {
          x: 0.596,
          y,
          w: 0.132,
          h: 0.075,
          sortY: y + 0.073,
          stripFloor: {
            samples: [[0.600, y + 0.008], [0.724, y + 0.008], [0.662, y + 0.004]],
            tol: 58,
            outlineLuma: 62,
            solidY: y + 0.030,
          },
        },
      ]),
      // Front stone pillars with smooth archway fade
      { x: 0.194, y: 0.440, w: 0.044, h: 0.375, sortY: 0.815, isArch: true },
      { x: 0.764, y: 0.440, w: 0.044, h: 0.375, sortY: 0.815, isArch: true },
      // Double doors — passable 360° & turns translucent on overlap
      { x: 0.438, y: 0.706, w: 0.124, h: 0.210, sortY: 0.916, isDoor: true },
    ],
  },

  'p1-room-template-town-hall': {
    walkArea: { xMin: 0.052, xMax: 0.948, yMin: 0.420, yMax: 0.895 },
    charScale: 1.00,
    exitZone: {
      xMin: 0.448,
      xMax: 0.552,
      yMin: 0.862,
      yMax: 0.900,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.60 },
    npcSpot: { x: 0.50, y: 0.468 },
    stripMagenta: true,
    colliders: [
      { x: 0.436, y: 0.340, w: 0.128, h: 0.092, kind: 'prop', label: 'Meja Wali Kota' },
      { x: 0.050, y: 0.340, w: 0.072, h: 0.160, shape: 'poly', points: [[0.050, 0.340], [0.122, 0.340], [0.122, 0.415], [0.068, 0.500], [0.050, 0.500]], kind: 'wall', label: 'Rak Buku Sisi Kiri' },
      { x: 0.878, y: 0.340, w: 0.072, h: 0.160, shape: 'poly', points: [[0.878, 0.340], [0.950, 0.340], [0.950, 0.500], [0.928, 0.500], [0.878, 0.415]], kind: 'wall', label: 'Rak Buku Sisi Kanan' },
      { x: 0.130, y: 0.542, w: 0.198, h: 0.145, kind: 'prop', label: 'Meja Peta' },
      { x: 0.162, y: 0.492, w: 0.042, h: 0.052, kind: 'prop', label: 'Kursi Atas Kiri' },
      { x: 0.254, y: 0.492, w: 0.042, h: 0.052, kind: 'prop', label: 'Kursi Atas Kanan' },
      { x: 0.162, y: 0.684, w: 0.042, h: 0.062, kind: 'prop', label: 'Kursi Bawah Kiri' },
      { x: 0.254, y: 0.684, w: 0.042, h: 0.062, kind: 'prop', label: 'Kursi Bawah Kanan' },
      { x: 0.722, y: 0.592, w: 0.142, h: 0.118, kind: 'prop', label: 'Papan Pengumuman' },
      { x: 0.872, y: 0.658, w: 0.036, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Lilin Kanan' },
      { x: 0.668, y: 0.660, w: 0.046, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah' },
      { x: 0.054, y: 0.742, w: 0.048, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      { x: 0.896, y: 0.742, w: 0.048, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Kanan' },
      { x: 0.044, y: 0.818, w: 0.396, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.560, y: 0.818, w: 0.396, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      {
        x: 0.432,
        y: 0.305,
        w: 0.136,
        h: 0.130,
        sortY: 0.432,
        stripFloor: {
          samples: [[0.442, 0.315], [0.556, 0.315], [0.478, 0.315]],
          tol: 46,
          outlineLuma: 48,
          solidY: 0.355,
        },
      },
      // Map meeting table + 4 chairs stripped cleanly of checkered tiles between chairs!
      {
        x: 0.124,
        y: 0.472,
        w: 0.210,
        h: 0.278,
        sortY: 0.744,
        stripFloor: {
          samples: [[0.132, 0.482], [0.228, 0.482], [0.326, 0.482], [0.132, 0.525], [0.326, 0.525]],
          tol: 56,
          outlineLuma: 58,
          solidY: 0.675,
        },
      },
      // Notice board with curved top edge stripped cleanly of checkered tiles
      {
        x: 0.718,
        y: 0.495,
        w: 0.152,
        h: 0.220,
        sortY: 0.710,
        stripFloor: {
          samples: [[0.726, 0.505], [0.862, 0.505], [0.750, 0.505]],
          tol: 56,
          outlineLuma: 58,
          solidY: 0.545,
        },
      },
      // Double doors — passable 360° & turns translucent on overlap
      { x: 0.438, y: 0.715, w: 0.124, h: 0.205, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-general-store': {
    walkArea: { xMin: 0.098, xMax: 0.908, yMin: 0.400, yMax: 0.910 },
    charScale: 1.24,
    exitZone: {
      xMin: 0.440,
      xMax: 0.560,
      yMin: 0.880,
      yMax: 0.915,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.432, y: 0.660, w: 0.136, h: 0.280 },
    },
    spawn: { x: 0.50, y: 0.735 },
    npcSpot: { x: 0.530, y: 0.435 },
    stripMagenta: true,
    colliders: [
      { x: 0.100, y: 0.340, w: 0.105, h: 0.158, kind: 'prop', label: 'Tong Buah Atas' },
      { x: 0.102, y: 0.515, w: 0.056, h: 0.175, kind: 'prop', label: 'Tong Sayur' },
      { x: 0.102, y: 0.708, w: 0.098, h: 0.142, shape: 'ellipse', kind: 'prop', label: 'Karung Biji' },
      { x: 0.210, y: 0.340, w: 0.128, h: 0.088, shape: 'ellipse', kind: 'prop', label: 'Karung Tepung Atas' },
      { x: 0.244, y: 0.625, w: 0.088, h: 0.205, kind: 'prop', label: 'Rak Sayur' },
      // Pixel-verified 14-vertex polygon hugging the exact curved outer rim of Meja Kasir U
      {
        shape: 'poly',
        points: [
          [0.344, 0.340],
          [0.718, 0.340],
          [0.718, 0.505],
          [0.716, 0.535],
          [0.708, 0.556],
          [0.692, 0.575],
          [0.668, 0.588],
          [0.400, 0.588],
          [0.378, 0.576],
          [0.364, 0.556],
          [0.354, 0.532],
          [0.346, 0.498],
          [0.344, 0.450],
        ],
        kind: 'prop',
        label: 'Meja Kasir U',
      },
      { x: 0.732, y: 0.340, w: 0.170, h: 0.068, kind: 'prop', label: 'Tanaman Atas Kanan' },
      { x: 0.796, y: 0.460, w: 0.106, h: 0.205, kind: 'prop', label: 'Rak Herbal' },
      { x: 0.786, y: 0.768, w: 0.064, h: 0.084, shape: 'ellipse', kind: 'prop', label: 'Keranjang Alat 1' },
      { x: 0.852, y: 0.768, w: 0.054, h: 0.084, shape: 'ellipse', kind: 'prop', label: 'Keranjang Alat 2' },
      // Flanking lower walls outside stone archway opening (archway itself is 100% passable & translucent)
      { x: 0.090, y: 0.856, w: 0.344, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.566, y: 0.856, w: 0.350, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // Peaked produce rack
      {
        x: 0.238,
        y: 0.505,
        w: 0.098,
        h: 0.325,
        sortY: 0.825,
        stripFloor: {
          samples: [[0.244, 0.515], [0.330, 0.515], [0.244, 0.560], [0.330, 0.560]],
          tol: 56,
          outlineLuma: 58,
          solidY: 0.600,
        },
      },
      // U-shaped shop counter — strip wood floor inside the U cleanly around candy jar, register & fabric!
      {
        x: 0.338,
        y: 0.400,
        w: 0.382,
        h: 0.194,
        sortY: 0.592,
        stripFloor: {
          samples: [[0.460, 0.415], [0.540, 0.420], [0.585, 0.420], [0.405, 0.420], [0.640, 0.420]],
          tol: 56,
          outlineLuma: 60,
          solidY: 0.512,
        },
      },
      // Full stone archway — passable 360° & turns translucent on overlap
      { x: 0.430, y: 0.656, w: 0.140, h: 0.264, sortY: 0.920, isDoor: true },
    ],
  },

  'p1-room-template-greenhouse': {
    walkArea: { xMin: 0.078, xMax: 0.922, yMin: 0.415, yMax: 0.916 },
    charScale: 1.20,
    exitZone: {
      xMin: 0.424,
      xMax: 0.576,
      yMin: 0.884,
      yMax: 0.920,
      matX: 0.432,
      matW: 0.136,
      matY: 0.952,
      clickBox: { x: 0.422, y: 0.655, w: 0.156, h: 0.285 },
    },
    spawn: { x: 0.50, y: 0.60 },
    npcSpot: { x: 0.50, y: 0.535 },
    stripMagenta: true,
    colliders: [
      // Pixel-verified slanted potting bench hugging the exact wooden front edge & watering cans
      {
        shape: 'poly',
        points: [
          [0.060, 0.375],
          [0.220, 0.375],
          [0.220, 0.455],
          [0.194, 0.495],
          [0.178, 0.565],
          [0.168, 0.635],
          [0.160, 0.712],
          [0.060, 0.712],
        ],
        kind: 'prop',
        label: 'Meja Tanam Kiri',
      },
      { x: 0.194, y: 0.402, w: 0.066, h: 0.058, shape: 'ellipse', kind: 'prop', label: 'Gembor & Pot' },
      {
        shape: 'poly',
        points: [[0.060, 0.710], [0.158, 0.710], [0.198, 0.865], [0.060, 0.865]],
        kind: 'prop',
        label: 'Pot Kiri Bawah',
      },
      { x: 0.448, y: 0.402, w: 0.104, h: 0.088, shape: 'ellipse', kind: 'prop', label: 'Air Mancur Kristal' },
      { x: 0.252, y: 0.492, w: 0.178, h: 0.094, kind: 'prop', label: 'Bed Tanaman Kiri Atas' },
      { x: 0.572, y: 0.492, w: 0.178, h: 0.094, kind: 'prop', label: 'Bed Tanaman Kanan Atas' },
      { x: 0.230, y: 0.698, w: 0.194, h: 0.096, kind: 'prop', label: 'Bed Tanaman Kiri Bawah' },
      { x: 0.578, y: 0.698, w: 0.194, h: 0.096, kind: 'prop', label: 'Bed Tanaman Kanan Bawah' },
      { x: 0.785, y: 0.422, w: 0.052, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Jamur Atas' },
      {
        shape: 'poly',
        points: [[0.822, 0.415], [0.940, 0.415], [0.940, 0.665], [0.835, 0.665]],
        kind: 'prop',
        label: 'Rak Tanaman Kanan',
      },
      { x: 0.856, y: 0.652, w: 0.044, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Jamur Biru Tengah' },
      {
        shape: 'poly',
        points: [[0.818, 0.785], [0.940, 0.690], [0.940, 0.865], [0.818, 0.865]],
        kind: 'prop',
        label: 'Jamur & Mawar Kanan Bawah',
      },
      // Flanking lower walls outside wrought-iron gate (gate itself is 100% passable & translucent)
      { x: 0.068, y: 0.858, w: 0.354, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.578, y: 0.858, w: 0.354, h: 0.070, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      // 4 raised planter beds with outline-aware gravel/stone stripping around tall ferns, flowers & crystals!
      // Upper planter beds start at y=0.422 (BELOW dark glass-wall sill & vertical posts!) with moss/gravel stripping
      {
        x: 0.246,
        y: 0.422,
        w: 0.190,
        h: 0.164,
        sortY: 0.584,
        stripFloor: {
          samples: [[0.440, 0.460], [0.218, 0.650], [0.326, 0.610], [0.432, 0.650], [0.350, 0.424]],
          tol: 48,
          outlineLuma: 46,
          solidY: 0.494,
        },
      },
      {
        x: 0.566,
        y: 0.422,
        w: 0.190,
        h: 0.164,
        sortY: 0.584,
        stripFloor: {
          samples: [[0.556, 0.440], [0.580, 0.425], [0.600, 0.428], [0.562, 0.650], [0.674, 0.610], [0.782, 0.650]],
          tol: 48,
          outlineLuma: 46,
          solidY: 0.494,
        },
      },
      {
        x: 0.224,
        y: 0.604,
        w: 0.204,
        h: 0.192,
        sortY: 0.794,
        stripFloor: {
          samples: [[0.218, 0.650], [0.326, 0.610], [0.432, 0.650], [0.440, 0.460]],
          tol: 62,
          outlineLuma: 58,
          solidY: 0.700,
        },
      },
      {
        x: 0.572,
        y: 0.604,
        w: 0.204,
        h: 0.192,
        sortY: 0.794,
        stripFloor: {
          samples: [[0.562, 0.650], [0.674, 0.610], [0.782, 0.650], [0.556, 0.440]],
          tol: 62,
          outlineLuma: 58,
          solidY: 0.700,
        },
      },
      // Center crystal fountain
      {
        x: 0.444,
        y: 0.340,
        w: 0.112,
        h: 0.152,
        sortY: 0.490,
        stripFloor: {
          samples: [[0.450, 0.348], [0.548, 0.348], [0.450, 0.400], [0.548, 0.400]],
          tol: 56,
          outlineLuma: 56,
          solidY: 0.435,
        },
      },
      // Wrought-iron front gate — passable 360° & turns translucent on overlap
      { x: 0.416, y: 0.648, w: 0.168, h: 0.292, sortY: 0.940, isDoor: true },
    ],
  },

  'p1-room-template-dark-tower': {
    walkArea: { xMin: 0.056, xMax: 0.944, yMin: 0.418, yMax: 0.895 },
    charScale: 1.04,
    exitZone: {
      xMin: 0.448,
      xMax: 0.552,
      yMin: 0.862,
      yMax: 0.900,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.695, w: 0.120, h: 0.235 },
    },
    spawn: { x: 0.50, y: 0.62 },
    npcSpot: { x: 0.50, y: 0.495 },
    stripMagenta: true,
    colliders: [
      // Crystal ball altar & purple flame braziers
      { x: 0.445, y: 0.335, w: 0.110, h: 0.105, shape: 'ellipse', kind: 'prop', label: 'Altar Kristal' },
      { x: 0.398, y: 0.345, w: 0.042, h: 0.058, shape: 'ellipse', kind: 'prop', label: 'Api Ungu Kiri' },
      { x: 0.562, y: 0.345, w: 0.042, h: 0.058, shape: 'ellipse', kind: 'prop', label: 'Api Ungu Kanan' },
      // Side stone pillars (open arch passages between them)
      { x: 0.194, y: 0.080, w: 0.044, h: 0.355, kind: 'wall', label: 'Pilar Kiri Atas' },
      { x: 0.194, y: 0.675, w: 0.042, h: 0.142, kind: 'wall', label: 'Pilar Kiri Bawah' },
      { x: 0.764, y: 0.080, w: 0.044, h: 0.355, kind: 'wall', label: 'Pilar Kanan Atas' },
      { x: 0.764, y: 0.675, w: 0.042, h: 0.142, kind: 'wall', label: 'Pilar Kanan Bawah' },
      // Gargoyle statues left & right
      { x: 0.056, y: 0.635, w: 0.050, h: 0.125, shape: 'ellipse', kind: 'prop', label: 'Gargoyle Kiri' },
      { x: 0.894, y: 0.635, w: 0.050, h: 0.125, shape: 'ellipse', kind: 'prop', label: 'Gargoyle Kanan' },
      // 4 alchemy & candle tables
      { x: 0.112, y: 0.708, w: 0.072, h: 0.098, kind: 'prop', label: 'Meja Lilin Kiri' },
      { x: 0.264, y: 0.715, w: 0.094, h: 0.090, kind: 'prop', label: 'Meja Alkimia Kiri' },
      { x: 0.644, y: 0.715, w: 0.094, h: 0.090, kind: 'prop', label: 'Meja Alkimia Kanan' },
      { x: 0.816, y: 0.708, w: 0.072, h: 0.098, kind: 'prop', label: 'Meja Lilin Kanan' },
      // Far left & right potion benches
      { x: 0.082, y: 0.515, w: 0.052, h: 0.125, kind: 'prop', label: 'Meja Ramuan Kiri' },
      { x: 0.866, y: 0.515, w: 0.052, h: 0.125, kind: 'prop', label: 'Meja Ramuan Kanan' },
      // Flanking lower walls outside skull doorway (door itself is 100% passable & translucent)
      { x: 0.048, y: 0.818, w: 0.392, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kiri' },
      { x: 0.560, y: 0.818, w: 0.392, h: 0.090, kind: 'wall', label: 'Dinding Bawah Kanan' },
    ],
    occluders: [
      { x: 0.194, y: 0.440, w: 0.044, h: 0.375, sortY: 0.815, isArch: true },
      { x: 0.764, y: 0.440, w: 0.044, h: 0.375, sortY: 0.815, isArch: true },
      { x: 0.260, y: 0.655, w: 0.102, h: 0.152, sortY: 0.805 },
      { x: 0.640, y: 0.655, w: 0.102, h: 0.152, sortY: 0.805 },
      // Skull door — passable 360° & turns translucent on overlap
      { x: 0.438, y: 0.695, w: 0.124, h: 0.225, sortY: 0.920, isDoor: true },
    ],
  },
};
