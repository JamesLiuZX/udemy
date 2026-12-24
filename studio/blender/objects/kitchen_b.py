"""The kitchen table, second box: the orange that rolls, its skewer, the peel in one curl, the orange without it and one segment of it, three steps of a weevil, a cork with
pins, a woolly hat, a paper parasol, toast crumbs and two leaves of an orange tree.

What one paint cannot do is wired by hand in Skin. Whatever is thin and many (threads, yarn, hairs, ribs) is one mesh out of wires().
"""
import kit
from kit import *
from table import prop, REG
import orange

unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
soft = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))


# ------------------------------------------------------------------ paints and meshes
class Skin:
    """A paint wired by hand. Numbers, sockets and #colours go in alike, and every method gives back a socket."""
    def __init__(s, rough=.5, spec=.4, coat=0, crough=.2, sss=0, radius=(1, .45, .15), depth=.06, sheen=0):
        s.m = bpy.data.materials.new('skin'); s.m.use_nodes = True; s.nt = s.m.node_tree; s.I = s.nt.nodes['Principled BSDF'].inputs; s.last = None; s.co = kit._node(s.nt, 'ShaderNodeTexCoord').outputs['Object']
        for k, v in {'Roughness': rough, 'Specular IOR Level': spec, 'Coat Weight': coat, 'Coat Roughness': crough, 'Subsurface Weight': sss, 'Subsurface Radius': radius, 'Subsurface Scale': depth, 'Sheen Weight': sheen}.items(): s.I[k].default_value = v
    def put(s, q, v):
        if isinstance(v, bpy.types.NodeSocket): s.nt.links.new(v, q)
        elif v is not None: q.default_value = (*lin(v), 1) if isinstance(v, str) else v
    def node(s, t, *ins, **k): n = kit._node(s.nt, t, **k); [s.put(n.inputs[i], v) for i, v in enumerate(ins)]; return n.outputs[0]
    def noise(s, scale, detail=3, rough=.55, v=None): return s.node('ShaderNodeTexNoise', s.co if v is None else v, Scale=scale, Detail=detail, Roughness=rough)
    def cells(s, scale, v=None, rnd=1.0): return s.node('ShaderNodeTexVoronoi', s.co if v is None else v, Scale=scale, Randomness=rnd)
    def scaled(s, *k, v=None): return s.node('ShaderNodeVectorMath', s.co if v is None else v, k, operation='MULTIPLY')
    def step(s, x, a, b, lo=0, hi=1): return s.node('ShaderNodeMapRange', x, a, b, lo, hi, interpolation_type='SMOOTHSTEP')
    def calc(s, op, *v): return s.node('ShaderNodeMath', *v, operation=op)
    def mix(s, f, a, b, how='MIX'): n = kit._node(s.nt, 'ShaderNodeMix', data_type='RGBA', blend_type=how); [s.put(n.inputs[i], v) for i, v in ((0, f), (6, a), (7, b))]; return n.outputs[2]
    def parts(s, v=None): n = kit._node(s.nt, 'ShaderNodeSeparateXYZ'); s.put(n.inputs[0], s.co if v is None else v); return n.outputs[0], n.outputs[1], n.outputs[2]
    def facing(s, a=.2, b=1, hi=1): n = kit._node(s.nt, 'ShaderNodeLayerWeight', Blend=.5); return s.step(n.outputs['Facing'], a, b, 0, hi)
    def painted(s, name='col'): n = kit._node(s.nt, 'ShaderNodeVertexColor', layer_name=name); return n.outputs['Color']
    def each(s): return kit._node(s.nt, 'ShaderNodeObjectInfo').outputs['Random']      # a number of its own for every copy
    def bump(s, h, strength, dist): n = kit._node(s.nt, 'ShaderNodeBump', Strength=strength, Distance=dist); s.put(n.inputs['Height'], h); s.put(n.inputs['Normal'], s.last); s.last = n.outputs[0]
    def done(s, colour): s.put(s.I['Base Color'], colour); s.put(s.I['Normal'], s.last); return s.m


def pith(warm=0, glow=0):
    """The white under the skin of an orange: spongy, a little yellow in the hollows. glow: for a place so deep between the segments that hardly any light gets there."""
    s = Skin(.78, .22, sss=.22, radius=(1, .78, .5), depth=.05); a, b = s.noise(4.5, 5, .62), s.noise(30, 4, .7); s.bump(a, .55, .035); s.bump(b, .60, .010); s.put(s.I['Emission Color'], '#FFE9C8'); s.I['Emission Strength'].default_value = glow; return s.done(s.mix(s.step(a, .36, .68), '#FBF6EA' if not warm else '#FAEFD6', '#F3E3C2' if not warm else '#F2D9A6'))


def waves(seed, n=7):
    """A cheap slow noise, sines in random directions: about -1.5 to 1.5 for an (N, 3) array of points."""
    g = np.random.default_rng(seed); K = unit(g.normal(size=(n, 3))) * g.uniform(.6, 1.7, (n, 1)); a = g.uniform(0, TAU, n); return lambda p: np.sin(np.asarray(p, float) @ K.T + a).sum(-1) / n ** .5


def drift(s, seed, k=1): return waves(seed)(np.stack([np.asarray(s, float) * k, np.full(len(s), .3), np.full(len(s), .7)], -1))


def net(V, F, m=None, sm=180, col=None, mi=None, name='net'):
    """A mesh straight from arrays, for the big ones: V (points, 3), F (quads, 4), col a linear colour for every point, mi a paint for every quad out of the list m."""
    F = np.asarray(F, np.int32); me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', np.asarray(V, np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); me.update(calc_edges=True)
    if col is not None: a = me.color_attributes.new(name='col', type='FLOAT_COLOR', domain='POINT'); a.data.foreach_set('color', np.concatenate([col, np.ones((len(col), 1))], 1).astype(np.float32).ravel())
    o = kit._link(me, name); [me.materials.append(q) for q in (m if isinstance(m, (list, tuple)) else [m]) if q]
    if mi is not None: me.polygons.foreach_set('material_index', np.asarray(mi, np.int32))
    return smooth(o, sm)


