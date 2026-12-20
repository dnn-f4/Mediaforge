# Audit Monster dan Boss — Kategori E

- **Cakupan**: 7 sheet monster dasar + 1 sheet boss (`boss_vharnox_dragon_sheet`), seluruhnya `1024×1024` JPG 4:2:0.
- **Bukti visual & data**: `audit/monsters.csv`, `audit/contact_E_F/all_monsters.png`.

## 1. Matriks Animasi per Monster (`TERUKUR` + `VISUAL`)

| Monster / Boss | Grid | Sel Kosong | Idle | Jalan 4 Arah (F/S/B) | Telegraph | Melee / Attack | Special / Ranged | Hurt / Stun | Death | Catatan |
|---|---|---:|---|---|---|---|---|---|---|---|
| `moss_slime` | `8×9` | `14/72` | 4 | 8/8/8* | 5 | 7 | 7 (ludah) | 4 | 7 | *Baris "up" masih bermata depan; glow telegraph ter-bake |
| `ember_slime` | `8×9` | `14/72` | 4 | 8/8/8* | 5 | 7 | 7 (api) | 4 | 7 | **IoU 0.936** dgn moss (animasi bisa berbagi!) |
| `frost_slime` | `8×9` | `14/72` | 4 | 8/8/8* | 5 | 7 | 7 (es) | 4 | 7 | **IoU 0.897** dgn moss (animasi bisa berbagi!) |
| `thornwolf` | `6×8` | `6/48` | — | 6(S)/6(F)/6(S)/6(B) | 3 (hijau) | 6 (lunge) | 6 (duri) | 6 | — | Baris belakang benar-benar membelakangi; hurt/death tergabung baris 8 |
| `goblin_hexer` | `8×8` | `10/64` | 4 | 8/8/8 (B benar) | 4 | 7 (sabit) | 8 (hex bolt) | 3 | 4 | Sangat rapi; **warna latar magenta beda antar-baris** |
| `bone_archmage` | `8×8` | `11/64` | 4 | 7/7/8 (B benar) | 4 | 7 (cast) | 8 (orb es) | 4 | 4 | Sangat rapi; **warna latar pink beda antar-baris** |
| `gale_harpy` | `6×8` | `5/48` | 3 | 6/6/6 (B benar) | 4 | 6 (tukik) | 6 (wind) | 3 | 3 | Terbang rapi; **2 gradasi magenta antar-baris** |
| `boss_vharnox` | `4×4` | `0/16` | 4 | — (terbang) | 2 (rage) | 2 (claw) | 3 (fire breath) | 2 | 3 | Tidak ada fase 2 terpisah; napas api mepet tepi kanan sel |

- **Bukti varian slime (`TERUKUR`)**: `per_row = [4 8 8 8 5 7 7 4 7]` identik untuk ketiga slime; IoU siluet `moss-ember=0.936`, `moss-frost=0.897`, `ember-frost=0.893` → **1 file konfigurasi animasi bisa dipakai ulang untuk ketiganya!**

## 2. Cover Biome (TARGET 2–3 jenis per biome + 3 Boss)
| Biome | Monster yang ADA | Status | KURANG (saran konsep) |
|---|---|---|---|
| `temperate_meadow` | `moss_slime` | SEBAGIAN | +1–2 (kumbang tanduk, burung liar) |
| `farmland` | `moss_slime` (re-use) | KURANG | +2 (tikus ladang, gagak pencuri) |
| `enchanted_forest` | `thornwolf`, `goblin_hexer` | OK (2) | +1 elit (treant / peri gelap) |
| `misty_swamp` | — | **TIDAK ADA** | +2–3 (kodok beracun, wisp rawa, buaya) |
| `tropical_beach` | — | **TIDAK ADA** | +2–3 (kepiting raksasa, ubur-ubur, bajak laut tengkorak) |
| `sunbaked_desert` | — | **TIDAK ADA** | +2–3 (kalajengking pasir, mumi, golem pasir) |
| `snowy_tundra` | `frost_slime` | SEBAGIAN | +2 (serigala es, yeti kecil) |
| `mountain_highlands` | `gale_harpy` | SEBAGIAN | +2 (kambing batu, golem granit) |
| `volcanic_wasteland` | `ember_slime`, `boss_vharnox` | OK (1+Boss) | +1–2 (imp magma, salamander api) |
| `underground_cave` | — | **TIDAK ADA** | +2–3 (kelelawar gua, cacing batu, laba-laba) |
| `ancient_dungeon` | `bone_archmage` | SEBAGIAN | +2 (ksatria tulang, mimic peti) |
| `crystal_grove` | — | **TIDAK ADA** | +2 (golem kristal, kupu-kupu prisma) |
| `ancient_ruins` | — | **TIDAK ADA** | +2 (penjaga batu, arwah rune) |

