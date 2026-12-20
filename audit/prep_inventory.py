import csv
import os
import subprocess
import wave
from collections import Counter

IMAGE_DIRS = ["src/assets/images", "public/assets/audio/rpg_essentials"]
AUDIO_DIR = "public/assets/audio/rpg_essentials"

os.makedirs("audit", exist_ok=True)


def get_image_files():
    files = []
    for d in IMAGE_DIRS:
        if not os.path.exists(d):
            continue
        for root, _, fnames in os.walk(d):
            for f in sorted(fnames):
                if f.lower().endswith((".jpg", ".jpeg", ".png")):
                    files.append(os.path.join(root, f))
    return sorted(files)


def get_audio_files():
    files = []
    for root, _, fnames in os.walk(AUDIO_DIR):
        for f in sorted(fnames):
            if f.lower().endswith(".wav"):
                files.append(os.path.join(root, f))
    return sorted(files)


def classify_color(r, g, b):
    # Magenta-ish (high R, high B, low G)
    if r >= 180 and b >= 180 and g <= 110 and abs(r - b) <= 60:
        if r >= 245 and b >= 245 and g <= 15:
            return "magenta_murni"
        return "magenta_kotor"
    # Pinkish / soft magenta gradient
    if r >= 180 and b >= 130 and g <= 170 and r > g + 35 and b > g + 15:
        return "pink_magenta"
    # Black / very dark
    if r <= 25 and g <= 25 and b <= 25:
        return "hitam"
    # White / very bright gray
    if r >= 230 and g >= 230 and b >= 230:
        return "putih"
    # Gray / neutral
    if max(r, g, b) - min(r, g, b) <= 20:
        return "abu"
    # Sky/blue-ish
    if b > r + 25 and b > g + 10:
        return "biru_langit"
    # Greenish
    if g > r + 20 and g > b + 20:
        return "hijau"
    # Warm/orange/brown
    if r > b + 40 and g > b + 15:
        return "hangat_coklat"
    return "campuran"


