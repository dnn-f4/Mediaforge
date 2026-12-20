# Audit Portrait Anime dan Ilustrasi Cerita — Kategori D

- **Cakupan**: **18 file** `src/assets/images/*_portrait*.jpg` (seluruhnya `896×1200`, JPEG 4:2:0) — terdiri dari **11 netral** (2 MC + 9 NPC) + **7 hamil** (MC cewek + 6 NPC wanita: Elara, Fiora, Lyra, Mira, Rhea, Sera).
- **Bukti visual & data**: `audit/portraits.csv`, `audit/contact_C_D/all_portraits.png`, `audit/before_after/03_mira_portrait_before_after.png`.

## 1. Matriks Ekspresi & Versi Hamil (`TERUKUR`)
Ekspresi wajib (minimal 6 untuk romansa/companion): `neutral`, `happy`, `blushing/shy`, `angry`, `sad`, `surprised`, `smirk/amused`, `tired`.

| Karakter | Neutral | Happy | Blush | Angry | Sad | Surprised | Smirk | Tired | Hamil |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `mc_female` | OK | — | — | — | — | — | — | — | OK |
| `mc_male` | OK | — | — | — | — | — | — | — | N/A |
| `npc_darius` | OK | — | — | — | — | — | — | — | N/A |
| `npc_elara` | OK | — | — | — | — | — | — | — | OK |
| `npc_fiora` | OK | — | — | — | — | — | — | — | OK |
| `npc_kael` | OK | — | — | — | — | — | — | — | N/A |
| `npc_lyra` | OK | — | — | — | — | — | — | — | OK |
| `npc_mira` | OK | — | — | — | — | — | — | — | OK |
| `npc_rhea` | OK | — | — | — | — | — | — | — | OK |
| `npc_rowan` | OK | — | — | — | — | — | — | — | N/A |
| `npc_sera` | OK | — | — | — | — | — | — | — | OK |

- **Total ekspresi (11 karakter × 6 ekspresi min)**: Target **66**, Ada **11** (hanya `neutral`), **KURANG 55 ekspresi**.
- **Versi hamil (7 wanita dewasa)**: Target **7**, Ada **7** (**100% lengkap**).
- **NPC tambahan + anak + warga generik**: Target **24+**, Ada **0**.
- **Ilustrasi cerita (CG)**: Target **12–20 CG** (pernikahan, kelahiran bayi, kencan/romansa non-eksplisit, adegan sedih/emosional, konfrontasi Vharnox, ending), Ada **0**, **KURANG 12–20 CG**.

## 2. Kualitas Artistik, Anatomi & Konsistensi (`VISUAL` + `TERUKUR`)
- **Gaya & Kepatuhan Konten**: **SANGAT KONSISTEN & AMAN**. Seluruh 18 portrait bergaya ilustrasi anime modern hangat yang seragam seperti satu ilustrator, seluruh karakter tampak dewasa (18+), tidak ada pose/pakaian eksplisit.
- **Kemiripan Identitas Netral vs Hamil (`TERUKUR`, cosine histogram)**:
  - **Sangat tinggi**: `rhea` (**0.994**), `elara` (**0.991**), `sera` (**0.986**), `lyra` (**0.974**), `mc_female` (**0.960**), `fiora` (**0.945**).
  - **Perbedaan mencolok**: **`mira` (0.837)** — apron putih terang pada netral berubah menjadi **krem/persik kemerahan** pada versi hamil, dan pencahayaan wajah sedikit berbeda (masih mudah dikenali sebagai Mira, tapi perlu penyelarasan minor).
