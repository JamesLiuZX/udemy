"""The objects that the first films turn on: the jar with exactly fifty coins, the two doors, the boxes that all look alike, the marquee, the dial, the empty chair."""
import kit
from kit import *
from objects.money import coin_solid
from objects.story import blank, upright

def patch(fn, nu, nv, m, sm=60):
    """A smooth surface through fn(u, v), u and v from 0 to 1."""
    V = [fn(u, v) for u in np.linspace(0, 1, nu) for v in np.linspace(0, 1, nv)]; return mesh(V, [(i * nv + j, (i + 1) * nv + j, (i + 1) * nv + j + 1, i * nv + j + 1) for i in range(nu - 1) for j in range(nv - 1)], m, sm=sm)

# ------------------------------------------------------------------ the jar
def pour(n, R, T, Rin, seed=3, K=4.0):
    """Drop n coins into a round jar and let them come to rest: a real pile, because it really fell. One matrix per coin (about its centre). Kept on disk, since it takes a while."""
    f = os.path.join(BUILD, f'pour_{n}_{R}_{T}_{Rin}_{seed}.npy')
    if os.path.exists(f): return [Matrix(q.tolist()) for q in np.load(f)]
    S = bpy.context.scene; r = random.Random(seed); bpy.ops.rigidbody.world_add(); w = S.rigidbody_world; w.substeps_per_frame = 24; w.solver_iterations = 40; S.frame_end = w.point_cache.frame_end = 330
    def body(o, kind):
        bpy.context.view_layer.objects.active = o; bpy.ops.rigidbody.object_add(type=kind); b = o.rigid_body; b.collision_shape = 'CONVEX_HULL'; b.use_margin = True; b.collision_margin = .004 * K; b.friction = .38; b.restitution = .08; return o
    prism = lambda pts, z0, z1: mesh([(x, y, z) for z in (z0, z1) for x, y in pts], [tuple(range(len(pts)))[::-1], tuple(range(len(pts), 2 * len(pts)))] + [(i, (i + 1) % len(pts), (i + 1) % len(pts) + len(pts), i + len(pts)) for i in range(len(pts))])
    N = 24; k = Rin * K / math.cos(math.pi / N); hold = [body(prism(circle(12, 8), -3, 0), 'PASSIVE')]
    for i in range(N): a = TAU * i / N; hold.append(body(move(prism([(0, -.8), (3, -.8), (3, .8), (0, .8)], -1, 34 * K), (Rin * K * math.cos(a), Rin * K * math.sin(a), 0), (0, 0, math.degrees(a))), 'PASSIVE'))
    disc = [body(move(prism(circle(R * K, 30), -T * K / 2, T * K / 2), (r.uniform(-.5, .5) * (Rin - R) * K, r.uniform(-.5, .5) * (Rin - R) * K, (.5 + .52 * i) * K), (r.uniform(-34, 34), r.uniform(-34, 34), r.uniform(0, 360))), 'ACTIVE') for i in range(n)]
    for t in range(1, 331): S.frame_set(t)
    dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in disc: m = np.array(o.evaluated_get(dg).matrix_world); m[:3, 3] /= K; out.append(m)
    bpy.ops.rigidbody.world_remove(); [bpy.data.objects.remove(o) for o in hold + disc]; S.frame_set(1); out = np.array(out); far = np.hypot(out[:, 0, 3], out[:, 1, 3]).max(); print(f'  {n} coins at rest, pile {out[:, 2, 3].max() + R:.2f} high, furthest centre {far:.2f}'); np.save(f, out); return [Matrix(q.tolist()) for q in out]

def one(objs):
    """Join the parts of a small thing into one mesh, so that copies of it are cheap."""
    q = [bake(o) for o in flat(objs)]; [setattr(o.data, 'name', 'part') for o in q]
    with bpy.context.temp_override(active_object=q[0], object=q[0], selected_objects=q, selected_editable_objects=q): bpy.ops.object.join()
    return q[0]

