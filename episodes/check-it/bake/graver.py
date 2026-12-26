"""The graver: a small copper-engraving and hand-colouring machine. Everything in assets/ is made with it, once.

A figure (Fig) is a piece of plate. Shapes are laid on it one after the other, each covers what lies under it. A shape knows how far every pixel is from its edge, and how high it stands (dome),
so the light from the upper left gives it a tone, and the tone gives the engraved lines their width: a line swells in the shade, thins towards the light and ends in a point.
The lines are the level lines of a map (phi), so they follow the form: hoops across a beetle's back, meridians from its head to its tail, veins of a leaf.
The colour is a second layer: pigment that lies thicker at its own edge, was put on by hand a little beside the line, and stands in the grain of the paper.

    F = Fig(-300, -200, 300, 200, k=1.2)                      # a plate from x -300 to 300 units, 1.2 pixels a unit
    e = F.shape(oval(0, 0, 200, 110))                         # cut a shape out of everything below it
    t = e.tone(dome=1)                                        # 0 light, 1 dark
    F.hatch(e, e.phi(angle=90, bulge=0.5), t, pitch=7)        # hoops
    F.contour(e, 1.2, 3.4); F.wash(e, 'red', 0.8, pool=0.5)
    F.save('x.webp')

Runs with numpy, scipy, numba and pillow; nothing here is needed to play the film.
"""
import math
import numpy as np
import scipy.ndimage as nd
import scipy.sparse as sp
import scipy.sparse.linalg as spl
from numba import njit, prange
from PIL import Image

PAPER = np.array([243, 246, 246]) / 255
INK = np.array([24, 29, 42]) / 255
# a pigment is the colour that it gives on white paper at strength 1
PIG = {k: -np.log(np.clip(np.array([int(v[i:i + 2], 16) for i in (0, 2, 4)]) / 255, 0.004, 0.999)) for k, v in dict(
    red='e2412a', deepred='a81f22', orange='f07a24', yellow='f8c51e', ochre='d99a2e', sienna='a9562a', umber='6b4a35',
    sap='8fb23a', leaf='5f9a3c', green='2f7d4b', viridian='1f7a6c', moss='7a8a35', blue='1f5f9e', sky='7fb6d9', prussian='123f66', night='0f2f55',
    steel='6f8fa8', silver='a9bcc8', grey='8b95a0', black='1c2230', rose='d9587c', violet='6d5a9c', flesh='eab79b', blush='dd7d62', straw='e9cf7c', linen='d5d9d6').items()}
LIGHT = np.array([-0.52, -0.62, 0.59])
SHADE = np.array([0.64, 0.77])


# ---------------------------------------------------------------- geometry
def spline(pts, closed=True, n=14, t=0.5):
    """A smooth line through the points (centripetal Catmull-Rom). A point given as (x, y, 'c') is a corner."""
    P = [tuple(p[:2]) for p in pts]; corner = [len(p) > 2 for p in pts]; N = len(P); out = []
    segs = range(N) if closed else range(N - 1)
    for i in segs:
        p1, p2 = np.array(P[i], float), np.array(P[(i + 1) % N], float)
        p0 = np.array(P[(i - 1) % N], float) if closed or i > 0 else 2 * p1 - p2
        p3 = np.array(P[(i + 2) % N], float) if closed or i < N - 2 else 2 * p2 - p1
        if corner[i]: p0 = p1 - (p2 - p1) * 0.6
        if corner[(i + 1) % N]: p3 = p2 + (p2 - p1) * 0.6
        d1, d2, d3 = [max(1e-6, np.hypot(*(b - a)) ** 0.5) for a, b in ((p0, p1), (p1, p2), (p2, p3))]
        m1 = (p1 - p0) / d1 - (p2 - p0) / (d1 + d2) + (p2 - p1) / d2; m2 = (p2 - p1) / d2 - (p3 - p1) / (d2 + d3) + (p3 - p2) / d3
        m1 *= d2 * 2 * t; m2 *= d2 * 2 * t
        for j in range(n):
            u = j / n; out.append((2 * u ** 3 - 3 * u * u + 1) * p1 + (u ** 3 - 2 * u * u + u) * m1 + (-2 * u ** 3 + 3 * u * u) * p2 + (u ** 3 - u * u) * m2)
    if not closed: out.append(np.array(P[-1], float))
    return np.array(out)


