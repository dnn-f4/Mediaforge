export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type TimeOfDay = 'morning' | 'day' | 'sunset' | 'night';
export type PlayerHouseStage = 's1' | 's2' | 's3';
export type VillagePresetId = 'valley' | 'radial' | 'canal';

export interface CropRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface SpriteCropDef {
  src: string;
  assetId: string;
  day: CropRect;
  night?: CropRect;
  stripPurpleRim?: boolean;
  /** Keep pure inset without flood-fill (for opaque seamless ground tiles) */
  opaqueTile?: boolean;
}

export type BuildingCategory =
  | 'civic'
  | 'shop'
  | 'npc'
  | 'farm'
  | 'landmark'
  | 'infra';

export interface VillagePlacement {
  id: string;
  label: string;
  shortLabel: string;
  category: BuildingCategory;
  ownerOrRole: string;
  cropKey: string;
  x: number;
  y: number;
  w: number;
  h: number;
  drawScale?: number;
  yOffsetTiles?: number;
  layer?: 'ground' | 'structure' | 'decor';
  interiorId?: string;
  /** Optional chimney offset relative to building footprint (0..1) */
  chimney?: { rx: number; ry: number; color?: string };
  /** Warm window/porch lantern glow point at night/sunset (0..1) */
  nightGlow?: { rx: number; ry: number; radius: number };
}

export interface DecorPlacement {
  id: string;
  cropKey: string;
  x: number;
  y: number;
  scale?: number;
  seasonalSlot?: 'tree' | 'bush' | 'accent' | 'lantern';
  /** Keep fixed biome sprite (don't override with seasonal slot) */
  fixed?: boolean;
}

export type GroundBiome =
  | 'meadow'
  | 'forest'
  | 'beach'
  | 'crystal'
  | 'farmland';

export interface BiomePatch {
  id: string;
  biome: GroundBiome;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rounded?: number;
}

export interface ZoneBox {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  stroke: string;
}

export interface RectArea {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface NpcPatrolDef {
  id: string;
  name: string;
  role: string;
  walkSrc: string;
  color: string;
  /** Waypoints in tile coords (ping-pong, or continuous closed loop if loop=true) */
  waypoints: { x: number; y: number }[];
  speed: number; // tiles per second
  /** Starting phase 0..1 */
  phase: number;
  /** Continuous closed-loop route (ideal for children chasing each other) */
  loop?: boolean;
  /** Ambient non-interactable NPC (no name tag / click interaction) */
  nonInteractable?: boolean;
  /** Visual character sizing category */
  kind?: 'adult' | 'child';
  /** Faster stride, playful bounce & heel dust puffs */
  isRunning?: boolean;
  /** Sprite height multiplier (default 1.0) */
  scale?: number;
}

export interface GossipMemberDef {
  id: string;
  name: string;
  walkSrc: string;
  /** Offset from group center in tiles */
  dx: number;
  dy: number;
  /** Facing row in 4×4 sheet: 0=Down, 1=Left, 2=Right, 3=Up */
  facingRow: 0 | 1 | 2 | 3;
  color: string;
}

export interface GossipGroupDef {
  id: string;
  label: string;
  x: number;
  y: number;
  /** Duration of one speaker turn in seconds */
  cycleSec: number;
  /** Time phase offset in seconds */
  phaseSec: number;
  /** Short rotating gossip lines displayed above active speaker */
  lines: string[];
  members: GossipMemberDef[];
}

export interface ExitConnector {
  direction: 'Utara' | 'Timur' | 'Selatan' | 'Barat';
  target: string;
  x: number;
  y: number;
}

export interface VillageTemplatePreset {
  id: VillagePresetId;
  name: string;
  subtitle: string;
  description: string;
  gridW: number;
  gridH: number;
  originTile: { x: number; y: number };
  biomePatches: BiomePatch[];
  cliffBands: RectArea[];
  cliffStairs: { x: number; y: number; w: number; h: number }[];
  roads: RectArea[];
  plazaRects: RectArea[];
  farmSoilRects: RectArea[];
  farmFenceRects: RectArea[];
  farmFenceGaps: RectArea[];
  waterRects: RectArea[];
  enchantedWaterRects: RectArea[];
  beachWaterRects: RectArea[];
  pierRects: RectArea[];
  cropPlots: { x: number; y: number; w: number; h: number; cropKey: string; watered?: boolean }[];
  zones: ZoneBox[];
  placements: VillagePlacement[];
  decors: DecorPlacement[];
  npcPatrols: NpcPatrolDef[];
  gossipGroups: GossipGroupDef[];
  exits: ExitConnector[];
}

export const VILLAGE_GRID_W = 64;
export const VILLAGE_GRID_H = 44;
export const VILLAGE_TILE_PX = 22;

/** Seamless/inset ground tile regions from real project biome assets (1024×1024) */
export const BIOME_TILE_CROPS: Record<string, SpriteCropDef> = {
  // Meadow 8×8 autotile (inset slightly to strip thin magenta dividers)
  meadow_grass_0: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.012, y0: 0.012, x1: 0.115, y1: 0.115 },
    opaqueTile: true,
  },
  meadow_grass_1: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.012, y0: 0.135, x1: 0.115, y1: 0.240 },
    opaqueTile: true,
  },
  meadow_tuft: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.260, y0: 0.012, x1: 0.365, y1: 0.115 },
    opaqueTile: true,
  },
  meadow_clover: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.383, y0: 0.012, x1: 0.490, y1: 0.115 },
    opaqueTile: true,
  },
  meadow_flower: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.133, y0: 0.135, x1: 0.240, y1: 0.240 },
    opaqueTile: true,
  },
  meadow_pebble: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.383, y0: 0.135, x1: 0.490, y1: 0.240 },
    opaqueTile: true,
  },
  // Pure horizontal dirt band (0.1% green — zero grass tufts inside roads!)
  meadow_dirt: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.140, y0: 0.305, x1: 0.230, y1: 0.345 },
    opaqueTile: true,
  },
  // 0.0% green interior sandy earth strip
  meadow_dirt_pure: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.895, y0: 0.135, x1: 0.925, y1: 0.225 },
    opaqueTile: true,
  },
  // Calm cerulean river water (0% white dash/bubble bleed!)
  meadow_water: {
    src: '/src/assets/images/p1_meadow_autotile_47_1797735499911.jpg',
    assetId: 'p1-meadow-autotile-47',
    day: { x0: 0.260, y0: 0.760, x1: 0.365, y1: 0.850 },
    opaqueTile: true,
  },
  // Cliff wall & stairs from tileset_temperate_meadow (8×8)
  meadow_cliff_face: {
    src: '/src/assets/images/tileset_temperate_meadow_1797716091651.jpg',
    assetId: 'tileset-meadow',
    day: { x0: 0.508, y0: 0.508, x1: 0.618, y1: 0.618 },
    opaqueTile: true,
  },
  meadow_cliff_face_2: {
    src: '/src/assets/images/tileset_temperate_meadow_1797716091651.jpg',
    assetId: 'tileset-meadow',
    day: { x0: 0.633, y0: 0.508, x1: 0.742, y1: 0.618 },
    opaqueTile: true,
  },
  meadow_stairs: {
    src: '/src/assets/images/tileset_temperate_meadow_1797716091651.jpg',
    assetId: 'tileset-meadow',
    day: { x0: 0.129, y0: 0.760, x1: 0.186, y1: 0.865 },
    opaqueTile: true,
  },
  // Enchanted Forest 8×8 — matched brightness tiles (zero checkerboard!)
  forest_grass_0: {
    src: '/src/assets/images/p1_autotile_enchanted_forest_1797828576517.jpg',
    assetId: 'p1-autotile-enchanted-forest',
    day: { x0: 0.012, y0: 0.140, x1: 0.115, y1: 0.235 },
    opaqueTile: true,
  },
  forest_grass_1: {
    src: '/src/assets/images/p1_autotile_enchanted_forest_1797828576517.jpg',
    assetId: 'p1-autotile-enchanted-forest',
    day: { x0: 0.012, y0: 0.012, x1: 0.115, y1: 0.115 },
    opaqueTile: true,
  },
  forest_dirt: {
    src: '/src/assets/images/p1_autotile_enchanted_forest_1797828576517.jpg',
    assetId: 'p1-autotile-enchanted-forest',
    day: { x0: 0.140, y0: 0.305, x1: 0.230, y1: 0.345 },
    opaqueTile: true,
  },
  forest_shroom: {
    src: '/src/assets/images/p1_autotile_enchanted_forest_1797828576517.jpg',
    assetId: 'p1-autotile-enchanted-forest',
    day: { x0: 0.258, y0: 0.135, x1: 0.365, y1: 0.240 },
    opaqueTile: true,
  },
  forest_leaves: {
    src: '/src/assets/images/p1_autotile_enchanted_forest_1797828576517.jpg',
    assetId: 'p1-autotile-enchanted-forest',
    day: { x0: 0.383, y0: 0.135, x1: 0.490, y1: 0.240 },
    opaqueTile: true,
  },
  forest_water: {
    src: '/src/assets/images/p1_autotile_enchanted_forest_1797828576517.jpg',
    assetId: 'p1-autotile-enchanted-forest',
    day: { x0: 0.145, y0: 0.520, x1: 0.235, y1: 0.600 },
    opaqueTile: true,
  },
  // Snowy Tundra 8×8 (used automatically in Winter!)
  snow_ground_0: {
    src: '/src/assets/images/p1_autotile_snowy_tundra_1797828576490.jpg',
    assetId: 'p1-autotile-snowy-tundra',
    day: { x0: 0.008, y0: 0.008, x1: 0.118, y1: 0.118 },
    opaqueTile: true,
  },
  snow_ground_1: {
    src: '/src/assets/images/p1_autotile_snowy_tundra_1797828576490.jpg',
    assetId: 'p1-autotile-snowy-tundra',
    day: { x0: 0.133, y0: 0.008, x1: 0.242, y1: 0.118 },
    opaqueTile: true,
  },
  snow_cobble: {
    src: '/src/assets/images/p1_autotile_snowy_tundra_1797828576490.jpg',
    assetId: 'p1-autotile-snowy-tundra',
    day: { x0: 0.508, y0: 0.133, x1: 0.618, y1: 0.242 },
    opaqueTile: true,
  },
  snow_road: {
    src: '/src/assets/images/p1_autotile_snowy_tundra_1797828576490.jpg',
    assetId: 'p1-autotile-snowy-tundra',
    day: { x0: 0.140, y0: 0.305, x1: 0.230, y1: 0.345 },
    opaqueTile: true,
  },
  snow_water: {
    src: '/src/assets/images/p1_autotile_snowy_tundra_1797828576490.jpg',
    assetId: 'p1-autotile-snowy-tundra',
    day: { x0: 0.260, y0: 0.520, x1: 0.360, y1: 0.600 },
    opaqueTile: true,
  },
  // Desert sand / autumn warm road accent
  desert_sand: {
    src: '/src/assets/images/p1_autotile_sunbaked_desert_1797828577955.jpg',
    assetId: 'p1-autotile-sunbaked-desert',
    day: { x0: 0.012, y0: 0.012, x1: 0.115, y1: 0.115 },
    opaqueTile: true,
  },
  // Tropical Beach 8×8
  beach_sand: {
    src: '/src/assets/images/tileset_tropical_beach_1797722482139.jpg',
    assetId: 'tileset-tropical-beach',
    day: { x0: 0.145, y0: 0.022, x1: 0.232, y1: 0.106 },
    opaqueTile: true,
  },
  beach_sand_wavy: {
    src: '/src/assets/images/tileset_tropical_beach_1797722482139.jpg',
    assetId: 'tileset-tropical-beach',
    day: { x0: 0.022, y0: 0.022, x1: 0.106, y1: 0.106 },
    opaqueTile: true,
  },
  beach_shells: {
    src: '/src/assets/images/tileset_tropical_beach_1797722482139.jpg',
    assetId: 'tileset-tropical-beach',
    day: { x0: 0.145, y0: 0.145, x1: 0.232, y1: 0.232 },
    opaqueTile: true,
  },
  beach_grass_edge: {
    src: '/src/assets/images/tileset_tropical_beach_1797722482139.jpg',
    assetId: 'tileset-tropical-beach',
    day: { x0: 0.515, y0: 0.268, x1: 0.610, y1: 0.358 },
    opaqueTile: true,
  },
  beach_water: {
    src: '/src/assets/images/tileset_tropical_beach_1797722482139.jpg',
    assetId: 'tileset-tropical-beach',
    day: { x0: 0.022, y0: 0.520, x1: 0.106, y1: 0.606 },
    opaqueTile: true,
  },
  // South-facing surf (sand at TOP, foaming turquoise waves at BOTTOM!)
  beach_surf: {
    src: '/src/assets/images/tileset_tropical_beach_1797722482139.jpg',
    assetId: 'tileset-tropical-beach',
    day: { x0: 0.516, y0: 0.388, x1: 0.609, y1: 0.486 },
    opaqueTile: true,
  },
  beach_pier: {
    src: '/src/assets/images/tileset_tropical_beach_1797722482139.jpg',
    assetId: 'tileset-tropical-beach',
    day: { x0: 0.402, y0: 0.392, x1: 0.478, y1: 0.484 },
    opaqueTile: true,
  },
  // Farmland Seamless 2×2
  farm_soil_dry: {
    src: '/src/assets/images/p1_farmland_dirt_seamless_1797773692506.jpg',
    assetId: 'p1-farmland-dirt-seamless',
    day: { x0: 0.02, y0: 0.02, x1: 0.48, y1: 0.48 },
    opaqueTile: true,
  },
  farm_soil_wet: {
    src: '/src/assets/images/p1_farmland_dirt_seamless_1797773692506.jpg',
    assetId: 'p1-farmland-dirt-seamless',
    day: { x0: 0.52, y0: 0.02, x1: 0.98, y1: 0.48 },
    opaqueTile: true,
  },
  farm_furrow_dry: {
    src: '/src/assets/images/p1_farmland_dirt_seamless_1797773692506.jpg',
    assetId: 'p1-farmland-dirt-seamless',
    day: { x0: 0.02, y0: 0.52, x1: 0.48, y1: 0.98 },
    opaqueTile: true,
  },
  farm_furrow_wet: {
    src: '/src/assets/images/p1_farmland_dirt_seamless_1797773692506.jpg',
    assetId: 'p1-farmland-dirt-seamless',
    day: { x0: 0.52, y0: 0.52, x1: 0.98, y1: 0.98 },
    opaqueTile: true,
  },
  // Crystal Grove Seamless 2×2
  crystal_grass: {
    src: '/src/assets/images/p1_crystal_grove_flat_ground_1797773692591.jpg',
    assetId: 'p1-crystal-grove-flat-ground',
    day: { x0: 0.02, y0: 0.02, x1: 0.48, y1: 0.48 },
    opaqueTile: true,
  },
  crystal_cobble: {
    src: '/src/assets/images/p1_crystal_grove_flat_ground_1797773692591.jpg',
    assetId: 'p1-crystal-grove-flat-ground',
    day: { x0: 0.61, y0: 0.02, x1: 0.89, y1: 0.48 },
    opaqueTile: true,
  },
  crystal_water: {
    src: '/src/assets/images/p1_crystal_grove_flat_ground_1797773692591.jpg',
    assetId: 'p1-crystal-grove-flat-ground',
    day: { x0: 0.02, y0: 0.52, x1: 0.48, y1: 0.98 },
    opaqueTile: true,
  },
};

