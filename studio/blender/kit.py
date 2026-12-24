"""Studio miniature: one look for every 3D object in the studio.

    BPY=/path/to/a/python/with/bpy          (pip install bpy==5.3.1 pillow numpy)
    $BPY studio/blender/render.py phone coin            quick look: 420 px, 8 samples, into studio/blender/build/draft
    $BPY studio/blender/render.py phone --final         finished sprite in studio/assets/sprites, index.json updated
    $BPY studio/blender/render.py --list | --all | --missing | --sheet

A new object is one function in objects/*.py:

    @obj('mug', 'office drink')
    def mug():
        lathe([(0, 0), (.8, 0), (.85, 1.9), (.75, 1.9), (.7, .15), (0, .15)], m=mat('red'), fillet=.08)
        tube([...], .11, m=mat('red'))

Rules of the look
- Axes: x right, y away from the viewer, z up. The front of an object faces -y. It stands on z = 0, near the origin.
- Any units: camera, lights and paint grain scale to the object. About 2 to 4 units tall is comfortable.
- The camera never moves: 30 degrees to the right of the front, 28 degrees up, very long lens. Key light upper left.
- Everything has a bevel. If a real one would have a seam, a lip or a screw, model it: that is what reads as expensive.
- Colours come from PAL. Shades of them (mat('red', shade=.8)) are fine, new hues are not.
"""
import bpy, bmesh, math, os, json, random
import numpy as np
from mathutils import Vector, Matrix, Euler

HERE = os.path.dirname(os.path.abspath(__file__)); BUILD = os.path.join(HERE, 'build'); os.makedirs(BUILD, exist_ok=True)
PAL = dict(white='#F4F1EA', ink='#22252B', red='#E4502A', cobalt='#2447D6', green='#12876F', brass='#C9A13B', sand='#D9CBB0', sky='#BFD3E6', oak='#C7A574', walnut='#94623C')
TAU = math.tau
rad = math.radians

# ------------------------------------------------------------------ registry and scene state
REG = {}          # name -> dict(fn, tags, px)
META = {}         # filled while an object is built: anchor, screen, slots
_mats = {}
CACHES = []       # dicts of meshes that objects share within one scene

def obj(name, tags='', **opt):
    """Register an object. opt: px = long side of the object in the final sprite, samples, grade, turn = a function that builds it upright for the turntable, half = looks the same from behind."""
    def deco(f): REG[name] = dict(fn=f, tags=tags.split(), **opt); return f
    return deco

def fresh(seed=7):
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear(); META.clear(); [c.clear() for c in CACHES]; random.seed(seed); np.random.seed(seed)

def screen(quad, ratio=None, radius=None):
    """Corners of a blank screen in world space: top left, top right, bottom right, bottom left (as the viewer sees them). ratio: width over height, radius: of its corners, as a share of its width."""
    META['screen'] = [Vector(p) for p in quad]
    if ratio: META['screenRatio'] = ratio
    if radius: META['screenRadius'] = radius

def slot(name, quad): META.setdefault('slots', {})[name] = [Vector(p) for p in quad]
def anchor(x, y, z=0): META['anchor'] = Vector((x, y, z))

# ------------------------------------------------------------------ materials
def lin(h):
    if not isinstance(h, str): return h
    h = PAL.get(h, h).lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

def _node(nt, t, **inp):
    n = nt.nodes.new(t)
    for k, v in inp.items():
        k = k.replace('_', ' ')
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k.replace(' ', '_'), v)
    return n

FINISH = {  # roughness, specular, diffuse roughness, sheen, coat, coat roughness, subsurface, grain (fine bump), waviness (slow bump)
    'plaster': dict(rough=.62, spec=.32, dr=.5, sheen=.06, coat=0, cr=.3, sss=.05, grain=.055, wave=.05),
    'soft':    dict(rough=.42, spec=.42, dr=.2, sheen=.10, coat=0, cr=.3, sss=.05, grain=.020, wave=.03),
    'gloss':   dict(rough=.30, spec=.50, dr=.0, sheen=0, coat=.7, cr=.12, sss=.03, grain=.006, wave=.02),
    'paper':   dict(rough=.86, spec=.18, dr=.7, sheen=.04, coat=0, cr=.3, sss=.0, grain=.05, wave=.02),
    'rubber':  dict(rough=.72, spec=.28, dr=.3, sheen=.18, coat=0, cr=.3, sss=0, grain=.05, wave=.02),
    'leather': dict(rough=.50, spec=.42, dr=.2, sheen=.12, coat=0, cr=.3, sss=0, grain=.22, wave=.06),
    'metal':   dict(rough=.27, spec=.5, dr=0, sheen=0, coat=0, cr=.3, sss=0, grain=.012, wave=.05, metal=1),
    'satin':   dict(rough=.38, spec=.5, dr=0, sheen=0, coat=0, cr=.3, sss=0, grain=.02, wave=.05, metal=1),
}