def oval(cx, cy, rx, ry, n=96, power=2.0, rot=0):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); c, s = np.cos(a), np.sin(a)
    x = np.sign(c) * np.abs(c) ** (2 / power) * rx; y = np.sign(s) * np.abs(s) ** (2 / power) * ry; r = math.radians(rot)
    return np.stack([cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)], 1)


def tube(pts, r, closed_ends=True, n=10):
    """The outline of a tapering limb: pts is its middle line, r the half width at each point."""
    C = spline(pts, closed=False, n=n) if len(pts) > 2 else np.linspace(pts[0], pts[-1], 24); L = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]
    R = np.interp(L / L[-1], np.linspace(0, 1, len(r)), r); T = np.gradient(C, axis=0); T /= np.hypot(T[:, 0], T[:, 1])[:, None] + 1e-9; N = np.stack([-T[:, 1], T[:, 0]], 1)
    a, b = C + N * R[:, None], C - N * R[:, None]
    if not closed_ends: return np.r_[a, b[::-1]]
    def cap(c, t, rr, s): return [c + rr * (s * t * math.cos(q) + np.array([-t[1], t[0]]) * math.sin(q)) for q in np.linspace(math.pi / 2, -math.pi / 2, 9)[1:-1]]
    return np.r_[a, np.array(cap(C[-1], T[-1], R[-1], 1)), b[::-1], np.array(cap(C[0], T[0], R[0], -1))[::-1]]


@njit(parallel=True, fastmath=True)
def _sdf(P, x0, y0, st, w, h):
    n = len(P); out = np.empty((h, w), np.float32)
    for j in prange(h):
        y = y0 + (j + 0.5) * st
        for i in range(w):
            x = x0 + (i + 0.5) * st; best = 1e18; ins = False
            for k in range(n):
                ax, ay = P[k, 0], P[k, 1]; m = k + 1 if k + 1 < n else 0; bx, by = P[m, 0], P[m, 1]; dx, dy = bx - ax, by - ay; q = dx * dx + dy * dy
                u = 0.0 if q == 0 else ((x - ax) * dx + (y - ay) * dy) / q; u = 0.0 if u < 0 else 1.0 if u > 1 else u
                ex, ey = x - ax - u * dx, y - ay - u * dy; d = ex * ex + ey * ey
                if d < best: best = d
                if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: ins = not ins
            out[j, i] = math.sqrt(best) if ins else -math.sqrt(best)
    return out


@njit(fastmath=True)
def _stroke(out, P, R, k, x0, y0):
    """Draws a swelling line into out (coverage 0..1). P in units, R half widths in pixels."""
    h, w = out.shape
    for s in range(len(P) - 1):
        ax, ay, bx, by = (P[s, 0] - x0) * k, (P[s, 1] - y0) * k, (P[s + 1, 0] - x0) * k, (P[s + 1, 1] - y0) * k; ra, rb = R[s], R[s + 1]; m = max(ra, rb) + 1.5
        i0, i1 = int(max(0, math.floor(min(ax, bx) - m))), int(min(w, math.ceil(max(ax, bx) + m))); j0, j1 = int(max(0, math.floor(min(ay, by) - m))), int(min(h, math.ceil(max(ay, by) + m)))
        dx, dy = bx - ax, by - ay; q = dx * dx + dy * dy
        for j in range(j0, j1):
            for i in range(i0, i1):
                x, y = i + 0.5, j + 0.5; u = 0.0 if q == 0 else ((x - ax) * dx + (y - ay) * dy) / q; u = 0.0 if u < 0 else 1.0 if u > 1 else u
                d = math.hypot(x - ax - u * dx, y - ay - u * dy); c = 0.5 + ra + (rb - ra) * u - d; c = 0.0 if c < 0 else 1.0 if c > 1 else c
                if c > out[j, i]: out[j, i] = c