export const SPRITE_CROPS: Record<string, SpriteCropDef> = {
  town_hall: {
    src: '/src/assets/images/p1_village_town_hall_noshadow.png',
    assetId: 'p1-village-town-hall',
    day: { x0: 0.01, y0: 0.01, x1: 0.49, y1: 0.98 },
    night: { x0: 0.51, y0: 0.01, x1: 0.99, y1: 0.98 },
  },
  fountain: {
    src: '/src/assets/images/p1_village_fountain_1797756393484.jpg',
    assetId: 'p1-village-fountain',
    day: { x0: 0.01, y0: 0.1, x1: 0.49, y1: 0.94 },
    night: { x0: 0.51, y0: 0.1, x1: 0.99, y1: 0.94 },
  },
  gate_wood: {
    src: '/src/assets/images/p1_village_gate_bridges_noshadow.png',
    assetId: 'p1-village-gate-bridges',
    day: { x0: 0.02, y0: 0.03, x1: 0.49, y1: 0.48 },
  },
  gate_east_ew: {
    src: '/src/assets/images/p1_east_gate_ew.png',
    assetId: 'p1-east-gate-ew',
    day: { x0: 0, y0: 0, x1: 1, y1: 1 },
  },
  bridge_wood_h: {
    src: '/src/assets/images/p1_village_gate_bridges_noshadow.png',
    assetId: 'p1-village-gate-bridges',
    day: { x0: 0.51, y0: 0.04, x1: 0.98, y1: 0.46 },
  },
  bridge_stone_h: {
    src: '/src/assets/images/p1_village_gate_bridges_noshadow.png',
    assetId: 'p1-village-gate-bridges',
    day: { x0: 0.02, y0: 0.54, x1: 0.49, y1: 0.97 },
  },
  bridge_stone_v: {
    src: '/src/assets/images/stone_bridge_vertical_1797940952449.jpg',
    assetId: 'p1-village-stone-bridge-vertical',
    day: { x0: 0.176, y0: 0.032, x1: 0.822, y1: 0.970 },
  },
  bridge_wood_v: {
    src: '/src/assets/images/p1_village_gate_bridges_noshadow.png',
    assetId: 'p1-village-gate-bridges',
    day: { x0: 0.62, y0: 0.49, x1: 0.86, y1: 0.98 },
  },
  shop_bakery: {
    src: '/src/assets/images/p1_village_shops_noshadow_1797873369755.jpg',
    assetId: 'p1-village-shops-oblique-v2',
    day: { x0: 0.01, y0: 0.02, x1: 0.26, y1: 0.47 },
    night: { x0: 0.01, y0: 0.5, x1: 0.26, y1: 0.97 },
  },
  shop_blacksmith: {
    src: '/src/assets/images/p1_village_shops_noshadow_1797873369755.jpg',
    assetId: 'p1-village-shops-oblique-v2',
    day: { x0: 0.26, y0: 0.02, x1: 0.51, y1: 0.47 },
    night: { x0: 0.26, y0: 0.5, x1: 0.51, y1: 0.97 },
  },
  shop_general: {
    src: '/src/assets/images/p1_village_shops_noshadow_1797873369755.jpg',
    assetId: 'p1-village-shops-oblique-v2',
    day: { x0: 0.51, y0: 0.02, x1: 0.75, y1: 0.47 },
    night: { x0: 0.51, y0: 0.5, x1: 0.75, y1: 0.97 },
  },
  shop_apothecary: {
    src: '/src/assets/images/p1_village_shops_noshadow_1797873369755.jpg',
    assetId: 'p1-village-shops-oblique-v2',
    day: { x0: 0.75, y0: 0.02, x1: 0.99, y1: 0.47 },
    night: { x0: 0.75, y0: 0.5, x1: 0.99, y1: 0.97 },
  },
  house_elara: {
    src: '/src/assets/images/p1_npc_houses_row1_noshadow_1797873367820.jpg',
    assetId: 'p1-npc-houses-row1',
    day: { x0: 0.01, y0: 0.02, x1: 0.26, y1: 0.48 },
    night: { x0: 0.01, y0: 0.5, x1: 0.26, y1: 0.97 },
  },
  house_mira: {
    src: '/src/assets/images/p1_npc_houses_row1_noshadow_1797873367820.jpg',
    assetId: 'p1-npc-houses-row1',
    day: { x0: 0.26, y0: 0.02, x1: 0.51, y1: 0.48 },
    night: { x0: 0.26, y0: 0.5, x1: 0.51, y1: 0.97 },
  },
  house_sera: {
    src: '/src/assets/images/p1_npc_houses_row1_noshadow_1797873367820.jpg',
    assetId: 'p1-npc-houses-row1',
    day: { x0: 0.51, y0: 0.02, x1: 0.75, y1: 0.48 },
    night: { x0: 0.51, y0: 0.5, x1: 0.75, y1: 0.97 },
  },
  house_rhea: {
    src: '/src/assets/images/p1_npc_houses_row1_noshadow_1797873367820.jpg',
    assetId: 'p1-npc-houses-row1',
    day: { x0: 0.75, y0: 0.02, x1: 0.99, y1: 0.48 },
    night: { x0: 0.75, y0: 0.5, x1: 0.99, y1: 0.97 },
  },
  house_lyra: {
    src: '/src/assets/images/p1_npc_houses_row2_noshadow_1797873368523.jpg',
    assetId: 'p1-npc-houses-row2',
    day: { x0: 0.01, y0: 0.02, x1: 0.26, y1: 0.48 },
    night: { x0: 0.01, y0: 0.5, x1: 0.26, y1: 0.97 },
  },
  house_darius: {
    src: '/src/assets/images/p1_npc_houses_row2_noshadow_1797873368523.jpg',
    assetId: 'p1-npc-houses-row2',
    day: { x0: 0.26, y0: 0.02, x1: 0.51, y1: 0.48 },
    night: { x0: 0.26, y0: 0.5, x1: 0.51, y1: 0.97 },
  },
  house_fiora: {
    src: '/src/assets/images/p1_npc_houses_row2_noshadow_1797873368523.jpg',
    assetId: 'p1-npc-houses-row2',
    day: { x0: 0.51, y0: 0.02, x1: 0.75, y1: 0.48 },
    night: { x0: 0.51, y0: 0.5, x1: 0.75, y1: 0.97 },
  },
  house_rowan: {
    src: '/src/assets/images/p1_npc_houses_row2_noshadow_1797873368523.jpg',
    assetId: 'p1-npc-houses-row2',
    day: { x0: 0.75, y0: 0.02, x1: 0.99, y1: 0.48 },
    night: { x0: 0.75, y0: 0.5, x1: 0.99, y1: 0.97 },
  },
  house_kael: {
    src: '/src/assets/images/p1_landmarks_kael_s3_gazebo_noshadow.png',
    assetId: 'p1-landmarks-kael-s3-gazebo',
    day: { x0: 0.01, y0: 0.02, x1: 0.28, y1: 0.49 },
    night: { x0: 0.01, y0: 0.5, x1: 0.28, y1: 0.97 },
  },
  player_house_s1: {
    src: '/src/assets/images/p1_player_house_s1_noshadow.png',
    assetId: 'building-player-house',
    day: { x0: 0.01, y0: 0.02, x1: 0.26, y1: 0.48 },
    night: { x0: 0.01, y0: 0.5, x1: 0.26, y1: 0.97 },
  },
  player_house_s2: {
    src: '/src/assets/images/p1_player_house_s2_noshadow.png',
    assetId: 'p1-building-player-house-s2',
    day: { x0: 0.01, y0: 0.02, x1: 0.26, y1: 0.48 },
    night: { x0: 0.01, y0: 0.5, x1: 0.26, y1: 0.97 },
  },
  player_house_s3: {
    src: '/src/assets/images/p1_landmarks_kael_s3_gazebo_noshadow.png',
    assetId: 'p1-landmarks-kael-s3-gazebo',
    day: { x0: 0.28, y0: 0.02, x1: 0.74, y1: 0.49 },
    night: { x0: 0.28, y0: 0.5, x1: 0.74, y1: 0.97 },
  },
  gazebo: {
    src: '/src/assets/images/p1_landmarks_kael_s3_gazebo_noshadow.png',
    assetId: 'p1-landmarks-kael-s3-gazebo',
    day: { x0: 0.75, y0: 0.02, x1: 0.99, y1: 0.49 },
    night: { x0: 0.75, y0: 0.5, x1: 0.99, y1: 0.97 },
  },
  guild: {
    src: '/src/assets/images/p1_landmark_adventurer_guild_noshadow.png',
    assetId: 'p1-landmark-adventurer-guild',
    day: { x0: 0.01, y0: 0.01, x1: 0.49, y1: 0.98 },
    night: { x0: 0.51, y0: 0.01, x1: 0.99, y1: 0.98 },
  },
  academy: {
    src: '/src/assets/images/p1_landmark_magic_academy_noshadow.png',
    assetId: 'p1-landmark-magic-academy',
    day: { x0: 0.01, y0: 0.01, x1: 0.49, y1: 0.98 },
    night: { x0: 0.51, y0: 0.01, x1: 0.99, y1: 0.98 },
  },
  cathedral: {
    src: '/src/assets/images/p1_landmark_cathedral_noshadow.png',
    assetId: 'p1-landmark-cathedral',
    day: { x0: 0.01, y0: 0.01, x1: 0.49, y1: 0.98 },
    night: { x0: 0.51, y0: 0.01, x1: 0.99, y1: 0.98 },
  },
  watchtower: {
    src: '/src/assets/images/p1_guardpost_watchtower_noshadow.png',
    assetId: 'p1-guardpost-watchtower-flat',
    day: { x0: 0.01, y0: 0.02, x1: 0.49, y1: 0.98 },
    night: { x0: 0.51, y0: 0.02, x1: 0.99, y1: 0.98 },
  },
  barn: {
    src: '/src/assets/images/p1_farm_barn_dn_noshadow.png',
    assetId: 'p1-farm-barn-day-night',
    day: { x0: 0.02, y0: 0.02, x1: 0.49, y1: 0.98 },
    night: { x0: 0.51, y0: 0.02, x1: 0.98, y1: 0.98 },
  },
  coop: {
    src: '/src/assets/images/p1_farm_coop_low_dn_noshadow.png',
    assetId: 'p1-farm-coop-low-dn',
    day: { x0: 0.02, y0: 0.1, x1: 0.49, y1: 0.9 },
    night: { x0: 0.51, y0: 0.1, x1: 0.98, y1: 0.9 },
    stripPurpleRim: true,
  },
  // Wild Props Sheet (shadow-cleaned!)
  wild_oak: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.0, y0: 0.0, x1: 0.25, y1: 0.25 },
  },
  wild_pine: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.25, y0: 0.0, x1: 0.5, y1: 0.25 },
  },
  wild_sakura: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.5, y0: 0.0, x1: 0.75, y1: 0.25 },
  },
  wild_crystal_tree: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.75, y0: 0.0, x1: 1.0, y1: 0.25 },
  },
  wild_boulder: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.0, y0: 0.25, x1: 0.25, y1: 0.5 },
  },
  wild_crystal_ore: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.75, y0: 0.25, x1: 1.0, y1: 0.5 },
  },
  wild_glow_shroom: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.75, y0: 0.5, x1: 1.0, y1: 0.75 },
  },
  wild_log: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.25, y0: 0.75, x1: 0.5, y1: 1.0 },
  },
  wild_flowers: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.5, y0: 0.75, x1: 0.75, y1: 1.0 },
  },
  wild_reeds: {
    src: '/src/assets/images/p1_wild_props_sheet_noshadow.png',
    assetId: 'p1-wild-props-sheet',
    day: { x0: 0.75, y0: 0.75, x1: 1.0, y1: 1.0 },
  },
  palm_tree: {
    src: '/src/assets/images/p1_palm_tree_clean.png',
    assetId: 'tileset-desert',
    day: { x0: 0, y0: 0, x1: 1, y1: 1 },
  },
  // Seasonal Trees & Decor (4x4 shadow-cleaned!)
  tree_spring: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.0, y0: 0.0, x1: 0.25, y1: 0.25 },
  },
  bush_spring: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.25, y0: 0.0, x1: 0.5, y1: 0.25 },
  },
  accent_spring: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.5, y0: 0.0, x1: 0.75, y1: 0.25 },
  },
  tree_summer: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.0, y0: 0.25, x1: 0.25, y1: 0.5 },
  },
  bush_summer: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.5, y0: 0.25, x1: 0.75, y1: 0.5 },
  },
  accent_summer: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.25, y0: 0.25, x1: 0.5, y1: 0.5 },
  },
  tree_autumn: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.0, y0: 0.5, x1: 0.25, y1: 0.75 },
  },
  bush_autumn: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.25, y0: 0.5, x1: 0.5, y1: 0.75 },
  },
  accent_autumn: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.5, y0: 0.5, x1: 0.75, y1: 0.75 },
  },
  tree_winter: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.0, y0: 0.75, x1: 0.25, y1: 1.0 },
  },
  bush_winter: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.25, y0: 0.75, x1: 0.5, y1: 1.0 },
  },
  accent_winter: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.5, y0: 0.75, x1: 0.75, y1: 1.0 },
  },
  lantern_normal: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.75, y0: 0.5, x1: 1.0, y1: 0.75 },
  },
  lantern_snow: {
    src: '/src/assets/images/p1_seasonal_trees_decor_4x4_noshadow.png',
    assetId: 'p1-seasonal-trees-decor-4x4',
    day: { x0: 0.75, y0: 0.75, x1: 1.0, y1: 1.0 },
  },
  // Outdoor Decor Props (shadow-cleaned!)
  bench: {
    src: '/src/assets/images/p1_rotatable_outdoor_decor_v2_noshadow.png',
    assetId: 'p1-rotatable-outdoor-decor',
    day: { x0: 0.0, y0: 0.0, x1: 0.25, y1: 0.25 },
  },
  signpost: {
    src: '/src/assets/images/p1_rotatable_outdoor_decor_v2_noshadow.png',
    assetId: 'p1-rotatable-outdoor-decor',
    day: { x0: 0.0, y0: 0.25, x1: 0.25, y1: 0.5 },
  },
  planter: {
    src: '/src/assets/images/p1_rotatable_outdoor_decor_v2_noshadow.png',
    assetId: 'p1-rotatable-outdoor-decor',
    day: { x0: 0.0, y0: 0.5, x1: 0.25, y1: 0.75 },
  },
  well: {
    src: '/src/assets/images/p1_extra_decor_props_variety_2_v2_noshadow.png',
    assetId: 'p1-extra-decor-props-variety-2',
    day: { x0: 0.0, y0: 0.5, x1: 0.25, y1: 0.75 },
  },
  hay_cart: {
    src: '/src/assets/images/p1_extra_decor_props_variety_2_v2_noshadow.png',
    assetId: 'p1-extra-decor-props-variety-2',
    day: { x0: 0.25, y0: 0.5, x1: 0.5, y1: 0.75 },
  },
  wheelbarrow: {
    src: '/src/assets/images/p1_extra_decor_props_variety_2_v2_noshadow.png',
    assetId: 'p1-extra-decor-props-variety-2',
    day: { x0: 0.5, y0: 0.5, x1: 0.75, y1: 0.75 },
  },
  campfire: {
    src: '/src/assets/images/p1_extra_decor_props_variety_2_v2_noshadow.png',
    assetId: 'p1-extra-decor-props-variety-2',
    day: { x0: 0.25, y0: 0.75, x1: 0.5, y1: 1.0 },
  },
  scarecrow: {
    src: '/src/assets/images/p1_extra_decor_props_variety_2_v2_noshadow.png',
    assetId: 'p1-extra-decor-props-variety-2',
    day: { x0: 0.5, y0: 0.75, x1: 0.75, y1: 1.0 },
  },
  rose_arch: {
    src: '/src/assets/images/p1_extra_decor_props_variety_v3_noshadow.png',
    assetId: 'p1-extra-decor-props-variety',
    day: { x0: 0.25, y0: 0.75, x1: 0.5, y1: 1.0 },
  },
  lamp_baskets: {
    src: '/src/assets/images/p1_extra_decor_props_variety_v3_noshadow.png',
    assetId: 'p1-extra-decor-props-variety',
    day: { x0: 0.75, y0: 0.75, x1: 1.0, y1: 1.0 },
  },
  crop_strawberry: {
    src: '/src/assets/images/p1_farm_crops_4seasons_1797756584913.jpg',
    assetId: 'p1-farm-crops-4seasons',
    day: { x0: 0.67, y0: 0.0, x1: 0.85, y1: 0.25 },
  },
  crop_tomato: {
    src: '/src/assets/images/p1_farm_crops_4seasons_1797756584913.jpg',
    assetId: 'p1-farm-crops-4seasons',
    day: { x0: 0.67, y0: 0.25, x1: 0.85, y1: 0.5 },
  },
  crop_pumpkin: {
    src: '/src/assets/images/p1_farm_crops_4seasons_1797756584913.jpg',
    assetId: 'p1-farm-crops-4seasons',
    day: { x0: 0.67, y0: 0.5, x1: 0.85, y1: 0.75 },
  },
  crop_crystal: {
    src: '/src/assets/images/p1_farm_crops_4seasons_1797756584913.jpg',
    assetId: 'p1-farm-crops-4seasons',
    day: { x0: 0.67, y0: 0.75, x1: 0.85, y1: 1.0 },
  },
  animal_chicken: {
    src: '/src/assets/images/p1_farm_animals_sheet_1797757207411.jpg',
    assetId: 'p1-farm-animals-sheet',
    day: { x0: 0.0, y0: 0.0, x1: 0.25, y1: 0.33 },
  },
  animal_cow: {
    src: '/src/assets/images/p1_farm_animals_sheet_1797757207411.jpg',
    assetId: 'p1-farm-animals-sheet',
    day: { x0: 0.0, y0: 0.33, x1: 0.25, y1: 0.66 },
  },
  animal_sheep: {
    src: '/src/assets/images/p1_farm_animals_sheet_1797757207411.jpg',
    assetId: 'p1-farm-animals-sheet',
    day: { x0: 0.0, y0: 0.66, x1: 0.25, y1: 1.0 },
  },
};

