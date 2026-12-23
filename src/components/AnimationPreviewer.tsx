import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FlipHorizontal2,
  Grid2x2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  detectSpriteRows,
  downloadKeyedVfxPng,
  eraseGridLines,
  isCellNonEmpty,
  keyBlackToAlphaCanvas,
  keyMagentaToCanvas,
  type KeyMode,
  type SpriteBox,
} from '../utils/spriteCanvas';

export type PreviewGroup = 'walk' | 'vfx' | 'monsters';
type StageBackdrop = 'grass' | 'stone' | 'arena' | 'checker';
type SliceMode = 'auto' | 'grid';

interface PreviewEntry {
  id: string;
  label: string;
  subtitle: string;
  group: PreviewGroup;
  src: string;
  filename: string;
  keyMode: KeyMode;
  cols: number;
  rows: number;
  trimPx: number;
  stripGridLines?: boolean;
  gridLineHalfWidth?: number;
  defaultGapMerge?: number;
  preserveWideRows?: number[];
  defaultFps: number;
  rowLabels: string[];
  note?: string;
}

const WALK_ROWS = ['Down', 'Left', 'Right', 'Up'];

const ELEMENT_VFX_ROWS = [
  'Row 1 · Cast Circle',
  'Row 2 · Basic Bolt',
  'Row 3 · Charged Shot',
  'Row 4 · Beam',
  'Row 5 · Area Spell',
  'Row 6 · Aura / Buff',
  'Row 7 · Shield / Barrier',
  'Row 8 · Ultimate',
];

const SLIME_ROWS = [
  'Row 1 · Idle',
  'Row 2 · Bounce Down',
  'Row 3 · Bounce Left / Right',
  'Row 4 · Idle Alert',
  'Row 5 · Enrage Glow',
  'Row 6 · Dash Lunge',
  'Row 7 · Spit Attack',
  'Row 8 · Hit Stun',
  'Row 9 · Defeat Splatter',
];

const HUMANOID_MONSTER_ROWS = [
  'Row 1 · Idle',
  'Row 2 · Walk Down',
  'Row 3 · Walk Left / Right',
  'Row 4 · Walk Up',
  'Row 5 · Charge / Buff',
  'Row 6 · Primary Attack',
  'Row 7 · Ranged Spell',
  'Row 8 · Stun & Defeat',
];

