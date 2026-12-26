"""Cut paper in Blender: draw what you see in pixels, say how far away it stands, and light it like a toy theatre.

    PYTHONPATH=<folder with shapely scipy pillow> nice -n 10 /home/user/.venvs/blender/bin/python -W ignore episodes/office-keys/bake/<file>.py

One centimetre is 96 px in the frame (PX). The camera stands CAM centimetres in front of the first sheet and looks straight at it.
Every outline is SVG path data in the pixels of the finished 1920 x 1080 picture, whatever its depth: sheet() enlarges it so that it appears exactly there.
A sheet is a face that lets a little light through, and a bevel all round it, where the knife went in at an angle. That bevel is the bright line at every edge.
"""
import sys, os, math, re, time
import numpy as np, bpy
from mathutils import Vector
from PIL import Image, ImageFilter
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box as sbox
from shapely.ops import unary_union
from shapely import affinity
import shapely, mapbox_earcut
from scipy.spatial import Delaunay
from scipy import ndimage

PX, CAM, W, H = 96.0, 40.0, 1920, 1080
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.normpath(os.path.join(HERE, '..', 'assets')); TMP = os.environ.get('BAKE_TMP', '/tmp/bake'); os.makedirs(TMP, exist_ok=True)

from outline import *
from outline import P

# ------------------------------------------------------------------ meshes
def _tri(g, h):
    """Triangles of a shape with points inside, h apart, so that the sheet can bend. -> (points, faces)"""
    V, F, n = [], [], 0
    for p in polys(g):
        B = []
        for c in [p.exterior, *p.interiors]:
            q = np.array(c.coords); L = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; B.append(q[:-1])
            if h:
                for a, b, l in zip(q[:-1], q[1:], np.diff(L)):
                    m = int(l // h)
                    if m: B.append(a + (b - a) * (np.arange(1, m + 1) / (m + 1))[:, None])
        ok = False
        if h:
            x0, y0, x1, y1 = p.bounds; gx, gy = np.meshgrid(np.arange(x0 + h / 2, x1, h), np.arange(y0 + h / 2, y1, h)); gx[::2] += h / 2; q = np.c_[gx.ravel(), gy.ravel()]
            if len(q): inner = p.buffer(-h * .45); q = q[shapely.contains_xy(inner, q[:, 0], q[:, 1])] if not inner.is_empty else q[:0]
            v = np.unique(np.round(np.concatenate([*B, q]), 4), axis=0)
            if len(v) > 3:
                t = Delaunay(v).simplices; c = v[t].mean(1); t = t[shapely.contains_xy(p, c[:, 0], c[:, 1])]; a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; area = np.abs((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])) / 2; t = t[area > 1e-6]; ok = abs(area.sum() / p.area - 1) < .004
        if not ok:
            rs = [np.array(c.coords)[:-1] for c in [p.exterior, *p.interiors]]; v = np.concatenate(rs).astype(np.float64); t = np.array(mapbox_earcut.triangulate_float64(v, np.cumsum([len(r) for r in rs]).astype(np.uint32))).reshape(-1, 3)
        V.append(v); F.append(t + n); n += len(v)
    return (np.concatenate(V), np.concatenate(F)) if V else (np.zeros((0, 2)), np.zeros((0, 3), int))

def _ear(g):
    V, F, n = [], [], 0
    for p in polys(g):
        rs = [np.array(c.coords)[:-1] for c in [p.exterior, *p.interiors]]; v = np.concatenate(rs).astype(np.float64); t = np.array(mapbox_earcut.triangulate_float64(v, np.cumsum([len(r) for r in rs]).astype(np.uint32))).reshape(-1, 3); V.append(v); F.append(t + n); n += len(v)
    return (np.concatenate(V), np.concatenate(F)) if V else (np.zeros((0, 2)), np.zeros((0, 3), int))

