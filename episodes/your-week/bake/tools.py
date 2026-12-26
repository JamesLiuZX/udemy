"""The hard things of this world, photographed once: /home/user/.venvs/blender/bin/python tools.py [name ...] [--px 900] [--samples 48] [--out DIR]

machine   the figure of the AI: an old black sewing machine with a gold line, seen from behind, so that the finished seam comes towards us. Without needle bar, crank and spool, which move or change
bar       its needle bar (slides behind the head). crank0..7: wheel and crank in eight positions. spool: a reel, white; the page colours it
foot      its foot from above: how the AI shows itself on the blanket
shearsA/B the two halves of a pair of tailor's shears, from above, closed; the page turns them round the screw
ripper    a seam ripper, from above. thimble: a thimble, from the side and a little above
Light: the same low lamp from the left as everywhere, and a weak sky. PNG with alpha and shadow into build/tools; pack.py makes the small files.
"""
import bpy, sys, os, math, json
from mathutils import Vector, Matrix
import numpy as np
A = sys.argv[1:]; opt = lambda k, d: type(d)(A[A.index('--' + k) + 1]) if '--' + k in A else d; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = opt('out', os.path.join(HERE, '../build/tools')); PX = opt('px', 0); SPP = opt('samples', 48); os.makedirs(OUT, exist_ok=True)
D = bpy.data
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = SPP; c.use_denoising = True; c.max_bounces = 6; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; s.render.threads_mode = 'FIXED'; s.render.threads = 3; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; w = D.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .74, .92, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .22; return s
def mat(name, base, rough=.4, metal=0., coat=0., bump=None, noise=None):
    m = D.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06; N = m.node_tree.nodes; L = m.node_tree.links
    if bump or noise:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = (bump or noise)[0]; t.inputs['Detail'].default_value = 6; g = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (bump or noise)[2] if len(bump or noise) > 2 else (1, 1, 1); L.new(g.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs['Vector'])
        if bump: u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump[1]; u.inputs['Distance'].default_value = .02; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
        if noise: r = N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rough - noise[1]; r.inputs['To Max'].default_value = rough + noise[1]; L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Roughness'])
    return m
def put(me, m, name='o', smooth=True):
    o = D.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.clear(); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
    return o
def mesh(o):                                                                    # a curve becomes a mesh
    bpy.context.view_layer.update(); me = D.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); m = o.data.materials[0] if o.data.materials else None; D.objects.remove(o); return me
def curve(pts, m, r=.01, closed=False, flat=False, extrude=0., bevel=0., smooth=True, res=8, tilt=None):
    """pts: 3D points; r: thickness of a wire. flat: filled shape in x, z, as thick as extrude, rounded by bevel."""
    c = D.curves.new('c', 'CURVE'); c.dimensions = '2D' if flat else '3D'; s = c.splines.new('BEZIER' if smooth else 'POLY'); P = s.bezier_points if smooth else s.points; P.add(len(pts) - 1)
    for q, p in zip(P, pts):
        v = (p[0], p[1], 0) if flat else p
        if smooth: q.co = v; q.handle_left_type = q.handle_right_type = 'AUTO'
        else: q.co = (*v, 1)
    s.use_cyclic_u = closed or flat; c.resolution_u = res
    if flat: c.fill_mode = 'BOTH'; c.extrude = extrude; c.bevel_depth = bevel; c.bevel_resolution = 6; c.offset = -bevel
    else: c.bevel_depth = r; c.bevel_resolution = 4; c.use_fill_caps = True
    c.materials.append(m); o = D.objects.new('c', c); bpy.context.scene.collection.objects.link(o); return o
def solid(pts, m, extrude, bevel, smooth=True, res=10): return put(mesh(curve(pts, m, flat=True, extrude=extrude, bevel=bevel, smooth=smooth, res=res)), m)
def lathe(prof, m, n=64, axis='z'):
    v = []; f = []
    for i in range(n):
        a = 2 * math.pi * i / n
        for r, z in prof: p = (r * math.cos(a), r * math.sin(a), z); v.append(p if axis == 'z' else (p[2], p[0], p[1]) if axis == 'x' else (p[0], p[2], p[1]))
    k = len(prof)
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, ((i + 1) % n) * k + j; f.append((a, b, b + 1, a + 1))
    me = D.meshes.new('l'); me.from_pydata(v, [], f); me.validate(); o = put(me, m); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .6; return o
