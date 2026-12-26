"""The harbour, the town and the post, cut out of paper. Plates like in cast.py.

    python harbour.py sky far boats town water post       a flat look: $BAKE_TMP/cast-<plate>.png
"""
import math, sys, os
import numpy as np
from draw import S, crook, rr, flat, scallops, K1, K2, K3
from outline import P, rect, disc, poly, line, join, minus, shift, polys

def skyline(x0, x1, y, amp, step, seed, base):
    """A cut horizon: long slow cuts with a few short ones."""
    R = np.random.default_rng(seed); x, pts = x0, []; h = 0
    while x < x1: h = h * .7 + float(R.normal(0, amp)); pts.append((x, y + h)); x += float(R.uniform(.5, 1.5)) * step
    pts.append((x1, y)); return poly((x0, base), *pts, (x1, base))

def sky():
    """The sky with holes: the moon and the stars are cut out, the light is behind them."""
    R = np.random.default_rng(8); stars = []
    for i in range(120):
        x, y = float(R.uniform(-60, 1980)), float(R.uniform(-60, 640)) * float(R.uniform(.5, 1)); r = float(R.choice([1.5, 2.0, 2.6, 3.6], p=[.4, .32, .2, .08]))
        if math.hypot(x - 330, y - 236) > 190: stars.append(disc(x, y, r, n=6))
    moon = disc(330, 236, 78, n=30); o = [S('skysheet', minus(rect(-120, -120, 2160, 1320), moon, *stars), 0, 'sky', seed=2, knf=dict(j=1.2, over=0), grid=60, wave=.10), S('halo', minus(P('M330,96 C420,92 480,160 474,240 C470,330 400,384 322,376 C236,370 184,306 188,228 C194,150 250,100 330,96 Z'), disc(331, 237, 84, n=30)), -.14, 'sky2', seed=3, knf=K1), S('moonpaper', disc(330, 236, 92), .3, 'moonpaper', seed=4, edges=False, wave=.02), S('craters', join(P('M300,196 C316,186 332,196 326,212 C314,222 296,212 300,196 Z'), P('M350,238 C372,230 386,248 372,262 C356,268 342,254 350,238 Z'), P('M306,262 C316,256 326,264 320,274 C312,280 302,272 306,262 Z')), .24, 'tape', edges=False)]
    return dict(sky=o)

def far():
    """Hills, the town across the water, the lighthouse, clouds on their threads."""
    o = {}; R = np.random.default_rng(5)
    hill = join(P('M-60,300 C160,262 330,210 520,196 C700,186 860,240 1010,246 C1200,252 1360,170 1560,150 C1740,134 1880,170 1980,190 L1980,360 L-60,360 Z')); o['hills'] = [S('hill1', hill, .2, 'hill1', seed=2, knf=K1, grid=60), S('hill2', P('M-60,336 C200,300 420,322 660,300 C900,276 1060,300 1300,286 C1560,268 1760,306 1980,280 L1980,372 L-60,372 Z'), .05, 'hill2', seed=3, knf=K1, grid=60)]
    x, y = 180, 960; t = lambda g: shift(g, x, y); lh = P('M-44,0 L-30,-330 L30,-330 L44,0 Z'); o['lighthouse'] = [S('rock', t(P('M-150,30 L-118,-6 L-84,-2 L-60,-26 L58,-24 L92,2 L124,-4 L156,30 Z')), .0, 'hill2', seed=4, knf=K1), S('tower', t(lh), .12, 'white', seed=5, knf=K1), S('bands', t(join(P('M-40.4,-90 L40.4,-90 L36,-150 L-36,-150 Z'), P('M-35,-215 L35,-215 L32.6,-272 L-32.6,-272 Z'))), .04, 'card', seed=6, knf=K1), S('door', t(P('M-12,-26 L-12,-62 C-12,-74 12,-74 12,-62 L12,-26 Z')), .0, 'dark', seed=7, knf=K3), S('gallery', t(P('M-48,-330 L48,-332 L50,-318 L-50,-316 Z')), .0, 'dark', seed=8, knf=K1), S('lantern', t(minus(P('M-26,-330 L-26,-392 L26,-392 L26,-330 Z'), rect(-19, -386, 16, 50), rect(3, -386, 16, 50))), .10, 'dark', seed=9, knf=K3), S('cap', t(P('M-34,-390 L0,-434 L34,-390 Z')), .02, 'card', seed=10, knf=K1), S('ball', t(join(rect(-2, -452, 4, 24), disc(0, -452, 6, n=9))), .02, 'dark', edges=False)]
    for i, (cx, cy, d) in enumerate(((760, 620, 'M-300,14 L-262,-10 L-168,-14 L-132,-40 L-20,-52 L64,-44 L104,-18 L214,-24 L306,2 L262,18 L120,14 L64,32 L-92,28 L-150,16 L-240,24 Z'), (1420, 760, 'M-240,8 L-196,-14 L-96,-12 L-52,-36 L70,-40 L112,-14 L236,-8 L214,12 L80,10 L20,24 L-110,18 L-196,20 Z'), (1700, 560, 'M-160,6 L-120,-12 L-40,-10 L-8,-28 L74,-26 L104,-6 L164,0 L132,14 L20,10 L-30,20 L-128,16 Z'))): o[f'cloud{i}'] = [S(f'cl{i}', shift(P(d), cx, cy, 1.15), .1, 'cloud', seed=20 + i, knf=K1), S(f'clb{i}', shift(P(d), cx - 14, cy + 17, (.74, .52)), .0, 'cloud2', seed=24 + i, knf=K1)]
    return o