export function resolveSeasonalCropKey(
  slot: 'tree' | 'bush' | 'accent' | 'lantern',
  season: SeasonId
): string {
  if (slot === 'lantern') {
    return season === 'winter' ? 'lantern_snow' : 'lantern_normal';
  }
  return `${slot}_${season}`;
}

export const SEASON_LABELS: Record<SeasonId, string> = {
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
};

export const TIME_SETTINGS: Record<
  TimeOfDay,
  {
    label: string;
    skewX: number;
    scaleY: number;
    shadowAlpha: number;
    shadowRgb: string;
    ambientVeil: string;
    multiplyTint: string;
    keyLightColor: string;
    coolFillColor: string;
    cloudShadowRgb: string;
    cloudShadowAlpha: number;
    sunRayColor: string;
    moonBeamColor: string;
    lanternIntensity: number;
    vignetteColor: string;
    useNightSprites: boolean;
    showLanternGlow: boolean;
    showSunRays: boolean;
  }
> = {
  morning: {
    label: 'Pagi',
    skewX: 0.62,
    scaleY: 0.36,
    shadowAlpha: 0.33,
    shadowRgb: '20, 38, 56',
    ambientVeil: 'rgba(255, 224, 178, 0.08)',
    multiplyTint: 'rgba(235, 240, 255, 0.12)',
    keyLightColor: 'rgba(255, 232, 176, 0.24)',
    coolFillColor: 'rgba(90, 138, 190, 0.10)',
    cloudShadowRgb: '24, 46, 72',
    cloudShadowAlpha: 0.13,
    sunRayColor: '255, 238, 188',
    moonBeamColor: '0, 0, 0',
    lanternIntensity: 0.18,
    vignetteColor: 'rgba(22, 34, 44, 0.15)',
    useNightSprites: false,
    showLanternGlow: false,
    showSunRays: true,
  },
  day: {
    label: 'Siang',
    skewX: -0.44,
    scaleY: 0.32,
    shadowAlpha: 0.30,
    shadowRgb: '18, 34, 24',
    ambientVeil: 'rgba(255, 255, 255, 0)',
    multiplyTint: 'rgba(255, 252, 240, 0)',
    keyLightColor: 'rgba(255, 246, 206, 0.14)',
    coolFillColor: 'rgba(64, 118, 128, 0.06)',
    cloudShadowRgb: '16, 40, 32',
    cloudShadowAlpha: 0.16,
    sunRayColor: '255, 248, 210',
    moonBeamColor: '0, 0, 0',
    lanternIntensity: 0,
    vignetteColor: 'rgba(18, 26, 20, 0.13)',
    useNightSprites: false,
    showLanternGlow: false,
    showSunRays: false,
  },
  sunset: {
    label: 'Senja',
    skewX: -0.84,
    scaleY: 0.42,
    shadowAlpha: 0.40,
    shadowRgb: '48, 18, 42',
    ambientVeil: 'rgba(249, 115, 22, 0.12)',
    multiplyTint: 'rgba(196, 110, 124, 0.24)',
    keyLightColor: 'rgba(255, 168, 86, 0.30)',
    coolFillColor: 'rgba(98, 46, 122, 0.18)',
    cloudShadowRgb: '52, 18, 44',
    cloudShadowAlpha: 0.18,
    sunRayColor: '255, 178, 96',
    moonBeamColor: '0, 0, 0',
    lanternIntensity: 0.62,
    vignetteColor: 'rgba(38, 14, 34, 0.26)',
    useNightSprites: false,
    showLanternGlow: true,
    showSunRays: true,
  },
  night: {
    label: 'Malam',
    skewX: -0.26,
    scaleY: 0.26,
    shadowAlpha: 0.46,
    shadowRgb: '6, 10, 26',
    ambientVeil: 'rgba(14, 24, 58, 0.18)',
    multiplyTint: 'rgba(66, 86, 156, 0.56)',
    keyLightColor: 'rgba(128, 178, 255, 0.16)',
    coolFillColor: 'rgba(16, 26, 68, 0.22)',
    cloudShadowRgb: '4, 8, 24',
    cloudShadowAlpha: 0.22,
    sunRayColor: '0, 0, 0',
    moonBeamColor: '148, 198, 255',
    lanternIntensity: 1.0,
    vignetteColor: 'rgba(4, 8, 24, 0.44)',
    useNightSprites: true,
    showLanternGlow: true,
    showSunRays: false,
  },
};

