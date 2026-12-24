"""Things on a kitchen table, for the film episodes/learn-with-ai. Two flat (orthographic) cameras that fit the pictures of orange.py:

    top    straight down on the tablecloth. Up in the picture is +y, right is +x.
    side   18 degrees above the table, looking along +y. The same camera as the turning orange and the lamp.

    $BPY -W ignore studio/blender/table.py --draft timer toast        small and quick, into studio/blender/build/table
    $BPY -W ignore studio/blender/table.py timer toast                finished, into episodes/learn-with-ai/assets/props (one webp each, and props.json)
    $BPY -W ignore studio/blender/table.py --sheet                    every finished prop on one piece of cloth: build/table/sheet.jpg
    $BPY studio/blender/table.py --list

A prop is one function in objects/kitchen_*.py. It builds the thing with the helpers of kit.py (lathe, box, slab, tube, sheet, blob ...) standing or lying on z = 0:

    from table import prop
    @prop('sugar', 'top', 'side', R=300)            # which cameras; R = pixels to a unit. One unit is the radius of an orange, about 3.6 cm
    def sugar(): return [box(.5, .5, .42, (0, 0, 0), .05, mat('#FBFAF6', 'plaster'))]

The soft shadow is part of the picture: the light comes from the upper left, so it falls to the lower right. props.json keeps the size, R, the pixel in which (0, 0, 0) lies, and
the corners of a blank screen or a slot, if the object names one (kit.screen, kit.slot).
"""
import sys, os, json, math, glob, importlib, argparse
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, 'objects'))
import numpy as np, bpy
from mathutils import Vector
from PIL import Image
import kit, render as rd, orange
from kit import mesh, mat, rad
sys.modules['table'] = sys.modules[__name__]

REG = {}
OUT = os.path.normpath(os.path.join(HERE, '../../episodes/learn-with-ai/assets/props'))
TINT = (26, 40, 74)             # what a shadow on a blue and white cloth looks like


def prop(name, *views, R=240, pad=.55, shadow=1.0, samples=24, exposure=1.14, light=1.0):
    """views: 'top', 'side' or both. pad: room for the shadow, in units. shadow: its strength. The picture is called <name>.webp, or <name>-side.webp if there are two."""
    def deco(f): REG[name] = dict(fn=f, views=views or ('top',), R=R, pad=pad, shadow=shadow, samples=samples, exposure=exposure, light=light); return f
    return deco


def frame(el, pad):
    """The middle and the size of the picture, from the corners of everything that has been built."""
    e = rad(el); us, vs = [], []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.get('floor'): continue
        for c in o.bound_box: p = o.matrix_world @ Vector(c); us.append(p.x); vs.append(p.y * math.sin(e) + p.z * math.cos(e))
    a, b, c, d = min(us) - pad * .7, max(us) + pad, min(vs) - pad, max(vs) + pad * .7; mid_u, mid_v = (a + b) / 2, (c + d) / 2
    return Vector((mid_u, mid_v * math.sin(e), mid_v * math.cos(e))), b - a, d - c, (mid_u, mid_v)


def window():
    """The light for the camera above: a window beyond the upper left corner of the table, and the pale kitchen all round."""
    kit.AZ, kit.EL = 0, 90; K = kit.LIGHT; g = Vector((0, 0, .5)); kit._area('key', Vector((-.60, .52, .92)).normalized(), 5.2, 2.6, K['key'] * .98, K['warm'], g, 1.7); w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; kit._sky(w.node_tree, K['sky'] * 1.25)


