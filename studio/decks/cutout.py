#!/usr/bin/env python3
"""Cut a drawing out of its white board: the white around it becomes transparent, the white inside it stays white, and the picture is trimmed.

    python3 studio/decks/cutout.py in.png out.png [--keep] [--box x,y,w,h] [--pad 6] [--all]

--keep   do not trim (for two pictures that have to lie exactly on top of each other)
--box    cut this piece out first, in pixels
--all    make every white pixel transparent, also inside: for loose strokes that lie on top of another picture
A page behind it that is white looks the same as before: soft edges keep their exact colour. So the drawings also stand on a coloured slide.
"""
import argparse, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

a = argparse.ArgumentParser(); a.add_argument("src"); a.add_argument("out"); a.add_argument("--keep", action="store_true"); a.add_argument("--box"); a.add_argument("--pad", type=int, default=6); a.add_argument("--all", action="store_true"); o = a.parse_args()
im = Image.open(o.src).convert("RGB")
if o.box: x, y, w, h = map(int, o.box.split(",")); im = im.crop((x, y, x + w, y + h))
rgb = np.asarray(im).astype(np.float32); low = rgb.min(axis=2)
if o.all: edge = np.ones(low.shape, bool)
else:
    with tempfile.TemporaryDirectory() as d:                                   # ImageMagick floods in from the border; Python alone would take minutes
        t, f = Path(d) / "a.png", Path(d) / "b.png"; im.save(t)
        subprocess.run(["convert", str(t), "-bordercolor", "white", "-border", "2", "-alpha", "set", "-fuzz", "0.8%", "-fill", "none", "-draw", "color 0,0 floodfill", "-shave", "2x2", str(f)], check=True)
        out = np.asarray(Image.open(f).convert("RGBA"))[:, :, 3] < 128
    edge = out.copy()
    for _ in range(3): e = edge.copy(); e[1:] |= edge[:-1]; e[:-1] |= edge[1:]; e[:, 1:] |= edge[:, :-1]; e[:, :-1] |= edge[:, 1:]; edge = e
alpha = np.where(edge, 255 - low, 255.0); k = np.maximum(alpha, 1)[:, :, None] / 255; colour = np.where(edge[:, :, None], np.clip((rgb - 255 * (1 - k)) / k, 0, 255), rgb)
res = Image.fromarray(np.dstack([colour, alpha]).round().astype(np.uint8), "RGBA")
if not o.keep:
    b = Image.fromarray((alpha > 10).astype(np.uint8) * 255).getbbox(); res = res.crop((max(0, b[0] - o.pad), max(0, b[1] - o.pad), min(res.width, b[2] + o.pad), min(res.height, b[3] + o.pad)))
res.save(o.out)
try: subprocess.run(["pngquant", "--force", "--skip-if-larger", "--strip", "--quality", "80-100", "--output", o.out, o.out], check=False)
except FileNotFoundError: pass
print(f"{Path(o.out).name}  {res.width}x{res.height}  {Path(o.out).stat().st_size // 1024} KB")
