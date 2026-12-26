"""What stands in the house, drawn as cut sheets. No Blender in here: a sheet is a line in a list, S(name, outline, depth, paper, ...), in the pixels of the near view (1920 x 1080).

    python draw.py post till          a quick flat picture of some sets, to look at the drawing itself:  $BAKE_TMP/draw-<name>.png
    rooms.py turns the same lists into photographs.
"""
import os, sys, math
import numpy as np
from shapely.geometry import Polygon, LineString, box as sbox
from shapely.ops import unary_union
from shapely import affinity
from outline import P, rect, disc, poly, line, join, minus, shift, knife, polys

def S(name, g, depth, paper, **o): return dict(name=name, g=P(g), depth=depth, paper=paper, **o)
def crook(x, y, w, h, j=6, seed=1):
    """A box that somebody cut without a ruler."""
    R = np.random.default_rng(seed); q = lambda: float(R.uniform(-j, j)); return Polygon([(x + q(), y + q()), (x + w + q(), y + q()), (x + w + q(), y + h + q()), (x + q(), y + h + q())])
def rr(x, y, w, h, r): return sbox(x + r, y + r, x + w - r, y + h - r).buffer(r, quad_segs=6)
def pins(pts, r=3.2): return unary_union([Polygon([(x + r * math.cos(a), y + r * math.sin(a)) for a in np.linspace(0, math.tau, 7)[:-1]]) for x, y in pts])
def along(pts, step):
    """Points every step px along a line of points."""
    L = LineString(pts); return [L.interpolate(d).coords[0] for d in np.arange(step / 2, L.length, step)]
def move(specs, x=0, y=0, k=1, r=0, about=(0, 0), flip=False, depth=0, tag=''): return [{**s, 'g': shift(s['g'], x, y, k, r, about, flip), 'depth': s['depth'] + depth, 'name': tag + s['name']} for s in specs]

# the room behind an opening: where its back wall is seen
OPEN = (60, 36, 1860, 960); DEEP = 7.0
def back(v, axis, d=DEEP, cam=40.0): c = 960 if axis == 'x' else 540; return c + (v - c) * cam / (cam + d)
WALL = (back(60, 'x'), back(36, 'y'), back(1860, 'x'), back(960, 'y'))        # 194, 111, 1726, 897
FLOOR = 930                                                                    # where somebody stands who is 3 cm inside

def wall(paper, holes=(), pat=None, tapes=(), seed=1):
    x0, y0, x1, y1 = WALL; g = rect(x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 52); hs = [P(h) for h in holes]
    if hs: g = g.difference(unary_union(hs))
    if pat: near = unary_union([h.buffer(16) for h in hs]) if hs else None; q = [p for p in pat if near is None or not near.contains(Polygon([(p[0] - 1, p[1] - 1), (p[0] + 1, p[1] - 1), (p[0], p[1] + 1)]))]; g = g.difference(pins(q))
    out = [S('back-wall', g, DEEP, paper, seed=seed, knf=dict(j=.7, over=15), wave=.05)]
    for i, (x, y, w, h, r) in enumerate(tapes): out.append(S(f'back-tape{i}', shift(rect(-w / 2, -h / 2, w, h), x, y, r=r), DEEP + .12 + .02 * i, 'tape', seed=40 + i, edges=False, wave=.0))
    return out

def hanger(x, y, w=150, h=96, paper='shade', depth=3.2):
    """A hanging lamp: cord, cap, shade. y: the lower edge of the shade."""
    top = 0; return [S('mid-cord', poly((x - 3, top), (x + 3, top), (x + 4, y - h), (x - 4, y - h)), depth + .2, 'dark', edges=False), S('mid-cap', poly((x - 18, y - h - 26), (x + 18, y - h - 26), (x + 26, y - h + 6), (x - 26, y - h + 6)), depth + .1, 'card', seed=3),
        S('mid-shade', poly((x - w * .24, y - h), (x + w * .24, y - h), (x + w / 2, y), (x - w / 2, y)), depth, paper, seed=4, knf=dict(j=1.2))]

# ------------------------------------------------------------------ the six rooms
# In each of them stands one thing that is far too big for the small caretaker. It fills the room, and it is what one sees of the room from the other side of the harbour.
K1, K2, K3 = dict(j=1.6, facet=2.6), dict(j=1.2, over=13, facet=1.6), dict(j=.8, facet=1.2)

def note(x, y, w, h, r=0, lines=4, d=DEEP - .3, tag='n', paper='white', seed=1):
    """A slip on the wall: a pin, and some lines that nobody has to read."""
    g = shift(crook(-w / 2, -h / 2, w, h, 3, seed), x, y, r=r); L = unary_union([shift(rect(-w / 2 + 12, -h / 2 + 18 + i * (h - 30) / lines, (w - 24) * (.62 if i == lines - 1 else .95), 4), x, y, r=r) for i in range(lines)])
    return [S(f'back-{tag}', g, d, paper, seed=seed, wave=.05), S(f'back-{tag}l', L, d - .03, 'dark', edges=False, wave=.0), S(f'back-{tag}p', disc(x, y - h / 2 + 8, 6), d - .1, 'dark', edges=False)]

