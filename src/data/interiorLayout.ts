export interface InteriorCollider {
  x: number;
  y: number;
  w: number;
  h: number;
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
  /** Optional subtle translucency when the player stands right behind a tall arch/lintel */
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
  };
  spawn: { x: number; y: number };
  npcSpot: { x: number; y: number };
  stripMagenta?: boolean;
  colliders: InteriorCollider[];
  occluders: InteriorOccluder[];
}

export const DEFAULT_INTERIOR_CONFIG: RoomInteriorConfig = {
  walkArea: { xMin: 0.11, xMax: 0.89, yMin: 0.40, yMax: 0.85 },
  exitZone: { xMin: 0.44, xMax: 0.56, yMin: 0.825, yMax: 0.88, matX: 0.43, matW: 0.14, matY: 0.89 },
  spawn: { x: 0.50, y: 0.78 },
  npcSpot: { x: 0.50, y: 0.50 },
  colliders: [],
  occluders: [],
};

/**
 * Pixel-verified floor boundaries, solid prop/wall barriers, and 2.5D Y-sorted
 * foreground slices for every enterable room template.
 * All coordinates are normalized (0..1) relative to the 16:9 interior canvas.
 */
export const INTERIOR_LAYOUTS: Record<string, RoomInteriorConfig> = {
  'p1-room-template-player-house': {
    walkArea: { xMin: 0.095, xMax: 0.905, yMin: 0.365, yMax: 0.848 },
    // Open wooden door swings to the right; exit slot sits strictly in the open doorway gap
    exitZone: { xMin: 0.452, xMax: 0.502, yMin: 0.818, yMax: 0.87, matX: 0.448, matW: 0.104, matY: 0.895 },
    spawn: { x: 0.478, y: 0.77 },
    npcSpot: { x: 0.525, y: 0.455 },
    colliders: [
      // Left kitchen wall props & potted plants
      { x: 0.095, y: 0.32, w: 0.088, h: 0.085, kind: 'prop', label: 'Tanaman Dapur' },
      { x: 0.095, y: 0.39, w: 0.068, h: 0.325, kind: 'prop', label: 'Meja Dapur / Sink / Kompor' },
      { x: 0.095, y: 0.71, w: 0.092, h: 0.138, kind: 'prop', label: 'Pot Tanaman' },
      // Back wall furniture (fireplace, bookshelf, desk+stool, chest, corner plant)
      { x: 0.20, y: 0.34, w: 0.106, h: 0.072, kind: 'prop', label: 'Perapian' },
      { x: 0.312, y: 0.34, w: 0.076, h: 0.07, kind: 'prop', label: 'Rak Buku' },
      { x: 0.394, y: 0.34, w: 0.108, h: 0.095, kind: 'prop', label: 'Meja Belajar' },
      { x: 0.548, y: 0.34, w: 0.064, h: 0.072, kind: 'prop', label: 'Peti' },
      { x: 0.616, y: 0.34, w: 0.056, h: 0.078, kind: 'prop', label: 'Tanaman Pojok' },
      // Center dining set on rug (solid foot collision, walk cleanly around north/south)
      { x: 0.328, y: 0.558, w: 0.056, h: 0.078, kind: 'prop', label: 'Kursi Kiri' },
      { x: 0.392, y: 0.558, w: 0.092, h: 0.088, kind: 'prop', label: 'Meja Bundar' },
      { x: 0.488, y: 0.558, w: 0.056, h: 0.078, kind: 'prop', label: 'Kursi Kanan' },
      // Living room / bedroom divider wall (passage is open at the bottom y=0.715..0.848)
      { x: 0.674, y: 0.08, w: 0.036, h: 0.635, kind: 'wall', label: 'Dinding Sekat' },
      { x: 0.614, y: 0.61, w: 0.056, h: 0.075, kind: 'prop', label: 'Tanaman Tengah' },
      // Bedroom furniture
      { x: 0.748, y: 0.34, w: 0.102, h: 0.175, kind: 'prop', label: 'Tempat Tidur' },
      { x: 0.858, y: 0.34, w: 0.048, h: 0.082, kind: 'prop', label: 'Nakas & Lampu' },
      // Front doorway frame & swinging door leaf (prevents walking through door/frame!)
      { x: 0.440, y: 0.662, w: 0.015, h: 0.19, kind: 'door', label: 'Kusen Pintu Kiri' },
      { x: 0.502, y: 0.662, w: 0.052, h: 0.19, kind: 'door', label: 'Daun Pintu Kanan' },
    ],
    occluders: [
      // Kitchen counter + sink + stove + left plants (player tucks neatly beside/behind)
      { x: 0.093, y: 0.388, w: 0.074, h: 0.326, sortY: 0.715 },
      { x: 0.095, y: 0.695, w: 0.092, h: 0.155, sortY: 0.85 },
      // Round dining table & chairs — true 2.5D overlap when walking behind the rug!
      { x: 0.324, y: 0.478, w: 0.066, h: 0.162, sortY: 0.636 },
      { x: 0.386, y: 0.488, w: 0.102, h: 0.168, sortY: 0.648 },
      { x: 0.484, y: 0.478, w: 0.066, h: 0.162, sortY: 0.636 },
      // Divider pillar & tall plant beside it
      { x: 0.672, y: 0.415, w: 0.042, h: 0.305, sortY: 0.718 },
      { x: 0.608, y: 0.505, w: 0.068, h: 0.185, sortY: 0.688 },
      // Bedroom bed footboard & pillows
      { x: 0.744, y: 0.275, w: 0.112, h: 0.248, sortY: 0.52 },
      // Front doorway lintel & jambs (arch gently fades when MC stands right behind it)
      { x: 0.440, y: 0.660, w: 0.115, h: 0.042, sortY: 0.90, isArch: true },
      { x: 0.500, y: 0.662, w: 0.056, h: 0.215, sortY: 0.875, isArch: true },
      { x: 0.440, y: 0.662, w: 0.017, h: 0.215, sortY: 0.875, isArch: true },
    ],
  },

  'p1-room-template-bakery': {
    walkArea: { xMin: 0.095, xMax: 0.905, yMin: 0.39, yMax: 0.848 },
    exitZone: { xMin: 0.452, xMax: 0.502, yMin: 0.818, yMax: 0.87, matX: 0.448, matW: 0.104, matY: 0.895 },
    spawn: { x: 0.478, y: 0.76 },
    npcSpot: { x: 0.56, y: 0.435 },
    colliders: [
      // Kitchen left wing: oven, rack, flour sacks, prep island
      { x: 0.095, y: 0.34, w: 0.11, h: 0.085, kind: 'prop', label: 'Oven Roti' },
      { x: 0.205, y: 0.34, w: 0.10, h: 0.078, kind: 'prop', label: 'Rak Roti' },
      { x: 0.295, y: 0.34, w: 0.095, h: 0.075, kind: 'prop', label: 'Karung Tepung' },
      { x: 0.095, y: 0.555, w: 0.115, h: 0.135, kind: 'prop', label: 'Meja Adonan' },
      { x: 0.095, y: 0.715, w: 0.115, h: 0.132, kind: 'prop', label: 'Karung Bawah' },
      { x: 0.255, y: 0.735, w: 0.19, h: 0.112, kind: 'prop', label: 'Lampu & Tanaman' },
      // Display case + cashier counter
      { x: 0.33, y: 0.465, w: 0.125, h: 0.12, kind: 'prop', label: 'Etalase Kue' },
      { x: 0.46, y: 0.495, w: 0.202, h: 0.092, kind: 'prop', label: 'Meja Kasir' },
      { x: 0.56, y: 0.34, w: 0.11, h: 0.072, kind: 'prop', label: 'Rak Roti Belakang' },
      // Divider wall
      { x: 0.674, y: 0.08, w: 0.036, h: 0.635, kind: 'wall', label: 'Dinding Sekat' },
      // Seating tables
      { x: 0.735, y: 0.385, w: 0.17, h: 0.095, kind: 'prop', label: 'Meja Kafe Atas' },
      { x: 0.565, y: 0.72, w: 0.19, h: 0.128, kind: 'prop', label: 'Meja Kafe Kiri' },
      { x: 0.768, y: 0.70, w: 0.14, h: 0.148, kind: 'prop', label: 'Meja Kafe Kanan' },
      // Front doorway frame
      { x: 0.440, y: 0.662, w: 0.015, h: 0.19, kind: 'door', label: 'Kusen Pintu' },
      { x: 0.502, y: 0.662, w: 0.052, h: 0.19, kind: 'door', label: 'Daun Pintu' },
    ],
    occluders: [
      { x: 0.095, y: 0.535, w: 0.118, h: 0.165, sortY: 0.692 },
      { x: 0.328, y: 0.415, w: 0.13, h: 0.175, sortY: 0.588 },
      { x: 0.456, y: 0.418, w: 0.21, h: 0.175, sortY: 0.59 },
      { x: 0.672, y: 0.415, w: 0.042, h: 0.305, sortY: 0.718 },
      { x: 0.725, y: 0.285, w: 0.18, h: 0.195, sortY: 0.478 },
      { x: 0.560, y: 0.680, w: 0.198, h: 0.175, sortY: 0.85 },
      { x: 0.762, y: 0.660, w: 0.148, h: 0.195, sortY: 0.85 },
      { x: 0.440, y: 0.660, w: 0.115, h: 0.042, sortY: 0.90, isArch: true },
      { x: 0.500, y: 0.662, w: 0.056, h: 0.215, sortY: 0.875, isArch: true },
      { x: 0.440, y: 0.662, w: 0.017, h: 0.215, sortY: 0.875, isArch: true },
    ],
  },

  'p1-room-template-blacksmith': {
    walkArea: { xMin: 0.095, xMax: 0.905, yMin: 0.39, yMax: 0.848 },
    exitZone: { xMin: 0.455, xMax: 0.545, yMin: 0.822, yMax: 0.875, matX: 0.446, matW: 0.108, matY: 0.895 },
    spawn: { x: 0.50, y: 0.56 },
    npcSpot: { x: 0.34, y: 0.45 },
    colliders: [
      { x: 0.20, y: 0.34, w: 0.115, h: 0.075, kind: 'prop', label: 'Tungku Api' },
      { x: 0.318, y: 0.34, w: 0.088, h: 0.072, kind: 'prop', label: 'Peti Arang' },
      { x: 0.41, y: 0.34, w: 0.24, h: 0.068, kind: 'prop', label: 'Rak Senjata & Armor' },
      // Left bench, anvil, quenching trough
      { x: 0.095, y: 0.515, w: 0.048, h: 0.175, kind: 'prop', label: 'Bangku' },
      { x: 0.095, y: 0.715, w: 0.165, h: 0.135, kind: 'prop', label: 'Brazier & Arang' },
      { x: 0.195, y: 0.545, w: 0.085, h: 0.098, kind: 'prop', label: 'Landasan Tempa' },
      { x: 0.286, y: 0.545, w: 0.108, h: 0.095, kind: 'prop', label: 'Bak Air' },
      // Divider wall
      { x: 0.674, y: 0.08, w: 0.036, h: 0.545, kind: 'wall', label: 'Dinding Sekat' },
      // Brazier & shop counter
      { x: 0.608, y: 0.59, w: 0.056, h: 0.125, kind: 'prop', label: 'Brazier Kanan' },
      { x: 0.665, y: 0.618, w: 0.135, h: 0.088, kind: 'prop', label: 'Meja Kasir' },
      // Right workshop wing
      { x: 0.715, y: 0.34, w: 0.19, h: 0.098, kind: 'prop', label: 'Meja Kerja' },
      { x: 0.84, y: 0.46, w: 0.065, h: 0.23, kind: 'prop', label: 'Rak Logam' },
      { x: 0.77, y: 0.73, w: 0.135, h: 0.12, kind: 'prop', label: 'Tumpukan Ingot & Tong' },
      // Front heavy iron door frame
      { x: 0.445, y: 0.662, w: 0.11, h: 0.19, kind: 'door', label: 'Pintu Besi' },
    ],
    occluders: [
      { x: 0.192, y: 0.505, w: 0.092, h: 0.148, sortY: 0.648 },
      { x: 0.284, y: 0.515, w: 0.114, h: 0.132, sortY: 0.642 },
      { x: 0.604, y: 0.565, w: 0.064, h: 0.155, sortY: 0.715 },
      { x: 0.664, y: 0.585, w: 0.138, h: 0.125, sortY: 0.708 },
      { x: 0.672, y: 0.40, w: 0.04, h: 0.225, sortY: 0.625 },
      { x: 0.445, y: 0.660, w: 0.11, h: 0.215, sortY: 0.875, isArch: true },
    ],
  },

  'p1-room-template-apothecary': {
    walkArea: { xMin: 0.095, xMax: 0.905, yMin: 0.39, yMax: 0.848 },
    exitZone: { xMin: 0.452, xMax: 0.502, yMin: 0.818, yMax: 0.87, matX: 0.448, matW: 0.104, matY: 0.895 },
    spawn: { x: 0.478, y: 0.76 },
    npcSpot: { x: 0.62, y: 0.47 },
    colliders: [
      // Cauldron & left U-shaped potion lab counter
      { x: 0.115, y: 0.34, w: 0.105, h: 0.13, kind: 'prop', label: 'Kuali Ramuan' },
      { x: 0.228, y: 0.34, w: 0.155, h: 0.09, kind: 'prop', label: 'Meja Racik Atas' },
      { x: 0.342, y: 0.39, w: 0.042, h: 0.24, kind: 'prop', label: 'Meja Racik Sisi' },
      { x: 0.232, y: 0.618, w: 0.15, h: 0.088, kind: 'prop', label: 'Meja Racik Bawah' },
      { x: 0.095, y: 0.56, w: 0.05, h: 0.14, kind: 'prop', label: 'Rak Ramuan Kiri' },
      { x: 0.095, y: 0.72, w: 0.102, h: 0.128, kind: 'prop', label: 'Tanaman Kiri' },
      { x: 0.388, y: 0.70, w: 0.052, h: 0.148, kind: 'prop', label: 'Tanaman Pintu' },
      // Top shelves & plants
      { x: 0.395, y: 0.34, w: 0.14, h: 0.08, kind: 'prop', label: 'Tanaman Tengah' },
      { x: 0.54, y: 0.34, w: 0.365, h: 0.072, kind: 'prop', label: 'Rak Botol Obat' },
      // Cashier counter & glass bakery/potion display
      { x: 0.535, y: 0.538, w: 0.195, h: 0.108, kind: 'prop', label: 'Meja Timbangan' },
      { x: 0.735, y: 0.515, w: 0.132, h: 0.13, kind: 'prop', label: 'Etalase' },
      { x: 0.87, y: 0.49, w: 0.036, h: 0.15, kind: 'prop', label: 'Meja Kanan' },
      { x: 0.768, y: 0.72, w: 0.137, h: 0.128, kind: 'prop', label: 'Pot Kanan Bawah' },
      // Front door jambs
      { x: 0.440, y: 0.662, w: 0.015, h: 0.19, kind: 'door', label: 'Kusen Pintu' },
      { x: 0.502, y: 0.662, w: 0.052, h: 0.19, kind: 'door', label: 'Daun Pintu' },
    ],
    occluders: [
      { x: 0.112, y: 0.27, w: 0.112, h: 0.205, sortY: 0.47 },
      { x: 0.228, y: 0.548, w: 0.16, h: 0.162, sortY: 0.706 },
      { x: 0.532, y: 0.478, w: 0.202, h: 0.172, sortY: 0.646 },
      { x: 0.732, y: 0.482, w: 0.138, h: 0.165, sortY: 0.645 },
      { x: 0.386, y: 0.615, w: 0.056, h: 0.23, sortY: 0.845 },
      { x: 0.440, y: 0.660, w: 0.115, h: 0.042, sortY: 0.90, isArch: true },
      { x: 0.500, y: 0.662, w: 0.056, h: 0.215, sortY: 0.875, isArch: true },
      { x: 0.440, y: 0.662, w: 0.017, h: 0.215, sortY: 0.875, isArch: true },
    ],
  },

  'p1-room-template-guild-hall': {
    walkArea: { xMin: 0.05, xMax: 0.95, yMin: 0.415, yMax: 0.818 },
    exitZone: { xMin: 0.45, xMax: 0.55, yMin: 0.785, yMax: 0.85, matX: 0.44, matW: 0.12, matY: 0.90 },
    spawn: { x: 0.50, y: 0.68 },
    npcSpot: { x: 0.50, y: 0.448 },
    colliders: [
      // Reception desk (curved guild counter)
      { x: 0.40, y: 0.35, w: 0.20, h: 0.085, kind: 'prop', label: 'Meja Resepsionis' },
      // Notice board & shelves back
      { x: 0.05, y: 0.35, w: 0.215, h: 0.075, kind: 'prop', label: 'Papan Misi' },
      { x: 0.725, y: 0.35, w: 0.225, h: 0.145, kind: 'prop', label: 'Rak & Lemari' },
      // Left 2 study tables + benches
      { x: 0.075, y: 0.525, w: 0.145, h: 0.095, kind: 'prop', label: 'Meja Misi Kiri' },
      { x: 0.095, y: 0.675, w: 0.115, h: 0.058, kind: 'prop', label: 'Bangku Kiri' },
      { x: 0.258, y: 0.525, w: 0.14, h: 0.095, kind: 'prop', label: 'Meja Misi Tengah' },
      { x: 0.268, y: 0.675, w: 0.115, h: 0.058, kind: 'prop', label: 'Bangku Tengah' },
      // Right study tables + benches + barrel
      { x: 0.628, y: 0.525, w: 0.14, h: 0.095, kind: 'prop', label: 'Meja Misi Kanan' },
      { x: 0.640, y: 0.675, w: 0.115, h: 0.058, kind: 'prop', label: 'Bangku Kanan' },
      { x: 0.835, y: 0.51, w: 0.105, h: 0.148, kind: 'prop', label: 'Meja Ujung Kanan' },
      { x: 0.875, y: 0.695, w: 0.075, h: 0.12, kind: 'prop', label: 'Tong Minuman' },
      { x: 0.05, y: 0.695, w: 0.065, h: 0.12, kind: 'prop', label: 'Tanaman Kiri' },
      // Front double doors (center archway visual barrier)
      { x: 0.435, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kiri' },
      { x: 0.540, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kanan' },
    ],
    occluders: [
      { x: 0.40, y: 0.28, w: 0.20, h: 0.155, sortY: 0.432 },
      { x: 0.072, y: 0.495, w: 0.15, h: 0.132, sortY: 0.625 },
      { x: 0.254, y: 0.495, w: 0.148, h: 0.132, sortY: 0.625 },
      { x: 0.624, y: 0.495, w: 0.148, h: 0.132, sortY: 0.625 },
      { x: 0.092, y: 0.655, w: 0.12, h: 0.085, sortY: 0.735 },
      { x: 0.264, y: 0.655, w: 0.12, h: 0.085, sortY: 0.735 },
      { x: 0.636, y: 0.655, w: 0.12, h: 0.085, sortY: 0.735 },
      { x: 0.435, y: 0.71, w: 0.13, h: 0.18, sortY: 0.89, isArch: true },
    ],
  },

  'p1-room-template-tavern-inn': {
    walkArea: { xMin: 0.05, xMax: 0.95, yMin: 0.415, yMax: 0.818 },
    exitZone: { xMin: 0.45, xMax: 0.55, yMin: 0.785, yMax: 0.85, matX: 0.44, matW: 0.12, matY: 0.90 },
    spawn: { x: 0.50, y: 0.68 },
    npcSpot: { x: 0.46, y: 0.448 },
    colliders: [
      // Fireplace & bar counter
      { x: 0.148, y: 0.34, w: 0.105, h: 0.075, kind: 'prop', label: 'Perapian' },
      { x: 0.322, y: 0.34, w: 0.358, h: 0.092, kind: 'prop', label: 'Meja Bar' },
      { x: 0.685, y: 0.34, w: 0.052, h: 0.078, kind: 'prop', label: 'Tong' },
      // Right loft/bedroom & stairs divider
      { x: 0.732, y: 0.08, w: 0.22, h: 0.665, kind: 'wall', label: 'Area Kamar & Tangga' },
      // 5 round tavern tables + stools
      { x: 0.095, y: 0.48, w: 0.135, h: 0.095, kind: 'prop', label: 'Meja Kiri Atas' },
      { x: 0.095, y: 0.685, w: 0.125, h: 0.115, kind: 'prop', label: 'Meja Kiri Bawah' },
      { x: 0.295, y: 0.53, w: 0.135, h: 0.105, kind: 'prop', label: 'Meja Tengah Atas' },
      { x: 0.275, y: 0.685, w: 0.135, h: 0.115, kind: 'prop', label: 'Meja Tengah Bawah' },
      { x: 0.58, y: 0.53, w: 0.135, h: 0.105, kind: 'prop', label: 'Meja Kanan' },
      // Door jambs
      { x: 0.435, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kiri' },
      { x: 0.540, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kanan' },
    ],
    occluders: [
      { x: 0.320, y: 0.26, w: 0.365, h: 0.175, sortY: 0.434 },
      { x: 0.090, y: 0.435, w: 0.145, h: 0.148, sortY: 0.578 },
      { x: 0.088, y: 0.655, w: 0.138, h: 0.155, sortY: 0.805 },
      { x: 0.290, y: 0.485, w: 0.145, h: 0.155, sortY: 0.636 },
      { x: 0.268, y: 0.655, w: 0.145, h: 0.155, sortY: 0.805 },
      { x: 0.575, y: 0.485, w: 0.145, h: 0.155, sortY: 0.636 },
      { x: 0.435, y: 0.71, w: 0.13, h: 0.18, sortY: 0.89, isArch: true },
    ],
  },

  'p1-room-template-magic-academy': {
    walkArea: { xMin: 0.05, xMax: 0.95, yMin: 0.425, yMax: 0.818 },
    exitZone: { xMin: 0.45, xMax: 0.55, yMin: 0.785, yMax: 0.85, matX: 0.44, matW: 0.12, matY: 0.90 },
    spawn: { x: 0.50, y: 0.66 },
    npcSpot: { x: 0.50, y: 0.455 },
    colliders: [
      // Back podium / armillary sphere + bookshelves
      { x: 0.37, y: 0.35, w: 0.26, h: 0.09, kind: 'prop', label: 'Podium & Bola Langit' },
      { x: 0.05, y: 0.35, w: 0.31, h: 0.068, kind: 'prop', label: 'Rak Buku Kiri' },
      { x: 0.64, y: 0.35, w: 0.31, h: 0.068, kind: 'prop', label: 'Rak Buku Kanan' },
      // Desks & benches
      { x: 0.075, y: 0.525, w: 0.14, h: 0.095, kind: 'prop', label: 'Meja Studi Kiri' },
      { x: 0.095, y: 0.675, w: 0.115, h: 0.058, kind: 'prop', label: 'Bangku Kiri' },
      { x: 0.258, y: 0.525, w: 0.14, h: 0.095, kind: 'prop', label: 'Meja Studi Tengah' },
      { x: 0.268, y: 0.675, w: 0.115, h: 0.058, kind: 'prop', label: 'Bangku Tengah' },
      { x: 0.628, y: 0.525, w: 0.14, h: 0.095, kind: 'prop', label: 'Meja Studi Kanan' },
      { x: 0.640, y: 0.675, w: 0.115, h: 0.058, kind: 'prop', label: 'Bangku Kanan' },
      { x: 0.835, y: 0.51, w: 0.105, h: 0.148, kind: 'prop', label: 'Meja Ujung' },
      { x: 0.875, y: 0.695, w: 0.075, h: 0.12, kind: 'prop', label: 'Tong' },
      // Cushion reading corner & lower table
      { x: 0.055, y: 0.72, w: 0.13, h: 0.10, kind: 'prop', label: 'Pojok Baca' },
      { x: 0.265, y: 0.755, w: 0.11, h: 0.068, kind: 'prop', label: 'Meja Kecil' },
      // Door jambs
      { x: 0.435, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kiri' },
      { x: 0.540, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kanan' },
    ],
    occluders: [
      { x: 0.072, y: 0.495, w: 0.148, h: 0.132, sortY: 0.625 },
      { x: 0.254, y: 0.495, w: 0.148, h: 0.132, sortY: 0.625 },
      { x: 0.624, y: 0.495, w: 0.148, h: 0.132, sortY: 0.625 },
      { x: 0.435, y: 0.71, w: 0.13, h: 0.18, sortY: 0.89, isArch: true },
    ],
  },

  'p1-room-template-cathedral': {
    walkArea: { xMin: 0.055, xMax: 0.945, yMin: 0.435, yMax: 0.818 },
    exitZone: { xMin: 0.45, xMax: 0.55, yMin: 0.785, yMax: 0.85, matX: 0.44, matW: 0.12, matY: 0.90 },
    spawn: { x: 0.50, y: 0.68 },
    npcSpot: { x: 0.50, y: 0.465 },
    colliders: [
      // Altar dais
      { x: 0.425, y: 0.34, w: 0.15, h: 0.105, kind: 'prop', label: 'Altar' },
      // Side chapel fountains
      { x: 0.048, y: 0.56, w: 0.095, h: 0.16, kind: 'prop', label: 'Air Mancur Kiri' },
      { x: 0.858, y: 0.56, w: 0.095, h: 0.16, kind: 'prop', label: 'Air Mancur Kanan' },
      // Dividing column walls (open passages between columns)
      { x: 0.19, y: 0.08, w: 0.042, h: 0.34, kind: 'wall', label: 'Pilar Kiri Atas' },
      { x: 0.19, y: 0.68, w: 0.042, h: 0.145, kind: 'wall', label: 'Pilar Kiri Bawah' },
      { x: 0.768, y: 0.08, w: 0.042, h: 0.34, kind: 'wall', label: 'Pilar Kanan Atas' },
      { x: 0.768, y: 0.68, w: 0.042, h: 0.145, kind: 'wall', label: 'Pilar Kanan Bawah' },
      // Wooden pews left & right
      { x: 0.272, y: 0.538, w: 0.128, h: 0.056, kind: 'prop', label: 'Bangku Kiri 1' },
      { x: 0.272, y: 0.618, w: 0.128, h: 0.056, kind: 'prop', label: 'Bangku Kiri 2' },
      { x: 0.272, y: 0.70, w: 0.128, h: 0.056, kind: 'prop', label: 'Bangku Kiri 3' },
      { x: 0.60, y: 0.538, w: 0.128, h: 0.056, kind: 'prop', label: 'Bangku Kanan 1' },
      { x: 0.60, y: 0.618, w: 0.128, h: 0.056, kind: 'prop', label: 'Bangku Kanan 2' },
      { x: 0.60, y: 0.70, w: 0.128, h: 0.056, kind: 'prop', label: 'Bangku Kanan 3' },
      // Front double door
      { x: 0.438, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kiri' },
      { x: 0.538, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kanan' },
    ],
    occluders: [
      { x: 0.27, y: 0.515, w: 0.132, h: 0.085, sortY: 0.598 },
      { x: 0.27, y: 0.595, w: 0.132, h: 0.085, sortY: 0.678 },
      { x: 0.27, y: 0.675, w: 0.132, h: 0.085, sortY: 0.758 },
      { x: 0.598, y: 0.515, w: 0.132, h: 0.085, sortY: 0.598 },
      { x: 0.598, y: 0.595, w: 0.132, h: 0.085, sortY: 0.678 },
      { x: 0.598, y: 0.675, w: 0.132, h: 0.085, sortY: 0.758 },
      { x: 0.435, y: 0.71, w: 0.13, h: 0.18, sortY: 0.89, isArch: true },
    ],
  },

  'p1-room-template-town-hall': {
    walkArea: { xMin: 0.055, xMax: 0.945, yMin: 0.425, yMax: 0.818 },
    exitZone: { xMin: 0.45, xMax: 0.55, yMin: 0.785, yMax: 0.85, matX: 0.44, matW: 0.12, matY: 0.90 },
    spawn: { x: 0.50, y: 0.68 },
    npcSpot: { x: 0.50, y: 0.465 },
    stripMagenta: true,
    colliders: [
      { x: 0.435, y: 0.34, w: 0.13, h: 0.10, kind: 'prop', label: 'Meja Wali Kota' },
      { x: 0.05, y: 0.34, w: 0.24, h: 0.075, kind: 'prop', label: 'Rak Buku Kiri' },
      { x: 0.71, y: 0.34, w: 0.24, h: 0.075, kind: 'prop', label: 'Rak Buku Kanan' },
      // Map meeting table + 4 chairs
      { x: 0.128, y: 0.528, w: 0.20, h: 0.145, kind: 'prop', label: 'Meja Peta' },
      // Notice board + plants
      { x: 0.72, y: 0.578, w: 0.15, h: 0.125, kind: 'prop', label: 'Papan Pengumuman' },
      { x: 0.665, y: 0.648, w: 0.052, h: 0.068, kind: 'prop', label: 'Tanaman Tengah' },
      { x: 0.05, y: 0.695, w: 0.06, h: 0.115, kind: 'prop', label: 'Tanaman Kiri' },
      { x: 0.888, y: 0.695, w: 0.06, h: 0.115, kind: 'prop', label: 'Tanaman Kanan' },
      // Front double door
      { x: 0.438, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kiri' },
      { x: 0.538, y: 0.725, w: 0.025, h: 0.10, kind: 'door', label: 'Pilar Pintu Kanan' },
    ],
    occluders: [
      { x: 0.432, y: 0.31, w: 0.136, h: 0.13, sortY: 0.44 },
      { x: 0.122, y: 0.468, w: 0.212, h: 0.258, sortY: 0.72 },
      { x: 0.715, y: 0.495, w: 0.158, h: 0.218, sortY: 0.71 },
      { x: 0.435, y: 0.71, w: 0.13, h: 0.18, sortY: 0.89, isArch: true },
    ],
  },

  'p1-room-template-general-store': {
    walkArea: { xMin: 0.095, xMax: 0.905, yMin: 0.40, yMax: 0.848 },
    exitZone: { xMin: 0.452, xMax: 0.548, yMin: 0.822, yMax: 0.875, matX: 0.444, matW: 0.112, matY: 0.895 },
    spawn: { x: 0.50, y: 0.76 },
    npcSpot: { x: 0.53, y: 0.618 },
    stripMagenta: true,
    colliders: [
      // Left barrels & grain sacks
      { x: 0.095, y: 0.34, w: 0.108, h: 0.32, kind: 'prop', label: 'Tong Buah & Sayur' },
      { x: 0.095, y: 0.70, w: 0.108, h: 0.145, kind: 'prop', label: 'Karung Biji' },
      // Produce display rack
      { x: 0.24, y: 0.578, w: 0.095, h: 0.20, kind: 'prop', label: 'Rak Sayur' },
      // Big U-shaped shop counter
      { x: 0.342, y: 0.34, w: 0.37, h: 0.238, kind: 'prop', label: 'Meja Kasir U' },
      // Right herb rack & baskets
      { x: 0.79, y: 0.455, w: 0.115, h: 0.195, kind: 'prop', label: 'Rak Herbal' },
      { x: 0.785, y: 0.735, w: 0.12, h: 0.112, kind: 'prop', label: 'Keranjang Alat' },
      // Stone archway doorway pillars
      { x: 0.432, y: 0.665, w: 0.022, h: 0.19, kind: 'door', label: 'Pilar Pintu Kiri' },
      { x: 0.546, y: 0.665, w: 0.022, h: 0.19, kind: 'door', label: 'Pilar Pintu Kanan' },
    ],
    occluders: [
      { x: 0.236, y: 0.505, w: 0.102, h: 0.285, sortY: 0.785 },
      { x: 0.338, y: 0.395, w: 0.378, h: 0.195, sortY: 0.585 },
      { x: 0.432, y: 0.658, w: 0.136, h: 0.088, sortY: 0.90, isArch: true },
      { x: 0.432, y: 0.665, w: 0.026, h: 0.215, sortY: 0.875, isArch: true },
      { x: 0.542, y: 0.665, w: 0.026, h: 0.215, sortY: 0.875, isArch: true },
    ],
  },

  'p1-room-template-greenhouse': {
    walkArea: { xMin: 0.085, xMax: 0.915, yMin: 0.405, yMax: 0.885 },
    exitZone: { xMin: 0.445, xMax: 0.555, yMin: 0.84, yMax: 0.90, matX: 0.435, matW: 0.13, matY: 0.91 },
    spawn: { x: 0.50, y: 0.69 },
    npcSpot: { x: 0.50, y: 0.515 },
    stripMagenta: true,
    colliders: [
      // Left potting bench & pots
      { x: 0.085, y: 0.34, w: 0.11, h: 0.315, kind: 'prop', label: 'Meja Tanam Kiri' },
      { x: 0.085, y: 0.70, w: 0.11, h: 0.185, kind: 'prop', label: 'Pot Kiri Bawah' },
      // Center crystal fountain
      { x: 0.452, y: 0.395, w: 0.096, h: 0.09, kind: 'prop', label: 'Air Mancur Kristal' },
      // 4 raised planter garden beds
      { x: 0.242, y: 0.482, w: 0.188, h: 0.092, kind: 'prop', label: 'Bed Tanaman Kiri Atas' },
      { x: 0.578, y: 0.482, w: 0.188, h: 0.092, kind: 'prop', label: 'Bed Tanaman Kanan Atas' },
      { x: 0.225, y: 0.688, w: 0.195, h: 0.098, kind: 'prop', label: 'Bed Tanaman Kiri Bawah' },
      { x: 0.585, y: 0.688, w: 0.195, h: 0.098, kind: 'prop', label: 'Bed Tanaman Kanan Bawah' },
      // Right plant racks & glowing mushrooms
      { x: 0.81, y: 0.425, w: 0.105, h: 0.46, kind: 'prop', label: 'Rak & Jamur Kanan' },
      // Wrought iron gate frame
      { x: 0.424, y: 0.665, w: 0.022, h: 0.225, kind: 'door', label: 'Gerbang Kiri' },
      { x: 0.556, y: 0.665, w: 0.022, h: 0.225, kind: 'door', label: 'Gerbang Kanan' },
    ],
    occluders: [
      { x: 0.236, y: 0.405, w: 0.20, h: 0.175, sortY: 0.576 },
      { x: 0.572, y: 0.405, w: 0.20, h: 0.175, sortY: 0.576 },
      { x: 0.220, y: 0.608, w: 0.208, h: 0.185, sortY: 0.788 },
      { x: 0.580, y: 0.608, w: 0.208, h: 0.185, sortY: 0.788 },
      { x: 0.424, y: 0.655, w: 0.152, h: 0.28, sortY: 0.92, isArch: true },
    ],
  },
};
