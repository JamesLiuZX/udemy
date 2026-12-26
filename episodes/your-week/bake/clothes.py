"""Clothes that lie on the table or hang on the line, the inside of a collar, and two things that a machine sewed perfectly and wrong. Same tools as the people.

    v/bin/python clothes.py [name ...] [--draft DIR] [--px 1.8]

jacket (body, sleeveR, sleeveL)   a pinstripe jacket with ONE sleeve: the other armhole has been sewn shut, neatly. The second sleeve is there for a happy end
glove                             a working glove with six fingers. Every seam is right
collar                            the inside of a tweed jacket at the neck, 2080 x 1170: the ground for the label YOUR JOB
tunic                             the lift operator's jacket without its hole and without buttons: the page sews on seven
shirt, boiler, uniform, cardigan, pyjama, towel      on the washing line, each with the hole out of which its patch was cut
"""
import people as pp
from people import *
R_ = np.random.default_rng
def on(): return pp.S
PIN = lambda sd, turn=0: fabric('weave', sd, warp=threads([('#2c313c', 5), ('#343a47', 6), ('#c9ced6', 1), ('#2c313c', 6)]), weft='#2a2f3a', p=2.5, W=TWILL(2, 1), turn=turn)
def jacket():
    b = Part(760, 900, 61); cx = 380; Y = PIN(3); red = fabric('weave', 5, warp='#6b2130', weft='#7a2a3a', p=1.8, W=SATIN)
    back = [(cx - 74, 92), (cx, 104), (cx + 74, 92), (cx + 90, 150), (cx, 250), (cx - 90, 150)]; b.felt([(cx - 96, 74), (cx, 88), (cx + 96, 74), (cx + 110, 140), (cx + 30, 340), (cx - 30, 340), (cx - 110, 140)], None, 7, 5, cloth=red); b.felt([(cx - 100, 66), (cx, 82), (cx + 100, 66), (cx + 104, 96), (cx, 116), (cx - 104, 96)], None, 9, 6, cloth=PIN(9, 90))
    F = [(cx - 78, 84), (cx - 150, 112), (cx - 226, 160, 0), (cx - 222, 250), (cx - 200, 330), (cx - 196, 560), (cx - 214, 812, 0), (cx - 40, 838, 0), (cx + 34, 800), (cx + 26, 500), (cx + 14, 400)]
    G_ = [(2 * cx - x, *q) for x, *q in F]; G_[7] = (cx + 20, 838, 0); G_[8] = (cx - 6, 800); G_[9] = (cx - 6, 500); G_[10] = (cx - 6, 400)
    b.felt(G_, None, 9, 7, cloth=Y, fold=gather(b, [((cx + 150, 200), (cx + 60, 460), .9), ((cx + 180, 420), (cx + 70, 520), .8), ((cx + 160, 560), (cx + 170, 800), .7)], 6, 14))
    b.felt(F, None, 10, 7, cloth=PIN(4), fold=gather(b, [((cx - 150, 200), (cx - 50, 460), .9), ((cx - 180, 420), (cx - 60, 520), .8), ((cx - 160, 560), (cx - 170, 800), .7), ((cx - 60, 560), (cx - 20, 800), .6)], 6, 14)); b.edge(F, '#7f8797', .8, 5, 5, 5)
    for k in (1, -1):                                                                   # lapels and collar
        m = lambda P: [(cx + k * x, *q) for x, *q in P]; L = m([(70, 86), (150, 190, 0), (112, 214, 0), (156, 250, 0), (96, 360), (6, 462 if k < 0 else 440), (26, 300)]); b.felt(L, None, 8, 6, cloth=PIN(11 + k, 24 * k)); b.edge(L, '#7f8797', .8, 5, 5, 5); Cc = m([(20, 90), (84, 62), (118, 108), (150, 176, 0), (110, 198, 0), (66, 150)]); b.felt(Cc, None, 9, 6, cloth=PIN(14 + k, -40 * k)); b.edge(Cc, '#7f8797', .8, 5, 5, 5)
    for k in (1, -1):
        x = cx + k * 118; b.felt([(x - 58, 606, 0), (x + 58, 600, 0), (x + 58, 646, 0), (x - 58, 652, 0)], None, 7, 4, cloth=PIN(20 + k)); b.edge([(x - 58, 606, 0), (x + 58, 600, 0), (x + 58, 646, 0), (x - 58, 652, 0)], '#7f8797', .8, 5, 5, 5)
    b.felt([(cx + 92, 262, 0), (cx + 112, 214), (cx + 134, 250), (cx + 154, 210), (cx + 170, 258, 0), (cx + 164, 300, 0), (cx + 96, 300, 0)], '#eef0f1', 6, 4, nap=.2); b.felt([(cx + 86, 284, 0), (cx + 172, 276, 0), (cx + 173, 300, 0), (cx + 87, 308, 0)], None, 6, 3, cloth=PIN(22))
    for y in (500, 600): b.c.dome((cx + 6) * on(), y * on(), 13 * on(), '#14161c', holes=4, gloss=.5, thread='#7f8797', rim=.25)
    sh = [(cx - 222, 166), (cx - 218, 250), (cx - 198, 330), (cx - 196, 350)]                                                              # the armhole that isn't one: sewn shut, every stitch even
    b.line([(x + 9, y) for x, y in sh], 2.1, '#0f74b8', on=11, off=6, gloss=.1); b.line([(x + 18, y + 3) for x, y in sh], 2.1, '#0f74b8', on=11, off=6, gloss=.1)
    P = [(66, 20), (120, 34), (152, 130), (176, 330), (190, 580, 0), (94, 594, 0), (70, 360), (40, 160), (44, 50)]; out = {}
    for n, k in (('sleeveR', 1), ('sleeveL', -1)):
        a = Part(240, 640, 63 + k); Q = [(x if k > 0 else 240 - x, *q) for x, *q in P]; f = lambda x: x if k > 0 else 240 - x; a.felt(Q, None, 11, 9, cloth=PIN(30 + k, 5 * k), fold=gather(a, [((f(60), 300), (f(150), 260), 1.), ((f(64), 340), (f(160), 310), .8), ((f(90), 520), (f(170), 500), .5)], 7, 12)); a.edge(Q, '#7f8797', .8, 5, 5, 5)
        for j in range(3): a.c.dome(f(170 - j * 2) * on(), (556 - j * 30) * on(), 8 * on(), '#14161c', holes=0, gloss=.5, rim=.25)
        out[n] = (a, dict(at=(f(70), 60), on=(cx + k * 196, 196), under=1))
    return dict(body=(b, {}), **out)
