"""The cloths on which things lie: v/bin/python grounds.py [name ...] [--draft DIR]   -> ../assets/ground/<name>.avif

linen     a washed cloth with folds: the table under everything (a light map without colour: the page dyes it)
cotton    a calm cloth, nearly flat: the ground of charts (a light map too)
drape     the washed cloth hung up, with folds that fall from top to bottom: the wall behind people (a light map too)
wadding   backing and white wadding, tacked with long stitches: the empty week, twenty cells
back      the other side of the blanket: dark lining, held down by the same stitches
stitch    one single stitch, forty times as large as life: the first picture of the film
near      the edge of the denim patch round its sixth stitch, five times as large as in the patch itself: what the camera sees on its way from the stitch to the blanket
edge      the upper left part of the same patch, off the same loom, twice as fine: what lies between near and the patch on that way
"""
import sys, time, json
from loom import *
from loom import njit, prange, vn
from loom import _line
from patches import W0 as WIDE
WEEK = [['dots', 'shirt', 'cords', 'boiler', 'blouse'], ['ticking', 'canvas', 'uniform', 'pyjama', 'trench'], ['tie', 'marl', 'denim', 'towel', 'hound'], ['pin', 'tweed', 'tatt', 'knit', 'post']]
HERE = os.path.dirname(os.path.abspath(__file__))
def folds(h, w, seed, n=5, amp=14, width=(60, 150), ang=(20, 60)):
    """A few long soft folds that begin and end somewhere."""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); M = np.zeros((h, w), np.float32); wob = soft(h, w, 160, seed + 1) * 46
    for i in range(n):
        x, y = r.random(2) * (w, h); t = np.radians(r.uniform(*ang) * (1 if r.random() < .7 else -1)); L = r.uniform(.35, .8) * w; b = r.uniform(*width); u = (xx - x) * np.cos(t) + (yy - y) * np.sin(t); v = -(xx - x) * np.sin(t) + (yy - y) * np.cos(t) + wob; M += amp * r.uniform(.5, 1) * np.exp(-(v / b) ** 2 * (1 + .8 * np.tanh(v / b))) * np.exp(-(u / L) ** 4)
    return M
def grey(im): return np.repeat((im @ np.array([.3, .6, .1], np.float32))[..., None], 3, 2)
def linen():
    h, w = 1210, 2150; M = folds(h, w, 5, 13, 30, (34, 95), (28, 48)) + 9 * soft(h, w, 120, 3) + 1.3 * soft(h, w, 26, 4); c = Cloth(h, w, M).weave(PLAIN, warp='#b4b4b4', weft='#c0c0c0', pw=4.2, pf=4.2, rw=1.3, rf=1.3, slub=.30, tone=.16, seed=12, nap=.34, bend=4); c.hairs(9000, (6, 30), '#e8e8e8', .14, .4); return grey(c.lamp(sheen=.3, fall=.18))
def cotton():
    """Taken out of the cupboard a minute ago: the creases of its folding are still in it."""
    h, w = 1210, 2150; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); M = folds(h, w, 17, 3, 9, (90, 200)) + 3.4 * soft(h, w, 150, 3) + .7 * soft(h, w, 26, 4)
    for f, k in ((.315, 1), (.668, -1)): d = xx - f * w + 5 * soft(h, w, 90, 31 + k); M += k * (4.6 * np.exp(-np.abs(d) / 9) + 7 * np.exp(-np.abs(d) / 70))
    d = yy - .455 * h + 5 * soft(h, w, 90, 41); M += -4.2 * np.exp(-np.abs(d) / 9) - 6 * np.exp(-np.abs(d) / 60)
    c = Cloth(h, w, M.astype(np.float32)).weave(PLAIN, warp='#b4b4b4', weft='#bcbcbc', pw=4.6, pf=4.6, rw=1.34, rf=1.34, slub=.32, tone=.16, seed=12, nap=.30, bend=5); c.hairs(5000, (6, 30), '#e8e8e8', .10, .4); return grey(c.lamp(sheen=.10, fall=.14))
