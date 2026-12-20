# Struktur Dunia & Paket Aset — Aetheria: Demo Version (Godot 4)

Dokumen ini menjadi **blueprint tunggal** pengelompokan aset supaya *world generation* tetap **terarah** (tidak acak tanpa arah) dan pengembangan aset selanjutnya selalu mengacu pada struktur yang sama.

## Prinsip Hybrid World Generation

1. **Ring 0 — Fixed Handcrafted Anchor (`(0,0)`):**
   - **Pedesaan (`village`)** dan **Pertanian (`farm`)** TIDAK diacak tata letaknya. Pintu rumah, toko, dan alun-alun tetap konsisten untuk jadwal NPC & narasi.
   - 4 jalan utama keluar dari Desa: Utara (Pegunungan/Akademi), Timur (Hutan/Dungeon), Selatan (Pantai/Rawa), Barat (Lahan Pertanian Player).
2. **Ring 1–3 — Procedural Noise Open World (`wild_biomes`):**
   - Dibangkitkan via `FastNoiseLite` (suhu + kelembapan + elevasi).
   - Ring 1: `enchanted_forest`, `farmland`.
   - Ring 2: `misty_swamp`, `tropical_beach`, `mountain_highlands`, `ancient_ruins`.
   - Ring 3: `sunbaked_desert`, `snowy_tundra`, `crystal_grove`, `volcanic_wasteland`.
3. **Guaranteed Rare POIs (`fantasy_landmarks`):**
   - Setiap seed **wajib** menempatkan 1× POI unik di biome pasangannya dengan jarak minimum antar-POI (Akademi Sihir di ring 1 dekat Desa, Menara Gelap di Volcanic/Swamp, Portal Batu di Ruins/Crystal Grove, Gazebo Pernikahan di tepi Desa/Hutan).
4. **Instanced BSP Rooms (`dungeon`):**
   - Masuk melalui POI Gerbang Dungeon / Gua. Generator BSP menyusun 6–10 ruang (`Entrance → Combat → Loot/Trap → Key Room → Boss Vharnox Arena`) dengan lebar koridor minimal 3 tile.
5. **Global Shared Registries (`characters_romance`, `combat_vfx`, `ui_title_audio`):**
   - Dimuat sekali oleh autoload Godot (`ActorRegistry`, `VfxBank`, `AudioManager`, `UiTheme`).

## Struktur Folder `res://assets/`

```text
res://assets/
├── world/
│   ├── village/          # Hub tetap (0,0), toko, rumah NPC, interior, plaza
│   ├── farm/             # Lot player, rumah S1–S3, tanaman, ternak, alat
│   ├── biomes/           # 10 tileset biome prosedural + autotile transisi
│   ├── dungeon/          # Ruang BSP, gua, ruins, monster, boss arena
│   └── landmarks/        # POI langka wajib (Gazebo, Akademi, Guild, Kuil)
├── characters/           # MC v3 PNG 4×4, 9 NPC, potret Opsi A & hamil
├── vfx/                  # Grimoire, 6 elemen sihir, enemy VFX, partikel
├── ui_audio/             # UI Stardew, logo Aetheria, parallax, BGM/SFX
└── data/world_manifest.json
```

## Checklist Prioritas Produksi Berikutnya (Blocker dulu)

1. **Pedesaan / Pertanian:** Animasi alat pertanian MC (cangkul, siram, kapak, beliung, pancing) + sprite tanaman 4 musim.
2. **Dungeon / Landmark:** Eksterior Gerbang Dungeon, Sarang Naga, **Akademi Sihir**, Guild Petualang, Kuil/Katedral.
3. **Karakter / Romansa:** Sisa **14 potret Opsi A** (`mira` 2, `sera` 4, `rhea` 4, `lyra` 4) + ekspresi `darius`, `fiora`, `rowan` + animasi combat companion NPC + sprite hamil jalan/anak.
4. **Audio:** **BGM** (Title, Desa, Dungeon, Boss) + ambience alam + *dialog blip* + SFX Light/Dark.

File manifest JSON untuk Godot 4 dapat langsung diunduh dari tombol **Export `world_manifest.json`** pada tab **World Structure** di RPG Asset Studio.
