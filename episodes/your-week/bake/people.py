"""The people: cut from felt and cloth, sewn with thread, one lamp from the left. v/bin/python people.py [name ...] [--draft DIR] [--px 1.8]

Every person is a handful of parts (body, head, arms ...), each a picture with a clean edge; the page puts them together at their joints and turns them a little, stiffly (people.js).
Coordinates are pixels of the film: a grown-up is about 820 high. A part has its own small field; `at` is the place of its joint in that field, `on` the place of that joint in the field of the body.
"""
import sys, time, json
from loom import *
from loom import _line, vn, njit
from patches import _curve
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); S = 1.8; PARTS = {}
def smooth(P, n=14, closed=True, t=.5):
    """A line through the points, round where it may be round (a Catmull-Rom curve). A point given as (x, y, 0) stays a corner."""
    P = [tuple(p) for p in P]; m = len(P); out = []
    for i in range(m if closed else m - 1):
        g = lambda k: np.array(P[k % m][:2] if closed else P[min(max(k, 0), m - 1)][:2], float); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2); cb = len(P[i % m]) > 2; cc = len(P[(i + 1) % m if closed else min(i + 1, m - 1)]) > 2; m1 = (c - b) if cb else (c - a) * t; m2 = (c - b) if cc else (d - b) * t
        for u in np.linspace(0, 1, n, endpoint=False): out.append(tuple((2 * u**3 - 3 * u**2 + 1) * b + (u**3 - 2 * u**2 + u) * m1 + (-2 * u**3 + 3 * u**2) * c + (u**3 - u**2) * m2))
    if not closed: out.append(tuple(P[-1][:2]))
    return out
class Part:
    """One picture. Everything is given in pixels of the film; s.a is what has been covered."""
    def __init__(s, w, h, seed=1): s.W, s.Hh, s.seed = w, h, seed; s.h, s.w = int(h * S), int(w * S); s.c = Cloth(s.h, s.w); s.a = np.zeros((s.h, s.w), np.float32); s.yy, s.xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); s.u, s.v = s.xx / S, s.yy / S; s.n = 0
    def shape(s, P, closed=True, corners=False):
        """Distance to the edge of an outline (pixels of the picture, positive inside). Its line is cut with scissors: a little uneven."""
        L = P if corners else smooth(P, closed=closed); k = 3; im = Image.new('L', (s.w * k, s.h * k)); ImageDraw.Draw(im).polygon([(x * S * k, y * S * k) for x, y, *_ in L], fill=255); m = np.asarray(im.resize((s.w, s.h), Image.BOX), np.float32) / 255; d = np.where(m > .5, ndi.distance_transform_edt(m > .5), -ndi.distance_transform_edt(m <= .5)).astype(np.float32); s.n += 1; return d + (m - .5) * (np.abs(d) < 1.2) + .5 * soft(s.h, s.w, 9 * S, s.seed * 40 + s.n) * .6
    def felt(s, P, color, thick=5., edge=2.6, nap=.5, tone=.07, corners=False, d=None, cloth=None, fold=None, sheen=0):
        """Lay a piece of felt, or of the cloth that cloth(part) returns. fold: a relief of folds in pixels of the film."""
        d = s.shape(P, corners=corners) if d is None else d; o = Cloth(s.h, s.w, None if fold is None else fold * S); n = .75 * soft(s.h, s.w, .75 * S, s.seed * 9 + s.n) + .5 * soft(s.h, s.w, 2.6 * S, s.seed * 5 + s.n); g = soft(s.h, s.w, 14 * S, s.seed * 9 + s.n + 1)
        if cloth is None: o.H = o.M + (n * nap) * S * .42; o.C = (lin(color) * (1 + tone * n + .06 * g)[..., None]).astype(np.float32)
        else: cloth(o)
        if cloth is None: o.hairs(int(s.w * s.h / 210), (5 * S, 17 * S), '#%02x%02x%02x' % tuple(int(255 * min(1, v * 1.25 + .10)) for v in np.clip(srgb(lin(color)), 0, 1)), .20, .35, s.seed + s.n)
        s.c.lay(o, d, thick * S, edge * S, 2.2 * S)
        if fold is not None: s.c.H = (s.c.H + fold * S * np.clip(d / (9 * S), 0, 1)).astype(np.float32)
        s.a = np.maximum(s.a, np.clip(d + .5, 0, 1)); s.d = d; return d
    def line(s, P, r=1.7, color='#1b2130', closed=False, curve=True, on=None, off=4., **k):
        """A thread that is sewn along a line; on: its stitches are this long."""
        L = smooth(P, 8, closed) if curve else P; L = L + L[:1] if closed else L; Q = [(x * S, y * S) for x, y in L]; B = ndi.gaussian_filter(s.c.H, 2.2 * S).astype(np.float32)
        for i, q in enumerate(dashes(Q, on * S, off * S, 0, .4, int(P[0][0]) + 3) if on else [Q]): s.c.cord(q, r * S, color, M=B, seed=i + int(P[0][1]), sink=k.get('sink', 1.4) * r * S, twist=k.get('twist', .9), gloss=k.get('gloss', 0.), lift=0, ply=3.2) if False else cord(s.c.H, s.c.C, s.c.A, s.c.G, q, r * S, color, M=B, seed=i + int(P[0][1]), sink=k.get('sink', 1.4) * r * S, twist=k.get('twist', .9), gloss=k.get('gloss', 0.))
        return s
    def edge(s, P, color, r=1.0, inset=5, on=6.5, off=4., d=None):
        """Small stitches along the edge of a piece, inside it."""
        L = smooth(P); d = s.d if d is None else d; gy, gx = np.gradient(ndi.gaussian_filter(np.clip(d, -20, 40), 2)); Q = []
        for x, y in L: X, Y = np.clip(x * S, 0, s.w - 1), np.clip(y * S, 0, s.h - 1); i, j = int(Y), int(X); g = np.hypot(gx[i, j], gy[i, j]) + 1e-6; Q.append((x + gx[i, j] / g * inset, y + gy[i, j] / g * inset))
        return s.line(Q + Q[:1], r, color, curve=False, on=on, off=off)
    def knot(s, x, y, R, color, gloss=.5, height=.8): s.c.dome(x * S, y * S, R * S, color, height=R * S * height, flat=.05, gloss=gloss); s.a = np.maximum(s.a, np.clip((R - np.hypot(s.u - x, s.v - y)) * S + .5, 0, 1)); return s
    def shade(s, d, color, k): s.c.tint(np.clip(d, 0, 1), color, k); return s
    def wool(s, curves, r, colors, seed=1, sink=1.2):
        """Hair out of wool: one thread after the other."""
        q = np.random.default_rng(seed)
        for i, P in enumerate(curves): L = [(x * S, y * S) for x, y in smooth(P, 7, False)]; col = colors[int(q.integers(len(colors)))]; B = ndi.gaussian_filter(s.c.H, 2.5 * S).astype(np.float32) if i % 6 == 0 else B; cord(s.c.H, s.c.C, s.c.A, s.c.G, L, r * S * q.uniform(.86, 1.14), col, M=B, seed=i, sink=sink * r * S, twist=.8, dark=.25); s.cover(L, r)
        return s
    def cover(s, L, r):
        im = Image.new('L', (s.w, s.h)); ImageDraw.Draw(im).line([(x, y) for x, y in L], fill=255, width=max(1, int(2 * r * S)), joint='curve'); s.a = np.maximum(s.a, np.asarray(im, np.float32) / 255)
    def picture(s, fall=.04): return np.dstack([s.c.lamp(sheen=.45, fall=fall), np.clip(s.a * 1.02, 0, 1)])
