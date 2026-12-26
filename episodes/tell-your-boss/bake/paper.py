"""The paper of this film: thin white office paper under one low light from the upper left. Three small grey pictures that repeat without a seam.

    python3 episodes/tell-your-boss/bake/paper.py

  paper.webp   1 px = 1 unit of the form. How bright the paper is: 128 is flat paper, more is a slope that faces the light.
  fibre.webp   4 px = 1 unit. The same for what only a close lens sees: single fibres. Its mean is flat, so that it adds nothing from far away.
  tooth.webp   4 px = 1 unit. How high the paper stands: ink takes on the hills and misses the valleys. Used for every ragged edge, every speck and the red pencil.
"""
import numpy as np, os
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'); R = np.random.default_rng(114)

def cloud(n, lo, hi, p=1.0):
    """Noise that repeats, with waves between lo and hi px long."""
    f = np.fft.fftfreq(n); k = np.hypot(*np.meshgrid(f, f)); k[0, 0] = 1; a = np.where((k > 1 / hi) & (k < 1 / lo), k ** -p, 0); a[0, 0] = 0
    z = np.fft.ifft2(np.fft.fft2(R.standard_normal((n, n))) * a).real; return z / z.std()

def soft(z, s):
    f = np.fft.fftfreq(z.shape[0]); k2 = np.add.outer(f ** 2, f ** 2); return np.fft.ifft2(np.fft.fft2(z) * np.exp(-2 * (np.pi * s) ** 2 * k2)).real

def fibres(n, count, length, width, up=2):
    """Curved hairs, each a little higher than the paper round it. Drawn on a larger sheet whose edges are folded back in."""
    m = int(length[1] * 1.2); N = n + 2 * m; Z = np.zeros((N, N), np.float32); layers = 8
    for _ in range(layers):
        im = Image.new('L', (N * up, N * up)); d = ImageDraw.Draw(im)
        for _ in range(count // layers):
            x, y = R.uniform(0, n, 2) + m; a = R.uniform(0, 2 * np.pi); L = R.uniform(*length); b = R.normal(0, 1.6 / L); q = []; s = L / 14
            for i in range(15): q.append((x * up, y * up)); x += np.cos(a) * s; y += np.sin(a) * s; a += b * s + R.normal(0, .10)
            d.line(q, fill=int(R.uniform(90, 255)), width=max(1, round(R.uniform(*width) * up)), joint='curve')
        Z += np.asarray(im.resize((N, N), Image.LANCZOS), np.float32) / 255
    for ax in (0, 1):
        Z = np.moveaxis(Z, ax, 0); Z[m:2 * m] += Z[n + m:]; Z[n:n + m] += Z[:m]; Z = np.moveaxis(Z[m:n + m], 0, ax)
    return Z

def slope(h, d=1):
    """How much a slope faces a light from the upper left."""
    return (np.roll(h, (-d, -d), (0, 1)) - np.roll(h, (d, d), (0, 1)))

def save(z, name, q=88):
    im = Image.fromarray(np.clip(z, 0, 255).round().astype(np.uint8), 'L'); p = os.path.join(OUT, name); im.save(p, quality=q, method=6); print(name, im.size, os.path.getsize(p) // 1024, 'KB', 'mean %.1f sd %.1f' % (z.mean(), z.std()))

n = 1024
# from a normal distance: the uneven formation of the sheet, a faint grain, a few long hairs
h1 = .55 * soft(fibres(n, 9000, (14, 60), (.5, 1.1)), .8); h1 = h1 / h1.std() + .55 * cloud(n, 3, 12, .3) + 1.5 * cloud(n, 40, 220, .6); s1 = slope(soft(h1, .7)); s1 = s1 / s1.std() * 4.6 + 2.0 * cloud(n, 60, 400, .7); save(128 + s1 - s1.mean(), 'paper.webp', 86)
# from very near: single fibres, four pixels to a unit
f = fibres(n, 5200, (60, 260), (2.2, 5.2)); f = soft(f, 1.0); g = f / f.std() + .30 * cloud(n, 3, 9, .2) + .5 * cloud(n, 20, 90, .5); s2 = slope(soft(g, .9), 1); s2 = s2 / s2.std() * 9; save(128 + s2 - s2.mean(), 'fibre.webp', 84)
t = soft(g, 1.2) ; t = (t - t.mean()) / t.std(); r = np.argsort(np.argsort(t.ravel())).reshape(t.shape) / t.size; save(r * 255, 'tooth.webp', 84)      # every height equally often, so a threshold of .1 misses a tenth of the paper
