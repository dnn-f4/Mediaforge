# Audit Bangunan dan Rumah — Kategori A

- **Cakupan**: `src/assets/images/building_player_house_sheet_1797716089036.jpg` (`1376x768`, grid 4×2) dan `src/assets/images/building_village_shops_sheet_1797716807537.jpg` (`896x1200`, grid 3×4).
- **Bukti visual & data**: `audit/buildings.csv`, `audit/buildings_annotated.png`, `audit/before_after/02_player_house_before_after.png`.

## 1. Inventaris vs Target

### Bangunan yang ADA
| ID | Nama/Jenis | Jumlah Sisi | Siang/Malam | Ukuran Cell (px) | Bbox Bangunan (px) | Perkiraan Footprint Tile (32–48px) |
|---|---|---:|---|---|---|---|
| `player_house` | Rumah Player (Tahap 1 saja) | **4** (depan, kiri, belakang, kanan) | **Siang & Malam** (jendela menyala) | `344×384` | `243–283 × 308–329` | ~5×4 tile (perlu normalisasi skala) |
| `toko_1` | Toko Roti / Bakery | **3** (depan, samping, belakang) | Siang saja | `298×300` | `237–250 × 244–250` | ~4×4 tile (**isometrik — ambigu!**) |
| `toko_2` | Pandai Besi / Blacksmith | **3** (depan, samping, belakang) | Siang saja | `298×300` | `248–255 × 239–256` | ~4×4 tile (**isometrik — ambigu!**) |
| `toko_3` | Toko Umum / General Store | **3** (depan, samping, belakang) | Siang saja | `298×300` | `244–261 × 251–259` | ~4×4 tile (**isometrik — ambigu!**) |
| `toko_4` | Apotek / Herbalist | **3** (depan, samping, belakang) | Siang saja | `298×300` | `241–256 × 255–263` | ~4×4 tile (**isometrik — ambigu!**) |

### Tabel TARGET vs ADA vs KURANG (Target: 50 bangunan)
| Kelompok | Target | Ada | KURANG | Bangunan Penting yang Belum Ada |
|---|---:|---:|---:|---|
| Rumah (termasuk rumah player 3 tahap) | 12 | 1 (tahap 1 saja) | **11** | Rumah player tahap 2 & 3, 9 rumah NPC/warga |
| Toko | 10 | 4 (siang saja, 3 sisi) | **6** | Penginapan/tavern, penjahit, toko benih, bank/pasar, tukang kayu, toko buku/sihir |
| Fantasi / Sihir | 12 | 0 | **12** | Akademi sihir, guild petualang, katedral, kuil, menara gelap, observatorium, rumah kaca sihir, gerbang dungeon, pos penjaga, kastil kecil, portal batu, sarang naga |
| Pertanian | 10 | 0 | **10** | Kandang ayam, lumbung sapi, gudang/silo besar, sumur, kincir angin, rumah kaca biasa, rak kayu, kandang kuda, tempat pemrosesan keju/madu, jembatan kayu tani |
| Landmark | 6 | 0 | **6** | Balai desa, air mancur, **gazebo pernikahan**, jembatan utama, gerbang desa, reruntuhan |
| **TOTAL** | **50** | **5** | **45** | **90% bangunan belum ada** |

### Variasi yang Hilang
- **4 sisi**: `toko_1`–`toko_4` hanya **3 sisi** (kurang 1 sisi simetris/kiri).
- **Malam**: `toko_1`–`toko_4` **hanya siang** (tinting malam + PointLight2D di jendela cukup *sementara* untuk vertical slice, tetapi jendela gelap toko akan kurang hidup tanpa emissive mask).
- **4 musim**: **0/5** bangunan memiliki varian musim (terutama salju di atap untuk winter).
- **Pintu terbuka/tertutup**: **0/5** bangunan punya frame pintu terpisah.
- **Interior**: **TIDAK ADA** tileset maupun aset interior sama sekali (`0/5`).

## 2. Kualitas & Konsistensi (`VISUAL` + `TERUKUR`)
- **Perspektif & Kamera (`CACAT BLOCKER!`)**:
  - `player_house` = **3/4 oblique (ortografik datar ala Stardew Valley)**.
  - `village_shops` (`toko_1`–`toko_4`) = **ISOMETRIK ~30° (sudut berlian diagonal)**! Menempatkan toko isometrik di atas grid tile Stardew ortografik akan membuat dinding, pintu, dan bayangan bentrok parah secara perspektif.
- **Konsistensi 4/3 sisi**:
  - `player_house`: **SANGAT KONSISTEN** (atap genteng oranye, cerobong batu, talang air, tong kayu, tanaman rambat, jendela malam menyala selaras di 4 sisi).
  - `toko_1` (Bakery): **TIDAK KONSISTEN kecil** — bentuk atap depan melengkung (gambrel), sedangkan sisi samping/belakang terlihat atap pelana lurus/dormer berbeda.
  - `toko_2`, `toko_3`, `toko_4`: relatif konsisten di 3 sudut pandang.