@njit(fastmath=True)
def _dots(out, tone, mask, cell, rmax, rnd, thr):
    h, w = out.shape; n, m = int(h / cell) + 1, int(w / cell) + 1; q = 0
    for a in range(n):
        for b in range(m):
            r1, r2, r3 = rnd[q % len(rnd)], rnd[(q + 1) % len(rnd)], rnd[(q + 2) % len(rnd)]; q += 3
            x, y = (b + (0.25 if a % 2 else 0.75) + (r1 - 0.5) * 0.55) * cell, (a + 0.5 + (r2 - 0.5) * 0.55) * cell; i, j = int(x), int(y)
            if i < 0 or j < 0 or i >= w or j >= h or mask[j, i] < 0.5: continue
            t = tone[j, i]
            if t < thr * (0.7 + 0.6 * r3): continue
            r = rmax * min(1.0, t) ** 0.5
            for jj in range(max(0, int(y - r - 1)), min(h, int(y + r + 2))):
                for ii in range(max(0, int(x - r - 1)), min(w, int(x + r + 2))):
                    c = 0.5 + r - math.hypot(ii + 0.5 - x, jj + 0.5 - y); c = 0.0 if c < 0 else 1.0 if c > 1 else c
                    if c > out[jj, ii]: out[jj, ii] = c


def noise(shape, cell, seed=1, octaves=1, fall=0.5):
    """Smooth noise, about -1 to 1, with bumps of `cell` pixels."""
    R = np.random.default_rng(int(seed)); out = np.zeros(shape, np.float32); a, tot = 1.0, 0
    for o in range(octaves):
        c = max(1.0, cell / 2 ** o); g = R.standard_normal((int(shape[0] / c) + 4, int(shape[1] / c) + 4)).astype(np.float32)
        def side(n): t = np.arange(n) / c + 1; i = t.astype(int); f = (t - i).astype(np.float32); return i, np.stack([(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6])
        (i, wy), (j, wx) = side(shape[0]), side(shape[1]); r = sum(wy[k][:, None] * g[i - 1 + k] for k in range(4)); out += a * sum(r[:, j - 1 + k] * wx[k][None] for k in range(4)); tot += a; a *= fall
    return out / tot * 2.2


def grain(shape, seed=3):
    """The tooth of the paper: fine, uneven, a little woven."""
    R = np.random.default_rng(seed); g = R.standard_normal(shape).astype(np.float32); f = nd.gaussian_filter(g, 0.9) * 2.4 + nd.gaussian_filter(g, (2.2, 2.2)) * 4.2; return np.clip(f / 2.6, -1, 1)


sm = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a + 1e-9), 0, 1))


