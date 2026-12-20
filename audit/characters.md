# Audit Sprite Karakter dan NPC — Kategori C

- **Cakupan**: 11 sheet jalan (`*_walk_sheet_*.jpg`) + 2 sheet combat (`mc_female_combat_sheet`, `mc_male_combat_sheet`).
- **Bukti visual & data**: `audit/characters.csv`, `audit/contact_C_D/all_walk_sheets.png`, `audit/contact_C_D/both_combat_sheets.png`, `audit/contact_C_D/readability_64px.png`.

## 1. Struktur Grid Nyata & Kelengkapan Animasi (`VISUAL` + `TERUKUR`)

| Karakter | Grid Walk Nyata | Jalan 4 Arah | Idle | Cast / Combat | Hurt / KO / Victory | Bicara/Duduk/Kerja/Tidur | Arah & Kualitas Frame |
|---|---|---|---|---|---|---|---|
| `mc_female` | `6×4` | **CACAT** (tercampur) | TIDAK ADA | ADA (`5–6×5`, sel KO tak seragam) | ADA (KO, victory, dodge) | TIDAK ADA | **Arah tercampur parah** di semua baris (`dup=3`) |
| `mc_male` | **`4×4`** | OK (rapi 4 kolom) | TIDAK ADA | ADA (6–7×6 tak bergrid) | ADA (KO, victory, dodge) | TIDAK ADA | **Sangat rapi** (bawah, kiri, kanan, depan); combat baris 2 sangat padat/kecil |
| `npc_darius` | `6×4` | **SEBAGIAN** | TIDAK ADA | TIDAK ADA | TIDAK ADA | TIDAK ADA | Rapi kecuali baris 4 col 1 & 4 menampilkan wajah/samping |
| `npc_elara` | **`4×4`** | OK (rapi 4 kolom) | TIDAK ADA | TIDAK ADA | TIDAK ADA | TIDAK ADA | **Sangat rapi** 4 arah jelas |
| `npc_fiora` | `6×4` | **SEBAGIAN** | TIDAK ADA | TIDAK ADA | TIDAK ADA | TIDAK ADA | Baris 1 col 6 menghadap belakang; sebagian frame mirip |
| `npc_kael` | `6×4` | **SEBAGIAN** | TIDAK ADA | TIDAK ADA (padahal pendekar!) | TIDAK ADA | TIDAK ADA | Pedang & arah flip bercampur di baris 1 & 4 |
| `npc_lyra` | `6×4` | **SEBAGIAN** | TIDAK ADA | TIDAK ADA | TIDAK ADA | TIDAK ADA | **`dup=13`** (hampir statis di baris 1–3); baris 1 col 6 belakang |
| `npc_mira` | `6×4` | **SEBAGIAN** | TIDAK ADA | TIDAK ADA | TIDAK ADA | TIDAK ADA | Baris 1 col 6 belakang; baris 4 campur samping/belakang |
| `npc_rhea` | **`4×4`** | OK (rapi 4 kolom) | TIDAK ADA | TIDAK ADA (padahal pandai besi!) | TIDAK ADA | TIDAK ADA | **Sangat rapi** 4 arah jelas |
| `npc_rowan` | **`7×4`** | **SEBAGIAN** | TIDAK ADA | TIDAK ADA (padahal pemanah!) | TIDAK ADA | TIDAK ADA | **7 kolom** (terlalu sempit/berdesakan) |
| `npc_sera` | **`4×4`** | OK (rapi 4 kolom) | TIDAK ADA | TIDAK ADA | TIDAK ADA | TIDAK ADA | **Sangat rapi** 4 arah jelas |

> **Temuan grid penting (`VISUAL`)**: Tidak semua sheet `walk` memakai `6×4`! Empat sheet (`mc_male`, `elara`, `rhea`, `sera`) memakai **`4×4`** (dan justru **jauh lebih bersih arahnya**!), satu sheet (`npc_rowan`) memakai **`7×4`**, dan enam lainnya memakai `6×4`. *(Nilai `jitY=34–62px` di `characters.csv` pada 4 sheet `4×4` adalah artefak asumsi grid 6×4 skrip otomatis — secara visual keempatnya justru rapi!)*

## 2. Konsistensi Identitas vs Portrait & Keterbacaan 64px (`TERUKUR` + `VISUAL`)
- **Tinggi karakter (`÷4`)**: **56.8–61.8 px** (`±4.2%`) — **SANGAT KONSISTEN**.
- **Kemiripan histogram warna Walk vs Portrait (`TERUKUR`)**:
  - Sangat tinggi (`≥0.87`): `kael` (**0.988**), `mc_male` (**0.965**), `rhea` (**0.963**), `elara` (0.895), `rowan` (0.885), `lyra` (0.882), `fiora` (0.877), `mc_female` (0.872).
  - Sedang (`0.75–0.86`): `darius` (0.775), `sera` (0.753 — rambut biru tua vs apron/jubah terang).
  - Terendah: `mira` (**0.648** — di walk sheet apron putih & baju merah cerah, sedangkan di portrait nuansa hangat krem-merah marun lebih dominan).
