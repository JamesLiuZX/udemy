"""The six insects, cut into the parts that move. Run:  python insects.py [kind,kind] [s,m,l] [--sheet]
Units: 1000 is the length of the body (of the butterfly: its span; of the caddis: its house). Everything that crawls is seen from above and looks to the right; the butterfly looks up; mayfly and caddis are seen from the side.
Out: assets/bugs/<kind>-<level>.webp (coloured) and <kind>-<level>-ink.webp (the print before anybody coloured it), and one entry each in assets/bugs/bugs.json: where every part lies, and where its joint is."""
import json
import os
import sys
import time
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from graver import *  # noqa: E402,F403

OUT = Path(__file__).parent.parent / "assets" / "bugs"
LEVEL = dict(s=dict(k=0.27, ss=3, pitch=4.2, thin=0.9, thick=2.2, wash=0.6, l=0.8), m=dict(k=0.80, ss=2, pitch=6.4, thin=1.4, thick=4.4, wash=1.2, l=1.2), l=dict(k=1.5, ss=2, pitch=9.0, thin=2.0, thick=7.0, wash=1.7, l=1.8))


class Kit:
    """Collects the parts of one insect at one size."""
    def __init__(s, level, scale=1.0): s.q = LEVEL[level]; s.level = level; s.k = s.q["k"] * scale; s.parts = {}; s.seed = 1
    def part(s, name, box, joint=(0, 0), seed=None):
        s.seed += 1; F = Fig(*box, k=s.k, ss=s.q["ss"], seed=seed or s.seed); s.parts[name] = (F, joint); return F
    # the hand of the engraver, in the size of this plate
    def line(s, F, S, a=1.0, b=1.0, **o): F.contour(S, s.q["thin"] * a, s.q["thick"] * b, **o)
    def cut(s, F, S, phi, t, p=1.0, **o): F.hatch(S, phi, t, pitch=s.q["pitch"] * p, least=0.5 * s.q["l"], **o)
    def paint(s, F, S, pig, strength=0.8, **o):
        w = s.q["wash"]; o.setdefault("slip", (1.8 * w, -1.4 * w)); o.setdefault("rag", 1.5 * w); o.setdefault("edge", 8 * w); return F.wash(S, pig, strength, **o)
    def w(s, *a): return [x * s.q["l"] for x in a]


def limb(K, F, P, r, seg=(), t_add=0.0, wash=(("black", 1.25),), gleam=0.7, hi=0.8, lo=0.2, p=0.9, thin=1.0, thick=0.9):
    """A leg piece, an antenna, anything like a tube: hoops round it in the shade, a reserved light along its upper side."""
    S = F.shape(tube(P, r), pad=8); t = S.tone(dome=1.0, rim=0.45, add=t_add)
    for i, (pig, st) in enumerate(wash): K.paint(F, S, pig, st, light=gleam if i == 0 else gleam * 0.35, tone=t, shade=0.35)
    v, u = S.axis(P); K.cut(F, S, v, t, p, lo=lo, hi=hi, jitter=0.14); K.line(F, S, thin, thick); return S


def leg(K, name, fem, tib, tar, wf, wash, spines=True, lobes=None):
    """Three pieces of a leg, each lying to the right of its joint: thigh, shin, foot (with claws)."""
    m = wf * 1.6 + 26
    F = K.part(name + "-fem", (-m * .7, -m, fem + m * .7, m)); limb(K, F, [(0, 0), (fem * .5, -wf * .10), (fem, 0)], [wf * .46, wf * .98, wf * 1.0, wf * .60, wf * .42], wash=wash)
    F = K.part(name + "-tib", (-m * .7, -m, tib + m * .7, m))
    if spines and K.level != "s":
        R = np.random.default_rng(5)
        for i in range(9): x = tib * (.22 + .085 * i); sd = 1 if i % 2 else -1; F.stroke([(x, sd * wf * .3), (x + wf * .45, sd * wf * (.72 + .2 * R.random()))], K.w(1.8, 1.2, .5))
    limb(K, F, [(0, 0), (tib * .5, wf * .06), (tib, 0)], [wf * .30, wf * .34, wf * .40, wf * .50], wash=wash)
    if K.level != "xs":
        for sd in (-1, 1): F.stroke([(tib - wf * .1, sd * wf * .4), (tib + wf * .55, sd * wf * .75)], K.w(3.4, 2.2, .6))
    F = K.part(name + "-tar", (-m * .5, -m * .7, tar * 1.25, m * .7)); n = 4
    for sd in (-1, 1): F.stroke([(tar * .90, 0), (tar * 1.02, sd * wf * .34), (tar * 1.14, sd * wf * .20)], K.w(3.0, 2.2, .5))
    for i in reversed(range(n)): x = tar * (i + .5) / (n + .15); limb(K, F, [(x - tar * .115, 0), (x + tar * .115, 0)], [wf * .20, wf * (.34 - .03 * i), wf * (.36 - .03 * i)], wash=wash, lo=.3)
    return dict(fem=fem, tib=tib, tar=tar)


