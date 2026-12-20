# LAPORAN AUDIT TERPADU — RPG Asset Studio (Prompt Z)

- **Tanggal**: 2026-12-19 | **Aset diperiksa**: **130 file** (80 sheet di `src/assets/images/`, `Cover.png`, 48 WAV, 1 doc prompt). File asli **tidak diubah**.
- **Laporan detail & bukti**: `audit/pipeline_readiness.{md,csv}`, `audit/consistency.{md,csv}`, `audit/terrain.{md,csv}`, `audit/buildings.{md,csv}`, `audit/characters.{md,csv}`, `audit/portraits.{md,csv}`, `audit/monsters.{md,csv}`, `audit/vfx.{md,csv}`, `audit/ui.{md,csv}`, `audit/title.md`, `audit/audio.{md,csv}`, `audit/features.{md,csv}`, `audit/gap_matrix.csv`.

## 1. Ringkasan Eksekutif
Secara **kualitas artistik inti**, aset yang sudah ada sangat kuat dan kohesif: UI/HUD Stardew (`7.6/10`), Title Screen (`7.2/10`), VFX sihir & partikel (`6.8/10`), serta 18 portrait anime dewasa (`6.5/10` — seluruhnya berlatar rata & 7/7 hamil lengkap) siap menjadi pondasi visual kelas atas. **Namun** paket ini belum siap masuk produksi penuh tanpa perbaikan pipeline dan penambahan konten. **5 risiko terbesar**: (1) **77/80 sheet berformat JPEG 4:2:0 tanpa alpha** disertai garis grid & variasi magenta; (2) **4 toko desa berperspektif isometrik 30°**, bentrok dengan rumah player & tileset 3/4 oblique; (3) **7/11 walk sheet arah bercampur / non-4×4** (termasuk `mc_female`); (4) **0 interior, 0 ekspresi portrait non-neutral, 0 combat NPC, 0 alat tani, 0 sprite anak/hamil, 0 BGM**; (5) **cacat VFX `dark` (kotak abu), `earth` (kotak krem), `light` (baris berbagi)** dan **seam buruk di `enchanted_forest`, `crystal_grove`, `farmland`**.
- **Estimasi Kesiapan Vertical Slice**: **~58%** *(bisa dimainkan cepat setelah batch keying + remap + 4 aset Paket 1!)*
- **Estimasi Kesiapan Game Penuh**: **~28%**

## 2. Skor Kesiapan per Kategori (0–10)

| Kategori | Skor | Status | Catatan Utama |
|---|---:|---|---|
| UI & HUD (`G`) | **7.6** | TERKUAT | 8 file `ui_*` bersih, konsisten, ikon 32px tajam |
| Title Screen (`H`) | **7.2** | KUAT | Visual memukau; tinggal logo, L7 static, Y-offset L4 |
| VFX & Grimoire (`F`) | **6.8** | KUAT | Keren; perlu fix `dark`/`earth`/`light`, crop teks, cut noise |
| Portrait & CG (`D`) | **6.5** | CUKUP+ | 18 portrait dewasa bersih & 7/7 hamil; 0 ekspresi & 0 CG |
| Konsistensi (`K`) | **6.2** | CUKUP | Tinggi karakter ±4.2%; skala bangunan/boss wajib di-engine |
| Pipeline (`L`) | **5.0** | SEDANG | 77 JPG 4:2:0, 34 garis grid, bayangan ungu, 0 alpha |
| Monster & Boss (`E`) | **5.0** | SEDANG | 7 monster bagus + Vharnox; 6 biome kosong & 2 boss hilang |
| Terrain 13 Biome (`B`) | **4.8** | SEDANG | Props keren; 0 47-blob, 0 transisi, 4–5 seam buruk |
| Fitur Game (`J`) | **4.8** | SEDANG | 2 HIJAU, 6 KUNING, 7 MERAH |
| Karakter & NPC (`C`) | **4.2** | LEMAH | 4 sheet `4×4` rapi; 7 campur/7×4; 0 combat NPC/tani/anak |
| Audio (`I`) | **4.0** | LEMAH | 48 SFX bersih (0 clip); 0 BGM, 0 ambience, 0 blip dialog |
| Bangunan (`A`) | **3.0** | KRITIS | Hanya 1 rumah oblique; 4 toko salah isometrik; 45/50 kurang |

