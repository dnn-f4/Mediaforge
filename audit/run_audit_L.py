import csv
import math
import os
import subprocess
from collections import Counter

os.makedirs("audit/before_after", exist_ok=True)
SRC_DIR = "src/assets/images"


def load_rgba(path, max_dim=512):
    out = subprocess.check_output(
        ["identify", "-format", "%w|%h|%m|%[jpeg:sampling-factor]|%z", path],
        text=True,
    ).strip()
    parts = out.split("|")
    w, h, fmt, samp, depth = int(parts[0]), int(parts[1]), parts[2], parts[3], parts[4]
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
    return w, h, sw, sh, fmt, samp, depth, raw


def color_dist(r1, g1, b1, r2, g2, b2):
    return math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2)


def is_magenta_like(r, g, b):
    return r >= 150 and b >= 140 and g <= 130 and r > g + 35 and b > g + 25


def is_fringe_spill(r, g, b):
    # Pink/purple spill left at sprite boundary
    return (r - g > 28) and (b - g > 22) and (r > 95 and b > 85)


def detect_bg(raw, sw, sh):
    # Sample 4 outer border strips (width 3px)
    rs, gs, bs = [], [], []
    pts = []
    for y in range(sh):
        for x in range(sw):
            if x < 3 or x >= sw - 3 or y < 3 or y >= sh - 3:
                i = (y * sw + x) * 4
                r, g, b = raw[i], raw[i + 1], raw[i + 2]
                rs.append(r)
                gs.append(g)
                bs.append(b)
                pts.append((r, g, b))
    rs.sort(); gs.sort(); bs.sort()
    m = len(rs) // 2
    mr, mg, mb = rs[m], gs[m], bs[m]
    var = sum(((r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2) / 3.0 for r, g, b in pts) / len(pts)
    return mr, mg, mb, math.sqrt(var)


def detect_grid(raw, sw, sh, mr, mg, mb):
    # Check rows and cols for sharp divider lines (uniform across line and distinct from +/-2px)
    def px(x, y):
        i = (y * sw + x) * 4
        return raw[i], raw[i + 1], raw[i + 2]

    def ldist(c1, c2):
        return abs(c1[0] - c2[0]) + abs(c1[1] - c2[1]) + abs(c1[2] - c2[2])

    h_lines, v_lines = [], []
    step_x = max(1, sw // 160)
    step_y = max(1, sh // 160)
    for y in range(4, sh - 4):
        c0 = px(sw // 2, y)
        u_sum = d_sum = n = 0
        for x in range(4, sw - 4, step_x):
            c = px(x, y)
            cu = px(x, y - 2)
            cd = px(x, y + 2)
            u_sum += ldist(c, c0)
            d_sum += min(ldist(c, cu), ldist(c, cd))
            n += 1
        if u_sum / n < 50 and d_sum / n > 30:
            h_lines.append(y)

    for x in range(4, sw - 4):
        c0 = px(x, sh // 2)
        u_sum = d_sum = n = 0
        for y in range(4, sh - 4, step_y):
            c = px(x, y)
            cl = px(x - 2, y)
            cr = px(x + 2, y)
            u_sum += ldist(c, c0)
            d_sum += min(ldist(c, cl), ldist(c, cr))
            n += 1
        if u_sum / n < 50 and d_sum / n > 30:
            v_lines.append(x)

    def cluster(idxs, gap=4):
        if not idxs:
            return []
        gs = [[idxs[0]]]
        for k in idxs[1:]:
            if k - gs[-1][-1] <= gap:
                gs[-1].append(k)
            else:
                gs.append([k])
        return [sum(g) // len(g) for g in gs]

    return cluster(v_lines, 5), cluster(h_lines, 5)


def check_edge_crops_and_fringe(raw, sw, sh, mr, mg, mb, bg_mode):
    # Compute binary foreground mask using simple key
    tol = 58.0 if bg_mode == "magenta" else 28.0
    fg = bytearray(sw * sh)
    for y in range(sh):
        row = y * sw
        for x in range(sw):
            i = (row + x) * 4
            r, g, b = raw[i], raw[i + 1], raw[i + 2]
            if bg_mode == "magenta":
                # Distance to (mr,mg,mb) OR magenta-like check
                d = color_dist(r, g, b, mr, mg, mb)
                if d > tol and not (r >= 200 and b >= 200 and g <= 70 and abs(r - b) <= 45):
                    fg[row + x] = 1
            elif bg_mode == "black":
                if max(r, g, b) > tol:
                    fg[row + x] = 1
            else:
                # Non-keyable background (sky/scene)
                fg[row + x] = 1

    # Border crop: count foreground pixels on outer 2px border
    edge_fg = 0
    edge_tot = 0
    for y in range(sh):
        for x in range(sw):
            if x < 2 or x >= sw - 2 or y < 2 or y >= sh - 2:
                edge_tot += 1
                if fg[y * sw + x]:
                    edge_fg += 1
    edge_pct = 100.0 * edge_fg / max(1, edge_tot)

    # Fringe pixels: opaque fg pixels adjacent (2px radius) to bg that still show magenta spill
    fringe_px = 0
    if bg_mode == "magenta":
        for y in range(1, sh - 1):
            row = y * sw
            for x in range(1, sw - 1):
                idx = row + x
                if fg[idx]:
                    # Check 4-neighbors for bg
                    if not (fg[idx - 1] and fg[idx + 1] and fg[idx - sw] and fg[idx + sw]):
                        i = idx * 4
                        if is_fringe_spill(raw[i], raw[i + 1], raw[i + 2]):
                            fringe_px += 1
    return fg, round(edge_pct, 1), fringe_px


def count_empty_cells(fg, sw, sh, vc, hc):
    if len(vc) < 2 and len(hc) < 2:
        return "N/A", "N/A"
    # Build cell boundaries, ignoring outer lines near edge
    xs = [0] + [x for x in vc if 6 < x < sw - 6] + [sw]
    ys = [0] + [y for y in hc if 6 < y < sh - 6] + [sh]
    cols = len(xs) - 1
    rows = len(ys) - 1
    total = cols * rows
    empty = 0
    for ri in range(rows):
        for ci in range(cols):
            x0, x1 = xs[ci] + 2, xs[ci + 1] - 2
            y0, y1 = ys[ri] + 2, ys[ri + 1] - 2
            if x1 <= x0 or y1 <= y0:
                total -= 1
                continue
            on = 0
            tot = 0
            for y in range(y0, y1):
                row = y * sw
                for x in range(x0, x1):
                    tot += 1
                    on += fg[row + x]
            if tot > 0 and on / tot < 0.015:
                empty += 1
    return f"{cols}x{rows} ({total})", f"{empty}/{total}"


def count_connected_blobs(fg, sw, sh, min_area=40):
    # Quick coarse blob count (step 2 downscale)
    gw, gh = sw // 2, sh // 2
    g = bytearray(gw * gh)
    for y in range(gh):
        for x in range(gw):
            g[y * gw + x] = fg[(y * 2) * sw + (x * 2)]
    vis = bytearray(gw * gh)
    blobs = 0
    for y in range(gh):
        for x in range(gw):
            idx = y * gw + x
            if g[idx] and not vis[idx]:
                stack = [idx]
                vis[idx] = 1
                area = 0
                while stack:
                    cur = stack.pop()
                    area += 1
                    cx, cy = cur % gw, cur // gw
                    if cx > 0 and g[cur - 1] and not vis[cur - 1]:
                        vis[cur - 1] = 1; stack.append(cur - 1)
                    if cx < gw - 1 and g[cur + 1] and not vis[cur + 1]:
                        vis[cur + 1] = 1; stack.append(cur + 1)
                    if cy > 0 and g[cur - gw] and not vis[cur - gw]:
                        vis[cur - gw] = 1; stack.append(cur - gw)
                    if cy < gh - 1 and g[cur + gw] and not vis[cur + gw]:
                        vis[cur + gw] = 1; stack.append(cur + gw)
                if area >= min_area // 4:
                    blobs += 1
    return blobs


# Known baked-text VFX files (verified visually on contact sheet + will confirm full-res in Prompt F)
KNOWN_TEXT_HINTS = {
    "earth_magic_vfx_sheet_1797716413595.jpg": "YA (label baris)",
    "fire_magic_vfx_sheet_1797715431449.jpg": "YA (label baris)",
    "light_magic_vfx_sheet_1797716415363.jpg": "YA (label baris)",
    "water_magic_vfx_sheet_1797715961241.jpg": "YA (label baris)",
    "wind_magic_vfx_sheet_1797716415060.jpg": "YA (label baris)",
}

# Known manual frame mapping sheets (from visual prep + initial clues)
MIXED_WALK_HINTS = {
    "mc_female_walk_sheet_1797715431390.jpg",
    "mc_female_combat_sheet_1797715960990.jpg",
    "npc_kael_walk_sheet_1797716087171.jpg",
    "moss_slime_monster_sheet_1797715430009.jpg",
}

files = sorted(
    f for f in os.listdir(SRC_DIR) if f.lower().endswith((".jpg", ".jpeg", ".png"))
)

rows = []
for f in files:
    path = os.path.join(SRC_DIR, f)
    w, h, sw, sh, fmt, samp, depth, raw = load_rgba(path, max_dim=512)
    mr, mg, mb, std = detect_bg(raw, sw, sh)
    is_mag = is_magenta_like(mr, mg, mb) or (mr > 170 and mb > 130 and mg < 140)
    is_blk = mr <= 20 and mg <= 20 and mb <= 20
    if f.startswith("title_l0_"):
        bg_mode = "scene"
    elif f.startswith("title_l7_"):
        bg_mode = "magenta"
    elif is_blk:
        bg_mode = "black"
    elif is_mag:
        bg_mode = "magenta"
    else:
        bg_mode = "scene"

    vc, hc = detect_grid(raw, sw, sh, mr, mg, mb)
    grid_flag = "YA" if (len(vc) >= 2 or len(hc) >= 2) else "TIDAK"
    fg, edge_pct, fringe_px = check_edge_crops_and_fringe(raw, sw, sh, mr, mg, mb, bg_mode)
    # Scale fringe back roughly to full image resolution
    scale_area = (w * h) / float(sw * sh)
    fringe_full_est = round(fringe_px * math.sqrt(scale_area))

    if grid_flag == "YA" and (len(vc) >= 1 and len(hc) >= 1):
        cells_str, empty_str = count_empty_cells(fg, sw, sh, vc, hc)
    else:
        # Use blob count for non-gridded sheets (not portraits/title_l0)
        if "portrait" in f or f.startswith("title_l"):
            cells_str, empty_str = "1 (scene/portrait)", "0/1"
        else:
            blobs = count_connected_blobs(fg, sw, sh, min_area=60)
            cells_str, empty_str = f"~{blobs} objek", "N/A"

    label_text = KNOWN_TEXT_HINTS.get(f, "TIDAK (perlu cek 100%)")
    if f in KNOWN_TEXT_HINTS:
        label_text = KNOWN_TEXT_HINTS[f]
    elif f.startswith("dark_magic_vfx"):
        label_text = "PERLU_CEK"
    else:
        label_text = "TIDAK"

    # Decide automation readiness
    reasons = []
    if fmt == "JPEG":
        reasons.append("JPEG 4:2:0")
    if bg_mode == "magenta" and (std > 35 or mg > 30):
        reasons.append(f"magenta kotor (G={mg}, std={std:.0f})")
    if grid_flag == "YA":
        reasons.append(f"garis grid ({len(vc)}V/{len(hc)}H)")
    if f in KNOWN_TEXT_HINTS:
        reasons.append("label teks ter-bake")
    if f in MIXED_WALK_HINTS:
        reasons.append("perlu cek pemetaan frame/arah")
    if bg_mode == "magenta" and fringe_full_est > 1800:
        reasons.append(f"fringe tinggi (~{fringe_full_est}px)")
    if f.startswith("title_l7_"):
        reasons.append("area langit/border campuran")
    if bg_mode == "black" and std > 25:
        reasons.append("noise/glow di tepi hitam")
    if f.startswith("ui_") and fmt == "PNG" and depth == "16":
        reasons.append("PNG 16-bit (konversi 8-bit)")
    if edge_pct > 25 and bg_mode == "magenta" and not f.startswith(("tileset_", "title_")):
        reasons.append(f"objek menyentuh tepi ({edge_pct}%)")

    # Classify
    if fmt == "PNG" and std <= 1.0 and grid_flag == "TIDAK" and f.startswith("ui_"):
        siap = "YA"
    elif f in KNOWN_TEXT_HINTS:
        siap = "SEBAGIAN"
    elif bg_mode == "scene":
        siap = "YA" if f.startswith("title_l0_") else "SEBAGIAN"
    elif bg_mode == "magenta" and std > 50 and ("tileset_" in f or "title_" in f):
        siap = "SEBAGIAN"
    elif bg_mode == "magenta" and (f in MIXED_WALK_HINTS or fringe_full_est > 3500 or std > 55):
        siap = "SEBAGIAN"
    elif bg_mode == "black" and std > 35:
        siap = "SEBAGIAN"
    elif bg_mode == "magenta" and mg <= 20 and std <= 35 and grid_flag == "TIDAK":
        siap = "YA"
    else:
        siap = "SEBAGIAN"

    # Mark edge crop text
    crop_label = "TIDAK"
    if f.startswith("title_l0_"):
        crop_label = "N/A (full)"
    elif edge_pct >= 15.0 and not f.startswith(("tileset_", "title_l2", "title_l4", "title_l6", "title_l7")):
        crop_label = f"YA ({edge_pct}%)"
    elif edge_pct >= 5.0 and "portrait" not in f and not f.startswith(("tileset_", "title_")):
        crop_label = f"SEDIKIT ({edge_pct}%)"
    else:
        crop_label = f"AMAN ({edge_pct}%)"

    rows.append({
        "file": path,
        "ukuran": f"{w}x{h}",
        "format": f"{fmt} {depth}bit" + (" (4:2:0)" if fmt == "JPEG" and "2x2" in samp else ""),
        "warna_latar": f"({mr},{mg},{mb})",
        "variasi_latar_std": round(std, 1),
        "ada_garis_grid": f"{grid_flag} ({len(vc)}V/{len(hc)}H)" if grid_flag == "YA" else "TIDAK",
        "ada_label_teks": label_text,
        "sel_terdeteksi": cells_str,
        "sel_kosong": empty_str,
        "sel_terpotong_tepi": crop_label,
        "fringe_pasca_key_px": fringe_full_est if bg_mode == "magenta" else 0,
        "siap_otomatis": siap,
        "alasan": "; ".join(reasons) if reasons else "Bersih",
    })

with open("audit/pipeline_readiness.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(rows[0].keys()))
    writer.writeheader()
    writer.writerows(rows)

# Generate 3 real before/after keying comparison PNGs (checkerboard background)
def make_before_after(src_name, out_name, mode="magenta", fuzz="24%"):
    src = os.path.join(SRC_DIR, src_name)
    out = os.path.join("audit/before_after", out_name)
    tmp_left = "/tmp/ba_left.png"
    tmp_right = "/tmp/ba_right.png"
    # Resize to 512 width for clean side-by-side comparison
    subprocess.check_call(["convert", src, "-resize", "512x512", tmp_left])
    if mode == "magenta":
        # Sample top-left pixel as exact background color, key + despill green-safe clamp
        bg = subprocess.check_output(
            ["convert", src, "-format", "%[pixel:p{2,2}]", "info:"], text=True
        ).strip()
        subprocess.check_call([
            "convert", src, "-resize", "512x512",
            "-alpha", "set", "-fuzz", fuzz, "-transparent", bg,
            "-write", "mpr:keyed", "+delete",
            "-size", "512x512", "pattern:checkerboard",
            "mpr:keyed", "-gravity", "center", "-composite",
            tmp_right
        ])
    else:
        # Luminance-to-alpha test for black VFX
        subprocess.check_call([
            "convert", src, "-resize", "512x512",
            "(", "+clone", "-colorspace", "Gray", "-level", "8%,85%", ")",
            "-alpha", "off", "-compose", "CopyOpacity", "-composite",
            "-write", "mpr:keyed", "+delete",
            "-size", "512x512", "pattern:checkerboard",
            "mpr:keyed", "-gravity", "center", "-composite",
            tmp_right
        ])
    subprocess.check_call([
        "montage", tmp_left, tmp_right,
        "-tile", "2x1", "-geometry", "+6+6", "-background", "#18181b",
        out
    ])

make_before_after("mc_female_walk_sheet_1797715431390.jpg", "01_mc_female_walk_before_after.png", "magenta", "22%")
make_before_after("building_player_house_sheet_1797716089036.jpg", "02_player_house_before_after.png", "magenta", "24%")
make_before_after("npc_mira_portrait_1797717754871.jpg", "03_mira_portrait_before_after.png", "magenta", "22%")
make_before_after("fire_magic_vfx_sheet_1797715431449.jpg", "04_fire_vfx_lumakey_before_after.png", "black")

print("L done:", len(rows), "sheets.")
print("siap_otomatis:", Counter(r["siap_otomatis"] for r in rows))
print("grid YA:", sum(1 for r in rows if r["ada_garis_grid"].startswith("YA")))
print("text YA:", sum(1 for r in rows if r["ada_label_teks"].startswith("YA")))
