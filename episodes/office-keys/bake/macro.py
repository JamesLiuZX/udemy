"""Two things from very near: the caretaker's face, and the padlock with a key beside it. The same toy, the same metal, a longer lens.

    python macro.py face,lock [samples] [scale]     ->  $BAKE_TMP/raw/macro-<name>-moon.npy, -lamp.npy
"""
from tin import *
import iron as ironworks

SIZE = dict(face=(1300, 1400), lock=(1400, 1400))
def look(at, px_per_unit, W_, H_):
    bpy.context.view_layer.update(); S = bpy.context.scene; c = S.camera; d = c.matrix_world.to_quaternion() @ Vector((0, 0, 1)); c.location = Vector(at) + d * 30; c.data.ortho_scale = max(W_, H_) / px_per_unit
def shot(name, samples, scale):
    W_, H_ = SIZE[name]; fresh()
    if name == 'face':
        T = toy(mats(), prints()); studio(64, 3, W_, H_); look((.16, 0, 8.05), 360, W_, H_)
    else:
        T, at = ironworks.iron(mats()); studio(0, 0, W_, H_); lock, key = at['lock'], at['key-till']
        for k, v in T.items():
            for o in v: o.hide_render = k not in ('lock', 'shackle', 'key-till')
        for o in T['key-till']: o.location = (o.location[0] - key[0] + lock[0] + 2.78, o.location[1], o.location[2] - key[2] + lock[2] + 2.75)
        look((lock[0] + 1.0, 0, lock[2] + .95), 250, W_, H_)
    S = setup(samples, W_, H_, scale); bpy.context.view_layer.update()
    for g in ('moon', 'lamp'):
        for o in S.objects:
            if o.type == 'LIGHT': o.hide_render = o.get('group') != g
        f = os.path.join(TMP, f'm-{os.getpid()}.exr'); S.render.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(f); np.save(f'{TMP}/raw/macro-{name}-{g}.npy', a.reshape(h, w, 4)[::-1].astype(np.float16)); print(f'  macro-{name}-{g}: {w}x{h} in {time.time() - t:.0f} s', flush=True)

if __name__ == '__main__':
    for n in sys.argv[1].split(','): shot(n, int(sys.argv[2]) if len(sys.argv) > 2 else 20, float(sys.argv[3]) if len(sys.argv) > 3 else 1.0)
