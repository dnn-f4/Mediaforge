# Paket Prompt Perbaikan — PAKET 1 (Vertical Slice) (`Prompt R`)

Dokumen ini disusun berdasarkan `audit/REPORT_TERPADU.md` dengan keputusan pengguna yang sudah dikunci:
- **Nama game**: **`Aetheria: Demo Version`**
- **Skala karakter**: Disesuaikan agar rasio pintu rumah ideal (`1.2–1.6×` tinggi karakter) — direkomendasikan base display MC `36–40 px` (atau `player_house` `~2.0×` raw relatif ke MC `60 px`).
- **Perspektif dunia**: **100% 3/4 Oblique Ortografik (gaya Stardew Valley)**.

---

## 1. Status Aset Paket 1 yang Sudah Di-Generate & Hasil QA

| ID | File Hasil (`src/assets/images/`) | Tujuan | QA | Catatan Tindak Lanjut |
|---|---|---|---|---|
| `P1-06` | `p1_logo_aetheria_demo_1797735356994.jpg` | Logo Layar Judul | **LOLOS (10/10)** | Ejaan `"Aetheria"` & `"Demo Version"` akurat, latar magenta rata, siap key. |
| `P1-03` | `p1_dark_magic_vfx_fixed_1797735358440.jpg` | VFX Dark (fix F-01) | **LOLOS (9.8/10)** | Latar `#000000` murni, tanpa label teks, tanpa kotak abu, Area & Ult multi-frame! |
| `P1-05` | `p1_interior_house_shop_1797735362689.jpg` | Interior Rumah + Toko | **LOLOS (9.5/10)** | Perspektif 3/4 oblique pas, tile + furnitur lengkap, tanpa grid/teks. |
| `P1-02` | `p1_mc_female_walk_4x4_1797735358317.jpg` | MC Female Walk `4×4` | **LOLOS dgn Catatan (9.0/10)** | Baris 1 (depan), 3 (kanan), 4 (belakang) sempurna. Baris 2 (kiri) col 3 agak 3/4 → **mirror Baris 3 → Baris 2** saat slicing! |
| `P1-04` | `p1_light_magic_vfx_fixed_1797735360178.jpg` | VFX Light (fix F-03) | **LOLOS dgn Catatan (7.5/10)** | Seluruh 8 baris sudah terpisah rapi (Pillar & Aura punya baris sendiri!). **Potong pita teks putih** di atas tiap baris saat slicing. |
| `P1-01` | `p1_village_shops_oblique_1797735356851.jpg` | 4 Toko Desa Oblique | **GAGAL QA (4.0/10)** | Referensi lama menyebabkan baris atas tetap **isometrik 30°** dan baris bawah mengulang `player_house` malam. **Gunakan prompt `P1-01b` di bawah!** |

---

## 2. Prompt Siap Tempel untuk Sisa PAKET 1

### `P1-01b` — 4 Toko Desa 3/4 Oblique Ortografik (PERBAIKAN WAJIB)
- **Tujuan**: Membuka desa vertical slice selaras perspektif dengan `player_house` & tileset.
- **Referensi yang DIUNGGAH**: **`building_player_house_sheet_1797716089036.jpg` SAJA** (**JANGAN** unggah `building_village_shops_sheet` lama agar model tidak menyalin sudut isometrik!).
- **Jumlah gambar**: 1 sheet (16:9, 4 kolom × 2 baris).
- **Kriteria lolos QA**: Semua atap & dinding depan **lurus horizontal (0° kemiringan diagonal)**, 4 toko berbeda di baris atas & bawah, jendela menyala di baris bawah, tanpa bayangan ungu.

