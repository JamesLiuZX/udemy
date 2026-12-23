"""Everyday things: clock, plant, mug, briefcase, umbrella, piggy bank, desk."""
from kit import *
import tex
from objects.buildings import boxes

upright = lambda o, at=(0, 0, 0), rot=(90, 0, 0): move(o, at, rot)

@obj('clock', 'clock time hours deadline market hours', px=880)
def clock():
    R, W, K, S, B = mat('red', 'soft'), mat('white', 'soft'), mat('ink', 'soft'), mat('steel'), mat('brass'); r = 1.18; o = [lathe([(0, 0), (r - .10, 0), (r, .10), (r, .34), (r - .05, .42), (r - .15, .42), (r - .15, .33), (0, .33)], R, [0, .03, .06, .04, .04, .03, .01, 0], seg=128), lathe([(0, .33), (r - .155, .33), (0, .336)], mat('white', 'paper', glow=.15), seg=128)]
    for i in range(60): a = TAU * i / 60; big = i % 5 == 0; L, w = (.17, .052) if i % 15 == 0 else ((.12, .036) if big else (.05, .012)); o.append(move(box(w, L, .012, (0, r - .23 - L / 2, .332), .004, K, 2), rot=(0, 0, math.degrees(a))))
    hand = lambda L, w, z, a, m, tail=.16: move(slab(round_corners([(-w * .5, -tail), (w * .5, -tail), (w * .36, L), (-w * .36, L)], w * .3, 4, True), .022, .008, (0, 0, z), m), rot=(0, 0, -a)); o += [hand(.50, .085, .350, 305, K), hand(.78, .060, .380, 54, K), hand(.84, .018, .408, 186, R, .24), cyl(.062, .10, (0, 0, .345), R, .02, seg=40), cyl(.030, .03, (0, 0, .44), B, .01, seg=30)]
    upright(o, (0, .20, r + .10)); o += [tube([(s * .62, y, .30), (s * .78, y, .04)], .055, K, curve=False) for s in (-1, 1) for y in (.02,)] + [ball(.075, (s * .785, .02, .075), mat('ink', 'rubber'), 24) for s in (-1, 1)] + [tube([(0, .20, .55), (0, .72, .06)], .05, K, curve=False), ball(.07, (0, .73, .07), mat('ink', 'rubber'), 24)]; st = dict(rot=(0, 0, 12)); move(o, **st); q = r - .16; slot('face', [xf((x * q, .20 - .345, r + .10 + z * q), **st) for x, z in ((-1, 1), (1, 1), (1, -1), (-1, -1))]); anchor(0, 0)

def leaf(L, W, e0, droop, m, fold=.22, n=22):
    """A leaf growing from the origin along +x, rising at e0 degrees and drooping by `droop` degrees towards the tip."""
    s = np.linspace(0, 1, n + 1); a = np.radians(e0 - droop * s ** 1.3); x = np.r_[0, np.cumsum(np.cos((a[1:] + a[:-1]) / 2))] * L / n; z = np.r_[0, np.cumsum(np.sin((a[1:] + a[:-1]) / 2))] * L / n; wd = W * np.sin(math.pi * np.clip(s, .001, 1) ** .72) ** .85
    def fn(u, v): t = v + .5; w = float(np.interp(t, s, wd)); return (float(np.interp(t, s, x)) - .0, u * 2 * w, float(np.interp(t, s, z)) + abs(u * 2) * w * fold - .10 * w * (abs(u * 2)) ** 2)
    return sheet(1, 1, fn, .020, m, nu=12, nv=n)