# ================================================================ the wrong total: a scarlet leaf beetle (after Lilioceris lilii)
def total(K):
    BLACK = (("black", 1.35), ("blue", .55)); rig = dict(size=1000, legs=[])
    for i, (nm, f, t, r, w) in enumerate([("a", 205, 180, 165, 34), ("b", 215, 200, 170, 34), ("c", 260, 250, 185, 37)]): d = leg(K, nm, f, t, r, w, BLACK); d["name"] = nm; rig["legs"].append(d)
    # what is under the wing cases: the soft back, with its rings. The right number is written here
    F = K.part("back", (-520, -230, 230, 230)); S = F.shape(spline([(200, -150), (60, -196), (-140, -200), (-330, -160), (-452, -70), (-480, 0), (-452, 70), (-330, 160), (-140, 200), (60, 196), (200, 150)])); t = S.tone(rim=.4)
    K.paint(F, S, "straw", .9, tone=t, shade=.5); K.cut(F, S, S.phi(0, .28), t, 1.1, lo=.42, hi=.5); K.line(F, S)
    for x in (-360, -262, -160, -58, 44): h = 200 * math.sqrt(max(.05, 1 - ((x + 140) / 352) ** 2)); F.stroke([(x, -h), (x - 22, -h * .5), (x - 30, 0), (x - 22, h * .5), (x, h)], K.w(1, 2.6, 1.2, 3, 1.4), clip=S)
    # head
    F = K.part("head", (-30, -160, 330, 160), (0, 0))
    for sd in (-1, 1): F.stroke([(180, sd * 26), (214, sd * 36), (232, sd * 8)], K.w(7, 6, 1.4))
    H = F.shape(spline([(-10, -78), (60, -106), (130, -78), (176, -34), (184, 0), (176, 34), (130, 78), (60, 106), (-10, 78)])); t = H.tone(rim=.5)
    K.paint(F, H, "black", 1.4, tone=t, shade=.4, keep=np.clip(1.30 - t * 5.6, 0, 1)); K.paint(F, H, "blue", .7, tone=t, light=.3); K.cut(F, H, H.phi(0, .5), t, .92, lo=.2, hi=.82); K.line(F, H)
    for sd in (-1, 1): E_ = F.shape(oval(66, sd * 92, 36, 28)); K.paint(F, E_, "black", 2.0); K.line(F, E_); F.stroke([(52, sd * 92 - 10), (66, sd * 92 - 15), (80, sd * 92 - 8)], K.w(.5, 3.6, .5), erase=True)
    # neck shield
    F = K.part("shield", (-40, -230, 260, 230), (0, 0)); P = F.shape(spline([(-8, -150), (66, -176), (150, -156), (200, -100), (212, 0), (200, 100), (150, 156), (66, 176), (-8, 150), (6, 0)])); t = P.tone(rim=.45)
    K.paint(F, P, "black", 1.35, tone=t, shade=.5, keep=np.clip(1.32 - t * 5.0, 0, 1)); K.paint(F, P, "blue", .8, tone=t, light=.25); K.cut(F, P, P.phi(0, .55), t, 1, lo=.17, hi=.84); K.line(F, P, 1, 1.1)
    # the two wing cases. One dome over both; the light lies on the upper one
    e = lambda sd: [(196, 0, 'c'), (208, sd * 60), (204, sd * 150), (150, sd * 214), (20, sd * 248), (-160, sd * 250), (-330, sd * 208), (-452, sd * 112), (-486, sd * 26), (-478, 0, 'c')]
    for nm, sd in (("case-up", -1), ("case-low", 1)):
        F = K.part(nm, (-520, -280 if sd < 0 else -30, 250, 30 if sd < 0 else 280), (188, sd * 40), seed=7); S = F.shape(spline(e(sd)))
        z = dome(S, oval(-140, 0, 352, 252, power=2.35)); z = z.max() * (1 - (1 - z / z.max()) ** 2.6)                       # flat on top: the number stands there
        t = S.tone(z=z * .95, rim=.35)
        gl = np.exp(-(((S.X + 185 + (S.Y + 150) * .9) / 175) ** 2 + ((S.Y + 186 + (S.X + 150) * .10) / 25) ** 2) ** 2) if sd < 0 else np.zeros_like(t)                                  # the gleam: bare paper
        K.paint(F, S, "red", .98, pool=.4, tone=t, shade=.3, keep=gl, bloom=.12); K.paint(F, S, "red", .55, where=np.clip(t * 1.7 + .02, 0, 1), pool=.5, bloom=.1, seed=3); K.paint(F, S, "deepred", .7, where=np.clip(t * 1.12 - .02, 0, 1), pool=.35, seed=5)
        u = S.Y / (252 * np.sqrt(np.clip(1 - ((S.X + 140) / 362) ** 2, .02, 1))) * 252; K.cut(F, S, u, t, 1.35, lo=.34, hi=.52, beads=(8 * K.q["l"], .52)); K.cut(F, S, S.phi(0, .35, z=z), t, 1.25, lo=.66, hi=.42, seed=3); K.line(F, S, 1.1, 1.25)
    F = K.part("scutellum", (90, -50, 220, 50), (0, 0)); S = F.shape(spline([(206, -36, 'c'), (206, 36, 'c'), (118, 0, 'c')])); K.paint(F, S, "black", 1.35); K.line(F, S, .8, .7)
    # the wing for flying: glass with a few veins
    F = K.part("wing", (-780, -40, 60, 330), (0, 0)); S = F.shape(spline([(0, 0), (-200, -18), (-480, 0), (-700, 70), (-742, 150), (-640, 230), (-430, 262), (-200, 200), (-60, 90)]), body=False); K.paint(F, S, "ochre", .30, pool=.8, bloom=.4); K.line(F, S, .8, .5)
    F.strokes([(spline(p, False), K.w(3.4, 2, .8)) for p in ([(0, 6), (-220, 14), (-520, 40), (-690, 90)], [(-10, 14), (-220, 60), (-470, 120), (-640, 170)], [(-14, 20), (-190, 100), (-380, 190), (-470, 240)], [(-250, 20), (-300, 70), (-420, 108)], [(-470, 34), (-520, 80), (-600, 160)])], clip=S)
    rig.update(coxa=[[232, 118], [92, 150], [-40, 128]], rest=[[560, 318], [70, 452], [-470, 372]], head=[388, 0], shield=[188, 0], feelers=[[398 + 160, 58]])
    return rig