def post():
    slot = rect(262, 236, 400, 46); pat = [(x, y) for y in (138, 156) for x in range(214, 1720, 27)]
    o = wall('wall-post', [slot], pat, [(232, 500, 44, 660, 1), (470, 430, 600, 40, -1.5), (736, 500, 42, 760, -.6), (1250, 150, 900, 38, .8), (1000, 885, 900, 30, 0)], 5)
    o += [S('back-frame', minus(crook(226, 208, 474, 104, 5, 3), slot), DEEP - .16, 'wood', seed=7, knf=K2), S('back-flap', poly((262, 168), (668, 162), (654, 244), (272, 248)), DEEP - .5, 'pale', seed=6, knf=K1, bend=lambda x, y: -(y - 164) * .012)]
    o += note(318, 420, 128, 150, -4, 5, seed=2, tag='na') + note(470, 440, 150, 112, 3, 4, seed=3, tag='nb', paper='tissue')
    # the rack: a hole for each letter of the day, and one for the string
    x0, y0, w, h, dx, dy = 806, 206, 158, 190, 176, 214; holes = [rect(x0 + i * dx, y0 + j * dy, w, h) for j in range(3) for i in range(5)]
    body = join(crook(x0 - 26, y0 - 24, 5 * dx + 34, 3 * dy + 26, 6, 4), P('M758,190 L1728,176 L1720,206 L766,214 Z'), P('M770,846 L826,846 L820,904 L786,904 Z'), P('M1634,846 L1692,846 L1684,904 L1644,904 Z'))
    o += [S('back-rackback', rect(x0 - 10, y0 - 10, 5 * dx + 6, 3 * dy), DEEP - .6, 'thin', seed=8, wave=.0), S('mid-rack', minus(body, *holes), DEEP - 2.0, 'wood', seed=9, knf=K2)]
    for i in range(14): x, y = x0 + (i % 5) * dx, y0 + i // 5 * dy; o.append(S(f'mid-tab{i}', crook(x + w / 2 - 25, y + h - 5, 50, 30, 2, i), DEEP - 2.1, 'white', seed=70 + i, edges=False))
    x, y = x0 + 4 * dx, y0 + 2 * dy; ball = disc(x + 74, y + 126, 56); o.append(S('mid-ball', minus(ball, *[line([(x + 74 + 56 * math.cos(a), y + 126 + 56 * math.sin(a)), (x + 74 + 56 * math.cos(b), y + 126 + 56 * math.sin(b))], 3.4) for a, b in ((.2, 2.3), (.6, 2.0), (1.1, 3.6), (1.5, 3.9), (2.6, 5.6), (3.0, 5.2), (4.1, .1), (4.5, .5), (5.2, 1.4))]), DEEP - 1.9, 'tissue', seed=16, knf=K3)); o.append(S('mid-end', line([(x + 110, y + 172), (x + 140, y + 200), (x + 120, y + 250), (x + 150, y + 300)], 5), DEEP - 2.15, 'white', edges=False))
    o += hanger(612, 176, 190, 96); return dict(sheets=o, lamps=[(612, 150, 4.1, 1.0)], glow=[(440, 270, 4, .9), (1240, 520, 4, 1.35), (300, 800, 3, .4)], rack=dict(x=x0, y=y0, w=w, h=h, dx=dx, dy=dy, cols=5, rows=3, n=14), slot=[262, 236, 400, 46], basket=[262, 742, 460, 176])

def basket():
    """Stands in front of whatever lies in it: the weave has gaps."""
    b = P('M250,742 L734,742 L704,940 L282,940 Z'); gaps = [shift(rect(-15, -11, 30, 22), 306 + i * 41 + (j % 2) * 20, 790 + j * 38) for j in range(4) for i in range(10)]; rim = P('M236,724 L748,716 L744,757 L242,762 Z')
    return [S('fore-basket', minus(b, *[g for g in gaps if b.buffer(-14).contains(g)]), 2.0, 'kraft', seed=21, knf=K1), S('fore-rim', rim, 1.9, 'wood', seed=22, knf=K1)]

def book():
    pat = [(x + (j % 2) * 20, 134 + j * 20) for j in range(2) for x in range(214, 1720, 40)]
    o = wall('wall-book', [], pat, [(960, 520, 46, 760, .7), (610, 180, 700, 38, -.8), (1330, 820, 760, 40, 1)], 6)
    o += note(250, 420, 100, 130, -5, 4, seed=4, tag='na') + note(1684, 350, 96, 140, 4, 5, seed=5, tag='nb', paper='tissue')
    # a book as wide as the room, on a reading desk
    o += [S('mid-foot', P('M700,770 L1220,770 L1262,884 L1330,898 L1330,908 L590,908 L590,898 L664,884 Z'), DEEP - 2.0, 'wood', seed=10, knf=K1), S('mid-footcut', minus(P('M760,800 L1160,800 L1196,880 L728,880 Z')), DEEP - 2.05, 'dark', seed=19, edges=False), S('mid-rest', P('M262,754 L1662,746 L1632,806 L290,812 Z'), DEEP - 3.1, 'wood', seed=11, knf=K1), S('mid-cover', P('M270,186 L946,196 L974,196 L1652,182 L1662,762 L976,776 L944,776 L258,768 Z'), DEEP - 1.9, 'card', seed=12, knf=K1)]
    b = lambda x, y: .34 * np.exp(-((x - 960) / 90) ** 2)
    for i in range(4): o.append(S(f'mid-leaves{i}', P(f'M{300 - i * 5},{202 + i * 4} C520,{180 + i * 4} 800,{180 + i * 4} 958,{218 + i * 4} C1116,{180 + i * 4} 1400,{180 + i * 4} {1622 + i * 5},{198 + i * 4} L{1628 + i * 5},{742 + i * 4} C1400,{726 + i * 4} 1116,{728 + i * 4} 958,{762 + i * 3} C800,{728 + i * 4} 520,{726 + i * 4} {294 - i * 6},{746 + i * 4} Z'), DEEP - 2.9 + i * .12, 'white', seed=13 + i, wave=.0, bend=b, knf=dict(j=.8, facet=.5)))
    o += [S('mid-ribbon', P('M1290,738 L1330,738 L1338,872 L1314,850 L1290,878 Z'), DEEP - 3.2, 'kraft', seed=17, knf=K1)]
    o += [S('mid-stool', join(P('M1452,742 L1668,736 L1668,764 L1452,768 Z'), P('M1470,766 L1500,766 L1486,914 L1450,914 Z'), P('M1620,764 L1650,762 L1672,914 L1636,914 Z'), P('M1484,828 L1640,824 L1640,842 L1482,846 Z')), 3.2, 'wood', seed=18, knf=K1)]
    o += [S('mid-lampbar', join(line([(960, 0), (960, 96)], 8), P('M560,92 L1360,88 L1372,110 L548,114 Z')), 2.6, 'dark', seed=30, edges=False), S('mid-shade', P('M572,108 L1350,104 L1400,150 L520,156 Z'), 2.3, 'shade', seed=31, knf=K1)]
    return dict(sheets=o, lamps=[(740, 142, 2.2, .7), (1180, 140, 2.2, .7)], fill=2.6, glow=[(300, 330, 3.0, .8), (1640, 420, 3.0, .8), (960, 850, 3, .5)], pages=[[330, 226, 590, 500], [1000, 226, 590, 500]], step=[1452, 742, 216])

