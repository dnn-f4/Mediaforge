# Audit Konsistensi Lintas Kategori — Kategori K

- **Cakupan**: Karakter walk (11), monster (7), boss (1), bangunan (2 sheet), dan 13 biome tileset.
- **Data mentah & grafik**: `audit/consistency.csv`, `audit/consistency_biomes.csv`, `audit/consistency_scale_contrast.png`.

## 1. Skala Relatif (TERUKUR — raw & normalisasi `÷4`)

| Kategori | Item | Tinggi Mentah (px) | Normalisasi ÷4 (px) | Rasio thd MC Cewek (59.5px) | Catatan |
|---|---|---:|---:|---:|---|
| Karakter | `mc_female` | 238.0 | 59.5 | 1.00× | Acuan utama |
| Karakter | `mc_male` | 242.0 | 60.5 | 1.02× | Konsisten |
| Karakter | `npc_darius` | 248.0 | 62.0 | 1.04× | Konsisten |
| Karakter | `npc_elara` | 240.0 | 60.0 | 1.01× | Konsisten |
| Karakter | `npc_fiora` | 228.0 | 57.0 | 0.96× | Terpendek (-4.2%, masih wajar) |
| Karakter | `npc_kael` | 246.0 | 61.5 | 1.03× | Konsisten |
| Karakter | `npc_lyra` | 238.0 | 59.5 | 1.00× | Konsisten |
| Karakter | `npc_mira` | 242.0 | 60.5 | 1.02× | Konsisten |
| Karakter | `npc_rhea` | 246.0 | 61.5 | 1.03× | Konsisten |
| Karakter | `npc_rowan` | 248.0 | 62.0 | 1.04× | Konsisten |
| Karakter | `npc_sera` | 242.0 | 60.5 | 1.02× | Konsisten |
| Monster | `moss_slime` | 102.0 | 25.5 | 0.43× | Wajar untuk slime kecil |
| Monster | `ember_slime` / `frost_slime` | 104.0 | 26.0 | 0.44× | Konsisten dengan moss slime |
| Monster | `gale_harpy` | 106.0 | 26.5 | 0.45× | Terlalu kecil untuk monster terbang humanoid |
| Monster | `goblin_hexer` / `bone_archmage` / `thornwolf` | 120.0 | 30.0 | 0.50× | Setengah tinggi MC (agak mungil) |
| Boss | `boss_vharnox` | 244.0 | 61.0 | 1.03× | **MENYIMPANG** — naga boss hanya setinggi MC di ÷4 |
| Bangunan | `player_house` | 335.7 | 83.9 | 1.41× | **MENYIMPANG** — rumah hanya 1.4× MC (pintu akan terlalu pendek!) |
| Bangunan | `village_shops` | 260.2 | 65.0 | 1.09× | **MENYIMPANG** — toko desa nyaris setinggi MC di ÷4 |

**Usulan Skala Penyesuaian di Godot (agar rasio logis pada tile 32–48px):**
- Karakter (walk): `1.0×` (target ~56–62 px = ~1.5–1.9 tile 32px, atau `0.5×` bila base tile 16–24px).
- Monster slime: `1.0×`; monster humanoid/serigala (`bone_archmage`, `goblin_hexer`, `thornwolf`, `gale_harpy`): **`1.4–1.6×`**.
- Boss `boss_vharnox`: **`2.5–3.2×`** agar terasa megah.
- Bangunan `player_house`: **`1.9–2.2×`** (~160–185 px tinggi bangunan, pintu ≈ 1.3× tinggi MC).
- Bangunan `village_shops`: **`2.5–3.0×`** (~165–195 px tinggi bangunan).

## 2. Piksel Efektif / Grid Block (TERUKUR — autokorelasi gradien crop 256×256)
- **`~2px` (grid pixel art konsisten)**: 9 biome (`ancient_dungeon`, `crystal_grove`, `farmland`, `misty_swamp`, `mountain_highlands`, `sunbaked_desert`, `temperate_meadow`, `tropical_beach`, `underground_cave`).
- **`~4px` (2× lebih kasar/kotak!)**: `snowy_tundra` (sc=0.29), `volcanic_wasteland` (sc=0.32).
- **`halus/lukisan` / `~1-2px lembut`**: `enchanted_forest` (sc=0.21 — terendah), `ancient_ruins` (r=0.45, sc=0.24).
- Catatan: Perbedaan skala piksel 2× (`~2px` vs `~4px` vs painterly) akan terlihat kontras saat pemain menyeberang antar-biome bila tidak di-snap/rescale di pipeline!

## 3. Kontras Luminans Karakter vs 13 Biome (TERUKUR)
Referensi: `mc_female` mean lum = **0.188** (sat=0.419); `mc_male` mean lum = **0.070** (sat=0.453, **sangat gelap!**).

