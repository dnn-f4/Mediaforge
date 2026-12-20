# Audit Audio SFX Pack — Kategori I

- **Cakupan**: **48 file WAV** di `public/assets/audio/rpg_essentials/` (`Battle` 10, `UI/Menu` 10, `Movement` 12, `Atk Magic` 8, `Buffs/Heals` 8) + `Cover.png`.
- **Bukti data**: `audit/audio.csv` (48 baris lengkap: durasi, sample rate, bit depth, channels, peak, RMS, clipping, silence).

## 1. Statistik Teknis (`TERUKUR`)
- **Format seragam**: **48/48** file adalah **WAV 44100 Hz / 24-bit / Stereo (2 kanal)**.
- **Clipping**: **0 / 48** file mengalami clipping! *(Kualitas rekaman sangat bersih.)*
- **Median loudness**: **RMS `-32.4 dBFS`**, **Peak `-11.6 dBFS`**.
- **Outlier `>6 dB` dari median RMS (10 file)**:
  - **Terlalu pelan (7 file, `12_Player_Movement_SFX`)**: `42_Cling_climb_03` (`-14.6 dB`), `03_Step_grass_03` (`-12.6 dB`), `08_Step_rock_02` (`-12.0 dB`), `12_Step_wood_03` (`-10.8 dB`), `14_Step_water_02` (`-9.5 dB`), `30_Jump_03` (`-8.5 dB`), `45_Landing_01` (`-7.0 dB`). *(Mayoritas akibat tail diam `359–631 ms` pada klip pendek `0.67s`!)*
  - **Terlalu keras (3 file)**: `45_Charge_05` (**`+10.5 dB`**, peak `-3.7 dBFS`!), `30_Earth_02` (`+7.6 dB`), `21_Debuff_01` (`+7.0 dB`).
- **Ekor diam (`trailing silence`) panjang (>1,5 detik)**:
  - `45_Charge_05.wav`: **2.225 ms** (dari 5.33s)
  - `55_Encounter_02.wav`: **2.201 ms** (dari 5.33s)
  - `39_Absorb_04.wav`: **1.716 ms** (dari 4.00s)
  - `13_Ice_explosion_01.wav`: **1.518 ms** (dari 2.67s)
  - `88_Teleport_02.wav`: **1.506 ms** (dari 4.00s)
- **Looping**: Tidak ada file ambience/langkah looping mulus; semua adalah one-shot SFX.

## 2. Cakupan vs Kebutuhan Game (`TARGET vs ADA vs KURANG`)
| Kategori | Ada | Kurang Penting | Status |
|---|---|---|---|
| Gerak (langkah rumput/batu/kayu/air, lompat, mendarat, renang, selam, teleport) | 12 | Langkah pasir/salju/lumpur/gua/indoor, buka pintu/peti/laci | SEBAGIAN |
| Pertanian / Slice of Life (cangkul, siram, tanam, panen, pancing, masak, tebang, tambang, tidur) | 0 | **SEMUA** | **TIDAK ADA** |
| Pertarungan (slash, claw, bite, hit, block, miss, flee, encounter, death) | 10 | Suara unik monster (slime, serigala, goblin, harpy, **auman/napas naga Vharnox**) | SEBAGIAN |
| Sihir (fire, ice, thunder, water, wind, earth, charge, poison) | 8 | **LIGHT & DARK khusus**, buka/balik halaman grimoire, shield, summon, ultimate, beam | SEBAGIAN |
| Buff/Heal (heal, atk/def buff, debuff, revive, absorb, sleep, speed) | 8 | Level up, quest complete | OK |
| UI/Menu (hover, confirm, decline, denied, use item, equip/unequip, buy/sell, pause/unpause) | 10 | **Blip dialog per huruf (suara NPC)**, tab switch, notifikasi, surat, "LLM berpikir" | SEBAGIAN |
| Romansa & Emosi (hadiah, hati naik, lonceng nikah, sorak, tawa bayi) | 0 | **SEMUA** | **TIDAK ADA** |
| Ambience & Cuaca (siang/malam, hutan, pantai, gurun, salju, gua, hujan, petir, angin) | 0 | **SEMUA** | **TIDAK ADA** |
| **MUSIK (BGM)** (judul, 4 musim desa, biome, malam, battle, boss, romansa, sedih, nikah, kredit) | **0** | **12–16 track BGM** | **TIDAK ADA** |