def fabric(kind, seed=1, **k):
    """The clothes are the patches of the blanket, only smaller."""
    p = k.get('p', 3.2)
    def f(o):
        if kind == 'weave': o.weave(k.get('W', PLAIN), warp=k['warp'], weft=k.get('weft', k['warp']), pw=p * S, pf=p * S, slub=.35, tone=k.get('tone', .14), seed=seed, nap=.55, turn=k.get('turn', 0), bend=6); 
        elif kind == 'dots': f0 = fabric('weave', seed, warp='#2a3552', weft='#33405f', p=2.6); f0(o); q = 15 * S; j = np.floor(o.Y / (q * .866)); X = np.abs((o.X / q + .5 * (j % 2)) % 1 - .5) * q; Y = np.abs((o.Y / (q * .866)) % 1 - .5) * q * .866; o.paint(np.clip((3.6 * S - np.hypot(X, Y)) * .9, 0, 1), '#e6e4dc', .95)
        elif kind == 'knit':
            o.coords(seed, bend=8, wob=2); a, b = 11 * S, 8 * S; X, Y = o.X / a, o.Y / b; i = np.floor(X); ff = X - i - .5; s_ = np.abs(ff) * 2; sl = Y + (1 - s_) * .95; g = (sl - np.floor(sl) - .5) * 2; z = np.sqrt(np.clip(1 - g ** 2, 0, 1)) * np.sqrt(np.clip(1 - ((s_ - .52) / .5) ** 2, 0, 1)); o.H = o.M + z * 2.6 * S; o.C = (lin(k['warp']) * (.25 + .75 * z[..., None])).astype(np.float32)
        elif kind == 'marl': o.coords(seed); q = np.random.default_rng(seed).random((o.h, o.w)).astype(np.float32); q = ndi.gaussian_filter(q, (2.2 * S, .5 * S)); q = np.clip((q - q.mean()) / q.std() * .22 + .5, 0, 1)[..., None]; o.H = o.M + q[..., 0] * 1.2 * S; o.C = (lin(k.get('a', '#7a7f88')) * (1 - q) + lin(k.get('b', '#c0c4c9')) * q).astype(np.float32)
        elif kind == 'cord': o.coords(seed, wob=3); q = o.X / (6.2 * S); z = np.clip(np.sin(np.pi * np.clip((q - np.floor(q) - .1) / .8, 0, 1)), 0, 1) ** .6; o.H = o.M + z * 3 * S; o.C = (lin(k['warp']) * (.35 + .65 * z[..., None])).astype(np.float32)
    return f
def gather(p, pts, amp=5., width=9.):
    """Folds: soft ridges along lines, in the relief of a cloth. pts: [((x0, y0), (x1, y1), strength), ...]"""
    M = np.zeros((p.h, p.w), np.float32)
    for (ax, ay), (bx, by), k in pts:
        L = np.hypot(bx - ax, by - ay); t = ((p.u - ax) * (bx - ax) + (p.v - ay) * (by - ay)) / L ** 2; d = ((p.u - ax) * (by - ay) - (p.v - ay) * (bx - ax)) / L; w = np.clip(t * 4, 0, 1) * np.clip((1 - t) * 2.2, 0, 1); M += amp * k * w * (np.exp(-(d / width) ** 2) - .45 * np.exp(-((d - width * 1.5) / width) ** 2))
    return M

# ------------------------------------------------------------------ heads. Field 260 x 290, the neck joint at (130, 236); the face looks a little to one side (look: -1 .. 1)
INK, WHITE = '#1b1f2b', '#eceae3'
def mirror(P, cx=130): return P + [(2 * cx - p[0], *p[1:]) for p in reversed(P)]
def skull(p, skin, W=58, top=64, chin=214, jaw=.72, cy=136, thick=9):
    P = [(130, top), (130 + W * .62, top + 8), (130 + W * .98, cy - 26), (130 + W, cy + 8), (130 + W * (.62 + .38 * jaw), cy + 42), (130 + W * .55 * jaw + 6, chin - 10), (130 + 10, chin)]; Q = P + [(260 - x, y) for x, y in reversed(P[1:])]; return p.felt(Q, skin, thick, 9, nap=.35, tone=.05), Q
