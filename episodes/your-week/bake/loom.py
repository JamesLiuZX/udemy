"""The loom and the lamp of the film "your week": cloth woven thread by thread as a height map, then lit once by one low light from the left.

Everything soft in this film is a height map H (in pixels), a colour C (linear light) and the direction A in which its threads run. weave() makes them, pad() lifts the cloth between
its seams, lamp() turns them into a picture. The same lamp stands in light.js for whatever is sewn, woven or cut in the browser: change one and you have to change the other.

    python3 -m venv v && v/bin/pip install numpy scipy numba pillow        what the scripts in this folder need
"""
import os
os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
from numba import njit, prange
from scipy import ndimage as ndi

# ------------------------------------------------------------------ small tools
def lin(c):
    """'#rrggbb' -> linear light."""
    if isinstance(c, str): c = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = np.asarray(c, np.float32); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(np.float32)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)

@njit(fastmath=True, cache=True)
def h2(i, j, s):
    """A repeatable random number 0..1 for a pair of whole numbers."""
    n = (i * 374761393 + j * 668265263 + s * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffffff) / 16777216.0

@njit(fastmath=True, cache=True)
def vn(x, y, s):
    """Smooth noise 0..1."""
    i = int(np.floor(x)); j = int(np.floor(y)); u = x - i; v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v

@njit(fastmath=True, cache=True)
def vn1(x, s): i = int(np.floor(x)); u = x - i; u = u * u * (3 - 2 * u); return h2(i, 0, s) * (1 - u) + h2(i + 1, 0, s) * u