def analyze_image(path):
    size_bytes = os.path.getsize(path)
    out = subprocess.check_output(
        ["identify", "-format", "%w|%h|%m|%[colorspace]|%[type]|%Q|%z|%[channels]", path],
        text=True,
    ).strip()
    parts = out.split("|")
    w, h = int(parts[0]), int(parts[1])
    fmt = parts[2]
    colorspace = parts[3]
    img_type = parts[4]
    quality = int(parts[5]) if parts[5].isdigit() else 0
    depth = parts[6]
    channels = parts[7]

    # Decode to scaled RGBA/RGB max side 384px for fast border, grid, empty-cell checks
    # Keep original aspect ratio
    max_dim = 384
    if w >= h:
        sw = min(w, max_dim)
        sh = max(1, round(h * sw / w))
    else:
        sh = min(h, max_dim)
        sw = max(1, round(w * sh / h))

    raw = subprocess.check_output(
        ["convert", path, "-alpha", "on", "-resize", f"{sw}x{sh}!", "-depth", "8", "rgba:-"]
    )
    expected = sw * sh * 4
    if len(raw) != expected:
        raise RuntimeError(f"Unexpected raw buffer for {path}: {len(raw)} vs {expected}")

    # Sample border pixels (strip thickness 3px)
    border_pixels = []
    alpha_zero_border = 0
    total_border = 0
    for y in range(sh):
        for x in range(sw):
            if x < 3 or x >= sw - 3 or y < 3 or y >= sh - 3:
                idx = (y * sw + x) * 4
                r, g, b, a = raw[idx], raw[idx + 1], raw[idx + 2], raw[idx + 3]
                total_border += 1
                if a < 16:
                    alpha_zero_border += 1
                else:
                    border_pixels.append((r, g, b))

    alpha_pct = round(100.0 * alpha_zero_border / max(1, total_border), 1)
    if alpha_pct >= 50.0:
        bg_label = "transparan"
        mr = mg = mb = 0
        std_val = 0.0
    else:
        # Median RGB of opaque border
        rs = sorted(p[0] for p in border_pixels)
        gs = sorted(p[1] for p in border_pixels)
        bs = sorted(p[2] for p in border_pixels)
        mid = len(border_pixels) // 2
        mr, mg, mb = rs[mid], gs[mid], bs[mid]
        # Compute RMS distance from median
        sq_sum = 0.0
        for r, g, b in border_pixels:
            sq_sum += ((r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2) / 3.0
        std_val = round((sq_sum / max(1, len(border_pixels))) ** 0.5, 1)
        bg_label = classify_color(mr, mg, mb)

    # Check transparency anywhere
    transparent_px = 0
    for i in range(3, len(raw), 4):
        if raw[i] < 16:
            transparent_px += 1
    has_alpha = transparent_px > (sw * sh * 0.01)

    # Detect sharp grid lines (rows or cols where >70% pixels are close to a line color distinct from bg)
    def px(x, y):
        i = (y * sw + x) * 4
        return raw[i], raw[i + 1], raw[i + 2], raw[i + 3]

    def dist(c1, c2):
        return abs(c1[0] - c2[0]) + abs(c1[1] - c2[1]) + abs(c1[2] - c2[2])

    # Candidate divider rows/cols: very uniform line (low diff across line) AND distinct from neighbors (2px away)
    h_lines = []
    for y in range(4, sh - 4):
        row_diff_neighbor = 0
        row_uniform = 0
        c0 = px(sw // 2, y)
        samples = range(4, sw - 4, 2)
        n = 0
        for x in samples:
            c = px(x, y)
            cu = px(x, y - 2)
            cd = px(x, y + 2)
            # Only consider lines if not matching transparent bg
            row_uniform += dist(c, c0)
            row_diff_neighbor += min(dist(c, cu), dist(c, cd))
            n += 1
        avg_u = row_uniform / n
        avg_d = row_diff_neighbor / n
        if avg_u < 45 and avg_d > 35:
            h_lines.append(y)

    v_lines = []
    for x in range(4, sw - 4):
        col_diff_neighbor = 0
        col_uniform = 0
        c0 = px(x, sh // 2)
        samples = range(4, sh - 4, 2)
        n = 0
        for y in samples:
            c = px(x, y)
            cl = px(x - 2, y)
            cr = px(x + 2, y)
            col_uniform += dist(c, c0)
            col_diff_neighbor += min(dist(c, cl), dist(c, cr))
            n += 1
        avg_u = col_uniform / n
        avg_d = col_diff_neighbor / n
        if avg_u < 45 and avg_d > 35:
            v_lines.append(x)

    # Collapse adjacent indices into clusters
    def cluster(idxs, gap=4):
        if not idxs:
            return []
        groups = [[idxs[0]]]
        for i in idxs[1:]:
            if i - groups[-1][-1] <= gap:
                groups[-1].append(i)
            else:
                groups.append([i])
        return [sum(g) // len(g) for g in groups]

    hc = cluster(h_lines, 4)
    vc = cluster(v_lines, 4)
    grid_status = f"YA ({len(vc)}V/{len(hc)}H)" if (len(hc) >= 2 or len(vc) >= 2) else "TIDAK"

    # Estimate empty cells if background is flat (alpha or std < 22)
    empty_est = "N/A"
    if bg_label in ("transparan", "magenta_murni", "magenta_kotor", "hitam") and (has_alpha or std_val < 30):
        # Use detected grid boundaries if enough, else check 8x4 / 6x4 heuristics only as rough blank-quadrant check
        if len(hc) >= 2 and len(vc) >= 2:
            ys = [0] + hc + [sh]
            xs = [0] + vc + [sw]
        else:
            # Skip non-grid scenes like title or portraits
            base = os.path.basename(path)
            if base.startswith(("title_", "npc_", "mc_female_portrait", "mc_male_portrait", "Cover")):
                ys = xs = None
            else:
                ys = None
                xs = None
        if ys and xs:
            empty_count = 0
            total_cells = (len(ys) - 1) * (len(xs) - 1)
            for r_i in range(len(ys) - 1):
                for c_i in range(len(xs) - 1):
                    y0, y1 = ys[r_i] + 2, ys[r_i + 1] - 2
                    x0, x1 = xs[c_i] + 2, xs[c_i + 1] - 2
                    if y1 <= y0 or x1 <= x0:
                        total_cells -= 1
                        continue
                    fg = 0
                    tot = 0
                    for y in range(y0, y1):
                        for x in range(x0, x1):
                            r, g, b, a = px(x, y)
                            tot += 1
                            if bg_label == "transparan":
                                if a >= 24:
                                    fg += 1
                            else:
                                if dist((r, g, b), (mr, mg, mb)) > 55:
                                    fg += 1
                    if tot > 0 and fg / tot < 0.015:
                        empty_count += 1
            empty_est = f"{empty_count}/{total_cells}"

    return {
        "path": path,
        "width": w,
        "height": h,
        "format": fmt,
        "mode": f"{colorspace}/{img_type}/{depth}bit/{channels}",
        "has_alpha": "YA" if has_alpha else "TIDAK",
        "size_kb": round(size_bytes / 1024.0, 1),
        "jpeg_q_est": quality if fmt == "JPEG" else "",
        "bg_rgb_median": f"({mr},{mg},{mb})" if bg_label != "transparan" else "alpha=0",
        "bg_std": std_val,
        "bg_alpha_pct": alpha_pct,
        "bg_label": bg_label,
        "grid_lines": grid_status,
        "empty_cells_est": empty_est,
    }


def analyze_audio(path):
    size_bytes = os.path.getsize(path)
    try:
        with wave.open(path, "rb") as wf:
            ch = wf.getnchannels()
            sr = wf.getframerate()
            sw = wf.getsampwidth()
            nf = wf.getnframes()
            dur = nf / float(sr) if sr else 0.0
            return {
                "path": path,
                "duration_s": round(dur, 3),
                "sample_rate": sr,
                "bit_depth": sw * 8,
                "channels": ch,
                "size_kb": round(size_bytes / 1024.0, 1),
            }
    except Exception as e:
        out = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "a:0",
                "-show_entries",
                "stream=sample_rate,channels,bits_per_sample,duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                path,
            ],
            text=True,
        ).strip().splitlines()
        return {
            "path": path,
            "duration_s": round(float(out[3]), 3) if len(out) > 3 and out[3] != "N/A" else 0.0,
            "sample_rate": out[0] if len(out) > 0 else "",
            "bit_depth": out[2] if len(out) > 2 else "",
            "channels": out[1] if len(out) > 1 else "",
            "size_kb": round(size_bytes / 1024.0, 1),
        }


img_files = get_image_files()
img_rows = []
for f in img_files:
    img_rows.append(analyze_image(f))

with open("audit/inventory_images.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(img_rows[0].keys()))
    writer.writeheader()
    writer.writerows(img_rows)

aud_files = get_audio_files()
aud_rows = []
for f in aud_files:
    aud_rows.append(analyze_audio(f))

with open("audit/inventory_audio.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(aud_rows[0].keys()))
    writer.writeheader()
    writer.writerows(aud_rows)

print(f"Analyzed {len(img_rows)} images and {len(aud_rows)} audio files.")
print("Format counts:", Counter(r["format"] for r in img_rows))
print("BG label counts:", Counter(r["bg_label"] for r in img_rows))
print("Alpha counts:", Counter(r["has_alpha"] for r in img_rows))
print("JPEG quality dist:", Counter(r["jpeg_q_est"] for r in img_rows if r["format"] == "JPEG"))
print("Image dims dist:", Counter(f"{r['width']}x{r['height']}" for r in img_rows))
print("Grid lines detected:", sum(1 for r in img_rows if r["grid_lines"].startswith("YA")))
print("Audio sample rates:", Counter(r["sample_rate"] for r in aud_rows))
print("Audio bit depths:", Counter(r["bit_depth"] for r in aud_rows))
print("Audio channels:", Counter(r["channels"] for r in aud_rows))