def mat(color='white', finish=None, shade=1.0, tex=None, vcol=False, bump=None, **over):
    """A paint. color: palette name or #hex. finish: see FINISH. shade: <1 darker, >1 lighter. tex: image path mapped by UV."""
    finish = finish or ('metal' if color in ('brass', 'steel') else 'soft')
    key = (str(color), finish, shade, tex, vcol, bump, tuple(sorted(over.items())))
    if key in _mats: return _mats[key]
    f = {**FINISH[finish], **over}; m = bpy.data.materials.new('-'.join(map(str, key[:3]))); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    c = {'steel': (.62, .64, .67), 'brass': (.86, .56, .17)}.get(color) if f.get('metal') else None
    c = c or lin(color); c = tuple(x * shade if shade <= 1 else (1 - (1 - x ** (1 / 2.2)) / (1 + (shade - 1) * .55)) ** 2.2 for x in c)
    I = b.inputs; I['Base Color'].default_value = (*c, 1); I['Roughness'].default_value = f['rough']; I['Metallic'].default_value = f.get('metal', 0)
    I['Specular IOR Level'].default_value = f['spec']; I['Diffuse Roughness'].default_value = f['dr']; I['Sheen Weight'].default_value = f['sheen']; I['Sheen Roughness'].default_value = .45
    I['Coat Weight'].default_value = f['coat']; I['Coat Roughness'].default_value = f['cr']
    if f['sss']: I['Subsurface Weight'].default_value = f['sss']; I['Subsurface Radius'].default_value = (1, .55, .35); I['Subsurface Scale'].default_value = .06
    if f.get('glow'): I['Emission Color'].default_value = (*c, 1); I['Emission Strength'].default_value = f['glow']
    if f.get('rim'):   # another colour where the surface turns away: lit glass, skins
        lw = _node(nt, 'ShaderNodeLayerWeight', Blend=.42); mr = _node(nt, 'ShaderNodeMix'); mr.data_type = 'RGBA'; mr.inputs[6].default_value = (*c, 1); mr.inputs[7].default_value = (*lin(f['rim']), 1); nt.links.new(lw.outputs['Facing'], mr.inputs[0]); nt.links.new(mr.outputs[2], I['Base Color']); nt.links.new(mr.outputs[2], I['Emission Color'])
    if f.get('alpha') is not None: I['Alpha'].default_value = f['alpha']
    L = nt.links; co = _node(nt, 'ShaderNodeTexCoord')
    if tex:
        im = bpy.data.images.load(tex, check_existing=True); t = _node(nt, 'ShaderNodeTexImage'); t.image = im; t.interpolation = 'Cubic'; t.extension = 'EXTEND'; L.new(co.outputs['UV'], t.inputs['Vector'])
        L.new(t.outputs['Color'], I['Base Color'])
    if vcol: a = _node(nt, 'ShaderNodeVertexColor'); a.layer_name = 'col'; L.new(a.outputs['Color'], I['Base Color'])
    last = None  # two sizes of bump: a slow waviness that breaks up reflections, and a fine paint grain
    for scale, strength, dist, detail in ((2.3, f['wave'], .10, 1), (95, f['grain'] if f['grain'] > .03 else 0, .012, 1)):
        if strength <= 0: continue
        n = _node(nt, 'ShaderNodeTexNoise', Scale=scale, Detail=detail, Roughness=.6); L.new(co.outputs['Object'], n.inputs['Vector'])
        bp = _node(nt, 'ShaderNodeBump', Strength=min(1, strength * 4), Distance=dist * .25); L.new(n.outputs['Fac' if 'Fac' in n.outputs else 0], bp.inputs['Height'])
        if last: L.new(last.outputs['Normal'], bp.inputs['Normal'])
        last = bp
    if bump:  # an image as relief, same UV
        im = bpy.data.images.load(bump, check_existing=True); im.colorspace_settings.name = 'Non-Color'; t = _node(nt, 'ShaderNodeTexImage'); t.image = im; t.interpolation = 'Cubic'; t.extension = 'EXTEND'; L.new(co.outputs['UV'], t.inputs['Vector'])
        bp = _node(nt, 'ShaderNodeBump', Strength=f.get('relief', .5), Distance=.03); L.new(t.outputs['Color'], bp.inputs['Height'])
        if last: L.new(last.outputs['Normal'], bp.inputs['Normal'])
        last = bp
    if last: L.new(last.outputs['Normal'], I['Normal'])
    _mats[key] = m; return m

