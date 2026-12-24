"""The Earth as an orange on a skewer, stuck into half a potato, beside a lamp. For the film episodes/learn-with-ai.

    $BPY studio/blender/orange.py --draft                     one small frame of everything, to look at
    $BPY studio/blender/orange.py june december day orbit     the turning sheets
    $BPY studio/blender/orange.py stills                      stands, lamps, torch, the whole orange, the hero

The camera is flat (orthographic), EL degrees above the table, and looks along +y: x is right, z is up. So a scene can work out where any place on
the orange stands in the picture, with the numbers in orange.json:
    p on the unit ball, turned by the frame's spin and leaned by `lean` to the right:  X = cx + R * p.x,  Y = cy - R * (p.y * sin(el) + p.z * cos(el))
    it is on the near side when  -p.y * cos(el) + p.z * sin(el) > 0,  and in the light when  p . light > 0
Frame 0 has London (blue pin) facing us. It turns to the right, as the Earth does. The axis always leans to the right: in June the lamp stands on the right.
"""
import sys, os, json, math, time, argparse
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from PIL import Image
import kit
from kit import *
import render as rd

EL, LEAN, LAT = 18.0, 23.44, dict(london=51.5, sydney=-33.87)
LON = dict(london=-90.0, sydney=-90.0 + 151.2 + .1)     # frame 0: London faces us
C = Vector((0, 0, 2.25)); DOWN, UP = 2.2, 1.62
OUT = os.path.normpath(os.path.join(HERE, '../../episodes/learn-with-ai/assets/orange'))