SEED, TURN = 1, 120   # of a dozen pours, the one that shows the light the most faces, and how far round
def jar(coins=0):
    R = .95; body = [(.95, .17), (.95, 2.10)] + [(r, z) for r, _, z in spline([(.95, 0, 2.10), (.935, 0, 2.28), (.86, 0, 2.46), (.775, 0, 2.58), (.745, 0, 2.66), (.745, 0, 2.76)], 6)][1:]
    if coins:
        rest = pour(coins, .37, .088, .89, SEED); c = one(coin_solid(.37, .088, detail=True)); c.data.transform(Matrix.Translation((0, 0, -.044)))
        for m in rest: q = copy(c)[0]; q.matrix_world = Matrix.Translation((0, 0, .13)) @ Matrix.Rotation(rad(TURN), 4, 'Z') @ m
        bpy.data.objects.remove(c)
    T, E = (.93, .975, .975), (.40, .56, .57)
    lathe([(0, .012), (.80, .012), (.905, .045), (.945, .10)] + body, glass(T, .035, .78, .85, E), sharp=180, seg=128)
    lathe([(0, .02), (.80, .02), (.90, .06), (.90, .10), (.86, .125), (0, .125)], glass(T, .20, .60, .25, E), sharp=60, seg=128)                                                                                                         # the thick bottom
    lathe([(.735, 2.75), (.80, 2.755), (.835, 2.80), (.835, 2.86), (.80, 2.905), (.735, 2.91), (.705, 2.87), (.705, 2.79), (.735, 2.75)], glass(T, .12, .80, .9, E), sharp=180, seg=128)                                                    # the lip
    # a label on a string, hung round the neck like the ones on old decanters
    s, P = mat('red', 'rubber'), mat('white', 'paper'); a = 14; W, H = 1.10, .52; y, z = -(R + .035), 1.86; at = dict(at=(0, y, z), rot=(90, 0, 0)); st = dict(rot=(0, 0, a)); g = [slab(rr(W, H, .07), .030, .010, m=P, seg=3)]
    g += [plate([circle(.052, 32), circle(.028, 24)[::-1]], .040, .008, (q * (W / 2 - .085), H / 2 - .085, 0), mat('brass')) for q in (-1, 1)]; move(g, **at)
    for q in (-1, 1): x = q * (W / 2 - .085); g.append(tube([(x, y + .02, z + H / 2 - .10), (x, y - .035, z + H / 2 - .07), (x * .97, y + .01, z + H / 2 + .02), (q * .44, -.765, 2.49), (q * .43, -.632, 2.655), (q * .48, -.59, 2.68)], .016, s, curve=False, res=4))
    g.append(tube([(.768 * math.cos(t), .768 * math.sin(t), 2.675) for t in np.linspace(0, TAU, 73)[:-1]], .017, s, closed=True, curve=False, res=4)); move(g, **st); slot('label', [xf(xf((u * (W / 2 - .07), v * (H / 2 - .06) - .02, .032), **at), **st) for u, v in ((-1, 1), (1, 1), (1, -1), (-1, -1))]); anchor(0, 0)
    plate([circle(.93, 72), circle(.80, 72)[::-1]], .05, .005, (0, 0, .002), P).visible_camera = False   # glass casts no shadow of its own here: this unseen ring gives the jar its weight

@obj('jar-coins', 'jar coins fifty index fund savings everything whole market pool', px=1040)
def jar_coins(): jar(50)

@obj('jar-empty', 'jar empty glass savings label', px=1040)
def jar_empty(): jar()

