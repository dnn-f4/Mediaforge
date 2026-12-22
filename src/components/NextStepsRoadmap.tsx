import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface RoadmapItem {
  title: string;
  detail: string;
  priority?: 'Prioritas' | 'Penting' | 'Opsional';
}

const IMAGE_GEN_TASKS: RoadmapItem[] = [
  {
    title: 'Paket 16–18 Visual Lengkap!',
    detail:
      'Template interior (8/8 bangunan), Guild NPC (Aldric & Clara), rumah 4 musim, kandang ayam siluet rendah, pos penjaga flat-front, parallax L1/L3/L5 + burung, UI dialog LLM ("?", kartu topik, input bar), dan Wind VFX v3 Row 8 bersih selesai.',
    priority: 'Prioritas',
  },
  {
    title: 'Ekspansi Pasca-Demo (Opsional)',
    detail:
      '20+ NPC ambient tambahan dan variasi CG kencan spesifik pasangan bila ingin memperluas dunia melampaui inti 12 karakter + Guild.',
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
    title: 'Konversi VFX ke PNG Alpha',
    detail: 'Pakai tombol Download Alpha PNG di Animation Preview Studio untuk menghilangkan noise JPEG di latar hitam.',
    priority: 'Prioritas',
  },
  {
    title: 'Bank Audio Lengkap (67 File)',
    detail: '5 BGM (Title/Desa, Dungeon, Spooky Dungeon, Battle, Boss), 3 Ambience loop (Burung, Angin, Evil Temple), 6 Dialogue Blip, 5 SFX Light/Dark (OpenGameArt CC0) & 48 WAV SFX inti siap diputar.',
    priority: 'Prioritas',
  },
  {
    title: 'Integrasi UI Dialog LLM & Tint Malam',
    detail: 'Aset tombol "?", kartu topik, input quill bar & resep shader tint malam (#7B89C4) untuk rumah Elara, Mira, dan Fiora sudah masuk ke world_manifest.json.',
    priority: 'Penting',
  },
  {
    title: 'Sisa Teknis Kecil',
    detail: 'Catatan minor: Fiora combat baris 2 kol 2–3, Farmer walk baris 4 kol 1, Guard walk baris 2 (tombak). Selalu cek build & tsc --noEmit setelah edit src/.',
    priority: 'Opsional',
  },
];