def soft(h, w, sig, seed, wrap=False):
    """Soft blotches with mean 0 and deviation 1. sig: how large they are, in pixels."""
    k = max(1, int(sig // 3)); r = np.random.default_rng(seed); a = ndi.gaussian_filter(r.normal(0, 1, (h // k + 8, w // k + 8)), sig / k, mode='wrap' if wrap else 'nearest'); a = (a - a.mean()) / a.std()
    return (ndi.zoom(a, k, order=1) if k > 1 else a)[:h, :w].astype(np.float32)

# ------------------------------------------------------------------ the loom
@njit(parallel=True, fastmath=True, cache=True)
def _weave(H, C, A, W, DX, DY, warp, weft, pw, pf, rw, rf, amp, slub, twist, fuzz, tone, seed, relief):
    """Every pixel asks the three warps and the three wefts round it which of them lies on top."""
    hh, ww = H.shape; m, n = W.shape; N, M = warp.shape[0], weft.shape[0]
    for y in prange(hh):
        for x in range(ww):
            X = x + DX[y, x]; Y = y + DY[y, x]; i0 = int(np.floor(X / pw)); j0 = int(np.floor(Y / pf)); best = -1e9; col = 0; kind = 0; idx = 0; al = 0.; cr = 0.
            for d in (-1, 0, 1):
                i = i0 + d; xc = (i + .5) * pw + (vn1(Y / (pf * 7) + i * 13.7, seed + 1) - .5) * pw * slub * 1.1; r = pw * .5 * rw * (1 + (vn1(Y / (pf * 11) + i * 5.1, seed + 2) - .5) * slub * 1.6); a = (X - xc) / r
                if -1 < a < 1:
                    v = Y / pf - .5; j = int(np.floor(v)); u = v - j; u = u * u * (3 - 2 * u); z0 = 1. if W[i % m, j % n] else -1.; z1 = 1. if W[i % m, (j + 1) % n] else -1.; z = (z0 * (1 - u) + z1 * u) * amp + r * np.sqrt(1 - a * a)
                    if z > best: best = z; kind = 0; idx = i; al = Y; cr = a
                j = j0 + d; yc = (j + .5) * pf + (vn1(X / (pw * 7) + j * 11.3, seed + 3) - .5) * pf * slub * 1.1; r = pf * .5 * rf * (1 + (vn1(X / (pw * 11) + j * 7.7, seed + 4) - .5) * slub * 1.6); a = (Y - yc) / r
                if -1 < a < 1:
                    v = X / pw - .5; i = int(np.floor(v)); u = v - i; u = u * u * (3 - 2 * u); z0 = -1. if W[i % m, j % n] else 1.; z1 = -1. if W[(i + 1) % m, j % n] else 1.; z = (z0 * (1 - u) + z1 * u) * amp + r * np.sqrt(1 - a * a)
                    if z > best: best = z; kind = 1; idx = j; al = X; cr = a
            if best < -1e8: best = -amp * 1.6; kind = 2
            p = pw if kind == 0 else pf; tw = np.sin(6.2832 * (al / (p * .92) + cr * .55 + h2(idx, kind, seed))) if twist > 0 else 0.
            fb = vn(al / (p * 1.6) + cr * .7, idx * 3.1 + cr * 3.2, seed + 9) - .5; long_ = vn1(al / (p * 9) + idx * 3.3, seed + 6) - .5
            H[y, x] = H[y, x] * relief + best + tw * twist * p * .06 + fb * fuzz * p * .22
            if kind == 0: c = warp[idx % N]; A[y, x] = 1.5708
            elif kind == 1: c = weft[idx % M]; A[y, x] = 0.
            else: c = warp[i0 % N]; A[y, x] = 0.
            k = (.18 if kind == 2 else 1.) * (1 + tone * (1.5 * (h2(idx, kind + 5, seed) - .5) + 1.1 * long_ + .9 * fb) + tw * twist * .05)
            for q in range(3): C[y, x, q] = c[q] * k

TWILL = lambda up, dn, sign=1, n=1: np.array([[1 if ((sign * i * n + j) % (up + dn)) < up else 0 for j in range(up + dn)] for i in range(up + dn)], np.int8)
PLAIN = np.array([[1, 0], [0, 1]], np.int8)
SATIN = np.array([[1 if (i * 2 + j) % 5 else 0 for j in range(5)] for i in range(5)], np.int8)
def herring(k=16, up=2, dn=2):
    """Twill that turns round after k warps."""
    L = up + dn; return np.array([[1 if (((i if i < k else 2 * k - 1 - i) + j) % L) < up else 0 for j in range(L)] for i in range(2 * k)], np.int8)

def threads(order, repeat=1):
    """[('#aabbcc', 12), ('#ffffff', 3)] -> the colour of every thread of one repeat."""
    return np.vstack([np.repeat(lin(c)[None], n, 0) for c, n in order] * repeat).astype(np.float32)

class Cloth:
    """A piece of cloth on the table: H height, C colour, A direction of the threads, G gloss, X and Y where each pixel lies on the cloth before it was pulled about, M the large relief below it."""
    def __init__(s, h, w, M=None): s.h, s.w = h, w; s.M = np.zeros((h, w), np.float32) if M is None else M.astype(np.float32); s.H = np.zeros((h, w), np.float32); s.C = np.zeros((h, w, 3), np.float32); s.A = np.zeros((h, w), np.float32); s.G = np.zeros((h, w), np.float32); s.X = s.Y = None
    def coords(s, seed=1, bend=9., turn=0., wob=2.2, pull=None):
        h, w = s.h, s.w; q = min(h, w) / 5; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); g = ndi.gaussian_filter(s.M, 7); gy, gx = np.gradient(g); X = xx + soft(h, w, q, seed + 21) * wob - gx * bend; Y = yy + soft(h, w, q, seed + 22) * wob - gy * bend
        if pull is not None: X = X + pull[0]; Y = Y + pull[1]
        if turn: t = np.radians(turn); X, Y = X * np.cos(t) - Y * np.sin(t), X * np.sin(t) + Y * np.cos(t)
        s.X, s.Y = X.astype(np.float32), Y.astype(np.float32); s.turn = turn; return s
    def weave(s, W=PLAIN, warp=None, weft=None, pw=9., pf=9., rw=1.12, rf=1.12, amp=None, slub=.35, twist=1., fuzz=1., tone=.22, seed=1, nap=.62, bend=9., turn=0.):
        """turn: the cloth was cut at an angle, in degrees. nap: how much of the relief of the single threads the light sees; 1 is a photograph through a magnifying glass, .6 a cloth on a table."""
        if s.X is None: s.coords(seed, bend, turn)
        f = lambda c: np.atleast_2d(lin(c) if isinstance(c, str) else c).astype(np.float32); D = np.zeros((s.h, s.w), np.float32); yy, xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32)
        _weave(D, s.C, s.A, W, s.X - xx + 9000, s.Y - yy + 9000, f(warp), f(weft), float(pw), float(pf), rw, rf, float(amp if amp is not None else .22 * (pw + pf) / 2), slub, twist, fuzz, tone, seed, 1.); s.H = s.M + D * nap; s.A += np.float32(-np.radians(s.turn)); return s
    def hairs(s, n=4000, length=(8, 40), color='#ffffff', k=.22, lift=1.2, seed=5, along=-1.): hairs(s.H, s.C, n, length, color, k, lift, seed, along, s.G); return s
    def tint(s, mask, color=None, k=1.): m = np.clip(mask, 0, 1)[..., None] * k; s.C = (s.C * (1 - m) + s.C * lin(color) * m).astype(np.float32) if color is not None else s.C; return s
    def paint(s, mask, color, k=1.): lum = s.C.mean(-1, keepdims=True); lum = lum / (ndi.gaussian_filter(lum[..., 0], 14)[..., None] + 1e-4); m = np.clip(mask, 0, 1)[..., None] * k; s.C = (s.C * (1 - m) + lin(color) * np.clip(lum, .5, 1.6) * m).astype(np.float32); return s
    def fade(s, amount=.5, color='#c3cddd', sig=16):
        """Raised folds are worn pale."""
        d = s.M - ndi.gaussian_filter(s.M, sig); d = np.clip(d / (d.std() * 2.2 + 1e-6), 0, 1) ** 1.3; m = (d * amount)[..., None]; s.C = (s.C * (1 - m) + lin(color) * (.35 + .65 * s.C / (s.C.max() + 1e-6)) * m).astype(np.float32); return s
    def lay(s, o, mask, thick=6., edge=5., ditch=4.):
        """Lay another piece o on this one. mask: distance to its edge in pixels, positive inside. The light then makes its shadow."""
        a = np.clip(mask / 1.5 + .5, 0, 1); prof = thick * (1 - np.exp(-np.clip(mask, 0, None) / edge)); micro = o.H - o.M; base = ndi.gaussian_filter(s.H, 3); s.H = np.where(a > .5, base + prof + micro, s.H - ditch * np.exp(np.clip(mask, None, 0) / 5.) * (a <= .5)).astype(np.float32); q = a[..., None]; s.C = (s.C * (1 - q) + o.C * q).astype(np.float32); s.A = np.where(a > .5, o.A, s.A).astype(np.float32); s.G = np.where(a > .5, o.G, s.G).astype(np.float32); return s
    def cord(s, pts, r=9., color='#f4f1ea', **k): cord(s.H, s.C, s.A, s.G, pts, r, color, **k); return s
    def sew(s, pts, color='#eceae2', on=15., off=8., r=3.6, seed=1, wob=.5, twist=.7):
        """Machine stitches along a line: small and even."""
        B = ndi.gaussian_filter(s.H, 4).astype(np.float32)
        for i, p in enumerate(dashes(pts, on, off, 0, wob, seed)): cord(s.H, s.C, s.A, s.G, p, r, color, seed=seed * 100 + i, M=B, twist=twist, ply=3., dark=.6)
        return s
    def dome(s, x, y, R, color, height=None, rim=.0, holes=0, hole=.13, gap=.30, gloss=.35, flat=.35, seed=1, thread=None, mark=None):
        """A button. flat: how much of it is level. rim: a raised edge. mark(u, v) -> height of a relief on it, u and v from -1 to 1."""
        height = R * .42 if height is None else height; yy, xx = np.mgrid[max(0, int(y - R * 1.6)):min(s.h, int(y + R * 1.6)), max(0, int(x - R * 1.6)):min(s.w, int(x + R * 1.6))]; sl = (slice(yy[0, 0], yy[-1, 0] + 1), slice(xx[0, 0], xx[0, -1] + 1)); u, v = (xx - x) / R, (yy - y) / R; d = np.hypot(u, v); base = float(np.median(s.H[sl])); inside = d < 1; q = np.clip((d - flat) / (1 - flat), 0, 1); z = height * np.sqrt(np.clip(1 - q ** 2.4, 0, 1)); z += rim * height * np.exp(-((d - .84) / .085) ** 2); c = np.ones_like(d) * (1 + .05 * soft(*d.shape, 9, seed))
        if holes: a = np.arange(holes) * 2 * np.pi / holes + np.pi / 4; P = [(gap * np.cos(t), gap * np.sin(t)) for t in a]
        else: P = []
        for px, py in P: e = np.hypot(u - px, v - py); z -= height * 1.1 * np.clip(1 - e / hole, 0, 1) ** .5 * (e < hole); c = np.where(e < hole * .92, .12, c)
        if mark is not None: z += mark(u, v) * height
        Hs, Cs = s.H[sl], s.C[sl]; near = np.exp(-np.clip(d - 1, 0, None) * R / 7.) * (d >= 1); Hs[:] = np.where(inside, base + height * .35 + z, Hs - near * R * .16); Cs[:] = np.where(inside[..., None], lin(color) * c[..., None], Cs); s.G[sl] = np.where(inside, gloss, s.G[sl]); s.A[sl] = np.where(inside, np.arctan2(v, u) + np.pi / 2, s.A[sl])
        if thread and holes == 4:
            M = s.H.copy() * 0 + base + height * .75
            for i, (p, q_) in enumerate((((-1, -1), (1, 1)), ((1, -1), (-1, 1)))): g = gap * R * .7071 * 1.02; cord(s.H, s.C, s.A, s.G, [(x + p[0] * g, y + p[1] * g), (x, y), (x + q_[0] * g, y + q_[1] * g)], R * .115, thread, M=M + i * R * .05, sink=R * .1, seed=seed + i, dark=0.)
        return s
    def lamp(s, **k): return lamp(s.H, s.C, s.A, s.G, **k)