def glove():
    g = Part(640, 800, 71); tan = '#b98544'; tx = lambda o: (o.coords(3), None); q = lambda L: g.felt(L, tan, 11, 8, nap=.45, tone=.07)
    cuff = [(196, 640, 0), (452, 634, 0), (470, 780, 0), (182, 786, 0)]; g.felt(cuff, None, 9, 6, cloth=fabric('weave', 4, warp=threads([('#e6e3da', 7), ('#31456b', 3)]), weft='#dcd8cc', p=2.6)); g.edge(cuff, '#31456b', 1., 7)
    th = [(196, 520), (150, 470), (96, 392), (56, 366), (30, 388), (40, 440), (92, 520), (150, 600), (214, 640)]; q(th); g.edge(th, '#f0e6cf', 1.15, 8, 6.5, 4)
    fx = [(192, 196, 66, -13), (258, 128, 68, -6), (326, 96, 70, 0), (394, 122, 68, 5.5), (458, 188, 62, 12)]                    # five fingers and the thumb
    for x, top, w, a in fx:
        t = np.radians(a); base = 452; h = base - top - w / 2; c, s = np.cos(t), np.sin(t); L = [(-w * .47, 0, 0), (-w * .50, -h * .5)] + [(w / 2 * np.cos(q), -h - w / 2 * 1.08 * np.sin(q)) for q in np.linspace(np.pi, 0, 7)] + [(w * .50, -h * .5), (w * .47, 0, 0)]; bx = 326 + (x - 326) * .86; P = [(bx + u * c - v * s, base + u * s + v * c, *r) for u, v, *r in L]; g.felt(P, tan, 13, 12, nap=.45, tone=.07, fold=gather(g, [((bx - 20 + s * h * .45, base - h * .5), (bx + 26 + s * h * .45, base - h * .52), .8), ((bx - 20 + s * h * .3, base - h * .36), (bx + 26 + s * h * .3, base - h * .38), .6)], 3.5, 7)); g.edge(P, '#f0e6cf', 1.15, 8, 6.5, 4)
    palm = [(190, 420), (326, 392), (466, 416), (484, 510), (464, 646, 0), (188, 650, 0), (172, 520)]; g.felt(palm, tan, 11, 9, nap=.45, tone=.07, fold=gather(g, [((230, 470), (300, 600), .7), ((420, 470), (360, 610), .7)], 6, 16)); g.edge(palm, '#f0e6cf', 1.15, 8, 6.5, 4)
    for x in (270, 326, 382): g.line([(326 + (x - 326) * 1.05, 450), (326 + (x - 326) * .96, 590)], 1.5, '#8a5f2b', on=8, off=4)
    strap = [(186, 636, 0), (462, 630, 0), (464, 662, 0), (185, 668, 0)]; g.felt(strap, '#8f6230', 8, 5, nap=.3); g.edge(strap, '#f0e6cf', 1., 6); return dict(body=(g, {}))
