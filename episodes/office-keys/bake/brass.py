"""The little program that does the work behind the glass: a brass hand on lazy tongs. And what belongs to it: the slot for the slips, a hook, a counter bell. And money. Same workshop as iron.py.

    python brass.py [samples]      ->  $BAKE_TMP/tin/brass-all-<moon|lamp>.npy and parts-brass.json
"""
import json
from iron import *
from iron import _riv
import draw

def pound(h):
    """The sign of the money, from our own letters, h high."""
    J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'letters.json'))); g = J['glyphs']['£']; g = P(g['d'] if isinstance(g, dict) else g[1] if isinstance(g, list) else g, 12); x0, y0, x1, y1 = g.bounds; k = h / (y1 - y0); up = J.get('up', False); g = shift(g, -(x0 + x1) / 2, -(y0 + y1) / 2); return shift(g, k=(k, k if up else -k))

def finger(x0, z0, x1, z1, w): return line([(x0, z0), (x1, z1)], w, 1, 1)
def brass(M):
    T, at = {}, {}; B, steel, dark, irn = M['brass'], M['steel'], M['dark'], M['iron']; nail = lambda x, z: disc(x, z, .062, .085, 14)
    cuff = lambda n, x, z: [plate(join(rect(-.52, 1.06, 1.04, .20), *[disc(-.44 + i * .22, 1.27, .125, n=16) for i in range(5)]), B, n + '-cuff', .10, .05, at=(x, -.10, z), step=.08), plate(rect(-.46, .98, .92, .11), steel, n + '-band', .12, .03, at=(x, -.14, z)), plate(P('M-.30,1.30 L.30,1.30 L.26,1.86 L-.26,1.86 Z'), B, n + '-stem', .08, .04, at=(x, 0, z)), _riv((x, -.12, z + 1.62), steel, n + '-pin', .13)]
    # one hand lies flat on a slip and holds it: after the letter clips of the 1860s
    x, z = -7.0, 7.4; palm = P('M-.50,1.06 C-.64,.7 -.62,.1 -.53,-.36 L.60,-.34 C.67,.1 .62,.7 .46,1.06 Z', .05); f = [finger(-.375, -.2, -.40, -1.16, .315), finger(-.095, -.2, -.10, -1.34, .325), finger(.19, -.2, .20, -1.22, .315), finger(.455, -.2, .475, -.88, .28)]; thumb = P('M-.44,.86 C-.74,.62 -.98,.16 -1.05,-.20 C-1.08,-.42 -.86,-.48 -.76,-.32 C-.66,-.12 -.56,.04 -.40,.12 Z', .05)
    slits = [line([(-.237, .06), (-.25, -1.3)], .016), line([(.05, .10), (.052, -1.4)], .016), line([(.327, .04), (.34, -1.1)], .016)]; hand = minus(join(palm, *f), *slits); T['hand'] = [plate(hand, B, 'hand-a', .12, .09, at=(x, 0, z), step=.09), plate(thumb, B, 'hand-thumb', .10, .08, at=(x, .02, z), step=.09)] + [plate(nail(a, b), steel, f'hand-nail{i}', .03, .02, at=(x, -.17, z), step=.04) for i, (a, b) in enumerate(((-.40, -1.19), (-.10, -1.37), (.20, -1.25), (.475, -.90)))] + cuff('hand', x, z); at['hand'] = (x, 0, z + 1.62); at['hand-tip'] = (x, 0, z - 1.2)
    # the other one points
    x = -3.9; T['point'] = [plate(minus(join(palm, finger(-.36, -.2, -.375, -1.42, .32), finger(-.06, -.1, -.05, -.46, .33), finger(.225, -.1, .23, -.48, .33), finger(.475, -.1, .48, -.40, .29)), line([(-.208, .02), (-.212, -.62)], .016), line([(.082, .02), (.09, -.66)], .016), line([(.35, .02), (.352, -.58)], .016)), B, 'point-a', .12, .09, at=(x, 0, z), step=.09), plate(P('M-.60,.74 C-.70,.40 -.44,.02 -.16,-.22 C.02,-.36 .20,-.20 .10,-.04 C-.04,.16 -.22,.42 -.24,.66 Z', .05), B, 'point-thumb', .10, .08, at=(x, -.12, z), step=.09), plate(nail(-.375, -1.45), steel, 'point-nail', .03, .02, at=(x, -.17, z), step=.04)] + cuff('point', x, z); at['point'] = (x, 0, z + 1.62)
    # one bar of the lazy tongs, 2.8 long, with a rivet at each end and one in the middle
    x, z = .4, 8.6; T['tong'] = [plate(line([(-1.40, 0), (1.40, 0)], .24, 1), B, 'tong-a', .06, .035, at=(x, 0, z), step=.1)] + [_riv((x + a, -.05, z), steel, f'tong-r{a}', .085) for a in (-1.40, 0, 1.40)]; at['tong'] = (x, 0, z)
    # the slot: a brass plate, and behind its opening it is dark. The flap hangs from the inside
    x, z = 5.6, 8.4; pl = P('M-1.9,-.42 C-1.98,-.1 -1.98,.1 -1.9,.42 L1.9,.42 C1.98,.1 1.98,-.1 1.9,-.42 Z', .06); op = rect(-1.42, -.10, 2.84, .19); T['slot'] = [plate(minus(pl, op), B, 'slot-a', .10, .06, at=(x, 0, z), step=.1), plate(rect(-1.46, -.14, 2.92, .27), irn, 'slot-dark', .02, 0, at=(x, .12, z))] + [_riv((x + a, -.10, z), steel, f'slot-r{a}', .10) for a in (-1.68, 1.68)]; at['slot'] = (x, 0, z)
    # a hook for a key, and the little enamel plate under which it hangs
    x, z = 1.2, 5.8; T['hook'] = [plate(disc(0, 0, .40, n=30), B, 'hook-rose', .06, .05, at=(x, 0, z), step=.1), tube([(x, -.1, z), (x, -.42, z)] + [(x + a - .0, -.42, z + c) for a, _, c in arc(0, -.34, .34, 90, -120, 24)], .085, B, 'hook-t')]; at['hook'] = (x, 0, z)
    # a counter bell
    x, z = 4.4, 5.4; T['bell'] = [lathe([(.02, 1.16), (.10, 1.14), (.12, 1.04), (.05, 1.0), (.05, .86)], steel, 'bell-knob', n=30, at=(x, 0, z)), lathe([(.05, .90), (.42, .86), (.72, .66), (.86, .36), (.90, .22), (.84, .22)], B, 'bell-dome', n=60, at=(x, 0, z)), lathe([(.62, .24), (.62, .14), (1.0, .12), (1.06, 0), (0, 0)], irn, 'bell-foot', n=60, at=(x, 0, z))]; at['bell'] = (x, 0, z)
    # money: a coin, its face with the sign of the till and a milled edge
    x, z = -6.4, 3.6; sg = pound(1.18); R = 1.0; T['coin'] = [plate(disc(0, 0, R, n=72), B, 'coin-a', .10, .02, at=(x, 0, z), step=.12), plate(minus(disc(0, 0, R, n=72), disc(0, 0, R - .11, n=72)), B, 'coin-rim', .05, .05, at=(x, -.07, z), step=.1), plate(sg.intersection(disc(0, 0, .80)), B, 'coin-sign', .05, .045, at=(x, -.075, z), step=.08), *[_riv((x + (R + .012) * math.cos(a), -.02, z + (R + .012) * math.sin(a)), B, f'coin-m{i}', .028) for i, a in enumerate(np.linspace(0, math.tau, 61)[:-1])]]; at['coin'] = (x, 0, z)
    return T, at

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 24; fresh(); T, at = brass(mats()); W_, H_ = 1800, 1100; px = studio(0, 0, W_, H_); S = setup(n, W_, H_); bpy.context.view_layer.update(); every = [o for v in T.values() for o in v]; J = dict(at={k: px(v) for k, v in at.items()}, sprites={})
    for g in ('moon', 'lamp'):
        for o in S.objects:
            if o.type == 'LIGHT': o.hide_render = o.get('group') != g
        f = os.path.join(TMP, f'b-{os.getpid()}.exr'); S.render.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(f); np.save(f'{OUT}/brass-all-{g}.npy', a.reshape(h, w, 4)[::-1].astype(np.float16)); print('brass', g, w, h, round(time.time() - t), flush=True)
    dg = bpy.context.evaluated_depsgraph_get()
    for k, obs in T.items():
        p = np.concatenate([np.array([px(o.matrix_world @ v.co) for v in o.evaluated_get(dg).to_mesh().vertices]) for o in obs]); x0, y0 = np.floor(p.min(0)) - 8; x1, y1 = np.ceil(p.max(0)) + 8; J['sprites'][k] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
    json.dump(J, open(f'{OUT}/parts-brass.json', 'w')); print(J['sprites'])