- **Tinggi Pintu vs Karakter (`TERUKUR` + estimasi rasio)**:
  - Tinggi `player_house` raw `329 px` (`÷4 = 82 px`); pintu depan diperkirakan ~`58–66 px` raw (`÷4 = 14.5–16.5 px`).
  - Dibandingkan MC cewek (`÷4 = 59.5 px`), rasio pintu pada skala `÷4` hanya **`~0.26×` tinggi MC** (terlalu kecil!). **Solusi skala**: jika karakter ditampilkan `32–40 px` (disarankan), maka bangunan `player_house` perlu skala `~0.65×` raw (~210 px) sehingga pintu ≈ `~42 px` (`~1.2–1.3×` MC). Jika karakter tetap `60 px`, maka `player_house` butuh skala `~1.25–1.4×` RAW (**5–5.5×** dari `÷4`) — yang akan membuat pixel art terlihat sedikit lebih besar dibanding sprite MC.
- **Bayangan**: `TERUKUR` **3.776–13.816 px** (`player_house`) dan **2.097–3.917 px** (`village_shops`) berupa **bayangan ungu-magenta** baked yang tidak terhapus oleh chroma key sederhana (`02_player_house_before_after.png`). Perlu skrip pemisah layer bayangan (ubah piksel ungu gelap → alpha hitam ~35%).
- **Pemotongan**: `Depan_Siang` tercatat `touch=YA` (terutama bayangan/puncak atap mepet batas sel), 19 sel lain `TIDAK` (margin aman).
- **Detail piksel**: Tajam & menarik secara artistik (atap, lumut, kayu, landasan tempa, etalase roti), hanya dirusak kompresi JPEG 4:2:0.

## 3. Kesiapan Pemakaian & Usulan Pivot / Pintu (`TERUKUR` perkiraan relatif bbox)
- **Keying bersih**: Butuh skrip HSV + pemisahan bayangan ungu (bukan fuzz global tunggal).
- **Koordinat usulan** (normalisasi 0..1 terhadap bbox tiap sprite depan):
  - `player_house` (`Depan_Siang`): pivot dasar `(0.50, 0.96)`, titik pintu `(0.36, 0.78)`.
  - `toko_1` (`Toko1_Depan`): pivot `(0.50, 0.92)`, pintu `(0.62, 0.74)` *(miring isometrik)*.
  - `toko_2` (`Toko2_Depan`): pivot `(0.50, 0.92)`, area bengkel `(0.35, 0.78)`.
  - `toko_3` (`Toko3_Depan`): pivot `(0.50, 0.92)`, pintu `(0.48, 0.76)`.
  - `toko_4` (`Toko4_Depan`): pivot `(0.50, 0.92)`, pintu `(0.32, 0.75)`.

## 4. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| A-01 | Bangunan | `building_village_shops_sheet_*.jpg` vs `building_player_house_sheet_*.jpg` | TIDAK_KONSISTEN | BLOCKER | 4 toko desa digambar **isometrik 30°**, sedangkan rumah player & tileset memakai **3/4 oblique datar** (`buildings_annotated.png`) | VISUAL | Desa terlihat miring/tidak menyatu dengan grid tile Stardew | BUAT_ULANG (4 toko oblique) | sedang |
| A-02 | Bangunan | Seluruh kategori (target 50) | KURANG | BLOCKER | Hanya ada 5 bangunan (1 rumah tahap 1 + 4 toko); kurang **45 bangunan** termasuk tahap 2–3 rumah player, akademi sihir, guild, katedral, gazebo pernikahan, kandang, balai desa | TERUKUR | Dunia/cerita/romansa/pertanian kehilangan lokasi kunci | BUAT_ULANG | besar |
| A-03 | Bangunan | Interior (seluruh bangunan) | KURANG | BLOCKER | 0 sheet interior lantai/dinding/furnitur | TERUKUR | Pemain tidak bisa masuk rumah atau toko | BUAT_ULANG | sedang |
| A-04 | Bangunan | `building_player_house`, `building_village_shops` | CACAT | PENTING | 2.097–13.816 px bayangan ungu-magenta baked per sel menyatu dengan latar | TERUKUR+VISUAL | Halo kotak ungu menempel di tanah (`02_player_house_before_after.png`) | PROSES | kecil |
| A-05 | Bangunan | `building_village_shops` (`toko_1`–`toko_4`) | KURANG | PENTING | Tidak ada versi malam & hanya 3 sisi; atap `toko_1` berubah bentuk antara depan vs samping | VISUAL | Sisi hilang & jendela toko mati saat malam (perlu emissive mask) | KODE (tint+PointLight) / BUAT_ULANG | sedang |
| A-06 | Bangunan | `player_house` & `village_shops` (skala) | TIDAK_KONSISTEN | PENTING | Pintu `player_house` pada `÷4` hanya `~15px` (`0.26×` MC `59.5px`) | TERUKUR | Pintu terlalu pendek bila skala `÷4` dipakai langsung | KODE (kunci skala global) | kecil |
| A-07 | Bangunan | 0/5 bangunan | KURANG | OPSIONAL | Belum ada varian salju/4 musim & frame pintu buka/tutup | VISUAL | Transisi musim terasa kurang imersif | KODE (overlay salju) / BUAT_ULANG | sedang |

## 5. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Bangunan**: **3.0 / 10** *(kualitas seni `player_house` sangat bagus, tetapi 45/50 bangunan belum ada, 0 interior, dan **4 toko desa salah perspektif menjadi isometrik**).*
- **5 Temuan Paling Kritis**: A-01 (toko isometrik vs rumah oblique), A-02 (kurang 45/50 bangunan), A-03 (0 interior), A-04 (bayangan ungu baked), A-06 (rasio pintu vs MC).
- **TARGET vs ADA vs KURANG**: Bangunan **50** target, **5** ada (hanya **1** oblique siap pakai: `player_house` tahap 1!), **45** kurang. Interior **0** ada.
