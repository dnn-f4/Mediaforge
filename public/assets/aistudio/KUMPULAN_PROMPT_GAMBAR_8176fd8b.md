# KUMPULAN PROMPT (siap copy-paste ke Gemini)

Catatan singkat: bagian **[kurung siku]** = variabel yang diganti. Latar **magenta #FF00FF** untuk karakter/bangunan/terrain/UI; latar **hitam #000000** untuk efek sihir/partikel. Upload hasil sebelumnya sebagai gambar referensi bila prompt menyebut "reference".

---

## 1. MC CEWEK: SPRITE SHEET JALAN

```
Create a pixel art character sprite sheet of an adult woman (age 24), the female main protagonist of a 2D top-down fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish. Mature, curvy, elegant hourglass figure with attractive proportions, confident gentle expression. Long wavy silver-lilac hair in a half-up style with a small ribbon, violet eyes, wearing a stylish adventurer-mage outfit: fitted dark-blue corset-style top with gold trim, short flowing cape, thigh-high boots, fingerless gloves, small leather belt with a crystal charm. Fashionable and alluring but not explicit.

Layout: a clean grid of 4 columns x 4 rows on a flat solid magenta (#FF00FF) background, no text, no labels, no grid lines. Rows from top to bottom: facing down (front), facing left, facing right, facing up (back). Columns: 4-frame smooth walking cycle (frame 1 = neutral standing idle pose, then step, neutral, opposite step). Every cell is 64x64 px, the character is perfectly centered, same scale and same feet baseline in every frame, identical outfit and colors across all frames.

Art style: detailed 16-bit modern pixel art, clean colored 1-pixel outlines, limited cohesive palette of about 24 colors, soft cel-shading with a warm top-left light source, subtle rim light, hand-placed pixel highlights, crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients, no dithering noise. About 3.5 heads tall, anime-inspired face readable at small size.

Do not include: photorealism, 3D render, smooth vector art, blurry pixels, mixed pixel sizes, text, watermark, extra characters, background scenery, inconsistent outfit between frames.
```

## 2. MC COWOK: SPRITE SHEET JALAN

```
Create a pixel art character sprite sheet of an adult man (age 26), the male main protagonist of a 2D top-down fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish. Tall, lean athletic build with broad shoulders, charming relaxed expression with a slight smirk. Messy short dark-brown hair with one white streak, amber eyes, wearing a rugged adventurer-mage outfit: open dark-green long coat with brass buttons over a fitted tunic, leather bracers, travel pants, sturdy boots, a small glowing rune pendant and a satchel at the hip.

Layout: a clean grid of 4 columns x 4 rows on a flat solid magenta (#FF00FF) background, no text, no labels, no grid lines. Rows from top to bottom: facing down (front), facing left, facing right, facing up (back). Columns: 4-frame smooth walking cycle (frame 1 = neutral standing idle pose, then step, neutral, opposite step). Every cell is 64x64 px, the character is perfectly centered, same scale and same feet baseline in every frame, identical outfit and colors across all frames.

Art style: detailed 16-bit modern pixel art, clean colored 1-pixel outlines, limited cohesive palette of about 24 colors, soft cel-shading with a warm top-left light source, subtle rim light, hand-placed pixel highlights, crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients, no dithering noise. About 3.5 heads tall, anime-inspired face readable at small size.

Do not include: photorealism, 3D render, smooth vector art, blurry pixels, mixed pixel sizes, text, watermark, extra characters, background scenery, inconsistent outfit between frames.
```

---

## 3. MC: ILUSTRASI DIALOG (ANIME)

**Cewek** (ganti [EXPRESSION]: neutral / happy / blushing / angry / sad / surprised)
```
Create a high-quality anime visual-novel character portrait (half-body, from the waist up, facing slightly toward the viewer) of the same adult woman (age 24) from the reference image: long wavy silver-lilac hair with a ribbon, violet eyes, mature curvy figure, dark-blue corset-style adventurer top with gold trim, short cape, crystal charm. Elegant, confident, softly smiling expression: [EXPRESSION].

Style: polished modern anime illustration, clean sharp lineart, detailed expressive eyes with highlights, soft cel-shading with painterly gradients, cinematic warm lighting with rim light, subtle bloom, rich harmonious colors, realistic fabric and hair detail, attractive adult look but tasteful and non-explicit. Plain flat solid magenta (#FF00FF) background so it can be cut out, character fully visible and centered, vertical 3:4 composition, high resolution.

Do not include: pixel art, 3D render, photorealistic skin, text, watermark, extra people, cropped head, deformed hands, blurry areas, scenery background.
```

**Cewek, hamil**
```
Create a high-quality anime visual-novel character portrait (half-body, from the knees up, facing slightly toward the viewer) of the same adult woman (age 24) from the reference image: long wavy silver-lilac hair with a ribbon, violet eyes, mature figure. She is visibly pregnant (around 7 months), one hand gently resting on her rounded belly, wearing a loose flowing maternity version of her dark-blue and gold adventurer outfit, warm tender expression: [EXPRESSION], same face and hair as the reference.

Style: polished modern anime illustration, clean sharp lineart, detailed expressive eyes with highlights, soft cel-shading with painterly gradients, cinematic warm lighting with rim light, subtle bloom, rich harmonious colors, realistic fabric and hair detail, tasteful and non-explicit. Plain flat solid magenta (#FF00FF) background so it can be cut out, character fully visible and centered, vertical 3:4 composition, high resolution.

Do not include: pixel art, 3D render, photorealistic skin, text, watermark, extra people, cropped head, deformed hands, blurry areas, scenery background.
```

**Cowok** (ganti [EXPRESSION]: neutral / happy / smirk / angry / sad / surprised)
```
Create a high-quality anime visual-novel character portrait (half-body, from the waist up, facing slightly toward the viewer) of the same adult man (age 26) from the reference image: messy short dark-brown hair with a white streak, amber eyes, athletic build, open dark-green long coat with brass buttons, leather bracers, rune pendant. Charming relaxed expression: [EXPRESSION].

Style: polished modern anime illustration, clean sharp lineart, detailed expressive eyes with highlights, soft cel-shading with painterly gradients, cinematic warm lighting with rim light, subtle bloom, rich harmonious colors, realistic fabric detail. Plain flat solid magenta (#FF00FF) background so it can be cut out, character fully visible and centered, vertical 3:4 composition, high resolution.

Do not include: pixel art, 3D render, photorealistic skin, text, watermark, extra people, cropped head, deformed hands, blurry areas, scenery background.
```

