"""The darkroom: mixes the two pictures of a room (moon, lamp) in linear light, tones them and looks at them.

    python grade.py look post,till        $BAKE_TMP/look-<room>.png: lit above, dark below
"""
import os, sys, math
import numpy as np
from PIL import Image
from scipy import ndimage
TMP = os.environ.get('BAKE_TMP', '/tmp/bake')
NIGHT = np.array([.012, .085, .11], np.float32)                    # what is seen through a hole that goes right through the house
def lum(x): return x @ np.array([.2126, .7152, .0722], np.float32)
def curve(x, white=3.0, gamma=1.0):
    """Linear light -> 0..1. A long soft shoulder on the brightness only; a colour that would burn out gives way towards its own pale, so that a lamp stays the colour of tea."""
    l = np.maximum(lum(x), 1e-6); m = np.minimum(l * (1 + l / white ** 2) / (1 + l), .985) ** gamma; y = x * (m / l)[..., None]; top = y.max(-1); k = np.where(top > .97, np.clip((.97 - m) / np.maximum(top - m, 1e-6), 0, 1), 1.0); y = m[..., None] + (y - m[..., None]) * k[..., None]
    y = np.clip(y, 0, 1); return np.where(y <= .0031308, y * 12.92, 1.055 * np.maximum(y, 1e-9) ** (1 / 2.4) - .055).astype(np.float32)
def mix(moon, lamp, m=1.0, l=1.0, lift=(0, 0, 0)): return moon.astype(np.float32) * m + lamp.astype(np.float32) * l + np.array(lift, np.float32)
def raw(name): return [np.load(f'{TMP}/raw/{name}-{g}.npy') for g in ('moon', 'lamp')]
if __name__ == '__main__' and sys.argv[1] == 'look':
    m, l = (float(v) for v in (sys.argv[3:5] if len(sys.argv) > 4 else (1, 1)))
    for n in sys.argv[2].split(','):
        a, b = raw(n); print(n, 'moon', np.percentile(lum(a[..., :3].astype(np.float32)), [5, 50, 95]).round(3), 'lamp', np.percentile(lum(b[..., :3].astype(np.float32)), [5, 50, 95]).round(3)); A = a[..., 3:].astype(np.float32); a, b = a[..., :3], b[..., :3]; night = NIGHT * (1 - A); im = np.concatenate([curve(mix(a, b, m, l) + night), curve(mix(a, b, m, 0) + night)]); Image.fromarray((im * 255).astype(np.uint8)).save(f'{TMP}/look-{n}.png')

# ------------------------------------------------------------------ from raw light to assets
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.normpath(os.path.join(HERE, '..', 'assets')); W, H = 1920, 1080
def fit(a, size=(W, H)):
    """Enlarge linear light to the size of the frame, channel by channel."""
    a = a.astype(np.float32); h, w = a.shape[:2]
    if (w, h) == tuple(size): return a
    return np.dstack([np.asarray(Image.fromarray(a[..., i], 'F').resize(size, Image.LANCZOS)) for i in range(a.shape[2])]).clip(0)
def fibre(shape, seed=3, amount=.016):
    """The grain of the paper, so that enlarged light keeps a surface."""
    R = np.random.default_rng(seed); n = R.normal(0, 1, shape).astype(np.float32); f = ndimage.gaussian_filter(n, (.5, 1.1)) * 1.6 + ndimage.gaussian_filter(R.normal(0, 1, shape).astype(np.float32), 2.2) * 2.4; return 1 + amount * f / f.std()
def unmul(rgb, a): return np.where(a[..., None] > 1e-3, rgb / np.maximum(a[..., None], 1e-3), 0)
def out(name, rgb, alpha=None, q=82):
    os.makedirs(ASSETS, exist_ok=True); a = (np.clip(rgb, 0, 1) * 255).round().astype(np.uint8)
    if alpha is not None: A = (np.clip(alpha, 0, 1) * 255).round().astype(np.uint8); a = np.dstack([a, A]); a[A == 0] = 0
    f = os.path.join(ASSETS, name + '.webp'); Image.fromarray(a).save(f, quality=q, method=6, alpha_quality=90); print(f'  {name}.webp {a.shape[1]}x{a.shape[0]} {os.path.getsize(f) // 1024} KB', flush=True)
def warm(x, k): l = lum(x)[..., None]; return l + (x - l) * k                     # less or more colour, in linear light