```text
Detailed HD-2D pixel art sprite sheet showing 4 DIFFERENT cozy fantasy village shop buildings drawn in STRICT FLAT-FRONT 3/4 OBLIQUE ORTHOGRAPHIC perspective matching the exact horizontal straight-on camera angle, flat rectangular front wall, and flat horizontal roof eave of the reference player house (Stardew Valley style — ABSOLUTELY NO angled 30-degree isometric view, NO corner diamond perspective, NO turned sides). Arranged in a clean 4 columns by 2 rows layout on a completely uniform flat pure magenta (#FF00FF) background with NO grid lines, NO borders, NO text labels, and NO purple drop shadows. Top row (Daytime Front Views, straight-on): Column 1 Bakery (warm terracotta shingled roof, striped orange awning over bread window, wooden door, brick chimney on right), Column 2 Blacksmith (dark slate roof, stone forge opening with glowing coals and anvil out front, tall stone chimney), Column 3 General Store (green moss shingled roof, cream-and-timber walls, hanging shop bell, wooden crates of fruit out front), Column 4 Herbalist/Apothecary (teal roof, mossy stone walls, arched green door, potion bottles glowing in front window). Bottom row (Nighttime Front Views): the EXACT SAME 4 shop buildings directly below their daytime counterparts, with cool indigo-blue night shading and warm golden glowing windows, lanterns, and forge embers. Do NOT repeat the reference player house in any cell. Crisp pixel clusters, dark brown outlines, generous magenta margin around every building.
```

### `P1-07` — Seamless Road 47-Tile Blob & Base Grass `temperate_meadow`
- **Tujuan**: Membuka jalur autotile jalan mulus di biome pertama vertical slice.
- **Referensi**: `tileset_temperate_meadow_1797716091651.jpg`.
- **Jumlah gambar**: 1 sheet (1:1).
- **Kriteria lolos QA**: Tile dasar rumput rata tanpa gradasi atas-bawah, sambungan 3×3 tak terlihat, jalan tanah lengkap dengan sudut dalam/luar.

```text
Clean HD-2D pixel art top-down 3/4 RPG autotile sheet for a temperate meadow biome matching the sunlit green grass and warm dirt path palette of the reference tileset. Uniform flat lighting with ZERO directional sunlight gradients or vignettes on any ground tile so every tile repeats seamlessly in a 3x3 grid. Pure flat magenta (#FF00FF) background outside tiles, NO grid lines, NO borders, NO text labels. Top 2 rows: 4 seamless grass ground variations (plain short grass, subtle clover grass, tiny wildflower tufts, pebbled dirt transition) plus 4 seamless warm dirt path fill tiles. Middle section: complete modular dirt-to-grass path autotile set covering straight horizontal and vertical edges, all 4 outer rounded corners, all 4 inner concave corners, T-junctions, crossroad, single-tile island, and 4 dead-end caps (arranged neatly on uniform square tiles). Bottom row: 4-frame gentle water pond edge & ripple tiles plus wooden fence segments. Crisp 2px-equivalent pixel scale, consistent top-left light on raised tufts, no baked shadows.
```

### `P1-08` — Perbaikan Tile Dasar Seamless (`enchanted_forest`, `crystal_grove`, `farmland`)
- **Tujuan**: Mengganti 3 tile dasar cacat (B-02: sunbeam diagonal, rim ungu, strip rumput).
- **Referensi**: masing-masing tileset asli.
- **Jumlah gambar**: 1 sheet gabungan (16:9, 3 kolom × 2 baris).
- **Kriteria lolos QA**: Tanpa sorot cahaya diagonal, tanpa bingkai kotak di tepi tile, 3×3 tiling polos & mulus.

```text
HD-2D pixel art seamless top-down ground tile repair sheet arranged in 3 columns by 2 rows with flat uniform lighting, ZERO vignettes, ZERO diagonal light beams, ZERO dark border frames, ZERO grid lines, and ZERO text labels, filling each square cleanly edge-to-edge on a pure magenta (#FF00FF) outer margin. Column 1 (Enchanted Forest): two seamless deep mossy forest floor tiles (top: dense soft dark-green moss with tiny fallen leaves; bottom: moss with subtle roots and clover — NO diagonal sunbeams!). Column 2 (Crystal Grove): two seamless arcane teal-blue stone-moss floor tiles (top: flat crystal-flecked turf; bottom: subtle luminescent stone texture — NO glowing center vignette and NO purple border rim!). Column 3 (Farmland): two seamless tilled soil tiles (top: flat dry rich brown plowed soil; bottom: flat dark moist watered soil — NO grass strip along bottom edge!). Crisp pixel art matching 2px effective pixel scale.
```

