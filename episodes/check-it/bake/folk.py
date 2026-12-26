"""The people of the plate book, seen from behind or cut off by the frame: they look at the meadow, and so do we.
woman(F, x, y, h): the naturalist, about seventy, big straw hat, sleeves rolled, rubber boots, a satchel, a net on her shoulder. child(F, x, y, h): nine, on tiptoe, plaits, a jumper that was somebody else's, a net that is too long.
x, y: where the feet stand, h: how tall, all in the units of the plate. Run: python folk.py woman|child   -> a test picture beside you"""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from graver import *  # noqa


class Draw:
    """Shapes in a figure of its own size: a figure is 1000 high and stands at 0, 0."""
    def __init__(s, F, x, y, h, flip=1, pitch=6.0, w=1.0): s.F, s.x, s.y, s.k, s.f, s.p, s.w = F, x, y, h / 1000, flip, pitch, w
    def P(s, pts): return [(s.x + p[0] * s.k * s.f, s.y + p[1] * s.k, *p[2:]) for p in pts]
    def cloth(s, pts, washes, folds=(), dome=.8, ang=90, bulge=.35, lo=.18, hi=.62, p=1.0, line=1.0, rim=.35, add=0.0, cross=0, seed=0, body=True, light=.35):
        """One piece of clothing. folds: lines (points, how deep, how wide): the cloth is higher along them. ang: the way the engraved lines follow each other."""
        F = s.F; S = F.shape(spline(s.P(pts)) if len(pts) > 2 else pts, body=body)
        if S.small: return S, np.zeros_like(S.m)
        z = S.z * dome
        for q, deep, wide in folds:
            C = spline(s.P(q), False, n=8); d = np.full(S.X.shape, 1e9, np.float32); u = np.linspace(0, 1, len(C)); tt = np.zeros_like(d)
            for i in range(len(C) - 1):
                a, b = C[i], C[i + 1]; e = b - a; v = np.clip(((S.X - a[0]) * e[0] + (S.Y - a[1]) * e[1]) / (e @ e + 1e-9), 0, 1); r = np.hypot(S.X - a[0] - v * e[0], S.Y - a[1] - v * e[1]); m = r < d; d = np.where(m, r, d); tt = np.where(m, u[i], tt)
            wd = wide * s.k * (.45 + .55 * np.sin(np.pi * np.clip(tt * .9 + .08, 0, 1))); z = z + deep * s.k * F.k * np.exp(-(d / wd) ** 2) * (.3 + .7 * np.sin(np.pi * np.clip(tt * .92 + .06, 0, 1)))
        t = S.tone(z=z, rim=rim, add=add, blur=1.2)
        for i, w_ in enumerate(washes): F.wash(S, w_[0], w_[1], tone=t, shade=.5, light=light if i == 0 else light * .5, seed=seed + i, **(w_[2] if len(w_) > 2 else {}))
        if washes: F.wash(S, washes[0][0], washes[0][1] * .55, where=np.clip(t * 1.35 - .12, 0, 1), pool=.3, seed=seed + 7)
        F.hatch(S, S.phi(ang, bulge, z=z), t, pitch=s.p * p, lo=lo, hi=hi, seed=seed, drop=.4)
        if cross: F.hatch(S, S.phi(ang + 62, bulge, z=z), t, pitch=s.p * p * 1.05, lo=cross, hi=.42, seed=seed + 3, drop=.4)
        F.contour(S, 1.1 * s.w * line, 3.0 * s.w * line); return S, t
    def limb(s, pts, r, washes, **o): return s.cloth(None, washes, **o) if pts is None else s._limb(pts, r, washes, **o)
    def _limb(s, pts, r, washes, folds=(), **o):
        T_ = tube([p[:2] for p in s.P(pts)], [q * s.k for q in r]); keep = s.P; s.P = lambda a: a if a is T_ else keep(a)
        try: F = s.F; return s.cloth_poly(T_, washes, folds, keep, **o)
        finally: s.P = keep
    def cloth_poly(s, poly, washes, folds, P, **o):
        sp_ = globals()['spline']; globals()['spline'] = lambda a, *q, **k: np.asarray(a) if a is poly else sp_(a, *q, **k)
        try: s.P = lambda a: a if a is poly else P(a); return s.cloth(poly, washes, folds, **o)
        finally: globals()['spline'] = sp_
    def lines(s, many, w=(1, 2.2, .8), clip=None, erase=False):
        for q in many: s.F.stroke(s.P(q), [v * s.w for v in w], clip=clip, erase=erase)


