import csv
import math
import os
import subprocess

SRC_DIR = "src/assets/images"
os.makedirs("audit/seam_tests", exist_ok=True)


def load_rgb(path):
    out = subprocess.check_output(["identify", "-format", "%w|%h", path], text=True).strip()
    w, h = map(int, out.split("|"))
    raw = subprocess.check_output(["convert", path, "-depth", "8", "rgb:-"])
    return w, h, raw


def rgb_to_lab(r, g, b):
    def lin(v):
        v = v / 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = lin(r), lin(g), lin(b)
    X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047
    Y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 1.00000
    Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883
    def f(t):
        return t ** (1 / 3) if t > 0.008856 else (7.787 * t + 16.0 / 116.0)
    fx, fy, fz = f(X), f(Y), f(Z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))


def lab_dist(l1, l2):
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(l1, l2)))


def is_magenta(r, g, b):
    return r >= 165 and b >= 155 and g <= 105 and abs(r - b) <= 65


# --- B: Analyze 13 Tilesets ---
tilesets = sorted(f for f in os.listdir(SRC_DIR) if f.startswith("tileset_"))
biome_data = {}
b_rows = []
seam_thumbs = []

for f in tilesets:
    path = os.path.join(SRC_DIR, f)
    biome = f.replace("tileset_", "").rsplit("_", 1)[0]
    w, h, raw = load_rgb(path)

    # Extract top-left 128x128 tile (inset 2px to avoid grid border if drawn at 128px)
    # Wait: check exact non-magenta tile bounding in top-left 200x200 first
    tw = 128
    # Crop 128x128 at +0+0; check inner inset 4px..124px for edge seam test
    x0, y0, x1, y1 = 4, 4, 124, 124
    # Left-right & top-bottom edge MAE
    lr_diff = 0.0
    tb_diff = 0.0
    cnt_y = y1 - y0
    cnt_x = x1 - x0
    uniq = set()
    grad_sum = 0.0
    grad_cnt = 0
    sr = sg = sb = n_valid = 0.0

    def px(x, y):
        i = (y * w + x) * 3
        return raw[i], raw[i + 1], raw[i + 2]

    for y in range(y0, y1):
        l = px(x0, y); r = px(x1 - 1, y)
        lr_diff += (abs(l[0] - r[0]) + abs(l[1] - r[1]) + abs(l[2] - r[2])) / 3.0
    lr_diff /= cnt_y

    for x in range(x0, x1):
        t = px(x, y0); b = px(x, y1 - 1)
        tb_diff += (abs(t[0] - b[0]) + abs(t[1] - b[1]) + abs(t[2] - b[2])) / 3.0
    tb_diff /= cnt_x

    # Check center-to-corner brightness gradient (vignette detector)
    def avg_box(bx0, by0, bx1, by1):
        tr = tg = tb = c = 0.0
        for yy in range(by0, by1):
            for xx in range(bx0, bx1):
                p = px(xx, yy)
                if not is_magenta(*p):
                    tr += p[0]; tg += p[1]; tb += p[2]; c += 1
        if c == 0:
            return (0, 0, 0), 0.0
        mr, mg, mb = tr / c, tg / c, tb / c
        return (mr, mg, mb), 0.2126 * mr + 0.7152 * mg + 0.0722 * mb

    _, center_lum = avg_box(40, 40, 88, 88)
    _, corner_lum = avg_box(6, 6, 26, 26)
    vignette_diff = abs(center_lum - corner_lum)

    for y in range(y0, y1):
        for x in range(x0, x1):
            p = px(x, y)
            if not is_magenta(*p):
                sr += p[0]; sg += p[1]; sb += p[2]; n_valid += 1
                # Quantize slightly (div 2) to ignore 1-bit JPEG jitter? Keep exact + div4!
                uniq.add((p[0] // 4, p[1] // 4, p[2] // 4))
            if x + 1 < x1:
                p2 = px(x + 1, y)
                d = (abs(p[0] - p2[0]) + abs(p[1] - p2[1]) + abs(p[2] - p2[2])) / 3.0
                grad_sum += d
                grad_cnt += 1

    mean_rgb = (sr / max(1, n_valid), sg / max(1, n_valid), sb / max(1, n_valid))
    mean_lab = rgb_to_lab(*mean_rgb)
    biome_data[biome] = (mean_rgb, mean_lab)

    # Save 3x3 seam tiling PNG using the clean inset 120x120 tile
    seam_out = f"audit/seam_tests/seam_{biome}.png"
    subprocess.check_call([
        "convert", path, "-crop", "120x120+4+4", "+repage",
        "-write", "mpr:tile", "+delete",
        "-size", "360x360", "tile:mpr:tile",
        seam_out
    ])
    seam_thumbs.append(seam_out)

    # Also detect sharp grid lines inside full 1024x1024 tileset along 128px multiples (check brightness drop)
    seam_verdict = "BURUK" if max(lr_diff, tb_diff) >= 22 or vignette_diff >= 20 else ("SEDANG" if max(lr_diff, tb_diff) >= 12 or vignette_diff >= 10 else "BAIK")
    b_rows.append({
        "biome": biome,
        "file": f,
        "ukuran": f"{w}x{h}",
        "lr_edge_mae": round(lr_diff, 1),
        "tb_edge_mae": round(tb_diff, 1),
        "vignette_lum_diff": round(vignette_diff, 1),
        "seam_status": seam_verdict,
        "unique_colors_q4": len(uniq),
        "avg_step_grad": round(grad_sum / max(1, grad_cnt), 2),
        "base_rgb": f"({round(mean_rgb[0])},{round(mean_rgb[1])},{round(mean_rgb[2])})",
    })

with open("audit/terrain.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(b_rows[0].keys()))
    writer.writeheader()
    writer.writerows(b_rows)

# Build montage of all 13 tilesets labeled + all 13 seam tests labeled
tile_paths = [os.path.join(SRC_DIR, f) for f in tilesets]
subprocess.check_call([
    "montage", *tile_paths,
    "-tile", "5x3", "-geometry", "260x260+6+6", "-background", "#18181b",
    "audit/terrain_matrix.png"
])
subprocess.check_call([
    "montage", *seam_thumbs,
    "-label", "%t", "-font", "DejaVu-Sans", "-pointsize", "11",
    "-tile", "5x3", "-geometry", "180x180+6+6", "-background", "#18181b", "-fill", "#f4f4f5",
    "audit/seam_tests/all_seams_overview.png"
])

# Neighboring biome Lab distances
pairs = [
    ("temperate_meadow", "enchanted_forest"),
    ("temperate_meadow", "sunbaked_desert"),
    ("temperate_meadow", "tropical_beach"),
    ("temperate_meadow", "farmland"),
    ("enchanted_forest", "misty_swamp"),
    ("enchanted_forest", "snowy_tundra"),
    ("enchanted_forest", "crystal_grove"),
    ("mountain_highlands", "snowy_tundra"),
    ("mountain_highlands", "volcanic_wasteland"),
    ("sunbaked_desert", "ancient_ruins"),
]
print("=== TERRAIN SEAM & SHARPNESS ===")
for r in b_rows:
    print(f"{r['biome']:20s} | LR={r['lr_edge_mae']:5.1f} TB={r['tb_edge_mae']:5.1f} vig={r['vignette_lum_diff']:4.1f} [{r['seam_status']:6s}] | q4_col={r['unique_colors_q4']:4d} grad={r['avg_step_grad']:5.2f} | {r['base_rgb']}")
print("=== BIOME PAIR LAB DISTANCES ===")
for a, b in pairs:
    d = lab_dist(biome_data[a][1], biome_data[b][1])
    tag = "EKSTREM" if d >= 45 else ("TINGGI" if d >= 30 else "HALUS")
    print(f"{a:20s} <-> {b:20s} | dE={d:5.1f} [{tag}]")

# --- A: Buildings (detailed bounding boxes per cell + annotated PNG) ---
def analyze_building_sheet(fname, cols, rows_n, labels):
    path = os.path.join(SRC_DIR, fname)
    w, h, raw = load_rgb(path)
    cw, ch = w / float(cols), h / float(rows_n)
    # Sample top-left pixel for sheet magenta ref
    ref_r, ref_g, ref_b = raw[0], raw[1], raw[2]
    items = []
    draw_cmds = [path, "-font", "DejaVu-Sans", "-pointsize", "13", "-fill", "none", "-stroke", "#ef4444", "-strokewidth", "2"]
    for ri in range(rows_n):
        for ci in range(cols):
            x0, x1 = int(ci * cw) + 2, int((ci + 1) * cw) - 2
            y0, y1 = int(ri * ch) + 2, int((ri + 1) * ch) - 2
            xmin, ymin, xmax, ymax = x1, y1, x0, y0
            fg_cnt = 0
            purple_shadow_cnt = 0
            for y in range(y0, y1):
                for x in range(x0, x1):
                    i = (y * w + x) * 3
                    r, g, b = raw[i], raw[i + 1], raw[i + 2]
                    d = math.sqrt((r - ref_r) ** 2 + (g - ref_g) ** 2 + (b - ref_b) ** 2)
                    if d > 58 and not (r >= 200 and b >= 200 and g <= 70):
                        # Separate purple baked shadow heuristic (H~magenta, lower brightness)
                        if (r > g + 35) and (b > g + 35) and (r < 220 and b < 220):
                            purple_shadow_cnt += 1
                        else:
                            fg_cnt += 1
                            if x < xmin: xmin = x
                            if x > xmax: xmax = x
                            if y < ymin: ymin = y
                            if y > ymax: ymax = y
            bw = max(0, xmax - xmin + 1)
            bh = max(0, ymax - ymin + 1)
            edge_touch = xmin <= x0 + 1 or xmax >= x1 - 1 or ymin <= y0 + 1 or ymax >= y1 - 1
            lbl = labels[ri * cols + ci]
            items.append({
                "sheet": fname,
                "label": lbl,
                "cell": f"r{ri+1}c{ci+1}",
                "cell_px": f"{int(cw)}x{int(ch)}",
                "bbox_px": f"{bw}x{bh}",
                "w_px": bw,
                "h_px": bh,
                "purple_shadow_px": purple_shadow_cnt,
                "edge_touch": "YA" if edge_touch else "TIDAK",
            })
            # Annotate red bbox + cell label
            draw_cmds += ["-stroke", "#ef4444", "-fill", "none", "-draw", f"rectangle {xmin},{ymin} {xmax},{ymax}"]
            draw_cmds += ["-stroke", "none", "-fill", "#fef08a", "-draw", f"text {xmin+4},{max(14, ymin+14)} \"{lbl} ({bw}x{bh})\""]
    out_img = f"/tmp/ann_{fname}.png"
    draw_cmds.append(out_img)
    subprocess.check_call(["convert"] + draw_cmds)
    return items, out_img

ph_labels = [
    "Depan_Siang", "Kiri_Siang", "Belakang_Siang", "Kanan_Siang",
    "Depan_Malam", "Kiri_Malam", "Belakang_Malam", "Kanan_Malam",
]
sh_labels = [
    "Toko1_Depan", "Toko1_Samping", "Toko1_Belakang",
    "Toko2_Depan", "Toko2_Samping", "Toko2_Belakang",
    "Toko3_Depan", "Toko3_Samping", "Toko3_Belakang",
    "Toko4_Depan", "Toko4_Samping", "Toko4_Belakang",
]

ph_items, ph_img = analyze_building_sheet("building_player_house_sheet_1797716089036.jpg", 4, 2, ph_labels)
sh_items, sh_img = analyze_building_sheet("building_village_shops_sheet_1797716807537.jpg", 3, 4, sh_labels)

with open("audit/buildings.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(ph_items[0].keys()))
    writer.writeheader()
    writer.writerows(ph_items + sh_items)

subprocess.check_call([
    "montage", ph_img, sh_img,
    "-tile", "2x1", "-geometry", "620x620+8+8", "-background", "#18181b",
    "audit/buildings_annotated.png"
])

print("=== BUILDINGS ===")
for it in ph_items + sh_items:
    print(f"{it['label']:16s} | bbox={it['bbox_px']:9s} | cell={it['cell_px']} | p_shadow={it['purple_shadow_px']:5d}px | touch={it['edge_touch']}")