def hull(L, h, sheer=.16): return P(f'M0,0 C{L * .3},{h * sheer} {L * .7},{h * sheer} {L},{-h * .16} L{L * .90},{h} L{L * .07},{h * .94} Z')
def boats():
    o = {}; t = lambda g: shift(g, 60, 700)
    # the trawler TANSY: two masts, nets, a wheelhouse
    o['trawler'] = [S('mast', t(join(line([(330, 40), (336, -560)], 11, 1), line([(334, -470), (612, -150)], 7, 1), line([(334, -380), (120, -120)], 6, 1), line([(640, 40), (644, -250)], 9, 1))), .30, 'dark', seed=2, knf=K3), S('stay', t(join(line([(336, -548), (6, 0)], 2.2), line([(336, -548), (770, -14)], 2.2), line([(644, -244), (770, -14)], 2.2), line([(612, -150), (596, 20)], 2.0))), .34, 'dark', edges=False), S('net', t(minus(P('M470,-300 C500,-200 520,-80 500,20 L620,20 C640,-60 640,-110 612,-152 Z'), *[P(f'M{480 + i * 20 + (j % 2) * 10},{-240 + j * 26} l8,11 l-8,11 l-8,-11 Z') for i in range(8) for j in range(10)])), .22, 'grey', seed=3, knf=K3), S('house', t(minus(P('M150,20 L156,-120 L300,-124 L304,20 Z'), rect(172, -102, 34, 42), rect(216, -103, 34, 42), rect(260, -104, 26, 42))), .12, 'white', seed=4, knf=K1), S('houseroof', t(P('M140,-118 L318,-124 L314,-138 L146,-132 Z')), .04, 'dark', seed=5, knf=K1), S('hull', t(hull(772, 128)), .0, 'boat', seed=6, knf=K1), S('stripe', t(P('M4,14 C230,44 540,44 768,0 L764,16 C540,62 230,60 8,32 Z')), -.06, 'white', seed=7, knf=K1), S('anchor', t(join(line([(690, 40), (690, 74)], 5), disc(690, 38, 5, n=9), P('M672,62 C674,84 706,84 708,62 L702,64 C700,76 680,76 678,64 Z'))), -.1, 'dark', edges=False), S('tyres', t(join(*[minus(disc(180 + i * 150, 74, 20, n=16), disc(180 + i * 150, 74, 9, n=12)) for i in range(4)])), -.12, 'dark', seed=8, knf=K3)]
    u = lambda g: shift(g, 1000, 760); o['dinghy'] = [S('dmast', u(line([(150, 30), (154, -420)], 8, 1)), .2, 'dark', seed=10, knf=K3), S('sail', u(minus(P('M162,-410 C250,-300 290,-160 296,-20 L164,-14 Z'), line([(164, -150), (286, -146)], 2.4), line([(164, -280), (240, -276)], 2.4))), .1, 'pale', seed=11, knf=K1), S('jib', u(P('M146,-372 C110,-250 60,-120 24,-20 L146,-16 Z')), .14, 'white', seed=12, knf=K1), S('dhull', u(hull(320, 62)), .0, 'boat2', seed=13, knf=K1)]
    v = lambda g: shift(g, 1420, 800); o['rowing'] = [S('rhull', v(hull(280, 58)), .05, 'wood', seed=14, knf=K1), S('oars', v(join(line([(60, 6), (300, -56)], 6), P('M296,-62 L350,-82 L354,-68 L300,-48 Z'))), -.05, 'kraft', seed=15, knf=K3)]
    w = lambda g: shift(g, 1500, 420); o['buoy'] = [S('bframe', w(minus(P('M-40,90 L-16,-60 L16,-60 L40,90 Z'), P('M-24,70 L-8,-40 L8,-40 L24,70 Z'))), .1, 'card', seed=16, knf=K1), S('bfloat', w(P('M-66,92 L66,90 L52,132 L-50,134 Z')), .0, 'boat2', seed=17, knf=K1), S('blight', w(join(disc(0, -74, 13, n=12), rect(-5, -64, 10, 10))), .05, 'white', seed=18, knf=K3)]
    return o