def drape():
    """The same cloth hung up behind people and things: its folds fall from top to bottom and open towards the hem."""
    h, w = 1210, 2150; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r = np.random.default_rng(11); wob = soft(h, w, 320, 21) * 15 + soft(h, w, 90, 22) * 4; M = 9 * soft(h, w, 170, 3) + 1.2 * soft(h, w, 26, 4); x = -40.
    while x < w + 60: b = r.uniform(34, 92); lean = r.uniform(-.10, .10); a = r.uniform(7, 24); g = (.55 + .45 * yy / h) if r.random() < .6 else (1.15 - .75 * yy / h); d = (xx - x - lean * yy - wob) / (b * (.75 + .5 * yy / h)); M += a * g * np.exp(-d ** 2 * (1 + .7 * np.tanh(d))); x += b * r.uniform(2.1, 4.6)
    c = Cloth(h, w, M.astype(np.float32)).weave(PLAIN, warp='#b4b4b4', weft='#c0c0c0', pw=4.2, pf=4.2, rw=1.3, rf=1.3, slub=.30, tone=.16, seed=14, nap=.34, bend=3); c.hairs(9000, (6, 30), '#e8e8e8', .14, .4); return grey(c.lamp(sheen=.3, fall=.18))
def cells(): return [(sum(WIDE[k] for k in r[:i]), 225 * j, WIDE[n], n) for j, r in enumerate(WEEK) for i, n in enumerate(r)]
def wadding():
    S = 1.25; X0, Y0 = 32, 25; w, h = int(1864 * S), int(950 * S); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = xx / S - X0, yy / S - Y0
    n1, n2, n3 = soft(h, w, 2.2, 1), soft(h, w, 7, 2), soft(h, w, 26, 3); edge = np.minimum(np.minimum(u, 1800 - u), np.minimum(v, 900 - v)) + 14 + 6 * soft(h, w, 24, 5) + 1.2 * soft(h, w, 4, 6); m = np.clip(edge * S + .5, 0, 1); M = np.zeros((h, w), np.float32); B = Cloth(h, w, M).weave(PLAIN, warp='#4a5563', weft='#525d6b', pw=4, pf=4, tone=.14, seed=4, nap=.5); c = Cloth(h, w); c.H = (13 * (1 - np.exp(-np.clip(edge, 0, None) / 9)) + 3.4 * n3 + .8 * n2 + .10 * n1).astype(np.float32); c.M = c.H * 0; c.C = (lin('#e9ebec') * (1 + .035 * n1 + .03 * n2)[..., None]).astype(np.float32); d = np.full((h, w), 1e3, np.float32)
    lines = [[(0, 225 * k), (1800, 225 * k)] for k in (1, 2, 3)] + [[(x, y), (x, y + 225)] for x, y, W, _ in cells() if x > 0]; T = []
    for i, L in enumerate(lines):
        r = np.random.default_rng(i); P = [((x + X0 + r.normal(0, 1)) * S, (y + Y0 + r.normal(0, 1)) * S) for x, y in (np.linspace(L[0], L[1], 14))]; T += dashes(P, 26 * S, 12 * S, 8 * S, 1.6, i)
    for p in T:
        (ax, ay), (bx, by) = p[0], p[-1]; x0, x1, y0, y1 = [int(q) for q in (min(ax, bx) - 130, max(ax, bx) + 130, min(ay, by) - 130, max(ay, by) + 130)]; x0, y0 = max(0, x0), max(0, y0); sl = np.s_[y0:y1, x0:x1]; q = np.clip(((xx[sl] - ax) * (bx - ax) + (yy[sl] - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); d[sl] = np.minimum(d[sl], np.hypot(xx[sl] - ax - q * (bx - ax), yy[sl] - ay - q * (by - ay)))
    c.H -= (7.5 * np.exp(-d / 9) + 2.5 * np.exp(-d / 26)).astype(np.float32); B.H = np.where(m > .5, 3 + c.H, B.H - 5 * np.exp(np.clip(edge, None, 0) / 3)).astype(np.float32); B.C = (B.C * (1 - m[..., None]) + c.C * m[..., None]).astype(np.float32); bl = ndi.gaussian_filter(B.H, 3).astype(np.float32)
    for i, p in enumerate(T): B.cord(p, 1.7 * S, '#46599a', M=bl, seed=i, twist=.7)
    B.hairs(60000, (16, 80), '#ffffff', .20, .32); B.hairs(16000, (20, 90), '#b9c0c8', .16, .1); a = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) - 3 + 1.4 * soft(h, w, 22, 9); return np.dstack([B.lamp(sheen=.5, fall=.08, wide=16), np.clip(a + .5, 0, 1)])
def back():
    S = 1.6; w, h = int(1864 * S), int(950 * S); X0, Y0 = 32, 25; J = json.load(open(os.path.join(HERE, '../assets/quilt.json'))); M = np.zeros((h, w), np.float32)
    for i, (x, y, W, n) in enumerate(cells()):
        P, st, ds = pad(int(225 * S), int(W * S), S, m=0, seed=300 + i, loft=9, waves=.8); xb = 1800 - x - W; X, Y = int((X0 + xb) * S), int((Y0 + y) * S); P = P[:, ::-1]; M[Y:Y + P.shape[0], X:X + P.shape[1]] = P
    M = ndi.gaussian_filter(M, 1.2 * S); c = Cloth(h, w, M).weave(TWILL(2, 2), warp='#3a4554', weft='#445061', pw=4.4, pf=4.4, tone=.18, seed=3, nap=.5); c.hairs(16000, (6, 24), '#96a3b4', .15); yy, xx = np.mgrid[0:h, 0:w]; a = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) - 3 + 1.4 * soft(h, w, 22, 9); return np.dstack([c.lamp(sheen=.25, fall=.08), np.clip(a + .5, 0, 1)])