@njit(fastmath=True, cache=True)
def _hairs(H, C, G, n, lo, hi, r, g, b, k, lift, seed, along):
    """Stray fibres: thin curved hairs that stand off the cloth and catch the light."""
    hh, ww = H.shape
    for q in range(n):
        x = h2(q, 1, seed) * ww; y = h2(q, 2, seed) * hh; L = lo + (hi - lo) * h2(q, 3, seed) ** 2; t = h2(q, 4, seed) * 6.2832 if along < 0 else along + (h2(q, 4, seed) - .5) * 1.3; bend = (h2(q, 5, seed) - .5) * 3.2 / max(L, 1); a = k * (.35 + .65 * h2(q, 6, seed)); up = lift * (.4 + h2(q, 7, seed)); steps = int(L * 1.4)
        for s in range(steps):
            f = s / steps; i = int(y); j = int(x)
            if 0 <= i < hh - 1 and 0 <= j < ww - 1 and G[i, j] < .3:
                e = a * (1 - (2 * f - 1) ** 4); u = x - j; v = y - i
                for di, dj, wt in ((0, 0, (1 - u) * (1 - v)), (0, 1, u * (1 - v)), (1, 0, (1 - u) * v), (1, 1, u * v)):
                    z = e * wt; C[i + di, j + dj, 0] += (r - C[i + di, j + dj, 0]) * z; C[i + di, j + dj, 1] += (g - C[i + di, j + dj, 1]) * z; C[i + di, j + dj, 2] += (b - C[i + di, j + dj, 2]) * z; H[i + di, j + dj] += up * wt * np.sin(3.1416 * f) * .7
            t += bend / 1.4; x += np.cos(t) / 1.4; y += np.sin(t) / 1.4
