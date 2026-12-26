"""things.py: small real things seen from straight above, lit by the album's one window: a pince-nez (the judge) and the stub of a white pencil (the person who keeps the album).
Every thing is a height, worked out point by point; its normals look into a small room with one window at the upper left. Three points for every one that is kept.
    python -I bake/things.py assets [nippers pencil scissors]        writes <name>.webp (with alpha) and things.json {name: {w, h, k, lens: [[x, y, a, b], ...]}} in units of the page
"""
import sys, json, os
import numpy as np, cv2
OUT = sys.argv[1]; WANT = sys.argv[2:] or ['nippers', 'pencil', 'scissors']; SS = 3
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6)
st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
rng = np.random.default_rng(5)

def fbm(h, w, s, k=1, seed=1, sx=1):
    r = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); a = 1; t = 0
    for i in range(4):
        c = r.random((max(2, int(h / s) + 2), max(2, int(w / (s * sx)) + 2)), dtype=np.float32); o += a * cv2.resize(c, (w, h), interpolation=cv2.INTER_CUBIC); t += a; a *= .5 * k; s = max(1.5, s / 2)
    return o / t - .5

def room(d):
    """What a polished thing sees in the direction d: a dark room, a pale ceiling, one window of six panes low at the upper left."""
    x, y, z = d[..., 0], d[..., 1], d[..., 2]; az = np.arctan2(-y, -x); el = np.arcsin(np.clip(z, -1, 1)); v = .035 + .11 * st(-.2, .9, el) + .36 * st(.95, 1.5, el) + .10 * st(.3, 1, -x)
    u, w = (az - .62) / .46, (el - .52) / .34; pane = (st(1.04, .98, np.abs(u)) * st(1.04, .98, np.abs(w))); bars = st(.05, .09, np.abs(u - .33)) * st(.05, .09, np.abs(u + .33)) * st(.06, .10, np.abs(w)); v = v + 2.5 * pane * (.25 + .75 * bars)
    return v + .28 * st(.35, .0, np.abs(el - .15)) * st(1.2, .2, np.abs(az + 2.4))

def shade(z, alb, rough, metal, bump=0):
    gy, gx = np.gradient(z.astype(np.float32)); n = norm(np.dstack([-gx, -gy, np.ones_like(z)])); L = norm(np.float32([-.66, -.52, .54])); dif = np.clip((n * L).sum(-1), 0, None); sky = .5 + .5 * n[..., 2]; r = 2 * n[..., 2:] * n - np.float32([0, 0, 1])
    e = room(r); e2 = cv2.GaussianBlur(e, (0, 0), 3.5); e = e * (1 - rough) + e2 * rough; f = .04 + .96 * (1 - np.clip(n[..., 2], 0, 1)) ** 5
    body = alb * (1.02 * dif + .34 * sky)[..., None]; spec = e[..., None] * (np.where(metal, 1, 0)[..., None] * alb + np.where(metal, 0, 1)[..., None] * (f + .035)[..., None]); return np.where(metal[..., None], alb * .10 * sky[..., None] + spec, body + spec * (1 - rough[..., None] * .5))

def save(name, rgb, a, k, extra=None):
    h, w = a.shape; g = np.clip(rgb, 0, None); g = g / (1 + .22 * g); g = np.clip(g, 0, 1) ** (1 / 2.1); W, H = w // SS, h // SS; A = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA); P = cv2.resize(g * a[..., None], (W, H), interpolation=cv2.INTER_AREA) / np.maximum(A[..., None], 1e-4); im = np.dstack([P[..., ::-1], A]); im = np.round(np.clip(im, 0, 1) * 255).astype(np.uint8)
    p = f'{OUT}/{name}.webp'; cv2.imwrite(p, im, [cv2.IMWRITE_WEBP_QUALITY, 90]); J = f'{OUT}/things.json'; d = json.load(open(J)) if os.path.exists(J) else {}; d[name] = dict(w=round(W * k), h=round(H * k), k=k, **(extra or {})); json.dump(d, open(J, 'w'), separators=(',', ':')); print(name, W, H, os.path.getsize(p))