# ------------------------------------------------------------------ two doors
def door(c='cobalt', turn=0):
    """A door in its frame, standing by itself like a piece of a stage. turn: degrees that it stands open, towards us."""
    W, H, z0 = 1.50, 3.10, .15; P, D, B, K = mat('white', 'plaster'), mat(c, 'soft'), mat('brass'), mat('ink', 'soft', .6); y0 = -.23; st = dict(rot=(0, 0, 10)); t = W / 2
    left = [box(.26, .46, H + .04, (-t - .14, 0, z0), .02, P, 3)]; right = [box(.26, .46, H + .04, (t + .14, 0, z0), .02, P, 3)]
    top = [box(W + .62, .48, .22, (0, 0, z0 + H + .03), .02, P, 3), box(W + .58, .42, .50, (0, 0, z0 + H + .24), .015, P, 3), box(W + .76, .60, .09, (0, 0, z0 + H + .73), .03, P, 4), box(W + .90, .70, .10, (0, 0, z0 + H + .81), .035, P, 4)]
    for q, h, e in ((.225, .05, .018), (.155, .075, .012)): top.append(upright(plate([[(-t - q, 0), (-t - .055, 0), (-t - .055, H + .035), (t + .055, H + .035), (t + .055, 0), (t + q, 0), (t + q, H + q - .02), (-t - q, H + q - .02)]], h, e, m=P), (0, y0 + .004, z0)))   # the moulding round the opening, in two steps
    base = [box(W + 1.10, 1.25, z0 - .02, (0, -.05, 0), .04, mat('sand', 'plaster'), 4), box(W + .02, .40, .03, (0, 0, z0 - .025), .01, B, 3)]; zp = z0 + H + .49
    top += [upright(slab(rr(1.34, .31, .03), .030, .010, m=mat('white', 'soft', 1.05), seg=3), (0, -.205, zp)), upright(plate([rr(1.40, .37, .05), rr(1.30, .27, .02)[::-1]], .045, .012, m=B), (0, -.205, zp))]
    # the leaf, drawn upright, hinged on its left edge
    f = -.26; o = [upright(slab(rr(W - .03, H - .03, .015), .12, .012, m=D, seg=3), (0, f + .12, z0 + H / 2))]; pans = [(-.345, 2.18, .50, 1.44), (.345, 2.18, .50, 1.44), (-.345, .72, .50, .92), (.345, .72, .50, .92)]
    def side_of(q): return [upright(plate([rr(w, h, .02), rr(w - .10, h - .10, .01)[::-1]], .036, .014, m=D, res=3), (x, f + .008, z0 + z)) for x, z, w, h in pans] + [upright(slab(rr(w - .19, h - .19, .015), .030, .012, m=D, seg=3), (x, f + .008, z0 + z)) for x, z, w, h in pans] + [upright(lathe([(0, 0), (.092, 0), (.080, .022), (.036, .030), (.032, .085), (.070, .115), (.098, .160), (.086, .205), (0, .222)], B, .012, seg=56), (t - .125, f, z0 + 1.42)), upright(slab(rr(.085, .17, .04), .016, .006, m=B, seg=3), (t - .125, f + .004, z0 + 1.20)), upright(slab(rr(.022, .070, .010), .008, .002, m=K, seg=2), (t - .125, f - .010, z0 + 1.20))]
    front = side_of(0); back = side_of(0); [move(q, (0, 2 * f + .12, 0), (0, 0, 180)) for q in [back]]; back = [q for q in back[:-3]] + move(back[-3:], (2 * (t - .125), 0, 0)); o += front + back
    o += [upright(slab(rr(.46, .125, .03), .018, .007, m=B, seg=3), (0, f + .004, z0 + 1.32)), upright(slab(rr(.36, .045, .02), .008, .002, m=K, seg=2), (0, f - .012, z0 + 1.325)), upright(slab(rr(W - .16, .20, .02), .014, .005, m=B, seg=3), (0, f + .004, z0 + .125))] + [cyl(.030, .20, (-t + .004, f - .018, z0 + z), B, .008, seg=24) for z in (.35, 1.45, 2.55)]
    if turn: move(o, rot=(0, 0, -turn), about=(-t + .004, f - .018, 0)); slot('through', [xf(p, **st) for p in ((-t, .23, z0 + H), (t, .23, z0 + H), (t, .23, z0), (-t, .23, z0))]); META['over'] = flat([right, top])
    move([left, right, top, base, o], **st); blank('sign', 1.24, .23, lambda x, y: xf((x, -.238, zp + y), **st)); anchor(0, 0)

