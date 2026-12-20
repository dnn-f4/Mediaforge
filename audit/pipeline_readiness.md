# Audit Kesiapan Pipeline — Kategori L

- **Cakupan**: **80 sheet gambar** di `src/assets/images/` (seluruh tabel 80 baris ada di `audit/pipeline_readiness.csv`).
- **Catatan alat**: Analisis menggunakan `python3` + ImageMagick 6.9.11 (`identify`, `convert`, raw RGBA decode). Bukti visual diuji langsung pada 4 gambar sebelum-sesudah di `audit/before_after/`.

## 1. Ringkasan Statistik (`TERUKUR`)
- **Siap otomatis**:
  - `YA`: **4 / 80** (`ui_dialogue_icons_emotes_v2.png`, `ui_hud_bars_hotbar_v2.png`, `ui_icons_seasons_pack_v2.png`, `title_l0_sky_sunrise_1797716558237.jpg`)
  - `SEBAGIAN`: **76 / 80** (butuh despill/choke, hapus garis grid, potong label teks, atau pemetaan frame manual)
  - `TIDAK`: **0 / 80** (tidak ada file korup/tak terbaca; namun beberapa sheet sangat disarankan `BUAT_ULANG` karena cacat konten/struktur, bukan semata file rusak)
- **Format**: 77 JPEG 8-bit chroma subsampling **4:2:0** (`2x2,1x1,1x1`), 2 PNG 8-bit (`ui_dialogue_icons_emotes_v2`, `ui_icons_seasons_pack_v2`), 1 PNG **16-bit** (`ui_hud_bars_hotbar_v2` — wajib konversi ke 8-bit). **0/80** memiliki alpha transparan asli.
- **Garis grid terdeteksi** (`512px` scan): **34 / 80** sheet (`YA`), termasuk seluruh 7 sheet monster dasar, `boss_vharnox`, karakter jalan/combat, dan mayoritas tileset.
- **Label teks ter-bake** (`VISUAL`): **5 / 80** sheet VFX sihir (`earth`, `fire`, `light`, `water`, `wind`). (`dark_magic_vfx` perlu cek 100% di Prompt F).
- **Fringe magenta tertinggi (estimasi pasca-key sederhana `tol=58`, `TERUKUR`)**: `thornwolf` (~44.630 px), `goblin_hexer` (~43.454 px), `moss_slime` (~40.868 px), `ember_slime` (~35.266 px), `bone_archmage` (~30.598 px), `frost_slime` (~29.618 px), `boss_vharnox` (~27.590 px). Angka besar ini disebabkan oleh kombinasi **garis grid magenta gelap** + **JPEG 4:2:0 chroma bleed** di puluhan sel kecil.

