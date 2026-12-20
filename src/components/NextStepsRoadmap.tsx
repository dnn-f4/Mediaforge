import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface RoadmapItem {
  title: string;
  detail: string;
  priority?: 'Prioritas' | 'Penting' | 'Opsional';
}

const IMAGE_GEN_TASKS: RoadmapItem[] = [
  {
    title: 'Light VFX Clean (tanpa teks)',
    detail:
      'Generate ulang memakai p1_dark_magic_vfx_fixed + p1_fire_magic_vfx_clean sebagai referensi (jangan masukkan sheet Light lama agar teks tidak ikut terbawa).',
    priority: 'Prioritas',
  },
  {
    title: 'Earth VFX Row 8 & Polish VFX',
    detail:
      'Bersihkan kotak tanah cokelat pada Earth v2 baris 8 kol 1–4. Opsional: hapus siluet kecil di Water baris 6 kol 4–6 dan awan gelap di Wind baris 8.',
    priority: 'Prioritas',
  },
  {
    title: 'Kandang Ayam Flat-Front 3/4 Oblique',
    detail:
      'Day + Night searah Lumbung (referensi: p1_farm_barn_day_night). Hindari sudut diagonal/isometrik.',
    priority: 'Penting',
  },
  {
    title: 'Props Dungeon & Boss Telegraph',
    detail:
      'Pintu buka/tutup + sakelar, peti harta/jebakan/pilar terpisah, dan lingkaran bahaya merah multi-fase boss.',
    priority: 'Penting',
  },
  {
    title: 'Gerbang Desa, Jembatan & Ground Tiles',
    detail:
      'Gerbang desa, jembatan kayu/batu, farmland dirt seamless kering/basah, autotile transisi antar-biome, flat ground Crystal Grove, serta pohon/batu/herbal terpisah.',
    priority: 'Penting',
  },
  {
    title: 'Sprite Hamil & Anak/Bayi',
    detail: 'Melengkapi fitur romansa menikah hingga punya anak (4×4 walk di #FF00FF).',
    priority: 'Penting',
  },
  {
    title: 'Ekspansi Opsional',
    detail:
      'Varian 4 musim bangunan/alam liar, monster tambahan (gurun/tundra/rawa), portal/pos penjaga, parallax L1/L3/L5, dan 21+ NPC menuju target 30 NPC.',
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
    title: 'BGM, Ambience & SFX Tersisa',
    detail: 'BGM Desa loop sudah terpasang; tambah tema Title/Dungeon/Boss, ambience alam, dialog blip, dan SFX Light & Dark.',
    priority: 'Penting',
  },
  {
    title: 'UI Dialog LLM & Tint Malam',
    detail: 'Buat tombol "?", kartu topik, dan input dialog AI. Pakai sprite Day + shader tint malam untuk rumah Elara, Mira, dan Fiora.',
    priority: 'Penting',
  },
  {
    title: 'Sisa Teknis Kecil',
    detail: 'Catatan minor: Fiora combat baris 2 kol 2–3, Farmer walk baris 4 kol 1, Guard walk baris 2 (tombak). Selalu cek build & tsc --noEmit setelah edit src/.',
    priority: 'Opsional',
  },
];

const MARKDOWN_HANDOFF = `# Aetheria RPG Asset Studio — Next Steps

## 1. Prioritas Image Generation (saat kuota pulih)
- [ ] **Light VFX Clean (tanpa teks)** — Referensi: \`p1_dark_magic_vfx_fixed\` + \`p1_fire_magic_vfx_clean\` (jangan pakai sheet Light lama agar label teks tidak ikut bocor).
- [ ] **Earth VFX Row 8 & Polish** — Bersihkan petak tanah cokelat di baris 8 kol 1–4. Opsional: siluet kecil Water baris 6 kol 4–6 & awan gelap Wind baris 8.
- [ ] **Kandang Ayam Flat-Front 3/4 Oblique** — Day + Night searah Lumbung (\`p1_farm_barn_day_night\`).
- [ ] **Props Dungeon & Boss Telegraph** — Pintu buka/tutup + sakelar, peti harta/jebakan/pilar terpisah, lingkaran bahaya merah boss.
- [ ] **Gerbang Desa, Jembatan & Ground Tiles** — Farmland dirt seamless, autotile antar-biome, flat ground Crystal Grove, pohon/batu/herbal terpisah.
- [ ] **Sprite Hamil & Anak/Bayi** — Walk cycle 4×4 di latar \`#FF00FF\`.
- [ ] *(Opsional)* Varian 4 musim, monster biome tambahan, portal/pos penjaga, parallax L1/L3/L5, 21+ NPC tambahan.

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
- [ ] Tambah BGM Title/Dungeon/Boss, ambience alam, dialog blip, dan SFX Light & Dark.
- [ ] Tambah UI tombol \`?\`, kartu topik & input dialog LLM; gunakan tint malam shader untuk rumah Elara, Mira, dan Fiora.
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
                44/44 potret Opsi A, 11/11 walk sheet fixed, 9/9 companion combat, 6/6 penduduk
                desa, 5/6 VFX bebas teks (Fire, Water, Wind, Earth, Dark), serta BGM Desa loop
                sudah lengkap.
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