for _c in ('cobalt', 'red'):
    _n = {'cobalt': 'blue'}.get(_c, _c)
    obj(f'door-{_n}', 'door closed choice entrance permission two doors', px=1120)(lambda c=_c: door(c))
    obj(f'door-{_n}-open', 'door open choice entrance access permission two doors', px=1160)(lambda c=_c: door(c, 112))

# ------------------------------------------------------------------ the boxes that look alike
def tray(w, d, h, t, r, m, z=0, e=.016):
    """The walls of an open box, t thick, with round upright corners. Two objects: the walls in front of whatever is inside (front and right), and the two behind it."""
    n = 8; q = np.linspace(0, 90, 5); prof = [(0, z, 0)] + [(e - e * math.cos(rad(a)), z + h - e + e * math.sin(rad(a)), a) for a in q] + [(t - e + e * math.sin(rad(a)), z + h - e + e * math.cos(rad(a)), 90 + a) for a in q] + [(t, z, 180)]
    ring = lambda a: np.array(rr(w - 2 * a, d - 2 * a, max(r - a, .003), n)); P0 = ring(0); L = len(P0); c = np.stack([np.clip(P0[:, 0], -(w / 2 - r), w / 2 - r), np.clip(P0[:, 1], -(d / 2 - r), d / 2 - r)], 1); N2 = P0 - c; N2 /= np.linalg.norm(N2, axis=1)[:, None]
    V = np.array([(*p, zz) for a, zz, _ in prof for p in ring(a)]); N = np.array([(*(v * math.cos(rad(k))), math.sin(rad(k))) for _, _, k in prof for v in N2]); parts = []
    for near in (True, False):
        F = [(i * L + j, i * L + (j + 1) % L, (i + 1) * L + (j + 1) % L, (i + 1) * L + j) for j in range(L) for i in range(len(prof) - 1) if ((P0[j] + P0[(j + 1) % L]) @ (1 / w, -1 / d) > 0) == near]
        me = bpy.data.meshes.new('tray'); me.from_pydata(V.tolist(), [], F); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.normals_split_custom_set_from_vertices(N.tolist()); parts.append(kit._link(me, 'tray', m))
    return parts

def keepsake(open_=False, c='cobalt'):
    W, D, H = 2.0, 1.55, 1.22; C, I, L = mat(c, 'soft'), mat('sand', 'paper', 1.1), mat('white', 'paper'); st = dict(rot=(0, 0, 8)); f = -D / 2; near, far = tray(W, D, H, .055, .06, C); n2, f2 = tray(W - .10, D - .10, H - .025, .030, .03, I); o = [near, far, n2, f2, slab(rr(W - .04, D - .04, .05), .05, .01, m=C, seg=2), slab(rr(W - .12, D - .12, .03), .012, .003, (0, 0, .05), I, 2)]
    lab = [upright(slab(rr(1.26, .56, .035), .014, .005, m=L, seg=3), (0, f + .002, .46)), upright(plate([rr(1.18, .48, .02), rr(1.155, .455, .012)[::-1]], .004, .001, m=mat('ink', 'paper')), (0, f - .011, .46))]
    lid = [box(W + .10, D + .10, .40, (0, 0, 0), .035, C, 5), plate([rr(W + .125, D + .125, .06), rr(W + .06, D + .06, .03)[::-1]], .035, .010, (0, 0, .045), mat(c, 'soft', .8))]
    if open_: move(lid, (0, 0, 0), (0, 0, 90)); move(lid, rot=(0, 72, 0)); V = np.array([lid[0].matrix_world @ v.co for v in lid[0].data.vertices]); move(lid, (W / 2 + .03 - V[V[:, 2] > .6][:, 0].min(), .05, -V[:, 2].min())); META['over'] = [near, n2] + lid
    else: move(lid, (0, 0, H - .36)); slot('top', [xf(p, **st) for p in ((-.85, .62, H + .042), (.85, .62, H + .042), (.85, -.62, H + .042), (-.85, -.62, H + .042))])
    move(o + lab + lid, **st); blank('label', 1.10, .40, lambda x, y: xf((x, f - .016, .46 + y), **st)); anchor(0, 0)
    if open_: slot('inside', [xf(p, **st) for p in ((-W / 2 + .10, D / 2 - .10, .07), (W / 2 - .10, D / 2 - .10, .07), (W / 2 - .10, f + .10, .07), (-W / 2 + .10, f + .10, .07))])

