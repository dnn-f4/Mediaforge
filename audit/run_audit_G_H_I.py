import csv
import math
import os
import statistics
import subprocess
import wave

SRC_DIR = "src/assets/images"
AUD_DIR = "public/assets/audio/rpg_essentials"
os.makedirs("audit/contact_G_H", exist_ok=True)
os.makedirs("audit/seam_tests", exist_ok=True)


def load_rgb(path):
    out = subprocess.check_output(["identify", "-format", "%w|%h|%m|%z", path], text=True).strip()
    parts = out.split("|")
    w, h, fmt, depth = int(parts[0]), int(parts[1]), parts[2], parts[3]
    raw = subprocess.check_output(["convert", path, "-depth", "8", "rgb:-"])
    return w, h, fmt, depth, raw


def color_dist(c1, c2):
    return math.sqrt((c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2)


# --- G: UI & HUD (8 ui_* + 3 legacy UI sheets: dialogue_ui_sheet, general_ui_sheet, hud_overlay_sheet) ---
ui_files = sorted(
    f for f in os.listdir(SRC_DIR)
    if f.startswith("ui_") or f.startswith("dialogue_ui_") or f.startswith("general_ui_") or f.startswith("hud_overlay_")
)
g_rows = []
for f in ui_files:
    path = os.path.join(SRC_DIR, f)
    w, h, fmt, depth, raw = load_rgb(path)
    # Sample top-left 4x4 bg
    ref = (raw[2 * 3], raw[2 * 3 + 1], raw[2 * 3 + 2])
    # Border std
    bpts = []
    for x in range(0, w, 8):
        for y in (2, h - 3):
            i = (y * w + x) * 3
            bpts.append((raw[i], raw[i + 1], raw[i + 2]))
    bstd = math.sqrt(sum(color_dist(p, ref) ** 2 for p in bpts) / len(bpts))
    g_rows.append({
        "file": f,
        "ukuran": f"{w}x{h}",
        "format": f"{fmt} {depth}bit",
        "bg_rgb": str(ref),
        "bg_std": round(bstd, 2),
        "pure_magenta": "YA" if fmt == "PNG" and bstd == 0.0 and ref == (255, 0, 255) else "TIDAK",
    })

with open("audit/ui.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(g_rows[0].keys()))
    writer.writeheader()
    writer.writerows(g_rows)

subprocess.check_call([
    "montage", *[os.path.join(SRC_DIR, f) for f in ui_files],
    "-tile", "4x3", "-geometry", "360x260+6+6", "-background", "#18181b",
    "audit/contact_G_H/all_ui_sheets.png"
])

# Create 32px crop readability test for UI icons (v2 packs)
subprocess.check_call([
    "convert", os.path.join(SRC_DIR, "ui_dialogue_icons_emotes_v2.png"),
    "-resize", "458x256", "audit/contact_G_H/ui_icons_emotes_small.png"
])

# --- H: Title Screen Parallax (5 layers + light_fx) ---
title_files = sorted(f for f in os.listdir(SRC_DIR) if f.startswith("title_l") and "light_fx" not in f)
h_rows = []
seam_tiles = []
for f in title_files:
    path = os.path.join(SRC_DIR, f)
    w, h, fmt, depth, raw = load_rgb(path)
    # Horizontal seamless diff: col 0..2 vs col w-3..w-1 (only where non-magenta or across whole height!)
    lr_diff_all = 0.0
    non_mag_rows = 0
    lum_sum = sat_sum = fg_cnt = 0.0
    top_mag_cnt = 0
    top_tot = 0
    for y in range(h):
        i_l = (y * w + 1) * 3
        i_r = (y * w + (w - 2)) * 3
        cl = (raw[i_l], raw[i_l + 1], raw[i_l + 2])
        cr = (raw[i_r], raw[i_r + 1], raw[i_r + 2])
        lr_diff_all += (abs(cl[0] - cr[0]) + abs(cl[1] - cr[1]) + abs(cl[2] - cr[2])) / 3.0
        # Check brightness/saturation on non-magenta pixels
        for x in range(0, w, 4):
            i = (y * w + x) * 3
            r, g, b = raw[i], raw[i + 1], raw[i + 2]
            is_m = (r >= 190 and b >= 180 and g <= 80 and abs(r - b) <= 60)
            if y < h // 4:
                top_tot += 1
                if is_m: top_mag_cnt += 1
            if not is_m:
                mx, mn = max(r, g, b), min(r, g, b)
                lum_sum += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0
                sat_sum += (mx - mn) / float(mx) if mx > 0 else 0.0
                fg_cnt += 1
    lr_mae = round(lr_diff_all / h, 1)
    mean_lum = round(lum_sum / max(1, fg_cnt), 3)
    mean_sat = round(sat_sum / max(1, fg_cnt), 3)
    top_mag_pct = round(100.0 * top_mag_cnt / max(1, top_tot), 1)

    # Save 2x wide horizontal tile PNG (seam right in the center!)
    short = f.split("_1797")[0]
    seam_path = f"audit/seam_tests/{short}_2x.png"
    subprocess.check_call([
        "convert", path, "-resize", "480x268!", "+clone", "+append",
        "-stroke", "#ef4444", "-strokewidth", "2", "-draw", "line 480,0 480,268",
        seam_path
    ])
    seam_tiles.append(seam_path)
    h_rows.append({
        "layer": short,
        "file": f,
        "ukuran": f"{w}x{h}",
        "lr_seam_mae": lr_mae,
        "seamless": "BAIK" if lr_mae < 10 else ("SEDANG" if lr_mae < 25 else "BURUK"),
        "mean_lum": mean_lum,
        "mean_sat": mean_sat,
        "top_magenta_pct": top_mag_pct,
    })

subprocess.check_call([
    "montage", *seam_tiles,
    "-tile", "1x5", "-geometry", "+0+6", "-background", "#18181b",
    "audit/seam_tests/title_all_2x_seams.png"
])

# Composite stacked preview (rough magenta key on L2..L7)
tmp_layers = []
for idx, f in enumerate(title_files):
    p = os.path.join(SRC_DIR, f)
    out_l = f"/tmp/tl_{idx}.png"
    if idx == 0:
        subprocess.check_call(["convert", p, "-resize", "688x384!", out_l])
    else:
        bg = subprocess.check_output(["convert", p, "-format", "%[pixel:p{4,4}]", "info:"], text=True).strip()
        subprocess.check_call([
            "convert", p, "-resize", "688x384!", "-alpha", "set",
            "-fuzz", "22%", "-transparent", bg, out_l
        ])
    tmp_layers.append(out_l)
cmd = ["convert", tmp_layers[0]]
for lyr in tmp_layers[1:]:
    cmd += [lyr, "-composite"]
cmd += ["audit/contact_G_H/title_rough_stack.png"]
subprocess.check_call(cmd)

# --- I: Audio (48 WAV files, 24-bit stereo 44.1kHz) ---
def analyze_wav(path):
    with wave.open(path, "rb") as wf:
        ch = wf.getnchannels()
        sr = wf.getframerate()
        sw = wf.getsampwidth()
        nf = wf.getnframes()
        raw = wf.readframes(nf)
    dur = nf / float(sr) if sr else 0.0
    max_amp = float(1 << (8 * sw - 1))
    peak = 0
    clip_cnt = 0
    sum_sq = 0.0
    total_samples = nf * ch
    # For fast 24-bit parsing
    lead_sil = 0
    trail_sil = 0
    thresh = int(max_amp * 0.005)  # ~-46 dBFS silence floor
    frame_peaks = []
    if sw == 3:
        for i in range(0, len(raw), 3 * ch):
            fp = 0
            for c in range(ch):
                o = i + c * 3
                val = raw[o] | (raw[o + 1] << 8) | (raw[o + 2] << 16)
                if val & 0x800000:
                    val -= 0x1000000
                av = abs(val)
                if av > peak:
                    peak = av
                if av >= int(max_amp) - 10:
                    clip_cnt += 1
                if av > fp:
                    fp = av
                sum_sq += val * val
            frame_peaks.append(fp)
    elif sw == 2:
        import struct
        vals = struct.unpack("<" + "h" * total_samples, raw)
        for fi in range(nf):
            fp = 0
            for c in range(ch):
                av = abs(vals[fi * ch + c])
                if av > peak: peak = av
                if av >= 32766: clip_cnt += 1
                if av > fp: fp = av
                sum_sq += av * av
            frame_peaks.append(fp)
    for fp in frame_peaks:
        if fp > thresh: break
        lead_sil += 1
    for fp in reversed(frame_peaks):
        if fp > thresh: break
        trail_sil += 1
    rms = math.sqrt(sum_sq / max(1, total_samples))
    peak_db = 20.0 * math.log10(peak / max_amp) if peak > 0 else -120.0
    rms_db = 20.0 * math.log10(rms / max_amp) if rms > 0 else -120.0
    rel = os.path.relpath(path, AUD_DIR)
    folder = rel.split(os.sep)[0]
    return {
        "folder": folder,
        "file": os.path.basename(path),
        "duration_s": round(dur, 3),
        "sample_rate": sr,
        "bit_depth": sw * 8,
        "channels": ch,
        "peak_dbfs": round(peak_db, 1),
        "rms_dbfs": round(rms_db, 1),
        "clip_samples": clip_cnt,
        "lead_sil_ms": round(1000.0 * lead_sil / sr, 1),
        "trail_sil_ms": round(1000.0 * trail_sil / sr, 1),
    }

wav_rows = []
for root, _, fnames in sorted(os.walk(AUD_DIR)):
    for fn in sorted(fnames):
        if fn.lower().endswith(".wav"):
            wav_rows.append(analyze_wav(os.path.join(root, fn)))

med_rms = statistics.median(r["rms_dbfs"] for r in wav_rows)
med_peak = statistics.median(r["peak_dbfs"] for r in wav_rows)
for r in wav_rows:
    diff = r["rms_dbfs"] - med_rms
    r["rms_vs_median_db"] = round(diff, 1)
    r["loudness_flag"] = "TERLALU_KERAS" if diff > 6 else ("TERLALU_PELAN" if diff < -6 else "OK")

with open("audit/audio.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(wav_rows[0].keys()))
    writer.writeheader()
    writer.writerows(wav_rows)

print("=== UI FILES (11) ===")
for r in g_rows:
    print(f"{r['file'][:38]:38s} | {r['ukuran']:9s} | {r['format']:10s} | bg={r['bg_rgb']:14s} std={r['bg_std']:5.2f} | pure={r['pure_magenta']}")
print("=== TITLE PARALLAX ===")
for r in h_rows:
    print(f"{r['layer']:30s} | lr_mae={r['lr_seam_mae']:5.1f} [{r['seamless']:6s}] | lum={r['mean_lum']:.3f} sat={r['mean_sat']:.3f} | top_mag={r['top_magenta_pct']:5.1f}%")
print(f"=== AUDIO (48 WAV) — median RMS={med_rms:.1f} dBFS, median Peak={med_peak:.1f} dBFS ===")
print("Clipping files:", [r["file"] for r in wav_rows if r["clip_samples"] > 0])
print("Outliers (>6dB RMS from median):")
for r in wav_rows:
    if r["loudness_flag"] != "OK":
        print(f"  {r['folder']}/{r['file']:32s} | dur={r['duration_s']:.2f}s | peak={r['peak_dbfs']:5.1f} rms={r['rms_dbfs']:5.1f} ({r['rms_vs_median_db']:+5.1f} dB) [{r['loudness_flag']}] | lead={r['lead_sil_ms']}ms trail={r['trail_sil_ms']}ms")
print("Longest trailing silence (>150ms):")
for r in sorted(wav_rows, key=lambda x: x["trail_sil_ms"], reverse=True)[:5]:
    print(f"  {r['file']:32s} | trail={r['trail_sil_ms']}ms lead={r['lead_sil_ms']}ms dur={r['duration_s']}s")
