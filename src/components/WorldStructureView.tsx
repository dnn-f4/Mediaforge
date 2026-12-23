import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FolderTree,
  Layers,
  MapPin,
} from 'lucide-react';
import { GENERATED_SPRITES, type GeneratedSprite } from '../data/assets';
import {
  GODOT_FOLDER_BLUEPRINT,
  WORLD_ZONES,
  buildWorldManifestJson,
} from '../data/worldStructure';

interface WorldStructureViewProps {
  onSelectSprite: (sprite: GeneratedSprite) => void;
}

const RULE_STYLES: Record<string, string> = {
  'fixed-hub': 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]',
  'fixed-lot': 'bg-[#f0fdf4] text-[#15803d] border-[#bbf7d0]',
  'procedural-noise': 'bg-[#fefce8] text-[#a16207] border-[#fef08a]',
  'procedural-bsp': 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]',
  'guaranteed-poi': 'bg-[#faf5ff] text-[#7e22ce] border-[#e9d5ff]',
  'global-registry': 'bg-[#f4f4f5] text-[#27272a] border-[#d4d4d8]',
  'global-bank': 'bg-[#f4f4f5] text-[#27272a] border-[#d4d4d8]',
};

const PRIORITY_DOT: Record<string, string> = {
  Blocker: 'bg-red-500',
  Penting: 'bg-amber-500',
  Opsional: 'bg-zinc-400',
};

