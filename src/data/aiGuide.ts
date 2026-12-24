import { AUDIO_ASSETS, GENERATED_SPRITES, LEGACY_SPRITE_IDS } from './assets';
import { BUNDLED_FONTS } from './fonts';
import { VILLAGE_PRESETS } from './villageLayout';

export interface AiGuideCard {
  id: string;
  tag: string;
  title: string;
  summary: string;
  rules: string[];
  copyText: string;
}

export interface AiGuideStats {
  activeSprites: number;
  totalSprites: number;
  characters: number;
  vfx: number;
  monsters: number;
  world: number;
  ui: number;
  title: number;
  audioTotal: number;
  fontsTotal: number;
  presetsTotal: number;
  interiorTemplates: number;
}

export function getAiGuideStats(): AiGuideStats {
  const active = GENERATED_SPRITES.filter((s) => !LEGACY_SPRITE_IDS.has(s.id));
  const counts = active.reduce<Record<string, number>>((acc, s) => {
    acc[s.category] = (acc[s.category] || 0) + 1;
    return acc;
  }, {});
  const interiorTemplates = active.filter((s) => s.id.includes('room-template')).length;
  return {
    activeSprites: active.length,
    totalSprites: GENERATED_SPRITES.length,
    characters: counts.characters || 0,
    vfx: counts.vfx || 0,
    monsters: counts.monsters || 0,
    world: counts.world || 0,
    ui: counts.ui || 0,
    title: counts.title || 0,
    audioTotal: AUDIO_ASSETS.length,
    fontsTotal: BUNDLED_FONTS.length,
    presetsTotal: VILLAGE_PRESETS.length,
    interiorTemplates,
  };
}