def _obj(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    return o

def space(x, y, depth=0.0):
    """A point of the picture, at some depth behind the first sheet (negative: in front of it) -> centimetres."""
    k = (CAM + depth) / CAM; return Vector(((x - W / 2) / PX * k, depth, (H / 2 - y) / PX * k))

def waves(seed, amp, size=420.0):
    """Paper never lies flat. A slow swell, in centimetres, as a function of px."""
    R = np.random.default_rng(seed); K = R.normal(0, 1 / size, (5, 2)) * 2.2; ph = R.uniform(0, math.tau, 5)
    return lambda x, y: amp * sum(np.sin(x * k[0] * math.tau + y * k[1] * math.tau + p) for k, p in zip(K, ph)) / 2.2

def sheet(g, depth=0.0, m=None, t=.05, bevel=2.2, wave=.03, bend=None, grid=26.0, seed=1, edge=None, name='sheet', knf=None, edges=True):
    """One cut sheet. g: path data or a shape, in px as seen. m: a material from paper(). t: its thickness in cm. bevel: how wide the cut edge is seen, in px. bend(x, y) -> cm towards the back. knf: dict for knife()."""
    g = P(g)
    if knf is not None: g = knife(g, **{'seed': seed, **knf})
    k = (CAM + depth) / CAM; w = waves(seed, wave); f = (lambda x, y: w(x, y) + bend(x, y)) if bend else w; out = []
    face = g.buffer(-bevel, join_style=2, mitre_limit=3) if edges and bevel else g
    def lift(v, back): return np.c_[(v[:, 0] - W / 2) / PX * k, depth + f(v[:, 0], v[:, 1]) + back, (H / 2 - v[:, 1]) / PX * k]
    v, q = _tri(face, grid)
    if len(q): out.append(_obj(name, lift(v, 0), q[:, ::-1], m))
    if edges and bevel:
        r = g.difference(face); v, q = _ear(r)
        if len(q): far = shapely.distance(shapely.points(v), g.boundary); out.append(_obj(name + '-edge', lift(v, np.where(far < bevel * .4, t, 0)), q[:, ::-1], edge or m['edge'] and bpy.data.materials[m['edge']] or m, False))
    for o in out: o['part'] = name
    return out

def quad(pts, m, name='quad', n=1):
    """A flat piece through four corners given in centimetres."""
    a, b, c, d = [np.array(p, float) for p in pts]; u = np.linspace(0, 1, n + 1); v = np.array([(a * (1 - i) + b * i) * (1 - j) + (d * (1 - i) + c * i) * j for j in u for i in u]); f = np.array([(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]); o = _obj(name, v, f, m, False); o['part'] = name; return [o]

# ------------------------------------------------------------------ paper
def lin(c):
    if not isinstance(c, str): return tuple(c)
    c = c.lstrip('#'); v = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)

def _n(nt, t, **i):
    n = nt.nodes.new(t)
    for k, v in i.items():
        k2 = k.replace('_', ' ')
        if k2 in n.inputs: n.inputs[k2].default_value = v
        else: setattr(n, k, v)
    return n

def paper(color='#7f9a98', through=.35, glow=None, cloud=.22, fibre=.35, edge='#e8ece6', rough=.5, name=None, scale=1.0):
    """A sort of paper. color: seen from the front. through: how much of the light goes through it (0.05 card, 0.35 writing paper, 0.6 tissue). glow: its colour when it is lit from behind.
    cloud: how uneven the pulp is, seen against the light. fibre: how rough it is to the touch. edge: the colour of its core, seen where it was cut."""
    m = bpy.data.materials.new(name or 'paper'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links; c, g = lin(color), lin(glow or color)
    out = _n(nt, 'ShaderNodeOutputMaterial'); d = _n(nt, 'ShaderNodeBsdfDiffuse', Roughness=rough); t = _n(nt, 'ShaderNodeBsdfTranslucent'); x = _n(nt, 'ShaderNodeMixShader'); x.inputs[0].default_value = through; geo = _n(nt, 'ShaderNodeNewGeometry')
    mp = _n(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale); L.new(geo.outputs['Position'], mp.inputs[0])
    n1 = _n(nt, 'ShaderNodeTexNoise', Scale=2.6, Detail=5.0, Roughness=.62); L.new(mp.outputs[0], n1.inputs['Vector']); n2 = _n(nt, 'ShaderNodeTexNoise', Scale=16.0, Detail=3.0, Roughness=.6); L.new(mp.outputs[0], n2.inputs['Vector'])
    def tone(col, src, amp):                                                  # colour times (1 +- amp) after a noise
        r = _n(nt, 'ShaderNodeMapRange'); r.inputs['From Min'].default_value = .28; r.inputs['From Max'].default_value = .72; r.inputs['To Min'].default_value = 1 - amp; r.inputs['To Max'].default_value = 1 + amp * .8; L.new(src.outputs[0], r.inputs['Value'])
        v = _n(nt, 'ShaderNodeVectorMath', operation='SCALE'); v.inputs[0].default_value = col; L.new(r.outputs[0], v.inputs['Scale']); return v.outputs[0]
    L.new(tone(c, n1, cloud * .22), d.inputs['Color']); add = _n(nt, 'ShaderNodeMath', operation='ADD'); L.new(n1.outputs[0], add.inputs[0]); L.new(n2.outputs[0], add.inputs[1]); half = _n(nt, 'ShaderNodeMath', operation='MULTIPLY'); half.inputs[1].default_value = .5; L.new(add.outputs[0], half.inputs[0]); L.new(tone(g, half, cloud), t.inputs['Color'])
    if fibre:
        f1 = _n(nt, 'ShaderNodeTexNoise', Scale=26.0, Detail=4.0, Roughness=.7); L.new(mp.outputs[0], f1.inputs['Vector']); b = _n(nt, 'ShaderNodeBump', Strength=fibre, Distance=.012); L.new(f1.outputs[0], b.inputs['Height']); L.new(b.outputs[0], d.inputs['Normal'])
    L.new(d.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs[0])
    e = bpy.data.materials.new((name or 'paper') + '-edge'); e.use_nodes = True; nt = e.node_tree; nt.nodes.clear(); out = _n(nt, 'ShaderNodeOutputMaterial'); d = _n(nt, 'ShaderNodeBsdfDiffuse'); t = _n(nt, 'ShaderNodeBsdfTranslucent'); x = _n(nt, 'ShaderNodeMixShader'); x.inputs[0].default_value = min(.6, through + .15); d.inputs['Color'].default_value = (*lin(edge), 1); t.inputs['Color'].default_value = (*lin(edge), 1); nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], out.inputs[0]); m['edge'] = e.name; return m

