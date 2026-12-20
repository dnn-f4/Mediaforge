import csv
import math
import os
import subprocess
from collections import Counter

SRC_DIR = "src/assets/images"
os.makedirs("audit/contact_C_D", exist_ok=True)


def load_rgb(path):
    out = subprocess.check_output(["identify", "-format", "%w|%h", path], text=True).strip()
    w, h = map(int, out.split("|"))
    raw = subprocess.check_output(["convert", path, "-depth", "8", "rgb:-"])
    return w, h, raw


def color_dist(c1, c2):
    return math.sqrt((c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2)


def is_bg_magenta(r, g, b, ref):
    if color_dist((r, g, b), ref) <= 60:
        return True
    if r >= 190 and b >= 185 and g <= 80 and abs(r - b) <= 55:
        return True
    return False


def hist_signature(raw, w, h, ref, step=4):
    bins = Counter()
    tot = 0
    for y in range(0, h, step):
        row = y * w
        for x in range(0, w, step):
            i = (row + x) * 3
            r, g, b = raw[i], raw[i + 1], raw[i + 2]
            if not is_bg_magenta(r, g, b, ref):
                bins[(r // 64, g // 64, b // 64)] += 1
                tot += 1
    if tot == 0:
        return {}
    return {k: v / float(tot) for k, v in bins.items()}


def hist_cosine(h1, h2):
    keys = set(h1) | set(h2)
    dot = sum(h1.get(k, 0.0) * h2.get(k, 0.0) for k in keys)
    n1 = math.sqrt(sum(v * v for v in h1.values()))
    n2 = math.sqrt(sum(v * v for v in h2.values()))
    if n1 == 0 or n2 == 0:
        return 0.0
    return dot / (n1 * n2)


# --- C: Walk sheets (11) & Combat sheets (2) ---
walk_files = sorted(f for f in os.listdir(SRC_DIR) if "_walk_sheet_" in f)
combat_files = sorted(f for f in os.listdir(SRC_DIR) if "_combat_sheet_" in f)
portrait_files = sorted(f for f in os.listdir(SRC_DIR) if "_portrait" in f)

char_portrait_hist = {}
portrait_rows = []
for f in portrait_files:
    path = os.path.join(SRC_DIR, f)
    w, h, raw = load_rgb(path)
    # Sample top-left corner and outer border
    border = []
    corners = []
    for y in range(h):
        for x in range(w):
            if x < 6 or x >= w - 6 or y < 6 or y >= h - 6:
                i = (y * w + x) * 3
                p = (raw[i], raw[i + 1], raw[i + 2])
                border.append(p)
                if (x < 30 and y < 30) or (x >= w - 30 and y < 30):
                    corners.append(p)
    # Reference background from upper corners (avoids body touching bottom border)
    rs = sorted(p[0] for p in corners)
    gs = sorted(p[1] for p in corners)
    bs = sorted(p[2] for p in corners)
    m = len(rs) // 2
    ref = (rs[m], gs[m], bs[m])
    # Measure background variation in top 25% of left/right strips (pure bg region!)
    top_bg = []
    for y in range(0, h // 4, 2):
        for x in list(range(0, 20, 2)) + list(range(w - 20, w, 2)):
            i = (y * w + x) * 3
            top_bg.append((raw[i], raw[i + 1], raw[i + 2]))
    bg_std = math.sqrt(sum(color_dist(p, ref) ** 2 for p in top_bg) / len(top_bg))
    # Also measure vertical background gradient (top edge vs mid-side y=h*0.45 left/right 12px)
    mid_bg = []
    for y in range(int(h * 0.42), int(h * 0.48), 2):
        for x in list(range(0, 12, 2)) + list(range(w - 12, w, 2)):
            i = (y * w + x) * 3
            mid_bg.append((raw[i], raw[i + 1], raw[i + 2]))
    mid_r = sum(p[0] for p in mid_bg) / len(mid_bg)
    mid_g = sum(p[1] for p in mid_bg) / len(mid_bg)
    mid_b = sum(p[2] for p in mid_bg) / len(mid_bg)
    grad_dist = color_dist((mid_r, mid_g, mid_b), ref)

    # Measure top headroom (first non-bg row)
    top_y = h
    for y in range(0, h // 2, 2):
        for x in range(w // 6, w * 5 // 6, 4):
            i = (y * w + x) * 3
            if not is_bg_magenta(raw[i], raw[i + 1], raw[i + 2], ref):
                top_y = y
                break
        if top_y < h:
            break
    headroom_pct = round(100.0 * top_y / h, 1)

    sig = hist_signature(raw, w, h, ref, step=6)
    char_key = f.split("_portrait")[0]
    if "pregnant" not in f:
        char_portrait_hist[char_key] = sig
    sim_neutral = ""
    if "pregnant" in f:
        base_key = f.replace("_pregnant_portrait", "_portrait").split("_portrait")[0]
        if base_key in char_portrait_hist:
            sim_neutral = round(hist_cosine(sig, char_portrait_hist[base_key]), 3)

    portrait_rows.append({
        "file": f,
        "char": char_key,
        "tipe": "hamil" if "pregnant" in f else "netral",
        "ukuran": f"{w}x{h}",
        "bg_top_rgb": str(ref),
        "bg_top_std": round(bg_std, 1),
        "bg_vert_grad": round(grad_dist, 1),
        "headroom_pct": headroom_pct,
        "sim_vs_netral": sim_neutral,
        "key_status": "BERSIH" if bg_std < 8 and grad_dist < 18 else ("SEDANG" if bg_std < 18 and grad_dist < 35 else "SULIT (gradien)"),
    })

with open("audit/portraits.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(portrait_rows[0].keys()))
    writer.writeheader()
    writer.writerows(portrait_rows)

# Analyze Walk Sheets (6x4 grid)
char_rows = []
for f in walk_files:
    path = os.path.join(SRC_DIR, f)
    w, h, raw = load_rgb(path)
    ref = (raw[2 * 3], raw[2 * 3 + 1], raw[2 * 3 + 2])
    char_key = f.split("_walk_sheet")[0]
    cols, rows_n = 6, 4
    cw, ch = w / float(cols), h / float(rows_n)
    baselines = []
    cx_offsets = []
    heights = []
    dup_pairs = 0
    cell_sigs = []
    for ri in range(rows_n):
        row_bases = []
        row_cxs = []
        for ci in range(cols):
            x0, x1 = int(ci * cw) + 3, int((ci + 1) * cw) - 3
            y0, y1 = int(ri * ch) + 3, int((ri + 1) * ch) - 3
            ymin, ymax, xmin, xmax = y1, y0, x1, x0
            sx = cnt = 0
            # Sample small 16x24 thumb signature for duplicate frame check
            fg_pts = []
            for y in range(y0, y1, 2):
                for x in range(x0, x1, 2):
                    i = (y * w + x) * 3
                    r, g, b = raw[i], raw[i + 1], raw[i + 2]
                    if not is_bg_magenta(r, g, b, ref):
                        cnt += 1
                        sx += x
                        if y < ymin: ymin = y
                        if y > ymax: ymax = y
                        if x < xmin: xmin = x
                        if x > xmax: xmax = x
                        fg_pts.append((y - y0, x - x0))
            if cnt > 20:
                row_bases.append(ymax - y0)
                row_cxs.append(sx / cnt - (x0 + x1) / 2.0)
                heights.append(ymax - ymin + 1)
                cell_sigs.append(set((p[0] // 8, p[1] // 8) for p in fg_pts))
        if len(row_bases) >= 2:
            baselines.append(max(row_bases) - min(row_bases))
            cx_offsets.append(max(row_cxs) - min(row_cxs))
    # Check very high frame overlap (duplicate static frames)
    for i in range(len(cell_sigs) - 1):
        a, b = cell_sigs[i], cell_sigs[i + 1]
        if a and b:
            iou = len(a & b) / float(len(a | b))
            if iou > 0.92:
                dup_pairs += 1
    max_jitter_y = max(baselines) if baselines else 0
    max_jitter_x = round(max(cx_offsets), 1) if cx_offsets else 0
    med_h = sorted(heights)[len(heights) // 2] if heights else 0
    wsig = hist_signature(raw, w, h, ref, step=6)
    sim_port = round(hist_cosine(wsig, char_portrait_hist[char_key]), 3) if char_key in char_portrait_hist else ""
    char_rows.append({
        "char": char_key,
        "file": f,
        "grid": "6x4",
        "ukuran": f"{w}x{h}",
        "med_h_px": med_h,
        "med_h_div4": round(med_h / 4.0, 1),
        "jitter_y_px": max_jitter_y,
        "jitter_x_px": max_jitter_x,
        "near_dup_frames": dup_pairs,
        "hist_sim_vs_portrait": sim_port,
    })

with open("audit/characters.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(char_rows[0].keys()))
    writer.writeheader()
    writer.writerows(char_rows)

# Build contact sheets for visual inspection:
# 1) All 11 walk sheets (4x3 grid)
# 2) Both combat sheets side-by-side
# 3) All 19 portraits (5x4 grid)
subprocess.check_call([
    "montage", *[os.path.join(SRC_DIR, f) for f in walk_files],
    "-tile", "4x3", "-geometry", "300x300+6+6", "-background", "#18181b",
    "audit/contact_C_D/all_walk_sheets.png"
])
subprocess.check_call([
    "montage", *[os.path.join(SRC_DIR, f) for f in combat_files],
    "-tile", "2x1", "-geometry", "560x560+8+8", "-background", "#18181b",
    "audit/contact_C_D/both_combat_sheets.png"
])
subprocess.check_call([
    "montage", *[os.path.join(SRC_DIR, f) for f in portrait_files],
    "-tile", "5x4", "-geometry", "220x290+6+6", "-background", "#18181b",
    "audit/contact_C_D/all_portraits.png"
])

# 4) 64px readability strip for all 11 characters (crop frame 1 col 0 row 0 -> resize 64x64)
crops_64 = []
for f in walk_files:
    ch_name = f.split("_walk_sheet")[0]
    tmp = f"/tmp/c64_{ch_name}.png"
    subprocess.check_call([
        "convert", os.path.join(SRC_DIR, f),
        "-crop", "170x256+0+0", "+repage",
        "-resize", "64x64", "-background", "#5e8f4e", "-gravity", "center", "-extent", "64x64",
        tmp
    ])
    crops_64.append(tmp)
subprocess.check_call([
    "montage", *crops_64,
    "-tile", "11x1", "-geometry", "68x68+4+4", "-background", "#18181b",
    "audit/contact_C_D/readability_64px.png"
])

print("=== CHARACTERS (WALK) ===")
for r in char_rows:
    print(f"{r['char']:12s} | h={r['med_h_px']:3d}px (/{4}={r['med_h_div4']:4.1f}) | jitY={r['jitter_y_px']:2d} jitX={r['jitter_x_px']:4.1f} | dup={r['near_dup_frames']} | simPort={r['hist_sim_vs_portrait']}")
print("=== PORTRAITS ===")
for r in portrait_rows:
    print(f"{r['file'][:34]:34s} | {r['tipe']:6s} | bg={r['bg_top_rgb']:14s} std={r['bg_top_std']:4.1f} grad={r['bg_vert_grad']:4.1f} | head={r['headroom_pct']:4.1f}% | sim={str(r['sim_vs_netral']):5s} | {r['key_status']}")