def collar():
    o = Part(2080, 1170, 81); cx = 1040; r = R_(5); F = gather(o, [((cx, 330), (cx + 4, 1168), 1.6), ((cx + 34, 330), (cx + 40, 1168), -1.2)] + [((cx + q * 330 + r.uniform(-40, 40), 300), (cx + q * 560 + r.uniform(-60, 60), 1190), r.uniform(.6, 1.1)) for q in (-1.5, -1.05, -.62, -.3, .32, .66, 1.1, 1.5)], 30, 52) + 10 * soft(o.h, o.w, 190 * pp.S, 4)
    def lining(c): c.coords(3, 26); c.weave(SATIN, warp=threads([('#5f1d2b', 26), ('#7f3342', 2)]), weft='#702737', pw=3.1 * pp.S, pf=2.6 * pp.S, tone=.10, slub=.2, nap=.34, seed=4); c.G[:] = .30
    o.felt([(-40, -40, 0), (2120, -40, 0), (2120, 1210, 0), (-40, 1210, 0)], None, 0, 3, cloth=lining, fold=F)
    W = [('#5b574e', 2), ('#8b857a', 2)]; T = lambda sd, turn=0: fabric('weave', sd, W=herring(12), warp=threads([('#6e6a62', 7), ('#8f897d', 5), ('#5a564f', 6), ('#7c5a3c', 1)]), weft=threads([('#3b3f47', 9), ('#4a4a4c', 5)]), p=5.4, turn=turn, tone=.30)
    for k in (-1, 1):                                                                   # the two fronts, turned open
        m = lambda P: [(cx + k * x, *q) for x, *q in P]; L = m([(640, 180), (560, 330), (600, 620), (700, 900), (760, 1230, 0), (1160, 1230, 0), (1160, -60, 0), (800, -60, 0)]); o.felt(L, None, 26, 20, cloth=T(5 + k, 14 * k), fold=gather(o, [((cx + k * 700, 300), (cx + k * 860, 1100), 1.1), ((cx + k * 880, 100), (cx + k * 1000, 1000), .8)], 12, 44)); o.edge(L, '#cfc7b4', 1.5, 13, 9, 13)
    B = [(cx - 700, -60, 0), (cx - 690, 90), (cx - 590, 210), (cx - 300, 268), (cx, 282), (cx + 300, 268), (cx + 590, 210), (cx + 690, 90), (cx + 700, -60, 0)]; o.felt(B, None, 34, 26, cloth=T(9, 90)); o.edge(B, '#cfc7b4', 1.5, 13, 9, 13)
    K = [(cx - 720, -80, 0), (cx - 650, 14), (cx - 330, 92), (cx, 108), (cx + 330, 92), (cx + 650, 14), (cx + 720, -80, 0)]; o.felt(K, None, 26, 24, cloth=T(10, 90))
    o.felt([(cx - 178, 226), (cx - 150, 214), (cx, 236), (cx + 150, 214), (cx + 178, 226), (cx + 150, 238), (cx, 262), (cx - 150, 238)], '#26282f', 9, 6, nap=.2)
    for k in (-1, 1): [o.line([(cx + k * 156 - 13, 214 + j * 8), (cx + k * 156 + 13, 217 + j * 8)], 1.7, '#cfc7b4') for j in range(3)]
    o.a[:] = 1; return dict(body=(o, {}))