def shine(color, power, name='shine'):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = _n(nt, 'ShaderNodeOutputMaterial'); e = _n(nt, 'ShaderNodeEmission', Strength=power); e.inputs['Color'].default_value = (*lin(color), 1); nt.links.new(e.outputs[0], out.inputs[0]); return m

# ------------------------------------------------------------------ light
def fresh(): bpy.ops.wm.read_factory_settings(use_empty=True)
def lamp(x, y, depth, power, color='#ffdca6', r=.35, group='lamp', name='lamp'):
    l = bpy.data.lights.new(name, 'POINT'); l.energy = power; l.shadow_soft_size = r; l.color = lin(color); o = bpy.data.objects.new(name, l); o.location = space(x, y, depth); bpy.context.scene.collection.objects.link(o); o['group'] = group; return o
def panel(at, to, size, power, color='#ffdca6', group='lamp', spread=180, name='panel', size_y=None):
    """A soft light: at and to in centimetres."""
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.size = size; l.color = lin(color); l.spread = math.radians(spread)
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = bpy.data.objects.new(name, l); o.location = at; o.rotation_euler = (Vector(at) - Vector(to)).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); o['group'] = group; o.visible_camera = False; return o
def sky(color='#2d5f6b', power=.25):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); o = _n(nt, 'ShaderNodeOutputWorld'); b = _n(nt, 'ShaderNodeBackground', Strength=power); b.inputs[0].default_value = (*lin(color), 1); nt.links.new(b.outputs[0], o.inputs[0]); return b

