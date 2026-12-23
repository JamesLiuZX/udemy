"""Story props: the signs, gates and gags that scripts about ownership, approval and automation lean on. Whatever is marked as a slot is left blank for the studio to write on."""
from kit import *
import tex
from objects.paper import white
from objects.documents import quad
from objects.security import padlock_build

upright = lambda o, at=(0, 0, 0), rot=(90, 0, 0): move(o, at, rot)

def blank(name, w, h, put, cx=0, cy=0):
    """Name a w by h area of a flat drawing. put carries a drawn point (x, y) to where it ended up."""
    slot(name, [put(cx + sx * w / 2, cy + sy * h / 2) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))])

def tick(s, m, h=.03):
    """A tick mark about 2 s wide, lying flat, centred."""
    a, b, c, t = (-.62 * s, .02 * s), (-.16 * s, -.44 * s), (.70 * s, .52 * s), .15 * s; out = []
    for p, q in ((a, b), (b, c)):
        d = np.subtract(q, p); L = float(np.hypot(*d)); g = slab(rr(L + 2 * t, 2 * t, t * .6, 5), h, min(.012, h * .4), m=m, seg=3); out.append(move(g, ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0), (0, 0, math.degrees(math.atan2(d[1], d[0])))))
    return out

@obj('sign', 'sign placard label notice blank title name', px=980)
def sign():
    """A lobby sign on a brass post. Write on it."""
    W, H, z = 2.75, 1.16, .92; I, B = mat('ink', 'soft'), mat('brass'); st = dict(rot=(0, 0, 9)); at = dict(at=(0, -.02, z + H / 2), rot=(82, 0, 0))
    o = [lathe([(0, 0), (.62, 0), (.62, .07), (.50, .13), (.13, .17), (0, .17)], I, [0, .03, .03, .06, .04, 0]), lathe([(0, .16), (.115, .16), (.10, .22), (.055, .27), (0, .27)], B, .015), cyl(.052, z + .30, (0, .06, .12), B, .01, seg=40)]
    p = [slab(rr(W, H, .14), .13, .045, m=I, seg=6), slab(rr(W - .17, H - .17, .075), .014, .005, (0, 0, .124), mat('white', 'paper')), slab(rr(.46, .30, .06), .05, .02, (0, -H / 2 + .20, -.045), B)]
    move(p, **at); move([o, p], **st); blank('face', W - .30, H - .30, lambda x, y: xf(xf((x, y, .14), **at), **st)); anchor(0, 0)

@obj('nameplate', 'name plate desk owner registrar title office', px=940)
def nameplate():
    """A desk name plate, walnut and brass, with nobody's name on it."""
    L, H = 2.9, .74; a = math.degrees(math.atan2(.30, H)); W, B = mat('walnut', 'gloss', .95), mat('brass'); st = dict(rot=(0, 0, 12)); at = dict(at=(0, -.212, H / 2), rot=(90 - a, 0, 0))
    b = slab(round_corners([(-.36, 0), (.32, 0), (.10, H), (-.06, H)], [.03, .03, .05, .05], 5, True), L, .035, m=W, seg=5); move(b, rot=(90, 0, 90)); move(b, (-L / 2, 0, 0)); w, h = L - .34, .50
    p = [slab(rr(w, h, .05), .028, .010, m=mat('white', 'soft')), plate([rr(w, h, .05), rr(w - .07, h - .07, .03)[::-1]], .040, .010, m=B)] + [lathe([(0, .026), (.030, .026), (.024, .046), (0, .050)], B, .004, (s * (w / 2 - .10), 0, 0), seg=24) for s in (-1, 1)]
    move(p, **at); move([b, p], **st); blank('name', w - .36, h - .12, lambda x, y: xf(xf((x, y, .032), **at), **st)); anchor(0, 0)