@njit(parallel=True, fastmath=True, cache=True)
def _yarns(H, C, A, M, X, Y, P, up, dn, warp, weft, seed, ff):
    """Cloth through a magnifying glass: every thread is a bundle of fibres that wind round it."""
    h, w = H.shape; n = up + dn; R = P * .56
    for y in prange(h):
        for x in range(w):
            u, v = X[y, x], Y[y, x]; bz = -1e9; bc = (0., 0., 0.); bk = 1.; ba = 0.
            for kind in (0, 1):
                along, across = (v, u) if kind == 0 else (u, v)
                for d in (-1, 0, 1):
                    i = int(np.floor(across / P)) + d; q = (across - (i + .5) * P) + P * .16 * (vn(along / (P * 1.7), i * 7.3 + kind * 50, seed) - .5); r = R * (1 + .20 * (vn(along / (P * 2.6), i * 3.1 + kind * 90, seed + 1) - .5)); a = q / r
                    if a <= -1 or a >= 1: continue
                    j = along / P - .5; j0 = np.floor(j); f = j - j0; f = f * f * (3 - 2 * f); o = lambda m: 1. if (((i + m) if kind == 0 else (m + i)) % n + n) % n < up else -1.; z0 = o(int(j0)); z1 = o(int(j0) + 1); s = 1. if kind == 0 else -1.; lift = s * (z0 * (1 - f) + z1 * f)
                    ph = np.arcsin(a); hx = along / R; fi = vn((ph + hx * .42) * 5.5 * ff + i * 13, hx * .30 + i, seed + 2) - .5; f2 = vn((ph + hx * .47) * 13. * ff + i * 5, hx * .42 + i, seed + 3) - .5; f3 = vn((ph + hx * .36) * 27. * ff + i * 3, hx * .7 + i, seed + 4) - .5; z = lift * P * .27 + r * .82 * np.sqrt(1 - a * a) + r * (.17 * fi + .13 * f2 + .07 * f3) / ff
                    if z > bz:
                        t = .30 * (vn(hx * .22, i * 5.7 + kind * 31, seed + 5) - .5); col = warp if kind == 0 else weft; dp = .60 + .40 * min(1., max(0., (lift + 1) * .5 + .15)); bz = z; bk = (1 + t + .60 * fi + .55 * f2 + .40 * f3) * dp * (.62 + .38 * np.sqrt(1 - a * a)); bc = (col[0], col[1], col[2]); ba = (1.5708 if kind == 0 else 0.) + .4
            H[y, x] = M[y, x] + max(bz, -P * .5); C[y, x, 0] = bc[0] * bk; C[y, x, 1] = bc[1] * bk; C[y, x, 2] = bc[2] * bk; A[y, x] = ba
