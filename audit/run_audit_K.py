import csv
import math
import os
import subprocess
from collections import Counter

SRC_DIR = "src/assets/images"
os.makedirs("audit", exist_ok=True)


def load_rgba(path, max_dim=512):
    out = subprocess.check_output(
        ["identify", "-format", "%w|%h", path], text=True
    ).strip()
    w, h = map(int, out.split("|"))
    if max_dim is None or max(w, h) <= max_dim:
        sw, sh = w, h
        raw = subprocess.check_output(
            ["convert", path, "-alpha", "on", "-depth", "8", "rgba:-"]
        )
    else:
        if w >= h:
            sw = max_dim
            sh = max(1, round(h * max_dim / w))
        else:
            sh = max_dim
            sw = max(1, round(w * max_dim / h))
        raw = subprocess.check_output(
            ["convert", path, "-alpha", "on", "-resize", f"{sw}x{sh}!", "-depth", "8", "rgba:-"]
        )
    return w, h, sw, sh, raw


def color_dist(r1, g1, b1, r2, g2, b2):
    return math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2)


def detect_bg_rgb(raw, sw, sh):
    rs, gs, bs = [], [], []
    for y in range(sh):
        for x in range(sw):
            if x < 3 or x >= sw - 3 or y < 3 or y >= sh - 3:
                i = (y * sw + x) * 4
                rs.append(raw[i]); gs.append(raw[i + 1]); bs.append(raw[i + 2])
    rs.sort(); gs.sort(); bs.sort()
    m = len(rs) // 2
    return rs[m], gs[m], bs[m]


def make_fg_mask(raw, sw, sh, mr, mg, mb, mode="magenta"):
    fg = bytearray(sw * sh)
    for idx in range(sw * sh):
        i = idx * 4
        r, g, b = raw[i], raw[i + 1], raw[i + 2]
        if mode == "magenta":
            d = color_dist(r, g, b, mr, mg, mb)
            if d > 60 and not (r >= 195 and b >= 195 and g <= 75 and abs(r - b) <= 45):
                fg[idx] = 1
        elif mode == "black":
            if max(r, g, b) > 30:
                fg[idx] = 1
        else:
            fg[idx] = 1
    return fg


def rel_luminance(r, g, b):
    def ch(v):
        v = v / 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast_ratio(l1, l2):
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def rgb_sat(r, g, b):
    mx, mn = max(r, g, b), min(r, g, b)
    if mx == 0:
        return 0.0
    return (mx - mn) / float(mx)


def rgb_to_hex(r, g, b):
    return f"#{r:02x}{g:02x}{b:02x}"