@obj('board', 'whiteboard easel presentation blank chart plan meeting', px=1120)
def board():
    """An easel with an empty board. Draw the chart on it."""
    W, H, z = 3.2, 2.05, 1.18; O, I, B = mat('oak', 'plaster', .95), mat('ink', 'soft'), mat('brass'); st = dict(rot=(0, 0, 9)); at = dict(at=(0, 0, z + H / 2), rot=(82, 0, 0)); y = lambda q: .14 * (q - z - H / 2)
    p = [slab(rr(W, H, .08), .09, .02, m=mat('white', 'soft'), seg=3), plate([rr(W + .16, H + .16, .15), rr(W - .03, H - .03, .065)[::-1]], .15, .045, (0, 0, -.02), I)]; move(p, **at)
    o = [p, move(box(.13, .11, 3.70, (0, 0, 0), .025, O, 3), (-1.16, -.10, 0), (-8, 11.5, 0)), move(box(.13, .11, 3.70, (0, 0, 0), .025, O, 3), (1.16, -.10, 0), (-8, -11.5, 0)), move(box(.12, .10, 3.72, (0, 0, 0), .025, O, 3), (0, 1.42, 0), (18, 0, 0))]
    o += [box(1.02, .20, .20, (0, y(3.42) + .13, 3.36), .04, O, 4)] + [upright(cyl(.055, .05, m=B, b=.012, seg=32), (s * .33, y(3.42) + .035, 3.46)) for s in (-1, 1)]; t = y(z) - .20
    o += [box(1.9, .20, .055, (0, t, z - .14), .018, I, 3)] + [move(lathe([(0, 0), (.042, 0), (.042, .34), (.030, .37), (0, .37)], mat(c, 'soft'), .010, seg=28), (x, t - .02, z - .042), (0, 90, a)) for c, x, a in (('red', -.75, 4), ('cobalt', -.28, -5))] + [box(.34, .14, .10, (.55, t, z - .084), .025, mat('sand', 'rubber'), 3)]
    move(o, **st); blank('face', W - .10, H - .10, lambda x, v: xf(xf((x, v, .094), **at), **st)); anchor(0, .45)

def paper(headline=True):
    w, h = 2.28, 3.18; R = 3.6; T = tex.newspaper(headline); st = dict(at=(0, 0, h / 2 * math.sin(rad(76))), rot=(76, 0, 14))
    def bend(x, y, k=0): a = x / R; c = max(0, x / (w / 2) + y / (h / 2) - 1.15); return (R * math.sin(a), y, -R * (1 - math.cos(a)) + .20 * c * c + .13 * (1 - abs(y) / (h / 2)) - .024 * k)   # folded once across the middle
    sheet(w, h, bend, .010, mat('white', 'paper', tex=T, grain=.03), white(.98), 48, 80, **st)
    for k, (dx, dy, t) in enumerate(((.020, .012, .4), (.034, -.006, .9), (.046, .020, 1.5)), 1): g = sheet(w, h, lambda x, y: bend(x, y, k), .010, white(.97), white(.95), 32, 40); move(g, (dx, dy, 0), (0, 0, -t)); move(g, **st)
    Q = lambda *q: quad(bend, st, w, h, 1000, 1395, *q); slot('face', Q(0, 0, 1000, 1395)); anchor(0, 0); return Q

@obj('newspaper', 'newspaper news press front page headline media', px=1000, samples=9)
def newspaper(): paper()

@obj('newspaper-blank', 'newspaper news press front page blank headline media', px=1000, samples=9)
def newspaper_blank(): slot('headline', paper(False)(60, 236, 940, 456))

@obj('id-card', 'identity card kyc verified check person passport', px=940)
def id_card():
    W, H = 2.75, 1.75; w, C, I, G = mat('white', 'soft'), mat('cobalt', 'soft'), mat('ink', 'soft'), mat('ink', 'soft', 3.2); st = dict(at=(0, 0, H / 2 * math.sin(rad(73)) + .02), rot=(73, 0, 13)); z = .052
    c = [slab(rr(W, H, .15), .055, .018, m=w), slab(rr(W - .012, .36, (.144, .144, .004, .004)), .008, .002, (0, H / 2 - .186, z), C, 2), slab(rr(.52, .075, .035), .008, .002, (-W / 2 + .46, H / 2 - .186, z + .006), w, 2), slab(rr(.24, .05, .025), .008, .002, (W / 2 - .30, H / 2 - .186, z + .006), w, 2)]
    x = -W / 2 + .62; y0 = -H / 2 + .16; c += [slab(rr(.84, 1.06, .07), .012, .004, (x, y0 + .53, z), mat('sky', 'soft'), 3), lathe([(0, .008), (.215, .008), (.215, .03), (.13, .07), (0, .082)], C, [0, .01, .03, .06, 0], (x, y0 + .66, z), seg=64), slab(round_corners([(-.335, 0), (.335, 0), (.335, .20), (.20, .385), (-.20, .385), (-.335, .20)], [.01, .01, .12, .12, .12, .12], 8, True), .065, .028, (x, y0 + .012, z), C, 5)]
    for q, v, L, m, t in ((0, .24, 1.02, I, .085), (0, .06, .70, G, .06), (0, -.10, .88, G, .06), (0, -.34, .50, G, .06), (0, -.48, .62, G, .06)): c.append(slab(rr(L, t, t * .45), .008, .002, (x + .56 + L / 2, v, z), m, 2))
    b = [lathe([(0, 0), (.215, 0), (.215, .05), (.19, .07), (0, .07)], mat('green', 'soft'), .018, seg=64), move(tick(.145, w, .022), (0, 0, .064))]; move(b, (W / 2 - .36, -H / 2 + .36, z - .01)); c.append(b); move(c, **st); anchor(0, 0)