# ================================================================ yesterday's "today": a mayfly (after Ephemera danica). Its wing is the calendar of February 2027: four rows of seven, and Sunday the 28th is red
def today(K):
    big = K.level != "xs"; WARM = (("umber", .9), ("ochre", .5)); rig = dict(size=1000, legs=[])
    wing_out = [(8, 0), (70, -260), (92, -560), (70, -840), (18, -985, 'c'), (-120, -930), (-270, -790), (-385, -610), (-430, -470), (-300, -300), (-130, -130), (-14, -12)]
    F = K.part("wing", (-470, -1030, 130, 40), (0, 0)); S = F.shape(spline(wing_out), body=False); ang = np.degrees(np.arctan2(S.X, -S.Y)); a0, a1 = -43.0, 6.5; c = np.clip((ang - a0) / (a1 - a0), 0, 1); r = np.hypot(S.X, S.Y)
    margin = lambda a: np.interp(a, [-43, -34, -24, -14, -5, 1, 5, 7], [560, 700, 810, 900, 965, 985, 850, 640])
    q = r / margin(ang); rows = [.30, .44, .595, .775, .985]; P = lambda a, rr: (math.sin(math.radians(a)) * rr * float(margin(a)), -math.cos(math.radians(a)) * rr * float(margin(a)))
    K.paint(F, S, "ochre", .26, pool=1.0, bloom=.5); K.paint(F, S, "steel", .30, where=np.clip(q * 1.1 - .28, 0, 1), pool=.4, seed=4)
    cell = lambda col, row: np.array([P(a0 + (a1 - a0) * (col + u) / 7, rows[3 - row] + (rows[4 - row] - rows[3 - row]) * v) for u, v in ((0, 0), (.5, .02), (1, 0), (1, 1), (.5, 1.02), (0, 1))])
    red = F.shape(cell(6, 3), cover=False, body=False); K.paint(F, red, "red", 1.6, pool=.3, slip=(1, -.6))
    cols = [spline([(0, 0), P(a0 + (a1 - a0) * i / 7 * .8 + (a1 - a0) * .1, .16), P(a0 + (a1 - a0) * i / 7, .5), P(a0 + (a1 - a0) * i / 7, .99)], False) for i in range(8)]; F.strokes([(c_, K.w(5.2 if i in (0, 7) else 3.6, 2.4, 1.3)) for i, c_ in enumerate(cols)], clip=S)
    R = np.random.default_rng(3); F.strokes([([P(a0 + (a1 - a0) * (i + u) / 7, rr + (R.random() - .5) * .012 + .010 * math.sin(math.pi * u)) for u in np.linspace(0, 1, 5)], K.w(1.5, 1.0, 1.5)) for rr in rows for i in range(7)], clip=S)
    if big:
        if K.level == "m": pass
        for d in range(28): col, row = d % 7, d // 7; x, y = P(a0 + (a1 - a0) * (col + .5) / 7, (rows[3 - row] + rows[4 - row]) / 2); F.type(str(d + 1), FONT, [66, 58, 46, 34][row], (x, y), rot=(a0 + (a1 - a0) * (col + .5) / 7) * .55, erase=d == 27)
        for x, y, w_ in ((-40, -560, 26), (-150, -640, 20), (20, -700, 18), (-250, -520, 16)): pass
    K.line(F, S, .9, .8); F.stroke([(4, 0), (56, -270), (76, -560), (60, -830), (16, -975)], K.w(5.5, 3.6, 2.2, 1.4))
    F = K.part("hindwing", (-330, -330, 30, 40), (0, 0)); S = F.shape(spline([(0, 0), (-60, -170), (-170, -285), (-275, -270), (-300, -170), (-180, -40)]), body=False); K.paint(F, S, "ochre", .3, pool=.9); F.strokes([(spline([(0, 0), (-90 - i * 14, -150 + i * 26), (-180 - i * 26, -268 + i * 46)], False), K.w(3, 1.6, .9)) for i in range(5)], clip=S); K.line(F, S, .8, .6)
    # the long front legs are held out in front like feelers
    rig["legs"] = [dict(leg(K, "a", 210, 250, 250, 20, WARM, False), name="a"), dict(leg(K, "b", 170, 160, 110, 19, WARM, False), name="b"), dict(leg(K, "c", 190, 180, 110, 19, WARM, False), name="c")]
    F = K.part("body", (-620, -270, 470, 90), (0, 0)); top = [(300, -112), (236, -186), (120, -198), (20, -140), (-150, -112), (-350, -138), (-510, -206), (-572, -246)]; bot = [(-566, -204), (-390, -74), (-190, -14), (0, 14), (130, 40), (240, 22), (300, -22)]
    A = F.shape(spline([(60, -150), *top[3:], *bot[:4], (60, 26)])); t = A.tone(rim=.4); ax = [(60, -60), (-160, -62), (-360, -104), (-540, -214)]; v, u = A.axis(ax); K.paint(F, A, "straw", .85, tone=t, shade=.5, light=.5); K.paint(F, A, "umber", .75, where=np.clip(1.05 - np.abs((v % 62) - 40) / 24 - np.clip(-(u + 8) / 26, 0, 2), 0, 1)); K.cut(F, A, v, t, .85, lo=.28, hi=.66)
    F.strokes([([(x + 5, y - 200), (x, y), (x + 4, y + 200)], K.w(1.6, 2.2, 1.6)) for x, y in ((-2, -60), (-62, -58), (-124, -60), (-186, -66), (-248, -76), (-310, -92), (-370, -114), (-428, -142), (-486, -178))], clip=A); K.line(F, A, .9, .9)
    T = F.shape(spline([(300, -112), (236, -186), (120, -200), (20, -146), (0, -60), (20, 22), (130, 42), (240, 22), (300, -22), (318, -68)])); t = T.tone(rim=.4); K.paint(F, T, "ochre", 1.0, tone=t, shade=.6, light=.6); K.paint(F, T, "umber", .8, where=np.clip(t * 1.5, 0, 1)); K.cut(F, T, T.phi(18, .5), t, .9, lo=.2, hi=.72); K.line(F, T, 1, 1)
    F.strokes([(spline([(150, -190), (130, -110), (150, -30), (140, 36)], False), K.w(1, 2.4, 1)), (spline([(236, -184), (214, -100), (236, 14)], False), K.w(1, 2, 1))], clip=T)
    H = F.shape(spline([(300, -100), (350, -118), (398, -92), (412, -52), (392, -16), (344, -6), (300, -30)])); t = H.tone(rim=.4); K.paint(F, H, "ochre", .9, tone=t, light=.4); K.cut(F, H, H.phi(0, .4), t, .85); K.line(F, H)
    E_ = F.shape(oval(362, -76, 42, 38)); K.paint(F, E_, "black", 1.7); K.line(F, E_); F.stroke([(342, -92), (354, -100), (368, -98)], K.w(.5, 3.4, .5), erase=True)
    rig.update(coxa=[[262, 10], [150, 30], [60, 18]], rest=[[640, 150], [330, 250], [-60, 250]], knee=[-1, -1, 1], wing=[128, -176], hindwing=[70, -160], tails=[[-566, -226], 3, 1250], feelers=[[404, -88]], ground=250); return rig