def tube(shape, pts, r, z0=0):
    """A bent wire: height above the page and its colour mask. pts [[x, y, radius factor, height], ...]"""
    h, w = shape; D = np.full((h, w), 1e9, np.float32); Z = np.zeros((h, w), np.float32); Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    for (x0, y0, f0, h0), (x1, y1, f1, h1) in zip(pts[:-1], pts[1:]):
        R = r * max(f0, f1) + 3; a, b, c, d = [int(v) for v in (max(0, min(x0, x1) - R), max(0, min(y0, y1) - R), min(w, max(x0, x1) + R + 1), min(h, max(y0, y1) + R + 1))]
        if c <= a or d <= b: continue
        xs, ys = X[b:d, a:c], Y[b:d, a:c]; dx, dy = x1 - x0, y1 - y0; q = dx * dx + dy * dy or 1; t = np.clip(((xs - x0) * dx + (ys - y0) * dy) / q, 0, 1); dd = np.hypot(xs - x0 - t * dx, ys - y0 - t * dy); rr = r * (f0 + (f1 - f0) * t); z = np.sqrt(np.clip(rr * rr - dd * dd, 0, None)) + h0 + (h1 - h0) * t; m = dd < rr; o = Z[b:d, a:c]; o[m] = np.maximum(o[m], z[m]); D[b:d, a:c] = np.minimum(D[b:d, a:c], dd - rr)
    return Z, np.clip(.5 - D, 0, 1)

def spline(P, n=26):
    P = [np.float64(p) for p in P]; o = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]

def nippers():
    k = 1.25; W, H = 1216, 560; s = SS; w, h = W * s, H * s; steel = np.float32([.80, .82, .84]); A = 214 * s; B = 178 * s; cy = 300 * s; X0, X1 = 262 * s, 928 * s; parts = []
    for cx, tl in ((X0, -.05), (X1, .05)):
        el = [(cx + A * np.cos(t) * np.cos(tl) - B * np.sin(t) * np.sin(tl), cy + A * np.cos(t) * np.sin(tl) + B * np.sin(t) * np.cos(tl), 1, 0) for t in np.linspace(0, 2 * np.pi, 160)]; parts.append((el, 8.2 * s))
    for sg, cx in ((1, X0 + A * .93), (-1, X1 - A * .93)):                                                   # the little plates that hold the nose, and the screws
        parts.append((spline([(cx - sg * 4 * s, cy - 62 * s, .9, 2 * s), (cx + sg * 26 * s, cy - 40 * s, 1.5, 9 * s), (cx + sg * 40 * s, cy + 10 * s, 2.1, 14 * s), (cx + sg * 34 * s, cy + 66 * s, 1.9, 12 * s), (cx + sg * 20 * s, cy + 104 * s, .9, 8 * s)]), 7 * s))
        parts.append(([(cx - sg * 6 * s, cy - 78 * s, 1, 6 * s), (cx + sg * 14 * s, cy - 84 * s, 1, 8 * s)], 13 * s))
    xm = (X0 + X1) / 2; parts.append((spline([(X0 + A * .90, cy - 82 * s, 1, 8 * s), (X0 + A * 1.10, cy - 128 * s, 1.1, 10 * s), (xm - 60 * s, cy - 196 * s, 1.25, 12 * s), (xm, cy - 214 * s, 1.3, 12 * s), (xm + 60 * s, cy - 196 * s, 1.25, 12 * s), (X1 - A * 1.10, cy - 128 * s, 1.1, 10 * s), (X1 - A * .90, cy - 82 * s, 1, 8 * s)]), 8.4 * s))
    ex = X1 + A; parts.append(([(ex + 2 * s, cy - 6 * s, 1, 2 * s), (ex + 20 * s, cy - 8 * s, 1, 2 * s)], 9 * s)); parts.append(([(ex + 36 * s + 14 * s * np.cos(t), cy - 9 * s + 14 * s * np.sin(t), 1, 0) for t in np.linspace(0, 6.3, 40)], 4.4 * s))                                                               # the ring for the cord
    Z = np.zeros((h, w), np.float32); M = np.zeros((h, w), np.float32)
    for p, r in parts: z, m = tube((h, w), p, r); Z = np.maximum(Z, z); M = np.maximum(M, m)
    Zs = cv2.GaussianBlur(Z, (0, 0), 1.3); wear = fbm(h, w, 60, seed=3); alb = steel * (1 + .30 * wear[..., None] + .10 * fbm(h, w, 7, seed=8)[..., None]); rgb = shade(Zs, alb, np.full((h, w), .30, np.float32), np.ones((h, w), bool)); save('nippers', rgb, M, k, dict(lens=[[round(cx / s * k), round(cy / s * k), round(A / s * k), round(B / s * k), tl] for cx, tl in ((X0, -.05), (X1, .05))], cord=[round((ex + 36 * s) / s * k), round((cy - 9 * s) / s * k)]))