const PREVIEW_ENTRIES: PreviewEntry[] = [
  // Walk Cycles — Protagonists + 9 Romance/Town NPCs + 6 Ambient Villagers (17 total)
  {
    id: 'walk-mc-female',
    label: 'Female MC',
    subtitle: 'Protagonist · Final PNG',
    group: 'walk',
    src: '/src/assets/images/p1_mc_female_walk_4x4_clean.png',
    filename: 'p1_mc_female_walk_4x4_clean.png',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-mc-male',
    label: 'Male MC',
    subtitle: 'Protagonist · Final PNG',
    group: 'walk',
    src: '/src/assets/images/p1_mc_male_walk_4x4_clean.png',
    filename: 'p1_mc_male_walk_4x4_clean.png',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-mc-female-combat',
    label: 'Female MC (Magic)',
    subtitle: 'Grimoire Caster · Clean 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_mc_female_magic_combat_4x4_1797835937881.jpg',
    filename: 'p1_mc_female_magic_combat_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 12,
    defaultFps: 6,
    rowLabels: [
      'Row 1 · Grimoire Idle',
      'Row 2 · Rune Buff Chant',
      'Row 3 · Magic Spell Cast',
      'Row 4 · Hurt / Kneel / Victory',
    ],
    note: 'Tip: use Grid slicing mode if rune swirls or magic bursts touch an adjacent cell.',
  },
  {
    id: 'walk-mc-male-combat',
    label: 'Male MC (Magic)',
    subtitle: 'Grimoire Caster · Clean 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_mc_male_magic_combat_4x4_1797835937208.jpg',
    filename: 'p1_mc_male_magic_combat_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 12,
    defaultFps: 6,
    rowLabels: [
      'Row 1 · Grimoire Idle',
      'Row 2 · Emerald Rune Chant',
      'Row 3 · Magic Spell Cast',
      'Row 4 · Hurt / Kneel / Victory',
    ],
    note: 'Tip: use Grid slicing mode if rune swirls or magic bursts touch an adjacent cell.',
  },
  {
    id: 'action-mc-female',
    label: 'Female MC (Actions)',
    subtitle: 'Hurt / KO / Tidur / Memancing · Strict 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_mc_action_sheet_1798016804001.jpg',
    filename: 'p1_mc_action_sheet.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 5,
    rowLabels: [
      'Row 1 · Hurt / Damage',
      'Row 2 · Fainted / KO',
      'Row 3 · Sleeping',
      'Row 4 · Fishing',
    ],
    note: 'Row 3 frame 4 includes blanket sleeping variant; Row 4 cycles cast → wait → tug → reel.',
  },
  {
    id: 'walk-kael',
    label: 'Kael',
    subtitle: 'Companion · Greatsword',
    group: 'walk',
    src: '/src/assets/images/p1_npc_kael_walk_4x4_1797758034164.jpg',
    filename: 'p1_npc_kael_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-elara',
    label: 'Elara',
    subtitle: 'Companion · Alchemist',
    group: 'walk',
    src: '/src/assets/images/p1_npc_elara_walk_4x4_1797758038001.jpg',
    filename: 'p1_npc_elara_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-mira',
    label: 'Mira',
    subtitle: 'NPC · Bakery & Inn',
    group: 'walk',
    src: '/src/assets/images/p1_npc_mira_walk_4x4_1797757813916.jpg',
    filename: 'p1_npc_mira_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-sera',
    label: 'Sera',
    subtitle: 'NPC · Archivist',
    group: 'walk',
    src: '/src/assets/images/p1_npc_sera_walk_4x4_1797757816227.jpg',
    filename: 'p1_npc_sera_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-lyra',
    label: 'Lyra',
    subtitle: 'NPC · Mage Scholar',
    group: 'walk',
    src: '/src/assets/images/p1_npc_lyra_walk_4x4_1797736639931.jpg',
    filename: 'p1_npc_lyra_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
    note: 'For Lyra Row 2 (Left), try Flip H with Row 3 (Right) to compare both directions.',
  },
  {
    id: 'walk-rhea',
    label: 'Rhea',
    subtitle: 'NPC · Blacksmith',
    group: 'walk',
    src: '/src/assets/images/p1_npc_rhea_walk_4x4_1797758039428.jpg',
    filename: 'p1_npc_rhea_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-darius',
    label: 'Darius',
    subtitle: 'NPC · Tavern Keeper',
    group: 'walk',
    src: '/src/assets/images/p1_npc_darius_walk_4x4_1797758036537.jpg',
    filename: 'p1_npc_darius_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-fiora',
    label: 'Fiora',
    subtitle: 'NPC · Tailor & Florist',
    group: 'walk',
    src: '/src/assets/images/p1_npc_fiora_walk_4x4_1797758039567.jpg',
    filename: 'p1_npc_fiora_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-rowan',
    label: 'Rowan',
    subtitle: 'NPC · Forest Ranger',
    group: 'walk',
    src: '/src/assets/images/p1_npc_rowan_walk_4x4_1797758041504.jpg',
    filename: 'p1_npc_rowan_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-aldric',
    label: 'Aldric',
    subtitle: 'Guild Master · Adventurer Guild',
    group: 'walk',
    src: '/src/assets/images/p1_npc_aldric_guildmaster_walk_4x4_1797870677548.jpg',
    filename: 'p1_npc_aldric_guildmaster_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
    note: 'Stationed behind the Adventurer Guild Hall reception desk.',
  },
  {
    id: 'walk-clara',
    label: 'Clara',
    subtitle: 'Guild Maid · Adventurer Guild',
    group: 'walk',
    src: '/src/assets/images/p1_npc_clara_guild_maid_walk_4x4_1797870678021.jpg',
    filename: 'p1_npc_clara_guild_maid_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
    note: 'Stationed at the Adventurer Guild Hall reception and briefing tables.',
  },
  {
    id: 'walk-mika',
    label: 'Mika',
    subtitle: 'Special Elf NPC · Random Spawn',
    group: 'walk',
    src: '/src/assets/images/p1_npc_mika_walk_4x4_1797832725825.jpg',
    filename: 'p1_npc_mika_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
    note: 'Random-encounter wandering elf NPC (Enchanted Forest, Crystal Grove, Ancient Ruins, Mountain Highlands).',
  },
  {
    id: 'walk-mika-cast',
    label: 'Mika (Cast)',
    subtitle: 'Special Elf · Companion Combat',
    group: 'walk',
    src: '/src/assets/images/p1_npc_mika_companion_cast_4x4_1797832725213.jpg',
    filename: 'p1_npc_mika_companion_cast_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 12,
    defaultFps: 6,
    rowLabels: [
      'Row 1 · Ready Idle',
      'Row 2 · Chant / Buff',
      'Row 3 · Spell Cast',
      'Row 4 · Hurt / Kneel / Victory',
    ],
    note: 'Crescent ruby staff casting sheet. Tip: use Grid slicing mode if spell burst touches an adjacent cell.',
  },
  {
    id: 'walk-grandpa',
    label: 'Grandpa',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_elder_man_walk_1797757426357.jpg',
    filename: 'p1_villager_elder_man_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 5,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-grandma',
    label: 'Grandma',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_grandma_walk_1797757427102.jpg',
    filename: 'p1_villager_grandma_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 5,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-farmer',
    label: 'Farmer',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_farmer_man_walk_1797757428551.jpg',
    filename: 'p1_villager_farmer_man_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-market',
    label: 'Market Woman',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_market_woman_walk_1797757429027.jpg',
    filename: 'p1_villager_market_woman_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-guard',
    label: 'Town Guard',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_guard_walk_1797757429931.jpg',
    filename: 'p1_villager_guard_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-child',
    label: 'Child Boy',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_child_boy_walk_1797757430200.jpg',
    filename: 'p1_villager_child_boy_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-mc-female-pregnant',
    label: 'Female MC (Pregnant)',
    subtitle: 'Maternity tunic · Strict 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_mc_female_pregnant_walk_4x4_1797773699350.jpg',
    filename: 'p1_mc_female_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-child-toddler',
    label: 'Player Child (Toddler)',
    subtitle: 'Family child · 4×4 walk cycle',
    group: 'walk',
    src: '/src/assets/images/p1_child_toddler_walk_4x4_1797773698953.jpg',
    filename: 'p1_child_toddler_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
    note: 'QA note: Row 3 Col 1 (Right idle) faces left — mirror Row 2 Col 1 horizontally when slicing for Godot 4.',
  },
  {
    id: 'walk-child-older',
    label: 'Player Child (Older Kid)',
    subtitle: 'Age 10–12 · Satchel & cape',
    group: 'walk',
    src: '/src/assets/images/p1_child_older_walk_4x4_1797785509761.jpg',
    filename: 'p1_child_older_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
    note: 'QA note: Row 3 Col 1 (Right idle) faces left — mirror Row 2 Col 1 horizontally when slicing for Godot 4.',
  },
  {
    id: 'walk-child-girl',
    label: 'Young Girl',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_child_girl_walk_1797778401728.jpg',
    filename: 'p1_villager_child_girl_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-child-boy-blue',
    label: 'Child Boy (Blue Vest)',
    subtitle: 'Running Village Kid · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_child_boy_blue_1798028395105.jpg',
    filename: 'p1_villager_child_boy_blue_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 10,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-child-girl-yellow',
    label: 'Child Girl (Yellow Dress)',
    subtitle: 'Running Village Kid · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_child_girl_yellow_1798028393412.jpg',
    filename: 'p1_villager_child_girl_yellow_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 10,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-baker-woman',
    label: 'Baker Woman',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_baker_woman_walk_1797778402709.jpg',
    filename: 'p1_villager_baker_woman_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
    note: 'QA note: Row 4 Col 2 (Up) faces front — copy Row 4 Col 4 to Col 2 when slicing for Godot 4.',
  },
  {
    id: 'walk-fisherman',
    label: 'Fisherman',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_fisherman_walk_1797778402658.jpg',
    filename: 'p1_villager_fisherman_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-lumberjack',
    label: 'Lumberjack',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_lumberjack_walk_1797778403526.jpg',
    filename: 'p1_villager_lumberjack_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-herbalist',
    label: 'Herbalist',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_herbalist_walk_1797778402805.jpg',
    filename: 'p1_villager_herbalist_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-merchant',
    label: 'Merchant',
    subtitle: 'Villager · Non-interactable',
    group: 'walk',
    src: '/src/assets/images/p1_villager_merchant_walk_1797778403229.jpg',
    filename: 'p1_villager_merchant_walk.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-elara-pregnant',
    label: 'Elara (Pregnant)',
    subtitle: 'Maternity dress · Strict 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_npc_elara_pregnant_walk_4x4_1797785027317.jpg',
    filename: 'p1_npc_elara_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-mira-pregnant',
    label: 'Mira (Pregnant)',
    subtitle: 'Maternity apron · Strict 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_npc_mira_pregnant_walk_4x4_1797785028710.jpg',
    filename: 'p1_npc_mira_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-sera-pregnant',
    label: 'Sera (Pregnant)',
    subtitle: 'Maternity scholar · Strict 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_npc_sera_pregnant_walk_4x4_1797785300899.jpg',
    filename: 'p1_npc_sera_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-rhea-pregnant',
    label: 'Rhea (Pregnant)',
    subtitle: 'Maternity smith · Strict 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_npc_rhea_pregnant_walk_4x4_1797785301505.jpg',
    filename: 'p1_npc_rhea_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-lyra-pregnant',
    label: 'Lyra (Pregnant)',
    subtitle: 'Maternity astronomer · 4×4 fixed',
    group: 'walk',
    src: '/src/assets/images/p1_npc_lyra_pregnant_walk_4x4_1797785304736.jpg',
    filename: 'p1_npc_lyra_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-fiora-pregnant',
    label: 'Fiora (Pregnant)',
    subtitle: 'Maternity tailor · Strict 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_npc_fiora_pregnant_walk_4x4_1797785305511.jpg',
    filename: 'p1_npc_fiora_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
  },
  {
    id: 'walk-mika-pregnant',
    label: 'Mika (Pregnant)',
    subtitle: 'Casual maternity · 9 months 4×4',
    group: 'walk',
    src: '/src/assets/images/p1_npc_mika_pregnant_walk_4x4_1797833748892.jpg',
    filename: 'p1_npc_mika_pregnant_walk_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: WALK_ROWS,
    note: 'Relaxed cream linen maternity dress & charcoal knit cardigan.',
  },

  // Magic VFX & Effects (11 total)
  {
    id: 'vfx-fire',
    label: 'Fire VFX',
    subtitle: 'Clean v3 · Phoenix ult & hex shield',
    group: 'vfx',
    src: '/src/assets/images/p1_fire_magic_vfx_v3_1797784889032.jpg',
    filename: 'p1_fire_magic_vfx_v3.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: ELEMENT_VFX_ROWS,
  },
  {
    id: 'vfx-water',
    label: 'Water VFX',
    subtitle: 'Clean v3 · Silhouette removed',
    group: 'vfx',
    src: '/src/assets/images/p1_water_vfx_polished_1797773957800.jpg',
    filename: 'p1_water_vfx_polished.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: ELEMENT_VFX_ROWS,
  },
  {
    id: 'vfx-wind',
    label: 'Wind VFX',
    subtitle: 'Clean v2 · Zero text labels',
    group: 'vfx',
    src: '/src/assets/images/p1_wind_magic_vfx_clean_1797759512011.jpg',
    filename: 'p1_wind_magic_vfx_clean.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: ELEMENT_VFX_ROWS,
  },
  {
    id: 'vfx-earth',
    label: 'Earth VFX',
    subtitle: 'Clean v3 · Zero text & Row 8 fixed',
    group: 'vfx',
    src: '/src/assets/images/p1_earth_vfx_fixed_1797773165623.jpg',
    filename: 'p1_earth_vfx_fixed.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: ELEMENT_VFX_ROWS,
  },
  {
    id: 'vfx-dark',
    label: 'Dark VFX',
    subtitle: 'Fixed v2 · Zero text labels',
    group: 'vfx',
    src: '/src/assets/images/p1_dark_magic_vfx_fixed_1797735358440.jpg',
    filename: 'p1_dark_magic_vfx_fixed.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: ELEMENT_VFX_ROWS,
  },
  {
    id: 'vfx-light',
    label: 'Light VFX',
    subtitle: 'Clean v3 · Zero text labels',
    group: 'vfx',
    src: '/src/assets/images/p1_light_vfx_clean_1797773162282.jpg',
    filename: 'p1_light_vfx_clean.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: ELEMENT_VFX_ROWS,
  },
  {
    id: 'vfx-boss-telegraph',
    label: 'Boss Telegraphs',
    subtitle: 'Vharnox danger zones · 8 rows',
    group: 'vfx',
    src: '/src/assets/images/p1_boss_telegraph_vfx_1797773170266.jpg',
    filename: 'p1_boss_telegraph_vfx.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: [
      'Row 1 · AoE Danger Ring',
      'Row 2 · Diamond Crosshair',
      'Row 3 · Charge Pulse Orb',
      'Row 4 · Breath Lane Chevron',
      'Row 5 · Breath Cone Sector',
      'Row 6 · Meteor Target Reticle',
      'Row 7 · Draconic Arena Sigil',
      'Row 8 · Eruption Shockwave',
    ],
  },
  {
    id: 'vfx-grimoire',
    label: 'Grimoire',
    subtitle: 'Spellbook states · 8×8',
    group: 'vfx',
    src: '/src/assets/images/grimoire_spellbook_sheet_1797715431529.jpg',
    filename: 'grimoire_spellbook_sheet.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 8,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: [
      'Row 1 · Closed Hover',
      'Row 2 · Open & Flip',
      'Row 3 · Cast Runes',
      'Row 4 · Fire Seal',
      'Row 5 · Page Whirl',
      'Row 6 · Idle Closed',
      'Row 7 · Element Tomes',
      'Row 8 · Book Rotation',
    ],
  },
  {
    id: 'vfx-enemy',
    label: 'Enemy Attacks',
    subtitle: 'Telegraphs & projectiles · 10 rows',
    group: 'vfx',
    src: '/src/assets/images/enemy_attack_vfx_sheet_1797715960303.jpg',
    filename: 'enemy_attack_vfx_sheet.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 10,
    trimPx: 0,
    defaultGapMerge: 14,
    defaultFps: 8,
    rowLabels: [
      'Row 1 · Telegraph Ring',
      'Row 2 · Laser Beam',
      'Row 3 · Claw Slash',
      'Row 4 · Fireball',
      'Row 5 · Poison Spit',
      'Row 6 · Dark Bolt',
      'Row 7 · Shockwave',
      'Row 8 · Wind Vortex',
      'Row 9 · Vine Thorns',
      'Row 10 · Flame Wave',
    ],
  },
  {
    id: 'vfx-particles',
    label: 'Particles',
    subtitle: 'Environment & UI hits · 9 rows',
    group: 'vfx',
    src: '/src/assets/images/particles_env_vfx_sheet_1797715962254.jpg',
    filename: 'particles_env_vfx_sheet.jpg',
    keyMode: 'black',
    cols: 8,
    rows: 9,
    trimPx: 0,
    defaultGapMerge: 12,
    defaultFps: 7,
    rowLabels: [
      'Row 1 · Hit Sparks',
      'Row 2 · Heal & Coins',
      'Row 3 · Mana Shards',
      'Row 4 · Status Effects',
      'Row 5 · Dust & Dash',
      'Row 6 · Death Puff & Glint',
      'Row 7 · Level Up & Hearts',
      'Row 8 · Petals & Rain',
      'Row 9 · Footstep FX',
    ],
  },
  {
    id: 'vfx-weather',
    label: 'Weather FX',
    subtitle: 'Rain, snow, leaves, lightning · 6×6',
    group: 'vfx',
    src: '/src/assets/images/p1_weather_fx_overlay_sheet_1797785027510.jpg',
    filename: 'p1_weather_fx_overlay_sheet.jpg',
    keyMode: 'black',
    cols: 6,
    rows: 6,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 6,
    rowLabels: [
      'Row 1 · Rain & Splash Ripples',
      'Row 2 · Falling Snowflakes',
      'Row 3 · Autumn Leaves',
      'Row 4 · Cherry Blossom Petals',
      'Row 5 · Lightning Strikes',
      'Row 6 · Fireflies & Pollen',
    ],
  },

  // Monsters & Boss (10 total)
  {
    id: 'mon-boss-vharnox',
    label: 'Vharnox (Boss)',
    subtitle: 'Ancient Dragon · Auto bounds',
    group: 'monsters',
    src: '/src/assets/images/boss_vharnox_dragon_sheet_1797716085926.jpg',
    filename: 'boss_vharnox_dragon_sheet.jpg',
    keyMode: 'magenta',
    cols: 6,
    rows: 8,
    trimPx: 0,
    stripGridLines: false,
    defaultGapMerge: 4,
    defaultFps: 5,
    rowLabels: [
      'Row 1 · Idle Breath',
      'Row 2 · Walk Cycle',
      'Row 3 · Claw Swipe',
      'Row 4 · Fire Breath',
      'Row 5 · Wing Slam',
      'Row 6 · Roar Charge',
      'Row 7 · Enrage Strike',
      'Row 8 · Defeat Fall',
    ],
  },
  {
    id: 'mon-moss-slime',
    label: 'Moss Slime',
    subtitle: 'Forest Starter · 8×9',
    group: 'monsters',
    src: '/src/assets/images/p1_moss_slime_clean_1797873370430.jpg',
    filename: 'moss_slime_monster_sheet.jpg',
    keyMode: 'magenta',
    cols: 8,
    rows: 9,
    trimPx: 2,
    stripGridLines: true,
    gridLineHalfWidth: 2,
    defaultGapMerge: 8,
    defaultFps: 7,
    rowLabels: SLIME_ROWS,
  },
  {
    id: 'mon-ember-slime',
    label: 'Ember Slime',
    subtitle: 'Volcanic Slime · 8×9',
    group: 'monsters',
    src: '/src/assets/images/p1_ember_slime_clean_nogrid.png',
    filename: 'ember_slime_monster_sheet.jpg',
    keyMode: 'magenta',
    cols: 8,
    rows: 9,
    trimPx: 2,
    stripGridLines: true,
    gridLineHalfWidth: 2,
    defaultGapMerge: 8,
    defaultFps: 7,
    rowLabels: SLIME_ROWS,
  },
  {
    id: 'mon-frost-slime',
    label: 'Frost Slime',
    subtitle: 'Glacial Slime · 8×9',
    group: 'monsters',
    src: '/src/assets/images/p1_frost_slime_clean_nogrid.png',
    filename: 'frost_slime_monster_sheet.jpg',
    keyMode: 'magenta',
    cols: 8,
    rows: 9,
    trimPx: 2,
    stripGridLines: true,
    gridLineHalfWidth: 2,
    defaultGapMerge: 8,
    defaultFps: 7,
    rowLabels: SLIME_ROWS,
  },
  {
    id: 'mon-goblin-hexer',
    label: 'Goblin Hexer',
    subtitle: 'Shadow Caster · 8×8',
    group: 'monsters',
    src: '/src/assets/images/p1_goblin_hexer_clean_nogrid.png',
    filename: 'goblin_hexer_monster_sheet.jpg',
    keyMode: 'magenta',
    cols: 8,
    rows: 8,
    trimPx: 1,
    stripGridLines: true,
    gridLineHalfWidth: 2,
    defaultGapMerge: 10,
    defaultFps: 7,
    rowLabels: HUMANOID_MONSTER_ROWS,
  },
  {
    id: 'mon-bone-archmage',
    label: 'Bone Archmage',
    subtitle: 'Dungeon Mage · 8×8',
    group: 'monsters',
    src: '/src/assets/images/p1_bone_archmage_clean_nogrid.png',
    filename: 'bone_archmage_monster_sheet.jpg',
    keyMode: 'magenta',
    cols: 8,
    rows: 8,
    trimPx: 1,
    stripGridLines: true,
    gridLineHalfWidth: 2,
    defaultGapMerge: 12,
    defaultFps: 7,
    rowLabels: HUMANOID_MONSTER_ROWS,
  },
  {
    id: 'mon-thornwolf',
    label: 'Thornwolf',
    subtitle: 'Bramble Beast · 8×8',
    group: 'monsters',
    src: '/src/assets/images/p1_thornwolf_clean_nogrid.png',
    filename: 'thornwolf_monster_sheet.jpg',
    keyMode: 'magenta',
    cols: 8,
    rows: 8,
    trimPx: 1,
    stripGridLines: true,
    gridLineHalfWidth: 2,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: [
      'Row 1 · Idle',
      'Row 2 · Walk Down',
      'Row 3 · Walk Side',
      'Row 4 · Walk Up',
      'Row 5 · Rage Aura',
      'Row 6 · Pounce',
      'Row 7 · Vine Howl',
      'Row 8 · Defeat',
    ],
  },
  {
    id: 'mon-gale-harpy',
    label: 'Gale Harpy',
    subtitle: 'Sky Predator · 8×8',
    group: 'monsters',
    src: '/src/assets/images/p1_gale_harpy_clean_nogrid.png',
    filename: 'gale_harpy_monster_sheet.jpg',
    keyMode: 'magenta',
    cols: 8,
    rows: 8,
    trimPx: 1,
    stripGridLines: true,
    gridLineHalfWidth: 2,
    defaultGapMerge: 10,
    defaultFps: 8,
    rowLabels: [
      'Row 1 · Hover Idle',
      'Row 2 · Fly Down',
      'Row 3 · Fly Side',
      'Row 4 · Fly Up',
      'Row 5 · Wind Charge',
      'Row 6 · Swoop Dash',
      'Row 7 · Gale Cast',
      'Row 8 · Fall & Feathers',
    ],
  },
  {
    id: 'mon-biome-pack',
    label: 'Biome Monsters Pack',
    subtitle: 'Desert, Tundra & Swamp · 4×4',
    group: 'monsters',
    src: '/src/assets/images/p1_biome_monsters_pack_1797773962413.jpg',
    filename: 'p1_biome_monsters_pack.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 5,
    rowLabels: [
      'Row 1 · Sand Scorpion (Desert)',
      'Row 2 · Frost Golem (Tundra)',
      'Row 3 · Bog Toad Puff (Swamp)',
      'Row 4 · Bog Toad Tongue (Swamp)',
    ],
  },
  {
    id: 'mon-biome-pack-2',
    label: 'Biome Monsters Pack 2',
    subtitle: 'Volcanic, Crystal, Coast & Ruins · 4×4',
    group: 'monsters',
    src: '/src/assets/images/p1_biome_monsters_volcanic_crystal_ruins_1797785026643.jpg',
    filename: 'p1_biome_monsters_volcanic_crystal_ruins.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 5,
    rowLabels: [
      'Row 1 · Magma Hound (Volcanic)',
      'Row 2 · Crystal Sentinel (Grove)',
      'Row 3 · Armored Coral Crab (Beach)',
      'Row 4 · Mossy Rune Golem (Ruins)',
    ],
  },
  {
    id: 'mon-boss-old-mossback',
    label: 'Old Mossback (Boss)',
    subtitle: 'Forest Guardian · 4×4',
    group: 'monsters',
    src: '/src/assets/images/p1_boss_old_mossback_4x4_1797785305631.jpg',
    filename: 'p1_boss_old_mossback_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 5,
    rowLabels: [
      'Row 1 · Idle Breathing',
      'Row 2 · Heavy Walk',
      'Row 3 · Roar, Vine Slam, Roots & Spores',
      'Row 4 · Enrage, Hurt, Stagger & Defeat',
    ],
  },
  {
    id: 'mon-boss-lich-queen',
    label: 'The Lich Queen (Boss)',
    subtitle: 'Dungeon Necromancer · 4×4',
    group: 'monsters',
    src: '/src/assets/images/p1_boss_lich_queen_4x4_1797785306634.jpg',
    filename: 'p1_boss_lich_queen_4x4.jpg',
    keyMode: 'magenta',
    cols: 4,
    rows: 4,
    trimPx: 0,
    defaultGapMerge: 10,
    defaultFps: 5,
    rowLabels: [
      'Row 1 · Floating Idle & Soul Lanterns',
      'Row 2 · Scythe-Staff Charge Telegraph',
      'Row 3 · Wave, Skulls, Lightning & Shield',
      'Row 4 · Phase 2 Enrage, Hurt, Kneel & Fall',
    ],
  },
];