export const AI_GUIDE_CARDS: AiGuideCard[] = [
  {
    id: 'pixel-consistency',
    tag: '01 · Fondasi Visual',
    title: 'Konsistensi Pixel Art & Aturan Aset Ketat',
    summary:
      'Semua objek, UI, terrain, efek, dan karakter wajib memakai aset bawaan dengan gaya pixel art 16-bit HD-2D yang seragam.',
    rules: [
      'JANGAN gunakan aset eksternal dari internet atau emoji/placeholder sembarangan.',
      'Jika ada aset kurang, generate dulu dengan gaya 16-bit HD-2D Stardew-inspired (outline gelap tegas, palet hangat selaras, sudut 3/4 top-down oblique) dan latar #FF00FF / #000000 sebelum dipakai.',
      'Wajib gunakan nearest-neighbor filtering (imageSmoothingEnabled = false / Canvas crisp-edges) agar piksel tidak blur saat diperbesar.',
      'Pertahankan rasio skala konsisten: karakter dewasa ±30px relatif tile 22–32px, anak-anak ±76%–78% tinggi dewasa, dan bangunan proporsional terhadap jalan.',
    ],
    copyText: [
      'ATURAN KONSISTENSI PIXEL ART:',
      '- Gunakan HANYA aset yang tersedia di paket RPG Asset Studio (jangan ambil aset luar).',
      '- Jika ada aset kurang, generate gambar baru dengan gaya 16-bit HD-2D top-down 3/4 oblique (outline tegas, shading konsisten) terlebih dahulu.',
      '- Aktifkan nearest-neighbor scaling (no bilinear blur) pada seluruh sprite, tile, ikon, dan UI.',
      '- Jaga proporsi skala: dewasa (1.0x), anak-anak (0.76–0.78x), kursi/meja selaras ukuran MC, rumah proporsional dengan lebar jalan.',
    ].join('\n'),
  },
  {
    id: 'background-cleanup',
    tag: '02 · Keying & Animasi',
    title: 'Pembersihan Background (#FF00FF & #000000)',
    summary:
      'Sebelum membangun animasi atau tilemap, bersihkan seluruh background solid secara rapi tanpa meninggalkan halo ungu atau tepi kasar.',
    rules: [
      'Sprite berlatar Magenta (#FF00FF): lakukan chroma-key flood/threshold dengan despill pada tepi anti-aliasing JPEG agar sisa ungu benar-benar bersih 100% dan transparan alpha.',
      'VFX, sihir, & grimoire berlatar Hitam (#000000): gunakan additive / screen blending (bukan chroma-key kasar) agar cahaya partikel tetap lembut & bersinar.',
      'Potong sprite sheet 4×4 strict D/L/R/U (Baris 1: Bawah, Baris 2: Kiri, Baris 3: Kanan, Baris 4: Atas). Catatan: flip horizontal Row 3 Col 1 pada p1_child_older_walk_4x4 dan salin R4C4 → R4C2 pada villager_baker_woman jika dipakai.',
      'Jangan pakai efek rotasi 90° otomatis pada bangunan/gerbang; untuk gerbang jalan Timur–Barat gunakan sprite khusus p1_east_gate_ew.png (RGBA transparan).',
    ],
    copyText: [
      'PIPELINE PEMBERSIHAN BACKGROUND & ANIMASI:',
      '- Aset #FF00FF (karakter, prop, bangunan, portrait): hapus background magenta + despill sisa ungu (JPEG ringing) sampai benar-benar seamless transparan.',
      '- Aset #000000 (Grimoire & 6 elemen VFX): render dengan additive / screen blend.',
      '- Aset RGBA transparan (contoh: p1_east_gate_ew.png, mc_walk_clean.png): gunakan alpha asli tanpa merusak piksel tepi.',
      '- Slicing walk cycle standar 4×4: Row 1 Down, Row 2 Left, Row 3 Right, Row 4 Up.',
    ].join('\n'),
  },
  {
    id: 'characters-family',
    tag: '03 · Karakter & Romansa',
    title: 'Dual MC, Ekspresi Terpisah, Hamil & Keluarga',
    summary:
      'Seluruh karakter inti memiliki walk cycle 4×4 dan potret ekspresi Visual Novel yang sudah dipisah satu file per ekspresi.',
    rules: [
      'Dual MC: Female MC (mc_female_walk_4x4_clean.png) & Male MC (mc_male_walk_4x4_clean.png), masing-masing punya potret VN & varian combat grimoire 4×4.',
      'Gunakan p1_mc_action_sheet_1798016804001.jpg (4×4) untuk animasi Hurt/Damage (R1), Pingsan/KO (R2), Tidur & selimut (R3), dan Memancing (R4).',
      'Potret ekspresi TERPISAH (jangan di-slice dari grid): MC, 9 romance NPC, Mika, Aldric (npc-aldric-happy/blush/angry/sad), Clara (npc-clara-happy/blush/angry/sad), dan Anak (p1-child-happy/blush/angry/sad).',
      'Sistem Kehamilan & Keluarga: pakai 8/8 pregnant walk cycle (MC Cewek maupun pasangan NPC cewek saat memilih MC Cowok). Saat hamil, terapkan perubahan visual sprite + pengurangan kecepatan gerak/stamina ringan. Setelah melahirkan, pakai baby cradle props (v2), toddler walk + portrait, older child walk, serta wariskan sifat/dialog anak dari pilihan dialog kedua orang tua.',
    ],
    copyText: [
      'SISTEM KARAKTER, ROMANSA, KEHAMILAN & KELUARGA:',
      '- Dual MC (Female & Male) + 9 romance NPC + Mika (special elf) + Aldric (Guild Master) + Clara (Guild Maid).',
      '- Gunakan potret ekspresi individual (neutral/happy/blush/angry/sad) — termasuk Aldric, Clara, dan Anak yang masing-masing sudah terpisah per file.',
      '- Gunakan p1_mc_action_sheet untuk Hurt (R1), KO (R2), Sleep (R3), Fishing (R4).',
      '- Saat menikah & hamil: ganti sprite ke varian pregnant walk 4×4, beri perubahan fisik & pembatasan gerak halus, lalu kelola fase bayi (cradle props) → balita → anak besar dengan pewarisan sifat berbasis riwayat dialog.',
    ].join('\n'),
  },
  {
    id: 'ambient-life',
    tag: '04 · Kehidupan Desa',
    title: 'Anak NPC Berlarian & Animasi Gosip Warga',
    summary:
      'Gunakan pola hidup desa agar alun-alun dan jalur pemukiman terasa ramai secara alami tanpa mengganggu NPC quest.',
    rules: [
      '4 anak desa non-interaktif (kid_bimo, kid_nina, kid_raka, kid_sari) memakai 4 sprite berbeda termasuk p1_villager_child_boy_blue & p1_villager_child_girl_yellow.',
      'Atur anak berlarian dalam rute tertutup (loop: true), kecepatan ±2.95–3.15 tile/dtk, skala 0.76–0.78×, animasi lari cepat (~9.5 fps), pantulan hop vertikal, dan kepulan debu kecil di tumit. Jangan beri label nama atau interaksi.',
      '3 kelompok gosip warga (gossip_plaza_north, gossip_market_road, gossip_south_lane) saling berhadapan menghadap titik tengah kelompok menggunakan NPC ambient (market_woman, grandma, herbalist, elder_man, merchant, farmer_man, lumberjack).',
      'Saat bergiliran berbicara: gerakkan pembicara sedikit condong ke tengah + bobbing halus, tampilkan gelembung teks gosip singkat atau titik bisik (•••) bergantian, serta ikon reaksi kecil (! / ♪) di atas pendengar.',
    ],
    copyText: [
      'AMBIENT LIFE DESA:',
      '- Anak NPC non-interaktif (4 sprite berbeda): lari melingkar (loop: true, 9.5 fps, hop bounce, debu tumit, skala 0.76–0.78x, tanpa label nama/interaksi).',
      '- Gosip Warga (3 kelompok saling berhadapan): bergantian bicara dengan lean ke tengah, bubble teks gosip / titik bisik animasi (•••), dan ikon reaksi (! / ♪).',
    ].join('\n'),
  },
  {
    id: 'combat-vfx-boss',
    tag: '05 · Action Combat',
    title: 'Pertarungan Real-Time, Grimoire, 6 Elemen VFX & Boss',
    summary:
      'Kombinasikan animasi combat, grimoire melayang, 6 elemen sihir, dan telegraph boss agar combat terasa unik dan responsif.',
    rules: [
      'Gunakan Grimoire Spellbook Sheet (additive #000000) yang melayang mengikuti MC saat mode tempur dan memicu cast/chant/ultimate.',
      'Pakai 6 elemen VFX bersih (#000000 additive): Fire v3 (Phoenix), Water, Wind v3, Earth, Light, dan Dark — plus Weather VFX & partikel lingkungan.',
      'Musuh: gunakan 14 tipe monster termasuk biome monsters (Desert Scorpion, Frost Golem, Bog Toad) dan 3 Boss (Vharnox naga merah purba, Old Mossback, Lich Queen) lengkap dengan telegraph serangan sebelum hit.',
      'Aturan Safe Zone: MONSTER DILARANG spawn di dalam radius desa agar penduduk tetap aman. Di luar desa (Hutan, Gurun, Salju, Dungeon), spawn acak sesuai biome & level.',
    ],
    copyText: [
      'COMBAT, VFX & SAFE VILLAGE:',
      '- Real-time action combat memakai grimoire melayang, combat sheet MC & companion, plus 6 elemen VFX (Fire v3, Water, Wind v3, Earth, Light, Dark) dengan additive blend #000000.',
      '- Gunakan 14 monster & 3 boss termasuk Naga Merah Purba Vharnox (dengan serangan ber-telegraph).',
      '- Safe Village Rule: 0 monster spawn di dalam batas desa. Spawn acak hanya di biome liar & dungeon.',
    ].join('\n'),
  },
  {
    id: 'world-terrain',
    tag: '06 · Open World & Terrain',
    title: 'World Generation Seamless, Biome & Template Desa',
    summary:
      'Bangun dunia terbuka tanpa batas waktu/kunci dengan autotile seamless dan tata letak desa alami dari 3 preset yang tersedia.',
    rules: [
      'Gunakan 3 preset desa di villageLayout.ts sebagai referensi koordinat (valley, radial, canal) lengkap dengan grid 64×44 dan ekspor JSON untuk Godot/Engine.',
      'Pakai autotile seamless untuk Meadow, Forest, Desert, Snow, Dungeon, Crystal Grove, dan Pantai Tropis — blend tepi biome dengan transisi tanah/rumput/tebing yang halus tanpa garis kotak patah.',
      'Ukuran bangunan harus natural terhadap jalan & NPC: arahkan pintu menghadap jalur jalan batu/flagstone dan pakai p1_east_gate_ew.png di jalan Timur–Barat (y=21..24) agar gerbang berdiri tegak melintasi jalan.',
      'Tambahkan sistem waktu (pagi/siang/sore/malam dengan bayangan proyeksi sesuai arah matahari & cahaya lentera malam) serta cuaca dinamis (cerah, hujan, badai, salju) sesuai musim (Spring/Summer/Autumn/Winter).',
    ],
    copyText: [
      'OPEN WORLD, BIOME & TEMPLATE DESA:',
      '- Gunakan template koordinat dari villageLayout.ts (valley, radial, canal) — bebas diekspor sebagai JSON.',
      '- Dunia open world prosedural tanpa batas waktu/area terkunci; buat struktur sesuai aset yang tersedia.',
      '- Gunakan autotile seamless antar biome (Forest, Desert, Snow, Dungeon, Meadow, Pantai) tanpa patahan grid keras.',
      '- Gerbang Timur wajib memakai p1_east_gate_ew.png (tegak melintasi jalan Timur–Barat).',
      '- Terapkan siklus siang–malam realistis (bayangan dinamis + glow lentera/jendela) & cuaca dinamis 4 musim.',
    ].join('\n'),
  },
  {
    id: 'interiors-economy',
    tag: '07 · Interior 2.5D & Ekonomi',
    title: '17 Template Interior, Barrier 2.5D, Crafting & Upgrade Rumah',
    summary:
      'Setiap bangunan utama memiliki interior unik yang dapat dimasuki dengan depth-sorting 2.5D, pintu tembus transparan, dan simulasi rumah.',
    rules: [
      'Gunakan 17 template interior (MC House S1/S2/S3, Rowan, Kael, Fiora, Guild Hall, Blacksmith, Bakery, Tavern-Inn, Apothecary, Magic Academy, Cathedral, Town Hall, General Store, Dark Tower, Greenhouse).',
      'Terapkan logika 2.5D (Y-sort + occluder): karakter dapat berjalan di belakang meja/kursi/tiang dengan bagian atas prop menutupi karakter secara alami, dan pintu dapat dilewati dua arah dengan efek translucent saat dilewati.',
      'Rumah MC bertingkat (S1 → S2 → S3): semakin tinggi level upgrade, semakin luas ruangan yang dapat diisi perabotan (kamar tidur, dapur, ruang tamu, sudut bayi) melalui sistem ekonomi & toko.',
      'Sediakan inventory, pengumpulan material alam, crafting senjata/armor, memasak bersama pasangan, merawat anak harian, dan Quest Board desa dengan hadiah gold/item/reputasi.',
    ],
    copyText: [
      'INTERIOR 2.5D, EKONOMI, CRAFTING & QUEST:',
      '- Gunakan 17 template interior + konfigurasi barrier/occluder dari interiorLayout.ts.',
      '- Terapkan depth-sort 2.5D, barrier rapat sesuai bentuk furniture, dan pintu tembus dua arah dengan efek translucent saat dilewati.',
      '- Upgrade rumah MC (S1 → S2 → S3) memperluas ruangan; dukung pembelian perabotan, memasak, dan perawatan anak harian.',
      '- Integrasikan Inventory, Gathering, Crafting senjata/armor, dan Quest Board desa.',
    ].join('\n'),
  },
  {
    id: 'audio-sfx',
    tag: '08 · Audio & Musik',
    title: 'BGM, Ambience & SFX (Termasuk Audio Pintu Kustom)',
    summary:
      'Gunakan 79 file audio yang dikelompokkan dalam 11 folder kategori plus 7 synth loop Web Audio sebagai pengiring dinamis.',
    rules: [
      'BGM & Ambience: crossfade BGM desa (BGM_Music) dengan ambience cuaca/malam (Ambience) secara halus saat berpindah biome atau waktu.',
      'Interaksi Pintu Interior: WAJIB pakai audio kustom unggahan user — /assets/aistudio/door_open_31c937f0.mp3 (saat masuk, vol ±0.28) dan /assets/aistudio/door_close_1f9af8d1.mp3 (saat keluar, vol ±0.25).',
      'Combat & Magic: padukan 10_Battle_SFX, 8_Atk_Magic_SFX, 8_Buffs_Heals_SFX, dan Light_Dark_Magic_SFX dengan frame hit VFX.',
      'UI, Gerak & Dialog: gunakan 10_UI_Menu_SFX, 12_Player_Movement_SFX (langkah sesuai permukaan), Dialogue_SFX (blip suara teks VN), Fanfare_SFX (level up / quest selesai), dan Farming_World_SFX.',
    ],
    copyText: [
      'PANDUAN AUDIO & SFX:',
      '- BGM & Ambience: crossfade sesuai biome, waktu, dan cuaca (BGM_Music + Ambience).',
      '- SFX Pintu Kustom: buka=/assets/aistudio/door_open_31c937f0.mp3 (vol 0.28), tutup=/assets/aistudio/door_close_1f9af8d1.mp3 (vol 0.25).',
      '- Combat/Sihir: sinkronkan 10_Battle_SFX, 8_Atk_Magic_SFX, 8_Buffs_Heals_SFX, Light_Dark_Magic_SFX dengan timing animasi VFX.',
      '- UI/Dialog/Dunia: pakai 10_UI_Menu_SFX, 12_Player_Movement_SFX, Dialogue_SFX, Fanfare_SFX, Farming_World_SFX.',
    ].join('\n'),
  },
  {
    id: 'story-ui-title',
    tag: '09 · Story, VN UI & Title Screen',
    title: 'Alur Cerita Visual Novel, Title Screen & Bundled Fonts',
    summary:
      'Gunakan gaya Visual Novel untuk Main Story & Side Story dengan referensi posisi UI Title Screen dan font pixel bawaan.',
    rules: [
      'Main Story: pengelana hilang ingatan menyelamatkan desa dari naga merah purba Vharnox yang bangun dari tidur panjang. Side Story: tiap NPC punya cabang dialog unik yang memengaruhi ending & sifat anak.',
      'Saat cutscene/dialog Main Story atau Side Story aktif, beralih ke UI Visual Novel menggunakan 9 modular UI kit, potret karakter ekspresi terpisah (berubah dinamis mengikuti emosi dialog), dan Story CGs (termasuk 10/10 Wedding CG & Family CG sesuai gender MC).',
      'Title Screen: atur posisi logo, tombol Play/Continue/Options, dan komposisi background parallax mengikuti referensi visual pada TitleParallaxPreview + static v3 title background.',
      'Tipografi: gunakan SIL OFL pixel font (.ttf) yang sudah dibundel di folder fonts/ agar teks UI tetap tajam dan selaras pixel art.',
    ],
    copyText: [
      'STORY VISUAL NOVEL, TITLE SCREEN & FONT:',
      '- Main Story: pengelana hilang ingatan melawan naga merah purba Vharnox. Side Story: tiap NPC bercabang dan memengaruhi ending.',
      '- Tampilkan dialog cerita dalam UI Visual Novel dengan potret ekspresi terpisah yang berganti dinamis + Story/Wedding/Family CG sesuai gender MC.',
      '- Posisi UI Title Screen mengikuti referensi TitleParallaxPreview dan gunakan bundled pixel fonts (.ttf di folder fonts/).',
    ].join('\n'),
  },
];