def till():
    pat = [(x, y0 + (10 if i % 2 else -6)) for y0 in (150, 186) for i, x in enumerate(range(214, 1720, 30))]
    o = wall('wall-till', [], pat, [(330, 500, 44, 740, .8), (1010, 140, 1300, 38, .4), (1500, 480, 42, 700, -1)], 7)
    o += [S('back-shelf', crook(204, 470, 240, 24, 3, 3), DEEP - 1.0, 'wood', seed=8, knf=K1), S('back-ledgers', join(*[crook(214 + i * 44, 470 - h, 39, h, 4, 20 + i) for i, h in enumerate((170, 196, 180, 158, 188))]), DEEP - .8, 'grey', seed=9, knf=K1), S('back-labels', join(*[rect(221 + i * 44, 470 - h + 26, 25, 40) for i, h in enumerate((170, 196, 180, 158, 188))]), DEEP - .9, 'white', seed=10, edges=False)]
    o += note(300, 610, 130, 150, 4, 5, seed=6, tag='na')
    # the bank: a safe that the frame cuts off
    o += [S('mid-safe', P('M1368,452 L1740,444 L1744,892 L1376,896 Z'), DEEP - 1.5, 'card', seed=21, knf=K1), S('mid-safedoor', minus(P('M1410,492 L1700,486 L1702,858 L1416,862 Z'), rect(1438, 560, 11, 72), rect(1438, 726, 11, 72)), DEEP - 2.0, 'grey', seed=23, knf=K1), S('mid-dial', minus(disc(1560, 612, 74), disc(1560, 612, 12), *[shift(rect(-3.5, -69, 7, 17), 1560, 612, r=a) for a in range(0, 360, 30)]), DEEP - 2.4, 'white', seed=24, knf=K3), S('mid-wheel', join(*[shift(rect(-9, -74, 18, 148), 1560, 768, r=a) for a in (15, 75, 135)], disc(1560, 768, 30)), DEEP - 2.4, 'dark', seed=25, knf=K1)]
    # the till, on two steps
    o += [S('mid-plinth', P('M430,856 L1360,850 L1372,906 L418,908 Z'), DEEP - 2.4, 'wood', seed=12, knf=K1)]
    body = P('M500,856 L500,650 C500,560 560,540 574,470 L596,330 L1186,326 L1210,466 C1226,540 1288,560 1290,650 L1292,852 Z'); keys = [(640 + i * 62 + (j % 2) * 14, 476 + j * 62) for j in range(3) for i in range(9)]
    o += [S('mid-tillback', rect(606, 140, 560, 200), DEEP - 2.0, 'thin', seed=15, wave=.0), S('mid-tilltop', minus(P('M548,344 L566,140 C600,108 1180,106 1214,136 L1236,340 Z'), P('M604,152 L1176,150 L1180,310 L600,314 Z')), DEEP - 2.9, 'card', seed=14, knf=K2)]
    o += [S('mid-till', minus(body, *[disc(x, y, 19) for x, y in keys]), DEEP - 3.1, 'grey', seed=16, knf=K1), S('mid-keys', join(*[disc(x, y - 4, 24, n=14) for x, y in keys]), DEEP - 3.6, 'white', seed=17, knf=K3), S('mid-drawer', minus(P('M520,694 L1272,690 L1276,830 L516,834 Z'), P('M842,748 L952,747 L952,766 L842,767 Z')), DEEP - 3.5, 'card', seed=18, knf=K1), S('mid-crank', join(line([(1286, 640), (1352, 640), (1352, 540)], 22), disc(1352, 526, 28)), DEEP - 3.2, 'dark', seed=19, knf=K1)]
    o += [S('mid-crest', minus(P('M700,118 C724,60 800,86 886,34 C972,86 1050,60 1074,116 Z'), disc(886, 88, 20), disc(806, 100, 11), disc(966, 100, 11)), DEEP - 3.0, 'wood', seed=20, knf=K1)]
    o += hanger(330, 236, 170, 96); return dict(sheets=o, lamps=[(330, 210, 4.1, .8)], glow=[(886, 420, 4.4, 1.3), (1620, 300, 3, .6), (320, 760, 3, .5)], window=[604, 152, 572, 160], drawer=[516, 692, 758, 140], safe=[1410, 488, 292, 372], keys=[640, 476, 62, 62, 9, 3])

# the chest: seven drawers, one below the other, and each has a name. Their fronts are loose (plate 'chest'), because opening them is what this film is about.
CHEST = dict(x=430, y=136, w=830, h=93, dy=107, n=7)
def drawer(j, v=0):
    """The front of drawer j where it stands when it is shut: thin paper with two holes for the fingers, and a label."""
    c = CHEST; x, y, w, h = c['x'], c['y'] + j * c['dy'], c['w'], c['h']; g = [P(f'M{a},{y + 36} L{a + 74},{y + 36} L{a + 66},{y + 62} L{a + 8},{y + 62} Z') for a in (x + 46, x + w - 120)]
    return [S(f'mid-front{j}', minus(crook(x + 3, y + 3, w - 6, h - 6, 2.6, 30 + 7 * v), *g), DEEP - 2.9, 'thin', seed=60 + v, knf=K3), S(f'mid-label{j}', crook(x + 156, y + 15, w - 312, h - 31, 2, 80 + v), DEEP - 3.05, 'white', seed=12 + v, knf=K3)]
def cards(j, v=0):
    """What stands in it, seen when it is pulled out."""
    c = CHEST; x, y, w, h = c['x'], c['y'] + j * c['dy'], c['w'], c['h']; R = np.random.default_rng(90 + v); o = []; a = x + 14; i = 0
    while a < x + w - 90: k = float(R.uniform(66, 128)); up = float(R.uniform(0, 26)); o.append(S(f'mid-card{j}-{i}', join(crook(a, y + 26 + up, k, h - 20 - up, 2, i + 40 * v), crook(a + float(R.uniform(6, 30)), y + 12 + up, 34, 24, 1.5, i)), DEEP - 2.3 - .09 * i % .3, ('white', 'thin', 'pale', 'card')[int(R.integers(0, 4))], seed=i + 7 * v, knf=K3)); a += k * float(R.uniform(.5, .86)); i += 1
    return o
