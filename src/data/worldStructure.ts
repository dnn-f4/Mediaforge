import { AUDIO_ASSETS, GENERATED_SPRITES } from './assets';

export type GenerationRule =
  | 'fixed-hub'
  | 'fixed-lot'
  | 'procedural-noise'
  | 'procedural-bsp'
  | 'guaranteed-poi'
  | 'global-registry'
  | 'global-bank';

export interface MissingAssetItem {
  name: string;
  priority: 'Blocker' | 'Penting' | 'Opsional';
  note: string;
}

export interface WorldZone {
  id: string;
  order: string;
  title: string;
  subtitle: string;
  generationRule: GenerationRule;
  generationLabel: string;
  godotFolder: string;
  preferredBiomes: string[];
  connectorRule: string;
  readinessNote: string;
  assetIds: string[];
  missingItems: MissingAssetItem[];
}

export const WORLD_ZONES: WorldZone[] = [
  {
    id: 'village',
    order: '01',
    title: 'Pedesaan (Starter Village)',
    subtitle: 'Hub utama NPC, toko, alun-alun & rumah karakter',
    generationRule: 'fixed-hub',
    generationLabel: 'Fixed Anchor Hub',
    godotFolder: 'res://assets/world/village/',
    preferredBiomes: ['temperate_meadow'],
    connectorRule:
      'Ditempatkan tepat di koordinat pusat seed (0,0). Wajib punya 4 jalan keluar (Utara → Pegunungan/Akademi, Timur → Hutan/Dungeon, Selatan → Pantai/Pertanian, Barat → Lahan Farm Player).',
    readinessNote: '9/9 rumah NPC + 4 toko + interior dasar + Gazebo siap. Tinggal bangunan publik.',
    assetIds: [
      'p1-village-shops-oblique-v2',
      'p1-npc-houses-row1',
      'p1-npc-houses-row2',
      'p1-landmarks-kael-s3-gazebo',
      'p1-interior-house-shop',
      'p1-meadow-autotile-47',
      'tileset-meadow',
      'building-village-shops',
    ],
    missingItems: [
      { name: 'Balai Desa & Papan Pengumuman', priority: 'Penting', note: 'Pusat event & quest harian' },
      { name: 'Air Mancur & Plaza Tengah', priority: 'Penting', note: 'Titik temu & gosip antar-NPC' },
      { name: 'Gerbang Desa & Jembatan Kayu/Batu', priority: 'Penting', note: 'Penanda transisi ke biome luar' },
      { name: 'Varian 4 Musim Bangunan (Salju/Gugur)', priority: 'Opsional', note: 'Atap & pohon musiman' },
      { name: 'Tint Malam Konsisten (Elara, Mira, Fiora)', priority: 'Penting', note: 'Pakai Day sprite + shader tint malam' },
    ],
  },
  {
    id: 'farm',
    order: '02',
    title: 'Pertanian (Player Farmstead)',
    subtitle: 'Lahan garapan, upgrade rumah tahap 1–3 & irigasi',
    generationRule: 'fixed-lot',
    generationLabel: 'Fixed Player Lot',
    godotFolder: 'res://assets/world/farm/',
    preferredBiomes: ['farmland', 'temperate_meadow'],
    connectorRule:
      'Lot grid tetap berukuran terstruktur di sisi Barat/Selatan Pedesaan agar aman dari acakan biome. Tanah garapan memakai tile grid 1:1 dan terhubung langsung ke pintu rumah player.',
    readinessNote: 'Rumah Player Tahap 1, 2, dan 3 (konservatori kaca) sudah lengkap.',
    assetIds: [
      'building-player-house',
      'p1-building-player-house-s2',
      'p1-landmarks-kael-s3-gazebo',
      'tileset-farmland',
      'p1-base-tiles-repair',
      'p1-interior-house-shop',
    ],
    missingItems: [
      { name: 'Animasi Alat Pertanian', priority: 'Blocker', note: 'Cangkul, siram, kapak, beliung, pancing (MC)' },
      { name: 'Tanaman & Hasil Panen (4 Musim)', priority: 'Blocker', note: 'Tahap bibit → tumbuh → panen' },
      { name: 'Lumbung & Kandang Hewan', priority: 'Penting', note: 'Barn & Coop dalam sudut 3/4 oblique' },
      { name: 'Hewan Ternak', priority: 'Penting', note: 'Ayam, sapi, domba + animasi jalan/makan' },
      { name: 'Tile Tanah Farmland Tanpa Bingkai', priority: 'Penting', note: 'Seamless kering/basah untuk autotile' },
    ],
  },
  {
    id: 'wild_biomes',
    order: '03',
    title: 'Alam Liar & Open World Biomes',
    subtitle: '10 biome eksplorasi prosedural berbasis noise & iklim',
    generationRule: 'procedural-noise',
    generationLabel: 'Procedural Noise Graph',
    godotFolder: 'res://assets/world/biomes/',
    preferredBiomes: [
      'enchanted_forest',
      'sunbaked_desert',
      'snowy_tundra',
      'volcanic_wasteland',
      'misty_swamp',
      'tropical_beach',
      'mountain_highlands',
      'crystal_grove',
      'ancient_ruins',
    ],
    connectorRule:
      'Dibangkitkan dengan FastNoiseLite (suhu + kelembapan + elevasi). Jarak minimum dari Desa: Hutan (ring 1), Rawa/Pantai/Pegunungan (ring 2), Gurun/Tundra/Crystal (ring 2–3), Volcanic (ring 3).',
    readinessNote: 'Seluruh 13 biome dasar sudah ada tileset-nya; perlu autotile transisi & flat ground.',
    assetIds: [
      'tileset-enchanted-forest',
      'tileset-sunbaked-desert',
      'tileset-snowy-tundra',
      'tileset-volcanic-wasteland',
      'tileset-misty-swamp',
      'tileset-tropical-beach',
      'tileset-mountain-highlands',
      'tileset-crystal-grove',
      'tileset-ancient-ruins',
      'p1-base-tiles-repair',
    ],
    missingItems: [
      { name: 'Autotile Transisi Antar-Biome', priority: 'Penting', note: 'Tepi rumput↔pasir, rumput↔salju, air' },
      { name: 'Flat Ground Tile Crystal Grove', priority: 'Penting', note: 'Tanpa glow tengah agar tidak berpola kotak' },
      { name: 'Props Interaktif (Pohon, Batu Tambang, Herbal)', priority: 'Penting', note: 'Sprite terpisah + animasi goyang/hancur' },
      { name: 'Varian 4 Musim Alam Liar', priority: 'Opsional', note: 'Daun gugur, salju, bunga semi' },
    ],
  },
  {
    id: 'dungeon',
    order: '04',
    title: 'Dungeon, Gua & Arena Boss',
    subtitle: 'Ruang prosedural BSP, monster, telegraph & Boss Vharnox',
    generationRule: 'procedural-bsp',
    generationLabel: 'BSP Rooms + Fixed Boss',
    godotFolder: 'res://assets/world/dungeon/',
    preferredBiomes: ['ancient_dungeon', 'underground_cave', 'ancient_ruins', 'volcanic_wasteland'],
    connectorRule:
      'Pintu masuk muncul dari POI Gerbang Dungeon / Gua. Generator BSP menyusun 6–10 ruang (Entrance → Combat → Loot/Trap → Key Room → Fixed Boss Arena Vharnox) dengan koridor minimal lebar 3 tile.',
    readinessNote: '3 tileset ruang bawah tanah, 7 monster dasar, dan Boss Vharnox sudah siap.',
    assetIds: [
      'tileset-ancient-dungeon',
      'tileset-underground-cave',
      'tileset-ancient-ruins',
      'moss-slime',
      'ember-slime',
      'frost-slime',
      'goblin-hexer',
      'bone-archmage',
      'thornwolf-monster',
      'gale-harpy-monster',
      'boss-vharnox',
      'enemy-attack-vfx',
    ],
    missingItems: [
      { name: 'Eksterior Gerbang Dungeon & Sarang Naga', priority: 'Blocker', note: 'Titik transisi overworld → instance dungeon' },
      { name: 'Pintu Dungeon Buka/Tutup & Sakelar', priority: 'Penting', note: 'Gate ruang kunci & arena boss' },
      { name: 'Peti Harta, Jebakan & Pilar Terpisah', priority: 'Penting', note: 'Props interaktif untuk variasi ruang BSP' },
      { name: 'Monster Biome Tambahan (Gurun/Tundra/Rawa)', priority: 'Opsional', note: 'Agar tiap biome punya fauna unik' },
      { name: 'Telegraph Merah/Lingkaran Bahaya Boss', priority: 'Penting', note: 'Shader/sprite khusus pola serangan multi-fase' },
    ],
  },
  {
    id: 'fantasy_landmarks',
    order: '05',
    title: 'Landmark Fantasi & Sihir',
    subtitle: 'POI langka wajib-muncul per seed untuk cerita & romansa',
    generationRule: 'guaranteed-poi',
    generationLabel: 'Guaranteed Rare POIs',
    godotFolder: 'res://assets/world/landmarks/',
    preferredBiomes: ['enchanted_forest', 'mountain_highlands', 'crystal_grove', 'volcanic_wasteland', 'ancient_ruins'],
    connectorRule:
      'Setiap world seed WAJIB menaruh 1× POI unik pada biome pasangannya dengan jarak minimum antar-POI (Akademi di ring 1 dekat Desa; Menara Gelap di Volcanic/Swamp; Portal Batu di Ruins/Crystal).',
    readinessNote: 'Gazebo Pernikahan & Observatorium Lyra sudah siap; mayoritas landmark fantasi masih kurang.',
    assetIds: [
      'p1-landmarks-kael-s3-gazebo',
      'p1-npc-houses-row2',
      'grimoire-sheet',
    ],
    missingItems: [
      { name: 'Akademi Sihir', priority: 'Blocker', note: 'Pusat belajar mantra 6 elemen & quest utama' },
      { name: 'Guild Petualang', priority: 'Penting', note: 'Papan bounty & rekrut companion' },
      { name: 'Katedral / Kuil Suci', priority: 'Penting', note: 'Lokasi pernikahan & penyembuhan kutukan' },
      { name: 'Menara Gelap & Rumah Kaca Sihir', priority: 'Penting', note: 'POI dungeon sihir & tanaman langka' },
      { name: 'Portal Batu, Pos Penjaga & Kastil Kecil', priority: 'Opsional', note: 'Fast-travel antar biome & cerita akhir' },
    ],
  },
  {
    id: 'characters_romance',
    order: '06',
    title: 'Karakter, Companion & Romansa',
    subtitle: '2 MC, 9 NPC berjadwal, potret hamil & ekspresi Opsi A',
    generationRule: 'global-registry',
    generationLabel: 'Global Actor Registry',
    godotFolder: 'res://assets/characters/',
    preferredBiomes: ['temperate_meadow', 'farmland'],
    connectorRule:
      'Diregistrasikan ke NPC Registry tunggal: setiap NPC mengikat `home_building_id` (di Pedesaan), `schedule_slots` (pagi–malam per musim), `portrait_set` (neutral/happy/blush/angry/sad/pregnant), dan `companion_combat_id`.',
    readinessNote: 'Walk PNG v3 kedua MC 10/10 + 18 potret native Opsi A + 7/7 potret hamil sudah tersedia.',
    assetIds: [
      'p1-mc-female-walk-4x4-clean',
      'p1-mc-male-walk-4x4-clean',
      'mc-female-combat',
      'mc-male-combat',
      'mc-female-portrait',
      'mc-male-portrait',
      'mc-female-pregnant-portrait',
      'npc-kael-walk',
      'npc-kael-portrait',
      'npc-mira-walk',
      'npc-mira-portrait',
      'npc-mira-pregnant-portrait',
      'npc-elara-walk',
      'npc-elara-portrait',
      'npc-elara-pregnant-portrait',
      'npc-sera-walk',
      'npc-sera-portrait',
      'npc-sera-pregnant-portrait',
      'npc-rhea-walk',
      'npc-rhea-portrait',
      'npc-rhea-pregnant-portrait',
      'npc-darius-walk',
      'npc-darius-portrait',
      'p1-npc-lyra-walk-4x4',
      'npc-lyra-portrait',
      'npc-lyra-pregnant-portrait',
      'npc-fiora-walk',
      'npc-fiora-portrait',
      'npc-fiora-pregnant-portrait',
      'npc-rowan-walk',
      'npc-rowan-portrait',
      'oa-mc_female-happy',
      'oa-mc_female-blush',
      'oa-mc_female-angry',
      'oa-mc_female-sad',
      'oa-mc_male-happy',
      'oa-mc_male-blush',
      'oa-mc_male-angry',
      'oa-mc_male-sad',
      'oa-elara-happy',
      'oa-elara-blush',
      'oa-elara-angry',
      'oa-elara-sad',
      'oa-kael-happy',
      'oa-kael-blush',
      'oa-kael-angry',
      'oa-kael-sad',
      'oa-mira-happy',
      'oa-mira-blush',
    ],
    missingItems: [
      { name: 'Sisa 14 Potret Ekspresi Native Opsi A', priority: 'Penting', note: 'Mira (2), Sera (4), Rhea (4), Lyra (4)' },
      { name: 'Ekspresi Darius, Fiora & Rowan', priority: 'Penting', note: '4 emosi native 3:4 per NPC' },
      { name: 'Animasi Serang/Cast Companion NPC', priority: 'Blocker', note: 'Agar companion ikut bertarung aktif' },
      { name: 'Walk Sheet Bersih 4×4 NPC Lama', priority: 'Penting', note: 'Seragamkan NPC selain MC & Lyra' },
      { name: 'Sprite Hamil Berjalan & Sprite Anak/Bayi', priority: 'Penting', note: 'Fitur romansa menikah → punya anak' },
      { name: '21+ NPC Tambahan & CG Kencan', priority: 'Opsional', note: 'Menuju target 30 NPC penuh' },
    ],
  },
  {
    id: 'combat_vfx',
    order: '07',
    title: 'Pertarungan, Grimoire & 6 Elemen VFX',
    subtitle: 'Bank efek sihir global untuk overworld, dungeon & boss',
    generationRule: 'global-bank',
    generationLabel: 'Global Combat Bank',
    godotFolder: 'res://assets/vfx/',
    preferredBiomes: ['all'],
    connectorRule:
      'Dimuat sekali sebagai singleton `VfxBank` (preload additive blend `#000000`) sehingga seluruh zona tempur (Alam Liar, Dungeon, Boss Arena) berbagi pool proyektil, area, buff, dan partikel yang sama.',
    readinessNote: 'Dark & Light VFX sudah diperbaiki; seluruh 6 elemen + Grimoire + Partikel tersedia.',
    assetIds: [
      'grimoire-sheet',
      'fire-magic-vfx',
      'water-magic-vfx',
      'wind-magic-vfx',
      'earth-magic-vfx',
      'p1-light-magic-vfx-fixed',
      'p1-dark-magic-vfx-fixed',
      'enemy-attack-vfx',
      'particles-env-vfx',
    ],
    missingItems: [
      { name: 'Bersihkan Label Teks di Sheet VFX', priority: 'Penting', note: 'Crop teks di light_magic_vfx_fixed & 4 elemen lama' },
      { name: 'Perbaiki Box Cokelat di Earth Ultimate', priority: 'Penting', note: 'Key/hapus kotak latar pada frame ultimate' },
      { name: 'Konversi VFX Hitam ke PNG Alpha/Additive', priority: 'Penting', note: 'Hilangkan noise JPEG 4:2:0 di latar hitam' },
    ],
  },
  {
    id: 'ui_title_audio',
    order: '08',
    title: 'UI, Title Screen & Audio Bank',
    subtitle: 'Shell tampilan Stardew, logo Aetheria, parallax & 48 SFX',
    generationRule: 'global-bank',
    generationLabel: 'Global Presentation Shell',
    godotFolder: 'res://assets/ui_audio/',
    preferredBiomes: ['all'],
    connectorRule:
      'Lapisan HUD, kotak dialog LLM (potret kanan + papan nama + pilihan), spell wheel, serta bank SFX & BGM aktif lintas semua scene lewat autoload `AudioManager` dan `UiTheme`.',
    readinessNote: '2 logo Aetheria Demo Version, 8 modul UI, 6 layer parallax, dan 48 WAV SFX siap.',
    assetIds: [
      'p1-logo-aetheria-demo',
      'p1-logo-aetheria-v2-alt',
      'title-l0-sky',
      'title-l2-islands',
      'title-l4-far-hills',
      'title-l6-blossom-hills',
      'title-l7-foreground',
      'title-light-fx',
      'ui-dialogue-box',
      'ui-dialogue-choices',
      'ui-dialogue-icons-emotes',
      'ui-hud-clock-gold',
      'ui-hud-bars-hotbar',
      'ui-inventory-panel',
      'ui-spell-wheel',
      'ui-icons-seasons-pack',
    ],
    missingItems: [
      { name: 'BGM Musik (Title, Desa, Dungeon, Boss)', priority: 'Blocker', note: 'Saat ini baru ada 48 SFX tanpa musik' },
      { name: 'Ambience Alam & Suara Dialog Blip', priority: 'Penting', note: 'Burung/angin/hujan + suara ketik teks NPC' },
      { name: 'SFX Khusus Sihir Light & Dark', priority: 'Penting', note: 'Melengkapi 6 elemen pertarungan' },
      { name: 'Title Parallax L1, L3, L5 & Burung', priority: 'Opsional', note: 'Awan bergerak & siluet kedalaman tengah' },
      { name: 'UI Tombol "?", Kartu Topik & Input LLM', priority: 'Penting', note: 'Untuk interaksi dialog AI bebas pemain' },
    ],
  },
];