export const MASTER_GAME_PROMPT_ID = `Buatkan aku sebuah game RPG Adventure Open World bergrafis pixel art 16-bit HD-2D yang konsisten (genre: Action, Adventure, Romance, Life-Sim) menggunakan HANYA seluruh asset yang sudah disediakan di paket "RPG Asset Studio" (gambar, template desa, template interior 2.5D, font pixel, BGM, ambience, dan SFX).

=== 1. ATURAN ASSET, PEMBERSIHAN BACKGROUND & KONSISTENSI PIXEL ART ===
- JANGAN menggunakan aset di luar aset yang diberikan. Jika memang ada aset yang kurang, generate terlebih dahulu dengan gaya pixel art 16-bit HD-2D (top-down 3/4 oblique, outline gelap tegas, shading hangat seragam) dan background solid #FF00FF / #000000 sebelum dipakai.
- Pastikan seluruh rendering menggunakan nearest-neighbor filtering (no blur / pixelated crisp-edges) agar konsisten 100% dengan konsep pixel art.
- Pembersihan background WAJIB sangat rapi & seamless sebelum membuat animasi:
  • Hapus background magenta (#FF00FF) dengan chroma-key + despill anti-halo agar tidak ada sisa ungu sama sekali di tepi sprite, prop, atau portrait.
  • Untuk Grimoire & 6 elemen VFX berlatar hitam (#000000), gunakan additive / screen blending.
  • Untuk aset RGBA transparan (seperti p1_east_gate_ew.png dan mc_walk_clean.png), gunakan alpha asli.
- Ukuran bangunan, pintu, meja, kursi, dan karakter harus natural & proporsional (dewasa 1.0x, anak-anak ±0.76–0.78x). Gerbang Timur harus memakai p1_east_gate_ew.png (tegak melintasi jalan Timur–Barat).

=== 2. DUNIA OPEN WORLD, BIOME, CUACA & KEHIDUPAN DESA ===
- Di awal game pemain ditempatkan di desa aman (gunakan koordinat preset villageLayout.ts: valley / radial / canal). Area desa adalah SAFE ZONE — tidak ada monster yang spawn di dalam desa.
- Dunia bersifat open world prosedural (world generation) tanpa batasan waktu atau area terkunci: pemain bebas menjelajahi berbagai biome (Meadow, Enchanted Forest, Desert, Snow/Tundra, Swamp, Crystal Grove, Tropical Beach, Dungeon & Dark Tower) dengan beberapa struktur yang muncul secara prosedural sesuai aset yang tersedia.
- Buat transisi terrain dan autotile antar biome se-seamless mungkin tanpa garis kotak patah.
- Terapkan siklus siang–malam realistis (arah bayangan dinamis + cahaya jendela/lentera di malam hari) serta cuaca dinamis 4 musim (cerah, hujan, badai, salju).
- Kehidupan desa ambient:
  • Tambahkan minimal 4 anak NPC non-interaktif yang berlarian saling kejar dalam loop mulus (pakai sprite anak desa berbeda termasuk p1_villager_child_boy_blue & p1_villager_child_girl_yellow, tanpa label nama/interaksi, pantulan lari cepat + debu tumit).
  • Tambahkan animasi kelompok NPC warga yang sedang bergosip (saling berhadapan, lean/bobbing saat giliran bicara, gelembung obrolan singkat & titik bisik •••, serta ikon reaksi ! / ♪).

=== 3. INTERIOR 2.5D, EKONOMI, CRAFTING, INVENTORY & QUEST ===
- Gunakan 17 template interior yang tersedia (Rumah MC S1/S2/S3, rumah NPC Rowan/Kael/Fiora, Guild Hall, Blacksmith, Bakery, Tavern-Inn, Apothecary, Magic Academy, Cathedral, Town Hall, General Store, Dark Tower, Greenhouse).
- Terapkan logika 2.5D (Y-sort, barrier rapat mengikuti bentuk furniture, occluder di atas kepala karakter, dan pintu bisa ditembus dari segala arah dengan efek translucent saat dilewati).
- Rumah MC dapat ditingkatkan (S1 → S2 → S3): semakin besar upgrade, semakin luas ruangannya (kamar tidur, dapur, ruang tamu interaktif, sudut bayi). Tambahkan sistem ekonomi untuk membeli perabotan baru.
- Sediakan sistem inventory, pengumpulan material alam, crafting senjata & armor dari material alam, fitur memasak, aktivitas memancing (pakai p1_mc_action_sheet), serta Quest Board & quest NPC dengan hadiah menarik.

=== 4. CERITA, DUAL MC, ROMANSA, KEHAMILAN & KELUARGA ===
- Main Story sinematik & mendalam: seorang pengelana yang kehilangan ingatannya dan harus menyelamatkan desanya dari Naga Merah Purba (Vharnox) yang terbangun dari tidur panjangnya.
- Side Story: banyak NPC desa dapat diajak berinteraksi dengan cerita sampingan unik dan pilihan dialog yang memengaruhi akhir cerita.
- UI Main Story & Side Story WAJIB bergaya Visual Novel dengan pilihan dialog bercabang dan ilustrasi potret karakter yang berubah dinamis (gunakan potret ekspresi yang sudah TERPISAH satu file per ekspresi: neutral, happy, blush, angry, sad — termasuk Aldric, Clara, Mika, dan Anak). Sertakan juga Story CG, Wedding CG, dan Family CG sesuai gender MC.
- Dual MC & Simulasi Keluarga mendalam:
  • MC Cewek: bisa mendekati, pacaran, dan menikahi karakter cowok desa hingga hamil (perubahan fisik menggunakan sprite pregnant walk 4×4 + pembatasan gerak/stamina ringan) dan melahirkan anak.
  • MC Cowok: bisa mendekati, pacaran, dan menikahi karakter cewek desa hingga NPC pasangan hamil (sprite pregnant walk 4×4) dan melahirkan anak.
  • Kelola perawatan anak harian (baby cradle props → balita → anak besar) & memasak bersama pasangan. Sifat dan respons anak diwariskan berdasarkan pilihan dialog kedua orang tua.

=== 5. PERTARUNGAN REAL-TIME, GRIMOIRE, VFX & DUNGEON ===
- Sistem pertarungan action real-time yang unik dengan memaksimalkan seluruh aset yang ada: Grimoire Spellbook melayang (additive #000000), combat sheet MC & companion, 6 elemen sihir VFX bersih (Fire v3 Phoenix, Water, Wind v3, Earth, Light, Dark), serta p1_mc_action_sheet (Hurt/KO/Sleep/Fishing).
- Eksplorasi dungeon menantang dengan spawn monster acak (14 monster sesuai biome) dan 3 Boss (termasuk Naga Merah Purba Vharnox) dengan telegraph serangan yang jelas.

=== 6. TITLE SCREEN, UI & AUDIO ===
- Atur posisi logo, tombol menu, dan layer parallax di Title Screen mengikuti gambar referensi / TitleParallaxPreview yang sudah disediakan.
- Gunakan 9 modular UI kit dan bundel pixel font SIL OFL (.ttf) agar tipografi menyatu dengan gaya pixel art.
- Gunakan seluruh 79 file audio secara tepat:
  • Crossfade BGM_Music dan Ambience berdasarkan biome, cuaca, dan waktu.
  • Untuk suara pintu masuk/keluar ruangan WAJIB gunakan audio unggahan kustom: door_open_31c937f0.mp3 (buka, volume ±28%) dan door_close_1f9af8d1.mp3 (tutup, volume ±25%).
  • Sinkronkan 10_Battle_SFX, 8_Atk_Magic_SFX, 8_Buffs_Heals_SFX, Light_Dark_Magic_SFX dengan animasi combat/VFX; gunakan 10_UI_Menu_SFX, 12_Player_Movement_SFX, Dialogue_SFX, Fanfare_SFX, dan Farming_World_SFX sesuai event game.

Mulai dengan menyusun arsitektur proyek, pembersih aset & manifest otomatis, lalu implementasikan fitur secara bertahap dan teruji hingga dapat dimainkan sepenuhnya.`;

