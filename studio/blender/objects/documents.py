"""Working paper: invoice, receipt, envelope, tray, folder, clipboard, calendar."""
from kit import *
import tex
from objects.paper import white, seal, EDGES, bend_point

upright = lambda o, at=(0, 0, 0), rot=(90, 0, 0): move(o, at, rot)

def page(texture, w=2.1, h=2.79, R=3.4, lean=76, turn=14, curl=.24, m=None):
    """One sheet standing on its short edge in a gentle curve. Returns (fn, stand)."""
    def bend(x, y): a = x / R; c = max(0, x / (w / 2) + y / (h / 2) - 1.18); return (R * math.sin(a), y, -R * (1 - math.cos(a)) + curl * c * c - .012 * y * y)
    st = dict(at=(0, 0, h / 2 * math.sin(rad(lean))), rot=(lean, 0, turn)); sheet(w, h, bend, .014, m or mat('white', 'paper', tex=texture, grain=.03), white(), 56, 64, **st); return bend, st

def quad(bend, st, w, h, W, H, u0, v0, u1, v1): return [xf(bend_point(bend, (u / W - .5) * w, (.5 - v / H) * h, .01)[0], **st) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]

@obj('invoice', 'invoice bill document finance accounts payment', px=960, samples=9)
def invoice(): b, st = page(tex.invoice()); slot('face', quad(b, st, 2.1, 2.79, 850, 1130, 0, 0, 850, 1130)); slot('total', quad(b, st, 2.1, 2.79, 850, 1130, 480, 956, 780, 1022)); anchor(0, 0)

@obj('document', 'document page contract report paper', px=960, samples=9)
def document(): b, st = page(tex.letter(0), 2.1, 2.72); slot('face', quad(b, st, 2.1, 2.72, 850, 1100, 0, 0, 850, 1100)); anchor(0, 0)

@obj('receipt', 'receipt expense purchase paper', px=960, samples=9)
def receipt():
    W, L = 1.12, 3.82; n = 400; ds = L * 1.18 / n; y, z, th = 0.0, 0.0, rad(-84); P = []   # follow the strip from the top: hangs, turns along the floor, curls up
    for i in range(n + 1): s = i * ds / L; P.append((y, z)); k = -.10 if s < .30 else (.16 if s < .62 else (-2.6 if s < .78 else (-.2 if s < .80 else -4.6))); th += k * ds; y += math.cos(th) * ds; z += math.sin(th) * ds
    P = np.array(P); P[:, 1] -= P[:, 1].min() - .012; tt = np.linspace(0, 1.18, n + 1); teeth = 13
    def fn(x, v): t = .5 - v; saw = abs(((x / W + .5) * teeth) % 1 - .5) * .034; t = t + saw * (max(0, 1 - t * 40) - max(0, 1 - (1 - t) * 40)); return (x, float(np.interp(t, tt / 1.18, P[:, 0])), float(np.interp(t, tt / 1.18, P[:, 1])))
    o = sheet(W, 1, fn, .012, mat('white', 'paper', tex=tex.receipt(), grain=.03), white(), teeth * 4, 150); st = dict(rot=(0, 0, 14)); move(o, **st); q = lambda t, sx: Vector(xf(fn(sx * W / 2, .5 - t), **st)); slot('face', [q(.02, -1), q(.02, 1), q(.62, 1), q(.62, -1)]); anchor(0, float(P[int(n * .7), 0]) * .6)

@obj('envelope', 'envelope mail letter email message', px=960)
def envelope():
    W, H = 3.0, 2.0; A = mat('white', 'paper', tex=tex.airmail(), grain=.03); b = [sheet(W, H, lambda x, y: (x, y, .075 * (1 - (x / 1.5) ** 2) * (1 - (y / 1.0) ** 2) + .05), .02, A, white(), 40, 28), sheet(W, H, None, .02, white(), nu=2, nv=2)]
    fl = [(-W / 2 + .03, H / 2), (-W / 2 + .05, H / 2 - .07), (-.13, -.14), (0, -.20), (.13, -.14), (W / 2 - .05, H / 2 - .07), (W / 2 - .03, H / 2)]; g = plate([fl], .022, .008, m=mat('white', 'paper', .97)); me = g.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); move(g, (0, 0, .085), (-3.6, 0, 0), about=(0, H / 2, 0)); b.append(g)
    wx = blob(lambda p: smax(sd.rod(p, (0, 0, -.03), (0, 0, .075), .27, .035) - .022 * np.sin(np.arctan2(p[:, 1], p[:, 0]) * 5 + 1) * np.clip(np.hypot(p[:, 0], p[:, 1]) / .2, 0, 1), -sd.rod(p, (0, 0, .045), (0, 0, .3), .185, .02), .02), (-.36, -.36, -.06), (.36, .36, .12), mat('red', 'gloss'), 110); k = [wx] + [plate([[(.12 * math.cos(rad(a + d)) * q, .12 * math.sin(rad(a + d)) * q) for a in range(0, 360, 60) for d, q in ((0, 1), (30, .5))]], .03, .008, (0, 0, .035), mat('red', 'gloss'))]; move(k, (0, -.12, .17)); b.append(k)
    st = dict(at=(0, 0, H / 2 * math.sin(rad(74)) + .01), rot=(74, 0, 14)); move(b, **st); anchor(0, 0)

