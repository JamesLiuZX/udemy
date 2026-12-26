"""The darkroom: what is done once to the photographs of props.py, after they are taken.

    python3 episodes/tell-your-boss/bake/finish.py [names]        (without names: every photograph that has not been here yet)

    1. the shadow pictures lose their haze: what the paper does everywhere is not a shadow
    2. the two writing tools lose the milk along their edges (a mirror of white paper that says "computer") and get a round, dark side instead
    3. the firm's name on both, in foil that has worn off where a hand holds it
A photograph that props.py takes again loses its mark `done` in props.json by itself, so it comes back here.
"""
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../assets/props'); FONT = os.path.join(HERE, '../assets/fonts/special-gothic-expanded.woff2')
P = os.path.join(OUT, 'props.json'); J = json.load(open(P)); load = lambda n: np.asarray(Image.open(os.path.join(OUT, n + '.webp')).convert('RGBA')).astype(float)
HAZE = dict(stampl=30, stampm=18, stamps=12, penroom=14, redroom=14)
rad = math.radians

def unmilk(a, name):
    """The body colour keeps its share of the three channels; whatever is white on top of that is the reflection. Most of it goes, and the paint under it is dark, as it is on a round side."""
    red = name.startswith('red'); r, g, b, al = (a[..., i] for i in range(4)); hot, k1, a1, a2 = (r, g, .333, .30) if red else (b, r, .40, .51); paint = (al > 0) & ((r - g > 12) & (g - b < 30) if red else (b - r > 13) & (b - g > 4)); out = a.copy(); shine = 0
    if not red:      # at its outermost edge the pen is a white mirror and no longer blue: there the form decides what is paint, not the colour
        z, f = barrel(name); steel = (z > 6.62) & (z < 7.04); hide = np.zeros(z.shape, bool); im = Image.new('L', (z.shape[1], z.shape[0]), 0); d = ImageDraw.Draw(im)
        for w, t, h, c in ((.30, .075, 4.4, (0, -.545, 8.8)), (.30, .22, .30, (0, -.47, 12.9))):
            q = np.array([[c[0] + i * w / 2, c[1] + j * t / 2, c[2] + k * h] for i in (-1, 1) for j in (-1, 1) for k in (0, 1)]); x, y = solid(name)(q); pts = sorted(zip(x, y)); hull = []
            for run in (pts, pts[::-1]):
                part = []
                for u in run:
                    while len(part) > 1 and (part[-1][0] - part[-2][0]) * (u[1] - part[-2][1]) - (part[-1][1] - part[-2][1]) * (u[0] - part[-2][0]) <= 0: part.pop()
                    part.append(u)
                hull += part[:-1]
            d.polygon(hull, fill=255, outline=255, width=3)
        hide = np.asarray(im) > 0; inside = ~np.isnan(z); paint = (al > 0) & np.where(hide | (inside & steel), False, paint | (inside & (np.abs(f) > 45))); shine = np.where(inside & ~hide & ~steel & (z > 4.55), np.exp(-(((np.nan_to_num(f) - SHINE[name]) / 5.5) ** 2)) * .42, 0)
    m = np.clip((k1 - a1 * hot) / (255 * (1 - a1)), 0, 1); q = np.maximum(hot - 255 * m, 100 if red else 78) * 1.10; w = 255 * m * (.13 if red else np.where(np.nan_to_num(z, nan=9) < 4.5, np.where(np.abs(np.nan_to_num(f)) < 62, .42, .13), .13)); tone = [q + w, q * a1 + w, q * a2 + w] if red else [q * a1 + w, q * a2 + w, q + w]
    for i, t in enumerate(tone): out[..., i] = np.where(paint, np.clip(t + (255 - t) * shine, 0, 255), a[..., i])
    return out

def solid(name):
    """A point of the tool as it was built in props.py (cm, standing upright) => x, y in its photograph. The same two cameras."""
    j = J[name]; R = j['R'] * 168; el, az = dict(pen=(50, -33), redpen=(46, -30), penroom=(56, -14), redroom=(52, -14))[name]; d = np.array([math.cos(rad(el)) * math.cos(rad(az)), math.cos(rad(el)) * math.sin(rad(az)), math.sin(rad(el))])
    v = np.cross([0, 0, 1], d); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); M = np.eye(3) + K + K @ K / (1 + d[2]); top = j['view'] == 'top'; see = np.array([0, 0, 1.]) if top else np.array([0, -math.cos(rad(34)), math.sin(rad(34))]); side = np.array([1., 0, 0]); up = np.cross(see, side); D = 2600 / R
    def at(p, world=False): p = p if world else p @ M.T; X, Y, Z = p @ side, p @ up, p @ see; k = R if top else 2600 / (D - Z); return j['ox'] + X * k, j['oy'] - Y * k
    at.d, at.M, at.see = d, M, see; return at