# ---------------------------------------------------------------- the plate
class Fig:
    def __init__(s, x0, y0, x1, y1, k=1.0, ss=2, seed=1):
        s.k0, s.ss, s.k, s.x0, s.y0 = k, ss, k * ss, x0, y0; s.w, s.h = int(math.ceil((x1 - x0) * k)), int(math.ceil((y1 - y0) * k)); s.full = (s.h * ss, s.w * ss); s.seed = seed
        s.xs = ((np.arange(s.w * ss) + 0.5) / s.k + x0).astype(np.float32); s.ys = ((np.arange(s.h * ss) + 0.5) / s.k + y0).astype(np.float32)
        s.ink = np.zeros(s.full, np.float32); s.body = np.zeros(s.full, np.float32); s.ab = np.zeros(s.full + (3,), np.float32); s.tooth = grain(s.full, seed + 11)

    def u(s, px): return px * s.ss                                             # a length in final pixels, in the pixels we work with
    def window(s, P, pad):
        """The slice of the plate that holds the points, and pad pixels more."""
        q = pad * s.ss; x, y = (P[:, 0] - s.x0) * s.k, (P[:, 1] - s.y0) * s.k; c = lambda v, m: int(min(m, max(0, v))); return slice(c(y.min() - q, s.full[0]), c(y.max() + q + 1, s.full[0])), slice(c(x.min() - q, s.full[1]), c(x.max() + q + 1, s.full[1]))

    def shape(s, poly, cover=True, body=True, pad=14):
        """Lay a shape on the plate. cover: it hides the lines and the colour of what is below. body: it stands on paper of its own, so nothing behind the figure shines through."""
        S = Shape(s, np.asarray(poly, float), pad)
        if cover: s.ink[S.win] *= 1 - S.m; s.ab[S.win] *= 1 - S.m[..., None]
        if body: s.body[S.win] = np.maximum(s.body[S.win], S.m)
        return S

    # ------------------------------------------------------------ lines
    def hatch(s, S, phi, tone, pitch=7.0, lo=0.14, hi=0.62, gamma=1.0, jitter=0.10, wob=0.16, beads=None, least=0.55, where=None, drop=0.55, seed=0, breaks=0.0, along=None, cut=1.3):
        """Engraved lines. phi: a map in units; its level lines, `pitch` pixels apart where phi runs evenly, are the lines. tone: 0..1. Below lo there is no line, at 1 a line fills `hi` of its lane.
        beads: (length in px, tone) below that tone the line falls apart into dots. drop: where lanes get narrower than this share of the pitch every second line stops, as an engraver does.
        along: the map that runs along the lines (for beads and breaks); without it x or y is used, whichever fits."""
        if S.small: return
        R = np.random.default_rng(1000 + s.seed * 7 + seed); p = s.u(pitch); sh = S.m.shape; f = (phi * s.k / p + wob * noise(sh, p * 9, s.seed + 31 + seed)).astype(np.float32)
        gy, gx = np.gradient(phi * s.k / p); g = np.hypot(gx, gy) + 1e-6; lane = np.minimum(1 / g, p * 2.6)                                    # width of a lane, in pixels
        lev = np.clip(np.floor(np.log2(np.maximum(1e-6, p * drop / lane)) + 1), 0, 5).astype(int); step = 2.0 ** lev
        i = np.round(f / step) * step; dist = np.abs(f - i) / g; lane = lane * step; idx = (i % 997).astype(int)
        t = tone + (R.random(997).astype(np.float32)[idx] - 0.5) * 2 * jitter; c = np.clip((t - lo) / (1 - lo), 0, 1) ** gamma; wd = lane * hi * c * (1 + 0.16 * noise(sh, p * 1.6, s.seed + 47 + seed))
        if beads or breaks:
            a = (S.X if np.abs(gy).mean() > np.abs(gx).mean() else S.Y) * s.k if along is None else along * s.k; off = R.random(997).astype(np.float32)[idx]
            if beads: bl = s.u(beads[0]); u = np.abs(((a / bl + off * 7) % 1) - 0.5) * 2; fill = np.clip((t - lo) / (beads[1] - lo + 1e-6), 0, 1); wd = np.where(t < beads[1], np.maximum(wd, s.u(least) * 2.4) * sm(0, 0.35, fill * 1.15 + 0.12 - u), wd)
            if breaks: bl = s.u(90); u = (a / bl + off * 13) % 1; wd = wd * (1 - sm(1 - breaks - 0.05, 1 - breaks, u) * (1 - sm(0.97, 1, u)))
        wd = np.where(c > 0, np.maximum(wd, 0), 0); ink = np.clip(0.5 + wd / 2 - dist, 0, 1) * sm(s.u(least) * 0.5, s.u(least) * cut, wd) * S.m
        if where is not None: ink = ink * where
        s.ink[S.win] = np.maximum(s.ink[S.win], ink)

    def contour(s, S, thin=1.1, thick=3.2, seed=0, noise_=0.22, where=None, inset=0.35, lift=0.0):
        """The outline: thin towards the light, thick in the shade. lift: share of the lit edge at which the graver was lifted, so that the line is open there."""
        if S.small: return
        d = S.dd; gy, gx = np.gradient(nd.gaussian_filter(d, 1.2)); g = np.hypot(gx, gy) + 1e-6; sh = np.clip((-gx * SHADE[0] - gy * SHADE[1]) / g, -1, 1); w = s.u(thin) + s.u(thick - thin) * np.clip(sh, 0, 1) ** 1.4
        w = w * (1 + noise_ * noise(d.shape, s.u(26), s.seed + 71 + seed)) * (1 - sm(1 - lift, 1 - lift * 0.4, -sh + 0.25 * noise(d.shape, s.u(50), s.seed + 5 + seed)) if lift else 1); ink = np.clip(0.5 + w / 2 - np.abs(d - w * inset), 0, 1) * (w > 0.4)
        if where is not None: ink = ink * where
        s.ink[S.win] = np.maximum(s.ink[S.win], ink)

    def _lay(s, many, clip, erase):
        if clip is not None: win = clip.win
        else: A = np.concatenate([p for p, r in many]); win = s.window(A, 6)
        lay = np.zeros((win[0].stop - win[0].start, win[1].stop - win[1].start), np.float32)
        if lay.size == 0: return
        for P, r in many: _stroke(lay, P.astype(np.float64), r.astype(np.float64), s.k, s.x0 + win[1].start / s.k, s.y0 + win[0].start / s.k)
        if clip is not None: lay *= clip.m
        if erase: s.ink[win] *= 1 - lay
        else: s.ink[win] = np.maximum(s.ink[win], lay)

    def _line(s, P, w):
        L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; return P, np.interp(L / (L[-1] + 1e-9), np.linspace(0, 1, len(w)), w) * s.ss / 2
    def stroke(s, pts, w=(1.0, 2.4, 0.8), smooth=True, clip=None, wob=0.0, seed=0, erase=False, n=12):
        """One line of the graver through the points, its width in px along the way. erase: a line of bare paper instead."""
        P = spline(pts, closed=False, n=n) if smooth and len(pts) > 2 else np.asarray([p[:2] for p in pts], float)
        if len(P) < 3: P = np.linspace(P[0], P[-1], 12)
        if wob: R = np.random.default_rng(seed + 5); q = np.cumsum(R.standard_normal((len(P), 2)), 0) * wob / max(1, len(P)) ** 0.5; P = P + q - np.linspace(0, 1, len(P))[:, None] * q[-1]
        s._lay([s._line(P, w)], clip, erase); return P
    def strokes(s, many, clip=None, erase=False):
        """Many strokes at once: a list of (points, widths)."""
        many = [s._line(np.asarray(P, float), w) for P, w in many if len(P) > 1]
        if many: s._lay(many, clip, erase)

    def type(s, text, font, size, at, rot=0.0, clip=None, flat=1.0, erase=False, colour=None):
        """Printed letters. font: a ttf file. size: the em in units. at: the middle of the letters, in units."""
        from PIL import ImageDraw, ImageFont
        px = size * s.k; f = ImageFont.truetype(font, int(max(8, px))); l, t, r, b = f.getbbox(text); im = Image.new('L', (r - l + 8, b - t + 8), 0); ImageDraw.Draw(im).text((4 - l, 4 - t), text, 255, font=f); im = im.resize((im.width, max(1, int(im.height * flat)))) if flat != 1 else im
        im = im.rotate(-rot, Image.BICUBIC, expand=True); x, y = int((at[0] - s.x0) * s.k - im.width / 2), int((at[1] - s.y0) * s.k - im.height / 2); lay = np.zeros(s.full, np.float32); a = np.asarray(im, np.float32) / 255; y0, x0, y1, x1 = max(0, y), max(0, x), min(s.full[0], y + a.shape[0]), min(s.full[1], x + a.shape[1])
        if y1 <= y0 or x1 <= x0: return lay
        lay[y0:y1, x0:x1] = a[y0 - y:y1 - y, x0 - x:x1 - x]
        if clip is not None: c = np.zeros(s.full, np.float32); c[clip.win] = clip.m; lay *= c
        if colour is not None: s.ab += lay[..., None] * PIG[colour]; return lay
        s.ink = s.ink * (1 - lay) if erase else np.maximum(s.ink, lay)
        if erase: s.ab *= 1 - lay[..., None]                                    # bare paper: no line and no colour
        return lay

    def stipple(s, S, tone, cell=6.0, r=1.5, thr=0.12, seed=0, where=None):
        R = np.random.default_rng(s.seed + 900 + seed); lay = np.zeros(S.m.shape, np.float32); _dots(lay, tone.astype(np.float32), (S.m if where is None else S.m * where).astype(np.float32), s.u(cell), s.u(r), R.random(9973).astype(np.float32), thr); s.ink[S.win] = np.maximum(s.ink[S.win], lay)

    def fur(s, S, ang, tone, cell=7, length=22, w=1.4, seed=0, where=None, lo=0.1, curl=0.2, erase=False, spread=0.5):
        """Short tapering hairs. ang: the way they lie in radians, a number or a map."""
        R = np.random.default_rng(s.seed + 300 + seed); m = S.m if where is None else S.m * where; many = []; c = s.u(cell); H, W = m.shape; X0, Y0 = S.X[0, 0], S.Y[0, 0]
        for y in np.arange(c / 2, H, c):
            for x in np.arange(c / 2, W, c):
                a, b = x + (R.random() - 0.5) * c, y + (R.random() - 0.5) * c; i, j = int(np.clip(a, 0, W - 1)), int(np.clip(b, 0, H - 1))
                if m[j, i] < 0.5 or tone[j, i] < lo + 0.5 * R.random(): continue
                an = (ang if np.isscalar(ang) else ang[j, i]) + (R.random() - 0.5) * spread; ll = s.u(length) * (0.6 + 0.7 * R.random()); q = (R.random() - 0.5) * curl * 2
                many.append(([((a + math.cos(an + q * u) * ll * u) / s.k + X0, (b + math.sin(an + q * u) * ll * u) / s.k + Y0) for u in (0, 0.35, 0.7, 1)], [w * (0.6 + 0.6 * tone[j, i]), w, 0.2]))
        s.strokes(many, erase=erase)

    # ------------------------------------------------------------ colour
    def wash(s, S, pig, strength=0.8, pool=0.45, edge=9, slip=(1.6, -1.2), rag=1.7, bloom=0.22, tone=None, shade=0.35, light=0.0, where=None, seed=0, soft=0.0, grainy=0.10, crisp=0.05, keep=None):
        """Pigment on a shape. pool: how much of it dries at the edge. slip: how far the hand was beside the line, in px. rag: how uneven the edge is. bloom: wet unevenness. tone and shade: more paint in the shade.
        light: how much bare paper is left where the light falls. where: a map 0..1 that says where the brush went, with an edge as sharp as crisp. keep: a map 0..1 of places that stay bare paper. soft: px of a wet edge."""
        if S.small: return S.m
        sh = S.m.shape; d = nd.shift(S.dd, (s.u(slip[1]), s.u(slip[0])), order=1, mode='nearest') if any(slip) else S.dd
        d = d + s.u(rag) * (noise(sh, s.u(34), s.seed + 201 + seed) + 0.5 * noise(sh, s.u(9), s.seed + 202 + seed)); m = sm(-s.u(0.8 + soft), s.u(0.8 + soft), d)
        D = 0.72 + pool * np.exp(-np.clip(d, 0, None) / s.u(edge * 0.35)) + bloom * noise(sh, s.u(70), s.seed + 203 + seed, 3)
        if where is not None: w = where + 0.10 * noise(sh, s.u(22), s.seed + 207 + seed); D = D + pool * 0.7 * np.exp(-(np.maximum(0, w - 0.5) / 0.10) ** 2); m = m * sm(0.5 - crisp, 0.5 + crisp, w)
        if keep is not None: w = keep + 0.10 * noise(sh, s.u(16), s.seed + 208 + seed); D = D + pool * 0.5 * np.exp(-(np.maximum(0, 0.5 - w) / 0.10) ** 2); m = m * (1 - sm(0.5 - crisp, 0.5 + crisp, w))
        if tone is not None: D = D + shade * (tone - 0.35); D = D * (1 - light * sm(0.30, 0.02, tone))
        D = np.clip(D, 0, None) * (1 + grainy * s.tooth[S.win]); p = PIG[pig] if isinstance(pig, str) else pig; s.ab[S.win] += ((m * strength * D)[..., None] * p).astype(np.float32); return m

    # ------------------------------------------------------------ out
    def flat(s, colour=True, base=True):
        """The finished picture with its transparency. colour False: the print before anybody has coloured it."""
        def f(a): return a if s.ss == 1 else a[:a.shape[0] // s.ss * s.ss, :a.shape[1] // s.ss * s.ss].reshape((a.shape[0] // s.ss, s.ss, a.shape[1] // s.ss, s.ss) + a.shape[2:]).mean((1, 3))
        ink, body = f(np.clip(s.ink, 0, 1)), f(np.clip(s.body, 0, 1)) * (1 if base else 0); T = np.exp(-f(s.ab)) if colour else np.ones(ink.shape + (3,), np.float32)
        out = 1 - T.min(-1); a0 = body + (1 - body) * out; col = np.where((a0 > 1e-4)[..., None], (body[..., None] * PAPER * T + (1 - body[..., None]) * (T - (1 - out[..., None])) * PAPER) / np.maximum(a0, 1e-4)[..., None], PAPER)
        a = ink + a0 * (1 - ink); rgb = np.where((a > 1e-4)[..., None], (INK * ink[..., None] + col * (a0 * (1 - ink))[..., None]) / np.maximum(a, 1e-4)[..., None], INK); return np.clip(np.dstack([rgb, a]), 0, 1)

    def image(s, colour=True, base=True): return Image.fromarray((s.flat(colour, base) * 255 + 0.5).astype(np.uint8), 'RGBA')
    def save(s, path, colour=True, q=84, base=True): im = s.image(colour, base); im.save(path, quality=q, alpha_quality=92, method=6); return im


class Shape:
    def __init__(s, F, poly, pad=14):
        s.F, s.P = F, poly; s.win = F.window(poly, pad); ys, xs = F.ys[s.win[0]], F.xs[s.win[1]]; s.X, s.Y = np.meshgrid(xs, ys)
        s.dd = _sdf(poly.astype(np.float64), F.x0 + s.win[1].start / F.k, F.y0 + s.win[0].start / F.k, 1 / F.k, len(xs), len(ys)) * F.k; s.d = s.dd / F.ss; s.m = np.clip(0.5 + s.dd, 0, 1); s._z = None; s.small = min(s.m.shape) < 4                 # (almost) nothing of it is on the plate

    @property
    def z(s):
        """The height of a soft skin blown up over the shape, in pixels: over a circle it is half a ball."""
        if s._z is None and s.small: s._z = np.zeros_like(s.dd)
        if s._z is None:
            F = s.F; H, W = s.dd.shape; q = max(1, int(max(H, W) / 150)); d = np.maximum(s.dd, 0)[q // 2::q, q // 2::q] / q; ins = d > 0.35; n = int(ins.sum())
            if n < 12: s._z = np.sqrt(np.maximum(s.dd, 0) * max(1, s.dd.max())); return s._z
            idx = -np.ones((ins.shape[0] + 2, ins.shape[1] + 2), int); idx[1:-1, 1:-1][ins] = np.arange(n); r, c = np.where(ins); A = [sp.diags([4.0 * np.ones(n)], [0])]
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)): j = idx[r + 1 + dr, c + 1 + dc]; k = j >= 0; A.append(sp.coo_matrix((-np.ones(k.sum()), (np.arange(n)[k], j[k])), shape=(n, n)))
            h = np.zeros(ins.shape); h[ins] = spl.spsolve(sum(A).tocsc(), 4.0 * np.ones(n)); g = np.where(ins, h / np.maximum(d, 0.35), 0); w = nd.gaussian_filter(ins.astype(float), 1.6); gg = np.where(ins, g, nd.gaussian_filter(g, 1.6) / np.maximum(w, 1e-3) * (w > 1e-3))
            G = _up(gg, (H, W), q); s._z = np.sqrt(np.maximum(G * np.maximum(s.dd, 0) * q, 0)).astype(np.float32)
        return s._z

    def tone(s, dome=1.0, z=None, light=LIGHT, rim=0.32, rimw=0.10, gain=1.15, add=0.0, blur=1.0):
        """How dark each place is. dome: how round the shape is (0 flat). z: a height map of your own, in px. rim: the light that the ground throws back into the shaded edge."""
        if s.small: return np.zeros_like(s.m)
        F = s.F; Z = (s.z * dome if z is None else z); Z = nd.gaussian_filter(Z, blur * F.ss) if blur else Z; gy, gx = np.gradient(Z); n = 1 / np.sqrt(1 + gx * gx + gy * gy); l = light / np.linalg.norm(light); lam = (-gx * l[0] - gy * l[1] + l[2]) * n
        t = np.clip((1 - lam) * gain - 0.10 + add, 0, 1.3)
        if rim: R = max(4.0, float(s.dd.max())); side = np.clip((gx * l[0] + gy * l[1]) * n * 1.6, 0, 1); t = t * (1 - rim * np.exp(-(np.maximum(s.dd, 0) / (R * rimw * 2)) ** 2) * side)
        return np.clip(t, 0, 1).astype(np.float32)

    def phi(s, angle=0, bulge=0.0, z=None, bend=None):
        """A family of lines. angle: the direction in which one line follows the other (0: to the right, so the lines stand upright). bulge: how far the height of the form bends them."""
        a = math.radians(angle); f = s.X * math.cos(a) + s.Y * math.sin(a)
        if bulge and not s.small: f = f - (s.z if z is None else z) / s.F.k * bulge
        if bend is not None: f = f + bend
        return f.astype(np.float32)

    def axis(s, pts, n=60):
        """Coordinates along a middle line: v along it and u across it, both in units."""
        if s.small: return np.zeros_like(s.m), np.zeros_like(s.m)
        F = s.F; C = spline(pts, closed=False, n=max(6, n // max(1, len(pts) - 1))) if len(pts) > 2 else np.linspace(pts[0][:2], pts[-1][:2], n); L = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]; q = 3 * F.ss; X, Y = s.X[::q, ::q], s.Y[::q, ::q]
        D = (X[..., None] - C[:, 0]) ** 2 + (Y[..., None] - C[:, 1]) ** 2; i = D.argmin(-1); T = np.gradient(C, axis=0); T /= np.hypot(T[:, 0], T[:, 1])[:, None]; ex, ey = X - C[i, 0], Y - C[i, 1]; v = L[i] + ex * T[i, 0] + ey * T[i, 1]; u = -ex * T[i, 1] + ey * T[i, 0]
        return _up(v, s.X.shape, q, 0.5), _up(u, s.X.shape, q, 0.5)


def dome(S, poly):
    """The height of a larger form of which the shape S is only a piece (one back under two wing cases)."""
    F = S.F; P = np.asarray(poly, float); a, b = P.min(0) - 20, P.max(0) + 20; big = Fig(a[0], a[1], b[0], b[1], k=F.k0, ss=F.ss); W = Shape(big, P, pad=20); Z = np.zeros(big.full, np.float32); Z[W.win] = W.z
    return nd.map_coordinates(Z, [(S.Y - a[1]) * F.k - .5, (S.X - a[0]) * F.k - .5], order=1, mode='constant').astype(np.float32)


def _up(a, shape, q, mid=None):
    """Make a coarse map as large as the plate again, smoothly. The coarse point i stands at pixel q // 2 + i q (or at i q)."""
    o = q // 2 if mid is None else 0; y = np.clip((np.arange(shape[0]) - o) / q, 0, a.shape[0] - 1); x = np.clip((np.arange(shape[1]) - o) / q, 0, a.shape[1] - 1); a = np.asarray(a, np.float32); i, j = np.minimum(y.astype(int), max(0, a.shape[0] - 2)), np.minimum(x.astype(int), max(0, a.shape[1] - 2)); fy, fx = (y - i)[:, None].astype(np.float32), (x - j)[None].astype(np.float32)
    i1, j1 = np.minimum(i + 1, a.shape[0] - 1), np.minimum(j + 1, a.shape[1] - 1); b = (a[i][:, j] * (1 - fx) + a[i][:, j1] * fx) * (1 - fy) + (a[i1][:, j] * (1 - fx) + a[i1][:, j1] * fx) * fy; return nd.uniform_filter(b, max(1, q))
