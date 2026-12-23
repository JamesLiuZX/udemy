"""Not on the first list, but the scripts keep asking for them."""
from kit import *
import tex
from objects.paper import cert, white, EDGES, stack
from objects.buildings import boxes, window, shrub
from objects.money import hexagon

upright = lambda o, at=(0, 0, 0), rot=(90, 0, 0): move(o, at, rot)

@obj('certificate-split', 'fractional share certificate split pieces ownership fraction tokenised', px=1040, samples=9)
def certificate_split():
    """One share certificate sawn into eight blocks, one of them handed forward."""
    W, H, T = 3.0, 2.1, .34; n, m = 4, 2; w, h = W / n, H / m; C, E = cert(), white(); o = []; r = random.Random(4)
    for j in range(m):
        for i in range(n):
            b = [box(w - .012, T, h - .010, (0, 0, 0), .028, E, 4), upright(sheet(w - .050, h - .050, None, .008, C, E, 1, 1, uv=((i + .035) / n, (j + .025) / m, (i + .965) / n, (j + .975) / m)), (0, -T / 2 - .002, h / 2 - .005))]
            out = i == 3 and j == 1; x, z = (i - (n - 1) / 2) * (w + .045), j * h
            move(b, (x + r.uniform(-.008, .008), r.uniform(-.02, .02), z), (0, 0, r.uniform(-1.6, 1.6))) if not out else move(b, (x + .42, -1.18, 0), (0, 0, 17)); o.append(b)
    move(o, rot=(0, 0, 12)); anchor(0, 0)

@obj('gold-bars', 'gold bars bullion reserve asset commodity', px=960)
def gold_bars():
    B = mat('brass'); L, W, H = 1.72, .74, .44; o = []; r = random.Random(3)
    def bar():
        f = lambda x, y, z: (x, y, z); a, b, c, d = W / 2, L / 2, W / 2 - .10, L / 2 - .11; g = mesh([f(-a, -b, 0), f(a, -b, 0), f(a, b, 0), f(-a, b, 0), f(-c, -d, H), f(c, -d, H), f(c, d, H), f(-c, d, H)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], B); bevel(g, .048, 5)
        k = [plate([rr(.36, .92, .06), rr(.32, .88, .05)[::-1]], .014, .005, (0, 0, H - .002), B), plate([hexagon(.115, .02), hexagon(.080, .015)[::-1]], .014, .005, (0, .24, H - .002), B)] + [slab(rr(w, .035, .017), .012, .005, (0, y, H - .002), B, 3) for w, y in ((.22, -.04), (.16, -.13), (.22, -.30))]; return [g, k]
    for x, z in ((-.80, 0), (0, 0), (.80, 0), (-.40, 1), (.40, 1), (0, 2)): o.append(move(bar(), (x + r.uniform(-.012, .012), r.uniform(-.03, .03), z * (H + .004)), (0, 0, r.uniform(-1.4, 1.4))))
    move(o, rot=(0, 0, -16)); anchor(0, 0)

@obj('banknotes', 'cash banknotes money notes payment salary', px=960, samples=9)
def banknotes():
    N = mat('white', 'paper', tex=tex.note(), grain=.03); w, h = 2.12, 1.07; o = []
    def pack(seed, c):
        s, H = stack(34, w, h, .0125, .006, .35, 0, face=N, seed=seed); return [s, box(.42, h + .035, H + .018, (.0, 0, -.004), .010, mat('white', 'paper'), 2), box(.10, h + .040, H + .022, (.0, 0, -.004), .010, mat(c, 'soft'), 2)], H + .018
    a, H = pack(1, 'red'); b, _ = pack(2, 'red'); c, _ = pack(3, 'cobalt'); o += [move(a, (0, .58, 0), (0, 0, 2)), move(b, (.05, -.56, 0), (0, 0, -3)), move(c, (-.06, .05, H + .004), (0, 0, 24))]; move(o, rot=(0, 0, 4)); anchor(0, 0)