def peel():
    m = bpy.data.materials.new('peel'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs; L = nt.links; n = kit._node; co = n(nt, 'ShaderNodeTexCoord')
    big = n(nt, 'ShaderNodeTexNoise', Scale=1.7, Detail=3, Roughness=.55); L.new(co.outputs['Object'], big.inputs['Vector']); mr = n(nt, 'ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .32; mr.inputs['From Max'].default_value = .68; L.new(big.outputs[0], mr.inputs['Value'])
    mx = n(nt, 'ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*lin('#F27A10'), 1); mx.inputs[7].default_value = (*lin('#FA9A22'), 1); L.new(mr.outputs[0], mx.inputs[0])
    vo = n(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'F1'; vo.inputs['Scale'].default_value = 21; vo.inputs['Randomness'].default_value = .85; L.new(co.outputs['Object'], vo.inputs['Vector'])
    pit = n(nt, 'ShaderNodeMapRange'); pit.inputs['From Min'].default_value = .05; pit.inputs['From Max'].default_value = .42; pit.interpolation_type = 'SMOOTHSTEP'; L.new(vo.outputs['Distance'], pit.inputs['Value'])
    dk = n(nt, 'ShaderNodeMix'); dk.data_type = 'RGBA'; dk.blend_type = 'MULTIPLY'; dk.inputs[0].default_value = .30; L.new(mx.outputs[2], dk.inputs[6]); g = n(nt, 'ShaderNodeCombineColor'); [L.new(pit.outputs[0], g.inputs[k]) for k in range(3)]; L.new(g.outputs[0], dk.inputs[7]); L.new(dk.outputs[2], I['Base Color'])
    wave = n(nt, 'ShaderNodeBump', Strength=.35, Distance=.05); sl = n(nt, 'ShaderNodeTexNoise', Scale=2.6, Detail=1); L.new(co.outputs['Object'], sl.inputs['Vector']); L.new(sl.outputs[0], wave.inputs['Height'])
    bp = n(nt, 'ShaderNodeBump', Strength=.55, Distance=.022); L.new(pit.outputs[0], bp.inputs['Height']); L.new(wave.outputs[0], bp.inputs['Normal']); L.new(bp.outputs[0], I['Normal'])
    I['Roughness'].default_value = .40; I['Specular IOR Level'].default_value = .46; I['Coat Weight'].default_value = .16; I['Coat Roughness'].default_value = .28; I['Subsurface Weight'].default_value = .14; I['Subsurface Radius'].default_value = (1, .42, .12); I['Subsurface Scale'].default_value = .07; return m


def place(lat, lon, r=1.0): a, o = rad(lat), rad(lon); return Vector((math.cos(a) * math.cos(o), math.cos(a) * math.sin(o), math.sin(a) * .97)) * r


def turning(pins=True, line=True):
    """What spins: the orange, its button, the pen line of the equator and the two pins. Axis = z, centre = origin."""
    o = [ball(1, (0, 0, 0), peel(), 160, (1, 1, .97))]
    leaf = mat('#6F7B36', 'soft', .8); o.append(lathe([(0, .955), (.115, .962), (.10, .992), (.045, 1.0), (0, 1.0)], leaf, .006, mod=lambda a, z: 1 + .30 * math.cos(5 * a), seg=120)); o.append(lathe([(0, -.985), (.055, -.975), (.05, -.955), (0, -.955)][::-1], mat('#A9671C', 'soft', .7), .004))
    if line: o += flat([tube([place(.9 * math.sin(3 * t) + .5 * math.sin(7 * t + 1), math.degrees(t), 1.0005) for t in np.linspace(0, TAU, 160)[:-1]], .0095, mat('#1E3C8C', 'soft', .85), closed=True, curve=False, res=3, caps=False)])
    if pins:
        for k, c in (('london', '#1F56C8'), ('sydney', '#F7F7F4')):
            p, q = place(LAT[k], LON[k], .92), place(LAT[k], LON[k], 1.15); o += flat([tube([tuple(p), tuple(q)], .014, mat('steel'), curve=False, res=4, caps=False)]); o.append(ball(.088, tuple(place(LAT[k], LON[k], 1.20)), mat(c, 'gloss'), 48))
    return flat(o)


def skewer(lo, hi, tip=False):
    w = mat('#DDBB86', 'plaster', 1.0, grain=.03); o = lathe([(0, lo), (.034, lo), (.034, hi - (.20 if tip else 0)), (.004 if tip else .034, hi), (0, hi)], w, seg=28, sharp=60, name='skewer'); return [o]


def leaned(objs, spin=0.0):
    for q in flat(objs): q.matrix_world = Matrix.Translation(C) @ Matrix.Rotation(rad(LEAN), 4, 'Y') @ Matrix.Rotation(rad(spin), 4, 'Z') @ q.matrix_world
    return objs


def potato():
    foot = C - Vector((math.sin(rad(LEAN)), 0, math.cos(rad(LEAN)))) * DOWN; r = np.random.RandomState(5); lumps = [(r.uniform(-1, 1, 3) * np.array([.9, .7, .4]), r.uniform(.12, .22)) for _ in range(9)]
    def f(p):
        q = p - np.array([foot.x + .06, 0, 0]); d = sd.egg(q, (0, 0, .02), (1.02, .84, .60))
        for c, s in lumps: d = d - .030 * np.exp(-((q - c) ** 2).sum(1) / (2 * s * s))
        for c in ((-.45, -.55, .30), (.30, -.66, .22), (.55, -.25, .42), (-.10, -.40, .52)): d = d + .032 * np.exp(-((q - np.array(c)) ** 2).sum(1) / (2 * .05 ** 2))
        return smax(d, .004 - p[:, 2], .05)
    m = bpy.data.materials.new('potato'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links; n = kit._node; co = n(nt, 'ShaderNodeTexCoord'); a = n(nt, 'ShaderNodeTexNoise', Scale=5.5, Detail=6, Roughness=.7); L.new(co.outputs['Object'], a.inputs['Vector']); rp = n(nt, 'ShaderNodeValToRGB'); L.new(a.outputs[0], rp.inputs[0]); e = rp.color_ramp.elements; e[0].position, e[0].color = .30, (*lin('#8E6637'), 1); e[1].position, e[1].color = .66, (*lin('#C99F63'), 1); L.new(rp.outputs[0], b.inputs['Base Color'])
    f2 = n(nt, 'ShaderNodeTexNoise', Scale=38, Detail=3, Roughness=.6); L.new(co.outputs['Object'], f2.inputs['Vector']); bp = n(nt, 'ShaderNodeBump', Strength=.35, Distance=.014); L.new(f2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = .78; b.inputs['Specular IOR Level'].default_value = .25
    return [blob(f, (foot.x - 1.15, -1.0, -.05), (foot.x + 1.25, 1.0, .75), m, 130)]


def lamp(on):
    """A bare bulb on a small turned foot. The middle of the bulb is as high as the middle of the orange."""
    z = C.z; W, B, K = mat('#EFE9DC', 'gloss'), mat('brass'), mat('ink', 'soft'); o = [lathe([(0, 0), (.62, 0), (.66, .06), (.60, .16), (.20, .24), (.13, .34), (.11, z - 1.12), (.20, z - 1.02), (.24, z - .98), (0, z - .98)], W, [0, .02, .04, .06, .08, .05, .02, .03, .02, 0], seg=120)]
    o += [lathe([(0, 0), (.215, 0), (.225, .05), (.215, .34), (0, .34)], B, [0, .01, .02, .02, 0], (0, 0, z - .98)), lathe([(0, 0), (.24, 0), (.24, .05), (0, .05)], K, .015, (0, 0, z - .70))]
    prof = [(.155, -.66), (.17, -.56), (.24, -.44), (.40, -.24), (.495, -.02), (.50, .12), (.44, .30), (.30, .44), (.13, .505), (0, .515)]; pr = [(r, zz) for r, _, zz in spline([(a, 0, b) for a, b in prof], 6)]; pr[-1] = (0, .515)
    if on: g = bpy.data.materials.new('lit'); g.use_nodes = True; nt = g.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (1, .9, .72, 1); b.inputs['Emission Color'].default_value = (1, .80, .46, 1); b.inputs['Emission Strength'].default_value = 5.0; lw = kit._node(nt, 'ShaderNodeLayerWeight', Blend=.35); mr = kit._node(nt, 'ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 6.5; mr.inputs['To Max'].default_value = 2.2; nt.links.new(lw.outputs['Facing'], mr.inputs['Value']); nt.links.new(mr.outputs[0], b.inputs['Emission Strength'])
    else: g = mat('#FBFAF6', 'gloss', 1.0, sss=.2)
    o.append(lathe(pr, g, seg=120, sharp=180, at=(0, 0, z))); return o


def torch():
    """Points down: the glass is at z = 0, the body goes up. Seen level, so that a scene can turn it freely."""
    R, K, S = mat('red', 'gloss'), mat('ink', 'rubber'), mat('steel'); o = [lathe([(0, .02), (.50, .02), (.56, .0), (.60, .03), (.60, .30), (.54, .42), (.37, .72), (.35, .80), (0, .80)], S, [0, .01, .02, .02, .05, .05, .04, .02, 0], seg=140), lathe([(0, .80), (.36, .80), (.36, 2.55), (.33, 2.62), (0, 2.62)], R, [0, .02, .05, .04, 0], seg=140)]
    o += [lathe([(.355, zz), (.385, zz + .02), (.385, zz + .07), (.355, zz + .09)], K, .01, seg=120) for zz in (1.55, 1.70, 1.85, 2.0, 2.15)]; o.append(box(.15, .10, .34, (0, -.36, 1.02), .04, K)); return flat(o)


# ------------------------------------------------------------------ camera, light, pictures
def scene(centre, w, h, R, samples, el=EL):
    """w, h in units, R = pixels to a unit. centre: the point in the middle of the frame."""
    S = bpy.context.scene; e = rad(el); d = Vector((0, -math.cos(e), math.sin(e))); cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h); cam.sensor_fit = 'AUTO'; o = bpy.data.objects.new('cam', cam); o.location = Vector(centre) + d * 30; o.rotation_euler = (0, 0, 0) if el > 89.9 else d.to_track_quat('Z', 'Y').to_euler(); cam.clip_end = 100; S.collection.objects.link(o); S.camera = o
    S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.adaptive_min_samples = 8; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = round(w * R), round(h * R), 100; S.render.film_transparent = True; S.render.threads_mode = 'FIXED'; S.render.threads = THREADS; S.render.use_persistent_data = True; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = os.path.join(kit.BUILD, f'_orange_{os.getpid()}.exr'); return o


def world(rgb, strength):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); o = kit._node(nt, 'ShaderNodeOutputWorld'); b = kit._node(nt, 'ShaderNodeBackground', Strength=strength); b.inputs[0].default_value = (*rgb, 1); nt.links.new(b.outputs[0], o.inputs[0])


def bulb_light(direction, power=5.2):
    """Light of a bulb a long way off, so that the line between day and night runs through the middle. Returns the lamp so that it can be moved round."""
    l = bpy.data.lights.new('bulb', 'SUN'); l.energy = power; l.angle = rad(7); l.color = (1, .80, .54); o = bpy.data.objects.new('bulb', l); bpy.context.scene.collection.objects.link(o); aim(o, direction); return o


def aim(o, d): o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler()


def daylight():
    kit.AZ, kit.EL = 0, EL; K = kit.LIGHT; g = Vector((0, 0, 1.9)); kit._area('key', kit.side(-52, 50), 4.6, 3.4, K['key'], K['warm'], g, 1.7); kit._area('rim', kit.side(130, 32), 5, 2.4, K['rim'] * .8, K['rimc'], g, 1.7, size_y=3.6); w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; kit._sky(w.node_tree, K['sky'] * 1.05)


def dusk(direction): world((.30, .42, .80), .22); return bulb_light(direction)


def ground():
    """An unseen cloth below: it throws a little light back up."""
    q = mesh([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [(0, 1, 2, 3)], mat('#D5DFF0', 'paper'), name='floor'); q['floor'] = 1; q.visible_camera = False; return q


def picture(exposure=1.14, contrast=.12):
    a = rd.shot(bpy.context.scene.render.filepath); al = np.clip(a[..., 3], 0, 1); al = np.where(al > .985, 1, np.where(al < .015, 0, al)); a[..., 3] = al; return rd.grade(a, None, None, exposure, contrast)


def sheet_of(name, frames, cols, meta):
    h, w = frames[0].shape[:2]; rows = -(-len(frames) // cols); im = np.zeros((rows * h, cols * w, 4), np.uint8)
    for i, f in enumerate(frames): y, x = i // cols * h, i % cols * w; im[y:y + h, x:x + w] = f
    write(name, im); note(name, dict(src=name + '.webp', n=len(frames), cols=cols, rows=rows, fw=w, fh=h, **meta))


def write(name, im, q=88): os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, name + '.webp'); im = im.copy(); im[im[..., 3] == 0] = 0; Image.fromarray(im, 'RGBA').save(p, quality=q, method=4, alpha_quality=95); print(name, im.shape[1], im.shape[0], os.path.getsize(p) // 1024, 'KB', flush=True)


def note(name, d):
    p = os.path.join(OUT, 'orange.json'); j = json.load(open(p)) if os.path.exists(p) else dict(el=EL, lean=LEAN, places={k: [LAT[k], LON[k]] for k in LAT}); j[name] = d; json.dump(j, open(p, 'w'), indent=1)


BALL = dict(w=2.62, h=3.0, dy=.22)          # the frame of the turning orange: its middle sits dy units below the middle of the frame


def turntable(name, light, R, n, samples):
    kit.fresh(); T = turning(); K = skewer(-1.02, UP, True); leaned(K); base = [q.matrix_world.copy() for q in T]; ground(); e = rad(EL)
    daylight() if light is None else dusk(light)
    scene(C + Vector((0, math.sin(e), math.cos(e))) * BALL['dy'], BALL['w'], BALL['h'], R, samples); fr = []; t = time.time()
    for i in range(n):
        M = Matrix.Translation(C) @ Matrix.Rotation(rad(LEAN), 4, 'Y') @ Matrix.Rotation(rad(360 * i / n), 4, 'Z')
        for q, b in zip(T, base): q.matrix_world = M @ b
        fr.append(picture()); print(name, i + 1, n, f'{time.time() - t:.0f}s', flush=True)
    sheet_of(name, fr, 6, dict(R=R, cx=fr[0].shape[1] / 2, cy=round(fr[0].shape[0] / 2 + BALL['dy'] * R, 2), spin=360 / n, light=light))


WHOLE = dict(w=3.7, h=4.75, x=-.42, z=2.12)  # the frame of the orange with its skewer and stand


def whole(name, light, R, n, samples, spins=3, stand=True, ball_=True, orbit=False, spin=0, pins=True, line=True, pierced=True, x=None):
    """The complete thing. orbit: it goes round the lamp once in n frames, and turns `spins` times on the way."""
    kit.fresh(); T = turning(pins, line) if ball_ else []; base = [q.matrix_world.copy() for q in T]
    if stand: potato(); leaned(skewer(-DOWN - .12, -.9))
    if ball_ and pierced: leaned(skewer(-1.02, UP, True))
    ground(); daylight() if light is None else None; sun = dusk(light) if light is not None else None; f = WHOLE; scene((f['x'] if x is None else x, 0, f['z']), f['w'], f['h'], R, samples); fr = []; t = time.time(); e = rad(EL)
    for i in range(n):
        a = TAU * i / n; M = Matrix.Translation(C) @ Matrix.Rotation(rad(LEAN), 4, 'Y') @ Matrix.Rotation(rad(spin + (360 * spins * i / n if orbit else 0)), 4, 'Z')
        for q, b in zip(T, base): q.matrix_world = M @ b
        if orbit: aim(sun, (-math.cos(a), -math.sin(a), 0))
        fr.append(picture()); print(name, i + 1, n, f'{time.time() - t:.0f}s', flush=True)
    w, h = fr[0].shape[1], fr[0].shape[0]; up = lambda p: p.y * math.sin(e) + p.z * math.cos(e); mid = Vector((f['x'] if x is None else x, 0, f['z'])); px = lambda p: [round(w / 2 + (p.x - mid.x) * R, 1), round(h / 2 - (up(p) - up(mid)) * R, 1)]
    meta = dict(R=R, centre=px(C), foot=px(Vector((C.x - math.sin(rad(LEAN)) * DOWN, 0, 0))), light=None if light is None else list(light))
    if orbit: sheet_of(name, fr, 8, dict(**meta, spins=spins))
    else: write(name, fr[0], 92); note(name, dict(src=name + '.webp', fw=w, fh=h, spin=spin, **meta))


def still(name, build, light, centre, w, h, R, samples, el=EL, **g):
    kit.fresh(); build(); ground() if el else None; daylight() if light is None else world(*light); scene(centre, w, h, R, samples, el); im = picture(**g); write(name, im, 92); e = rad(el); up = lambda z: (z - centre[2]) * math.cos(e); note(name, dict(src=name + '.webp', fw=im.shape[1], fh=im.shape[0], R=R, bulb=[im.shape[1] / 2 - centre[0] * R, round(im.shape[0] / 2 - up(C.z) * R, 1)], foot=[im.shape[1] / 2 - centre[0] * R, round(im.shape[0] / 2 - up(0) * R, 1)]))


if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('what', nargs='*'); A.add_argument('--draft', action='store_true'); A.add_argument('--threads', type=int, default=3); A.add_argument('--samples', type=int, default=0); A.add_argument('--out'); o = A.parse_args(); THREADS = o.threads
    if o.draft:
        OUT = o.out or os.path.join(kit.BUILD, 'orange'); s = o.samples or 12
        for f in (lambda: turntable('june', (1, 0, 0), 90, 2, s), lambda: turntable('december', (-1, 0, 0), 90, 2, s), lambda: turntable('day', None, 90, 2, s), lambda: whole('hero', None, 90, 1, s), lambda: whole('orbit', (1, 0, 0), 60, 4, s, orbit=True), lambda: still('lamp-on', lambda: lamp(True), ((.30, .42, .80), .22), (0, 0, 1.45), 1.7, 3.2, 90, s), lambda: still('lamp-off', lambda: lamp(False), None, (0, 0, 1.45), 1.7, 3.2, 90, s), lambda: still('torch', torch, None, (0, 0, 1.31), 1.5, 2.9, 90, s, 0)): f()
        sys.exit()
    OUT = o.out or OUT; s = o.samples or 16; W = o.what
    if 'june' in W: turntable('june', (1, 0, 0), 240, 36, s)
    if 'december' in W: turntable('december', (-1, 0, 0), 240, 36, s)
    if 'day' in W: turntable('day', None, 240, 36, s)
    if 'orbit' in W: whole('orbit', (1, 0, 0), 120, 48, s, orbit=True)
    if 'stills' in W:
        for n, l in (('stand-june', (1, 0, 0)), ('stand-december', (-1, 0, 0)), ('stand-day', None)): whole(n, l, 240, 1, s, ball_=False)
        whole('hero', None, 330, 1, s + 20, spin=8); whole('hero-plain', None, 330, 1, s + 20, stand=False, pierced=False, pins=False, line=False, spin=40)
        still('lamp-on', lambda: lamp(True), ((.30, .42, .80), .22), (0, 0, 1.45), 1.7, 3.2, 240, s); still('lamp-off', lambda: lamp(False), None, (0, 0, 1.45), 1.7, 3.2, 240, s); still('torch', torch, None, (0, 0, 1.31), 1.5, 2.9, 260, s, 0)