- **Boss**: Target **≥3** (Vharnox, Old Mossback, Lich Queen) + mini-boss wilayah. Ada **1** (`boss_vharnox`), **KURANG 2+ boss utama** dan mini-boss.
- **Cover Elemen**: Earth/Nature (`moss_slime`, `thornwolf`), Fire (`ember_slime`, `vharnox`), Water/Ice (`frost_slime`), Wind (`gale_harpy`), Dark (`goblin_hexer`, `bone_archmage`), **Light: TIDAK ADA**.

## 3. Konsistensi & Teknis
- **Skala (`TERUKUR`, Audit K)**: slime `25.5–26.0 px` (`÷4`) pas; monster non-slime `26.5–30.0 px` (`0.45–0.50× MC`, agak mungil → scale `1.4–1.6×`); `boss_vharnox` `61.0 px` (`1.03× MC` → **wajib scale `2.5–3.2×`**).
- **Garis grid & warna latar beda antar-baris (`TERUKUR+VISUAL`)**: seluruh 7 monster dasar memiliki garis grid + **fringe magenta terbesar di seluruh proyek** (`29k–44k px` estimasi per sheet di Audit L) dan variasi warna magenta per baris → wajib flood-fill/key per sel.

## 4. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| E-01 | Monster | 6 biome kosong (`swamp`, `beach`, `desert`, `cave`, `crystal`, `ruins`) | KURANG | BLOCKER | 0 monster unik di 6 dari 13 biome; target 26–39 jenis, ada 7 | TERUKUR | Setengah open world kosong tanpa musuh | BUAT_ULANG | besar |
| E-02 | Monster | Boss tambahan (Old Mossback, Lich Queen) + fase 2 Vharnox | KURANG | PENTING | Hanya 1/3 boss utama; Vharnox tak punya sheet fase 2 khusus | VISUAL | Progresi boss & narasi wilayah tidak lengkap | BUAT_ULANG + KODE (aura shader fase 2) | besar |
| E-03 | Monster | 7 sheet monster dasar | TEKNIS | PENTING | Garis grid + warna latar magenta beda antar-baris (`goblin`, `bone`, `harpy`); fringe `29k–44k px` | TERUKUR+VISUAL | Key global gagal; halo pink tebal di pinggir monster | PROSES (key per sel + despill) | sedang |
| E-04 | Monster | `moss/ember/frost_slime` | CACAT | OPSIONAL | Baris walk-up tetap bermata depan; glow telegraph ter-bake; 14/72 sel kosong | VISUAL+TERUKUR | Arah belakang kurang jelas; sel kosong perlu indeks manual | PROSES (mapping frame) | kecil |
| E-05 | Monster | `boss_vharnox`, non-slime monsters | TIDAK_KONSISTEN | PENTING | `boss_vharnox` `÷4 = 61px` (1× MC); `harpy/goblin/archmage/thornwolf` `26–30px` | TERUKUR | Rasio ukuran tempur terasa kurang dramatis | KODE (scale di engine) | kecil |

## 5. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Monster & Boss**: **5.0 / 10** *(kualitas 7 monster + Vharnox sangat solid & trio slime bisa berbagi data animasi 90%+; tetapi 6 biome kosong tanpa monster, kurang 2 boss utama, tidak ada elemen Light, dan fringe/background antar-baris bermasalah).*
- **5 Temuan Paling Kritis**: E-01 (6 biome kosong), E-02 (2 boss hilang + fase 2), E-03 (latar beda antar-baris & fringe tinggi), E-05 (skala boss & humanoid), E-04 (telegraph baked & walk-up slime).
- **TARGET vs ADA vs KURANG**: Monster **26–39** target / **7** ada / **19–32 kurang**. Boss **3+** target / **1** ada / **2+ kurang**.