## 3. Pemetaan Event Sementara (Aset yang Ada)
- `ui_hover` → `001_Hover_01.wav` | `ui_confirm` → `013_Confirm_03.wav` | `ui_back` → `029_Decline_09.wav` | `ui_error` → `033_Denied_03.wav`
- `player_step_*` → `03_Step_grass_03` / `08_Step_rock_02` / `12_Step_wood_03` / `14_Step_water_02`
- `magic_fire` → `04_Fire_explosion_04_medium` | `magic_water` → `22_Water_02` | `magic_wind` → `25_Wind_01` | `magic_earth` → `30_Earth_02`
- `magic_light` (sementara) → `02_Heal_02` / `30_Revive_03` | `magic_dark` (sementara) → `21_Debuff_01` / `39_Absorb_04`
- `boss_roar` / `battle_start` → `55_Encounter_02`

## 4. Lisensi & Draf `CREDITS.md`
Paket `RPG_Essentials_Free` adalah aset pihak ketiga. **Ketentuan lisensi belum terverifikasi dari file sumber** — harap periksa halaman distribusi asli paket ini sebelum rilis komersial.

```markdown
# CREDITS (Draf — Lengkapi Sebelum Rilis)
- **SFX Pack**: RPG Essentials Free (`public/assets/audio/rpg_essentials/`)
  - Kreator/Penerbit: [ISI DARI SUMBER ASLI]
  - URL Sumber: [ISI DARI SUMBER ASLI]
  - Lisensi: [CC0 / CC-BY / Komersial? VERIFIKASI]
  - Wajib Atribusi?: [YA / TIDAK]
```

## 5. Tabel Temuan (Format Prompt 0)

| ID | Kategori | Aset (path) | Jenis | Tingkat | Bukti | Bukti-level | Dampak ke game | Perbaikan | Usaha |
|---|---|---|---|---|---|---|---|---|---|
| I-01 | Audio | BGM / Musik (seluruh game) | KURANG | BLOCKER | 0 file musik dari target 12–16 track | TERUKUR | Game hening tanpa suasana judul, desa, battle, boss, & romansa | BUAT_ULANG (sourcing BGM berlisensi) | besar |
| I-02 | Audio | Ambience, cuaca & blip suara dialog | KURANG | PENTING | 0 ambience, 0 cuaca, 0 blip dialog NPC | TERUKUR | Dunia terasa mati & dialog LLM sunyi | BUAT_ULANG / KODE (blip synth prosedural) | sedang |
| I-03 | Audio | SFX pertanian, romansa, Light/Dark, grimoire, monster | KURANG | PENTING | 0 SFX tani/romansa/grimoire/Light-Dark khusus | TERUKUR | Aktivitas slice of life & sihir Light/Dark kurang punch | BUAT_ULANG (sourcing SFX) | sedang |
| I-04 | Audio | 10 outlier loudness & 5 file tail diam >1,5s | TEKNIS | OPSIONAL | `45_Charge_05` +10.5 dB & tail 2.22s; 7 langkah -7 s/d -14.6 dB | TERUKUR | Volume SFX melompat & boros memori WAV | PROSES (trim silence + normalize -16 LUFS / -3 dB peak) | kecil |
| I-05 | Audio | `Cover.png` / lisensi paket | TEKNIS | OPSIONAL | Belum ada `LICENSE.txt` / atribusi terverifikasi | TERUKUR | Risiko kepatuhan lisensi saat rilis komersial | MANUAL (verifikasi sumber asli) | kecil |

## 6. Ringkasan Skor & 5 Temuan Paling Kritis
- **Skor Kesiapan Audio**: **4.0 / 10** *(48 SFX kualitas rekaman bersih tanpa clipping, siap dipakai untuk vertical slice pertarungan & UI! Tapi **0 musik, 0 ambience, 0 dialog blip, 0 SFX tani/romansa**.)*
- **5 Temuan Paling Kritis**: I-01 (0 musik/BGM), I-02 (0 ambience/blip dialog), I-03 (0 SFX tani/romansa/Light-Dark), I-04 (10 outlier loudness + tail diam panjang), I-05 (verifikasi lisensi pihak ketiga).
- **TARGET vs ADA vs KURANG**: SFX dasar 48 ada (cukup untuk combat/UI dasar); **Musik 0/12–16**; **Ambience 0/10+**; **SFX tani/romansa/dialog 0/25+**.