export function buildAiGuideMarkdown(): string {
  const s = getAiGuideStats();
  const lines: string[] = [
    '# RPG Asset Studio — Panduan Integrasi AI (Claude & Gemini)',
    '',
    'Dokumen ini dibuat otomatis dari inventaris nyata proyek **RPG Asset Studio** agar Claude maupun Gemini memahami cara memakai seluruh aset dengan benar, rapi, dan 100% konsisten bergaya **pixel art 16-bit HD-2D**.',
    '',
    '## Ringkasan Inventaris Aktif',
    `- **Sprite Sheets Aktif:** ${s.activeSprites} (total ${s.totalSprites})`,
    `  - Characters & Portraits: ${s.characters} file (termasuk potret ekspresi terpisah Aldric, Clara, Anak, Mika, 9 romance NPC, Dual MC, 8/8 pregnant walks, MC action sheet 4×4, & 4 anak desa)`,
    `  - VFX & Magic: ${s.vfx} file (Grimoire + 6 elemen bersih + cuaca + telegraph boss)`,
    `  - Monsters & Bosses: ${s.monsters} file (14 tipe monster & 3 boss termasuk Naga Merah Purba Vharnox)`,
    `  - World, Buildings & Interiors: ${s.world} file (${s.interiorTemplates} template interior unik, 3 preset desa \`valley\`/\`radial\`/\`canal\`, gerbang Timur–Barat \`p1_east_gate_ew.png\`)`,
    `  - UI Kits: ${s.ui} file (9 modular UI kit)`,
    `  - Title Screen & Parallax: ${s.title} file (termasuk referensi TitleParallaxPreview & v3 static bg)`,
    `- **Audio Pack:** ${s.audioTotal} file dalam 11 kategori (BGM, Ambience, Combat, Magic, Buff/Heal, Light/Dark, UI, Movement, Dialogue blips, Fanfare, Farming/World + custom door open/close MP3)`,
    `- **Bundled Pixel Fonts:** ${s.fontsTotal} file SIL OFL TrueType (.ttf)`,
    '',
    '## Mapping Audio Penting',
    '- **Pintu Buka (Masuk Interior):** `/assets/aistudio/door_open_31c937f0.mp3` (volume disarankan `0.28`)',
    '- **Pintu Tutup (Keluar Interior):** `/assets/aistudio/door_close_1f9af8d1.mp3` (volume disarankan `0.25`)',
    '- **BGM & Ambience:** Crossfade `BGM_Music/*` dan `Ambience/*` mengikuti biome, waktu siang/malam, dan cuaca.',
    '- **Combat & Magic:** `10_Battle_SFX/*`, `8_Atk_Magic_SFX/*`, `8_Buffs_Heals_SFX/*`, `Light_Dark_Magic_SFX/*`.',
    '- **UI, Langkah, Dialog & Dunia:** `10_UI_Menu_SFX/*`, `12_Player_Movement_SFX/*`, `Dialogue_SFX/*`, `Fanfare_SFX/*`, `Farming_World_SFX/*`.',
    '',
    '## Daftar 17 Template Interior (2.5D)',
    '- Rumah MC: `p1-room-template-player-house-s1`, `p1-room-template-player-house` (S2), `p1-room-template-player-house-s3`',
    '- Rumah NPC: `p1-room-template-house-rowan`, `p1-room-template-house-kael`, `p1-room-template-house-fiora`',
    '- Bangunan Desa & Landmark: `guild-hall`, `blacksmith`, `bakery`, `tavern-inn`, `apothecary`, `magic-academy`, `cathedral`, `town-hall`, `general-store`, `dark-tower`, `greenhouse`',
    '',
  ];

  for (const card of AI_GUIDE_CARDS) {
    lines.push(`## ${card.tag} — ${card.title}`);
    lines.push(card.summary);
    lines.push('');
    for (const rule of card.rules) {
      lines.push(`- ${rule}`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('## Prompt Master Pembuatan Game (Siap Salin ke Claude / Gemini)');
  lines.push('');
  lines.push('```text');
  lines.push(MASTER_GAME_PROMPT_ID);
  lines.push('```');
  lines.push('');
  return lines.join('\n');
}

export const AI_TARGET_TIPS = [
  {
    model: 'Claude (Projects / Claude Code / Artifacts)',
    badge: 'Workflow Disarankan',
    steps: [
      'Unduh paket ZIP ("Download All ZIP") dari Asset Studio; di dalamnya otomatis sudah ada `prompts/AI_INTEGRATION_GUIDE.md` dan `prompts/MASTER_GAME_PROMPT.txt`.',
      'Masukkan `AI_INTEGRATION_GUIDE.md` (dan `villageLayout.ts` / `interiorLayout.ts`) sebagai Context / Project Knowledge atau `CLAUDE.md`.',
      'Tempel **Prompt Master Game** pada pesan pertama, lalu minta Claude membangun per modul: (1) Asset Loader & Keying Cleaner → (2) World & Village Safe Zone → (3) Interior 2.5D & Door SFX → (4) Combat Grimoire & VFX → (5) Visual Novel Story, Romance, Kehamilan & Keluarga.',
    ],
  },
  {
    model: 'Gemini (Google AI Studio / Build / Canvas)',
    badge: 'Workflow Disarankan',
    steps: [
      'Tempel isi `AI_INTEGRATION_GUIDE.md` ke kolom **System Instructions** agar Gemini terus mengunci gaya pixel art 16-bit, aturan `#FF00FF`/`#000000`, serta path audio pintu kustom di setiap giliran.',
      'Unggah ZIP aset / referensikan folder lokal `sprites/`, `audio/`, `fonts/` dan lampirkan screenshot `TitleParallaxPreview` sebagai referensi posisi UI Title Screen.',
      'Gunakan **Prompt Master Game** sebagai prompt pembuka dan ingatkan secara berkala: *"Gunakan hanya aset dari manifest, aktifkan nearest-neighbor, dan pastikan tidak ada sisa halo ungu."*',
    ],
  },
];