def wires(P, r, m, ref=(.31, .52, .80), k=6, plies=0, twist=0):
    """Many thin bars in one mesh. P (bars, points, 3). r: a radius, or one for every point. ref: a direction, or one for every point, from which the sides of a bar are counted. plies and twist turn it into yarn."""
    P = np.asarray(P, float); B, n = P.shape[:2]; T = unit(np.gradient(P, axis=1)); R = np.broadcast_to(np.asarray(ref, float), P.shape); e = unit(R - (R * T).sum(-1, keepdims=True) * T); g = np.cross(T, e); a = TAU * np.arange(k) / k; q = np.broadcast_to(np.asarray(r, float), (B, n))[..., None] * np.ones(k)
    if plies: s = np.concatenate([np.zeros((B, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); q = q * (1 + .16 * np.cos(plies * a - twist * s[..., None]))
    V = P[:, :, None] + q[..., None] * (np.cos(a)[:, None] * e[:, :, None] + np.sin(a)[:, None] * g[:, :, None]); i = np.arange(B)[:, None, None] * n * k + np.arange(n - 1)[None, :, None] * k; j = np.arange(k); l = (j + 1) % k; return net(V.reshape(-1, 3), np.stack([i + j, i + l, i + k + l, i + k + j], -1).reshape(-1, 4), m)


def shell(G, t, m, back=None, col=None, sm=60):
    """A thin skin over a grid of points (rows, columns, 3), t thick; the grid is its upper side (rows along x, columns towards -y). back: the paint of the underside and the edges."""
    G = np.asarray(G, float); a, b = G.shape[:2]; k = a * b; N = unit(np.cross(np.gradient(G, axis=1), np.gradient(G, axis=0))); V = np.concatenate([G.reshape(-1, 3), (G - N * np.broadcast_to(t, (a, b))[..., None]).reshape(-1, 3)]); top = (np.arange(a - 1)[:, None] * b + np.arange(b - 1)).reshape(-1, 1) + np.array([0, 1, b + 1, b])
    ring = np.r_[np.arange(b), np.arange(1, a) * b + b - 1, (a - 1) * b + np.arange(b - 2, -1, -1), np.arange(a - 2, 0, -1) * b]; nx = np.roll(ring, -1); F = np.concatenate([top, k + top[:, ::-1], np.stack([k + ring, k + nx, nx, ring], 1)]); return net(V, F, [m, back or m], sm, None if col is None else np.concatenate([col.reshape(-1, 3)] * 2), np.arange(len(F)) >= len(top))


def curve(P, step):
    """The smoothest line through points (a natural cubic spline), walked in equal steps. Columns after x and y go along."""
    P = np.asarray(P, float); d = lambda Q: np.linalg.norm(np.diff(Q[:, :2], axis=0), axis=1); t = np.r_[0, np.cumsum(d(P))]; h = np.diff(t); n = len(P); A = np.eye(n); b = np.zeros_like(P)
    for i in range(1, n - 1): A[i, i - 1:i + 2] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]; b[i] = 6 * ((P[i + 1] - P[i]) / h[i] - (P[i] - P[i - 1]) / h[i - 1])
    M = np.linalg.solve(A, b); u = np.linspace(0, t[-1], 9000); k = np.clip(np.searchsorted(t, u, 'right') - 1, 0, n - 2); a, c, H = (t[k + 1] - u)[:, None], (u - t[k])[:, None], h[k][:, None]
    Q = (M[k] * a ** 3 + M[k + 1] * c ** 3) / (6 * H) + (P[k] / H - M[k] * H / 6) * a + (P[k + 1] / H - M[k + 1] * H / 6) * c; s = np.r_[0, np.cumsum(d(Q))]; w = np.linspace(0, s[-1], int(s[-1] / step) + 1); return np.stack([np.interp(w, s, Q[:, i]) for i in range(P.shape[1])], 1)


# ------------------------------------------------------------------ 1 and 2: the orange that rolls, and its skewer
def lying(): return move(flat(orange.turning(pins=False, line=False)), (0, 0, .97), (-34, 26, 0))      # exactly as in 'orange-top'


@prop('orange-roll', 'top', R=300)
def orange_roll():
    """The orange from above, one full turn to the right in 24 frames. It has gone 6.28 units (once round itself) when it is back at frame 0."""
    return lying()
REG['orange-roll']['reel'] = dict(n=24, cols=6, axis='Y', about=(0, 0, .97), size=2.08)


@prop('orange-shadow', 'top', R=300, pad=1.75)
def orange_shadow():
    """Only the shadow of that orange. It stays the same while the orange turns."""
    o = lying(); [setattr(q, 'visible_camera', False) for q in o]; return o


@prop('skewer-long', 'side', R=330, pad=.12, shadow=0)
def skewer_long():
    """The whole skewer, leaning as it does in the orange. The anchor is the middle of the orange."""
    anchor(*orange.C); return orange.leaned(orange.skewer(-orange.DOWN - .12, orange.UP, True))


# ------------------------------------------------------------------ 3: the peel
def spiral(EL, ER, full=2.1, a=(.16, .295, .145), tail=.32, step=.012):
    """The middle line of a peel laid flat: a double spiral, out of the left eye and into the right one. Columns x, y and u, the turns walked so far: 0 in the left eye, 2.1 in the middle, 3.9 in the right eye."""
    EL, ER = np.array(EL), np.array(ER); D = ER - EL; am = math.atan2(D[1], D[0]); r = lambda t: a[0] + a[1] * t + a[2] * t * t; k = np.linalg.norm(D) / 2 / r(full) - 1; q = lambda t, g, e: r(t) * (1 + k * (t / full) ** 2) * (1 + .05 * math.cos(2 * (g - e))); at = lambda E, t, g, e, u: (*(E + q(t, g, e) * np.array([math.cos(g), math.sin(g)])), u)
    return curve([at(EL, t, am + TAU * (full - t), 1.9, t) for t in np.arange(0, full - .16, .04)] + [(*(EL + ER) / 2, full)] + [at(ER, t, am + math.pi + TAU * (full - t), 1.0, 2 * full - t) for t in np.arange(full - .16, tail, -.04)], step)


@prop('peel', 'top', R=260, pad=.75)
def peel():
    """An orange skin taken off in one ribbon. It begins with the round cap that carries the green button, crosses over in the middle, stands up and falls open on the right, and ends in a point."""
    EL, ER = (-1.50, .13), (1.50, -.13); Q = spiral(EL, ER); u, ds = Q[:, 2], .012; s = np.arange(len(Q)) * ds; j = int(np.searchsorted(u, 1.0)); P = np.c_[Q[:, :2], np.zeros(len(Q))]; T = unit(np.gradient(P, axis=0)); up = np.array([0, 0, 1.]); L = np.cross(up, T); rad_ = P - np.array([*EL, 0]); rc = np.linalg.norm(rad_, axis=1); f = soft((u - 1) / .5)[:, None]; L = unit(L * f + unit(rad_) * (1 - f))
    blur = lambda y, w: np.convolve(np.pad(y, 4 * int(w / ds), mode='edge'), (lambda x: x / x.sum())(np.exp(-.5 * (np.arange(-4 * int(w / ds), 4 * int(w / ds) + 1) * ds / w) ** 2)), 'valid'); key = lambda k, w=.10: blur(np.interp(u, *np.array(k, float).T), w)
    Rc = key([(0, 1.6), (1, 1.6), (1.5, .85), (4, .70)]); Rc[:j + 1] = 1.6; roll = key([(1, 22), (1.22, 33), (1.45, 54), (1.62, 57), (1.80, 27), (1.95, 8), (2.1, -2), (2.25, -9), (2.38, -24), (2.50, -90), (2.62, -143), (2.78, -139), (2.92, -64), (3.07, -36), (3.36, -26), (3.56, -46), (3.70, -118), (3.88, -150)], .15) + 3.5 * drift(s, 3, 1.1) * soft((u - 1.2) / .4)
    f = soft((u - 1) / .22); b = np.radians(roll) * f + np.arcsin(np.clip(rc / 1.6, 0, .9)) * (1 - f); w = key([(0, .47), (1, .45), (1.55, .50), (2.1, .52), (2.7, .50), (3.15, .45), (3.55, .34), (3.76, .22), (3.88, .03)], .05) * (1 + .065 * drift(s, 5, 1.5) + .022 * drift(s, 6, 7)); th = key([(0, .115), (3.2, .11), (3.88, .045)]); eL, eR = (key([(0, 1), (3.4, 1), (3.88, .3)]) * (.036 + .013 * drift(s, q, 2.1)) for q in (7, 8)); lift = key([(1, 0), (1.38, 0), (1.55, .05), (1.75, .02), (1.95, .10), (2.12, .22), (2.3, .05), (2.5, 0), (3.5, 0), (3.88, .10)])
    q1, q0 = w / 2, -w / 2; pole = -Rc * b; col = np.r_[np.arange(j + 1), np.arange(j, len(Q))]; first = np.arange(len(col)) <= j; q0 = np.where(first, pole[col], q0[col]); eR = np.where(first, 0, eR[col]); q1, eL, h, B_, R_ = q1[col], eL[col], th[col], b[col], Rc[col]; k = np.clip((q1 - q0) / .16, .1, 1)      # the first turn is the cap: its inner side is the pole itself
    n = 21; o, z, z1 = np.zeros(len(col)), np.zeros(len(col)), np.ones(len(col)); lump = waves(9)
    rows = [(q0, .014 * z1, 0), (q0 + .005 * k, .005 * z1, 0)] + [(q0 + .016 * k + (q1 - q0 - .032 * k) * i / (n - 1), z, 0) for i in range(n)] + [(q1 - .005 * k, .005 * z1, 0), (q1, .014 * z1, 0), (q1 + .003, .030 * z1, 2), (q1 + .40 * eL, .042 * z1, 1), (q1 + .85 * eL, .55 * h + .01, 1), (q1 + eL, h - .030, 1), (q1 + .80 * eL, h - .008, 1), (q1 + .20 * eL - .012 * k, h, 1)]
    rows += [(q1 - .05 * k - (q1 - q0 - .10 * k) * i / 15, h * (1 + .07 * lump(np.stack([s[col] * 5, o + i * .55, o], -1))), 1) for i in range(16)] + [(q0 - .20 * eR + .012 * k, h, 1), (q0 - .80 * eR, h - .008, 1), (q0 - eR, h - .030, 1), (q0 - .85 * eR, .55 * h + .01, 1), (q0 - .40 * eR, .042 * z1, 2), (q0 - .003 * ~first, .030 * z1, 0)]
    q, d = np.stack([r[0] for r in rows], 1), np.stack([r[1] for r in rows], 1); Lc, a = L[col], q / R_[:, None]; B = np.cos(B_)[:, None] * Lc - np.sin(B_)[:, None] * up; N = np.sin(B_)[:, None] * Lc + np.cos(B_)[:, None] * up; X = B[:, None] * (R_[:, None] * np.sin(a) - d * np.sin(a))[..., None] - N[:, None] * (R_[:, None] * (1 - np.cos(a)) + d * np.cos(a))[..., None]
    low = -X[..., 2].min(1); H = low[j] + 1.6 * (1 - math.cos(b[j])); zc = low + lift[col]; zc[j + 1:] = blur(zc[j + 1:], .09); f = soft((s[col] - s[j]) / .25); zc = np.where(first, H - 1.6 * (1 - np.cos(B_)), zc * f + (low + 0) * (1 - f)); X = X + P[col][:, None] + zc[:, None, None] * up
    X = np.concatenate([X[:1].mean(1, keepdims=True).repeat(X.shape[1], 1), X, X[-1:].mean(1, keepdims=True).repeat(X.shape[1], 1)]); S, K = X.shape[:2]; i = np.arange(S - 1)[:, None] * K; j_ = np.arange(K); l = (j_ + 1) % K; F = np.stack([i + j_, i + K + j_, i + K + l, i + l], -1).reshape(-1, 4); mi = np.tile([r[2] for r in rows], S - 1)
    skin = net(X.reshape(-1, 3), F, [orange.peel(), pith(), mat('#F6B65A', 'soft')], 42, mi=mi); button = lathe([(0, .955), (.115, .962), (.10, .992), (.045, 1.0), (0, 1.0)], mat('#6F7B36', 'soft', .8), .006, mod=lambda a, z: 1 + .30 * math.cos(5 * a), seg=120); move(button, (*EL, H - .967), (0, 0, 20)); return move([skin, button], scale=1.04)


# ------------------------------------------------------------------ 4: the orange without its skin
def flesh(bend=0):
    """Segments of an orange: juice sacs that show through a thin pale skin, with ragged white along the thin edge, at the tips and here and there. bend: as in wedge()."""
    s = Skin(.33, .46, .30, .20, sss=.34, radius=(1, .40, .08), depth=.11); r = s.calc('MULTIPLY', s.each(), 9.0); v = s.node('ShaderNodeVectorMath', s.co, s.node('ShaderNodeCombineXYZ', r, r, r), operation='ADD'); wall = s.step(s.cells(1, s.scaled(4.6, 12.5, 12.5, v=v), .9), .30, .85); slow = s.noise(2.2, 2, .5, v); rag = s.calc('SUBTRACT', s.noise(1, 5, .68, s.scaled(10, 10, 5, v=v)), .5); x, _, z = s.parts(); z = s.calc('ABSOLUTE', z)
    c = s.mix(s.step(slow, .3, .7), '#F27A10', '#F8931F'); c = s.mix(s.calc('MULTIPLY', wall, .50), c, '#FCBA5A'); c = s.mix(s.facing(.35, 1.0, .34), c, '#FCD39C'); edge = s.step(s.calc('ADD', s.calc('MULTIPLY_ADD', s.calc('MULTIPLY', z, z), bend, x), s.calc('MULTIPLY', rag, .34)), .155, .075, 0, .92); tip = s.step(s.calc('ADD', z, s.calc('MULTIPLY', rag, .55)), .70, .86, 0, .85); stay = s.step(s.noise(1, 4, .62, s.scaled(8, 8, 2.6, v=v)), .59, .70, 0, .72)
    w = s.calc('MAXIMUM', s.calc('MAXIMUM', edge, tip), stay); s.bump(wall, .20, .02); s.bump(w, .5, .012); return s.done(s.mix(w, c, '#FBF1DE'))


SEG = .92                       # the radius of the orange without its skin
def wedge(h, seed, bend=0, res=110):
    """One segment with its thin edge on the z axis, pointing along +x. h: half its angle. bend: its tips curl back towards the thin edge."""
    w, R = waves(seed), SEG
    def f(p): q = p.copy(); q[:, 0] += bend * q[:, 2] ** 2; d = sd.egg(q, (0, 0, 0), (R, R, R * .95)); e = np.abs(q[:, 1]) * math.cos(h) - q[:, 0] * math.sin(h) + .012; return smax(smax(d, e, .24), .06 - q[:, 0], .10) + .008 * w(q * 3.4)
    y = R * math.sin(h) + .06; return f, blob(f, (-.05 - bend, -y, -R), (R + .05, y, R), None, res)


def vary(g, r, n, k=9): return r * np.clip(.66 + .30 * drift(np.linspace(0, 1, n), int(g.integers(1e6)), k), .22, 1.25)      # a thread is never the same thickness for long


@prop('orange-peeled', 'top', R=300, pad=1.75)
def orange_peeled():
    """The same orange, peeled and opened a little. Nine of its ten segments: the gap looks down and to the left."""
    g = np.random.default_rng(12); F, W = flesh(), mat('#FBF3E1', 'plaster', 1.0, sss=.14); size = g.uniform(.88, 1.12, 10); size[0] = 1; size *= TAU / size.sum(); az = math.radians(214) + np.cumsum(size) - size / 2 - size[0] / 2; o = []; deg = np.radians; num = lambda: int(g.integers(1e6))
    for i in range(1, 10): q = wedge(size[i] / 2, 20 + i)[1]; q.data.materials.append(F); o.append(move(q, (.020, 0, 0), (0, g.uniform(2.6, 5.0), 0), (1, 1, g.uniform(.975, 1.01)), (0, 0, -.87))); move(q, (0, 0, 0), (0, 0, math.degrees(az[i])))
    core = blob(lambda p, w=waves(4): smax(np.hypot(p[:, 0], p[:, 1]) - .120 - .024 * np.cos(9 * np.arctan2(p[:, 1], p[:, 0])) + .014 * w(p * 16) + .05 * np.clip(p[:, 2], 0, 1), p[:, 2] - .63 + .03 * w(p * 11), .06), (-.2, -.2, -.86), (.2, .2, .74), pith(0, .16), 120); o.append(core); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); dg.update(); S = bpy.context.scene
    def lay(A, E, lift, floor=.80):
        """Lay threads, given as directions from the middle, over the segments: taut, so they bridge the grooves."""
        D = np.stack([np.cos(E) * np.cos(A), np.cos(E) * np.sin(A), np.sin(E)], -1); r = np.zeros(A.shape)
        for i in np.ndindex(A.shape): d = Vector(D[i]); hit = S.ray_cast(dg, d * 1.6, -d); r[i] = (hit[1].length if hit[0] else floor)
        r = np.maximum(r, floor * .97); k = np.array([1, 2, 3, 2, 1]) / 9; pad = np.pad(r, ((0, 0), (2, 2)), mode='edge'); m = np.stack([np.convolve(x, k, 'valid') for x in pad]); return D * (np.maximum(r, m) + lift)[..., None]
    n = 44; t = np.linspace(0, 1, n); A, E, r = [], [], []
    for i in range(1, 10):
        for a in ((-.60, .56) if i % 3 else (-.64, .02, .62)):
            e0, e1 = g.uniform(70, 80), g.uniform(-12, 20); a1 = az[i] + (a + g.uniform(-.14, .14)) * size[i] / 2 * soft(t * 3 + .25) + .045 * drift(t, num(), 5) + .014 * drift(t, num(), 17); e = deg(e0 + (e1 - e0) * t); A.append(a1); E.append(e); r.append(vary(g, g.uniform(.0070, .0115), n) * (1 - .5 * t))
            for q in g.uniform(.06, .72, 4): k = int(q * n); y = drift(t, num(), 6); A.append(a1[k] - (np.sign(a) or 1) * g.uniform(.25, .95) * size[i] / 2 * t ** g.uniform(.6, 1.3) + .03 * (y - y[0])); E.append(e[k] - deg(g.uniform(9, 27)) * t); r.append(vary(g, g.uniform(.0040, .0064), n) * (1 - .78 * t))      # it branches, like a river from far above
    o.append(wires(lay(np.array(A), np.array(E), -.0015), np.array(r), W, k=7)); m = 46; a = g.uniform(0, TAU, m); a = np.where(np.abs((a - math.radians(214) + math.pi) % TAU - math.pi) < size[0] * .5, a + size[0], a); e1 = deg(g.uniform(56, 76, m)); t = np.linspace(0, 1, 16); far = lay(a[:, None] + g.normal(0, .16, m)[:, None] * t ** 2, np.outer(deg(np.full(m, 84)), 1 - t) + np.outer(e1, t), -.001)      # and the tuft in the middle, from the core over the tips
    c = np.stack([np.cos(a) * .08, np.sin(a) * .08, g.uniform(.54, .63, m)], -1)[:, None]; f = soft(t * 2.2)[None, :, None]; o.append(wires(c * (1 - f) + far * f, np.stack([vary(g, q, 16) for q in g.uniform(.005, .013, m)]) * (1 - .7 * t), W, k=6)); move(o, (0, 0, .87), (-9, 12.5, 0)); return o


@prop('segment', 'top', R=300, pad=1.0)
def segment():
    """The missing one. It lies on one flat side, its thin edge up and to the left, its middle at the origin."""
    b, h, n = .15, TAU / 20, 50; f, o = wedge(h, 40, b, 130); o.data.materials.append(flesh(b)); W = mat('#FBF3E1', 'plaster', 1.0, sss=.14); g = np.random.default_rng(5); t = np.linspace(0, 1, n); num = lambda: int(g.integers(1e6)); move(o, rot=(0, 0, 18)); move(o, rot=(90, 0, 0)); move(o, (-.09, .26, 0), (0, 0, -62)); bpy.context.view_layer.update(); V = np.array([v.co for v in o.data.vertices]); move(o, (0, 0, -(np.array(o.matrix_world)[2, :3] @ V.T + o.matrix_world[2][3]).min())); bpy.context.view_layer.update()
    M, I = o.matrix_world.copy(), o.matrix_world.inverted(); dg = bpy.context.evaluated_depsgraph_get(); dg.update(); X = np.linspace(-.25, .5, 160); cords, P, r = [], [], []
    def thin(y, z): q = f(np.stack([np.tile(X, n), np.repeat(y, 160), np.repeat(z, 160)], 1)).reshape(n, 160) < 0; return np.where(q.any(1), X[q.argmax(1)], .1)      # where the thin edge is, for a row of heights
    for y0, r0 in ((0, .016), (.016, .010), (-.015, .011)): z = .78 * (2 * t - 1); y = y0 * (1 - np.abs(z / .78) ** 3) + .005 * drift(t, num(), 8); cords.append((np.stack([thin(y, z) - .001, y, z], 1), vary(g, r0, n, 12) * (1 - .8 * np.abs(2 * t - 1) ** 3)))      # the white cord along it
    def drop(x, z):      # onto the upper side, from above
        out = []
        for a, c in zip(x, z): q = M @ Vector((a, a * math.tan(h), c)); hit = bpy.context.scene.ray_cast(dg, Vector((q.x, q.y, 2)), Vector((0, 0, -1))); out.append(I @ (hit[1] if hit[0] else q))
        return np.array(out)
    for z0 in np.linspace(.66, -.22, 7) + g.uniform(-.05, .05, 7):      # they leave the cord at a sharp angle, all from the stem's end, and branch
        L, l = g.uniform(.26, .56), g.uniform(.34, .62); y = drift(t, num(), 4); z = z0 - l * t; x = thin(0 * t, z) + .004 + L * t ** 1.9 + .020 * (y - y[0]) * t; P.append(drop(x, z)); r.append(vary(g, g.uniform(.0058, .0086), n) * (1 - .82 * t))
        for q in g.uniform(.30, .75, 2): k = int(q * n); y = drift(t, num(), 5); s = g.choice([-1, 1]); P.append(drop(x[k] + L * (.55 + .30 * s) * t, z[k] - l * (.42 - .22 * s) * t + .012 * (y - y[0]))); r.append(vary(g, .0044, n) * (1 - .8 * t))
    P += [c for c, _ in cords]; r += [q for _, q in cords]; q = wires(np.array(P), np.array(r), W, k=7); q.matrix_world = M; return [o, q]


# ------------------------------------------------------------------ 5: the weevil
def weevil(step):
    """A grain weevil, nose up. Drawn ten times too big, then shrunk. step: -1, 0 or 1, where its legs are; three feet always go together."""
    B, D, L, K = mat('#84441C', 'gloss', 1.0, rough=.30, coat=.60, wave=0), mat('#6B3512', 'gloss', 1.0, rough=.32, coat=.45, wave=0), mat('#93522A', 'gloss', 1.0, coat=.35, wave=0), mat('ink', 'gloss', .5); C = np.array
    def wings(p):
        d = sd.egg(p, (0, -.94, .60), (.86, 1.27, .62)); x, y, z = p[:, 0] / .86, (p[:, 1] + .94) / 1.27, (p[:, 2] - .60) / .62; a = np.arctan2(x, z); fade = soft((1 - np.abs(y)) / .28); rib = np.cos(20 * a); pit = np.clip(-rib, 0, 1) ** 2 * (.5 + .5 * np.cos(p[:, 1] * TAU / .125)); return smax(d - fade * (.017 * rib - .013 * pit), .16 - p[:, 2], .10)
    o = [blob(wings, (-.95, -2.28, .10), (.95, .40, 1.30), B, 190)]; dots = Skin(.33, .5, .45, .14); dots.bump(dots.step(dots.cells(7.5, rnd=.55), .10, .38), .55, .05); neck = dots.done('#743A16')
    o.append(blob(lambda p: smax(sd.egg(p, (0, .42, .57), (.68, .66, .52)) + .10 * np.clip(p[:, 1] - .42, 0, 1) * np.abs(p[:, 0]), .14 - p[:, 2], .10), (-.8, -.35, .08), (.8, 1.2, 1.2), neck, 110))
    o.append(blob(lambda p: smin(sd.egg(p, (0, 1.06, .54), (.40, .36, .33)), sd.path(p, [(0, 1.20, .55), (0, 1.55, .52), (0, 1.90, .41), (0, 2.16, .27)], [.20, .118, .100, .128], 6), .14), (-.45, .65, .08), (.45, 2.38, .95), D, 130)); o += [ball(.142, (q * .300, 1.215, .665), K, 40) for q in (-1, 1)]
    for q in (-1, 1):      # elbowed antennae with a small club
        e = [(q * .10, 1.60, .50), (q * .36, 1.66, .66), (q * .56, 1.72, .70)]; tip = (q * .84 + .03 * step, 2.06 - .04 * q * step, .62); o += flat([tube(e, .034, L, res=4), tube([e[-1], (q * .70, 1.86, .69), tip], .028, L, res=4), ball(.082, tip, D, 24, (1, 1.35, 1), (0, 0, -q * 35))])
        for i, (hip, foot, knee) in enumerate((((.40, .66, .36), (1.12, 1.22, .05), (.02, .15)), ((.54, -.12, .34), (1.34, -.14, .05), (0, .04)), ((.52, -.66, .34), (1.24, -1.42, .05), (.05, -.10)))):
            sw = .27 * step * (1 if (i + (q > 0)) % 2 else -1); h, f = C([q * hip[0], hip[1], hip[2]]), C([q * foot[0], foot[1] + sw, foot[2]]); m = h * .48 + f * .52 + C([q * knee[0], knee[1], .58]); v = unit(f - h) * C([1, 1, 0]); a, b = f + v * .11 + C([0, 0, .015]), f + v * .27
            o += flat([tube([tuple(h), tuple(h * .55 + m * .45 + C([0, 0, .04])), tuple(m)], 1, B, radii=[.105, .158, .098], res=6), tube([tuple(m), tuple(m * .5 + f * .5 + C([0, 0, .05])), tuple(f)], 1, L, radii=[.094, .076, .062], res=5), tube([tuple(f), tuple(a), tuple(b)], 1, L, radii=[.070, .060, .034], res=4)])
    move(o, rot=(0, 0, 3.0 * step)); box_ = mesh([(x, y, z) for x in (-1.75, 1.75) for y in (-2.35, 2.45) for z in (0, 1.2)], [], name='room'); return move(flat([o, box_]), scale=.095)      # an empty box round it, so that all three pictures have one size and one origin


for _i, _s in ((1, -1), (2, 0), (3, 1)): prop(f'beetle-{_i}', 'top', R=900, pad=.13)(lambda s=_s: weevil(s))


# ------------------------------------------------------------------ 6: the cork
@prop('cork', 'top', R=300, pad=1.45)
def cork():
    """A wine cork on its side, a little swollen and stained at one end. The three pins of the film are kept in it."""
    g = np.random.default_rng(8); R, L, w, n = .325, 1.26, waves(3), 15; X, A = g.uniform(-L / 2 + .09, L / 2 - .10, n), g.uniform(-1.45, 1.45, n); big = g.uniform(size=n) ** 2; c = np.stack([X, R * np.sin(A), R * np.cos(A)], 1); size = np.stack([.0065 + .0050 * big, .013 + .036 * big, .012 + .014 * big], 1); turn = g.normal(0, .28, n)
    def pits(p):      # the few pores that are deep enough to see into: ragged, longer round the cork than along it
        d, rag = np.full(len(p), 1.0), .34 * w(p * 36)
        for ci, si, a, t in zip(c, size, A, turn): v = p - ci; y = v[:, 1] * math.cos(a) - v[:, 2] * math.sin(a); z = v[:, 1] * math.sin(a) + v[:, 2] * math.cos(a); x = v[:, 0] * math.cos(t) + y * math.sin(t); y = y * math.cos(t) - v[:, 0] * math.sin(t); d = np.minimum(d, (np.sqrt((x / si[0]) ** 2 + (y / si[1]) ** 2 + (z / si[2]) ** 2) - 1 + rag) * si[0])
        return d
    def f(p): r = R + .022 * soft((p[:, 0] - .05) / .5) - .006 * soft((-p[:, 0]) / .5); d = smax(np.hypot(p[:, 1], p[:, 2]) - r, np.abs(p[:, 0]) - L / 2 - .006 * w(p * 6), .085) + .0028 * w(p * 13); return smax(d, -pits(p), .008)
    o = blob(f, (-L / 2 - .04, -.38, -.38), (L / 2 + .04, .38, .38), None, 220); V = np.array([v.co for v in o.data.vertices]); k = soft((pits(V) * -1 + .008) / .012); a = o.data.color_attributes.new(name='col', type='FLOAT_COLOR', domain='POINT'); a.data.foreach_set('color', np.stack([k, k, k, k * 0 + 1], 1).astype(np.float32).ravel())
    s = Skin(.74, .26, sss=.05); slow, fine = s.noise(2.6, 4, .6), s.noise(40, 3, .7); q = s.mix(s.step(slow, .32, .70), '#E2C59A', '#CFA673'); q = s.mix(s.step(fine, .50, .74, 0, .42), q, '#B1804B'); a, b = s.step(s.noise(1, 2, .55, s.scaled(42, 8, 8)), .635, .695), s.step(s.noise(1, 2, .5, s.scaled(100, 26, 26)), .625, .71, 0, .70); bark = s.calc('MAXIMUM', a, b)
    x, _, _ = s.parts(); q = s.mix(s.calc('MULTIPLY', bark, .82), q, '#7A4E28'); q = s.mix(s.step(s.calc('ADD', x, s.calc('MULTIPLY', slow, .50)), .60, .84, 0, .62), q, '#743240'); q = s.mix(s.painted(), q, '#53331A'); s.bump(fine, .30, .008); s.bump(s.calc('SUBTRACT', 1, bark), .50, .010); o.data.materials.append(s.done(q)); out = [o]; S = mat('steel')
    for col, x, a, el, az in (('#1F56C8', -.36, -.30, 47, 128), ('#FBFAF6', .02, .16, 63, 74), ('#D23B22', .40, .05, 45, 18)):
        p = np.array([x, (R + .004) * math.sin(a), (R + .004) * math.cos(a)]); d = np.array([math.cos(rad(el)) * math.cos(rad(az)), math.cos(rad(el)) * math.sin(rad(az)), math.sin(rad(el))]); out += [tube([tuple(p - d * .16), tuple(p + d * .74)], .0145, S, curve=False, res=4, caps=False), ball(.088, tuple(p + d * .80), mat(col, 'gloss'), 48), lathe([(.012, -.004), (.030, .002), (.012, .007)], o.data.materials[0], at=tuple(p), seg=20)]
    return move(flat(out), (0, 0, -V[:, 2].min()), (0, 0, -16))


# ------------------------------------------------------------------ 7: the hat
def yarn(colour, glow=0):
    """Wool. glow: a little light of its own, for white, which would go grey between its own hairs."""
    s = Skin(.92, .14, sss=.08, radius=(1, .8, .7), depth=.03, sheen=.35); a = s.noise(60, 3, .7); s.bump(a, .5, .010); d, e = ([*(min(1, x * k) for x in lin(colour)), 1] for k in (.82, 1.10)); s.put(s.I['Emission Color'], colour); s.I['Emission Strength'].default_value = glow; return s.done(s.mix(s.step(a, .3, .7), d, e))


def turned(prof, k=10):
    """A smooth profile [(r, z), ...] as functions of the way walked along it: radius, height, and the direction outwards."""
    q = np.array([(r, z) for r, _, z in spline([(r, 0, z) for r, z in prof], k)]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = unit(np.gradient(q, axis=0)); at = lambda a, y: np.interp(a, s, y); return s[-1], lambda a: (at(a, q[:, 0]), at(a, q[:, 1]), at(a, t[:, 1]), -at(a, t[:, 0]))


@prop('hat', 'side', R=300, pad=.12, shadow=0)
def hat():
    """A bobble hat, knitted stitch by stitch, for an orange of radius 1. The anchor goes on the middle of the orange."""
    blue, white, snow, inside = yarn('#1E3C8C'), yarn('#FBFAF6', .05), yarn('#FFFFFF', .13), mat('#1E3C8C', 'paper', .35); g = np.random.default_rng(3); eye = np.array([0, -math.cos(rad(18)), math.sin(rad(18))]); out, hairs = [], []; bend = lambda P: P + np.stack([.075 * np.clip((P[..., 2] - .92) / .7, 0, 2) ** 2, 0 * P[..., 0], 0 * P[..., 0]], -1); r0 = .0208
    def knit(prof, rows, first, count, w, m, rib=0, key=0):
        """Rows of real loops round a turned shape: every loop pulls through the one below, so the front shows the plaits of stocking stitch. rib: every other stitch falls back."""
        L, G = turned(prof)
        for i in range(rows):
            a0 = first + i * w * .75; r = float(G(a0)[0]); n = count(r); t = np.linspace(0, TAU * n, n * 22 + 1); x = t / TAU + .5 + .19 * np.sin(2 * t); c = np.ones(len(t))
            if rib: q = x / 2; c = np.cos(TAU * (q - .25)); x = 2 * (q + .30 / TAU * np.sin(TAU * (q - .25)))
            th = math.pi / 2 + TAU * x / n; a = np.clip(a0 + .60 * w * np.cos(t) + .0022 * drift(t, 90 + i + key, .23), 0, L); R, Z, nr, nz = G(a); N = np.stack([nr * np.cos(th), nr * np.sin(th), nz], -1); P = np.stack([R * np.cos(th), R * np.sin(th), Z], -1) + N * (rib * c - .0155 * np.cos(2 * t) * c + .0016 * drift(t, 40 + i + key, .31))[:, None]
            see = np.where(N @ eye > -.22)[0]; cut = slice(see[0], see[-1] + 1); P, N = bend(P)[cut], N[cut]; out.append(wires(P[None], r0, m, N[None], 11, 3, 3 * TAU / .25)); f = g.integers(0, len(P), int(len(P) * .08)); hairs.append((P[f] + N[f] * r0, N[f], m))
    crown = [(.895, .70), (.915, .88), (.905, 1.04), (.84, 1.22), (.70, 1.385), (.50, 1.505), (.28, 1.570), (.10, 1.588), (0, 1.590)]; cuff = [(.86, .575), (.875, .515), (.925, .492), (.972, .540), (.992, .680), (.985, .830), (.955, .915), (.905, .940), (.87, .925)]; knit(crown, 19, .06, lambda r: 8 * max(1, round(TAU * r / 8 / .104)), .104, blue); knit(cuff, 9, .02, lambda r: 72, .098, white, .026, 50)
    for prof, m, d in ((crown, inside, .034), (cuff, mat('#E6E1D4', 'paper', .75), .036)): L, G = turned(prof); R, Z, nr, nz = G(np.linspace(0, L, 60)); th = np.linspace(0, TAU, 97); P = bend(np.stack([np.outer(np.maximum(R - nr * d, 0), np.cos(th)), np.outer(np.maximum(R - nr * d, 0), np.sin(th)), np.outer(Z - nz * d, np.ones(97))], -1)); out.append(shell(P, .004, m))
    for P, N, m in hairs: k = len(P); d = unit(N * .55 + g.normal(size=(k, 3)) * .75); c = g.normal(size=(k, 3)) * .5; t = np.linspace(0, 1, 5)[None, :, None]; ln = g.uniform(.025, .065, k)[:, None, None]; out.append(wires(P[:, None] + (d[:, None] * t + c[:, None] * t ** 2 * .6) * ln, np.linspace(.0011, .0005, 5), m, k=3))
    n = 2700; i = np.arange(n) + .5; zf = 1 - 2 * i / n; a = i * math.pi * (3 - 5 ** .5); D = np.stack([np.sqrt(1 - zf ** 2) * np.cos(a), np.sqrt(1 - zf ** 2) * np.sin(a), zf], -1); D = unit(D + g.normal(size=(n, 3)) * .06); D = D[D @ eye > -.30]; n = len(D); c0 = np.array([.075, -.01, 1.790]); R = .325 * (1 + .045 * waves(6)(D * 2.4) + g.normal(0, .030, n)); t = np.linspace(.30, 1, 7); w = np.cross(D, unit(g.normal(size=(n, 3)))) * g.uniform(.2, 1, (n, 1))      # the bobble: ends of yarn, cut round
    P = c0 + D[:, None] * (R[:, None] * t)[..., None] + w[:, None] * (.075 * (t[None, :, None] - .3) ** 2); P[..., 2] = c0[2] + (P[..., 2] - c0[2]) * .95; out.append(wires(P, .0140 * np.r_[.8, .9, 1, 1.05, 1.1, 1.1, .55], snow, k=7, plies=2, twist=45)); out.append(ball(.225, tuple(c0), snow, 32)); k = 3; T = np.repeat(P[:, -1], k, 0); d = unit(np.repeat(D, k, 0) + g.normal(size=(n * k, 3)) * .55); t = np.linspace(0, 1, 4)[None, :, None]; out.append(wires(T[:, None] - d[:, None] * .012 + d[:, None] * t * g.uniform(.018, .050, n * k)[:, None, None] + g.normal(size=(n * k, 1, 3)) * t ** 2 * .012, .0022, snow, k=3))
    anchor(*orange.C); return move(flat(out), tuple(orange.C))


# ------------------------------------------------------------------ 8: the parasol
def parasol():
    """A paper umbrella from a cocktail glass, open, with one printed line near its rim. Its foot is at the origin; the top leans a little towards us, so that more of the paper shows."""
    s = Skin(.80, .20, sss=.10, radius=(1, .7, .4), depth=.02); a, b = s.noise(9, 4, .7), s.noise(60, 2, .6); s.bump(a, .30, .020); s.bump(b, .30, .006); sheet_ = s.done(s.mix(s.step(a, .3, .75, 0, .10), s.painted(), '#7A4A1C')); O, W = np.array(lin('#F47E12')), np.array(lin('#FBFAF6')); K, N = mat('#DDBB86', 'plaster', .96, grain=.03), 8
    R, zt, dz = .83, 1.575, .375; h = lambda v: zt - dz * (.80 * v + .20 * v ** 2.6); rib = lambda v, a, up=0: np.stack([R * v * np.cos(a), R * v * np.sin(a), h(v) + up], -1); o = []; w = waves(5); nv, nu = 200, 41; u = np.linspace(0, 1, nu); fold = 1 - np.abs(2 * u - 1); v0 = np.linspace(0, 1, nv)[:, None]; v = (.035 + .965 * v0) * (1 - .022 * np.sin(math.pi * u) * v0); line = (soft((v0 - .860) / .008) * (1 - soft((v0 - .912) / .008)))[..., None]
    for k in range(N):      # flat from rib to rib, with the crease in the middle that it was folded along
        a0, a1 = TAU * (k + .5) / N, TAU * (k + 1.5) / N; P = rib(v, a0) * (1 - u)[:, None] + rib(v, a1) * u[:, None]; P[..., 2] -= v ** 1.4 * (.052 * fold + .010 * np.sin(math.pi * u)) - .006 * v * w(P * 5) * np.sin(math.pi * u); A, B = (O, W) if k % 2 else (W, O); o.append(shell(P, .007, sheet_, None, np.broadcast_to(A * (1 - line) + B * line, (nv, nu, 3))))
    v = np.linspace(.05, 1.045, 24); A = [TAU * (k + .5) / N for k in range(N)]; o.append(wires([rib(v, a, .003) for a in A], .0135 * np.r_[np.ones(22), .92, .6], K, k=8)); z1 = .945; o.append(wires([np.linspace((.05 * math.cos(a), .05 * math.sin(a), z1 + .03), rib(np.array(.50), a, -.02), 8) for a in A], .009, K, k=6))
    o += [lathe([(0, 0), (.006, 0), (.030, .15), (.030, zt + .085), (.020, zt + .118), (0, zt + .125)], K, seg=32, sharp=60), lathe([(.030, zt - .034), (.108, zt - .030), (.104, zt - .014), (.040, zt + .062), (.030, zt + .064)], mat('#F27A10', 'paper'), .004, seg=48), lathe([(.030, z1 - .05), (.054, z1 - .05), (.054, z1 + .045), (.030, z1 + .045)], mat('#FBFAF6', 'paper'), .006, seg=40)]
    return move(flat(o), (0, 0, 0), (7, 0, 9))


prop('parasol', 'side', R=300, pad=1.9)(parasol)
prop('parasol-bare', 'side', R=300, pad=.12, shadow=0)(parasol)      # the same without its shadow on the cloth, to be stuck into an orange


# ------------------------------------------------------------------ 9: crumbs
@prop('crumbs', 'top', R=300, pad=.25)
def crumbs():
    """What a slice of toast leaves behind."""
    g = np.random.default_rng(17); s = Skin(.80, .24, sss=.12, radius=(1, .6, .3), depth=.05); a, b, e = s.noise(1.6, 3, .6), s.noise(7, 4, .7), s.each(); q = s.mix(s.step(a, .38, .66), '#EBC888', '#CF8F43'); side = s.calc('ADD', s.calc('MULTIPLY', e, .34), s.noise(.75, 2, .5)); q = s.mix(s.step(s.calc('ADD', side, s.calc('MULTIPLY', b, .18)), .76, .90), q, '#A8662A'); s.bump(b, .6, .08); M = s.done(q); kinds = []      # the crust is on one side of a crumb only
    for k in range(9):      # a lump of crumb: a few eggs run together, broken by planes, full of bubbles
        c, r, n, bub, br, w = g.uniform(-.42, .42, (4, 3)) * [1, .8, .6], g.uniform(.38, .66, 4), unit(g.normal(size=(4, 3))), unit(g.normal(size=(26, 3))) * g.uniform(.45, .95, (26, 1)), g.uniform(.08, .24, 26), waves(60 + k)
        def f(p, c=c, r=r, n=n, bub=bub, br=br, w=w):
            d = sd.ball(p, c[0], r[0])
            for ci, ri in zip(c[1:], r[1:]): d = smin(d, sd.ball(p, ci, ri), .15)
            for ni in n: d = smax(d, p @ ni - .52, .05)
            for ci, ri in zip(bub, br): d = smax(d, -sd.ball(p, ci, ri), .05)
            return d + .035 * w(p * 7)
        o = blob(f, (-1.1, -1.1, -1.1), (1.1, 1.1, 1.1), M, 46); kinds.append((o, np.array([v.co for v in o.data.vertices])))
    out, put = [], []; mid = [((-.30, .12), (.40, .25)), ((.62, -.22), (.30, .18)), ((-.78, -.34), (.22, .14)), ((.10, .0), (.75, .42))]      # three heaps and a wide throw
    for i in range(170):
        big = .060 + .068 * g.uniform() ** 1.6 if i < 14 else (.020 + .028 * g.uniform() if i < 64 else .006 + .012 * g.uniform())
        for _ in range(60):
            (cx, cy), (sx, sy) = mid[g.choice(4, p=[.40, .22, .16, .22])]; x, y = cx + g.normal() * sx, cy + g.normal() * sy
            if abs(x) < 1.5 and abs(y) < 1.0 and all(math.hypot(x - u, y - v) > (big + t) * 1.05 for u, v, t in put): break
        put.append((x, y, big)); q, V = kinds[int(g.integers(9))]; q = copy(q)[0]; move(q, (0, 0, 0), tuple(g.uniform(0, 360, 3)), big); move(q, scale=(1, 1, g.uniform(.60, .95))); move(q, (x, y, -(V @ np.array(q.matrix_world)[2, :3]).min())); out.append(q)
    [bpy.data.objects.remove(o) for o, _ in kinds]; return out


# ------------------------------------------------------------------ 10: two leaves
def leaf(L, W, seed, rise=.20, lie=.02, turn=0, flaw=None):
    """A leaf of an orange tree from its joint at the origin along +x: dark, waxy, pointed, folded a little along the pale midrib. The side veins hardly show, as in all citrus."""
    nu, nv = 121, 301; u, v = np.linspace(-1, 1, nu), np.linspace(0, 1, nv); q = np.array(spline([(a, b, 0) for a, b in ((0, .05), (.05, .23), (.16, .59), (.30, .88), (.44, 1), (.58, .945), (.72, .74), (.84, .425), (.93, .165), (1, 0))], 12)); hw = np.maximum(W * np.interp(v, q[:, 0], q[:, 1]) * (1 + .020 * drift(v, seed, 9) + .006 * np.sin(v * 110)), .0015); w = waves(seed + 1); U, V = np.meshgrid(u, v); X = V * L; Y = U * hw[:, None]; au = np.abs(U)
    sag = (.10 + (rise - .10) * np.sin(math.pi * np.clip(v / .80, 0, 1))) * (1 - soft((v - .50) / .50)) + lie * soft((v - .50) / .50) + .07 * soft((v - .82) / .18); Z = sag[:, None] + .34 * np.abs(Y) - .62 * Y ** 2 / W + .024 * np.sin(V * 17 + 2.2 * np.sign(U) + seed) * au ** 2 * np.sin(math.pi * V) + .012 * w(np.stack([X * 3, Y * 3, 0 * X], -1)); Y = Y + turn * V ** 2 * L      # its edges wave, the blade bows, the tip looks up again
    c = (V - .150 * au ** .8 * (1.15 - .40 * V) - .055) * 9.4; near = np.abs(c - np.round(c)); on = (np.round(c) >= 0) & (np.round(c) <= 8); vein = np.where(on, np.exp(-(near / .050) ** 2), 0) * np.clip(1.10 - au, 0, 1) ** .8; mid = np.exp(-(np.abs(U * hw[:, None]) / (.0125 * (1.15 - .80 * V))) ** 2); Z = Z - .0022 * vein + .0022 * np.sin(math.pi * np.clip(near, 0, .5)) * on * (1 - au ** 4) + .0070 * mid
    dark, light, rib = (np.array(lin(h)) for h in ('#233613', '#445E22', '#8FA052')); m = w(np.stack([X * 2.1 + 5, Y * 2.1, 0 * X], -1)); k = np.clip(.26 + .24 * m + .20 * au ** 6 + .16 * V ** 6, 0, 1)[..., None]; C = dark * (1 - k) + light * k; C = C + (rib - C) * (.24 * vein[..., None]); C = C + (rib - C) * mid[..., None]
    if flaw: d = np.hypot((V - flaw[0]) * L, (U - flaw[1]) * W); q = np.clip(1.4 - d / flaw[2] - .25 * w(np.stack([X * 30, Y * 30, 0 * X], -1)), 0, 1)[..., None]; C = C + (np.array(lin('#A07A38')) - C) * q
    s = Skin(.40, .26, .60, .10, sss=.03, radius=(.5, 1, .2), depth=.03); s.bump(s.noise(48, 3, .6), .16, .005); s.bump(s.noise(6, 2, .5), .22, .02); return shell(np.stack([X, Y, Z], -1)[:, ::-1], .012, s.done(s.painted()), mat('#74833F', 'soft'), C[:, ::-1])


@prop('leaf-orange', 'top', R=300, pad=.6)
def leaf_orange():
    """Two leaves on a cut twig."""
    a = leaf(1.62, .385, 21, .24, .015, .05); b = leaf(1.30, .325, 34, .16, .015, -.07, (.62, .45, .035)); B = Skin(.62, .3); n, m = B.noise(9, 4, .6), B.noise(1, 3, .6, B.scaled(4, 30, 30)); B.bump(m, .5, .010); bark = B.done(B.mix(B.step(n, .3, .7), '#4C5A28', '#6B6334')); G = mat('#83924A', 'soft'); pts = [(-1.22, -.42, .045), (-.95, -.30, .055), (-.68, -.16, .065), (-.46, -.07, .075), (-.33, -.045, .085)]
    def stalk(at, az, L=.23):      # the stalk of a citrus leaf has two small wings of its own
        v = np.linspace(0, 1, 40); hw = .012 + .058 * np.sin(math.pi * v ** 1.5) ** 1.2; u = np.linspace(-1, 1, 21); G_ = np.stack([np.outer(v, np.ones(21)) * L, np.outer(hw, u), .02 + .35 * np.abs(np.outer(hw, u)) + np.outer(v, np.ones(21)) * .03], -1); q = [shell(G_[:, ::-1], .012, mat('#33461A', 'gloss', wave=0), G), tube([(0, 0, .012), (L * .5, 0, .028), (L, 0, .042)], .0135, G, res=4)]; return move(q, at, (0, 0, az))
    A, C = 23, -27; pa, pb = (-.335, -.045, .070), (-.62, -.135, .050); o = [tube(pts, 1, bark, radii=[.036, .034, .036, .032, .022], res=7), stalk(pa, A), stalk(pb, C)]; f = lambda p, az, L: (p[0] + L * math.cos(rad(az)), p[1] + L * math.sin(rad(az)), p[2] - .045); o += [move(a, f(pa, A, .225), (0, 0, A)), move(b, f(pb, C, .225), (0, 0, C))]
    d = unit(np.array(pts[0]) - np.array(pts[1])); o += [ball(.045, (-.67, -.155, .066), bark, 24, (1.2, 1, .9)), ball(.036, (-.345, -.048, .082), bark, 24), move(cyl(.034, .006, m=mat('#E2CDA0', 'plaster'), b=.002, seg=24), tuple(np.array(pts[0]) + d * .030), (0, -90, math.degrees(math.atan2(-d[1], -d[0]))))]; return move(flat(o), scale=.94)