def neck(p, skin, w=27, y0=190, y1=262): p.felt([(130 - w, y0, 0), (130 + w, y0, 0), (130 + w + 5, y1, 0), (130 - w - 5, y1, 0)], skin, 3, 5, nap=.35, tone=.05)
def ears(p, skin, W=58, cy=140, s=1.):
    for k in (-1, 1): p.felt([(130 + k * (W - 6), cy - 16 * s), (130 + k * (W + 9 * s), cy - 17 * s), (130 + k * (W + 13 * s), cy - 2), (130 + k * (W + 6 * s), cy + 17 * s), (130 + k * (W - 6), cy + 14 * s)], skin, 5, 4, nap=.3, tone=.05)
def nose(p, skin, look=.4, y=126, L=36, w=13, dark=.80):
    c = tuple(v * dark for v in lin(skin)); x = 130 + look * 7; k = 1 if look >= 0 else -1; P = [(x - 3 * k, y, 0), (x + 4 * k, y + 1, 0), (x + (w + 5) * k, y + L * .80), (x + w * .5 * k, y + L), (x - w * .62 * k, y + L * .90)]; p.felt(P, skin, 8, 3.4, nap=.3, tone=.05)
def eyes(p, y=132, d=25, look=.4, R=4.6, lid=None, color='#14161d'):
    for k in (-1, 1): p.knot(130 + look * 7 + k * d, y, R, color, .9)
    if lid:
        for k in (-1, 1): p.line([(130 + look * 7 + k * d - 10, y - 5 + lid), (130 + look * 7 + k * d, y - 9 + lid), (130 + look * 7 + k * d + 10, y - 4 + lid)], 1.3, '#2a2024')
def brows(p, y=113, d=26, look=.4, color='#2a2024', w=13, tilt=0., r=2.3, lift=(0, 0)):
    for k in (-1, 1): x = 130 + look * 7 + k * d; o = lift[0 if k < 0 else 1]; p.line([(x - w, y + tilt * k * 5 - o + 2), (x, y - 3 - o), (x + w, y - tilt * k * 5 - o + 2)], r, color)
def mouth(p, y=182, look=.4, w=17, curve=1.5, color='#7a3028', r=1.9): x = 130 + look * 8; p.line([(x - w, y - curve), (x, y + curve), (x + w, y - curve)], r, color)
def whip(p, Q, color, r=.85, step=11):
    """Overcast stitches round the edge of a head: it is sewn on."""
    L = smooth(Q, 6); T = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(L + L[:1]), axis=0).T))]; A_ = np.array(L + L[:1]); c = A_.mean(0)
    for i in range(int(T[-1] / step)): q = np.array([np.interp(i * step, T, A_[:, k]) for k in (0, 1)]); n = (c - q) / np.hypot(*(c - q)); p.line([tuple(q - n * .5), tuple(q + n * 5.5)], r, color, curve=False)

def operator():
    """The lift operator: sixty, straight as a plumb line, chin up. White gloves."""
    navy, gold, skin = '#242c45', '#c6962f', '#7d4c33'; h = Part(260, 290, 5); neck(h, skin, 25); ears(h, skin, 54); d, Q = skull(h, skin, 54, 62, 212, .70)
    r = np.random.default_rng(3); h.wool([[(130 + k * (49 + r.uniform(-2, 7)), 104 + i * 4.6), (130 + k * (57 + r.uniform(-2, 4)), 110 + i * 4.8), (130 + k * (53 + r.uniform(-3, 4)), 120 + i * 4.8)] for k in (-1, 1) for i in range(9)], 2.1, ['#b9bcc0', '#d6d7d6', '#9a9da3'], 2); eyes(h, 134, 23, 0, 4.5, 1.5); brows(h, 116, 24, 0, '#c4c6c8', 12, .3); nose(h, skin, .25, 126, 40, 13); h.wool([[(130 + k * 2, 174 + i * 1.6), (130 + k * 14, 172 + i * 2.6), (130 + k * 28, 180 + i * 1.6)] for k in (-1, 1) for i in range(4)], 2.0, ['#c9cbcc', '#e4e4e2'], 4); mouth(h, 191, 0, 10, .5, '#4c251c', 1.6); h.line([(74, 100), (82, 170), (112, 214), (130, 219), (148, 214), (178, 170), (186, 100)], 1.9, '#14151b')
    h.felt([(70, 96, 0), (74, 34), (130, 24), (186, 34), (190, 96, 0), (130, 106)], navy, 10, 7); h.line([(71, 88), (130, 99), (189, 88)], 2.7, gold, gloss=.6); h.line([(71, 79), (130, 90), (189, 79)], 1.5, gold, gloss=.6); h.line([(75, 38), (130, 28), (185, 38)], 1.8, gold, gloss=.6); h.knot(130, 62, 11, '#c9952e', 1.4, .5)
    b = Part(440, 880, 11); pants = '#1e2539'
    b.felt([(128, 480, 0), (312, 480, 0), (300, 830, 0), (232, 836, 0), (221, 600, 0), (208, 836, 0), (140, 830, 0)], pants, 6, 5, fold=gather(b, [((150, 520), (176, 800), .8), ((290, 520), (262, 800), .8)], 3, 8))
    for x0, x1 in ((137, 148), (303, 292)): b.line([(x0, 505), (x1, 826)], 2.4, gold, curve=False, gloss=.6)
    for k in (-1, 1): b.felt([(220 + k * 8, 832), (220 + k * 40, 818), (220 + k * 82, 826), (220 + k * 98, 850), (220 + k * 90, 862), (220 + k * 8, 862)], '#16171d', 9, 5, nap=.1)
    J = mirror([(220, 172, 0), (252, 178), (322, 208), (346, 262), (336, 380), (326, 440), (334, 512, 0), (220, 526)], 220); b.felt(J, navy, 9, 7, fold=gather(b, [((300, 250), (262, 420), .9), ((140, 250), (178, 420), .9), ((318, 440), (236, 470), .9), ((122, 440), (204, 470), .9)], 5, 11)); b.edge(J, '#4d5880', .9, 6); b.line([(100, 492), (220, 506), (340, 492)], 1.9, gold, gloss=.6); b.line([(222, 224), (226, 520)], .9, '#4d5880', on=6, off=4)
    b.felt([(176, 170, 0), (264, 170, 0), (258, 212, 0), (220, 221, 0), (182, 212, 0)], navy, 7, 4); b.line([(179, 209), (220, 218), (261, 209)], 2., gold, gloss=.6); b.line([(178, 174), (220, 177), (262, 174)], 1.4, gold, gloss=.6)
    for x in (176, 264):
        q = lambda v: x + (x - 220) * .42 * (1 - (v - 240) / 220)
        b.line([(q(236), 236), (q(466), 466)], 1.7, gold, curve=False, gloss=.6)
        for v in (252, 304, 356, 408, 460): b.knot(q(v), v, 9.5, '#c9952e', 1.4, .55)
    g = '#eeece6'; a = Part(330, 320, 13); a.felt([(26, 40), (66, 24), (92, 60), (120, 128), (212, 126), (218, 178), (110, 190), (66, 170), (30, 90)], navy, 9, 7, fold=gather(a, [((70, 170), (124, 126), 1.), ((60, 140), (110, 118), .8)], 5, 7)); a.felt([(206, 120, 0), (226, 121, 0), (228, 184, 0), (207, 182, 0)], navy, 5, 2.5); a.line([(210, 122), (212, 182)], 1.7, gold, gloss=.6); a.line([(221, 122), (223, 182)], 1.7, gold, gloss=.6)     # upper arm and forearm, the hand round the lever
    a.felt([(224, 128), (250, 116), (284, 120), (298, 134), (299, 168), (286, 184), (254, 188), (226, 178)], g, 9, 6, nap=.3); a.felt([(232, 132), (252, 124), (276, 138), (274, 152), (256, 150), (236, 154)], g, 6, 4, nap=.3)
    for y in (142, 156, 170): a.line([(280, y), (298, y + 1)], .9, '#a9adb6')
    q = Part(190, 330, 14); q.felt([(120, 20), (158, 40), (150, 100), (112, 190), (120, 262), (76, 268), (52, 190), (84, 80)], navy, 9, 7, fold=gather(q, [((60, 200), (112, 176), 1.), ((60, 180), (108, 160), .7)], 5, 7)); q.line([(76, 256), (120, 249)], 1.7, gold, gloss=.6); q.felt([(80, 268), (122, 260), (136, 288), (120, 314), (92, 314)], g, 8, 5, nap=.3)
    return dict(body=(b, dict()), head=(h, dict(at=(130, 232), on=(220, 190), under=2)), arm=(a, dict(at=(60, 56), on=(326, 240))), arm2=(q, dict(at=(134, 50), on=(116, 240), under=1)))