# ================================================================ the promise that nobody made: a swallowtail (after Papilio machaon). The underside of its wings is bare paper
def promise(K):
    rig = dict(size=1000, legs=[]); big = K.level != "xs"
    fore = [(-6, 14, 'c'), (-60, -60), (-190, -190), (-330, -290), (-440, -345), (-478, -338), (-486, -300), (-462, -210), (-430, -110), (-404, -10), (-380, 60), (-340, 84), (-200, 70), (-70, 48)]
    hind = [(-4, 30, 'c'), (-90, 26), (-230, 60), (-318, 110), (-350, 170), (-352, 230), (-328, 252), (-330, 300), (-298, 318), (-290, 360), (-262, 372), (-262, 430), (-270, 486), (-248, 502), (-226, 470), (-222, 408), (-206, 380), (-172, 388), (-140, 366), (-104, 372), (-72, 330), (-48, 230), (-22, 120)]
    root = np.array([-10, 16.]); vf = [(-440, -345), (-486, -290), (-468, -222), (-450, -160), (-432, -100), (-416, -40), (-396, 22), (-356, 78)]; cell_f = [(-60, -40), (-250, -178), (-272, -110), (-250, -52), (-90, 22)]
    vh = [(-318, 110), (-352, 206), (-329, 276), (-290, 340), (-256, 480), (-172, 388), (-104, 372)]; cell_h = [(-60, 44), (-190, 96), (-204, 150), (-168, 196), (-70, 130)]
    def wing(F, S, veins, cell, tag):
        def frac(P):                                                              # 0 at the root, 1 at the margin
            return np.clip(1 - S.dd / F.ss / F.k0 / 1000, 0, 1)
        edge = S.dd / F.ss / F.k0                                                  # units from the margin
        rt = np.hypot(S.X - root[0], S.Y - root[1]); dv = np.full(S.X.shape, 1e9, np.float32); hubs = []
        cx, cy = np.mean(cell, 0)
        for v in veins:
            v = np.array(v, float); j = min(range(1, len(cell) - 1), key=lambda i: np.hypot(*(np.array(cell[i]) - v))); a = np.array(cell[j], float); hubs.append((a, v))
            d = v - a; u_ = np.clip(((S.X - a[0]) * d[0] + (S.Y - a[1]) * d[1]) / (d @ d), 0, 1); dv = np.minimum(dv, np.hypot(S.X - a[0] - u_ * d[0], S.Y - a[1] - u_ * d[1]))
        return edge, rt, dv, hubs
    # upper side, left: fore wing
    F = K.part("fore", (-520, -380, 40, 120), (-10, 16), seed=21); S = F.shape(spline(fore)); edge, rt, dv, hubs = wing(F, S, vf, cell_f, "f"); C = Shape(F, spline(cell_f)); inC = np.zeros(F.full, np.float32); inC[C.win] = C.m; inC = inC[S.win]
    outer = S.X * .93 + S.Y * .10                                                 # runs across the wing towards the outer edge
    eo = np.interp(S.Y, [-345, -290, -222, -160, -100, -40, 22, 84], [-478, -486, -468, -450, -432, -416, -396, -340]); eo = S.X - eo                       # units from the outer edge
    K.paint(F, S, "yellow", .95, pool=.45, bloom=.2); K.paint(F, S, "orange", .28, where=np.clip(1.0 - rt / 330, 0, 1), seed=5)
    lun = np.exp(-(((eo - 40) / 17) ** 4)) * (dv > 9); band = np.clip(1.6 - np.abs(eo - 46) / 40, 0, 1); dark = np.maximum.reduce([np.clip((96 - eo) / 12, 0, 1) * (1 - lun), np.clip((10.5 - dv) / 5, 0, 1) * (rt > 120), np.clip((150 - rt - .25 * (S.X + 60)) / 26, 0, 1), np.clip((17 - np.abs((S.X * .82 + S.Y * .57) + 178)) / 6, 0, 1) * inC, np.clip((15 - np.abs((S.X * .82 + S.Y * .57) + 262)) / 6, 0, 1) * inC, np.clip((22 - edge) / 7, 0, 1) * (S.Y < -40) * (eo > 60)])
    lune(K, F, S, dark, hubs, cell_f)
    # hind wing with its blue band, its tail and the red seal
    F = K.part("hind", (-390, -10, 40, 530), (-8, 34), seed=22); S = F.shape(spline(hind)); edge, rt, dv, hubs = wing(F, S, vh, cell_h, "h"); inC = np.zeros_like(S.m)
    tail = np.clip((S.Y - 392) / 14, 0, 1) * (S.X < -200); seal = np.hypot(S.X + 88, S.Y - 306); blue = np.clip(1.5 - np.abs(edge - 74) / 26, 0, 1) * (dv > 8) * (S.Y > 110) * (seal > 52)
    K.paint(F, S, "yellow", .95, pool=.45, bloom=.2, keep=blue)
    lun = np.exp(-(((edge - 24) / 10) ** 4)) * (dv > 11) * (S.Y < 392) * (S.Y > 96); dark = np.maximum.reduce([np.clip((112 - edge) / 10, 0, 1) * (1 - lun) * np.clip((S.Y - 74 + (S.X + 300) * .2) / 20, 0, 1) * np.clip((S.X * -1 - 40) / 10, 0, 1), np.clip((9 - dv) / 5, 0, 1), tail, np.clip((-S.X * 1.0 - 0) / 1, 0, 1) * np.clip((42 + S.X) / 14, 0, 1)])
    dark = dark * np.clip((seal - 44) / 8, 0, 1); K.paint(F, S, "blue", 1.0, where=blue, pool=.4, seed=9); lune(K, F, S, np.clip(dark - .92 * (blue > .5), 0, 1), hubs, cell_h, soft=blue)
    sl = F.shape(oval(-88, 306, 42, 40), cover=True); K.paint(F, sl, "red", 1.25, pool=.5); K.line(F, sl, .8, .9); F.stroke([(-108, 288), (-94, 280), (-78, 284)], K.w(.5, 3, .5), erase=True)
    for sd in (0,): F.stroke([(-126, 330), (-90, 352), (-54, 330)], K.w(1, 3.4, 1), clip=S)
    # the underside: nothing on it
    for nm, out, box, jt, vs, ce in (("fore-under", fore, (-520, -380, 40, 120), (-10, 16), vf, cell_f), ("hind-under", hind, (-390, -10, 40, 530), (-8, 34), vh, cell_h)):
        F = K.part(nm, box, jt, seed=23); S = F.shape(spline(out)); K.paint(F, S, "linen", .35, pool=1.2); F.strokes([(np.linspace(a, v, 12), K.w(1.5, 1.0, .5)) for a, v in wing(F, S, vs, ce, "")[3]] + [(spline(ce), K.w(1.4, 1.2, 1.4))], clip=S); K.line(F, S, .9, .8)
    F = K.part("body", (-70, -130, 70, 330), (0, 0)); ab = F.shape(spline([(-26, 40), (-34, 110), (-28, 200), (-12, 272), (0, 288), (12, 272), (28, 200), (34, 110), (26, 40)])); t = ab.tone(rim=.4); K.paint(F, ab, "yellow", .8, tone=t); K.paint(F, ab, "black", 1.3, where=np.clip(1.25 - np.abs(ab.X) / 17, 0, 1), pool=.2); K.cut(F, ab, ab.phi(90, .5), t, .8, lo=.18, hi=.7); K.line(F, ab)
    th = F.shape(spline([(-34, -40), (-40, 0), (-32, 46), (0, 62), (32, 46), (40, 0), (34, -40), (0, -62)])); t = th.tone(rim=.4); K.paint(F, th, "black", 1.1, tone=t, light=.4); K.paint(F, th, "yellow", .5, where=np.clip(np.abs(th.X) / 34, 0, 1)); F.fur(th, math.pi / 2, t * .6 + .5, cell=7 if big else 5, length=20 if big else 8, w=1.9 * K.q["l"])
    hd = F.shape(oval(0, -72, 24, 20)); K.paint(F, hd, "black", 1.3); K.line(F, hd)
    for sd in (-1, 1): e = F.shape(oval(sd * 22, -76, 11, 13)); K.paint(F, e, "black", 2); K.line(F, e, .8, .8)
    rig.update(root=[[-10, 16], [-8, 34]], feelers=[[8, -86]]); return rig