def town():
    """Little houses. Windows and door are holes: what is behind them decides about the night. Every one is 300 px wide, its foot is its pivot."""
    o = {}; win = lambda x, y, w=26, h=32: minus(rect(x, y, w, h), rect(x + w / 2 - 1.6, y, 3.2, h), rect(x, y + h / 2 - 1.6, w, 3.2))
    kinds = [('M-60,0 L-60,-120 L0,-178 L60,-120 L60,0 Z', 'M-72,-112 L0,-188 L72,-112 L62,-104 L0,-168 L-62,-104 Z', 0), ('M-66,0 L-66,-104 L66,-104 L66,0 Z', 'M-78,-100 L-58,-156 L58,-156 L78,-100 Z', 1), ('M-50,0 L-50,-150 L50,-150 L50,0 Z', 'M-60,-146 L-60,-160 L-44,-160 L-44,-176 L-22,-176 L-22,-190 L22,-190 L22,-176 L44,-176 L44,-160 L60,-160 L60,-146 Z', 2), ('M-62,0 L-62,-112 L62,-140 L62,0 Z', 'M-74,-106 L74,-140 L72,-154 L-76,-120 Z', 3), ('M-56,0 L-56,-128 L-26,-166 L26,-166 L56,-128 L56,0 Z', 'M-68,-122 L-30,-176 L30,-176 L68,-122 L56,-120 L24,-162 L-24,-162 L-56,-120 Z', 4)]
    for k, (body, roof, i) in enumerate(kinds):
        t = lambda g, k=k: shift(g, 200 + k * 375, 470, 2); sort = ('board', 'board3', 'white2', 'board2b', 'grey')[k]; w1 = [(-40, -86), (12, -88)] if k != 2 else [(-34, -122), (8, -122)]
        o[f'home{k}'] = [S(f'hb{k}', t(minus(P(body), *[win(x, y) for x, y in w1], P('M-14,0 L-14,-46 L14,-46 L14,0 Z') if k != 1 else P('M-44,0 L-44,-46 L-16,-46 L-16,0 Z'))), .1, sort, seed=2 + k, knf=K1), S(f'hr{k}', t(P(roof)), .0, 'roof' if k % 2 else 'roof3', seed=8 + k, knf=K1), S(f'hc{k}', t(shift(P('M0,0 L20,0 L20,-34 L0,-34 Z M-4,-34 L24,-34 L24,-42 L-4,-42 Z'), (26, -46, 14, 30, -52)[k], (-150, -150, -184, -138, -166)[k])), .2, 'brick', seed=14 + k, knf=K1)]
        o[f'homedoor{k}'] = [S(f'hd{k}', shift(minus(P('M0,0 L0,-46 L28,-46 L28,0 Z'), disc(23, -22, 2, n=6)), 200 + k * 375, 600, 2), .0, 'leaf2', seed=20 + k, knf=K1)]
    # the same five at once, small, for the slope behind; a church with a clock that has stopped at ten
    c = lambda g: shift(g, 260, 1064); o['church'] = [S('nave', c(minus(P('M40,0 L40,-120 L250,-120 L250,0 Z'), *[P(f'M{74 + i * 56},-30 L{74 + i * 56},-74 C{74 + i * 56},-96 {100 + i * 56},-96 {100 + i * 56},-74 L{100 + i * 56},-30 Z') for i in range(3)])), .1, 'board3', seed=30, knf=K1), S('naveroof', c(P('M34,-116 L62,-182 L262,-182 L262,-116 Z')), .02, 'roof', seed=31, knf=K1), S('ctower', c(minus(P('M-46,0 L-46,-250 L46,-250 L46,0 Z'), disc(0, -206, 24, n=18), P('M-14,-60 L-14,-104 C-14,-124 14,-124 14,-104 L14,-60 Z'))), .0, 'board', seed=32, knf=K1), S('spire', c(P('M-56,-246 L0,-420 L56,-246 Z')), -.08, 'roof3', seed=33, knf=K1), S('cclock', c(join(line([(0, -206), (0, -224)], 3.4), line([(0, -206), (-10, -212)], 4))), -.02, 'dark', edges=False)]
    tr = lambda g: shift(g, 860, 1064); o['tree'] = [S('bare', tr(join(P('M-10,0 L-6,-120 L-40,-190 L-34,-194 L-4,-140 L-2,-220 L-30,-280 L-24,-283 L2,-236 L10,-300 L16,-299 L10,-210 L44,-262 L49,-257 L10,-180 L10,-130 L52,-196 L57,-191 L12,-108 L14,0 Z'))), .0, 'dark', seed=34, knf=K3)]
    return o