const SHARED_EXITS: ExitConnector[] = [
  { direction: 'Utara', target: 'Pegunungan & Akademi', x: 32, y: 0 },
  { direction: 'Timur', target: 'Hutan Sihir & Dungeon', x: 63, y: 22 },
  { direction: 'Selatan', target: 'Pantai Tropis & Dermaga', x: 32, y: 43 },
  { direction: 'Barat', target: 'Perkebunan & Hutan Barat', x: 0, y: 22 },
];

const SHARED_NPCS: NpcPatrolDef[] = [
  {
    id: 'mc_f',
    name: 'MC',
    role: 'Pemain (Rute Pagi)',
    walkSrc: '/src/assets/images/p1_mc_female_walk_4x4_clean.png',
    color: '#2563eb',
    waypoints: [
      { x: 10.5, y: 12.5 },
      { x: 10.5, y: 21.5 },
      { x: 26, y: 21.5 },
      { x: 32, y: 22 },
    ],
    speed: 1.8,
    phase: 0.05,
  },
  {
    id: 'mira',
    name: 'Mira',
    role: 'Toko Roti',
    walkSrc: '/src/assets/images/p1_npc_mira_walk_4x4_1797757813916.jpg',
    color: '#ea580c',
    waypoints: [
      { x: 36, y: 21.2 },
      { x: 43, y: 21.2 },
    ],
    speed: 1.0,
    phase: 0.3,
  },
  {
    id: 'elara',
    name: 'Elara',
    role: 'Herbalis',
    walkSrc: '/src/assets/images/p1_npc_elara_walk_4x4_1797758038001.jpg',
    color: '#16a34a',
    waypoints: [
      { x: 22, y: 29.2 },
      { x: 28, y: 29.2 },
      { x: 28, y: 22.5 },
    ],
    speed: 0.9,
    phase: 0.6,
  },
  {
    id: 'kael',
    name: 'Kael',
    role: 'Patroli Gerbang',
    walkSrc: '/src/assets/images/p1_npc_kael_walk_4x4_1797758034164.jpg',
    color: '#1d4ed8',
    waypoints: [
      { x: 48, y: 22.2 },
      { x: 56, y: 22.2 },
    ],
    speed: 1.25,
    phase: 0.15,
  },
  {
    id: 'rowan',
    name: 'Rowan',
    role: 'Penjaga Hutan',
    walkSrc: '/src/assets/images/p1_npc_rowan_walk_4x4_1797758041504.jpg',
    color: '#15803d',
    waypoints: [
      { x: 49, y: 15.6 },
      { x: 56, y: 15.6 },
    ],
    speed: 0.95,
    phase: 0.45,
  },
  {
    id: 'darius',
    name: 'Darius',
    role: 'Tavern-Inn',
    walkSrc: '/src/assets/images/p1_npc_darius_walk_4x4_1797758036537.jpg',
    color: '#9333ea',
    waypoints: [
      { x: 35, y: 23.0 },
      { x: 39, y: 23.0 },
      { x: 39, y: 28.5 },
    ],
    speed: 0.85,
    phase: 0.75,
  },
  {
    id: 'aldric',
    name: 'Aldric',
    role: 'Guildmaster',
    walkSrc: '/src/assets/images/p1_npc_aldric_guildmaster_walk_4x4_1797870677548.jpg',
    color: '#b45309',
    waypoints: [
      { x: 41, y: 15.0 },
      { x: 46, y: 15.0 },
    ],
    speed: 0.75,
    phase: 0.2,
  },
  // ── Non-interactable Village Children Running Around (Playing Tag) ──
  {
    id: 'kid_bimo',
    name: 'Anak Desa',
    role: 'Non-interaktif · Berlari',
    walkSrc: '/src/assets/images/p1_villager_child_boy_blue_1798028395105.jpg',
    color: '#3b82f6',
    waypoints: [
      { x: 27.6, y: 21.6 },
      { x: 36.2, y: 21.6 },
      { x: 36.2, y: 23.3 },
      { x: 27.6, y: 23.3 },
    ],
    speed: 3.15,
    phase: 0.0,
    loop: true,
    nonInteractable: true,
    kind: 'child',
    isRunning: true,
    scale: 0.78,
  },
  {
    id: 'kid_nina',
    name: 'Anak Desa',
    role: 'Non-interaktif · Berlari',
    walkSrc: '/src/assets/images/p1_villager_child_girl_yellow_1798028393412.jpg',
    color: '#eab308',
    waypoints: [
      { x: 27.6, y: 21.6 },
      { x: 36.2, y: 21.6 },
      { x: 36.2, y: 23.3 },
      { x: 27.6, y: 23.3 },
    ],
    speed: 3.15,
    phase: 0.87,
    loop: true,
    nonInteractable: true,
    kind: 'child',
    isRunning: true,
    scale: 0.76,
  },
  {
    id: 'kid_raka',
    name: 'Anak Desa',
    role: 'Non-interaktif · Berlari',
    walkSrc: '/src/assets/images/p1_villager_child_boy_walk_1797757430200.jpg',
    color: '#22c55e',
    waypoints: [
      { x: 19.6, y: 29.4 },
      { x: 30.6, y: 29.4 },
      { x: 30.6, y: 30.6 },
      { x: 19.6, y: 30.6 },
    ],
    speed: 2.95,
    phase: 0.14,
    loop: true,
    nonInteractable: true,
    kind: 'child',
    isRunning: true,
    scale: 0.78,
  },
  {
    id: 'kid_sari',
    name: 'Anak Desa',
    role: 'Non-interaktif · Berlari',
    walkSrc: '/src/assets/images/p1_villager_child_girl_walk_1797778401728.jpg',
    color: '#ec4899',
    waypoints: [
      { x: 19.6, y: 29.4 },
      { x: 30.6, y: 29.4 },
      { x: 30.6, y: 30.6 },
      { x: 19.6, y: 30.6 },
    ],
    speed: 2.95,
    phase: 0.02,
    loop: true,
    nonInteractable: true,
    kind: 'child',
    isRunning: true,
    scale: 0.76,
  },
];