@obj('box-closed', 'box closed lid same label wrapper product inside', px=1000)
def box_closed(): keepsake()

@obj('box-open', 'box open lid off empty inside wrapper product', px=1080)
def box_open(): keepsake(True)

# ------------------------------------------------------------------ the marquee
@obj('marquee', 'marquee tent event hire wedding small business', px=1160)
def marquee():
    """A striped event tent with a high peak: the kind that a small firm rents out for a wedding."""
    S, z0, Hp = 1.62, 1.62, 1.72; G, W, B, O = mat('green', 'soft'), mat('white', 'soft'), mat('brass'), mat('oak', 'plaster'); n = 6; o = []; st = dict(rot=(0, 0, 14)); rise = lambda t: Hp * (.30 * t + .70 * t ** 2.3); half = lambda t: S * (1 - t) + .055 * t
    for k in range(4):
        side_ = []
        for i in range(n):
            c = G if i % 2 else W; a, b = -1 + 2 * i / n, -1 + 2 * (i + 1) / n
            side_.append(patch(lambda u, v: ((a + (b - a) * u) * half(v), -half(v) - .030 * math.sin(math.pi * u) * (1 - v) ** .5, z0 + rise(v) + .030 * math.sin(math.pi * u) * (1 - v) ** .5), 9, 30, c))
            drop = lambda u: .17 + .13 * math.sin(math.pi * u) ** .55; side_.append(patch(lambda u, v: ((a + (b - a) * u) * S, -S - .012 - .035 * math.sin(math.pi * u) - .02 * v, z0 + .01 - drop(u) * v), 15, 6, c)); side_.append(tube([((a + (b - a) * u) * S, -S - .032 - .035 * math.sin(math.pi * u), z0 + .01 - drop(u)) for u in np.linspace(0, 1, 15)], .011, G if c is W else W, curve=False, res=3))
        side_ += [tube([(-half(v), -half(v), z0 + rise(v) + .004) for v in np.linspace(0, 1, 26)], .022, W, curve=False), tube([(-S, -S - .008, z0 + .012), (S, -S - .008, z0 + .012)], .026, W, curve=False)]; o.append(move(side_, rot=(0, 0, 90 * k)))
    pleat = lambda a, z: 1 + .10 * math.cos(13 * a) * min(1, abs(z - .74) * 2.2 + .25)   # curtains, gathered at each pole
    for x in (-1, 1):
        for y in (-1, 1): p = S - .13; o += [lathe([(.05, .03)] + [(r, z) for r, _, z in spline([(.185, 0, .04), (.165, 0, .30), (.105, 0, .66), (.090, 0, .76), (.125, 0, .92), (.185, 0, 1.25), (.215, 0, 1.60)], 7)], W, sharp=180, seg=156, mod=pleat, at=(x * p, y * p, 0)), lathe([(.085, .715), (.112, .725), (.118, .765), (.112, .80), (.085, .81)], B, 0, (x * p, y * p, 0), sharp=180, seg=48), cyl(.045, z0, (x * p, y * p, 0), W, .01, seg=32)]
        for y in (-1, 1): e = (x * 2.28, y * 2.28); o += [tube([(x * S, y * S, z0 - .02), (e[0], e[1], .10)], .012, mat('sand', 'soft', .9), curve=False, res=3), move(cyl(.032, .30, (0, 0, -.06), O, .010, seg=16, r2=.036), (*e, 0), (-14 * y, 14 * x, 0))]
    o += [slab(rr(3.05, 3.05, .08), .045, .018, m=mat('sand', 'plaster'), seg=4), lathe([(0, 0), (.085, 0), (.075, .05), (.032, .09), (.026, .62), (0, .62)], W, .008, (0, 0, z0 + Hp - .01), seg=40), ball(.050, (0, 0, z0 + Hp + .64), B, 32)]
    o.append(patch(lambda u, v: (.026 + .62 * u, .075 * math.sin(u * 5.2) * u ** .6, z0 + Hp + .57 - .17 * (1 - u) * (v * 2 - 1) - .19 - .02 * u + .02 * u), 24, 8, mat('red', 'soft'))); move(o, **st); anchor(0, 0)