@obj('padlock-open', 'lock open unlocked access released settlement', px=820)
def padlock_open(): padlock_build(True)

@obj('button-red', 'big red button press start stop launch approve', px=880)
def button_red():
    S = mat('steel'); o = [slab(rr(2.1, 2.1, .44), .50, .14, m=mat('white', 'soft'), seg=7), lathe([(0, .48), (.90, .48), (.90, .55), (.80, .60), (.70, .60), (.70, .53), (0, .53)], S, .018)]; d = [(.655 * math.cos(t), .70 + .30 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 24)]
    o += [lathe([(0, .52), (.655, .52)] + d, mat('red', 'gloss'), sharp=70)] + [lathe([(0, .49), (.075, .49), (.066, .53), (0, .535)], S, .010, (sx * .80, sy * .80, 0), seg=32) for sx in (-1, 1) for sy in (-1, 1)] + [box(.10, .016, .010, (sx * .80, sy * .80, .528), 0, mat('ink', 'soft'), rot=(0, 0, 35 * sx + 20 * sy)) for sx in (-1, 1) for sy in (-1, 1)]; move(o, rot=(0, 0, 12)); anchor(0, 0)

def traffic(lit):
    """Three lamps on a post, one of them on."""
    K, D = mat('ink', 'soft', 1.1), mat('ink', 'soft', .55); W, H, T, z = 1.02, 2.62, .50, .92; f = -T / 2; o = [lathe([(0, 0), (.60, 0), (.60, .10), (.48, .17), (0, .17)], K, [0, .03, .04, .06, 0]), cyl(.085, z, (0, 0, .12), mat('steel', 'satin'), .01, seg=48), cyl(.15, .10, (0, 0, z - .08), K, .02, seg=48)]
    o.append(upright(slab(rr(W, H, .28), T, .08, m=K, seg=6), (0, T / 2, z + H / 2)))
    for i, c in enumerate(('#E4502A', '#F0A92C', '#12876F')):
        q = z + H / 2 + (1 - i) * .80; on = i == lit; hot = {0: '#FF5A2E', 1: '#FFBE3D', 2: '#1FBF93'}[i]; dome = [(0, .0), (.275, .0)] + [(.275 * math.cos(t), .02 + .10 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 14)]
        o.append(upright([lathe(dome, mat(hot, 'gloss', glow=1.15) if on else mat(c, 'gloss', .30), sharp=70, seg=72), lathe([(.275, -.01), (.345, -.01), (.345, .045), (.300, .060), (.275, .05)], D, .010, seg=72)], (0, f + .006, q)))
        o.append(upright(lathe([(.305, 0), (.348, 0), (.330, .36), (.300, .36)], K, .008, rot=(0, 0, 8), seg=72, arc=164), (0, f, q)))
    move(o, rot=(0, 0, 14)); anchor(0, 0)

@obj('traffic-light-red', 'traffic light stop risk blocked wait', px=1000)
def traffic_red(): traffic(0)
@obj('traffic-light-amber', 'traffic light check review caution human', px=1000)
def traffic_amber(): traffic(1)
@obj('traffic-light-green', 'traffic light go approved allowed', px=1000)
def traffic_green(): traffic(2)