// ── Ambient Village Gossip Clusters (Animated Chatting & Whisper Bubbles) ──
const SHARED_GOSSIP_GROUPS: GossipGroupDef[] = [
  {
    id: 'gossip_plaza_north',
    label: 'Rumor Alun-Alun',
    x: 36.2,
    y: 14.9,
    cycleSec: 3.0,
    phaseSec: 0.2,
    lines: [
      'Ssst, dengar kabar baru?',
      'Ih, masa sih?!',
      'Harga gandum naik lagi!',
      'Pantesan pasar rame ya~',
    ],
    members: [
      {
        id: 'gw_market',
        name: 'Ibu Pasar',
        walkSrc: '/src/assets/images/p1_villager_market_woman_walk_1797757429027.jpg',
        dx: -0.68,
        dy: 0,
        facingRow: 2,
        color: '#ca8a04',
      },
      {
        id: 'gw_grandma',
        name: 'Nenek',
        walkSrc: '/src/assets/images/p1_villager_grandma_walk_1797757427102.jpg',
        dx: 0.68,
        dy: 0,
        facingRow: 1,
        color: '#94a3b8',
      },
    ],
  },
  {
    id: 'gossip_market_road',
    label: 'Obrolan Jalan Pasar',
    x: 20.6,
    y: 22.4,
    cycleSec: 3.3,
    phaseSec: 1.4,
    lines: [
      'Hutan timur agak ramai.',
      'Tadi malam ada cahaya!',
      'Panen musim ini bagus~',
      'Hmm, benar juga ya...',
    ],
    members: [
      {
        id: 'gw_herbalist',
        name: 'Herbalis',
        walkSrc: '/src/assets/images/p1_villager_herbalist_walk_1797778402805.jpg',
        dx: -0.72,
        dy: 0,
        facingRow: 2,
        color: '#15803d',
      },
      {
        id: 'gw_elder',
        name: 'Tetua',
        walkSrc: '/src/assets/images/p1_villager_elder_man_walk_1797757426357.jpg',
        dx: 0.72,
        dy: 0,
        facingRow: 1,
        color: '#b45309',
      },
    ],
  },
  {
    id: 'gossip_south_lane',
    label: 'Gosip Warga Selatan',
    x: 37.8,
    y: 29.9,
    cycleSec: 2.8,
    phaseSec: 0.7,
    lines: [
      'Kabar dari dermaga nih!',
      'Waduh, seriusan tuh?',
      'Stok kayu hampir habis.',
      'Haha, iya katanya gitu!',
    ],
    members: [
      {
        id: 'gw_merchant',
        name: 'Pedagang',
        walkSrc: '/src/assets/images/p1_villager_merchant_walk_1797778403229.jpg',
        dx: -0.78,
        dy: 0.08,
        facingRow: 2,
        color: '#a16207',
      },
      {
        id: 'gw_farmer',
        name: 'Petani',
        walkSrc: '/src/assets/images/p1_villager_farmer_man_walk_1797757428551.jpg',
        dx: 0.78,
        dy: 0.08,
        facingRow: 1,
        color: '#2563eb',
      },
      {
        id: 'gw_lumber',
        name: 'Penebang',
        walkSrc: '/src/assets/images/p1_villager_lumberjack_walk_1797778403526.jpg',
        dx: 0.0,
        dy: -0.72,
        facingRow: 0,
        color: '#b91c1c',
      },
    ],
  },
];