def files():
    pat = [(x, 128) for x in range(214, 1720, 22)]; c = CHEST; x0, y0, w, h, dy, n = (c[k] for k in ('x', 'y', 'w', 'h', 'dy', 'n'))
    o = wall('wall-files', [], pat, [(1400, 520, 44, 760, .6), (330, 520, 44, 760, -.5), (760, 134, 1000, 36, .4)], 8) + note(1540, 300, 150, 176, 3, 6, seed=2, tag='na') + note(1390, 420, 120, 132, -4, 4, seed=3, tag='nb', paper='tissue')
    o += [S('mid-case', minus(join(crook(x0 - 42, y0 - 30, w + 84, n * dy + 34, 4, 6), P(f'M{x0 - 62},{y0 - 44} L{x0 + w + 60},{y0 - 48} L{x0 + w + 54},{y0 - 16} L{x0 - 56},{y0 - 14} Z'), P(f'M{x0 - 56},{y0 + n * dy - 10} L{x0 + w + 56},{y0 + n * dy - 12} L{x0 + w + 62},{y0 + n * dy + 32} L{x0 - 62},{y0 + n * dy + 32} Z')), *[rect(x0, y0 + j * dy, w, h) for j in range(n)]), DEEP - 2.4, 'wood', seed=9, knf=K2)]
    R = np.random.default_rng(5)
    for j in range(n):
        y = y0 + j * dy; o.append(S(f'back-files{j}', unary_union([crook(x0 + 10 + q * 23.5, y + 20 + float(R.uniform(0, 34)), 19, 120, 2, 100 + q + 40 * j) for q in range(35) if R.uniform() < .9]).intersection(rect(x0, y, w, h)), DEEP - 1.75, 'card', seed=50 + j, edges=False))
    # a ladder on a rail
    o += [S('mid-rail', rect(186, 84, 1130, 13), DEEP - 3.1, 'dark', seed=40, edges=False), S('mid-ladder', shift(join(P('M302,76 L324,76 L290,914 L264,914 Z'), P('M424,76 L446,76 L482,914 L456,914 Z'), *[P(f'M{304 - t * 34},{120 + t * 760} L{442 + t * 34},{116 + t * 760} L{443 + t * 34},{134 + t * 760} L{303 - t * 34},{138 + t * 760} Z') for t in (0, .125, .25, .375, .5, .625, .75, .875, .99)]), -66, 0), DEEP - 3.3, 'kraft', seed=41, knf=K1)]
    # the shredder: the only thing in the house that eats
    o += [S('mid-bin', minus(P('M1402,706 L1696,700 L1662,914 L1432,914 Z'), *[shift(rect(-5, -64, 10, 128), 1466 + i * 41, 812, r=(i - 2) * -2.4) for i in range(5)]), 2.6, 'card', seed=13, knf=K1), S('mid-strips', join(*[line([(1436 + i * 24, 726), (1430 + i * 24 + (-1) ** i * 10, 790), (1444 + i * 22, 850), (1438 + i * 22, 902)], 13) for i in range(11)]), 2.9, 'white', seed=14, edges=False), S('mid-shred', minus(P('M1372,588 L1726,580 L1714,712 L1384,718 Z'), P('M1426,622 L1670,618 L1671,638 L1427,642 Z')), 2.3, 'grey', seed=15, knf=K1), S('mid-teeth', join(*[poly((1429 + i * 17.2, 621), (1446 + i * 17.2, 621), (1437 + i * 17.2, 636)) for i in range(14)]), 2.35, 'dark', seed=16, edges=False)]
    return dict(sheets=o, lamps=[(1000, 120, 2.2, .7)], fill=1.5, glow=[(620, 330, 5.5, 3.0), (1040, 640, 5.5, 3.0), (1560, 420, 5, 1.6)], drawers=CHEST, shredder=[1426, 620, 244, 20], ladder=[240, 860])

def phone():
    win = [rect(1486 + i * 104, 168 + j * 124, 92, 112) for i in range(2) for j in range(2)]; pat = [(x, 142 + 11 * math.sin(x / 26) + 26 * k) for k in (0, 1) for x in range(212, 1450, 13)]
    o = wall('wall-phone', win, pat, [(700, 480, 44, 760, .8), (1000, 300, 560, 38, .8), (230, 640, 300, 40, 0)], 9)
    o += note(300, 330, 150, 190, -3, 6, seed=8, tag='na') + note(404, 500, 116, 96, 4, 3, seed=3, tag='nb', paper='tissue')
    o += [S('mid-desk', join(P('M330,810 L1640,802 L1650,844 L322,850 Z'), P('M372,848 L420,848 L412,912 L380,912 Z'), P('M1548,844 L1598,844 L1590,912 L1558,912 Z')), DEEP - 2.4, 'wood', seed=11, knf=K1)]
    # a telephone from the time when a telephone stood somewhere
    body = P('M470,808 L520,626 C548,540 640,506 740,488 L760,424 L850,424 L864,470 L1036,470 L1050,424 L1140,424 L1160,488 C1260,506 1352,540 1380,626 L1430,804 Z')
    o += [S('mid-dialback', disc(950, 648, 140), DEEP - 2.7, 'white', seed=12), S('mid-phone', minus(body, disc(950, 648, 134)), DEEP - 3.0, 'card', seed=13, knf=K1), S('mid-phonerim', minus(P('M448,812 L462,766 L1438,762 L1452,808 Z')), DEEP - 3.2, 'grey', seed=20, knf=K1), S('mid-dial', minus(disc(950, 648, 128), *[disc(950 + 88 * math.cos(math.radians(a)), 648 + 88 * math.sin(math.radians(a)), 21, n=12) for a in range(-250, 50, 30)], disc(950, 648, 24, n=14)), DEEP - 3.3, 'grey', seed=14, knf=K3)]
    o += [S('mid-shoulder', P('M536,634 C560,556 650,524 760,506 C880,494 1020,494 1140,506 C1250,524 1340,556 1364,634 C1340,570 1250,542 1140,526 C1020,514 880,514 760,526 C650,542 560,570 536,634 Z'), DEEP - 3.12, 'grey', seed=21, knf=K1), S('mid-plate', crook(560, 690, 170, 58, 3, 4), DEEP - 3.15, 'white', seed=22, knf=K3), S('mid-platelines', join(rect(578, 706, 128, 5), rect(578, 722, 90, 5)), DEEP - 3.18, 'dark', edges=False)]
    coil = [(470 - 7 * i + 16 * math.cos(i * 1.7), 700 + 7.5 * i + 15 * math.sin(i * 1.7)) for i in range(26)]; o += [S('mid-coil', line(coil, 9, 1, 1), DEEP - 3.1, 'dark', seed=16, edges=False)]
    # the notebook beside it: every call is written down in here. In the whole film this room stands for nothing else
    o += [S('mid-logcover', P('M1462,540 L1590,528 L1722,540 L1716,812 L1590,806 L1466,814 Z'), DEEP - 2.9, 'dark', seed=25, knf=K1), S('mid-logpages', join(P('M1472,552 C1510,536 1560,536 1587,548 L1588,800 C1556,790 1510,792 1476,804 Z'), P('M1593,548 C1624,536 1676,538 1712,552 L1707,803 C1672,792 1626,790 1592,800 Z')), DEEP - 3.1, 'white', seed=26, knf=K3), S('mid-loglines', join(*[P(f'M{a},{584 + q * 26 - (4 if a < 1500 else 0)} L{a + w},{584 + q * 26 - (0 if a < 1500 else 4)} L{a + w},{588 + q * 26 - (0 if a < 1500 else 4)} L{a},{588 + q * 26 - (4 if a < 1500 else 0)} Z') for q in range(8) for a, w in ((1488, 84 if q % 3 != 2 else 50), (1608, 86 if q % 4 != 3 else 40)) if not (q > 5 and a > 1600)]), DEEP - 3.15, 'dark', edges=False), S('mid-logrings', join(*[rect(1580, 566 + q * 38, 20, 8) for q in range(7)]), DEEP - 3.2, 'grey', seed=27, knf=K3)]
    o += [S('mid-logstring', line([(1700, 560), (1716, 610), (1706, 660), (1712, 700)], 4), DEEP - 3.25, 'dark', edges=False), S('mid-logpencil', P('M1700,696 L1720,694 L1724,792 L1713,812 L1703,794 Z'), DEEP - 3.35, 'kraft', seed=28, knf=K3)]
    o += hanger(1330, 214, 180, 96); return dict(sheets=o, lamps=[(1330, 188, 4.1, .9)], glow=[(930, 420, 4.6, 1.25), (350, 700, 3, .6), (1560, 620, 3, .5)], log=[1472, 548, 240, 256], cradle=[950, 424], dial=[950, 648, 128])

