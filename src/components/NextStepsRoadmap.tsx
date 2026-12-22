import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface RoadmapItem {
  title: string;
  detail: string;
  priority?: 'Prioritas' | 'Penting' | 'Opsional';
}

const IMAGE_GEN_TASKS: RoadmapItem[] = [
  {
    title: 'Paket 16–20 Visual & UI Lengkap!',
    detail:
      '12 template interior (termasuk Balai Desa, Toko Umum, Menara Gelap & Rumah Kaca), 64 ikon UI tambahan, 16 ikon ikan & hewan ambient, panel Save/Load/Options/Pause/Victory, Guild NPC, rumah 4 musim, UI LLM, dan Wind VFX v3 selesai.',
    priority: 'Prioritas',
  },
  {
    title: '7 Biome Autotile 8×8 Tersisa',
    detail:
      'Baru 5 biome punya autotile (meadow, forest, desert, snow, dungeon). Masih kurang: volcanic, swamp, beach, mountain, cave, crystal-grove, dan ancient-ruins.',
    priority: 'Penting',
  },
  {
    title: 'Ekspresi Guild & Animasi Aksi Tambahan',
    detail:
      'Potret ekspresi (happy/blush/angry/sad) untuk Aldric, Clara & Anak; animasi hurt/pingsan/tidur & memancing untuk MC.',
    priority: 'Penting',
  },
  {
    title: 'Interior Pos Penjaga, Rumah NPC & Ekspansi',
    detail:
      'Template interior khusus Pos Penjaga & rumah NPC (bisa pakai ulang interior Rumah Player), plus 20+ NPC/CG kencan pasca-demo.',
    priority: 'Opsional',
  },
];

const GENERATION_RULES: RoadmapItem[] = [
  {
    title: 'Maks 6 generate_image per prompt',
    detail: 'Jangan overwrite asset lama; daftarkan file baru ke src/data/assets.ts lalu masukkan ID lama ke LEGACY_SPRITE_IDS.',
  },
  {
    title: 'Gunakan template bersih di ImagePaths[0]',
    detail:
      'VFX 8×8: p1_dark_magic_vfx_fixed · Walk 4×4: p1_mc_female_walk_4x4_clean.png · Combat 4×4: p1_companion_elara_cast · Bangunan: p1_farm_barn_day_night.',
  },
  {
    title: 'Kunci warna latar & QA visual',
    detail:
      'Gunakan #FF00FF untuk karakter/monster/bangunan dan #000000 murni untuk VFX. Cek hasil sebelum register; hapus jika teks/kotak/grid bocor.',
  },
  {
    title: 'Cek animasi langsung',
    detail:
      'Uji setiap walk sheet, VFX, dan monster di Animation Preview Studio (mode Auto Bounds). Gunakan Flip H pada Lyra baris 3 → 2 bila perlu.',
  },
];

const GODOT_AUDIO_TASKS: RoadmapItem[] = [
  {
    title: '6 Pixel Font Lokal SIL OFL (.ttf) Siap!',
    detail: 'Silkscreen (Reg/Bold), Press Start 2P, VT323, DotGothic16 & Pixelify Sans sudah dibundel & masuk ZIP. Di Godot 4 set Antialiasing = None.',
    priority: 'Prioritas',
  },
  {
    title: '5 BGM Loops Siap di Disk (CC0)',
    detail: 'Adoni Cipher Town Theme tetap aman + 4 track dungeon/spooky/battle/boss di community_cc0/BGM_Music/ sudah dipulihkan, lolos uji ffprobe, dan masuk paket ZIP.',
    priority: 'Prioritas',
  },
  {
    title: '12 SFX Farming, Cuaca, Pintu & Fanfare Siap!',
    detail: 'Sudah ditambahkan: cangkul, siram, panen, cast/splash & gigitan pancing, pintu buka/tutup, rain loop, petir, jangkrik malam, fanfare level-up & lonceng pernikahan (total 79 file audio).',
    priority: 'Penting',
  },
  {
    title: 'Konversi PNG Alpha & Sisa Teknis Minor',
    detail: 'Konversi sheet #FF00FF/#000000 ke PNG transparan (tombol Download Alpha PNG) + slicing SpriteFrames/TileSet. Catatan minor: Lyra walk, Fiora combat B2K2–3, Farmer walk B4K1, Guard walk B2, Toddler flip R3C1.',
    priority: 'Penting',
  },
];