def dominant_palette(raw, sw, sh, fg, k=8):
    # Quantize to 4-bit buckets (16 levels per channel) and pick top k clusters
    counts = Counter()
    for idx in range(0, sw * sh, 2):
        if fg[idx]:
            i = idx * 4
            r, g, b = raw[i], raw[i + 1], raw[i + 2]
            counts[(r // 32 * 32 + 16, g // 32 * 32 + 16, b // 32 * 32 + 16)] += 1
    return [rgb_to_hex(r, g, b) for (r, g, b), _ in counts.most_common(k)]


def mean_stats(raw, sw, sh, fg):
    sr = sg = sb = ssat = slum = n = 0.0
    for idx in range(0, sw * sh, 2):
        if fg[idx]:
            i = idx * 4
            r, g, b = raw[i], raw[i + 1], raw[i + 2]
            sr += r; sg += g; sb += b
            ssat += rgb_sat(r, g, b)
            slum += rel_luminance(r, g, b)
            n += 1
    if n == 0:
        return (0, 0, 0), 0.0, 0.0
    return (round(sr / n), round(sg / n), round(sb / n)), round(slum / n, 3), round(ssat / n, 3)


def outline_stats(raw, sw, sh, fg):
    # Measure edge pixels (fg pixels touching bg) luminance & dark-outline %
    dark = 0
    tot = 0
    sr = sg = sb = 0
    for y in range(1, sh - 1):
        row = y * sw
        for x in range(1, sw - 1):
            idx = row + x
            if fg[idx] and not (fg[idx - 1] and fg[idx + 1] and fg[idx - sw] and fg[idx + sw]):
                i = idx * 4
                r, g, b = raw[i], raw[i + 1], raw[i + 2]
                sr += r; sg += g; sb += b
                tot += 1
                if max(r, g, b) <= 65:
                    dark += 1
    if tot == 0:
        return 0.0, (0, 0, 0)
    return round(100.0 * dark / tot, 1), (round(sr / tot), round(sg / tot), round(sb / tot))


def measure_grid_object_heights(raw, sw, sh, fg, cols, rows, orig_w, orig_h):
    # Divide sheet into cols x rows uniform cells and measure vertical bbox height of fg in each cell
    heights = []
    scale_y = orig_h / float(sh)
    cw = sw / float(cols)
    ch = sh / float(rows)
    for r in range(rows):
        for c in range(cols):
            x0 = int(c * cw) + 2
            x1 = int((c + 1) * cw) - 2
            y0 = int(r * ch) + 2
            y1 = int((r + 1) * ch) - 2
            ymin, ymax = y1, y0 - 1
            fg_cnt = 0
            for y in range(y0, y1):
                row_i = y * sw
                # Exclude horizontal divider rows (if mostly uniform magenta-dark)
                for x in range(x0, x1):
                    if fg[row_i + x]:
                        fg_cnt += 1
                        if y < ymin:
                            ymin = y
                        if y > ymax:
                            ymax = y
            if fg_cnt > 18 and ymax > ymin:
                heights.append((ymax - ymin + 1) * scale_y)
    if not heights:
        return 0.0, 0.0
    heights.sort()
    med = heights[len(heights) // 2]
    avg = sum(heights) / len(heights)
    return round(med, 1), round(avg, 1)


def estimate_effective_pixel_size(path, crop_box=None):
    # Decode full-res crop (center or provided) and measure average run-length & neighbor equality
    cmd = ["convert", path]
    if crop_box:
        cmd += ["-crop", crop_box, "+repage"]
    else:
        cmd += ["-gravity", "center", "-crop", "256x256+0+0", "+repage"]
    cmd += ["-depth", "8", "rgb:-"]
    raw = subprocess.check_output(cmd)
    cw, ch = 256, 256
    if len(raw) != cw * ch * 3:
        return 0.0, "ERR"
    # Horizontal & vertical step differences: for true pixel art of scale P, diff jumps every P pixels!
    # Compute mean absolute diff at lag 1..8
    lags = []
    for lag in range(1, 9):
        diff_sum = 0
        cnt = 0
        for y in range(0, ch, 4):
            row = y * cw
            for x in range(0, cw - lag):
                i1 = (row + x) * 3
                i2 = (row + x + lag) * 3
                diff_sum += abs(raw[i1] - raw[i2]) + abs(raw[i1 + 1] - raw[i2 + 1]) + abs(raw[i1 + 2] - raw[i2 + 2])
                cnt += 1
        lags.append(diff_sum / (cnt * 3.0))
    # Estimate smoothness: lag1 / lag4 ratio
    ratio = lags[0] / max(0.01, lags[3])
    # Compute lag autocorrelation of horizontal gradient |d(x)| to find pixel-block period
    grads = []
    for y in range(0, ch, 8):
        row = y * cw
        g_row = []
        for x in range(cw - 1):
            i1 = (row + x) * 3
            i2 = (row + x + 1) * 3
            g_row.append(abs(raw[i1] - raw[i2]) + abs(raw[i1 + 1] - raw[i2 + 1]) + abs(raw[i1 + 2] - raw[i2 + 2]))
        grads.append(g_row)
    # Find peak lag in 2..6
    best_lag = 1
    best_score = -1.0
    scores = {}
    for p in range(2, 7):
        num = den = 0.0
        for g_row in grads:
            mean_g = sum(g_row) / len(g_row)
            for x in range(len(g_row) - p):
                num += (g_row[x] - mean_g) * (g_row[x + p] - mean_g)
                den += (g_row[x] - mean_g) ** 2
        sc = num / max(1e-6, den)
        scores[p] = sc
        if sc > best_score:
            best_score = sc
            best_lag = p
    if best_score >= 0.25:
        label = f"~{best_lag}px (grid)"
    elif ratio < 0.45:
        label = "halus/lukisan"
    else:
        label = f"~1-2px (lembut, r={ratio:.2f})"
    return round(best_score, 2), label


# --- K1: Measure real heights for Characters, Monsters, Boss, Buildings ---
scale_rows = []

walk_files = sorted(f for f in os.listdir(SRC_DIR) if f.endswith("_walk_sheet_" + f.split("_")[-1]))
walk_files = sorted(f for f in os.listdir(SRC_DIR) if "_walk_sheet_" in f)
for f in walk_files:
    w, h, sw, sh, raw = load_rgba(os.path.join(SRC_DIR, f), max_dim=512)
    mr, mg, mb = detect_bg_rgb(raw, sw, sh)
    fg = make_fg_mask(raw, sw, sh, mr, mg, mb, "magenta")
    med_h, avg_h = measure_grid_object_heights(raw, sw, sh, fg, 6, 4, w, h)
    # Normalize ÷4
    norm_h = round(med_h / 4.0, 1)
    ol_pct, ol_rgb = outline_stats(raw, sw, sh, fg)
    _, lum, sat = mean_stats(raw, sw, sh, fg)
    scale_rows.append({
        "kategori": "karakter_walk",
        "item": f.replace("_walk_sheet_", " ").replace(".jpg", "").split(" ")[0],
        "file": f,
        "raw_height_px": med_h,
        "norm_div4_px": norm_h,
        "grid_assumed": "6x4",
        "mean_lum": lum,
        "mean_sat": sat,
        "outline_dark_pct": ol_pct,
        "outline_rgb": str(ol_rgb),
    })

monster_grid = {
    "moss_slime": (8, 9),
    "ember_slime": (8, 9),
    "frost_slime": (8, 9),
    "goblin_hexer": (8, 8),
    "bone_archmage": (8, 8),
    "gale_harpy": (6, 8),
    "thornwolf": (6, 8),
    "boss_vharnox": (4, 4),
}
monster_files = sorted(f for f in os.listdir(SRC_DIR) if "_monster_sheet_" in f or f.startswith("boss_"))
for f in monster_files:
    w, h, sw, sh, raw = load_rgba(os.path.join(SRC_DIR, f), max_dim=512)
    mr, mg, mb = detect_bg_rgb(raw, sw, sh)
    fg = make_fg_mask(raw, sw, sh, mr, mg, mb, "magenta")
    key = next((k for k in monster_grid if f.startswith(k)), None)
    cols, rows_n = monster_grid[key]
    med_h, avg_h = measure_grid_object_heights(raw, sw, sh, fg, cols, rows_n, w, h)
    ol_pct, ol_rgb = outline_stats(raw, sw, sh, fg)
    _, lum, sat = mean_stats(raw, sw, sh, fg)
    scale_rows.append({
        "kategori": "boss" if f.startswith("boss_") else "monster",
        "item": key,
        "file": f,
        "raw_height_px": med_h,
        "norm_div4_px": round(med_h / 4.0, 1),
        "grid_assumed": f"{cols}x{rows_n}",
        "mean_lum": lum,
        "mean_sat": sat,
        "outline_dark_pct": ol_pct,
        "outline_rgb": str(ol_rgb),
    })

# Buildings (4 cols x 2 rows for player house; 3 cols x 4 rows for shops)
for f, gcols, grows, label in [
    ("building_player_house_sheet_1797716089036.jpg", 4, 2, "player_house"),
    ("building_village_shops_sheet_1797716807537.jpg", 3, 4, "village_shops"),
]:
    w, h, sw, sh, raw = load_rgba(os.path.join(SRC_DIR, f), max_dim=512)
    mr, mg, mb = detect_bg_rgb(raw, sw, sh)
    fg = make_fg_mask(raw, sw, sh, mr, mg, mb, "magenta")
    med_h, _ = measure_grid_object_heights(raw, sw, sh, fg, gcols, grows, w, h)
    ol_pct, ol_rgb = outline_stats(raw, sw, sh, fg)
    _, lum, sat = mean_stats(raw, sw, sh, fg)
    scale_rows.append({
        "kategori": "bangunan",
        "item": label,
        "file": f,
        "raw_height_px": med_h,
        "norm_div4_px": round(med_h / 4.0, 1),
        "grid_assumed": f"{gcols}x{grows}",
        "mean_lum": lum,
        "mean_sat": sat,
        "outline_dark_pct": ol_pct,
        "outline_rgb": str(ol_rgb),
    })

# MC female reference luminance & mean RGB
mc_f_file = "mc_female_walk_sheet_1797715431390.jpg"
_, _, msw, msh, mraw = load_rgba(os.path.join(SRC_DIR, mc_f_file), max_dim=512)
mmr, mmg, mmb = detect_bg_rgb(mraw, msw, msh)
mfg = make_fg_mask(mraw, msw, msh, mmr, mmg, mmb, "magenta")
mc_rgb, mc_lum, mc_sat = mean_stats(mraw, msw, msh, mfg)
mc_pal = dominant_palette(mraw, msw, msh, mfg, 8)

mc_m_file = "mc_male_walk_sheet_1797715430733.jpg"
_, _, msw2, msh2, mraw2 = load_rgba(os.path.join(SRC_DIR, mc_m_file), max_dim=512)
mmr2, mmg2, mmb2 = detect_bg_rgb(mraw2, msw2, msh2)
mfg2 = make_fg_mask(mraw2, msw2, msh2, mmr2, mmg2, mmb2, "magenta")
mcm_rgb, mcm_lum, mcm_sat = mean_stats(mraw2, msw2, msh2, mfg2)

# --- K2 & K3: Tilesets (13 biomes) effective pixel size & contrast vs MC ---
biome_rows = []
tilesets = sorted(f for f in os.listdir(SRC_DIR) if f.startswith("tileset_"))
for f in tilesets:
    biome = f.replace("tileset_", "").rsplit("_", 1)[0]
    w, h, sw, sh, raw = load_rgba(os.path.join(SRC_DIR, f), max_dim=512)
    # Sample top-left 2x1 cells (usually base terrain tiles)
    mr, mg, mb = detect_bg_rgb(raw, sw, sh)
    # Mask magenta gaps inside tileset
    fg_tile = bytearray(sw * sh)
    for idx in range(sw * sh):
        i = idx * 4
        r, g, b = raw[i], raw[i + 1], raw[i + 2]
        if not (r >= 170 and b >= 160 and g <= 100 and abs(r - b) <= 65):
            fg_tile[idx] = 1
    t_rgb, t_lum, t_sat = mean_stats(raw, sw, sh, fg_tile)
    t_pal = dominant_palette(raw, sw, sh, fg_tile, 8)
    # Also sample top-left 128x128 tile region (scaled) for base tile luminance
    tl_sr = tl_sg = tl_sb = tl_lum = tl_n = 0.0
    for y in range(8, sh // 6):
        for x in range(8, sw // 6):
            idx = y * sw + x
            if fg_tile[idx]:
                i = idx * 4
                r, g, b = raw[i], raw[i + 1], raw[i + 2]
                tl_sr += r; tl_sg += g; tl_sb += b
                tl_lum += rel_luminance(r, g, b)
                tl_n += 1
    base_lum = round(tl_lum / max(1, tl_n), 3)
    base_rgb = (round(tl_sr / max(1, tl_n)), round(tl_sg / max(1, tl_n)), round(tl_sb / max(1, tl_n)))
    cr_f = round(contrast_ratio(mc_lum, base_lum), 2)
    cr_m = round(contrast_ratio(mcm_lum, base_lum), 2)
    # Color Euclidean distance in RGB between MC mean and base tile
    cdist_f = round(color_dist(mc_rgb[0], mc_rgb[1], mc_rgb[2], base_rgb[0], base_rgb[1], base_rgb[2]), 1)
    score_px, label_px = estimate_effective_pixel_size(os.path.join(SRC_DIR, f), "256x256+0+0")
    biome_rows.append({
        "biome": biome,
        "file": f,
        "base_rgb": str(base_rgb),
        "base_lum": base_lum,
        "sheet_sat": t_sat,
        "contrast_mc_f": cr_f,
        "contrast_mc_m": cr_m,
        "rgb_dist_mc_f": cdist_f,
        "pixel_score": score_px,
        "pixel_scale_est": label_px,
        "palette_8": " ".join(t_pal[:5]),
    })

# Effective pixel size sample across categories
px_samples = []
for f, crop in [
    ("mc_female_walk_sheet_1797715431390.jpg", "256x256+128+128"),
    ("mc_male_walk_sheet_1797715430733.jpg", "256x256+128+128"),
    ("npc_kael_walk_sheet_1797716087171.jpg", "256x256+128+128"),
    ("moss_slime_monster_sheet_1797715430009.jpg", "256x256+128+128"),
    ("building_player_house_sheet_1797716089036.jpg", "256x256+64+128"),
    ("building_village_shops_sheet_1797716807537.jpg", "256x256+64+64"),
    ("ui_dialogue_icons_emotes_v2.png", "256x256+64+64"),
    ("ui_hud_bars_hotbar_v2.png", "256x256+64+64"),
    ("ui_dialogue_box_1797729249337.jpg", "256x256+256+256"),
    ("title_l6_mid_hills_blossom_1797716561360.jpg", "256x256+256+384"),
]:
    sc, lb = estimate_effective_pixel_size(os.path.join(SRC_DIR, f), crop)
    px_samples.append((f, sc, lb))

# Save consistency.csv (unified rows)
with open("audit/consistency.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(scale_rows[0].keys()))
    writer.writeheader()
    writer.writerows(scale_rows)

with open("audit/consistency_biomes.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(biome_rows[0].keys()))
    writer.writeheader()
    writer.writerows(biome_rows)

# Generate clean SVG -> PNG visual chart for scale & MC-vs-biome contrast
bars_svg = []
y = 60
bars_svg.append('<text x="30" y="34" font-family="DejaVu Sans" font-size="18" font-weight="bold" fill="#18181b">Skala Tinggi Normalisasi (÷4 px) — Karakter, Monster, Boss &amp; Bangunan</text>')
mc_ref = next((r["norm_div4_px"] for r in scale_rows if r["item"] == "mc_female"), 55.0)
for r in scale_rows:
    val = r["norm_div4_px"]
    bw = max(4, min(420, val * 4.5))
    col = "#2563eb" if r["kategori"] == "karakter_walk" else ("#dc2626" if r["kategori"] == "boss" else ("#f59e0b" if r["kategori"] == "monster" else "#16a34a"))
    bars_svg.append(f'<text x="30" y="{y+13}" font-family="DejaVu Sans" font-size="11" fill="#27272a">{r["item"]}</text>')
    bars_svg.append(f'<rect x="170" y="{y+2}" width="{bw:.1f}" height="14" rx="2" fill="{col}"/>')
    bars_svg.append(f'<text x="{176+bw:.1f}" y="{y+13}" font-family="DejaVu Sans" font-size="10" fill="#3f3f46">{val} px (raw {r["raw_height_px"]})</text>')
    y += 22

# Second column: MC female contrast ratio vs 13 biomes
bars_svg.append('<text x="660" y="34" font-family="DejaVu Sans" font-size="18" font-weight="bold" fill="#18181b">Kontras Luminans MC Cewek vs 13 Biome</text>')
by = 60
for b in biome_rows:
    cr = b["contrast_mc_f"]
    bw = min(280, cr * 55)
    col = "#16a34a" if cr >= 2.0 else ("#f59e0b" if cr >= 1.4 else "#dc2626")
    bars_svg.append(f'<text x="660" y="{by+13}" font-family="DejaVu Sans" font-size="11" fill="#27272a">{b["biome"]}</text>')
    bars_svg.append(f'<rect x="830" y="{by+2}" width="{bw:.1f}" height="14" rx="2" fill="{col}"/>')
    bars_svg.append(f'<text x="{836+bw:.1f}" y="{by+13}" font-family="DejaVu Sans" font-size="10" fill="#3f3f46">{cr}:1 (lum {b["base_lum"]})</text>')
    by += 26

svg_h = max(y + 40, by + 60)
svg_content = f'<svg xmlns="http://www.w3.org/2000/svg" width="1220" height="{svg_h}"><rect width="100%" height="100%" fill="#fafaf9"/>' + "".join(bars_svg) + '</svg>'
with open("audit/consistency_scale_contrast.svg", "w", encoding="utf-8") as fp:
    fp.write(svg_content)
subprocess.check_call(["convert", "audit/consistency_scale_contrast.svg", "audit/consistency_scale_contrast.png"])

print("K done!")
print(f"MC female mean RGB={mc_rgb}, lum={mc_lum}, sat={mc_sat}, pal={mc_pal[:5]}")
print(f"MC male mean RGB={mcm_rgb}, lum={mcm_lum}, sat={mcm_sat}")
print("--- SCALE ---")
for r in scale_rows:
    print(f"{r['kategori']:14s} | {r['item']:14s} | raw={r['raw_height_px']:5.1f} | /4={r['norm_div4_px']:5.1f} | ol_dark={r['outline_dark_pct']:5.1f}% | lum={r['mean_lum']} | sat={r['mean_sat']}")
print("--- BIOMES ---")
for b in biome_rows:
    print(f"{b['biome']:20s} | base={b['base_rgb']:15s} lum={b['base_lum']:.3f} | CR_f={b['contrast_mc_f']:.2f} CR_m={b['contrast_mc_m']:.2f} | px={b['pixel_scale_est']} (sc={b['pixel_score']})")
print("--- PX SAMPLES ---")
for p in px_samples:
    print(p)