def lune(K, F, S, dark, hubs, cell, soft=None):
    """The black of a wing: not a surface but many lines, close together, that run with the veins; a wash of black over it."""
    R = np.hypot(S.X + 10, S.Y - 16); ang = np.arctan2(S.Y - 16, S.X + 10); K.paint(F, S, "black", 1.15, where=dark, pool=.25, bloom=.12, seed=31, crisp=.12); K.cut(F, S, (ang * 330).astype(np.float32), dark * .95, 1.0, lo=.25, hi=.80, jitter=.12, drop=.5)
    K.cut(F, S, R, dark * .55 * (dark > .5), 1.3, lo=.3, hi=.5, seed=5)
    F.strokes([(np.linspace(a, v, 12), K.w(2.6, 2.2, 1.6)) for a, v in hubs] + [(np.r_[spline(cell), spline(cell)[:1]], K.w(2.2, 2.2, 2.2))], clip=S)
    lt = (1 - np.clip(dark * 1.5, 0, 1)); K.cut(F, S, (ang * 330).astype(np.float32), lt * np.clip(.62 - R / 620, 0, .5) , 1.5, lo=.10, hi=.5, seed=8, beads=(7 * K.q["l"], .5)); K.line(F, S, 1, 1.15)


FONT = str(Path(__file__).parent.parent / "assets/fonts/bodoni-bold.woff2")      # Libre Bodoni Bold, SIL OFL (npm: @fontsource/libre-bodoni)


