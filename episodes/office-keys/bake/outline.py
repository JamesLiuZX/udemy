"""Outlines of cut paper: SVG path data in, shapes out (shapely). Needs numpy and shapely, no Blender."""
import re, math
import numpy as np
from shapely.geometry import Polygon, MultiPolygon, LineString, box as sbox
from shapely.ops import unary_union
from shapely import affinity

# ------------------------------------------------------------------ outlines
NUM = re.compile(r'[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?')
ARGS = dict(M=2, L=2, H=1, V=1, C=6, S=4, Q=4, T=2, A=7, Z=0)

def rings(d, step=5.0):
    """SVG path data -> list of closed rings of points. step: how long the pieces of a curve are, in px."""
    out, cur, p, start, last = [], [], (0., 0.), (0., 0.), None
    for c, body in re.findall(r'([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)', d):
        v = [float(x) for x in NUM.findall(body)]; U = c.upper(); rel = c != U; n = ARGS[U]
        if U == 'Z':
            if len(cur) > 2: out.append(cur)
            cur = []; p = start; last = None; continue
        for k in range(0, len(v), n):
            a = v[k:k + n]
            if U == 'H': a = [a[0] + (p[0] if rel else 0), p[1]]
            elif U == 'V': a = [p[0], a[0] + (p[1] if rel else 0)]
            elif U == 'A': a = a[:5] + [a[5] + (p[0] if rel else 0), a[6] + (p[1] if rel else 0)]
            elif rel: a = [q + p[i % 2] for i, q in enumerate(a)]
            if U == 'M' and k == 0:
                if len(cur) > 2: out.append(cur)
                p = start = (a[0], a[1]); cur = [p]; last = None; continue
            if not cur: cur = [p]
            if U in 'MLHV': cur.append((a[0], a[1])); last = None
            elif U in 'CSQT':
                if U == 'C': c1, c2, e = a[0:2], a[2:4], a[4:6]
                elif U == 'S': c1 = (2 * p[0] - last[1][0], 2 * p[1] - last[1][1]) if last and last[0] == 'C' else p; c2, e = a[0:2], a[2:4]
                else:
                    q = a[0:2] if U == 'Q' else ((2 * p[0] - last[1][0], 2 * p[1] - last[1][1]) if last and last[0] == 'Q' else p); e = a[2:4] if U == 'Q' else a[0:2]
                    c1 = (p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1])); c2 = (e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1]))
                L = math.dist(p, c1) + math.dist(c1, c2) + math.dist(c2, e); m = max(2, int(L / step))
                for i in range(1, m + 1): t = i / m; s = 1 - t; cur.append(tuple(s ** 3 * p[j] + 3 * s * s * t * c1[j] + 3 * s * t * t * c2[j] + t ** 3 * e[j] for j in (0, 1)))
                last = ('C', c2) if U in 'CS' else ('Q', q)
            elif U == 'A':
                rx, ry, phi, fa, fs, x, y = a; rx, ry = abs(rx), abs(ry); f = math.radians(phi); co, si = math.cos(f), math.sin(f); dx, dy = (p[0] - x) / 2, (p[1] - y) / 2; x1, y1 = co * dx + si * dy, -si * dx + co * dy
                l = (x1 / rx) ** 2 + (y1 / ry) ** 2; k2 = math.sqrt(l) if l > 1 else 1; rx, ry = rx * k2, ry * k2; num = max(0, rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1); g = math.sqrt(num / (rx * rx * y1 * y1 + ry * ry * x1 * x1 + 1e-12)) * (-1 if fa == fs else 1)
                cx, cy = g * rx * y1 / ry, -g * ry * x1 / rx; X, Y = co * cx - si * cy + (p[0] + x) / 2, si * cx + co * cy + (p[1] + y) / 2; a0 = math.atan2((y1 - cy) / ry, (x1 - cx) / rx); a1 = math.atan2((-y1 - cy) / ry, (-x1 - cx) / rx); da = a1 - a0
                if fs and da < 0: da += math.tau
                if not fs and da > 0: da -= math.tau
                m = max(3, int(abs(da) * max(rx, ry) / step))
                for i in range(1, m + 1): t = a0 + da * i / m; cur.append((X + rx * math.cos(t) * co - ry * math.sin(t) * si, Y + rx * math.cos(t) * si + ry * math.sin(t) * co))
                last = None
            p = cur[-1]
    if len(cur) > 2: out.append(cur)
    return out

def P(d, step=5.0):
    """Path data (or a shape) -> shape. Rings inside rings are holes."""
    if not isinstance(d, str): return d
    g = None
    for r in rings(d, step):
        q = Polygon(r)
        if not q.is_valid: q = q.buffer(0)
        g = q if g is None else g.symmetric_difference(q)
    return g

def rect(x, y, w, h): return sbox(x, y, x + w, y + h)
def disc(x, y, r, ry=None, n=48): return Polygon([(x + r * math.cos(math.tau * i / n), y + (ry or r) * math.sin(math.tau * i / n)) for i in range(n)])
def poly(*p): return Polygon(p)
def line(pts, w, cap=2, join=2): return LineString(pts).buffer(w / 2, cap_style=cap, join_style=join, mitre_limit=3)
def join(*g): return unary_union([P(q) for q in g])
def minus(a, *b): return P(a).difference(unary_union([P(q) for q in b]))
def shift(g, x=0, y=0, k=1, r=0, about=(0, 0), flip=False):
    g = P(g)
    if flip: g = affinity.scale(g, -1, 1, origin=(*about, 0)) if False else affinity.scale(g, -1, 1, origin=about)
    if k != 1: g = affinity.scale(g, *(k if isinstance(k, tuple) else (k, k)), origin=about)
    if r: g = affinity.rotate(g, r, origin=about)
    return affinity.translate(g, x, y)

def polys(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if isinstance(q, Polygon) and q.area > 1e-6]

def knife(g, seed=1, j=1.1, over=0, facet=0.7):
    """Cut by hand: curves become short straight cuts, corners land a pixel off, and where two cuts meet in an inner corner the blade ran a little too far (over: how far, in px)."""
    R = np.random.default_rng(seed); g = P(g).simplify(facet); out = []
    def ring(c, hole):
        q = np.array(c.coords)[:-1]; q = q + R.normal(0, j * .5, q.shape); return q
    slits = []
    for p in polys(g):
        ex, ins = ring(p.exterior, 0), [ring(i, 1) for i in p.interiors]; n = Polygon(ex, ins); out.append(n if n.is_valid else n.buffer(0))
        if over:
            for q in ins:                                                       # a window: both cuts of a corner overshoot into the paper
                m = len(q)
                for i in range(m):
                    a, b, c = q[i - 1], q[i], q[(i + 1) % m]; u, v = b - a, b - c; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
                    if min(lu, lv) < 26 or abs(np.dot(u, v) / (lu * lv)) > .75: continue
                    for w, l in ((u, lu), (v, lv)):
                        if R.random() < .72: e = b + w / l * over * R.uniform(.35, 1.2); slits.append(LineString([b - w / l * 2, e]).buffer(.8, cap_style=2))
    g = unary_union(out); return g.difference(unary_union(slits)) if slits else g
