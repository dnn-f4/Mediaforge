# Audit VFX, Grimoire, dan Partikel — Kategori F

- **Cakupan**: 6 VFX elemen + `grimoire_spellbook_sheet` + `enemy_attack_vfx_sheet` + `particles_env_vfx_sheet` + `title_light_fx_sheet` (seluruhnya `1024×1024` JPG 4:2:0 latar hitam).
- **Bukti visual & data**: `audit/vfx.csv`, `audit/contact_E_F/vfx_6_elements.png`, `audit/contact_E_F/vfx_grimoire_enemy_particles_title.png`, `audit/before_after/04_fire_vfx_lumakey_before_after.png`.

## 1. Matriks 6 Elemen × 8 Efek (`VISUAL` dari `vfx_6_elements.png`)

| Elemen | Cast Circle | Basic Bolt | Charged Shot | Beam | Area Spell | Summon/Buff | Shield | Ultimate | Label Teks | Noise Hitam (%) |
|---|---:|---:|---:|---|---|---|---|---|---|---:|
| `fire` | 8 | 7 | 7 | **1 strip** | 8 | 7 | 6 | 8 | **YA** (8 baris) | 10.4% |
| `water` | 8 | 8 | 8 | 7 frame | 8 | 8 | 6 | 8 | **YA** (8 baris) | **17.2%** |
| `wind` | 8 | 8 | 8 | **1 strip** | 8 | 8 | 6 | 8 | **YA** (8 baris) | **16.3%** |
| `earth` | 8 | 8 | 8 | 7 frame | 8 | 8 | 7 | **4 (+kotak krem!)** | **YA** (8 baris) | 12.5% |
| `light` | 6 | 6 | 5 | **1 strip** | **2–3 (berbagi baris!)** | **3 (berbagi baris!)** | 6 | 7 | **YA** (8 baris) | 7.7% |
| `dark` | 8 | **8 (+kotak abu!)** | 8 | **1 strip** | **1 frame besar** | 6 | 6 | **1 frame besar** | **TIDAK** | 12.9% |

> **Cacat VISUAL berat ditemukan!**
> - **`dark_magic_vfx`**: baris 2 kanan (frame 6–8 `BASIC BOLT`) memiliki **KOTAK ABU-ABU TERANG** di belakang partikel ungu/hitam — akan tampil sebagai kilatan persegi abu-abu di game! Selain itu `AREA SPELL` & `ULTIMATE` hanya **1 gambar besar** (tidak beranimasi multi-frame).
> - **`earth_magic_vfx`**: baris 8 col 1 (`ULTIMATE`) memiliki **kotak tanah krem solid** di latar.
> - **`light_magic_vfx`**: `AREA SPELL` dan `SUMMON / BUFF` **berdesakan di satu baris yang sama** sehingga hanya 2–3 frame masing-masing!
> - **5 dari 6 elemen** memiliki **label teks putih ter-bake** (hanya `dark` yang bersih dari teks).

## 2. Grimoire, Efek Musuh & Partikel (`VISUAL`)
- **`grimoire_spellbook_sheet` (8 baris × 8 kolom, bukan 10 baris)**:
  - Ada: idle tutup (baris 1), buka (baris 2), balik halaman (baris 3), fire cast (baris 4), light swirl (baris 5), tutup ulang/duplikat hover (baris 6), **6 varian warna elemen + 2 ekstra** (baris 7), rotasi samping/belakang (baris 8).
  - Kurang dari spesifikasi 10 baris: animasi hover/melayang terpisah yang tegas, animasi charged & ultimate buku khusus (non-fire).
- **`enemy_attack_vfx_sheet` (tanpa teks! `dark_noise=7.9%`)**:
  - **OK**: lingkaran telegraph merah (5), garis telegraph (4), cakar (3), fireball (4), racun (4), shadow bolt (4), shockwave (4), wind blade (8), duri/thorn (6), dragon breath (6).
  - Kurang: **telegraph kerucut (cone)**.
- **`particles_env_vfx_sheet` (tanpa teks! `dark_noise=9.4%`)**:
  - **OK**: hit sparks, heal `+`, koin emas, mana, status (burn, poison, freeze, stun, charm, sleep), dash, death/poison skull, level-up pillar, hati/konfeti romansa, kelopak/daun/salju/hujan musim, debu/langkah/ciprat air.