def straw(D, brim, crown, band='blue', seed=0):
    F = D.F; S, t = D.cloth(brim, (('straw', .95), ('ochre', .35)), dome=.35, ang=90, bulge=.2, lo=.22, hi=.5, p=.8, light=.2, seed=seed); c = np.array(D.P(brim))[:, :2].mean(0); w = np.ptp(np.array(D.P(brim))[:, 0]) / 2; h = np.ptp(np.array(D.P(brim))[:, 1]) / 2
    r = np.sqrt(((S.X - c[0]) / w) ** 2 + ((S.Y - c[1]) / h) ** 2); F.hatch(S, (r * w * .55).astype(np.float32), np.clip(.34 + .3 * t, 0, 1), pitch=D.p * .72, lo=.12, hi=.34, seed=seed + 5, drop=.2)
    C, t = D.cloth(crown, (('straw', 1.0), ('ochre', .4)), dome=1.0, ang=90, bulge=.55, lo=.16, hi=.6, p=.8, light=.4, seed=seed + 1); return S, C


def stoolhat(F):
    """The hat on the stool of the porch, where the porch has it."""
    D = Draw(F, 0, 0, 1000, pitch=6.4, w=1.2); straw(D, [(1094, 640), (1140, 592), (1260, 556), (1400, 548), (1540, 560), (1650, 600), (1692, 654), (1640, 672), (1560, 640), (1470, 622), (1390, 618), (1300, 624), (1210, 650), (1140, 676)], [(1262, 588), (1266, 520), (1302, 470), (1390, 450), (1482, 468), (1522, 520), (1530, 590), (1460, 606), (1380, 608), (1320, 602)], seed=3); D.cloth([(1262, 586), (1262, 548), (1330, 566), (1400, 570), (1470, 564), (1528, 546), (1531, 588), (1460, 608), (1380, 610), (1318, 604)], (('blue', 1.0),), dome=.6, lo=.2, seed=4); D.cloth([(1510, 566), (1552, 570), (1596, 640), (1584, 700), (1560, 690), (1560, 646), (1524, 600)], (('blue', 1.0),), folds=[([(1530, 580), (1570, 630), (1574, 690)], 14, 12)], lo=.2, seed=5)


def hand_(D, c, r, pts, SK, fingers=()):
    """A small hand: a palm and a few fingers over it."""
    D.cloth(pts, SK, lo=.24, hi=.5, p=.8, line=.8)
    for q, w_ in fingers: D._limb(q, [w_, w_, w_ * .8], SK, lo=.3, hi=.5, p=.7, line=.7)