## 3. Daftar BLOCKER (Urut Prioritas)
1. **A-01 / B-01 / A-03** — 4 toko isometrik, 0 interior, 0 47-blob jalan, 0 transisi antar-biome *(tidak bisa diakali selamanya; sementara untuk vertical slice pakai 1 rumah + 1 biome `temperate_meadow` + blend shader).*
2. **L-01 / L-02 / C-01** — JPEG 4:2:0 tanpa alpha + garis grid + 7 walk sheet arah bercampur (`mc_female` dll.) *(bisa diselesaikan sementara via **PROSES** skrip per-sel + `mc_male` `4×4` terlebih dulu).*
3. **B-02** — Seam rusak di `enchanted_forest` (sunbeam), `crystal_grove` (rim ungu), `farmland` (strip rumput) *(sementara jangan tile mentah; buat ulang 1 tile dasar datar).*
4. **D-01 / C-02 / C-03 / E-01** — 55 ekspresi portrait hilang, 0 combat NPC, kurang 21+ NPC, 6 biome tanpa monster *(bisa jalan di vertical slice pakai portrait neutral + 7 monster yang ada).*
5. **F-01** — Kotak abu-abu terang pada `dark_magic_vfx` (`BASIC BOLT`) + Area/Ult 1 frame *(sementara hindari elemen Dark atau retouch kotak abu).*
6. **I-01 / H-01** — 0 musik/BGM & 0 logo judul *(sementara pakai teks logo font + 1–2 BGM berlisensi CC0/royalty-free).*

## 4. Matriks TARGET vs ADA vs KURANG (Ringkas — lengkap di `audit/gap_matrix.csv`)
| Kategori | Item | Target | Ada | KURANG | Satuan |
|---|---|---:|---:|---:|---|
| Bangunan | Eksterior total / Toko oblique / Interior | 50 / 4 / 5 | 5 / 0 / 0 | **45 / 4 / 5** | bangunan/sheet |
| Terrain | 47-blob / Transisi / Animasi / Musim | 13 / 17 / 13 / 44 | 0 / 0 / 0 / 11 | **13 / 17 / 13 / 33** | set/varian |
| Karakter | NPC unik / Combat NPC / Alat tani / Hamil / Anak | 30 / 9 / 9 / 7 / 3 | 9 / 0 / 0 / 0 / 0 | **21 / 9 / 9 / 7 / 3** | NPC/sheet |
| Portrait | Ekspresi (11×6) / CG cerita | 66 / 16 | 11 / 0 | **55 / 16** | gambar |
| Monster | Jenis monster / Boss | 32 / 3 | 7 / 1 | **25 / 2** | jenis/boss |
| Audio | BGM / Ambience / SFX khusus | 14 / 10 / 25 | 0 / 0 / 0 | **14 / 10 / 25** | track/file |
| Pipeline | RGBA PNG bersih siap pakai | 80 | 4 | **76** | sheet |