@njit(parallel=True, fastmath=True, cache=True)
def _rope(H, C, A, G, B, x0, x1, yc, r, turns, col, seed, dive, sink, ff):
    """The stitch: three plies wound round each other, each of them a bundle of fibres. It comes out of one hole and goes into the other."""
    h, w = H.shape; L = x1 - x0
    for x in prange(max(0, int(x0)), min(w, int(x1))):
        s = x - x0; e = min(s, L - s); f = min(1., e / sink); f = np.sqrt(max(0., 1 - (1 - f) ** 2)); rr = r * (.58 + .42 * f) * (1 + .05 * (vn(s / r / 1.6, 3., seed) - .5))
        for y in range(h):
            a = (y - yc[x]) / rr
            if a <= -1 or a >= 1: continue
            bz = -9.; bk = 1.
            for k in range(3):
                ph = 6.2832 * (s / L * turns + k / 3. + .21) + .3 * (vn(s / r, k * 9., seed) - .5); c = .47 * np.sin(ph); q = (a - c) / .54
                if q <= -1 or q >= 1: continue
                t = np.arcsin(q); hx = s / r; fi = vn((t - hx * .8) * 6 * ff + k * 17, hx * .5, seed + 2) - .5; f2 = vn((t - hx * .86) * 15 * ff + k * 7, hx * .8, seed + 3) - .5; f3 = vn((t - hx * .75) * 34 * ff + k * 3, hx * 1.3, seed + 4) - .5; z = .44 * np.cos(ph) + .56 * np.sqrt(1 - q * q) + (.085 * fi + .06 * f2 + .035 * f3) / ff
                if z > bz: bz = z; bk = (1 + .42 * fi + .42 * f2 + .34 * f3) * (.60 + .40 * np.sqrt(1 - q * q)) * (.70 + .30 * min(1., max(0., .5 + .5 * np.cos(ph))))
            z = B[y, x] + rr * 1.15 * bz - dive * (1 - f)
            bk *= .22 + .78 * f
            if bz > -5 and z > H[y, x]: H[y, x] = z; C[y, x, 0] = col[0] * bk; C[y, x, 1] = col[1] * bk; C[y, x, 2] = col[2] * bk; A[y, x] = -.7; G[y, x] = .22
def stitch():
    """One stitch on denim, so near that every thread is a rope."""
    h, w = 1080, 1920; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X0, X1 = 268., 1652.; yc = (556 + 20 * np.sin((np.arange(w) - 200) / 560)).astype(np.float32); d = yy - yc[None, :]; inside = np.clip(np.minimum(xx - X0, X1 - xx) / 90, 0, 1); M = -34 * np.exp(-(d / 120) ** 2) * inside + 26 * np.exp(-((np.abs(d) - 235) / 130) ** 2); pull = np.zeros((h, w), np.float32); py = np.zeros((h, w), np.float32)
    for hx in (X0 + 8, X1 - 8): e = np.hypot((xx - hx) / 1.15, d); M -= 105 * np.exp(-(e / 74) ** 2); s = np.exp(-(e / 150) ** 2); pull += s * (xx - hx) * .42; py += s * d * .42
    M += 26 * soft(h, w, 260, 3); P = 110.; X = xx - pull + 30 * soft(h, w, 300, 5) + 4000; Y = yy - py + 30 * soft(h, w, 300, 6) + 4000; H = np.zeros((h, w), np.float32); C = np.zeros((h, w, 3), np.float32); A = np.zeros((h, w), np.float32); G = np.zeros((h, w), np.float32); _yarns(H, C, A, M.astype(np.float32), X.astype(np.float32), Y.astype(np.float32), P, 2, 1, lin('#3d5884'), lin('#c9d0d8'), 5, 1.5); hairs(H, C, 900, (80, 460), '#b4c4de', .30, 3.2, 7, 1.57); hairs(H, C, 500, (70, 420), '#e6ebf2', .30, 3., 9, 0.)
    B = ndi.gaussian_filter(M, 20).astype(np.float32) + 30; _rope(H, C, A, G, B, X0 - 10, X1 + 10, yc, 94., 3.7, lin('#e9a92c').astype(np.float64), 4, 230., 230., 1.4); hairs(H, C, 420, (60, 330), '#ffd98a', .34, 3.4, 12, -.6); m = (np.abs(d) < 150) & (xx > X0 - 60) & (xx < X1 + 60); g = lamp(H, C, A, G, fall=.18, far=240, p=14); return g
