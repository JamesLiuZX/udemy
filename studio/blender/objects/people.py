"""Peg people: turned wooden figures with a head and shoulders."""
from kit import *

SHOULDERS = [(.455, .07), (.445, .22), (.418, .52), (.415, .80), (.458, 1.06), (.500, 1.24), (.492, 1.38), (.415, 1.52), (.275, 1.61), (.165, 1.65), (.135, 1.69)]
FLAT = .80  # shoulders are wider than they are deep
def _profile(): return [(0, .03), (.40, .03), (.44, .045)] + [(r, z) for r, _, z in spline([(r, 0, z) for r, z in SHOULDERS], 6)] + [(.13, 1.74), (0, 1.74)]

def peg(body='red', head=None, at=(0, 0, 0), turn=0, scale=1, tilt=0, finish='soft'):
    """One figure, 2.3 units tall, facing -y."""
    b = lathe(_profile(), mat(body, finish), sharp=60); h = ball(.325, (0, 0, 0), mat(head or body, finish), scale=(1, 1, 1.06)); f = lathe([(0, 0), (.425, 0), (.425, .06), (0, .06)], mat(body, 'rubber', .55), .015)
    for o in (b, f): o.scale.y = FLAT
    h.location.z = 2.0; h.location.y = -.01; bpy.context.view_layer.update(); return move([b, h, f], at, (0, tilt, turn), scale)

for _c in ('red', 'cobalt', 'green', 'white', 'ink', 'sand', 'sky'):
    def _f(c=_c): peg(c, turn=8)
    obj('person-' + {'cobalt': 'blue'}.get(_c, _c), 'person people holder customer', px=877)(_f)

def suit(at=(0, 0, 0), turn=8, jacket='ink', tie='red', head='sand'):
    """A peg person in a jacket, shirt and tie. The clothes are shells of the body, cut to shape in the front view."""
    prof = np.array([(0, .03)] + _profile()[1:-1] + [(0, 1.74)]); top = [(0, .45)] + [tuple(q) for q in prof if q[1] > .5] + [(0, 1.74)]; out = peg(jacket, head, finish='soft')
    chest = lambda p: sd.poly(np.stack([np.hypot(p[:, 0], p[:, 1] / FLAT), p[:, 2]], 1), top) * (.5 + .5 * FLAT)   # the upper body only: a quarter of the work
    def shell(pts, off, m, res=.0042, soft=.012):
        q = np.array(pts); lo, hi = q.min(0) - .03, q.max(0) + .03; box = (lo[0], -.52, lo[1]), (hi[0], -.04, hi[1]); return blob(lambda p: smax(smax(chest(p) - off, sd.poly(p[:, [0, 2]], pts), soft), p[:, 1] + .06, .01), *box, m, int(max(np.subtract(box[1], box[0])) / res))
    W, T, L = mat('white', 'plaster'), mat(tie, 'soft'), mat(jacket, 'soft', 1.35 if jacket == 'ink' else .82); mirror = lambda pts, s: [(s * x, z) for x, z in (pts if s > 0 else pts[::-1])]
    out.append(shell([(-.20, 1.71), (0, .90), (.20, 1.71)], .012, W, .006))                                                                                            # shirt
    out.append(shell(round_corners([(-.042, 1.52), (.042, 1.52), (.086, 1.05), (0, .925), (-.086, 1.05)], [.01, .01, .02, .012, .02], 4, True), .036, T))             # tie
    wedge = round_corners([(-.054, -.080), (.054, -.080), (.080, .070), (-.080, .070)], .020, 4, True); knot = blob(lambda p: smax(sd.poly(p[:, [0, 2]], wedge), np.abs(p[:, 1]) - .042, .05), (-.11, -.07, -.11), (.11, .07, .10), T, 64); out.append(move(move(knot, rot=(-28, 0, 0)), (0, -.352, 1.512)))   # knot
    for s in (-1, 1):
        out.append(shell(mirror(round_corners([(.026, 1.600), (.120, 1.695), (.200, 1.640), (.212, 1.520), (.150, 1.395)], [.010, .02, .03, .03, .012], 4, True), s), .046, W))   # collar: one clean point each side
        out.append(shell(mirror(round_corners([(.150, 1.69), (.205, 1.65), (.338, 1.400), (.236, 1.350), (.296, 1.270), (.008, .84), (0, .93), (.130, 1.40)], [.01, .02, .016, .004, .016, .01, .004, .06], 4, True), s), .030, L))   # lapels, one deep notch
    out.append(shell([(-.004, .60), (.004, .60), (.004, .88), (-.004, .88)], .006, mat(jacket, 'soft', .5), .003, .003))
    for z in (.76, .56): out.append(ball(.032, (.045, -.335 - .02 * (z < .6), z), mat('brass'), 24, (1, .5, 1)))
    out += [shell(round_corners([(.205, 1.085), (.352, 1.122), (.352, 1.178), (.205, 1.141)], .008, 3, True), .024, W), shell(round_corners([(.193, 1.050), (.364, 1.093), (.364, 1.130), (.193, 1.087)], .005, 2, True), .034, L)]; return move(out, at, (0, 0, turn))   # pocket square, folded flat, and its welt

@obj('person-suit', 'person banker manager business', px=898)
def person_suit(): suit()

@obj('crowd', 'people crowd holders shareholders public', px=1120)
def crowd():
    r = random.Random(11); kit = {c: peg(c) for c in ('white', 'sand', 'sky', 'red', 'cobalt', 'green', 'ink')}; pts = []; n = 25; c, s = math.cos(rad(AZ)), math.sin(rad(AZ))
    for i in range(n):   # a sunflower pattern, evenly loose, squashed into an oval that lies across the view
        q, a = math.sqrt((i + .6) / n), i * rad(137.508) + .5; x, y = 3.55 * q * math.cos(a) + r.uniform(-.10, .10), 2.55 * q * math.sin(a) + r.uniform(-.10, .10); pts.append((x * c - y * s, x * s + y * c))
    cols = ['white'] * 7 + ['sand'] * 5 + ['sky'] * 4 + ['red'] * 3 + ['cobalt'] * 3 + ['green'] * 2 + ['ink'] * 1; r.shuffle(cols)
    for (x, y), c in zip(pts, cols): move(copy(kit[c]), (x, y, 0), (0, 0, r.uniform(-28, 34)), r.uniform(.93, 1.05))
    for v in kit.values(): [bpy.data.objects.remove(o) for o in v]