def glass(tint=(.97, .99, 1), density=.06, edge=.55, shine=.55, rim=None):
    """Clear glass that stays transparent in the sprite: whatever is behind the sprite shows through it. density: haze in the middle, edge: extra haze where it curves away, shine: strength of the window reflection, rim: a darker colour where it curves away, for a large vessel that has to show on a pale ground. Only haze and light, no real reflections: those would leave the alpha noisy."""
    k = ('glass', tint, density, edge, shine, rim)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new('glass'); m['glass'] = 1; m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links
    def f(op, a, b=None, c=None):
        n = _node(nt, 'ShaderNodeMath', operation=op)
        for i, q in enumerate((a, b, c)):
            if q is None: continue
            if isinstance(q, (int, float)): n.inputs[i].default_value = q
            else: L.new(q, n.inputs[i])
        return n.outputs[0]
    lw = _node(nt, 'ShaderNodeLayerWeight', Blend=.5); haze = f('MULTIPLY_ADD', f('POWER', lw.outputs['Facing'], 3.2), edge, density); co = _node(nt, 'ShaderNodeTexCoord'); K = side(-58, 53); r = K.cross(Vector((0, 0, 1))).normalized(); u = r.cross(K)
    def dot(v): n = _node(nt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); n.inputs[1].default_value = v; L.new(co.outputs['Reflection'], n.inputs[0]); return n.outputs['Value']
    far = f('MAXIMUM', f('DIVIDE', f('ABSOLUTE', dot(r)), .30), f('DIVIDE', f('ABSOLUTE', dot(u)), .36)); win = f('MULTIPLY', f('SUBTRACT', 1, f('SMOOTH_MIN', 1, f('MAXIMUM', f('MULTIPLY', f('SUBTRACT', far, .80), 4), 0), .05)), f('GREATER_THAN', dot(K), 0))
    tr = _node(nt, 'ShaderNodeBsdfTransparent'); em = _node(nt, 'ShaderNodeEmission', Color=(*tint, 1), Strength=.86); mx = _node(nt, 'ShaderNodeMixShader'); L.new(f('MINIMUM', f('MULTIPLY_ADD', win, shine, haze), .96), mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); out = _node(nt, 'ShaderNodeOutputMaterial'); L.new(mx.outputs[0], out.inputs[0])
    if rim:
        c = _node(nt, 'ShaderNodeMix'); c.data_type = 'RGBA'; c.inputs[6].default_value = (*tint, 1); c.inputs[7].default_value = (*rim, 1); L.new(f('MULTIPLY', f('SMOOTH_MIN', 1, f('MULTIPLY', f('POWER', lw.outputs['Facing'], 2.2), 1.5), .1), f('SUBTRACT', 1, win)), c.inputs[0]); L.new(c.outputs[2], em.inputs['Color'])
    _mats[k] = m; return m

# ------------------------------------------------------------------ objects and transforms
def _link(me, name='o', m=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o

def flat(x):
    out = []
    for i in (x if isinstance(x, (list, tuple)) else [x]):
        if isinstance(i, (list, tuple)): out += flat(i)
        elif i is not None: out.append(i)
    return out

def move(objs, at=(0, 0, 0), rot=(0, 0, 0), scale=1, about=(0, 0, 0)):
    """Rotate (degrees, xyz) and scale around `about`, then shift by `at`. Returns the same objects, so calls nest."""
    s = scale if isinstance(scale, (tuple, list)) else (scale,) * 3; p = Vector(about)
    M = Matrix.Translation(Vector(at) + p) @ Euler([rad(a) for a in rot], 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1)) @ Matrix.Translation(-p)
    for o in flat(objs): o.matrix_world = M @ o.matrix_world
    return objs

def xf(p, at=(0, 0, 0), rot=(0, 0, 0), scale=1, about=(0, 0, 0)):
    """The same transform for a point."""
    s = scale if isinstance(scale, (tuple, list)) else (scale,) * 3; q = Vector(about)
    return Matrix.Translation(Vector(at) + q) @ Euler([rad(a) for a in rot], 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1)) @ Matrix.Translation(-q) @ Vector(p)

def copy(objs):
    out = []
    for o in flat(objs): c = o.copy(); c.data = o.data; bpy.context.scene.collection.objects.link(c); c.matrix_world = o.matrix_world.copy(); out.append(c)
    return out

def bake(o):
    """Apply modifiers and curves: returns a plain mesh object."""
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); M = o.matrix_world.copy(); n = _link(me, o.name); n.matrix_world = M; bpy.data.objects.remove(o); return n

def smooth(o, angle=38):
    me = o.data; me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.set_sharp_from_angle(angle=rad(angle)); me.update(); return o

def bevel(o, w=.04, seg=4, angle=30):
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = rad(angle); b.use_clamp_overlap = True; b.harden_normals = False
    o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); n = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); n.keep_sharp = False; n.weight = 80; return o

def mesh(verts, faces, m=None, uv=None, sm=None, name='mesh'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces]); me.validate(); me.update()
    if uv is not None:
        l = me.uv_layers.new(name='UVMap'); idx = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', idx); l.data.foreach_set('uv', np.asarray(uv, float)[idx].ravel())
    o = _link(me, name, m)
    if sm: smooth(o, sm)
    return o

def cut(o, tools, op='DIFFERENCE', keep=False):
    """Boolean. The cutters are removed."""
    for t in flat(tools):
        b = o.modifiers.new('bool', 'BOOLEAN'); b.operation = op; b.object = t; b.solver = 'EXACT'
    n = bake(o)
    if not keep:
        for t in flat(tools): bpy.data.objects.remove(t)
    return n

# ------------------------------------------------------------------ solids
def box(w, d, h, at=(0, 0, 0), r=.05, m=None, seg=4, rot=(0, 0, 0), centre=False):
    """A block with rounded edges, standing on `at` (bottom centre) unless centre=True."""
    z0, z1 = (-h / 2, h / 2) if centre else (0, h); w2, d2 = w / 2, d / 2
    v = [(x, y, z) for z in (z0, z1) for x, y in ((-w2, -d2), (w2, -d2), (w2, d2), (-w2, d2))]
    o = mesh(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, name='box')
    if r: bevel(o, min(r, w * .49, d * .49, h * .49), seg)
    return move(o, at, rot)