def facing(name):
    at = solid(name); d, see = at.d, at.see
    if name.startswith('red'): n = max((at.M @ np.array([math.cos(rad(30 + 60 * i)), math.sin(rad(30 + 60 * i)), 0]) for i in range(6)), key=lambda n: n @ see)
    else: n = see - (see @ d) * d; n /= np.linalg.norm(n)
    return at, d, n, np.cross(d, n)
def tool(name):
    """The side that looks at the camera, unrolled: (z along it, q round it, both in cm) => x, y in pixels."""
    at, d, n, e = facing(name)
    if name.startswith('red'): return lambda z, q: at(z[..., None] * d + n * .3464 + q[..., None] * e, True)
    r = .432; return lambda z, q: at(z[..., None] * d + n * r * np.cos(q / r)[..., None] + e * r * np.sin(q / r)[..., None], True)
def barrel(name):
    """For every pixel of the pen: how far up (cm) and at which angle round it (degrees, 0 looks at the camera)."""
    at, d, n, e = facing(name); j = J[name]; W, H = j['w'], j['h']; z = np.arange(1.92, 13.2, .0035); f = np.arange(-89.5, 89.6, .30); Z, F = np.meshgrid(z, f, indexing='ij'); r = np.interp(Z, [1.92, 2.15, 2.75, 4.4, 4.9, 6.7, 12.9, 13.2], [.34, .40, .418, .418, .43, .432, .42, .36])
    x, y = at(Z[..., None] * d + n * (r * np.cos(np.radians(F)))[..., None] + e * (r * np.sin(np.radians(F)))[..., None], True); a = np.full((H, W), np.nan); b = np.full((H, W), np.nan); xi, yi = np.round(x).astype(int), np.round(y).astype(int); ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H); a[yi[ok], xi[ok]] = Z[ok]; b[yi[ok], xi[ok]] = F[ok]
    for _ in range(3):
        for ax, st in ((0, 1), (0, -1), (1, 1), (1, -1)): q = np.roll(a, st, ax); p = np.roll(b, st, ax); hole = np.isnan(a) & ~np.isnan(q); a[hole] = q[hole]; b[hole] = p[hole]
    return a, b
SHINE = dict(pen=-20, penroom=24)