# ------------------------------------------------------------------ the dial
def dial(needle=True):
    """A dial with a needle, or without one: then the studio draws its own on the slot, and the hub stays on top."""
    R, h = 1.22, .42; K, B, W, st, at = mat('ink', 'soft'), mat('brass'), mat('white', 'paper'), dict(rot=(0, 0, 12)), dict(at=(0, 0, 1.46), rot=(80, 0, 0)); a0, a1 = 212, -32; arc = lambda r, p, q: [(r * math.cos(rad(t)), r * math.sin(rad(t))) for t in np.linspace(p, q, 40)]
    f = [lathe([(0, 0), (R - .10, 0), (R, .08), (R, h - .04), (R - .03, h), (R - .09, h), (R - .11, h - .05), (0, h - .05)], K, [0, .04, .05, .02, .02, .02, .01, 0], seg=160), lathe([(R - .115, h - .02), (R - .065, h - .02), (R - .055, h + .022), (R - .085, h + .034), (R - .115, h + .012), (R - .115, h - .02)], B, 0, seg=160, sharp=60), cyl(R - .11, .012, (0, 0, h - .052), W, .002, seg=128)]; z = h - .040
    for c, p, q in (('red', a0, 134), ('brass', 131, 49), ('green', 46, a1)): f.append(plate([arc(.94, p, q) + arc(.80, q, p)], .016, .005, (0, 0, z - .004), mat(c, 'soft'), res=2))
    for i in range(13): a = a0 + (a1 - a0) * i / 12; L = .13 if i % 3 == 0 else .07; f.append(move(slab(rr(L, .034 if i % 3 == 0 else .020, .008, 3), .010, .003, m=K, seg=2), ((.745 - L / 2) * math.cos(rad(a)), (.745 - L / 2) * math.sin(rad(a)), z - .002), (0, 0, a)))
    hub = [lathe([(0, 0), (.125, 0), (.125, .045), (.095, .075), (0, .082)], K, .012, (0, 0, z + .030), seg=64), lathe([(0, .07), (.045, .07), (.040, .095), (0, .10)], B, .008, (0, 0, z + .030), seg=40)]; f.append(hub)
    if needle: f.append(move(slab(round_corners([(-.26, -.050), (.10, -.040), (.80, -.010), (.80, .010), (.10, .040), (-.26, .050)], [.03, .02, .006, .006, .02, .03], 4, True), .028, .010, m=mat('ink', 'soft', .8), seg=3), (0, 0, z + .030), (0, 0, 62)))
    else: META['over'] = flat(hub)
    move(f, **at); b = [slab(rr(1.35, .92, .16), .15, .05, m=K, seg=5), box(.34, .26, .36, (0, .10, .10), .05, K, 4)]; move([f, b], **st); s = 1.0; slot('face', [xf(xf((x * s, y * s, z + .020), **at), **st) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))]); anchor(0, 0)

@obj('gauge', 'gauge dial needle score risk meter speed', px=960)
def gauge(): dial()

@obj('gauge-blank', 'gauge dial score risk meter without needle', px=960)
def gauge_blank(): dial(False)