def rr(w, h, r, n=10, cx=0, cy=0):
    """Outline of a rounded rectangle, counter-clockwise. r may be one radius or four (top right, top left, bottom left, bottom right)."""
    rs = r if isinstance(r, (tuple, list)) else (r,) * 4; out = []
    for (sx, sy, a0), q in zip(((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)), rs):
        q = min(max(q, 1e-4), w / 2 - 1e-4, h / 2 - 1e-4)
        for i in range(n + 1): a = rad(a0 + 90 * i / n); out.append((cx + sx * (w / 2 - q) + q * math.cos(a), cy + sy * (h / 2 - q) + q * math.sin(a)))
    return out

def circle(r, n=72, cx=0, cy=0): return [(cx + r * math.cos(TAU * i / n), cy + r * math.sin(TAU * i / n)) for i in range(n)]

def _inset(pts, d):
    p = np.asarray(pts, float); a = p - np.roll(p, 1, 0); b = np.roll(p, -1, 0) - p; a /= np.linalg.norm(a, axis=1)[:, None] + 1e-12; b /= np.linalg.norm(b, axis=1)[:, None] + 1e-12
    na, nb = np.c_[-a[:, 1], a[:, 0]], np.c_[-b[:, 1], b[:, 0]]; n = na + nb; n /= (np.linalg.norm(n, axis=1)[:, None] + 1e-12); k = 1 / np.clip((n * na).sum(1), .35, 1); return p + n * (d * k)[:, None]

def slab(outline, h, r=.03, at=(0, 0, 0), m=None, seg=4, rot=(0, 0, 0), top=None, r2=None):
    """Extrude a closed outline (counter-clockwise, no holes) by h with rounded edges. r2 = bottom radius. top = other material for the top face. Normals are exact, so faces stay flat and edges stay round."""
    r2 = r if r2 is None else r2; P = np.asarray(outline, float); n = len(P); q = lambda i: math.pi / 2 * i / seg; prof = []   # (inset, z, normal out, normal up)
    prof += [(r2 * (1 - math.sin(q(i))), r2 * (1 - math.cos(q(i))), math.sin(q(i)), -math.cos(q(i))) for i in range(seg + 1)] if r2 else [(0, 0, 1, 0)]
    prof += [(r * (1 - math.cos(q(i))), h - r * (1 - math.sin(q(i))), math.cos(q(i)), math.sin(q(i))) for i in range(seg + 1)] if r else [(0, h, 1, 0)]
    v = [(x, y, z) for d, z, _, _ in prof for x, y in (_inset(P, d) if d else P)]; K = len(prof); f = [tuple(reversed(range(n)))] + [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(K - 1) for i in range(n)] + [tuple((K - 1) * n + i for i in range(n))]
    e = np.roll(P, -1, 0) - P; e /= np.linalg.norm(e, axis=1)[:, None] + 1e-12; en = np.c_[e[:, 1], -e[:, 0]]; pn = np.roll(en, 1, 0); av = en + pn; av /= np.linalg.norm(av, axis=1)[:, None] + 1e-12; soft = (en * pn).sum(1) > .80; A, B = np.where(soft[:, None], av, en), np.where(np.roll(soft, -1)[:, None], np.roll(av, -1, 0), en)   # normal at the start and the end of every edge
    N = [(0, 0, -1)] * n
    for k in range(K - 1):
        (_, _, o0, u0), (_, _, o1, u1) = prof[k], prof[k + 1]
        for i in range(n): (ax, ay), (bx, by) = A[i], B[i]; N += [(ax * o0, ay * o0, u0), (bx * o0, by * o0, u0), (bx * o1, by * o1, u1), (ax * o1, ay * o1, u1)]
    N += [(0, 0, 1)] * n; o = mesh(v, f, m, name='slab'); me = o.data
    if len(me.loops) == len(N): me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.normals_split_custom_set(N)
    else: smooth(o, 50)
    if top: me.materials.append(top); me.polygons[len(me.polygons) - 1].material_index = 1
    return move(o, at, rot)

def plate(outlines, h, r=.03, at=(0, 0, 0), m=None, rot=(0, 0, 0), res=4):
    """Like slab, but with holes: the first outline is the edge, the others are cut out. Any concave shape works."""
    cu = bpy.data.curves.new('plate', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(1e-4, h / 2 - r); cu.bevel_depth = r; cu.bevel_resolution = res; cu.offset = -r
    for pts in outlines:
        s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, pts): p.co = (q[0], q[1], 0, 1)
    o = bake(_link(cu, 'plate')); o.data.materials.clear(); o.data.materials.append(m) if m else None; o.data.transform(Matrix.Translation((0, 0, h / 2))); smooth(o, 40)
    w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 80; return move(o, at, rot)