@obj('archive-box', 'archive box storage records cardboard files', px=940)
def archive_box():
    S, K, L = mat('sand', 'paper', .90), mat('ink', 'soft', .5), mat('white', 'paper'); W, D, H = 2.35, 1.70, 1.56; st = dict(rot=(0, 0, 8)); o = [box(W, D, H, (0, 0, 0), .018, S, 3), box(W + .09, D + .09, .46, (0, 0, H - .32), .022, S, 3)]; f, zt = -D / 2, H - .32
    o += [upright(slab(rr(.62, .19, .094), .012, .004, m=K, seg=2), (0, f + .004, .86)), upright(plate([rr(.70, .27, .134), rr(.62, .19, .094)[::-1]], .016, .006, m=mat('sand', 'paper', .80)), (0, f + .004, .86)), upright(slab(rr(1.30, .46, .03), .012, .004, m=L, seg=2), (0, f + .002, .42))]
    side = [slab(rr(.56, .19, .094), .012, .004, m=K, seg=2), plate([rr(.64, .27, .134), rr(.56, .19, .094)[::-1]], .016, .006, m=mat('sand', 'paper', .80))]; move(side, rot=(90, 0, 90)); move(side, (W / 2 - .004, 0, .86)); o += [side, upright(slab(rr(.030, .24, .01), .008, .002, m=mat('red', 'soft'), seg=2), (-W / 2 + .26, f - .008, .42))]
    move(o, **st); blank('label', 1.16, .38, lambda x, y: xf((x, f - .012, .42 + y), **st)); anchor(0, 0)

@obj('calculator', 'calculator sums finance maths returns fees', px=980)
def calculator():
    from objects.devices import lit
    W, H, T = 2.0, 2.80, .30; K = mat('ink', 'soft'); p = [slab(rr(W, H, .22), T, .08, m=K, seg=6), slab(rr(W - .22, .76, .09), .012, .004, (0, .90, T - .004), mat('ink', 'gloss', .7)), slab(rr(W - .36, .58, .04), .006, .001, (0, .90, T + .005), lit())]; st = dict(rot=(64, 0, 13))
    for j in range(4):
        for i in range(4): c = 'cobalt' if i == 3 else ('sand' if j == 0 else 'white'); p.append(slab(rr(.355, .285, .075), .085, .032, (-.66 + .44 * i, .235 - .40 * j, T - .01), mat(c, 'soft'), 5))
    p[-1].name = 'equals'; p[-1].data.materials.clear(); p[-1].data.materials.append(mat('red', 'soft')); move(p, **st); z = bounds()[:, 2].min(); move(p, (0, 0, -z)); put = lambda x, y: xf((x, y, T + .012), **st) + Vector((0, 0, -z)); w, h = W - .36, .58
    screen([put(sx * w / 2, .90 + sy * h / 2) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))], round(w / h, 4), .0244); V = bounds(); q = V[V[:, 2] < .05].mean(0); anchor(q[0], q[1])

@obj('dominoes', 'dominoes chain reaction cascade contagion risk error', px=1120)
def dominoes():
    """A row half way through falling. Each piece rests exactly on the next."""
    h, t, w, gap = 1.34, .20, .68, .52; n, stand = 10, 3; W, I, R = mat('white', 'plaster', glow=.13), mat('ink', 'soft'), mat('red', 'soft')
    def lean(b):   # how far a piece leans when the next one leans by b degrees
        lo, hi = 0.0, 89.0
        for _ in range(40): a = (lo + hi) / 2; X, Z = h * math.sin(rad(a)) - gap, h * math.cos(rad(a)); lo, hi = (a, hi) if X * math.cos(rad(b)) - Z * math.sin(rad(b)) < -t else (lo, a)
        return lo
    A = [0.0] * n
    for i in range(n - stand - 1, -1, -1): A[i] = lean(A[i + 1])
    P = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}; r = random.Random(12); out = []
    for i in range(n):
        first = i == 0; m = R if first else W; k = W if first else I; g = [slab(rr(w, h, .085), t, .040, m=m, seg=5)]
        for zf in (t - .004, -.006): g += [slab(rr(w - .18, .022, .010), .010, .002, (0, 0, zf), k, 1)] + [cyl(.054, .010, (x * .165, s * h / 4 + y * .165, zf), k, .003, seg=24) for s, v in zip((1, -1), (r.randint(1, 6), r.randint(1, 6))) for x, y in P[v]]
        move(g, rot=(90, 0, 90)); move(g, (-t, 0, h / 2)); move(g, (i * gap, 0, 0), (0, A[i], 0)); out.append(g)
    move(out, (-(n - 1) * gap / 2, 0, 0)); move(out, rot=(0, 0, -34)); anchor(0, 0)

