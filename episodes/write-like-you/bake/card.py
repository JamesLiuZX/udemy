"""The card of the album, once: a tile that repeats without a seam. Left half = height (the felt of the card, and the tooth that pencil catches on), right half = how much lighter or darker the hairs are.
    python card.py assets/card.webp [size]      needs numpy, pillow, numba"""
import sys, numpy as np
from numba import njit
from PIL import Image
N = int(sys.argv[2]) if len(sys.argv) > 2 else 1024
rng = np.random.default_rng(1909)
def cloud(lo, hi, seed, power=1.0):          # noise with wavelengths from lo to hi px, without a seam
    r = np.random.default_rng(seed); f = np.fft.fft2(r.standard_normal((N, N))); k = np.hypot(*np.meshgrid(np.fft.fftfreq(N), np.fft.fftfreq(N))); k[0, 0] = 1
    w = np.exp(-(k * lo) ** 2 * 2) * (1 - np.exp(-(k * hi) ** 2 * 2)) / k ** power; x = np.real(np.fft.ifft2(f * w)); return x / x.std()
@njit(cache=False)
def hairs(H, A, X, Y, TH, L, B, W, UP, AL):
    n = H.shape[0]
    for i in range(X.size):
        x, y, th = X[i], Y[i], TH[i]; m = int(L[i] / 0.6)
        for j in range(m):
            u = j / m; th += B[i] * 0.6 * (1.0 + 2.2 * np.sin(u * 5.0 + i)); x += np.cos(th) * 0.6; y += np.sin(th) * 0.6
            e = min(1.0, 7.0 * u, 7.0 * (1.0 - u)); xi, yi = int(np.floor(x)), int(np.floor(y))
            for a in range(-2, 4):
                for b in range(-2, 4):
                    d = (xi + a - x) ** 2 + (yi + b - y) ** 2; g = np.exp(-d / (2 * W[i] ** 2)) * e * 0.42
                    H[(yi + b) % n, (xi + a) % n] += g * UP[i]; A[(yi + b) % n, (xi + a) % n] += g * AL[i]
def many(n, lmin, lmax, wid, up, al, seed):
    r = np.random.default_rng(seed); s = rng.integers(1 << 30); r = np.random.default_rng(s + seed)
    th = np.where(r.random(n) < 0.55, r.normal(0.12, 0.5, n), r.uniform(0, np.pi, n)) + np.pi * (r.random(n) < 0.5)      # the pulp ran a little from left to right
    return r.uniform(0, N, n), r.uniform(0, N, n), th, r.uniform(lmin, lmax, n) * r.uniform(0.5, 1, n), r.normal(0, 0.008, n), r.uniform(*wid, n), r.uniform(*up, n), r.uniform(*al, n)
H = np.zeros((N, N)); A = np.zeros((N, N)); k = (N / 1024) ** 2
hairs(H, A, *many(int(26000 * k), 16, 60, (0.55, 0.95), (0.25, 0.8), (-0.07, 0.07), 1))          # the felt
hairs(H, A, *many(int(2600 * k), 26, 90, (0.55, 0.9), (0.3, 0.9), (0.04, 0.22), 2))             # pale hairs on top
hairs(H, A, *many(int(900 * k), 20, 70, (0.55, 1.0), (0.1, 0.4), (-0.32, -0.1), 3))              # dark ones
hairs(H, A, *many(int(16 * k), 40, 130, (0.6, 0.85), (0.6, 1.0), (0.35, 0.7), 4))             # and a few long white ones, which one remembers
H = H - H.mean(); H = H / H.std() * 0.7 + 0.55 * cloud(2.2, 9, 5) + 0.35 * cloud(9, 60, 6) + 0.12 * cloud(60, 400, 7)
h = np.clip(0.5 + H * 0.115, 0, 1); a = np.clip(0.42 + A * 0.30 + 0.018 * cloud(24, 200, 8) + 0.012 * cloud(3, 12, 9), 0, 1)
im = np.hstack([h, a]); Image.fromarray((im * 255 + 0.5).astype(np.uint8)).convert('RGB').save(sys.argv[1], quality=int(sys.argv[3]) if len(sys.argv) > 3 else 74, method=6)
import os; print(sys.argv[1], os.path.getsize(sys.argv[1]), h.std(), a.std())
