"""Paper: certificates, stacks, a pile, the register."""
from kit import *
import tex

CW, CH = 3.0, 2.1
def cert(): return mat('white', 'paper', tex=tex.certificate(), grain=.03)
def white(s=1): return mat('white', 'paper', s)
EDGES = ('#F4F1EA', '#E9E3D5', '#DDD5C3', '#F8F6F1')

ramp3 = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))

def seal(r=.25, m='red', ribbon=True):
    """An embossed paper seal with two ribbon tails, lying in the xy plane."""
    n = 26; N = n * 10; Q = np.array([0, .10, .22, .30, .33, .345, .36, .40, .48, .56, .62, .655, .67, .685, .70, .75, .80, .815, .83, .845, .86, .92, .96, .985, 1, 1.0]); th = np.arange(N) * TAU / N   # a polar relief: centre boss, sun rays, ring, scalloped rim
    q = Q[:, None]; pinch = ramp3((q - .84) / .16); R = r * q * (1 + pinch * .060 * np.cos(n * th)); ray = (np.cos(16 * th) > .62) * 1. ; ray = np.convolve(np.concatenate([ray[-2:], ray, ray[:2]]), [.1, .24, .32, .24, .1], 'valid')
    boss = 1 - ramp3((q - .30) / .06); ring = ramp3((q - .66) / .04) * (1 - ramp3((q - .82) / .04)); spokes = ramp3((q - .40) / .05) * (1 - ramp3((q - .60) / .05)) * ray; Z = .046 + .016 * boss + .018 * ring + .013 * spokes - .010 * ramp3((q - .92) / .08); Z = np.broadcast_to(Z, R.shape).copy(); Z[-1] = .008
    V = np.stack([R * np.cos(th), R * np.sin(th), Z], -1)[1:].reshape(-1, 3).tolist() + [(0, 0, .062)]; m0 = len(Q) - 1; F = [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(m0 - 1) for j in range(N)] + [(len(V) - 1, j, (j + 1) % N) for j in range(N)]
    out = [mesh(V, F, mat(m, 'soft'), sm=50, name='seal')]
    if ribbon:
        for s in (-1, 1): out.append(plate([[(-.075, .05), (-.075, -.47), (0, -.40), (.075, -.47), (.075, .05)]], .014, .004, (s * .06, -.02, .001 + .003 * (s > 0)), mat(m, 'soft', .74), (0, 0, s * 19)))
    return out

def bend_point(fn, x, y, h=0, e=1e-3):
    p = Vector(fn(x, y)); n = (Vector(fn(x + e, y)) - p).cross(Vector(fn(x, y + e)) - p).normalized(); return p + n * h, n

@obj('certificate', 'share certificate paper ownership stock security', px=1100, samples=9)
def certificate():
    R = 4.3
    def bend(x, y):  # stands on its long edge: a gentle curve, and one corner that has been handled
        a = x / R; c = max(0, x / (CW / 2) + y / (CH / 2) - 1.12); d = max(0, -x / (CW / 2) - y / (CH / 2) - 1.35); return (R * math.sin(a), y, -R * (1 - math.cos(a)) + .34 * c * c + .3 * d * d)
    st = dict(at=(0, 0, CH / 2 * math.sin(rad(75))), rot=(75, 0, 15)); sheet(CW, CH, bend, .016, cert(), white(), 72, 48, **st); px = lambda u, v: ((u / 1500 - .5) * CW, (.5 - v / 1050) * CH)
    x, y = px(750, 812); p, n = bend_point(bend, x, y, .006); move(move(seal(.225), tuple(p), (math.degrees(-math.asin(n.y)), math.degrees(math.asin(n.x)), 0)), **st)
    slot('name', [xf(bend_point(bend, *px(u, v), .01)[0], **st) for u, v in ((430, 484), (1070, 484), (1070, 562), (430, 562))]); slot('face', [xf(bend(sx * CW / 2, sy * CH / 2), **st) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))])