@obj('gavel', 'gavel law court regulator ruling auction', px=920)
def gavel():
    O, D, B = mat('walnut', 'gloss', .95), mat('walnut', 'gloss', .62), mat('brass'); o = [lathe([(0, 0), (.80, 0), (.80, .10), (.74, .17), (.66, .19), (0, .19)], D, [0, .03, .03, .03, .02, 0]), lathe([(0, .185), (.60, .185), (.58, .215), (0, .215)], O, .01)]
    z = .215; hd = [lathe([(0, 0), (.33, 0), (.36, .05), (.36, .16), (.32, .19), (.32, .24), (.38, .30), (.38, .74), (.32, .80), (.32, .85), (.36, .88), (.36, .99), (.33, 1.04), (0, 1.04)], O, .022, sharp=60), lathe([(.33, .43), (.395, .43), (.395, .61), (.33, .61)], B, .02)]; hn = lathe([(0, 0)] + [(q, l) for q, _, l in spline([(.085, 0, 0), (.075, 0, .5), (.085, 0, 1.0), (.125, 0, 1.55), (.115, 0, 1.95), (.07, 0, 2.16)], 6)] + [(0, 2.19)], O, sharp=70); cl = lathe([(0, 0), (.13, 0), (.13, .10), (.09, .16), (0, .16)], B, .02); move([hn, cl], (.34, 0, .52), (0, 90, 0)); o += [move([hd, hn, cl], (0, 0, z), (0, 0, -24))]
    move(o, (-.55, 0, 0)); anchor(-.2, 0)

@obj('pencil', 'pencil draft write edit sketch', px=940)
def pencil():
    R = .19; L = 3.0; k = R / .66; hx = hexagon(R * 1.12, .05, 5); cone = lambda p, e=0: (np.hypot(p[:, 0], p[:, 1]) - k * p[:, 2] + e) / math.sqrt(1 + k * k); hexd = lambda p, e=0: sd.poly(p[:, :2], hx) + e
    o = [blob(lambda p: smax(smax(hexd(p, .004), cone(p), .004), p[:, 2] - .95, .004), (-.25, -.25, -.02), (.25, .25, 1.0), mat('oak', 'plaster', 1.25), 150), blob(lambda p: smax(smax(hexd(p), cone(p, .006), .006), p[:, 2] - L, .02), (-.25, -.25, .3), (.25, .25, L + .05), mat('red', 'gloss'), 300), lathe([(0, -.012), (.012, .0), (.038, .10), (.066, .200), (0, .204)], mat('ink', 'gloss'), .004, sharp=80)]
    o += [lathe([(0, L - .02), (.205, L - .02)] + [(.205 + .016 * (i % 2), L + .03 + .034 * i) for i in range(9)] + [(.205, L + .36), (0, L + .36)], mat('brass'), .010, sharp=50), lathe([(0, L + .33), (.185, L + .33), (.185, L + .66), (.10, L + .74), (0, L + .75)], mat('red', 'rubber', 1.7), [0, 0, .06, .05, 0])]; move(o, rot=(0, 0, 12)); move(o, rot=(0, 44, 30)); move(o, (0, 0, .004)); anchor(0, 0)

