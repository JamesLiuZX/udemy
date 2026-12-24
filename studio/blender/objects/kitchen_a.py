"""The kitchen table, first part, what the film needs most: the egg timer in two pieces, the phone, one slice of toast in three states, the table knife, the biscuit cutter, the tea towel, the cup,
the pan, the scale, the jam jar empty and full, the school book, the scissors. No letters and no numbers on anything: slot() names the place for a word, anchor() the middle of a dial.

First come the helpers: Paint (a material out of noise), card (something bright for steel to mirror), room and deep (space for the long shade of a tall thing), cloud and tint (chance and colour
on arrays), land (a relief from arrays, for bread, butter, cloth and blades), wrap (bends it round a jar), stroke (one pull of a knife), sweep (a profile led round a closed path), evenly (a light
from all sides, for what a scene will turn)."""
import kit
from kit import *
from table import prop

INK, WHITE, ORANGE = '#1E3C8C', '#FBFAF6', '#F27A10'
ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
bead = lambda t: np.sqrt(1 - (1 - np.clip(t, 0, 1)) ** 2)                      # a rounded edge: 0 at the border, 1 where it has become flat


# ------------------------------------------------------------------ helpers
class Paint:
    """A material out of noise, where kit.mat is too plain:  p = Paint(Roughness=.5); p['Base Color'] = p.ramp(p.noise(4), (.3, '#8E6637'), (.7, '#C99F63')); p.bump(p.noise(60), .3, .01); use p.m"""
    def __init__(s, **k):
        s.m = bpy.data.materials.new('paint'); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = s.t.nodes['Principled BSDF']; s.n = None; s.at = s.node('ShaderNodeTexCoord').outputs['Object']
        for a, v in k.items(): s[a.replace('_', ' ')] = v
    def node(s, kind, **k): return kit._node(s.t, kind, **k)
    def into(s, v, i):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
        else: i.default_value = (*lin(v), 1) if isinstance(v, str) else v
    def __setitem__(s, k, v): s.into(v, s.b.inputs[k])
    def calc(s, op, *a):
        n = s.node('ShaderNodeMath', operation=op); [s.into(v, n.inputs[i]) for i, v in enumerate(a)]; return n.outputs[0]
    def scaled(s, x, y, z): n = s.node('ShaderNodeVectorMath', operation='MULTIPLY'); s.into(s.at, n.inputs[0]); n.inputs[1].default_value = (x, y, z); return n.outputs[0]
    def radius(s): n = s.node('ShaderNodeVectorMath', operation='LENGTH'); s.into(s.scaled(1, 1, 0), n.inputs[0]); return n.outputs['Value']
    def noise(s, scale, detail=2, rough=.55, at=None): n = s.node('ShaderNodeTexNoise', Scale=scale, Detail=detail, Roughness=rough); s.into(s.at if at is None else at, n.inputs['Vector']); return n.outputs[0]
    def ramp(s, f, *stops):
        n = s.node('ShaderNodeValToRGB'); s.into(f, n.inputs[0]); e = n.color_ramp.elements
        for i, (x, c) in enumerate(stops): q = e[i] if i < 2 else e.new(x); q.position = x; q.color = (*lin(c), 1) if isinstance(c, str) else (c, c, c, 1)
        return n.outputs[0]
    def mix(s, f, a, b, how='MIX'): n = s.node('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = how; [s.into(v, n.inputs[i]) for i, v in ((0, f), (6, a), (7, b))]; return n.outputs[2]
    def drawn(s, k=0): return s.node('ShaderNodeVertexColor', layer_name='col').outputs[k]         # the colours that land() was given; 1 = their fourth part
    def bump(s, h, strength=.3, dist=.01):
        n = s.node('ShaderNodeBump', Strength=strength, Distance=dist); s.into(h, n.inputs['Height'])
        if s.n: s.into(s.n, n.inputs['Normal'])
        s.n = n.outputs[0]; s['Normal'] = s.n; return s


def steel(rough=.20, tone=.68, brush=None, amount=.05):
    """Bright metal that has been washed a thousand times. brush: how often the fine scratches repeat along x, y and z."""
    p = Paint(Metallic=1.0, Roughness=rough, Base_Color=(tone * .97, tone, tone * 1.035, 1)); p.bump(p.noise(2.4, 1), .10, .03)
    if brush: p.bump(p.noise(1, 3, .7, p.scaled(*brush)), amount, .004)
    return p.m


def enamel(c, rough=.26): return mat(c, 'gloss', rough=rough, coat=1.0, cr=.045, wave=.015)


def deep(*_):
    """The cloth that table.py lays ends nine units behind the middle. Seen from the side, that is an edge 2.8 units up, and all above it would come out as shade. For tall things it runs on to the wall, from just before the picture is taken."""
    for o in bpy.context.scene.objects:
        if o.name.startswith('floor'): o.scale = (5, 5, 1)


def room(*q):
    """Points that the picture has to hold as well: a long shade runs out to one side only, and a larger pad would add empty air on all four."""
    m = bpy.data.meshes.new('room'); m.from_pydata(q, [], []); o = kit._link(m, 'room', None); o.hide_render = True; return o


def card(turn, *stops, size=4, z=9):
    """A sheet of light over the table that only shiny things see: without it, flat steel is one dull grey from above. stops: (place from -1 to 1, brightness) on a line `size` units long either way, `turn` degrees from the right."""
    m = bpy.data.materials.new('card'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = kit._node; co = n(t, 'ShaderNodeTexCoord'); dot = n(t, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); dot.inputs[1].default_value = (math.cos(rad(turn)) / size, math.sin(rad(turn)) / size, 0); mr = n(t, 'ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; rp = n(t, 'ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'EASE'; e = rp.color_ramp.elements
    for i, (x, v) in enumerate(stops): q = e[i] if i < 2 else e.new(x / 2 + .5); q.position = x / 2 + .5; q.color = (v, v, v * 1.02, 1)
    em, out = n(t, 'ShaderNodeEmission'), n(t, 'ShaderNodeOutputMaterial'); [t.links.new(a, b) for a, b in ((co.outputs['Object'], dot.inputs[0]), (dot.outputs['Value'], mr.inputs['Value']), (mr.outputs[0], rp.inputs[0]), (rp.outputs[0], em.inputs[0]), (em.outputs[0], out.inputs[0]))]; return unseen(mesh([(-9, -9, z), (-9, 9, z), (9, 9, z), (9, -9, z)], [(0, 1, 2, 3)], m, name='card'))


def unseen(o):
    """Only shiny things see it: not the camera, not the cloth, and it throws no shade."""
    o['floor'] = 1; o.data.materials[0].cycles.emission_sampling = 'NONE'; o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = o.visible_volume_scatter = False; return o


def cloud(x, y, size, seed=1, n=1):
    """Smooth chance from -1 to 1, in lumps about `size` wide; n octaves, each half as large as the last."""
    r = np.random.RandomState(seed); o, N = 0., 401
    for k in range(n):
        T = r.uniform(-1, 1, (N, N)); u, v = x / size * 2 ** k + 31.7, y / size * 2 ** k + 11.3; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = ease(u - i), ease(v - j); q = lambda p, s: T[(i + p) % N, (j + s) % N]; o = o + .5 ** k * ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b)
    return o


def tint(t, *stops):
    """Colours along a scale, stops = (place, '#hex'), mixed as a painter would and then made linear."""
    c = np.array([lin(h) for _, h in stops]) ** (1 / 2.2); return np.stack([np.interp(t, [a for a, _ in stops], c[:, k]) for k in range(3)], -1) ** 2.2


def over(a, b, k): return a + (b - a) * np.asarray(k)[..., None]                # paint b over a


def land(w, h, step, fn, m=None, name='land'):
    """A relief, w by h round the origin. fn(x, y), on arrays, gives the height, the distance from the edge (positive within), the colour (three or four parts, or None) and, for cloth, a shift (dx, dy). Its edge is drawn exactly."""
    X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, round(w / step) + 1), np.linspace(-h / 2, h / 2, round(h / step) + 1)); z, d, c, *sh = fn(X, Y); ny, nx = X.shape; gy, gx = np.gradient(d, Y[1, 0] - Y[0, 0], X[0, 1] - X[0, 0]); k = np.where(d < 0, d / (gx * gx + gy * gy + 1e-3), 0); sx, sy = sh[0] if sh else (0, 0); P = np.stack([X - k * gx + sx, Y - k * gy + sy, np.broadcast_to(z, X.shape)], -1).reshape(-1, 3)
    on = d > 0; j, i = np.nonzero(on[:-1, :-1] | on[1:, :-1] | on[:-1, 1:] | on[1:, 1:]); a = j * nx + i; use, F = np.unique(np.stack([a, a + 1, a + nx + 1, a + nx], 1), return_inverse=True); me = bpy.data.meshes.new(name); me.from_pydata(P[use].tolist(), [], F.reshape(-1, 4).tolist()); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    if c is not None: c = np.broadcast_to(c, (ny, nx, np.shape(c)[-1])).reshape(ny * nx, -1)[use]; q = np.ones((len(use), 4), np.float32); q[:, :c.shape[1]] = c; me.color_attributes.new(name='col', type='FLOAT_COLOR', domain='POINT').data.foreach_set('color', q.ravel())
    l = me.uv_layers.new(name='UVMap'); v = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', v); l.data.foreach_set('uv', np.stack([X / w + .5, Y / h + .5], -1).reshape(-1, 2)[use][v].astype(np.float32).ravel()); return kit._link(me, name, m)