EXPO = dict(m=5.2, l=13.0)
LAMP = {'files-back': .5, 'post-mid': .8, 'post-back': .92, 'ward-mid': .88, 'desk-back': .44, 'desk-mid': .8}                       # walls that stand right in front of their lamps burn out: these get less of it
def tea(y): h = np.clip((lum(y) - .72) / .28, 0, 1)[..., None]; return y * (1 - h * np.array([.0, .035, .135], np.float32))      # the brightest paper is the colour of weak tea with milk, never white
def layer(name, a, b, q=80, clear=True, size=(W, H), m=1.0, l=1.0, sat=.92):
    """One layer in its two lights: <name>-dark and <name>-lit."""
    a, b = fit(a, size), fit(b, size); g = fibre(a.shape[:2], len(name))[..., None]; A = a[..., 3].clip(0, 1); D = np.maximum(A, .02)[..., None] if clear else 1; night = 0 if clear else NIGHT * (1 - A[..., None])
    out(name + '-dark', curve(a[..., :3] / D * EXPO['m'] * m * g + night), A if clear else None, q - 6); out(name + '-lit', tea(curve((a[..., :3] * EXPO['m'] * m * .9 + warm(b[..., :3], sat) * EXPO['l'] * l) / D * g + night)), A if clear else None, q)
def do_rooms(names):
    for n in names:
        for p in ('back', 'mid', 'fore'):
            f = f'{TMP}/raw/{n}-{p}-moon.npy' if n not in ('leaf', 'front') else f'{TMP}/raw/{n}-moon.npy' if p == 'mid' else ''
            if f and os.path.exists(f) and os.path.exists(f.replace('moon', 'lamp')): layer(f'room-{n}-{p}' if n not in ('leaf', 'front') else n, np.load(f), np.load(f.replace('moon', 'lamp')), clear=p != 'back' or n == 'desk', l=LAMP.get(f'{n}-{p}', 1.0))
def do_sheets(names=('letter', 'note', 'tag', 'page')):
    import sheets
    for n in names:
        x, y, w, h = sheets.BOX[n]; a, b = (fit(np.load(f'{TMP}/raw/sheet-{n}-{k}.npy')) for k in ('moon', 'lamp')); c = (slice(max(0, y - 40), y + h + 40), slice(max(0, x - 40), x + w + 40)); up = max(0, 40 - y)
        a, b = (np.pad(v[c], ((up, max(0, y + h + 40 - H)), (0, 0), (0, 0))) for v in (a, b)); layer(f'sheet-{n}', a, b, 82, size=(a.shape[1], a.shape[0]), m=.95, l=.52, sat=.62)

def do_behind(names=('letter', 'page')):
    """The same sheets with the lamp behind them: what is written on the other side shows."""
    import sheets
    for n in names:
        x, y, w, h = sheets.BOX[n]; a, b = (fit(np.load(f'{TMP}/raw/sheet-{n}-{k}.npy')) for k in ('moon', 'behind')); c = (slice(max(0, y - 40), y + h + 40), slice(max(0, x - 40), x + w + 40)); up = max(0, 40 - y); a, b = (np.pad(v[c], ((up, max(0, y + h + 40 - H)), (0, 0), (0, 0))) for v in (a, b)); A = a[..., 3].clip(0, 1); D = np.maximum(A, .02)[..., None]; g = fibre(a.shape[:2], len(n) + 1, .02)[..., None]
        out(f'sheet-{n}-behind', curve((a[..., :3] * EXPO['m'] * .5 + warm(b[..., :3], .8) * EXPO['l'] * .8) / D * g), A, 78)
def do_step(q=80):
    """The quay in front of the post room and the till, twice as large."""
    a, b = (v.astype(np.float32) for v in raw('step')); print('step', a.shape); A = a[..., 3].clip(0, 1); D = np.maximum(A, .02)[..., None]; h = a.shape[0]; yy = np.arange(h, dtype=np.float32)[:, None] / h * (962 - 470) + 470; quay = 1 + 2.2 * np.clip((yy - 826) / 14, 0, 1); g = fibre(a.shape[:2], 11, .012)[..., None]
    out('house-step-dark', unmul(curve(a[..., :3] / D * EXPO['m'] * g) * A[..., None], A), A, q - 4); out('house-step-lit', unmul(curve((a[..., :3] * EXPO['m'] * .92 + warm(b[..., :3], .92) * EXPO['l'] * quay[..., None]) / D * g) * A[..., None], A), A, q)

def do_house(q=84):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); quay = 1 + 2.2 * np.clip((yy - 826) / 14, 0, 1)
    for n in ('open', 'shut'):
        a, b = (fit(v) for v in raw(n)); A = a[..., 3].clip(0, 1); g = fibre((H, W), 9, .013); k = 1.0 if n == 'open' else 2.3; out(f'house-{n}-dark', unmul(0 + curve(a[..., :3] / np.maximum(A, .02)[..., None] * EXPO['m'] * g[..., None]) * A[..., None], A), A, q - 4); out(f'house-{n}-lit', unmul(curve((a[..., :3] * EXPO['m'] * .92 + warm(b[..., :3], .92) * EXPO['l'] * k * quay[..., None]) / np.maximum(A, .02)[..., None] * g[..., None]) * A[..., None], A), A, q)