export function WorldStructureView({ onSelectSprite }: WorldStructureViewProps) {
  const [activeZoneId, setActiveZoneId] = useState<string>(WORLD_ZONES[0].id);
  const [showTree, setShowTree] = useState(false);

  const spriteMap = useMemo(
    () => new Map(GENERATED_SPRITES.map((s) => [s.id, s])),
    []
  );

  const activeZone =
    WORLD_ZONES.find((z) => z.id === activeZoneId) ?? WORLD_ZONES[0];

  const zoneSprites = useMemo(
    () =>
      activeZone.assetIds
        .map((id) => spriteMap.get(id))
        .filter((s): s is GeneratedSprite => Boolean(s)),
    [activeZone, spriteMap]
  );

  const handleExportManifest = () => {
    const json = buildWorldManifestJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aetheria_world_manifest.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="structure"
      className="scroll-mt-20 border-t border-[#e4e4e0] bg-white py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              World Generation Architecture <span aria-hidden="true">·</span> Godot 4 Ready
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Struktur Dunia &amp; Paket Aset
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525b]">
              Pola hybrid agar dunia tetap terarah walau memakai world generation: Pedesaan &amp;
              Farmstead dikunci sebagai anchor tetap, biome luar acak berbasis noise, dungeon
              pakai ruang BSP menuju Boss Vharnox, dan landmark fantasi wajib muncul per seed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="#village-template"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-[#f7f7f5] px-3.5 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618]"
            >
              <MapPin className="h-3.5 w-3.5" />
              Template Desa
            </a>
            <button
              type="button"
              onClick={() => setShowTree((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d4d4cf] bg-[#f7f7f5] px-3.5 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618] cursor-pointer"
            >
              <FolderTree className="h-3.5 w-3.5" />
              {showTree ? 'Sembunyikan Folder Tree' : 'Lihat Folder res://'}
            </button>
            <button
              type="button"
              onClick={handleExportManifest}
              className="inline-flex items-center gap-2 rounded-lg bg-[#161618] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2e] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export world_manifest.json
            </button>
          </div>
        </div>

        {showTree && (
          <pre className="mt-6 overflow-x-auto rounded-2xl border border-[#e4e4e0] bg-[#161618] p-5 font-mono text-xs leading-relaxed text-[#e4e4e0]">
            {GODOT_FOLDER_BLUEPRINT.join('\n')}
          </pre>
        )}

        {/* Zone Cards Selector */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WORLD_ZONES.map((zone) => {
            const linkedCount = zone.assetIds.filter((id) => spriteMap.has(id)).length;
            const blockerCount = zone.missingItems.filter((m) => m.priority === 'Blocker').length;
            const isActive = zone.id === activeZone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setActiveZoneId(zone.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#161618] bg-[#161618] text-white shadow-sm'
                    : 'border-[#e4e4e0] bg-[#f7f7f5] text-[#161618] hover:border-[#a1a1aa]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        isActive ? 'text-white/65' : 'text-[#626269]'
                      }`}
                    >
                      {zone.order}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isActive ? 'text-white/80' : 'text-[#52525b]'
                      }`}
                    >
                      {linkedCount} aset
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold leading-snug">{zone.title}</p>
                  <p
                    className={`mt-1 text-xs leading-snug ${
                      isActive ? 'text-white/70' : 'text-[#626269]'
                    }`}
                  >
                    {zone.generationLabel}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2 text-[11px]">
                  {blockerCount > 0 ? (
                    <span
                      className={`inline-flex items-center gap-1 ${
                        isActive ? 'text-red-300' : 'text-red-600'
                      }`}
                    >
                      <AlertCircle className="h-3 w-3" />
                      {blockerCount} blocker
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 ${
                        isActive ? 'text-emerald-300' : 'text-emerald-700'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {zone.missingItems.length === 0
                        ? 'Lengkap'
                        : `${zone.missingItems.length} item lanjutan`}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Zone Detail Panel */}
        <div className="mt-8 rounded-2xl border border-[#e4e4e0] bg-[#f7f7f5] p-6 lg:p-8">
          <div className="flex flex-col gap-4 border-b border-[#e4e4e0] pb-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                    RULE_STYLES[activeZone.generationRule] ?? ''
                  }`}
                >
                  {activeZone.generationLabel}
                </span>
                <span className="font-mono text-xs text-[#626269]">
                  {activeZone.godotFolder}
                </span>
              </div>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#161618]">
                {activeZone.title}
              </h3>
              <p className="mt-1 text-sm text-[#52525b]">{activeZone.readinessNote}</p>
            </div>

            <div className="rounded-xl border border-[#e4e4e0] bg-white p-4 lg:max-w-sm">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#161618]">
                <MapPin className="h-3.5 w-3.5 text-[#2563eb]" />
                Aturan Penempatan WorldGen
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52525b]">
                {activeZone.connectorRule}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Linked Asset Thumbnails */}
            <div className="lg:col-span-8">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#161618]">
                  <Layers className="h-3.5 w-3.5 text-[#52525b]" />
                  Aset Tersedia di Zona Ini ({zoneSprites.length})
                </p>
                <span className="text-[11px] text-[#626269]">Klik untuk inspect / cutout</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {zoneSprites.map((sprite) => (
                  <button
                    key={sprite.id}
                    type="button"
                    onClick={() => onSelectSprite(sprite)}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[#e4e4e0] bg-white text-left transition-colors hover:border-[#161618] cursor-pointer"
                  >
                    <div
                      className={`aspect-square w-full overflow-hidden ${
                        sprite.keyMode === 'black' ? 'bg-[#08080a]' : 'bg-[#f1f1ed]'
                      }`}
                    >
                      <img
                        src={sprite.src}
                        alt={sprite.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={`h-full w-full transition-transform duration-200 group-hover:scale-[1.04] ${
                          sprite.aspectRatio === '3:4'
                            ? 'object-cover object-top'
                            : 'object-contain'
                        } ${sprite.isPixelArt ? 'pixelated' : ''}`}
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-[11px] font-medium text-[#161618]">
                        {sprite.title}
                      </p>
                      <p className="truncate text-[10px] text-[#626269]">
                        {sprite.filename}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Remaining Gaps */}
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-[#161618]">
                Aset Kurang di Zona Ini ({activeZone.missingItems.length})
              </p>
              {activeZone.missingItems.length === 0 ? (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Semua paket visual zona ini lengkap
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
                    Tidak ada item lanjutan visual yang tertunda. Resep shader malam, aturan
                    flip_h, dan daftar aset ikut diekspor lewat tombol Export world_manifest.json.
                  </p>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {activeZone.missingItems.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl border border-[#e4e4e0] bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#161618]">{item.name}</p>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#52525b] shrink-0">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              PRIORITY_DOT[item.priority] ?? 'bg-zinc-400'
                            }`}
                          />
                          {item.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#626269]">
                        {item.note}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