const MARKDOWN_HANDOFF = `# Aetheria RPG Asset Studio — Next Steps & Catatan Kekurangan

## 1. Status Image Generation & Aset Selesai
- [x] **Light, Earth, Water & Wind VFX Clean (6/6)** — latar #000000 murni tanpa teks.
- [x] **Rumah, Farm & Landmark (Shadow-Cleaned)** — termasuk 10 bangunan desa & landmark tanpa bayangan ungu kotak.
- [x] **Paket 5–12 Gameplay, Keluarga, Boss & 32 CG** — 8/8 walk hamil, buaian bayi, 3/3 Boss, 48 dekor/rotatable props, 10/10 Wedding CG, 10/10 Wedding-Night CG PG-13.
- [x] **Paket 16–18 Guild NPCs & Struktur Dunia** — Aldric & Clara, rumah 4 musim, kandang ayam rendah, pos penjaga flat-front, UI LLM dialog kit.
- [x] **Paket 19 UI Icon Pack (64 ikon)** — Menu/System, Stats/Buff/Debuff, Minimap/Guild/Shop Pins, Controls/Currencies/Life Skills.
- [x] **6 Pixel Font Lokal SIL OFL (.ttf)** — Silkscreen (Reg/Bold), Press Start 2P, VT323, DotGothic16, Pixelify Sans (sudah masuk ZIP \`fonts/\`).
- [x] **Paket 20 Game Completion** — \`p1_ui_system_panels_kit\` (Save/Load, Options, Pause, Victory/Game Over), \`p1_fishing_fish_critters_icons\` (12 ikan + 4 critters), + 4 interior baru (total **12 template interior**: Town Hall, General Store, Dark Tower, Greenhouse).
- [x] **Audio Lengkap (79 file di disk)** — 5 BGM loops (Town Theme + 4 loop dungeon/battle/boss dipulihkan), 6 ambience (termasuk hujan, jangkrik malam, petir), 7 SFX farming/pancing/pintu, dan 2 fanfare (level-up & lonceng pernikahan).

## 2. Catatan Hal yang Masih Kurang (Siap Dikerjakan Berikutnya)
- [ ] **Autotile 8×8 untuk 7 Biome Tersisa:** \`volcanic-wasteland\`, \`misty-swamp\`, \`tropical-beach\`, \`mountain-highlands\`, \`underground-cave\`, \`crystal-grove\`, \`ancient-ruins\`.
- [ ] **Potret Ekspresi Guild & Anak:** \`happy\`, \`blush\`, \`angry\`, \`sad\` untuk Aldric, Clara, dan Anak (baru netral).
- [ ] **Animasi Aksi Tambahan MC:** sprite **hurt/pingsan/tidur** dan **lempar/tarik pancing**.
- [ ] **Opsional:** Template interior Pos Penjaga & kamar NPC khusus, serta 20+ NPC/CG kencan pasca-demo.

## 3. Aturan Generate & QA
- Maksimal **6 \`generate_image\`** per request; jangan overwrite asset asli (masukkan ID lama ke \`LEGACY_SPRITE_IDS\`).
- Selalu taruh template bersih tanpa teks/grid di \`ImagePaths[0]\`:
  - VFX 8×8: \`p1_dark_magic_vfx_fixed\`
  - Walk 4×4: \`p1_mc_female_walk_4x4_clean.png\`
  - Combat 4×4: \`p1_companion_elara_cast\`
  - Bangunan 3/4 oblique: \`p1_farm_barn_day_night\`
- Background: \`#FF00FF\` (karakter/monster/bangunan) dan \`#000000\` murni (VFX).
- Hapus file hasil yang gagal/miring/bocor teks sebelum mendaftarkan ke \`src/data/assets.ts\` dan \`src/data/worldStructure.ts\`.

## 4. Integrasi Teknis Godot 4
- [ ] Konversi batch sheet \`#FF00FF\`/\`#000000\` ke PNG transparan + slicing \`SpriteFrames\` / \`TileSet\`.
- [x] Resep shader tint malam (\`#7B89C4\`) & aturan \`flip_h\` Toddler R3C1 tercatat di \`world_manifest.json\`.
- [ ] Setting font pixel di Godot 4: **Antialiasing = None**, **Subpixel = Disabled**, **Hinting = None**.
- [ ] Cek minor: Lyra walk (mirror baris 3 → 2), Fiora combat baris 2 kol 2–3, Farmer walk baris 4 kol 1, Guard walk baris 2.
`;

