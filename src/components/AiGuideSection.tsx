import { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Download, Sparkles } from 'lucide-react';
import {
  AI_GUIDE_CARDS,
  AI_TARGET_TIPS,
  MASTER_GAME_PROMPT_ID,
  buildAiGuideMarkdown,
  getAiGuideStats,
} from '../data/aiGuide';

type GuideTab = 'prompt' | 'systems' | 'workflow';

function downloadTextFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function AiGuideSection() {
  const [activeTab, setActiveTab] = useState<GuideTab>('prompt');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stats = useMemo(() => getAiGuideStats(), []);
  const fullMarkdown = useMemo(() => buildAiGuideMarkdown(), []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="ai-guide" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563eb]">
              <Sparkles className="h-3.5 w-3.5" />
              Claude &amp; Gemini Ready <span aria-hidden="true">·</span> {stats.activeSprites} sprites{' '}
              <span aria-hidden="true">·</span> {stats.audioTotal} audio <span aria-hidden="true">·</span>{' '}
              {stats.interiorTemplates} interiors
            </p>
            <h2 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#161618]">
              Panduan AI &amp; Prompt Game
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525b]">
              Arahan teknis lengkap untuk Claude maupun Gemini agar memakai seluruh aset—dari musik, SFX pintu kustom,
              template desa/interior 2.5D, potret ekspresi terpisah, hingga anak berlarian &amp; animasi gosip—dengan
              gaya pixel art 16-bit yang konsisten.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCopy('full-md', fullMarkdown)}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#161618] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2e] cursor-pointer"
            >
              {copiedId === 'full-md' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Panduan Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin Panduan Lengkap
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile(fullMarkdown, 'AI_INTEGRATION_GUIDE.md')}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-4 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh AI_GUIDE.md
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-8 flex w-fit flex-wrap items-center gap-1 rounded-xl bg-[#edede8] p-1">
          {(
            [
              { id: 'prompt', label: 'Prompt Master Game' },
              { id: 'systems', label: `Arahan per Sistem (${AI_GUIDE_CARDS.length})` },
              { id: 'workflow', label: 'Tips Claude vs Gemini' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#161618] shadow-sm'
                  : 'text-[#52525b] hover:text-[#161618]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Master Game Prompt */}
        {activeTab === 'prompt' && (
          <div className="mt-6 rounded-2xl border border-[#e4e4e0] bg-white p-6 shadow-xs lg:p-8">
            <div className="flex flex-col gap-4 border-b border-[#efefe9] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#161618]">
                    Prompt Final Pembuatan Game (Bahasa Indonesia)
                  </h3>
                  <p className="mt-0.5 text-xs text-[#626269]">
                    Sudah diselaraskan dengan seluruh prompt kamu, semua aset terbaru, SFX pintu kustom, anak berlarian,
                    gosip warga, dan kunci konsistensi pixel art.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('master-prompt', MASTER_GAME_PROMPT_ID)}
                className="inline-flex w-fit items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#2563eb] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1d4ed8] cursor-pointer"
              >
                {copiedId === 'master-prompt' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Prompt Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Prompt Game
                  </>
                )}
              </button>
            </div>

            <pre className="mt-5 max-h-[540px] overflow-auto rounded-xl border border-[#efefe9] bg-[#fafaf8] p-5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-[#27272a]">
              {MASTER_GAME_PROMPT_ID}
            </pre>
          </div>
        )}

        {/* Tab 2: Detailed Asset Rules by System */}
        {activeTab === 'systems' && (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {AI_GUIDE_CARDS.map((card) => (
              <article
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-[#e4e4e0] bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#2563eb]">{card.tag}</p>
                      <h3 className="mt-1 text-base font-semibold tracking-tight text-[#161618]">
                        {card.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(card.id, card.copyText)}
                      className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#52525b] transition-colors hover:border-[#161618] hover:text-[#161618] cursor-pointer"
                    >
                      {copiedId === card.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#2563eb]" />
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525b]">{card.summary}</p>
                  <ul className="mt-4 space-y-2 border-t border-[#efefe9] pt-4 text-xs leading-relaxed text-[#3f3f46]">
                    {card.rules.map((rule, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#2563eb]" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Tab 3: Claude vs Gemini Workflow */}
        {activeTab === 'workflow' && (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {AI_TARGET_TIPS.map((tip) => (
              <article
                key={tip.model}
                className="rounded-2xl border border-[#e4e4e0] bg-white p-6"
              >
                <p className="text-[11px] font-medium text-[#2563eb]">{tip.badge}</p>
                <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#161618]">
                  {tip.model}
                </h3>
                <ol className="mt-4 space-y-3 border-t border-[#efefe9] pt-4 text-sm leading-relaxed text-[#3f3f46]">
                  {tip.steps.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#edede8] font-mono text-[11px] font-semibold text-[#161618]">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