export const GODOT_FOLDER_BLUEPRINT = [
  'res://assets/',
  '├── world/',
  '│   ├── village/          # Hub tetap (0,0), toko, rumah NPC, interior, plaza',
  '│   ├── farm/             # Lot player, rumah S1–S3, tanaman, ternak, alat',
  '│   ├── biomes/           # 10 tileset biome prosedural + autotile transisi',
  '│   ├── dungeon/          # Ruang BSP, gua, ruins, monster, boss arena',
  '│   └── landmarks/        # POI langka wajib (Gazebo, Akademi, Guild, Kuil)',
  '├── characters/           # MC v3 PNG 4×4, 9 NPC, potret Opsi A & hamil',
  '├── vfx/                  # Grimoire, 6 elemen sihir, enemy VFX, partikel',
  '├── ui_audio/             # UI Stardew, logo Aetheria, parallax, BGM/SFX',
  '└── data/world_manifest.json   # Aturan spawn, connector & ID aset',
];

export function buildWorldManifestJson(): string {
  const spriteMap = new Map(GENERATED_SPRITES.map((s) => [s.id, s]));

  const manifest = {
    game: 'Aetheria: Demo Version',
    architecture: 'Hybrid Handcrafted Anchors + Procedural Biomes & BSP Dungeons',
    engineTarget: 'Godot 4',
    worldGenRings: {
      ring0_center: ['village', 'farm'],
      ring1_inner: ['enchanted_forest', 'farmland', 'academy_poi'],
      ring2_mid: ['misty_swamp', 'tropical_beach', 'mountain_highlands', 'ancient_ruins'],
      ring3_outer: ['sunbaked_desert', 'snowy_tundra', 'crystal_grove', 'volcanic_wasteland'],
      instanced: ['underground_cave', 'ancient_dungeon', 'boss_vharnox_arena'],
    },
    counts: {
      zones: WORLD_ZONES.length,
      registeredGallerySheets: GENERATED_SPRITES.length,
      audioSfxWav: AUDIO_ASSETS.length,
    },
    zones: WORLD_ZONES.map((z) => ({
      id: z.id,
      title: z.title,
      generationRule: z.generationRule,
      godotFolder: z.godotFolder,
      preferredBiomes: z.preferredBiomes,
      connectorRule: z.connectorRule,
      assets: z.assetIds
        .map((id) => spriteMap.get(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s))
        .map((s) => ({
          id: s.id,
          filename: s.filename,
          category: s.category,
          aspectRatio: s.aspectRatio,
          keyMode: s.keyMode,
        })),
      missingItems: z.missingItems,
    })),
  };

  return JSON.stringify(manifest, null, 2);
}