def round_corners(pts, r, n=5, closed=False):
    """Replace the corners of a polyline by arcs. r: one radius, or a list with one per point."""
    P = [Vector((*p, 0)) if len(p) == 2 else Vector(p) for p in pts]; k = len(P[0]) if False else len(pts[0]); rs = r if isinstance(r, (list, tuple)) else [r] * len(P); out = []
    for i, p in enumerate(P):
        if (not closed and i in (0, len(P) - 1)) or rs[i] <= 0: out.append(p); continue
        a, b = P[i - 1] - p, P[(i + 1) % len(P)] - p; la, lb = a.length, b.length
        if la < 1e-9 or lb < 1e-9: out.append(p); continue
        a, b = a / la, b / lb; ang = a.angle(b)
        if ang > math.pi - 1e-3: out.append(p); continue
        t = min(rs[i] / math.tan(ang / 2), la * .49, lb * .49); q0, q1 = p + a * t, p + b * t
        for j in range(n + 1): u = j / n; out.append((1 - u) ** 2 * q0 + 2 * u * (1 - u) * (p * .72 + (q0 + q1) * .14) + u * u * q1)
    return [tuple(v[:k]) for v in out]

def lathe(prof, m=None, fillet=0, at=(0, 0, 0), rot=(0, 0, 0), seg=96, n=6, sharp=42, name='lathe', arc=360, mod=None):
    """Spin a profile [(radius, z), ...] round the z axis. Go up the outside, then down the inside. fillet rounds every corner. mod(angle, z) scales the radius: flutes, reeding, leaves."""
    p = round_corners(prof, fillet, n) if fillet else list(prof); full = arc >= 360; cols = seg if full else seg + 1; v, f, idx = [], [], []
    for r, z in p:
        if r < 1e-6: idx.append([len(v)] * cols); v.append((0, 0, z)); continue
        idx.append(list(range(len(v), len(v) + cols))); k = [r * mod(rad(arc) * j / seg, z) if mod else r for j in range(cols)]; v += [(k[j] * math.cos(rad(arc) * j / seg), k[j] * math.sin(rad(arc) * j / seg), z) for j in range(cols)]
    for a, b in zip(idx, idx[1:]):
        for j in range(seg):
            k = (j + 1) % cols; q = [a[j], a[k], b[k], b[j]]; u = list(dict.fromkeys(q))
            if len(u) > 2: f.append(u)
    o = mesh(v, f, m, name=name); smooth(o, sharp); return move(o, at, rot)

def cyl(r, h, at=(0, 0, 0), m=None, b=.03, rot=(0, 0, 0), seg=96, r2=None):
    """Cylinder (or cone, with r2 = top radius) standing on `at`, edges rounded by b."""
    r2 = r if r2 is None else r2; return lathe([(0, 0), (r, 0), (r2, h), (0, h)], m, [0, b, b, 0] if b else 0, at, rot, seg, name='cyl')

def ball(r, at=(0, 0, 0), m=None, seg=64, scale=1, rot=(0, 0, 0)):
    o = lathe([(r * math.sin(math.pi * i / 40), -r * math.cos(math.pi * i / 40)) for i in range(41)], m, seg=seg, sharp=180, name='ball')
    return move(o, at, rot, scale)

def spline(pts, n=12, closed=False):
    """Catmull-Rom curve through points."""
    P = [Vector(p) for p in pts]; out = []; N = len(P)
    for i in range(N if closed else N - 1):
        g = (lambda k: P[k % N]) if closed else (lambda k: P[max(0, min(N - 1, k))]); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for j in range(n): t = j / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return [tuple(p) for p in out]

def tube(pts, r=.05, m=None, closed=False, curve=True, radii=None, res=8, at=(0, 0, 0), rot=(0, 0, 0), caps=True):
    """A round bar along a path. curve=True smooths the path, radii varies the thickness along the given points."""
    if curve:
        n = 12; Q = spline(pts, n, closed)
        if radii: radii = np.interp(np.linspace(0, len(pts) - 1, len(Q)), range(len(pts)), radii)
    else: Q = pts
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True; s = cu.splines.new('POLY'); s.points.add(len(Q) - 1); s.use_cyclic_u = closed
    for i, (p, q) in enumerate(zip(s.points, Q)): p.co = (*q, 1); p.radius = radii[i] if radii is not None else 1
    o = bake(_link(cu, 'tube')); o.data.materials.clear(); o.data.materials.append(m) if m else None; out = [smooth(o, 60)]
    if caps and not closed:
        for q, k in ((Q[0], 0), (Q[-1], -1)): out.append(ball(r * (radii[k] if radii is not None else 1), q, m, 32))
    move(out, at, rot); return out if len(out) > 1 else out[0]