def hairs(H, C, n=20000, length=(8, 40), color='#ffffff', k=.35, lift=1.5, seed=5, along=-1., G=None): c = lin(color); _hairs(H, C, np.zeros((H.shape[0], H.shape[1]), np.float32) if G is None else G, int(n), float(length[0]), float(length[1]), float(c[0]), float(c[1]), float(c[2]), k, lift, seed, along)

# ------------------------------------------------------------------ the lamp
AZ, EL = 202., 27.                 # where the light stands: 180 is exactly left, 202 a little above left; and how low it stands
@njit(parallel=True, fastmath=True, cache=True)
def _horizon(H, dx, dy, far):
    """The steepest thing between a point and the light: the tangent of its angle."""
    hh, ww = H.shape; out = np.zeros((hh, ww), np.float32)
    for y in prange(hh):
        for x in range(ww):
            z = H[y, x]; b = 0.; s = 1.2
            while s < far:
                X = x + dx * s; Y = y + dy * s; j = int(X); i = int(Y)
                if X < 0 or Y < 0 or j >= ww - 1 or i >= hh - 1: break
                u = X - j; v = Y - i; q = (H[i, j] * (1 - u) + H[i, j + 1] * u) * (1 - v) + (H[i + 1, j] * (1 - u) + H[i + 1, j + 1] * u) * v; t = (q - z) / s
                if t > b: b = t
                s *= 1.22
            out[y, x] = b
    return out