def handset():
    return [S('fore-handset', P('M494,430 C478,352 530,318 606,322 C720,330 830,312 950,312 C1070,312 1180,330 1294,320 C1372,314 1422,350 1406,428 L1398,456 C1360,480 1262,480 1226,456 L1200,404 C1100,380 800,380 700,404 L676,458 C640,482 540,482 502,458 Z'), DEEP - 3.4, 'card', seed=15, knf=K1), S('fore-handsetrim', join(P('M500,436 L684,436 L672,460 C640,482 540,482 502,458 Z'), P('M1216,434 L1402,432 L1398,456 C1360,480 1262,480 1226,456 Z')), DEEP - 3.6, 'grey', seed=16, knf=K1)]

def ward():
    pat = []
    for i in range(16): x = 236 + i * 98; y = 150 + (i % 2) * 22; pat += [(x, y), (x - 12, y - 11), (x - 5, y - 18), (x + 5, y - 18), (x + 12, y - 11), (x + 6, y + 6), (x - 6, y + 6)]
    o = wall('wall-ward', [], pat, [(520, 520, 44, 760, -.6), (1180, 400, 900, 38, .6), (1440, 560, 40, 640, .5)], 10)
    o += [S('mid-platform', P('M196,846 L820,842 L826,904 L190,906 Z'), DEEP - 2.6, 'wood', seed=9, knf=K1), S('mid-cushion', P('M206,850 C196,790 280,776 420,786 C580,772 760,780 806,800 C826,822 820,848 806,850 Z'), DEEP - 2.4, 'kraft', seed=10, knf=K1)]
    o += [S('mid-shelf', join(P('M800,500 L1330,494 L1332,524 L798,530 Z'), P('M830,528 L858,528 L858,606 L832,568 Z'), P('M1274,524 L1302,524 L1300,562 L1274,602 Z')), DEEP - 2.2, 'wood', seed=8, knf=K1), S('mid-boxback', rect(862, 640, 470, 262), DEEP - 1.4, 'thin', seed=12, wave=.0), S('mid-box', minus(P('M846,622 L1346,616 L1352,906 L842,908 Z'), P('M884,656 L1310,652 L1314,872 L880,874 Z')), DEEP - 2.0, 'grey', seed=11, knf=K2)]
    o += [S('mid-perch', join(P('M1548,470 L1572,470 L1576,898 L1544,898 Z'), P('M1452,456 L1668,452 L1668,474 L1452,478 Z'), P('M1500,896 L1620,894 L1636,914 L1484,914 Z')), DEEP - 2.5, 'wood', seed=30, knf=K1), S('mid-cups', join(P('M1436,430 L1484,430 L1476,466 L1444,466 Z'), P('M1640,428 L1688,428 L1680,464 L1648,464 Z')), DEEP - 2.6, 'grey', seed=31, knf=K1)]
    o += [S('mid-bowl', P('M676,870 L800,866 L784,912 L694,914 Z'), DEEP - 3.2, 'white', seed=32, knf=K1), S('back-chart', crook(300, 262, 190, 250, 4, 12), DEEP - .4, 'white', seed=33, knf=K3), S('back-chartline', join(line([(318, 470), (346, 420), (372, 436), (398, 356), (424, 380), (448, 318), (472, 330)], 7), *[rect(318, 296 + i * 44, 154, 2.4) for i in range(5)]), DEEP - .46, 'dark', edges=False), S('back-clipd', P('M366,254 L376,238 L416,238 L426,254 L426,276 L366,276 Z'), DEEP - .55, 'card', seed=34)]
    o += hanger(1086, 246, 170, 92); return dict(sheets=o, lamps=[(1086, 220, 4.1, .8)], glow=[(480, 600, 3.6, .8), (1086, 420, 3.6, .8), (1096, 780, 2.6, .5), (1540, 560, 3, .9)], places=dict(dog=[470, 800], cat=[1096, 872], tortoise=[1066, 498], goose=[1424, 914], parrot=[1560, 456]))

# ------------------------------------------------------------------ her desk: no room of the house. One sits at it, and behind it stands the window with the harbour. Pixels of the frame
DESK = dict(window=[150, 96, 640, 440], top=[640, 742], peg=[1500, 236], lamp=[1160, 330])
def desk():
    x0, y0, w, h = DESK['window']; g = 13; a, b = w * .5, h * .34; win = [crook(x0, y0, a - g, b - g, 2, 1), crook(x0 + a + g, y0, a - g, b - g, 2, 2), crook(x0, y0 + b + g, a - g, h - b - g, 2, 3), crook(x0 + a + g, y0 + b + g, a - g, h - b - g, 2, 4)]
    pat = [(x, 34 + 14 * (i % 2)) for i, x in enumerate(range(-160, 2080, 26))] + [(x, 604) for x in range(-160, 2080, 26)]; near = unary_union([v.buffer(16) for v in win]); wall_ = rect(-420, -420, 2760, 1920).difference(unary_union(win)).difference(pins([p for p in pat if not near.contains(sbox(p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1))]))
    o = [S('back-wall', wall_, DEEP, 'wall-post', seed=15, knf=dict(j=.7, over=15), wave=.05), S('back-sill', crook(x0 - 44, y0 + h + 6, w + 88, 30, 3, 6), DEEP - .5, 'grey', seed=16, knf=K1), S('back-pegs', join(crook(1450, 214, 330, 34, 3, 7), *[P(f'M{1500 + i * 116 - 9},240 L{1500 + i * 116 + 9},240 L{1500 + i * 116 + 13},282 L{1500 + i * 116 - 13},282 Z') for i in range(3)]), DEEP - .5, 'wood', seed=17, knf=K1)]
    o += [S('back-tapeA', shift(rect(-22, -400, 44, 800), 1000, 300, r=.7), DEEP + .12, 'tape', seed=40, edges=False, wave=.0), S('back-tapeB', shift(rect(-22, -400, 44, 800), 1850, 300, r=-.5), DEEP + .13, 'tape', seed=41, edges=False, wave=.0)]
    # the desk: its top seen from a little above, its edge, its front with one drawer
    o += [S('mid-top', P('M-300,664 L2220,656 L2260,742 L-340,748 Z'), DEEP - 3.4, 'grey', seed=20, knf=K1), S('mid-edge', P('M-360,736 L2280,730 L2280,782 L-360,790 Z'), DEEP - 4.3, 'wood', seed=21, knf=K1), S('mid-front', P('M-360,780 L2280,776 L2280,1500 L-360,1500 Z'), DEEP - 4.0, 'card', seed=22, knf=K1), S('mid-drawer', minus(crook(620, 822, 680, 170, 3, 8), P('M910,884 L1010,883 L1002,912 L918,913 Z')), DEEP - 4.25, 'wood', seed=23, knf=K1)]
    # a lamp with a paper shade. Tray, cup, umbrella, scarf and papers are pieces of their own (cast.py, things)
    x, y = DESK['lamp']; o += [S('mid-lampfoot', join(P(f'M{x - 7},{y - 20} L{x + 7},{y - 20} L{x + 9},{y + 344} L{x - 9},{y + 344} Z'), P(f'M{x - 62},{y + 362} C{x - 56},{y + 336} {x + 56},{y + 336} {x + 62},{y + 362} Z')), DEEP - 3.7, 'dark', seed=26, knf=K1), S('mid-shade', P(f'M{x - 74},{y - 128} L{x + 74},{y - 130} L{x + 136},{y + 14} L{x - 136},{y + 18} Z'), DEEP - 3.8, 'shade', seed=27, knf=K1)]
    return dict(sheets=o, lamps=[(1160, 300, 2.6, .9)], glow=[(1160, 300, 3.4, 1.8), (1580, 420, 4, 1.1), (420, 640, 4, .7)], fill=2.0)