def bounds(sheets, pad=8):
    b = [s['g'].bounds for s in sheets]; return [max(0, math.floor(min(q[0] for q in b)) - pad), max(0, math.floor(min(q[1] for q in b)) - pad), min(W, math.ceil(max(q[2] for q in b)) + pad), min(H, math.ceil(max(q[3] for q in b)) + pad)]
def do_plates(names, q=84, m=4.6, l=1.7):
    import json, cast, harbour
    f = os.path.join(ASSETS, 'pieces.json'); J = json.load(open(f)) if os.path.exists(f) else {}
    for n in names:
        o = {**cast.PLATES, **harbour.PLATES}[n](); o, by = cast.lay(o) if n in cast.PLATES else (o, {}); piv = {**cast.PIVOT, **harbour.PIVOT}.get(n, {}); J[n] = dict(at=piv, box={k: (lambda b, d: [b[0], b[1], b[2] - b[0], b[3] - b[1], b[0] - d[0], b[1] - d[1]])(bounds(v), by.get(k, (0, 0))) for k, v in o.items()})
        a = fit(np.load(f'{TMP}/raw/{n}-moon.npy')); A = a[..., 3].clip(0, 1); g = fibre((H, W), len(n) + 3, .012)[..., None]; D = np.maximum(A, .02)[..., None]; out(f'cut-{n}-dark', curve(a[..., :3] / D * m * g), A, q - 4)
        if os.path.exists(f'{TMP}/raw/{n}-lamp.npy'): b = fit(np.load(f'{TMP}/raw/{n}-lamp.npy')); out(f'cut-{n}-lit', curve((a[..., :3] * m * .5 + b[..., :3] * l) / D * g), A, q)
    json.dump(J, open(f, 'w'), separators=(',', ':'))
def do_tin(q=88, m=2.6, l=2.7):
    """The caretaker's pieces, packed on one sheet."""
    import json; S = {}; items = []; T = f'{TMP}/tin'
    for sn in ('side', 'front', 'back'):
        if not os.path.exists(f'{T}/parts-{sn}.json'): continue
        J = json.load(open(f'{T}/parts-{sn}.json'))[sn]; S[sn] = {k: [round(q, 1) for q in v] if isinstance(v, list) else v for k, v in J.items() if k != 'sprites'}; S[sn]['box'] = {}
        for k, (x, y, w, h) in J['sprites'].items():
            a, b = (np.load(f'{T}/{sn}-{k}-{g}.npy').astype(np.float32) for g in ('moon', 'lamp')); A = a[..., 3].clip(0, 1); ys, xs = np.where(A > .01); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; items.append((sn, k, x + x0, y + y0, a[y0:y1, x0:x1], b[y0:y1, x0:x1]))
    if os.path.exists(f'{T}/parts-iron.json'):
        J = json.load(open(f'{T}/parts-iron.json')); a, b = (np.load(f'{T}/iron-all-{g}.npy').astype(np.float32) for g in ('moon', 'lamp')); S['iron'] = dict(at={k: [round(q, 1) for q in v] for k, v in J['at'].items()}, box={})
        for k, (x, y, w, h) in J['sprites'].items(): x, y = max(0, x), max(0, y); items.append(('iron', k, x, y, a[y:y + h, x:x + w], b[y:y + h, x:x + w]))
    if os.path.exists(f'{T}/parts-brass.json'):                                        # the brass hand and what belongs to it: more pieces of iron
        J = json.load(open(f'{T}/parts-brass.json')); a, b = (np.load(f'{T}/brass-all-{g}.npy').astype(np.float32) for g in ('moon', 'lamp')); S['iron']['at'].update({k: [round(q, 1) for q in v] for k, v in J['at'].items()})
        for k, (x, y, w, h) in J['sprites'].items(): x, y = max(0, x), max(0, y); items.append(('iron', k, x, y, a[y:y + h, x:x + w], b[y:y + h, x:x + w]))
    items.sort(key=lambda i: -i[4].shape[0]); WW = 2048; x = y = row = 0; pos = []
    for it in items:
        h, w = it[4].shape[:2]
        if x + w > WW: x = 0; y += row + 2; row = 0
        pos.append((x, y)); x += w + 2; row = max(row, h)
    HH = y + row; big = [np.zeros((HH, WW, 4), np.float32) for _ in (0, 1)]
    for (sn, k, X, Y, a, b), (x, y) in zip(items, pos): h, w = a.shape[:2]; S[sn]['box'][k] = [x, y, w, h, int(X), int(Y)]; big[0][y:y + h, x:x + w] = a; big[1][y:y + h, x:x + w] = b
    A = big[0][..., 3].clip(0, 1); D = np.maximum(A, .02)[..., None]; out('tin-dark', curve(big[0][..., :3] / D * m), A, q - 4); out('tin-lit', curve((big[0][..., :3] * m * .55 + warm(big[1][..., :3], .9) * l) / D), A, q); f = os.path.join(ASSETS, 'tin.json'); S.update({k: v for k, v in (json.load(open(f)) if os.path.exists(f) else {}).items() if k in ('macro', 'left')}); json.dump(S, open(f, 'w'), separators=(',', ':'))