function makeValleyPreset(): VillageTemplatePreset {
  return {
    id: 'valley',
    name: 'Lembah Aetheria',
    subtitle: 'Masterplan Biome 64×44 · Teras Tebing, Hutan & Pantai',
    description:
      'Susunan ulang penuh dengan integrasi aset biome asli: Teras Utara di atas tebing rumput untuk Balai Desa, Akademi & Katedral; sisi Timur menyatu ke Hutan Sihir; Barat dikunci untuk Farmstead bertanah subur; Tenggara menjadi danau Crystal Grove & Gazebo Sakura; dan Selatan terhubung ke Pantai Tropis berdermaga.',
    gridW: VILLAGE_GRID_W,
    gridH: VILLAGE_GRID_H,
    originTile: { x: 32, y: 19 },
    biomePatches: [
      // West Farmland pasture backdrop
      { id: 'bp_farm', biome: 'farmland', label: 'Biome: Farmland', x: 0, y: 5, w: 16, h: 27 },
      // East & NE Enchanted Forest edge
      { id: 'bp_forest_ne', biome: 'forest', label: 'Biome: Enchanted Forest', x: 48, y: 0, w: 16, h: 31 },
      // SE Crystal Grove romantic peninsula shore
      { id: 'bp_crystal', biome: 'crystal', label: 'Biome: Crystal Grove', x: 42, y: 29, w: 22, h: 15 },
      // South Tropical Beach coastline
      { id: 'bp_beach', biome: 'beach', label: 'Biome: Tropical Beach', x: 0, y: 37, w: 43, h: 7 },
    ],
    // Grassy cliff wall separating North Civic Terrace from lower town!
    cliffBands: [
      { x: 17, y: 7, w: 12, h: 1 },
      { x: 35, y: 7, w: 13, h: 1 },
    ],
    cliffStairs: [
      { x: 29, y: 7, w: 6, h: 1 },
    ],
    roads: [
      // Main Horizontal Avenue (Farmstead -> Central Plaza -> East Gate -> Forest)
      { x: 0, y: 21, w: 64, h: 3 },
      // Main Vertical Avenue (North Terrace -> Fountain -> South Stone Bridge -> Beach Pier)
      { x: 30, y: 0, w: 4, h: 42 },
      // Upper Terrace Promenade
      { x: 17, y: 6, w: 32, h: 1 },
      // Lower Market & Guild Connector
      { x: 17, y: 14, w: 32, h: 2 },
      // Side connectors flanking Plaza
      { x: 23, y: 8, w: 2, h: 13 },
      { x: 39, y: 8, w: 2, h: 13 },
      // East Watchtower & Forest Trail
      { x: 49, y: 8, w: 2, h: 13 },
      // South Residential Lane
      { x: 17, y: 29, w: 26, h: 2 },
      // Romantic Gazebo Boardwalk approach
      { x: 43, y: 29, w: 5, h: 2 },
      // Farm Internal Walkways
      { x: 9, y: 11, w: 2, h: 10 },
      { x: 4, y: 19, w: 12, h: 2 },
      { x: 7, y: 24, w: 2, h: 9 },
    ],
    plazaRects: [
      { x: 26, y: 15, w: 12, h: 9 },
    ],
    farmSoilRects: [
      { x: 1, y: 18, w: 14, h: 5 },
      { x: 1, y: 24, w: 14, h: 7 },
    ],
    farmFenceRects: [
      { x: 1, y: 6, w: 15, h: 25 },
    ],
    farmFenceGaps: [
      { x: 15, y: 20, w: 2, h: 4 },
      { x: 7, y: 30, w: 3, h: 2 },
    ],
    waterRects: [
      // Scenic River splitting Village from South Beach
      { x: 0, y: 33, w: 43, h: 3 },
    ],
    enchantedWaterRects: [
      // Crystal/Enchanted Lagoon surrounding Gazebo
      { x: 43, y: 32, w: 21, h: 12 },
    ],
    beachWaterRects: [
      // Southern sea surf
      { x: 0, y: 41, w: 43, h: 3 },
    ],
    pierRects: [
      { x: 30, y: 39, w: 4, h: 5 },
    ],
    cropPlots: [
      { x: 2, y: 25, w: 4, h: 2, cropKey: 'crop_strawberry', watered: true },
      { x: 2, y: 28, w: 4, h: 2, cropKey: 'crop_tomato', watered: false },
      { x: 10, y: 25, w: 4, h: 2, cropKey: 'crop_pumpkin', watered: true },
      { x: 10, y: 28, w: 4, h: 2, cropKey: 'crop_crystal', watered: true },
    ],
    zones: [
      { id: 'z_farm', label: 'Pertanian Player (Farmland)', x: 1, y: 6, w: 15, h: 25, color: 'rgba(134, 197, 89, 0.14)', stroke: '#3f7d20' },
      { id: 'z_civic', label: 'Teras Tebing Utara (Civic)', x: 17, y: 1, w: 31, h: 6, color: 'rgba(59, 130, 246, 0.11)', stroke: '#1d4ed8' },
      { id: 'z_plaza', label: 'Alun-Alun Pusat (0,0)', x: 26, y: 15, w: 12, h: 9, color: 'rgba(245, 158, 11, 0.14)', stroke: '#b45309' },
      { id: 'z_forest', label: 'Tepi Hutan Sihir (Timur)', x: 48, y: 0, w: 16, h: 31, color: 'rgba(16, 185, 129, 0.12)', stroke: '#047857' },
      { id: 'z_crystal', label: 'Danau Crystal & Gazebo', x: 43, y: 29, w: 20, h: 12, color: 'rgba(168, 85, 247, 0.12)', stroke: '#7e22ce' },
      { id: 'z_beach', label: 'Pantai Tropis & Dermaga', x: 0, y: 37, w: 43, h: 7, color: 'rgba(14, 165, 233, 0.13)', stroke: '#0284c7' },
    ],
    placements: [
      // Bridges (ground layer)
      {
        id: 'bridge_south_stone',
        label: 'Jembatan Batu Selatan',
        shortLabel: 'Jembatan Batu',
        category: 'infra',
        ownerOrRole: 'Penghubung Alun-Alun ke Pantai',
        cropKey: 'bridge_stone_v',
        x: 29.2,
        y: 31.8,
        w: 5.6,
        h: 5.0,
        layer: 'ground',
      },
      {
        id: 'bridge_west_wood',
        label: 'Jembatan Kayu Farm',
        shortLabel: 'Jembatan Kayu',
        category: 'infra',
        ownerOrRole: 'Akses Cepat Pertanian ke Pantai',
        cropKey: 'bridge_wood_v',
        x: 6,
        y: 32,
        w: 4,
        h: 5,
        layer: 'ground',
      },
      // Farmstead
      {
        id: 'player_house',
        label: 'Rumah Player',
        shortLabel: 'Rumah MC',
        category: 'farm',
        ownerOrRole: 'Hunian Utama (Upgrade S1–S3)',
        cropKey: 'player_house_s2',
        x: 6,
        y: 7,
        w: 5,
        h: 4,
        interiorId: 'p1-room-template-player-house',
        chimney: { rx: 0.84, ry: 0.12 },
        nightGlow: { rx: 0.5, ry: 0.65, radius: 72 },
      },
      {
        id: 'farm_barn',
        label: 'Lumbung Ternak',
        shortLabel: 'Lumbung',
        category: 'farm',
        ownerOrRole: 'Kandang Sapi & Domba',
        cropKey: 'barn',
        x: 2,
        y: 13,
        w: 5,
        h: 5,
        nightGlow: { rx: 0.72, ry: 0.68, radius: 52 },
      },
      {
        id: 'farm_coop',
        label: 'Kandang Ayam',
        shortLabel: 'Kandang',
        category: 'farm',
        ownerOrRole: 'Ternak Ayam & Telur',
        cropKey: 'coop',
        x: 11,
        y: 14,
        w: 4,
        h: 4,
        nightGlow: { rx: 0.75, ry: 0.55, radius: 42 },
      },
      // North Civic Terrace (above the grassy cliff wall!)
      {
        id: 'magic_academy',
        label: 'Akademi Sihir',
        shortLabel: 'Akademi',
        category: 'landmark',
        ownerOrRole: 'Pusat Riset Sihir & Sera',
        cropKey: 'academy',
        x: 18,
        y: 1,
        w: 7,
        h: 5,
        interiorId: 'p1-room-template-magic-academy',
        nightGlow: { rx: 0.5, ry: 0.55, radius: 80 },
      },
      {
        id: 'town_hall',
        label: 'Balai Desa Aetheria',
        shortLabel: 'Balai Desa',
        category: 'civic',
        ownerOrRole: 'Pusat Pemerintahan & Festival',
        cropKey: 'town_hall',
        x: 28,
        y: 1,
        w: 8,
        h: 5,
        interiorId: 'p1-room-template-town-hall',
        nightGlow: { rx: 0.5, ry: 0.55, radius: 90 },
      },
      {
        id: 'cathedral',
        label: 'Katedral Suci',
        shortLabel: 'Katedral',
        category: 'landmark',
        ownerOrRole: 'Upacara Pernikahan & Doa',
        cropKey: 'cathedral',
        x: 39,
        y: 1,
        w: 7,
        h: 5,
        interiorId: 'p1-room-template-cathedral',
        nightGlow: { rx: 0.5, ry: 0.55, radius: 80 },
      },
      // Forest Border Guardpost
      {
        id: 'watchtower',
        label: 'Pos Penjaga Timur',
        shortLabel: 'Pos Penjaga',
        category: 'infra',
        ownerOrRole: 'Pengawasan Hutan & Dungeon',
        cropKey: 'watchtower',
        x: 52,
        y: 1,
        w: 6,
        h: 6,
        nightGlow: { rx: 0.5, ry: 0.72, radius: 66 },
      },
      // Mid-North Row
      {
        id: 'house_lyra',
        label: 'Observatorium Lyra',
        shortLabel: 'Rumah Lyra',
        category: 'npc',
        ownerOrRole: 'Lyra (Astronom)',
        cropKey: 'house_lyra',
        x: 18,
        y: 9,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-magic-academy',
        nightGlow: { rx: 0.5, ry: 0.6, radius: 52 },
      },
      {
        id: 'guild',
        label: 'Guild Petualang',
        shortLabel: 'Guild',
        category: 'landmark',
        ownerOrRole: 'Aldric & Clara · Misi & Rank',
        cropKey: 'guild',
        x: 41,
        y: 8,
        w: 7,
        h: 6,
        interiorId: 'p1-room-template-guild-hall',
        nightGlow: { rx: 0.5, ry: 0.65, radius: 78 },
      },
      {
        id: 'house_rowan',
        label: 'Kabin Ranger Rowan',
        shortLabel: 'Rumah Rowan',
        category: 'npc',
        ownerOrRole: 'Rowan (Penjaga Hutan)',
        cropKey: 'house_rowan',
        x: 51,
        y: 10,
        w: 4,
        h: 4,
        chimney: { rx: 0.16, ry: 0.2 },
        interiorId: 'p1-room-template-house-rowan',
        nightGlow: { rx: 0.55, ry: 0.62, radius: 48 },
      },
      {
        id: 'house_rhea',
        label: 'Rumah Tempa Rhea',
        shortLabel: 'Rumah Rhea',
        category: 'npc',
        ownerOrRole: 'Rhea (Pandai Besi)',
        cropKey: 'house_rhea',
        x: 56,
        y: 10,
        w: 4,
        h: 4,
        chimney: { rx: 0.22, ry: 0.15 },
        interiorId: 'p1-room-template-blacksmith',
        nightGlow: { rx: 0.5, ry: 0.62, radius: 48 },
      },
      // Central Plaza Fountain
      {
        id: 'fountain',
        label: 'Air Mancur Harapan',
        shortLabel: 'Alun-Alun',
        category: 'civic',
        ownerOrRole: 'Titik Pusat Seed (0,0)',
        cropKey: 'fountain',
        x: 29,
        y: 16,
        w: 6,
        h: 5,
        nightGlow: { rx: 0.5, ry: 0.35, radius: 92 },
      },
      // Market Row (4 Shops)
      {
        id: 'shop_general',
        label: 'Toko Umum',
        shortLabel: 'Toko Umum',
        category: 'shop',
        ownerOrRole: 'Benih, Ransum & Peralatan',
        cropKey: 'shop_general',
        x: 18,
        y: 16,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-general-store',
        nightGlow: { rx: 0.5, ry: 0.65, radius: 52 },
      },
      {
        id: 'shop_bakery',
        label: 'Toko Roti',
        shortLabel: 'Bakery',
        category: 'shop',
        ownerOrRole: 'Mira · Roti & Makanan',
        cropKey: 'shop_bakery',
        x: 39,
        y: 16,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-bakery',
        chimney: { rx: 0.82, ry: 0.16 },
        nightGlow: { rx: 0.52, ry: 0.66, radius: 54 },
      },
      {
        id: 'shop_blacksmith',
        label: 'Pandai Besi',
        shortLabel: 'Blacksmith',
        category: 'shop',
        ownerOrRole: 'Rhea · Upgrade Alat & Senjata',
        cropKey: 'shop_blacksmith',
        x: 44,
        y: 16,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-blacksmith',
        chimney: { rx: 0.52, ry: 0.2, color: 'rgba(205, 195, 190, 0.58)' },
        nightGlow: { rx: 0.52, ry: 0.68, radius: 66 },
      },
      {
        id: 'shop_apothecary',
        label: 'Apotek Herbal',
        shortLabel: 'Apothecary',
        category: 'shop',
        ownerOrRole: 'Elara · Ramuan & Obat',
        cropKey: 'shop_apothecary',
        x: 49,
        y: 16,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-apothecary',
        nightGlow: { rx: 0.52, ry: 0.62, radius: 56 },
      },
      // East Village Gate (opens into Enchanted Forest)
      {
        id: 'east_gate',
        label: 'Gerbang Timur Desa',
        shortLabel: 'Gerbang Timur',
        category: 'infra',
        ownerOrRole: 'Akses ke Hutan Sihir & Dungeon',
        cropKey: 'gate_east_ew',
        x: 56.2,
        y: 18.9,
        w: 4.1,
        h: 7.2,
        nightGlow: { rx: 0.5, ry: 0.5, radius: 70 },
      },
      // South Residential Row (6 NPC Houses)
      {
        id: 'house_mira',
        label: 'Rumah Roti Mira',
        shortLabel: 'Rumah Mira',
        category: 'npc',
        ownerOrRole: 'Mira (Pembuat Roti)',
        cropKey: 'house_mira',
        x: 18,
        y: 24,
        w: 4,
        h: 4,
        chimney: { rx: 0.8, ry: 0.14 },
        interiorId: 'p1-room-template-bakery',
        nightGlow: { rx: 0.5, ry: 0.64, radius: 50 },
      },
      {
        id: 'house_elara',
        label: 'Rumah Herbal Elara',
        shortLabel: 'Rumah Elara',
        category: 'npc',
        ownerOrRole: 'Elara (Herbalis)',
        cropKey: 'house_elara',
        x: 24,
        y: 24,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-greenhouse',
        nightGlow: { rx: 0.5, ry: 0.62, radius: 50 },
      },
      {
        id: 'house_darius',
        label: 'Tavern & Penginapan Darius',
        shortLabel: 'Tavern Darius',
        category: 'npc',
        ownerOrRole: 'Darius (Pemilik Tavern)',
        cropKey: 'house_darius',
        x: 35,
        y: 24,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-tavern-inn',
        nightGlow: { rx: 0.5, ry: 0.62, radius: 64 },
      },
      {
        id: 'house_fiora',
        label: 'Butik Jahit Fiora',
        shortLabel: 'Butik Fiora',
        category: 'npc',
        ownerOrRole: 'Fiora (Penjahit)',
        cropKey: 'house_fiora',
        x: 40,
        y: 24,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-house-fiora',
        nightGlow: { rx: 0.5, ry: 0.62, radius: 50 },
      },
      {
        id: 'house_sera',
        label: 'Manor Sarjana Sera',
        shortLabel: 'Manor Sera',
        category: 'npc',
        ownerOrRole: 'Sera (Sarjana)',
        cropKey: 'house_sera',
        x: 45,
        y: 24,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-town-hall',
        nightGlow: { rx: 0.5, ry: 0.62, radius: 50 },
      },
      {
        id: 'house_kael',
        label: 'Rumah Petualang Kael',
        shortLabel: 'Rumah Kael',
        category: 'npc',
        ownerOrRole: 'Kael (Kesatria)',
        cropKey: 'house_kael',
        x: 51,
        y: 24,
        w: 4,
        h: 4,
        interiorId: 'p1-room-template-house-kael',
        nightGlow: { rx: 0.5, ry: 0.62, radius: 52 },
      },
      // Romantic Crystal-Lagoon Wedding Gazebo
      {
        id: 'gazebo',
        label: 'Gazebo Pernikahan',
        shortLabel: 'Gazebo',
        category: 'landmark',
        ownerOrRole: 'Spot Romansa & Festival Sakura',
        cropKey: 'gazebo',
        x: 50,
        y: 33,
        w: 6,
        h: 5,
        nightGlow: { rx: 0.5, ry: 0.45, radius: 96 },
      },
    ],
    decors: [
      // Framing Woodland Backdrop (West & North Skyline)
      { id: 'tw1', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 0.5, y: 1, scale: 3.2 },
      { id: 'tw1b', cropKey: 'wild_oak', fixed: true, x: 3.2, y: 2.2, scale: 3.5 },
      { id: 'tw2', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 6, y: 1, scale: 3.2 },
      { id: 'tw2b', cropKey: 'wild_oak', fixed: true, x: 8.8, y: 2.1, scale: 3.4 },
      { id: 'tw3', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 11.5, y: 1, scale: 3.3 },
      { id: 'tw3b', cropKey: 'wild_oak', fixed: true, x: 13.8, y: 2.6, scale: 3.4 },
      { id: 'tw4', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 15.6, y: 1.8, scale: 3.1 },
      { id: 'tw5', cropKey: 'wild_oak', fixed: true, x: 16.3, y: 4.8, scale: 3.0 },
      { id: 'tw6', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 25.8, y: 4.4, scale: 2.9 },
      { id: 'tw7', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 36.8, y: 4.4, scale: 2.9 },
      { id: 'tw8', cropKey: 'wild_oak', fixed: true, x: 47.0, y: 4.2, scale: 3.2 },
      // West Valley Windbreak Grove (framing Farmstead)
      { id: 'tf1', cropKey: 'wild_oak', fixed: true, x: 0.2, y: 8.8, scale: 3.2 },
      { id: 'tf2', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 0.2, y: 15.2, scale: 2.9 },
      { id: 'tf3', cropKey: 'wild_oak', fixed: true, x: 0.2, y: 25.4, scale: 3.0 },
      { id: 'tf4', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 0.2, y: 31.2, scale: 2.9 },
      { id: 'tf5', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 2.2, y: 9.4, scale: 2.9 },
      { id: 'tf6', cropKey: 'wild_sakura', fixed: true, x: 14.4, y: 9.2, scale: 2.8 },
      { id: 'tf_b1', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 1.8, y: 10.6, scale: 1.3 },
      { id: 'tf_b2', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 14.2, y: 11.4, scale: 1.3 },
      // Enchanted Forest Dense Shady Canopy (East & North-East)
      { id: 'fp1', cropKey: 'wild_pine', fixed: true, x: 48.5, y: 2, scale: 3.4 },
      { id: 'fp1b', cropKey: 'wild_oak', fixed: true, x: 50.0, y: 4.8, scale: 3.2 },
      { id: 'fp2', cropKey: 'wild_oak', fixed: true, x: 59, y: 2, scale: 3.4 },
      { id: 'fp2b', cropKey: 'wild_pine', fixed: true, x: 61.6, y: 4.4, scale: 3.4 },
      { id: 'fp3', cropKey: 'wild_pine', fixed: true, x: 60.5, y: 9, scale: 3.4 },
      { id: 'fp3b', cropKey: 'wild_oak', fixed: true, x: 62.2, y: 12.6, scale: 3.2 },
      { id: 'fp4', cropKey: 'wild_crystal_tree', fixed: true, x: 61.2, y: 15.2, scale: 3.1 },
      { id: 'fp4b', cropKey: 'wild_oak', fixed: true, x: 61.8, y: 18.2, scale: 3.2 },
      { id: 'fp4c', cropKey: 'wild_crystal_tree', fixed: true, x: 61.8, y: 26.2, scale: 3.0 },
      { id: 'fp5', cropKey: 'wild_pine', fixed: true, x: 61.6, y: 25.8, scale: 3.3 },
      { id: 'fp5b', cropKey: 'wild_oak', fixed: true, x: 57.6, y: 28.2, scale: 3.2 },
      { id: 'fp5c', cropKey: 'wild_pine', fixed: true, x: 61.4, y: 29.0, scale: 3.3 },
      { id: 'fp5d', cropKey: 'wild_pine', fixed: true, x: 59.4, y: 6.6, scale: 2.9 },
      { id: 'fp6', cropKey: 'wild_glow_shroom', fixed: true, x: 55.2, y: 14.5, scale: 1.5 },
      { id: 'fp7', cropKey: 'wild_glow_shroom', fixed: true, x: 61.2, y: 19.4, scale: 1.3 },
      { id: 'fp8', cropKey: 'wild_log', fixed: true, x: 55, y: 28, scale: 1.6 },
      { id: 'fp9', cropKey: 'wild_boulder', fixed: true, x: 58.5, y: 29, scale: 1.7 },
      // Crystal Grove Peninsula Props around Gazebo!
      { id: 'cg1', cropKey: 'wild_sakura', fixed: true, x: 46, y: 33, scale: 2.9 },
      { id: 'cg2', cropKey: 'wild_sakura', fixed: true, x: 57.5, y: 33, scale: 2.9 },
      { id: 'cg3', cropKey: 'wild_crystal_ore', fixed: true, x: 45, y: 38, scale: 1.7 },
      { id: 'cg4', cropKey: 'wild_crystal_tree', fixed: true, x: 58, y: 39, scale: 3.0 },
      { id: 'cg5', cropKey: 'rose_arch', fixed: true, x: 51.8, y: 30.8, scale: 2.1 },
      // South Tropical Beach Palm Trees & Props!
      { id: 'bp_p1', cropKey: 'palm_tree', fixed: true, x: 2, y: 37.6, scale: 3.4 },
      { id: 'bp_p1b', cropKey: 'palm_tree', fixed: true, x: 11.5, y: 37.9, scale: 3.0 },
      { id: 'bp_p2', cropKey: 'palm_tree', fixed: true, x: 16, y: 37.6, scale: 3.5 },
      { id: 'bp_p3', cropKey: 'palm_tree', fixed: true, x: 24, y: 38.0, scale: 3.2 },
      { id: 'bp_p4', cropKey: 'palm_tree', fixed: true, x: 37, y: 38.0, scale: 3.4 },
      { id: 'bp_p5', cropKey: 'palm_tree', fixed: true, x: 39.2, y: 37.4, scale: 2.9 },
      { id: 'bp_r1', cropKey: 'wild_reeds', fixed: true, x: 13, y: 32.5, scale: 1.5 },
      { id: 'bp_r2', cropKey: 'wild_reeds', fixed: true, x: 21, y: 32.5, scale: 1.5 },
      { id: 'bp_r3', cropKey: 'wild_reeds', fixed: true, x: 38, y: 32.5, scale: 1.5 },
      // Shady Central Park & Village Avenue Trees (plus grounding bushes!)
      { id: 'vt1', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 26, y: 9.5, scale: 2.8 },
      { id: 'vt1b', cropKey: 'wild_oak', fixed: true, x: 28.2, y: 12.2, scale: 2.9 },
      { id: 'vt2', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 36, y: 9.5, scale: 2.8 },
      { id: 'vt2b', cropKey: 'wild_oak', fixed: true, x: 34.4, y: 12.2, scale: 2.9 },
      { id: 'vt3', cropKey: 'wild_oak', fixed: true, x: 16.0, y: 11.4, scale: 2.9 },
      { id: 'vt4', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 16.0, y: 18.6, scale: 2.8 },
      { id: 'vt5', cropKey: 'wild_oak', fixed: true, x: 54.0, y: 17.8, scale: 2.7 },
      { id: 'vt6', cropKey: 'wild_oak', fixed: true, x: 16.0, y: 27.2, scale: 3.0 },
      { id: 'vt7', cropKey: 'wild_sakura', fixed: true, x: 29.0, y: 27.0, scale: 2.7 },
      { id: 'vt8', cropKey: 'wild_oak', fixed: true, x: 49.6, y: 30.4, scale: 2.8 },
      { id: 'vt9', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 19.2, y: 31.9, scale: 2.5 },
      // Scenic Riverbank Shade Grove (framing both bridges!)
      { id: 'vr1', cropKey: 'wild_oak', fixed: true, x: 2.2, y: 31.8, scale: 3.0 },
      { id: 'vr2', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 12.2, y: 31.8, scale: 2.9 },
      { id: 'vr3', cropKey: 'wild_oak', fixed: true, x: 15.8, y: 31.8, scale: 3.0 },
      { id: 'vr4', cropKey: 'wild_sakura', fixed: true, x: 23.0, y: 31.8, scale: 2.8 },
      { id: 'vr5', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 26.2, y: 31.8, scale: 2.8 },
      { id: 'vr6', cropKey: 'wild_oak', fixed: true, x: 36.8, y: 31.8, scale: 3.0 },
      { id: 'vr7', cropKey: 'wild_sakura', fixed: true, x: 41.0, y: 31.8, scale: 2.8 },
      // Understory Bushes & Wildflowers
      { id: 'vb1', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 25.5, y: 14.5, scale: 1.4 },
      { id: 'vb2', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 37, y: 14.5, scale: 1.4 },
      { id: 'vb3', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 27.2, y: 12.8, scale: 1.25 },
      { id: 'vb4', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 35.4, y: 12.8, scale: 1.25 },
      { id: 'vb5', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 16.5, y: 28.0, scale: 1.25 },
      { id: 'vb6', cropKey: 'bush_spring', seasonalSlot: 'bush', x: 50.2, y: 28.8, scale: 1.25 },
      { id: 'va1', cropKey: 'accent_spring', seasonalSlot: 'accent', x: 27, y: 11, scale: 1.5 },
      { id: 'va2', cropKey: 'accent_spring', seasonalSlot: 'accent', x: 35, y: 11, scale: 1.5 },
      { id: 'va3', cropKey: 'wild_flowers', fixed: true, x: 22.8, y: 27.6, scale: 1.3 },
      { id: 'va4', cropKey: 'wild_flowers', fixed: true, x: 34.0, y: 27.6, scale: 1.3 },
      // Plaza Furniture & Street Lanterns
      { id: 'bench_w', cropKey: 'bench', fixed: true, x: 26.5, y: 18, scale: 1.6 },
      { id: 'bench_e', cropKey: 'bench', fixed: true, x: 35.8, y: 18, scale: 1.6 },
      { id: 'sign_plaza', cropKey: 'signpost', fixed: true, x: 26.8, y: 20.6, scale: 1.5 },
      { id: 'sign_gate', cropKey: 'signpost', fixed: true, x: 54.8, y: 24.4, scale: 1.5 },
      { id: 'planter_1', cropKey: 'planter', fixed: true, x: 26.5, y: 15.6, scale: 1.4 },
      { id: 'planter_2', cropKey: 'planter', fixed: true, x: 36, y: 15.6, scale: 1.4 },
      { id: 'l_1', cropKey: 'lantern_normal', seasonalSlot: 'lantern', x: 25.4, y: 20.2, scale: 1.7 },
      { id: 'l_2', cropKey: 'lantern_normal', seasonalSlot: 'lantern', x: 37.6, y: 20.2, scale: 1.7 },
      { id: 'l_3', cropKey: 'lantern_normal', seasonalSlot: 'lantern', x: 28.4, y: 6.4, scale: 1.7 },
      { id: 'l_4', cropKey: 'lantern_normal', seasonalSlot: 'lantern', x: 34.6, y: 6.4, scale: 1.7 },
      { id: 'l_5', cropKey: 'lantern_normal', seasonalSlot: 'lantern', x: 48.2, y: 31.8, scale: 1.7 },
      { id: 'l_6', cropKey: 'lantern_normal', seasonalSlot: 'lantern', x: 55.6, y: 31.8, scale: 1.7 },
      { id: 'l_7', cropKey: 'lamp_baskets', fixed: true, x: 29.0, y: 24.5, scale: 1.9 },
      { id: 'l_8', cropKey: 'lamp_baskets', fixed: true, x: 34.0, y: 24.5, scale: 1.9 },
      // Storytelling Farm & Village Props
      { id: 'well_farm', cropKey: 'well', fixed: true, x: 13.5, y: 22.8, scale: 1.8 },
      { id: 'cart_farm', cropKey: 'hay_cart', fixed: true, x: 2.2, y: 19.2, scale: 2.0 },
      { id: 'scarecrow_farm', cropKey: 'scarecrow', fixed: true, x: 7.4, y: 25.6, scale: 1.8 },
      { id: 'wb_elara', cropKey: 'wheelbarrow', fixed: true, x: 28.2, y: 27, scale: 1.6 },
      { id: 'camp_rowan', cropKey: 'campfire', fixed: true, x: 54.5, y: 14.5, scale: 1.45 },
      // Farm Animals
      { id: 'cow_1', cropKey: 'animal_cow', fixed: true, x: 5.5, y: 19.6, scale: 1.65 },
      { id: 'sheep_1', cropKey: 'animal_sheep', fixed: true, x: 8.6, y: 20.0, scale: 1.4 },
      { id: 'chick_1', cropKey: 'animal_chicken', fixed: true, x: 11.4, y: 18.8, scale: 1.05 },
      { id: 'chick_2', cropKey: 'animal_chicken', fixed: true, x: 13.0, y: 19.4, scale: 1.05 },
    ],
    npcPatrols: SHARED_NPCS,
    gossipGroups: SHARED_GOSSIP_GROUPS,
    exits: SHARED_EXITS,
  };
}