def pencil():
    """A stub, cut with a knife, the point to the left. Cedar, brown varnish rubbed off where the fingers are, a white core."""
    k = 1; W, H = 1240, 116; s = SS; w, h = W * s, H * s; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); cy = h / 2; a = 46 * s; y = Y - cy + 3 * s * np.sin(X / w * 3); x = X - 14 * s; L = (W - 30) * s
    f = np.abs(((np.degrees(np.arcsin(np.clip(y / (a * 1.1547), -1, 1))) + 30) % 60) - 30); R = a * 1.09; ang = np.arcsin(np.clip(y / R, -1, 1)); hexr = a / np.cos((ang + np.pi / 6) % (np.pi / 3) - np.pi / 6)
    top = np.sqrt(np.clip(R * R - y * y, 0, None)); flatz = np.minimum(top, a * .985 + 0 * y); flatz = np.where(np.abs(y) > a * .56, a * .985 - (np.abs(y) - a * .56) * 1.45, a * .985); body = np.clip(flatz, 0, None)
    cut = 11 * s + x * .262 + 5 * s * np.sin(np.floor((y / a + 1) * 2.6) * 2.4 + 1) * st(60 * s, 200 * s, x) + 2.2 * s * fbm(h, w, 46 * s, seed=4) * 2; cone = np.sqrt(np.clip(cut * cut - y * y, 0, None)); wood = cone < body * 1.0; z = np.where(wood, cone, body); inside = (np.abs(y) < np.minimum(np.where(wood, cut, R), a * 1.17)) & (x > 0) & (x < L) & (z > 0)
    lead = wood & (cut + 1.4 * s * fbm(h, w, 14 * s, seed=9) * 3 < 24 * s); grain = fbm(h, w, 5 * s, seed=11, sx=26) + .5 * fbm(h, w, 2 * s, seed=12, sx=30); cedar = np.float32([.62, .40, .27]) * (1 + .75 * grain[..., None]); core = np.float32([.93, .93, .90]) * (1 + .10 * fbm(h, w, 5 * s, seed=2)[..., None])
    ridge = np.exp(-((np.abs(y) - a * .56) / (3.4 * s)) ** 2); worn = np.clip(st(.20, .27, fbm(h, w, 30 * s, seed=21, sx=1.7) * .62 + .30 * ridge * (.55 + .9 * fbm(h, w, 60 * s, seed=33)) + .085 * st(.34, .0, np.abs(x / L - .26))) + st(L - 16 * s, L - 8 * s, x), 0, 1)[..., None]; varn = np.float32([.050, .078, .072]) * (1 + .25 * fbm(h, w, 30 * s, seed=6)[..., None]); skin = varn * (1 - worn * .82) + cedar * .72 * worn * .82
    band = (x > L - 150 * s) & (x < L - 128 * s) | (x > L - 116 * s) & (x < L - 108 * s); skin = np.where(band[..., None], np.float32([.74, .72, .64]) * (1 - .5 * worn), skin); alb = np.where(lead[..., None], core, np.where(wood[..., None], cedar, skin)); knife = fbm(h, w, 40 * s, seed=17) * 9 * s * wood; Z = cv2.GaussianBlur(np.where(inside, z + knife + .5 * s * grain * wood, 0).astype(np.float32), (0, 0), 1.6 * s)
    rgb = shade(Z, alb.astype(np.float32), np.where(wood | (worn[..., 0] > .5), .95, .35).astype(np.float32), np.zeros((h, w), bool)); save('pencil', rgb, cv2.GaussianBlur(inside.astype(np.float32), (0, 0), .8), k, dict(tip=[15, 60]))