def water():
    """Strips of water. Their upper edge is cut in waves; the moon's glitter are slits."""
    o = {}; R = np.random.default_rng(4)
    for i, (y, a, w, h) in enumerate(((40, 5, 46, 150), (230, 7, 64, 170), (440, 10, 88, 190), (670, 13, 118, 200), (910, 17, 160, 210))):
        d = f'M-120,{y + h} L-120,{y} '; x = -120.
        while x < 2040: k = w * float(R.uniform(.86, 1.16)); d += f'C{x + k * .30},{y + a * 1.1} {x + k * .72},{y + a} {x + k * .88},{y - a * .9} C{x + k * .92},{y - a * .4} {x + k * .96},{y} {x + k},{y} '; x += k
        o[f'wave{i}'] = [S(f'w{i}', P(d + f'L{x},{y + h} Z'), .0, f'water{i}', seed=3 + i, knf=dict(j=.8, facet=.8), grid=70, wave=.03)]
    return o

def post():
    o = {}; e = lambda x, y, w, h: P(f'M{x},{y + 2} L{x + w},{y - 1} L{x + w - 1},{y + h} L{x + 2},{y + h - 1} Z')
    # an envelope from behind: body, side flaps, bottom flap, top flap; one shut, one open
    def env(x, y, w, h, open_, tag, seed): b = [S(tag + 'b', e(x, y, w, h), .16, 'envelope', seed=seed, knf=K3), S(tag + 's', join(poly((x, y + 2), (x + w * .5, y + h * .54), (x, y + h)), poly((x + w, y), (x + w * .5, y + h * .54), (x + w, y + h))), .10, 'envelope', seed=seed + 1, knf=K3), S(tag + 'l', poly((x + 2, y + h - 1), (x + w * .46, y + h * .44), (x + w * .54, y + h * .44), (x + w - 1, y + h)), .05, 'envelope', seed=seed + 2, knf=K3)]; f = poly((x, y + 2), (x + w, y - 1), (x + w * .54, y - h * .56), (x + w * .46, y - h * .56)) if open_ else poly((x, y + 2), (x + w, y - 1), (x + w * .54, y + h * .62), (x + w * .46, y + h * .62)); return ([S(tag + 'f', f, .20, 'envelope', seed=seed + 3, knf=K3)] + b) if open_ else b + [S(tag + 'f', f, .0, 'envelope', seed=seed + 3, knf=K3)]
    o['envshut'] = env(60, 60, 460, 290, False, 'a', 3); o['envopen'] = env(600, 240, 460, 290, True, 'b', 10)
    fr = e(1140, 60, 460, 290); o['envfront'] = [S('fr', fr, .1, 'envelope', seed=20, knf=K3), S('stamp', minus(crook(1512, 78, 62, 74, 1, 3), *[disc(1512 + i * 10.3, 78, 3, n=8) for i in range(7)], *[disc(1512 + i * 10.3, 152, 3, n=8) for i in range(7)], *[disc(1512, 78 + i * 10.5, 3, n=8) for i in range(8)], *[disc(1574, 78 + i * 10.5, 3, n=8) for i in range(8)]), .04, 'card', seed=21, edges=False), S('addr', join(rect(1240, 206, 210, 7), rect(1240, 234, 170, 7), rect(1240, 262, 190, 7), rect(1240, 290, 110, 7)), .07, 'dark', edges=False), S('mark', join(*[minus(disc(1480, 120, r, n=40), disc(1480, 120, r - 2.4, n=40)) for r in (40, 28)], *[line([(1380, 100 + i * 13), (1444, 98 + i * 13)], 2.4) for i in range(4)]), .02, 'dark', edges=False)]
    # slips: what is written on them comes in the film
    o['slip'] = [S('slip', minus(P('M60,640 L520,634 L524,900 L494,890 L470,902 L440,892 L410,904 L380,892 L350,903 L318,893 L286,904 L252,893 L220,904 L190,892 L158,903 L126,893 L96,902 L62,892 Z'), disc(292, 662, 9, n=12)), .1, 'white', seed=30, knf=K3, wave=.06)]
    o['card'] = [S('jobcard', minus(P('M600,640 L640,612 L1040,608 L1044,900 L604,904 Z'), disc(650, 644, 12, n=14)), .1, 'kraftcard', seed=31, knf=K1)]
    o['label'] = [S('lab', minus(P('M1140,640 L1176,612 L1470,608 L1474,724 L1178,728 L1142,700 Z'), disc(1172, 670, 9, n=12)), .1, 'white', seed=32, knf=K1)]
    o['stub'] = [S('stub', minus(P('M1140,800 L1600,796 L1604,960 L1142,964 Z'), *[disc(1140 + 0, 812 + i * 15, 4.4, n=8) for i in range(11)]), .1, 'tissue', seed=33, knf=K3)]
    o['string'] = [S('str', join(line([(1660, 60), (1668, 220), (1656, 420), (1670, 620), (1658, 900)], 5)), .1, 'kraft', edges=False)]
    return o

