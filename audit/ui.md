# Audit UI dan HUD — Kategori G

- **Cakupan**: 8 sheet UI modular (`ui_*`) + 3 sheet UI legacy (`dialogue_ui_sheet`, `general_ui_sheet`, `hud_overlay_sheet`) = **11 file**.
- **Bukti visual & data**: `audit/ui.csv`, `audit/contact_G_H/all_ui_sheets.png`, `audit/contact_G_H/ui_icons_emotes_small.png`.

## 1. Kebutuhan vs ADA (`VISUAL` + `TERUKUR`)

| Kelompok | Item | Status | Sumber Aset / Catatan |
|---|---|---|---|
| **Dialog** | Kotak dialog lebar | **OK** | `ui_dialogue_box` (bersih tanpa teks) |
| Dialog | Bingkai potret & papan nama pita | **OK** | `ui_dialogue_box` |
| Dialog | Kotak & bar pilihan (normal/terpilih/nonaktif) | **SEBAGIAN** | `ui_dialogue_choices` (kuning/amber/abu; **bingkai merah-oranye terpilih belum ada** → tint/StyleBox) |
| Dialog | Panah lanjut & tombol tutup (`X`) | **OK** | `ui_dialogue_choices`, `ui_inventory_panel` |
| Dialog | Tombol `?`, tiga titik `...`, kartu topik (4 status) | **SEBAGIAN** | Hanya ada di `dialogue_ui_sheet` legacy (**ada teks placeholder "new/normal/used"**!); tidak ada di `ui_*` v2 |
| Dialog | Kolom input teks bebas LLM | **TIDAK ADA** | Perlu dibuat lewat StyleBox/`LineEdit` Godot |
| Dialog | Ikon niat (8), ikon hubungan (4), candle energi sosial, bubble emosi (8) | **OK** | `ui_dialogue_icons_emotes_v2.png` (sangat tajam!) |
| Dialog | Ikon hubungan versi kosong/setengah/penuh | **SEBAGIAN** | Ada hati kosong→penuh di `ui_icons_seasons_pack_v2.png` (5 tahap); 3 dimensi lain 1 ikon saja |
| Dialog | Kursor (panah, tangan, tongkat sihir, I-beam) | **SEBAGIAN** | 3/4 ada; **I-beam kurang** |
| **HUD** | Jam + kalender + cuaca + musim + uang | **OK** | `ui_hud_clock_gold` + `ui_icons_seasons_pack_v2` |
| HUD | Bar energi, mana, hati nyawa, hotbar 10 slot, penanda quest `!` | **OK** | `ui_hud_bars_hotbar_v2.png` (**16-bit PNG** → konversi 8-bit) |
| **Menu** | Inventaris 6×4 & 5 tab | **OK** | `ui_inventory_panel` (bersih!) |
| Menu | Spell wheel 6 elemen | **OK** | `ui_spell_wheel` (api, air, angin, tanah, cahaya, gelap — bersih!) |
| Menu | Peta/minimap, jurnal NPC & quest | **SEBAGIAN** | Ada template kasar di `general_ui_sheet` legacy (ber-teks "Quest Log") |
| Menu | Layar hubungan, toko, crafting/memasak, pengaturan (slider/toggle/API key), save/load, pause, tombol menu judul, tooltip, notifikasi, kalender ultah, layar kencan, loading screen | **TIDAK ADA** | **Mayoritas bisa dibuat lewat Godot `StyleBoxTexture` 9-slice** dari bingkai `ui_dialogue_box` & `ui_inventory_panel`! |

- **Ringkasan hitung**: ~**35** kebutuhan UI; **13 OK**, **7 SEBAGIAN**, **15 TIDAK ADA** (~11 dari yang kurang cukup dibangun lewat **KODE/StyleBox** dari aset 9-slice yang ada, ~4 butuh aset khusus/ikon tambahan).