const BACKDROP_CLASS: Record<StageBackdrop, string> = {
  grass: 'grass-bg',
  stone: 'bg-[#5c5a55]',
  arena: 'bg-[#09090d]',
  checker: 'checker-bg',
};

export function AnimationPreviewer() {
  const [group, setGroup] = useState<PreviewGroup>('walk');
  const [selectedId, setSelectedId] = useState<string>('walk-mc-female');
  const [sliceMode, setSliceMode] = useState<SliceMode>('auto');
  const [rowIndex, setRowIndex] = useState<number>(0);
  const [framePos, setFramePos] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(7);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [showAllDirs, setShowAllDirs] = useState<boolean>(false);
  const [backdrop, setBackdrop] = useState<StageBackdrop>('grass');
  const [trimOverride, setTrimOverride] = useState<number>(0);
  const [gapMerge, setGapMerge] = useState<number>(10);
  const [colsOverride, setColsOverride] = useState<number>(4);
  const [rowsOverride, setRowsOverride] = useState<number>(4);
  const [pngStatus, setPngStatus] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
  const [sheetVersion, setSheetVersion] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);

  const keyedRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<Record<string, HTMLCanvasElement>>({});
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dirCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([null, null, null, null]);
  const filmCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);

  const groupItems = useMemo(
    () => PREVIEW_ENTRIES.filter((entry) => entry.group === group),
    [group]
  );

  const activeEntry = useMemo(
    () => PREVIEW_ENTRIES.find((entry) => entry.id === selectedId) ?? groupItems[0],
    [selectedId, groupItems]
  );

  // Sync defaults when switching asset
  useEffect(() => {
    setRowIndex(0);
    setFramePos(0);
    setFps(activeEntry.defaultFps);
    setTrimOverride(activeEntry.trimPx);
    setGapMerge(activeEntry.defaultGapMerge ?? 10);
    setColsOverride(activeEntry.cols);
    setRowsOverride(activeEntry.rows);
    setFlipH(false);
    setPngStatus('idle');
  }, [
    activeEntry.id,
    activeEntry.defaultFps,
    activeEntry.trimPx,
    activeEntry.defaultGapMerge,
    activeEntry.cols,
    activeEntry.rows,
  ]);

  const handleSelectGroup = (nextGroup: PreviewGroup) => {
    setGroup(nextGroup);
    const first = PREVIEW_ENTRIES.find((e) => e.group === nextGroup);
    if (first) setSelectedId(first.id);
    if (nextGroup === 'vfx') {
      setBackdrop('arena');
      setShowAllDirs(false);
    } else if (nextGroup === 'walk') {
      setBackdrop('grass');
    } else {
      setBackdrop('stone');
      setShowAllDirs(false);
    }
  };

  // Load, chroma-key, and optionally strip thin drawn grid borders
  useEffect(() => {
    let cancelled = false;
    const cacheKey = `${activeEntry.src}::${activeEntry.keyMode}::${activeEntry.stripGridLines ? activeEntry.gridLineHalfWidth ?? 2 : 0}::${activeEntry.cols}x${activeEntry.rows}`;
    setLoadError(false);

    if (cacheRef.current[cacheKey]) {
      keyedRef.current = cacheRef.current[cacheKey];
      setIsLoading(false);
      setSheetVersion((v) => v + 1);
      return;
    }

    setIsLoading(true);
    keyedRef.current = null;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      let processed =
        activeEntry.keyMode === 'magenta'
          ? keyMagentaToCanvas(img)
          : activeEntry.keyMode === 'black'
            ? keyBlackToAlphaCanvas(img, 14)
            : (() => {
                const c = document.createElement('canvas');
                c.width = img.naturalWidth;
                c.height = img.naturalHeight;
                c.getContext('2d')?.drawImage(img, 0, 0);
                return c;
              })();

      if (activeEntry.stripGridLines) {
        processed = eraseGridLines(
          processed,
          activeEntry.cols,
          activeEntry.rows,
          activeEntry.gridLineHalfWidth ?? 2
        );
      }

      cacheRef.current[cacheKey] = processed;
      keyedRef.current = processed;
      setIsLoading(false);
      setSheetVersion((v) => v + 1);
    };
    img.onerror = () => {
      if (cancelled) return;
      setIsLoading(false);
      setLoadError(true);
    };
    img.src = activeEntry.src;

    return () => {
      cancelled = true;
    };
  }, [
    activeEntry.src,
    activeEntry.keyMode,
    activeEntry.stripGridLines,
    activeEntry.gridLineHalfWidth,
    activeEntry.cols,
    activeEntry.rows,
  ]);

  // Compute exact unclipped sprite boxes (Auto Bounds) OR fixed uniform cells (Manual Grid)
  const detectedRows = useMemo<SpriteBox[][]>(() => {
    const source = keyedRef.current;
    if (!source || sheetVersion === 0) return [];

    if (sliceMode === 'auto') {
      const preserveWideRows =
        activeEntry.preserveWideRows ??
        (activeEntry.group === 'vfx' && activeEntry.rows === 8 && activeEntry.id !== 'vfx-grimoire'
          ? [3]
          : activeEntry.id === 'vfx-enemy'
            ? [1]
            : []);

      return detectSpriteRows(source, {
        expectedRows: activeEntry.rows,
        expectedCols: activeEntry.id === 'mon-boss-vharnox' ? 4 : activeEntry.cols,
        preserveWideRows,
        colGapMerge: gapMerge,
        rowGapMerge: 2,
        alphaThreshold: activeEntry.keyMode === 'black' ? 28 : 42,
      });
    }

    // Manual fixed grid fallback
    const safeCols = Math.max(1, colsOverride);
    const safeRows = Math.max(1, rowsOverride);
    const cellW = source.width / safeCols;
    const cellH = source.height / safeRows;
    const gridRows: SpriteBox[][] = [];

    for (let r = 0; r < safeRows; r++) {
      const rowBoxes: SpriteBox[] = [];
      for (let c = 0; c < safeCols; c++) {
        const sx = c * cellW;
        const sy = r * cellH;
        if (isCellNonEmpty(source, sx, sy, cellW, cellH, trimOverride)) {
          rowBoxes.push({
            x: sx + trimOverride,
            y: sy + trimOverride,
            w: Math.max(1, cellW - trimOverride * 2),
            h: Math.max(1, cellH - trimOverride * 2),
            rowY0: sy + trimOverride,
            rowY1: sy + cellH - trimOverride,
          });
        }
      }
      gridRows.push(rowBoxes);
    }
    return gridRows;
  }, [
    sheetVersion,
    sliceMode,
    activeEntry.rows,
    activeEntry.group,
    activeEntry.keyMode,
    gapMerge,
    colsOverride,
    rowsOverride,
    trimOverride,
  ]);

  const totalRows = Math.max(1, detectedRows.length);
  const safeRowIndex = Math.min(rowIndex, totalRows - 1);
  const activeFrames = detectedRows[safeRowIndex] ?? [];

  useEffect(() => {
    if (rowIndex >= totalRows) setRowIndex(0);
  }, [totalRows, rowIndex]);

  useEffect(() => {
    setFramePos((prev) => (prev < activeFrames.length ? prev : 0));
  }, [activeFrames.length, safeRowIndex]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying || isLoading || loadError || activeFrames.length <= 1) return;
    const interval = window.setInterval(() => {
      setFramePos((prev) => (prev + 1) % activeFrames.length);
    }, Math.max(40, Math.round(1000 / Math.max(1, fps))));
    return () => window.clearInterval(interval);
  }, [isPlaying, isLoading, loadError, activeFrames.length, fps]);

  // Shared helper: draw any SpriteBox completely unclipped and centered inside a canvas
  const drawBox = (
    target: HTMLCanvasElement | null,
    source: HTMLCanvasElement,
    box: SpriteBox | undefined,
    options: { mirror?: boolean; shadow?: boolean; alignToRowBaseline?: boolean } = {}
  ) => {
    if (!target) return;
    const ctx = target.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, target.width, target.height);
    if (!box) return;

    ctx.imageSmoothingEnabled = false;

    const useBaseline = options.alignToRowBaseline === true;
    const srcX = box.x;
    const srcY = useBaseline ? box.rowY0 : box.y;
    const srcW = box.w;
    const srcH = useBaseline ? Math.max(1, box.rowY1 - box.rowY0 + 1) : box.h;

    const padX = Math.round(target.width * 0.08);
    const padY = Math.round(target.height * 0.09);
    const maxW = Math.max(1, target.width - padX * 2);
    const maxH = Math.max(1, target.height - padY * 2);

    const scale = Math.min(maxW / srcW, maxH / srcH);
    const dw = srcW * scale;
    const dh = srcH * scale;
    const dx = (target.width - dw) / 2;
    const dy = (target.height - dh) / 2;

    if (options.shadow) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.beginPath();
      ctx.ellipse(
        dx + dw / 2,
        dy + dh - Math.max(2, dh * 0.03),
        Math.min(dw * 0.34, target.width * 0.22),
        Math.max(4, Math.min(9, dh * 0.04)),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (options.mirror) {
      ctx.translate(target.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, srcX, srcY, srcW, srcH, dx, dy, dw, dh);
    ctx.restore();
  };

  // Render main stage & All 4 Dirs view
  useEffect(() => {
    const source = keyedRef.current;
    if (!source || isLoading) return;

    const castShadow = activeEntry.group !== 'vfx' && backdrop !== 'checker';
    const alignBaseline = activeEntry.group === 'walk' && sliceMode === 'auto';

    if (activeEntry.group === 'walk' && showAllDirs) {
      for (let r = 0; r < 4; r++) {
        const frames = detectedRows[r] ?? [];
        const box = frames.length > 0 ? frames[framePos % frames.length] : undefined;
        drawBox(dirCanvasRefs.current[r], source, box, {
          mirror: flipH && r === 1,
          shadow: castShadow,
          alignToRowBaseline: alignBaseline,
        });
      }
    } else {
      const box = activeFrames[framePos] ?? activeFrames[0];
      drawBox(stageCanvasRef.current, source, box, {
        mirror: flipH,
        shadow: castShadow,
        alignToRowBaseline: alignBaseline,
      });
    }
  }, [
    sheetVersion,
    isLoading,
    framePos,
    activeFrames,
    detectedRows,
    flipH,
    showAllDirs,
    activeEntry.group,
    backdrop,
    sliceMode,
  ]);

  // Render filmstrip thumbnails for active row
  useEffect(() => {
    const source = keyedRef.current;
    if (!source || isLoading) return;
    const alignBaseline = activeEntry.group === 'walk' && sliceMode === 'auto';

    activeFrames.forEach((box, idx) => {
      drawBox(filmCanvasRefs.current[idx], source, box, {
        mirror: flipH,
        shadow: false,
        alignToRowBaseline: alignBaseline,
      });
    });
  }, [sheetVersion, isLoading, activeFrames, flipH, activeEntry.group, sliceMode]);

  const handleDownloadAlphaPng = async () => {
    if (pngStatus === 'working') return;
    setPngStatus('working');
    try {
      await downloadKeyedVfxPng(activeEntry.src, activeEntry.filename, 14);
      setPngStatus('done');
      setTimeout(() => setPngStatus('idle'), 3000);
    } catch {
      setPngStatus('error');
      setTimeout(() => setPngStatus('idle'), 3000);
    }
  };

  const currentBox = activeFrames[framePos];

  return (
    <section id="animations" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              Auto-Bounds Sprite Slicer <span aria-hidden="true">·</span> Walk Cycles, VFX &amp; Monsters
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Animation Preview Studio
            </h2>
          </div>

          <div className="flex w-fit items-center gap-1 rounded-xl bg-[#edede8] p-1 overflow-x-auto max-w-full">
            {(
              [
                { id: 'walk', label: 'Walk Cycles (37)' },
                { id: 'vfx', label: 'Magic VFX (11)' },
                { id: 'monsters', label: 'Monsters & Boss (12)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectGroup(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  group === tab.id
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#52525b] hover:text-[#161618]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Split Workspace */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Asset Selector List */}
          <aside className="lg:col-span-3">
            <div className="rounded-2xl border border-[#e4e4e0] bg-white p-3">
              <p className="px-2 pb-2 text-xs font-medium text-[#626269]">
                {group === 'walk'
                  ? 'Characters & Villagers'
                  : group === 'vfx'
                    ? 'Elements & Effect Banks'
                    : 'Enemies & Boss'}
              </p>
              <div className="flex max-h-[440px] flex-row gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:pb-0">
                {groupItems.map((item) => {
                  const selected = item.id === activeEntry.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`shrink-0 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer lg:w-full ${
                        selected
                          ? 'bg-[#161618] text-white'
                          : 'text-[#161618] hover:bg-[#f1f1ed]'
                      }`}
                    >
                      <div className="text-xs font-medium whitespace-nowrap">{item.label}</div>
                      <div
                        className={`text-[11px] whitespace-nowrap truncate ${
                          selected ? 'text-white/70' : 'text-[#626269]'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right: Live Stage + Controls */}
          <div className="flex flex-col gap-5 lg:col-span-9">
            <div className="overflow-hidden rounded-2xl border border-[#e4e4e0] bg-white">
              {/* Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efefe9] px-5 py-4">
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-[#161618]">
                    {activeEntry.label}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#626269]">
                    {activeEntry.subtitle} <span aria-hidden="true">·</span>{' '}
                    {sliceMode === 'auto' ? 'Auto bounds' : `Grid ${colsOverride}×${rowsOverride}`}{' '}
                    <span aria-hidden="true">·</span> Frame{' '}
                    <span className="font-mono tabular-nums">
                      {activeFrames.length > 0 ? `${framePos + 1}/${activeFrames.length}` : '0/0'}
                    </span>
                    {currentBox && (
                      <>
                        {' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono tabular-nums">
                          {Math.round(currentBox.w)}×{Math.round(currentBox.h)} px
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeEntry.group === 'walk' && (
                    <button
                      type="button"
                      onClick={() => setShowAllDirs((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        showAllDirs
                          ? 'border-[#161618] bg-[#161618] text-white'
                          : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                      }`}
                    >
                      <Grid2x2 className="h-3.5 w-3.5" />
                      {showAllDirs ? 'Single View' : 'All 4 Dirs'}
                    </button>
                  )}

                  {activeEntry.keyMode === 'black' && (
                    <button
                      type="button"
                      onClick={handleDownloadAlphaPng}
                      disabled={pngStatus === 'working'}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-75 cursor-pointer"
                    >
                      {pngStatus === 'working' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      {pngStatus === 'done'
                        ? 'Alpha PNG Saved'
                        : pngStatus === 'error'
                          ? 'Export Failed'
                          : 'Download Alpha PNG'}
                    </button>
                  )}

                  <a
                    href={activeEntry.src}
                    download={activeEntry.filename}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-3 py-1.5 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Source
                  </a>
                </div>
              </div>

              {/* Wide Stage Viewport (fits beams, dragon fire breath & tall characters cleanly) */}
              <div
                className={`relative flex min-h-[320px] items-center justify-center p-6 ${BACKDROP_CLASS[backdrop]}`}
              >
                {isLoading && (
                  <div className="flex items-center gap-2 rounded-lg bg-white/90 px-4 py-2 text-xs font-medium text-[#161618]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Detecting sprite bounds...
                  </div>
                )}

                {!isLoading && loadError && (
                  <div className="rounded-lg bg-white/95 px-4 py-3 text-xs text-red-700">
                    Unable to load image asset for preview.
                  </div>
                )}

                {!isLoading && !loadError && activeEntry.group === 'walk' && showAllDirs && (
                  <div className="grid w-full max-w-[700px] grid-cols-2 gap-4 sm:grid-cols-4">
                    {WALK_ROWS.map((dirLabel, idx) => (
                      <div key={dirLabel} className="flex flex-col items-center gap-2">
                        <canvas
                          ref={(el) => {
                            dirCanvasRefs.current[idx] = el;
                          }}
                          width={220}
                          height={220}
                          className="pixelated aspect-square w-full max-w-[160px]"
                        />
                        <span
                          className={`text-xs font-medium ${
                            backdrop === 'checker' ? 'text-[#161618]' : 'text-white/90'
                          }`}
                        >
                          {dirLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {!isLoading && !loadError && !(activeEntry.group === 'walk' && showAllDirs) && (
                  <canvas
                    ref={stageCanvasRef}
                    width={520}
                    height={320}
                    className={`pixelated h-[260px] w-full max-w-[520px] sm:h-[300px] ${
                      activeEntry.keyMode === 'black' && backdrop === 'arena'
                        ? 'mix-blend-screen'
                        : ''
                    }`}
                  />
                )}
              </div>

              {/* Playback Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#efefe9] px-5 py-3.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      activeFrames.length > 0 &&
                      setFramePos((prev) => (prev - 1 + activeFrames.length) % activeFrames.length)
                    }
                    aria-label="Previous frame"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#161618] px-3 text-xs font-medium text-white hover:bg-[#2a2a2e] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      activeFrames.length > 0 &&
                      setFramePos((prev) => (prev + 1) % activeFrames.length)
                    }
                    aria-label="Next frame"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipH((prev) => !prev)}
                    className={`ml-1 inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      flipH
                        ? 'border-[#161618] bg-[#161618] text-white'
                        : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    Flip H
                  </button>
                </div>

                {/* FPS & Backdrop */}
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-[#52525b]">
                    <span className="whitespace-nowrap">Speed</span>
                    <input
                      type="range"
                      min={2}
                      max={16}
                      value={fps}
                      onChange={(e) => setFps(Number(e.target.value))}
                      className="h-1.5 w-20 accent-[#2563eb] cursor-pointer"
                    />
                    <span className="w-12 font-mono text-[11px] tabular-nums text-[#161618]">
                      {fps} FPS
                    </span>
                  </label>

                  <div className="flex items-center gap-1 rounded-lg bg-[#edede8] p-0.5">
                    {(
                      [
                        { id: 'grass', label: 'Grass' },
                        { id: 'stone', label: 'Stone' },
                        { id: 'arena', label: 'Dark' },
                        { id: 'checker', label: 'Alpha' },
                      ] as const
                    ).map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setBackdrop(bg.id)}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          backdrop === bg.id
                            ? 'bg-white text-[#161618] shadow-sm'
                            : 'text-[#52525b] hover:text-[#161618]'
                        }`}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row Selector + Filmstrip + Slicer Calibration */}
              <div className="border-t border-[#efefe9] px-5 py-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: totalRows }, (_, idx) => {
                    const label = activeEntry.rowLabels[idx] ?? `Row ${idx + 1}`;
                    const active =
                      safeRowIndex === idx && !(activeEntry.group === 'walk' && showAllDirs);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setShowAllDirs(false);
                          setRowIndex(idx);
                          setFramePos(0);
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#2563eb] text-white'
                            : 'bg-[#f1f1ed] text-[#52525b] hover:text-[#161618]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Filmstrip of Detected Frames */}
                <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
                  {activeFrames.map((box, pos) => (
                    <button
                      key={`${Math.round(box.x)}-${Math.round(box.y)}-${pos}`}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setFramePos(pos);
                      }}
                      className={`relative shrink-0 overflow-hidden rounded-lg border p-1 transition-colors cursor-pointer ${
                        framePos === pos
                          ? 'border-[#2563eb] bg-[#eff6ff]'
                          : 'border-[#e4e4e0] bg-[#f7f7f5] hover:border-[#161618]'
                      }`}
                    >
                      <canvas
                        ref={(el) => {
                          filmCanvasRefs.current[pos] = el;
                        }}
                        width={76}
                        height={64}
                        className="pixelated block h-14 w-[68px]"
                      />
                      <span className="mt-0.5 block text-center font-mono text-[10px] tabular-nums text-[#626269]">
                        {pos + 1}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Slicer Calibration Strip */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#efefe9] pt-3 text-xs text-[#52525b]">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1 rounded-lg bg-[#edede8] p-0.5">
                      <button
                        type="button"
                        onClick={() => setSliceMode('auto')}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          sliceMode === 'auto'
                            ? 'bg-white text-[#161618] shadow-sm'
                            : 'text-[#52525b] hover:text-[#161618]'
                        }`}
                      >
                        Auto Bounds
                      </button>
                      <button
                        type="button"
                        onClick={() => setSliceMode('grid')}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          sliceMode === 'grid'
                            ? 'bg-white text-[#161618] shadow-sm'
                            : 'text-[#52525b] hover:text-[#161618]'
                        }`}
                      >
                        Manual Grid
                      </button>
                    </div>

                    {sliceMode === 'auto' ? (
                      <label className="flex items-center gap-2">
                        <span className="whitespace-nowrap">Gap Merge</span>
                        <input
                          type="range"
                          min={2}
                          max={28}
                          value={gapMerge}
                          onChange={(e) => setGapMerge(Number(e.target.value))}
                          className="h-1.5 w-24 accent-[#2563eb] cursor-pointer"
                        />
                        <span className="w-10 font-mono text-[11px] tabular-nums text-[#161618]">
                          {gapMerge}px
                        </span>
                      </label>
                    ) : (
                      <>
                        <label className="flex items-center gap-1.5">
                          <span>Cols</span>
                          <input
                            type="number"
                            min={1}
                            max={16}
                            value={colsOverride}
                            onChange={(e) =>
                              setColsOverride(Math.max(1, Math.min(16, Number(e.target.value) || 1)))
                            }
                            className="w-12 rounded-md border border-[#d4d4cf] bg-white px-2 py-1 text-center font-mono text-xs tabular-nums text-[#161618]"
                          />
                        </label>
                        <label className="flex items-center gap-1.5">
                          <span>Rows</span>
                          <input
                            type="number"
                            min={1}
                            max={16}
                            value={rowsOverride}
                            onChange={(e) =>
                              setRowsOverride(Math.max(1, Math.min(16, Number(e.target.value) || 1)))
                            }
                            className="w-12 rounded-md border border-[#d4d4cf] bg-white px-2 py-1 text-center font-mono text-xs tabular-nums text-[#161618]"
                          />
                        </label>
                        <label className="flex items-center gap-1.5">
                          <span>Edge Trim</span>
                          <input
                            type="number"
                            min={0}
                            max={10}
                            value={trimOverride}
                            onChange={(e) =>
                              setTrimOverride(Math.max(0, Math.min(10, Number(e.target.value) || 0)))
                            }
                            className="w-12 rounded-md border border-[#d4d4cf] bg-white px-2 py-1 text-center font-mono text-xs tabular-nums text-[#161618]"
                          />
                          <span className="text-[#626269]">px</span>
                        </label>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSliceMode('auto');
                      setGapMerge(activeEntry.defaultGapMerge ?? 10);
                      setColsOverride(activeEntry.cols);
                      setRowsOverride(activeEntry.rows);
                      setTrimOverride(activeEntry.trimPx);
                      setFps(activeEntry.defaultFps);
                      setFlipH(false);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525b] hover:text-[#161618] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>

                {activeEntry.note && (
                  <p className="mt-3 text-xs text-[#626269]">Note: {activeEntry.note}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