@obj('plant', 'plant growth office green', px=900)
def plant():
    W = mat('white', 'plaster'); o = [lathe([(0, 0), (.62, 0), (.80, 1.06), (.86, 1.06), (.86, 1.22), (.74, 1.22), (.72, 1.04), (0, 1.02)], W, [0, .05, .02, .03, .03, .02, .02, 0], (0, 0, .07), mod=lambda a, z: 1 + (.018 * math.cos(22 * a) if .08 < z < 1.0 else 0), seg=264), lathe([(0, 0), (.78, 0), (.88, .09), (.80, .09), (.74, .045), (0, .045)], W, .02), cyl(.73, .06, (0, 0, 1.06), mat('ink', 'plaster', .8), .01)]
    r = random.Random(4); G = [mat('green', 'soft', q) for q in (.80, 1.0, 1.25)]; n = 17
    for i in range(n):
        t = i / (n - 1); a = i * 137.5 + 20; h = .55 + 1.35 * t; e = 18 + 52 * t; L = 1.22 - .46 * t; b = Vector((.07 * math.cos(rad(a)), .07 * math.sin(rad(a)), 1.08 + h)); st = .24 - .12 * t; q = leaf(L, .30 - .08 * t, e, 62 - 22 * t, G[r.randrange(3)]); d = Vector((math.cos(rad(a)) * math.cos(rad(e + 14)), math.sin(rad(a)) * math.cos(rad(e + 14)), math.sin(rad(e + 14)))); p = b + d * st; move(q, tuple(p), (0, 0, a)); o += [q, tube([tuple(b), tuple(p + d * .05)], .022, G[0], curve=False, res=4)]
    o.append(tube([(0, 0, 1.05), (.03, .02, 1.9), (-.02, 0, 2.6), (0, 0, 3.02)], .055, mat('green', 'soft', .66), radii=[1.2, 1, .8, .5])); anchor(0, 0)

@obj('mug', 'mug coffee tea break morning', px=820)
def mug():
    R, W = mat('red', 'gloss'), mat('white', 'gloss'); o = [lathe([(0, .02), (.60, .02), (.66, .10), (.68, 1.30), (.655, 1.335)], R, [0, .05, .08, .02, 0]), lathe([(.655, 1.335), (.625, 1.335), (.60, 1.29), (.585, .16), (0, .14)], W, [0, .01, .02, .10, 0]), lathe([(0, 0), (.57, 0), (.57, .04), (0, .04)], W, .01), cyl(.592, .03, (0, 0, 1.06), mat('#5A2F18', 'soft', .72, spec=.18, sheen=0), .008)]
    h = blob(lambda p: smin(np.minimum.reduce([sd.limb(p, a, b, .088, .088) for a, b in zip(HP, HP[1:])]), np.hypot(p[:, 0], p[:, 1]) - .655, .10), (.60, -.2, .1), (1.3, .2, 1.3), R, 110); o.append(h); move(o, rot=(0, 0, 8)); anchor(0, 0)
HP = [q for q in spline([(.62, 0, 1.04), (.88, 0, 1.08), (1.08, 0, .94), (1.10, 0, .66), (.96, 0, .42), (.62, 0, .34)], 7)]