# ================================================================ the job for somebody who never said yes: a caddis worm, in a house made of somebody's name (after Limnephilus)
def yes(K):
    rig = dict(size=1000, legs=[]); big = K.level != "xs"; BR = (("umber", 1.2), ("sienna", .5)); R = np.random.default_rng(8)
    for nm, f, t, r, w in (("a", 130, 105, 70, 27), ("b", 190, 170, 95, 27), ("c", 215, 205, 105, 27)): rig["legs"].append(dict(leg(K, nm, f, t, r, w, BR, big), name=nm))
    F = K.part("larva", (-420, -170, 230, 150), (0, 0))
    for i, (x, h, pig) in enumerate(((-330, 104, "straw"), (-240, 108, "straw"), (-150, 104, "ochre"), (-66, 96, "sienna"))):
        S = F.shape(oval(x, 0, 66, h, power=2.5)); t = S.tone(rim=.4); K.paint(F, S, pig, .95, tone=t, shade=.5, light=.5); K.cut(F, S, S.phi(0, .6), t, .9, lo=.22, hi=.7); K.line(F, S)
        if i > 1: K.paint(F, S, "umber", .9, where=np.clip(.95 - np.abs(S.Y + h * .5) / 34, 0, 1))
    H = F.shape(spline([(-20, -76), (50, -102), (128, -78), (172, -20), (166, 34), (110, 74), (30, 82), (-20, 60)])); t = H.tone(rim=.45); K.paint(F, H, "sienna", 1.0, tone=t, shade=.4, keep=np.clip(1.35 - t * 4.4, 0, 1)); K.paint(F, H, "umber", 1.0, where=np.clip(1.2 - np.abs(np.hypot(H.X - 20, H.Y + 4) - 84) / 18, 0, 1)); K.cut(F, H, H.phi(0, .55), t, .9, lo=.2, hi=.76); K.line(F, H)
    E_ = F.shape(oval(96, -32, 17, 19)); K.paint(F, E_, "black", 2); K.line(F, E_, .8, .8); F.stroke([(164, 22), (196, 34), (190, 58)], K.w(6, 5, 1)); F.stroke([(158, 46), (178, 66), (164, 80)], K.w(5, 4, 1))
    # the house: scraps of print, a blade of grass, two stones; the front is open
    hw = lambda x: np.interp(x, [-1000, -760, -400, -60, 0], [104, 128, 148, 158, 160]); cy = lambda x: 26 * ((x + 480) / 520) ** 2 - 12
    F = K.part("mouth", (-90, -200, 60, 200), (0, 0)); S = F.shape(oval(-10, cy(0), 34, 154)); K.paint(F, S, "umber", 1.4); K.cut(F, S, S.phi(90), np.full(S.m.shape, .8, np.float32), .8, hi=.75); K.line(F, S)
    F = K.part("case", (-1090, -240, 80, 240), (0, 0)); xs = np.linspace(-1000, 6, 30); T = F.shape(np.r_[np.c_[xs, cy(xs) - hw(xs) * .93], np.c_[xs[::-1], cy(xs[::-1]) + hw(xs[::-1]) * .93]]); K.paint(F, T, "umber", 1.3); K.cut(F, T, T.phi(0), np.full(T.m.shape, .7, np.float32), .8, hi=.7)
    def scrap(cx, cyy, w, h, rot, pig=None, letter=None, lsize=300, tear=10, st=.5, seed=0):
        q = np.random.default_rng(50 + seed); n = 7; side = lambda a, b: [(a[0] + (b[0] - a[0]) * u + q.normal(0, tear * .45), a[1] + (b[1] - a[1]) * u + q.normal(0, tear * .45)) for u in np.linspace(0, 1, n)[:-1]]; c_ = [(-w / 2, -h / 2), (w / 2, -h / 2 + q.normal(0, tear)), (w / 2 + q.normal(0, tear), h / 2), (-w / 2, h / 2 + q.normal(0, tear))]; r = math.radians(rot)
        P = np.array(sum((side(c_[i], c_[(i + 1) % 4]) for i in range(4)), [])); P = np.c_[cx + P[:, 0] * math.cos(r) - P[:, 1] * math.sin(r), cyy + P[:, 0] * math.sin(r) + P[:, 1] * math.cos(r)]
        sh = F.shape(P + np.array([-13, 9]), cover=False, body=False); K.cut(F, sh, sh.phi(35), np.full(sh.m.shape, .75, np.float32), .62, hi=.72, jitter=.02)      # its shadow on the scrap below
        S = F.shape(P); v = (S.Y - cy(S.X)) / hw(S.X); t = np.clip(.05 + .95 * np.clip(v + .12, 0, 1.2) ** 1.7 + .55 * np.clip(-v - .82, 0, 1), 0, 1).astype(np.float32)
        if pig: K.paint(F, S, pig, st, tone=t, shade=.6, pool=.7)
        K.paint(F, S, "steel", .42, where=np.clip(t * 1.5, 0, 1), pool=.3, seed=seed)
        if letter: F.type(letter, FONT, lsize, (cx, cyy), rot=rot, clip=S)
        K.cut(F, S, S.phi(0) - np.abs(v) ** 2.4 * 20, t, 1.15, lo=.30, hi=.52, seed=seed); K.line(F, S, .9, .85, seed=seed); return S
    for i, (x, y, w, h, r, pig, st) in enumerate(((-960, 52, 130, 120, 14, "linen", .8), (-930, -44, 150, 120, -8, "sap", .8), (-700, -112, 190, 90, 6, "linen", .9), (-690, 118, 210, 86, -5, "ochre", .5), (-430, -130, 200, 84, -4, "sky", .7), (-410, 128, 230, 96, 5, "linen", .9), (-150, -128, 200, 90, 7, "ochre", .45), (-150, 132, 190, 92, -8, "sky", .6), (-560, 0, 120, 240, 4, "linen", .4), (-300, 0, 120, 260, -5, "linen", .4))): scrap(x, cy(x) + y, w, h, r, pig, tear=12, st=st, seed=i)
    if big:
        for x, y, tx, r in ((-690, 112, "Bram", -6), (-420, 126, "15 May", 5), (-150, -124, "helpers", 7), (-430, -128, "Marlow", -4)): F.type(tx, FONT.replace("-bold", ""), 62, (x, cy(x) + y), rot=r)
    for i, (x, l, w, h, r, sz) in enumerate(((-806, "K", 270, 214, -5, 268), (-556, "o", 214, 206, 6, 296), (-344, "f", 196, 236, -4, 290), (-120, "i", 176, 232, 5, 290))): scrap(x, cy(x) - 2, w, h, r, None, l, sz, tear=9, seed=20 + i)
    g = F.shape(tube([(-1040, 118), (-800, 150), (-560, 168), (-330, 150)], [5, 13, 13, 3])); K.paint(F, g, "leaf", 1.2); K.line(F, g, .8, .7); st_ = F.shape(oval(-24, 122, 34, 26, rot=12)); t = st_.tone(); K.paint(F, st_, "red", 1.1, tone=t); K.line(F, st_); st_ = F.shape(oval(-890, -110, 40, 26, rot=-14)); t = st_.tone(); K.paint(F, st_, "steel", .9, tone=t); K.cut(F, st_, st_.phi(90, .4), t, .8); K.line(F, st_)
    rig.update(coxa=[[-60, 78], [-120, 90], [-190, 92]], rest=[[190, 236], [290, 236], [60, 236]], knee=[-1, -1, -1], ground=236, slide=-300); return rig


