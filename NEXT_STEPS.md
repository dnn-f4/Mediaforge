# Aetheria: Demo Version — Next Steps & Image Generation Handoff

Dokumen ringkas ini dipakai untuk melanjutkan **RPG Asset Studio** setelah di-push ke GitHub.

## Yang Sudah Selesai
- **44/44 Potret Native 3:4 (Opsi A)** — 11 karakter × 4 ekspresi (`happy`, `blush`, `angry`, `sad`).
- **11/11 Walk Sheet 4×4 Fixed** — MC Female/Male PNG + 9 NPC romansa/kota (`Kael`, `Mira`, `Elara`, `Sera`, `Rhea`, `Darius`, `Lyra`, `Fiora`, `Rowan`).
- **9/9 Companion Combat/Cast 4×4** — seluruh 9 companion sudah tersedia.
- **6/6 Penduduk Desa (Non-Interactable)** — Grandpa, Grandma, Farmer, Market Woman, Town Guard, Child Boy (tanpa potret).
- **Landmark, Desa & Farmstead** — Academy, Dungeon Gate, Dragon Lair, Guild, Cathedral, Dark Tower, Greenhouse, Town Hall, Plaza Fountain, Barn Day/Night, Farm Animals, 4-Season Crops, Farm Tools Icons & MC Tool Sheets.
- **5/6 VFX Elemen Bebas Teks** — `Dark`, `Fire`, `Water`, `Wind`, `Earth` (semua pada latar `#000000` murni) + Grimoire, Enemy Attacks, Particles.
- **Audio** — 1 BGM Desa Loop (MP3) + 48 SFX WAV.
- **Animation Preview Studio** — preview animasi jalan (termasuk `All 4 Dirs` & `Flip H`), VFX (termasuk tombol `Download Alpha PNG`), dan monster/boss dengan slicer `Auto Bounds` berbasis valley detection.

## 1. Prioritas Image Generation (saat kuota pulih)
- [ ] **Light VFX Clean (tanpa teks)** — gunakan `p1_dark_magic_vfx_fixed` + `p1_fire_magic_vfx_clean` sebagai referensi. Jangan masukkan `p1_light_magic_vfx_fixed` agar label teks tidak ikut terbawa.
- [ ] **Earth VFX Row 8 Fix** — bersihkan kotak tanah cokelat pada baris 8 kol 1–4. *(Opsional)* rapikan siluet kecil di `Water` baris 6 kol 4–6 dan awan gelap di `Wind` baris 8 kol 1–4.
- [ ] **Kandang Ayam (Flat-Front 3/4 Oblique)** — Day + Night searah Lumbung (`p1_farm_barn_day_night`). Versi isometrik lama sudah dihapus.
- [ ] **Props Dungeon & Boss Telegraph** — pintu dungeon buka/tutup & sakelar, peti harta/jebakan/pilar terpisah, dan telegraph lingkaran merah boss.
- [ ] **Gerbang Desa, Jembatan & Ground Tiles** — gerbang desa, jembatan kayu/batu, tile tanah farmland seamless kering/basah, autotile transisi antar-biome, flat ground Crystal Grove, serta pohon/batu/herbal terpisah.
- [ ] **Sprite Hamil & Anak/Bayi** — walk cycle 4×4 di latar `#FF00FF` untuk fitur romansa menikah → punya anak.
- [ ] *(Opsional)* Varian 4 musim bangunan/alam liar, monster tambahan (gurun/tundra/rawa), portal/pos penjaga, parallax `L1/L3/L5`, dan 21+ NPC tambahan menuju target 30 NPC.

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
- [ ] Catatan minor: **Lyra** walk (mirror baris 3 → 2 bila perlu), **Fiora** combat baris 2 kol 2–3, **Farmer** walk baris 4 kol 1, **Guard** walk baris 2 (tombak).