@obj('books', 'books study learning course reading knowledge', px=900)
def books():
    o = []; z = 0; B = mat('brass')
    for c, w, d, h, a, x in (('cobalt', 2.30, 1.62, .46, 3, 0), ('red', 2.10, 1.50, .34, -7, .05), ('green', 1.95, 1.40, .40, 6, -.06)):
        M = mat(c, 'leather'); P = mat('white', 'paper', .98); b = [slab(rr(w, d, (.05, .05, .02, .02)), .05, .018, (0, 0, 0), M, 3), slab(rr(w, d, (.05, .05, .02, .02)), .05, .018, (0, 0, h - .05), M, 3), box(w - .07, d - .12, h - .09, (0, .00, .045), .012, P, 2)]; b.append(move(slab(round_corners([(0, 0), (h, 0), (h, .085), (h * .5, .125), (0, .085)], [.03, .03, .06, .3, .06], 6, True), w, .018, m=M), (-w / 2, -d / 2 + .055, 0), (0, -90, 0))); [move(b[-1], (w, 0, 0))]
        b += [box(w - .08, .005, .006, (0, d / 2 - .062, .07 + (h - .14) * i / 7), 0, mat('sand', 'paper')) for i in range(0)] + [box(.004, d - .16, .006, (w / 2 - .034, 0, .07 + (h - .14) * i / 6), 0, mat('sand', 'paper', .9)) for i in range(7)]
        b += [boxes([(sx * w * q, -d / 2 - .055, .02, .045, .05, h - .04) for sx in (-1, 1) for q in (.40, .30)], B, .008)]; b.append(box(w * .34, .03, h * .42, (0, -d / 2 - .058, h * .29), .008, mat('white', 'paper'), 2)); b.append(box(w * .22, .012, .030, (0, -d / 2 - .078, h * .52), .004, mat('ink', 'soft'), 2)); b.append(box(w * .13, .012, .022, (0, -d / 2 - .078, h * .40), .004, mat('ink', 'soft', 2), 2)); o.append(move(b, (x, 0, z), (0, 0, a))); z += h + .004
    move(o, rot=(0, 0, 4)); anchor(0, 0)

@obj('hardware-wallet', 'hardware wallet cold storage keys custody crypto device', px=960)
def hardware_wallet():
    from objects.devices import lit
    W, H = 2.6, 1.02; K, B, S = mat('ink', 'soft'), mat('brass'), mat('steel'); o = [slab(rr(W, H, .26), .24, .085, m=K, seg=6), slab(rr(1.36, .70, .07), .010, .004, (-.28, 0, .236), mat('ink', 'gloss', .8)), slab(rr(1.24, .58, .04), .006, .001, (-.28, 0, .244), lit())]
    o += [lathe([(0, 0), (.125, 0), (.125, .03), (.09, .05), (0, .045)], B, .010, (x, y, .235), seg=48) for x, y in ((.70, .22), (.70, -.22))] + [plate([circle(.135, 40), circle(.075, 32)[::-1]], .05, .016, (1.03, 0, .222), B)]
    o += [box(.42, .46, .125, (-W / 2 - .17, 0, .058), .02, S, 3), box(.012, .34, .05, (-W / 2 - .381, 0, .095), 0, mat('ink', 'soft', .6)), box(.12, .60, .17, (-W / 2 + .01, 0, .035), .03, K, 4)]; st = dict(rot=(66, 0, 13)); move(o, **st); z = bounds()[:, 2].min(); move(o, (0, 0, -z)); up = Vector((0, 0, -z)); screen([xf(p, **st) + up for p in ((-.90, .29, .251), (.34, .29, .251), (.34, -.29, .251), (-.90, -.29, .251))], round(1.24 / .58, 4), .0323); V = bounds(); q = V[V[:, 2] < .04].mean(0); anchor(q[0], q[1])