## 5. Daftar Pekerjaan KODE / PROSES (Tanpa Perlu Aset Baru)
1. **Batch Keying Pipeline** (HSV flood-fill per sel + despill magenta + alpha choke 1px + konversi 8-bit RGBA PNG untuk 76 sheet, **fuzz 12%** untuk `ui_dialogue_icons_emotes_v2`, black-cut `0.06–0.08` untuk 10 VFX) — *Usaha: sedang (1–2 hari)*.
2. **Pemisah bayangan ungu bangunan** (`player_house` → alpha hitam 35% layer terpisah) — *kecil (2 jam)*.
3. **Crop pita label teks VFX** pada 5 sheet (`fire`, `water`, `wind`, `earth`, `light`) + slice beam 3 bagian — *kecil (2–3 jam)*.
4. **Hapus speck kuning** `npc_sera_pregnant_portrait`, pad headroom 40px `npc_rhea`, recolor apron `npc_mira_pregnant_portrait` — *kecil (1 jam)*.
5. **Konfigurasi grid per karakter & monster** (`4×4` untuk `mc_male/elara/rhea/sera`, `7×4` untuk `rowan`, `1` config shared untuk 3 slime IoU ≥0.90) + remap manual `mc_female_walk` bila tidak digenerate ulang — *sedang (4–8 jam)*.
6. **Normalisasi & trim silence 48 WAV** (`-16 LUFS / -3 dB peak`, trim ekor 2.2s) + **synth blip dialog prosedural** — *kecil (1–2 jam)*.
7. **Skala engine, shader kontras/rim-light, & malam** (boss `2.8×`, non-slime `1.5×`, rumah `~2×` atau MC `32–40px`, rim-light di biome gelap/batu, `CanvasModulate` + `PointLight2D`, `L7` static + `Y-offset` L2/L4/L6) — *kecil–sedang (4–6 jam)*.
8. **UI StyleBox 9-slice & border merah-oranye** (form input LLM, tombol `?`/`...`, settings, save/load, toko) — *sedang (1 hari)*.

## 6. Paket Produksi Aset Baru (`BUAT_ULANG`, Berurutan)
- **PAKET 1 — Vertical Slice Playable (~10–14 sheet + logo + 2 BGM)**
  1. **4 Toko Desa versi 3/4 Oblique** (Bakery, Blacksmith, General Store, Apothecary — selaras `player_house`) — *1–2 sheet*
  2. **`mc_female_walk_sheet` versi `4×4` bersih** (PNG tanpa garis grid, 4 arah murni) — *1 sheet*
  3. **Tileset Interior Rumah + Toko** (lantai, dinding, pintu, furnitur dasar) — *1–2 sheet*
  4. **47-tile blob jalan + tile dasar seamless** untuk `temperate_meadow` (plus fix 1 tile dasar `enchanted_forest`, `crystal_grove`, `farmland`) — *2–3 sheet*
  5. **Fix `dark_magic_vfx_sheet`** (tanpa kotak abu, Area & Ult multi-frame) & **`light_magic_vfx_sheet`** (baris terpisah) — *2 sheet*
  6. **Ekspresi Portrait 5 karakter inti** (`mc_female`, `elara`, `mira`, `sera`, `rhea` — minimal `happy`, `blush`, `angry`, `sad`) — *opsional bertahap, mulai 4–8 gambar*
  7. **Logo Judul Game** (PNG transparan) + **2 track BGM** (Title + Desa Spring) — *1 gambar + 2 audio*
  - *Keputusan yang perlu dikunci sebelum Paket 1*: (a) kunci skala MC (**36px vs 60px**), (b) kunci perspektif (**100% 3/4 Oblique Stardew**), (c) nama resmi game untuk logo.
- **PAKET 2 — Sistem Penuh (~40–55 sheet)**
  - Upgrade Rumah Player tahap 2–3 + Bangunan Fantasi inti (Akademi Sihir, Guild, Katedral, Gazebo Nikah)
  - Combat sheet untuk 4–5 companion inti (`kael`, `rowan`, `rhea`, `sera`)
  - Animasi alat pertanian MC (9 set) + tanaman/hasil panen + hewan ternak
  - 6×2–3 monster baru untuk biome kosong (`swamp`, `beach`, `desert`, `cave`, `crystal`, `ruins`) + Boss #2 (Old Mossback) & #3 (Lich Queen)
  - 10–12 NPC tambahan (`walk 4×4` + portrait) + remap/regen `darius/fiora/kael/lyra/mira/rowan` ke `4×4`
  - 17 transisi antar-biome (atau blend shader) + 12 track BGM + ambience/cuaca + SFX tani/Light-Dark.
