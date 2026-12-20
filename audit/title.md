# Audit Title Screen Parallax — Kategori H

- **Cakupan**: 5 lapisan scene (`title_l0_sky_sunrise`, `title_l2_floating_islands`, `title_l4_far_hills`, `title_l6_mid_hills_blossom`, `title_l7_foreground_heroes`, semua `1376×768` JPG) + `title_light_fx_sheet` (`1024×1024`).
- **Bukti visual & data**: `audit/seam_tests/title_all_2x_seams.png`, `audit/contact_G_H/title_rough_stack.png`.

## 1. Kelengkapan Lapisan
| Lapisan Target | File | Status | Catatan |
|---|---|---|---|
| L0 Langit sunrise | `title_l0_sky_sunrise` | **ADA** | Langit hangat + bintang + matahari kanan (tanpa awan) |
| L1 Awan tipis atas | — | **TIDAK ADA** | Bisa diekstrak/dipotong dari tepi awan `L2` + tint putih lembut |
| L2 Pulau melayang | `title_l2_floating_islands` | **ADA** | Kastil + air terjun + naga siluet; **kabut awan bawah bergradasi ke magenta** |
| L3 Awan besar tengah | — | **TIDAK ADA** | Sebagian awan besar sudah ter-bake di belakang kastil `L2` |
| L4 Bukit jauh | `title_l4_far_hills` | **ADA** | Kincir angin + desa jauh (**tertutup penuh oleh L6/L7 pada stack naif!**) |
| L5 Awan rendah | — | **TIDAK ADA** | Perlu sprite awan/kabut tipis (bisa via kode/shader noise) |
| L6 Bukit tengah sakura | `title_l6_mid_hills_blossom` | **ADA** | Rumah & pohon sakura; **tumpang tindih dengan pulau L2** |
| L7 Latar depan + hero | `title_l7_foreground_heroes` | **ADA** | Hero cewek+cowok + grimoire **ter-bake di tengah** |
| Sprite burung terpisah | — | **TIDAK ADA** | Hanya 1 naga kecil statis di `L2` |
| Animasi hero berjalan | — | **TIDAK ADA** | `L7` statis |
| Logo judul game | — | **TIDAK ADA** | Wajib dibuat/dipasang di Godot |
| Efek cahaya (rays/glare/petals) | `title_light_fx_sheet` | **ADA** | Bersih tanpa teks, siap Add blend |

## 2. Uji Teknis Seamless, Kecerahan & Komposisi (`TERUKUR` + `VISUAL`)

| Lapisan | LR Seam MAE | Seamless? | Mean Lum | Mean Sat | Top Magenta % | Catatan |
|---|---:|---|---:|---:|---:|---|
| `title_l0_sky_sunrise` | 6.4 | **BAIK** | 0.841 | 0.294 | 0.0% | Cerah hangat! Matahari statis di kanan (jangan di-scroll cepat) |
| `title_l2_floating_islands` | 9.0 | **BAIK** | 0.703 | 0.260 | 88.7% | Kabut awan bawah menyatu ke magenta → rawan halo pink saat key |
| `title_l4_far_hills` | 9.9 | **BAIK** | 0.851 | 0.134 | 100.0% | Sangat terang & pucat (cocok sebagai depth jauh) |
| `title_l6_mid_hills_blossom` | **15.1** | **SEDANG** | 0.604 | 0.543 | 100.0% | Pohon sakura/pagar di tepi kiri-kanan sedikit melompat saat 2× loop |
| `title_l7_foreground_heroes` | **19.5** | **SEDANG** | 0.398 | 0.598 | 100.0% | Hero ter-bake → **jangan di-scroll horizontal** (`parallax=0`) |

- **Komposisi visual (`title_rough_stack.png`)**: **LUAR BIASA CANTIK & HANGAT** — langsung terasa seperti layar judul RPG fantasi AAA pixel-art! Tidak suram sama sekali (`lum` L0–L6 = `0.60–0.85`).
- **Resolusi**: `1376×768` (~1.79:1, sangat dekat 16:9). Untuk `1920×1080` cukup scale ~1.4× (filter linear ringan atau nearest `2×` dari `960×540`).

## 3. Saran Komposisi (Tanpa Membuat Aset Baru)
- **Ambil awan dari `L2`**: crop area awan krem di belakang kastil `L2` lalu beri blur tipis/tint/alpha untuk lapisan **`L1` & `L5`**.
- **Atur ulang offset Y** `L2` sedikit ke atas & `L6` sedikit ke bawah agar **desa kincir angin `L4`** terlihat di antara bukit sakura dan pulau melayang.
- **Kunci `L0` & `L7` pada `scroll=0`** (atau geser kamera mouse tipis `±12px`) agar matahari & kedua hero tetap menjadi focal point; pakai partikel `title_light_fx_sheet` (kelopak bunga, sinar, kilau) + shader goyang rumput untuk membuat layar terasa hidup!
- **Yang tetap butuh aset baru**: **logo judul** dan (opsional) animasi burung/hero berjalan terpisah.

## 4. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| H-01 | Title | Logo judul game | KURANG | BLOCKER | 0 file logo judul | TERUKUR | Layar judul belum memiliki identitas judul game | BUAT_ULANG | kecil |
| H-02 | Title | `L1`, `L3`, `L5`, burung, hero animasi | KURANG | OPSIONAL | 5/8 lapisan ada; L1/L3/L5 & burung belum terpisah | VISUAL | Kedalaman parallax berkurang (sebagian bisa ditiru via crop `L2` & partikel) | KODE (crop/partikel) / BUAT_ULANG | kecil |
| H-03 | Title | `title_l2_floating_islands` | CACAT | PENTING | Kabut awan bawah bergradasi halus ke magenta (`top_mag=88.7%`) | VISUAL | Tepi bawah awan menjadi pink bila di-key sederhana | PROSES (alpha gradient mask) | kecil |
| H-04 | Title | `title_l6_mid_hills_blossom`, `title_l7_foreground_heroes` | TIDAK_KONSISTEN | PENTING | `lr_seam_mae=15.1` & `19.5`; hero ter-bake di L7; L4 tertutup penuh di stack naif | TERUKUR+VISUAL | Scroll horizontal menunjukkan patahan & hero ikut tergeser | KODE (L7 static + Y-offset + crossfade seam) | kecil |

## 5. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Title Screen**: **7.2 / 10** *(secara visual `title_rough_stack.png` sudah SANGAT MEMUKAU, hangat, dan tajam! Tinggal logo judul, penyesuaian offset Y/L7 static, dan mask halus pada awan L2.)*
- **5 Temuan Paling Kritis**: H-01 (logo judul belum ada), H-03 (halo magenta awan L2), H-04 (L7 static & L4 tertutup & seam L6), H-02 (awan L1/L3/L5 & burung).
- **TARGET vs ADA vs KURANG**: 8 lapisan parallax / **5 ada** / **3 kurang** (`L1, L3, L5`) + logo + burung.
