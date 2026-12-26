"""The few real things that lie or stand on the form, photographed once: body and shadow apart, so that a scene can lift them.

    BPY=/home/user/.venvs/blender/bin/python
    nice -n 10 $BPY episodes/tell-your-boss/bake/props.py pen redpen ...        (or: all)     [--draft]

One unit here is a centimetre; one centimetre is 168 units of the form. Two cameras and no others:
    top    straight from above, for every flat shot
    room   34 degrees above the paper, as the lens sees it with pitch 56, for the shots in which things stand
The light is the light of the paper: low, from the upper left. Written: assets/props/<name>.webp, <name>-s.webp (the shadow alone), props.json with the place of the point that touches the paper (ox, oy) and R, pixels per unit of the form.
"""
import sys, os, json, math, argparse, time, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '../../..')); sys.path.insert(0, os.path.join(ROOT, 'studio/blender'))
import numpy as np
from PIL import Image
import kit
from kit import *
import render as rd
MINE = os.path.dirname(os.path.abspath(__file__))      # not HERE: the star import above brings the kit's own HERE along, and the pictures would land in the studio's folder
OUT = os.path.join(MINE, '../assets/props'); U = 168.0; TMP = os.environ.get('FORM_TMP') or os.path.join(tempfile.gettempdir(), 'form'); os.makedirs(TMP, exist_ok=True)      # the untouched photographs stay here
ap = argparse.ArgumentParser(); ap.add_argument('names', nargs='+'); ap.add_argument('--draft', action='store_true'); ap.add_argument('--threads', type=int, default=2); A = ap.parse_args(sys.argv[1:])