---

## 4. MC: ANIMASI SERANG DENGAN BUKU SIHIR

**Sheet karakter** (ganti bagian [woman age 24 / man age 26] dan deskripsi; upload sprite jalan sebagai referensi)
```
Create a pixel art combat animation sprite sheet of the same adult [woman (age 24) / man (age 26)] from the reference sprite, the protagonist of a 2D top-down fantasy RPG in the style of Stardew Valley with richer HD-2D polish. Her/his weapon is a spellbook (grimoire); the book itself is NOT drawn in the hands, it is a separate floating layer added later, so keep the hands open in casting positions. Attractive, confident, not explicit.

Layout: flat solid magenta (#FF00FF) background, no text, no labels, no grid lines. Each cell 64x64 px, same scale and feet baseline, identical outfit and palette as the reference. Rows: row 1 = combat idle stance spell-ready (4 frames, facing down); row 2 = basic cast facing down (6 frames: raise hand, summon pose, swing, release, follow-through, recover); row 3 = basic cast facing left (6 frames); row 4 = basic cast facing up (6 frames); row 5 = charged cast facing down (8 frames: crouch and gather power with cape/coat and hair flowing upward, rise, release); row 6 = charged cast facing left (8 frames); row 7 = rapid-fire casting loop (4 frames); row 8 = ultimate cast (10 frames: leap slightly, arms spread, hair and cape/coat billowing, glowing eyes, finishing pose); row 9 = dodge roll facing down and up (4 frames each); row 10 = dodge roll facing left (4 frames), hurt (2 frames), knocked down (2 frames); row 11 = victory pose (4 frames), exhausted/low mana (2 frames), sleeping (2 frames). Right-facing is generated by mirroring left.

Art style: detailed 16-bit modern pixel art, colored 1-pixel outlines, palette identical to the reference sprite, soft cel-shading with warm top-left light, subtle rim light, hand-placed highlights, smooth readable animation with anticipation and follow-through, hair and cape/coat secondary motion, crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, magic effects, spell glow, spellbook, text, watermark, extra characters, scenery, outfit differences between frames.
```

**Buku sihir (grimoire)**
```
Create a pixel art spellbook (grimoire) animation sprite sheet for a 2D top-down fantasy action RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid black (#000000) background, no text, no labels, no grid lines, glowing parts designed for additive blending. The book: an ornate leather-bound grimoire in deep navy-blue with gold corner plates, a glowing crystal clasp, a magic circle sigil on the cover and thin chain tassels. Each cell 64x64 px, the book centered in every frame, same scale. Rows: row 1 = floating idle, closed, gentle bobbing with sparkles (6 frames); row 2 = book opening, pages fanning and glowing (6 frames); row 3 = open book hovering with pages rippling and glowing runes rising off the pages (6 frames, looping); row 4 = page-flip animation, one page turning with a streak of light (6 frames); row 5 = casting pose: open book with a bright magic circle blooming in front of it and pages blazing (8 frames); row 6 = charged cast: pages tearing off and spiraling around the book, glow intensifying (8 frames); row 7 = ultimate: book rises, expands slightly, pages fly out in a ring, blinding glow then settle (10 frames); row 8 = book closing and returning to idle (6 frames); row 9 = open-book casting loop in six element glow variants: fire orange, water cyan, wind mint, earth green, light gold, dark violet (4 frames each); row 10 = book viewed from behind and from the side, open casting (4 frames each).

Art style: detailed 16-bit modern pixel art VFX, colored 1-pixel outlines, soft cel-shading with warm top-left light, glowing pages and runes with clustered color bands, hand-placed sparkles, smooth animation with ease-in and ease-out, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, readable text (unreadable rune squiggles only), watermark, hands, characters, scenery, mixed pixel sizes.
```

---

## 5. EFEK SIHIR PLAYER (6 elemen)

Ganti **[ELEMEN]** dengan FIRE / WATER / WIND / EARTH / LIGHT / DARK dan pilih salah satu tema di akhir.
```
Create a pixel art magic spell effects sprite sheet for the [ELEMEN] element, for a 2D top-down fantasy action RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid black (#000000) background, no text, no labels, no grid lines. Each cell 128x128 px (large area spells 256x256), crisp nearest-neighbor pixels, glowing effects designed for additive blending. Each spell is a separate row of animation frames:
row 1 = CAST CIRCLE: a rotating magic circle with [ELEMEN] runes and glyphs appearing, spinning, then fading (8 frames);
row 2 = BASIC BOLT: small fast projectile in flight with a trailing tail, looping (6 frames), then its impact burst with sparks (6 frames);
row 3 = CHARGED SHOT: large projectile with orbiting particles (8 frames) and a big explosive impact with shockwave ring (8 frames);
row 4 = BEAM: continuous beam with start flare, looping middle segment and end flare (6 frames each);
row 5 = AREA SPELL: a large AoE erupting from the ground in a circle with rising pillars, particles and a lingering aftermath (10 frames);
row 6 = SUMMON / BUFF: aura swirling around the caster with rising particles and small element-shaped motifs (8 frames);
row 7 = SHIELD / BARRIER: a translucent glowing dome or hexagon-glass shield with a hit-ripple frame (6 frames);
row 8 = ULTIMATE: a huge cinematic spell with build-up, screen-filling burst and fading afterglow (12 frames).
Element theme: [FIRE: flames, embers, phoenix-wing shapes, heat shimmer; palette yellow-white to orange to deep red / WATER: waves, bubbles, ice shards, tidal swirls; palette white to cyan to deep blue / WIND: spiraling air ribbons, leaves, crescent blades, lightning arcs; palette white to mint to teal / EARTH: crystals, rocks, vines, sand bursts; palette cream to green to brown / LIGHT: golden rays, feathers, halos, starlight; palette white to gold to soft yellow / DARK: purple-black void, shadow tendrils, floating eyes, cracked-reality shards; palette lavender to purple to indigo-black].

Art style: detailed 16-bit modern pixel art VFX like a polished modern retro action RPG, bright white-hot cores fading into saturated mid-tones and deep shadow edges using clustered color bands, hand-placed sparkles, motion smears, 1-2 frame white impact flashes, strong anticipation and follow-through, limited cohesive palette per element, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, plain solid round balls, smooth airbrushed glow, text, watermark, characters, scenery, mixed pixel sizes.
```