def woman(F, x, y, h, flip=1, pitch=6.0, w=1.0, net=True, bag=True, jar=True):
    D = Draw(F, x, y, h, flip, pitch, w); SM = (('sky', .72), ('steel', .22)); SKT = (('moss', .55), ('umber', .28)); SK = (('flesh', 1.0), ('blush', .35)); BO = (('umber', .9), ('black', .35)); AP = (('linen', .55),)
    # boots: the right foot has just left the ground, we see its sole
    D.cloth([(-92, -210), (-98, -120), (-88, -60), (-100, -26), (-96, 0), (-30, 4), (-14, -10), (-20, -70), (-24, -130), (-20, -210)], BO, folds=[([(-96, -120), (-60, -106), (-22, -122)], 14, 8), ([(-92, -78), (-56, -66), (-22, -80)], 10, 6)], lo=.10)
    D.cloth([(34, -230), (28, -150), (36, -104), (40, -84), (96, -80), (102, -110), (104, -160), (100, -230)], BO, folds=[([(30, -150), (64, -134), (102, -152)], 12, 8)], lo=.10, seed=2); D.cloth([(40, -100), (34, -70), (40, -34), (62, -18), (88, -22), (100, -44), (100, -78), (96, -102), (70, -110)], (('umber', .5), ('black', .2)), dome=.3, lo=.3, seed=3); D.lines([[(48, -80 + i * 12), (68, -76 + i * 12), (90, -80 + i * 12)] for i in range(5)], (1.2, 2.0, 1.0))
    # a long skirt, still swinging to the left
    hem = [(-196, -196), (-168, -170), (-138, -186), (-104, -152), (-66, -172), (-30, -146), (10, -168), (48, -150), (80, -176), (116, -164), (146, -190)]
    D.cloth([(-92, -600), (-118, -520), (-150, -400), (-182, -280), *hem, (152, -300), (136, -420), (112, -530), (94, -600), (0, -616)], SKT, folds=[([(-70, -590), (-108, -420), (-168, -176)], 34, 17), ([(-44, -590), (-66, -400), (-104, -156)], 42, 16), ([(-14, -590), (-18, -380), (-30, -150)], 40, 15), ([(20, -590), (34, -390), (46, -152)], 42, 16), ([(52, -590), (82, -410), (112, -166)], 38, 16), ([(-24, -420), (-42, -300), (-66, -172)], -30, 9), ([(10, -430), (12, -300), (8, -168)], -30, 9), ([(50, -430), (66, -300), (78, -176)], -30, 9)], seed=4, lo=.16, hi=.60, dome=.55, ang=90, bulge=.42)
    # the smock: a round back, one shoulder higher because of the net
    back = [(-60, -826), (-112, -786), (-140, -720), (-138, -650), (-118, -600), (-128, -540), (-142, -494), (-88, -478), (-30, -486), (30, -474), (88, -488), (138, -500), (122, -552), (112, -604), (134, -664), (146, -738), (120, -798), (66, -832), (0, -846)]
    D.cloth(back, SM, folds=[([(-100, -770), (-84, -690), (-30, -612)], 34, 15), ([(-60, -790), (-46, -700), (-10, -614)], 30, 12), ([(108, -780), (90, -690), (34, -612)], 34, 15), ([(60, -800), (52, -700), (18, -614)], 28, 12), ([(-114, -640), (-70, -616), (0, -606)], 26, 9), ([(112, -644), (70, -618), (0, -606)], 26, 9), ([(-26, -596), (-78, -550), (-110, -488)], 32, 13), ([(-6, -596), (-26, -540), (-40, -484)], 28, 11), ([(16, -596), (36, -540), (44, -480)], 28, 11), ([(30, -596), (82, -552), (112, -492)], 32, 13)], seed=5, lo=.2, hi=.52, ang=94, dome=.7)
    # the strings of her apron, tied behind: a bow
    D.cloth([(-120, -622), (-60, -606), (0, -602), (60, -606), (118, -624), (118, -608), (60, -590), (0, -586), (-60, -590), (-120, -606)], AP, lo=.25, p=.8, line=.8)
    for sd in (-1, 1): D.cloth([(sd * 4, -598), (sd * 30, -632), (sd * 66, -636), (sd * 70, -606), (sd * 36, -590)], AP, folds=[([(sd * 6, -598), (sd * 34, -608), (sd * 60, -620)], 16, 7)], lo=.2, p=.8, line=.8); D.cloth([(sd * 2, -596), (sd * 14, -596), (sd * 40, -520), (sd * 46, -470), (sd * 26, -466), (sd * 20, -516)], AP, lo=.2, p=.8, line=.8, seed=sd + 2)
    D.cloth([(-13, -608), (13, -610), (15, -586), (-13, -584)], AP, lo=.2, p=.8)
    if bag:
        S = F.shape(tube(D.P([(108, -806), (20, -700), (-96, -560), (-128, -520)]), [8 * D.k, 8 * D.k])); t = S.tone(add=.15); F.wash(S, 'sienna', 1.0, tone=t); F.hatch(S, S.phi(45), t, pitch=D.p * .8, lo=.2); F.contour(S, 1.0 * w, 2.2 * w)
        D.cloth([(-214, -520), (-218, -410), (-204, -384), (-112, -376), (-92, -392), (-86, -506), (-100, -528), (-200, -534)], (('sienna', 1.0), ('umber', .35)), dome=.5, ang=94, seed=8, lo=.16); D.cloth([(-218, -526), (-216, -462), (-160, -432), (-88, -454), (-82, -516), (-100, -536), (-202, -542)], (('sienna', 1.0),), dome=.45, seed=9, lo=.2); D.lines([[(-160, -452), (-152, -424), (-144, -450)]], (4, 4, 4))
    # left arm: the sleeve is rolled above the elbow, a jam jar hangs from her fingers
    D._limb([(-170, -650), (-190, -580), (-182, -500)], [25, 24, 16], SK, lo=.2, ang=98)
    if jar:
        D.lines([[(-186, -462), (-214, -420), (-218, -402)], [(-182, -462), (-166, -424), (-160, -402)]], (1.4, 1.4)); S, t = D.cloth([(-222, -404), (-228, -384), (-228, -318), (-216, -304), (-160, -304), (-148, -318), (-148, -384), (-156, -404)], (('viridian', .22),), dome=.4, lo=.42, hi=.4); D.lines([[(-226, -392), (-188, -386), (-150, -392)]], (1, 2, 1)); D.cloth([(-200, -330), (-190, -352), (-176, -338), (-184, -322)], (('leaf', 1.1),), lo=.3, line=.7); D.lines([[(-216, -376), (-218, -350), (-214, -326)]], (1, 4, 1), erase=True)
    hand_(D, None, None, [(-198, -502), (-204, -470), (-194, -446), (-172, -444), (-162, -470), (-166, -502)], SK, [([(-198, -474), (-196, -452), (-186, -446)], 6), ([(-186, -472), (-184, -450), (-178, -444)], 6), ([(-174, -474), (-172, -452), (-172, -446)], 6)])
    D._limb([(-116, -780), (-160, -720), (-176, -634)], [42, 44, 36], SM, folds=[([(-142, -776), (-178, -710), (-196, -640)], 18, 9), ([(-112, -740), (-146, -690), (-158, -636)], 18, 9), ([(-190, -690), (-160, -676), (-132, -690)], 14, 7)], seed=6, lo=.2); D._limb([(-210, -634), (-176, -620), (-140, -630)], [13, 15, 13], (('sky', .4),), ang=0, lo=.2, line=.8)
    # neck, white bun, hat pulled well down
    D.cloth([(-28, -876), (-40, -826), (-20, -808), (34, -808), (52, -830), (44, -876)], SK, lo=.10); D.cloth([(-62, -822), (-34, -846), (4, -834), (46, -848), (72, -826), (6, -802)], (('sky', .5),), dome=.6, seed=10, lo=.2, line=.8)
    HR = (('silver', .55), ('steel', .15)); D.cloth([(-48, -884), (-40, -906), (10, -914), (60, -900), (62, -876), (36, -852), (4, -846), (-30, -856)], HR, ang=0, bulge=.5, lo=.14, hi=.42, p=.8); D.cloth([(-26, -868), (-18, -892), (8, -900), (34, -890), (38, -864), (22, -842), (-6, -838), (-22, -848)], HR, ang=24, bulge=.7, lo=.12, hi=.44, p=.7, seed=4); D.lines([[(-20, -850), (-44, -832), (-52, -812)], [(34, -850), (54, -842), (58, -826)]], (1.6, 1.0, .4))
    straw(D, [(-196, -886), (-140, -928), (6, -952), (164, -936), (236, -896), (210, -864), (100, -852), (-40, -852), (-160, -860)], [(-70, -930), (-72, -976), (-46, -1012), (20, -1024), (90, -1008), (116, -968), (116, -924), (60, -912), (-26, -914)], seed=11)
    D.cloth([(-73, -934), (-73, -956), (-10, -942), (60, -942), (117, -954), (117, -926), (60, -912), (-26, -914)], (('blue', 1.0),), dome=.5, lo=.2, p=.75, seed=13, line=.8); D.cloth([(96, -934), (128, -920), (150, -888), (134, -880), (112, -902), (100, -912)], (('blue', 1.0),), lo=.2, p=.75, seed=15, line=.8)
    if net: carry(D, a=(150, -834), b=(352, -1040))
    if not net:
        D._limb([(196, -650), (214, -580), (204, -500)], [25, 24, 16], SK, lo=.2, ang=82); hand_(D, None, None, [(220, -502), (226, -470), (216, -446), (194, -444), (184, -470), (188, -502)], SK, [([(220, -474), (218, -452), (208, -446)], 6), ([(208, -472), (206, -450), (200, -444)], 6)])
        D._limb([(118, -784), (176, -722), (198, -634)], [42, 44, 36], SM, folds=[([(144, -780), (190, -712), (212, -640)], 18, 9), ([(116, -744), (158, -692), (176, -636)], 18, 9)], seed=14, lo=.2); D._limb([(162, -630), (198, -620), (232, -634)], [13, 15, 13], (('sky', .4),), ang=0, lo=.2, line=.8); return D
    # right arm: elbow out, the hand holds the handle on her shoulder
    D._limb([(112, -784), (178, -738), (206, -660)], [42, 42, 34], SM, folds=[([(140, -790), (192, -726), (222, -668)], 20, 9), ([(112, -752), (160, -704), (184, -652)], 16, 9)], seed=14, lo=.2); D._limb([(214, -650), (206, -722), (178, -794)], [23, 23, 15], SK, lo=.2); D._limb([(178, -668), (208, -650), (242, -664)], [13, 15, 13], (('sky', .4),), ang=0, lo=.2, line=.8)
    hand_(D, None, None, [(152, -796), (146, -826), (160, -846), (186, -846), (200, -826), (194, -796)], SK, [([(152, -836), (168, -828), (178, -836)], 7), ([(148, -822), (166, -814), (178, -822)], 7), ([(150, -808), (166, -800), (178, -808)], 7)]); return D


