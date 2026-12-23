"""Buildings: bank, stock exchange, office, house, and the vault and safe."""
from kit import *

def boxes(items, m, r=.012, seg=2):
    """Many small blocks as one mesh: items = [(x, y, z, w, d, h)], z = bottom."""
    v, f = [], []
    for x, y, z, w, d, h in items: k = len(v); v += [(x + sx * w / 2, y + sy * d / 2, z + sz * h) for sz in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; f += [tuple(k + i for i in q) for q in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
    o = mesh(v, f, m, name='boxes'); return bevel(o, r, seg) if r else o

def column(h, r, at=(0, 0, 0), m=None, flutes=18, leaves=True):
    """A classical column: plinth, moulded base, fluted shaft with entasis, leafy capital, abacus."""
    m = m or mat('white', 'plaster'); a = r * .62; c = r * 1.55; o = [box(r * 3.0, r * 3.0, r * .42, (0, 0, 0), r * .09, m, 3)]
    o.append(lathe([(0, r * .42)] + [(r * (1.16 + .20 * math.sin(math.pi * t)), r * (.42 + .42 * t)) for t in np.linspace(0, 1, 9)] + [(r * 1.08, r * .90)] + [(r * (1.06 + .10 * math.sin(math.pi * t)), r * (.94 + .22 * t)) for t in np.linspace(0, 1, 7)] + [(0, r * 1.16)], m, seg=48))
    z0, z1 = r * 1.16, h - c - a * .6; fl = lambda t, z: 1 - .085 * math.sqrt(max(0, 1 - ((t * flutes / TAU % 1) * 2.35 - 1.175) ** 2)) * min(1, max(0, (z - z0) / (r * .3))) * min(1, max(0, (z1 - z) / (r * .3)))
    o.append(lathe([(0, z0)] + [(r * (1 - .15 * t ** 1.7), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 15)] + [(0, z1)], m, seg=flutes * 7, mod=fl, sharp=60)); q = r * .85
    o.append(lathe([(0, z1), (q * 1.12, z1), (q * 1.12, z1 + r * .14), (0, z1 + r * .14)], m, r * .05, seg=48))
    lf = lambda t, z: 1 + (.10 * max(0, math.cos(8 * t)) * max(0, 1 - abs((z - z1) / c - .42) * 3.4) + .13 * max(0, math.cos(8 * t + math.pi)) * max(0, 1 - abs((z - z1) / c - .78) * 3.6)) if leaves else 1
    o.append(lathe([(0, z1 + r * .1), (q * .98, z1 + r * .1), (q * 1.02, z1 + c * .35), (q * 1.14, z1 + c * .62), (q * 1.36, z1 + c * .86), (q * 1.52, z1 + c), (0, z1 + c)], m, 0, seg=96, mod=lf, sharp=60)); o.append(box(r * 2.9, r * 2.9, a * .6, (0, 0, h - a * .6), r * .08, m, 3)); return move(o, at)

def prism(w, h, d, m, r=.03, at=(0, 0, 0)):
    """A gable: triangle w wide and h high in the front plane, d deep, its front face at y = at.y."""
    return move(slab(round_corners([(-w / 2, 0), (w / 2, 0), (0, h)], .02, 3, True), d, r, m=m, rot=(90, 0, 0), at=(0, d, 0)), at)

def window(w, h, at, face=0, frame='white', pane='sky', bars=(1, 2), sill=True, t=.05, shade=.92, arch=False):
    """A framed window with glazing bars. face 0 looks to the front (-y), 90 to the right (+x)."""
    F = mat(frame, 'soft'); g = [box(w, .02, h, (0, .008, 0), 0, mat(pane, 'gloss', shade)), boxes([(-w / 2, 0, 0, t, .06, h), (w / 2, 0, 0, t, .06, h), (0, 0, h - t / 2, w + t, .06, t), (0, 0, -t / 2, w + t, .06, t)] + [((i / (bars[0] + 1) - .5) * w, 0, 0, t * .5, .04, h) for i in range(1, bars[0] + 1)] + [(0, 0, h * i / (bars[1] + 1) - t / 4, w, .04, t * .5) for i in range(1, bars[1] + 1)], F, .008)]
    if sill: g.append(box(w + t * 3.2, .15, t * .9, (0, -.035, -t * 1.4), .014, F, 3))
    return move(g, at, (0, 0, face))

def flag(at, m='red', h=1.1, w=.72, turn=0):
    p = [cyl(.034, h, m=mat('white', 'soft'), b=.008, seg=24), ball(.06, (0, 0, h + .04), mat('brass'), 24)]; p.append(sheet(w, .50, lambda x, y: (x + w / 2 + .02, .055 * math.sin((x + w / 2) * 8.4) * (x / w + .55), y - .03 * (x / w + .5)), .014, mat(m, 'soft'), nu=30, nv=6, at=(0, 0, h - .27))); return move(p, at, (0, 0, turn))

def shrub(at, r=.22, m='green'):
    """A clipped round bush."""
    g = np.random.default_rng(int(abs(at[0]) * 97 + abs(at[1]) * 31)); o = ball(r, (0, 0, 0), mat(m, 'plaster', .95), 40); v = np.array([q.co for q in o.data.vertices]); n = v / (np.linalg.norm(v, axis=1)[:, None] + 1e-9); c = g.normal(size=(46, 3)); c /= np.linalg.norm(c, axis=1)[:, None]; d = np.max(n @ c.T, 1); o.data.vertices.foreach_set('co', (n * (r * (.86 + .16 * np.clip((d - .8) / .2, 0, 1) ** .6))[:, None]).ravel()); return move(smooth(o, 80), (at[0], at[1], at[2] + r * .82))

@obj('exchange', 'stock exchange market building columns wall street finance trading', px=1120)
def exchange():
    W, S, B, C = mat('white', 'plaster'), mat('white', 'plaster', .90), mat('cobalt', 'plaster', .82), mat('sand', 'plaster', 1.05); o = []
    for i in range(6): o.append(box(5.0 + (5 - i) * .16, 2.75 + (5 - i) * .16, .115, (0, (5 - i) * -.08 + .02, i * .115), .022, W, 3))
    z = .69; H = 1.92; o.append(box(4.7, 1.72, H, (0, .52, z), .03, S)); o.append(box(3.55, .06, H - .05, (0, -.355, z), .01, B))                                  # body and the blue wall behind the columns
    xs = [-1.75, -1.05, -.35, .35, 1.05, 1.75]; o += [column(H, .155, (x, -.92, z), W) for x in xs]
    for x in (-.70, 0, .70): o += [box(.42, .07, 1.32, (x, -.40, z), .02, mat('brass')), box(.33, .05, 1.23, (x, -.43, z), .01, mat('ink', 'gloss'))] + [boxes([(x, -.465, z + .02, .025, .03, 1.2)] + [(x, -.465, z + zz, .33, .03, .025) for zz in (.4, .82)], mat('brass'), .006)]
    for x in (-1.40, 1.40): o.append(window(.36, .92, (x, -.40, z + .36), pane='sky', bars=(1, 3), sill=True))
    for x in (-2.1, 2.1): o += [box(.52, .34, H, (x, -.44, z), .03, W), window(.20, .70, (x, -.62, z + .30), bars=(0, 2), t=.04), box(.30, .05, .16, (x, -.62, z + 1.28), .015, S)]
    for y in (-.12, .42, .96): o.append(window(.30, .95, (2.355, y, z + .38), 90, bars=(1, 3)))
    o.append(boxes([(2.36, y, z, .07, .10, H) for y in (-.40, .15, .69, 1.24)], W, .015)); z += H
    for w, d, h, r in ((4.55, 2.32, .13, .02), (4.61, 2.38, .05, .015), (4.52, 2.30, .25, .02), (4.72, 2.48, .06, .02)): o.append(box(w, d, h, (0, .14, z), r, W, 3)); z += h
    fz = z - .06 - .25; o.append(boxes([(-2.25 + i * .1023, .14 - 1.24 - .02, z, .055, .10, .07) for i in range(45)] + [(2.36 + .02, -1.0 + i * .1023, z, .10, .055, .07) for i in range(23)], W, .008)); o.append(box(4.78, 2.54, .03, (0, .14, z + .055), .01, W)); z += .085; o.append(box(4.98, 2.72, .085, (0, .14, z), .03, W, 4)); z += .085
    slot('frieze', [(x, .14 - 1.155, zz) for x, zz in ((-2.2, fz + .24), (2.2, fz + .24), (2.2, fz + .01), (-2.2, fz + .01))])
    o += [box(4.2, 1.70, .62, (0, .62, z), .03, S), box(4.32, 1.80, .07, (0, .62, z + .60), .025, W)]                                                        # attic
    pw, ph = 4.55, 1.02; o.append(prism(pw - .20, ph - .06, .72, B, .01, (0, -.95, z))); o.append(boxes([(0, -1.05, z, pw, .30, .055)], W, .015)); a = math.atan2(ph, pw / 2); L = math.hypot(ph, pw / 2)
    for s in (-1, 1): o += [box(L + .13, .92, .10, (s * pw / 4, -.70, z + ph / 2 + .035), .025, W, 4, (0, s * math.degrees(a), 0)), box(L + .20, 1.02, .05, (s * pw / 4, -.70, z + ph / 2 + .135), .02, W, 4, (0, s * math.degrees(a), 0))]
    for x, q in ((0, .56), (-.36, .43), (.36, .43), (-.70, .34), (.70, .34), (-1.04, .25), (1.04, .25)): o += [lathe([(0, 0), (.085, 0), (.075, .5), (.10, .72), (.04, .86), (0, .86)], W, .02, (x, -.98, z + .05), seg=32), ball(.062, (x, -.98, z + .05 + .92 * q / .56 * .56 + .02), W, 24)]; fig = o[-2]; fig.scale.z = q; 
    for s in (-1, 1): o.append(move(plate([rr(.34, .10, .045)], .08, .02, m=W), (s * 1.42, -.95, z + .11), (90, s * 14, 0)))
    zt = z + .67; o += flag((0, .62, zt), 'red', 1.35, .86, -8); o += [lathe([(0, 0), (.14, 0), (.12, .06), (.05, .10), (.05, .16), (.13, .26), (.13, .30), (.06, .36), (0, .40)], W, .015, (x, -.86, z + .12), seg=40) for x in (-2.26, 2.26)]; anchor(0, -.3)

@obj('bank', 'bank building money custody', px=960)
def bank():
    W, S, G = mat('white', 'plaster'), mat('sand', 'plaster', 1.06), mat('green', 'plaster', .95); o = []
    for i in range(4): o.append(box(3.0 + (3 - i) * .18, 2.5 + (3 - i) * .18, .12, (0, -(3 - i) * .06, i * .12), .025, W, 3))
    z = .48; H = 1.62; o.append(box(2.72, 1.72, H, (0, .30, z), .03, S)); o += [column(H, .155, (x, -.92, z), W, 16) for x in (-1.14, -.40, .40, 1.14)]
    o += [box(.62, .08, 1.16, (0, -.57, z), .02, W), box(.50, .07, 1.08, (0, -.60, z), .015, mat('cobalt', 'soft')), boxes([(0, -.645, z, .02, .02, 1.06)] + [(s * .125, -.64, z + q, .17, .02, .40) for s in (-1, 1) for q in (.10, .58)], mat('cobalt', 'soft', .8), .006)] + [ball(.028, (s * .05, -.655, z + .52), mat('brass'), 20) for s in (-1, 1)]; o += [window(.34, .74, (x, -.575, z + .42), bars=(1, 2)) for x in (-.77, .77)]; o += [window(.36, .80, (1.365, y, z + .42), 90, bars=(1, 2)) for y in (-.10, .72)]
    z += H
    for w, d, h in ((2.86, 2.36, .14), (2.80, 2.30, .20), (3.02, 2.50, .07), (3.12, 2.60, .07)): o.append(box(w, d, h, (0, .06, z), .02, W, 3)); z += h
    o.append(boxes([(-1.43 + i * .1145, .06 - 1.25, z - .19, .06, .07, .05) for i in range(26)] + [(1.51, -1.1 + i * .1145, z - .19, .07, .06, .05) for i in range(21)], W, .006))
    pw, ph, D = 3.06, .86, 2.52; o.append(prism(pw - .12, ph - .05, D - .16, W, .01, (0, .06 - D / 2 + .08, z))); a = math.atan2(ph, pw / 2); L = math.hypot(ph, pw / 2)
    for s in (-1, 1): o.append(box(L + .17, D + .12, .10, (s * (pw / 4 + .02), .06, z + ph / 2 + .015), .03, G, 4, (0, s * math.degrees(a), 0))); o.append(boxes([(q, 0, 0, .035, D + .10, .035) for q in np.linspace(-L / 2 + .16, L / 2 - .12, 7)], G, .012)); move(o[-1], (s * (pw / 4 + .02), .06, z + ph / 2 + .105), (0, s * math.degrees(a), 0))
    o.append(tube([(0, .06 - D / 2 - .06, z + ph + .115), (0, .06 + D / 2 + .06, z + ph + .115)], .06, G, curve=False)); from objects.money import coin_solid; c = coin_solid(.27, .07, detail=False); move(c, (0, .06 - D / 2 + .09, z + .33), (90, 0, 0)); anchor(0, -.2)

@obj('office', 'office company building modern block headquarters issuer', px=960)
def office():
    W, G, B = mat('white', 'soft'), mat('sky', 'gloss', .80), mat('ink', 'soft', 1.6); o = [box(2.75, 2.35, .09, (0, 0, 0), .03, mat('sand', 'plaster'))]; w, d = 2.1, 1.7; z = .09; F = 6; fh = .52; o.append(slab(rr(w - .14, d - .14, .20), .62 + F * fh, .01, (0, 0, z), G, 2))
    o.append(slab(rr(w - .02, d - .02, .26), .10, .03, (0, 0, z + .60), W)); z0 = z + .70
    for i in range(F): o.append(slab(rr(w, d, .27), .135, .035, (0, 0, z0 + i * fh + fh - .135), W, 4))
    per = np.array(rr(w - .05, d - .05, .245, 8)); per = np.vstack([per, per[:1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(per, axis=0), axis=1))]; n = 34; fins = []
    for i in range(n): t = s[-1] * (i + .5) / n; x, y = np.interp(t, s, per[:, 0]), np.interp(t, s, per[:, 1]); fins.append((x, y, z0 + .0, .035, .035, F * fh - .1))
    o.append(boxes(fins, W, .01)); r = random.Random(4); lit = []
    for i in range(7): f = r.randrange(F); q = r.choice((-.62, -.31, 0, .31, .62)); lit.append((q, -d / 2 + .06, z0 + f * fh + .02, .22, .02, fh - .17))
    o.append(boxes(lit, mat('brass', 'soft', 1.35), .004)); top = z0 + F * fh; o += [slab(rr(w - .5, d - .5, .1), .20, .03, (0, 0, top - .01), W), box(.55, .45, .24, (-.35, .1, top + .18), .03, mat('white', 'soft', .85)), cyl(.14, .16, (.38, .1, top + .18), mat('white', 'soft', .8), .02), cyl(.018, .7, (.62, .30, top + .18), W, .004, seg=16), ball(.035, (.62, .30, top + .90), mat('red', 'gloss'), 20)]
    o += [box(1.05, .60, .07, (0, -d / 2 - .22, .66), .02, mat('red', 'soft'), 4), cyl(.028, .57, (-.46, -d / 2 - .46, .09), W, .004, seg=20), cyl(.028, .57, (.46, -d / 2 - .46, .09), W, .004, seg=20), box(.56, .05, .50, (0, -d / 2 + .06, .09), .01, mat('ink', 'gloss')), boxes([(0, -d / 2 + .025, .09, .02, .03, .49)] + [(s * .28, -d / 2 + .025, .09, .03, .04, .50) for s in (-1, 1)] + [(0, -d / 2 + .025, .575, .58, .04, .03)], W, .005), box(.70, .34, .03, (0, -d / 2 - .20, .085), .01, W)]
    for x, y in ((-1.10, -.92), (1.12, -.90), (1.14, .2)): o += [cyl(.03, .30, (x, y, .09), mat('sand', 'plaster', .55), .005, seg=16), shrub((x, y, .32), .19)]
    anchor(0, 0)

@obj('house', 'house home property real estate mortgage', px=900)
def house():
    W, R = mat('white', 'plaster'), mat('red', 'plaster', .97); o = [slab(rr(3.3, 3.3, .4), .09, .035, (0, -.14, 0), m=mat('green', 'plaster', 1.12))]; w, d, h = 1.9, 1.7, 1.12; z = .09; o.append(box(w + .08, d + .08, .10, (0, .15, z), .02, mat('sand', 'plaster', .85))); z += .09; o.append(box(w, d, h, (0, .15, z), .03, W)); zt = z + h
    ph = .98; g = plate([round_corners([(-d / 2, 0), (d / 2, 0), (0, ph)], .01, 2, True)], w - .01, .02, m=W); move(g, rot=(90, 0, 90)); move(g, (-w / 2 + .005, .15, zt - .02)); o.append(g); pw = d + .42; pp = ph + .16; a = math.atan2(pp, pw / 2); L = math.hypot(pp, pw / 2)
    for s in (-1, 1):   # roof with courses of tiles
        cy, cz = .15 + s * pw / 4, zt - .10 + pp / 2; k = [box(w + .36, L, .07, (0, 0, 0), .025, R, 3)]; n = 7; k += [boxes([(-w / 2 - .18 + .13 + j * .2571 - (.128 if i % 2 else 0) * 0, -L / 2 + (i + .5) * L / n, .055, .235, L / n * 1.10, .045) for j in range(9)], R, .016, 3) for i in range(n)]
        for i, q in enumerate(k[1:]): q.rotation_euler.x = 0
        move(k, (0, cy, cz), (s * -math.degrees(a), 0, 0))
    o.append(tube([(-w / 2 - .17, .15, zt + pp - .03), (w / 2 + .17, .15, zt + pp - .03)], .075, mat('red', 'plaster', .85), curve=False)); o += [box(.30, .30, .85, (.52, .50, zt + .32), .03, mat('sand', 'plaster', .9)), box(.38, .38, .09, (.52, .50, zt + 1.14), .025, W), cyl(.08, .12, (.52, .50, zt + 1.22), mat('red', 'plaster', .8), .015, seg=32)]
    y = .15 - d / 2; o += [box(.50, .06, .84, (-.42, y, z), .02, W), box(.40, .06, .77, (-.42, y - .025, z), .015, mat('cobalt', 'soft')), boxes([(-.42 + sx * .09, y - .058, z + q, .12, .015, hh) for sx in (-1, 1) for q, hh in ((.08, .26), (.42, .26))], mat('cobalt', 'soft', .78), .005), ball(.025, (-.27, y - .07, z + .38), mat('brass'), 20), box(.66, .30, .07, (-.42, y - .13, .09), .02, mat('sand', 'plaster', .85))]
    o += [window(.50, .50, (.42, y - .01, z + .34), bars=(1, 1), t=.055), window(.40, .46, (w / 2 + .01, -.22, z + .36), 90, bars=(1, 1), t=.05), window(.40, .46, (w / 2 + .01, .52, z + .36), 90, bars=(1, 1), t=.05), window(.32, .36, (w / 2 + .01, .15, zt + .16), 90, bars=(1, 1), t=.045)]
    o += [slab(rr(.36, .24, .05), .025, .01, (-.42 + dx, y - .42 - i * .27, .085), mat('sand', 'plaster')) for i, dx in enumerate((0, .05, -.03))]; o += [shrub((.35, y - .20, .08), .15), shrub((.72, y - .16, .08), .19), shrub((-1.12, y - .02, .08), .20)]; anchor(0, 0)