### `P1-09` — Paket Ekspresi Portrait 5 Karakter Inti (Vertical Slice)
- **Tujuan**: Membuka dialog emosional LLM untuk MC Cewek, Elara, Mira, Sera, dan Rhea.
- **Referensi**: `*_portrait*.jpg` masing-masing karakter (unggah 1 karakter per prompt agar identitas 100% akurat!).
- **Jumlah gambar**: **5 sheet** (`1` per karakter, `16:9`, 4 kolom = `happy`, `blushing/shy`, `angry`, `sad/worried`).
- **Kriteria lolos QA**: Wajah, rambut, aksesori, & baju identik dengan portrait netral, latar `#FF00FF` rata tanpa partikel kuning, semua dewasa 18+ non-eksplisit.

```text
Anime RPG dialogue portrait expression sheet for the EXACT SAME adult character from the attached reference portrait — identical hairstyle, hair color, eye color, face shape, outfit, accessories, lighting, linework, and framing. Arranged as 4 evenly spaced waist-up bust portraits side by side in a single horizontal row (4 columns x 1 row) on a completely flat uniform pure magenta (#FF00FF) background with NO grid lines, NO borders, NO floating sparkles, and NO text labels. Column 1: warm happy smiling expression. Column 2: gentle blushing shy expression with slight pink cheeks and soft smile. Column 3: firm annoyed or angry expression with furrowed brows. Column 4: sad worried expression with softened downcast eyes. Keep generous headroom above the hair, adult 18+ appearance, non-explicit attire, crisp anime cel-shading identical to the reference image.
```

---

## 3. Catatan Pemrosesan Otomatis Lanjutan (Setelah Aset Baru Lengkap)
1. **Mirror Baris 3 → Baris 2** pada `p1_mc_female_walk_4x4_1797735358317.jpg` agar ke-4 frame jalan kiri sempurna.
2. **Crop pita label teks atas** pada `p1_light_magic_vfx_fixed_1797735360178.jpg` sebelum slicing 8 baris.
3. **Jalankan pemisah bayangan ungu** pada `p1_village_shops_oblique_v2_1797735497210.jpg` (seragam dengan `player_house`).
4. **Audio Paket 1**: normalisasi & trim ekor diam pada 48 WAV + tambah **2 track BGM** (Title + Desa Spring) + blip dialog prosedural.

---

## 4. Status Aset Paket 1 Batch 2 & Hasil QA

| ID | File Hasil (`src/assets/images/`) | Tujuan | QA | Catatan Tindak Lanjut |
|---|---|---|---|---|
| `P1-01b` | `p1_village_shops_oblique_v2_1797735497210.jpg` | 4 Toko Desa **3/4 Oblique** Siang + Malam | **LOLOS (9.5/10)** | **BERHASIL!** 4 toko lurus horizontal (tanpa sudut isometrik!) + versi malam menyala. Ada bayangan ungu tipis → pisahkan di pipeline. (Catatan kecil: cerobong Blacksmith malam agak bergeser ke tengah, masih sangat layak.) |
| `P1-06b` | `p1_logo_aetheria_v2_alt_1797735503341.jpg` | Logo Alt `"AETHERIA Demo Version"` | **LOLOS (9.8/10)** | Varian alternatif sayap perak-biru + bintang. (Glow putih di atas bintang perlu feather halus saat key; `p1_logo_aetheria_demo` lebih tajam tanpa halo.) |
| `P1-09a` | `p1_expr_mc_female_1797735499170.jpg` | 4 Ekspresi MC Cewek (`happy/blush/angry/sad`) | **LOLOS (9.5/10)** | Identitas 100% cocok dgn portrait netral; latar magenta rata. Ujung rambut sedikit bersentuhan antar-kolom → potong hati-hati. |
| `P1-09b` | `p1_expr_elara_1797735501487.jpg` | 4 Ekspresi Elara (`happy/blush/angry/sad`) | **LOLOS (9.5/10)** | Identitas 100% cocok; headroom aman; latar rata. |
| `P1-07` | `p1_meadow_autotile_47_1797735499911.jpg` | Autotile `temperate_meadow` | **LOLOS dgn Catatan (8.2/10)** | Jalan, sudut, T, persimpangan, ujung buntu, kolam, pagar lengkap & datar tanpa vignette! Masih ada garis grid magenta tipis → buang via skrip crop. |
| `P1-08` | `p1_base_tiles_repair_1797735502261.jpg` | Fix tile dasar 3 biome | **SEBAGIAN (7.0/10)** | **Enchanted Forest atas = 9.5/10 sempurna!** Crystal Grove atas masih agak glowing di tengah; Farmland cocok sebagai tepi plot (bukan tiling tak terbatas). |