def stack(n, w=2.1, h=1.47, t=.022, jitter=.03, twist=1.3, stray=.05, face=None, seed=1, z=0):
    """n flat sheets as one mesh, each a little off the last. Returns (object, height)."""
    r = random.Random(seed); v, f, uv, mi = [], [], [], []
    for i in range(n):
        s = r.random() < stray; a = rad(r.gauss(0, twist) + (r.choice([-1, 1]) * r.uniform(5, 13) if s else 0)); dx, dy = r.gauss(0, jitter) + (r.uniform(-.14, .14) if s else 0), r.gauss(0, jitter) + (r.uniform(-.12, .12) if s else 0); c, q = math.cos(a), math.sin(a); th = t * r.uniform(.72, 1.0); k = len(v)
        for zz in (z, z + th): v += [(dx + x * c - y * q, dy + x * q + y * c, zz) for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]
        uv += [(0, 0), (1, 0), (1, 1), (0, 1)] * 2; e = 1 + r.randrange(len(EDGES)); f += [(k + 4, k + 5, k + 6, k + 7), (k + 3, k + 2, k + 1, k)] + [(k + j, k + (j + 1) % 4, k + 4 + (j + 1) % 4, k + 4 + j) for j in range(4)]; mi += [0, 1, e, e, e, e]; z += t
    o = mesh(v, f, face or cert(), uv, name='stack'); [o.data.materials.append(mat(c, 'paper')) for c in EDGES]; o.data.polygons.foreach_set('material_index', mi); return o, z

def tape(w, h, H, m='red', wd=.085):
    """Red tape: a flat band tied once each way round a bundle, with a bow knot on top."""
    M = mat(m, 'soft'); g = .034; out = [box(wd, h + 2 * g, H + 2 * g, (-w * .16, 0, -g), .012, M, 2), box(w + 2 * g, wd, H + 2 * g + .004, (0, h * .05, -g), .012, M, 2)]; x, y, z = -w * .16, h * .05, H + g * 2
    out.append(ball(.055, (x, y, z + .02), M, 24, (1.1, 1, .7)))
    for s in (-1, 1): out.append(tube([(x, y, z + .03), (x + s * .13, y + .06, z + .12), (x + s * .27, y + .02, z + .10), (x + s * .24, y - .07, z + .05), (x, y, z + .02)], .022, M, res=4)); out.append(tube([(x, y, z + .02), (x + s * .10, y - .13, z + .05), (x + s * .17, y - .27, z + .015)], .02, M, res=4))
    return out

def bundle(n=34, seed=1, colour='red', **k): o, H = stack(n, seed=seed, stray=0, jitter=.009, twist=.3, **k); return [o] + tape(2.1, 1.47, H, colour), H

def loose(k, z, seed=3, spread=.12, twist=12, w=2.1, h=1.47, lift=.16):
    """A few curled certificates dropped on a surface."""
    r = random.Random(seed); out = []
    for i in range(k):
        a, b, c, d = (r.uniform(.2, 1) * lift for _ in range(4)); bow = r.uniform(-.02, .05); hw, hh = w / 2, h / 2
        fn = lambda x, y, a=a, b=b, c=c, d=d, bow=bow: (x, y, max(0, bow * (1 - (x / hw) ** 2)) + a * max(0, x / hw + y / hh - 1) ** 2 + b * max(0, -x / hw + y / hh - 1) ** 2 + c * max(0, x / hw - y / hh - 1) ** 2 + .5 * d * max(0, -x / hw - y / hh - 1) ** 2)
        out.append(sheet(w, h, fn, .014, cert(), white(), 28, 20, at=(r.gauss(0, spread), r.gauss(0, spread), z + .012 + i * .03), rot=(0, 0, r.gauss(0, twist))))
    return out, z + k * .03

@obj('certificates-low', 'certificates stack paper few shares', px=900, samples=9)
def certificates_low(): o, z = stack(7, jitter=.06, twist=4, stray=.3, seed=5); move(o, rot=(0, 0, 10)); move(loose(3, z, 8, .07, 7)[0], rot=(0, 0, 6))

@obj('certificates-mid', 'certificates stack paper shares', px=900, samples=9)
def certificates_mid():
    z = 0
    for i, c in enumerate(('red', 'red')): b, H = bundle(30, i + 2, c); move(b, (.05 * i, -.03 * i, z), (0, 0, [9, 2][i])); z += H + .045
    o, z2 = stack(9, jitter=.05, twist=3, stray=.2, seed=9, z=0); move(o, (.02, 0, z), (0, 0, 8)); move(loose(2, z + z2, 21, .06, 6)[0], rot=(0, 0, 10))