---

## 6. EFEK SERANGAN MUSUH

```
Create a pixel art enemy attack effects sprite sheet for a 2D top-down fantasy action RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid black (#000000) background, no text, no labels, no grid lines. Each cell 128x128 px, crisp nearest-neighbor pixels, glowing effects designed for additive blending. Each effect is a separate row of 6-8 animation frames:
row 1 = danger telegraph circle on the ground (red pulsing rune circle expanding and filling, with warning triangles);
row 2 = danger telegraph line / cone (red glowing strip fading in);
row 3 = claw slash (three diagonal crescent slashes in white-to-red with motion streaks);
row 4 = enemy fireball projectile in flight (looping, with ember trail) and its impact explosion;
row 5 = poison spit glob in flight and its impact splash with green bubbles and toxic mist;
row 6 = dark shadow bolt projectile (purple-black energy with wispy tendrils) and impact burst;
row 7 = ground shockwave ring with cracks and flying rocks;
row 8 = wind blade crescents spinning outward;
row 9 = thorn/root eruption from the ground in a line;
row 10 = dragon breath cone of flame with heat distortion and sparks.

Art style: detailed 16-bit modern pixel art VFX like a polished modern retro action RPG, bright white-hot cores fading into saturated mid-tones and deep shadow edges using clustered color bands, hand-placed sparkles, motion smears, 1-2 frame white impact flashes, strong anticipation and impact frames, limited cohesive palette per effect, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, plain solid round balls, smooth airbrushed glow, text, watermark, characters, scenery, mixed pixel sizes.
```

## 7. PARTIKEL UMUM DAN LINGKUNGAN

```
Create a pixel art particle and general effects sprite sheet for a 2D top-down fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid black (#000000) background, no text, no labels, no grid lines. Each cell 64x64 px, crisp nearest-neighbor pixels, glow effects designed for additive blending. Rows of 6-8 animation frames:
row 1 = hit sparks (white, yellow, red variants) and critical-hit star burst;
row 2 = damage pop-up stars and small green "+" heal sparkles;
row 3 = mana recovery: blue crystal motes flowing upward;
row 4 = status effects: burn (flames), poison (bubbles), freeze (ice crystals), stun (circling stars), charm (floating hearts), sleep (zzz bubbles);
row 5 = dodge / dash afterimage trail and dust cloud puffs;
row 6 = monster death poof and loot sparkle;
row 7 = level-up / quest-complete golden burst with rising light;
row 8 = romance effects: floating pink heart petals, blush sparkles, gift received glow, wedding confetti and flower petals;
row 9 = environment particles: fireflies (night), falling cherry petals (spring), drifting green leaves (summer), falling red-orange leaves (autumn), snowflakes (winter), rain drops with ripples, dust motes in sunlight;
row 10 = footstep puffs on grass, dirt, sand, snow, and water splashes.

Art style: detailed 16-bit modern pixel art VFX, bright white-hot cores with saturated mid-tones using clustered color bands, hand-placed sparkles, limited cohesive palette, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, plain solid round balls, text, watermark, characters, scenery, mixed pixel sizes.
```

---

## 8. MONSTER

```
Create a pixel art monster sprite sheet for a 2D top-down (3/4 view) fantasy action RPG in the style of Stardew Valley with richer HD-2D polish. Monster: [NAMA], type [JENIS], biome [BIOME], element [ELEMEN]. Design: [DESAIN], menacing yet slightly charming, with a distinct readable silhouette and a unique color scheme not shared with other monsters.

Layout: a clean grid on a flat solid magenta (#FF00FF) background, no text, no labels, no grid lines. Each cell 96x96 px, crisp nearest-neighbor pixels, monster centered with the same scale and ground baseline in every frame. Rows from top to bottom, facing down unless noted: row 1 = idle (4 frames); row 2 = walk/chase facing down (6 frames); row 3 = walk facing left (6 frames); row 4 = walk facing up (6 frames); row 5 = attack telegraph / wind-up (4 frames, body glows or rears back as a clear warning); row 6 = attack strike (6 frames, fast lunge with motion smear); row 7 = special ranged or magic attack (6 frames, channels energy and releases it); row 8 = hurt (2 frames) and stunned (2 frames); row 9 = death (6 frames, collapse then dissolve into small particles). Right-facing is generated by mirroring left, so do not draw it.

Art style: detailed 16-bit modern pixel art, colored 1-pixel outlines, cohesive palette of about 20 colors, soft cel-shading with consistent warm top-left light, subtle rim light, hand-placed highlights, fur/scale/slime texture drawn pixel by pixel, crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients, no dithering noise.

Do not include: photorealism, 3D render, gore, blood, smooth vector art, mixed pixel sizes, text, watermark, background scenery, inconsistent design between frames, other characters.
```
**Isian awal:**
- Moss Slime: *translucent green jelly slime with a glowing core, small mushrooms and moss on top, big shiny eyes; grassland; earth*
- Ember Slime: *reference image: Moss Slime, same silhouette and animation, recolor to molten orange-red with cracked obsidian crust and tiny flames; fire*
- Frost Slime: *reference image: Moss Slime, recolor to icy blue with crystalline spikes and snowflake core; ice*
- Thornwolf: *lean dark-grey wolf with thorny vines wrapped around legs, glowing green eyes, bark-like armor plates on back; dark forest; earth*
- Goblin Hexer: *small green goblin shaman with oversized pointed hat, bone staff with purple flame, tattered robe; swamp; dark*
- Bone Archmage: *skeleton in tattered royal robes, floating crown, glowing blue eye sockets, floating spellbook beside him; ruins; dark*
- Gale Harpy: *winged bird-woman monster with feathered arms and talons, teal and white plumage, sharp elegant face; cliffs; wind*