def hole(p, x, y, w, h, rot=0, seed=1):
    """The place where a patch was cut out: straight cuts, a few threads hang in it."""
    t = np.radians(rot); u = (p.u - x) * np.cos(t) + (p.v - y) * np.sin(t); v = -(p.u - x) * np.sin(t) + (p.v - y) * np.cos(t); d = np.minimum(w / 2 - np.abs(u), h / 2 - np.abs(v)) + .9 * soft(p.h, p.w, 7 * pp.S, seed); p.a = np.minimum(p.a, np.clip(.5 - d * pp.S, 0, 1)); q = R_(seed); c, s = np.cos(t), np.sin(t)
    for i in range(int((w + h) / 5)):
        k = q.uniform(-1, 1); top = q.random() < w / (w + h); g = 1 if q.random() < .5 else -1; a = (k * w / 2, g * h / 2) if top else (g * w / 2, k * h / 2); L = q.uniform(4, 13); n = (q.uniform(-.4, .4), -g) if top else (-g, q.uniform(-.2, .8)); P = [(a[0] + n[0] * L * f, a[1] + n[1] * L * f + 2 * f * f) for f in (-.3, .4, 1)]; P = [(x + e * c - f * s, y + e * s + f * c) for e, f in P]; i0, j0 = int(np.clip(P[0][1] * pp.S, 0, p.h - 1)), int(np.clip(P[0][0] * pp.S, 0, p.w - 1)); col = '#%02x%02x%02x' % tuple(int(255 * v) for v in np.clip(srgb(np.clip(p.c.C[max(0, i0 - 6):i0 + 6, max(0, j0 - 6):j0 + 6].reshape(-1, 3).mean(0) * 1.3, 0, 1)), 0, 1)); p.line(P, .55, col, twist=0); p.cover([(e * pp.S, f * pp.S) for e, f in P], .5)
    return p
def shirt():                                                                           # hangs by its hem, the sleeves fall down
    b = Part(520, 720, 91); f = lambda sd, t=0: fabric('weave', sd, warp=threads([('#e4e9ef', 7), ('#6f92bd', 4)]), weft='#e8ecf0', p=2.5, turn=t)
    for k in (-1, 1): a = [(260 + k * x, *q) for x, *q in [(150, 400), (186, 380), (238, 520), (250, 690, 0), (196, 696, 0), (170, 560)]]; b.felt(a, None, 7, 6, cloth=f(4 + k, 8 * k), fold=gather(b, [((260 + k * 170, 420), (260 + k * 220, 680), .8)], 5, 12))
    J = mirror([(260, 22), (330, 26), (420, 14, 0), (428, 220), (418, 400), (440, 470), (330, 540), (296, 536), (260, 560)], 260); b.felt(J, None, 8, 7, cloth=f(6), fold=gather(b, [((130, 20), (190, 300), .9), ((390, 20), (340, 300), .9), ((250, 30), (262, 420), .7), ((190, 20), (220, 200), .5)], 7, 16)); b.edge(J, '#f6f7f8', .9, 6); b.felt([(200, 540), (260, 556), (320, 540), (336, 596), (260, 616), (184, 596)], None, 8, 6, cloth=f(9, 90)); return dict(body=(hole(b, 262, 250, 200, 126, 1.5, 3), {}))