@obj('certificates-tower', 'certificates tower stack paper leaning too much paperwork crisis', px=1100, samples=9)
def certificates_tower():
    r = random.Random(5); T = Matrix.Identity(4); lean = [(0, 0), (.6, -.4), (2.1, -1.1), (3.2, -1.8), (3.0, -1.5), (1.2, -1.0), (-.6, -.2)]
    for i in range(7):
        n = [36, 32, 34, 30, 34, 28, 24][i]; tied = i in (0, 2, 3, 5); o, H = stack(n, stray=0 if tied else .08, jitter=.009 if tied else .02, twist=.3 if tied else .9, seed=30 + i); g = [o] + (tape(2.1, 1.47, H) if tied else [])
        L = Matrix.Translation((r.uniform(-.05, .05) + (.05 if i else 0), r.uniform(-.03, .03), 0)) @ Euler((rad(lean[i][1]), rad(lean[i][0]), rad([12, 5, 15, 7, 1, 11, 4][i]))).to_matrix().to_4x4(); T = T @ L
        for q in flat(g): q.matrix_world = T @ q.matrix_world
        T = T @ Matrix.Translation((0, 0, H + (.045 if tied else .004))) @ Euler((0, 0, rad(-[12, 5, 15, 7, 1, 11, 4][i]))).to_matrix().to_4x4()
    for q in flat(loose(3, 0, 12, .05, 9)[0]): q.matrix_world = T @ Euler((0, 0, rad(14))).to_matrix().to_4x4() @ q.matrix_world
    # two that already slid off
    fn = lambda x, y: (x, y, .10 * max(0, x) ** 2 + .12 * max(0, y + .2) ** 2); sheet(2.1, 1.47, fn, .014, cert(), white(), at=(-.55, -1.32, .012), rot=(0, 0, -17)); sheet(2.1, 1.47, lambda x, y: (x, y, .14 * max(0, -x - .3) ** 2), .014, cert(), white(), at=(1.75, -.55, .010), rot=(0, 0, 31)); anchor(0, 0)

@obj('paper-pile', 'paper mess chaos backlog paperwork crisis', px=1100, samples=9)
def paper_pile():
    """Sheets dropped one at a time: each one sags over whatever is already there."""
    r = random.Random(14); G, S = 150, 3.0; H = np.zeros((G, G)); ax = np.linspace(-S, S, G); XX, YY = np.meshgrid(ax, ax, indexing='ij'); faces = [mat('white', 'paper', tex=tex.letter(i), grain=.03) for i in range(4)] + [mat('white', 'paper'), mat('sky', 'paper'), mat('sand', 'paper'), mat('red', 'paper')]; wts = [6, 5, 7, 3, 4, 1.6, 2, .7]; N = 150; n0, m0 = 16, 20; nu, nv = 2 * n0, 2 * m0
    def up2(A):   # twice as fine, straight in between
        P = np.empty((2 * A.shape[0] - 1, A.shape[1])); P[::2] = A; P[1::2] = (A[1:] + A[:-1]) / 2; Q = np.empty((P.shape[0], 2 * P.shape[1] - 1)); Q[:, ::2] = P; Q[:, 1::2] = (P[:, 1:] + P[:, :-1]) / 2; return Q
    look = lambda x, y: H[np.clip(((x + S) / (2 * S) * (G - 1)).round().astype(int), 0, G - 1), np.clip(((y + S) / (2 * S) * (G - 1)).round().astype(int), 0, G - 1)]
    for i in range(N):
        w, h = 1.0, 1.3; k = 1 - i / N; a = r.uniform(0, TAU); q = (.28 + 1.42 * k) * math.sqrt(r.random()); cx, cy, th = q * 1.15 * math.cos(a), q * .95 * math.sin(a), r.uniform(0, TAU); c, s = math.cos(th), math.sin(th); u, v = np.meshgrid(np.linspace(-w / 2, w / 2, n0 + 1), np.linspace(-h / 2, h / 2, m0 + 1), indexing='ij'); X, Y = cx + u * c - v * s, cy + u * s + v * c; B = look(X, Y); Z = np.full_like(B, B.max())
        def sag(Z, B, n, g):
            for _ in range(n): P = np.pad(Z, 1, mode='reflect', reflect_type='odd'); Z = np.maximum(B, (P[2:, 1:-1] + P[:-2, 1:-1] + P[1:-1, 2:] + P[1:-1, :-2]) / 4 - g)
            return Z
        Z = up2(sag(Z, B, 70, .0042)); u, v, X, Y = up2(u), up2(v), up2(X), up2(Y); Z = sag(Z, look(X, Y), 10, .001)
        curl = [r.random() ** 3 * .30 for _ in range(4)]; Z = Z + .010 + sum(cu * np.maximum(0, sx * u / (w / 2) + sy * v / (h / 2) - .95) ** 2 for cu, (sx, sy) in zip(curl, ((1, 1), (-1, 1), (1, -1), (-1, -1))))
        fn = lambda x, y, X=X, Y=Y, Z=Z: tuple(float(A[round((x / w + .5) * nu), round((y / h + .5) * nv)]) for A in (X, Y, Z)); up = r.random() < .84; m = r.choices(faces, wts)[0]; sheet(w, h, fn, .009, m if up else white(), white(), nu, nv)
        lu, lv = (XX - cx) * c + (YY - cy) * s, -(XX - cx) * s + (YY - cy) * c; ins = (abs(lu) <= w / 2) & (abs(lv) <= h / 2); iu, iv = np.clip(((lu / w + .5) * nu).round().astype(int), 0, nu), np.clip(((lv / h + .5) * nv).round().astype(int), 0, nv); H = np.where(ins, np.maximum(H, np.minimum(Z, Z.min() + .5)[iu, iv] + .012), H)
    for x, y, q, sd in ((-1.75, -1.35, .23, 1), (1.62, -1.5, .19, 2), (.25, -1.95, .20, 3)): crumple(q, (x, y, q * .93), sd)
    anchor(0, 0)