def points(o): k = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', k); return k.reshape(-1, 3)
def wrap(o, r, z=0, turn=0):
    """Bends a flat relief round an upright jar of radius r. What was its middle faces us, `turn` degrees to the right, at the height z."""
    k = points(o); a, q = k[:, 0] / r + rad(turn), r + k[:, 2]; o.data.vertices.foreach_set('co', np.stack([q * np.sin(a), -q * np.cos(a), k[:, 1] + z], 1).ravel()); o.data.update(); return o


def stroke(x, y, pts, n=6):
    """One pull along a curve, for every place (x, y): the distance to it, how far along (0 to 1), and on which side (-1 or 1)."""
    Q = np.array(spline(pts, n)); D, S, G, L = np.full(x.shape, 99.), np.zeros(x.shape), np.ones(x.shape), len(Q) - 1
    for i in range(L): a, e = Q[i], Q[i + 1] - Q[i]; u, v = x - a[0], y - a[1]; t = np.clip((u * e[0] + v * e[1]) / (e @ e), 0, 1); r = np.hypot(u - t * e[0], v - t * e[1]); k = r < D; D = np.where(k, r, D); S = np.where(k, (i + t) / L, S); G = np.where(k, np.sign(e[0] * v - e[1] * u), G)
    return D, S, G


def within(x, y, pts): return -sd.poly(np.c_[x.ravel(), y.ravel()], pts).reshape(x.shape)      # distance from the edge of an outline, positive inside


def sweep(path, prof, m, sharp=70):
    """Leads a profile [(outwards, height), ...] round a closed path that runs counter-clockwise."""
    P = np.asarray(path, float); e = np.roll(P, -1, 0) - np.roll(P, 1, 0); e /= np.linalg.norm(e, axis=1)[:, None]; N, K = len(P), len(prof); V = np.concatenate([np.c_[P + np.c_[e[:, 1], -e[:, 0]] * a, np.full(N, z)] for a, z in prof]); return mesh(V, [(k * N + i, k * N + (i + 1) % N, (k + 1) * N + (i + 1) % N, (k + 1) * N + i) for k in range(K - 1) for i in range(N)], m, sm=sharp)


DAY = dict(kit.LIGHT)
class Morning:
    """kit.fresh() clears its caches before every scene: that is when the window comes back."""
    clear = staticmethod(lambda: setattr(kit, 'LIGHT', dict(DAY)))
kit.CACHES.append(Morning)
def evenly():
    """For what a scene is going to turn: no window, but a ring of soft light above it, all the way round, so that it looks the same at every angle."""
    kit.LIGHT = dict(DAY, key=0, sky=.24); n = 96; o = mesh([(r * math.cos(TAU * i / n), r * math.sin(TAU * i / n), 8.5) for r in (4.0, 6.0) for i in range(n)], [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], Paint(Base_Color=(0, 0, 0, 1), Emission_Color=(*DAY['warm'], 1), Emission_Strength=4.6).m, name='ring'); o['floor'] = 1; o.visible_camera = o.visible_shadow = False


# ------------------------------------------------------------------ the egg timer
@prop('timer-body', 'top', R=300, pad=.62)
def timer_body():
    """White enamel, a low rounded rim, a steel ring round the hole for the dial, an orange mark at twelve, painted over the rim. An unseen wall as high as the dial throws the dial's shade on it, so the dial itself can turn without one."""
    W, S = enamel('#E3E2DC'), steel(.18); rim = spline([(1.085, .334), (1.122, .337), (1.146, .333), (1.158, .342), (1.170, .368), (1.188, .392), (1.214, .402), (1.245, .3985), (1.275, .388), (1.304, .371), (1.328, .346), (1.343, .305), (1.350, .235), (1.348, .140), (1.336, .055), (1.306, .012), (1.262, 0)], 9); o = [lathe([(0, .16), (1.085, .16)] + rim + [(0, 0)], W, 0, seg=320, sharp=50), lathe([(1.040, .16), (1.089, .326), (1.084, .352), (1.064, .362), (1.046, .350), (1.040, .16)], S, [0, .008, .012, .012, .012, 0], seg=260, sharp=180)]
    top = [q for q in rim if q[1] > .29 and q[0] > 1.112]; t = np.linspace(0, 1, 26); r = np.interp(t, np.linspace(0, 1, len(top)), [q[0] for q in top]); z = np.interp(t, np.linspace(0, 1, len(top)), [q[1] for q in top]); u = np.linspace(-1, 1, 11); w = (.016 + .064 * np.clip((r - 1.112) / .20, 0, 1)) * np.sqrt(1 - np.clip(1 - np.minimum(t, 1 - t) / .06, 0, 1) ** 2 * .9); V = [(w[i] * k, math.sqrt(r[i] ** 2 - (w[i] * k) ** 2), z[i] + .0025) for i in range(26) for k in u]; o.append(mesh(V, [(i * 11 + j, (i + 1) * 11 + j, (i + 1) * 11 + j + 1, i * 11 + j + 1) for i in range(25) for j in range(10)], enamel(ORANGE), sm=180, name='mark')); o.append(lathe([(0, .16), (.085, .16), (.085, .40), (0, .40)], S, .015, seg=48))
    wall = lathe([(.995, .16), (1.020, .16), (1.020, .50), (.995, .50), (.995, .16)], mat(INK, 'soft'), seg=180); wall.visible_camera = False; anchor(0, 0, 0); return o + [wall]


@prop('timer-dial', 'top', R=300, pad=.10, shadow=0)
def timer_dial():
    """The ink-blue knob: sixty white ticks on a sloping ring, a tall bar to grip with a white line that points at zero. Lit from all sides alike, so that it may be turned to any angle."""
    evenly(); B, W = mat(INK, 'soft', rough=.46, spec=.36, sheen=0, grain=.035), mat(WHITE, 'soft', rough=.6, grain=0, wave=0); a = 25; up = lambda r: .110 + (1.004 - r) * math.tan(rad(a)); z = up(.812); o = [lathe([(0, 0), (.985, 0), (1.02, .02), (1.02, .092), (1.004, up(1.004)), (.812, z), (.798, z + .004), (.786, z - .030), (.770, z - .034), (0, z - .034)], B, [0, .01, .015, .014, .012, .010, .006, .006, .01, 0], seg=260, sharp=60)]
    for i in range(60): L, w = ((.150, .027) if i % 5 == 0 else (.085, .0140)) if i else (.150, .042); r = .982 - L / 2; o.append(move(move(box(w, L / math.cos(rad(a)), .010, (0, 0, -.005), .003, W, 2), (0, r, up(r)), (-a, 0, 0)), rot=(0, 0, -6 * i)))
    z -= .034; bar = lambda p: smax(smax(sd.poly(p[:, [0, 2]], [(-.240, z - .1), (.240, z - .1), (.118, z + .40), (-.118, z + .40)]), sd.poly(p[:, [1, 2]], [(-.775, z - .1), (.775, z - .1), (.665, z + .40), (-.665, z + .40)]), .075), (p[:, 2] - z - .345 + 1.25 * p[:, 0] ** 2 + .05 * p[:, 1] ** 2) * .95, .030); knob = lambda p: smin(smax(np.hypot(p[:, 0], p[:, 1]) - .765, p[:, 2] - z - .012, .02), bar(p), .060)
    o += [blob(knob, (-.80, -.80, z - .06), (.80, .80, z + .40), B, 290), move(slab(rr(.040, .47, .018, 6), .016, .004, m=W, seg=3), (0, .375, z + .3285), (-2.15, 0, 0))]; anchor(0, 0, 0); return o


