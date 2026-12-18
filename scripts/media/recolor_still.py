"""
VARENN — recolour a single photo with the garment mask (Nivel B, offline).

Used to derive a colour that was not photographed from one that was, keeping
the exact same pose so the stills can crossfade without a jump. Same mask
and luminance-preserving formula as the WebGL shader.

Usage:
  python -I recolor_still.py IN OUT HEX --hue-min 25 --hue-max 55 \
      [--keep-frac 0.3] [--sat-min 40]
"""
import argparse, os, sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from garment_mask import garment_mask, recolor  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("hex")
    ap.add_argument("--hue-min", type=int, required=True)
    ap.add_argument("--hue-max", type=int, required=True)
    ap.add_argument("--keep-frac", type=float, default=0.3)
    ap.add_argument("--sat-min", type=int, default=70)
    a = ap.parse_args()
    im = cv2.imread(a.src)
    if im is None:
        sys.exit(f"cannot read {a.src}")
    mask = garment_mask(im, a.hue_min, a.hue_max, a.keep_frac, a.sat_min)
    lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
    mean_luma = float((lum * mask).sum() / max(mask.sum(), 1.0))
    cv2.imwrite(a.out, recolor(im, mask, a.hex, mean_luma))


if __name__ == "__main__":
    main()