@obj('briefcase', 'briefcase business work portfolio job', px=960)
def briefcase():
    L, D, B, T = mat('#A8673C', 'leather', .80), mat('#A8673C', 'leather', .52), mat('brass'), mat('sand', 'soft', .95); W, H, d = 3.0, 1.95, .80; o = [upright(slab(rr(W, H, (.12, .12, .16, .16)), d, .10, m=L, seg=6), (0, d / 2, H / 2 + .05)), upright(plate([rr(W + .012, H + .012, (.12, .12, .16, .16)), rr(W - .1, H - .1, .1)[::-1]], .035, .01, m=B), (0, .10, H / 2 + .05))]
    f = -d / 2; fl = round_corners([(-W / 2 + .03, 0), (-W / 2 + .03, -1.02), (0, -1.16), (W / 2 - .03, -1.02), (W / 2 - .03, 0)], [.02, .20, .5, .20, .02], 8, True); o += [upright(slab(fl, .06, .022, m=L), (0, f + .012, H + .03)), box(W - .06, d * .55, .06, (0, f + d * .27, H + .025), .025, L)]
    def stitch(P, y): P = np.array(P); q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(q[-1] / .068); at = lambda s: (float(np.interp(s, q, P[:, 0])), y, float(np.interp(s, q, P[:, 1]))); return [tube([at((i + .2) / n * q[-1]), at((i + .75) / n * q[-1])], .0095, T, curve=False, res=2, caps=False) for i in range(n)]
    o += stitch([(x * .965, H + .03 + z * .955 - .01) for x, z in fl if z < -.02], f - .052)
    for s in (-1, 1): x = s * .86; o += [upright(slab(rr(.27, 1.34, .05), .05, .016, m=D), (x, f - .045, H - .60)), upright(plate([rr(.37, .30, .05), rr(.25, .18, .03)[::-1]], .045, .014, m=B), (x, f - .085, H - 1.02)), box(.045, .04, .24, (x, f - .12, H - 1.14), .012, B), box(.27, d * .6, .05, (x, f + d * .28, H + .08), .018, D)]; o += [upright(cyl(.022, .012, m=mat('ink', 'soft'), b=0, seg=14), (x, f - .092, H - 1.22 + .10 * k)) for k in (-1, -.2)]
    o += [upright(slab(rr(.36, .26, .05), .05, .018, m=B), (0, f - .046, H - .98)), upright(cyl(.05, .02, m=B, b=.006, seg=28), (0, f - .09, H - .95)), upright(slab(rr(.02, .07, .005), .006, .001, m=mat('ink', 'soft')), (0, f - .110, H - .95))]
    o += [tube([(-.52, .02, H + .06), (-.50, .02, H + .30), (-.30, .02, H + .42), (.30, .02, H + .42), (.50, .02, H + .30), (.52, .02, H + .06)], .078, D, radii=[.75, .85, 1.1, 1.1, .85, .75])] + [tube([(s * .52 - .09, .02, H + .08), (s * .52 + .09, .02, H + .08)], .06, B, curve=False) for s in (-1, 1)]; move(o, rot=(0, 0, 11)); anchor(0, 0)

@obj('umbrella', 'umbrella insurance protection cover hedge risk', px=960, grade=dict(oval=(.53, .74, .50, .27)))
def umbrella():
    cols = [mat('red', 'soft'), mat('white', 'soft')]; S, B, O = mat('steel'), mat('brass'), mat('oak', 'gloss', .8); N = 8; R = 1.75; zt = 3.20; dome = lambda q: zt - .98 * (1 - math.cos(q * 1.28)) / (1 - math.cos(1.28)); rad_ = lambda q: R * math.sin(q * 1.28) / math.sin(1.28); o = []
    for k in range(N):
        def fn(x, y, k=k): u = x * 2; q = max(.004, y + .5); a = TAU * (k + .5 + u * .5) / N; s = 1 - u * u; r = rad_(q) * (1 - .085 * s * q ** 1.5); return (r * math.cos(a), r * math.sin(a), dome(q) - .055 * s * q + .05 * s * q ** 3)
        o.append(sheet(1, 1, fn, .022, cols[k % 2], cols[k % 2], 16, 30))
    for k in range(N): a = TAU * k / N; c, s = math.cos(a), math.sin(a); e = (rad_(1) * c, rad_(1) * s, dome(1)); o += [tube([(rad_(q) * c, rad_(q) * s, dome(q) - .035) for q in np.linspace(.05, .99, 12)], .012, S, curve=False, res=2, caps=False), ball(.032, e, S, 16), tube([(.05 * c, .05 * s, 1.95), (rad_(.55) * c, rad_(.55) * s, dome(.55) - .04)], .012, S, curve=False, res=2, caps=False)]
    o += [cyl(.036, zt - .55, (0, 0, .55), S, .005, seg=24), lathe([(0, 0), (.10, 0), (.06, .10), (.035, .14), (.028, .34), (0, .35)], B, .01, (0, 0, zt - .015)), lathe([(.03, 0), (.075, 0), (.075, .14), (.03, .14)], B, .015, (0, 0, 1.88)), tube([(0, 0, 1.02), (0, 0, .40), (.03, 0, .20), (.20, 0, .072), (.38, 0, .19), (.41, 0, .36)], .070, O), lathe([(0, 0), (.082, 0), (.082, .10), (0, .10)], B, .015, (0, 0, .98))]; move(o, rot=(0, 0, -20)); move(o, rot=(-7, -7, 0), about=(.18, 0, .07)); z = bounds()[:, 2].min(); move(o, (0, 0, -z)); V = bounds(); q = V[V[:, 2] < .03].mean(0); anchor(q[0], q[1])

