"""The office: cabinet, desk, typewriter, telephone, stamp, pen and the small things on a desk."""
from kit import *
import tex
from objects.paper import white, sheet, EDGES, loose, stack, crumple

upright = lambda o, at=(0, 0, 0), rot=(90, 0, 0): move(o, at, rot)     # a plate drawn flat (x right, y up) stood up to face the viewer

# ---------------------------------------------------------------- filing cabinet
def cabinet(open_=None):
    G, D, B, K = mat('green', 'soft'), mat('green', 'soft', .78), mat('brass'), mat('ink', 'soft'); w, d, n, dh = 1.62, 1.95, 4, .92; h = n * dh + .22; yf = -d / 2; o = [box(w - .08, d - .10, .14, (0, .02, 0), .02, K)]
    o += [box(.07, d - .01, h - .03, (s * (w / 2 - .04), 0, .10), .025, G) for s in (-1, 1)] + [box(w, d, .08, (0, 0, .10 + h - .08), .03, G, 5), box(w, d, .07, (0, 0, .10), .02, G), box(w - .1, .05, h - .1, (0, d / 2 - .03, .12), .01, G), box(w - .1, .30, h - .14, (0, yf + .20, .14), 0, D) if open_ is None else None]
    o.append(boxes_rails(w, h, n, dh, yf, G))
    if open_ is not None: o += [box(w - .12, .02, .9, (0, d / 2 - .10, .1), 0, D)] + [box(w - .1, .30, dh - .06, (0, yf + .20, .20 + i * dh), 0, D) for i in range(n) if i != open_]
    for i in range(n):
        z = .10 + .10 + i * dh; out = 1.22 if i == open_ else 0; g = [upright(slab(rr(w - .20, dh - .09, .045), .09, .028, m=G, seg=5), (0, .09, dh / 2 - .045))]; f = -.002
        g += [upright(plate([rr(.62, .27, .03), rr(.52, .17, .02)[::-1]], .035, .010, m=B), (0, f, dh * .67)), box(.54, .012, .19, (0, f - .004, dh * .67 - .095), 0, mat('white', 'paper'))]
        g += [tube([(-.25, f + .02, dh * .33), (-.25, f - .085, dh * .33), (.25, f - .085, dh * .33), (.25, f + .02, dh * .33)], .032, B, curve=False)] + [upright(cyl(.055, .02, m=B, b=.006, seg=32), (s * .25, f, dh * .33)) for s in (-1, 1)]
        if i == n - 1: g.append(upright(lathe([(0, 0), (.05, 0), (.045, .03), (0, .03)], B, .006, seg=32), (.60, f, dh * .67)))
        if i == open_:
            L = 1.42; iw = w - .30; g += [box(iw, L, .03, (0, .08 + L / 2, .07), .004, D)] + [box(.03, L, .56, (s * iw / 2, .08 + L / 2, .07), .008, G) for s in (-1, 1)]; r = random.Random(3); y = .16; k = 0
            while y < 1.34:
                c = r.choices(['sand', 'sand', 'sand', 'white', 'sky', 'red'], [5, 5, 5, 2, 2, .8])[0]; ww, hh = iw - .09, .64; tx = -ww / 2 + .20 + (k % 4) * (ww - .40) / 3; P = round_corners([(-ww / 2, 0), (ww / 2, 0), (ww / 2, hh), (tx + .19, hh), (tx + .16, hh + .10), (tx - .16, hh + .10), (tx - .19, hh), (-ww / 2, hh)], .03, 4, True); a = r.uniform(-1.5, 3.5)
                g.append(upright(slab(P, .018, .006, m=mat(c, 'paper', .98), seg=2), (0, y, .10), (90 - a, 0, 0))); g.append(box(.24, .006, .055, (tx, y - .024 + (hh + .02) * math.sin(rad(a)), .10 + hh + .022), .002, white(), 1, (-a, 0, 0)))
                for _ in range(r.choice((0, 1, 2, 2))): y += .016; g.append(upright(slab(rr(ww - .08, hh - .06 + r.uniform(0, .10), .01), .008, .002, m=mat(r.choice(EDGES), 'paper'), seg=1), (r.uniform(-.02, .02), y, .10 + (hh) / 2 + r.uniform(-.02, .03)), (90 - a, 0, 0)))
                y += r.uniform(.045, .072); k += 1
        move(g, (0, yf - .035 - out, z)); o.append(g)
    move(o, rot=(0, 0, 0)); anchor(0, 0 if open_ is None else -.4); return o

