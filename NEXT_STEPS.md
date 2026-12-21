# Aetheria: Demo Version — Next Steps & Image Generation Handoff

Dokumen ringkas ini dipakai untuk melanjutkan **RPG Asset Studio** setelah di-push ke GitHub.

## Yang Sudah Selesai
- **44/44 Potret Native 3:4 (Opsi A)** — 11 karakter × 4 ekspresi (`happy`, `blush`, `angry`, `sad`).
- **11/11 Walk Sheet 4×4 Fixed + Keluarga** — MC Female/Male PNG, **MC Female Hamil 4×4**, **Player Child/Toddler 4×4**, **Buaian Bayi & Nursery Props 2×2** (`p1_baby_cradle_props`), 9 NPC romansa/kota.
- **9/9 Companion Combat/Cast 4×4** — seluruh 9 companion sudah tersedia.
- **12/12 Penduduk Desa (Non-Interactable)** — Grandpa, Grandma, Farmer, Market Woman, Town Guard, Child Boy, **Young Girl, Baker Woman** *(salin R4C4 → R4C2)*, **Fisherman, Lumberjack, Herbalist, Traveling Merchant** (tanpa potret).
- **Landmark, Desa, Farmstead & Ground Tiles** — Academy, Dungeon Gate, Dragon Lair, Guild, Cathedral, Dark Tower, Greenhouse, **Portal Batu & Pos Penjaga** (`p1_landmark_portal_guardpost`), Town Hall, Plaza Fountain, Gerbang Desa & Jembatan (`p1_village_gate_bridges`), Barn Day/Night, Chicken Coop Day/Night (`p1_farm_coop_dn`), Farm Animals, 4-Season Crops, Farm Tools Icons, MC Tool Sheets, **Farmland Seamless Soil 2×2**, **Crystal Grove Flat Ground 2×2**, **Biome Transitions 3×1**, dan **16 Wilderness Interactive Props 4×4**.
- **6/6 VFX Elemen Bebas Teks** — `Dark`, `Fire`, `Water v3` (siluet baris 6 bersih!), `Wind`, `Earth v3` (baris 8 bersih), dan `Light v3` (bebas teks) + `Boss Vharnox Danger Telegraphs` + Grimoire, Enemy Attacks, Particles.
- **Monster & Props Dungeon** — 7 monster dasar + **Biome Monsters Pack (Sand Scorpion, Frost Golem, Bog Mire Toad)** (`p1_biome_monsters_pack`) + Boss Vharnox + **Props Dungeon 4×4** (`p1_dungeon_props_sheet`).
- **Audio** — 1 BGM Desa Loop (MP3) + 48 SFX WAV.
- **Animation Preview Studio** — 25 walk cycles (`All 4 Dirs` & `Flip H`), 10 sheet VFX (`Download Alpha PNG`), dan 9 monster/boss (`Auto Bounds`).