@obj('ballot-box', 'ballot box vote voting rights shareholder election', px=920)
def ballot_box():
    M, C, I, B = mat('white', 'soft'), mat('cobalt', 'soft'), mat('ink', 'soft', .55), mat('brass'); W, D, H = 2.0, 1.6, 1.62; f = -D / 2; z = H + .24; o = [box(W, D, H, (0, 0, .08), .06, M, 5), box(W + .14, D + .14, .17, (0, 0, H + .06), .055, C, 5)] + [cyl(.11, .10, (sx * .78, sy * .58, 0), I, .02, seg=32) for sx in (-1, 1) for sy in (-1, 1)]
    o += [slab(rr(1.18, .15, .07), .012, .003, (0, 0, z - .012), I, 2), plate([rr(1.30, .27, .13), rr(1.16, .13, .06)[::-1]], .035, .012, (0, 0, z - .010), B)]
    pp = [upright(slab(rr(.92, 1.12, .02), .016, .004, m=mat('white', 'paper'), seg=2), (0, .008, .0)), upright(plate([rr(.40, .40, .05), rr(.32, .32, .03)[::-1]], .012, .003, m=I), (0, -.006, .16)), upright(tick(.17, mat('red', 'soft'), .018), (0, -.010, .17)), upright(slab(rr(.56, .05, .02), .010, .002, m=I, seg=1), (0, -.006, -.18))]; move(pp, (.06, 0, z + .30), (-5, 5, -3)); o.append(pp)
    o += [upright(plate([rr(.72, .72, .10), rr(.58, .58, .05)[::-1]], .05, .018, m=C), (0, f + .01, .86)), upright(tick(.27, C, .05), (0, f + .01, .87))]; o += [box(.20, .06, .17, (0, f - .10, H + .03), .03, B, 4), tube([(-.06, f - .10, H + .19), (-.06, f - .10, H + .27), (0, f - .10, H + .32), (.06, f - .10, H + .27), (.06, f - .10, H + .19)], .018, mat('steel'))]; move(o, rot=(0, 0, 12)); anchor(0, 0)

@obj('ticket', 'ticket claim voucher cloakroom entitlement receipt iou', px=960)
def ticket():
    """A claim ticket: proof that somebody else is holding your coat."""
    W, H, r = 3.2, 1.50, .21; R, w = mat('red', 'soft'), mat('white', 'paper'); arc = lambda cx, a, b: [(cx + r * math.cos(rad(t)), r * math.sin(rad(t))) for t in np.linspace(a, b, 21)]; P = lambda c: rr(W, H, .10, 6); q = .10; st = dict(at=(0, 0, H / 2 * math.sin(rad(73)) + .02), rot=(73, 0, 13))
    corner = lambda x, y, a: [(x + q * math.cos(rad(a + 90 * i / 6)), y + q * math.sin(rad(a + 90 * i / 6))) for i in range(7)]; e, f = W / 2 - q, H / 2 - q
    line = corner(-e, -f, 180) + corner(e, -f, 270) + arc(W / 2, 270, 90) + corner(e, f, 0) + corner(-e, f, 90) + arc(-W / 2, 90, -90); xp = .80; holes = [circle(.030, 16, xp, -.60 + i * .1)[::-1] for i in range(13)]
    c = [plate([line] + holes, .06, .018, m=R), slab(rr(1.86, 1.06, .08), .010, .003, (-.32, 0, .056), w, 2), plate([rr(1.98, 1.18, .12), rr(1.92, 1.12, .10)[::-1]], .010, .003, (-.32, 0, .056), w)]
    c += [slab([(math.cos(rad(a)) * k, math.sin(rad(a)) * k) for i in range(10) for a, k in ((90 + 36 * i, .155 if i % 2 == 0 else .068),)], .012, .003, (1.12, .30, .056), w, 2)] + [slab(rr(L, .055, .025), .010, .002, (1.12, y, .056), w, 2) for L, y in ((.34, -.06), (.24, -.19), (.34, -.40))]
    move(c, **st); blank('face', 1.76, .96, lambda x, y: xf((x, y, .068), **st), -.32, 0); anchor(0, 0)