ROOMS = dict(post=post, book=book, till=till, files=files, phone=phone, ward=ward, desk=desk)
EXTRA = dict(basket=basket, handset=handset)

# ------------------------------------------------------------------ the signs in the doors: 400 px across, middle at (0, 0). What stays is paper, so everything hangs together.
def signs():
    env = minus(P('M-186,-122 L186,-126 L188,122 L-184,126 Z'), line([(-196, -132), (0, 22), (196, -136)], 24), line([(-196, 136), (-62, -8)], 18), line([(196, 134), (62, -8)], 18))
    bk = minus(P('M-196,-122 C-130,-152 -60,-148 0,-112 C60,-148 130,-152 196,-122 L198,112 C130,92 60,96 0,130 C-60,96 -130,92 -198,112 Z'), line([(0, -150), (0, 160)], 26), *[line([(s * 40, y + abs(s) * 0 + 6), (s * 168, y - 12)], 13) for s in (-1, 1) for y in (-68, -22, 24, 70)])
    from glyphs import word
    p, w = word('£', 176); coin = minus(disc(0, 0, 168, n=26), shift(p, -w / 2, 86), rect(-178, -11, 356, 20).difference(disc(0, 0, 74)), minus(disc(0, 0, 146, n=26), disc(0, 0, 134, n=26)).difference(join(rect(-30, -190, 60, 380), rect(-190, -30, 380, 60))))
    fold = minus(P('M-190,-96 L-172,-142 L-52,-142 L-34,-102 L186,-106 L190,132 L-188,136 Z'), line([(-200, -62), (200, -66)], 16), rect(-74, 2, 148, 18), rect(-74, 48, 148, 18), line([(-34, -102), (-60, -62)], 14))
    tel = minus(join(P('M-184,-52 C-196,-124 -120,-146 0,-146 C120,-146 196,-124 184,-52 L104,-46 L96,-88 C40,-98 -40,-98 -96,-88 L-104,-46 Z'), minus(P('M-128,132 L-92,-26 L-58,-34 L-52,-66 L-22,-66 L-20,-44 L20,-44 L22,-66 L52,-66 L58,-34 L92,-26 L128,132 Z'), disc(0, 46, 52, n=22)), minus(disc(0, 46, 38, n=20), disc(0, 46, 13, n=10))), line([(0, 58), (0, 140)], 0.1))
    paw = join(P('M0,-6 C54,-6 116,60 104,112 C94,150 44,124 0,126 C-44,124 -94,150 -104,112 C-116,60 -54,-6 0,-6 Z'), shift(disc(0, 0, 38, 52, 18), -132, -8, r=-24), shift(disc(0, 0, 40, 56, 18), -52, -92, r=-8), shift(disc(0, 0, 40, 56, 18), 50, -94, r=8), shift(disc(0, 0, 38, 52, 18), 132, -12, r=24))
    return dict(post=env, book=bk, till=coin, files=fold, phone=tel, ward=paw)

# ------------------------------------------------------------------ the house, cut open. Pixels of the house view.
HK = 440 / 1800; HX, HY = (420, 900, 1380), (292, 584); HOUSE = dict(book=(0, 0), phone=(1, 0), ward=(2, 0), post=(0, 1), till=(1, 1), files=(2, 1))
def cell(name): c, r = HOUSE[name]; return HX[c], HY[r], 440, 924 * HK
def into(sheets, name, tag='', cam=40.0):
    """The things of a near room, small and in their place in the house, in true perspective."""
    X, Y, w, h = cell(name); out = []
    for s in sheets:
        d = s['depth']; dk = d * HK; a = HK * (cam + d) / (cam + dk); f = cam / (cam + dk); u, v = (X - 960 + (960 - OPEN[0]) * HK) * f, (Y - 540 + (540 - OPEN[1]) * HK) * f
        q = {k: v2 for k, v2 in s.items() if k not in ('bend', 'knf')}; q.update(g=affinity.affine_transform(s['g'], [a, 0, 0, a, 960 + u - 960 * a, 540 + v - 540 * a]), depth=dk, name=tag + s['name'], knf=dict(j=.5, facet=.4), wave=.008, bevel=.9 if s['g'].area > 9000 else .5, grid=60); out.append(q)
    return out

def scallops(x0, x1, y, h, n, R, miss=()):
    """A row of roof tiles, cut out of one strip."""
    w = (x1 - x0) / n; d = f'M{x0},{y} L{x1},{y} L{x1},{y + h * .5} '
    for i in range(n - 1, -1, -1):
        a, b = x0 + (i + 1) * w, x0 + i * w; k = float(R.uniform(.86, 1.06)); d += f'L{a - 1.5},{y + h * .55} ' + (f'L{b + 1.5},{y + h * .5} ' if i in miss else f'C{a - 2},{y + h * k} {b + 2},{y + h * k} {b + 1.5},{y + h * .55} ')
    return P(d + 'Z')