## 1. Status Image Generation
- [x] **Light VFX Clean (tanpa teks)** — selesai (`p1_light_vfx_clean`).
- [x] **Earth VFX Row 8 Fix** — selesai (`p1_earth_vfx_fixed`).
- [x] **Water VFX Row 6 Polish** — selesai (`p1_water_vfx_polished`); siluet kecil terhapus bersih.
- [x] **Kandang Ayam Flat-Front 3/4 Oblique** — selesai (`p1_farm_coop_dn`). *(Ditolak QA: percobaan compact isometrik dihapus).*
- [x] **Props Dungeon & Boss Telegraph** — selesai (`p1_dungeon_props_sheet` & `p1_boss_telegraph_vfx`).
- [x] **Gerbang Desa & Jembatan Kayu/Batu** — selesai (`p1_village_gate_bridges`).
- [x] **Ground Tiles & Props Alam Liar** — selesai (`p1_farmland_dirt_seamless`, `p1_crystal_grove_flat_ground`, `p1_biome_transitions_autotile`, `p1_wild_props_sheet`).
- [x] **Sprite MC Hamil, Toddler 4×4 & Buaian Bayi 2×2** — selesai (`p1_mc_female_pregnant_walk_4x4`, `p1_child_toddler_walk_4x4`, `p1_baby_cradle_props`).
- [x] **Portal Rune, Pos Penjaga & Monster Biome** — selesai (`p1_landmark_portal_guardpost`, `p1_biome_monsters_pack`).
- [x] **Paket 5 Gameplay Lengkap** — selesai: **Fire VFX v3** (straight dragon beam, hex barrier, phoenix ult), **Crafting Materials, Weapons & Armor Icons** *(6×6; gunakan baris 1, 2, 3 & 5)*, **Cooking Ingredients, Dishes & Gifts 4×4**, **Living Room / Bedroom / Kitchen / Forge Furniture 4×4**, **UI Panels (Forge, Cooking, Quest Board, Shop)**, dan **Story CG #1: Awakening of Vharnox**.
- [x] **Paket 6 Romance, Biomes & Story** — selesai: **Elara Pregnant Walk 4×4**, **Mira Pregnant Walk 4×4**, **Biome Monsters Pack 2** (Magma Hound, Crystal Sentinel, Coral Crab, Mossy Rune Golem), **Story CG #2: Awakening Without Memories**, **Story CG #3: Village Wedding at the Gazebo**, dan **Dynamic Weather & Sky VFX 6×6**.
- [x] **Paket 7 Complete Family & Bosses** — selesai: **7/7 Walk Sheet Hamil** lengkap (**Sera, Rhea, Lyra** *(Row 2 fixed 16/16!)*, **Fiora**), serta **3/3 Boss Utama** lengkap (**Old Mossback** & **The Lich Queen** 4×4).
- [x] **Paket 8 Story CGs, Family & Seasons** — selesai: **Child Portrait (Toddler/Kid)**, **Older Child Walk 4×4** *(flip R3C1)*, **Story CG #4: Final Battle vs Vharnox**, **Story CG #5: Newborn Family Scene**, **Story CG #6: Village Lantern Festival**, dan **4-Season Village Trees & Decor 4×4**.
- [x] **Paket 9 Rotatable Props, Dual-MC CGs & Wedding** — selesai: **Rotatable Furniture Set 1 (4×4 F/R/B/L)** (`p1_rotatable_furniture_set1`), **16 Extra Decor Props Variety 4×4** (`p1_extra_decor_props_variety`), **Dual-MC Story CG #1 (Male MC)**, **#2 (Female MC)**, **#4 (Male MC)**, dan **Wedding CG: Female MC × Kael** (`p1_wedding_cg_fmc_kael`).
- [x] **Paket 10 Wedding CGs (Batch 2)** — selesai: **FMC × Male NPCs 3/3 lengkap** (**Darius, Rowan**) + **MMC × Female NPCs 4/6** (**Mira, Elara, Sera, Rhea**).
- [x] **Paket 11 Weddings (9/9), Rotatable Props & Quest Board UI** — selesai: **MMC × Lyra & Fiora** (**9/9 Wedding CGs lengkap!**), **Rotatable Furniture Set 2** (bed, wardrobe, table, stove), **Rotatable Outdoor Decor** (bench, signpost, planter, mailbox), **Rotatable Workshop Stations** (forge, cauldron, workbench, desk), **16 Extra Decor Props v2** (total 48 dekorasi!), serta komponen **Village Quest Board UI** interaktif (`src/components/QuestBoard.tsx`).
- [x] **Paket 12 Wedding-Night CGs PG-13 (9/9 Lengkap!)** — selesai: **FMC × Kael, Darius, Rowan (3/3)** dan **MMC × Mira, Elara, Sera, Rhea, Lyra, Fiora (6/6)**; suasana kamar pengantin bercahaya lilin, berpakaian malam sopan, romantis tanpa unsur eksplisit.
- [ ] *(Opsional)* **Wind VFX Row 8 Polish** — percobaan edit masih menyisakan tile awan gelap (dihapus); `p1_wind_magic_vfx_clean` tetap aktif.
- [ ] *(Opsional)* Pos penjaga flat-front, parallax `L1/L3/L5`, ekspresi potret anak, dan 21+ NPC tambahan menuju target 30 NPC.

## 2. Aturan Wajib Saat Generate Ulang
1. Maksimal **6 `generate_image`** per prompt.
2. Jangan overwrite asset asli — tambahkan versi baru ke `src/data/assets.ts` dan pindahkan ID lama ke `LEGACY_SPRITE_IDS`.
3. Selalu pasang template bersih (tanpa teks & tanpa garis grid) sebagai `ImagePaths[0]`:
   - VFX 8×8: `src/assets/images/p1_dark_magic_vfx_fixed_1797735358440.jpg`
   - Walk 4×4: `src/assets/images/p1_mc_female_walk_4x4_clean.png`
   - Combat 4×4: `src/assets/images/p1_companion_elara_cast_1797756590083.jpg`
   - Bangunan 3/4 oblique: `src/assets/images/p1_farm_barn_day_night_1797757202221.jpg`
4. Warna latar: `#FF00FF` (karakter/monster/bangunan), `#000000` murni (VFX additive).
5. Lakukan QA visual tiap hasil; hapus gambar yang bocor teks, garis grid, atau perspektif miring sebelum didaftarkan.

## 3. Audio, Alpha PNG & Lanjutan Godot 4
- [ ] Konversi seluruh sheet VFX hitam ke PNG transparan menggunakan tombol **Download Alpha PNG** di **Animation Preview Studio**.
- [ ] Tambah BGM Title, Dungeon, dan Boss; ambience alam; dialog blip; serta SFX khusus elemen **Light** dan **Dark**.
- [ ] Buat UI tombol `?`, kartu topik, dan input dialog **LLM**.
- [ ] Pakai sprite Day + shader tint malam untuk rumah **Elara**, **Mira**, dan **Fiora**.
- [ ] Catatan minor: **Child/Toddler** walk baris 3 kol 1 (mirror dari R2C1), **Lyra** walk (mirror baris 3 → 2 bila perlu), **Fiora** combat baris 2 kol 2–3, **Farmer** walk baris 4 kol 1, **Guard** walk baris 2 (tombak).