def crumple(r, at, seed=1, m=None):
    """A ball of crumpled paper: irregular flat facets, sharp ridges, a few deep folds."""
    g = np.random.default_rng(seed); me = bpy.data.meshes.new('crumple'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); bm.to_mesh(me); v = np.array([q.co for q in bm.verts]); bm.free(); v += g.normal(size=v.shape) * .040; v /= np.linalg.norm(v, axis=1)[:, None]; q = np.zeros(len(v)); tri = lambda x: np.abs(x % 1 - .5) * 2 - .5
    for k in range(5): a = g.normal(size=3); a /= np.linalg.norm(a); q += (.24, .20, .15, .11, .09)[k] * tri((.55, .8, 1.1, 1.6, 2.1)[k] * (v @ a) + g.random())
    q += g.normal(size=len(v)) * .022; me.vertices.foreach_set('co', (v * (r * (1 + q))[:, None]).ravel()); o = bpy.data.objects.new('crumple', me); bpy.context.scene.collection.objects.link(o); me.materials.append(m or white(1.0)); smooth(o, 7); b = bevel(o, r * .012, 2, 9); return move(b, at)

def corner(s=.42, m=None, t=.05):
    """A brass book corner."""
    return plate([[(0, 0), (s, 0), (s * .72, s * .28), (s * .28, s * .72), (0, s)]], t, .014, m=m or mat('brass'))

@obj('register-open', 'register ledger book shareholders list names record', px=1120, samples=9)
def register_open():
    PW, PH, T = 1.95, 2.75, .34; parts = []; clo = mat('cobalt', 'leather', .72); L = 13
    parts += [slab(rr(PW + .13, PH + .22, .05), .075, .026, (s * (PW + .13) / 2 + s * .055, 0, 0), clo) for s in (-1, 1)] + [slab(rr(.24, PH + .22, .03), .05, .02, (0, 0, 0), mat('cobalt', 'leather', .55))]
    for sx in (-1, 1):
        for sy in (-1, 1): c = corner(.40); c.scale = (-sx, -sy, 1); bpy.context.view_layer.update(); parts.append(move(c, (sx * (PW + .13 + .067), sy * (PH / 2 + .122), .035), (0, 0, 0)))
    def page(side, k, W):  # height of layer k of a half: dips into the gutter, swells, then falls to the edge
        tot = T * (1.0 if side > 0 else .74); b = k / L
        def fn(x, y): u = max(0, min(1, x / W + .5)); u = u if side > 0 else 1 - u; g = 1 - math.exp(-u * 11); hump = .19 * math.exp(-((u - .17) / .17) ** 2); return (side * (.012 + u * W * (1 - .022 * b) + (1 - b) * .02), y, .08 + b * (tot * (.30 + .70 * g) + hump * tot * 1.5 - .05 * u * u) + .004 * math.sin(u * 7 + b * 5) * b)
        return fn
    r = random.Random(2); tx = {1: mat('white', 'paper', tex=tex.ledger('right', blank=9), grain=.03), -1: mat('white', 'paper', tex=tex.ledger('left', seed=2), grain=.03)}
    for s in (-1, 1):
        tot = T * (1.0 if s > 0 else .74)
        for k in range(1, L + 1): j = r.uniform(-.012, .012); parts.append(sheet(PW, PH - abs(j), page(s, k, PW), tot / L * .93, tx[s] if k == L else white(), mat(EDGES[k % 4], 'paper'), 44, 10, at=(0, j, 0)))
    f = page(1, L, PW); rib = [(.02, PH / 2 + .02, f(-PW / 2, 0)[2] + .02)] + [(.10 + .05 * i, PH / 2 - .35 - i * .42, f(-PW / 2 + .10 + .05 * i, 0)[2] + .022) for i in range(7)]; rib += [(.44, -PH / 2 - .16, f(-PW / 2 + .44, 0)[2] - .05), (.47, -PH / 2 - .30, .12)]
    parts.append(ribbon(rib, .10, mat('red', 'soft'))); q = lambda u, v: f((u / 1000 - .5) * PW, (.5 - v / 1300) * PH); st = dict(at=(0, .10, .690), rot=(24, 0, 13))
    slot('line', [xf(Vector(q(u, v)) + Vector((0, 0, .012)), **st) for u, v in ((112, 672), (600, 672), (600, 726), (112, 726))]); slot('right', [xf(q(*p), **st) for p in ((110, 112), (1000, 112), (1000, 1290), (110, 1290))]); move(parts, **st)
    # a low oak rest so the page faces the reader
    pr = [(-1.34, .012), (1.46, .012), (1.46, 1.24), (1.36, 1.27), (-1.34, .07)]; w = plate([pr], 2.6, .03, m=mat('oak', 'plaster')); move(w, rot=(90, 0, 90)); move(w, (-1.3, 0, 0)); move([w, box(2.7, .10, .24, (0, -1.38, .0), .03, mat('oak', 'plaster', .85))], (0, .10, 0), (0, 0, 13)); anchor(0, 0)