- **Keterbacaan 64px (`VISUAL`, `readability_64px.png`)**: **SEMUA 11 karakter terbaca jelas & unik** (siluet, warna rambut, aksesori seperti kacamata Sera, kacamata las Rhea, pedang Kael, busur Rowan).

## 3. Yang Belum Ada (Konfirmasi Pasti)
| Item | Target | Ada | KURANG |
|---|---:|---:|---:|
| NPC unik | 30+ | 9 | **21+** |
| Combat sheet NPC companion | 9 (minimal 3–5 companion inti) | 0 | **5–9** |
| Animasi kerja/duduk/tidur/bicara NPC | 9 | 0 | **9** |
| Sprite hamil berjalan (MC cewek + 6 NPC wanita) | 7 | 0 | **7** |
| Sprite anak (bayi, balita, anak) + portrait | 3 tahap | 0 | **3+** |
| Animasi alat pertanian (cangkul, siram, kapak, beliung, pancing, panen, makan, angkat barang, renang) | 9 set (MC) | 0 | **9** |
| Kostum alternatif (musim dingin, pernikahan, tidur, pantai) | 4 set | 0 | **4** |
| Hewan ternak & peliharaan | 4–6 | 0 | **4–6** |
| Warga generik & pedagang desa | 6–10 | 0 | **6–10** |

## 4. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| C-01 | Karakter | `mc_female_walk_sheet`, `npc_{darius,fiora,kael,lyra,mira,rowan}_walk` | CACAT | BLOCKER | 6 sheet `6×4` + 1 sheet `7×4` memiliki arah bercampur antar-baris; `npc_lyra` `dup=13` frame statis | VISUAL+TERUKUR | Animasi jalan salah arah / tampak kaku | PROSES (remap) / BUAT_ULANG ke `4×4` | sedang |
| C-02 | Karakter | Combat NPC companion (9 NPC) | KURANG | BLOCKER | 0 sheet combat untuk seluruh NPC termasuk Kael (pedang), Rowan (busur), Rhea (palu) | TERUKUR | Sistem companion ikut bertarung terhalang | BUAT_ULANG | besar |
| C-03 | Karakter | 21+ NPC tambahan | KURANG | BLOCKER | Target 30+ NPC, baru ada 9 | TERUKUR | Desa & ekosistem sosial/gosip kurang ramai | BUAT_ULANG | besar |
| C-04 | Karakter | `mc_female_combat_sheet` & `mc_male_combat_sheet` | CACAT | PENTING | Sel `mc_female` tak seragam (KO lebih pendek/lebar); `mc_male` tanpa garis grid dengan 6–7 kolom padat & sprite baris 2 mengecil | VISUAL | Pemotongan otomatis gagal; skala combat berloncatan | PROSES (slice manual) / BUAT_ULANG | sedang |
| C-05 | Karakter | Alat pertanian, hamil jalan, anak, jadwal (kerja/duduk/tidur), kostum | KURANG | PENTING | Seluruhnya **0 sheet** | TERUKUR | Gameplay slice of life, keluarga, & jadwal tidak lengkap | BUAT_ULANG | besar |
| C-06 | Karakter | `npc_rowan_walk_sheet` | TEKNIS | PENTING | Format `7×4` (bukan `4×4` atau `6×4`) menyebabkan sel sempit | VISUAL | Parser grid generik akan memotong `rowan` di tengah tubuh | PROSES (config grid per file) | kecil |

## 5. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Karakter & NPC**: **4.2 / 10** *(kualitas desain, siluet, & keterbacaan 64px sangat baik; tinggi 11 karakter seragam ±4.2%; namun 7/11 sheet walk bermasalah arah/kolom, 0 combat NPC, 0 alat tani, 0 sprite hamil/anak, dan kurang 21+ NPC).*
- **5 Temuan Paling Kritis**: C-01 (7 walk sheet campur/statis), C-02 (0 combat NPC), C-03 (kurang 21+ NPC), C-05 (0 alat tani/hamil/anak/jadwal), C-04 (grid combat MC tak seragam).
- **TARGET vs ADA vs KURANG**: Walk NPC 30+ target / 9 ada / **21+ kurang** (dan 7 sheet perlu remap/regenerasi `4×4`). Combat MC 2/2 ada (perlu slice manual). Combat companion 0/5–9. Alat tani 0/9. Hamil walk 0/7. Anak 0/3.
