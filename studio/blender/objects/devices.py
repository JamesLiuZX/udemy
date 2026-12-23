"""Screens and machines. Screens are plain white: lay a real interface on the `screen` corners from index.json."""
from kit import *

upright = lambda o, at=(0, 0, 0), rot=(90, 0, 0): move(o, at, rot)
def lit(): return mat('#FFFFFF', 'soft', glow=.42, rough=.35, wave=0, grain=0, sss=0)

PW, PH, PD = 1.56, 3.26, .165
def phone_body(frame='ink'):
    """Upright phone, back at y = 0, front at y = -PD, standing on z = 0. Returns (parts, screen corners)."""
    F, G, S = mat(frame, 'soft', .9 if frame == 'ink' else 1), mat('ink', 'gloss', .55), mat('steel', 'satin'); R = .27; b = .058; c = PH / 2
    o = [upright(slab(rr(PW, PH, R, 14), PD, .045, m=F, seg=6), (0, 0, c)), upright(slab(rr(PW - .045, PH - .045, R - .022, 14), .014, .008, m=G), (0, -PD + .006, c)), upright(slab(rr(PW - 2 * b, PH - 2 * b, R - b, 14), .004, .001, m=lit(), seg=1), (0, -PD - .007, c))]
    o += [box(.022, .062, L, (s * (PW / 2 + .006), -PD / 2, z), .010, F, 3) for s, z, L in ((1, 2.05, .40), (-1, 2.35, .24), (-1, 2.02, .24), (-1, 2.72, .13))]
    o += [upright(cyl(.055, .02, m=mat('ink', 'gloss', .4), b=.004, seg=28), (0, -PD - .004, PH - b - .115))] if False else []
    w, h, y = PW / 2 - b, PH / 2 - b, -PD - .012; return o, [(-w, y, c + h), (w, y, c + h), (w, y, c - h), (-w, y, c - h)]

@obj('phone', 'phone app mobile screen device', px=1100)
def phone():
    o, q = phone_body(); st = dict(rot=(-7, 0, 9)); move(o, **st); screen([xf(p, **st) for p in q], round((PW - .116) / (PH - .116), 4), .1468); anchor(0, 0)

@obj('phone-hand', 'phone hand holding app mobile screen user', px=1120)
def phone_hand():
    zc = 4.30 - PH / 2; o, q = phone_body(); lift = (0, PD / 2, zc - PH / 2); move(o, lift); q = [Vector(p) + Vector(lift) for p in q]; H = mat('sand', 'soft', 1.12, sss=.10); C = np.array([0, 0, zc])
    fingers = [(.37, .200), (-.05, .208), (-.47, .200), (-.86, .176)]   # height of each finger from the middle of the phone, thickness
    def f(p):
        p = p - C; ph = sd.box(p, (0, 0, 0), (PW / 2, PD / 2, PH / 2), .10); fg = np.full(len(p), 9.0)
        for i, (z, r) in enumerate(fingers):   # from the knuckle, along the back, round the edge, on to the glass
            e = -PW / 2 - r + .012; t = .045 * abs(i - 1); y = -PD / 2 - r * .87 + .012
            fg = smin(fg, sd.path(p, [(.30, .46, z - .12), (-.36, .40, z - .03), (-.80, .25, z + .03), (e, .02, z + .07), (e + .075, y + .035, z + .10), (-.765 + t, y, z + .125)], [r * k for k in (1.08, 1.06, 1.04, 1.0, .96, .87)]), .03)
        pa = sd.box(p, (.18, .52, -.50), (.84, .27, .86), .26, (4, 0, -4)); pa = smin(pa, sd.egg(p, (.60, .44, -1.02), (.42, .36, .62), (0, -14, 0)), .25); q2 = p * np.array([1, .86, 1]); wr = sd.limb(q2, (.20, .50, -1.10), (.16, .52, -2.7), .56, .47)
        th = sd.path(p, [(.46, .50, -1.32), (.84, .40, -.94), (1.045, .20, -.46), (1.030, -.04, -.02), (.955, -.200, .28), (.835, -.238, .50)], [.36, .325, .262, .232, .206, .172])
        d = smin(smin(pa, wr, .35), fg, .13); d = smin(d, th, .20); return smax(d, -(ph - .004), .02)
    hand = blob(f, (-1.36, -.52, zc - 2.75), (1.52, 1.22, zc + .85), H, 230); o.append(hand); META['over'] = [hand]
    zb = zc - 1.86; B = mat('cobalt', 'soft'); sc = lambda pts, m, **k: lathe(pts, m, **k); sl = [lathe([(.64, zb - .34), (.64, zb + .10), (.72, zb + .10), (.735, zb - .34)], mat('white', 'plaster'), .03, sharp=60), lathe([(.62, zb - .12), (.80, zb - .12), (.86, zb - .55), (.92, -.6), (0, -.6)], B, [0, .06, .1, 0, 0], sharp=60)]
    [setattr(x, 'location', x.location) for x in sl]; bpy.context.view_layer.update(); move(sl, (.17, .585, 0), scale=(1, .95, 1)); o += sl; o += [ball(.045, (.17 + .64, .585 - .585, zb - .44 - i * .17), mat('brass'), 24) for i in range(2)]
    st = dict(rot=(-6, 0, 10), about=(.17, .6, 0)); move(o, **st); screen([xf(p, **st) for p in q], round((PW - .116) / (PH - .116), 4), .1468); META['sink'] = True; anchor(*xf((.17, .60, 0), **st)[:2])

