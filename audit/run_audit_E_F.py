import csv
import math
import os
import subprocess

SRC_DIR = "src/assets/images"
os.makedirs("audit/contact_E_F", exist_ok=True)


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


# --- E: Monsters (7) + Boss (1) ---
monster_files = [
    "moss_slime_monster_sheet_1797715430009.jpg",
    "ember_slime_monster_sheet_1797716799766.jpg",
    "frost_slime_monster_sheet_1797716802330.jpg",
    "thornwolf_monster_sheet_1797717918021.jpg",
    "goblin_hexer_monster_sheet_1797716802939.jpg",
    "bone_archmage_monster_sheet_1797716803302.jpg",
    "gale_harpy_monster_sheet_1797717915001.jpg",
    "boss_vharnox_dragon_sheet_1797716085926.jpg",
]

slime_masks = {}
e_rows = []
for f in monster_files:
    path = os.path.join(SRC_DIR, f)
    w, h, raw = load_rgb(path)
    ref = (raw[2 * 3], raw[2 * 3 + 1], raw[2 * 3 + 2])
    name = f.split("_monster_sheet")[0].split("_dragon_sheet")[0]
    # Test 8x8/8x9/6x8/4x4 grid empty cell count
    g_map = {
        "moss_slime": (8, 9), "ember_slime": (8, 9), "frost_slime": (8, 9),
        "thornwolf": (6, 8), "goblin_hexer": (8, 8), "bone_archmage": (8, 8),
        "gale_harpy": (6, 8), "boss_vharnox": (4, 4),
    }
    cols, rows_n = g_map[name]
    cw, ch = w / float(cols), h / float(rows_n)
    empty = 0
    per_row_filled = []
    fg_mask_small = bytearray(128 * 128)
    for ri in range(rows_n):
        filled_in_row = 0
        for ci in range(cols):
            x0, x1 = int(ci * cw) + 3, int((ci + 1) * cw) - 3
            y0, y1 = int(ri * ch) + 3, int((ri + 1) * ch) - 3
            fg = tot = 0
            for y in range(y0, y1, 2):
                for x in range(x0, x1, 2):
                    i = (y * w + x) * 3
                    tot += 1
                    if not is_bg_magenta(raw[i], raw[i + 1], raw[i + 2], ref):
                        fg += 1
                        sx = min(127, int(x * 128 / w))
                        sy = min(127, int(y * 128 / h))
                        fg_mask_small[sy * 128 + sx] = 1
            if tot > 0 and fg / float(tot) < 0.02:
                empty += 1
            else:
                filled_in_row += 1
        per_row_filled.append(filled_in_row)
    if name in ("moss_slime", "ember_slime", "frost_slime"):
        slime_masks[name] = fg_mask_small

    e_rows.append({
        "monster": name,
        "file": f,
        "ukuran": f"{w}x{h}",
        "grid_uji": f"{cols}x{rows_n}",
        "sel_kosong": f"{empty}/{cols*rows_n}",
        "terisi_per_baris": " ".join(str(x) for x in per_row_filled),
        "bg_sample": str(ref),
    })

# Compare slime silhouette IoU
def mask_iou(m1, m2):
    inter = union = 0
    for a, b in zip(m1, m2):
        if a and b: inter += 1
        if a or b: union += 1
    return round(inter / max(1, union), 3)