def do_left(q=88, m=2.6, l=2.7):
    """His heads for looking to the left (tin.py left): one small sheet of their own, tin-left-*.webp, and the key `left` in tin.json."""
    import json; T = f'{TMP}/tin'; f = os.path.join(ASSETS, 'tin.json'); S = json.load(open(f)); S['left'] = {}; items = []; x = 0
    for sn in ('side', 'front'):
        for k, (X, Y, w, h) in json.load(open(f'{T}/parts-left-{sn}.json'))[sn]['sprites'].items():
            a, b = (np.load(f'{T}/left-{sn}-{k}-{g}.npy').astype(np.float32) for g in ('moon', 'lamp')); ys, xs = np.where(a[..., 3].clip(0, 1) > .01); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            items.append((a[y0:y1, x0:x1], b[y0:y1, x0:x1], x)); S['left'].setdefault(sn, {})[k] = [x, 0, int(x1 - x0), int(y1 - y0), int(X + x0), int(Y + y0)]; x += int(x1 - x0) + 2
    big = [np.zeros((max(i[0].shape[0] for i in items), x, 4), np.float32) for _ in (0, 1)]
    for a, b, at in items: big[0][:a.shape[0], at:at + a.shape[1]] = a; big[1][:a.shape[0], at:at + a.shape[1]] = b
    A = big[0][..., 3].clip(0, 1); D = np.maximum(A, .02)[..., None]; out('tin-left-dark', curve(big[0][..., :3] / D * m), A, q - 4); out('tin-left-lit', curve((big[0][..., :3] * m * .55 + warm(big[1][..., :3], .9) * l) / D), A, q); json.dump(S, open(f, 'w'), separators=(',', ':'))
def do_macro(q=84, m=2.6, l=2.7):
    """The face and the padlock from very near."""
    import json; f = os.path.join(ASSETS, 'tin.json'); J = json.load(open(f)); J['macro'] = {}
    for n in ('face', 'lock'):
        a, b = (np.load(f'{TMP}/raw/macro-{n}-{g}.npy').astype(np.float32) for g in ('moon', 'lamp')); z = a.shape[1] / dict(face=1300, lock=1400)[n]; A = a[..., 3].clip(0, 1); ys, xs = np.where(A > .02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; a, b, A = a[y0:y1, x0:x1], b[y0:y1, x0:x1], A[y0:y1, x0:x1]; D = np.maximum(A, .02)[..., None]
        out(f'macro-{n}-dark', curve(a[..., :3] / D * m), A, q - 4); out(f'macro-{n}-lit', curve((a[..., :3] * m * .55 + warm(b[..., :3], .9) * l) / D), A, q); at = lambda x, y: [round(float(x * z - x0), 1), round(float(y * z - y0), 1)]
        if n == 'face': J['macro']['face'] = dict(k=3.6 * z, at=at(700, 640), box=[0, 0, int(x1 - x0), int(y1 - y0)])
        else:
            cut = int(905 * z - x0); o = np.where(A[:, cut:].max(1) > .02)[0]; J['macro']['lock'] = dict(k=2.5 * z, at=at(450, 937.5), box=[0, 0, cut, int(y1 - y0)]); J['macro']['key'] = dict(k=2.5 * z, at=[round(at(1145, 250)[0] - cut, 1), round(at(1145, 250)[1] - int(o[0]), 1)], box=[cut, int(o[0]), int(x1 - x0) - cut, int(o[-1] - o[0]) + 1])
    json.dump(J, open(f, 'w'), separators=(',', ':'))

if __name__ == '__main__' and sys.argv[1] == 'export':
    for w in sys.argv[2].split(','):
        k, _, v = w.partition(':'); {'rooms': lambda: do_rooms(v.split('+') if v else ('post', 'book', 'till', 'files', 'phone', 'ward', 'leaf', 'front')), 'house': do_house, 'step': do_step, 'behind': do_behind, 'sheets': lambda: do_sheets(v.split('+')) if v else do_sheets(), 'plates': lambda: do_plates(v.split('+')), 'tin': do_tin, 'left': do_left, 'macro': do_macro}[k]()