export function NextStepsRoadmap() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(MARKDOWN_HANDOFF);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="notes" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#626269]">
              Handoff Notes <span aria-hidden="true">·</span> Ready for GitHub &amp; Next Session
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Next Steps &amp; Image Generation Checklist
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#52525b]">
              Ringkasan cepat apa yang sudah selesai dan apa yang masih perlu digenerate atau
              dirapikan saat proyek ini dilanjutkan dari GitHub (juga tersimpan di{' '}
              <span className="font-mono text-xs text-[#161618]">NEXT_STEPS.md</span>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#161618] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2e] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Checklist Copied' : 'Copy Markdown'}
            </button>
            <a
              href="#prompts"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-4 py-2.5 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618]"
            >
              Open Prompt Library
            </a>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Column 1: Image Generation Queue */}
          <div className="rounded-2xl border border-[#e4e4e0] bg-white p-6">
            <p className="text-xs font-medium text-[#626269]">01. Image Generation</p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#161618]">
              Antrean Gambar Berikutnya
            </h3>
            <ul className="mt-5 divide-y divide-[#efefe9]">
              {IMAGE_GEN_TASKS.map((item) => (
                <li key={item.title} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#161618]">{item.title}</span>
                    {item.priority && (
                      <span
                        className={`shrink-0 text-[11px] font-medium ${
                          item.priority === 'Prioritas'
                            ? 'text-[#2563eb]'
                            : item.priority === 'Penting'
                              ? 'text-[#52525b]'
                              : 'text-[#71717a]'
                        }`}
                      >
                        {item.priority}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525b]">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Generation Rules & Lessons Learned */}
          <div className="rounded-2xl border border-[#e4e4e0] bg-white p-6">
            <p className="text-xs font-medium text-[#626269]">02. Workflow Rules</p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#161618]">
              Aturan Wajib Generate Ulang
            </h3>
            <ul className="mt-5 divide-y divide-[#efefe9]">
              {GENERATION_RULES.map((item) => (
                <li key={item.title} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium text-[#161618]">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525b]">{item.detail}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-[#efefe9] pt-4 text-xs leading-relaxed text-[#52525b]">
              <p className="font-medium text-[#161618]">Status Kuota &amp; Selesai</p>
              <p className="mt-1">
                Seluruh aset inti + ekspansi keluarga &amp; biome selesai! 44/44 potret Opsi A, 25
                walk cycles (termasuk 12 penduduk desa), buaian bayi 2×2, 9/9 companion combat, 6/6
                VFX bebas teks (Water v3, Earth v3, Light v3), Boss Telegraph, Dungeon Props, 10
                monster, Portal Rune &amp; Pos Penjaga, Ground Tiles seamless, 16 Props Alam Liar,
                dan BGM Desa loop siap.
              </p>
            </div>
          </div>

          {/* Column 3: Audio, PNG Alpha & Godot Integration */}
          <div className="rounded-2xl border border-[#e4e4e0] bg-white p-6">
            <p className="text-xs font-medium text-[#626269]">03. Godot &amp; Audio</p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#161618]">
              Konversi &amp; Lanjutan Teknis
            </h3>
            <ul className="mt-5 divide-y divide-[#efefe9]">
              {GODOT_AUDIO_TASKS.map((item) => (
                <li key={item.title} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#161618]">{item.title}</span>
                    {item.priority && (
                      <span
                        className={`shrink-0 text-[11px] font-medium ${
                          item.priority === 'Prioritas'
                            ? 'text-[#2563eb]'
                            : item.priority === 'Penting'
                              ? 'text-[#52525b]'
                              : 'text-[#71717a]'
                        }`}
                      >
                        {item.priority}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525b]">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