- **PAKET 3 — Konten & Polish (~30–50+ aset)**
  - Sisa bangunan (target 50) & NPC (target 30+)
  - Sisa ekspresi portrait (55) + 12–20 CG cerita emosional/pernikahan/kelahiran
  - Sprite hamil berjalan (7) + sprite & portrait anak (bayi, balita, anak) + kostum musim/nikah/pantai
  - Varian musim (33) & props ekstra (232 objek) + tile animasi + SFX romansa.

## 7. Keputusan Cacat pada Aset yang SUDAH ADA
- **Terima apa adanya (+ proses kode)**: `ui_*` (8 file), `title_l0/l2/l4/l6/l7` & `light_fx`, 18 portrait netral/hamil, `enemy_attack_vfx`, `particles_env_vfx`, `grimoire_spellbook`, `fire/water/wind` VFX, `player_house`, `mc_male/elara/rhea/sera` walk, `moss/ember/frost` slime, `thornwolf/goblin/bone/harpy/vharnox`.
- **Perbaiki lewat kode/proses**: konversi 76 sheet → RGBA PNG, hapus grid, bayangan ungu rumah, speck kuning Sera, apron Mira, headroom Rhea, trim & normalisasi 48 WAV, crop teks 5 VFX.
- **Generate ulang (`BUAT_ULANG`)**: **4 toko desa** (isometrik→oblique), **`mc_female_walk`** (`4×4` rapi), **`dark_magic_vfx`** (kotak abu & 1-frame), **`light_magic_vfx`** (baris dempet), **tile dasar `enchanted_forest`/`crystal_grove`/`farmland`**, serta **`npc_lyra_walk`** (`dup=13`).

## 8. Pertanyaan Terbuka untuk Kamu (Maks 8)
1. **Nama resmi game** apa untuk logo layar judul?
2. **Kunci skala karakter**: apakah MC diturunkan ke **`32–40 px`** (agar pintu rumah `player_house` pas 1.3× tanpa upscale besar) atau tetap **`60 px`**?
3. **Perspektif desa**: setuju **100% 3/4 Oblique** (bikin ulang 4 toko desa agar cocok dengan `player_house` & tileset)?
4. **Prioritas MC**: apakah Paket 1 memprioritaskan `mc_female_walk` `4×4` dulu (karena `mc_male_walk` `4×4` sudah rapi)?
5. **Jumlah companion inti** untuk tahap awal (rekomendasi: 3 dulu — Kael, Rowan, Sera)?
6. **Gaya monster**: apakah elemen `Light` perlu monster khusus (mis. Light Elemental/Wisp)?
7. **Sumber audio**: BGM & SFX tambahan akan di-source dari paket CC0/royalty-free atau dibuat sendiri?
8. **Lanjut Prompt R?** Mau saya langsung buat **`audit/PROMPT_PERBAIKAN_PAKET1.md`** atau langsung generate gambar pengganti Paket 1 pertama (mis. **4 Toko Desa 3/4 Oblique** & **`mc_female_walk` 4×4**)?

## 9. Rencana 4 Minggu Menuju Vertical Slice (Solo)
- **Minggu 1**: Jalankan batch keying/despill/trim WAV + kunci skala/perspektif + generate aset Paket 1 (4 toko oblique, `mc_female_walk 4×4`, interior, fix `dark/light` VFX).
- **Minggu 2**: Setup Godot 4: tile bank `temperate_meadow` + rumah + toko + interior + player/NPC `4×4` + kamera/siang-malam.
- **Minggu 3**: Integrasi dialog LLM Stardew UI (`ui_dialogue_box`, StyleBox, input, portrait neutral + ekspresi inti) + title screen parallax + logo.
- **Minggu 4**: Combat sihir (`fire`/`water`/`wind` + grimoire + `moss_slime`) + normalisasi SFX/2 BGM + playtest & polish vertical slice.