**Varian musim:** *"Using the reference sprite sheet, keep the exact same pose layout, silhouette and animation frames, only recolor and change accessories for [autumn: orange-brown with fallen leaves attached / winter: frosted with icicles and snow on the back / night: bioluminescent glowing markings]."*

## 9. BOSS

```
Create a large pixel art boss monster sprite sheet for a 2D top-down (3/4 view) fantasy action RPG in the style of Stardew Valley with richer HD-2D polish. Boss: [NAMA, mis. Ancient Crimson Dragon "Vharnox" / Elder Treant "Old Mossback" / Lich Queen], an epic, intimidating, highly detailed creature with a unique silhouette, [CIRI KHAS: wings, horns, crown, glowing eyes, aura], element [ELEMEN].

Layout: flat solid magenta (#FF00FF) background, no text, no labels, no grid lines. Each cell 256x256 px, crisp nearest-neighbor pixels, same scale and ground baseline in every frame. Rows: row 1 = phase 1 idle (4 frames); row 2 = phase 1 move (6 frames); row 3 = phase 1 melee attack with wind-up and strike (8 frames); row 4 = ranged/magic breath attack channel and release (8 frames); row 5 = ground slam / AoE attack (8 frames); row 6 = PHASE TRANSITION roar and power-up (8 frames, the design becomes more damaged and more powerful: [PERUBAHAN FASE 2, mis. armor cracks, wings ignite, eyes turn white]); row 7 = phase 2 idle (4 frames) and phase 2 enraged attack (8 frames); row 8 = hurt (2 frames) and death (10 frames, dramatic collapse and dissolving into light).

Art style: highly detailed 16-bit modern pixel art, colored 1-pixel outlines, rich palette of about 32 colors, soft cel-shading with warm top-left light and strong rim light, textured scales/bark/bone drawn pixel by pixel, epic and cinematic feel, crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, gore, blood, smooth vector art, mixed pixel sizes, text, watermark, scenery, other characters.
```

---

## 10. NPC

**Sprite sheet**
```
Create a pixel art NPC sprite sheet for a 2D top-down fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish. Character: [NAMA], adult [pria/wanita] (age [20-45]), occupation [PEKERJAAN], personality shown through pose: [KEPRIBADIAN]. Appearance: [RAMBUT: warna + gaya], [WARNA MATA], [TUBUH], outfit: [PAKAIAN + aksesori khas pekerjaan]. Attractive adult design, tasteful and non-explicit.

Layout: clean grid of 4 columns x 4 rows on a flat solid magenta (#FF00FF) background, no text, no labels, no grid lines. Rows top to bottom: facing down, facing left, facing right, facing up. Columns: 4-frame smooth walking cycle (frame 1 = neutral standing idle). Each cell 64x64 px, crisp nearest-neighbor pixels, character centered, same scale and feet baseline in every frame, identical outfit and colors in all frames.

Art style: detailed 16-bit modern pixel art, colored 1-pixel outlines, cohesive palette of about 24 colors, soft cel-shading with warm top-left light, rim light, hand-placed highlights, no anti-aliasing, no blur, no smooth gradients. About 3.5 heads tall, anime-inspired face readable at small size, clearly distinct silhouette and color scheme from other characters.

Do not include: photorealism, 3D render, smooth vector art, mixed pixel sizes, text, watermark, extra characters, scenery, inconsistent outfit between frames.
```
*Contoh isian companion:* Kael, adult man, 32, dragon-hunter knight; short spiky crimson hair, grey eyes, tall and muscular with a scar across the left cheek; worn silver shoulder armor over a black tunic, red scarf, greatsword on his back.

**Ilustrasi dialog**
```
Create a high-quality anime visual-novel character portrait (half-body, from the waist up, facing slightly toward the viewer) of [NAMA], an adult [pria/wanita] (age [..]), [PEKERJAAN]. Appearance and outfit exactly as the reference sprite: [ulangi rambut, mata, pakaian]. Expression: [neutral / happy / blushing / angry / sad / surprised]. Body type: [mis. mature curvy and elegant / strong and broad-shouldered]. Attractive, charismatic, tasteful and non-explicit.

Style: polished modern anime illustration, clean sharp lineart, detailed expressive eyes with highlights, soft cel-shading with painterly gradients, cinematic warm lighting with rim light, subtle bloom, rich harmonious colors, realistic fabric and hair detail. Plain flat solid magenta (#FF00FF) background, character fully visible and centered, vertical 3:4 composition, high resolution.

Do not include: pixel art, 3D render, photorealistic skin, text, watermark, extra people, cropped head, deformed hands, blurry areas, scenery.
```
**Versi hamil:** tambahkan di kalimat pertama *"She is visibly pregnant (around 7 months), one hand on her rounded belly, wearing a loose maternity version of her outfit, tender happy expression, same face and hair as the reference"* dan ganti crop menjadi "from the knees up".

---

## 11. BANGUNAN

**Template A: 1 bangunan, 4 sisi, siang dan malam**
```
Create a pixel art building sprite sheet for a 2D top-down (3/4 oblique view) fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish. Building: [NAMA BANGUNAN], [DESKRIPSI: bentuk, material, warna atap, detail khas].

Layout: a clean grid of 4 columns x 2 rows on a flat solid magenta (#FF00FF) background, no text, no labels, no grid lines, equal spacing between cells. Columns from left to right: FRONT view (main entrance), RIGHT SIDE view, BACK view, LEFT SIDE view. Row 1 = daytime with warm sunlight, row 2 = the same four views at night with warm glowing windows, lit lanterns and a cool blue moonlit tint on walls and roof. Each cell 320x320 px, the building centered with the same scale, the same camera angle and the same ground baseline in every cell, a soft cast shadow on the ground toward the bottom-right. All four sides must clearly be the same physical building with matching roof shape, wall materials, colors, chimney and details, but each side has its own appropriate details (side windows, a back door, an annex, firewood stack, barrels, drainpipes, ladder, vents).

Art style: detailed 16-bit modern pixel art, colored 1-pixel outlines, cohesive earthy-saturated palette, soft cel-shading with consistent warm top-left light, rich textures (wood grain, roof shingles, stone bricks, moss, cracks, ivy), hand-placed highlights, crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients, consistent pixel scale.

Do not include: photorealism, 3D render, different building designs between views, differing perspective between views, text, watermark, characters, terrain or grass background, mixed pixel sizes.
```

