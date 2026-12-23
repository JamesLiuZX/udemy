"""A world index as circles in a jar: every area is a true share of the money. Ten named holdings, and 1,239 others drawn at their average size.

    python3 episodes/fifty-coins/bake/cross.py        writes assets/cross.json (needs numpy and scipy)

Source: MSCI World Index factsheet, 30 November 2026 (1,249 constituents). The jar is 1,000 wide; circles settle under gravity, the big ones first.
"""
import json
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

TOP = [("Apple", 5.99), ("Nvidia", 4.04), ("Microsoft", 3.96), ("Amazon", 2.89), ("Alphabet A", 2.00), ("Broadcom", 1.69), ("Meta", 1.60), ("Alphabet C", 1.57), ("Tesla", 1.36), ("Eli Lilly", 1.29)]
N, W, K, FILL = 1249, 1000.0, 90.0, 0.80      # K: corner radius of the jar, FILL: share of the liquid that is circles once settled (only used for the size)
share = np.array([w for _, w in TOP] + [(100 - sum(w for _, w in TOP)) / (N - 10)] * (N - 10)); H = 1080.0
r = np.sqrt(share / 100 * W * H * FILL / np.pi); rng = np.random.default_rng(7); p = np.empty((N, 2))
xs = [230, 640, 420, 800, 140, 880, 560, 330, 720, 500]; ys = [150, 130, 330, 330, 380, 520, 470, 540, 600, 650]      # y up from the bottom
p[:10] = np.c_[xs, ys]; p[10:] = np.c_[rng.uniform(15, W - 15, N - 10), rng.uniform(20, 1500, N - 10)]; m = np.where(np.arange(N) < 10, 30.0, 1.0); q = p.copy(); pad = 0.6
for it in range(1700):
    v = (p - q) * (0.92 if it < 1300 else 0.3); q = p.copy(); p = p + v + [0, -0.55 if it < 1000 else -0.08 if it < 1300 else 0]
    for _ in range(4 if it < 1300 else 8):
        big = [(i, j) for i in range(10) for j in np.nonzero((np.hypot(*(p - p[i]).T) < r[i] + r + pad) & (np.arange(N) > i))[0]]
        sm = cKDTree(p[10:]).query_pairs(2 * r[-1] + pad, output_type="ndarray") + 10; pr = np.vstack([sm, np.array(big, int).reshape(-1, 2)]); a, b = pr.T; d = p[b] - p[a]; L = np.maximum(np.hypot(*d.T), 1e-6); o = r[a] + r[b] + pad - L; k = o > 0
        a, b, d, L, o = a[k], b[k], d[k], L[k], o[k]; n = d / L[:, None] * o[:, None] * 0.55; wa, wb = 1 / m[a], 1 / m[b]; s = (wa + wb)[:, None]; np.add.at(p, a, -n * wa[:, None] / s); np.add.at(p, b, n * wb[:, None] / s)
        p[:, 0] = np.clip(p[:, 0], r, W - r); p[:, 1] = np.maximum(p[:, 1], r)
        for sx, cx in ((-1, K), (1, W - K)):      # the round corners at the bottom
            c = (sx * (p[:, 0] - cx) > 0) & (p[:, 1] < K) & (r < K); e = p[c] - [cx, K]; l = np.hypot(*e.T); f = l > K - r[c]; e[f] *= ((K - r[c][f]) / l[f])[:, None]; p[c] = e + [cx, K]
over = cKDTree(p[10:]).query_pairs(2 * r[-1] * 0.9)
top = float((p[:, 1] + r).max()); print("height", round(top), "bad overlaps", len(over), "speed", round(float(np.hypot(*(p - q).T).mean()), 3), "areas: ten", round(float((r[:10] ** 2).sum() / (r ** 2).sum() * 100), 2), "%")
out = {"w": W, "h": round(top), "corner": K, "names": [n for n, _ in TOP], "share": [w for _, w in TOP], "c": [[round(float(x), 1), round(float(y), 1), round(float(z), 2)] for (x, y), z in zip(p, r)]}
(Path(__file__).parents[1] / "assets/cross.json").write_text(json.dumps(out, separators=(",", ":")))