def camera(shift=(0, 0)):
    c = bpy.data.cameras.new('cam'); c.sensor_width = 36; c.lens = 36 * CAM / (W / PX); c.clip_start = .5; c.clip_end = 400; o = bpy.data.objects.new('cam', c); o.location = (0, -CAM, 0); o.rotation_euler = (math.pi / 2, 0, 0); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o

def ready(samples=24, scale=1.0, threads=3, bounces=8, crop=None, clear=True, size=None):
    S = bpy.context.scene; S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.adaptive_min_samples = 12; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = bounces; c.diffuse_bounces = bounces; c.transmission_bounces = bounces; c.glossy_bounces = 3; c.transparent_max_bounces = 8; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
    S.render.resolution_x, S.render.resolution_y = size or (W, H); S.render.resolution_percentage = round(100 * scale); S.render.film_transparent = clear; S.render.threads_mode = 'FIXED'; S.render.threads = threads; S.render.use_persistent_data = True; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.color_depth = '16'
    if not S.camera: camera()
    if crop: x0, y0, x1, y1 = crop; S.render.use_border = True; S.render.use_crop_to_border = True; S.render.border_min_x, S.render.border_max_x = x0 / W, x1 / W; S.render.border_min_y, S.render.border_max_y = 1 - y1 / H, 1 - y0 / H
    return S

def shoot(name='x', only=None, groups=None):
    """Take the picture. only: the parts that are seen (all others still throw their shadows). groups: the lights that are on. -> linear RGBA, premultiplied"""
    S = bpy.context.scene; f = os.path.join(TMP, f'{name}-{os.getpid()}.exr'); S.render.filepath = f
    for o in S.objects:
        if o.type == 'MESH': o.visible_camera = only is None or any(o.get('part', '').startswith(p) for p in only)
        if o.type == 'LIGHT' and groups is not None: o.hide_render = o.get('group') not in groups
    t = time.time(); sys.stdout.flush(); fd = os.dup(1); null = os.open(os.devnull, os.O_WRONLY); os.dup2(null, 1)
    try: bpy.ops.render.render(write_still=True)
    finally: os.dup2(fd, 1); os.close(null); os.close(fd)
    im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(f); print(f'  {name}: {w}x{h} in {time.time() - t:.0f} s', flush=True); return a.reshape(h, w, 4)[::-1].copy()

# ------------------------------------------------------------------ the darkroom
def tone(rgb, exposure=1.0, toe=.0, white=1.0):
    """Linear light -> what the eye sees. The shoulder is soft, so a lamp stays the colour of tea instead of burning out to white."""
    x = np.maximum(rgb * exposure, 0); l = x @ np.array([.2126, .7152, .0722]); k = 1 / (1 + np.maximum(l - .18, 0) * .55); y = x * k[..., None]; y = 1 - np.exp(-y * 1.18); y = np.clip(y / (1 - math.exp(-1.18 * 1.6)) * .98 + toe, 0, 1); return np.where(y <= .0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - .055)

def save(name, rgb, alpha=None, q=84, folder=None):
    """rgb 0..1 (already toned), alpha 0..1 or nothing -> assets/<name>.webp"""
    d = folder or ASSETS; os.makedirs(d, exist_ok=True); f = os.path.join(d, name + '.webp'); a = (np.clip(rgb, 0, 1) * 255).round().astype(np.uint8)
    if alpha is not None: A = (np.clip(alpha, 0, 1) * 255).round().astype(np.uint8); a[A == 0] = 0; a = np.dstack([a, A])
    Image.fromarray(a).save(f, quality=q, method=5, alpha_quality=92); print(f'  {name}.webp {a.shape[1]}x{a.shape[0]} {os.path.getsize(f) // 1024} KB', flush=True); return f