**Template B: 4 bangunan per sheet, 3 sisi**
```
Create a pixel art village building sprite sheet for a 2D top-down (3/4 oblique view) fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid magenta (#FF00FF) background, no text, no labels, no grid lines. Layout: 4 rows x 3 columns, each row is one different building, the columns are FRONT view, SIDE view (right), BACK view. Each cell 256x256 px, the same scale, camera angle and ground baseline for all cells, soft cast shadow toward the bottom-right, warm daytime lighting.
Buildings: row 1 = [BANGUNAN 1 + deskripsi], row 2 = [BANGUNAN 2 + deskripsi], row 3 = [BANGUNAN 3 + deskripsi], row 4 = [BANGUNAN 4 + deskripsi]. The three views of each building must clearly be the same building with matching roof, materials, colors and details, while each side has its own appropriate details. The four buildings must have clearly different silhouettes, roof shapes and color schemes.

Art style: detailed 16-bit modern pixel art, colored 1-pixel outlines, cohesive earthy-saturated palette, soft cel-shading with consistent warm top-left light, rich textures (wood grain, shingles, stone, moss, ivy), crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients, consistent pixel scale.

Do not include: photorealism, 3D render, perspective differences between cells, text, watermark, characters, terrain background, mixed pixel sizes.
```

**Template C: variasi musim** (upload sheet siang sebagai referensi)
```
Using the reference building sheet, recreate exactly the same building in exactly the same layout, scale and positions for all four views (front, right side, back, left side), but in [SEASON: spring with pink blossom petals on the roof and flower boxes in bloom / summer with lush ivy and bright sunlight / autumn with orange leaves piled on the roof, pumpkins and hanging dried corn / winter with thick snow on the roof, icicles, chimney smoke and warm lit windows]. Keep the same flat solid magenta (#FF00FF) background, same cell grid, same pixel scale, colored 1-pixel outlines, soft cel-shading and detailed 16-bit modern pixel art style. Only change seasonal details, colors and decorations, not the architecture.

Do not include: photorealism, 3D render, changed architecture, text, watermark, characters, terrain background, mixed pixel sizes, anti-aliasing, blur.
```

**Template D: pintu**
```
Create a pixel art sprite sheet of building doors and entrance details for a 2D top-down fantasy RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid magenta (#FF00FF) background, no text, no grid lines. Show 12 different door designs (wooden cottage door, iron-bound guild door, arched magic academy door with glowing runes, tavern swing doors, shop door with a bell, stone dungeon gate, round hobbit-style door, double manor doors, shuttered stable door, sliding barn door, church doors, glass greenhouse door), each in 3 states in columns: closed, half open, open with warm interior light spilling out. Each cell 128x128 px, crisp nearest-neighbor pixels, colored 1-pixel outlines, soft cel-shading, consistent top-left warm light, no anti-aliasing, no blur.

Do not include: photorealism, 3D render, text, watermark, characters, background scenery, mixed pixel sizes.
```

**Daftar isian bangunan (50):**
- *Rumah:* player tahap 1 (small rustic wooden cabin, porch, stone chimney, tiny garden, mailbox) · tahap 2 (expanded cabin, glass windows, greenhouse annex) · tahap 3 (large two-story cottage, nursery window, balcony, flower garden, swing) · farmhouse (thatched roof, barn annex, windmill) · timber cottage (red tile roof) · stone cottage (slate roof, ivy, round door) · lakeside stilt house (dock, nets) · noble manor (blue roof, fountain) · witch house (crooked, purple roof, floating lanterns, cauldron) · tree house (rope bridges) · hunting lodge (antlers, drying racks) · narrow three-story townhouse.
- *Toko:* bakery · blacksmith forge · general store · herbal apothecary · bookshop and grimoire store · tavern-inn · boutique · jewelry and gem shop · tea cafe · carpenter workshop.
- *Fantasi:* magic academy tower complex · adventurers' guild hall · light cathedral · overgrown ancient temple · dark wizard spire · observatory · magic greenhouse · dungeon entrance · watchtower · small castle · portal standing stones · dragon lair cave.
- *Pertanian:* red barn with silo · chicken coop · stable · stone windmill · watermill · well and water tower · mushroom house · fishing pier and hut · mine entrance · ranger cabin.
- *Landmark:* town hall with clock tower · plaza fountain · wedding gazebo · arched stone bridge · village gate · ancient ruins with glowing rune stone.

---

## 12. TERRAIN

**Tileset utama per biome**
```
Create a seamless pixel art tileset sheet for the [BIOME] biome of a 2D top-down (3/4 view) fantasy RPG world in the style of Stardew Valley with richer HD-2D polish. Grid of 16x16 px tiles shown at 4x scale (each tile 64x64 px in the image, crisp nearest-neighbor), arranged in a neat grid with no gaps and no labels on a flat solid magenta (#FF00FF) background. Include: (1) 3 base ground tiles with subtle variation, (2) 3 secondary ground tiles: [GROUND 2], (3) a path tile set with straight pieces, corners, T-junctions, dead ends and a center piece (auto-tile 47-tile style edges), (4) edge and corner transition tiles blending the base ground into [TRANSITION TO], (5) a liquid tile set: [LIQUID] with shore edges and corners, (6) cliff, wall or elevation tiles with top, face and corner pieces, (7) stairs or ramp pieces, (8) decoration objects placed separately: [DECOR], (9) 2 large objects: [LARGE]. Mood and palette: [PALETTE].

Art style: detailed 16-bit modern pixel art, soft cel-shading with consistent warm top-left light, cohesive limited palette of about 28 colors, subtle texture variation so tiles do not look repetitive, hand-placed highlights, colored 1-pixel outlines on objects (none on ground tiles), tiles must repeat seamlessly on all four edges, no anti-aliasing, no blur, no smooth gradients, no dithering noise.

Do not include: photorealism, 3D render, text, watermark, characters, buildings, mixed pixel sizes, perspective differences, tiles that do not repeat seamlessly.
```