## 2. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| L-01 | Pipeline | `src/assets/images/*.jpg` (77 file) | TEKNIS | BLOCKER | 77/80 sheet berformat JPEG 4:2:0 tanpa alpha; `ol_dark=0.0%` pada mayoritas sprite akibat bleed ungu/magenta | TERUKUR | Halo pink/magenta permanen di tepi sprite dan garis grid; kualitas pixel art menurun | PROSES | sedang (~4–6 jam skrip batch + despill) |
| L-02 | Pipeline | `src/assets/images/mc_female_walk_sheet_*.jpg` (dan 33 sheet grid lain) | CACAT | BLOCKER | 34/80 sheet memiliki garis grid gelap; pada `01_mc_female_walk_before_after.png`, variasi warna latar membuat fuzz global gagal membersihkan sel 2–4 | TERUKUR + VISUAL | Potongan sprite membawa bingkai/garis grid dan sisa latar magenta | PROSES | sedang (hapus garis grid + flood-fill/despill per sel) |
| L-03 | Pipeline | `src/assets/images/building_player_house_sheet_*.jpg` | CACAT | PENTING | Pada `02_player_house_before_after.png`, bayangan bangunan berwarna ungu-magenta gelap tidak hilang saat chroma key fuzz 24% | VISUAL | Kotak bayangan ungu aneh menempel di sekeliling rumah saat dipasang di rumput | PROSES | kecil (deteksi & konversi shadow ungu → alpha hitam 35% atau pisah shadow layer) |
| L-04 | Pipeline | `src/assets/images/{earth,fire,light,water,wind}_magic_vfx_sheet_*.jpg` | CACAT | PENTING | Label teks putih ter-bake ("CAST CIRCLE", "BASIC BOLT", "AREA SPELL (256x256 px cells)", dll.) terlihat pada `04_fire_vfx_lumakey_before_after.png` | VISUAL | Teks label ikut tampil saat animasi sihir dimainkan jika tidak di-crop | PROSES | kecil (masking pita atas tiap baris VFX) |
| L-05 | Pipeline | `src/assets/images/ui_hud_bars_hotbar_v2.png` | TEKNIS | OPSIONAL | Berformat PNG 16-bit sRGB sementara sheet lain 8-bit (`identify`) | TERUKUR | Ukuran file 2× lebih besar (820 KB); beberapa pipeline shader/packing mengharap 8-bit | PROSES | kecil (batch convert ke 8-bit RGBA) |
| L-06 | Pipeline | `src/assets/images/mc_female_walk_sheet_*.jpg` | CACAT | BLOCKER | Pada `01_mc_female_walk_before_after.png`, arah hadap tiap baris tercampur (baris 1: 5 depan + 1 kanan; baris 4: 1 belakang + 1 depan + 2 belakang + 1 depan + 1 belakang) | VISUAL | Karakter memutar/teleport arah saat berjalan di game | PROSES (remap manual) / BUAT_ULANG | sedang (~2–3 jam per karakter bila manual) |
| L-07 | Pipeline | `src/assets/images/npc_mira_portrait_*.jpg` (dan portrait berlatar magenta/pink) | TEKNIS | PENTING | Pada `03_mira_portrait_before_after.png`, keying fuzz 22% berhasil bersih tetapi tepi rambut halus rawan fringe tipis 4:2:0 | VISUAL + TERUKUR | Garis pink halus terlihat saat portrait diletakkan di bingkai kayu gelap | PROSES | kecil (alpha choke 1px + despill + matting halus) |
| L-08 | Pipeline | `src/assets/images/title_l7_foreground_heroes_*.jpg` | TEKNIS | PENTING | `bg_std=97.5` (sampel tepi tercampur langit/bukit/tepi bawah) | TERUKUR | Keying otomatis global bisa memotong area non-latar | PROSES | kecil (flood-fill hanya dari tepi atas) |

## 3. Rekomendasi Parameter Keying per Kelompok
1. **3 PNG UI v2 (`ui_dialogue_icons_emotes_v2`, `ui_hud_bars_hotbar_v2`, `ui_icons_seasons_pack_v2`)**: Exact RGB `#FF00FF`, `fuzz=0–2%`, despill `off` (konversi `ui_hud_bars_hotbar_v2` ke 8-bit).
2. **Karakter, NPC, Monster, Bangunan (JPG magenta kotor, G=15–50)**: **JANGAN** pakai global fuzz tunggal (terbukti gagal di `01_mc_female_walk_before_after.png`). Gunakan: (a) sampel lokal per sel / flood-fill dari 4 sudut sel dengan jarak warna HSV/Lab (hue 285°–325°, sat > 0.45), (b) **despill** `min(R, B) > G * 1.35` → clamp R/B menuju G atau luminance, (c) **alpha choke 1px** + threshold garis grid sebelum trim, (d) untuk bangunan: ubah piksel bayangan ungu (H 275°–320°, V 0.25–0.55) menjadi sprite bayangan hitam alpha 35%.
3. **Portrait Anime (`896x1200` JPG)**: Keying HSV + soft matte edge 1–2px + despill khusus rambut pirang/cokelat/ungu (hati-hati karakter berambut ungu seperti MC cewek & Lyra agar tidak ikut terhapus!).
4. **VFX & Grimoire (JPG latar hitam)**: Gunakan **blend mode Add** langsung di Godot (paling bersih) atau konversi **luminance-to-alpha sambil menjaga RGB asli** (bukan grayscale seperti uji mask), dengan black-level cut `8%` untuk menghilangkan noise JPEG hitam. Hapus pita label teks di bagian atas tiap baris.

