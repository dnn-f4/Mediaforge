# Persiapan Audit Aset (Prompt 0)

- **Tanggal audit**: 2026-12-19
- **Sumber**: Workspace proyek (ekivalen `rpg-asset-studio-all.zip` — file `.zip` tidak ada di root, aset sudah terekstrak langsung di `src/assets/` dan `public/assets/`). File asli **tidak diubah**.
- **Alat terukur**: `python3`, ImageMagick 6.9.11 (`identify`, `convert`, `montage`), `ffprobe`, `wave`. *(Pillow/numpy/scipy/cv2 tidak terpasang, sehingga analisis piksel dijalankan via raw RGBA decode ImageMagick + Python stdlib).*

## 1. Jumlah File per Folder (Total: 130 file)

| Folder | Jumlah File | Jenis |
|---|---:|---|
| `src/assets/images/` | 80 | 77 JPG + 3 PNG (`ui_*_v2.png`) |
| `public/assets/audio/rpg_essentials/10_Battle_SFX/` | 10 | WAV |
| `public/assets/audio/rpg_essentials/10_UI_Menu_SFX/` | 10 | WAV |
| `public/assets/audio/rpg_essentials/12_Player_Movement_SFX/` | 12 | WAV |
| `public/assets/audio/rpg_essentials/8_Atk_Magic_SFX/` | 8 | WAV |
| `public/assets/audio/rpg_essentials/8_Buffs_Heals_SFX/` | 8 | WAV |
| `public/assets/audio/rpg_essentials/` | 1 | PNG (`Cover.png`) |
| `public/assets/aistudio/` | 1 | MD (`KUMPULAN_PROMPT_GAMBAR_8176fd8b.md`) |
| **TOTAL** | **130** | **77 JPG, 4 PNG, 48 WAV, 1 MD** |

> Catatan: Prompt L menyebut 71 gambar; jumlah aktual di proyek saat ini adalah **80 sheet di `src/assets/images/`** (plus `Cover.png` = **81 gambar**).

## 2. File Inventaris yang Dibuat
- `audit/inventory_images.csv` — 81 baris (path, ukuran, format, mode, has_alpha, size_kb, jpeg_q_est, bg_rgb_median, bg_std, bg_alpha_pct, bg_label, grid_lines, empty_cells_est)
- `audit/inventory_audio.csv` — 48 baris (path, duration_s, sample_rate, bit_depth, channels, size_kb)
- `audit/prep_contact_sheet.png` — contact sheet ikhtisar 80 gambar di `src/assets/images/`

## 3. Hasil Deteksi Teknis Dasar (TERUKUR & VISUAL)

### Gambar (81 file)
- **Format**: 77 JPEG (95,1%), 4 PNG (4,9%).
- **Alpha/Transparansi**: **0 dari 81** file memiliki channel alpha transparan (`has_alpha = TIDAK` untuk semua, termasuk 3 PNG `ui_*_v2.png` yang berlatar magenta solid).
- **Resolusi**:
  - `1024x1024`: 47 sheet
  - `896x1200`: 19 portrait
  - `1376x768`: 13 file (title L0/L2/L4/L6/L7, UI v2, UI panels)
  - `1160x720`: 1 file (`ui_icons_seasons_pack_v2.png`)
  - `630x500`: 1 file (`Cover.png`)
- **Mode warna**: 80 file `8bit/srgb`, 1 file **`16bit/srgb`** (`ui_hud_bars_hotbar_v2.png`).
- **Kualitas & subsampling JPEG** (sampel 3 file representatif + semua 77 JPG):
  - `identify %Q` = `100` pada seluruh 77 JPG (estimasi tabel kuantisasi).
  - **Chroma subsampling = `2x2,1x1,1x1` (4:2:0)** pada sampel (`mc_female_walk`, `fire_magic_vfx`, `tileset_temperate_meadow`) → menyebabkan bleeding warna magenta/hitam di tepi sprite meski Q tinggi.
- **Warna latar dominan (sampel tepi 3px, TERUKUR)**:
  - `magenta_kotor`: **57** file (magenta tidak murni `#FF00FF`, umumnya G=15–48 atau R/B 200–253)
  - `hitam`: **10** file (8 VFX + grimoire + title_light_fx)
  - `magenta_murni`: **6** file (3 PNG `ui_*_v2.png` tepat `(255,0,255)` `std=0.0`; plus 3 JPG mendekati murni: `boss_vharnox`, `npc_kael_portrait`, `npc_kael_walk`)
  - `campuran`: **4** file (`tileset_ancient_dungeon`, `tileset_underground_cave`, `title_l0_sky_sunrise`, `title_l7_foreground_heroes`)
  - `pink_magenta`: **3** file (`tileset_farmland`, `tileset_temperate_meadow`, `title_l6_mid_hills_blossom`)
  - `abu`: **1** file (`Cover.png`)
- **Garis grid terdeteksi otomatis** (detektor baris/kolom seragam): **20** file `YA`, termasuk monster (`bone_archmage`, `ember_slime`, `frost_slime`, `gale_harpy`, `goblin_hexer`, `moss_slime`, `thornwolf`), karakter (`mc_female_combat`, `mc_female_walk`, `npc_mira_walk`, `npc_sera_walk`), 6 tileset, `light_magic_vfx`, `general_ui_sheet`, `ui_dialogue_choices`. *(Secara VISUAL di contact sheet, beberapa walk/tileset lain juga memiliki garis grid tipis/putus-putus yang akan diverifikasi per piksel di Prompt L).*
- **Label teks pada gambar** (VISUAL dari `audit/prep_contact_sheet.png`): terlihat label teks putih ter-bake pada beberapa sheet sihir/VFX (`earth`, `fire`, `light`, `water`, `wind`). Detail lengkap per baris akan diverifikasi resolusi penuh di Prompt F & L.
- **Sel kosong**: pada deteksi grid awal, `bone_archmage` terdeteksi **11/64** sel kosong; `npc_mira_walk` **0/24**. Sheet lain yang garis gridnya tidak terdeteksi lengkap (`empty=N/A`) akan dihitung manual/grid terkalibrasi pada audit kategori masing-masing (C, E, F, L).

### Audio (48 WAV)
- **Format seragam**: seluruh 48 file adalah **WAV 44100 Hz, 24-bit, Stereo (2 kanal)**.
- Analisis peak/RMS/clipping/silence akan dilakukan lengkap pada Prompt I.

## 4. Verifikasi Awal Singkat terhadap Catatan Pengguna
- JPEG dominan: **BENAR (TERUKUR: 77 JPG, 4 PNG — 3 UI v2 + Cover.png)**.
- Latar magenta tidak murni: **BENAR (TERUKUR: 57 `magenta_kotor`, 3 `pink_magenta`; hanya 3 PNG UI v2 yang tepat `#FF00FF`)**.
- Label teks pada VFX: **BENAR (VISUAL: terlihat jelas pada minimal 5 sheet VFX)**.
- Jumlah NPC = 9 (Kael, Mira, Elara, Sera, Rhea, Darius, Lyra, Fiora, Rowan): **BENAR (TERUKUR dari nama file: 9 NPC × walk+portrait, 6 NPC wanita + MC cewek punya portrait hamil)**.
- Tidak ada file musik/ambience/dialog blip, sprite anak, tanaman, hewan, interior: **BENAR (TERUKUR dari inventaris folder)**.