# ------------------------------------------------------------------ the phone
@prop('phone-top', 'top', R=300, pad=.55)
def phone_top():
    """Lies flat and straight. Graphite frame, black edge of glass, a blank pale screen."""
    W, H, r, b = 2.1, 4.4, .315, .082; F, G = mat('#5B6272', 'satin', rough=.26), mat('#0B0D12', 'gloss', wave=0); L = mat('#F3F6FA', 'soft', glow=.40, rough=.4, wave=0, grain=0, sss=0); card(118, (-1, .35), (-.2, .9), (.35, 1.7), (1, .6), size=3)
    o = [slab(rr(W, H, r, 18), .235, .062, m=F, seg=8), slab(rr(W - .058, H - .058, r - .029, 18), .012, .007, (0, 0, .2285), G), slab(rr(W - 2 * b, H - 2 * b, r - b, 18), .003, .001, (0, 0, .2400), L, 1), slab(rr(.34, .020, .009, 5), .003, .001, (0, H / 2 - .056, .2395), mat('#3A3F4A', 'soft'), 1)]
    o += [box(.056, q, .075, (s * (W / 2 - .008), y, .075), .018, F, 4) for s, y, q in ((1, .80, .62), (-1, 1.42, .20), (-1, .98, .40), (-1, .46, .40))]; o += [box(.030, .040, .16, (s * (W / 2 - .0145), y, .04), .004, mat('#6A707C', 'soft'), 2) for s in (-1, 1) for y in (-1.72, 1.76)]
    w, h = W / 2 - b, H / 2 - b; screen([(-w, h, .243), (w, h, .243), (w, -h, .243), (-w, -h, .243)], round(w / h, 4), round((r - b) / (2 * w), 4)); return o


# ------------------------------------------------------------------ one slice of toast
CRUST = spline([(-1.30, -1.455), (-.60, -1.488), (.10, -1.478), (.80, -1.500), (1.29, -1.448), (1.415, -1.32), (1.428, -.80), (1.402, -.20), (1.408, .30), (1.472, .66), (1.500, .97), (1.425, 1.255), (1.17, 1.425), (.70, 1.475), (.10, 1.500), (-.50, 1.482), (-1.02, 1.445), (-1.36, 1.285), (-1.500, .99), (-1.482, .67), (-1.412, .34), (-1.392, -.25), (-1.424, -.85), (-1.418, -1.31)], 8, True)
PAT = spline([(-1.06, -1.04), (-.58, -1.17), (.04, -1.08), (.60, -1.19), (1.06, -1.05), (1.20, -.64), (1.10, -.16), (1.20, .34), (1.22, .82), (.99, 1.12), (.46, 1.21), (-.08, 1.12), (-.62, 1.22), (-1.09, 1.07), (-1.24, .66), (-1.12, .20), (-1.20, -.30), (-1.12, -.72)], 6, True)
PULLS = [([(-1.35, .56), (-.50, 1.00), (.40, 1.01), (1.35, .62)], .27, 0), ([(1.35, .16), (.45, .57), (-.40, .52), (-1.35, .06)], .28, 0), ([(-1.35, -.42), (-.45, .06), (.42, .12), (1.35, -.28)], .28, 0), ([(1.35, -.72), (.42, -.34), (-.42, -.38), (-1.35, -.84)], .27, 0), ([(-1.30, -1.12), (-.35, -.79), (.45, -.79), (1.30, -1.08)], .22, 0), ([(.92, .84), (.42, .44), (.02, -.12), (-.62, -.66)], .23, .30)]

SCRAPES = [([(-1.28, 1.02), (-.40, 1.12), (.45, .95), (1.28, .55)], .25), ([(-1.30, .46), (-.52, .66), (.35, .45), (1.28, -.10)], .29), ([(-1.28, -.10), (-.55, .10), (.25, -.05), (1.20, -.66)], .25), ([(-1.28, -.66), (-.60, -.44), (.15, -.58), (1.05, -1.20)], .28), ([(-1.25, -1.16), (-.75, -.98), (-.20, -1.06), (.30, -1.30)], .20), ([(1.12, 1.12), (.92, .50), (.42, -.12), (-.38, -.62)], .19)]


