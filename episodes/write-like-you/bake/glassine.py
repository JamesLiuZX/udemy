"""The sheet of glassine between two pages: how it is creased and cockled, as light and shade (grey 128 = flat).
   python bake/glassine.py assets/glassine.webp      1920 x 1080, stands for the whole page of 3840 x 2160 units"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
from scipy.spatial import Delaunay
W, H = 1920, 1080; r = np.random.default_rng(1909)
h = np.zeros((H, W), np.float32)
def crease(a, b, amp, w, bow):
    a, b = np.array(a, float), np.array(b, float); L = np.hypot(*(b - a)); 
    if L < 8: return
    d = (b - a) / L; n = np.array([-d[1], d[0]]); R = w * 5 + abs(bow) * L
    x0, x1 = int(max(0, min(a[0], b[0]) - R)), int(min(W, max(a[0], b[0]) + R)); y0, y1 = int(max(0, min(a[1], b[1]) - R)), int(min(H, max(a[1], b[1]) + R))
    if x1 <= x0 or y1 <= y0: return
    y, x = np.mgrid[y0:y1, x0:x1].astype(np.float32); u = ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / L; k = r.uniform(5, 11); ph = r.uniform(0, 9)
    v = (x - a[0]) * n[0] + (y - a[1]) * n[1] - bow * L * 4 * u * (1 - u) - 2.2 * np.sin(u * k + ph) - 1.1 * np.sin(u * k * 2.7 + ph * 2)
    e = np.clip(np.minimum(u, 1 - u) * 5.5, 0, 1); e = e * e * (3 - 2 * e); e = np.where((u < 0) | (u > 1), 0, e) * (0.55 + 0.45 * np.sin(u * k * .8 + ph * 3) ** 2)
    side = r.uniform(.35, 1.); wl = np.where(v > 0, w, w * side); h[y0:y1, x0:x1] += amp * e * np.exp(-np.abs(v) / wl)
P = np.array([[r.uniform(-120, W + 120), r.uniform(-120, H + 120)] for _ in range(118)]); D = Delaunay(P); E = {tuple(sorted((t[i], t[(i + 1) % 3]))) for t in D.simplices for i in range(3)}
for i, j in sorted(E):
    if r.random() < .40: continue
    crease(P[i], P[j], r.choice([-1, 1]) * (.25 + r.pareto(2.6)) * 1.35, r.uniform(7, 34), r.normal(0, .02))
for _ in range(420): c = np.array([r.uniform(0, W), r.uniform(0, H)]); a = r.uniform(0, 3.1416); L = r.uniform(24, 120); crease(c, c + L * np.array([np.cos(a), np.sin(a)]), r.normal(0, .5), r.uniform(3, 9), r.normal(0, .05))
def nz(s, k): z = G(r.normal(0, 1, (H, W)), s, mode='wrap'); return z / z.std() * k
h += nz(120, 9) + nz(46, 1.5) + nz(15, .20)
gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0); s = -(gx * .74 + gy * .62); g = G(s, .7); gloss = np.clip(g - .30, 0, None) ** 1.25 * 1.5
v = np.tanh((g * 1.7 + gloss) * 1.15); v += r.normal(0, .010, v.shape); im = Image.fromarray(np.uint8(np.clip(128 + 118 * v, 0, 255))); im.save(sys.argv[1], quality=95, method=6)