def lamp(H, C, A=None, G=None, p=24., sheen=.0, far=150., key=1.0, wide=11., depth=1., fall=.10, thin=None):
    """A height map, its colours and the direction of its threads -> a picture (0..1, sRGB). G: gloss of every pixel, p: how sharp it is. sheen: the pale rim of wool and velvet. fall: how much darker the right edge is than the left."""
    h, w = H.shape; H = (H * depth).astype(np.float32); gy, gx = np.gradient(H); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz; a, e = np.radians(AZ), np.radians(EL); L = np.array([np.cos(a) * np.cos(e), np.sin(a) * np.cos(e), np.sin(e)])
    hz = _horizon(H, np.cos(a), np.sin(a), far); lo, hi = np.tan(np.radians(max(2, EL - wide))), np.tan(np.radians(EL + wide)); vis = np.clip((hi - hz) / (hi - lo), 0, 1); vis = vis * vis * (3 - 2 * vis)
    ao = np.zeros_like(H)
    for k in range(6): t = 2 * np.pi * (k + .5) / 6; s = _horizon(H, np.cos(t), np.sin(t), 46.); ao += 1 - s / np.sqrt(1 + s * s)
    ao = (ao / 6) ** 1.25; lam = nx * L[0] + ny * L[1] + nz * L[2]; wrap = .16; dif = np.clip((lam + wrap) / (1 + wrap), 0, None) * vis; flat = (L[2] + wrap) / (1 + wrap); KEY, SKY = np.array([1.06, 1.0, .90]), np.array([.80, .93, 1.14])
    E = dif[..., None] / flat * KEY * .80 * key + (ao * (.55 + .45 * nz))[..., None] * SKY * .235
    out = C * E
    if sheen: rim = (1 - nz) ** 1.5; out = out + (C * .5 + .10) * (sheen * rim * (.35 + vis) * ao)[..., None]
    if G is not None and A is not None and G.max() > 0:
        V = np.array([0, 0, 1.]); Hh = (L + V) / np.linalg.norm(L + V); tx, ty = np.cos(A), np.sin(A); dn = tx * nx + ty * ny; T = np.stack([tx - dn * nx, ty - dn * ny, -dn * nz], -1); T /= np.linalg.norm(T, axis=-1, keepdims=True) + 1e-6; th = T @ Hh; sp = np.clip(1 - th * th, 0, 1) ** (p / 2) * vis; out = out + (C * .65 + .35 * C.max(-1, keepdims=True)) * (G * sp * 1.5)[..., None] * KEY
    out = out * (1 + fall * (.5 - np.linspace(0, 1, w)))[None, :, None]; return srgb(film(out))
def film(c): """A soft shoulder, so that white cloth keeps its weave in the full light."""; s = .72; k = 1 - s; return np.where(c > s, s + k * (1 - np.exp(-(c - s) / k)), c)

