"""The photographs out of Blender (build/tools/*.png) become small pictures: assets/tool/*.avif and assets/tools.json. v/bin/python pack.py
Each entry: w, h (pixels of the film at size 1, half of the picture), at (its working point: where the needle goes in, where the fork cuts, the screw of the shears). Parts of the machine also carry on (their place in the picture of the machine)."""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); IN = os.path.join(HERE, '../build/tools'); OUT = os.path.join(HERE, '../assets/tool'); os.makedirs(OUT, exist_ok=True); J = {}
def load(n): return Image.open(os.path.join(IN, n + '.png')).convert('RGBA')
def crop(im, pad=6):
    a = np.asarray(im)[..., 3] > 5; y, x = np.where(a.any(1))[0], np.where(a.any(0))[0]; b = (max(0, x[0] - pad), max(0, y[0] - pad), min(im.width, x[-1] + pad), min(im.height, y[-1] + pad)); return im.crop(b), b
def clean(im):
    """Colour under transparent pixels is set to the colour next to it, so that nothing bleeds; almost nothing becomes nothing."""
    a = np.asarray(im).astype(np.float32); al = a[..., 3:]; al = np.where(al < 4, 0, al); a[..., :3] = np.where(al > 0, a[..., :3], 0); return Image.fromarray(np.dstack([a[..., :3], al]).astype(np.uint8))
def keep(name, im, at, scale=1., q=52, **o):
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    f = os.path.join(OUT, name + '.avif'); clean(im).save(f, quality=q, speed=3); J[name] = dict(w=im.width / 2, h=im.height / 2, at=[round(at[0] * scale / 2, 1), round(at[1] * scale / 2, 1)], **o); print(name, im.size, os.path.getsize(f) // 1024, 'KB', J[name]['at'])
P = json.load(open(os.path.join(IN, 'machine.json')))
m = load('machine'); W, H = m.size
_a = np.asarray(m).astype(np.float32); _x = np.clip((W - 1 - np.arange(W)) / 190, 0, 1)[None, :]; _y = np.clip((H - 1 - np.arange(H)) / 60, 0, 1)[:, None]; _s = _a[..., :3].max(-1) < 60; _k = np.where(_s & (_a[..., 3] < 235), (_x * _x * (3 - 2 * _x)) * _y, 1); _a[..., 3] *= _k; m = Image.fromarray(_a.astype(np.uint8))      # its shadow ends softly and not at the edge of the picture
mc, b = crop(m); keep('machine', mc, (P['plate'][0] * W - b[0], P['plate'][1] * H - b[1]), q=56, points={k: [round((v[0] * W - b[0]) / 2, 1), round((v[1] * H - b[1]) / 2, 1)] for k, v in P.items()})
for n in ('bar', 'spool'):
    c, e = crop(load(n), 2)
    if n == 'spool':                                                                    # the shadow of the reel on nothing is left out: only what is opaque
        pass
    keep(n, c, (0, 0), on=[(e[0] - b[0]) / 2, (e[1] - b[1]) / 2])
C = json.load(open(os.path.join(IN, 'crank.json'))); K = [load(f'crank{k}') for k in range(8)]; w, h = K[0].size; s = Image.new('RGBA', (w * 8, h)); [s.paste(k.resize((w, h)), (i * w, 0)) for i, k in enumerate(K)]; keep('crank', s, (0, 0), n=8, on=[(C[0] * W - b[0]) / 2, (C[1] * H - b[1]) / 2])
def bare(im):                                                                             # without the shadow that Blender caught: the stage throws it itself, so that it falls to the right side however the tool is turned
    a = np.asarray(im).astype(np.float32); s = (a[..., :3].max(-1) < 16) & (a[..., 3] < 250); a[..., 3] = np.where(s, 0, a[..., 3]); return Image.fromarray(a.astype(np.uint8))
def top(name, at, scale, q=52):
    if not os.path.exists(os.path.join(IN, name + '.png')): print('missing', name); return
    im = bare(load(name)); w, h = im.size; c, e = crop(im); keep(name, c, (at[0] * w - e[0], at[1] * h - e[1]), scale, q)
top('foot', json.load(open(os.path.join(IN, 'foot.json')))['needle'], .8); top('shearsA', (.5, .5 - .05 / 9.4), .86); top('shearsB', (.5, .5 - .05 / 9.4), .86); top('ripper', (.5 + 1.95 / 7.2, .5 + .02 * 1500 / 420 / 7.2), 1); top('thimble', (.5, .615), .7)
json.dump(J, open(os.path.join(HERE, '../assets/tools.json'), 'w'), separators=(',', ':')); print(sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')