def boxes_rails(w, h, n, dh, yf, m):
    from objects.buildings import boxes
    return boxes([(0, yf + .05, .10 + .10 + i * dh - .045, w - .06, .10, .055) for i in range(1, n)] + [(s * (w / 2 - .065), yf + .055, .10, .12, .10, h - .04) for s in (-1, 1)], m, .012, 3)

@obj('cabinet-closed', 'filing cabinet records archive office storage', px=900)
def cabinet_closed(): cabinet()
@obj('cabinet-open', 'filing cabinet records archive folders drawer office', px=1000)
def cabinet_open(): cabinet(2)

# ---------------------------------------------------------------- stamp, pad, pen
@obj('stamp', 'rubber stamp approval approved bureaucracy official', px=840)
def stamp():
    R, K, B, S = mat('red', 'gloss'), mat('ink', 'soft'), mat('brass'), mat('oak', 'plaster', .95); o = [slab(rr(1.60, 1.02, .10), .09, .02, m=mat('red', 'rubber', .62)), slab(rr(1.70, 1.12, .13), .30, .07, (0, 0, .085), S, 6), slab(rr(1.34, .80, .10), .07, .025, (0, 0, .38), K)]
    o += [lathe([(0, .44), (.30, .44), (.30, .52), (.235, .56), (.235, .66), (0, .66)], B, .02), lathe([(0, .64)] + [(r, z) for r, _, z in spline([(.205, 0, .66), (.17, 0, .82), (.165, 0, 1.00), (.215, 0, 1.22), (.335, 0, 1.42), (.405, 0, 1.62), (.385, 0, 1.80), (.27, 0, 1.94), (.12, 0, 1.99)], 7)] + [(0, 2.0)], R, sharp=80)]
    o.append(box(.30, .02, .16, (0, -.565, .16), .008, mat('white', 'paper'))); move(o, rot=(0, 0, 20)); anchor(0, 0)

@obj('stamp-pad', 'ink pad stamp approval office', px=840)
def stamp_pad():
    K, S, R = mat('ink', 'soft'), mat('steel', 'satin'), mat('red', 'rubber', .80); w, d = 2.1, 1.4; o = [slab(rr(w, d, .14), .26, .05, m=K, seg=5), plate([rr(w - .04, d - .04, .12), rr(w - .20, d - .20, .07)[::-1]], .05, .016, (0, 0, .25), K), slab(rr(w - .21, d - .21, .07), .10, .035, (0, 0, .20), R, 5)]
    lid = [slab(rr(w, d, .14), .10, .04, m=K, seg=5), plate([rr(w - .04, d - .04, .12), rr(w - .16, d - .16, .08)[::-1]], .10, .02, (0, 0, .08), K), slab(rr(w - .5, d - .5, .06), .02, .008, (0, 0, .095), mat('white', 'paper'))]; move(lid, (0, d / 2 + .01, .30), (72, 0, 0)); move(lid, (0, 0, 0)); 
    V = [xf((0, -d / 2, 0), (0, d / 2 + .01, .30), (72, 0, 0))][0]; move(lid, (0, d / 2 + .03 - V.y, .30 - V.z)); o += [lid] + [tube([(s * .62 - .16, d / 2 + .03, .27), (s * .62 + .16, d / 2 + .03, .27)], .05, S, curve=False) for s in (-1, 1)]; move(o, rot=(0, 0, 10)); anchor(0, 0)