def save(img, path, q=80, **kw):
    from PIL import Image; os.makedirs(os.path.dirname(path) or '.', exist_ok=True); a = np.clip(img * 255, 0, 255).round().astype(np.uint8); im = Image.fromarray(a); im.save(path, quality=q, **({'method': 6} if path.endswith('webp') else {}), **kw); print(path, im.size, im.mode, os.path.getsize(path) // 1024, 'KB'); return im

# ------------------------------------------------------------------ sewing
@njit(parallel=True, fastmath=True, cache=True)
def _cord(H, C, A, G, M, P, r, col, twist, sink, gloss, seed, ply, dark):
    """A twisted thread that lies on the cloth along the points P (n, 2). It dives into the cloth at both ends. sink: over how many pixels."""
    hh, ww = H.shape; n = P.shape[0]; S = np.zeros(n)
    for k in range(1, n): S[k] = S[k - 1] + np.hypot(P[k, 0] - P[k - 1, 0], P[k, 1] - P[k - 1, 1])
    L = S[n - 1]; pad = r * 2.2; x0 = max(0, int(P[:, 0].min() - pad)); x1 = min(ww, int(P[:, 0].max() + pad) + 1); y0 = max(0, int(P[:, 1].min() - pad)); y1 = min(hh, int(P[:, 1].max() + pad) + 1)
    for y in prange(y0, y1):
        for x in range(x0, x1):
            bd = 1e9; s = 0.; sd = 0.; an = 0.
            for k in range(1, n):
                ax, ay = P[k - 1, 0], P[k - 1, 1]; bx, by = P[k, 0] - ax, P[k, 1] - ay; q = bx * bx + by * by + 1e-9; t = ((x - ax) * bx + (y - ay) * by) / q; t = 0. if t < 0 else 1. if t > 1 else t; ex = x - ax - t * bx; ey = y - ay - t * by; d = np.sqrt(ex * ex + ey * ey)
                if d < bd: bd = d; s = S[k - 1] + t * np.sqrt(q); sd = np.sign(bx * ey - by * ex); an = np.arctan2(by, bx)
            e = min(s, L - s); f = min(1., e / max(sink, 1e-3)); f = f * (2 - f); R = r * (.72 + .28 * f)
            if bd < R:
                a = bd * sd / R; z = np.sqrt(1 - a * a); base = M[y, x] - r * .9 * (1 - f)
                g = 0.; best = -9.                                                                            # two plies wound round each other: each is a small cylinder that passes over the thread and dives under the other
                for q_ in (0., 3.1416):
                    ph = 6.2832 * s / (r * ply) + q_ + h2(seed, 3, 7) * 6.2832; c = .46 * np.sin(ph); e_ = (a - c) / .60; hh_ = .42 * np.cos(ph) + (np.sqrt(1 - e_ * e_) * .62 if -1 < e_ < 1 else -9.)
                    if hh_ > best: best = hh_; g = e_
                z = z * (1 - .62 * twist) + max(best, .0) * .62 * twist; fb = vn(s / (r * .8) + g * 1.5, g * 5.2 + seed, 31) - .5; fine = vn(s / (r * .35) + g * 2., g * 9. + seed, 32) - .5; top = base + r * 1.35 * z * (.45 + .55 * f) + (fb * .13 + fine * .10) * r
                if top > H[y, x] - r * .4:
                    H[y, x] = max(top, H[y, x] - r * .4); k_ = (1 + .34 * fb + .22 * fine) * (.72 + .28 * f) * (.74 + .26 * z); C[y, x, 0] = col[0] * k_; C[y, x, 1] = col[1] * k_; C[y, x, 2] = col[2] * k_; A[y, x] = an + .6 * twist; G[y, x] = gloss
            elif bd < r * 1.9: w = 1 - (bd - R) / (r * 1.9 - R); H[y, x] -= r * dark * w * w
def cord(H, C, A, G, pts, r=9., color='#f4f1ea', twist=1., sink=None, gloss=.25, seed=1, ply=3.4, M=None, dark=.35):
    P = np.asarray(pts, np.float64); _cord(H, C, A, G, (ndi.gaussian_filter(H, 5) if M is None else M).astype(np.float32), P, float(r), lin(color).astype(np.float64), float(twist), float(r * 1.5 if sink is None else sink), float(gloss), int(seed), float(ply), float(dark))

def dashes(pts, on, off, start=0., wob=0., seed=1):
    """Cut a line into stitches: [[(x, y), ...], ...]."""
    P = np.asarray(pts, float); d = np.hypot(*np.diff(P, axis=0).T); S = np.r_[0, np.cumsum(d)]; r = np.random.default_rng(seed); at = lambda s: np.array([np.interp(s, S, P[:, 0]), np.interp(s, S, P[:, 1])]); out = []; s = start
    while s + on * .6 < S[-1]: a, b = s + r.normal(0, wob), min(S[-1], s + on * (1 + r.normal(0, wob * .06)) + r.normal(0, wob)); out.append([at(a + (b - a) * t) + r.normal(0, wob * .25, 2) * (0 < t < 1) for t in (0, .33, .67, 1)]); s += on + off
    return out

def pad(h, w, S=1., loft=15., inset=26., on=13., off=9., m=8., stiff=1., seed=1, frame=True, waves=1.):
    """The large relief of one sewn patch: it falls into the seam at its edges, is held down by the stitches of the frame, and small folds run away from both. S: pixels of the picture for one pixel of the film. m: the margin round the patch.
    Returns the relief, the stitches of the frame as lines, and the distance to the seam."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); M = m * S; dl, dr, dt, db = xx - M, w - M - xx, yy - M, h - M - yy; ds = np.minimum(np.minimum(dl, dr), np.minimum(dt, db)) / S; r = np.random.default_rng(seed)
    q = inset; x0, y0, x1, y1 = M + q * S, M + q * S, w - M - q * S, h - M - q * S; c = lambda: r.normal(0, 1.1 * S); K = [(x0 + c(), y0 + c()), (x1 + c(), y0 + c()), (x1 + c(), y1 + c()), (x0 + c(), y1 + c())]; st = []
    for a, b in zip(K, K[1:] + K[:1]): n = 12; t = np.linspace(0, 1, n); bow = r.normal(0, .8 * S); L = np.array([[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] for u in t]); nn = np.array([-(b[1] - a[1]), b[0] - a[0]]); nn = nn / np.hypot(*nn); L += np.sin(t * np.pi)[:, None] * bow * nn; st += dashes(L, on * S, off * S, off * S * .5, .55 * S, int(r.integers(1e6)))
    mask = np.ones((h, w), bool); k = max(1, int(S // 2)); sm = np.ones((h // k + 1, w // k + 1), bool)
    if frame:
        for p in st:
            p = np.array(p)
            for (ax, ay), (bx, by) in zip(p[:-1], p[1:]):
                for t in np.linspace(0, 1, 24): sm[int(np.clip((ay + (by - ay) * t) / k, 0, sm.shape[0] - 1)), int(np.clip((ax + (bx - ax) * t) / k, 0, sm.shape[1] - 1))] = False
        dq = ndi.zoom(ndi.distance_transform_edt(sm).astype(np.float32) * k / S, k, order=1)[:h, :w]
    else: dq = np.full((h, w), 1e3, np.float32)
    H = loft * (1 - np.exp(-np.clip(ds, 0, None) / 7.5)) * (1 - .66 * np.exp(-dq / 6.) - .20 * np.exp(-dq / 17.))
    def folds(d, along, amp, reach, wl, sd): v = _line(along / S / wl, sd) + .6 * _line(along / S / wl * 2.3, sd + 1); return amp * v * np.exp(-np.clip(d, 0, None) / reach) * (1 - np.exp(-np.clip(d, 0, None) / 3.))
    for i, (d, al) in enumerate(((dl / S, yy), (dr / S, yy), (dt / S, xx), (db / S, xx))): H += folds(d, al + .35 * d * S, 3.6 * waves, 19., 12. * stiff, seed * 10 + i)
    if frame: H += 2.6 * waves * np.exp(-dq / 9.) * (1 - np.exp(-dq / 2.5)) * (soft(h, w, 6 * S, seed + 7))
    H += waves * (1.5 * soft(h, w, 30 * S * stiff, seed + 3) + .45 * soft(h, w, 11 * S * stiff, seed + 4)) * np.clip(ds / 18, 0, 1)
    return (H * S).astype(np.float32), st, ds
def _line(a, seed): x = np.linspace(0, a.max() + 1, 4096); r = np.random.default_rng(seed); n = int(a.max()) + 4; v = np.interp(x, np.arange(n), r.normal(0, 1, n)); v = ndi.gaussian_filter1d(v, 4096 / n * .22); return np.interp(a, x, v).astype(np.float32)