## 2. Kualitas, Konsistensi & Margin 9-Slice Usulan (`VISUAL`)
- **Gaya**: **SANGAT KONSISTEN** di seluruh 8 file `ui_*` (kayu gelap cokelat tua, sudut kuningan ber-paku, isi krem hangat).
- **Keterbacaan 32px (`ui_icons_emotes_small.png`)**: **SANGAT JELAS** — semua ikon niat, bubble emosi, lilin, dan kursor sangat terbaca!
- **Catatan visual kritis `ui_dialogue_icons_emotes_v2.png`**: ada **pita pink sangat tipis berbeda warna** di belakang tiap baris ikon di dalam latar `#FF00FF`! Saat keying, jangan gunakan `fuzz=0%` murni — pakai `fuzz=12–15%` (aman karena ikon memakai outline hitam gelap).
- **Margin 9-Slice usulan** (pada skala gambar mentah, sesuaikan pasca-crop tiap panel):
  - `ui_dialogue_box` (kotak dialog bawah): `L=28, R=28, T=28, B=28` (sudut paku logam ~22px).
  - `ui_dialogue_box` (bingkai potret): `L=22, R=22, T=22, B=22`.
  - `ui_dialogue_choices` (bar opsi): `L=20, R=20, T=16, B=16`.
  - `ui_hud_clock_gold` (kotak uang): `L=18, R=18, T=16, B=16`.
  - `ui_inventory_panel`: **TIDAK ideal untuk 9-slice bebas** karena tab atas + sudut ornamen besar menempel di tepi; pakai sebagai panel statis atau pisahkan tab!
  - `ui_spell_wheel`: **radial statis**, bukan 9-slice.

## 3. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| G-01 | UI | `dialogue_ui_sheet`, `general_ui_sheet`, `hud_overlay_sheet` | CACAT | PENTING | 3 sheet legacy memuat teks placeholder ter-bake (`Normal/Selected`, `Quest Log`, `Sunny`, `GOGOGO`) | VISUAL | Tak bisa langsung dipakai tanpa menggambar ulang; sebaiknya gunakan versi `ui_*` v2 | PROSES (ganti dgn `ui_*` v2) | kecil |
| G-02 | UI | `ui_dialogue_choices` | KURANG | PENTING | Bar opsi terpilih berwarna amber/kuning, belum ada bingkai **merah-oranye** khas Stardew | VISUAL | Kontras seleksi menu dialog kurang menonjol | KODE (StyleBox border / shader tint) | kecil |
| G-03 | UI | Komponen UI LLM & Menu (~15 item) | KURANG | PENTING | Belum ada tombol `?`, `...`, kartu topik bersih, kolom input teks, slider/toggle pengaturan, panel save/load/toko/kencan | VISUAL | Alur LLM dialog & menu utama butuh widget tambahan | KODE (StyleBox 9-slice) + BUAT_ULANG minor | sedang |
| G-04 | UI | `ui_hud_bars_hotbar_v2.png` & `ui_dialogue_icons_emotes_v2.png` | TEKNIS | OPSIONAL | `ui_hud_bars_hotbar_v2` berformat **16-bit PNG**; `ui_dialogue_icons_emotes_v2` memiliki pita pink tipis di sekitar baris ikon | TERUKUR+VISUAL | Key `fuzz=0%` menyisakan pita pink; 16-bit memperbesar ukuran file | PROSES (konversi 8-bit + fuzz 12%) | kecil |
| G-05 | UI | 5 file `ui_*` berformat JPG (`dialogue_box`, `choices`, `clock_gold`, `inventory`, `spell_wheel`) | TEKNIS | OPSIONAL | JPEG 4:2:0 tanpa alpha (`bg_std 4.4–6.9`) | TERUKUR | Fringe tipis mungkin muncul di sudut ornamen 9-slice | PROSES (key + despill) | kecil |

## 4. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan UI & HUD**: **7.6 / 10** *(KATEGORI TERKUAT DI SELURUH ASET! 8 file `ui_*` bersih tanpa teks, gaya sangat konsisten, ikon 32px tajam, siap membentuk HUD/dialog Stardew dengan sedikit StyleBox tambahan di Godot.)*
- **5 Temuan Paling Kritis**: G-01 (3 sheet legacy ber-teks), G-03 (input teks/settings/kartu topik bersih), G-02 (border merah-oranye opsi terpilih), G-04 (pita pink v2 & 16-bit PNG), G-05 (5 `ui_*` masih JPG).
- **TARGET vs ADA vs KURANG**: ~35 elemen UI / **13 OK** + **7 SEBAGIAN** / **15 KURANG** (mayoritas dapat diselesaikan lewat **KODE/9-slice** dari bingkai yang sudah ada!).