def fountain_pen(m='ink'):
    """Nib at the origin, body along +z, writing face towards -y."""
    K, B = mat(m, 'gloss'), mat('brass'); L = .74
    hw = lambda t: float(np.interp(t, [0, .08, .30, .62, .72, .80, 1.0], [.010, .020, .075, .150, .160, .130, .115])); up = lambda t: float(np.interp(t, [0, .3, 1], [0, .020, .045])); rr_ = .165
    def nib(x, y): t = y + .5; a = 2 * x * hw(t) / rr_; return (rr_ * math.sin(a), -up(t) - rr_ * math.cos(a) + rr_ - .015, t * L)
    o = [sheet(1, 1, nib, .020, B, nu=18, nv=44)]; c = lambda t: -up(t) - .015 - .012
    o.append(tube([(0, c(t), t * L) for t in np.linspace(.03, .56, 12)], .0042, mat('ink', 'soft', .6), curve=False, res=2)); o.append(upright(cyl(.020, .010, m=mat('ink', 'soft', .6), b=0, seg=20), (0, c(.58) + .002, .58 * L)))
    o.append(tube([(0, .020, .10), (0, .035, .30), (0, .05, L + .05)], .05, mat('ink', 'soft'), radii=[.35, .9, 1.35]))
    pr = lambda pts, k=8: [(r, z) for r, _, z in spline([(r, 0, z) for r, z in pts], k)]
    o += [lathe([(0, L - .13), (.135, L - .13)] + pr([(.150, L - .09), (.142, L + .10), (.150, L + .32), (.182, L + .56)]) + [(0, L + .56)], K, sharp=70), lathe([(0, L + .55), (.196, L + .55), (.196, L + .62), (0, L + .62)], B, .012), lathe([(0, L + .61)] + pr([(.205, L + .62), (.222, L + 1.1), (.226, L + 1.7), (.218, L + 2.0)]) + [(0, L + 2.0)], K, sharp=70)]
    z = L + 1.78; o += [lathe([(0, z), (.244, z), (.244, z + .05), (0, z + .05)], B, .012), lathe([(0, z + .04)] + pr([(.250, z + .05), (.262, z + .7), (.252, z + 1.35), (.232, z + 1.62)]) + [(0, z + 1.62)], K, sharp=70), lathe([(0, z + .16), (.264, z + .16), (.264, z + .25), (0, z + .25)], B, .012), lathe([(0, z + 1.60), (.240, z + 1.60), (.240, z + 1.65), (.205, z + 1.70), (.18, z + 1.80), (0, z + 1.83)], B, .02)]
    o.append(tube([(0, -.235, z + 1.62), (0, -.315, z + 1.58), (0, -.318, z + 1.3), (0, -.300, z + .80), (0, -.285, z + .62)], .030, B)); o.append(ball(.048, (0, -.292, z + .60), B, 24)); return o

@obj('pen', 'fountain pen sign signature write contract', px=920)
def pen(): move(fountain_pen(), rot=(0, 44, 30)); move(bpy.context.scene.objects[:], (0, 0, .012)); anchor(0, 0)