def cyl(p, r, h, m, axis='z', bev=.015): o = lathe([(0, 0), (r - bev, 0), (r, bev), (r, h - bev), (r - bev, h), (0, h)], m, axis=axis); o.location = p; return o
def box(p, d, m, bev=.03):
    x, y, z = [q / 2 for q in d]; me = D.meshes.new('b'); me.from_pydata([(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); o = put(me, m, smooth=False); o.location = p; b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 5; me.polygons.foreach_set('use_smooth', [True] * 6); return o
def lamp(kind, loc, to, energy, color=(1, .94, .84), size=1., sizey=None):
    l = D.lights.new('l', kind); l.energy = energy; l.color = color
    if kind == 'SUN': l.angle = math.radians(9)
    else: l.shape = 'RECTANGLE'; l.size = size; l.size_y = sizey or size
    o = D.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def camera(loc, to, w, h, lens=85, ortho=None, up='Y'):
    s = bpy.context.scene; c = D.cameras.new('c'); o = D.objects.new('c', c); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', up).to_euler(); c.lens = lens
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    s.camera = o; k = (PX / w) if PX else 1; s.render.resolution_x = int(w * k); s.render.resolution_y = int(h * k); return o
def catcher(z=0, size=60, wall=None):
    me = D.meshes.new('p'); a = size / 2; me.from_pydata([(-a, -a, z), (a, -a, z), (a, a, z), (-a, a, z)], [], [(0, 1, 2, 3)]); o = put(me, mat('g', (.5, .5, .5), .9), smooth=False); o.is_shadow_catcher = True; return o
def shoot(name): s = bpy.context.scene; s.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('saved', name, flush=True)
def spot2d(p): from bpy_extras.object_utils import world_to_camera_view as w; s = bpy.context.scene; bpy.context.view_layer.update(); q = w(s, s.camera, Vector(p)); return [round(q.x, 4), round(1 - q.y, 4)]
def metals(): return dict(steel=mat('steel', (.62, .63, .65), .24, 1., noise=(30, .07, (1, 12, 1))), gold=mat('gold', (.80, .52, .17), .26, 1.), black=mat('black', (.006, .0065, .008), .20, 0., 1., noise=(3, .05)), brass=mat('brass', (.72, .50, .20), .3, 1.), wood=mat('wood', (.085, .036, .016), .42, 0, .3, bump=(6, .25, (.6, 9, 9))), dark=mat('dark', (.012, .012, .014), .5))

# ------------------------------------------------------------------ the machine
SIL = [(-2.16, .33), (-2.10, .60), (-2.02, 1.3), (-2.0, 2.05), (-1.90, 2.48), (-1.55, 2.70), (-.9, 2.73), (.2, 2.70), (1.2, 2.66), (1.66, 2.60), (1.90, 2.40), (1.96, 2.05), (1.94, 1.55), (1.86, 1.36), (1.62, 1.31), (1.38, 1.36), (1.28, 1.52), (1.08, 1.74), (.6, 1.86), (-.1, 1.86), (-.62, 1.74), (-.90, 1.42), (-1.0, .95), (-.93, .58), (-.76, .33)]
def deep(x, z):                                                                 # how thick the casting is, front to back
    a = min(1, max(0, (x + 1.1) / 1.4)); d = 1.22 * (1 - a) + .74 * a; b = min(1, max(0, (x - 1.1) / .35)); d = d * (1 - b) + .92 * b; return d * (1 + .28 * max(0, (.95 - z) / .6))
def machine_body(M, needle=None):
    o = solid(SIL, M['black'], .27, .20); me = o.data
    for v in me.vertices: x, z, y = v.co; v.co = (x, y * deep(x, z), z)
    me.update()
    n = len(SIL); P = [Vector(p) for p in SIL]; cx = lambda i: P[i % n]; inset = []
    for i in range(n): t = (cx(i + 1) - cx(i - 1)).normalized(); q = cx(i) + Vector((t.y, -t.x)) * .17; inset.append(q)
    face = lambda x, z, e=.004: -(.47 * deep(x, z)) - e
    curve([(p.x, face(p.x, p.y), p.y) for p in inset[1:-1]], M['gold'], .013); I2 = [cx(i) + Vector(((cx(i + 1) - cx(i - 1)).normalized().y, -(cx(i + 1) - cx(i - 1)).normalized().x)) * .235 for i in range(n)]; curve([(p.x, face(p.x, p.y), p.y) for p in I2[1:-1]], M['gold'], .0055)
    box((-.12, 0, .165), (5.1, 2.1, .33), M['black'], .07)
    for q, r in ((.13, .013), (.21, .0055)): curve([(-2.67 + q, -1.05 + q, .332), (2.43 - q, -1.05 + q, .332), (2.43 - q, 1.05 - q, .332), (-2.67 + q, 1.05 - q, .332)], M['gold'], r, closed=True, smooth=False)
    curve([(-2.6, -1.052, .235), (2.36, -1.052, .235)], M['gold'], .010, smooth=False); box((-.12, 0, -.13), (5.5, 2.5, .26), M['wood'], .05)
    pl = lathe([(0, .05), (.17, .05), (.18, .035), (.30, .035), (.31, .05), (.36, .045), (.39, 0)], M['steel'], axis='y'); pl.location = (-1.47, -.47 * deep(-1.47, 1.55) + .012, 1.55); pl.scale = (1, -1, 1)
    for a in range(12): t = a / 12 * 2 * math.pi; cyl((-1.47 + .245 * math.cos(t), -.47 * deep(-1.47, 1.55) - .035, 1.55 + .245 * math.sin(t)), .020, .02, M['steel'], 'y')
    box((1.62, .0, .338), (.46, .92, .02), M['steel'], .008); box((1.62, -.62, .338), (.44, .28, .02), M['steel'], .008); cyl((1.62, -.24, .93), .052, .55, M['steel']); box((1.62, -.24, .90), (.17, .17, .15), M['steel'], .02)      # needle plate, presser bar
    for x in (1.555, 1.685): solid_xy([(x - .042, -.36), (x + .042, -.36), (x + .042, .16), (x, .24), (x - .042, .16)], M['steel'], .365, .025)
    box((1.62, -.24, .43), (.17, .17, .10), M['steel'], .02); cyl((1.62, -.24, .43), .045, .5, M['steel']); curve([(1.62, -.30, 1.10), (1.75, -.42, 1.12), (1.90, -.47, 1.02), (1.97, -.48, .92)], M['steel'], .03)                          # the lever that lifts the foot
    cyl((-.72, 0, 2.66), .16, .05, M['steel']); cyl((-.72, 0, 2.66), .028, .95, M['steel']); cyl((1.40, 0, 2.60), .028, .20, M['steel']); curve([(1.40, 0, 2.80), (1.46, 0, 2.88), (1.55, 0, 2.86), (1.54, 0, 2.78), (1.46, 0, 2.77)], M['steel'], .018)
    cyl((-2.0, 0, 2.18), .20, -.0 + .001 + .16, M['black'], 'x').location.x = -2.17
def solid_xy(pts, m, z, thick): o = solid(pts, m, thick / 2, .008, smooth=False); o.location.z = z; return o
def bar(M): cyl((1.62, 0, .92), .045, 1.2, M['steel']); box((1.62, 0, .95), (.15, .15, .13), M['steel'], .02); lathe([(0, .33), (.004, .36), (.013, .48), (.015, .80), (.026, .82), (.026, .95)], M['steel']).location = (1.62, 0, 0)
def crank(M, k):
    a = k / 8 * 2 * math.pi; x = -2.17; w = lathe([(.0, -.02), (.12, -.02), (.12, -.16), (.0, -.16)], M['steel'], axis='x'); w.location = (x, 0, 2.18); r = lathe([(.44, -.03), (.47, -.05), (.60, -.05), (.64, -.09), (.64, -.15), (.60, -.19), (.47, -.19), (.44, -.17), (.44, -.03)], M['black'], axis='x'); r.location = (x, 0, 2.18); g = lathe([(.645, -.105), (.645, -.135)], M['gold'], axis='x'); g.location = r.location
    for j in range(3): t = a + j * 2 * math.pi / 3; curve([(x - .11, .10 * math.cos(t), 2.18 + .10 * math.sin(t)), (x - .11, .46 * math.cos(t), 2.18 + .46 * math.sin(t))], M['black'], .055, smooth=False)
    c, s = math.cos(a), math.sin(a); curve([(x - .20, 0, 2.18), (x - .26, .20 * c, 2.18 + .20 * s), (x - .27, .56 * c, 2.18 + .56 * s)], M['steel'], .045); h = lathe([(0, 0), (.05, 0), (.075, -.05), (.10, -.18), (.085, -.34), (.05, -.42), (0, -.43)], M['wood'], axis='x'); h.location = (x - .29, .56 * c, 2.18 + .56 * s)
def spool(M):
    w = mat('t', (.80, .80, .80), .85, bump=(7, .9, (.02, .02, 9))); th = []; n = 26
    for i in range(n): z = .16 + i * .56 / n; th += [(.215, z), (.235, z + .56 / n * .5)]
    lathe([(.12, .1)] + th + [(.12, .76)], w).location = (-.72, 0, 2.70); W = mat('sp', (.50, .30, .15), .5, 0, .2)
    for z in (0, .74): lathe([(.05, 0), (.25, 0), (.27, .02), (.27, .06), (.22, .13 if z == 0 else 0.), (.10, .14)] if z == 0 else [(.10, 0), (.22, .01), (.27, .08), (.27, .12), (.25, .14), (.05, .14)], W).location = (-.72, 0, 2.70 + z)
def stage_machine(w=1600, h=1180):
    s = fresh(); M = metals(); camera((3.3, -13.6, 5.2), (-.22, 0, 1.36), w, h, 78, up='Y'); lamp('SUN', (-6, -2.2, 3.4), (0, 0, 0), 3.0); lamp('AREA', (-5.5, -5.5, 3.2), (0, 0, 1.4), 420, (1, .95, .88), 1.6, 5); lamp('AREA', (1.5, -4.0, 6.5), (0, 0, 2), 230, (.86, .93, 1), 6.5, .7); lamp('AREA', (7, -3, 3.0), (1.6, 0, 1.4), 90, (.80, .90, 1), 1, 4); return s, M
def machine(): s, M = stage_machine(); machine_body(M); catcher(-.26); J = dict(plate=spot2d((1.62, 0, .35)), pin=spot2d((-.72, 0, 2.70)), hook=spot2d((1.50, 0, 2.87)), up=spot2d((1.62, 0, 1.35)), needle=spot2d((1.62, 0, .93)), front=spot2d((1.62, -1.05, .33)), ground=spot2d((1.62, -1.25, -.26))); json.dump(J, open(os.path.join(OUT, 'machine.json'), 'w')); shoot('machine')
def parts():
    s, M = stage_machine(); bar(M); shoot('bar'); s, M = stage_machine(); spool(M); shoot('spool')
def cranks():
    for k in range(8):
        s, M = stage_machine(); P = [spot2d((x, y, z)) for x in (-2.95, -2.12) for y in (-.70, .70) for z in (1.42, 2.95)]; x0, x1, y0, y1 = min(p[0] for p in P), max(p[0] for p in P), min(p[1] for p in P), max(p[1] for p in P); r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0; crank(M, k); shoot(f'crank{k}'); json.dump([x0, y0, x1, y1], open(os.path.join(OUT, 'crank.json'), 'w'))

# ------------------------------------------------------------------ things seen from above
def above(w, h, ortho, catch=True):
    s = fresh(); M = metals(); camera((0, 0, 20), (0, 0, 0), w, h, ortho=ortho); a, e = math.radians(202), math.radians(27); d = Vector((math.cos(a) * math.cos(e), -math.sin(a) * math.cos(e), math.sin(e))); lamp('SUN', d * 10, (0, 0, 0), 3.2); lamp('AREA', d * 9 + Vector((0, 0, 3)), (0, 0, 0), 500, (1, .95, .87), 3, 7); lamp('AREA', (4, 3, 9), (0, 0, 0), 260, (.84, .92, 1), 5, 2)
    if catch: catcher(0)
    return s, M
def foot():
    s, M = above(700, 700, 3.2)
    for y in (-.155, .155): o = solid([(-.62, y - .10), (.42, y - .10), (.62, y - .02), (.62, y + .06), (.42, y + .10), (-.62, y + .10)], M['steel'], .028, .02, smooth=False); o.location.z = .07
    box((-.38, 0, .12), (.40, .42, .12), M['steel'], .03); cyl((-.38, 0, .16), .13, 1.0, M['steel']); box((-.38, 0, .62), (.36, .44, .30), M['steel'], .05); cyl((-.38, .22, .64), .10, .26, M['steel'], 'y'); cyl((.02, 0, .55), .085, 1.3, M['steel']); box((.02, 0, .80), (.27, .27, .22), M['steel'], .04); lathe([(0, -.02), (.02, .1), (.024, .8)], M['steel']).location = (.02, 0, 0); curve([(.02, 0, .03), (.10, .02, .30), (.16, .13, .75), (.05, .16, 1.2)], M['gold'], .001); shoot('foot'); json.dump(dict(needle=spot2d((.02, 0, 0))), open(os.path.join(OUT, 'foot.json'), 'w'))
def shears(half):
    s, M = above(1500, 1500, 9.4); f = 1 if half == 'A' else -1; z = .26 if half == 'A' else .10; g = lambda P: [(x, y * f) for x, y in P]
    blade = [(-.45, .40), (.35, .56), (1.4, .50), (2.8, .33), (3.85, .10), (4.05, -.01), (3.9, -.05), (.2, -.12), (-.45, -.22)]; o = solid(g(blade), M['steel'], .045, .03, smooth=False); o.location.z = z; o = solid(g([(-.2, .13), (3.80, .03), (3.9, -.047), (.2, -.115), (-.4, -.18)]), mat('edge', (.80, .81, .82), .10, 1), .004, .003, smooth=False); o.location.z = z + .083
    arm = [(.15, .20, z), (-.55, .02, z + .03), (-1.2, -.34, z + .08), (-1.75, -.62, z + .10)]; w = curve([(x, y * f, q) for x, y, q in arm], M['black'], .215); R = [(-1.7, -.60), (-2.15, -.42), (-2.95, -.42), (-3.62, -.74), (-3.86, -1.22), (-3.55, -1.66), (-2.85, -1.74), (-2.1, -1.42), (-1.72, -1.0)] if half == 'A' else [(-1.7, -.58), (-2.05, -.46), (-2.6, -.50), (-3.08, -.80), (-3.20, -1.16), (-2.98, -1.48), (-2.5, -1.54), (-1.98, -1.32), (-1.70, -.96)]
    curve([(x, y * f, z + .10) for x, y in R], M['black'], .185, closed=True)
    if half == 'A': cyl((0, .10, z + .05), .24, .09, M['steel'], bev=.03); box((0, .10, z + .145), (.36, .05, .02), M['dark'], .005)
    shoot('shears' + half)
def shearsA(): shears('A')
def shearsB(): shears('B')
def ripper():
    s, M = above(1500, 420, 7.2); red = mat('red', (.42, .035, .02), .32, 0, .8); box_ = mat('boxwood', (.46, .25, .085), .38, 0, .5, bump=(5, .2, (.5, 8, 8))); h = lathe([(0, -3.3), (.12, -3.29), (.20, -3.2), (.25, -2.9), (.21, -2.2), (.19, -1.5), (.23, -.7), (.25, -.35), (.20, -.12), (.12, 0)], box_, axis='x'); h.location = (0, 0, .26); lathe([(.10, -.05), (.125, 0), (.12, .28), (.075, .34)], M['steel'], axis='x').location = (0, 0, .26); lathe([(.05, .2), (.055, 1.0), (.05, 1.35)], M['steel'], axis='x').location = (0, 0, .26)
    curve([(1.28, 0, .26), (1.62, .03, .26), (2.15, .10, .26), (2.95, .13, .26)], M['steel'], .032); curve([(1.45, 0, .26), (1.70, -.10, .26), (1.95, -.17, .26), (2.12, -.17, .26)], M['steel'], .030); o = lathe([(0, -.075), (.05, -.055), (.075, 0), (.05, .055), (0, .075)], red); o.location = (2.17, -.17, .26); solid([(1.55, .02), (1.80, .06), (1.78, -.09), (1.62, -.07)], M['steel'], .008, .004, smooth=False).location.z = .26; shoot('ripper')
def thimble():
    s = fresh(); M = metals(); camera((1.2, -12, 7.5), (0, 0, .62), 620, 620, 90); lamp('SUN', (-6, -2.2, 3.4), (0, 0, 0), 3.0); lamp('AREA', (-5, -4, 3), (0, 0, .6), 300, (1, .95, .88), 2, 4); lamp('AREA', (3, -3, 6), (0, 0, .6), 160, (.86, .93, 1), 4, 1); P = [(.62, 0), (.66, .03), (.66, .11), (.62, .14)] + [(.60 - .13 * (i / 14), .16 + i * .075) for i in range(15)] + [(.44, 1.27), (.38, 1.33), (.28, 1.37), (.14, 1.39), (0, 1.395)]; o = lathe(P, M['steel'], 96); catcher(0)
    for j in range(9):
        for i in range(26): z = .30 + j * .105; r = .60 - .13 * ((z - .16) / 1.05); t = (i + .5 * (j % 2)) / 26 * 2 * math.pi; q = lathe([(0, .012), (.026, .012), (.030, 0)], M['dark'], 10, 'x'); q.location = (r * math.cos(t), r * math.sin(t), z); q.rotation_euler = (0, 0, t)
    shoot('thimble')
if __name__ == '__main__':
    todo = [a for a in A if a in ('machine', 'parts', 'cranks', 'foot', 'shearsA', 'shearsB', 'ripper', 'thimble')] or ['machine', 'parts', 'cranks', 'foot', 'shearsA', 'shearsB', 'ripper', 'thimble']
    for n in todo: globals()[n]()