# ------------------------------------------------------------------ an empty chair
@obj('chair', 'chair empty seat interview office waiting', px=1040)
def chair():
    O, C = mat('oak', 'plaster'), mat('cobalt', 'soft'); o = []; limb = lambda a, b, r0, r1, m=O: tube([a, b], 1, m, curve=False, radii=[r0, r1], res=6)
    for s in (-1, 1): o += [limb((s * .72, -.72, 0), (s * .60, -.58, 1.32), .050, .082), tube([(s * .70, .80, 0), (s * .60, .62, 1.10), (s * .60, .66, 1.60), (s * .63, .86, 2.86)], 1, O, radii=[.050, .080, .078, .052], res=6), limb((s * .655, -.62, .62), (s * .655, .70, .62), .036, .036)]
    o += [limb((-.655, .02, .62), (.655, .02, .62), .034, .034), blob(lambda p: smax(sd.box(p, (0, -.01, 1.36), (.80, .76, .075), .06), (np.hypot(p[:, 0] / 1.02, (p[:, 1] + .01) / .98) - 1.0) * .8, .05), (-.95, -.92, 1.2), (.95, .90, 1.52), O, 110)]
    o.append(blob(lambda p: smax(smax(sd.box(p, (0, -.03, 1.50), (.74, .70, .13), .10), (np.hypot(p[:, 0] / .95, (p[:, 1] + .03) / .91) - 1.0) * .8, .08), p[:, 2] - 1.60 + .05 * np.exp(-((p[:, 0] / .40) ** 2 + ((p[:, 1] + .02) / .38) ** 2)), .05), (-.90, -.90, 1.33), (.90, .85, 1.70), C, 120))
    def back(p): q = p.copy(); c, s = math.cos(rad(9.5)), math.sin(rad(9.5)); y, z = q[:, 1] - .80, q[:, 2] - 2.46; q[:, 1], q[:, 2] = y * c - z * s + .17 * q[:, 0] ** 2, y * s + z * c; return smax(sd.box(q, (0, 0, 0), (.80, .075, .37), .07), np.hypot(q[:, 0] / .93, q[:, 2] / .50) - 1.0, .06)
    o.append(blob(back, (-.95, .45, 1.95), (.95, 1.05, 2.98), C, 130)); move(o, rot=(0, 0, 16)); anchor(0, 0)

# ------------------------------------------------------------------ desk things
@obj('scissors', 'scissors cut trim shorten edit fee', px=1000)
def scissors():
    S, H, B = mat('steel', 'satin'), mat('red', 'soft'), mat('brass'); out = []
    for s in (1, -1):
        b = [plate([round_corners([(-.20, -.10), (.18, -.155), (2.15, -.035), (2.20, .012), (.18, .150), (-.20, .115)], [.06, .08, .02, .02, .10, .06], 5, True)], .050, .014, m=S), plate([round_corners([(-.80, .10), (-.10, -.12), (.14, -.12), (.16, .10), (-.12, .13), (-.76, .30)], .05, 4, True)], .075, .025, (0, 0, -.012), S)]
        g = blob(lambda p: smin(np.hypot(np.hypot(np.maximum(np.abs(p[:, 0] + 1.36) - .20, 0), p[:, 1] - .34) - .29, (p[:, 2] - .03) * .9) - .098, sd.limb(p, (-.98, .20, .03), (-.46, .08, .03), .105, .060), .10), (-2.0, -.20, -.14), (-.34, .92, .20), H, 120); b.append(g)
        if s < 0: [o.data.transform(Matrix.Diagonal((1, -1, 1, 1))) for o in b[:0]]; b = [flipped(o) for o in b]
        out.append(move(b, (0, 0, .10 + (.056 if s > 0 else 0)), (0, 0, -s * 13)))
    out.append(lathe([(0, 0), (.080, 0), (.080, .020), (.060, .045), (0, .050)], B, .010, (0, 0, .200), seg=48)); move(out, rot=(0, 0, 152)); anchor(0, 0)

