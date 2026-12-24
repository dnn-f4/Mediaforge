import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Download, Expand, FolderArchive, Loader2, Search, X } from 'lucide-react';
import {
  AUDIO_ASSETS,
  GENERATED_SPRITES,
  LEGACY_SPRITE_IDS,
  type GeneratedSprite,
  type SpriteCategory,
} from './data/assets';
import { SpriteLightbox } from './components/SpriteLightbox';
import { AudioLibrary } from './components/AudioLibrary';
import { FontLibrary } from './components/FontLibrary';
import { BUNDLED_FONTS } from './data/fonts';
import { PromptLibrary } from './components/PromptLibrary';
import { AiGuideSection } from './components/AiGuideSection';
import { TitleParallaxPreview } from './components/TitleParallaxPreview';
import { WorldStructureView } from './components/WorldStructureView';
import { VillageTemplatePlanner } from './components/VillageTemplatePlanner';
import { AnimationPreviewer } from './components/AnimationPreviewer';
import { PropsRotationPreview } from './components/PropsRotationPreview';
import { QuestBoard } from './components/QuestBoard';
import { NextStepsRoadmap } from './components/NextStepsRoadmap';
import { downloadAllAssetsZip, type ZipProgress } from './utils/exportZip';

type GalleryFilter = SpriteCategory | 'all';