with open("audit/monsters.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(e_rows[0].keys()))
    writer.writeheader()
    writer.writerows(e_rows)

# --- F: VFX (6 elements + grimoire + enemy_attack + particles + title_light_fx) ---
vfx_files = [
    "fire_magic_vfx_sheet_1797715431449.jpg",
    "water_magic_vfx_sheet_1797715961241.jpg",
    "wind_magic_vfx_sheet_1797716415060.jpg",
    "earth_magic_vfx_sheet_1797716413595.jpg",
    "light_magic_vfx_sheet_1797716415363.jpg",
    "dark_magic_vfx_sheet_1797716416647.jpg",
    "grimoire_spellbook_sheet_1797715431529.jpg",
    "enemy_attack_vfx_sheet_1797715960303.jpg",
    "particles_env_vfx_sheet_1797715962254.jpg",
    "title_light_fx_sheet_1797716560931.jpg",
]

f_rows = []
for f in vfx_files:
    path = os.path.join(SRC_DIR, f)
    w, h, raw = load_rgb(path)
    # Measure black-background JPEG noise: among pixels with max(R,G,B) <= 28, how many are > 3?
    dark_tot = dark_noisy = 0
    bright_px = total_px = 0
    for idx in range(0, w * h, 4):
        i = idx * 3
        r, g, b = raw[i], raw[i + 1], raw[i + 2]
        mx = max(r, g, b)
        total_px += 1
        if mx <= 28:
            dark_tot += 1
            if mx >= 4:
                dark_noisy += 1
        if mx >= 230:
            bright_px += 1
    noise_pct = round(100.0 * dark_noisy / max(1, dark_tot), 1)
    bright_pct = round(100.0 * bright_px / max(1, total_px), 1)
    # Estimate horizontal bands (active Y rows separated by dark gaps)
    row_energy = []
    for y in range(h):
        en = 0
        row = y * w
        for x in range(0, w, 4):
            i = (row + x) * 3
            if max(raw[i], raw[i + 1], raw[i + 2]) > 35:
                en += 1
        row_energy.append(en)
    bands = 0
    in_band = False
    gap = 0
    for en in row_energy:
        if en >= 4:
            if not in_band:
                bands += 1
                in_band = True
            gap = 0
        else:
            gap += 1
            if gap >= 8:
                in_band = False

    f_rows.append({
        "file": f,
        "ukuran": f"{w}x{h}",
        "dark_noise_pct": noise_pct,
        "bright_core_pct": bright_pct,
        "active_bands_est": bands,
        "bg_mode": "hitam (Add blend siap)" if dark_tot / max(1, total_px) > 0.35 else "campuran",
    })

with open("audit/vfx.csv", "w", newline="", encoding="utf-8") as fp:
    writer = csv.DictWriter(fp, fieldnames=list(f_rows[0].keys()))
    writer.writeheader()
    writer.writerows(f_rows)

# Build contact sheets for visual inspection
subprocess.check_call([
    "montage", *[os.path.join(SRC_DIR, f) for f in monster_files],
    "-tile", "4x2", "-geometry", "360x360+6+6", "-background", "#18181b",
    "audit/contact_E_F/all_monsters.png"
])
subprocess.check_call([
    "montage", *[os.path.join(SRC_DIR, f) for f in vfx_files[:6]],
    "-tile", "3x2", "-geometry", "400x400+6+6", "-background", "#18181b",
    "audit/contact_E_F/vfx_6_elements.png"
])
subprocess.check_call([
    "montage", *[os.path.join(SRC_DIR, f) for f in vfx_files[6:]],
    "-tile", "2x2", "-geometry", "420x420+6+6", "-background", "#18181b",
    "audit/contact_E_F/vfx_grimoire_enemy_particles_title.png"
])

print("=== MONSTERS ===")
for r in e_rows:
    print(f"{r['monster']:15s} | grid={r['grid_uji']} | empty={r['sel_kosong']:5s} | per_row=[{r['terisi_per_baris']}] | bg={r['bg_sample']}")
print("Slime IoU moss-ember:", mask_iou(slime_masks["moss_slime"], slime_masks["ember_slime"]))
print("Slime IoU moss-frost:", mask_iou(slime_masks["moss_slime"], slime_masks["frost_slime"]))
print("Slime IoU ember-frost:", mask_iou(slime_masks["ember_slime"], slime_masks["frost_slime"]))
print("=== VFX ===")
for r in f_rows:
    print(f"{r['file'][:34]:34s} | dark_noise={r['dark_noise_pct']:4.1f}% | bright_core={r['bright_core_pct']:4.1f}% | bands={r['active_bands_est']}")