# ---------------------------------------------------------------- typewriter and telephone
def typewriter_build(body='sky', paper=True):
    M, D, K, S, W = mat(body, 'soft'), mat(body, 'soft', .72), mat('ink', 'soft'), mat('steel'), mat('white', 'soft'); w = 2.6; o = [slab(rr(w, 2.42, .22), .14, .04, (0, -.05, .05), D)]; o += [cyl(.10, .06, (sx * 1.1, sy * 1.0 - .05, 0), K, .015, seg=32) for sx in (-1, 1) for sy in (-1, 1)]
    ck = round_corners([(-1.24, .10), (1.12, .10), (1.12, .90), (.86, 1.02), (.34, 1.00), (-.06, .80), (-1.06, .40), (-1.24, .30)], [.05, .05, .14, .12, .16, .2, .12, .06], 6, True)
    for s in (-1, 1): c = slab(ck, .20, .06, m=M, seg=5); move(c, rot=(90, 0, 90)); move(c, (s * (w / 2 - .10) - .10, 0, 0)); o.append(c)
    a = math.degrees(math.atan2(.40, 1.0)); o.append(box(w - .36, 1.16, .05, (0, -.62, .37), .01, K, 3, (a, 0, 0))); o.append(box(w - .30, .10, .30, (0, -1.19, .10), .03, M))
    r = random.Random(3); rows = [(11, 0), (11, .09), (10, .16), (10, .24)]
    for j, (n, dx) in enumerate(rows):
        y = -.28 - j * .215; z = .46 + (y + .62) * .40 + .10
        for i in range(n): x = -1.02 + dx * .9 + i * .200; red = (j, i) in ((0, 10), (3, 0)); o += [lathe([(0, 0), (.083, 0), (.083, .035), (.072, .055), (0, .05)], mat('red', 'soft') if red else W, .012, (x, y, z), (10, 0, 0), 28), cyl(.022, .20, (x, y, z - .20), S, 0, seg=10)]
    o.append(tube([(-.66, -1.145, .345), (.66, -1.145, .345)], .055, W, curve=False))
    top = slab(rr(w - .34, .62, .06), .16, .05, (0, .02, 0), M, 5); hole = cyl(.62, .5, (0, -.24, -.1), None, 0, seg=72); top = cut(top, hole); top.data.materials.clear(); top.data.materials.append(M); bevel(top, .02, 3, 40); move(top, (0, .14, .78), (16, 0, 0)); o.append(top); o.append(box(w - .34, .60, .60, (0, .72, .20), .02, M))
    o.append(move(lathe([(0, 0), (.60, .0), (.60, .03), (0, .03)], K, 0, seg=64), (0, -.02, .70), (16, 0, 0))); n = 25
    for i in range(n): t = rad(192 + 156 * i / (n - 1)); o.append(tube([(.555 * math.cos(t), .125 + .270 * math.sin(t), .755 + .077 * math.sin(t)), (.13 * math.cos(t), .205 + .045 * math.sin(t), .815)], .0095, S, curve=False, res=2, caps=False))   # type bars, resting in the well behind the keys
    o.append(box(w - .30, .10, .34, (0, .26, .74), .03, D)); o += [cyl(.13, .05, (s * .66, .02, .985), K, .012, (16, 0, 0), 48) for s in (-1, 1)] + [cyl(.05, .06, (s * .66, .02, .99), S, .012, (16, 0, 0), 32) for s in (-1, 1)]
    y, z = .56, 1.14; o += [box(w + .10, .46, .10, (.05, .60, .98), .03, S, 4), move(cyl(.185, w - .20, m=K, b=.02, seg=72), (.05 - (w - .20) / 2, y, z), (0, 90, 0))]
    for s in (-1, 1): o += [move(lathe([(0, 0), (.17, 0), (.17, .12), (.12, .15), (0, .15)], K, .025, mod=lambda a, z: 1 - .035 * (.5 + .5 * math.cos(20 * a)), seg=160), (.05 + s * (w / 2 - .08), y, z), (0, s * 90, 0)), box(.06, .40, .34, (.05 + s * (w / 2 - .12), .60, .98), .03, S)]
    o.append(tube([(-w / 2 + .10, y, z + .18), (-w / 2 - .16, y - .10, z + .26), (-w / 2 - .30, y - .34, z + .30)], .030, S)); o.append(ball(.05, (-w / 2 - .31, y - .36, z + .30), S, 20)); o.append(tube([(-.95, y - .10, z + .21), (1.05, y - .10, z + .21)], .016, S, curve=False)); o += [cyl(.045, .06, (x, y - .10, z + .21), K, .008, (0, 90, 0), 24) for x in (-.5, .55)]
    if paper:
        P = [(-.185, 1.10 - z + z), (-.192, z + .06)]; q = lambda t: (0, 0)
        def fn(x, v):  # wraps the roller, then stands up and leans back
            t = v + .5; s = t * 1.62; r0 = .195
            if s < .42: a = rad(-10) + s / r0 * .92; return (x, y - r0 * math.cos(a), z + r0 * math.sin(a))
            a = rad(-10) + .42 / r0 * .92; y0, z0 = y - r0 * math.cos(a), z + r0 * math.sin(a); u = s - .42; b = rad(74); return (x, y0 + u * math.cos(b) + .10 * u * u, z0 + u * math.sin(b) - .03 * u * u)
        g = sheet(1.62, 1, lambda x, yy: fn(x, yy), .010, mat('white', 'paper', tex=tex.letter(4), grain=.03), white(), 12, 48); o.append(move(g, (.05, 0, 0)))
    return o

@obj('typewriter', 'typewriter write archive clerk 1960s old office', px=1000)
def typewriter(): typewriter_build(); move(bpy.context.scene.objects[:], rot=(0, 0, 8)); anchor(0, 0)

def helix(path, r, turns, rod, m):
    """A coiled cord along a path."""
    P = np.array(spline(path, 20)); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = turns * 14; out = []; up = np.array([0, 0, 1.0])
    for i in range(n + 1): s = d[-1] * i / n; p = np.array([np.interp(s, d, P[:, k]) for k in range(3)]); q = np.array([np.interp(min(d[-1], s + .02), d, P[:, k]) for k in range(3)]) - np.array([np.interp(max(0, s - .02), d, P[:, k]) for k in range(3)]); t = q / np.linalg.norm(q); a = np.cross(t, up); a /= np.linalg.norm(a) + 1e-9; b = np.cross(a, t); h = TAU * turns * i / n; e = min(1, i / 14, (n - i) / 14); out.append(tuple(p + e * r * (a * math.cos(h) + b * math.sin(h))))
    return tube(out, rod, m, curve=False, res=4)

