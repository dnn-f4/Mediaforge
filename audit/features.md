# Audit Kesiapan Fitur Game (Aset vs Sistem) — Kategori J

- **Data tabel**: `audit/features.csv`.
- **Legenda Status**: **HIJAU** (siap dibangun sekarang), **KUNING** (cukup dengan placeholder/kode), **MERAH** (terhalang aset inti).

## 1. Tabel Kesiapan 15 Fitur

| # | Fitur | Status | Skor /10 | Aset yang Ada | Aset yang Kurang | Cara Sementara | Prioritas |
|---|---|---|---:|---|---|---|---|
| 1 | Gerak player & kamera | **KUNING** | 6.5 | `mc_male_walk` (`4×4` rapi); `mc_female_walk` (`6×4` campur) | Remap/regenerasi `mc_female_walk`; idle/lari/renang | Pakai `mc_male` dulu atau remap manual | P1 |
| 2 | Dialog NPC LLM | **KUNING** | 7.0 | `ui_dialogue_box/choices`, `icons_emotes_v2`, 11 portrait netral | Tombol `?`/`...`, kartu topik, `LineEdit`, 55 ekspresi | StyleBox 9-slice + portrait netral & bounce | P1 |
| 3 | Memori & gosip NPC | **KUNING** | 6.0 | Ikon niat & bubble emosi v2; template Quest Log legacy | Panel jurnal NPC bersih; ikon rumor | StyleBox dari `ui_dialogue_box` | P2 |
| 4 | Jadwal harian NPC | **MERAH** | 3.5 | 9 walk sheet (4 rapi `4×4`, 5 perlu remap/config) | 21+ NPC tambahan; kerja/duduk/tidur NPC | 4 NPC rapi (`elara`, `rhea`, `sera`, `darius`) jalan | P1 |
| 5 | Companion bertarung | **MERAH** | 2.0 | Walk sheet + portrait Kael/Rowan/Rhea | Combat sheet NPC; VFX senjata; UI perintah | Walk sheet + projectile VFX sementara | P2 |
| 6 | Romansa (nikah-hamil-anak) | **MERAH** | 3.5 | 7/7 portrait hamil; ikon hati/cincin/bayi; partikel hati | Gazebo nikah; kostum; sprite hamil (7); anak (3 tahap); CG; SFX | UI hati + dialog + portrait hamil saja | P3 |
| 7 | Pertarungan sihir | **HIJAU** | 7.5 | MC combat (2); grimoire (8); 6 VFX elemen; `spell_wheel`; mana; partikel | Fix `dark`/`earth`/`light` VFX; crop label teks; beam 3-part; SFX Light/Dark | Pakai `fire/water/wind` + Add threshold `0.08` | P1 |
| 8 | Monster & boss | **KUNING** | 5.5 | 7 monster dasar (trio slime IoU ≥0.90); `boss_vharnox`; `enemy_attack_vfx` | 19–32 monster (6 biome kosong); 2 boss lain; fase 2 Vharnox | Pakai 7 monster + Vharnox scale `2.8×` + shader | P1 |
| 9 | Open world 13 biome | **MERAH** | 4.0 | 13 tileset dasar (4–5 seam buruk) | 47-blob (13); transisi (17); interior (4–6); animasi (13); musim (33) | Vertical slice 1 biome (`temperate_meadow`) | P1 |
| 10 | Siklus siang-malam & cuaca | **KUNING** | 6.0 | `player_house` malam; partikel hujan/salju/daun; ikon cuaca | Versi malam 4 toko; overlay badai/kabut; SFX cuaca | `CanvasModulate` + `PointLight2D` | P2 |
| 11 | Pertanian / slice of life | **MERAH** | 2.0 | `tileset_farmland` (plot dasar & prop) | Animasi alat tani (9); tanaman lengkap; hewan; SFX tani/masak/pancing | Plot statis + timer tanpa animasi alat | P2 |
| 12 | Title screen bergulir | **HIJAU** | 7.2 | L0/L2/L4/L6/L7 + `title_light_fx_sheet` | Logo judul; L1/L3/L5; burung; animasi hero | L7 static + offset Y L2/L6 + teks logo font | P1 |
| 13 | Menu & sistem (UI) | **KUNING** | 6.0 | `inventory`, `clock_gold`, `bars_hotbar_v2`, `icons_seasons_v2` | Settings/save-load/toko/crafting/peta/kalender/loading | StyleBox 9-slice dari `ui_dialogue_box` | P2 |
| 14 | Audio (SFX/BGM/ambience) | **MERAH** | 4.0 | 48 WAV bersih (0 clipping) | 12–16 BGM; ambience/cuaca; blip dialog; SFX tani/romansa | Normalisasi WAV + blip synth prosedural | P2 |
| 15 | Cerita emosional & CG | **MERAH** | 2.5 | 18 portrait dewasa (11 netral + 7 hamil) | 55 ekspresi portrait; 12–20 CG cerita; antagonis | Efek kamera/tint + bubble emosi di atas neutral | P3 |

- **Rekap Status**: **2 HIJAU** (Sihir, Title), **6 KUNING**, **7 MERAH**. Rata-rata skor kesiapan fitur: **4.8 / 10**.

## 2. Jalur Kritis Vertical Slice (10 Paket Terpenting)
Target vertical slice playable: *player jalan, 5 NPC + dialog LLM, 1 monster, 1 elemen sihir, desa kecil 1 biome + 1 rumah + 1 toko.*

1. **Keying pipeline & 8-bit PNG bersih** (`BELUM` — skrip batch despill + hapus grid + pisah bayangan ungu).
2. **Sprite player jalan `4×4` bersih** (`SEBAGIAN` — `mc_male` SUDAH ADA; `mc_female` perlu remap/regenerasi).
3. **5 NPC walk `4×4` + portrait netral** (`SEBAGIAN` — `elara`, `rhea`, `sera` SUDAH RAPI; `darius`, `mira`/`kael` perlu remap/regenerasi).
4. **UI dialog Stardew lengkap + StyleBox** (`SUDAH ADA` — `ui_dialogue_box`, `choices`, `icons_emotes_v2` tinggal slice & input box kode).
5. **Tileset 1 biome (`temperate_meadow`) + 47-blob jalan** (`SEBAGIAN` — tile dasar SUDAH BAIK, kurang 47-blob rapi).
6. **1 rumah player oblique + 1–2 toko oblique** (`SEBAGIAN` — `player_house` tahap 1 SUDAH ADA; toko desa **harus oblique ulang!**).
7. **Tileset interior minimal (rumah + 1 toko)** (`BELUM` — 0 sheet).
8. **1 monster (`moss_slime`) + VFX 1–2 elemen (`fire`, `water`) + grimoire** (`SUDAH ADA` — tinggal key + crop label teks).
9. **Ekspresi portrait dasar 5 NPC inti (minimal `happy`, `blush`, `angry`, `sad`)** (`BELUM` — 0 dari 20 ekspresi inti).
10. **Audio dasar (BGM desa 1–2 track + normalisasi 48 SFX + blip dialog synth)** (`SEBAGIAN` — 48 SFX ada; BGM & blip belum ada).

## 3. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Fitur**: **4.8 / 10**.
- **5 Temuan Paling Kritis**: F-Tani/Companion/Cerita masih `MERAH` (2.0–2.5/10); perspektif toko desa menghalangi desa oblique; `mc_female_walk` menghalangi hero perempuan mulus; ketiadaan ekspresi portrait & interior menghalangi rasa Stardew; ketiadaan BGM membuat game hening.
