# Bundled Pixel Fonts (SIL Open Font License 1.1)

All font files in this directory are genuine open-source TrueType (`.ttf`) pixel fonts licensed under **SIL OFL 1.1** — free for personal, indie, and commercial game releases (no attribution required, though appreciated).

Source repository: https://github.com/google/fonts

| File | Family | Best Use in Godot 4 | Recommended Sizes |
|------|--------|---------------------|-------------------|
| `Silkscreen-Regular.ttf` | Silkscreen | Crisp UI labels, HUD counters, menus | `16px`, `24px`, `32px` |
| `Silkscreen-Bold.ttf` | Silkscreen Bold | Title screen menu, headers, buttons | `16px`, `24px`, `32px` |
| `PressStart2P-Regular.ttf` | Press Start 2P | Retro banners (`LEVEL UP`, `BOSS`, `GAME OVER`) | `8px`, `16px`, `24px` |
| `VT323-Regular.ttf` | VT323 | Compact dialogue, inventory lists, logs | `20px`, `24px`, `32px` |
| `DotGothic16-Regular.ttf` | DotGothic16 | 16×16 JRPG dialogue boxes (Latin + CJK) | `16px`, `32px` |
| `PixelifySans.ttf` | Pixelify Sans (Variable) | Modern readable pixel RPG dialogue & cards | `16px`, `20px`, `24px` |

## Godot 4 Setup Tips
1. Copy the `.ttf` files into `res://assets/fonts/`.
2. Select each font in the FileSystem dock → **Import** tab:
   - Set **Antialiasing** to `None` (crisp pixel edges)
   - Set **Subpixel Positioning** to `Disabled`
   - Set **Hinting** to `None`
   - Click **Reimport**
3. Always use **integer multiples** of the font's base pixel grid (`8`, `16`, `24`, `32`) for razor-sharp pixels.