@obj('envelope-open', 'envelope letter mail open document message', px=960, samples=9)
def envelope_open():
    W, H = 3.0, 1.95; I = mat('sky', 'paper'); P = white(); b = [slab(rr(W, H, .05), .03, .008, m=I)]; b.append(plate([[(-W / 2 + .03, H / 2 - .02), (0, H / 2 + 1.12), (W / 2 - .03, H / 2 - .02)]], .02, .007, (0, 0, 0), I)); b.append(sheet(2.55, 2.0, lambda x, y: (x, y, .02 * math.sin(x * 2)), .014, mat('white', 'paper', tex=tex.letter(0), grain=.03), P, 20, 10, uv=(0, .32, 1, 1), at=(0, .62, .055)))
    b += [plate([[(-W / 2, H / 2), (-W / 2, -H / 2), (W / 2, -H / 2), (W / 2, H / 2), (.10, .02), (-.10, .02)]], .02, .007, (0, 0, .085), P), plate([[(-W / 2 + .01, -H / 2 + .01), (W / 2 - .01, -H / 2 + .01), (.12, .16), (-.12, .16)]], .02, .007, (0, 0, .105), mat('white', 'paper', .97))]; st = dict(at=(0, 0, H / 2 * math.sin(rad(76)) + .02), rot=(76, 0, 14)); move(b, **st); anchor(0, 0)

@obj('inbox-tray', 'inbox tray documents queue backlog office paper', px=1000)
def inbox_tray():
    K, B = mat('ink', 'soft', 1.12), mat('brass'); w, d = 2.7, 2.05; o = []; r = random.Random(4); ts = [mat('white', 'paper', tex=tex.letter(i), grain=.03) for i in range(4)]
    for k, z in enumerate((.10, 1.00)):
        o += [slab(rr(w, d, .12), .06, .02, (0, 0, z), K), slab(rr(.07, d - .14, .03), .34, .025, (-w / 2 + .035, 0, z), K), slab(rr(.07, d - .14, .03), .34, .025, (w / 2 - .035, 0, z), K), slab(rr(w - .14, .07, .03), .34, .025, (0, d / 2 - .035, z), K), slab(rr(w - .14, .06, .03), .12, .02, (0, -d / 2 + .03, z), K)]
        n = 16 if k else 6; zz = z + .07
        for i in range(n):
            top = i == n - 1; c1, c2 = r.uniform(0, .10), r.uniform(0, .10); ln = 2.36; f = (lambda x, y, c1=c1, c2=c2: (x, y, c1 * max(0, x / 1.18 - y / .85 - .9) ** 2 + c2 * max(0, -x / 1.18 - y / .85 - .9) ** 2)) if i > n - 5 else None; g = sheet(1.72, ln, None if not f else (lambda x, y, f=f: f(x, y)), .016, r.choice(ts) if i > n - 4 else mat(r.choice(EDGES), 'paper'), mat(r.choice(EDGES), 'paper'), 12, 12); move(g, rot=(0, 0, 90)); move(g, (r.uniform(-.05, .05), r.uniform(-.04, .02) - .05, zz), (0, 0, r.uniform(-3.5, 3.5) if i < n - 1 else 5)); zz += .021
        if k: o.append(move([slab(rr(1.6, 1.0, .03), .03, .01, m=mat('sand', 'paper')), slab(rr(.5, .26, .02), .008, .002, (.1, -.05, .03), white()), slab(rr(.17, .21, .01), .008, .002, (.62, .32, .03), mat('red', 'soft'))], (.30, -.18, zz + .02), (0, 0, -9)))
    o += [cyl(.045, .66, (sx * (w / 2 - .10), sy * (d / 2 - .10), .40), B, .006, seg=24) for sx in (-1, 1) for sy in (-1, 1)] + [ball(.06, (sx * (w / 2 - .10), sy * (d / 2 - .10), 1.38), B, 24) for sx in (-1, 1) for sy in (-1, 1)] + [cyl(.09, .11, (sx * (w / 2 - .16), sy * (d / 2 - .16), 0), mat('ink', 'rubber'), .02, seg=24) for sx in (-1, 1) for sy in (-1, 1)]; anchor(0, 0)