@obj('plug', 'plug socket connector integration connect api tool', px=960)
def plug():
    """An extension lead about to be joined to itself: a white plug pointing at a blue coupler."""
    C, W, S, K = mat('cobalt', 'soft'), mat('white', 'soft'), mat('steel'), mat('ink', 'rubber'); z = .56; ax = lambda q, x: move(q, (x, 0, z), (0, 90, 0)); o = []
    so = [slab(rr(1.10, 1.10, .30), .86, .11, m=C, seg=6), plate([circle(.455, 72), circle(.385, 72)[::-1]], .045, .015, (0, 0, .845), W), cyl(.385, .03, (0, 0, .836), mat('cobalt', 'soft', .62), .008, seg=72)] + [cyl(.082, .02, (0, y, .856), mat('ink', 'soft', .4), .004, seg=32) for y in (-.17, .17)]; ax(so, -1.52); o.append(so); o.append(ax(lathe([(0, 0), (.13, 0), (.19, .10), (.19, .28), (0, .28)], K, .02), -1.78))
    pl = [lathe([(0, 0), (.42, 0), (.44, .05), (.44, .16), (.40, .20), (.40, .34), (.27, .78), (.20, .92), (0, .92)], W, [0, .04, .03, .03, .02, .05, .08, .03, 0], sharp=60), lathe([(0, .90), (.17, .90), (.12, 1.26), (0, 1.26)], K, .02)] + [lathe([(.146 - .011 * i, .93 + .075 * i), (.176 - .011 * i, .93 + .075 * i), (.172 - .011 * i, .965 + .075 * i), (.14 - .011 * i, .965 + .075 * i)], K, .008) for i in range(4)] + [lathe([(0, -.56), (.055, -.56), (.074, -.49), (.074, .02), (0, .02)], S, .012, (0, y, 0), seg=40) for y in (-.17, .17)]; ax(pl, .30); o.append(pl)
    o.append(tube([(1.52, 0, z), (1.98, 0, z - .03), (2.46, .22, .24), (2.52, .95, .092), (1.62, 1.52, .092), (.2, 1.62, .092), (-1.3, 1.52, .092), (-2.42, 1.05, .092), (-2.62, .30, .20), (-2.16, 0, z - .05), (-1.74, 0, z)], .092, K)); move(o, rot=(0, 0, -13)); anchor(0, 0)

@obj('target', 'target goal aim accuracy objective', px=940)
def target():
    R, W, O, B, C = mat('red', 'plaster'), mat('white', 'plaster'), mat('oak', 'plaster', .95), mat('brass'), mat('cobalt', 'soft'); o = [cyl(1.22, .24, (0, 0, 0), O, .05, seg=128)] + [cyl(r, .24 + .014 * (i + 1), (0, 0, 0), m, .010, seg=128) for i, (r, m) in enumerate(((1.14, W), (.92, R), (.70, W), (.48, R), (.25, W), (.10, R)))]
    ar = [cyl(.030, 1.62, (0, 0, .24), mat('oak', 'soft', 1.1), .004, seg=20), lathe([(0, 0), (.040, 0), (.040, .10), (0, .10)], B, .008, (0, 0, .27), seg=24), lathe([(0, 0), (.040, 0), (.044, .07), (0, .07)], C, .008, (0, 0, 1.84), seg=24)] + [move(plate([round_corners([(.028, 1.40), (.21, 1.54), (.21, 1.80), (.028, 1.74)], .02, 3, True)], .014, .005, (0, 0, -.007), C), (0, 0, 0), (90, 0, 0)) for _ in range(3)]
    for i in range(3): move(ar[3 + i], rot=(0, 0, 90 + 120 * i))
    move(ar, rot=(9, 7, 0), about=(0, 0, .27)); o += ar; cz = 1.62; upright(o, (0, 0, cz), (79, 0, 0)); L = [tube([(s * .52, .10, 1.55), (s * .98, .02, .05)], .055, O, curve=False) for s in (-1, 1)] + [tube([(0, .34, 2.70), (0, 1.22, .05)], .055, O, curve=False), box(1.62, .10, .10, (0, .02, .58), .02, O, 3), tube([(-.10, .30, 2.74), (.10, .30, 2.74)], .06, O, curve=False)]; o += L; move(o, rot=(0, 0, 14)); anchor(0, .3)