def shoot(name, view, R, samples, o):
    kit.fresh(); objs = kit.flat(o['fn']()); el = 90 if view == 'top' else orange.EL; e = rad(el); bpy.context.view_layer.update(); centre, w, h, (mu, mv) = frame(el, o['pad'])
    floor = orange.ground(); window() if view == 'top' else orange.daylight(); orange.scene(centre, w, h, R, samples, el); im = orange.picture(o['exposure']).astype(float)
    H, W = im.shape[:2]; shade = np.zeros((H, W))
    if o['shadow']:                                      # the cloth alone, with the shadow of the thing on it, against the cloth without the thing
        S = bpy.context.scene; S.render.resolution_percentage = 50; S.cycles.samples = max(8, samples // 2); floor.visible_camera = True; things = [x for x in S.objects if x.type == 'MESH' and not x.get('floor')]
        for x in things: x.visible_camera = False
        a = rd.shot(S.render.filepath)[..., :3].mean(-1)
        for x in things: x.hide_render = True
        b = rd.shot(S.render.filepath)[..., :3].mean(-1); q = np.clip(1 - a / np.maximum(b, 1e-4), 0, 1); q = np.where((q < .02) | (b < .03 * b.max()), 0, q);   # beyond the end of the table there is nothing that a shadow could fall on
        shade = np.asarray(Image.fromarray((q * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), float) / 255 * .78 * o['shadow']
        m = 14; ramp = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / m, 0, 1); shade *= ramp(H)[:, None] * ramp(W)[None]       # nothing may end in a hard edge at the border of the picture
    ao = im[..., 3] / 255; A = ao + (1 - ao) * shade; C = (im[..., :3] * ao[..., None] + np.array(TINT) * ((1 - ao) * shade)[..., None]) / np.maximum(A, 1e-4)[..., None]; out = np.dstack([C, A * 255]).round().clip(0, 255).astype(np.uint8)
    file = name if len(o['views']) == 1 or view == 'top' else f'{name}-{view}'; os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, file + '.webp'); out[out[..., 3] == 0] = 0; Image.fromarray(out, 'RGBA').save(p, quality=88, method=4, alpha_quality=92)
    px = lambda v: [round(W / 2 + (v.x - mu) * R, 1), round(H / 2 - (v.y * math.sin(e) + v.z * math.cos(e) - mv) * R, 1)]; d = dict(src=file + '.webp', view=view, fw=W, fh=H, R=R, origin=px(Vector((0, 0, 0))))
    if 'screen' in kit.META: d['screen'] = [px(v) for v in kit.META['screen']]
    if 'slots' in kit.META: d['slots'] = {k: [px(v) for v in q] for k, q in kit.META['slots'].items()}
    if 'anchor' in kit.META: d['anchor'] = px(kit.META['anchor'])
    j = os.path.join(OUT, 'props.json'); J = json.load(open(j)) if os.path.exists(j) else {}; J[file] = d; json.dump(dict(sorted(J.items())), open(j, 'w'), indent=1); print(file, W, H, os.path.getsize(p) // 1024, 'KB', flush=True)


def shoot(name, view, R, samples, o, one=shoot):
    """The same for a thing that turns. A prop with REG[name]['reel'] = dict(n, cols, axis, about, size) becomes a sheet of n frames: one full turn round that axis through the point `about`, every frame `size` units wide. The light stands still, and there is no shadow (that is a prop of its own). Every other prop goes on to the function above."""
    if 'reel' not in o: return one(name, view, R, samples, o)
    g = o['reel']; n, cols, c, s = g['n'], g['cols'], Vector(g['about']), g['size']; kit.fresh(); objs = kit.flat(o['fn']()); el = 90 if view == 'top' else orange.EL; e = rad(el); bpy.context.view_layer.update(); base = [q.matrix_world.copy() for q in objs]; rows = -(-n // cols); im = None
    orange.ground(); window() if view == 'top' else orange.daylight(); orange.scene(c, s, s, R, samples, el)
    for i in range(n):
        M = kit.Matrix.Translation(c) @ kit.Matrix.Rotation(math.tau * i / n, 4, g['axis']) @ kit.Matrix.Translation(-c)
        for q, b in zip(objs, base): q.matrix_world = M @ b
        f = orange.picture(o['exposure']); h, w = f.shape[:2]; im = np.zeros((rows * h, cols * w, 4), np.uint8) if im is None else im; y, x = i // cols * h, i % cols * w; im[y:y + h, x:x + w] = f; print(name, i + 1, n, flush=True)
    im[im[..., 3] == 0] = 0; os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, name + '.webp'); Image.fromarray(im, 'RGBA').save(p, quality=88, method=4, alpha_quality=95); d = dict(src=name + '.webp', view=view, n=n, cols=cols, rows=rows, fw=w, fh=h, R=R, origin=[round(w / 2 - c.x * R, 1), round(h / 2 + (c.y * math.sin(e) + c.z * math.cos(e)) * R, 1)])
    j = os.path.join(OUT, 'props.json'); J = json.load(open(j)) if os.path.exists(j) else {}; J[name] = d; json.dump(dict(sorted(J.items())), open(j, 'w'), indent=1); print(name, w, h, 'x', n, os.path.getsize(p) // 1024, 'KB', flush=True)


def contact(cols=6, cell=300):
    """Everything on one piece of the film's cloth, to look at once."""
    J = json.load(open(os.path.join(OUT, 'props.json'))); n = len(J); rows = -(-n // cols); u = 48; yy, xx = np.mgrid[0:rows * cell, 0:cols * cell]; t = ((xx // u) % 2).astype(int) + ((yy // u) % 2); col = np.array([[255, 255, 255], [217, 230, 246], [181, 204, 236]])[t].astype(np.uint8); W = Image.fromarray(col, 'RGB')
    for i, (k, d) in enumerate(J.items()):
        im = Image.open(os.path.join(OUT, d['src'])); q = min((cell - 16) / im.width, (cell - 16) / im.height); im = im.resize((max(1, int(im.width * q)), max(1, int(im.height * q))), Image.LANCZOS); W.paste(im, (i % cols * cell + (cell - im.width) // 2, i // cols * cell + (cell - im.height) // 2), im)
    os.makedirs(os.path.join(kit.BUILD, 'table'), exist_ok=True); p = os.path.join(kit.BUILD, 'table', 'sheet.jpg'); W.save(p, quality=88); print(p, *J)


if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('names', nargs='*'); A.add_argument('--draft', action='store_true'); A.add_argument('--sheet', action='store_true'); A.add_argument('--list', action='store_true'); A.add_argument('--threads', type=int, default=2); A.add_argument('--samples', type=int, default=0); a = A.parse_args(); orange.THREADS = a.threads
    for f in sorted(glob.glob(os.path.join(HERE, 'objects', 'kitchen_*.py'))): importlib.import_module(os.path.basename(f)[:-3])
    if a.draft: OUT = os.path.join(kit.BUILD, 'table')
    if a.list: print('\n'.join(f"{k:16s} {' '.join(v['views'])}  R={v['R']}" for k, v in REG.items()))
    for n in a.names:
        o = REG[n]; R = o['R'] / 2.2 if a.draft else o['R']
        for v in o['views']: shoot(n, v, R, a.samples or (10 if a.draft else o['samples']), o)
    if a.sheet: contact()
