import { useState } from 'react';
import { Download, FileText, Type } from 'lucide-react';
import { BUNDLED_FONTS, FONT_CREDITS_URL } from '../data/fonts';
import { formatBytes } from '../data/assets';

const PREVIEW_SIZES = [16, 20, 24, 32] as const;

export function FontLibrary() {
  const [customText, setCustomText] = useState('');
  const [previewSize, setPreviewSize] = useState<(typeof PREVIEW_SIZES)[number]>(20);
  const [themeMode, setThemeMode] = useState<'paper' | 'rpg'>('rpg');

  return (
    <section id="fonts" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              SIL OFL 1.1 <span aria-hidden="true">·</span> Local TrueType (.ttf) <span aria-hidden="true">·</span> Godot 4 Ready
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Pixel Font Pack ({BUNDLED_FONTS.length} files)
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525b]">
              Open-source pixel fonts bundled directly inside the project and included in the ZIP archive
              under <span className="font-mono text-xs text-[#161618]">fonts/</span>. Free for indie and
              commercial games. Use integer multiples of each font&apos;s base size with antialiasing disabled in Godot 4.
            </p>
          </div>

          <a
            href={FONT_CREDITS_URL}
            download="CREDITS_FONTS.md"
            className="inline-flex w-fit items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-4 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618]"
          >
            <FileText className="h-3.5 w-3.5" />
            Godot Setup &amp; License (.md)
          </a>
        </div>

        {/* Tester controls */}
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#e4e4e0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Type className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Type sample RPG dialogue or HUD text to test all pixel fonts..."
              aria-label="Custom pixel font preview text"
              className="w-full rounded-xl border border-[#d4d4cf] bg-[#f7f7f5] py-2 pr-3 pl-10 text-sm text-[#161618] placeholder:text-[#71717a] focus:border-[#161618] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-[#edede8] p-1">
              {PREVIEW_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPreviewSize(sz)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    previewSize === sz
                      ? 'bg-white text-[#161618] shadow-sm'
                      : 'text-[#52525b] hover:text-[#161618]'
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-[#edede8] p-1">
              <button
                type="button"
                onClick={() => setThemeMode('rpg')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  themeMode === 'rpg'
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#52525b] hover:text-[#161618]'
                }`}
              >
                RPG Box
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('paper')}
                className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  themeMode === 'paper'
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#52525b] hover:text-[#161618]'
                }`}
              >
                Light
              </button>
            </div>
          </div>
        </div>

        {/* Font preview cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {BUNDLED_FONTS.map((font) => (
            <article
              key={font.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e4e4e0] bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-[#161618]">
                      {font.family}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#626269]">
                      {font.license} <span aria-hidden="true">·</span> {font.godotSizes}{' '}
                      <span aria-hidden="true">·</span> {formatBytes(font.bytes)}
                    </p>
                  </div>
                  <a
                    href={font.url}
                    download={font.filename}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-3 py-1.5 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    .ttf
                  </a>
                </div>

                <div
                  className={`mt-4 flex min-h-[88px] items-center overflow-x-auto rounded-xl border px-4 py-4 leading-snug ${
                    themeMode === 'rpg'
                      ? 'border-[#b98b45] bg-[#2a1d14] text-[#fdf3dc]'
                      : 'border-[#e4e4e0] bg-[#f7f7f5] text-[#161618]'
                  }`}
                  style={{
                    fontFamily: `${font.cssFamily}, monospace`,
                    fontWeight: font.weight,
                    fontSize: `${previewSize}px`,
                    WebkitFontSmoothing: 'none',
                  }}
                >
                  <span className="break-words">{customText.trim() || font.sampleText}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#efefe9] pt-3 text-xs text-[#52525b]">
                <span>{font.bestFor}</span>
                <span className="font-mono text-[11px] text-[#71717a]">{font.filename}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