function makeRadialPreset(): VillageTemplatePreset {
  const base = makeValleyPreset();
  return {
    ...base,
    id: 'radial',
    name: 'Alun-Alun Bunder',
    subtitle: 'Kompak & Cepat · Semua Toko Mengitari Plaza',
    description:
      'Tata letak lebih rapat mengitari Alun-Alun pusat agar pemain cepat berkeliling dari Farmstead ke 4 toko, Guild, dan rumah NPC, namun tetap dipeluk Hutan Sihir di Timur dan Pantai Tropis di Selatan.',
    placements: base.placements.map((p) => {
      switch (p.id) {
        case 'shop_general': return { ...p, x: 20, y: 16 };
        case 'shop_bakery': return { ...p, x: 38, y: 16 };
        case 'shop_blacksmith': return { ...p, x: 43, y: 16 };
        case 'shop_apothecary': return { ...p, x: 48, y: 16 };
        case 'house_mira': return { ...p, x: 20, y: 24 };
        case 'house_elara': return { ...p, x: 25, y: 24 };
        case 'house_darius': return { ...p, x: 34, y: 24 };
        case 'house_fiora': return { ...p, x: 39, y: 24 };
        case 'house_sera': return { ...p, x: 44, y: 24 };
        case 'house_kael': return { ...p, x: 49, y: 24 };
        case 'guild': return { ...p, x: 39, y: 8 };
        case 'house_rowan': return { ...p, x: 48, y: 10 };
        case 'house_rhea': return { ...p, x: 53, y: 10 };
        case 'east_gate': return { ...p, x: 55.2, y: 18.9, w: 4.1, h: 7.2 };
        default: return p;
      }
    }),
    decors: base.decors.map((d) => {
      if (d.id === 'vt7') return { ...d, x: 18.2, y: 27.0 };
      return d;
    }),
  };
}