# ================================================================ the page that is missing: a silverfish (after Lepisma saccharinum). It eats paper
def page(K):
    rig = dict(size=1000, legs=[]); W_ = (("steel", 1.0), ("umber", .3))
    for nm, f, t, r, w in (("a", 95, 80, 60, 24), ("b", 105, 95, 65, 24), ("c", 120, 110, 75, 26)): rig["legs"].append(dict(leg(K, nm, f, t, r, w, W_, False), name=nm))
    F = K.part("head", (-50, -130, 130, 130), (0, 0))
    for sd in (-1, 1): F.stroke([(66, sd * 40), (98, sd * 62), (120, sd * 58)], K.w(4.4, 3, 1))
    H = F.shape(spline([(-30, -92), (24, -96), (70, -64), (88, 0), (70, 64), (24, 96), (-30, 92), (-16, 0)])); t = H.tone(rim=.45); K.paint(F, H, "steel", .85, tone=t, shade=.8, keep=np.clip(1.5 - t * 4.6, 0, 1)); K.cut(F, H, H.phi(90, .25), t, .85, lo=.2, hi=.62); K.line(F, H)
    for sd in (-1, 1): e = F.shape(oval(26, sd * 78, 19, 15)); K.paint(F, e, "red", 1.6); K.line(F, e, .9, .9)
    seg = [("t1", 128, 118), ("t2", 144, 118), ("t3", 146, 116)] + [(f"a{i + 1}", 138 - i * 9.4 - max(0, i - 6) * 3, 92 - i * 2.2) for i in range(10)]; spine = []; x = -10
    for i, (nm, h, l) in enumerate(seg):
        F = K.part(nm, (-l * .95, -h - 22, l * .85, h + 22), (0, 0), seed=40 + i); S = F.shape(spline([(l * .50, -h * .80), (l * .58, 0), (l * .50, h * .80), (l * .16, h * .985), (-l * .52, h * 1.0), (-l * .70, h * .82), (-l * .60, 0), (-l * .70, -h * .82), (-l * .52, -h * 1.0), (l * .16, -h * .985)])); z = np.sqrt(np.clip(1 - (S.Y / h) ** 2, .01, 1)) * h * F.k * .85; t = S.tone(z=z, rim=.45, rimw=.2)
        front = np.clip((S.X - l * .18) / (l * .36), 0, 1); t = np.clip(t + front * .42, 0, 1); K.paint(F, S, "steel", .80, tone=t, shade=1.0, pool=.25, keep=np.clip(1.32 - np.abs(S.Y / h + .46) / .26 - front * 1.2, 0, 1)); K.paint(F, S, "violet", .22, where=np.clip(S.Y / h * 1.4 + .3, 0, 1)); K.cut(F, S, S.phi(90), t, .95, lo=.16, hi=.62, beads=(13 * K.q["l"], .45)); K.line(F, S, 1, .9)
        if i > 2:
            for sd in (-1, 1): F.stroke([(-l * .48, sd * h * .95), (-l * .80, sd * (h + 16))], K.w(2.6, .6))
        spine.append([round(x - l * .5, 1), nm]); x -= l * (.90 if i < 3 else .70)
    rig.update(coxa=[[-62, 96], [-160, 108], [-262, 108]], rest=[[70, 196], [-160, 232], [-380, 222]], spine=spine, tails=[[round(x + 6), 0], 3, 430], feelers=[[52, 44]], head=[0, 0]); return rig


# ================================================================ the number that was already wrong in the paper: a leaf insect (after Phyllium). It looks exactly like the leaf that it sits on
def chairs(K):
    rig = dict(size=1000, legs=[]); big = K.level != "xs"
    def green(F, S, t, v=0): K.paint(F, S, "sap", 1.0, tone=t, shade=.5, bloom=.35, pool=.5); K.paint(F, S, "green", .62, where=np.clip(t * 1.5 + .30 * noise(S.m.shape, F.u(60 * K.q["wash"]), 77 + v), 0, 1), pool=.3, seed=2 + v)
    def blade(name, l, up, dn, f=1.0):
        """A leg piece that is a small leaf: a stalk with a toothed lobe above and below."""
        F = K.part(name, (-30, -up - 30, l + 34, dn + 30), (0, 0), seed=60 + len(K.parts)); n = 7; U = [(l * (.10 + .80 * u), -up * math.sin(math.pi * min(1, u * 1.02) ** .8) * (1 if i % 2 else .90) - 8) for i, u in enumerate(np.linspace(0, 1, n))]; D = [(l * (.12 + .78 * u), dn * math.sin(math.pi * u ** 1.2) * (1 if i % 2 else .9) + 8) for i, u in enumerate(np.linspace(1, 0, n))]
        S = F.shape(spline([(0, -9), *U, (l, -8), (l + 5, 0), (l, 9), *D, (0, 9)], n=8)); v = np.abs(S.Y) / np.where(S.Y < 0, max(up, 12), max(dn, 12)); t = np.clip(.10 + .55 * np.clip(S.Y / max(dn, 12), 0, 1) + .20 * np.clip(-S.Y / max(up, 12) - .5, 0, 1) + .35 * np.exp(-(S.Y / 7) ** 2), 0, 1).astype(np.float32); green(F, S, t, len(K.parts))
        K.cut(F, S, (S.X - np.abs(S.Y) * .55).astype(np.float32), t, 1.25, lo=.12, hi=.42); F.stroke([(0, 0), (l * .5, -2), (l, 0)], K.w(3.4, 3, 2)); K.line(F, S, 1, 1); return l
    G = (("leaf", 1.1),)
    for nm, f, t, r, (u1, d1, u2, d2) in (("a", 190, 130, 80, (66, 34, 30, 26)), ("b", 200, 150, 80, (30, 22, 14, 10)), ("c", 250, 190, 90, (34, 22, 14, 10))):
        blade(nm + "-fem", f, u1, d1); blade(nm + "-tib", t, u2, d2); F = K.part(nm + "-tar", (-24, -36, r * 1.3, 36), (0, 0)); F.stroke([(r * .9, 0), (r * 1.05, 10), (r * 1.14, 5)], K.w(3, 2, .6)); F.stroke([(r * .9, 0), (r * 1.05, -10), (r * 1.14, -5)], K.w(3, 2, .6)); limb(K, F, [(0, 0), (r * .5, 2), (r * .95, 0)], [6, 8, 6], wash=G, lo=.35); rig["legs"].append(dict(name=nm, fem=f, tib=t, tar=r))
    F = K.part("body", (-640, -300, 500, 300), (0, 0), seed=61); half = lambda x: np.interp(x, [-600, -560, -500, -400, -260, -120, 0, 90, 150], [4, 60, 142, 232, 268, 236, 168, 92, 48]); xs = np.linspace(150, -600, 26); wav = lambda x, q: 1 + .028 * np.sin(x / 19 + q)
    A = F.shape(spline([*zip(xs, -half(xs) * wav(xs, 0)), *zip(xs[::-1], half(xs[::-1]) * wav(xs[::-1], 2))], n=4)); an = np.abs(A.Y); s_ = (A.X + an * .62) / 92.0; fr = s_ - np.floor(s_); bul = np.sin(np.pi * fr) ** .8                  # s_: from which side vein a place grows
    slope = np.cos(np.pi * fr) * np.where(A.Y < 0, 1, -.35); t = np.clip(.20 - slope * .30 + .30 * np.clip(A.Y / 230, 0, 1) + .22 * np.exp(-(an / 9) ** 2) + .25 * np.clip(1 - A.d / F.k0 / 26, 0, 1) * (A.Y > 0), 0, 1).astype(np.float32); green(F, A, t)
    K.paint(F, A, "yellow", .45, where=np.clip(1.15 - np.minimum(an / 13, np.minimum(fr, 1 - fr) * 92 / 13), 0, 1), pool=.1, seed=8); K.cut(F, A, (A.X + an * .62).astype(np.float32), t, 1.0, lo=.16, hi=.50, jitter=.14, drop=.4); K.cut(F, A, A.phi(90), t, 1.3, lo=.52, hi=.36, seed=4)
    veins = [([(x0 - y * .62 - .0004 * y * y, y * sd) for y in np.linspace(0, 262, 14)], K.w(3.0, 2.0, .9)) for x0 in np.arange(-520, 170, 92) for sd in (-1, 1)]; F.strokes(veins, clip=A); F.stroke([(150, 0), (-200, 0), (-590, 0)], K.w(6.5, 4.6, 1.6), clip=A)
    bite = F.shape(spline([(-452, 268), (-420, 206), (-372, 196), (-350, 224), (-330, 262), (-380, 300)]), cover=True, body=False); F.body[bite.win] *= 1 - bite.m; rim = np.clip(1 - np.abs(bite.d) / 5, 0, 1)
    k_ = F.k0; q_ = np.zeros(F.full, np.float32); q_[A.win] = A.m; rim = np.exp(-((np.clip(-bite.d / k_, 0, 40) - 6) / 7) ** 2) * q_[bite.win]; F.ab[bite.win] *= 1 - rim[..., None] * .8; F.ab[bite.win] += rim[..., None] * PIG["red"] * 1.4; F.stroke(spline([(-452, 268), (-420, 206), (-372, 196), (-350, 224), (-330, 262)], False), K.w(2, 3.4, 3.4, 2), clip=A); K.line(F, A, 1.1, 1.2, where=(1 - np.zeros_like(A.m)) if True else None)
    F.ink[bite.win] *= 1 - np.clip(bite.dd - 3 * F.ss, 0, 1); F.ab[bite.win] *= (1 - np.clip(bite.dd - 1, 0, 1))[..., None]
    for x, y, r in ((-330, -150, 15), (-180, 120, 11), (-440, -60, 9)): sp_ = F.shape(oval(x, y, r, r * .8), cover=False); K.paint(F, sp_, "umber", 1.1, pool=.8); K.line(F, sp_, .6, .6)
    T = F.shape(spline([(120, -46), (200, -40), (290, -52), (336, -40), (344, 0), (336, 40), (290, 52), (200, 40), (120, 46)])); t = T.tone(rim=.4); green(F, T, t, 5); K.cut(F, T, T.phi(0, .5), t, .95, lo=.2, hi=.6); K.line(F, T); F.stroke([(130, 0), (330, 0)], K.w(2, 2.6, 2))
    H = F.shape(spline([(336, -40), (386, -46), (432, -34), (448, 0), (432, 34), (386, 46), (336, 40)])); t = H.tone(rim=.4); green(F, H, t, 6); K.cut(F, H, H.phi(0, .5), t, .9, lo=.2, hi=.6); K.line(F, H)
    for sd in (-1, 1): e = F.shape(oval(410, sd * 38, 15, 12)); K.paint(F, e, "umber", 1.5); K.line(F, e, .9, .9); F.stroke([(440, sd * 14), (476, sd * 30), (496, sd * 26)], K.w(4.6, 3.4, 1.8))
    rig.update(coxa=[[306, 44], [226, 40], [150, 46]], rest=[[560, 250], [230, 400], [-150, 420]]); return rig