- **`title_light_fx_sheet` (tanpa teks! `dark_noise=12.6%`)**:
  - **OK**: 3 sinar god-rays, kilau sparkle (6), kelopak bunga (6), lens glare (6). Siap Add blend.

## 3. Efek Tambahan yang Belum Ada (`VISUAL`)
- Efek senjata NPC melee (tebasan pedang Kael, palu Rhea, panah Rowan)
- Efek cuaca layar penuh (kabut, overlay badai/petir)
- Efek memasak / memancing / panen
- Efek khusus boss fase 2 & **cut-in ultimate**

## 4. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| F-01 | VFX | `dark_magic_vfx_sheet` | CACAT | BLOCKER | **Kotak abu-abu terang** ter-bake di belakang frame 6–8 `BASIC BOLT`; `AREA SPELL` & `ULTIMATE` hanya 1 frame | VISUAL | Kilatan persegi abu merusak blend mode Add & sihir gelap tak beranimasi | MANUAL / BUAT_ULANG | sedang |
| F-02 | VFX | `{fire,water,wind,earth,light}_magic_vfx_sheet` | CACAT | PENTING | Label teks putih ter-bake di 8 baris per sheet (kecuali `dark`) | VISUAL | Teks label muncul saat spell dimainkan jika tak di-crop | PROSES | kecil |
| F-03 | VFX | `light_magic_vfx_sheet` & `earth_magic_vfx_sheet` | CACAT | PENTING | `light`: Area & Summon berbagi 1 baris; `earth`: Ultimate col 1 punya latar kotak krem | VISUAL | Animasi Light Area terlalu pendek; Ultimate Earth ada kotak krem | PROSES (crop) / BUAT_ULANG | sedang |
| F-04 | VFX | `fire/wind/light/dark` (`BEAM`) | CACAT | PENTING | Beam berupa 1 strip panjang tak terpotong ke sel awal/loop/akhir | VISUAL | Sulit di-loop dinamis mengikuti jarak target | PROSES (slice 3 bagian) / KODE (NinePatch/scroll) | kecil |
| F-05 | VFX | Seluruh 10 sheet VFX JPG | TEKNIS | PENTING | Noise hitam JPEG **7.7%–17.2%** (`water` 17.2%, `wind` 16.3%, `grimoire` 15.4%) | TERUKUR | Persegi redup terlihat bila tidak diberi black-cut threshold | KODE (shader threshold `0.06–0.08` + Add blend) | kecil |
| F-06 | VFX | `grimoire_spellbook_sheet` | KURANG | OPSIONAL | Hanya 8 baris (bukan 10); baris 6 sangat mirip baris 1 (duplikat) | VISUAL | Kurang pose charged/ultimate multi-elemen | OPSIONAL / BUAT_ULANG | kecil |
| F-07 | VFX | Efek senjata companion, telegraph cone, cuaca penuh, fishing/cooking, cut-in | KURANG | OPSIONAL | Tidak ditemukan pada 10 sheet | VISUAL | Polish combat & slice of life berkurang | BUAT_ULANG | sedang |

## 5. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan VFX & Grimoire**: **6.8 / 10** *(salah satu kategori TERKUAT secara visual — `fire`, `water`, `wind`, `enemy_attack`, `particles_env`, dan `title_light_fx` sangat kaya & spektakuler! Hanya ternodai label teks, noise hitam JPEG, kotak abu di `dark`, dan penggabungan baris di `light`.)*
- **5 Temuan Paling Kritis**: F-01 (kotak abu & 1-frame di `dark`), F-02 (label teks 5 sheet), F-03 (`light` berbagi baris + kotak krem `earth`), F-05 (noise hitam 7.7–17.2%), F-04 (beam strip tunggal).
- **TARGET vs ADA vs KURANG**: 6 elemen × 8 efek = **48 baris** target / **~44 baris usable** (setelah crop teks) / **4 baris rusak berat atau 1-frame** (`dark` bolt akhir, `dark` area/ult, `light` area/summon, `earth` ult). Grimoire **8/10 baris**.