def house():
    R = np.random.default_rng(12); x0, x1, ty, by = 392, 1848, 262, 834; k = HK; holes = [rect(*cell(n)) for n in HOUSE]; o = []
    # weatherboards, each a strip that leans on the next
    o.append(S('house-back', minus(rect(x0 + 4, ty, x1 - x0 - 8, by - ty), *holes), .02, 'board2', seed=2, knf=dict(j=.6, over=7), wave=.0))
    ys = list(np.arange(ty - 6, by - 8, 21.5)); near = unary_union([h.buffer(9, join_style=2) for h in holes])
    for i, y in enumerate(ys):
        cut = [rect(float(R.uniform(x0 + 40, x1 - 40)), y - 2, 1.6, 30)] if i % 2 else []; g = minus(poly((x0 + R.uniform(-5, 5), y), (x1 + R.uniform(-5, 5), y + R.uniform(-1.5, 1.5)), (x1 + R.uniform(-6, 6), y + 24), (x0 + R.uniform(-6, 6), y + 24 + R.uniform(-1.5, 1.5))), near, *cut); o.append(S(f'house-board{i}', g, -.03, 'board' if (i * 7) % 5 else 'board3', seed=30 + i, bend=(lambda y: lambda X, Y: -(Y - y) * .0042)(y), knf=dict(j=.5, facet=.4), bevel=1.2, wave=.012, grid=48))
    for n in HOUSE: x, y, w, h = cell(n); o.append(S(f'house-frame-{n}', minus(crook(x - 13, y - 12, w + 26, h + 24, 2, len(n)), rect(x + 1, y + 1, w - 2, h - 2)), -.2, 'grey', seed=len(n), knf=dict(j=.6, over=8), bevel=1.4, wave=.01))
    # the roof
    n = 7; RY0, RY1 = 92, 268
    for j in range(n):
        t = j / n; y = RY0 + (RY1 - RY0) * t; l, r = 478 - 104 * t, 1768 + 104 * t; m = int(44 + j * 1.6); miss = {4: (17,), 2: (31, 32), 5: (38,)}.get(j, ()); sag = lambda X, Y, y=y: -(Y - y) * .006
        o.append(S(f'house-roof{j}', scallops(l + R.uniform(-4, 4), r + R.uniform(-4, 4), y - 4, 50, m, R, miss), .55 - .12 * (n - j) * .5 + .3, ('roof', 'roof2', 'roof', 'roof3')[(j * 3) % 4], seed=60 + j, bend=sag, bevel=1.3, wave=.02, grid=40))
    o += [S('house-ridge', P('M462,96 C760,110 1200,104 1790,82 L1794,100 C1200,124 760,130 458,114 Z'), .28, 'card', seed=70, knf=dict(j=.8), bevel=1.3)]
    # chimneys, dormer, vane
    o += [S('house-chimney', P('M1512,40 L1588,38 L1586,112 L1516,114 Z'), .7, 'brick', seed=71, knf=dict(j=.8), bevel=1.3), S('house-chimneytop', P('M1500,28 L1600,26 L1598,50 L1502,52 Z'), .62, 'card', seed=72, knf=dict(j=.8), bevel=1.3), S('house-chimney2', P('M604,58 L652,60 L650,124 L604,122 Z'), .7, 'brick', seed=73, knf=dict(j=.8), bevel=1.3), S('house-chimneytop2', P('M594,48 L662,50 L660,68 L596,66 Z'), .62, 'card', seed=74, knf=dict(j=.8), bevel=1.3)]
    rnd = disc(938, 170, 27, n=22); o += [S('house-dormer', minus(P('M868,226 L872,154 L938,98 L1004,152 L1008,226 Z'), rnd), .02, 'board3', seed=75, knf=dict(j=.8), bevel=1.3), S('house-dormerroof', P('M850,166 L938,84 L1026,164 L1014,178 L938,110 L864,180 Z'), -.12, 'roof3', seed=76, knf=dict(j=.8), bevel=1.3), S('house-dormerglass', disc(938, 170, 31), .2, 'thin', seed=77, edges=False), S('house-dormerbars', join(rect(909, 168, 58, 4.4), rect(935.8, 141, 4.4, 58)), -.02, 'board3', seed=78, edges=False)]
    o += [S('house-vane', shift(join(rect(1702, 10, 5, 76), P('M1640,36 C1664,16 1704,14 1728,28 L1762,12 L1754,36 L1766,56 L1728,44 C1700,56 1660,52 1640,36 Z'), P('M1688,62 L1724,62 L1724,67 L1688,67 Z')), 0, 10), .5, 'dark', seed=79, knf=dict(j=.5), bevel=1.0)]
    # the gallery between the floors, the name hung on it, and the ladder
    from glyphs import word
    nm, w = word('CRAKE · VETERINARY PRACTICE', 33, .055); g = shift(nm, 1128 - w / 2, 569); board = P('M560,526 L1698,522 L1700,580 L558,582 Z')
    o += [S('house-gallery', P('M366,518 L1874,516 L1876,527 L364,529 Z'), -1.25, 'wood', seed=80, knf=dict(j=.7), bevel=1.3), S('house-name', minus(board, g), -1.22, 'card', seed=81, bevel=1.0, grid=30, wave=.012), S('house-nameback', shift(board, k=(.994, .92), about=(1128, 552)), -.98, 'thin', seed=82, edges=False, wave=.0)]
    lad = join(rect(867, 528, 4.6, 300), rect(890, 527, 4.6, 300), *[rect(866, 544 + i * 17.5, 29, 4) for i in range(16)]); o += [S('house-ladder', lad, -.62, 'pale', seed=83, bevel=.8, knf=dict(j=.4))]
    # brackets under the gallery
    for i, x in enumerate((404, 884, 1364, 1838)): o.append(S(f'house-bracket{i}', P(f'M{x - 7},528 L{x + 7},528 L{x + 6},576 L{x - 6},576 Z'), -.5, 'wood', seed=84 + i, bevel=1.0))
    # the hoist over the water
    o += [S('house-hoist', join(P('M196,300 L402,292 L402,308 L196,314 Z'), P('M300,312 L316,312 L402,388 L402,404 Z')), .3, 'wood', seed=90, knf=dict(j=.7), bevel=1.3), S('house-rope', join(line([(214, 312), (216, 470)], 3), P('M206,470 L226,470 L224,486 L230,500 C230,522 196,522 198,500 L206,500 C206,510 220,510 220,500 L210,488 Z')), .3, 'dark', seed=91, edges=False)]
    return o