**Isian 13 biome** (BIOME | GROUND 2 | TRANSITION | LIQUID | DECOR | LARGE | PALETTE):
1. *temperate meadow* | flower field, tall grass, clover | dirt and forest floor | clear blue stream and pond | wildflowers, small rocks, hay bales, mushrooms, signposts | big oak tree, boulder | fresh greens, warm golden sunlight
2. *deep enchanted forest* | moss, fallen leaves, roots | grass and swamp | dark forest stream | ferns, glowing mushrooms, fallen logs, spider webs, fairy rings | giant ancient tree, hollow stump | deep emerald, teal shadows, shafts of light
3. *sunbaked desert* | rippled dunes, cracked earth, red rock | grass and oasis | oasis water, quicksand | cactus, bones, dry bushes, small ruins | rock arch, giant palm | warm ochre, orange, pale gold
4. *snowy tundra* | deep snow, ice, frozen ground | pine forest floor | frozen lake with cracks, icy water | snow-covered pines, ice crystals, snowmen, firewood | ice formation, giant snowy pine | icy blue, white, soft lilac
5. *volcanic wasteland* | black basalt, ash, cracked magma ground | rocky mountain | flowing lava, obsidian pools | lava rocks, steam vents, charred trees, bones, embers | volcano rock spire, dragon skeleton | black, deep red, orange glow
6. *misty swamp* | mud, murky shallows, mossy logs | forest | murky green water with lily pads | reeds, cattails, hanging moss, glowing wisps, rotten logs | twisted mangrove tree, witch stump | olive green, brown, sickly yellow, fog
7. *tropical beach and coast* | wet sand, dry sand, shells, tide pools | grass | ocean with foam and waves | shells, starfish, driftwood, palms, crabs | rock cliff, shipwreck | turquoise, cream sand, bright sun
8. *rocky mountain highlands* | grey stone, gravel, alpine grass | snow and forest | waterfall stream, mountain lake | boulders, saplings, ore veins, rope bridge | cliff face, mountain arch | cool grey, slate blue, crisp light
9. *underground cave and mine* | dark stone floor, gravel, crystal floor | dungeon brick | underground river, glowing pool | stalagmites, crystal clusters, ore veins, minecart tracks, torches | giant crystal, collapsed tunnel | dark indigo, teal glow, torchlight
10. *ancient stone dungeon* | brick floor, cracked tiles, runic floor | cave | dark poison water | pillars, chains, coffins, statues, spike traps, torches | stone gate, broken statue | cold grey, purple, flickering orange
11. *magical crystal grove* | glowing moss, crystal shards, floating petals | forest | star-filled glowing lake | floating crystals, glowing flowers, runes, mana pools | crystal tree, rune pillar | violet, cyan, pink glow
12. *farmland* | tilled soil, watered soil, crop rows | grass and path | irrigation ditch | scarecrow, fences, crates, wheelbarrow, crop stages | silo, apple tree | warm brown, bright greens, golden hour
13. *ancient ruins* | broken marble, overgrown stone, sand tiles | forest and desert | still green water | broken pillars, statues, glowing runes, vines, chests | half-collapsed arch, giant statue head | weathered grey, moss green, gold runes

**Transisi antar-biome** (upload dua sheet biome sebagai referensi)
```
Using the two reference tilesets, create a transition tileset sheet that blends the [BIOME A] biome into the [BIOME B] biome for a 2D top-down (3/4 view) fantasy RPG in the style of Stardew Valley with richer HD-2D polish. 16x16 px tiles shown at 4x scale on a flat solid magenta (#FF00FF) background, in a neat grid without labels. Include: straight edges in 4 directions, outer corners, inner corners, diagonal blends, 3 irregular patchy scatter tiles of B inside A, and a gradual 3-step transition strip (A, mixed, B). Add transitional decor: [mis. snow patches on grass with half-melted puddles / sand drifting over grass / ash on grass with ember cracks]. Use exactly the same palette, light direction and pixel scale as the references, and every tile repeats seamlessly on its matching edges.

Do not include: photorealism, 3D render, text, watermark, characters, buildings, anti-aliasing, blur, smooth gradients, mixed pixel sizes.
```

**Props per biome**
```
Create a pixel art environment props sprite sheet for the [BIOME] biome of a 2D top-down (3/4 view) fantasy RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid magenta (#FF00FF) background, no text, no labels, with clear spacing between objects. Include 24 objects of varied sizes: 6 trees or large plants in different species and sizes (small, medium, giant), 4 rock and boulder clusters, 4 bushes and ground plants, 4 landmark objects such as [LANDMARKS], 3 harvestable resource nodes such as [RESOURCES], and 3 small interactive objects such as [INTERACTIVE]. Each object has a soft cast shadow toward the bottom-right, colored 1-pixel outlines, soft cel-shading with consistent warm top-left light, rich hand-placed texture, crisp nearest-neighbor pixels, consistent pixel scale, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, text, watermark, characters, terrain background, mixed pixel sizes, perspective differences.
```
*Contoh isian hutan:* LANDMARKS = fairy ring, hollow giant stump, abandoned campsite, stone shrine; RESOURCES = copper ore vein, berry bush, herb patch; INTERACTIVE = treasure chest, signpost, glowing well.

