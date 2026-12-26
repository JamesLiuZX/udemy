"""The wall of this film: one tile of white plaster, put on with a trowel by somebody who was in no hurry.

    nice -n 10 /home/user/.venvs/audio/bin/python episodes/whole-map/bake/plaster.py

Writes assets/plaster.webp: three grey pictures side by side, W x H each, that repeat without a seam: the slope of the wall to the right, the slope
downwards, and how light its colour is. wire.js puts the sun on it, so the same wall has another skin at every hour. Everything is seeded."""
import subprocess
from pathlib import Path
import numpy as np

W, H = 1600, 1200
R = np.random.default_rng(850)
fx, fy = np.fft.fftfreq(H)[:, None], np.fft.rfftfreq(W)[None, :]           # rows, columns
F = np.hypot(fx, fy) + 1e-9
ANG = np.arctan2(fx, fy)


def field(lo, hi, slope=0.0, angle=None, spread=0.35):
    """Noise whose waves are between lo and hi pixels long; with an angle, only the ones that run across it (long marks along it)."""
    band = np.exp(-0.5 * (np.log(F * np.sqrt(lo * hi)) / (0.5 * np.log(hi / lo))) ** 2) * F ** slope
    if angle is not None: band = band * np.exp(-0.5 * (np.angle(np.exp(2j * (ANG - angle))) / 2 / spread) ** 2)
    x = np.fft.irfft2(np.fft.rfft2(R.standard_normal((H, W))) * band, s=(H, W)); return x / x.std()


soft = field(260, 900)                                                    # the hand of the plasterer: slow hills
mid = field(70, 220)
grain, sand = field(2.4, 7), field(8, 26)
h = 5.0 * soft + 0.9 * mid
h = h.astype(np.float32)
for _ in range(330):                                                      # strokes of the trowel: each one leaves a plate that is almost flat, and a thin ridge where the steel came off the wall
    cx, cy, a = int(R.integers(W)), int(R.integers(H)), R.normal(-0.5, 0.9); rx, ry = R.uniform(120, 330), R.uniform(38, 105); c, n = np.cos(a), np.sin(a); bend = R.uniform(-1, 1) * 6e-4
    q = int(rx * 1.35 + 20); dy, dx = np.mgrid[-min(q, H // 2 - 1):min(q, H // 2 - 1), -q:q].astype(np.float32); at = np.ix_((cy + dy[:, 0].astype(int)) % H, (cx + dx[0].astype(int)) % W); g = h[at]
    u, v = dx * c + dy * n, -dx * n + dy * c; v = v + bend * u * u
    d = (np.abs(u / rx) ** 3 + np.abs(v / ry) ** 3) ** (1 / 3); m = 1 / (1 + np.exp(np.clip((d - 1) * ry / 3.4, -40, 40)))
    level = (g * m).sum() / max(1, m.sum()); plate = level + u * R.normal(0, 0.004) + v * R.normal(0, 0.010) + 0.35 * (g - level)
    side = np.clip(v / ry * R.choice([-1, 1]), 0, 1) * np.clip(1 - np.abs(u / rx) ** 2, 0, 1); ridge = 0.85 * np.exp(-((d - 1.0) * ry / 2.6) ** 2) * side * R.uniform(0.2, 1)
    h[at] = g * (1 - m) + plate * m + ridge
pits = np.zeros((H, W)); yy, xx = np.mgrid[-9:10, -9:10]
for _ in range(150):
    x, y, r, d = R.integers(W), R.integers(H), R.uniform(1.1, 2.5), R.uniform(.5, 1.4)
    g = -d * np.exp(-(xx ** 2 + (yy * R.uniform(.7, 1.3)) ** 2) / (2 * r * r)); pits[np.ix_((y + np.arange(-9, 10)) % H, (x + np.arange(-9, 10)) % W)] += g
h = h * 2.2 + 0.055 * grain + 0.16 * sand + 0.7 * pits
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
tone = 0.6 * field(160, 700) + 0.25 * field(30, 120) + 0.16 * grain + 0.8 * np.minimum(0, pits)
print("slope", gx.std().round(3), gy.std().round(3), "range", np.abs(gx).max().round(2))
enc = lambda v, k: np.clip(128 + v * k, 0, 255).astype(np.uint8)
im = np.hstack([enc(gx, 85), enc(gy, 85), enc(tone, 26)]); out = Path(__file__).resolve().parents[1] / "assets/plaster.webp"
subprocess.run(["convert", "-size", f"{im.shape[1]}x{im.shape[0]}", "-depth", "8", "gray:-", "-quality", "88", "-define", "webp:method=6", str(out)], input=im.tobytes(), check=True); print(out, out.stat().st_size // 1024, "KB")