def quay():
    """In front of the house: the edge of the quay, its wall and what lies about on it."""
    R = np.random.default_rng(3); o = []; top = 858; wall_ = P(f'M-600,{top} L2520,{top - 2} L2520,960 L-600,960 Z'); cuts = []
    for j, y in enumerate((top + 24, top + 54, top + 84)):
        cuts.append(rect(-600, y, 3120, 2.2)); cuts += [rect(-600 + (j % 2) * 60 + i * 122 + float(R.uniform(-16, 16)), y - 28, 2.2, 27) for i in range(27)]
    o += [S('quay-wall', minus(wall_, *cuts), -4.0, 'stone', seed=3, knf=dict(j=.6), bevel=1.2, wave=.02, grid=80), S('quay-cap', P(f'M-600,{top - 7} L2520,{top - 9} L2520,{top + 9} L-600,{top + 8} Z'), -4.1, 'stone2', seed=4, knf=dict(j=.8), bevel=1.3, wave=.02, grid=80)]
    bol = lambda x, y, s=1: shift(P('M-13,0 L-9,-24 C-20,-27 -20,-42 0,-42 C20,-42 20,-27 9,-24 L13,0 Z'), x, y, s)
    o += [S('quay-bollards', join(*[bol(x, top - 4, 1.15) for x in (128, 700, 1290, 1812)]), -3.6, 'dark', seed=5, knf=dict(j=.6), bevel=1.2)]
    o += [S('quay-crates', join(minus(crook(236, 792, 62, 54, 2, 4), line([(240, 796), (294, 842)], 3), rect(238, 816, 58, 2.4)), minus(crook(296, 806, 50, 40, 2, 5), rect(298, 824, 46, 2.4)), minus(crook(250, 756, 48, 38, 2, 6), rect(252, 774, 44, 2.4))), -2.2, 'kraft', seed=6, knf=dict(j=.5), bevel=1.2), S('quay-lamp', join(rect(150, 640, 8, 206), P('M134,640 L174,640 L166,600 L142,600 Z'), P('M128,602 L154,580 L180,602 Z'), rect(144, 836, 20, 12)), -1.6, 'dark', seed=7, knf=dict(j=.5), bevel=1.2)]
    o += [S('quay-rope', join(*[minus(disc(1236, 838, r, r * .34, 30), disc(1236, 838, r - 4, r * .34 - 2.4, 30)) for r in (30, 24, 18)]), -3.2, 'pale', seed=8, edges=False)]
    return o

def leaves(name=None, near=True):
    """The two door leaves over an opening, shut, with their sign cut through both."""
    x0, y0, x1, y1 = OPEN; m = (x0 + x1) / 2; g = [P(f'M{x0 - 6},{y0 - 6} L{m - 3},{y0 - 4} L{m - 2},{y1 + 2} L{x0 - 5},{y1 + 4} Z'), P(f'M{m + 3},{y0 - 3} L{x1 + 6},{y0 - 6} L{x1 + 7},{y1 + 3} L{m + 2},{y1 + 3} Z')]
    if name: sg = shift(signs()[name], m, 430, 1.35); g = [minus(a, sg) for a in g]
    out = [S('leaf-tissue', shift(rect(-215, -205, 430, 400), m, 430, 1.35), -.34, 'tissue', seed=40, edges=False, wave=.02)] if name else []
    out += [S('leaf-left', g[0], -.5, 'leaf', seed=41, knf=dict(j=.8, facet=.5), wave=.09), S('leaf-right', g[1], -.5, 'leaf', seed=42, knf=dict(j=.8, facet=.5), wave=.09)]
    # battens and hinges
    for s, a, b in ((-1, x0 + 34, m - 60), (1, m + 60, x1 - 34)):
        for j, y in enumerate((112, 800)): out.append(S(f'leaf-batten{s}{j}', crook(a, y, b - a, 46, 3, 7 + j), -.62, 'leaf2', seed=43 + j, knf=K1))
    out += [S('leaf-hinges', join(*[P(f'M{x},{y} L{x + s * 150},{y + 14} L{x + s * 150},{y + 26} L{x},{y + 40} Z') for x, s in ((x0 - 4, 1), (x1 + 4, -1)) for y in (116, 804)]), -.74, 'dark', seed=47, knf=K1)]
    return out

# ------------------------------------------------------------------ a quick look
FLAT = {'board': '#5f898d', 'board2': '#3c626a', 'board3': '#6d969a', 'roof': '#33606b', 'roof2': '#2c5661', 'roof3': '#3f6d77', 'brick': '#54787c', 'stone': '#3f676d', 'stone2': '#7da09f', 'leaf': '#4f7f86', 'leaf2': '#5d8b90', 'wall-post': '#d2bd8f', 'wall-book': '#d3c39c', 'wall-till': '#c9b483', 'wall-files': '#d0c0a0', 'wall-phone': '#d4b996', 'wall-ward': '#c6c19c', 'card': '#2f5057', 'dark': '#16333b', 'wood': '#4a5f5c', 'grey': '#6d8583', 'white': '#efe6cd', 'pale': '#e2d6b6', 'thin': '#d8bc85', 'tissue': '#ecdcb2', 'kraft': '#8d7a58', 'shade': '#fbeab8', 'tape': '#a98f5c', 'night': '#1c4650', 'skin': '#d9b48e', 'red': '#e0362a', 'yellow': '#f0b322', 'blue': '#2b63c9'}
def flat(sheets, file, size=(1920, 1080), ground='#0f2a31', k=.5):
    from PIL import Image, ImageDraw
    W, H = int(size[0] * k * 2), int(size[1] * k * 2); im = Image.new('RGB', (W, H), ground)
    for s in sorted(sheets, key=lambda q: -q['depth']):
        if 'tape' in s['name']: continue
        m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
        for p in polys(s['g']):
            d.polygon([(x * k * 2, y * k * 2) for x, y in p.exterior.coords], fill=255)
            for q in p.interiors: d.polygon([(x * k * 2, y * k * 2) for x, y in q.coords], fill=0)
        sh = Image.new('L', (W, H), 0); sh.paste(m, (6, 8)); im.paste('#0a1a1f', (0, 0), sh.point(lambda v: v * 90 // 255)); im.paste(FLAT.get(s['paper'], '#ff00ff'), (0, 0), m)
        e = ImageDraw.Draw(im)
        for p in polys(s['g']):
            for q in [p.exterior, *p.interiors]: e.line([(x * k * 2, y * k * 2) for x, y in q.coords], fill='#f3ead0', width=1)
    im.resize((int(size[0] * k), int(size[1] * k)), Image.LANCZOS).save(file); return file

if __name__ == '__main__':
    out = os.environ.get('BAKE_TMP', '/tmp/bake'); os.makedirs(out, exist_ok=True)
    for n in sys.argv[1:] or ROOMS:
        if n == 'house': print(flat(house() + quay() + [q for r in HOUSE for q in into(ROOMS[r]()['sheets'], r, r + '-')], os.path.join(out, 'draw-house.png'), k=.75, ground='#1d4c57')); continue
        if n == 'shut': print(flat(house() + quay() + [q for r in HOUSE for q in into(leaves(r), r, r + '-')], os.path.join(out, 'draw-shut.png'), k=.75, ground='#1d4c57')); continue
        if n == 'signs': print(flat([S(k, shift(g, 330 + (i % 3) * 600, 270 + i // 3 * 520, 1.2), 1, 'shade') for i, (k, g) in enumerate(signs().items())], os.path.join(out, 'draw-signs.png'))); continue
        r = ROOMS[n](); extra = basket() if n == 'post' else handset() if n == 'phone' else [q for j in range(CHEST['n']) for q in (drawer(j, j) if j not in (1, 2) else cards(j, j))] if n == 'files' else []; print(flat(r['sheets'] + extra, os.path.join(out, f'draw-{n}.png')))