**Tile animasi**
```
Create a pixel art animated tile sheet for a 2D top-down fantasy RPG in the style of Stardew Valley with richer HD-2D polish, on a flat solid magenta (#FF00FF) background, no text, no labels. Each tile 16x16 px shown at 4x scale (64x64 in the image), crisp nearest-neighbor, in a grid. Each animation is one row of 6 looping frames that tile seamlessly in all directions and loop perfectly from the last frame back to the first: row 1 = [LIQUID 1] open surface, row 2 = shoreline foam and waves on a straight edge, row 3 = shoreline on an outer corner, row 4 = shoreline on an inner corner, row 5 = [LIQUID 2], row 6 = waterfall falling segment, row 7 = waterfall splash base, row 8 = rain ripples on water, row 9 = swaying tall grass, row 10 = [BIOME EXTRA: rising steam vents / drifting fog / glowing crystal pulse / bubbling swamp gas / flickering torch fire]. Cel-shaded sparkles, highlights and ripples drawn pixel by pixel, cohesive palette, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, text, watermark, characters, buildings, mixed pixel sizes, non-looping motion.
```

**Variasi musim tileset** (upload tileset sebagai referensi)
```
Using the reference tileset, recreate exactly the same sheet with identical layout, tile positions, grid and pixel scale, but in [SEASON: spring / summer / autumn / winter] season. Spring: fresh light greens, blossoms, puddles, new sprouts. Summer: deep saturated greens, dry golden patches, bright harsh sunlight. Autumn: orange, red and gold foliage, fallen leaves covering the ground, muted brown grass. Winter: snow cover on ground, trees and rocks, frozen water, bare branches, icicles. Keep the structure and shapes of every tile unchanged, only recolor and add seasonal details. Same flat solid magenta (#FF00FF) background, colored 1-pixel outlines, soft cel-shading, crisp nearest-neighbor pixels.

Do not include: photorealism, 3D render, changed tile layout, text, watermark, characters, anti-aliasing, blur, mixed pixel sizes.
```

---

## 13. UI

**Sheet UI umum**
```
Create a pixel art game UI sheet for a 2D fantasy farming-adventure RPG in the style of Stardew Valley with an elegant magic-academy twist, on a flat solid magenta (#FF00FF) background, all elements cleanly separated. Include: inventory grid with slots and tabs, minimap frame, quest log panel with scroll, spell-selection wheel with 6 element icons (fire, water, wind, earth, light, dark), buttons (normal, hover, pressed), relationship heart meter (empty, half, full hearts), small icons (coin, gem, gift, letter, sword, staff, pregnancy/baby icon, ring, key, bag), notification popup, 4 season icons and a sun/moon dial.

Art style: detailed 16-bit pixel art, 9-slice-friendly frames with consistent border thickness, warm palette of dark wood, gold trim, cream parchment and soft blue-violet magic glow accents, colored 1-pixel outlines, subtle cel-shading and highlights, crisp nearest-neighbor pixels, no anti-aliasing, no blur, consistent pixel scale, placeholder squiggles instead of real text.

Do not include: photorealism, 3D render, readable text, watermark, characters, scenery, mixed pixel scales, glossy modern flat design.
```

**Sheet UI dialog** (upload 3 gambar referensi tata letak)
```
Use the attached reference images ONLY for layout arrangement of the dialogue UI, do not copy their art, colors, characters or text. Create an original pixel art dialogue UI sheet for a 2D fantasy farming-adventure RPG with a warm cozy magic-academy flavor, on a flat solid magenta (#FF00FF) background, all elements cleanly separated with generous spacing, no real readable text (placeholder squiggles only), no grid lines.

Palette and look: warm amber-orange parchment interior (light cream to golden-orange, clustered bands), layered dark chocolate-brown and burnt-orange stepped border with a light inner highlight line and subtle gold trim, tiny blue-violet magic gem accents. Stepped corners, consistent 3-pixel border thickness, designed for 9-slice scaling, crisp nearest-neighbor pixels, no anti-aliasing, no blur, no smooth gradients.

Elements, each separate: 1) wide dialogue box frame (9-slice friendly); 2) tall portrait frame with a darker inner backing and a small gem rivet at the top-right corner; 3) name plate banner that overlaps the bottom of the portrait frame, in left, center and right slices so it can stretch; 4) choice box frame in the same style; 5) choice option highlight bar: selected state (red-orange rectangular outline), normal state, disabled state; 6) continue arrow indicator, 2 animation frames; 7) help "?" button, normal and hover; 8) thinking ellipsis "...", 3 animation frames; 9) topic card frame in 4 states: new (with small sparkle), normal, used (greyed), locked (with padlock); 10) 8 intent icons: ask (question mark), share story (open book), comfort (hand and heart), flirt (small rose), support (shield), challenge (crossed swords), honest (open eye), stay silent (small candle); 11) 4 relationship icons, each in empty, half and full states: familiarity (open book), trust (key), affection (heart), respect (laurel star); 12) social energy meter: a row of 5 small candles, lit and unlit; 13) date rapport meter: horizontal bar with notches and a heart marker, empty and filled; 14) free-text input field frame with a blinking caret, 2 frames; 15) 8 NPC mood bubble icons: heart, anger vein, sweat drop, music note, question, exclamation, zzz, sparkle; 16) cursors: arrow, hand, text I-beam, plus a small magic-wand cursor for the title menu.

Do not include: photorealism, 3D render, readable text, watermark, characters, scenery, glossy modern flat design, mixed pixel scales, any art copied from the references.
```

**Sheet HUD**
```
Create an original pixel art HUD sheet on a flat solid magenta (#FF00FF) background, in the same warm amber-orange and dark brown border style, no readable text: (1) top-right clock panel with a sun-moon dial arrow, day-of-week plate, weather and season icons, time plate, (2) gold coin counter plate with a coin icon, (3) quest-available exclamation marker, (4) tall vertical energy bar for the right edge with an "E" plate and a second vertical mana bar with a crystal plate, (5) hotbar with 10 slots and selection highlight, (6) health hearts. Same border thickness, 9-slice friendly, crisp nearest-neighbor pixels, no anti-aliasing, no blur.

Do not include: photorealism, 3D render, readable text, watermark, characters, scenery.
```

---

## 14. TITLE SCREEN