def scissors():
    """Two halves that turn on their screw: scissors-a lies on top of scissors-b. Pivot at (px, py) of each picture. Black japan on the bows, steel blades."""
    k = 1.25; W, H = 1330, 420; s = SS; w, h = W * s, H * s; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); px = 636 * s
    for half, sg in (('a', 1), ('b', -1)):
        py = (150 if sg > 0 else 270) * s; x = X - px; y = (Y - py) * sg; T = 660 * s                                   # blade to the right, bow to the left and (for a) below
        up = -(34 * s * (1 - np.clip(x / T, 0, 1)) ** .8 + 5 * s) * 1.0; lo = 26 * s * (1 - np.clip(x / T, 0, 1)) ** .55 + 1.2 * s; root = st(-86 * s, -30 * s, x); inb = (x > -86 * s) & (x < T) & (y > up * (.55 + .45 * root)) & (y < lo * (.7 + .3 * root))
        d = np.minimum(np.minimum(y - up, lo - y), np.minimum(T - x, x + 86 * s)); zb = np.clip(d, 0, 5 * s) * .8 + 20 * s; bev = np.clip(1 - (lo - y) / (13 * s), 0, 1); zb = zb - bev * 9 * s
        sh, ms = tube((h, w), [(px + a_ * s, py + sg * b_ * s, r_, z_ * s) for a_, b_, r_, z_ in [(q[0], q[1], q[2], q[3]) for q in spline([(-30, 0, 1.1, 0), (-130, 6, 1.05, 0), (-230, 30, .92, 0), (-318, 66, .86, 0)], 18)]], 28 * s)
        cx, cy_, A, B, tl = -452, 104, 140, 92, .16; el = [((cx + A * np.cos(t) * np.cos(tl) - B * np.sin(t) * np.sin(tl)), (cy_ + A * np.cos(t) * np.sin(tl) + B * np.sin(t) * np.cos(tl)), 1 + .22 * np.cos(t + 2.6), 0) for t in np.linspace(0, 6.2832, 130)]; bw, mb = tube((h, w), [(px + a_ * s, py + sg * b_ * s, r_, z_) for a_, b_, r_, z_ in el], 19 * s)
        zz = np.where(inb, zb, 0); han = np.maximum(sh, bw); Z = cv2.GaussianBlur(np.maximum(zz, han).astype(np.float32), (0, 0), 1.2 * s); M = np.maximum(np.maximum(ms, mb), cv2.GaussianBlur(inb.astype(np.float32), (0, 0), .8)); blade = inb & (zz >= han - 2 * s) & (x > -66 * s)
        br = fbm(h, w, 2.2 * s, seed=7 + sg, sx=40); rust = st(.20, .40, fbm(h, w, 34 * s, seed=14 + sg))[..., None]; steel = np.float32([.70, .72, .73]) * (1 + .55 * br[..., None]) * (1 - .55 * rust) + np.float32([.20, .13, .09]) * .5 * rust; chip = st(.245, .285, fbm(h, w, 22 * s, seed=40 + sg))[..., None]; jap = np.float32([.035, .038, .038]) * (1 - chip) + np.float32([.30, .30, .30]) * chip
        alb = np.where(blade[..., None], steel, jap).astype(np.float32); rgb = shade(Z, alb, np.where(blade, .75, .22).astype(np.float32), blade); v = np.clip((y - up) / (lo - y + y - up + 1e-3), 0, 1)[..., None]; rgb = np.where(blade[..., None], rgb * .5 + alb * (.62 - .42 * st(.05, .85, v) + .75 * st(.80, .86, v) * st(1.0, .93, v)) * (1 - .30 * np.clip(x / T, 0, 1))[..., None], rgb)
        if sg > 0: R = 17 * s; q = np.hypot(x, y); scr = q < R; zs = np.sqrt(np.clip((R * 1.5) ** 2 - q * q, 0, None)); slot = np.abs(x * .5 + y * .86) < 2.6 * s; al = np.dstack([np.where(slot, .10, .72)] * 3).astype(np.float32); r2 = shade(zs.astype(np.float32), al, np.full((h, w), .5, np.float32), np.ones((h, w), bool)) + al * .2; ring = np.exp(-((q - R) / (2.2 * s)) ** 2)[..., None]; rgb = np.where(scr[..., None], r2, rgb) * (1 - .6 * ring)
        save('scissors-' + half, rgb, M, k, dict(px=round(px / s * k), py=round(py / s * k)))

for n in WANT: globals()[n]() if n in globals() else print('later:', n)