def flipped(o):
    """Its mirror image across the x axis."""
    n = bake(o); me = n.data; k = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', k); k = k.reshape(-1, 3); M = np.array(n.matrix_world); k = k @ M[:3, :3].T + M[:3, 3]; k[:, 1] *= -1; F = [tuple(p.vertices)[::-1] for p in me.polygons]; m = me.materials[0] if len(me.materials) else None; bpy.data.objects.remove(n); q = mesh(k, F, m, sm=38); w = q.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 80; return q

@obj('microphone', 'microphone record voice interview podcast speak', px=960)
def microphone():
    K, B = mat('ink', 'soft'), mat('brass'); a = 24; o = [lathe([(0, 0), (.78, 0), (.78, .10), (.70, .17), (.24, .20), (0, .20)], K, [0, .04, .05, .05, .05, 0], seg=128), lathe([(0, .19), (.165, .19), (.150, .27), (.085, .31), (0, .31)], B, .015, seg=64), slab(rr(.20, .11, .05), .035, .012, (.40, -.33, .180), mat('red', 'soft', glow=.5), 4, (0, 0, 40))]
    P = [(0, 0, .28), (.02, .04, .66), (.03, .10, 1.02), (.0, .06, 1.38), (-.02, -.08, 1.60)]; o.append(tube(P, .060, K, res=10)); o += [tube([tuple(Vector(p) + Vector((0, 0, 0))) for p in spline(P, 40)[i:i + 2]], .071, K, curve=False, res=5) for i in range(8, 114, 6)]
    h = [lathe([(0, 0), (.105, 0), (.150, .10), (.170, .30), (.170, .54), (0, .54)], K, [0, .03, .06, .06, .01, 0], seg=80), lathe([(.150, .40), (.186, .40), (.186, .47), (.150, .47)], B, .012, seg=80), ball(.41, (0, 0, .88), mat('red', 'rubber', grain=.30, wave=0), 96, (1, 1, 1.14))]; move(h, rot=(a, 0, 0)); move(h, (-.02, -.07, 1.56)); o.append(h); move(o, rot=(0, 0, 18)); anchor(0, 0)

def crumple(r, seed, m):
    """A ball of crushed paper: a rough stone cut by many planes, with creases pushed in."""
    g = np.random.default_rng(seed); n = g.normal(size=(46, 3)); n /= np.linalg.norm(n, axis=1)[:, None]; d = g.uniform(.78, 1.0, 46); o = ball(1, (0, 0, 0), m, 72); me = o.data; k = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', k); k = k.reshape(-1, 3); k /= np.linalg.norm(k, axis=1)[:, None]
    s = np.sort(d / np.maximum(k @ n.T, 1e-3), 1); q = s[:, 0] - .20 * np.exp(-((s[:, 1] - s[:, 0]) / .035) ** 2) * (g.uniform(size=1)[0] * .3 + .25); me.vertices.foreach_set('co', (k * q[:, None] * r).ravel()); me.update(); return smooth(o, 24)

@obj('bin', 'waste paper bin mistakes rejected drafts delete crumpled', px=960)
def bin_():
    K, W = mat('ink', 'soft'), mat('white', 'paper'); H = 1.85; rib = lambda a, z: 1 + .010 * math.cos(40 * a) * (1 if .22 < z < H - .20 else 0); o = [lathe([(0, 0), (.72, 0), (.735, .10), (.95, H - .06), (.99, H - .04), (.99, H + .03), (.94, H + .04), (.905, H - .02), (.70, .08), (0, .08)], K, [0, .03, .02, .01, .02, .02, .02, .02, .02, 0], seg=320, mod=rib)]
    o += [lathe([(.745, .15), (.762, .15), (.770, .20), (.753, .20)], mat('brass'), .006, seg=128)]; o += [move(crumple(r, s, W), p) for r, s, p in ((.44, 3, (-.38, .22, 1.62)), (.46, 5, (.40, .20, 1.66)), (.42, 8, (.02, -.42, 1.60)), (.45, 12, (.04, .10, 2.02)), (.40, 15, (-1.35, -.95, .33)), (.36, 21, (1.42, -.80, .30)))]; anchor(0, 0)