def carry(D, a=(120, -826), b=(330, -1020)):
    """A net carried over the shoulder: its handle, its hoop and the bag that hangs from it, in front of everything because it is nearest to us."""
    F = D.F; ax, ay, bx, by = *a, *b; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; S = F.shape(tube(D.P([(ax - ux * 30, ay - uy * 30), (bx, by)]), [8 * D.k, 9 * D.k])); t = S.tone(add=.1); F.wash(S, 'ochre', 1.0, tone=t); F.hatch(S, S.phi(math.degrees(math.atan2(uy, ux))), t, pitch=D.p * .8, lo=.2); F.contour(S, 1.0 * D.w, 2.4 * D.w)
    i0, a0 = F.ink.copy(), F.ab.copy(); c = (bx + ux * 96, by + uy * 60); bagP = spline([(c[0] - 104, c[1] - 6), (c[0] - 92, c[1] + 120), (c[0] - 40, c[1] + 300), (c[0] + 16, c[1] + 372), (c[0] + 44, c[1] + 330), (c[0] + 84, c[1] + 150), (c[0] + 104, c[1] + 4)]); S = Shape(F, np.array(D.P(bagP))); F.wash(S, 'linen', .5, pool=.8); many = []; ry = 34
    for i in range(15): q = math.pi * i / 14; x0 = c[0] - 104 * math.cos(q); many.append((spline(D.P([(x0, c[1] + ry * math.sin(q)), (c[0] + (x0 - c[0]) * .86 - 4, c[1] + 130), (c[0] + (x0 - c[0]) * .5 + 6, c[1] + 270), (c[0] + 16 + (x0 - c[0]) * .06, c[1] + 366)]), False), [1.3 * D.w, 1.0 * D.w, 1.2 * D.w]))
    for j in range(1, 17): v = j / 17; w_ = 104 * (1 - v ** 2.2) ** .8; yy = c[1] + 366 * v; xo = c[0] + 18 * v ** 2; many.append((spline(D.P([(xo - w_, yy), (xo - w_ * .6, yy + ry * (1 - v) * .8), (xo, yy + ry * (1 - v)), (xo + w_ * .6, yy + ry * (1 - v) * .8), (xo + w_, yy)]), False), [1.2 * D.w, .9 * D.w, 1.3 * D.w]))
    F.strokes(many, clip=S); F.contour(S, .9 * D.w, 1.8 * D.w); ring = [(c[0] + 106 * math.cos(q), c[1] + ry * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 50)]
    for col, w_ in ((INK, 5.4), (None, 2.6)): F.strokes([(np.array(D.P(ring))[:, :2], [w_ * D.w] * 3)], erase=col is None)
    R_ = F.shape(tube(D.P(ring[2:-2:4]), [5 * D.k] * 3), cover=False, body=False); F.wash(R_, 'blue', 1.3, pool=.2)
    if getattr(F, 'moon', False): m = np.clip(F.ink - i0, 0, 1); F.ink = i0 * (1 - m); F.ab = a0 * (1 - .95 * m[..., None])                      # at night a net is lighter than the sky