def boiler():
    b = Part(520, 860, 92); c = lambda sd, t=0: fabric('weave', sd, warp='#2f62a4', weft='#3b6fb0', p=2.6, W=TWILL(2, 1), turn=t)
    for k in (-1, 1): m = lambda P: [(260 + k * x, *q) for x, *q in P]; b.felt(m([(108, 60), (150, 74), (212, 220), (236, 400, 0), (178, 410, 0), (140, 260), (112, 160)]), None, 8, 6, cloth=c(3 + k, 9 * k), fold=gather(b, [((260 + k * 150, 230), (260 + k * 200, 220), .9)], 5, 9))
    J = mirror([(260, 60), (300, 44), (372, 66, 0), (384, 200), (374, 400), (396, 600), (392, 836, 0), (292, 840, 0), (268, 560, 0)], 260); b.felt(J, None, 9, 7, cloth=c(6), fold=gather(b, [((200, 420), (180, 800), .9), ((320, 420), (340, 800), .9), ((230, 420), (260, 560), .7), ((300, 420), (262, 560), .7)], 7, 16)); b.edge(J, '#a9c3e4', .9, 6); b.line([(260, 76), (260, 548)], 1.1, '#a9c3e4', on=7, off=4); b.felt([(142, 392, 0), (378, 392, 0), (378, 424, 0), (142, 424, 0)], None, 6, 4, cloth=c(8)); b.edge([(142, 392, 0), (378, 392, 0), (378, 424, 0), (142, 424, 0)], '#a9c3e4', .9, 6)
    for k in (-1, 1): L = [(260 + k * x, *q) for x, *q in [(4, 64), (40, 36), (76, 52), (60, 104, 0), (20, 100)]]; b.felt(L, None, 7, 5, cloth=c(10 + k, 40 * k)); b.edge(L, '#a9c3e4', .9, 6)
    return dict(body=(hole(b, 254, 236, 196, 118, -1.5, 5), {}))
def uniform(whole=False):
    """The lift operator's jacket: seven brass buttons in one row. Two of them went with the patch that was cut out (up and down: the two of his seven pieces of work that the automatic lift took)."""
    b = Part(560, 640, 93); navy, gold = '#242c45', '#c6962f'
    for k in (-1, 1): m = lambda P: [(280 + k * x, *q) for x, *q in P]; A_ = m([(120, 54), (164, 70), (226, 250), (244, 470, 0), (186, 480, 0), (152, 280)]); b.felt(A_, navy, 9, 7, fold=gather(b, [((280 + k * 160, 260), (280 + k * 214, 240), .9)], 5, 9)); [b.line(m([(188, 452 + j), (242, 444 + j)]), 1.8, gold, gloss=.6) for j in (0, 10)]
    J = mirror([(280, 66), (320, 50), (392, 72, 0), (402, 200), (392, 400), (408, 600, 0), (280, 616)], 280); b.felt(J, navy, 9, 7, fold=gather(b, [((200, 100), (240, 400), .9), ((360, 100), (320, 400), .9), ((190, 420), (180, 600), .7), ((370, 420), (380, 600), .7)], 6, 15)); b.line([(172, 588), (280, 602), (388, 588)], 2, gold, gloss=.6); b.felt([(236, 40, 0), (280, 52), (324, 40, 0), (330, 84), (280, 96), (230, 84)], navy, 8, 5); b.line([(231, 80), (280, 92), (329, 80)], 2, gold, gloss=.6)
    for k in (-1, 1): b.line([(280 + k * 30, 104), (280 + k * 30, 596)], 1.6, gold, gloss=.6)
    if not whole: [b.knot(280, 128 + 72 * i, 13, '#c9952e', 1.4, .55) for i in (0, 3, 4, 5, 6)]
    return dict(body=(b if whole else hole(b, 236, 236, 208, 116, 1.5, 7), {}))
def tunic(): return uniform(True)
def cardigan():
    b = Part(560, 620, 94); g = '#2f5f58'; K = lambda sd: fabric('knit', sd, warp=g)
    for k in (-1, 1): m = lambda P: [(280 + k * x, *q) for x, *q in P]; b.felt(m([(116, 60), (166, 80), (232, 260), (250, 480, 0), (186, 492, 0), (150, 290)]), None, 10, 8, cloth=K(3 + k), fold=gather(b, [((280 + k * 160, 270), (280 + k * 220, 250), .9)], 6, 10))
    J = mirror([(300, 62), (336, 44), (392, 74), (404, 220), (398, 400), (412, 584, 0), (288, 590, 0), (284, 200)], 280); b.felt(J, None, 11, 9, cloth=K(6), fold=gather(b, [((200, 380), (190, 580), .8), ((360, 380), (372, 580), .8)], 7, 16)); b.edge(J, '#7fa79f', 1.2, 8, 8, 5); b.line([(280, 200), (281, 588)], 3.2, '#1f423d'); [b.knot(292, y, 9, '#6b4326', .5, .45) for y in (380, 460, 540)]
    return dict(body=(hole(b, 276, 268, 190, 112, -2, 9), {}))
