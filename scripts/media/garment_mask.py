"""
VARENN — Garment segmentation + packed recolor video builder.

Builds a "packed" loop video for the GarmentRecolorEngine (Nivel B):
the top half is the original footage, the bottom half is a soft grayscale
mask of the garment. Packing colour + mask in the same frame guarantees
frame-perfect synchronisation in the browser (no second <video> to sync).

Segmentation is colour-driven and tuned per source: it works because the
source garment has a saturated hue that differs from skin, background,
label and zipper. Tune --hue-min/--hue-max for other footage.

Usage:
  python -I garment_mask.py --frames DIR --start 60 --end 74 --out DIR \
      --width 640 --stats stats.json [--preview-color 555D4C --preview-frame 66]
"""
import argparse, glob, json, os
import cv2
import numpy as np


def garment_mask(im, hue_min=100, hue_max=135, keep_frac=1.0, sat_min=70):
    """keep_frac < 1 keeps every component at least that fraction of the
    largest one: needed when a contrast zipper splits the garment in two."""
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    h, s, v = [c.astype(np.int32) for c in cv2.split(hsv)]
    core = ((h >= hue_min) & (h <= hue_max) & (s >= sat_min) & (v <= 200)) | (
        (h >= hue_min - 5) & (h <= hue_max + 5) & (s >= 40) & (v < 40)
    )
    m = core.astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, labels, stats, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        keep = 1 + np.flatnonzero(areas >= areas.max() * keep_frac)
        m = np.where(np.isin(labels, keep), 255, 0).astype(np.uint8)
    region = cv2.morphologyEx(
        m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)), iterations=2
    )
    # fill interior holes (deep folds, shadow under the hand); bright
    # neutrals inside them are excluded later by the chroma weight
    # pad with a 1px empty border so every area touching the frame edge is
    # "outside" — otherwise corners enclosed by garment + edge count as holes
    padded = cv2.copyMakeBorder(region, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    hh, ww = padded.shape
    flood = padded.copy()
    cv2.floodFill(flood, np.zeros((hh + 2, ww + 2), np.uint8), (0, 0), 255)
    region = cv2.bitwise_or(padded, 255 - flood)[1:-1, 1:-1]
    region = cv2.dilate(region, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    # Soft weight: hue-matching pixels or very dark folds. Bright neutrals
    # (label, zipper, stitching highlights) fall out of the mask on purpose.
    hue_ok = (h >= hue_min - 10) & (h <= hue_max + 10)
    bluish = np.clip((s - min(25, sat_min - 15)) / 40.0, 0, 1) * hue_ok
    dark = np.clip((70 - v) / 40.0, 0, 1)
    a = (region / 255.0) * np.maximum(bluish, dark)
    # grow the soft edge by ~1px so the source colour never shows as a fringe
    a = cv2.dilate(a.astype(np.float32), np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur(a, (3, 3), 0)
    return np.clip(a, 0, 1)


def recolor(im, a, hex_color, mean_luma):
    rgb = [int(hex_color[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    tgt = np.array(rgb[::-1], np.float32)  # BGR
    lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
    # Same formula as the WebGL shader (GarmentRecolorEngine): shading ratio
    # around the garment's mean luma, with contrast compressed for light
    # target colours so they read as matte cotton, not satin.
    t_luma = float(0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2])
    k = 1.0 - 0.6 * t_luma
    ratio = lum / max(mean_luma, 1e-3)
    shade = np.clip(1.0 + (ratio - 1.0) * k, 0.12, 1.0 + 1.4 * k)
    # soft mask edges lean to the flat target colour: no dark/bright fringe
    edge = np.clip((a - 0.3) / 0.7, 0, 1)
    edge = edge * edge * (3 - 2 * edge)
    shade = (1.0 + (shade - 1.0) * edge)[..., None]
    rec = np.clip(tgt * shade, 0, 1) * 255
    return (im * (1 - a[..., None]) + rec * a[..., None]).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", required=True, help="dir with f%%03d.png (frame index)")
    ap.add_argument("--start", type=int, required=True)
    ap.add_argument("--end", type=int, required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--width", type=int, default=640)
    ap.add_argument("--stats", required=True)
    ap.add_argument("--hue-min", type=int, default=100)
    ap.add_argument("--hue-max", type=int, default=135)
    ap.add_argument("--stills", default="", help="comma list hex:name for recolored stills")
    ap.add_argument("--still-frame", type=int, default=-1)
    ap.add_argument("--still-dir", default="")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)

    seq = list(range(args.start, args.end + 1))
    pingpong = seq + seq[-2:0:-1]  # seamless loop: a..b..a+1
    lums, cache = [], {}
    for i in seq:
        im = cv2.imread(os.path.join(args.frames, f"f{i:03d}.png"))
        if im is None:
            raise SystemExit(f"missing frame {i}")
        a = garment_mask(im, args.hue_min, args.hue_max)
        lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
        lums.append(float((lum * a).sum() / max(a.sum(), 1)))
        cache[i] = (im, a)

    h0, w0 = cache[seq[0]][0].shape[:2]
    w = args.width
    hh = int(round(h0 * w / w0 / 2) * 2)
    for k, i in enumerate(pingpong):
        im, a = cache[i]
        top = cv2.resize(im, (w, hh), interpolation=cv2.INTER_AREA)
        ma = cv2.resize((a * 255).astype(np.uint8), (w, hh), interpolation=cv2.INTER_AREA)
        bottom = cv2.cvtColor(ma, cv2.COLOR_GRAY2BGR)
        cv2.imwrite(os.path.join(args.out, f"p{k:03d}.png"), np.vstack([top, bottom]))

    mean_luma = float(np.mean(lums))
    stats = {
        "meanLuma": round(mean_luma, 4),
        "frames": len(pingpong),
        "width": w,
        "halfHeight": hh,
        "sourceFrames": [args.start, args.end],
    }
    with open(args.stats, "w") as f:
        json.dump(stats, f, indent=2)

    if args.stills and args.still_frame >= 0:
        os.makedirs(args.still_dir, exist_ok=True)
        im, a = cache[args.still_frame]
        for pair in args.stills.split(","):
            hx, name = pair.split(":")
            cv2.imwrite(os.path.join(args.still_dir, f"{name}.png"), recolor(im, a, hx, mean_luma))
    print(json.dumps(stats))


if __name__ == "__main__":
    main()