const MARKDOWN_HANDOFF = `# Aetheria RPG Asset Studio — Next Steps

## 1. Status Image Generation
- [x] **Light, Earth & Water VFX Clean/Polish** — selesai (\`p1_light_vfx_clean\`, \`p1_earth_vfx_fixed\`, \`p1_water_vfx_polished\`).
- [x] **Kandang Ayam Flat-Front 3/4 Oblique** — selesai (\`p1_farm_coop_dn\`, Day + Night).
- [x] **Props Dungeon & Boss Telegraph** — selesai (\`p1_dungeon_props_sheet\` & \`p1_boss_telegraph_vfx\`).
- [x] **Gerbang Desa & Jembatan** — selesai (\`p1_village_gate_bridges\`).
- [x] **Ground Tiles & Props Alam Liar** — selesai (\`p1_farmland_dirt_seamless\`, \`p1_crystal_grove_flat_ground\`, \`p1_biome_transitions_autotile\`, \`p1_wild_props_sheet\`).
- [x] **MC Hamil, Toddler 4×4 & Buaian Bayi 2×2** — selesai (\`p1_mc_female_pregnant_walk_4x4\`, \`p1_child_toddler_walk_4x4\`, \`p1_baby_cradle_props\`).
- [x] **Portal Rune, Pos Penjaga & Monster Biome** — selesai (\`p1_landmark_portal_guardpost\`, \`p1_biome_monsters_pack\`).
- [x] **Paket 5 Gameplay Lengkap** — selesai (\`p1_fire_magic_vfx_v3\`, \`p1_crafting_materials_gear_icons\`, \`p1_cooking_dishes_icons\`, \`p1_living_room_kitchen_furniture\`, \`p1_ui_crafting_quest_panels\`, \`p1_story_cg_dragon_awakening\`).
- [x] **Paket 6 Romance, Biomes & Story** — selesai (\`p1_npc_elara_pregnant_walk_4x4\`, \`p1_npc_mira_pregnant_walk_4x4\`, \`p1_biome_monsters_volcanic_crystal_ruins\`, \`p1_story_cg_amnesia_awakening\`, \`p1_story_cg_wedding_gazebo\`, \`p1_weather_fx_overlay_sheet\`).
- [x] **Paket 7 Complete Family & Bosses** — selesai: **7/7 Walk Hamil** (\`sera\`, \`rhea\`, \`lyra\` *Row 2 fixed!*, \`fiora\`) + **3/3 Boss Utama** (\`old_mossback\`, \`lich_queen\`).
- [x] **Paket 8 Story CGs, Family & Seasons** — selesai: **Child Portrait**, **Older Child Walk 4×4**, **Story CG #4–#6** (Final Dragon Battle, Newborn Family, Lantern Festival), dan **4-Season Village Trees & Decor 4×4**.
- [x] **Paket 9 Rotatable Props, Dual-MC CGs & Wedding** — selesai: **Rotatable Furniture Set 1 (4×4 F/R/B/L)**, **16 Extra Decor Props Variety 4×4**, **Dual-MC Story CG #1/#2/#4 (Male & Female MC)**, dan **Wedding CG: Female MC × Kael**.
- [x] **Paket 10 Wedding CGs (Batch 2)** — selesai: **FMC × Male NPCs 3/3 lengkap** (Darius, Rowan) + **MMC × Mira, Elara, Sera, Rhea**.
- [x] **Paket 11 Weddings (9/9) & Rotatable Props + Quest Board UI** — selesai: **MMC × Lyra & Fiora** (9/9 Wedding CGs lengkap!), **16 true 4-dir rotatable props** (Living, Bedroom/Kitchen, Outdoor, Workshop), **16 Extra Decor Props v2** (total 48!), dan **Village Quest Board UI** interaktif.
- [x] **Paket 12 Wedding-Night CGs PG-13 (10/10 Lengkap termasuk Mika!)** — seluruh adegan malam pertama romantis non-eksplisit.
- [x] **Paket 16–17 Interior Room Templates & Guild NPCs** — 8/8 template interior siap pakai + NPC Aldric (Ketua Guild) & Clara (Maid).
- [x] **Paket 18 Struktur Dunia Lengkap** — selesai (\`p1_village_houses_4seasons\`, \`p1_farm_coop_low_dn\`, \`p1_guardpost_watchtower_flat\`, \`p1_ui_llm_dialogue_kit\`, \`p1_wind_magic_vfx_v3\`).
- [ ] *(Ekspansi Opsional)* 20+ NPC tambahan & CG kencan pasca-demo.

## 2. Aturan Generate & QA
- Maksimal **6 \`generate_image\`** per request; jangan overwrite asset asli (masukkan ID lama ke \`LEGACY_SPRITE_IDS\`).
- Selalu taruh template bersih tanpa teks/grid di \`ImagePaths[0]\`:
  - VFX 8×8: \`p1_dark_magic_vfx_fixed\`
  - Walk 4×4: \`p1_mc_female_walk_4x4_clean.png\`
  - Combat 4×4: \`p1_companion_elara_cast\`
  - Bangunan 3/4 oblique: \`p1_farm_barn_day_night\`
- Background: \`#FF00FF\` (karakter/monster/bangunan) dan \`#000000\` murni (VFX).
- Hapus file hasil yang gagal/miring/bocor teks sebelum mendaftarkan ke \`src/data/assets.ts\` dan \`src/data/worldStructure.ts\`.

## 3. Audio, VFX Alpha & Integrasi Godot 4
- [ ] Konversi sheet VFX hitam ke PNG transparan via tombol **Download Alpha PNG** di Animation Preview Studio.
- [x] Resep shader tint malam (\`#7B89C4\`) & aturan flip_h Toddler R3C1 tercatat di \`world_manifest.json\`.
- [x] UI tombol \`?\`, kartu topik & input quill bar sudah siap.
- [x] **Audio CC0 OpenGameArt Lengkap (67 file)** — 5 BGM (Title/Desa, Dungeon, Spooky Dungeon, Battle, Boss), 3 Ambience Loop (Burung, Angin, Evil Temple), 6 Dialogue Blip, 5 SFX Light/Dark + 48 WAV SFX inti (kredit di \`CREDITS_CC0.md\`).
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