@obj('laptop', 'laptop computer screen work software', px=1100)
def laptop():
    A, K, G = mat('white', 'soft', .93), mat('ink', 'soft'), mat('ink', 'gloss', .55); w, d, t = 3.7, 2.5, .13; o = [slab(rr(w, d, .17), t, .035, (0, 0, .03), A, 5), slab(rr(w - .5, d - .5, .1), .04, .01, (0, 0, 0), mat('ink', 'rubber'))]; z = .03 + t
    o.append(slab(rr(w - .52, 1.12, .06), .006, .002, (0, .40, z - .002), mat('white', 'soft', .74))); r = .222; rows = [(14, 1.0), (13.5, 1.0), (13, 1.0), (12, 1.0)]
    from objects.buildings import boxes
    ks = []; y = .84; W = w - .60
    for j, cols in enumerate(([.6] + [1] * 12 + [1.2], [1] + [1] * 12 + [.8], [1.3] + [1] * 11 + [1.5], [1.8] + [1] * 10 + [2.0], [1, 1, 1, 1.2, 5.2, 1.2, 1, 1.1, 1.1])):
        k = W / sum(cols); x = -W / 2; h = .13 if j == 0 else .205
        for c in cols: ks.append((x + c * k / 2, y - h / 2, z, c * k - .030, h - .030, .026)); x += c * k
        y -= h
    o.append(boxes(ks, K, .010, 2)); o.append(slab(rr(1.25, .80, .06), .005, .002, (0, -.72, z - .001), mat('white', 'soft', .82))); o.append(slab(rr(.42, .05, .024), .02, .006, (0, -d / 2 + .02, z - .019), mat('white', 'soft', .7)))
    o.append(tube([(-1.35, d / 2 - .035, z + .03), (1.35, d / 2 - .035, z + .03)], .055, K, curve=False)); H = 2.42; L = [slab(rr(w, H, .17), .075, .03, m=A, seg=5), slab(rr(w - .05, H - .05, .15), .010, .004, (0, 0, .073), G), slab(rr(w - .24, H - .30, .05), .004, .001, (0, .03, .083), lit(), 1), cyl(.018, .004, (0, H / 2 - .062, .083), mat('ink', 'gloss', .2), 0, seg=20)]
    a = 90 - 17; f = lambda p: xf(xf(p, (0, H / 2, 0)), (0, d / 2 - .02, z + .02), (a, 0, 0)); move(L, (0, H / 2, 0)); move(L, (0, d / 2 - .02, z + .02), (a, 0, 0)); o.append(L); sw, sh = (w - .24) / 2, (H - .30) / 2; st = dict(rot=(0, 0, 9)); screen([xf(f((sx * sw, .03 + sy * sh, .089)), **st) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))], round(sw / sh, 4), .0145); move(o, **st); anchor(0, 0)