def ribbon(pts, w, m, t=.012):
    """A flat strip following points, width across x."""
    P = np.array(spline(pts, 6)); n = len(P); return sheet(w, 1, lambda x, y: tuple(P[min(n - 1, round((.5 - y) * (n - 1)))] + np.array([x, 0, 0])), t, m, nu=2, nv=n - 1)

@obj('register-closed', 'register ledger book closed record', px=960)
def register_closed():
    W, H, T = 2.1, 2.9, .52; clo = mat('cobalt', 'leather', .72); o = [slab(rr(W, H, .05), .08, .028, (0, 0, z), clo) for z in (0, T + .08)]
    r = random.Random(8); o += [box(W - .16 - r.uniform(0, .012), H - .18 - r.uniform(0, .012), T / 16 * .94, (.035 + r.uniform(-.006, .006), r.uniform(-.006, .006), .08 + i * T / 16), .008, mat(EDGES[i % 4], 'paper'), 1) for i in range(16)]
    sp = [(-W / 2 + .02 + .13 * -math.sin(math.pi * i / 14), (T + .16) * i / 14) for i in range(15)] + [(-W / 2 + .10, T + .16), (-W / 2 + .10, 0)]; s = plate([[(x, z) for x, z in reversed(sp)]], H, .02, m=mat('cobalt', 'leather', .6)); o.append(move(move(s, (0, 0, -H / 2)), rot=(90, 0, 0)))
    for y in (-1.05, -.5, .5, 1.05): b = tube([(-W / 2 + .06 - .16 * math.sin(math.pi * i / 12), y, .012 + (T + .136) * i / 12) for i in range(13)], .032, mat('cobalt', 'leather', .5), curve=False); o.append(b)
    for sx, sy in ((1, 1), (1, -1)): c = corner(.44, t=.03); c.scale = (-1, -sy, 1); bpy.context.view_layer.update(); o.append(move(c, (W / 2 + .008, sy * (H / 2 + .008), T + .145)))
    o += [slab(rr(1.25, .74, .05), .016, .006, (.05, .52, T + .16), mat('white', 'paper')), slab(rr(1.13, .62, .03), .004, .001, (.05, .52, T + .176), mat('cobalt', 'soft')), slab(rr(1.09, .58, .02), .006, .001, (.05, .52, T + .176), mat('white', 'paper'))]; Z = T + .19
    o.append(ribbon([(.62, 1.3, T + .06), (.62, 1.0, T + .06), (.62, -1.2, T + .06), (.63, -1.42, T + .05), (.66, -1.60, .30), (.70, -1.72, .06), (.74, -1.95, .02)], .11, mat('red', 'soft'))); st = dict(rot=(0, 0, 24)); slot('label', [xf(p, **st) for p in ((-.47, .79, Z), (.57, .79, Z), (.57, .25, Z), (-.47, .25, Z))]); move(o, **st); anchor(0, 0)
