"""What holds: a padlock, a bar, six keys on a ring, a spike for slips. Real metal, front view, 1 unit = 100 px.

    python iron.py [samples]      ->  $BAKE_TMP/tin/iron-<piece>-<moon|lamp>.npy and parts-iron.json
"""
import json
from tin import *
from tin import _riv
import draw

def tube(pts, r, m, name, cyclic=False, res=6):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.resolution_u = 12; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = cyclic; s.use_smooth = True; o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o['part'] = name; return o
def arc(cx, cz, r, a0, a1, n=40, y=0): return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y, cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def iron(M):
    T, at = {}, {}; steel, dark, brass, irn = M['steel'], M['dark'], M['brass'], M['iron']
    # the padlock: 3.2 wide, its body 3 high, hole of the key in the middle of it
    z = 7.0; body = P('M-1.6,1.10 C-1.6,1.45 -1.4,1.62 -1.1,1.62 L1.1,1.62 C1.4,1.62 1.6,1.45 1.6,1.10 L1.52,-0.9 C1.46,-1.42 1.0,-1.62 0,-1.66 C-1.0,-1.62 -1.46,-1.42 -1.52,-0.9 Z', .05)
    hole = join(disc(0, .12, .20, n=24), P('M-.10,.05 L.10,.05 L.17,-.52 L-.17,-.52 Z')); plate2 = P('M-.62,.62 L.62,.62 L.66,-.62 C.5,-.95 -.5,-.95 -.66,-.62 Z', .05)
    T['lock'] = [plate(body, steel, 'lock-body', 1.0, .16, at=(-2.6, 0, z)), plate(minus(plate2, hole), brass, 'lock-plate', .08, .04, at=(-2.6, -.74, z)), plate(plate2.buffer(-.04), dark, 'lock-dark', .02, .0, at=(-2.6, -.66, z))] + [_riv((-2.6 + dx, -.80, z + dz), steel, f'lock-riv{dx}{dz}', .07) for dx in (-.46, .46) for dz in (.46, -.56)] + [_riv((-2.6 + dx, -.66, z + dz), irn, f'lock-b{dx}{dz}', .13) for dx in (-1.22, 1.22) for dz in (1.2, -.9)]
    T['shackle'] = [tube([(-1.02, 0, 1.2)] + [(x, 0, q) for x, _, q in arc(0, 2.35, 1.02, 180, 0)] + [(1.02, 0, 1.2)], .235, steel, 'shackle-t')]; T['shackle'][0].location = (-2.6, 0.05, z); at['lock'] = (-2.6, 0, z); at['hole'] = (-2.6, 0, z + .0); at['shackle'] = (-2.6 - 1.02, 0, z + 1.5)
    # the bar across two leaves, and the staple that the padlock hangs in
    b = P('M-4.4,-.42 L4.4,-.44 L4.4,.42 L-4.4,.44 Z'); T['bar'] = [plate(minus(b, rect(-.30, -.22, .60, .44)), irn, 'bar-a', .12, .05, at=(0, 0, 2.2))] + [_riv((x, -.14, 2.2), steel, f'bar-r{x}', .17) for x in (-3.9, -2.2, 2.2, 3.9)]; at['bar'] = (0, 0, 2.2)
    T['staple'] = [tube([(-.34, 0, -.5), (-.34, 0, 0)] + [(x, 0, q) for x, _, q in arc(0, 0, .34, 180, 0, 16)] + [(.34, 0, -.5)], .10, steel, 'staple-t')]; T['staple'][0].location = (3.9, 0, 5.6); at['staple'] = (3.9, 0, 5.6)
    # six keys. In the bow of each is the sign of its door.
    sg = draw.signs(); shapes = dict(post=P('M-.74,-.52 L.74,-.54 L.76,.50 L-.75,.52 Z'), book=P('M-.80,-.46 C-.5,-.66 -.2,-.62 0,-.48 C.2,-.62 .5,-.66 .8,-.46 L.8,.5 C.5,.36 .2,.40 0,.56 C-.2,.40 -.5,.36 -.8,.5 Z', .05), till=disc(0, 0, .72, n=30), files=P('M-.72,-.5 L.72,-.5 L.72,.40 L-.10,.42 L-.2,.6 L-.7,.6 Z'), phone=P('M-.8,.12 C-.8,.6 .8,.6 .8,.12 L.56,.06 L.62,-.56 L-.62,-.56 L-.56,.06 Z', .05), ward=join(disc(0, -.18, .52, .44, 24), disc(-.5, .22, .27, .3, 16), disc(.5, .22, .27, .3, 16), disc(-.2, .5, .26, .3, 16), disc(.2, .5, .26, .3, 16)))
    bits = dict(post=((0, .5, .34), (.34, .34, .3)), book=((0, .42, .5), (.3, .6, .18), (.52, .3, .18)), till=((0, .6, .3), (.44, .6, .3)), files=((0, .5, .7),), phone=((0, .3, .2), (.28, .5, .2), (.56, .3, .2)), ward=((0, .56, .24), (.32, .3, .24), (.6, .56, .2)))
    for i, (k, g) in enumerate(shapes.items()):
        x = -6.6 + i * 2.6; zz = -1.2; s = shift(shift(P(sg[k]), k=(.0031, -.0031)), 0, 0); inner = g.buffer(-.13).intersection(s) if k != 'ward' else shift(P(sg[k]), k=(.0024, -.0024)); eye = disc(0, .92, .20, n=20); bow = minus(join(g, disc(0, .84, .34, n=20)), eye, inner); m = brass if i % 2 else steel
        T['key-' + k] = [plate(bow, m, f'key-{k}-bow', .14, .06, at=(x, 0, zz), step=.1), tube([(x, 0, zz - .5), (x, 0, zz - 3.0)], .115, m, f'key-{k}-shaft'), *[plate(rect(0, 0, w, h), m, f'key-{k}-bit{j}', .10, .02, at=(x + .06, 0, zz - 2.95 + o)) for j, (o, w, h) in enumerate(bits[k])], lathe([(.12, .10), (.19, .07), (.19, -.07), (.12, -.10)], m, f'key-{k}-col', n=24, at=(x, 0, zz - .62))]; at['key-' + k] = (x, 0, zz + .92)
    T['ring'] = [tube(arc(6.2, 1.8, 1.45, 0, 360, 80)[:-1], .085, steel, 'ring-t', True)]; at['ring'] = (6.2, 0, 1.8)
    # a spike for slips
    T['spike'] = [lathe([(.02, 3.9), (.045, 3.7), (.05, .3), (.5, .24), (.62, .1), (.64, 0)], steel, 'spike-l', n=40, at=(7.0, 0, 5.2))]; at['spike'] = (7.0, 0, 5.2); return T, at

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 24; fresh(); T, at = iron(mats()); W_, H_ = 1800, 2060; px = studio(0, 0, W_, H_); S = setup(n, W_, H_); bpy.context.view_layer.update(); every = [o for v in T.values() for o in v]; J = dict(at={k: px(v) for k, v in at.items()}, sprites={})
    S.render.use_border = False
    for g in ('moon', 'lamp'):
        for o in S.objects:
            if o.type == 'LIGHT': o.hide_render = o.get('group') != g
        f = os.path.join(TMP, f'i-{os.getpid()}.exr'); S.render.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(f); np.save(f'{OUT}/iron-all-{g}.npy', a.reshape(h, w, 4)[::-1].astype(np.float16)); print('iron', g, w, h, round(time.time() - t), flush=True)
    dg = bpy.context.evaluated_depsgraph_get()
    for k, obs in T.items():
        p = np.concatenate([np.array([px(o.matrix_world @ v.co) for v in o.evaluated_get(dg).to_mesh().vertices]) for o in obs]); x0, y0 = np.floor(p.min(0)) - 8; x1, y1 = np.ceil(p.max(0)) + 8; J['sprites'][k] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
    json.dump(J, open(f'{OUT}/parts-iron.json', 'w')); print(J['sprites'])