def sheet(w, h, fn=None, t=.012, m=None, edge=None, nu=48, nv=48, uv=(0, 0, 1, 1), at=(0, 0, 0), rot=(0, 0, 0), back=None):
    """A sheet of paper or cloth, w by h, lying in the xy plane with its centre at the origin. fn(x, y) -> (x, y, z) bends it. The top carries the texture."""
    fn = fn or (lambda x, y: (x, y, 0)); G = np.array([[fn(-w / 2 + w * i / nu, -h / 2 + h * j / nv) for i in range(nu + 1)] for j in range(nv + 1)], float)
    du, dv = np.gradient(G, axis=1), np.gradient(G, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-12
    top, bot = G + N * t / 2, G - N * t / 2; c = nu + 1; k = c * (nv + 1); v = np.concatenate([top.reshape(-1, 3), bot.reshape(-1, 3)])
    U = np.array([[uv[0] + (uv[2] - uv[0]) * i / nu, uv[1] + (uv[3] - uv[1]) * j / nv] for j in range(nv + 1) for i in range(nu + 1)]); f = []
    for j in range(nv):
        for i in range(nu): a = j * c + i; f.append((a, a + 1, a + c + 1, a + c))
    nt = len(f); f += [tuple(k + q for q in reversed(p)) for p in f[:nt]]; ring = [i for i in range(c)] + [j * c + nu for j in range(1, nv + 1)] + [nv * c + i for i in range(nu - 1, -1, -1)] + [j * c for j in range(nv - 1, 0, -1)]
    f += [(k + a, k + b, b, a) for a, b in zip(ring, ring[1:] + ring[:1])]
    o = mesh(v, f, m, uv=np.concatenate([U, U]), name='sheet'); smooth(o, 45); e = edge or back
    if e:
        o.data.materials.append(e); mi = np.zeros(len(o.data.polygons), int); mi[nt:] = 1; o.data.polygons.foreach_set('material_index', mi)
    return move(o, at, rot)

# ------------------------------------------------------------------ soft shapes from distance fields (hands, animals, handsets)
class sd:
    """Signed distances on arrays. p is an (N, 3) array. Combine with smin (melt together) and smax(-d) (carve)."""
    @staticmethod
    def ball(p, c, r): return np.linalg.norm(p - np.asarray(c), axis=-1) - r
    @staticmethod
    def limb(p, a, b, ra, rb=None):
        """A tapered capsule from a to b."""
        rb = ra if rb is None else rb; a, b = np.asarray(a, float), np.asarray(b, float); ab = b - a; h = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - h[..., None] * ab, axis=-1) - (ra + (rb - ra) * h)
    @staticmethod
    def path(p, pts, radii, n=5):
        """A smooth limb along a curve through pts, with a thickness at each point: fingers, arms, tails."""
        Q = np.array(spline(pts, n)); R = np.array(spline([(r, 0, 0) for r in radii], n))[:, 0]; d = np.full(len(p), 9.0)
        for i in range(len(Q) - 1): d = np.minimum(d, sd.limb(p, Q[i], Q[i + 1], R[i], R[i + 1]))
        return d
    @staticmethod
    def egg(p, c, r, rot=(0, 0, 0)):
        q = (p - np.asarray(c)) @ np.array(Euler([rad(a) for a in rot]).to_matrix()); r = np.asarray(r, float); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / (k1 + 1e-9)
    @staticmethod
    def box(p, c, half, r=.05, rot=(0, 0, 0)):
        q = np.abs((p - np.asarray(c)) @ np.array(Euler([rad(a) for a in rot]).to_matrix())) - (np.asarray(half, float) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
    @staticmethod
    def rod(p, a, b, r, e=.03):
        """A cylinder with flat, rounded ends."""
        a, b = np.asarray(a, float), np.asarray(b, float); ab = b - a; L = np.linalg.norm(ab); u = ab / L; q = p - a; t = q @ u; d = np.linalg.norm(q - t[..., None] * u, axis=-1); dx, dy = d - r + e, np.abs(t - L / 2) - L / 2 + e; return np.minimum(np.maximum(dx, dy), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - e
    @staticmethod
    def ring(p, c, R, r, axis=2): q = p - np.asarray(c); i = [k for k in range(3) if k != axis]; return np.hypot(np.hypot(q[..., i[0]], q[..., i[1]]) - R, q[..., axis]) - r

    @staticmethod
    def poly(q, pts):
        """2D distance to a polygon. q is (N, 2)."""
        V = np.asarray(pts, float); d = np.full(len(q), 1e9); s = np.ones(len(q))
        for i in range(len(V)):
            a, b = V[i - 1], V[i]; e = b - a; w = q - a; t = np.clip((w @ e) / (e @ e + 1e-12), 0, 1); d = np.minimum(d, ((w - t[:, None] * e) ** 2).sum(1)); c1, c2, c3 = q[:, 1] >= a[1], q[:, 1] < b[1], e[0] * w[:, 1] > e[1] * w[:, 0]; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        return s * np.sqrt(d)
    @staticmethod
    def lathe(p, prof, sy=1.0):
        """A turned shape from its half profile (closed along the axis), squashed in y by sy."""
        pr = [tuple(v) for v in prof]; pr += [(-r, z) for r, z in reversed(pr) if r > 1e-6]; return sd.poly(np.stack([np.hypot(p[:, 0], p[:, 1] / sy), p[:, 2]], 1), pr) * (1 if sy == 1 else .5 + .5 * sy)

def smin(a, b, k=.1): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * h * k / 6
def smax(a, b, k=.1): return -smin(-a, -b, k)

def blob(fn, lo, hi, m=None, res=150, name='blob'):
    """Mesh the surface fn(p) = 0 inside the box lo..hi. res = cells along the longest side. Normals come from the field, so it shades perfectly smooth."""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); h = (hi - lo).max() / res; n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]
    ev = lambda P: np.concatenate([fn(P[i:i + 200000]) for i in range(0, len(P), 200000)]) if len(P) else np.empty(0)
    b = 4; nb = -(-n // b); q = np.indices(nb).reshape(3, -1).T; dc = ev(lo + h * (q * b + (b - 1) / 2)).reshape(nb); up = lambda a: a.repeat(b, 0).repeat(b, 1).repeat(b, 2)[:n[0], :n[1], :n[2]]   # blocks of 4: only those near the surface are worked out in full
    D = up(dc).astype(np.float32).copy(); near = up(np.abs(dc) < h * b * 2.2); D[near] = ev(lo + h * np.argwhere(near))
    s = D < 0; corner = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]; cnt = sum(s[a:n[0] - 1 + a, b:n[1] - 1 + b, c:n[2] - 1 + c].astype(int) for a, b, c in corner); act = (cnt > 0) & (cnt < 8); cells = np.argwhere(act); idx = -np.ones(act.shape, int); idx[act] = np.arange(len(cells))
    acc, w = np.zeros((len(cells), 3)), np.zeros(len(cells))
    for c0 in corner:  # average the crossings of the 12 cell edges
        for k in range(3):
            if c0[k]: continue
            c1 = list(c0); c1[k] = 1; d0, d1 = D[tuple((cells + c0).T)], D[tuple((cells + c1).T)]; hit = (d0 < 0) != (d1 < 0); t = np.where(hit, d0 / (d0 - d1 + 1e-20), 0); q = np.tile(np.array(c0, float), (len(cells), 1)); q[:, k] = t; acc += q * hit[:, None]; w += hit
    V = lo + (cells + acc / w[:, None]) * h; F = []
    for k in range(3):  # one quad per grid edge that crosses the surface
        u, v = (k + 1) % 3, (k + 2) % 3; a = [slice(None)] * 3; b = [slice(None)] * 3; a[k] = slice(0, n[k] - 1); b[k] = slice(1, n[k]); A, B = s[tuple(a)], s[tuple(b)]; e = np.argwhere(A != B); e = e[(e[:, u] > 0) & (e[:, v] > 0) & (e[:, u] < n[u] - 1) & (e[:, v] < n[v] - 1)]; du, dv = np.eye(3, dtype=int)[u], np.eye(3, dtype=int)[v]
        q = np.stack([idx[tuple((e - du - dv).T)], idx[tuple((e - dv).T)], idx[tuple(e.T)], idx[tuple((e - du).T)]], 1); flip = ~A[tuple(e.T)]; q[flip] = q[flip][:, ::-1]; F.append(q)
    grad = lambda p, e=h * .35: np.stack([fn(p + np.eye(3)[i] * e) - fn(p - np.eye(3)[i] * e) for i in range(3)], 1) / (2 * e)
    for _ in range(2): g = grad(V); V = V - g * (fn(V) / ((g * g).sum(1) + 1e-9))[:, None].clip(-h, h)
    g = grad(V); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-12; me = bpy.data.meshes.new(name); F = np.concatenate(F); F = F[(F >= 0).all(1)]; me.from_pydata(V.tolist(), [], F.tolist()); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.normals_split_custom_set_from_vertices(g.tolist()); return _link(me, name, m)