def desk():
    """The front desk: fifty, broad, quick. Telephone under the ear, a badge in one hand, a pencil in the other."""
    skin, green = '#d09c7c', '#2f5f58'; h = Part(300, 320, 25); dx = 20; r = np.random.default_rng(5)
    h.felt([(130, 40), (196, 60), (212, 120), (206, 190), (176, 214), (84, 214), (54, 190), (48, 120), (64, 60)], '#2e211d', 7, 8); neck(h, skin, 30, 190, 280); ears(h, skin, 60, 142); skull(h, skin, 62, 62, 218, .98)
    for k in (-1, 1): h.shade(np.clip((17 - np.hypot(h.u - 130 - 4 - k * 36, h.v - 166)) / 14, 0, 1), '#e58f78', .55)
    hair = [[(134 + k * 2, 62 + i * 1.6), (130 + k * (30 + i * 2.7), 66 + i * 4.2), (130 + k * (62 + r.uniform(-2, 5)), 104 + i * 6.5)] for k in (-1, 1) for i in range(11)]; h.wool(hair, 3.0, ['#3a2a24', '#4a362d', '#2c1f1a', '#8d8a88'], 6); t = np.linspace(0, 2 * np.pi, 9)
    h.felt([(130 + 34 * np.cos(q), 40 + 27 * np.sin(q)) for q in t[:-1]], '#33241f', 12, 9); h.wool([[(130 + (33 - i * 5) * np.cos(q), 40 + (26 - i * 4) * np.sin(q)) for q in np.linspace(i, i + 5.6, 9)] for i in range(5)], 3.0, ['#3a2a24', '#4a362d', '#77706c'], 8); eyes(h, 140, 26, .5, 4.7, 0, '#201713'); brows(h, 119, 27, .5, '#33241f', 13, -.3, 2.4, (3, 0)); nose(h, skin, .5, 136, 32, 12, .82)
    h.felt([(118, 184), (134, 180), (152, 184), (149, 197), (134, 201), (121, 196)], '#8e2f2c', 4, 3, nap=.2); h.line([(121, 189), (135, 191), (150, 188)], 1.0, '#4c1512')
    for k in (-1, 1): L = [(130 + 3.5 + k * 27 + 19 * np.cos(q), 143 + 16 * np.sin(q)) for q in t]; h.line(L, 1.5, '#7b2036', curve=True)
    h.line([(123, 141), (133, 138), (143, 141)], 1.5, '#7b2036')
    for k in (-1, 1): h.knot(130 + k * 70, 170, 5, '#c9952e', 1.3)
    ph = Part(150, 250, 26); ph.felt([(40, 20), (84, 14), (104, 30), (106, 60), (92, 72), (74, 78), (70, 120), (74, 166), (92, 174), (106, 188), (102, 218), (82, 232), (40, 224), (30, 204), (42, 170), (46, 120), (44, 74), (30, 48)], '#1a1c23', 13, 8, nap=.10, tone=.03); [ph.line([(90 + 5 * i, 32 + 7 * j), (91 + 5 * i, 33 + 7 * j)], 1.1, '#000000', curve=False) for i in (0, 1, 2) for j in (0, 1, 2, 3)]; ph.c.G[ph.d > 0] = .35
    b = Part(600, 560, 21); W_ = fabric('weave', 3, warp='#e8eaec', weft='#eceded', p=2.4); b.felt([(262, 96), (338, 96), (408, 126), (452, 190), (462, 330), (458, 560, 0), (142, 560, 0), (138, 330), (148, 190), (192, 126)], None, 9, 8, cloth=W_, fold=gather(b, [((300, 200), (270, 500), .8), ((320, 200), (346, 500), .8)], 5, 10))
    for x, y in ((302, 236), (303, 306), (304, 376), (304, 446)): b.knot(x, y, 6, '#e3e0d8', .5, .4)
    K = [(196, 112), (246, 92), (258, 150), (266, 320), (258, 560, 0), (120, 560, 0), (112, 340), (124, 190)]
    for P in (K, [(600 - q[0], *q[1:]) for q in K]): b.felt(P, None, 10, 7, cloth=fabric('knit', 4, warp=green), fold=gather(b, [((160, 180), (190, 430), .9), ((440, 180), (410, 430), .9)], 6, 14)); b.edge(P, '#7fa79f', 1.1, 8, 8, 5)
    for i, y in enumerate((250, 350, 450)): b.knot(250 + i * 2, y, 9, '#6b4326', .5, .45)
    for k in (-1, 1): b.felt([(300, 128), (300 + k * 34, 108), (300 + k * 66, 118), (300 + k * 60, 160), (300 + k * 28, 152)], None, 8, 5, cloth=fabric('dots', 7))
    b.felt([(286, 116), (314, 116), (318, 146), (300, 154), (282, 146)], None, 9, 5, cloth=fabric('dots', 8)); sl = fabric('knit', 9, warp=green)
    a = Part(330, 330, 22); a.felt([(60, 18), (108, 30), (112, 90), (98, 190), (196, 226), (204, 282), (92, 276), (34, 232), (30, 110)], None, 10, 8, cloth=sl, fold=gather(a, [((40, 220), (110, 180), 1.), ((36, 190), (100, 160), .7)], 6, 9)); a.felt([(192, 222, 0), (214, 228, 0), (220, 284, 0), (198, 286, 0)], '#e8eaec', 5, 3, nap=.2); a.felt([(214, 236), (246, 226), (276, 238), (288, 262), (268, 284), (222, 280)], skin, 8, 6, nap=.3); a.felt([(238, 236), (262, 220), (278, 224), (272, 240), (248, 250)], skin, 6, 4, nap=.3)      # writes
    a.felt([(256, 176, 0), (266, 180, 0), (300, 288, 0), (296, 300, 0), (288, 292, 0)], '#d99a22', 5, 2, nap=.1)
    q = Part(300, 330, 23); q.felt([(200, 18), (246, 34), (268, 110), (250, 214), (196, 262), (96, 236), (106, 184), (188, 196), (186, 100)], None, 10, 8, cloth=sl, fold=gather(q, [((258, 210), (190, 190), 1.), ((262, 180), (196, 168), .7)], 6, 9)); q.felt([(90, 180, 0), (110, 184, 0), (100, 240, 0), (80, 234, 0)], '#e8eaec', 5, 3, nap=.2); q.felt([(86, 186), (54, 176), (26, 188), (20, 210), (44, 230), (84, 232)], skin, 8, 6, nap=.3); q.felt([(62, 192), (40, 170), (24, 168), (24, 184), (48, 206)], skin, 6, 4, nap=.3)     # hands over
    return dict(body=(b, dict()), head=(h, dict(at=(130, 246), on=(300, 118), under=2)), phone=(ph, dict(at=(60, 120), on=(206, 32), z=1)), arm=(a, dict(at=(76, 60), on=(150, 190), z=2)), arm2=(q, dict(at=(222, 60), on=(450, 190), z=2)))

