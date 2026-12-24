import JSZip from 'jszip';
import { AUDIO_ASSETS, AUDIO_COVER_URL, GENERATED_SPRITES } from '../data/assets';
import { BUNDLED_FONTS, FONT_CREDITS_URL } from '../data/fonts';
import { PROMPT_CATALOG } from '../data/prompts';
import { MASTER_GAME_PROMPT_ID, buildAiGuideMarkdown } from '../data/aiGuide';

export interface ZipProgress {
  phase: 'fetching' | 'packing' | 'done';
  current: number;
  total: number;
  failedCount: number;
}

interface ZipEntry {
  url: string;
  zipPath: string;
}

function buildPromptMarkdown(): string {
  const lines: string[] = [
    '# RPG Asset Studio — Prompt Catalog',
    '',
    `Generated sheets: ${GENERATED_SPRITES.length}`,
    `Audio SFX files: ${AUDIO_ASSETS.length}`,
    '',
  ];

  for (const entry of PROMPT_CATALOG) {
    lines.push(`## ${entry.number}. ${entry.title}`);
    lines.push(`- Background: ${entry.background}`);
    lines.push(`- Generated count: ${entry.generatedCount}`);
    lines.push(`- Notes: ${entry.variantsNote}`);
    lines.push('');
    lines.push('```text');
    lines.push(entry.template);
    lines.push('```');
    lines.push('');
  }

  return lines.join('\n');
}

function buildReadme(failedPaths: string[]): string {
  const categoryCounts = GENERATED_SPRITES.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});

  const lines = [
    'RPG Asset Studio — Complete Asset Pack',
    '======================================',
    '',
    'Folder layout:',
    `- sprites/characters/ (${categoryCounts.characters || 0} sheets)`,
    `- sprites/vfx/        (${categoryCounts.vfx || 0} sheets)`,
    `- sprites/monsters/   (${categoryCounts.monsters || 0} sheets)`,
    `- sprites/world/      (${categoryCounts.world || 0} sheets)`,
    `- sprites/ui/         (${categoryCounts.ui || 0} sheets)`,
    `- sprites/title/      (${categoryCounts.title || 0} sheets)`,
    `- audio/              (${AUDIO_ASSETS.length} files: BGM, Ambience, Dialogue Blips, Light/Dark & core SFX WAV + Cover.png)`,
    `- fonts/              (${BUNDLED_FONTS.length} SIL OFL pixel TrueType .ttf fonts + CREDITS_FONTS.md)`,
    '- prompts/            (PROMPT_CATALOG.md, AI_INTEGRATION_GUIDE.md, MASTER_GAME_PROMPT.txt)',
    '',
    'Keying notes:',
    '- Magenta #FF00FF sheets use chroma-key cutout transparency.',
    '- Black #000000 sheets (VFX & grimoire) use additive / screen blending.',
  ];

  if (failedPaths.length > 0) {
    lines.push('', 'Files that could not be fetched:');
    for (const p of failedPaths) {
      lines.push(`- ${p}`);
    }
  }

  return lines.join('\n');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadAllAssetsZip(
  onProgress?: (progress: ZipProgress) => void
): Promise<{ addedCount: number; failedCount: number }> {
  const zip = new JSZip();

  const entries: ZipEntry[] = [
    ...GENERATED_SPRITES.map((sprite) => ({
      url: sprite.src,
      zipPath: `sprites/${sprite.category}/${sprite.filename}`,
    })),
    ...AUDIO_ASSETS.map((audio) => ({
      url: audio.url,
      zipPath: `audio/${audio.category}/${audio.filename}`,
    })),
    {
      url: AUDIO_COVER_URL,
      zipPath: 'audio/Cover.png',
    },
    ...BUNDLED_FONTS.map((font) => ({
      url: font.url,
      zipPath: `fonts/${font.filename}`,
    })),
    {
      url: FONT_CREDITS_URL,
      zipPath: 'fonts/CREDITS_FONTS.md',
    },
  ];

  const total = entries.length;
  let completed = 0;
  let addedCount = 0;
  const failedPaths: string[] = [];

  onProgress?.({ phase: 'fetching', current: 0, total, failedCount: 0 });

  const CONCURRENCY = 6;
  let cursor = 0;

  async function worker() {
    while (cursor < entries.length) {
      const index = cursor++;
      const entry = entries[index];
      try {
        const response = await fetch(entry.url);
        if (!response.ok) {
          failedPaths.push(entry.zipPath);
        } else {
          const buffer = await response.arrayBuffer();
          zip.file(entry.zipPath, buffer, { compression: 'STORE' });
          addedCount++;
        }
      } catch {
        failedPaths.push(entry.zipPath);
      } finally {
        completed++;
        onProgress?.({
          phase: 'fetching',
          current: completed,
          total,
          failedCount: failedPaths.length,
        });
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, entries.length) }, () => worker()));

  zip.file('prompts/PROMPT_CATALOG.md', buildPromptMarkdown());
  zip.file('prompts/AI_INTEGRATION_GUIDE.md', buildAiGuideMarkdown());
  zip.file('prompts/MASTER_GAME_PROMPT.txt', MASTER_GAME_PROMPT_ID);
  zip.file('README.txt', buildReadme(failedPaths));

  onProgress?.({ phase: 'packing', current: total, total, failedCount: failedPaths.length });

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'STORE',
  });

  triggerDownload(blob, 'rpg-asset-studio-all.zip');

  onProgress?.({ phase: 'done', current: total, total, failedCount: failedPaths.length });

  return { addedCount, failedCount: failedPaths.length };
}