@obj('monitor', 'monitor screen desktop computer trading software', px=1100)
def monitor():
    A, G = mat('white', 'soft', .95), mat('ink', 'gloss', .55); W, H = 3.9, 2.34; o = [slab(rr(1.45, 1.05, .12), .07, .025, (0, .18, 0), A, 5), box(.52, .09, 1.35, (0, .42, .04), .035, A, 5, (6, 0, 0))]; zc = .62 + H / 2; o.append(upright(cyl(.17, .20, m=A, b=.04, seg=48), (0, .28, zc)))
    p = [slab(rr(W, H, .13), .11, .045, m=A, seg=6), slab(rr(W - .04, H - .04, .115), .012, .005, (0, 0, .106), G), slab(rr(W - .17, H - .17, .05), .004, .001, (0, 0, .117), lit(), 1)]; f = lambda q: xf(q, (0, .12, zc), (90 - 4, 0, 0)); move(p, (0, .12, zc), (86, 0, 0)); o.append(p); sw, sh = (W - .17) / 2, (H - .17) / 2; st = dict(rot=(0, 0, 9)); screen([xf(f((sx * sw, sy * sh, .124)), **st) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))], round(sw / sh, 4), .0134); move(o, **st); anchor(0, 0)

@obj('server', 'server data centre computer cloud database infrastructure', px=960)
def server():
    from objects.buildings import boxes
    K, D, S, E = mat('ink', 'soft', 1.18), mat('ink', 'soft', .8), mat('steel', 'satin'), mat('sky', 'soft', glow=1.5); w, d, n, u = 1.75, 1.75, 7, .46; h = n * u + .30; o = [box(w, d, h, (0, 0, .09), .07, K, 5)] + [cyl(.10, .10, (sx * .68, sy * .68, 0), D, .02, seg=32) for sx in (-1, 1) for sy in (-1, 1)]; f = -d / 2; o.append(box(w - .18, .04, h - .20, (0, f + .012, .19), .01, D))
    for i in range(n):
        z = .24 + i * u; o.append(upright(slab(rr(w - .24, u - .055, .035), .06, .018, m=mat('white', 'soft', .92) if i == 4 else K), (0, f + .02, z + u / 2 - .02))); y = f - .043; c = z + u / 2 - .02; o += [tube([(s * .67, y + .01, c - .10), (s * .67, y - .055, c - .10), (s * .67, y - .055, c + .10), (s * .67, y + .01, c + .10)], .016, S, curve=False, res=4) for s in (-1, 1)]
        dk = D if i != 4 else mat('white', 'soft', .6)
        if i % 3 == 1: o += [boxes([(-.36 + q * .155, y + .006, c - .12, .115, .02, .24) for q in range(4)], dk, .01)] + [ball(.020, (-.36 + q * .155, y - .006, c - .085), E if (q + i) % 3 else mat('green', 'soft', glow=1.2), 14) for q in range(4)]
        else: o.append(boxes([(-.44 + q * .066, y + .006, c - .11, .030, .02, .22) for q in range(11)], dk, .006))
        o += [box(.17, .015, .036, (.42, y + .002, c + .045), .006, E if i != 2 else mat('red', 'soft', glow=1.0))] + [ball(.019, (.36 + q * .062, y, c - .05), [E, mat('green', 'soft', glow=1.2), mat('brass', 'soft', glow=.8)][(q + i) % 3], 14) for q in range(3)]
    o += [boxes([(w / 2 + .001, -.45 + q * .10, .60, .02, .045, 1.0) for q in range(10)] + [(w / 2 + .001, -.45 + q * .10, 2.0, .02, .045, 1.0) for q in range(10)], D, .008)]; move(o, rot=(0, 0, 5)); anchor(0, 0)