def visitor():
    """A visitor, from behind: raincoat, wet umbrella, hat in the hand."""
    coat = '#a5967a'; f = lambda sd: fabric('weave', sd, warp='#a08f72', weft='#ad9f84', p=2.6, W=TWILL(2, 1)); h = Part(260, 290, 31); skin = '#c98f6d'; neck(h, skin, 28); ears(h, skin, 56, 146); skull(h, skin, 56, 66, 206, .86); r = np.random.default_rng(4); h.wool([[(130 + x, 128 + abs(x) * .10 + r.uniform(-4, 4)), (130 + x * 1.06, 160 + r.uniform(-4, 4)), (130 + x * .86, 196 - abs(x) * .25 + r.uniform(-5, 4))] for x in np.linspace(-56, 56, 34)], 2.6, ['#6b6460', '#8d8783', '#575150', '#a7a29e'], 3); h.wool([[(76, 126), (80 + i * 2, 108 - i * 3), (92 + i * 5, 92 - i * 3)] for i in range(4)] + [[(184, 126), (180 - i * 2, 108 - i * 3), (168 - i * 5, 92 - i * 3)] for i in range(4)], 2.2, ['#8d8783', '#a7a29e'], 5)
    b = Part(460, 900, 32); b.felt([(152, 702, 0), (308, 702, 0), (300, 846, 0), (240, 850, 0), (231, 730), (220, 850, 0), (160, 846, 0)], '#3a3f4b', 6, 5)
    for k in (-1, 1): b.felt([(230 + k * 8, 842), (230 + k * 36, 834), (230 + k * 72, 842), (230 + k * 78, 866), (230 + k * 70, 876), (230 + k * 8, 876)], '#3b2417', 9, 5, nap=.1)
    J = mirror([(230, 168, 0), (270, 172), (338, 204), (362, 270), (344, 420), (372, 700, 0), (232, 716, 0)], 230); b.felt(J, None, 10, 8, cloth=f(5), fold=gather(b, [((190, 440), (170, 690), 1.), ((270, 440), (292, 690), 1.), ((230, 450), (231, 700), .9), ((320, 430), (346, 690), .7), ((140, 430), (114, 690), .7), ((300, 240), (262, 400), .7), ((160, 240), (198, 400), .7)], 8, 13)); b.edge(J, '#d5c9b0', 1., 7); b.line([(231, 470), (232, 706)], 1.2, '#5f5542', curve=False)
    b.felt([(106, 404, 0), (354, 404, 0), (356, 442, 0), (104, 442, 0)], None, 7, 4, cloth=f(6)); b.line([(108, 411), (352, 411)], .9, '#d5c9b0', curve=False, on=6, off=4); b.line([(108, 435), (352, 435)], .9, '#d5c9b0', curve=False, on=6, off=4); b.felt([(140, 160, 0), (230, 148), (320, 160, 0), (336, 214), (230, 226), (124, 214)], None, 9, 5, cloth=f(7)); b.edge([(140, 160, 0), (230, 148), (320, 160, 0), (336, 214), (230, 226), (124, 214)], '#d5c9b0', .9, 6)
    for k in (-1, 1): b.felt([(230 + k * 70, 196), (230 + k * 122, 212), (230 + k * 124, 232), (230 + k * 72, 216)], None, 5, 3, cloth=f(8)); b.knot(230 + k * 82, 209, 6, '#4b2d1c', .5, .5)
    a = Part(260, 420, 33); a.felt([(60, 20), (106, 32), (118, 110), (112, 220), (120, 312), (62, 318), (44, 210), (36, 100)], None, 10, 8, cloth=f(9), fold=gather(a, [((44, 210), (112, 180), .8), ((46, 240), (112, 214), .6)], 6, 8)); a.felt([(64, 314), (116, 308), (126, 336), (112, 366), (78, 366)], skin, 8, 6, nap=.3); H_ = [(4, 360), (56, 340), (152, 340), (212, 362), (200, 384), (14, 384)]; a.felt([(46, 370), (56, 410), (106, 422), (158, 410), (168, 370)], '#4f4438', 17, 13); a.felt([(47, 368), (167, 368), (163, 386), (51, 386)], '#7d2233', 6, 3); a.felt(H_, '#574b3d', 15, 9); a.edge(H_, '#a3937b', .9, 6)
    for i in range(4): a.felt([(73 + i * 11.5, 334), (84 + i * 11.5, 333), (85 + i * 11.5, 357), (79 + i * 11.5, 361), (74 + i * 11.5, 357)], skin, 7, 4, nap=.2)       # hangs down with the hat
    q = Part(330, 470, 34); q.felt([(230, 20), (272, 34), (294, 110), (268, 200), (180, 220), (110, 178), (134, 132), (196, 160), (208, 90)], None, 10, 8, cloth=f(10), fold=gather(q, [((280, 190), (200, 160), 1.)], 6, 9)); q.felt([(120, 128), (92, 104), (66, 106), (62, 132), (86, 162), (110, 172)], skin, 8, 6, nap=.3); q.line([(78, 140), (72, 440)], 4.2, '#20232b', curve=False); q.felt([(62, 200), (86, 200), (92, 320), (76, 420), (68, 420), (54, 320)], '#27304a', 8, 6, fold=gather(q, [((68, 210), (66, 400), 1.), ((80, 210), (79, 400), 1.)], 5, 4)); q.line([(78, 134), (80, 92), (98, 82), (112, 94)], 5, '#6b4326', gloss=.3)
    return dict(body=(b, dict()), head=(h, dict(at=(130, 226), on=(230, 172), under=2)), arm=(a, dict(at=(76, 56), on=(344, 236), z=1)), arm2=(q, dict(at=(246, 56), on=(116, 236), z=1)))