def wood(a, b, gloss=.35, coat=.6, scale=(5, 5, .42), seed=0.0):
    m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; L = nt.links; n = kit._node
    co = n(nt, 'ShaderNodeTexCoord'); mp = n(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale; mp.inputs['Location'].default_value = (seed, seed * 2, 0); L.new(co.outputs['Object'], mp.inputs['Vector'])
    t = n(nt, 'ShaderNodeTexNoise', Scale=2.6, Detail=6, Roughness=.62, Distortion=.7); L.new(mp.outputs[0], t.inputs['Vector']); r = n(nt, 'ShaderNodeValToRGB'); L.new(t.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].position, e[0].color = .34, (*lin(a), 1); e[1].position, e[1].color = .64, (*lin(b), 1); L.new(r.outputs[0], p.inputs['Base Color'])
    bp = n(nt, 'ShaderNodeBump', Strength=.12, Distance=.02); L.new(t.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = gloss; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .10; return m

def lean(objs, el, az):
    d = Vector((math.cos(rad(el)) * math.cos(rad(az)), math.cos(rad(el)) * math.sin(rad(az)), math.sin(rad(el)))); M = Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
    for o in flat(objs): o.matrix_world = M @ o.matrix_world
    return objs

# ------------------------------------------------------------------ the things
def pen_():
    B, S, N = mat('#14307f', 'gloss'), mat('steel', 'metal'), mat('brass', 'metal'); g = []
    for i in range(6): z = 2.75 + i * .27; g += [(.418, z), (.392, z + .05), (.392, z + .10), (.418, z + .15)]
    o = [ball(.042, (0, 0, .042), S, 32), lathe([(0, .03), (.030, .03), (.052, .10), (.056, .26), (.10, .34), (.125, .60), (.30, 1.72), (.335, 1.80), (.335, 1.92), (0, 1.92)], N, [0, 0, .01, .01, .01, .03, .05, .03, .03, 0], seg=80)]
    o += [lathe([(0, 1.92), (.34, 1.92), (.40, 2.15)] + g + [(.43, 4.9), (.432, 6.7), (0, 6.7)], B, seg=96, sharp=30), lathe([(0, 6.7), (.452, 6.7), (.452, 6.98), (0, 6.98)], S, [0, .05, .05, 0], seg=80), lathe([(0, 6.98), (.432, 6.98), (.42, 12.9), (.36, 13.2), (0, 13.2)], B, [0, .03, .1, .05, 0], seg=96), cyl(.17, 1.1, (0, 0, 13.2), S, .05)]
    o += [box(.30, .075, 4.4, (0, -.545, 8.8), .035, S), box(.30, .22, .30, (0, -.47, 12.9), .05, S)]; return o
def redpen_():
    R, W, C = mat('#c32419', 'gloss'), mat('#d9ab74', 'plaster', grain=.09), mat('#cf2a1c', 'plaster'); a = .40; hexa = [(a * math.cos(rad(60 * i)), a * math.sin(rad(60 * i))) for i in range(6)]
    body = slab(hexa, 16, .02, (0, 0, .5), R, 2); tool = lathe([(0, .30), (.075, .30), (.60, 3.02), (.60, 17), (0, 17)], R, seg=120); o = cut(body, tool, 'INTERSECT'); me = o.data; me.materials.clear(); [me.materials.append(m) for m in (R, W)]
    for p in me.polygons: p.material_index = 1 if (p.normal.z < -.05 and p.center.z < 3.2) else 0
    return [o, lathe([(0, .0), (.030, .012), (.052, .06), (.092, .40), (0, .40)], C, seg=40)]
def stamp_(k):
    P = dict(s=dict(b=(2.5, 1.7, .72), w=('#a8743f', '#c99a5e'), h=[(0, 0), (.62, 0), (.60, .16), (.40, .40), (.255, .95), (.25, 1.55), (.40, 2.1), (.62, 2.6), (.68, 3.0), (.58, 3.45), (.32, 3.72), (0, 3.78)], dent=((.55, -.50, 3.62), .36)),
             m=dict(b=(4.2, 2.4, .92), w=('#6e3216', '#9c5328'), h=[(0, 0), (1.02, 0), (1.0, .22), (.66, .52), (.40, 1.15), (.36, 2.1), (.50, 3.1), (.84, 4.1), (.95, 4.75), (.82, 5.4), (.46, 5.82), (0, 5.9)], dent=((2.15, -1.25, .95), .42)),
             l=dict(b=(6.2, 3.2, 1.15), w=('#1d1714', '#33251d'), h=[(0, 0), (1.45, 0), (1.42, .30), (.86, .62), (.55, 1.2), (.50, 2.9), (.72, 3.05), (.76, 3.25), (.72, 3.45), (.52, 3.6), (.74, 4.7), (1.16, 5.8), (1.27, 6.5), (1.10, 7.3), (.62, 7.8), (0, 7.9)], dent=((-.98, -.85, 6.9), .40)))[k]
    w, d, h = P['b']; H = wood(*P['w'], seed=ord(k)); bw = wood('#9a6a38', '#c4935a', .5, .15, (.35, 6, 6), ord(k) + 3); rub = mat('#7d3a33', 'rubber', .8); hz = .34 + h; prof = [(r, z) for r, _, z in spline([(r, 0, z) for r, z in P['h'][2:-1]], 5)]; hand = lathe(P['h'][:2] + prof + [(0, P['h'][-1][1])], H, seg=120, sharp=46, at=(0, 0, hz)); block = box(w, d, h, (0, 0, .34), .10, bw); c, r = P['dent']
    dent = ball(r, (c[0], c[1], c[2] + (hz if k != 'm' else .34)), None, 40)
    if k == 'm': block = cut(block, dent); smooth(block, 40)
    else: hand = cut(hand, dent); smooth(hand, 46)
    return [hand, block, box(w - .16, d - .16, .22, (0, 0, .13), .03, mat('#cbb79a', 'rubber')), box(w - .24, d - .24, .14, (0, 0, 0), .02, rub), lathe([(0, 0), (.30, 0), (.30, .05), (0, .05)], mat('brass', 'metal'), .02, (0, 0, hz + P['h'][-1][1] - .01), seg=40)]
def clip_():
    S = mat('steel', 'metal'); arc = lambda cx, cy, r, a, b, z: [(cx + r * math.cos(rad(t)), cy + r * math.sin(rad(t)), z) for t in np.linspace(a, b, 13)]
    p = [(-.21, .95, .05)] + arc(.03, -.98, .24, 180, 360, .05) + [(.27, .2, .055)] + arc(-.04, 1.20, .31, 0, 180, .07) + [(-.35, .2, .10)] + arc(.03, -1.22, .38, 180, 360, .135) + [(.41, .55, .12)]
    return [tube(p, .043, S, curve=False)]
def staple_():
    S = mat('steel', 'metal'); return [tube([(-.60, 0, -.12), (-.60, 0, .02), (-.57, 0, .055), (-.50, 0, .062), (0, .012, .066), (.50, 0, .062), (.57, 0, .055), (.60, 0, .02), (.60, 0, -.12)], .032, S)]
def eyelet_():
    N = mat('brass', 'metal'); return [lathe([(.20, -.05), (.20, .02), (.245, .075), (.32, .095), (.385, .07), (.41, .015), (.40, 0), (.30, 0), (.26, -.05), (.20, -.05)], N, seg=120, sharp=60), cyl(.215, .01, (0, 0, -.004), mat('#1a1d1b', 'paper'), 0)]
def tag_():
    G, S = mat('#0d6a40', 'paper', grain=.12), mat('steel', 'metal'); path = spline([(0, 0, -.12), (.06, -.10, .06), (.55, -.55, .30), (1.5, -.95, .34), (2.6, -.70, .20), (3.5, -.95, .15), (4.15, -1.75, .13), (4.45, -2.35, .12)], 24); P = [Vector(p) for p in path]; o = []
    for k in range(3):
        q = []
        for i, p in enumerate(P): t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = t.cross(Vector((0, 0, 1))).normalized(); b = t.cross(a); f = i * .62 + k * TAU / 3; q.append(tuple(p + a * .052 * math.cos(f) + b * .052 * math.sin(f)))
        o += flat([tube(q, .062, G, curve=False, res=4, caps=False)])
    return o + [move(cyl(.085, 1.7, (0, 0, -.85), S, .05), (4.5, -2.42, .10), (90, 0, 28))]
def punch_():
    S, D = mat('steel', 'metal'), mat('#4a5054', 'satin'); o = [slab(rr(1.55, 1.9, (.5, .3, .3, .5)), .62, .10, (.10, 0, .5), S), slab(rr(.9, 1.25, .2), .30, .05, (-.62, 0, .20), D), cyl(.34, .22, (1.55, 0, 1.02), D, .06), box(.46, .08, .06, (1.55, 0, 1.23), .02, S, rot=(0, 0, 35)), slab(rr(2.0, 1.15, .45), .56, .12, (1.7, 0, .50), S)]
    for s in (1, -1): o += flat([move(tube([(1.6, s * .22, 0), (2.8, s * .75, 0), (4.6, s * 1.55, 0), (7.0, s * 1.80, 0), (9.6, s * 1.45, 0), (11.2, s * 1.62, 0)], .30, S, radii=[1.1, 1.0, .95, 1.0, 1.0, .85]), (0, 0, .78), scale=(1, 1, .62))])
    o += flat([tube([(1.9 + .1 * math.sin(a), .0 + .42 * math.sin(a * 1.0), .82 + .12 * math.cos(a)) for a in np.linspace(0, TAU, 20)], .045, D)]); return o
def cup_():
    W, G = mat('#eef0ea', 'gloss'), mat('#0f6d42', 'gloss'); tea = mat('#6d3212', 'gloss', rough=.12); return [lathe([(0, 0), (3.6, 0), (6.6, .55), (7.3, 1.0), (7.2, 1.12), (6.2, .75), (3.4, .35), (0, .35)], W, .06, seg=160), lathe([(6.55, .87), (6.75, .955), (6.75, .99), (6.55, .905)], G, seg=160), lathe([(0, .4), (2.4, .4), (2.6, .7), (3.6, 3.0), (4.05, 7.0), (3.92, 7.1), (3.80, 7.0), (3.4, 3.2), (0, .9)], W, [0, .05, .1, .4, .05, .05, .05, .3, 0], seg=160), lathe([(4.0, 6.3), (4.065, 6.3), (4.09, 6.62), (4.02, 6.62)], G, seg=160), cyl(3.78, .02, (0, 0, 6.3), tea, 0), move(tube([(3.8, 0, 5.6), (5.2, 0, 6.0), (5.9, 0, 5.0), (5.5, 0, 3.2), (3.6, 0, 2.2)], .36, W), rot=(0, 0, -38))]

#            builder                                        camera  px/cm  frame (cm from the origin: left, top, right, bottom)
JOBS = dict(pen=(lambda: lean(pen_(), 50, -33), 'top', 128, (-.7, -1.0, 12.6, 10.4)), redpen=(lambda: lean(redpen_(), 46, -30), 'top', 128, (-.7, -1.0, 12.6, 10.4)), penroom=(lambda: lean(pen_(), 56, -14), 'room', 150, (-1.0, -9.4, 11.4, 4.6)), redroom=(lambda: lean(redpen_(), 52, -14), 'room', 150, (-1.0, -9.4, 11.4, 4.6)),
            stamps=(lambda: stamp_('s'), 'room', 112, (-2.2, -5.0, 9.0, 4.0)), stampm=(lambda: stamp_('m'), 'room', 112, (-3.0, -8.8, 13.4, 6.4)), stampl=(lambda: stamp_('l'), 'room', 100, (-4.4, -12.2, 17.6, 8.6)),
            clip=(clip_, 'top', 168, (-.8, -1.9, .9, 1.9)), staple=(staple_, 'top', 200, (-.85, -.35, .95, .45)), eyelet=(eyelet_, 'top', 220, (-.6, -.6, .75, .75)), tag=(tag_, 'top', 150, (-.6, -.6, 5.9, 4.0)), punch=(punch_, 'top', 130, (-1.6, -2.6, 12.9, 4.6)), cup=(cup_, 'top', 60, (-7.8, -7.8, 13.0, 12.4)))
JOBS |= dict(stampstop=(lambda: stamp_('s'), 'top', 112, (-2.0, -1.6, 7.6, 6.4)), stampmtop=(lambda: stamp_('m'), 'top', 112, (-2.7, -2.0, 11.4, 9.4)), stampltop=(lambda: stamp_('l'), 'top', 100, (-3.7, -2.4, 15.0, 12.0)))
LIGHT = Vector((-1, .80, .86)).normalized()

def around(nt, strength, view):
    """Daylight for everything dull. What shines sees more: a bright window at the upper left and a dark room behind it, or steel looks like grey plastic from above."""
    kit._sky(nt, strength)
    if view != 'top': return
    L = nt.links; n = kit._node; co = n(nt, 'ShaderNodeTexCoord'); d = n(nt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); d.inputs[1].default_value = Vector((-.62, .52, .59)); L.new(co.outputs['Generated'], d.inputs[0]); r = n(nt, 'ShaderNodeValToRGB'); m = n(nt, 'ShaderNodeMapRange'); m.inputs['From Min'].default_value = -1; L.new(d.outputs['Value'], m.inputs['Value']); L.new(m.outputs[0], r.inputs[0]); e = r.color_ramp.elements
    st = [(0, .10), (.45, .16), (.70, .20), (.80, .34), (.86, .95), (.93, 1.5), (1, 1.9)]; e[0].position = 0; e[0].color = (st[0][1],) * 3 + (1,); e[1].position = 1; e[1].color = (st[-1][1],) * 3 + (1,)
    for p, v in st[1:-1]: q = e.new(p); q.color = (v, v, v, 1)
    mx = next(q for q in nt.nodes if q.type == 'MIX'); L.new(r.outputs[0], mx.inputs[7])

def shoot(name):
    fn, view, R, (l, t, r, b) = JOBS[name]; R = R * (.4 if A.draft else 1); kit.fresh(); objs = flat(fn()); S = bpy.context.scene; W, H = round((r - l) * R), round((b - t) * R); cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); S.collection.objects.link(o); S.camera = o; cam.clip_end = 400
    if view == 'top': cam.type = 'ORTHO'; cam.ortho_scale = max(W, H) / R; o.location = ((l + r) / 2, -(t + b) / 2, 60); o.rotation_euler = (0, 0, 0)
    else:       # the lens of the film: 2600 pixels long, looking at the point that touches the paper; the frame is cut out of that picture by a shift
        e = rad(34); f = 2600 * (.4 if A.draft else 1); D = f / R; d = Vector((0, -math.cos(e), math.sin(e))); o.location = d * D; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = f / W * 36; cam.shift_x = (l + r) / 2 * R / W; cam.shift_y = -(t + b) / 2 * R / W
    S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = 10 if A.draft else 18; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = 6; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = W, H, 100; S.render.film_transparent = True; S.render.threads_mode = 'FIXED'; S.render.threads = A.threads; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = os.path.join(TMP, f'_{name}.exr')
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; around(w.node_tree, .82, view); sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.1; sun.angle = rad(5.4); sun.color = (1, .975, .93); so = bpy.data.objects.new('sun', sun); so.rotation_euler = LIGHT.to_track_quat('Z', 'Y').to_euler(); S.collection.objects.link(so)
    g = mesh([(-90, -90, 0), (90, -90, 0), (90, 90, 0), (-90, 90, 0)], [(0, 1, 2, 3)], mat('#eceee8', 'paper', grain=0, wave=0), name='paper'); g.visible_camera = False; t0 = time.time(); a = rd.shot(S.render.filepath)
    al = np.clip(a[..., 3], 0, 1); al = np.where(al > .985, 1, np.where(al < .015, 0, al)); a[..., 3] = al; body = rd.grade(a, None, None, 1.0, .16); g.visible_camera = True
    for q in objs: q.visible_camera = False
    c.samples = 10 if A.draft else 14; q = rd.shot(S.render.filepath); s = q[..., :3].mean(-1); solid = q[..., 3] > .98; free = np.percentile(s[solid], 96); k = np.where(solid, np.clip(1 - s / free, 0, 1), 0); k = np.clip((k - .06) / .94, 0, 1); Y, X = np.mgrid[0:H, 0:W]; e = np.minimum(np.minimum(X, W - 1 - X), np.minimum(Y, H - 1 - Y)) / R; k = k * rd.ramp(e / 1.3) if view == 'room' or R < 160 else k * rd.ramp(e / .12); os.remove(S.render.filepath)
    os.makedirs(OUT, exist_ok=True); body[body[..., 3] == 0] = 0; Image.fromarray(body, 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=88, method=5, alpha_quality=92); sh = Image.fromarray((k * 255).astype(np.uint8)); z = np.zeros((H, W, 4), np.uint8); z[..., :3] = (24, 34, 38); z[..., 3] = np.asarray(sh); q = Image.fromarray(z, 'RGBA').resize((W // 2, H // 2), Image.LANCZOS); q.save(os.path.join(OUT, name + '-s.webp'), quality=70, method=5, alpha_quality=80)
    p = os.path.join(OUT, 'props.json'); j = json.load(open(p)) if os.path.exists(p) else {}; j[name] = dict(w=W, h=H, ox=round(-l * R, 1), oy=round(-t * R, 1), R=round(R / U, 5), view=view); json.dump(j, open(p, 'w'), indent=0); print(name, W, H, f'{time.time() - t0:.0f}s', os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB', flush=True)

for n in (list(JOBS) if A.names == ['all'] else A.names): shoot(n)