def handset(m, L=1.02):
    """A telephone handset along x, cups facing down, centred at the origin."""
    c = .20 / L ** 2
    def f(p):
        x, z = p[:, 0], p[:, 2]; t = np.clip(x, -L * .92, L * .92)
        for _ in range(4): v = .24 - c * t * t; t = np.clip(t - ((t - x) - (v - z) * 2 * c * t) / (1 + (2 * c * t) ** 2 - (v - z) * 2 * c), -L * .92, L * .92)   # nearest point of the arched grip
        d = np.sqrt((x - t) ** 2 + p[:, 1] ** 2 + (z - .24 + c * t * t) ** 2) - .135
        for s in (-1, 1): d = smin(d, sd.rod(p, (s * L, 0, .20), (s * L * 1.02, 0, -.13), .27, .07), .16); d = smax(d, -sd.rod(p, (s * L * 1.02, 0, -.06), (s * L * 1.04, 0, -.3), .19, .02), .03)
        return d
    o = [blob(f, (-1.45, -.36, -.22), (1.45, .36, .50), m, 210)]; o += [lathe([(0, 0), (.185, 0), (.185, .05), (0, .05)], mat('ink', 'soft', 1.5), .01, (s * L * 1.02, 0, -.13)) for s in (-1, 1)]; o += [lathe([(.268, 0), (.282, .015), (.282, .035), (.268, .05)], m, 0, (s * L * 1.018, 0, -.03), (0, s * -3, 0)) for s in (-1, 1)]; return o

@obj('telephone', 'telephone rotary phone call old broker office', px=920)
def telephone():
    K, W, S, B = mat('ink', 'gloss', 1.1), mat('white', 'soft'), mat('steel'), mat('brass'); pr = round_corners([(-1.18, 0), (1.0, 0), (.90, .70), (.34, 1.02), (-.06, .98), (-1.18, .26)], [.05, .06, .3, .2, .3, .14], 8, True); hull = lambda p, e=.13: (lambda a, b: np.minimum(np.maximum(a, b), 0) + np.hypot(np.maximum(a, 0), np.maximum(b, 0)) - e)(sd.poly(p[:, 1:] - (0, .06), pr) + e, np.abs(p[:, 0]) - .99 + e)
    b = blob(hull, (-1.06, -1.26, 0), (1.06, 1.08, 1.16), K, 190); o = [b, slab(rr(1.92, 2.08, .22), .07, .02, (0, -.09, 0), mat('ink', 'rubber', .8))]
    a = math.degrees(math.atan2(.72, 1.12)); c = Vector((0, -.60, .06 + .625)); d = [lathe([(0, 0), (.62, 0), (.60, .05), (0, .05)], W, .015)]
    for i in range(10): t = rad(60 + 30 * i); d.append(cyl(.030, .006, (.43 * math.cos(t), .43 * math.sin(t), .050), mat('ink', 'soft'), 0, seg=16))
    d.append(plate([circle(.545, 96)] + [circle(.088, 28, .415 * math.cos(rad(60 + 30 * i)), .415 * math.sin(rad(60 + 30 * i)))[::-1] for i in range(10)], .045, .014, (0, 0, .085), S)); d += [lathe([(0, .12), (.235, .12), (.235, .15), (.21, .165), (0, .165)], S, .01), slab(circle(.17, 48), .012, .004, (0, 0, .16), mat('white', 'paper'))]; d.append(move(box(.05, .24, .025, (.56, 0, .135), .01, S), rot=(0, 0, -28))); o.append(move(d, tuple(c), (a, 0, 0)))
    for s in (-1, 1): o += [box(.17, .13, .24, (s * .72, y, .98), .05, K, 5) for y in (-.05, .42)]; o.append(box(.20, .60, .10, (s * .72, .19, .97), .04, K, 5))
    o += [cyl(.045, .10, (s * .72, .19, 1.05), W, .015, seg=24) for s in (-1, 1)]; o.append(move(handset(K), (0, .19, 1.30))); o.append(helix([(-1.06, .19, 1.10), (-1.34, .05, .60), (-1.56, -.12, .16), (-1.36, -.55, .085), (-1.18, .15, .085), (-1.10, .72, .10), (-.80, .98, .16)], .066, 40, .021, mat('ink', 'soft', 1.1))); move(o, rot=(0, 0, 12)); anchor(0, 0)