# ------------------------------------------------------------------ studio: camera, lights, floor
AZ, EL, LENS = 30, 28, 190   # degrees to the right of the front, degrees up, mm on a 36 mm sensor

def _axes():
    a, e = rad(AZ), rad(EL); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); r = Vector((math.cos(a), math.sin(a), 0)); return d, r, d.cross(r)

def side(deg, el):
    """Direction to a light: deg to the right of the camera (negative = left), el degrees up."""
    a = rad(AZ + deg); e = rad(el); return Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))

def bounds():
    """All vertices of the scene after modifiers, as an array."""
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); out = []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.get('floor'): continue
        e = o.evaluated_get(dg); me = e.to_mesh(); a = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', a); M = np.array(e.matrix_world); out.append(a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]); e.to_mesh_clear()
    return np.concatenate(out)

def _area(name, d, dist, size, power, color, centre, R, spread=180, size_y=None):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = power * R * R; L.size = size * R; L.color = color; L.spread = rad(spread)
    if size_y: L.shape = 'RECTANGLE'; L.size_y = size_y * R
    o = bpy.data.objects.new(name, L); o.location = centre + d * dist * R; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o

LIGHT = dict(key=215, rim=165, sky=.34, warm=(1, .95, .875), rimc=(1, .80, .60))

def floors(): return [o for o in bpy.context.scene.objects if o.get('floor')]

def glassy():
    """Objects made of glass()"""
    return [o for o in bpy.context.scene.objects if o.type == 'MESH' and any(m and m.get('glass') for m in o.data.materials)]