PLATES = dict(sky=sky, far=far, boats=boats, town=town, water=water, post=post)
PIVOT = dict(sky=dict(moon=[330, 236]), far=dict(lighthouse=[180, 960], lamp=[180, 599], cloud0=[760, 620], cloud1=[1420, 760], cloud2=[1700, 560]), boats=dict(trawler=[60, 700], dinghy=[1000, 760], rowing=[1420, 800], buoy=[1500, 512]), town=dict(**{f'home{k}': [200 + k * 375, 470] for k in range(5)}, **{f'homedoor{k}': [200 + k * 375, 600] for k in range(5)}, church=[260, 1064], tree=[860, 1064]), water={f'wave{i}': [0, y] for i, y in enumerate((40, 230, 440, 670, 910))}, post=dict(envshut=[290, 205], envopen=[830, 385], envfront=[1370, 205], slip=[292, 662], card=[650, 644], label=[1172, 670]))

if __name__ == '__main__':
    from draw import FLAT
    FLAT.update(sky='#1f5a66', sky2='#2a6a76', moonpaper='#eef0da', hill1='#2c6570', hill2='#24555f', cloud='#4d8792', cloud2='#6a9ca4', boat='#2b5a66', boat2='#6c5b4a', white2='#b9c8c2', board2b='#4c7880', water0='#24606d', water1='#1f5864', water2='#1b505c', water3='#174853', water4='#13404a', envelope='#e2d8bd', kraftcard='#bca67c')
    out = os.environ.get('BAKE_TMP', '/tmp/bake')
    for n in sys.argv[1:] or PLATES: print(flat([s for v in PLATES[n]().values() for s in v], os.path.join(out, f'cast-{n}.png'), ground='#174650'))