- **Anatomi (`VISUAL` dari `all_portraits.png`)**: Mayoritas bersih dan proporsional. Tidak ada cacat mata asimetris berat. Cek lebih dekat pada jari tangan yang memegang gunting (`fiora` netral) & buku (`sera` netral) tetap wajar pada skala dialog.
- **Framing / Headroom (`TERUKUR`)**: Sebagian besar `2.3%–5.2%` (sangat pas untuk bingkai 3:4 Stardew dengan kepala sedikit menonjol di batas atas). Pengecualian minor: **`npc_rhea` (1.5%)** — kuncir kuda sangat mepet tepi atas!
- **Latar Teknis (`TERUKUR`)**: **KOREKSI dari dugaan awal** — seluruh **18 portrait** memiliki latar magenta/pink yang **sangat rata** (`bg_top_std = 2.7–4.7`, `bg_vert_grad = 0.4–3.2` — **SEMUA `BERSIH`**!). Uji `03_mira_portrait_before_after.png` membuktikan keying berjalan rapi.
- **Catatan khusus `npc_sera_pregnant_portrait`**: terdapat **bintik-bintik kilau kuning/emas mengambang** di latar belakang magenta → perlu filter pembuang komponen kecil/speck pasca-key agar tidak menjadi artefak mengambang di luar karakter.

## 3. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| D-01 | Portrait | 11 karakter (ekspresi) | KURANG | BLOCKER | Hanya tersedia `neutral` (11/66); kurang 55 ekspresi (`happy`, `blush`, `angry`, `sad`, `surprised`, dst.) | TERUKUR | Dialog emosional, komedi, & romansa terasa datar/kaku | BUAT_ULANG | besar |
| D-02 | Portrait | CG Cerita | KURANG | PENTING | 0 dari 12–20 CG (pernikahan, kelahiran, kencan, boss, ending) | TERUKUR | Puncak cerita emosional & harem kehilangan dampak visual | BUAT_ULANG | besar |
| D-03 | Portrait | 21+ NPC tambahan, anak, pedagang | KURANG | PENTING | 0 portrait untuk karakter di luar 9 NPC inti | TERUKUR | Hanya 9 NPC yang layak tampil di sistem dialog potret | BUAT_ULANG | besar |
| D-04 | Portrait | `npc_mira_pregnant_portrait` | TIDAK_KONSISTEN | OPSIONAL | `sim_vs_netral = 0.837` (apron putih berubah jadi persik kemerahan) | TERUKUR+VISUAL | Transisi ke status hamil terasa agak berubah warna kostum | PROSES (recolor apron) / MANUAL | kecil |
| D-05 | Portrait | `npc_sera_pregnant_portrait` | CACAT | OPSIONAL | Bintik kilau kuning mengambang di latar belakang magenta (`all_portraits.png`) | VISUAL | Partikel statis kuning ikut tampil saat dialog | PROSES (hapus speck luar silhouette) | kecil |
| D-06 | Portrait | `npc_rhea_portrait` & `pregnant` | TEKNIS | OPSIONAL | `headroom_pct = 1.5%` (paling mepet tepi atas di antara 18 portrait) | TERUKUR | Rambut rawan terpotong bingkai saat animasi bounce dialog | PROSES (pad canvas atas 40px) | kecil |
| D-07 | Portrait | Seluruh 18 portrait JPG | TEKNIS | OPSIONAL | Format JPEG 4:2:0 tanpa alpha (meski latar rata `std 2.7–4.7`) | TERUKUR | Risiko fringe pink sangat tipis di tepi rambut halus | PROSES (key + despill 1px) | kecil |

## 4. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Portrait**: **6.5 / 10** *(kualitas ilustrasi, konsistensi gaya, latar rata, dan kelengkapan 7/7 portrait hamil SANGAT BAGUS; nilai turun drastis semata karena hanya 1 ekspresi `neutral` dan 0 CG cerita).*
- **5 Temuan Paling Kritis**: D-01 (55 ekspresi hilang), D-02 (0 CG cerita), D-03 (0 portrait 21+ NPC/anak), D-04 (warna apron Mira hamil), D-05 (bintik kuning Sera hamil).
- **TARGET vs ADA vs KURANG**: Ekspresi (11 karakter × 6) = 66 target / 11 ada / **55 kurang**. Hamil = 7/7 (**0 kurang**). CG cerita = 12–20 target / 0 ada / **12–20 kurang**. Portrait NPC ekstra = 21+ target / 0 ada / **21+ kurang**.