def beginner():
    """The first day: a new shirt with the folds of the shop still in it, trousers a hand too short, odd socks, and a stack of folders up to the chin."""
    skin = '#e2b28c'; h = Part(280, 300, 41); r = np.random.default_rng(7); h.felt([(130, 38), (188, 52), (208, 104), (200, 160), (176, 186), (84, 186), (60, 160), (52, 104), (72, 52)], '#7a3318', 8, 9); neck(h, skin, 22, 190, 262); ears(h, skin, 52, 144, 1.15); skull(h, skin, 53, 62, 212, .74); curls = []
    for i in range(60): t = r.uniform(np.pi * 1.02, np.pi * 1.98); R = r.uniform(.80, 1.10); x, y = 130 + 62 * R * np.cos(t), 104 + 62 * R * np.sin(t); q = r.uniform(5, 9); w = r.uniform(0, 6.28); curls.append([(x + q * np.cos(w + v) * (1 + v * .10), y + q * np.sin(w + v) * (1 + v * .10)) for v in np.linspace(0, 5.2, 7)])
    h.wool(curls, 2.6, ['#a8481f', '#c25a27', '#8a3717', '#d0703a'], 9)
    for k in (-1, 1): h.felt([(130 + 5 + k * 24 + 11 * np.cos(q), 138 + 12 * np.sin(q)) for q in np.linspace(0, 6.28, 9)[:-1]], '#f3f1ea', 3, 3, nap=.1); h.knot(130 + 8 + k * 24, 141, 5.2, '#1b1f2b', .9)
    brows(h, 116, 25, .5, '#8a3717', 12, 0, 2.2, (4, 7)); nose(h, skin, .5, 140, 24, 10, .84); mouth(h, 188, .6, 9, -1.2, '#8b3b2e', 1.7)
    for i in range(16): k = 1 if i % 2 else -1; h.shade(np.clip((1.9 - np.hypot(h.u - 134 - k * r.uniform(12, 40), h.v - r.uniform(156, 176))) * 1.2, 0, 1), '#b0663f', .8)
    b = Part(460, 900, 42); T = [(160, 470, 0), (300, 470, 0), (292, 790, 0), (240, 792, 0), (230, 580), (220, 792, 0), (168, 790, 0)]
    for k, c in ((-1, '#d99a22'), (1, '#1a8297')): b.felt([(230 + k * 16, 780, 0), (230 + k * 54, 780, 0), (230 + k * 52, 846, 0), (230 + k * 16, 846, 0)], None, 5, 4, cloth=fabric('knit', 4, warp=c)); b.felt([(230 + k * 60, 842), (230 + k * 44, 830), (230 + k * 14, 834), (230 - k * 2, 852), (230 + k * 2, 872), (230 + k * 58, 872), (230 + k * 66, 858)], '#e9e7e0', 9, 5, nap=.1); b.line([(230 + k * 8, 865), (230 + k * 62, 865)], 1.6, '#c92c1f')
    b.felt(T, '#3c4351', 7, 6, fold=gather(b, [((184, 500), (194, 780), .8), ((276, 500), (266, 780), .8), ((200, 560), (180, 600), .8), ((262, 560), (282, 600), .8)], 5, 9)); b.edge(T, '#767e8e', .9, 6)
    sh = fabric('weave', 4, warp=threads([('#e9ebee', 9), ('#2f4674', 1), ('#e9ebee', 9), ('#b7791d', 1)]), weft=threads([('#e9ebee', 9), ('#2f4674', 1), ('#e9ebee', 9), ('#b7791d', 1)]), p=2.7); J = mirror([(230, 178, 0), (262, 180), (318, 208), (336, 262), (322, 400), (328, 520, 0), (230, 534)], 230); F = gather(b, [((300, 240), (290, 500), .5), ((160, 240), (170, 500), .5)], 5, 10); 
    for y in (268, 372, 476): F += 3.0 * np.sign(b.v - y) * np.exp(-np.abs(b.v - y) / 9)                      # the folds of the shop
    F += 2.6 * np.sign(b.u - 196) * np.exp(-np.abs(b.u - 196) / 8); b.felt(J, None, 9, 7, cloth=sh, fold=F); b.felt([(196, 176, 0), (230, 206, 0), (212, 226, 0), (184, 196, 0)], None, 6, 3, cloth=sh); b.felt([(264, 176, 0), (230, 206, 0), (248, 226, 0), (276, 196, 0)], None, 6, 3, cloth=sh)
    st = Part(330, 340, 43); cols = ['#8d382d', '#c79a4a', '#3f5f8a', '#d8d5cb', '#52664a', '#6d4a3a', '#8a98a6', '#b9853c']; y = 318
    for i, c in enumerate(cols): t = [30, 40, 26, 34, 44, 24, 36, 28][i]; dx = [0, 8, -7, 5, -3, 10, -8, 3][i]; k = [0, 1.5, -1, .8, -1.6, 1, -.6, 1.4][i]; y -= t; st.felt([(42 + dx, y + k, 0), (288 + dx, y - k, 0), (289 + dx, y + t - 2 - k, 0), (43 + dx, y + t - 2 + k, 0)], c, 8, 3.4, nap=.35); [st.line([(60 + dx, y + 8 + j * 7), (272 + dx, y + 8 + j * 7)], .7, '#f3f1ea', curve=False) for j in range(int((t - 12) / 7))]
    a = Part(420, 300, 44); 
    for k in (-1, 1): m = lambda P: [(210 + k * x, *q) for x, *q in P]; a.felt(m([(82, 20), (124, 34), (150, 120), (142, 214), (96, 250), (44, 236), (44, 196), (92, 180), (96, 110)]), None, 9, 7, cloth=sh, fold=gather(a, [((210 + k * 146, 200), (210 + k * 90, 180), 1.)], 5, 8)); a.felt(m([(52, 190, 0), (36, 192, 0), (36, 240, 0), (52, 242, 0)]), '#e9ebee', 5, 3, nap=.2); a.felt(m([(40, 196), (10, 190), (-14, 200), (-16, 226), (8, 238), (40, 236)]), skin, 8, 6, nap=.3); [a.line(m([(-14, 204 + j * 9), (4, 203 + j * 9)]), .8, '#b57a55') for j in (0, 1, 2)]
    return dict(body=(b, dict()), head=(h, dict(at=(130, 236), on=(230, 196), under=2)), stack=(st, dict(at=(165, 318), on=(230, 452), z=1)), arms=(a, dict(at=(210, 60), on=(230, 254), z=2)))

