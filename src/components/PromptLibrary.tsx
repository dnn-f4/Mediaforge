import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PROMPT_CATALOG } from '../data/prompts';

type PromptFilter = 'all' | 'generated' | 'pending';

export function PromptLibrary() {
  const [filter, setFilter] = useState<PromptFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items = PROMPT_CATALOG.filter((entry) => {
    if (filter === 'generated') return entry.generatedCount > 0;
    if (filter === 'pending') return entry.generatedCount === 0;
    return true;
  });

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="prompts" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              KUMPULAN_PROMPT_GAMBAR_8176fd8b.md
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Prompt Catalog
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52525b]">
              Seventy-seven sheets across all 14 visual sections are now generated (6 per batch).
              Section 15 is the structured JSON dialogue system prompt for in-game LLM replies.
            </p>
          </div>

          <div className="flex w-fit items-center gap-1 rounded-xl bg-[#edede8] p-1">
            {(
              [
                { id: 'all', label: 'All (15)' },
                { id: 'generated', label: 'Generated (14)' },
                { id: 'pending', label: 'Text Only (1)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#52525b] hover:text-[#161618]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 divide-y divide-[#e4e4e0] border-t border-b border-[#e4e4e0]">
          {items.map((entry) => (
            <div
              key={entry.number}
              className="flex flex-col gap-4 py-5 lg:flex-row lg:items-start lg:justify-between"
            >
              <div className="flex gap-4 lg:max-w-3xl">
                <span className="mt-0.5 font-mono text-xs tabular-nums text-[#71717a]">
                  {entry.number}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#161618]">{entry.title}</h3>
                  <p className="mt-1 text-xs text-[#626269]">
                    {entry.background} <span aria-hidden="true">·</span>{' '}
                    {entry.generatedCount > 0 ? 'Generated' : 'Ready for next batch'}{' '}
                    <span aria-hidden="true">·</span> {entry.variantsNote}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#3f3f46]">{entry.template}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(entry.number, entry.template)}
                className="inline-flex w-fit items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#d4d4cf] bg-white px-3.5 py-2 text-xs font-medium text-[#161618] transition-colors hover:border-[#161618] cursor-pointer"
              >
                {copiedId === entry.number ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2563eb]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy summary
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