@obj('piggy', 'piggy bank savings money retail investor', px=960)
def piggy():
    P, K = mat('red', 'gloss', 2.3, sss=.12), mat('ink', 'gloss', .6); C = np.array
    def f(p):
        q = p * C([1, 1, 1]); a = np.abs(p[:, 0]); m = np.stack([a, p[:, 1], p[:, 2]], 1); d = sd.egg(p, (0, .12, 1.04), (.86, 1.10, .82)); d = smin(d, sd.egg(p, (0, -.76, 1.18), (.60, .55, .56)), .32); d = smin(d, sd.rod(p, (0, -1.10, 1.10), (0, -1.46, 1.07), .255, .07), .12)
        for y in (-.42, .66): d = smin(d, sd.limb(m, (.46, y, .62), (.48, y - .02, .155), .235, .195), .16)
        d = smax(d, .022 - p[:, 2], .05); ear = smax(sd.egg(m, (.37, -.80, 1.74), (.20, .115, .27), (-24, 26, 0)), -sd.egg(m, (.385, -.90, 1.74), (.125, .07, .18), (-24, 26, 0)), .05); d = smin(d, ear, .10); d = smax(d, -sd.limb(m, (.092, -1.42, 1.08), (.092, -1.6, 1.07), .040), .03); return smax(d, -sd.box(p, (0, .14, 1.92), (.052, .40, .28), .03), .03)
    o = [blob(f, (-1.0, -1.65, -.02), (1.0, 1.35, 2.15), P, 210)]; o += [ball(.060, (s * .300, -1.205, 1.35), K, 32) for s in (-1, 1)]; o.append(tube([(0, 1.16, 1.18), (.05, 1.32, 1.28), (.12, 1.36, 1.42), (.03, 1.38, 1.50), (-.07, 1.40, 1.40), (.02, 1.46, 1.32), (.12, 1.52, 1.40)], .042, P, radii=[1.3, 1.1, 1, 1, .95, .9, .7])); from objects.money import coin_solid; c = coin_solid(.44, .085, detail=False); move(c, (0, 0, -.0425)); move(c, rot=(90, 0, 90)); move(c, (0, .14, 2.03)); o.append(c); move(o, rot=(0, 0, -34)); anchor(0, 0)

def lamp():
    """A banker's lamp: brass stem, green glass shade."""
    B, G = mat('brass'), mat('green', 'gloss', 1.05); o = [lathe([(0, 0), (.36, 0), (.36, .05), (.30, .09), (.08, .13), (.045, .20), (0, .20)], B, .015), tube([(0, 0, .12), (0, 0, .75), (0, .04, 1.02), (0, -.04, 1.20)], .035, B)]; L = .52
    f = lambda p: smax(np.abs(smax(sd.limb(p * np.array([1, 1, 1]), (-L, -.12, 1.02), (L, -.12, 1.02), .29), -9 + 0 * p[:, 0], .01)) - .018, 1.02 - .06 - p[:, 2], .02); o += [blob(f, (-L - .36, -.48, .88), (L + .36, .24, 1.38), G, 150), move(cyl(.05, .8, m=mat('#FFE9B8', 'soft', glow=2.2), b=.02, seg=24), (-.4, -.12, 1.06), (0, 90, 0)), ball(.045, (0, -.12, 1.345), B, 20), tube([(.26, -.12, 1.0), (.26, -.12, .74)], .008, B, curve=False, res=2), ball(.028, (.26, -.12, .72), B, 16)]; return o