@obj('folder', 'folder file documents project archive', px=960)
def folder():
    S = mat('sand', 'paper', .95); S2 = mat('sand', 'paper', .84); W, H = 2.9, 2.0; tab = round_corners([(-W / 2, 0), (W / 2, 0), (W / 2, H), (-.18, H), (-.32, H + .22), (-1.22, H + .22), (-1.36, H), (-W / 2, H)], [.05, .05, .09, .05, .08, .08, .05, .09], 6, True); o = [upright(slab(tab, .035, .012, m=S2, seg=3), (0, .16, 0), (90 - 9, 0, 0)), upright(slab(rr(.70, .13, .03), .006, .002, (-.77, H + .105, .035), white()), (0, .16, 0), (81, 0, 0))]
    r = random.Random(2)
    for i in range(6): m = [mat('white', 'paper', tex=tex.letter(k), grain=.03) for k in (1, 3, 0, 2)][i % 4]; g = sheet(2.62, 1.95 + r.uniform(0, .07), None, .012, white() if i < 5 else m, white(), 4, 4, uv=(0, .28, 1, 1)); move(g, (r.uniform(-.06, .06), 1.10 + .03 * i, 0), (0, 0, r.uniform(-2.0, 2.0))); move(g, (0, .10 - i * .028, 0), (81 + i * 1.6, 0, 0)); o.append(g)
    fr = round_corners([(-W / 2, 0), (W / 2, 0), (W / 2, H - .12), (-W / 2, H - .12)], [.05, .05, .10, .10], 6, True); st = dict(at=(0, -.10, 0), rot=(90 + 9, 0, 0)); o += [upright(slab(fr, .035, .012, m=S, seg=3), st['at'], st['rot']), upright([slab(rr(1.05, .55, .04), .008, .003, (0, 1.0, .035), white()), slab(rr(.70, .05, .02), .004, .001, (0, 1.08, .043), mat('ink', 'soft')), slab(rr(.44, .04, .02), .004, .001, (0, .96, .043), mat('ink', 'soft', 2.2))], st['at'], st['rot'])]; o.append(tube([(-W / 2 + .03, -.03, .035), (W / 2 - .03, -.03, .035)], .035, S2, curve=False)); move(o, rot=(0, 0, 14)); anchor(0, 0)

@obj('clipboard', 'clipboard checklist audit form tasks', px=960, samples=9)
def clipboard():
    W, H = 2.25, 3.0; O, S = mat('oak', 'plaster'), mat('steel', 'satin'); o = [slab(rr(W, H, .15), .09, .035, m=O, seg=5), sheet(W - .28, H - .36, lambda x, y: (x, y, .10 * max(0, x / .98 - y / 1.32 - 1.3) ** 2), .014, mat('white', 'paper', tex=tex.checklist(), grain=.03), white(), 24, 24, at=(0, -.09, .10)), sheet(W - .28, H - .36, None, .014, white(), nu=2, nv=2, at=(.012, -.105, .095), rot=(0, 0, -.5))]
    o += [slab(round_corners([(-.52, 0), (.52, 0), (.52, .16), (.30, .22), (.24, .40), (-.24, .40), (-.30, .22), (-.52, .16)], .05, 5, True), .06, .02, (0, H / 2 - .34, .105), S), tube([(-.50, H / 2 - .31, .17), (.50, H / 2 - .31, .17)], .055, S, curve=False)]; o.append(plate([circle(.105, 40), circle(.055, 32)[::-1]], .03, .01, (0, H / 2 - .02, .12), S)); st = dict(at=(0, 0, H / 2 * math.sin(rad(76)) + .012), rot=(76, 0, 14)); move(o, **st); a, b = (W - .28) / 2, (H - .36) / 2; slot('sheet', [xf(p, **st) for p in ((-a, b - .09, .115), (a, b - .09, .115), (a, -b - .09, .115), (-a, -b - .09, .115))]); anchor(0, 0)

@obj('calendar', 'calendar date schedule month deadline settlement', px=960, samples=9)
def calendar():
    W, H = 2.7, 2.32; K, S = mat('ink', 'soft', 1.1), mat('steel'); a = 72; o = []; f = [slab(rr(W + .14, H + .30, .09), .05, .018, (0, H / 2 + .06, 0), K), sheet(W, H, None, .03, mat('white', 'paper', tex=tex.month(), grain=.02), white(), 4, 4, at=(0, H / 2 + .02, .085))] + [sheet(W, H, None, .010, mat(EDGES[i % 4], 'paper'), white(), nu=2, nv=2, at=(.008 * (i % 2), H / 2 + .02 - .006 * i, .066 - .012 * i + .0)) for i in range(1)]
    st = dict(at=(0, -.82, .015), rot=(a, 0, 0)); move(f, **st); o += f; back = slab(rr(W + .14, H + .30, .09), .05, .018, (0, H / 2 + .06, -.05), K); move(back, (0, .82, .015), (180 - a, 0, 0)); o.append(back); o.append(box(W + .10, 1.66, .035, (0, 0, 0), .012, K)); top = xf((0, H + .10, .05), **st)
    for i in range(13):
        x = -W / 2 + .15 + i * (W - .30) / 12
        if 5 <= i <= 7: continue
        o.append(tube([(x, top.y - .075 + .125 * math.cos(t) + .06, top.z - .05 + .15 * math.sin(t)) for t in np.linspace(-1.1, 4.1, 26)], .017, S, curve=False, res=4))
    tn = dict(rot=(0, 0, 12)); move(o, **tn); q = lambda u, v: xf(xf(((u / 1000 - .5) * W, (.5 - v / 860) * H + H / 2 + .02, .104), **st), **tn); slot('page', [q(0, 0), q(1000, 0), q(1000, 860), q(0, 860)]); slot('header', [q(0, 0), q(1000, 0), q(1000, 170), q(0, 170)]); anchor(0, 0)
