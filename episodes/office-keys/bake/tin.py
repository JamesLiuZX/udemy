"""The caretaker: a clockwork toy of printed tin, built in Blender, taken apart and photographed piece by piece.

    python tin.py parts [samples 32]     every piece alone, in one coordinate system (1 unit = 100 px, the toy is ten units high)  ->  $BAKE_TMP/tin/<piece>-<moon|lamp>.npy
    python tin.py left [samples 32]      the heads once more, the letters on the cap the wrong way round: the film turns him over when he looks to the left, and then they are right
    python tin.py whole <yaw> <file>     the whole toy, to look at
What is printed on the tin is drawn here too (prints()): two colours and bone, and the plates don't quite meet.
"""
import sys, os, math, time
import numpy as np, bpy
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from paper import lin, _n, _ear, _obj, fresh, TMP, shoot
from outline import *
from outline import P
OUT = os.path.join(TMP, 'tin'); os.makedirs(OUT, exist_ok=True)
NAVY, BONE, TIN, ROSE, OCHRE = (38, 60, 90), (240, 232, 210), (186, 190, 186), (206, 142, 112), (198, 156, 84)

# ------------------------------------------------------------------ the prints
class Plate:
    """A sheet of tin on its way through the press. u: round the piece, 0..1, the front is .5; v: from the top down. All numbers in px of a w x h sheet."""
    def __init__(s, w, h, ground, seed=1): s.w, s.h, s.k = w, h, 2; s.im = Image.new('RGB', (w * 2, h * 2), ground); s.R = np.random.default_rng(seed); s.bare = Image.new('L', (w * 2, h * 2), 0)
    def ink(s, colour, draw, off=(0, 0)):
        m = Image.new('L', s.im.size, 0); d = ImageDraw.Draw(m); draw(Pen(d, s.k, off)); s.im.paste(colour, (0, 0), m); return s
    def wear(s, n=70, edges=(), size=5):
        """Scratches down to the metal, most of them at the edges."""
        d = ImageDraw.Draw(s.bare); R = s.R
        for _ in range(n): x, y = R.uniform(0, s.w), R.uniform(0, s.h); a = R.uniform(0, math.tau); l = R.exponential(size); d.line([(x * 2, y * 2), ((x + math.cos(a) * l) * 2, (y + math.sin(a) * l) * 2)], fill=int(R.uniform(90, 230)), width=int(R.integers(1, 3)))
        for y in edges:
            for _ in range(s.w // 9): x = R.uniform(0, s.w); r = R.exponential(2.0); d.ellipse([(x - r * 2.2) * 2, (y - r) * 2, (x + r * 2.2) * 2, (y + r) * 2], fill=int(R.uniform(120, 255)))
        return s
    def image(s, name):
        a = np.dstack([np.asarray(s.im.resize((s.w, s.h), Image.LANCZOS)), np.asarray(s.bare.resize((s.w, s.h), Image.LANCZOS))]).astype(np.float32) / 255; i = bpy.data.images.new(name, s.w, s.h, alpha=True); i.alpha_mode = 'CHANNEL_PACKED'; i.pixels.foreach_set(a[::-1].ravel()); i.pack(); return i
class Pen:
    def __init__(s, d, k, off): s.d, s.k, s.o = d, k, off
    def _p(s, pts): return [((x + s.o[0]) * s.k, (y + s.o[1]) * s.k) for x, y in pts]
    def shape(s, g):
        for p in polys(P(g)):
            s.d.polygon(s._p(p.exterior.coords), fill=255)
            for q in p.interiors: s.d.polygon(s._p(q.coords), fill=0)
    def line(s, pts, w): s.shape(line(pts, w, 1, 1))
    def dot(s, x, y, r, ry=None): s.shape(disc(x, y, r, ry, 40))

def prints(left=False):
    """left: the letters on the cap are printed the wrong way round, for the heads that the film turns over when he looks to the left."""
    out = {}; MIS = (2.2, -1.6)                                                     # the second colour sits a little to the right and too high
    # the coat: 1200 px round, 460 high. The front is at 600.
    p = Plate(1200, 460, NAVY, 3)
    def coat(q):
        for s in (-1, 1): q.line([(600 + s * 92, 40), (600 + s * 72, 250), (600 + s * 80, 452)], 5); q.shape(P(f'M{600 + s * 150},292 L{600 + s * 236},286 L{600 + s * 238},316 L{600 + s * 152},322 Z')); q.shape(P(f'M{600 + s * 14},4 L{600 + s * 74},4 L{600 + s * 88},60 L{600 + s * 20},44 Z'))
        q.shape(rect(0, 436, 1200, 9)); q.shape(rect(0, 0, 1200, 6))
    p.ink(BONE, coat, MIS); p.ink(NAVY, lambda q: [q.line([(600 + s * 158, 304), (600 + s * 230, 299)], 3) for s in (-1, 1)])
    p.ink(BONE, lambda q: [q.dot(600 + s * (52 - 4 * i * .4), 96 + i * 52, 13) for s in (-1, 1) for i in range(3)] + [q.dot(600 + s * 44, 330 + i * 52, 13) for s in (-1, 1) for i in range(2)], MIS); p.ink(NAVY, lambda q: [q.dot(600 + s * (52 - 4 * i * .4) + dx, 96 + i * 52 + dy, 2.4) for s in (-1, 1) for i in range(3) for dx in (-4, 4) for dy in (-4, 4)])
    p.ink(BONE, lambda q: [q.line([(600, 30), (603, 236)], 2.4), q.line([(600, 276), (602, 440)], 2.4)], MIS)
    p.ink(OCHRE, lambda q: q.shape(P('M690,118 L748,114 L750,160 L720,176 L692,164 Z')), MIS); p.ink(NAVY, lambda q: [q.line([(702, 156), (714, 126), (722, 156)], 5), q.line([(706, 146), (720, 146)], 4), q.line([(734, 125), (735, 157)], 5)])
    p.wear(150, (3, 456), 7); out['coat'] = p.image('coat')
    p = Plate(1200, 44, TIN, 4); p.ink((120, 126, 124), lambda q: [q.line([(0, 8), (1200, 8)], 2), q.line([(0, 36), (1200, 36)], 2)]); p.ink(NAVY, lambda q: q.shape(minus(rect(566, 6, 70, 32), rect(578, 13, 46, 18)))); out['belt'] = p.image('belt')
    # the head: 1000 px round, 300 high, the face at 500
    p = Plate(1000, 300, BONE, 5)
    p.ink(ROSE, lambda q: [q.dot(500 + s * 108, 198, 27, 25) for s in (-1, 1)], MIS)
    hair = join(P('M0,0 L1000,0 L1000,232 C940,240 800,236 742,214 L724,140 L716,70 L284,70 L276,140 L258,214 C200,236 60,240 0,232 Z'))
    p.ink(NAVY, lambda q: q.shape(hair))
    p.ink((250, 246, 234), lambda q: [q.dot(500 + s * 54, 146, 27, 24) for s in (-1, 1)], (0, 0))
    def face(q):
        for s in (-1, 1):
            q.line([(500 + s * 22, 138), (500 + s * 40, 122), (500 + s * 68, 122), (500 + s * 88, 138)], 6); q.dot(500 + s * 54 + 5, 147, 12, 14); q.line([(500 + s * 24, 104), (500 + s * 54, 92), (500 + s * 92, 104)], 10); q.line([(500 + s * 34, 168), (500 + s * 58, 174), (500 + s * 80, 166)], 2.6)
        q.shape(P('M500,206 C470,196 424,206 398,232 C430,232 470,242 500,226 C530,242 570,232 602,232 C576,206 530,196 500,206 Z')); q.line([(484, 258), (518, 257)], 5); q.line([(488, 272), (512, 272)], 2.4)
        for s in (-1, 1):
            q.line([(500 + s * 214, 128), (500 + s * 232, 142), (500 + s * 228, 170), (500 + s * 214, 182)], 5)
    p.ink(NAVY, face, MIS); p.ink((250, 246, 234), lambda q: [q.dot(500 + s * 54 + 9, 142, 3.8) for s in (-1, 1)]); p.wear(46, (298,), 5); out['head'] = p.image('head')
    p = Plate(1000, 120, NAVY, 6); p.ink(BONE, lambda q: [q.shape(rect(0, 78, 1000, 9)), q.shape(rect(0, 100, 1000, 5))], MIS); p.ink(OCHRE, lambda q: q.shape(P('M424,18 L576,16 L582,72 L500,114 L418,74 Z')), MIS); cx = (lambda x: 1000 - x) if left else (lambda x: x); p.ink(NAVY, lambda q: [q.line([(cx(448), 82), (cx(476), 30), (cx(504), 82)], 10), q.line([(cx(458), 64), (cx(494), 64)], 8), q.line([(cx(538), 30), (cx(539), 83)], 13)]); p.wear(60, (2, 118), 6); out['cap'] = p.image('cap')
    p = Plate(400, 330, BONE, 7); p.ink(NAVY, lambda q: [q.shape(rect(90, 0, 16, 330)), q.shape(rect(290, 0, 16, 330)), q.line([(200, 0), (202, 330)], 2)], MIS); p.wear(50, (328,), 6); out['leg'] = p.image('leg')
    p = Plate(600, 300, (24, 36, 48), 8); p.ink(BONE, lambda q: [q.line([(330 + i * 34, 60), (350 + i * 34, 130)], 5) for i in range(4)] + [q.shape(rect(0, 268, 600, 7))], MIS); p.wear(60, (296,), 6); out['shoe'] = p.image('shoe')
    p = Plate(200, 420, NAVY, 9); p.ink(BONE, lambda q: q.line([(100, 0), (102, 400)], 3), MIS); p.wear(40, (4, 416), 6); out['sleeve'] = p.image('sleeve')
    p = Plate(200, 420, NAVY, 10); p.ink(BONE, lambda q: [q.shape(rect(0, 150, 200, 9)), q.shape(rect(0, 186, 200, 300))], MIS); p.ink(OCHRE, lambda q: q.dot(100, 172, 9), MIS); p.ink(NAVY, lambda q: [q.line([(58 + i * 28, 300), (60 + i * 27, 338)], 3) for i in range(4)]); p.wear(40, (4,), 5); out['hand'] = p.image('hand')
    return out

# ------------------------------------------------------------------ tin
def tin_mat(img=None, color=TIN, rough=.28, name='tin', dents=.06, metal=1.0):
    """Tin, bare or printed. The alpha of the print says where the colour is gone."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links; bare = (*lin('#%02x%02x%02x' % color), 1); I = lambda *k: next(b.inputs[q] for q in k if q in b.inputs)
    n = _n(nt, 'ShaderNodeTexNoise', Scale=1.5, Detail=2.0); n2 = _n(nt, 'ShaderNodeTexNoise', Scale=9.0, Detail=3.0); bp = _n(nt, 'ShaderNodeBump', Strength=dents, Distance=.35); L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    rr = _n(nt, 'ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough * .75; rr.inputs['To Max'].default_value = rough * 1.45; L.new(n2.outputs[0], rr.inputs['Value']); L.new(rr.outputs[0], b.inputs['Roughness'])
    if img: t = _n(nt, 'ShaderNodeTexImage'); t.image = img; t.extension = 'EXTEND'; x = _n(nt, 'ShaderNodeMix', data_type='RGBA'); L.new(t.outputs['Alpha'], x.inputs[0]); L.new(t.outputs['Color'], x.inputs[6]); x.inputs[7].default_value = bare; L.new(x.outputs[2], b.inputs['Base Color']); mm = _n(nt, 'ShaderNodeMapRange'); mm.inputs['To Min'].default_value = .18; mm.inputs['To Max'].default_value = 1.0; L.new(t.outputs['Alpha'], mm.inputs['Value']); L.new(mm.outputs[0], b.inputs['Metallic']); I('Coat Weight', 'Clearcoat').default_value = .55; I('Coat Roughness', 'Clearcoat Roughness').default_value = .12
    else: b.inputs['Base Color'].default_value = bare; b.inputs['Metallic'].default_value = metal
    return m

def mesh(name, v, f, uv, m, smooth=True, sharp=35):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], [tuple(q) for q in f]); me.update()
    if uv is not None:
        l = me.uv_layers.new(name='uv'); k = 0
        for p in me.polygons:
            for j, li in enumerate(p.loop_indices): l.data[li].uv = uv[p.index][j]
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.set_sharp_from_angle(angle=math.radians(sharp))
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); o['part'] = name; return o

def lathe(prof, m, name, sx=1, sy=1, n=72, at=(0, 0, 0), turn=0, flat=0):
    """A turned piece. prof: (radius, height) from the top down. The print runs round it, its middle looks along +x. flat: how much a side is pressed flat."""
    ds = np.r_[0, np.cumsum([math.dist(a, b) for a, b in zip(prof[:-1], prof[1:])])]; ds = ds / ds[-1]; V, F, U = [], [], []
    for r, z in prof:
        for i in range(n): a = math.tau * i / n + math.pi + math.radians(turn); c, s = math.cos(a), math.sin(a); q = 1 - flat * (1 - abs(c)) if flat else 1; V.append((at[0] + r * c * sx, at[1] + r * s * sy * q, at[2] + z))
    for j in range(len(prof) - 1):
        for i in range(n): i2 = (i + 1) % n; F.append((j * n + i, (j + 1) * n + i, (j + 1) * n + i2, j * n + i2)); u0, u1 = i / n, (i + 1) / n; U.append([(u0, 1 - ds[j]), (u0, 1 - ds[j + 1]), (u1, 1 - ds[j + 1]), (u1, 1 - ds[j])])
    return mesh(name, V, F, U, m)

def plate(g, m, name, t=.12, dome=.10, at=(0, 0, 0), step=.16, box=None):
    """Pressed from flat tin: an outline (units, y up) with a rounded rim, standing in the x-z plane, t thick. Its front looks at the camera (-y)."""
    import shapely
    from paper import _tri
    g = P(g); V, F, U = [], [], []; x0, y0, x1, y1 = box or g.bounds; z = min(1.0, math.sqrt(g.area) / 1.1); rim = [(a * z, b) for a, b in ((0, 0), (.05, .035), (.12, .062), (.24, .085), (.42, .10))]; shells = [g.buffer(-a, join_style=1) for a, _ in rim]
    uvf = lambda x, y: ((x - x0) / (x1 - x0), (y - y0) / (y1 - y0))
    for side in (-1, 1):
        for a, b, (d0, h0), (d1, h1) in zip(shells[:-1], shells[1:], rim[:-1], rim[1:]):
            r = a.difference(b)
            if r.is_empty: continue
            v, f = _tri(r, .12); n = len(V); w = 1 - np.clip(shapely.distance(shapely.points(v), a.boundary) / max(d1 - d0, 1e-6), 0, 1)
            for (x, y), q in zip(v, w): V.append((at[0] + x, at[1] + side * (t / 2 + dome * (h0 * q + h1 * (1 - q)) / .10), at[2] + y))
            for p in f: p = p[::-1] if side < 0 else p; F.append(tuple(int(i) + n for i in p)); U.append([uvf(*v[i]) for i in p])
        if not shells[-1].is_empty:
            v, f = _tri(shells[-1], .3); n = len(V)
            for x, y in v: V.append((at[0] + x, at[1] + side * (t / 2 + dome), at[2] + y))
            for p in f: p = p[::-1] if side < 0 else p; F.append(tuple(int(i) + n for i in p)); U.append([uvf(*v[i]) for i in p])
    for p in polys(g):
        for c in [p.exterior, *p.interiors]:
            q = np.array(c.coords)
            for a, b in zip(q[:-1], q[1:]): n = len(V); V += [(at[0] + a[0], at[1] - t / 2, at[2] + a[1]), (at[0] + b[0], at[1] - t / 2, at[2] + b[1]), (at[0] + b[0], at[1] + t / 2, at[2] + b[1]), (at[0] + a[0], at[1] + t / 2, at[2] + a[1])]; F.append((n, n + 1, n + 2, n + 3)); U.append([uvf(*a), uvf(*b), uvf(*b), uvf(*a)])
    return mesh(name, V, F, U, m, sharp=50)

def rivet(at, m, name, r=.13): return lathe([(0, .09), (r * .5, .08), (r * .85, .045), (r, 0)], m, name, at=(0, 0, 0)) if at is None else _riv(at, m, name, r)
def _riv(at, m, name, r):
    o = lathe([(0.001, .09), (r * .5, .082), (r * .85, .05), (r, 0)], m, name, n=24); o.rotation_euler = (math.radians(90), 0, 0); o.location = at; return o

# ------------------------------------------------------------------ the toy. x: where he looks, z: up, his right hand is nearest to us. Feet at z = 0.
DROP = .62                                                                       # everything above the hip was drawn this much higher
HIP, SHOULDER, ELBOW, NECK, BACK = 2.95 - DROP, 6.55 - DROP, 1.42, 7.28 - DROP, (-1.02, 5.35 - DROP)
def toy(M, pr):
    """-> {piece: [objects]}"""
    T = {}; t = {k: tin_mat(i, rough=.24, name='print-' + k) for k, i in pr.items()}; bare, dark, brass = M['bare'], M['dark'], M['brass']
    T['body'] = [lathe([(.36, 7.36), (.62, 7.30), (.90, 7.08), (1.06, 6.7), (1.10, 6.1), (1.05, 5.4), (1.03, 4.98), (1.10, 4.5), (1.24, 3.7), (1.38, 2.92), (1.40, 2.80)], t['coat'], 'body-coat', 1.0, .84), lathe([(1.40, 2.80), (1.20, 2.86), (.3, 3.0)], dark, 'body-under', 1.0, .84), lathe([(1.075, 5.16), (1.10, 5.13), (1.10, 4.87), (1.075, 4.84)], t['belt'], 'body-belt', 1.0, .84), lathe([(.54, 7.62), (.60, 7.60), (.62, 7.30), (.56, 7.26)], t['belt'], 'body-collar', 1.0, .88)]
    for s in (-1, 1):                                                              # the seam: tabs bent over at the sides
        for z in (3.3, 4.2, 5.8, 6.5): T['body'].append(plate(rect(-.09, -.13, .18, .26), bare, f'body-tab{s}{z}', .03, .02, at=(0, 0, 0))); o = T['body'][-1]; o.location = (0.02, -s * (.84 * np.interp(z, [2.8, 3.7, 4.5, 5.0, 6.1, 6.7], [1.40, 1.24, 1.10, 1.03, 1.10, 1.06]) + .01), z)
    T['head'] = [lathe([(.05, 9.36), (.5, 9.34), (.74, 9.22), (.80, 8.9), (.80, 8.3), (.78, 7.95), (.70, 7.72), (.5, 7.60), (.3, 7.56)], t['head'], 'head-skull', 1.0, .92), lathe([(.001, .20), (.10, .18), (.17, .09), (.19, 0)], t['nose'] if 'nose' in t else M['bone'], 'head-nose', n=24)]
    n = T['head'][-1]; n.rotation_euler = (0, math.radians(90), 0); n.location = (.785, 0, 8.40); n.scale = (1.5, .9, 1)
    for s in (-1, 1): e = plate(disc(0, 0, .17, .24, 20), M['bone'], f'head-ear{s}', .06, .06); e.location = (-.04, s * .75, 8.42); T['head'].append(e)
    T['head'] += [lathe([(.001, 10.12), (.5, 10.12), (1.0, 10.0), (1.04, 9.92), (.92, 9.68), (.85, 9.36), (.855, 9.22)], t['cap'], 'head-cap', 1.0, .93)]
    v = P('M0.30,-0.82 C0.95,-0.80 1.50,-0.52 1.56,0 C1.50,0.52 0.95,0.80 0.30,0.82 C0.62,0.55 0.74,0.30 0.75,0 C0.74,-0.30 0.62,-0.55 0.30,-0.82 Z', .06); q = plate(v, dark, 'head-visor', .05, .03); q.rotation_euler = (math.radians(-90), math.radians(9), 0); q.location = (0.04, 0, 9.44); T['head'].append(q)
    for o in T['body']: o.location.z -= DROP
    K = 1.10
    for o in T['head']: o.location = (o.location.x * K, o.location.y * K, (o.location.z - 7.56) * K + 7.52 - DROP) if o.location.length > 0 else (0, 0, -7.56 * K + 7.52 - DROP); o.scale = [q * K for q in o.scale]
    leg = [(.40, .2), (.42, 0), (.44, -.7), (.41, -1.3), (.39, -1.85), (.37, -1.9)]
    for s, k in ((-1, 'legF'), (1, 'legB')):
        y = s * .50; T[k] = [lathe(leg, t['leg'], k + '-tube', 1.0, .92, n=40, at=(0, y, HIP))]; sole = P('M-0.64,-0.42 C-0.76,0 -0.64,0.42 -0.36,0.46 L0.42,0.50 C1.20,0.56 1.54,0.30 1.54,0 C1.54,-0.30 1.20,-0.56 0.42,-0.50 L-0.36,-0.44 Z', .06)
        T[k] += [shoe(t['shoe'], k + '-shoe', (0, y, 0)), flat_sole(sole, dark, k + '-sole', (0, y, 0))]
    up = P('M-0.30,0.18 C-0.30,0.42 0.30,0.42 0.30,0.18 L0.27,-1.42 C0.27,-1.66 -0.27,-1.66 -0.27,-1.42 Z', .05); lo = P('M-0.26,0.10 C-0.26,0.32 0.26,0.32 0.26,0.10 L0.30,-0.96 L0.33,-1.24 C0.46,-1.46 0.44,-1.86 0.20,-1.98 L0.10,-1.74 C0.20,-1.62 0.16,-1.44 0.02,-1.44 C-0.10,-1.44 -0.14,-1.62 -0.05,-1.76 L-0.16,-1.98 C-0.40,-1.88 -0.42,-1.46 -0.30,-1.24 L-0.28,-0.96 Z', .04)
    for s, k in ((-1, 'F'), (1, 'B')):
        y = s * 1.06; T['up' + k] = [plate(up, t['sleeve'], f'up{k}-a', .12, .10, at=(0, y, SHOULDER)), _riv((0, y - .16, SHOULDER), brass, f'up{k}-r', .15)]
        T['lo' + k] = [plate(lo, t['hand'], f'lo{k}-a', .10, .08, at=(0, y - .10 * (1 if s < 0 else -1) * 1.6, SHOULDER - ELBOW)), _riv((0, y - .10 * (1 if s < 0 else -1) * 1.6 - .13, SHOULDER - ELBOW), brass, f'lo{k}-r', .12)]
    # the key in his back: a tube, and two wings with holes
    wing = minus(join(disc(0, .74, .60, .56, 36), disc(0, -.74, .60, .56, 36), rect(-.22, -.5, .44, 1.0)), disc(0, .78, .27, .25, 24), disc(0, -.78, .27, .25, 24)); w = plate(wing, bare, 'key-wing', .10, .06); w.rotation_euler = (0, 0, math.radians(90)); w.location = (-1.02, 0, 0); st = lathe([(.15, 1.0), (.17, .98), (.17, 0), (.15, 0)], bare, 'key-stem', n=24); st.rotation_euler = (0, math.radians(-90), 0); T['key'] = [w, st]
    e = bpy.data.objects.new('key-hub', None); bpy.context.scene.collection.objects.link(e); e.location = (BACK[0], 0, BACK[1])
    for o in T['key']: o.parent = e
    T['_hub'] = [e]; return T

def shoe(m, name, at):
    """A pressed shell: a long toe, a heel, a flat rim."""
    n, k = 48, 9; V, F, U = [], [], []
    for j in range(k):
        a = j / (k - 1) * math.pi / 2; h, s = math.sin(a), math.cos(a) ** .62
        for i in range(n):
            b = math.tau * i / n; x, y = math.cos(b), math.sin(b); L = 1.52 if x > 0 else .66; toe = 1 - .52 * max(0, x) ** 1.4; z = .14 + h * (.80 * toe + .06); sx = s * (1 - .15 * h) + (.0 if x > 0 else 0); V.append((at[0] + x * L * sx - .02, at[1] + y * .47 * s * (1.1 if x > 0 else .95), at[2] + z))
    for j in range(k - 1):
        for i in range(n): i2 = (i + 1) % n; F.append((j * n + i, j * n + i2, (j + 1) * n + i2, (j + 1) * n + i)); f = lambda q: ((V[q][0] - at[0] + .64) / 2.0, (V[q][2] - at[2]) / 1.0); U.append([f(q) for q in F[-1]])
    return mesh(name, V, F, U, m, sharp=60)
def flat_sole(g, m, name, at): o = plate(g, m, name, .12, .02); o.rotation_euler = (math.radians(90), 0, 0); o.location = (at[0], at[1], at[2] + .08); return o

# ------------------------------------------------------------------ light and camera
def studio(yaw=35, up=6, W_=900, H_=1200, span=12.0):
    """The camera looks at him from the front right; the toy stands still, the camera walks round it. px = 100 * units."""
    S = bpy.context.scene; c = bpy.data.cameras.new('cam'); c.type = 'ORTHO'; c.ortho_scale = max(W_, H_) / 100; o = bpy.data.objects.new('cam', c); S.collection.objects.link(o); S.camera = o; a, b = math.radians(-90 - (-yaw) - 0), math.radians(up); d = Vector((math.cos(math.radians(yaw - 90)) * math.cos(b), math.sin(math.radians(yaw - 90)) * math.cos(b), math.sin(b))); tgt = Vector((0, 0, 5.2)); o.location = tgt + d * 40; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); right = Vector((-d.y, d.x, 0)).normalized(); upv = d.cross(right)
    def card(dist, side, high, size, power, col, group, sy=None):
        l = bpy.data.lights.new(group, 'AREA'); l.energy = power; l.size = size; l.shape = 'RECTANGLE'; l.size_y = sy or size; l.color = lin(col); q = bpy.data.objects.new(group, l); q.location = tgt + d * dist + right * side + Vector((0, 0, high)); q.rotation_euler = (q.location - tgt).to_track_quat('Z', 'Y').to_euler(); S.collection.objects.link(q); q['group'] = group
    card(14, -13, 10, 6, 2300, '#c4e2e6', 'moon', 9); card(-9, -12, 4, 3, 1300, '#a9d8e2', 'moon', 12); card(10, 16, -2, 12, 260, '#4f97a6', 'moon')
    card(7, 7, 14, 5, 1900, '#ffe8c8', 'lamp'); card(-10, 9, 8, 4, 1500, '#ffd59a', 'lamp', 12); card(12, -12, -3, 10, 420, '#ffcf95', 'lamp'); card(-8, -14, 3, 7, 900, '#ffd59a', 'lamp', 13); card(9, -9, 9, 6, 500, '#ffe0b4', 'lamp', 6)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); ou = _n(nt, 'ShaderNodeOutputWorld'); bg = _n(nt, 'ShaderNodeBackground', Strength=.05); g = _n(nt, 'ShaderNodeTexGradient'); bg.inputs[0].default_value = (.25, .45, .5, 1); nt.links.new(bg.outputs[0], ou.inputs[0])
    def px(p): r = Vector(p) - tgt; return (W_ / 2 + r.dot(right) * 100, H_ / 2 - r.dot(upv) * 100)
    return px

def mats(): return dict(bare=tin_mat(None, TIN, .26, 'bare', .05), dark=tin_mat(None, (38, 52, 62), .34, 'dark', .04, .8), brass=tin_mat(None, (198, 160, 92), .24, 'brass', .04), bone=tin_mat(None, BONE, .3, 'bone', .03, .1), steel=tin_mat(None, (150, 160, 162), .32, 'steel', .08), iron=tin_mat(None, (92, 104, 108), .42, 'iron', .12))

def setup(samples, W_=900, H_=1200, scale=1.0):
    from paper import ready
    S = ready(samples, scale, 4, bounces=5, clear=True, size=(W_, H_)); S.cycles.glossy_bounces = 5; return S

SETS = dict(side=(44, dict(a=0, front=36, away=-34)), front=(80, dict(a=0, left=-30, right=24)), back=(-58, dict(a=0, over=-44)))
def boxed(px, obs, pad=14, W_=900, H_=1200):
    p = np.array([px(o.matrix_world @ v.co) for o in obs for v in o.data.vertices]); x0, y0 = np.floor(p.min(0)) - pad; x1, y1 = np.ceil(p.max(0)) + pad; return [int(max(0, x0)), int(max(0, y0)), int(min(W_, x1)), int(min(H_, y1))]

def parts(samples, sets=SETS, left=False):
    """left: only the heads, with the letters the wrong way round  ->  $BAKE_TMP/tin/left-<set>-<head>-<light>.npy"""
    import json; J = {}
    for sn, (yaw, turns) in sets.items():
        fresh(); T = toy(mats(), prints(left)); px = studio(yaw); S = setup(samples); bpy.context.view_layer.update(); every = [o for k, v in T.items() if k != '_hub' for o in v]
        jobs = [(k, T[k], ()) for k in ('body', 'legF', 'legB', 'upF', 'loF', 'upB', 'loB')] + [('head-' + n, T['head'], ('turn', a)) for n, a in turns.items()] + [(f'key{i}', T['key'], ('wind', i * 30)) for i in range(6)]
        if left: jobs = [j for j in jobs if j[0].startswith('head-')]
        J[sn] = dict(yaw=yaw, feet=px((0, 0, 0)), neck=px((0, 0, NECK)), hub=px((BACK[0], 0, BACK[1])), hub2=px((BACK[0] - 1.02, 0, BACK[1])), sprites={})
        for s_, k in ((-1, 'F'), (1, 'B')): J[sn]['hip' + k] = px((0, s_ * .5, HIP)); J[sn]['shoulder' + k] = px((0, s_ * 1.06, SHOULDER)); J[sn]['elbow' + k] = px((0, s_ * (1.06 + .16), SHOULDER - ELBOW)); J[sn]['hand' + k] = px((0, s_ * 1.22, SHOULDER - ELBOW - 1.62)); J[sn]['foot' + k] = px((.3, s_ * .5, 0))
        base = {o.name: (o.matrix_world.copy()) for o in T['head']}
        for name, obs, act in jobs:
            for o in every: o.hide_render = o not in obs; o.visible_camera = True
            if name == 'body':
                for o in T['head']: o.hide_render = False; o.visible_camera = False
            if name.startswith('leg'):
                for o in T['body']: o.hide_render = False; o.visible_camera = False
            if act and act[0] == 'turn': R = Matrix.Rotation(math.radians(-act[1]), 4, 'Z'); [setattr(o, 'matrix_world', R @ base[o.name]) for o in obs]
            if act and act[0] == 'wind': T['_hub'][0].rotation_euler = (math.radians(act[1]), 0, 0)
            bpy.context.view_layer.update(); b = boxed(px, obs); S.render.use_border = S.render.use_crop_to_border = True; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = b[0] / 900, b[2] / 900, 1 - b[3] / 1200, 1 - b[1] / 1200
            for g in ('moon', 'lamp'):
                f = os.path.join(TMP, f'p-{os.getpid()}.exr'); S.render.filepath = f
                for o in S.objects:
                    if o.type == 'LIGHT': o.hide_render = o.get('group') != g
                sys.stdout.flush(); fd = os.dup(1); nul = os.open(os.devnull, os.O_WRONLY); os.dup2(nul, 1)
                try: bpy.ops.render.render(write_still=True)
                finally: os.dup2(fd, 1); os.close(nul); os.close(fd)
                im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(f); np.save(f'{OUT}/{"left-" if left else ""}{sn}-{name}-{g}.npy', a.reshape(h, w, 4)[::-1].astype(np.float16))
            J[sn]['sprites'][name] = [b[0], b[1], w, h]; print(sn, name, w, h, flush=True)
        json.dump(J, open(f'{OUT}/parts-{"left-" if left else ""}{sn}.json', 'w'))

if __name__ == '__main__':
    if sys.argv[1] == 'left': parts(int(sys.argv[2]) if len(sys.argv) > 2 else 24, {k: SETS[k] for k in ('side', 'front')}, True); sys.exit()
    if sys.argv[1] == 'parts': parts(int(sys.argv[2]) if len(sys.argv) > 2 else 24, {k: v for k, v in SETS.items() if len(sys.argv) < 4 or k in sys.argv[3].split(',')}); sys.exit()
    fresh(); M = mats(); T = toy(M, prints())
    if sys.argv[1] == 'whole':
        px = studio(float(sys.argv[2])); setup(int(sys.argv[4]) if len(sys.argv) > 4 else 24, scale=float(sys.argv[5]) if len(sys.argv) > 5 else .6)
        a = shoot('w', None, ['moon']); b = shoot('w', None, ['lamp']); from grade import curve
        f = lambda im, g: (curve(im[..., :3] * g + (1 - im[..., 3:]) * np.array([.05, .16, .19])) * 255).astype(np.uint8); Image.fromarray(np.concatenate([f(a, 2.6), f(a * .3 + b, 2.6)], 1)).save(sys.argv[3])
