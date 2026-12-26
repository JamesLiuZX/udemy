"""The surface of the paper as one tile, 1024 x 1024, for everything that is cut while the film runs (letters.js): cloud, fibre, grain. Multiplied onto the colour.

    python texture.py      ->  ../assets/paper.webp
"""
import os, numpy as np
from PIL import Image
from scipy import ndimage
R = np.random.default_rng(12); N = 1024; g = lambda s, a=None: (lambda f: f / f.std())(ndimage.gaussian_filter(R.normal(0, 1, (N, N)).astype(np.float32), a or s, mode='wrap'))
fib = np.zeros((N, N), np.float32)
for i in range(1500):                                                               # single fibres, bent a little, lighter or darker than the sheet
    x, y, a, n = R.uniform(0, N), R.uniform(0, N), R.uniform(0, np.pi), int(R.uniform(14, 60)); b = R.normal(0, .035); v = R.choice([1, 1, -1]) * R.uniform(.3, 1)
    for j in range(n): fib[int(y) % N, int(x) % N] += v * np.sin(np.pi * j / n); x += np.cos(a); y += np.sin(a); a += b
t = 1 + .016 * g(46) + .012 * g(13) + .010 * g(0, (.7, 1.5)) + .013 * g(1.6) + .055 * ndimage.gaussian_filter(fib, .55, mode='wrap')
t = np.clip(t * .94, .72, 1.0); f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'paper.webp'); Image.fromarray((t * 255).round().astype(np.uint8)).convert('RGB').save(f, quality=80, method=6); print(os.path.getsize(f) // 1024, 'KB', t.mean(), t.std())