def imprint(a, name, text, z0, cap, colour, bus=False, seed=3):
    """Foil: letters laid round the tool, thin where it has been held. Written so that it can be read from the tip upwards."""
    S = 420; f = ImageFont.truetype(FONT, int(cap / .72 * S)); w = int(f.getlength(text)) + int(cap * S * (5.2 if bus else .4)); h = int(cap * S * 2); t = Image.new('L', (w, h), 0); g = ImageDraw.Draw(t); x0 = 0
    if bus:
        c = cap * S; y1 = h / 2 + c / 2; g.rounded_rectangle((0, y1 - c * 1.18, c * 2.5, y1 - c * .16), c * .16, fill=255); [g.rectangle((c * (.20 + i * .56), y1 - c * .98, c * (.60 + i * .56), y1 - c * .58), fill=0) for i in range(4)]; [(g.ellipse((c * (u - .28), y1 - c * .46, c * (u + .28), y1 + c * .10), fill=0), g.ellipse((c * (u - .20), y1 - c * .38, c * (u + .20), y1 + c * .02), fill=255)) for u in (.62, 1.90)]; x0 = c * 3.1
    g.text((x0, h / 2 + cap * S / 2), text, font=f, fill=255, anchor='ls'); T = np.asarray(t).astype(float) / 255; rng = np.random.default_rng(seed); H, W = a.shape[:2]
    big = np.asarray(Image.fromarray((rng.random((max(2, h // 26), max(2, w // 40))) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(float) / 255; fine = np.asarray(Image.fromarray((rng.random((h // 5, w // 9)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(float) / 255; T = T * np.clip(1.5 - 1.25 * np.clip(big * .72 + fine * .42 - .30, 0, 1) * 1.6, 0, 1)
    J_, I_ = np.mgrid[0:h:2, 0:w:2]; x, y = tool(name)(z0 + I_ / S, (J_ - h / 2) / S); V = T[::2, ::2]; ss = 1; xi, yi = np.floor(x * ss).astype(int), np.floor(y * ss).astype(int); fx, fy = x * ss - xi, y * ss - yi; acc = np.zeros((H, W)); n = np.zeros((H, W))
    for du, dv, wt in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        u, v = xi + du, yi + dv; ok = (u >= 0) & (u < W) & (v >= 0) & (v < H); np.add.at(acc, (v[ok], u[ok]), (V * wt)[ok]); np.add.at(n, (v[ok], u[ok]), wt[ok])
    k = np.where(n > .2, acc / np.maximum(n, .2), 0); k = k * (a[..., 3] > 250); lum = a[..., :3].max(-1) / max(1, np.percentile(a[..., :3].max(-1)[k > .4], 80) if (k > .4).any() else 1)
    for i in range(3): a[..., i] = a[..., i] * (1 - .92 * k) + np.clip(colour[i] * np.clip(lum, .35, 1.08), 0, 255) * .92 * k
    return a

KNOB = dict(stampstop=.68, stampmtop=.95, stampltop=1.27)      # radius of the handle seen from above, cm
def knob(a, name):
    """Seen from above, varnish mirrors the white room at its edge and a wooden handle turns to glass. The same cure as for the pens, in a circle."""
    j = J[name]; R = j['R'] * 168; H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; u = np.hypot(X - j['ox'], Y - j['oy']) / R / KNOB[name]; c = a[..., :3]; ring = (u > .42) & (u < .60); B = np.median(c[ring], axis=0); on = (u < 1.0); w = 1 / (255 - B); m = np.clip(((c - B * 1.12) * w).min(-1), 0, 1) * np.clip((u - .50) / .16, 0, 1); body = (c - 255 * m[..., None]) / np.maximum(1 - m[..., None], .25); body = np.clip(body, B * .55, B * 1.5); q = np.clip((u - .55) / .45, 0, 1); out = body * (1 - .52 * q[..., None] ** 2) + 255 * (m * .10)[..., None]; edge = np.clip((1.0 - u) * KNOB[name] * R / 1.5, 0, 1)[..., None]; k = edge * np.clip((u - .50) / .10, 0, 1)[..., None]; a = a.copy(); a[..., :3] = np.where(on[..., None], c * (1 - k) + out * k, c); return a

def finish(name):
    s = load(name + '-s'); hz = HAZE.get(name, 5); al = np.clip((s[..., 3] - hz) / (255 - hz), 0, 1) * 255; s[..., 3] = np.where(al < 1, 0, al)
    if name == 'redroom':      # a gap in the model, between the lead and the wood, let the light through
        x0, x1 = 118, 138; row = [np.nonzero(s[690:760, x, 3] > 45)[0] + 690 for x in (x0, x1)]; al = np.asarray(Image.fromarray(np.zeros(s.shape[:2], np.uint8))); im = Image.fromarray(al.copy()); ImageDraw.Draw(im).polygon([(x0, row[0].min()), (x1, row[1].min()), (x1, row[1].max()), (x0, row[0].max())], fill=int(np.percentile(s[690:760, x1, 3], 92))); im = np.asarray(im.filter(ImageFilter.GaussianBlur(1.4))).astype(float); s[..., 3] = np.maximum(s[..., 3], im)
    Image.fromarray(s.round().astype(np.uint8), 'RGBA').save(os.path.join(OUT, name + '-s.webp'), quality=70, method=5, alpha_quality=80)
    if name in ('pen', 'redpen', 'penroom', 'redroom'):
        a = unmilk(load(name), name)
        a = imprint(a, name, 'K.D.B.  TIMETABLE OFFICE', 4.6, .165, (238, 200, 128)) if name.startswith('red') else imprint(a, name, 'K.D.B.', 4.78, .185, (232, 236, 240), bus=True)
        Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=90, method=5, alpha_quality=92)
    if name in KNOB: Image.fromarray(np.clip(knob(load(name), name), 0, 255).round().astype(np.uint8), 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=88, method=5, alpha_quality=92)
    J[name]['done'] = 1; json.dump(J, open(P, 'w'), indent=0); print('finished', name, flush=True)

if __name__ == '__main__':
    for n in sys.argv[1:] or [n for n in J if not J[n].get('done')]: finish(n)