def child(F, x, y, h, flip=1, pitch=6.0, w=1.0, net=True):
    """h: from the heels to the crown. She stands on the toes of one foot and reaches as far as she can."""
    D = Draw(F, x, y, h, flip, pitch, w); SK = (('flesh', 1.0), ('blush', .35)); JU = (('linen', .45),); SH = (('ochre', .85), ('umber', .25)); HA = (('sienna', 1.05), ('umber', .5)); SHO = (('umber', .9), ('black', .3))
    # the leg she stands on: heel up, all her weight on the toes
    D._limb([(-36, -392), (-46, -230), (-40, -84)], [44, 38, 21], SK, folds=[([(-70, -236), (-46, -226), (-20, -238)], -10, 6), ([(-56, -210), (-58, -160), (-46, -110)], 12, 16)], lo=.2, ang=94); D._limb([(-42, -140), (-40, -90)], [25, 23], (('linen', .7),), lo=.22, ang=90, seed=5); D.cloth([(-64, -92), (-68, -60), (-74, -22), (-66, -2), (-22, -2), (-14, -22), (-18, -62), (-20, -94)], SHO, lo=.1); D.lines([[(-66, -34), (-44, -30), (-20, -34)]], (1.4, 2.4, 1.2))
    # the other one flies up behind her
    D._limb([(40, -392), (76, -262), (92, -216)], [43, 37, 34], SK, lo=.2, ang=100, seed=2); D._limb([(94, -226), (134, -190), (182, -176)], [33, 30, 19], SK, lo=.2, ang=20, seed=3); D._limb([(150, -184), (186, -174)], [24, 22], (('linen', .7),), lo=.22, ang=10, seed=6); D.cloth([(176, -206), (178, -148), (206, -136), (240, -152), (250, -186), (240, -220), (206, -222)], SHO, lo=.12); D.cloth([(222, -218), (224, -146), (244, -140), (258, -160), (262, -196), (246, -222)], (('umber', .4),), dome=.3, lo=.28)
    D.cloth([(-92, -520), (-98, -430), (-92, -350), (-50, -338), (-4, -350), (4, -396), (14, -352), (56, -326), (104, -352), (100, -440), (88, -520)], SH, folds=[([(-60, -510), (-62, -430), (-48, -346)], 26, 12), ([(50, -510), (62, -430), (62, -336)], 26, 12), ([(-90, -390), (-40, -396), (0, -420)], 18, 8), ([(98, -390), (50, -396), (6, -420)], 18, 8)], lo=.16, seed=8)
    # the striped jumper has slipped up on one side
    body_ = [(-70, -742), (-100, -700), (-112, -620), (-110, -540), (-116, -488), (-50, -470), (30, -478), (96, -506), (104, -580), (112, -660), (112, -730), (70, -762), (0, -770)]
    S, t = D.cloth(body_, JU, folds=[([(-84, -700), (-60, -600), (-84, -492)], 26, 13), ([(90, -720), (66, -610), (76, -510)], 30, 13), ([(20, -740), (0, -620), (-20, -480)], 24, 12), ([(104, -640), (40, -600), (-30, -590)], 22, 10)], lo=.26, hi=.45, seed=9, ang=95); yy = (S.Y - D.y) / D.k + .10 * (S.X - D.x) / D.k * D.f - S.z / F.k / D.k * .30; st = np.clip(1.5 - np.abs(((yy + 1000) % 46) - 23) / 9.5, 0, 1); F.wash(S, 'blue', .95, where=st, pool=.25, tone=t, shade=.4)
    # head: tipped back, a tousled bob
    D.cloth([(-26, -800), (-30, -752), (6, -738), (42, -752), (40, -800)], SK, lo=.12)
    H = [(-86, -880), (-94, -820), (-84, -772), (-58, -782), (-40, -760), (-14, -776), (10, -756), (34, -776), (62, -760), (80, -786), (100, -776), (104, -830), (98, -890), (70, -950), (10, -980), (-52, -950)]; S, t = D.cloth(H, HA, ang=4, bulge=.6, lo=.10, hi=.62, p=.8, seed=12); D.lines([[(14, -978), (-30, -900), (-44, -764)], [(14, -978), (24, -880), (10, -758)], [(14, -978), (70, -890), (66, -764)], [(14, -978), (-66, -900), (-84, -776)]], (.6, 2.8, .6), clip=S); D.lines([[(20, -976), (40, -1000), (66, -1004)], [(6, -978), (-6, -1002), (-28, -1006)], [(96, -800), (118, -786), (122, -768)], [(-90, -800), (-112, -792), (-118, -776)]], (2.0, 1.4, .4))
    # both arms up to the right, on a handle that is too long
    if net: carry(D, a=(100, -850), b=(330, -1190))
    D._limb([(-80, -716), (-40, -800), (52, -862)], [34, 31, 24], JU, folds=[([(-90, -740), (-50, -800), (30, -860)], 16, 8)], lo=.2, seed=15); D._limb([(44, -858), (84, -886), (112, -900)], [16, 15, 13], SK, lo=.2); D._limb([(86, -728), (150, -800), (160, -900)], [36, 33, 24], JU, folds=[([(110, -740), (160, -800), (172, -880)], 16, 8)], lo=.2, seed=16); D._limb([(160, -896), (156, -946), (150, -978)], [17, 15, 13], SK, lo=.2)
    for pt in ([(-80, -716), (-40, -800), (52, -862)], [(86, -728), (150, -800), (160, -900)]):
        S = F.shape(tube([p[:2] for p in D.P(pt)], [33 * D.k, 31 * D.k, 23 * D.k]), cover=False, body=False); v, u = S.axis([p[:2] for p in D.P(pt)]); F.wash(S, 'blue', .95, where=np.clip(1.5 - np.abs(((v / D.k) % 46) - 23) / 9.5, 0, 1), pool=.25)
    hand_(D, None, None, [(100, -884), (92, -912), (108, -930), (130, -924), (134, -900), (120, -884)], SK, [([(98, -914), (114, -906), (126, -912)], 6), ([(98, -902), (114, -894), (126, -900)], 6)]); hand_(D, None, None, [(138, -968), (132, -994), (146, -1012), (168, -1006), (172, -984), (160, -968)], SK, [([(136, -998), (152, -990), (166, -996)], 6), ([(138, -986), (154, -978), (166, -984)], 6)]); return D


if __name__ == "__main__":
    who = sys.argv[1] if len(sys.argv) > 1 else 'woman'; F = Fig(0, 0, 900, 900, k=1, ss=2, seed=3)
    if who == 'woman': woman(F, 380, 860, 780)
    else: child(F, 420, 870, 620)
    im = F.image(); bg = Image.new('RGBA', im.size, (243, 246, 246, 255)); bg.alpha_composite(im); bg.convert('RGB').save(f'{who}.jpg', quality=90)