def near():
    K = 24.; h, w = 1080, 1920; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = xx / K + 87.5, yy / K + 3.6; L = json.load(open(os.path.join(HERE, '../assets/quilt.json')))['denim']['s'][2:9]; M = -100 * np.exp(-(v / 5.4) ** 2) + 26 * soft(h, w, 10 * K, 3); px = np.zeros((h, w), np.float32); py = np.zeros((h, w), np.float32)
    for a, b, d, e in L:
        i = 1 / (1 + np.exp(-(np.minimum(u - a, d - u) - .4) * 2.4)); q = v - b; M += -40 * np.exp(-(q / 1.5) ** 2) * i + 17 * np.exp(-((np.abs(q) - 3.6) / 2.1) ** 2) * i
        for hx in (a + .3, d - .3): r = np.hypot((u - hx) / 1.15, q); M -= 46 * np.exp(-(r / 1.0) ** 2); f = np.exp(-(r / 2.4) ** 2) * K * .40; px += f * (u - hx); py += f * q
    H = np.zeros((h, w), np.float32); C = np.zeros((h, w, 3), np.float32); A = np.zeros((h, w), np.float32); G = np.zeros((h, w), np.float32); X = xx - px + 14 * soft(h, w, 5 * K, 5) + 4000; Y = yy - py + 14 * soft(h, w, 5 * K, 6) + 4000; _yarns(H, C, A, M.astype(np.float32), X.astype(np.float32), Y.astype(np.float32), 43., 2, 1, lin('#425a80'), lin('#c9d0d8'), 5, 1.); hairs(H, C, 1500, (30, 200), '#b4c4de', .26, 1.8, 7, 1.57); hairs(H, C, 900, (30, 180), '#e6ebf2', .24, 1.8, 9, 0.); B = ndi.gaussian_filter(M, 12).astype(np.float32) + 17
    for n, (a, b, d, e) in enumerate(L): yc = ((b - 3.6) * K + 4 * np.sin((np.arange(w) + 300 * n) / 150)).astype(np.float32); x0, x1 = (a - 87.5) * K - 4, (d - 87.5) * K + 4; _rope(H, C, A, G, B, x0, x1, yc, 30., (x1 - x0) / 30 * .235, lin('#d9d6cb').astype(np.float64), 4 + n, 46., 46., 1.)
    hairs(H, C, 260, (20, 110), '#eceff0', .3, 2., 9, -.6); return lamp(H, C, A, G, fall=.06, far=160, p=16)
def edge():
    import patches as P; P.NOW[0] = P.W0['denim']; b, im = P.sew_up('denim', 9.6); return im[:int(116 * 9.6), :int(264 * 9.6)]
def vnoise(x, y, s):
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, g = x - i, y - j; u, v = f * f * (3 - 2 * f), g * g * (3 - 2 * g); R = np.random.default_rng(s).random((1024, 1024)).astype(np.float32); q = lambda a, b: R[b % 1024, a % 1024]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v
Q = dict(linen=40, drape=40, cotton=40, wadding=34, back=32, stitch=36, near=36, edge=30)
if __name__ == '__main__':
    a = sys.argv[1:]; D = a[a.index('--draft') + 1] if '--draft' in a else None
    for n in [k for k in a if k in Q] or list(Q): t = time.time(); im = globals()[n](); save(im[..., :3], os.path.join(D, n + '.jpg'), 90) if D else save(im, os.path.join(HERE, '../assets/ground', n + '.avif'), Q[n], speed=4); print('  ', n, f'{time.time() - t:.1f} s', flush=True)