## 4. Bukti Sebelum-Sesudah
- `audit/before_after/01_mc_female_walk_before_after.png` (menunjukkan kegagalan fuzz global & arah bercampur)
- `audit/before_after/02_player_house_before_after.png` (menunjukkan kotak bayangan ungu menempel)
- `audit/before_after/03_mira_portrait_before_after.png` (menunjukkan hasil bersih di checkerboard dengan kebutuhan despill ringan)
- `audit/before_after/04_fire_vfx_lumakey_before_after.png` (menunjukkan teks label ter-bake & alpha luminance)

## 5. Daftar Sheet Butuh Pemetaan Frame Manual (Estimasi Awal)
- `mc_female_walk_sheet` (arah tercampur parah, ~1–1,5 jam)
- `mc_female_combat_sheet` (sel tidak seragam, ~1,5–2 jam)
- `npc_kael_walk_sheet` (perlu verifikasi urutan arah di Prompt C, ~1 jam)
- `moss_slime_monster_sheet` (8×9 grid, frame tak merata/arah belakang meragukan, ~1 jam)
- Seluruh 6 monster dasar lain + 9 NPC walk sheet perlu pengecekan baris per baris di Prompt C & E (estimasi total **~10–14 jam** jika di-remap manual, vs lebih cepat jika hanya meng-generate ulang sheet yang paling rusak).

## 6. Sheet Kandidat `BUAT_ULANG` Teknis
Belum ada yang korup 100% secara file (`TIDAK = 0`), namun **kandidat kuat `BUAT_ULANG`** (akan dikonfirmasi di Prompt B/C/E/F):
- Sheet walk yang arahnya tercampur parah (`mc_female_walk_sheet`, `mc_female_combat_sheet`) bila biaya remap manual > biaya generate PNG/grid bersih.
- `fire/water/wind/earth/light_magic_vfx_sheet` hanya bila pemotongan pita teks membuat frame atas terpotong.

## 7. Prioritas Pemrosesan (Vertical Slice)
1. 3 PNG UI v2 + `ui_dialogue_box` + `ui_dialogue_choices` + `ui_hud_clock_gold`
2. MC cewek/cowok + 5 NPC utama (walk + portrait)
3. `building_player_house` + `building_village_shops` (ekstrak bayangan ungu)
4. `tileset_temperate_meadow` + `tileset_farmland` + `tileset_enchanted_forest`
5. `moss_slime` + `fire_magic_vfx` + `grimoire_spellbook`

## 8. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Pipeline**: **5.0 / 10** *(mayoritas aset terbaca & beresolusi cukup, tetapi 77 JPG 4:2:0, 34 garis grid, variasi magenta, bayangan ungu, dan label teks VFX mencegah otomatisasi 1-klik).*
- **5 Temuan Paling Kritis**: L-01 (JPEG 4:2:0), L-06 (arah walk MC bercampur), L-02 (garis grid + variasi magenta lokal), L-03 (bayangan ungu bangunan), L-04 (label teks VFX).
- **TARGET vs ADA vs KURANG**: Target pipeline otomatis penuh = **80** sheet bersih RGBA PNG. Ada siap langsung = **4** (3 PNG UI v2 masih perlu key `#FF00FF` + 1 full-bleed `title_l0`). Butuh pemrosesan/perbaikan = **76**.
