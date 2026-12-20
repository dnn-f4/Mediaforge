export interface PromptEntry {
  number: string;
  title: string;
  background: 'Magenta #FF00FF' | 'Black #000000' | 'JSON Text';
  generatedCount: number;
  variantsNote: string;
  template: string;
}

export const PROMPT_CATALOG: PromptEntry[] = [
  {
    number: '01',
    title: 'Female MC Walk Sprite Sheet',
    background: 'Magenta #FF00FF',
    generatedCount: 1,
    variantsNote: 'Generated in this batch (64×64 cells, 4×4 grid)',
    template: `Create a pixel art character sprite sheet of an adult woman (age 24), the female main protagonist of a 2D top-down fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish. Long wavy silver-lilac hair in a half-up style with a small ribbon, violet eyes, fitted dark-blue corset-style top with gold trim, short flowing cape, thigh-high boots, fingerless gloves, crystal belt charm. 4x4 grid on solid #FF00FF magenta.`,
  },
  {
    number: '02',
    title: 'Male MC Walk Sprite Sheet',
    background: 'Magenta #FF00FF',
    generatedCount: 1,
    variantsNote: 'Generated in this batch (64×64 cells, 4×4 grid)',
    template: `Create a pixel art character sprite sheet of an adult man (age 26), tall lean athletic build, messy short dark-brown hair with one white streak, amber eyes, open dark-green long coat with brass buttons, leather bracers, rune pendant, hip satchel. 4x4 grid on solid #FF00FF magenta.`,
  },
  {
    number: '03',
    title: 'MC Dialogue Portraits (Anime)',
    background: 'Magenta #FF00FF',
    generatedCount: 3,
    variantsNote: 'Female & Male neutral + Female pregnant portrait generated · Remaining: happy/blushing/angry/sad/surprised expressions',
    template: `Create a high-quality anime visual-novel character portrait (half-body, waist up) of the same adult character from the reference image. Expression: [EXPRESSION]. Vertical 3:4 composition on plain flat solid magenta (#FF00FF) background.`,
  },
  {
    number: '04',
    title: 'Combat Cast Animations & Grimoire',
    background: 'Black #000000',
    generatedCount: 3,
    variantsNote: 'Female & Male combat casts + Grimoire sheet complete',
    template: `Create a pixel art combat animation sprite sheet (hands open for floating grimoire) on #FF00FF, plus the separate ornate navy-blue & gold grimoire sheet on #000000 with 10 rows of idle, opening, casting, charged, ultimate, and 6 elemental glow loops.`,
  },
  {
    number: '05',
    title: 'Player Magic Spell VFX (6 Elements)',
    background: 'Black #000000',
    generatedCount: 6,
    variantsNote: 'All 6 elements complete (FIRE, WATER, WIND, EARTH, LIGHT, DARK)',
    template: `Create a pixel art magic spell effects sprite sheet for the [ELEMEN] element on flat solid black (#000000), additive blending: cast circle, basic bolt, charged shot, beam, area spell, summon/buff, shield/barrier, and ultimate.`,
  },
  {
    number: '06',
    title: 'Enemy Attack Effects Sheet',
    background: 'Black #000000',
    generatedCount: 1,
    variantsNote: 'Generated in Batch 2 (10 rows: telegraphs, claw slash, fireball, poison, shadow bolt, shockwave, wind blade, thorns, dragon breath)',
    template: `Create a pixel art enemy attack effects sprite sheet on flat solid black (#000000), 128x128 px cells: danger telegraph circle & cone, claw slash, fireball, poison spit, dark shadow bolt, ground shockwave, wind blades, thorn eruption, and dragon breath cone.`,
  },
  {
    number: '07',
    title: 'General & Environment Particles',
    background: 'Black #000000',
    generatedCount: 1,
    variantsNote: 'Generated in Batch 2 (10 rows: hit sparks, damage/heal, mana, status icons, dash trail, death poof, level up, romance, seasons, footsteps)',
    template: `Create a pixel art particle and general effects sprite sheet on flat solid black (#000000), 64x64 px cells: hit sparks, heals, mana motes, burn/poison/freeze/stun/charm/sleep, dash puffs, loot sparkle, level-up burst, petals, fireflies, snow, rain ripples, footsteps.`,
  },
  {
    number: '08',
    title: 'Monster Sprite Sheets (7 Base)',
    background: 'Magenta #FF00FF',
    generatedCount: 7,
    variantsNote: 'All 7 base monsters complete (Moss/Ember/Frost Slimes, Thornwolf, Goblin Hexer, Bone Archmage, Gale Harpy) · Optional: seasonal variants',
    template: `Create a pixel art monster sprite sheet (96x96 cells, 9 rows) on #FF00FF. Monster: [NAMA], type [JENIS], biome [BIOME], element [ELEMEN]. Design: [DESAIN].`,
  },
  {
    number: '09',
    title: 'Boss Monster Sprite Sheets',
    background: 'Magenta #FF00FF',
    generatedCount: 1,
    variantsNote: 'Vharnox Crimson Dragon generated · Remaining: Old Mossback, Lich Queen',
    template: `Create a large pixel art boss monster sprite sheet (256x256 cells, 8 rows including phase transition roar and enraged form) on #FF00FF. Boss: [NAMA], element [ELEMEN].`,
  },
  {
    number: '10',
    title: 'NPC Sprites & Dialogue Portraits',
    background: 'Magenta #FF00FF',
    generatedCount: 24,
    variantsNote: '9 unique NPCs (Kael, Mira, Elara, Sera, Rhea, Darius, Lyra, Fiora, Rowan) walk sprites + portraits + all 6 female NPC maternity portraits complete',
    template: `Create a pixel art NPC sprite sheet (4x4 walk cycle, 64x64 cells) and matching anime visual-novel half-body portrait on #FF00FF. Character: [NAMA], [PEKERJAAN], [PAKAIAN].`,
  },
  {
    number: '11',
    title: 'Building Sprite Sheets (Templates A–D)',
    background: 'Magenta #FF00FF',
    generatedCount: 2,
    variantsNote: 'Starter House (day/night) & 4 Village Shops (Bakery, Forge, Store, Apothecary) complete · Remaining: additional landmarks, doors & seasons',
    template: `Template A: 4 columns (front, right, back, left) × 2 rows (day, night) on #FF00FF, 320x320 cells. Also Template B (4 buildings/sheet), C (seasonal), D (12 animated doors).`,
  },
  {
    number: '12',
    title: 'Terrain Tilesets (13 Biomes)',
    background: 'Magenta #FF00FF',
    generatedCount: 13,
    variantsNote: 'All 13/13 base biome tilesets complete · Optional: biome transitions, prop sheets, animated water & seasonal recolors',
    template: `Create a seamless pixel art tileset sheet (16x16 tiles shown at 4x = 64x64) for the [BIOME] biome on #FF00FF: base ground, secondary ground, 47-tile path, transitions, liquid edges, cliffs, stairs, decor & large objects.`,
  },
  {
    number: '13',
    title: 'Game UI, Dialogue UI & HUD Sheets',
    background: 'Magenta #FF00FF',
    generatedCount: 8,
    variantsNote: 'Split into 8 focused zero-text modules (Dialogue Box, Choice Buttons, Dialogue Icons/Emotes, HUD Clock & Gold, HUD Bars & Hotbar, Inventory 6×4, Spell Wheel, Item/Season Icons)',
    template: `Create 9-slice-friendly 16-bit pixel art UI sheets on #FF00FF with warm dark wood, cream/amber parchment, gold trim, magic gem accents, and squiggle placeholders (no readable text).`,
  },
  {
    number: '14',
    title: 'Title Screen Parallax & Logo',
    background: 'Magenta #FF00FF',
    generatedCount: 6,
    variantsNote: 'L0, L2, L4, L6, L7 parallax layers & light/petal VFX complete · Optional: clouds L1/L3/L5, birds, game logo',
    template: `Create a wide 16:9 seamlessly tileable pixel art parallax layer [L0–L7] in bright cheerful morning light, plus bird/silhouette sprite sheet, sunrays VFX on #000000, and fantasy pixel logo.`,
  },
  {
    number: '15',
    title: 'NPC Dialogue System Instruction',
    background: 'JSON Text',
    generatedCount: 0,
    variantsNote: 'Structured Gemini system prompt returning line, emotion, subtext, topic_tags, reveals_fact, asks_player & intent_interpretation',
    template: `Kamu menulis dialog untuk NPC bernama [NAMA] dalam game fantasi dewasa (18+). Tetap dalam karakter, jangan menyebut dirimu AI atau game, kembalikan JSON sesuai skema dengan line, emotion, subtext, topic_tags, reveals_fact, asks_player, wants_to_end, dan intent_interpretation.`,
  },
];