| Biome | Base RGB | Base Lum | Kontras MC Cewek | Kontras MC Cowok | Penilaian |
|---|---|---:|---:|---:|---|
| `snowy_tundra` | (220,238,252) | 0.843 | 3.75:1 | 7.44:1 | OK |
| `underground_cave` | (42,35,65) | 0.023 | 3.26:1 | 1.64:1 | MC Cowok rendah |
| `tropical_beach` | (238,214,175) | 0.718 | 3.23:1 | 6.40:1 | OK |
| `sunbaked_desert` | (247,202,129) | 0.645 | 2.92:1 | 5.79:1 | OK |
| `volcanic_wasteland` | (55,42,53) | 0.037 | 2.74:1 | 1.38:1 | **BURUK (MC Cowok)** |
| `ancient_ruins` | (203,193,168) | 0.556 | 2.55:1 | 5.05:1 | OK |
| `temperate_meadow` | (178,190,92) | 0.483 | 2.24:1 | 4.44:1 | OK |
| `misty_swamp` | (70,73,27) | 0.063 | 2.11:1 | **1.06:1** | **KRITIS (MC Cowok)** |
| `ancient_dungeon` | (77,83,105) | 0.092 | 1.68:1 | **1.18:1** | **BURUK** |
| `crystal_grove` | (86,162,195) | 0.337 | 1.63:1 | 3.22:1 | MC Cewek rendah |
| `enchanted_forest` | (61,84,54) | 0.102 | 1.57:1 | **1.27:1** | **BURUK (keduanya)** |
| `farmland` | (183,135,58) | 0.309 | 1.51:1 | 2.99:1 | MC Cewek rendah |
| `mountain_highlands` | (125,129,139) | 0.225 | **1.16:1** | 2.29:1 | **KRITIS (MC Cewek)** |

*(Catatan: `snowy_tundra` dan `tropical_beach` sangat terang; `misty_swamp`, `enchanted_forest`, `mountain_highlands`, `ancient_dungeon` butuh rim-light/outline shader atau ground shadow lembut di karakter).*

## 4. Gaya Garis & Saturasi (TERUKUR)
- **Rasio outline gelap murni (RGB≤65) di perimeter**: `mc_female` 23.3%, NPC lain 0–7.1%, monster & bangunan **0.0–0.6%**. Angka rendah ini membuktikan perimeter outline hitam tertutup halo/bleed magenta akibat JPEG 4:2:0.
- **Saturasi**: `ember_slime` (0.793) dan `boss_vharnox` (0.710) jauh lebih jenuh daripada rata-rata karakter (0.42–0.65) dan `gale_harpy` (0.409).

## 5. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| K-01 | Konsistensi | `building_player_house`, `building_village_shops` | TIDAK_KONSISTEN | BLOCKER | Tinggi normalisasi ÷4: rumah `83.9px` (1.41× MC), toko `65.0px` (1.09× MC) | TERUKUR | Bangunan tampak seperti rumah mainan dibanding MC | KODE (scale per kategori) | kecil |
| K-02 | Konsistensi | `boss_vharnox_dragon_sheet` | TIDAK_KONSISTEN | PENTING | Tinggi normalisasi ÷4 = `61.0px` (1.03× MC) | TERUKUR | Boss naga terasa tidak mengancam bila tak diskala 2.5–3× | KODE (scale 2.8×) | kecil |
| K-03 | Konsistensi | `tileset_snowy_tundra`, `tileset_volcanic_wasteland` vs 9 biome lain | TIDAK_KONSISTEN | PENTING | Piksel efektif `~4px` vs `~2px` pada 9 biome, dan `enchanted_forest` painterly (sc=0.21) | TERUKUR | Perubahan ketajaman/ukuran piksel mencolok antar-biome | PROSES (snap/downscale) / BUAT_ULANG | sedang |
| K-04 | Konsistensi | `mc_male` & `mc_female` vs 5 biome gelap/abu | CACAT | PENTING | Kontras luminans `mc_male`: `1.06:1` (swamp), `1.18:1` (dungeon), `1.27:1` (forest); `mc_female`: `1.16:1` (mountain) | TERUKUR | Pemain kehilangan keterbacaan karakter di biome gelap/batu | KODE (shader outline/rim-light + contact shadow) | kecil |
| K-05 | Konsistensi | `bone_archmage`, `goblin_hexer`, `thornwolf`, `gale_harpy` | TIDAK_KONSISTEN | OPSIONAL | Tinggi ÷4 = `26.5–30.0px` (0.45–0.50× MC) | TERUKUR | Monster humanoid/serigala terlihat terlalu mungil | KODE (scale 1.4–1.6×) | kecil |

## 6. Skor & Ringkasan
- **Skor Konsistensi Lintas Kategori**: **6.2 / 10** *(tinggi karakter sangat seragam 57–62px ±4.2%, tetapi skala bangunan/boss wajib diatur lewat engine, skala piksel biome tak seragam, dan kontras MC pada biome gelap/pegunungan lemah).*
- **5 Temuan Paling Kritis**: K-01 (skala bangunan), K-04 (kontras MC di 5 biome), K-03 (piksel efektif biome tak seragam), K-02 (skala boss), K-05 (skala monster non-slime).
- **TARGET vs ADA vs KURANG**: Dari 11 karakter walk, **11/11** konsisten tinggi (0 kurang). Dari 13 biome, **9/13** seragam `~2px`; **4/13** menyimpang (`snowy_tundra`, `volcanic_wasteland`, `enchanted_forest`, `ancient_ruins`). Dari 2 kelompok bangunan & 1 boss, **3/3** butuh factor skala custom di engine.