def colleague():
    """The older colleague: round, short tie, glasses pushed up on the forehead, a white beard. He bends down a little and points at the one line that counts."""
    skin = '#b9805c'; h = Part(280, 300, 51); r = np.random.default_rng(2); neck(h, skin, 34, 190, 270); ears(h, skin, 62, 142, 1.15); skull(h, skin, 63, 58, 222, 1.0); h.wool([[(130 + k * (60 + r.uniform(-3, 5)), 96 + i * 5), (130 + k * (70 + r.uniform(-2, 5)), 106 + i * 5), (130 + k * (64 + r.uniform(-4, 4)), 122 + i * 5)] for k in (-1, 1) for i in range(9)], 2.7, ['#e2e2df', '#c8c9c9', '#f0efeb'], 3); eyes(h, 138, 26, -.6, 4.6, 1.); brows(h, 121, 27, -.6, '#d8d8d4', 15, .5, 3.2)
    P = [[(130 + x, 172 + abs(x) * -.10 + r.uniform(-3, 3)), (130 + x * 1.02 - 3, 196 + r.uniform(-3, 3)), (130 + x * .80 - 5, 232 - abs(x) * .45 + r.uniform(-5, 6))] for x in np.linspace(-60, 60, 40)]; h.wool(P, 3.0, ['#eceae4', '#d3d4d3', '#c0c2c4', '#f4f2ec'], 4); h.wool([[(124 + k * 2, 176 + i * 2.2), (124 + k * 18, 172 + i * 3), (124 + k * 36, 182 + i * 2.2)] for k in (-1, 1) for i in range(5)], 2.7, ['#f4f2ec', '#dfdfdc'], 6); nose(h, skin, -.7, 134, 40, 17, .86); t = np.linspace(0, 2 * np.pi, 9)
    for k in (-1, 1): h.line([(130 - 3 + k * 28 + 20 * np.cos(q), 84 + 14 * np.sin(q)) for q in t], 1.8, '#1b1f2b')
    h.line([(119, 82), (127, 79), (135, 82)], 1.8, '#1b1f2b'); h.line([(80, 80), (68, 96)], 1.6, '#1b1f2b'); h.line([(174, 80), (190, 96)], 1.6, '#1b1f2b')
    b = Part(560, 900, 52); b.felt([(170, 560, 0), (400, 560, 0), (386, 842, 0), (300, 846, 0), (288, 660), (272, 846, 0), (190, 842, 0)], None, 8, 7, cloth=fabric('cord', 5, warp='#6d4a30'), fold=gather(b, [((220, 600), (226, 830), .8), ((350, 600), (344, 830), .8)], 5, 10))
    for k in (-1, 1): b.felt([(285 + k * 10, 838), (285 + k * 44, 826), (285 + k * 98, 838), (285 + k * 108, 862), (285 + k * 98, 876), (285 + k * 10, 876)], '#3b2417', 10, 6, nap=.1)
    sh = fabric('weave', 6, warp=threads([('#dfe6ee', 5), ('#7f9cc0', 2)]), weft='#e6ebf0', p=2.6); J = [(262, 176, 0), (320, 178, 0), (386, 206), (428, 280), (450, 420), (436, 540), (404, 596, 0), (176, 596, 0), (130, 530), (118, 410), (140, 280), (190, 208)]; b.felt(J, None, 10, 9, cloth=sh); V = [(214, 200), (252, 192, 0), (286, 330, 0), (330, 192, 0), (366, 204), (398, 290), (446, 420), (432, 536), (406, 582, 0), (174, 582, 0), (134, 528), (122, 410), (160, 290)]; b.felt(V, None, 9, 9, cloth=fabric('knit', 5, warp='#b07a22'), fold=gather(b, [((170, 480), (300, 540), .6), ((410, 480), (290, 540), .6)], 7, 18)); b.edge(V, '#e6c27a', 1.2, 8, 8, 5)
    b.felt([(270, 200, 0), (304, 200, 0), (300, 226, 0), (276, 226, 0)], '#74233a', 8, 4, nap=.15); t = Part(90, 200, 55); t.felt([(33, 8, 0), (57, 8, 0), (75, 142, 0), (49, 176, 0), (21, 144, 0)], None, 7, 4, cloth=fabric('weave', 7, warp=threads([('#74233a', 14), ('#b8933f', 2)]), weft='#74233a', p=2.2, turn=32, W=SATIN)); b.felt([(238, 178, 0), (288, 212, 0), (262, 238, 0), (226, 200, 0)], None, 6, 3, cloth=sh); b.felt([(342, 178, 0), (288, 212, 0), (316, 238, 0), (354, 200, 0)], None, 6, 3, cloth=sh)
    a = Part(420, 340, 53); a.felt([(330, 20), (376, 40), (392, 120), (360, 210), (270, 236), (158, 206), (166, 158), (270, 176), (308, 110)], None, 10, 8, cloth=sh, fold=gather(a, [((376, 200), (300, 160), 1.), ((380, 170), (310, 136), .7)], 6, 9)); a.felt([(150, 152, 0), (174, 156, 0), (166, 212, 0), (142, 206, 0)], None, 6, 3, cloth=sh); a.felt([(146, 158), (116, 148), (92, 160), (88, 184), (110, 204), (142, 204)], skin, 9, 6, nap=.3); a.felt([(110, 152), (70, 158), (28, 170), (20, 180), (32, 186), (76, 180), (108, 178)], skin, 8, 5, nap=.3); a.felt([(124, 154), (112, 134), (100, 134), (100, 150), (112, 166)], skin, 6, 4, nap=.3); [a.line([(92, 172 + j * 10), (112, 174 + j * 10)], .9, '#7d4f35') for j in (1, 2)]                       # points
    q = Part(260, 380, 54); q.felt([(60, 20), (112, 40), (128, 130), (118, 230), (150, 300), (104, 326), (62, 240), (34, 110)], None, 10, 8, cloth=sh, fold=gather(q, [((60, 230), (120, 200), 1.), ((56, 200), (116, 176), .7)], 6, 9)); q.felt([(100, 316, 0), (146, 290, 0), (158, 308, 0), (112, 336, 0)], None, 5, 3, cloth=sh); q.felt([(112, 326), (150, 302), (176, 318), (176, 344), (148, 362), (122, 350)], skin, 9, 6, nap=.3)
    return dict(body=(b, dict()), head=(h, dict(at=(130, 246), on=(290, 196), under=2)), tie=(t, dict(at=(45, 10), on=(288, 220), z=.3)), arm=(a, dict(at=(346, 62), on=(168, 262), z=1)), arm2=(q, dict(at=(78, 62), on=(400, 262), z=1)))