**Template layer parallax** (upload gambar title referensi untuk susunan; ganti [NAMA LAYER], [ISI LAYER], dan [BACKGROUND RULE])
```
Use the attached reference image ONLY for composition and layering ideas, do not copy its art, colors or objects. Create a wide 16:9 pixel art parallax background layer for the title screen of a 2D fantasy farming-adventure RPG in the style of Stardew Valley with richer HD-2D polish. Layer: [NAMA LAYER] containing [ISI LAYER]. Mood: bright, warm, cheerful, airy and hopeful morning light, high-key saturated pastel-vivid colors (sky blue, soft cream, peach, fresh green, pink blossom, gold), NOT gloomy, NOT dark. The composition must be seamlessly tileable horizontally: the left and right edges must match perfectly so it can scroll forever without a visible seam. [BACKGROUND RULE: "Fully opaque sky from top to bottom, no magenta" untuk L0 / "All areas that are not part of this layer must be a flat solid magenta (#FF00FF) background" untuk layer lain].

Art style: detailed 16-bit modern pixel art, clustered color bands instead of smooth gradients, colored 1-pixel outlines only on small objects, soft cel-shading with consistent warm light from the upper right sun, atmospheric perspective (farther layers are lighter, bluer and lower in contrast), hand-placed highlights, crisp nearest-neighbor pixels, consistent pixel scale, no anti-aliasing, no blur, no dithering noise.

Do not include: photorealism, 3D render, text, logo, watermark, characters (except where stated), UI, dark or gloomy tones, mixed pixel sizes, visible seams.
```
**Isian layer:**
- L0: *sky gradient, sunrise glow with a ring of light behind the sun, a few tiny pixel stars fading away*
- L1: *thin high wispy cream-white clouds stretched horizontally in the top 35%, pale lilac shadows*
- L2: *distant floating islands with tiny waterfalls, a small castle on one island, a distant dragon silhouette gliding, pale blue haze, in the upper-middle area*
- L3: *large layered puffy cumulus clouds in cream white with soft pink and lilac undersides, occupying the middle band*
- L4: *far rolling hills in pale blue-green haze with a tiny windmill and a tiny village*
- L5: *low drifting clouds in front of the far hills*
- L6: *mid hills in fresh green with cherry blossom trees, a winding dirt path and a small cottage with smoking chimney*
- L7: *near foreground hill with tall grass, wildflowers, small rocks, a winding path where two tiny adult adventurer silhouettes (a woman with a cape and a man with a coat) walk side by side, a small floating spellbook beside them, pink petals on the ground*

**Burung dan siluet berjalan**
```
Create a pixel art sprite sheet on a flat solid magenta (#FF00FF) background, no text, no grid lines, for a bright cheerful title screen: row 1 = small bird flying left to right, 4-frame flap cycle, white and soft blue plumage, cell 32x32 px; row 2 = a second bird species in warm orange, 4 frames; row 3 = two tiny adult adventurers (a woman with a cape and a man with a coat) walking side by side seen from behind and slightly from the side, 4-frame walk cycle, cell 48x48 px, small readable silhouettes with a clear colored outline. Style: detailed 16-bit modern pixel art, colored 1-pixel outlines, soft cel-shading, warm light, crisp nearest-neighbor pixels, no anti-aliasing, no blur.

Do not include: photorealism, 3D render, text, watermark, scenery.
```

**Sinar dan kilau**
```
Create a pixel art light effects sprite sheet on a flat solid black (#000000) background, no text, designed for additive blending, for a bright cheerful fantasy title screen: row 1 = soft diagonal sun rays and god-rays (3 variants, 256x256 px), row 2 = floating magic sparkles in gold, pink and cyan (6 frames each, 16x16 px), row 3 = drifting cherry blossom petals (6-frame tumble, 16x16 px, soft pink), row 4 = lens glare and sun ring pulse (6 frames, 128x128 px). Style: detailed 16-bit modern pixel art VFX, clustered color bands, hand-placed sparkles, no anti-aliasing, no blur, no smooth gradients.

Do not include: photorealism, 3D render, text, watermark, characters, scenery.
```

**Logo judul**
```
Create a pixel art game title logo on a flat solid magenta (#FF00FF) background, for a 2D fantasy farming-adventure romance RPG. Title text: "[JUDUL GAME]" with a small subtitle "[SUBJUDUL]". Lettering: fantasy pixel serif letters with a cream-white face, warm gold highlights, a deep navy outline with a 2-pixel drop shadow, small ornaments: a tiny floating grimoire, a crystal and a ribbon tucked into the letters. Bright, elegant, welcoming. Wide horizontal layout, centered. Style: detailed 16-bit modern pixel art, crisp nearest-neighbor pixels, no anti-aliasing, no blur. The text must be spelled exactly as given with no extra or missing letters.

Do not include: photorealism, 3D render, background scenery, extra text, watermark, characters.
```

---

## 15. PROMPT LLM DIALOG (Gemini 2.5 Flash, system instruction)

```
Kamu menulis dialog untuk NPC bernama [NAMA] dalam game fantasi dewasa (semua karakter berusia 18+). Tetap dalam karakter: [persona, gaya bicara, kebiasaan ucapan]. Jangan memecah karakter, jangan menyebut dirimu AI atau game. Hanya gunakan fakta yang ada di konteks; jika NPC tidak tahu sesuatu, NPC tidak boleh tahu. Jangan mengulang frasa, pembuka, atau struktur kalimat dari recent_lines. Gunakan sudut pandang variety_seed. Dialog singkat (1-4 kalimat), natural, boleh ada subteks. Konten non-eksplisit. Kamu TIDAK menentukan perubahan kedekatan, item, atau event; hanya kembalikan JSON sesuai skema.
```
Skema balasan:
```json
{
  "line": "teks ucapan NPC",
  "emotion": "neutral|happy|shy|annoyed|sad|angry|surprised|amused",
  "subtext": "apa yang sebenarnya dirasakan NPC (tidak ditampilkan)",
  "topic_tags": ["fishing", "childhood"],
  "reveals_fact": null,
  "asks_player": null,
  "wants_to_end": false,
  "intent_interpretation": {"tags": ["sincere"], "confidence": 0.8}
}
```