KINDS = dict(total=total, today=today, promise=promise, yes=yes, page=page, chairs=chairs)



def pack(kind, level, scale=1.0):
    K = Kit(level, scale); t0 = time.time(); rig = KINDS[kind](K); out = {}
    for ink in (False, True):
        ims = {n: F.image(not ink) for n, (F, j) in K.parts.items()}
        if not ink:                                                              # one layout for both prints
            box = {n: im.getbbox() or (0, 0, 1, 1) for n, im in ims.items()}; order = sorted(ims, key=lambda n: -(box[n][3] - box[n][1])); W = max(int((sum((b[2] - b[0] + 4) * (b[3] - b[1] + 4) for b in box.values()) * 1.25) ** .5), max(b[2] - b[0] for b in box.values()) + 4); x = y = row = 0; at = {}
            for n in order:
                b = box[n]; w, h = b[2] - b[0], b[3] - b[1]
                if x + w + 2 > W: x, y, row = 0, y + row + 3, 0
                at[n] = (x, y, w, h); x += w + 3; row = max(row, h)
            H = y + row
            for n, (F, j) in K.parts.items(): b, a = box[n], at[n]; out[n] = [*a, round((j[0] - F.x0) * F.k0 - b[0], 2), round((j[1] - F.y0) * F.k0 - b[1], 2)]
        sheet = Image.new("RGBA", (W, H), (24, 29, 42, 0))
        for n, im in ims.items(): sheet.paste(im.crop(box[n]), at[n][:2])
        OUT.mkdir(parents=True, exist_ok=True); f = OUT / f"{kind}-{level}{'-ink' if ink else ''}.webp"; sheet.save(f, quality=(62 if ink else 76) if level != "s" else 84, alpha_quality=80, method=6)
    j = OUT / "bugs.json"; d = json.loads(j.read_text()) if j.exists() else {}; d.setdefault(kind, {}).update(rig=rig); d[kind].setdefault("levels", {})[level] = dict(k=K.k, parts=out); j.write_text(json.dumps(d, separators=(",", ":")))
    print(kind, level, f"{W}x{H}", f"{(OUT / f'{kind}-{level}.webp').stat().st_size // 1024} + {(OUT / f'{kind}-{level}-ink.webp').stat().st_size // 1024} KB", f"{time.time() - t0:.0f} s", flush=True)


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    for kind in (a[0].split(",") if a and a[0] != "all" else KINDS):
        for level in (a[1].split(",") if len(a) > 1 else ("s", "m")): pack(kind, level)