@obj('robot', 'robot ai assistant agent helper automation', px=960)
def robot():
    W, C, K, G, B = mat('white', 'soft'), mat('cobalt', 'soft'), mat('ink', 'soft'), mat('ink', 'gloss', .55), mat('brass'); E = mat('sky', 'soft', glow=1.7); o = []
    hd = lambda p: sd.box(p, (0, 0, 2.62), (.80, .62, .56), .36); vis = lambda p: smax(hd(p) - .012, smax(sd.box(p, (0, -.62, 2.60), (.63, .30, .31), .22), -9 + 0 * p[:, 0], .01), .02)
    o += [blob(hd, (-.9, -.72, 1.98), (.9, .72, 3.28), W, 120), blob(vis, (-.75, -.72, 2.2), (.75, -.2, 3.0), G, 130)]; eye = lambda p: smax(hd(p) - .030, sd.box(p, (0, -.60, 2.61), (.35, .20, .062), .06), .02); o.append(blob(eye, (-.45, -.75, 2.5), (.45, -.35, 2.72), E, 110))
    for s in (-1, 1): o += [lathe([(0, 0), (.24, 0), (.24, .07), (.19, .12), (0, .12)], C, .02, (s * .79, 0, 2.60), (0, s * 90, 0), 64), lathe([(0, .11), (.10, .11), (.10, .15), (0, .15)], B, .012, (s * .79, 0, 2.60), (0, s * 90, 0), 40)]
    o.append(lathe([(0, 1.88), (.27, 1.88), (.27, 1.94), (.235, 1.97), (.27, 2.00), (.27, 2.08), (0, 2.08)], K, .015)); bd = lambda p: smin(sd.box(p, (0, 0, 1.36), (.60, .46, .56), .34), sd.egg(p, (0, 0, .96), (.66, .54, .42)), .2); o.append(blob(bd, (-.8, -.66, .45), (.8, .66, 2.0), W, 130))
    ch = lambda off, a: (lambda p: smax(bd(p) - off, a(p), .02)); o.append(blob(ch(.012, lambda p: sd.box(p, (0, -.45, 1.38), (.33, .3, .24), .09)), (-.4, -.75, 1.1), (.4, -.2, 1.68), mat('white', 'soft', .84), 90)); bars = [(-.10, 1.49, .20), (-.04, 1.38, .14), (-.08, 1.27, .17)]
    for i, (x, z, L) in enumerate(bars): o.append(blob(ch(.034, lambda p, x=x, z=z, L=L: sd.box(p, (-.24 + L, -.45, z), (L, .3, .030), .028)), (-.3, -.7, z - .05), (.3, -.25, z + .05), C if i else mat('red', 'soft'), 90))
    o.append(blob(ch(.006, lambda p: np.abs(p[:, 2] - .92) - .014), (-.8, -.66, .88), (.8, .66, .96), mat('white', 'soft', .6), 130))
    for s in (-1, 1):
        A = [(s * .66, 0, 1.68), (s * .93, -.02, 1.36), (s * .90, -.20, 1.00)] if s < 0 else [(s * .66, 0, 1.68), (s * 1.02, -.08, 1.62), (s * 1.16, -.22, 2.04)]; o += [ball(.175, A[0], C, 40), limbs(A, .115, W), ball(.135, A[1], C, 40)]; d = (Vector(A[2]) - Vector(A[1])).normalized(); e = Vector(A[2]); o.append(tube([tuple(e - d * .02), tuple(e + d * .06)], .15, C, curve=False, caps=False))
        T = e + d * .20; q = Vector((d.z, 0, -d.x)).normalized(); mt = lambda p, T=T, d=d, q=q, s=s: smin(sd.limb(p, T - d * .06, T + d * .12, .150, .135), sd.limb(p, T - q * s * -.08, T + q * s * .17 + d * .10, .075, .065), .06); o.append(blob(mt, T - Vector((.4, .4, .4)), T + Vector((.4, .4, .4)), W, 80))
        o += [tube([(s * .28, 0, .66), (s * .29, 0, .30)], .15, K, curve=False), blob(lambda p, s=s: smax(sd.egg(p, (s * .31, -.08, .10), (.27, .38, .28)), .012 - p[:, 2], .04), (s * .31 - .34, -.52, -.02), (s * .31 + .34, .36, .42), C, 80)]
    move(o, rot=(0, 0, 9)); anchor(0, 0)

def limbs(P, r, m): return blob(lambda p: smin(sd.limb(p, P[0], P[1], r, r), sd.limb(p, P[1], P[2], r, r * .95), .06), np.min(P, 0) - r * 1.3, np.max(P, 0) + r * 1.3, m, 90)