export default function App() {
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('all');
  const [galleryQuery, setGalleryQuery] = useState<string>('');
  const [showLegacy, setShowLegacy] = useState<boolean>(false);
  const [selectedSprite, setSelectedSprite] = useState<GeneratedSprite | null>(null);
  const [audioTriggerId, setAudioTriggerId] = useState<string | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const [visibleLimit, setVisibleLimit] = useState<number>(24);
  const [zipStatus, setZipStatus] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
  const [zipProgress, setZipProgress] = useState<ZipProgress | null>(null);
  const [zipMessage, setZipMessage] = useState<string | null>(null);

  const activeSprites = useMemo(
    () => GENERATED_SPRITES.filter((s) => !LEGACY_SPRITE_IDS.has(s.id)),
    []
  );

  const visibleSprites = useMemo(() => {
    const pool = showLegacy ? GENERATED_SPRITES : activeSprites;
    const categoryPool =
      galleryFilter === 'all' ? pool : pool.filter((s) => s.category === galleryFilter);
    const q = galleryQuery.trim().toLowerCase();
    if (!q) return categoryPool;
    return categoryPool.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.filename.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.section.toLowerCase().includes(q)
    );
  }, [galleryFilter, galleryQuery, showLegacy, activeSprites]);

  const renderedSprites = useMemo(
    () => (galleryQuery.trim() ? visibleSprites : visibleSprites.slice(0, visibleLimit)),
    [visibleSprites, visibleLimit, galleryQuery]
  );

  const featuredPortrait =
    GENERATED_SPRITES.find((s) => s.id === 'mc-female-portrait') ?? GENERATED_SPRITES[2];
  const featuredFire =
    GENERATED_SPRITES.find((s) => s.id === 'p1-fire-magic-vfx-v3') ?? GENERATED_SPRITES[4];

  const handleDownloadAllZip = async () => {
    if (zipStatus === 'working') return;
    setZipStatus('working');
    setZipMessage(null);
    setZipProgress({
      phase: 'fetching',
      current: 0,
      total: GENERATED_SPRITES.length + AUDIO_ASSETS.length + BUNDLED_FONTS.length + 2,
      failedCount: 0,
    });

    try {
      const result = await downloadAllAssetsZip((progress) => {
        setZipProgress(progress);
      });
      setZipStatus('done');
      if (result.failedCount > 0) {
        setZipMessage(
          `ZIP downloaded (${result.addedCount} files added, ${result.failedCount} skipped).`
        );
      } else {
        setZipMessage(`ZIP ready (${result.addedCount} asset files + prompt catalog).`);
      }
      setTimeout(() => {
        setZipStatus((prev) => (prev === 'done' ? 'idle' : prev));
      }, 4000);
    } catch {
      setZipStatus('error');
      setZipMessage('Could not create the ZIP archive. Please try again.');
    }
  };

  const zipButtonLabel =
    zipStatus === 'working'
      ? zipProgress?.phase === 'packing'
        ? 'Packing ZIP...'
        : `Zipping ${zipProgress?.current ?? 0}/${zipProgress?.total ?? 0}...`
      : zipStatus === 'done'
        ? 'ZIP Downloaded'
        : 'Download All ZIP';

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#161618]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#e4e4e0] bg-[#f7f7f5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4 lg:px-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#161618] whitespace-nowrap shrink-0"
          >
            RPG Asset Studio
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#52525b] md:flex">
            <a href="#structure" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              World Structure
            </a>
            <a href="#animations" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              Animations
            </a>
            <a href="#props-cgs" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              Props &amp; CGs
            </a>
            <a href="#quests" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              Quest Board
            </a>
            <a href="#sprites" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              Sprites
            </a>
            <a href="#fonts" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              Fonts
            </a>
            <a href="#audio" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              Audio Pack
            </a>
            <a href="#prompts" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#161618]">
              Prompt Library
            </a>
            <a href="#ai-guide" className="whitespace-nowrap shrink-0 font-semibold text-[#2563eb] transition-colors hover:text-[#1d4ed8]">
              AI Guide
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadAllZip}
            disabled={zipStatus === 'working'}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#161618] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2e] disabled:cursor-wait disabled:opacity-80 cursor-pointer"
          >
            {zipStatus === 'working' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : zipStatus === 'done' ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <FolderArchive className="h-3.5 w-3.5" />
            )}
            {zipButtonLabel}
          </button>
        </div>
      </header>

      <main id="top">
        {/* Split-Screen Editorial Hero */}
        <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-16 lg:px-8 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-8 lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-[#626269]">
                  Fantasy Farming-Adventure RPG <span aria-hidden="true">·</span> Ready Assets
                </p>
                <h1 className="mt-4 max-w-xl text-4xl leading-[1.06] font-bold tracking-tight text-[#161618] [text-wrap:balance] sm:text-5xl lg:text-[54px]">
                  Generated sprites and RPG audio archive
                </h1>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-[#52525b]">
                  {activeSprites.length} active sheets ({GENERATED_SPRITES.length} total with archive) covering heroes
                  &amp; family (8/8 pregnant walks, baby cradle, toddler + older child &amp; portrait), 9 unique NPCs + 1 special random-spawn elf NPC (Mika),
                  12 ambient villagers, 45 native portraits + 4 separate Mika expression portraits, companion combats, grimoire, 6 clean spell elements (Fire v3 Phoenix) +
                  Weather VFX + Boss Telegraphs, 14 monsters &amp; 3/3 bosses (Vharnox, Old Mossback, Lich Queen),
                  farm/village landmarks, 4-season village decor, dungeon props, seamless ground tiles, biome transitions,
                  16 wild props, crafting &amp; cooking icons, 16 true 4-dir rotatable props + 32 extra decor props, interactive Village Quest Board, 9 modular UI kits,
                  Dual-MC Story CGs (#1/#2/#4 both Male &amp; Female MC + Mika First Encounter &amp; Newborn Family), 10/10 Wedding CGs (FMC × Kael/Darius/Rowan, MMC × Mira/Elara/Sera/Rhea/Lyra/Fiora/Mika), 10/10 Wedding-Night CGs (PG-13 non-explicit, all pairings complete), unique Blacksmith/Bakery/Guild interiors, 4 new biome road autotiles (Forest/Desert/Snow/Dungeon), and static v3 title screen — plus {AUDIO_ASSETS.length} audio files (1 looping Town BGM + 48 SFX) &amp; 7 procedural Web Audio synth loops.
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadAllZip}
                    disabled={zipStatus === 'working'}
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#2563eb] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-wait disabled:opacity-85 cursor-pointer"
                  >
                    {zipStatus === 'working' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : zipStatus === 'done' ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <FolderArchive className="h-4 w-4" />
                    )}
                    {zipButtonLabel}
                  </button>
                  <a
                    href="#animations"
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-5 py-3 text-sm font-medium text-[#161618] transition-colors hover:border-[#161618]"
                  >
                    Preview Animations
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#audio"
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-5 py-3 text-sm font-medium text-[#161618] transition-colors hover:border-[#161618]"
                  >
                    Browse {AUDIO_ASSETS.length} Audio
                  </a>
                </div>
                {zipMessage && (
                  <p
                    className={`mt-2.5 text-xs ${
                      zipStatus === 'error' ? 'text-red-600' : 'text-[#52525b]'
                    }`}
                  >
                    {zipMessage}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 lg:col-span-6">
              <button
                type="button"
                onClick={() => setSelectedSprite(featuredPortrait)}
                className="group relative col-span-7 overflow-hidden rounded-2xl border border-[#e4e4e0] bg-[#e9e9e5] text-left cursor-pointer"
              >
                {!brokenIds[featuredPortrait.id] ? (
                  <img
                    src={featuredPortrait.src}
                    alt={featuredPortrait.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenIds((prev) => ({ ...prev, [featuredPortrait.id]: true }))
                    }
                    className="h-full min-h-[320px] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] items-center justify-center p-6 text-sm text-[#52525b]">
                    {featuredPortrait.title}
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pt-12 pb-4">
                  <p className="text-xs text-white/80">Section 03</p>
                  <p className="text-sm font-semibold text-white">Female MC Portrait</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedSprite(featuredFire)}
                className="group relative col-span-5 overflow-hidden rounded-2xl border border-[#e4e4e0] bg-[#0a0a0c] text-left cursor-pointer"
              >
                {!brokenIds[featuredFire.id] ? (
                  <img
                    src={featuredFire.src}
                    alt={featuredFire.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenIds((prev) => ({ ...prev, [featuredFire.id]: true }))
                    }
                    className="pixelated h-full min-h-[320px] w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] items-center justify-center p-6 text-sm text-white/70">
                    {featuredFire.title}
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-12 pb-4">
                  <p className="text-xs text-white/80">Clean v2 · Zero Text</p>
                  <p className="text-sm font-semibold text-white">Fire Spell VFX</p>
                </div>
              </button>
            </div>
          </div>

          {/* Full-width Metric Strip */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#e4e4e0] pt-8 md:grid-cols-4">
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#161618]">{activeSprites.length}</p>
              <p className="mt-1 text-xs text-[#626269]">
                {LEGACY_SPRITE_IDS.size > 0
                  ? `Active sheets (${LEGACY_SPRITE_IDS.size} archived)`
                  : 'Clean active sheets (0 duplicates)'}
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#161618]">{AUDIO_ASSETS.length}</p>
              <p className="mt-1 text-xs text-[#626269]">Audio files (1 BGM + 48 SFX)</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#161618]">60</p>
              <p className="mt-1 text-xs text-[#626269]">Live animated preview sheets</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#161618]">15</p>
              <p className="mt-1 text-xs text-[#626269]">Prompt sections cataloged</p>
            </div>
          </div>
        </section>

        {/* Structured World Zones & Prefab Manifest */}
        <WorldStructureView onSelectSprite={setSelectedSprite} />

        {/* Interactive Starter Village Master Plan & Layout Blueprint */}
        <VillageTemplatePlanner onSelectSprite={setSelectedSprite} />

        {/* Live Walk, VFX & Monster Animation Studio */}
        <AnimationPreviewer />

        {/* Interactive Rotatable Props, Dual-MC CGs & Wedding Matrix */}
        <PropsRotationPreview onSelectSprite={setSelectedSprite} />

        {/* Dedicated Village Quest Board UI */}
        <QuestBoard />

        {/* Generated Sprites Showcase */}
        <section id="sprites" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium text-[#626269]">
                  Generated Art <span aria-hidden="true">·</span> Showing{' '}
                  {galleryQuery.trim()
                    ? `${visibleSprites.length} matching "${galleryQuery.trim()}"`
                    : showLegacy
                      ? `all ${GENERATED_SPRITES.length} sheets including archive`
                      : `${activeSprites.length} active sheets`}
                </p>
                <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
                  Sprite &amp; Portrait Gallery
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex w-fit items-center gap-1 rounded-xl bg-[#edede8] p-1">
                  <button
                    type="button"
                    onClick={() => setShowLegacy(false)}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      !showLegacy ? 'bg-white text-[#161618] shadow-sm' : 'text-[#52525b] hover:text-[#161618]'
                    }`}
                  >
                    Active ({activeSprites.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLegacy(true)}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      showLegacy ? 'bg-white text-[#161618] shadow-sm' : 'text-[#52525b] hover:text-[#161618]'
                    }`}
                  >
                    All Archive ({GENERATED_SPRITES.length})
                  </button>
                </div>

                <div className="flex w-fit items-center gap-1 rounded-xl bg-[#edede8] p-1 overflow-x-auto max-w-full">
                  {(
                    [
                      { id: 'all', label: `All (${showLegacy ? GENERATED_SPRITES.length : activeSprites.length})` },
                      { id: 'characters', label: 'Characters' },
                      { id: 'vfx', label: 'VFX & Magic' },
                      { id: 'monsters', label: 'Monsters' },
                      { id: 'world', label: 'World' },
                      { id: 'ui', label: 'UI & Systems' },
                      { id: 'title', label: 'Title Screen' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setGalleryFilter(tab.id);
                        setVisibleLimit(24);
                      }}
                      className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        galleryFilter === tab.id
                          ? 'bg-white text-[#161618] shadow-sm'
                          : 'text-[#52525b] hover:text-[#161618]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick-Search Bar */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
                <input
                  type="text"
                  value={galleryQuery}
                  onChange={(e) => setGalleryQuery(e.target.value)}
                  placeholder="Search assets by name or ID (e.g. villager, vfx, p1-farm)..."
                  aria-label="Search sprites by name or ID"
                  className="w-full rounded-xl border border-[#d4d4cf] bg-white py-2.5 pr-9 pl-10 text-sm text-[#161618] placeholder:text-[#71717a] transition-colors focus:border-[#161618] focus:outline-none"
                />
                {galleryQuery && (
                  <button
                    type="button"
                    onClick={() => setGalleryQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#71717a] hover:bg-[#f1f1ed] hover:text-[#161618] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="text-xs tabular-nums text-[#626269]">
                {renderedSprites.length} / {visibleSprites.length}{' '}
                {visibleSprites.length === 1 ? 'asset' : 'assets'} shown
              </p>
            </div>

            {visibleSprites.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-[#d4d4cf] bg-white px-6 py-14 text-center">
                <p className="text-sm font-medium text-[#161618]">
                  No sprites match &ldquo;{galleryQuery.trim()}&rdquo;
                </p>
                <p className="mt-1 text-xs text-[#626269]">
                  Try searching by title, ID, filename, or switching the category/archive filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setGalleryQuery('');
                    setGalleryFilter('all');
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3.5 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618] cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
            <>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {renderedSprites.map((sprite) => (
                <article
                  key={sprite.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4e4e0] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSprite(sprite)}
                    className={`relative aspect-square w-full overflow-hidden text-left cursor-pointer ${
                      sprite.keyMode === 'black' ? 'bg-[#08080a]' : 'bg-[#f1f1ed]'
                    }`}
                  >
                    {!brokenIds[sprite.id] ? (
                      <img
                        src={sprite.src}
                        alt={sprite.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenIds((prev) => ({ ...prev, [sprite.id]: true }))
                        }
                        className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
                          sprite.aspectRatio === '3:4' ? 'object-cover object-top' : 'object-contain'
                        } ${sprite.isPixelArt ? 'pixelated' : ''}`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-6 text-sm text-[#626269]">
                        {sprite.title}
                      </div>
                    )}
                    <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#161618] opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div>
                      <p className="text-xs text-[#626269]">
                        {sprite.section} <span aria-hidden="true">·</span> {sprite.categoryLabel}{' '}
                        <span aria-hidden="true">·</span> {sprite.aspectRatio}
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[#161618]">
                        {sprite.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#52525b]">{sprite.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#efefe9] pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedSprite(sprite)}
                        className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Inspect &amp; Cutout
                      </button>
                      <a
                        href={sprite.src}
                        download={sprite.filename}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525b] hover:text-[#161618] whitespace-nowrap shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {renderedSprites.length < visibleSprites.length && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + 24)}
                  className="rounded-xl border border-[#d4d4cf] bg-white px-5 py-2.5 text-sm font-medium text-[#161618] transition-colors hover:border-[#161618] cursor-pointer"
                >
                  Load 24 more assets ({visibleSprites.length - renderedSprites.length} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleLimit(visibleSprites.length)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#52525b] transition-colors hover:bg-[#efefe9] hover:text-[#161618] cursor-pointer"
                >
                  Show all ({visibleSprites.length})
                </button>
              </div>
            )}
            </>
            )}
          </div>
        </section>

        {/* Interactive Title Screen Parallax Composite */}
        <TitleParallaxPreview />

        {/* Bundled SIL OFL Pixel Font Pack */}
        <FontLibrary />

        {/* Audio SFX Library */}
        <AudioLibrary
          externalTriggerId={audioTriggerId}
          onExternalTriggerHandled={() => setAudioTriggerId(null)}
        />

        {/* Prompt Catalog */}
        <PromptLibrary />

        {/* Claude & Gemini AI Integration Guide & Master Game Prompt */}
        <AiGuideSection />

        {/* GitHub Handoff & Image Generation Checklist */}
        <NextStepsRoadmap />
      </main>

      <footer className="border-t border-[#e4e4e0] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-2 px-6 text-xs text-[#626269] sm:flex-row sm:items-center lg:px-8">
          <span>RPG Asset Studio</span>
          <span>{GENERATED_SPRITES.length} asset sheets · {AUDIO_ASSETS.length} audio files + 7 Web Audio synth loops · 14/14 visual sections + Paket 1–15</span>
        </div>
      </footer>

      <SpriteLightbox sprite={selectedSprite} onClose={() => setSelectedSprite(null)} />
    </div>
  );
}
