export interface BundledFont {
  id: string;
  family: string;
  cssFamily: string;
  weight: number;
  filename: string;
  url: string;
  bytes: number;
  license: string;
  bestFor: string;
  godotSizes: string;
  sampleText: string;
}

export const FONT_CREDITS_URL = '/assets/fonts/CREDITS_FONTS.md';

export const BUNDLED_FONTS: BundledFont[] = [
  {
    id: 'silkscreen-regular',
    family: 'Silkscreen Regular',
    cssFamily: '"PixelSilkscreen"',
    weight: 400,
    filename: 'Silkscreen-Regular.ttf',
    url: '/assets/fonts/Silkscreen-Regular.ttf',
    bytes: 32768,
    license: 'SIL OFL 1.1',
    bestFor: 'HUD counters, inventory slots, gold & clock labels',
    godotSizes: '16px · 24px · 32px',
    sampleText: 'GOLD 1,450   HP 120/120   DAY 14 SPRING',
  },
  {
    id: 'silkscreen-bold',
    family: 'Silkscreen Bold',
    cssFamily: '"PixelSilkscreen"',
    weight: 700,
    filename: 'Silkscreen-Bold.ttf',
    url: '/assets/fonts/Silkscreen-Bold.ttf',
    bytes: 30720,
    license: 'SIL OFL 1.1',
    bestFor: 'Title screen menu (Play / Credits / Quit) & panel headers',
    godotSizes: '16px · 24px · 32px',
    sampleText: 'PLAY   CONTINUE   CREDITS   QUIT',
  },
  {
    id: 'press-start-2p',
    family: 'Press Start 2P',
    cssFamily: '"PixelPressStart2P"',
    weight: 400,
    filename: 'PressStart2P-Regular.ttf',
    url: '/assets/fonts/PressStart2P-Regular.ttf',
    bytes: 118784,
    license: 'SIL OFL 1.1',
    bestFor: 'Classic 8-bit banners, Level Up, Boss warnings & Game Over',
    godotSizes: '8px · 16px · 24px',
    sampleText: 'LEVEL UP!  +4 ATK  +20 HP',
  },
  {
    id: 'vt323',
    family: 'VT323',
    cssFamily: '"PixelVT323"',
    weight: 400,
    filename: 'VT323-Regular.ttf',
    url: '/assets/fonts/VT323-Regular.ttf',
    bytes: 153600,
    license: 'SIL OFL 1.1',
    bestFor: 'Compact quest logs, item descriptions & retro dialogue',
    godotSizes: '20px · 24px · 32px',
    sampleText: 'Bring 3 Crimson Herbs to Elara at the Apothecary before dusk.',
  },
  {
    id: 'dotgothic16',
    family: 'DotGothic16',
    cssFamily: '"PixelDotGothic16"',
    weight: 400,
    filename: 'DotGothic16-Regular.ttf',
    url: '/assets/fonts/DotGothic16-Regular.ttf',
    bytes: 2097152,
    license: 'SIL OFL 1.1',
    bestFor: 'Authentic 16×16 JRPG dialogue box (supports Latin + Japanese)',
    godotSizes: '16px · 32px',
    sampleText: 'Aldric: "Welcome to the Adventurer Guild, traveler!"',
  },
  {
    id: 'pixelify-sans',
    family: 'Pixelify Sans (Variable)',
    cssFamily: '"PixelifySansLocal"',
    weight: 400,
    filename: 'PixelifySans.ttf',
    url: '/assets/fonts/PixelifySans.ttf',
    bytes: 79872,
    license: 'SIL OFL 1.1',
    bestFor: 'Readable long LLM dialogues, topic buttons & tooltips',
    godotSizes: '16px · 20px · 24px',
    sampleText: 'Mika smiles warmly beneath the glowing Crystal Grove lanterns.',
  },
];