PEOPLE = {k: v for k, v in globals().items() if k in ('operator', 'desk', 'visitor', 'beginner', 'colleague')}
def flat(parts, scale=1.):
    """All parts together: for looking."""
    b = parts['body'][0]; pad_ = 160; W, H = int((b.W + 2 * pad_) * S), int((b.Hh + 2 * pad_) * S); im = Image.new('RGB', (W, H), '#8f979d')
    for n, (p, o) in sorted(parts.items(), key=lambda q: (-q[1][1]['under'] if q[1][1].get('under') else 1 if q[0] == 'body' else 2 + q[1][1].get('z', 0))): a = Image.fromarray((np.clip(p.picture(), 0, 1) * 255).astype(np.uint8)); x, y = [(o.get('on', (0, 0))[k] - o.get('at', (0, 0))[k] + pad_) * S for k in (0, 1)]; im.paste(a, (int(x), int(y)), a)
    return im
if __name__ == '__main__':
    a = sys.argv[1:]; D = a[a.index('--draft') + 1] if '--draft' in a else None; S = float(a[a.index('--px') + 1]) if '--px' in a else S
    for n in [k for k in a if k in PEOPLE] or list(PEOPLE):
        t = time.time(); parts = PEOPLE[n]()
        if D: flat(parts).save(os.path.join(D, n + '.jpg'), quality=90)
        else:
            f = os.path.join(HERE, '../assets/people.json'); J = json.load(open(f)) if os.path.exists(f) else {}; J[n] = {}
            for k, (p, o) in parts.items(): save(p.picture(), os.path.join(HERE, '../assets/people', f'{n}-{k}.avif'), 38, speed=4); J[n][k] = dict(w=p.W, h=p.Hh, **o)
            json.dump(J, open(f, 'w'), separators=(',', ':'))
        print('  ', n, f'{time.time() - t:.1f} s', flush=True)