function makeCanalPreset(): VillageTemplatePreset {
  const base = makeValleyPreset();
  return {
    ...base,
    id: 'canal',
    name: 'Kota Sungai & Taman',
    subtitle: 'Jalur Air Lebih Luas · Taman Bunga & Hutan Asri',
    description:
      'Versi lebih lapang dan hijau dengan kolam Crystal Grove melebar di Tenggara, pohon rimbun di tepi jalan, dan ruang santai ekstra antara permukiman warga dan distrik pengrajin.',
    plazaRects: [{ x: 25, y: 14, w: 14, h: 10 }],
    enchantedWaterRects: [
      { x: 40, y: 32, w: 24, h: 12 },
    ],
    decors: [
      ...base.decors,
      { id: 'ct1', cropKey: 'wild_sakura', fixed: true, x: 25.8, y: 13.4, scale: 2.5 },
      { id: 'ct2', cropKey: 'wild_sakura', fixed: true, x: 37.6, y: 13.4, scale: 2.5 },
      { id: 'ct3', cropKey: 'tree_spring', seasonalSlot: 'tree', x: 16.5, y: 14, scale: 2.5 },
      { id: 'ct4', cropKey: 'wild_crystal_ore', fixed: true, x: 42, y: 34, scale: 1.5 },
      { id: 'ct5', cropKey: 'wild_glow_shroom', fixed: true, x: 44, y: 30, scale: 1.4 },
    ],
  };
}

export const VILLAGE_PRESETS: VillageTemplatePreset[] = [
  makeValleyPreset(),
  makeRadialPreset(),
  makeCanalPreset(),
];

export function buildVillageLayoutJson(
  preset: VillageTemplatePreset,
  placements: VillagePlacement[],
  season: SeasonId,
  houseStage: PlayerHouseStage
): string {
  const payload = {
    template: preset.id,
    name: preset.name,
    engineTarget: 'Godot 4 TileMapLayer / WorldGen Anchor',
    grid: {
      widthTiles: preset.gridW,
      heightTiles: preset.gridH,
      recommendedTilePx: 32,
      originAnchor: preset.originTile,
    },
    previewState: {
      season,
      playerHouseStage: houseStage,
    },
    biomePatches: preset.biomePatches,
    exits: preset.exits,
    zones: preset.zones.map(({ id, label, x, y, w, h }) => ({ id, label, x, y, w, h })),
    roads: preset.roads,
    plazaRects: preset.plazaRects,
    waterRects: preset.waterRects,
    enchantedWaterRects: preset.enchantedWaterRects,
    beachWaterRects: preset.beachWaterRects,
    cropPlots: preset.cropPlots,
    buildings: placements.map((p) => {
      const crop = SPRITE_CROPS[p.cropKey];
      return {
        id: p.id,
        label: p.label,
        category: p.category,
        ownerOrRole: p.ownerOrRole,
        tilePosition: { x: p.x, y: p.y },
        footprintTiles: { w: p.w, h: p.h },
        layer: p.layer ?? 'structure',
        assetId: crop?.assetId ?? null,
        interiorTemplateId: p.interiorId ?? null,
      };
    }),
    npcPatrols: preset.npcPatrols.map((n) => ({
      id: n.id,
      name: n.name,
      role: n.role,
      nonInteractable: Boolean(n.nonInteractable),
      isRunning: Boolean(n.isRunning),
      loop: Boolean(n.loop),
      waypoints: n.waypoints,
    })),
    gossipGroups: preset.gossipGroups.map((g) => ({
      id: g.id,
      label: g.label,
      position: { x: g.x, y: g.y },
      members: g.members.map((m) => ({ id: m.id, name: m.name, facingRow: m.facingRow })),
      sampleLines: g.lines,
    })),
  };
  return JSON.stringify(payload, null, 2);
}