def pyjama():
    b = Part(460, 780, 95); T = fabric('weave', 3, warp=threads([('#a53a2c', 12), ('#26304c', 8), ('#a53a2c', 4), ('#e6e1d3', 1), ('#a53a2c', 4)]), weft=threads([('#9c3527', 12), ('#26304c', 8), ('#9c3527', 4), ('#e6e1d3', 1), ('#9c3527', 4)]), p=2.7, W=TWILL(2, 2)); J = [(110, 40, 0), (350, 40, 0), (366, 200), (392, 740, 0), (262, 748, 0), (232, 290), (200, 748, 0), (70, 740, 0), (94, 200)]; b.felt(J, None, 9, 8, cloth=T, fold=gather(b, [((160, 80), (140, 720), .9), ((310, 80), (330, 720), .9), ((230, 60), (232, 290), .7)], 8, 18)); b.edge(J, '#e6e1d3', .9, 6); b.felt([(106, 28, 0), (354, 28, 0), (354, 66, 0), (106, 66, 0)], None, 9, 5, cloth=T, fold=gather(b, [((120 + i * 17, 26), (121 + i * 17, 70), .8) for i in range(14)], 5, 4)); b.line([(222, 66), (208, 110), (216, 150)], 2.6, '#e6e1d3'); b.line([(238, 66), (252, 104), (244, 138)], 2.6, '#e6e1d3'); return dict(body=(hole(b, 142, 420, 98, 178, 2, 11), {}))
def towel():
    b = Part(420, 600, 96); q = R_(3); rows = ['#eceae2'] * 300
    for i in list(range(34, 40)) + list(range(46, 48)) + list(range(126, 132)) + list(range(138, 140)): rows[i] = '#b8302a'
    T = fabric('weave', 5, warp=np.array([lin(c) for c in rows[:166]], np.float32), weft='#eae8e0', p=2.45); J = [(20, 22, 0), (400, 18, 0), (404, 580, 0), (22, 584, 0)]; b.felt(J, None, 7, 6, cloth=T, fold=gather(b, [((90, 20), (130, 560), .9), ((330, 20), (300, 560), .9), ((210, 20), (214, 400), .6)], 7, 18)); b.edge(J, '#ffffff', .8, 6, 5, 4); return dict(body=(hole(b, 214, 300, 182, 122, 1, 13), {}))
ALL = dict(jacket=jacket, glove=glove, collar=collar, shirt=shirt, boiler=boiler, uniform=uniform, tunic=tunic, cardigan=cardigan, pyjama=pyjama, towel=towel)
if __name__ == '__main__':
    a = sys.argv[1:]; D = a[a.index('--draft') + 1] if '--draft' in a else None; px = float(a[a.index('--px') + 1]) if '--px' in a else 0; f = os.path.join(HERE, '../assets/clothes.json'); J = json.load(open(f)) if os.path.exists(f) else {}; os.makedirs(os.path.join(HERE, '../assets/clothes'), exist_ok=True)
    for n in [k for k in a if k in ALL] or list(ALL):
        t = time.time(); pp.S = px or (1.06 if n == 'collar' else 1.7 if n in ('jacket', 'glove') else 1.6 if n == 'tunic' else 1.35); parts = ALL[n]()
        if D and n == 'collar': save(parts['body'][0].picture()[..., :3], os.path.join(D, n + '.jpg'), 90)
        elif D: flat(parts).save(os.path.join(D, n + '.jpg'), quality=90)
        else:
            J[n] = {}
            for k, (p, o) in parts.items(): im = p.picture(); save(im[..., :3] if n == 'collar' else im, os.path.join(HERE, '../assets/clothes', f'{n}-{k}.avif'), 34 if n == 'collar' else 38, speed=4); J[n][k] = dict(w=p.W, h=p.Hh, **o)
            json.dump(J, open(f, 'w'), separators=(',', ':'))
        print('  ', n, f'{time.time() - t:.1f} s', flush=True)