def studio(px=420, samples=12, threads=0, pad=.05, floor=True, shadow=1.0):
    """Frame whatever has been built, light it, and return the camera."""
    S = bpy.context.scene; V = bounds(); sink = V[:, 2].min()
    if floor and sink < -.002 and not META.get('sink'):
        for o in S.objects: o.matrix_world = Matrix.Translation((0, 0, -sink)) @ o.matrix_world
        for q in META.get('screen', []) + [q for v in META.get('slots', {}).values() for q in v]: q.z -= sink
        print(f'  lifted by {-sink:.3f}'); V = bounds()
    d, r, u = _axes(); lo, hi = V.min(0), V.max(0); c0 = Vector((lo + hi) / 2); q = V - np.array(c0); x, y = q @ np.array(r), q @ np.array(u); x0, x1, y0, y1 = x.min(), x.max(), y.min(), y.max()
    W, H = x1 - x0, y1 - y0; R = max(W, H) / 2; ex = [.48, .52, .48, .20] if floor else [pad] * 4   # room for the shadow: left, right, bottom, top, in units of R
    X0, X1, Y0, Y1 = x0 - ex[0] * R, x1 + ex[1] * R, y0 - ex[2] * R, y1 + ex[3] * R; centre = c0 + r * (X0 + X1) / 2 + u * (Y0 + Y1) / 2; k = px / (2 * R); rx, ry = int(math.ceil((X1 - X0) * k)), int(math.ceil((Y1 - Y0) * k))
    cam = bpy.data.cameras.new('cam'); cam.lens = LENS; cam.sensor_width = 36; cam.sensor_fit = 'AUTO'; co = bpy.data.objects.new('cam', cam); long = max(X1 - X0, Y1 - Y0); dist = long / 2 / math.tan(math.atan(18 / LENS)); co.location = centre + d * dist; co.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); cam.clip_end = dist * 4; cam.clip_start = dist * .01; S.collection.objects.link(co); S.camera = co
    P = V - np.array(centre); f = dist / (dist - P @ np.array(d)); fx, fy = P @ np.array(r) * f / (X1 - X0) + .5, P @ np.array(u) * f / (Y1 - Y0) + .5; META['_border'] = tuple(float(np.clip(v, 0, 1)) for v in (fx.min() - 3 / rx, fx.max() + 3 / rx, fy.min() - 3 / ry, fy.max() + 3 / ry))   # the part of the frame that the object fills
    S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = samples; C.use_adaptive_sampling = True; C.adaptive_threshold = .05; C.adaptive_min_samples = 6; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; C.denoising_prefilter = 'FAST'; C.denoising_quality = 'BALANCED'; C.use_light_tree = False; C.max_bounces = 6; C.diffuse_bounces = 3; C.glossy_bounces = 3; C.transmission_bounces = 4; C.transparent_max_bounces = 12; C.min_transparent_bounces = 12; C.caustics_reflective = False; C.caustics_refractive = False; C.sample_clamp_indirect = 4; C.use_fast_gi = True; C.fast_gi_method = 'REPLACE'; C.ao_bounces = 1; C.ao_bounces_render = 1; C.film_transparent_glass = True
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = rx, ry, 100; S.render.film_transparent = True
    if threads: S.render.threads_mode = 'FIXED'; S.render.threads = threads
    g = Vector((c0.x, c0.y, max(lo[2], 0) * 0 + (hi[2] - lo[2]) * .4 + lo[2])); K = LIGHT
    _area('key', side(-58, 53), 4.6, 3.6, K['key'], K['warm'], g, R); _area('rim', side(138, 30), 5, 2.4, K['rim'], K['rimc'], g, R, size_y=3.6)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; _sky(w.node_tree, K['sky'])
    if floor:
        o = mesh([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)], mat('white', 'paper'), name='floor'); o['floor'] = 1; o.is_shadow_catcher = True; o.scale = (R, R, 1); o.location = (c0.x, c0.y, 0)
    return co

def _sky(nt, strength):
    """Surroundings: a soft daylight tent for the paint, and the same tent with strip lights for metal and gloss to reflect."""
    L = nt.links; nt.nodes.clear(); out = _node(nt, 'ShaderNodeOutputWorld'); bg = _node(nt, 'ShaderNodeBackground', Strength=strength); L.new(bg.outputs[0], out.inputs[0]); co = _node(nt, 'ShaderNodeTexCoord'); sep = _node(nt, 'ShaderNodeSeparateXYZ'); L.new(co.outputs['Generated'], sep.inputs[0])
    ramp = _node(nt, 'ShaderNodeValToRGB'); mr = _node(nt, 'ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; L.new(sep.outputs['Z'], mr.inputs['Value']); L.new(mr.outputs[0], ramp.inputs[0]); e = ramp.color_ramp.elements
    stops = [(0, (.80, .74, .66)), (.47, (.86, .84, .82)), (.56, (.78, .85, .95)), (1, (.90, .95, 1.0))]; e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1); e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]: n = e.new(p); n.color = (*c, 1)
    # glossy rays see a tent with darker gaps and two bright strips, so brass has something to say
    g = _node(nt, 'ShaderNodeValToRGB'); L.new(mr.outputs[0], g.inputs[0]); e = g.color_ramp.elements; st = [(0, .46), (.30, .78), (.43, .66), (.505, .18), (.60, .36), (.74, 1.05), (.86, 1.35), (1, .75)]; e[0].position = 0; e[0].color = (st[0][1],) * 3 + (1,); e[1].position = 1; e[1].color = (st[-1][1],) * 3 + (1,)
    for p, v in st[1:-1]: n = e.new(p); n.color = (v, v, v, 1)
    lp = _node(nt, 'ShaderNodeLightPath'); mx = _node(nt, 'ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(lp.outputs['Is Glossy Ray'], mx.inputs[0]); L.new(ramp.outputs[0], mx.inputs[6]); L.new(g.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], bg.inputs[0])

def project(cam, p):
    """World point -> 0..1 in the rendered frame, y down."""
    from bpy_extras.object_utils import world_to_camera_view as w; bpy.context.view_layer.update(); c = w(bpy.context.scene, cam, Vector(p)); return c.x, 1 - c.y
