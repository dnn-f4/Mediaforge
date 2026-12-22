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

/**
 * Defines a rectangular slice extracted directly from the room template image
 * and re-drawn in Y-sorted order alongside the player and NPCs to create true
 * 2.5D foreground/background occlusion.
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
  /** Optional subtle translucency when the player stands right behind a tall arch/door leaf */
  isArch?: boolean;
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
 * natural doorway openings, and 2.5D Y-sorted foreground slices for every room template.
 * All coordinates are normalized (0..1) relative to the 16:9 (960x540) interior canvas.
 */
export const INTERIOR_LAYOUTS: Record<string, RoomInteriorConfig> = {
  'p1-room-template-player-house': {
    walkArea: { xMin: 0.098, xMax: 0.902, yMin: 0.370, yMax: 0.855 },
    // Open wooden door swings inward on the right side (x=0.498..0.542); walkway gap x=0.458..0.500
    exitZone: {
      xMin: 0.456,
      xMax: 0.502,
      yMin: 0.798,
      yMax: 0.860,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.660, w: 0.104, h: 0.280 },
    },
    // Spawn on wide-open doorway entry lane with clear walking path up, left, and right
    spawn: { x: 0.479, y: 0.740 },
    npcSpot: { x: 0.560, y: 0.465 },
    colliders: [
      // Left kitchen wall props & potted plants
      { x: 0.100, y: 0.320, w: 0.072, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Tanaman Atas' },
      { x: 0.098, y: 0.390, w: 0.056, h: 0.310, kind: 'prop', label: 'Meja Dapur / Sink / Kompor' },
      { x: 0.102, y: 0.770, w: 0.044, h: 0.080, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri Bawah' },
      { x: 0.148, y: 0.785, w: 0.040, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Pot Putih Bawah' },
      // Back wall furniture (fireplace, bookshelf, desk + round stool, chest, corner plant)
      { x: 0.208, y: 0.340, w: 0.098, h: 0.062, kind: 'prop', label: 'Perapian' },
      { x: 0.316, y: 0.340, w: 0.070, h: 0.060, kind: 'prop', label: 'Rak Buku' },
      { x: 0.395, y: 0.340, w: 0.104, h: 0.060, kind: 'prop', label: 'Meja Belajar' },
      { x: 0.422, y: 0.398, w: 0.036, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar' },
      { x: 0.550, y: 0.340, w: 0.060, h: 0.058, kind: 'prop', label: 'Peti' },
      { x: 0.620, y: 0.345, w: 0.040, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Pot Pojok' },
      // Center dining set on rug — tight foot-level hitboxes so MC glides smoothly north & south!
      { x: 0.334, y: 0.562, w: 0.048, h: 0.060, kind: 'prop', label: 'Kursi Kiri' },
      { x: 0.392, y: 0.552, w: 0.088, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Meja Bundar' },
      { x: 0.494, y: 0.562, w: 0.044, h: 0.060, kind: 'prop', label: 'Kursi Kanan' },
      // Living room / bedroom divider wall (open passage y=0.715..0.855)
      { x: 0.674, y: 0.080, w: 0.034, h: 0.635, kind: 'wall', label: 'Dinding Sekat' },
      { x: 0.618, y: 0.642, w: 0.042, h: 0.062, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah' },
      // Bedroom furniture
      { x: 0.756, y: 0.340, w: 0.110, h: 0.172, kind: 'prop', label: 'Tempat Tidur' },
      { x: 0.872, y: 0.340, w: 0.032, h: 0.060, kind: 'prop', label: 'Nakas & Lampu' },
      // Front doorway: ONLY the wooden jambs & open door leaf (starts at y=0.672 so hallway y=0.622..0.672 stays wide open!)
      { x: 0.448, y: 0.672, w: 0.010, h: 0.184, kind: 'door', label: 'Kusen Pintu Kiri' },
      { x: 0.502, y: 0.672, w: 0.046, h: 0.184, kind: 'door', label: 'Daun Pintu Kanan' },
    ],
    occluders: [
      { x: 0.098, y: 0.390, w: 0.062, h: 0.310, sortY: 0.702 },
      { x: 0.098, y: 0.705, w: 0.094, h: 0.150, sortY: 0.852 },
      { x: 0.326, y: 0.478, w: 0.062, h: 0.158, sortY: 0.624 },
      { x: 0.388, y: 0.490, w: 0.096, h: 0.148, sortY: 0.626 },
      { x: 0.486, y: 0.478, w: 0.058, h: 0.158, sortY: 0.624 },
      { x: 0.672, y: 0.420, w: 0.038, h: 0.296, sortY: 0.715 },
      { x: 0.608, y: 0.520, w: 0.062, h: 0.186, sortY: 0.704 },
      { x: 0.752, y: 0.270, w: 0.118, h: 0.246, sortY: 0.514 },
      // Only the open swinging door leaf gets subtle Y-sorted overlap (no awkward floating lintel box!)
      { x: 0.502, y: 0.668, w: 0.042, h: 0.205, sortY: 0.870, isArch: true },
    ],
  },

  'p1-room-template-bakery': {
    walkArea: { xMin: 0.098, xMax: 0.902, yMin: 0.395, yMax: 0.855 },
    exitZone: {
      xMin: 0.456,
      xMax: 0.502,
      yMin: 0.798,
      yMax: 0.860,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.660, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.479, y: 0.740 },
    npcSpot: { x: 0.555, y: 0.455 },
    colliders: [
      // Left bakery kitchen back row
      { x: 0.100, y: 0.340, w: 0.098, h: 0.062, kind: 'prop', label: 'Oven Roti' },
      { x: 0.230, y: 0.340, w: 0.068, h: 0.062, kind: 'prop', label: 'Rak Roti' },
      { x: 0.298, y: 0.340, w: 0.078, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Karung Tepung' },
      // Prep island & bottom sacks/plants
      { x: 0.098, y: 0.562, w: 0.114, h: 0.130, kind: 'prop', label: 'Meja Adonan' },
      { x: 0.100, y: 0.735, w: 0.098, h: 0.112, shape: 'ellipse', kind: 'prop', label: 'Karung Tepung Bawah' },
      { x: 0.252, y: 0.775, w: 0.036, h: 0.055, shape: 'ellipse', kind: 'prop', label: 'Karung Kecil' },
      { x: 0.286, y: 0.752, w: 0.048, h: 0.096, kind: 'prop', label: 'Meja Lampu' },
      { x: 0.340, y: 0.785, w: 0.038, h: 0.068, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      { x: 0.392, y: 0.785, w: 0.040, h: 0.065, shape: 'ellipse', kind: 'prop', label: 'Pot Pintu' },
      // Display case + cashier counter + back shelf + plant
      { x: 0.334, y: 0.480, w: 0.120, h: 0.108, kind: 'prop', label: 'Etalase Kue' },
      { x: 0.464, y: 0.502, w: 0.194, h: 0.088, kind: 'prop', label: 'Meja Kasir' },
      { x: 0.526, y: 0.345, w: 0.036, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Pot Belakang' },
      { x: 0.568, y: 0.340, w: 0.094, h: 0.058, kind: 'prop', label: 'Rak Roti Belakang' },
      // Divider wall
      { x: 0.674, y: 0.080, w: 0.034, h: 0.635, kind: 'wall', label: 'Dinding Sekat' },
      // Upper-right café round table + chairs
      { x: 0.720, y: 0.370, w: 0.044, h: 0.062, kind: 'prop', label: 'Kursi Atas Kiri' },
      { x: 0.778, y: 0.358, w: 0.072, h: 0.078, shape: 'ellipse', kind: 'prop', label: 'Meja Kafe Atas' },
      { x: 0.858, y: 0.370, w: 0.044, h: 0.062, kind: 'prop', label: 'Kursi Atas Kanan' },
      // Bottom-mid café table + chairs
      { x: 0.568, y: 0.758, w: 0.048, h: 0.088, kind: 'prop', label: 'Kursi Kiri' },
      { x: 0.618, y: 0.740, w: 0.074, h: 0.086, shape: 'ellipse', kind: 'prop', label: 'Meja Kafe Tengah' },
      { x: 0.696, y: 0.758, w: 0.046, h: 0.088, kind: 'prop', label: 'Kursi Kanan' },
      // Bottom-right café table + chairs
      { x: 0.782, y: 0.758, w: 0.044, h: 0.088, kind: 'prop', label: 'Kursi Ujung' },
      { x: 0.832, y: 0.742, w: 0.068, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Meja Kafe Kanan' },
      // Front doorway jambs & door leaf
      { x: 0.448, y: 0.672, w: 0.010, h: 0.184, kind: 'door', label: 'Kusen Pintu Kiri' },
      { x: 0.502, y: 0.672, w: 0.046, h: 0.184, kind: 'door', label: 'Daun Pintu Kanan' },
    ],
    occluders: [
      { x: 0.098, y: 0.535, w: 0.118, h: 0.165, sortY: 0.692 },
      { x: 0.330, y: 0.415, w: 0.128, h: 0.175, sortY: 0.588 },
      { x: 0.458, y: 0.420, w: 0.205, h: 0.172, sortY: 0.590 },
      { x: 0.672, y: 0.420, w: 0.038, h: 0.296, sortY: 0.715 },
      { x: 0.716, y: 0.285, w: 0.186, h: 0.175, sortY: 0.448 },
      { x: 0.564, y: 0.680, w: 0.182, h: 0.172, sortY: 0.848 },
      { x: 0.778, y: 0.680, w: 0.126, h: 0.172, sortY: 0.848 },
      { x: 0.502, y: 0.668, w: 0.042, h: 0.205, sortY: 0.870, isArch: true },
    ],
  },

  'p1-room-template-blacksmith': {
    walkArea: { xMin: 0.098, xMax: 0.902, yMin: 0.398, yMax: 0.855 },
    // Closed heavy iron door: walk right up in front of it (y=0.625..0.668) to exit cleanly!
    exitZone: {
      xMin: 0.458,
      xMax: 0.542,
      yMin: 0.620,
      yMax: 0.672,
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
      // Left bench, round anvil stump, quenching trough, bottom brazier & coal crate
      { x: 0.100, y: 0.520, w: 0.044, h: 0.180, kind: 'prop', label: 'Bangku' },
      { x: 0.100, y: 0.775, w: 0.050, h: 0.074, shape: 'ellipse', kind: 'prop', label: 'Brazier Kiri' },
      { x: 0.156, y: 0.750, w: 0.088, h: 0.098, kind: 'prop', label: 'Peti Arang Bawah' },
      { x: 0.202, y: 0.562, w: 0.072, h: 0.086, shape: 'ellipse', kind: 'prop', label: 'Landasan Tempa' },
      { x: 0.290, y: 0.548, w: 0.102, h: 0.090, kind: 'prop', label: 'Bak Air' },
      // Divider wall
      { x: 0.674, y: 0.080, w: 0.034, h: 0.530, kind: 'wall', label: 'Dinding Sekat' },
      // Right brazier & shop counter
      { x: 0.610, y: 0.642, w: 0.052, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Brazier Kanan' },
      { x: 0.668, y: 0.620, w: 0.128, h: 0.088, kind: 'prop', label: 'Meja Kasir' },
      // Right workshop wing
      { x: 0.715, y: 0.340, w: 0.062, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Tumpukan Ingot Atas' },
      { x: 0.782, y: 0.340, w: 0.120, h: 0.096, kind: 'prop', label: 'Meja Kerja' },
      { x: 0.848, y: 0.455, w: 0.056, h: 0.255, kind: 'prop', label: 'Rak Logam' },
      { x: 0.778, y: 0.790, w: 0.074, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Ingot Bawah' },
      { x: 0.858, y: 0.770, w: 0.048, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Tong Palu' },
      // Closed iron door panel (solid; exit triggers right in front of door threshold)
      { x: 0.448, y: 0.668, w: 0.104, h: 0.190, kind: 'door', label: 'Pintu Besi' },
    ],
    occluders: [
      { x: 0.196, y: 0.505, w: 0.084, h: 0.148, sortY: 0.648 },
      { x: 0.286, y: 0.515, w: 0.110, h: 0.128, sortY: 0.638 },
      { x: 0.606, y: 0.565, w: 0.058, h: 0.158, sortY: 0.720 },
      { x: 0.666, y: 0.585, w: 0.132, h: 0.126, sortY: 0.708 },
      { x: 0.672, y: 0.400, w: 0.038, h: 0.210, sortY: 0.610 },
    ],
  },

  'p1-room-template-apothecary': {
    walkArea: { xMin: 0.098, xMax: 0.902, yMin: 0.398, yMax: 0.855 },
    exitZone: {
      xMin: 0.456,
      xMax: 0.502,
      yMin: 0.798,
      yMax: 0.860,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.448, y: 0.660, w: 0.104, h: 0.280 },
    },
    spawn: { x: 0.479, y: 0.740 },
    npcSpot: { x: 0.625, y: 0.465 },
    colliders: [
      // Round glowing cauldron on stone ring
      { x: 0.115, y: 0.365, w: 0.098, h: 0.126, shape: 'ellipse', kind: 'prop', label: 'Kuali Ramuan' },
      // Left U-shaped potion lab counter
      { x: 0.232, y: 0.340, w: 0.152, h: 0.094, kind: 'prop', label: 'Meja Racik Atas' },
      { x: 0.344, y: 0.398, w: 0.040, h: 0.230, kind: 'prop', label: 'Meja Racik Sisi' },
      { x: 0.234, y: 0.625, w: 0.150, h: 0.082, kind: 'prop', label: 'Meja Racik Bawah' },
      // Left wall shelf & corner plants
      { x: 0.100, y: 0.562, w: 0.042, h: 0.145, kind: 'prop', label: 'Rak Ramuan Kiri' },
      { x: 0.102, y: 0.775, w: 0.044, h: 0.075, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      { x: 0.148, y: 0.790, w: 0.038, h: 0.062, shape: 'ellipse', kind: 'prop', label: 'Pot Putih' },
      { x: 0.396, y: 0.770, w: 0.042, h: 0.082, shape: 'ellipse', kind: 'prop', label: 'Pot Pintu' },
      // Back row potted plants & shelves
      { x: 0.394, y: 0.352, w: 0.040, h: 0.060, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah 1' },
      { x: 0.442, y: 0.352, w: 0.036, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah 2' },
      { x: 0.494, y: 0.352, w: 0.038, h: 0.046, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah 3' },
      { x: 0.544, y: 0.340, w: 0.358, h: 0.064, kind: 'prop', label: 'Rak Botol Obat' },
      // Cashier counter & glass display & right bench
      { x: 0.540, y: 0.558, w: 0.188, h: 0.088, kind: 'prop', label: 'Meja Timbangan' },
      { x: 0.735, y: 0.530, w: 0.130, h: 0.118, kind: 'prop', label: 'Etalase' },
      { x: 0.870, y: 0.460, w: 0.036, h: 0.160, kind: 'prop', label: 'Meja Kanan' },
      // Bottom right cluster of potted plants + top-right blue corner pot
      { x: 0.876, y: 0.395, w: 0.028, h: 0.044, shape: 'ellipse', kind: 'prop', label: 'Pot Biru Pojok' },
      { x: 0.772, y: 0.790, w: 0.132, h: 0.064, shape: 'ellipse', kind: 'prop', label: 'Pot Kanan Bawah' },
      { x: 0.872, y: 0.690, w: 0.036, h: 0.092, shape: 'ellipse', kind: 'prop', label: 'Pot Samping Kanan' },
      // Open wooden doorway jambs & leaf
      { x: 0.448, y: 0.672, w: 0.010, h: 0.184, kind: 'door', label: 'Kusen Pintu Kiri' },
      { x: 0.502, y: 0.672, w: 0.046, h: 0.184, kind: 'door', label: 'Daun Pintu Kanan' },
    ],
    occluders: [
      { x: 0.112, y: 0.275, w: 0.106, h: 0.215, sortY: 0.488 },
      { x: 0.230, y: 0.555, w: 0.158, h: 0.155, sortY: 0.706 },
      { x: 0.536, y: 0.482, w: 0.196, h: 0.168, sortY: 0.646 },
      { x: 0.732, y: 0.485, w: 0.136, h: 0.165, sortY: 0.646 },
      { x: 0.390, y: 0.655, w: 0.052, h: 0.195, sortY: 0.848 },
      { x: 0.502, y: 0.668, w: 0.042, h: 0.205, sortY: 0.870, isArch: true },
    ],
  },

  'p1-room-template-guild-hall': {
    walkArea: { xMin: 0.048, xMax: 0.952, yMin: 0.415, yMax: 0.818 },
    // Closed double wooden doors: walk right up in front to exit cleanly!
    exitZone: {
      xMin: 0.454,
      xMax: 0.546,
      yMin: 0.688,
      yMax: 0.738,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.61 },
    npcSpot: { x: 0.50, y: 0.460 },
    colliders: [
      // Curved guild reception desk
      { x: 0.405, y: 0.340, w: 0.190, h: 0.090, shape: 'ellipse', kind: 'prop', label: 'Meja Resepsionis' },
      // Notice board & back shelves
      { x: 0.048, y: 0.340, w: 0.088, h: 0.195, shape: 'poly', points: [[0.048, 0.340], [0.132, 0.340], [0.132, 0.400], [0.068, 0.535], [0.048, 0.535]], kind: 'wall', label: 'Papan Misi Kiri' },
      { x: 0.145, y: 0.340, w: 0.118, h: 0.062, kind: 'prop', label: 'Papan Misi Belakang' },
      { x: 0.728, y: 0.340, w: 0.148, h: 0.062, kind: 'prop', label: 'Lemari Piala & Rak' },
      { x: 0.878, y: 0.340, w: 0.072, h: 0.165, shape: 'poly', points: [[0.878, 0.340], [0.952, 0.340], [0.952, 0.505], [0.922, 0.505], [0.878, 0.410]], kind: 'wall', label: 'Rak Kanan' },
      // Left study tables, stools, candelabra, benches
      { x: 0.062, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 1' },
      { x: 0.096, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Misi Kiri' },
      { x: 0.220, y: 0.625, w: 0.036, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Lilin Kiri' },
      { x: 0.104, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Kiri' },
      // Center-left table + bench + stool
      { x: 0.266, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Misi Tengah' },
      { x: 0.388, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 2' },
      { x: 0.274, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Tengah' },
      // Right table + bench + stool + candelabra
      { x: 0.602, y: 0.590, w: 0.032, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 3' },
      { x: 0.638, y: 0.545, w: 0.118, h: 0.088, kind: 'prop', label: 'Meja Misi Kanan' },
      { x: 0.774, y: 0.625, w: 0.036, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Lilin Kanan' },
      { x: 0.644, y: 0.688, w: 0.098, h: 0.048, kind: 'prop', label: 'Bangku Kanan' },
      // Far right table + barrel + plant
      { x: 0.810, y: 0.578, w: 0.032, h: 0.050, shape: 'ellipse', kind: 'prop', label: 'Bangku Bundar 4' },
      { x: 0.846, y: 0.515, w: 0.072, h: 0.145, kind: 'prop', label: 'Meja Ujung' },
      { x: 0.922, y: 0.525, w: 0.030, h: 0.140, kind: 'prop', label: 'Bangku Ujung' },
      { x: 0.882, y: 0.710, w: 0.068, h: 0.095, shape: 'ellipse', kind: 'prop', label: 'Tong Minuman' },
      { x: 0.052, y: 0.745, w: 0.048, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      // Closed front double doors
      { x: 0.442, y: 0.730, w: 0.116, h: 0.095, kind: 'door', label: 'Pintu Ganda' },
    ],
    occluders: [
      { x: 0.402, y: 0.275, w: 0.196, h: 0.156, sortY: 0.428 },
      { x: 0.092, y: 0.505, w: 0.126, h: 0.130, sortY: 0.632 },
      { x: 0.262, y: 0.505, w: 0.126, h: 0.130, sortY: 0.632 },
      { x: 0.634, y: 0.505, w: 0.126, h: 0.130, sortY: 0.632 },
      { x: 0.100, y: 0.665, w: 0.106, h: 0.074, sortY: 0.735 },
      { x: 0.270, y: 0.665, w: 0.106, h: 0.074, sortY: 0.735 },
      { x: 0.640, y: 0.665, w: 0.106, h: 0.074, sortY: 0.735 },
    ],
  },

  'p1-room-template-tavern-inn': {
    walkArea: { xMin: 0.048, xMax: 0.952, yMin: 0.400, yMax: 0.818 },
    // Closed arched double door: walk right up in front to exit cleanly!
    exitZone: {
      xMin: 0.454,
      xMax: 0.546,
      yMin: 0.688,
      yMax: 0.738,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.61 },
    npcSpot: { x: 0.50, y: 0.468 },
    colliders: [
      // Fireplace, wood stacks, curved bar counter & barrel
      { x: 0.155, y: 0.340, w: 0.098, h: 0.056, kind: 'prop', label: 'Perapian' },
      { x: 0.320, y: 0.340, w: 0.362, h: 0.090, shape: 'poly', points: [[0.320, 0.340], [0.682, 0.340], [0.682, 0.398], [0.652, 0.430], [0.352, 0.430], [0.320, 0.398]], kind: 'prop', label: 'Meja Bar' },
      { x: 0.692, y: 0.340, w: 0.040, h: 0.030, shape: 'ellipse', kind: 'prop', label: 'Tong' },
      // Right loft/bedroom & stairs divider (solid room wall)
      { x: 0.734, y: 0.080, w: 0.220, h: 0.665, kind: 'wall', label: 'Area Kamar & Tangga' },
      // 5 ROUND tables + 10 individual ROUND stools (EXACT circular collision shapes matching screenshot!)
      // Top-left table + stools
      { x: 0.086, y: 0.514, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kiri Atas L' },
      { x: 0.118, y: 0.462, w: 0.080, h: 0.105, shape: 'ellipse', kind: 'prop', label: 'Meja Kiri Atas' },
      { x: 0.200, y: 0.514, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kiri Atas R' },
      // Bottom-left table + left stool (no right stool on this table in the art!)
      { x: 0.082, y: 0.736, w: 0.034, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Stool Kiri Bawah L' },
      { x: 0.112, y: 0.684, w: 0.080, h: 0.104, shape: 'ellipse', kind: 'prop', label: 'Meja Kiri Bawah' },
      // Top-center table + stools
      { x: 0.286, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Atas L' },
      { x: 0.318, y: 0.520, w: 0.080, h: 0.108, shape: 'ellipse', kind: 'prop', label: 'Meja Tengah Atas' },
      { x: 0.400, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Atas R' },
      // Bottom-center table + stools
      { x: 0.264, y: 0.736, w: 0.034, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Bawah L' },
      { x: 0.296, y: 0.684, w: 0.080, h: 0.104, shape: 'ellipse', kind: 'prop', label: 'Meja Tengah Bawah' },
      { x: 0.378, y: 0.736, w: 0.034, h: 0.054, shape: 'ellipse', kind: 'prop', label: 'Stool Tengah Bawah R' },
      // Right table + stools
      { x: 0.572, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kanan L' },
      { x: 0.606, y: 0.522, w: 0.080, h: 0.108, shape: 'ellipse', kind: 'prop', label: 'Meja Kanan' },
      { x: 0.688, y: 0.576, w: 0.034, h: 0.052, shape: 'ellipse', kind: 'prop', label: 'Stool Kanan R' },
      // Closed front double doors
      { x: 0.442, y: 0.730, w: 0.116, h: 0.095, kind: 'door', label: 'Pintu Ganda' },
    ],
    occluders: [
      { x: 0.318, y: 0.260, w: 0.366, h: 0.172, sortY: 0.428 },
      { x: 0.114, y: 0.435, w: 0.088, h: 0.145, sortY: 0.576 },
      { x: 0.108, y: 0.660, w: 0.088, h: 0.140, sortY: 0.796 },
      { x: 0.314, y: 0.495, w: 0.088, h: 0.145, sortY: 0.636 },
      { x: 0.292, y: 0.660, w: 0.088, h: 0.140, sortY: 0.796 },
      { x: 0.602, y: 0.495, w: 0.088, h: 0.145, sortY: 0.636 },
    ],
  },

  'p1-room-template-magic-academy': {
    walkArea: { xMin: 0.048, xMax: 0.952, yMin: 0.420, yMax: 0.818 },
    exitZone: {
      xMin: 0.454,
      xMax: 0.546,
      yMin: 0.688,
      yMax: 0.738,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.60 },
    npcSpot: { x: 0.50, y: 0.470 },
    colliders: [
      // Back podium / armillary sphere + angled bookshelves
      { x: 0.376, y: 0.340, w: 0.248, h: 0.118, shape: 'poly', points: [[0.376, 0.340], [0.624, 0.340], [0.624, 0.415], [0.588, 0.458], [0.412, 0.458], [0.376, 0.415]], kind: 'prop', label: 'Podium & Bola Langit' },
      { x: 0.048, y: 0.340, w: 0.072, h: 0.160, shape: 'poly', points: [[0.048, 0.340], [0.120, 0.340], [0.120, 0.410], [0.068, 0.500], [0.048, 0.500]], kind: 'wall', label: 'Rak Buku Sisi Kiri' },
      { x: 0.880, y: 0.340, w: 0.072, h: 0.160, shape: 'poly', points: [[0.880, 0.340], [0.952, 0.340], [0.952, 0.500], [0.928, 0.500], [0.880, 0.410]], kind: 'wall', label: 'Rak Buku Sisi Kanan' },
      // Desks, stools, candelabra, benches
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
      // Cushion reading corner & small table
      { x: 0.056, y: 0.745, w: 0.130, h: 0.075, shape: 'ellipse', kind: 'prop', label: 'Pojok Baca' },
      { x: 0.252, y: 0.790, w: 0.135, h: 0.038, kind: 'prop', label: 'Meja Kecil' },
      // Closed front double doors
      { x: 0.442, y: 0.730, w: 0.116, h: 0.095, kind: 'door', label: 'Pintu Ganda' },
    ],
    occluders: [
      { x: 0.092, y: 0.505, w: 0.126, h: 0.130, sortY: 0.632 },
      { x: 0.262, y: 0.505, w: 0.126, h: 0.130, sortY: 0.632 },
      { x: 0.634, y: 0.505, w: 0.126, h: 0.130, sortY: 0.632 },
    ],
  },

  'p1-room-template-cathedral': {
    walkArea: { xMin: 0.052, xMax: 0.948, yMin: 0.425, yMax: 0.818 },
    exitZone: {
      xMin: 0.454,
      xMax: 0.546,
      yMin: 0.688,
      yMax: 0.738,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.440, y: 0.718, w: 0.120, h: 0.200 },
    },
    spawn: { x: 0.50, y: 0.60 },
    npcSpot: { x: 0.50, y: 0.495 },
    colliders: [
      // Altar dais
      { x: 0.352, y: 0.340, w: 0.296, h: 0.145, shape: 'poly', points: [[0.352, 0.340], [0.648, 0.340], [0.648, 0.455], [0.625, 0.485], [0.375, 0.485], [0.352, 0.455]], kind: 'prop', label: 'Altar' },
      // Curved side chapel fountains
      { x: 0.052, y: 0.560, w: 0.088, h: 0.165, shape: 'ellipse', kind: 'prop', label: 'Air Mancur Kiri' },
      { x: 0.860, y: 0.560, w: 0.088, h: 0.165, shape: 'ellipse', kind: 'prop', label: 'Air Mancur Kanan' },
      // Dividing stone walls + front pillars (passages between them)
      { x: 0.194, y: 0.080, w: 0.044, h: 0.350, kind: 'wall', label: 'Pilar Kiri Atas' },
      { x: 0.194, y: 0.675, w: 0.042, h: 0.145, kind: 'wall', label: 'Pilar Kiri Bawah' },
      { x: 0.764, y: 0.080, w: 0.044, h: 0.350, kind: 'wall', label: 'Pilar Kanan Atas' },
      { x: 0.764, y: 0.675, w: 0.042, h: 0.145, kind: 'wall', label: 'Pilar Kanan Bawah' },
      // 4 rows of wooden pews left & right
      { x: 0.276, y: 0.540, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kiri 1' },
      { x: 0.276, y: 0.618, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kiri 2' },
      { x: 0.276, y: 0.695, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kiri 3' },
      { x: 0.276, y: 0.768, w: 0.124, h: 0.046, kind: 'prop', label: 'Bangku Kiri 4' },
      { x: 0.600, y: 0.540, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kanan 1' },
      { x: 0.600, y: 0.618, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kanan 2' },
      { x: 0.600, y: 0.695, w: 0.124, h: 0.048, kind: 'prop', label: 'Bangku Kanan 3' },
      { x: 0.600, y: 0.768, w: 0.124, h: 0.046, kind: 'prop', label: 'Bangku Kanan 4' },
      // Closed arched double door
      { x: 0.442, y: 0.730, w: 0.116, h: 0.095, kind: 'door', label: 'Pintu Katedral' },
    ],
    occluders: [
      { x: 0.272, y: 0.515, w: 0.132, h: 0.075, sortY: 0.588 },
      { x: 0.272, y: 0.592, w: 0.132, h: 0.075, sortY: 0.666 },
      { x: 0.272, y: 0.670, w: 0.132, h: 0.075, sortY: 0.742 },
      { x: 0.272, y: 0.744, w: 0.132, h: 0.075, sortY: 0.816 },
      { x: 0.596, y: 0.515, w: 0.132, h: 0.075, sortY: 0.588 },
      { x: 0.596, y: 0.592, w: 0.132, h: 0.075, sortY: 0.666 },
      { x: 0.596, y: 0.670, w: 0.132, h: 0.075, sortY: 0.742 },
      { x: 0.596, y: 0.744, w: 0.132, h: 0.075, sortY: 0.816 },
    ],
  },

  'p1-room-template-town-hall': {
    walkArea: { xMin: 0.052, xMax: 0.948, yMin: 0.420, yMax: 0.818 },
    exitZone: {
      xMin: 0.454,
      xMax: 0.546,
      yMin: 0.688,
      yMax: 0.738,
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
      // Map meeting table + 4 chairs
      { x: 0.130, y: 0.542, w: 0.198, h: 0.145, kind: 'prop', label: 'Meja Peta' },
      { x: 0.162, y: 0.492, w: 0.042, h: 0.052, kind: 'prop', label: 'Kursi Atas Kiri' },
      { x: 0.254, y: 0.492, w: 0.042, h: 0.052, kind: 'prop', label: 'Kursi Atas Kanan' },
      { x: 0.162, y: 0.684, w: 0.042, h: 0.062, kind: 'prop', label: 'Kursi Bawah Kiri' },
      { x: 0.254, y: 0.684, w: 0.042, h: 0.062, kind: 'prop', label: 'Kursi Bawah Kanan' },
      // Notice board, candelabra & plants
      { x: 0.722, y: 0.592, w: 0.142, h: 0.118, kind: 'prop', label: 'Papan Pengumuman' },
      { x: 0.872, y: 0.658, w: 0.036, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Lilin Kanan' },
      { x: 0.668, y: 0.660, w: 0.046, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Pot Tengah' },
      { x: 0.054, y: 0.742, w: 0.048, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Kiri' },
      { x: 0.896, y: 0.742, w: 0.048, h: 0.072, shape: 'ellipse', kind: 'prop', label: 'Pot Kanan' },
      // Closed front double door
      { x: 0.442, y: 0.730, w: 0.116, h: 0.095, kind: 'door', label: 'Pintu Ganda' },
    ],
    occluders: [
      { x: 0.432, y: 0.310, w: 0.136, h: 0.125, sortY: 0.432 },
      { x: 0.124, y: 0.472, w: 0.210, h: 0.278, sortY: 0.744 },
      { x: 0.718, y: 0.495, w: 0.152, h: 0.220, sortY: 0.710 },
    ],
  },

  'p1-room-template-general-store': {
    walkArea: { xMin: 0.098, xMax: 0.902, yMin: 0.400, yMax: 0.855 },
    exitZone: {
      xMin: 0.460,
      xMax: 0.540,
      yMin: 0.798,
      yMax: 0.860,
      matX: 0.438,
      matW: 0.124,
      matY: 0.946,
      clickBox: { x: 0.432, y: 0.660, w: 0.136, h: 0.280 },
    },
    spawn: { x: 0.50, y: 0.740 },
    npcSpot: { x: 0.530, y: 0.618 },
    stripMagenta: true,
    colliders: [
      // Left barrels & grain sacks (rounded!)
      { x: 0.100, y: 0.340, w: 0.105, h: 0.158, kind: 'prop', label: 'Tong Buah Atas' },
      { x: 0.102, y: 0.515, w: 0.056, h: 0.175, kind: 'prop', label: 'Tong Sayur' },
      { x: 0.102, y: 0.708, w: 0.098, h: 0.142, shape: 'ellipse', kind: 'prop', label: 'Karung Biji' },
      { x: 0.210, y: 0.340, w: 0.128, h: 0.088, shape: 'ellipse', kind: 'prop', label: 'Karung Tepung Atas' },
      // Produce display rack
      { x: 0.244, y: 0.625, w: 0.088, h: 0.205, kind: 'prop', label: 'Rak Sayur' },
      // Big U-shaped shop counter (poly so corners are rounded naturally!)
      { x: 0.342, y: 0.340, w: 0.372, h: 0.244, shape: 'poly', points: [[0.342, 0.340], [0.714, 0.340], [0.714, 0.525], [0.680, 0.584], [0.396, 0.584], [0.342, 0.522]], kind: 'prop', label: 'Meja Kasir U' },
      // Right plants, herb rack & baskets
      { x: 0.732, y: 0.340, w: 0.170, h: 0.068, kind: 'prop', label: 'Tanaman Atas Kanan' },
      { x: 0.796, y: 0.460, w: 0.106, h: 0.205, kind: 'prop', label: 'Rak Herbal' },
      { x: 0.786, y: 0.768, w: 0.064, h: 0.084, shape: 'ellipse', kind: 'prop', label: 'Keranjang Alat 1' },
      { x: 0.852, y: 0.768, w: 0.054, h: 0.084, shape: 'ellipse', kind: 'prop', label: 'Keranjang Alat 2' },
      // Open stone archway pillars (starts at y=0.678 so side floor stays wide!)
      { x: 0.435, y: 0.678, w: 0.025, h: 0.180, kind: 'door', label: 'Pilar Pintu Kiri' },
      { x: 0.540, y: 0.678, w: 0.025, h: 0.180, kind: 'door', label: 'Pilar Pintu Kanan' },
    ],
    occluders: [
      { x: 0.238, y: 0.505, w: 0.098, h: 0.285, sortY: 0.785 },
      { x: 0.340, y: 0.398, w: 0.376, h: 0.195, sortY: 0.588 },
      { x: 0.434, y: 0.662, w: 0.028, h: 0.215, sortY: 0.875, isArch: true },
      { x: 0.538, y: 0.662, w: 0.028, h: 0.215, sortY: 0.875, isArch: true },
    ],
  },

  'p1-room-template-greenhouse': {
    // True perspective trapezoid inside the glass conservatory!
    walkArea: { xMin: 0.078, xMax: 0.922, yMin: 0.415, yMax: 0.858 },
    // Closed wrought-iron gate: walk right up onto the stone mat in front of the gate to exit!
    exitZone: {
      xMin: 0.438,
      xMax: 0.562,
      yMin: 0.668,
      yMax: 0.720,
      matX: 0.432,
      matW: 0.136,
      matY: 0.952,
      clickBox: { x: 0.422, y: 0.655, w: 0.156, h: 0.285 },
    },
    // Spawn cleanly in the central stone crossroad — full unobstructed view of MC!
    spawn: { x: 0.50, y: 0.60 },
    npcSpot: { x: 0.50, y: 0.535 },
    stripMagenta: true,
    colliders: [
      // Slanted left conservatory glass wall + potting bench (EXACT perspective trapezoid matching screenshot 031825!)
      {
        shape: 'poly',
        points: [[0.060, 0.380], [0.198, 0.380], [0.198, 0.455], [0.158, 0.708], [0.060, 0.708]],
        kind: 'prop',
        label: 'Meja Tanam Kiri',
      },
      // Back-left watering can & corner pot
      { x: 0.195, y: 0.405, w: 0.064, h: 0.056, shape: 'ellipse', kind: 'prop', label: 'Gembor & Pot' },
      // Bottom-left stacked clay pots (exact tight cluster!)
      {
        shape: 'poly',
        points: [[0.060, 0.710], [0.155, 0.710], [0.198, 0.865], [0.060, 0.865]],
        kind: 'prop',
        label: 'Pot Kiri Bawah',
      },
      // Center crystal fountain (TRUE ellipse matching the circular stone basin!)
      { x: 0.448, y: 0.402, w: 0.104, h: 0.088, shape: 'ellipse', kind: 'prop', label: 'Air Mancur Kristal' },
      // 4 raised planter garden beds (tight wooden base footprints so MC never clips into dirt!)
      { x: 0.252, y: 0.492, w: 0.178, h: 0.094, kind: 'prop', label: 'Bed Tanaman Kiri Atas' },
      { x: 0.572, y: 0.492, w: 0.178, h: 0.094, kind: 'prop', label: 'Bed Tanaman Kanan Atas' },
      { x: 0.230, y: 0.698, w: 0.194, h: 0.096, kind: 'prop', label: 'Bed Tanaman Kiri Bawah' },
      { x: 0.578, y: 0.698, w: 0.194, h: 0.096, kind: 'prop', label: 'Bed Tanaman Kanan Bawah' },
      // Slanted right conservatory wall + plant rack + glowing mushrooms!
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
      // Closed wrought-iron front gate (solid; exit triggers right at stone mat in front of gate!)
      { x: 0.422, y: 0.720, w: 0.156, h: 0.155, kind: 'door', label: 'Gerbang Besi' },
    ],
    occluders: [
      // Clean fern/flower foreground slices matching exact wooden planter bed bottoms
      { x: 0.246, y: 0.405, w: 0.190, h: 0.180, sortY: 0.584 },
      { x: 0.566, y: 0.405, w: 0.190, h: 0.180, sortY: 0.584 },
      { x: 0.224, y: 0.608, w: 0.204, h: 0.188, sortY: 0.794 },
      { x: 0.572, y: 0.608, w: 0.204, h: 0.188, sortY: 0.794 },
    ],
  },
};