def film(x, y):
    """The same butter scraped out: how much is left at every place, 0 to 1. Each pull of the knife starts with some butter and runs out of it, leaves streaks along its way and, here and there, a thin line at its side."""
    k = .17 + .20 * cloud(x, y, .42, 41, 2)
    for i, (pts, w) in enumerate(SCRAPES):
        D, s, g = stroke(x, y, pts); q = D / (w * (1 + .20 * cloud(s * 2.6, s * 0 + i, 1, 91 + i))); ends = ease(s / .05) * ease((1 - s) / .16); mid = (1 - ease((q - .74) / .34)) * ends; k = k * (1 - mid) + (.70 - .50 * s + .38 * cloud(s * .23, g * D, .042, 101 + i, 3) + .18 * cloud(x, y, .30, 111 + i, 2)) * mid + .34 * np.exp(-((q - .97) / .10) ** 2) * (g == (-1) ** (i // 2)) * ease(.35 + 1.5 * cloud(s * 6, s * 0 + i, 1, 121 + i)) * ends
    return k


def butter_on(x, y):
    """How high the butter lies over the crumb, and how far it is to its edge. A pat of an uneven outline; then one pull of the knife after the other, each a shallow valley with fine scores along it and a lip, higher on one side."""
    d = within(x, y, PAT) + .030 * cloud(x, y, .34, 49, 2); h = .122 + .016 * cloud(x, y, .8, 50)
    for i, (pts, w, soft) in enumerate(PULLS):
        D, s, g = stroke(x, y, pts); q = D / (w * (1 + .11 * cloud(s * 3.3, s * 0 + i, 1, 51 + i))); k = ease(s / soft) * ease((1 - s) / soft) if soft else 1.; mid = 1 - ease((q - .70) / .36)
        h = h + k * ((.078 + .038 * q * q - h) * mid + .052 * (1 + .75 * g * (-1) ** i) * np.exp(-((q - 1) / .15) ** 2) * (1 + .5 * cloud(s * 6, s * 0, 1, 61 + i)) + (.0052 * cloud(g * D, s * .6, .034, 71 + i, 2) + .009 * cloud(s * 5, g * q, .9, 81 + i)) * mid)
    h = np.maximum(h, .030) * bead(d / .115)
    for _ in range(2): q = np.pad(h, 1, 'edge'); h = (q[1:-1, 1:-1] * 4 + q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 8
    return h, d


def toast(state='dry'):
    """Always the same slice: crust, a crumb with some three thousand holes, browned unevenly. state: dry, thick or thin. Butter stays inside the crust, so all three pictures have one size and one origin."""
    H, S = .40, 3.12
    def bread(x, y):
        R = np.random.RandomState(11); st = x[0, 1] - x[0, 0]; d = within(x, y, CRUST); cw = .098 + .020 * cloud(x, y, .45, 3, 2); crumb = ease((d - cw) / .030); pit, rim = np.zeros(x.shape), np.zeros(x.shape)
        for m in range(3300):
            big = m < 46; u, v = R.uniform(-1.42, 1.42, 2); r = R.uniform(.032, .062) if big else min(.034, max(.006, .0125 * math.exp(R.normal(0, .48)))); e = R.uniform(1, 1.7); a = R.normal(1.57, .55); i, j = int((u + S / 2) / st), int((v + S / 2) / st)
            if d[j, i] < cw[j, i] + r * e * .8 or pit[j, i] > 0: continue
            for _ in range(3 if big else 1):
                n = int(r * e * 1.5 / st) + 2; k = slice(max(0, j - n), j + n + 1), slice(max(0, i - n), i + n + 1); p, q = x[k] - u, y[k] - v; q2 = ((p * math.cos(a) + q * math.sin(a)) / (r * e)) ** 2 + ((q * math.cos(a) - p * math.sin(a)) / r) ** 2; pit[k] = np.maximum(pit[k], np.sqrt(np.maximum(0, 1 - q2)) * min(.050, r * 1.1)); rim[k] = np.maximum(rim[k], np.exp(-((np.sqrt(q2) - 1.15) / .25) ** 2) * min(1, r / .03)); u, v, r = u + R.normal(0, r * .7), v + R.normal(0, r * .7), r * R.uniform(.5, .9); i, j = int((u + S / 2) / st), int((v + S / 2) / st)
        fine = cloud(x, y, .055, 5, 3); z = H - .13 * (1 - bead(d / .13)) + (1 - crumb) * (.012 + .005 * cloud(x, y, .06, 8, 2)) + crumb * (.0062 * fine + .016 * cloud(x, y, .75, 6)) - pit * crumb
        T = .56 + .19 * cloud(x, y, .95, 21) + .12 * cloud(x, y, .33, 22, 2) + .10 * cloud(x, y, .034, 23, 2) + .07 * rim + .06 * fine - 3.0 * pit - .20 * np.exp(-((d - cw) / .20) ** 2); c = tint(T, (0, '#F8E7C2'), (.28, '#EECB8E'), (.52, '#DDA459'), (.76, '#B97631'), (1.05, '#7C4517')); k = tint(.5 + .42 * cloud(x, y, .22, 31, 3) - 2.2 * (d - .05), (0, '#B87A3C'), (.5, '#95571F'), (1, '#6B3710')); c = over(k, c, crumb); wet = .22 * (1 - crumb)
        if state == 'thick': soak = ease((butter_on(x, y)[1] + .085) / .085) * crumb; c = over(c, c * np.array([.93, .80, .52]), soak); wet = np.maximum(wet, soak * .75)
        if state == 'thin': k = np.clip(film(x, y) + 7 * np.minimum(pit, .03) - .07 * fine - .05 * rim, 0, 1) * ease((d - cw - .02 - .06 * cloud(x, y, .30, 44, 2)) / .11); c = over(c * np.array([.97, .88, .66]), tint(k, (0, '#F0C25E'), (.6, '#FADF90'), (1, '#FDEBB0')), (.35 * k + .65 * ease(k * 1.08)) * .95); z = z + (.75 * pit * k - .0040 * fine * k + .018 * k) * crumb; wet = np.maximum(wet, (.30 + .70 * k) * crumb)
        return z, d, np.concatenate([c, np.broadcast_to(wet, x.shape)[..., None]], -1)
    p = Paint(Specular_IOR_Level=.38, Subsurface_Weight=.10, Subsurface_Radius=(1, .55, .25), Subsurface_Scale=.05); p['Base Color'] = p.drawn(); p['Roughness'] = p.calc('MULTIPLY_ADD', p.drawn(1), -.52, .82); p.bump(p.noise(75, 3, .7), .28, .010); o = [land(S, S, .0058, bread, p.m), slab(kit._inset(CRUST, .035), .30, .06, m=mat('#95571F', 'plaster'))]
    if state == 'thick': o.append(land(2.8, 2.8, .008, lambda x, y: (lambda h, d: (H + .003 + h, d, None))(*butter_on(x, y)), butter()))
    return o


def butter():
    p = Paint(Base_Color='#FFE298', Roughness=.22, Specular_IOR_Level=.5, Coat_Weight=1.0, Coat_Roughness=.055, Subsurface_Weight=.28, Subsurface_Radius=(1, .74, .34), Subsurface_Scale=.07); return p.bump(p.noise(11, 3), .08, .02).m


@prop('toast', 'top', R=300, pad=.6)
def toast_dry(): return toast()

@prop('toast-thick', 'top', R=300, pad=.6)
def toast_thick(): return toast('thick')

@prop('toast-thin', 'top', R=300, pad=.6)
def toast_thin(): return toast('thin')


# ------------------------------------------------------------------ knife, cutter
@prop('knife', 'top', R=240, pad=.80)
def knife():
    """A bistro table knife: ground steel blade with a fine saw at its front, steel collar, ink-blue handle with three rivets, a little butter on the tip. The tip is the origin, the handle lies to the right."""
    card(24, (-1, .30), (-.66, .80), (-.36, .36), (-.05, 1.05), (.30, .38), (1, .7), size=4.4); low = [(0, 0), (.035, -.110), (.14, -.222), (.34, -.300), (.80, -.338), (1.5, -.326), (2.3, -.284), (2.76, -.226), (2.95, -.165)]; high = [(2.95, .165), (2.55, .188), (1.7, .214), (.85, .226), (.38, .208), (.12, .132)]; lo = np.array(spline(low, 10)); out = [(a - 1.5, b) for a, b in spline(low, 10) + spline(high + [(0, 0)], 10)[:-1]]
    def blade(x, y):
        u = x + 1.5; d = within(x, y, out); e = y - np.interp(u, lo[:, 0], lo[:, 1]); saw = ease((u - .34) / .2) * (1 - ease((u - 1.7) / .3)); return .098 - .058 * (1 - np.clip(e / .54, 0, 1)) ** 1.5 - .026 * (1 - bead(e / .050)) - saw * .010 * (.5 + .5 * np.cos(TAU * u / .058)) * (1 - ease((e - .02) / .055)) - .022 * (1 - bead(d / .022)), d, None
    hw, hh = lambda x: np.interp(x, [2.95, 3.1, 3.5, 4.4, 5.3, 5.75, 6.1], [.185, .205, .222, .246, .292, .300, .285]), lambda x: np.interp(x, [2.95, 3.5, 4.6, 5.8], [.128, .150, .158, .172])
    def grip(p, x0, x1, g=0.): x, y, z = p.T; a, b = hw(x) + g, hh(x) + g; q = ((np.abs(y) / a) ** 2.5 + (np.abs(z - .172) / b) ** 2.5) ** .4; end = np.hypot(np.maximum(x - (x1 - .26), 0), np.abs(y) * .62) - .26 if x1 > 5 else x - x1; return smax(smax((q - 1) * b, end, .07 if x1 > 5 else .02), x0 - x, .02)
    B, S = mat(INK, 'gloss', rough=.34, wave=.04), steel(.16, brush=(1.5, 70, 1)); o = [move(land(3.0, .70, .0055, blade, S), (1.5, 0, 0)), blob(lambda p: grip(p, 2.98, 6.0), (2.9, -.36, -.02), (6.05, .36, .40), B, 330), blob(lambda p: grip(p, 2.80, 3.10, .012), (2.7, -.30, -.02), (3.2, .30, .40), steel(.15), 90)]
    o += [lathe([(0, 0), (.052, 0), (.050, .010), (0, .016)], steel(.18), .004, (x, 0, .172 + float(hh(x)) - .004), seg=40) for x in (3.52, 4.36, 5.20)]
    dab = lambda p: smin(smin(sd.egg(p, (.30, -.045, .105), (.235, .165, .070), (0, 0, 14)), sd.egg(p, (.52, .055, .098), (.190, .100, .050), (0, 0, 28)), .07), sd.egg(p, (.205, .045, .135), (.110, .085, .060), (0, 12, 40)), .05) + .006 * cloud(p[:, 0], p[:, 1] + p[:, 2], .11, 3, 2); o.append(blob(dab, (.0, -.28, .02), (.80, .22, .24), butter(), 130)); return o


@prop('cutter', 'top', R=240, pad=.78)
def cutter():
    """A fluted biscuit cutter: a thin steel wall that widens towards its sharp edge, the upper edge rolled, with the joint where the strip was closed."""
    w, h, r, n, a, e = 3.4, 1.15, .22, 36, .036, .036; W, H = w + 2 * (a + e), h + 2 * (a + e); P = np.array(rr(W, H, r, 24)); P = np.r_[P, P[:1]]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; t = np.arange(n * 26) / (n * 26) * s[-1]; Q = np.c_[np.interp(t, s, P[:, 0]), np.interp(t, s, P[:, 1])]; q = np.roll(Q, -1, 0) - np.roll(Q, 1, 0); q /= np.linalg.norm(q, axis=1)[:, None]; Q = Q + np.c_[q[:, 1], -q[:, 0]] * (a * np.cos(TAU * n * (t + H / 2 - r) / s[-1]))[:, None]
    S = steel(.17, .74); card(62, (-1, .28), (-.45, 1.0), (-.1, .38), (.25, 1.05), (1, .32), size=2.6); o = [sweep(Q, [(.080, 0), (.077, .02), (.034, .43), (.010, .50)], S), sweep(Q, [(e * math.cos(b), .50 + e * math.sin(b)) for b in np.linspace(-1.2, TAU - 1.2, 19)], S, 180)]; i = 26 * 22 + 8; o.append(tube([(*Q[(i + k) % len(Q)], .50) for k in range(-7, 8)], e + .011, S, curve=False, res=6))
    slot('inside', [(-w / 2, h / 2, 0), (w / 2, h / 2, 0), (w / 2, -h / 2, 0), (-w / 2, -h / 2, 0)]); return o


# ------------------------------------------------------------------ the tea towel
def picture(a):
    """An array (height, width, 3) of sRGB values from 0 to 1 as a picture for a material. Row 0 is the lower edge."""
    im = bpy.data.images.new('drawn', a.shape[1], a.shape[0]); im.pixels.foreach_set(np.dstack([a, np.ones(a.shape[:2])]).astype(np.float32).ravel()); im.update(); return im


@prop('towel', 'top', R=200, pad=.8)
def towel():
    """White linen with three orange stripes and a thin blue one at either end. It has lain folded, so its fields still lean a little this way and that; near one edge it has run into real folds."""
    W, H = 7.2, 4.6; k = 330; x, y = np.meshgrid((np.arange(int(W * k)) + .5) / k - W / 2, (np.arange(int(H * k)) + .5) / k - H / 2); warp, weft = cloud(x, y * .05, .0135, 1), cloud(x * .05, y, .0135, 2); slub = np.maximum(cloud(x * .10, y, .026, 4) - .55, 0) + np.maximum(cloud(x, y * .10, .026, 5) - .55, 0); f = 1 - .035 * np.abs(warp) - .035 * np.abs(weft) - .03 * (warp * weft > 0) - .10 * slub
    a = np.ones((*x.shape, 3)) * np.array([.985, .975, .950]); e = W / 2 - np.abs(x) + .006 * weft; band = lambda c, w: ease((w / 2 - np.abs(e - c)) / .012 + .5)
    for c, w, q in ((.62, .20, (.949, .478, .063)), (.94, .20, (.949, .478, .063)), (1.26, .20, (.949, .478, .063)), (1.52, .045, (.13, .27, .62))): a = over(a, np.array(q) * (1 + .10 * np.maximum(warp, 0)[..., None]), band(c, w) * (.95 + .05 * np.sign(warp * weft)))
    b = np.minimum(W / 2 - np.abs(x), H / 2 - np.abs(y)); along = np.where(W / 2 - np.abs(x) < H / 2 - np.abs(y), y, x); seam = np.exp(-((b - .125) / .0075) ** 2) * (np.sin(along * TAU / .060) > -.45); a = a * (f - .13 * seam - .05 * np.exp(-((b - .14) / .02) ** 2))[..., None]; p = Paint(Roughness=.88, Specular_IOR_Level=.16, Sheen_Weight=.10); t = p.node('ShaderNodeTexImage'); t.image = picture(np.clip(a, 0, 1)); t.interpolation = 'Cubic'; p.into(p.node('ShaderNodeTexCoord').outputs['UV'], t.inputs[0]); p['Base Color'] = t.outputs[0]
    p.bump(p.noise(1, 2, .6, p.scaled(70, 4, 1)), .16, .006).bump(p.noise(1, 2, .6, p.scaled(4, 70, 1)), .16, .006); tent = lambda u, q: np.sqrt(((u / q + 1) % 2 - 1) ** 2 + .0012)                             # panels between the creases
    def cloth(x, y):
        d = np.minimum(W / 2 - np.abs(x), H / 2 - np.abs(y)); z = .055 + .21 * (1 - tent(x, 1.8)) + .15 * (1 - tent(y, 2.3)) + .070 * cloud(x, y, 1.4, 7) + .026 * cloud(x, y, .55, 8, 2)
        for x0, y0, g, L, w, h in ((-3.4, -1.9, 38, 5.6, .30, .200), (1.1, -2.4, 64, 3.9, .24, .170), (-2.35, -2.35, 70, 2.9, .16, .190), (-1.70, -2.35, 92, 2.2, .14, .150), (.95, -2.35, 118, 2.4, .16, .150), (3.65, 1.25, 203, 2.9, .17, .180), (3.65, .50, 178, 1.9, .14, .130), (-3.65, 1.85, -30, 2.5, .16, .150), (.45, 2.35, -80, 1.8, .15, .130)): u, v = (x - x0) * math.cos(rad(g)) + (y - y0) * math.sin(rad(g)), (y - y0) * math.cos(rad(g)) - (x - x0) * math.sin(rad(g)); z = z + h * np.exp(-((v + .05 * np.sin(u * 2.2)) / (w * (1 + .8 * np.clip(u / L, 0, 1)))) ** 2) * ease(1 - u / L) * ease(u / .25 + 1)
        z = z + .020 * (1 - ease((d - .115) / .02)) - .016 * np.exp(-((d - .125) / .014) ** 2) + .007 * cloud(x, y, .10, 9) * (1 - ease(d / .30)) - .018 * (1 - bead(d / .020)); return z - z.min() + .012, d + 1e-6, None, (.055 * cloud(x * .3, y, 1.1, 10, 2) + .02 * np.sin(y * 1.3), .060 * cloud(x, y * .3, 1.2, 11, 2) - .03 * np.cos(x * .55))
    return [land(W, H, .016, cloth, p.m)]


# ------------------------------------------------------------------ cup and pan
def leaf_spoon(L=2.25):
    """A coffee spoon along x: the bowl round the origin, the handle to the right, as one relief."""
    q = np.linspace(-1, 1, 60); X = np.r_[-.34 + .64 * (q + 1) / 2, np.linspace(.36, L - .05, 40)]; Y = np.interp(X, np.r_[-.34 + .64 * (q + 1) / 2, .36, .50, .95, 1.45, L - .18, L - .05], np.r_[.218 * np.sqrt(np.maximum(0, 1 - np.abs(q + .06 * (1 - q * q)) ** 2.15)) + .040 * (q + 1) / 2, .052, .043, .048, .070, .112, .098]); out = [(a - 1, -b) for a, b in zip(X, Y)] + [(L - 1, 0)] + [(a - 1, b) for a, b in zip(X[::-1], Y[::-1])]
    def fn(x, y): u = x + 1; d = within(x, y, out); bowl = np.maximum(0, 1 - ((u + .02) / .315) ** 2 - (y / .200) ** 2); arch = .115 * ease((u - .12) / .42) - .070 * ease((u - .55) / 1.3); return .10 + arch - .115 * bowl ** .85 * (u < .32) - 2.6 * y * y * ease((u - .30) / .15) - .024 * (1 - bead(d / .026)), d, None
    return move(land(2.8, .62, .006, fn, steel(.13, .66)), (1, 0, 0))


@prop('cup', 'top', R=240, pad=1.1)
def cup():
    """Black coffee in white china, an ink-blue line round the cup and round the saucer, the spoon beside it. The kitchen window stands in the coffee."""
    W, B = enamel('#F8F7F2'), enamel(INK); o = [lathe([(0, .02), (.80, .02), (.84, 0), (.90, .02), (1.20, .10), (1.585, .215), (1.600, .240), (1.575, .258), (1.18, .150), (.86, .078), (.70, .066), (0, .066)], W, [0, .01, .01, .02, .15, .015, .012, .02, .15, .06, .03, 0], seg=220, sharp=180), lathe([(1.500, .2395), (1.578, .2600), (1.602, .2405), (1.588, .2160), (1.580, .2160), (1.590, .2400), (1.576, .2560), (1.500, .2345)], B, .003, seg=220, sharp=180)]
    o += [lathe([(0, .07), (.46, .07), (.50, .13), (.64, .25), (.81, .50), (.91, .78), (.965, 1.05), (.995, 1.235), (.978, 1.252), (.955, 1.243), (.920, 1.05), (.866, .78), (.77, .50), (.60, .28), (0, .20)], W, [0, .02, .03, .08, .12, .15, .15, .010, .008, .010, .15, .15, .12, .10, 0], seg=200, sharp=180), lathe([(.990, 1.190), (.9985, 1.236), (.979, 1.2560), (.952, 1.2460), (.9445, 1.205), (.950, 1.205), (.958, 1.2400), (.978, 1.2500), (.993, 1.2350), (.986, 1.190)], B, .003, seg=200, sharp=180)]; z, r = .845, .884
    p = Paint(Roughness=.055, Specular_IOR_Level=.62, Coat_Weight=1.0, Coat_Roughness=.03); p['Base Color'] = p.ramp(p.calc('ADD', p.calc('DIVIDE', p.radius(), r), p.calc('MULTIPLY', p.calc('SUBTRACT', p.noise(7, 2), .5), .035)), (0, '#1C0D06'), (.80, '#241108'), (.93, '#4A2310'), (.975, '#8C5526'), (1.0, '#B07A41')); o.append(lathe([(0, z), (r - .035, z + .001), (r - .012, z + .006), (r + .003, z + .022)], p.m, seg=200, sharp=180))
    foam = mat('#9A6230', 'gloss', wave=0); o += [ball(q, ((r - .045 - q * g) * math.cos(rad(a)), (r - .045 - q * g) * math.sin(rad(a)), z), foam, 20, (1, 1, .55)) for a, q, g in ((-62, .030, 0), (-58.5, .020, .2), (-55.6, .026, 0), (-52.5, .017, .5), (-60.4, .015, 3.4), (-49.6, .021, 0), (-47, .013, .6), (171, .024, 0), (174.3, .015, .3), (168, .013, 1))]
    f = [(.87, 0, 1.03), (1.12, 0, 1.12), (1.36, 0, 1.03), (1.42, 0, .80), (1.28, 0, .57), (.84, 0, .43)]; ear = blob(lambda p: smin(sd.path(np.stack([p[:, 0], p[:, 1] * .82, p[:, 2]], 1), f, [.075, .068, .066, .066, .068, .078], 6), np.hypot(p[:, 0], p[:, 1]) - .925 - .06 * (p[:, 2] - .75), .10), (.90, -.22, .30), (1.55, .22, 1.24), W, 120); o.append(move(ear, rot=(0, 0, 24)))
    s = leaf_spoon(); move(s, (0, 0, 0), (0, -4.0, 0)); o.append(move(s, (-.93, -1.03, .235), (0, 0, -17)))
    win = Paint(); win.b.inputs['Emission Strength'].default_value = 9; win['Emission Color'] = (1, .97, .92, 1); win['Base Color'] = (0, 0, 0, 1); panes = [mesh([(.098 * i + u * .080, .132 * j + v * .112, 0) for u, v in ((-1, -1), (-1, 1), (1, 1), (1, -1))], [(0, 1, 2, 3)], win.m, name='pane') for i in (-1, 1) for j in (-1, 1)]; move([unseen(q) for q in panes], (-.30, .30, 1.9), (0, 0, 12)); return o


@prop('pan', 'top', R=240, pad=1.35)
def pan():
    """A small iron pan, well seasoned, with a wooden handle towards the lower right. The floor is calm: words may lie on it."""
    card(128, (-1, .45), (-.35, .80), (.25, 1.45), (1, .9), size=2.7); I = Paint(Metallic=.42, Specular_IOR_Level=.5, Coat_Weight=.22, Coat_Roughness=.22); q = I.noise(1, 3, .65, I.scaled(1.4, 1.4, 1.4)); ring = I.calc('MULTIPLY', I.radius(), 46); n = I.node('ShaderNodeTexNoise', Scale=1.0, Detail=2); c = I.node('ShaderNodeCombineXYZ'); I.into(ring, c.inputs[0]); I.into(c.outputs[0], n.inputs['Vector']); I['Base Color'] = I.mix(I.ramp(q, (.36, 0.), (.66, 1.)), (.084, .092, .110, 1), (.114, .124, .147, 1)); I['Roughness'] = I.calc('MULTIPLY_ADD', q, .16, .27); I.bump(n.outputs[0], .20, .005).bump(I.noise(38, 2), .06, .004)
    o = [lathe([(0, 0), (1.38, 0), (1.50, .04), (1.84, .50), (1.885, .555), (1.898, .580), (1.880, .600), (1.848, .585), (1.795, .525), (1.475, .110), (1.36, .062), (0, .056)], I.m, [0, .03, .05, .05, .02, .012, .012, .02, .05, .08, .10, 0], seg=260, sharp=180)]; S = steel(.24, .56); st = dict(rot=(0, 0, -42)); o.append(lathe([(1.874, .5985), (1.884, .6035), (1.897, .596), (1.902, .582), (1.893, .575)], steel(.30, .50), seg=260, sharp=180))
    h = [move(slab(round_corners([(1.70, -.215), (2.10, -.150), (2.75, -.105), (2.75, .105), (2.10, .150), (1.70, .215)], [.04, .2, .02, .02, .2, .04], 6, True), .055, .022, m=I.m, seg=4), (0, 0, .30), (0, -13, 0), about=(1.70, 0, 0)), move(lathe([(0, 0), (.128, 0), (.152, .03), (.160, .20), (.150, .235), (0, .235)], S, [0, .02, .03, .02, .02, 0], seg=80), (2.60, 0, .545), (0, 90 - 9, 0))]
    wood = Paint(Roughness=.46, Specular_IOR_Level=.36); wood['Base Color'] = wood.mix(wood.ramp(wood.noise(1, 2, .5, wood.scaled(2.2, 60, 60)), (.60, 0.), (.74, .55)), wood.mix(wood.ramp(wood.noise(1, 4, .62, wood.scaled(.9, 11, 11)), (.30, 0.), (.70, 1.)), '#DDB98A', '#B98650'), '#8A5A2E'); wood.bump(wood.noise(1, 2, .5, wood.scaled(2, 60, 60)), .14, .006); X = [0, .12, .5, 1.0, 1.5, 1.85, 2.05]; hw = lambda x: np.interp(x, X, [.150, .165, .182, .196, .206, .200, .185]); g = lambda p: smax((np.sqrt((p[:, 1] / hw(p[:, 0])) ** 2 + (p[:, 2] / (hw(p[:, 0]) * .80)) ** 2) - 1) * hw(p[:, 0]) * .85, np.maximum(np.hypot(np.maximum(p[:, 0] - 1.86, 0), p[:, 1] * .9) - .20, -p[:, 0]), .03)
    hole = lambda p: smax(g(p), -(np.hypot(p[:, 0] - 1.84, p[:, 1]) - .062), .03); w = blob(hole, (-.05, -.26, -.22), (2.12, .26, .22), wood.m, 260); h.append(move(w, (2.80, 0, .582), (0, -9, 0))); h += [lathe([(0, 0), (.058, 0), (.050, .020), (0, .034)], S, .010, seg=40) for _ in range(2)]; a = math.degrees(math.atan2(.415, .32)); [move(v, (1.640, k * .13, .330), (0, -a, 0)) for v, k in zip(h[-2:], (-1, 1))]; o.append(move(h, **st)); f = .93; slot('floor', [(-f, f, .06), (f, f, .06), (f, -f, .06), (-f, -f, .06)]); anchor(0, 0, .06); return o


# ------------------------------------------------------------------ the scale
@prop('scale', 'side', R=240, pad=.5)
def scale():
    """An old kitchen scale in ink-blue enamel, a steel pan on top. Its face leans back by eighteen degrees, as much as the camera looks down: so the dial is a true circle in the picture, and a scene can draw marks and a needle on it."""
    bpy.app.handlers.render_pre.append(deep); B, S, C = enamel(INK), steel(.17, .70), mat('#F4EFE2', 'gloss'); t, y0 = math.tan(rad(18)), -.98; n = np.array([0, -math.cos(rad(18)), math.sin(rad(18))]); half = [(1.255, .10), (1.245, .45), (1.165, 1.05), (1.050, 1.60), (.910, 1.94), (.640, 2.135), (.25, 2.185)]; out = spline(half + [(-a, b) for a, b in half[::-1]], 7); face = lambda x, z, k=0.: (x, y0 + t * z - k, z)
    o = [blob(lambda p: smax(smax(sd.poly(p[:, [0, 2]], out), (p - np.array([0, y0, 0])) @ n, .17), p[:, 1] - .62, .17), (-1.35, -1.05, .02), (1.35, .75, 2.28), B, 230), slab(round_corners([(-1.37, -.99), (1.37, -.99), (1.37, .80), (-1.37, .80)], [.26, .26, .85, .85], 14, True), .135, .05, (0, -.17, .045), B, 6)] + [cyl(.11, .06, (sx * 1.08, sy * .74 - .17, 0), mat('ink', 'rubber'), .015, seg=32) for sx in (-1, 1) for sy in (-1, .45)]
    ins = [q for q in kit._inset(out, .165) if q[1] > .27]; ins = [(ins[0][0] + .005, .275)] + [tuple(q) for q in ins] + [(ins[-1][0] - .005, .275)]; o.append(tube([face(a, b, .004) for a, b in round_corners(ins, [.09] + [0] * (len(ins) - 2) + [.09], 6, True)], .0115, C, closed=True, curve=False, res=4)); c = Vector(face(0, 1.13)); at = dict(at=tuple(c), rot=(72, 0, 0))
    o += [move(q, **at) for q in (lathe([(.722, -.03), (.815, -.03), (.815, .035), (.792, .070), (.752, .078), (.724, .052), (.722, -.03)], S, [0, .01, .025, .02, .012, .012, 0], seg=200, sharp=180), lathe([(.812, -.03), (.850, -.03), (.846, .008), (.812, .014)], mat(INK, 'soft', .55), .006, seg=200), cyl(.726, .03, (0, 0, -.012), mat('#FBFAF5', 'paper', grain=.02, wave=0), 0, seg=160))]; anchor(*xf((0, 0, .018), **at))
    o += [lathe([(0, 0), (.27, 0), (.26, .05), (.15, .085), (.135, .10), (0, .10)], B, [0, .02, .03, .02, .02, 0], (0, .13, 2.145), seg=90), cyl(.092, .32, (0, .13, 2.20), S, .01, seg=60), lathe([(0, 0), (.30, 0), (.33, .03), (.33, .05), (0, .05)], S, .012, (0, .13, 2.48), seg=90)]
    o.append(lathe([(0, 0), (.60, 0), (.72, .022), (1.28, .195), (1.475, .300), (1.515, .322), (1.532, .348), (1.512, .372), (1.480, .358), (1.445, .318), (1.265, .225), (.71, .052), (.59, .030), (0, .030)], steel(.16, .72), [0, .03, .05, .08, .03, .015, .014, .014, .015, .03, .08, .05, .03, 0], (0, .13, 2.525), seg=240, sharp=180)); return o + [room((-3.0, -3.4, 0), (4.5, 0, 0))]


# ------------------------------------------------------------------ the jam jar
def gleam(a, w, z0, z1, k, r=.957):
    """A bright streak of window on the glass, soft all round, `a` degrees from the front."""
    m = bpy.data.materials.new('gleam'); m['glass'] = 1; m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = kit._node; v = n(t, 'ShaderNodeVertexColor', layer_name='col'); mx, tr, em, ou = n(t, 'ShaderNodeMixShader'), n(t, 'ShaderNodeBsdfTransparent'), n(t, 'ShaderNodeEmission', Strength=1.0), n(t, 'ShaderNodeOutputMaterial'); [t.links.new(p, q) for p, q in ((v.outputs['Color'], mx.inputs[0]), (tr.outputs[0], mx.inputs[1]), (em.outputs[0], mx.inputs[2]), (mx.outputs[0], ou.inputs[0]))]
    h = z1 - z0; o = wrap(land(w, h, .012, lambda x, y: (0 * x, 0 * x + 1, (k * ease((w / 2 - np.abs(x)) / (w * .30)) * ease((h / 2 - np.abs(y)) / (h * .16)))[..., None] * np.ones(3)), m), r, (z0 + z1) / 2, a); o.visible_shadow = o.visible_diffuse = False; return o


def jar(full=False):
    """A jam jar, open, with a blank label. full: marmalade up to the shoulder. Glass bends the light so that a filling seems to reach its outer face, so here it does. Both pictures have one size, one origin and one outline, and can be cut at any height."""
    bpy.app.handlers.render_pre.append(deep); C = bpy.context.scene.cycles; C.transparent_max_bounces = C.min_transparent_bounces = 32; kit.AZ, kit.EL = 0, 18; T, E = (.93, .97, .985), (.17, .28, .38); R, lo, hi = .950, .105, 1.80; side_ = spline([(.950, 0, 1.76), (.938, 0, 1.92), (.885, 0, 2.055), (.815, 0, 2.135), (.785, 0, 2.20), (.785, 0, 2.27)], 7); o = []
    if full:
        r = .938; h = hi - lo; g = np.random.RandomState(4); peel = []
        for _ in range(74): u, v, L, a, q = g.uniform(-1.42, 1.42), g.uniform(-h / 2 + .06, h / 2 - .02), g.uniform(.13, .30), g.normal(0, .7), g.uniform(-.13, .13); peel.append(([(u - L * math.cos(a), v - L * math.sin(a)), (u + q * -math.sin(a), v + q * math.cos(a)), (u + L * math.cos(a), v + L * math.sin(a))], g.uniform(.020, .033), g.uniform(0, 1) ** 1.5, g.rand()))
        drops = [(g.uniform(-1.3, 1.3), g.uniform(-h / 2 + .1, h / 2), g.uniform(.008, .017)) for _ in range(46)]
        def jelly(x, y, lift, much=1.):
            t = .46 + .20 * cloud(x, y, .42, 12, 3) + lift; c = tint(t, (0, '#A94506'), (.35, '#DC6C0A'), (.65, '#F4911A'), (1.0, '#FFC552'))
            for pts, w, deep, k in sorted(peel, key=lambda q: -q[2]): D, _, G = stroke(x, y, pts, 5); c = over(c, tint(t * .3 + .5 * k + .13 * G * np.minimum(D / w, 1), (0, '#B4450A'), (.45, '#EC7C10'), (.8, '#FFBC48')), ease((w - D) / (.007 + .050 * deep) + .5) * (.92 - .72 * deep) * much)
            for u, v, w in drops: D = np.hypot(x - u, y - v); c = over(c, tint(np.zeros(x.shape) + .2, (0, '#FFE2A0'), (1, '#FFE2A0')), .75 * np.exp(-((D - w) / (w * .35)) ** 2))
            return c
        P = Paint(Roughness=.42, Specular_IOR_Level=.30, Subsurface_Weight=.25, Subsurface_Radius=(1, .45, .12), Subsurface_Scale=.12); P['Base Color'] = P.drawn(); P['Emission Color'] = P.drawn(); P['Emission Strength'] = .26; P.bump(P.noise(9, 3), .08, .02)
        o += [wrap(land(3.1 * r, h, .0095, lambda x, y: (-.05 * (1 - bead((y + h / 2) / .06)), 0 * x + 1, jelly(x, y, .30 * ease(x / 1.2 * .6 + .35) * ease(.75 - y / h) - .24 * ease((np.abs(x) - .85) / .5) + .10 * ease((y - h / 2 + .25) / .25))), P.m), r, (lo + hi) / 2), lathe([(0, lo), (r - .06, lo), (r - .03, lo + .05), (r - .03, hi - .01), (0, hi - .02)], mat('#D9700E', 'soft'), seg=90)]
        o.append(move(land(1.92, 1.92, .012, lambda x, y: (.030 * ease((np.hypot(x, y) - r + .10) / .10) ** 2 + .006 * cloud(x, y, .45, 15), r + .003 - np.hypot(x, y), jelly(x * .9, y * .9, .26, .45)), P.m), (0, 0, hi - .012)))
    G = kit.glass(T, .012, .92, .30, E); o += [lathe([(0, .012), (.78, .012), (.885, .040), (.938, .100), (.950, .18)] + [(.950, z) for z in np.linspace(.3, 1.76, 8)], kit.glass((1, .90, .72), .012, .42, .30, (.42, .15, .03)) if full else G, sharp=180, seg=150), lathe([(a, z) for a, _, z in side_], G, sharp=180, seg=150), lathe([(.905, .13), (.905, 1.74), (.890, 1.90), (.838, 2.03), (.768, 2.11), (.742, 2.19)], kit.glass((.60, .72, .82), .004, .66, 0, (.30, .42, .52)), .06, sharp=180, seg=150), lathe([(0, .02), (.78, .02), (.885, .06), (.90, .105), (.84, .135), (0, .115)], kit.glass(T, .16, .60, .20, E), sharp=60, seg=150)]
    n = 60; far = [(math.cos(math.pi * i / n), math.sin(math.pi * i / n)) for i in range(n + 1)]; wall = [(.90, .13), (.90, 1.74), (.885, 1.90), (.833, 2.03), (.763, 2.11), (.742, 2.24)]; o.append(mesh([(r * a, r * b, z) for r, z in wall for a, b in far], [(k * (n + 1) + i, k * (n + 1) + i + 1, (k + 1) * (n + 1) + i + 1, (k + 1) * (n + 1) + i) for k in range(5) for i in range(n)], kit.glass((.58, .71, .82), .24, 0, 0), name='far wall'))
    o += [lathe([(.785, 2.262), (.835, 2.285), (.852, 2.325), (.835, 2.365), (.795, 2.385), (.790, 2.415), (.815, 2.435), (.826, 2.468), (.808, 2.496), (.775, 2.500), (.748, 2.480), (.742, 2.44), (.742, 2.25)], kit.glass(T, .17, .95, .70, E), .012, sharp=180, seg=150)] + [gleam(-52, .20, .30, 1.72, .92), gleam(-40, .035, .36, 1.62, .70), gleam(59, .10, .36, 1.66, .62), gleam(-50, .15, 1.86, 2.10, .60, .90), gleam(-48, .20, 2.29, 2.36, .85, .857)]
    w, h, r = 1.18, .80, .9565
    def paper(x, y): d = -(np.hypot(np.maximum(np.abs(x) - w / 2 + .07, 0), np.maximum(np.abs(y) - h / 2 + .07, 0)) + np.minimum(np.maximum(np.abs(x) - w / 2 + .07, np.abs(y) - h / 2 + .07), 0) - .07); c = tint(.5 + .5 * cloud(x, y, .35, 5, 3), (0, '#F6EFDD'), (1, '#FCF8EE')); return .004 * cloud(x, y, .4, 6), d, over(c, tint(x * 0, (0, INK), (1, INK)), .9 * ease((.0085 - np.abs(d - .060)) / .006 + .5) + .85 * ease((.0035 - np.abs(d - .084)) / .006 + .5))
    q = Paint(Roughness=.80, Specular_IOR_Level=.2); q['Base Color'] = q.drawn(); q.bump(q.noise(80, 2), .10, .005); o.append(wrap(land(w, h, .006, paper, q.m), r, .96)); f = lambda x, z: (r * math.sin(x / r), -r * math.cos(x / r), z); u, v = w / 2 - .115, h / 2 - .115; slot('label', [f(-u, .96 + v), f(u, .96 + v), f(u, .96 - v), f(-u, .96 - v)]); k = .938; slot('inside', [(-k, k, hi), (k, k, hi), (k, -k, lo), (-k, -k, lo)])
    base = plate([circle(.93, 72), circle(.72, 72)[::-1]], .05, .005, (0, 0, .002), mat(WHITE, 'paper')); base.visible_camera = False; return o + [base, room((-1.7, -2.4, 0), (3.1, 0, 0))]          # glass throws hardly any shade: this unseen ring gives the jar its weight


@prop('jar-empty', 'side', R=240, pad=.5)
def jar_empty(): return jar()

@prop('jar-full', 'side', R=240, pad=.5)
def jar_full(): return jar(True)


# ------------------------------------------------------------------ the school book
@prop('book', 'top', R=200, pad=1.0)
def book():
    """An old school book in ink-blue cloth. It has stood crooked on a shelf for years, so its pages lean out from under the cover on the right and at the bottom."""
    W, H, t = 3.94, 5.54, .66; cx, cy = -2.1 + W / 2, 2.9 - H / 2
    def edge(x, y, w, h, r=.07): a, b = np.abs(x) - w / 2 + r, np.abs(y) - h / 2 + r; return r - np.hypot(np.maximum(a, 0), np.maximum(b, 0)) - np.minimum(np.maximum(a, b), 0)
    def cover(x, y):
        d = edge(x, y, W, H, .10) - .012 * np.maximum(cloud(x, y, .10, 3, 2), 0); right = np.hypot(W / 2 - x, H / 2 - np.abs(y)); left = np.hypot(W / 2 + x, H / 2 - np.abs(y)); hinge = np.exp(-((x + W / 2 - .33) / .045) ** 2); wear = 1.05 * np.exp(-right / .30) + .55 * np.exp(-left / .22) + .50 * np.exp(-d / .045) + .22 * hinge + .30 * np.exp(-((x + W / 2 - .10) / .07) ** 2) + .15 * cloud(x, y, .09, 4, 3) + .10 * cloud(x, y, .9, 5, 2)
        c = tint(.5 + .5 * cloud(x, y, .8, 6, 3), (0, '#1C3780'), (1, '#27479A')); c = over(c, tint(x * 0, (0, '#7F90BD'), (1, '#7F90BD')), .85 * ease((wear - .34) / .42)); c = over(c, tint(.5 + .5 * cloud(x, y, .05, 7, 2), (0, '#A8926C'), (1, '#CDB98F')), ease((wear - .86) / .12)); z = -.055 * hinge - .20 * (1 - bead((x + W / 2) / .24)) - .030 * (1 - bead(d / .035)) + .018 * (y / 2.8) ** 2 + .010 * cloud(x, y, 1.4, 8) - .02 * ease((wear - .86) / .2); return z, d, np.concatenate([c, ease((wear - .3) / .4)[..., None]], -1)
    C = Paint(Specular_IOR_Level=.30, Sheen_Weight=.12); C['Base Color'] = C.drawn(); C['Roughness'] = .74; [C.bump(C.noise(1, 2, .6, C.scaled(*q)), .42, .010) for q in ((52, 7, 1), (7, 52, 1))]; o = [move(land(W, H, .0125, cover, C.m), (cx, cy, .07 + t + .065)), slab(rr(W - .04, H - .04, .09), .06, .015, (cx, cy, .045 + t), mat(INK, 'plaster', .8))]
    o += [slab(rr(W, H, .10), .07, .022, (2.1 - W / 2, H / 2 - 2.9, 0), mat('#2A458E', 'plaster')), box(.30, H - .1, t + .02, (-1.90, .03, .05), .10, mat(INK, 'plaster', .8))]; P = Paint(Roughness=.85, Specular_IOR_Level=.15, Emission_Strength=.10); f = P.noise(1, 3, .75, P.scaled(.35, .35, 34)); c = P.ramp(f, (.30, '#BBA67C'), (.46, '#EADFC3'), (.62, '#F6EFDC'), (.78, '#D8C9A4')); P['Base Color'] = c; P['Emission Color'] = c
    a, b = (-1.95, 1.885, -2.685, 2.80), (-1.80, 2.030, -2.830, 2.66); z0, z1 = .07, .07 + t; V = [(x, y, z) for (l, r, u, v), z in ((b, z0), (a, z1)) for x, y in ((l, u), (r, u), (r, v), (l, v))]; o.append(mesh(V, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], P.m)); lw, lh, lx, ly, lz = 2.35, 1.42, cx + .16, 1.10, .07 + t + .078
    def label(x, y): d = edge(x, y, lw, lh, .03) - .006 * np.maximum(cloud(x, y, .06, 13, 2), 0); c = tint(.5 + .5 * cloud(x, y, .5, 14, 3) - .5 * np.exp(-d / .05), (-.3, '#DCCBA0'), (.2, '#EFE3C4'), (1, '#F7EFD9')); line = lambda q, w: ease((w / 2 - np.abs(edge(x, y, lw - 2 * q, lh - 2 * q, .06))) / .006 + .5); return cover(x + lx - cx, y + ly - cy)[0] + .003 * cloud(x, y, .9, 15) - .006 * (1 - bead(d / .012)), d, over(c, tint(x * 0, (0, '#2B478F'), (1, '#2B478F')), .82 * np.maximum(line(.085, .022), line(.122, .009)))
    L = Paint(Roughness=.82, Specular_IOR_Level=.2); L['Base Color'] = L.drawn(); L.bump(L.noise(60, 3), .16, .006); o.append(move(land(lw, lh, .0062, label, L.m), (lx, ly, lz))); u, v = lw / 2 - .16, lh / 2 - .16; slot('label', [(lx - u, ly + v, lz), (lx + u, ly + v, lz), (lx + u, ly - v, lz), (lx - u, ly - v, lz)]); return o


# ------------------------------------------------------------------ the scissors
@prop('scissors-top', 'top', R=240, pad=.6)
def scissors_top():
    """Kitchen scissors, a little open, points up, the pivot at the origin: ground steel blades, a rough bit between the grips for nuts, orange handles, the left one large enough for three fingers."""
    card(75, (-1, .38), (-.5, .95), (-.15, .42), (.2, 1.10), (.6, .42), (1, .85), size=3.2); O = mat(ORANGE, 'soft', rough=.36, spec=.46, sss=.10); S = steel(.17, .70, (70, 1.5, 1), .06); o = []
    out = spline([(-.150, .30), (-.105, 1.2), (-.040, 2.3), (.020, 3.02), (.045, 3.08), (.078, 3.04), (.215, 2.30), (.335, 1.30), (.385, .45), (.360, .05), (.220, -.32), (-.02, -.62), (-.16, -1.05), (-.33, -1.15), (-.44, -1.00), (-.30, -.66), (-.335, -.30), (-.310, .02)], 8, True)
    def half(s, top, big):
        """One half, its blade on the side s, its grip on the other. top: the upper one, that shows its ground bevel."""
        def blade(x, y):
            x, y = x * s, y + 1; d = within(x, y, out); cutting = x - np.interp(y, [.3, 1.2, 2.3, 3.05], [-.150, -.105, -.040, .030]); up_ = ease((y - .25) / .25); g = (np.clip(cutting / .125, 0, 1) - 1) * .034 * up_ if top else -.010 * np.exp(-((cutting - .10) / .012) ** 2) * up_; teeth = -.016 * (.5 + .5 * np.sign(np.sin(y * TAU / .085))) * ease((-.30 - y) / .03) * ease((y + .72) / .03) * ease((-.10 - x - .12 * (y + .3)) / .03) if top else 0; return .060 + g + teeth - .012 * (x / .4) ** 2 - .014 * (1 - bead(d / .016)), d, None
        k, rx, ry, cx, cy = (.112, .43, .70, -.69, -1.98) if big else (.108, .37, .53, -.64, -1.80); loop = [(cx + rx * math.copysign(abs(math.cos(a)) ** .82, math.cos(a)), cy + ry * math.copysign(abs(math.sin(a)) ** .82, math.sin(a))) for a in np.linspace(0, TAU, 49)[:-1]]
        def grip(p): p = p * np.array([s, 1, 1]); D = np.abs(sd.poly(p[:, :2], loop)); th = k * (1 + .22 * ease((cy + .1 - p[:, 1]) / ry)); ring = (np.sqrt((D / th) ** 2 + ((p[:, 2] - .03) / .145) ** 2) - 1) * .11; arm = np.sqrt((stroke(p[:, 0], p[:, 1], [(-.20, -.76), (-.33, -1.02), (cx + rx * .62, cy + ry * .86)], 4)[0] / .165) ** 2 + ((p[:, 2] - .03) / .125) ** 2); return smin(ring, (arm - 1) * .12, .09)
        x = sorted((s * (cx - rx - .22), s * .06)); return [move(land(1.10, 4.5, .0095, blade, S), (0, 1, 0)), blob(grip, (x[0], cy - ry - .24, -.13), (x[1], -.50, .20), O, 230)]
    o += [move(half(1, True, True), (0, 0, .168), (0, 0, -8.5)), move(half(-1, False, False), (0, 0, .135), (0, 0, 8.5)), lathe([(0, 0), (.160, 0), (.158, .022), (.135, .040), (0, .046)], steel(.14, .74), [0, .006, .010, .012, 0], (0, 0, .222), seg=90), move(slab(rr(.205, .030, .008), .006, .002, m=mat('ink', 'soft', .7)), (0, 0, .2655), (0, 0, 34))]; anchor(0, 0, .2); return o