@obj('shop', 'shop store small business retail company', px=1000)
def shop():
    W, S, R, C, K = mat('white', 'plaster'), mat('sand', 'plaster', .92), mat('red', 'soft'), mat('cobalt', 'soft'), mat('ink', 'soft'); w, d, h = 2.5, 1.7, 1.62; z = .10; o = [slab(rr(3.3, 2.75, .22), .10, .035, (0, -.12, 0), S, 5), box(w, d, h, (0, .12, z), .035, W), box(w + .14, d + .14, .10, (0, .12, z + h - .02), .03, W), box(w - .12, d - .12, .03, (0, .12, z + h + .075), .01, mat('sand', 'plaster', .7))]; f = .12 - d / 2
    o += [box(w + .06, .10, .36, (0, f - .035, z + h - .42), .025, C, 4), box(w - .36, .03, .20, (0, f - .088, z + h - .34), .01, mat('white', 'paper'), 3)]; slot('sign', [(x, f - .105, q) for x, q in ((-(w - .36) / 2, z + h - .14), ((w - .36) / 2, z + h - .14), ((w - .36) / 2, z + h - .34), (-(w - .36) / 2, z + h - .34))])
    n = 10; q = (w + .10) / n   # striped awning with a scalloped edge
    for i in range(n):
        m = R if i % 2 == 0 else W; x = -(w + .10) / 2 + q * (i + .5); a = sheet(q + .002, .62, lambda u, v: (u, v, -.10 * (v / .31) ** 2 * .3), .024, m, m, 2, 10); move(a, (x, f - .30, z + 1.06), (24, 0, 0)); e = plate([[(-q / 2, .02), (q / 2, .02)][::-1] + [(q / 2 * math.cos(t), -.055 + q / 2 * .62 * math.sin(t)) for t in np.linspace(math.pi, TAU, 13)]], .022, .006, m=m); move(e, rot=(90, 0, 0)); ed = xf((0, -.31, -.03), (x, f - .30, z + 1.06), (24, 0, 0)); move(e, (ed.x, ed.y - .002, ed.z)); o += [a, e]
    o += [box(1.36, .05, .74, (-.38, f + .005, z + .26), .015, W, 3), box(1.24, .03, .62, (-.38, f - .022, z + .32), .01, mat('sky', 'gloss', .92), 3), boxes([(-.38, f - .040, z + .32, .03, .02, .62), (-.38, f - .040, z + .74, 1.24, .02, .025)], W, .006), box(1.46, .15, .06, (-.38, f - .05, z + .22), .02, S, 3), box(1.36, .16, .12, (-.38, f - .09, .10), .03, mat('oak', 'plaster'), 3)] + [shrub((-.38 + dx, f - .09, .20), .10) for dx in (-.50, -.25, 0, .25, .50)]
    o += [box(.62, .05, 1.02, (.78, f + .002, z), .015, W, 3), box(.52, .04, .96, (.78, f - .018, z), .012, C, 3), box(.36, .02, .56, (.78, f - .038, z + .32), .01, mat('sky', 'gloss', .92), 3), ball(.028, (.98, f - .055, z + .46), mat('brass'), 20), box(.66, .26, .04, (.78, f - .16, .095), .015, W, 3)]
    o += [window(.50, .60, (w / 2, .30, z + .52), 90, bars=(1, 2))] if False else [box(.05, .62, .66, (w / 2 + .002, .34, z + .46), .012, W, 3), box(.03, .52, .56, (w / 2 + .022, .34, z + .51), .008, mat('sky', 'gloss', .92), 3), boxes([(w / 2 + .038, .34, z + .51, .02, .03, .56), (w / 2 + .038, .34, z + .78, .02, .52, .025)], W, .006)]
    o += [box(.42, .42, .26, (.62, .42, z + h + .08), .03, mat('steel', 'satin'), 3), cyl(.13, .03, (.62, .42, z + h + .335), K, .006, seg=40)]; o.append(shrub((1.36, f + .14, .10), .19)); move(o, rot=(0, 0, 5)); anchor(0, 0)