@obj('desk', 'desk clerk office lamp typewriter work archive', px=1100, samples=9)
def desk():
    from objects.office import typewriter_build, fountain_pen
    from objects.paper import stack, loose
    O, D, B = mat('walnut', 'plaster'), mat('walnut', 'plaster', .74), mat('brass'); W, d, H = 4.6, 2.2, 1.72; o = [slab(rr(W, d, .10), .13, .045, (0, 0, H), O, 5), slab(rr(W - .30, d - .30, .05), .012, .004, (0, 0, H + .125), mat('green', 'leather', .72))]; f = -d / 2 + .10
    for s in (-1, 1):
        x = s * (W / 2 - .68); o += [box(1.16, d - .24, H - .14, (x, .02, .14), .03, O), box(1.22, d - .18, .16, (x, .02, 0), .03, D)]
        for i, (z, h) in enumerate(((.24, .62), (.92, .36), (1.32, .33))): o += [upright(slab(rr(1.0, h, .03), .05, .02, m=O), (x, f + .035, z + h / 2)), upright(plate([rr(1.05, h + .05, .04), rr(1.0, h, .03)[::-1]], .012, .003, m=D), (x, f + .025, z + h / 2)), tube([(x - .15, f - .0, z + h * .55), (x - .15, f - .085, z + h * .55), (x + .15, f - .085, z + h * .55), (x + .15, f - .0, z + h * .55)], .022, B, curve=False, res=5)]
    o += [upright(slab(rr(W - 2.5, .30, .02), .05, .02, m=O), (0, f + .035, H - .16)), box(W - 2.4, .05, 1.1, (0, d / 2 - .25, .5), .01, D), tube([(-.15, f - .01, H - .15), (-.15, f - .085, H - .15), (.15, f - .085, H - .15), (.15, f - .01, H - .15)], .022, B, curve=False, res=5)]; z = H + .138
    before = set(bpy.context.scene.objects); typewriter_build(); t = [q for q in bpy.context.scene.objects if q not in before]; move(t, (.18, -.12, z - .02), (0, 0, 5), .56); o += t; o.append(move(lamp(), (-1.55, .45, z), (0, 0, 12), .98)); L = bpy.data.lights.new('lamp', 'AREA'); L.energy = 9; L.size = .9; L.size_y = .2; L.shape = 'RECTANGLE'; L.color = (1, .82, .55); q = bpy.data.objects.new('lamp', L); q.location = (-1.52, .33, z + .95); bpy.context.scene.collection.objects.link(q)
    s1, h1 = stack(16, .92, .66, .018, .012, 1.2, .1, seed=4); o += [move(s1, (1.68, .30, z), (0, 0, -8)), move(loose(1, 0, 6, .0, 2, .92, .66, .05)[0], (1.70, .30, z + h1), (0, 0, -4)), move(sheet(.80, 1.04, None, .008, mat('white', 'paper', tex=tex.letter(1), grain=.03), nu=2, nv=2), (-1.22, -.52, z + .008), (0, 0, 9))]; o.append(move(sheet(.80, 1.04, None, .008, mat('white', 'paper', tex=tex.letter(2), grain=.03), nu=2, nv=2), (-1.30, -.46, z + .002), (0, 0, -5))); o += [move(lathe([(0, 0), (.13, 0), (.14, .32), (.115, .32), (.11, .03), (0, .03)], mat('red', 'soft'), .01), (1.02, .72, z))] + [move(cyl(.022, .55, m=mat(c, 'soft'), b=.006, seg=12), (1.02 + dx, .72, z + .03), (a, b, 0)) for c, dx, a, b in (('cobalt', .02, 6, 10), ('sand', -.03, -8, -6), ('ink', 0, 4, -14))]; p = move(fountain_pen(), scale=.15); move(p, (0, 0, 0), (0, 90, 0)); move(p, (-1.12, -.62, z + .055), (0, 0, 58)); o.append(p); move([x for x in bpy.context.scene.objects], rot=(0, 0, 0)); anchor(0, 0)
