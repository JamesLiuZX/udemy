"""Render the sprites. kit.py has the rules of the look and how to add an object.

    render.py phone coin                    drafts: 420 px, 8 samples, into studio/blender/build/draft
    render.py phone coin --final            finished: studio/assets/sprites/<name>.png, index.json updated
    render.py --all --final | --missing --final | --list | 'person-*' --final
    render.py --turn coin token             turntables: assets/sprites/<name>-turn.png and .json (36 frames of 480 px)
    render.py --sheet                       the catalogue by theme: assets/sprites/contact.jpg
    render.py --sheet [names] [--draft]     a plain grid of some of them, or of the drafts
    options: --px 420 --samples 8 --threads 3 --out DIR

A final takes the object at .86 of the px in its @obj line, with 6 samples and the denoiser (12 or 32 look the same from
a video's distance and cost two to five times as much; finely printed paper asks for 9). On four busy cores it takes 40 s to a minute.

index.json, one line per object. All positions are shares of the picture, 0..1:
    file, w, h     the picture, shadow included
    anchor         [x, y] where it touches the ground: put this point on the floor of the scene
    box            [x0, y0, x1, y1] the object without its shadow: use it for scale
    screen         its glass, four corners from top left, clockwise. screenRatio = width / height, screenRadius = corner radius / width
    slots          other blank places to write on, as {name: four corners}, and slotRatios {name: width / height}
    over           a second picture of what lies in front of the screen (fingers): draw it on top of the interface
    tags           words to search by
"""
import sys, os, time, json, argparse, subprocess, fcntl, glob, importlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from PIL import Image, ImageDraw, ImageFont
SPR = os.path.normpath(os.path.join(HERE, '../assets/sprites')); DRAFT = os.path.join(HERE, 'build/draft'); FONT = os.path.join(HERE, '../assets/fonts/IBMPlexSans-Medium.ttf')

def neutral(c):
    """Khronos PBR Neutral with a lighter toe: base colours survive the light, only highlights are compressed."""
    x = c.min(-1, keepdims=True); c = c - np.where(x < .08, x - 6.25 * x * x, .04) * .7; peak = c.max(-1, keepdims=True); s = .76; d = 1 - s; new = 1 - d * d / (np.maximum(peak, s) + d - s); hot = peak > s; g = 1 - 1 / (.15 * (peak - new) + 1); return np.where(hot, c * np.where(hot, new / np.maximum(peak, 1e-6), 1) * (1 - g) + new * g, c)

ramp = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
def _blur(a, r=1):
    p = np.pad(a, ((r, r), (r, r), (0, 0))); return sum(p[r + dy:p.shape[0] - r + dy, r + dx:p.shape[1] - r + dx] for dy in range(-r, r + 1) for dx in range(-r, r + 1))

def grade(rgba, cover=None, shadow=None, exposure=1.14, contrast=.12, tint=(.17, .135, .125), strength=.80, oval=None):
    """Linear premultiplied RGBA -> 8 bit straight RGBA. cover = what the object covers (glass counts as solid): it gives clean edges. shadow = darkness of the floor, 0..1: tinted a warm ink, softened and faded out before the frame ends. oval=(cx, cy, rx, ry), in shares of the frame: for a wide top that shades the whole floor, as an umbrella does."""
    a = np.clip(rgba[..., 3:], 0, 1); k = cover[..., None] if cover is not None else a; c = np.maximum(rgba[..., :3], 0) / np.maximum(a, 1e-3) * exposure; c = np.clip(neutral(c), 0, 1); c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
    s = c * c * (3 - 2 * c); c = c * (1 - contrast) + s * contrast; w = (k > .985).astype(float); o = np.where(w > 0, np.where(a > .97, 1, a), np.clip(a / np.maximum(k, 1e-3), 0, 1))
    for _ in range(2):  # edge pixels take the colour and the opacity of the solid pixels beside them
        b = _blur(w); q, z = _blur(c * w) / np.maximum(b, 1e-6), _blur(o * w) / np.maximum(b, 1e-6); new = (w == 0) & (b > 0) & (k > .004); c = np.where(new, q, c); o = np.where(new, z, o); w = np.where(new, 1, w)
    m = k * o
    if shadow is None: return np.round(np.concatenate([c, m], -1) * 255).astype(np.uint8)
    sh = np.clip((shadow[..., None] - .06) / .94, 0, 1) * strength; ys, xs = np.where(k[..., 0] > .5); h, w = k.shape[:2]; R = max(np.ptp(xs), np.ptp(ys)) / 2; Y, X = np.mgrid[0:h, 0:w]
    d = np.hypot(np.maximum(np.maximum(xs.min() - X, X - xs.max()), 0), np.maximum(np.maximum(ys.min() - Y, Y - ys.max()), 0)) / R; e = np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y)) / R; sh = sh * (1 - ramp((d - .02) / .44))[..., None] * ramp(e / .05)[..., None]
    if oval: sh = sh * (1 - ramp((np.hypot((X / w - oval[0]) / oval[2], (Y / h - oval[1]) / oval[3]) - .30) / .70))[..., None]
    A = m + (1 - m) * sh; c = (c * m + np.array(tint) * (1 - m) * sh) / np.maximum(A, 1e-4); return np.round(np.clip(np.concatenate([c, A], -1), 0, 1) * 255).astype(np.uint8)

def read_exr(path):
    import bpy
    im = bpy.data.images.load(path); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1]

def shot(exr):
    import bpy
    with quiet(): bpy.ops.render.render(write_still=True)
    return read_exr(exr)

def shoot(name, px, samples, threads=0, floor=True):
    """Build, frame, render. The object alone at full size, then its shadow at a third of the size: it is soft, and shadow catchers are slow. Returns (8 bit RGBA image, camera, seconds)."""
    import bpy, kit
    t = time.time(); kit.fresh(); kit.REG[name]['fn'](); t1 = time.time(); cam = kit.studio(px, samples, threads, floor=floor); S = bpy.context.scene; exr = os.path.join(kit.BUILD, f'_{name}_{os.getpid()}.exr'); S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.color_depth = '16'; S.render.filepath = exr; g = sh = None
    for q in kit.floors(): q.is_shadow_catcher = False; q.is_holdout = True   # the camera sees a hole, light still bounces off it
    Q = S.render; Q.use_persistent_data = os.environ.get('NOPERSIST') is None; Q.use_border = True; Q.use_crop_to_border = False; Q.border_min_x, Q.border_max_x, Q.border_min_y, Q.border_max_y = kit.META['_border']   # nothing to see elsewhere
    cpu = lambda: sum(os.times()[:2]); c0 = cpu(); a = shot(exr); G = kit.glassy(); c1 = cpu()
    if floor:
        g = coverage(exr)
        if not G: a[..., 3] = np.where(g > .985, 1, a[..., 3])
        sh = shade(exr, (g.shape[1], g.shape[0]), G); kit.META['_cpu'] = f'object {c1 - c0:.0f} shadow {cpu() - c1:.0f}'
    im = grade(a, g, sh, **kit.REG[name].get('grade', {}))
    if g is not None: ys, xs = np.where(g > .5); kit.META['_box'] = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    if 'over' in kit.META: kit.META['_over'] = over_layer(im, coverage(exr, kit.META['over']), cam)
    os.remove(exr); return im, cam, (t1 - t, time.time() - t1)

def shade(exr, size, glass=(), pct=34):
    """How dark the floor is, 0..1. The camera does not see the object in this pass, only its shadow, so the shadow runs on underneath it and meets its edge cleanly."""
    import bpy, kit
    S = bpy.context.scene; C = S.cycles; keep = C.samples; m = bpy.data.materials.new('plain'); S.view_layers[0].material_override = m; S.render.resolution_percentage = pct; C.samples = 6; S.render.use_border = False; solid = [q for q in S.objects if q.type == 'MESH' and not q.get('floor') and q not in glass]
    for q in kit.floors(): q.is_holdout = False; q.is_shadow_catcher = True
    for q in glass: q.hide_render = True
    for q in solid: q.visible_camera = False
    v = np.clip(shot(exr)[..., 3:], 0, 1); S.render.resolution_percentage = 100; S.render.use_border = True; C.samples = keep; S.view_layers[0].material_override = None
    for q in kit.floors(): q.is_shadow_catcher = False; q.is_holdout = True
    for q in glass: q.hide_render = False
    for q in solid: q.visible_camera = True
    v = _blur(v) / _blur(np.ones_like(v)); return np.clip(np.asarray(Image.fromarray(v[..., 0].astype(np.float32)).resize(size, Image.BICUBIC)), 0, 1)

def over_layer(im, cov, cam):
    """What sits in front of the screen (fingers) plus the shade they cast on it, so an interface can be slipped in between."""
    import kit
    if 'screen' not in kit.META:   # no page to shade: only what stands in front of an opening
        k = (cov > .985)[..., None].astype(float); c = np.where(k > 0, im[..., :3], np.clip(_blur(im[..., :3] * k) / np.maximum(_blur(k), 1e-6), 0, 255)); return np.dstack([c, np.round(cov * 255)]).round().astype(np.uint8)
    h, w = cov.shape; q = [kit.project(cam, p) for p in kit.META['screen']]; m = Image.new('L', (w * 2, h * 2)); ImageDraw.Draw(m).polygon([(x * w * 2, y * h * 2) for x, y in q], fill=255); inside = np.asarray(m.resize((w, h), Image.LANCZOS)) / 255. * (im[..., 3] > 250);   # the square corner of the page can stick out beyond the round corner of the device
    L = im[..., :3].astype(float).mean(-1) / 255; ref = np.percentile(L[(inside > .99) & (cov < .01)], 80)
    pad = _blur(_blur(np.dstack([(inside > .02).astype(float)]), 2))[..., 0] > 0; a = cov * pad; sh = np.clip(1 - L / ref, 0, 1) * inside * (cov < .5); A = np.maximum(a, sh * (1 - a)); c = np.where((cov > .5)[..., None], im[..., :3], 25); edge = (cov > .02) & (cov <= .985); c = np.where(edge[..., None], np.clip(_blur(im[..., :3] * (cov > .985)[..., None].astype(float)) / np.maximum(_blur((cov > .985)[..., None].astype(float)), 1e-6), 0, 255), c)
    return np.dstack([c, np.round(A * 255)]).round().astype(np.uint8)

def coverage(exr, only=None, hide=()):
    """What the object covers, glass included (or the parts in `only`, where nothing hides them): a flat render, a second or two."""
    import bpy, kit
    S = bpy.context.scene; C = S.cycles; keep = C.samples, C.use_denoising, C.max_bounces, C.use_adaptive_sampling; m = bpy.data.materials.new('mask'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(e.outputs[0], o.inputs[0])
    hid = [q for q in S.objects if q.type == 'MESH' and only is not None and q not in only and not q.get('floor')]; [setattr(q, 'is_holdout', True) for q in hid]; [setattr(q, 'hide_render', True) for q in hide]; S.view_layers[0].material_override = m; C.samples = 14; C.use_denoising = False; C.max_bounces = 0; C.use_adaptive_sampling = False
    a = shot(exr)[..., 3].copy(); C.samples, C.use_denoising, C.max_bounces, C.use_adaptive_sampling = keep; S.view_layers[0].material_override = None; [setattr(q, 'is_holdout', False) for q in hid]; [setattr(q, 'hide_render', False) for q in hide]; return np.clip(a, 0, 1)

class quiet:
    def __enter__(self): sys.stdout.flush(); self.o = os.dup(1); self.n = os.open(os.devnull, os.O_WRONLY); os.dup2(self.n, 1)
    def __exit__(self, *a): sys.stdout.flush(); os.dup2(self.o, 1); os.close(self.n); os.close(self.o)

def trim(im, margin):
    ys, xs = np.where(im[..., 3] > 1); h, w = im.shape[:2]; return max(0, xs.min() - margin), max(0, ys.min() - margin), min(w, xs.max() + 1 + margin), min(h, ys.max() + 1 + margin)

def save(im, p, final=True):
    """Full colour PNG. A 256 colour palette is a third of the size, but it draws rings into the soft shadows. The lowest bit of the paint is dropped: nobody sees it and it does not compress."""
    im = im.copy(); im[im[..., 3] == 0] = 0
    if final: im[..., :3] = np.minimum((im[..., :3].astype(int) + 1) & ~1, 254)
    t = f'{p}.{os.getpid()}.part'; Image.fromarray(im, 'RGBA').save(t, format='PNG', optimize=final); os.replace(t, p)   # in one move: a film may be reading the old one

def sprite(name, px=420, samples=12, threads=0, out=DRAFT, final=False):
    import kit
    R = kit.REG[name]; im, cam, (tb, tr) = shoot(name, px, samples, threads); H, W = im.shape[:2]; x0, y0, x1, y1 = trim(im, max(4, px // 90)); im = im[y0:y1, x0:x1]; h, w = im.shape[:2]; os.makedirs(out, exist_ok=True); p = os.path.join(out, name + '.png'); save(im, p, final)
    f = lambda q: [round((kit.project(cam, q)[0] * W - x0) / w, 4), round((kit.project(cam, q)[1] * H - y0) / h, 4)]; M = kit.META; V = kit.bounds(); g = M.get('anchor') or kit.Vector(((V[:, 0].min() + V[:, 0].max()) / 2, (V[:, 1].min() + V[:, 1].max()) / 2, 0))
    e = dict(file=name + '.png', w=w, h=h, anchor=f(g))
    if '_box' in M: b = M['_box']; e['box'] = [round((b[0] - x0) / w, 4), round((b[1] - y0) / h, 4), round((b[2] - x0) / w, 4), round((b[3] - y0) / h, 4)]
    if 'screen' in M: e['screen'] = [f(q) for q in M['screen']]
    for k in ('screenRatio', 'screenRadius'): e.update({k: M[k]} if k in M else {})
    if 'slots' in M: e['slots'] = {k: [f(q) for q in v] for k, v in M['slots'].items()}; e['slotRatios'] = ratios(M['slots'])
    if '_over' in M:
        q = os.path.join(out, name + '-over.png'); save(M['_over'][y0:y1, x0:x1], q, final); e['over'] = name + '-over.png'
    e['tags'] = R['tags']; index(out, {name: e}); print(f'{name:22s} {w}x{h}  {os.path.getsize(p) // 1024:5d} KB  build {tb:.1f}s render {tr:.1f}s cpu {sum(os.times()[:2]):.0f}s ({M.get("_cpu", "")})', flush=True)

def ratios(slots): return {k: round(((v[1] - v[0]).length + (v[2] - v[3]).length) / ((v[3] - v[0]).length + (v[2] - v[1]).length), 4) for k, v in slots.items()}   # width over height, on the object itself

def index(out, add):
    p = os.path.join(out, 'index.json')
    with open(p + '.lock', 'w') as l:
        fcntl.flock(l, fcntl.LOCK_EX); d = json.load(open(p)) if os.path.exists(p) else {}; d.update(add); tmp = p + '.tmp'
        with open(tmp, 'w') as f: f.write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(d[k])}' for k in sorted(d)) + '\n}\n')
        os.replace(tmp, p)
    os.remove(p + '.lock') if os.path.exists(p + '.lock') else None

def turntable(name, px=480, samples=9, threads=0, n=36, cols=6, out=SPR):
    """The object spins upright round z under fixed lights, no shadow, so it can float anywhere. An object registered with half=True looks the same from behind: its frames cover half a turn, twice as smooth, and still loop."""
    import bpy, kit
    R = kit.REG[name]; kit.fresh(); (R.get('turn') or R['fn'])(); C = kit.bounds(); c = kit.Vector(((C[:, 0].min() + C[:, 0].max()) / 2, (C[:, 1].min() + C[:, 1].max()) / 2, 0)); parts = [o for o in bpy.context.scene.objects]; base = [o.matrix_world.copy() for o in parts]; deg = 180 if R.get('half') else 360
    r = np.hypot(C[:, 0] - c.x, C[:, 1] - c.y).max(); z0, z1 = C[:, 2].min(), C[:, 2].max(); ghost = kit.mesh([(c.x + r * np.cos(a), c.y + r * np.sin(a), z) for a in np.linspace(0, 6.2832, 48) for z in (z0, z1)], [], name='ghost'); cam = kit.studio(px, samples, threads, floor=False); bpy.data.objects.remove(ghost); under = kit.mesh([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)], kit.mat('white', 'paper', .80), name='floor'); under['floor'] = 1; under.location = (c.x, c.y, z0 - .03 * r); under.visible_camera = False;   # an unseen floor: metal needs something bright below it to reflect
    S = bpy.context.scene; S.render.use_persistent_data = True; S.render.resolution_x = S.render.resolution_y = px; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = os.path.join(kit.BUILD, f'_turn_{name}_{os.getpid()}.exr'); sh = None; rows = -(-n // cols); t = time.time(); sh = np.zeros((rows * px, cols * px, 4), np.uint8)
    for i in range(n):
        T = kit.Matrix.Translation(c) @ kit.Matrix.Rotation(kit.rad(deg * i / n), 4, 'Z') @ kit.Matrix.Translation(-c)
        for o, b in zip(parts, base): o.matrix_world = T @ b
        y, x = i // cols * px, i % cols * px; sh[y:y + px, x:x + px] = grade(shot(S.render.filepath), coverage(S.render.filepath))
    os.remove(S.render.filepath); p = os.path.join(out, f'{name}-turn.png'); save(sh, p)
    json.dump(dict(src=f'/studio/assets/sprites/{name}-turn.png', cols=cols, rows=rows, n=n, fw=px, fh=px, degrees=deg), open(p[:-4] + '.json', 'w')); print(f'{name}-turn {n} frames {time.time() - t:.0f}s {os.path.getsize(p) // 1024} KB cpu {sum(os.times()[:2]):.0f}s', flush=True)

def contact(names, src, out, cell=300, cols=8, bg='#ECEBE6', label=True):
    names = [n for n in names if os.path.exists(os.path.join(src, n + '.png'))]; rows = -(-len(names) // cols); lh = 26 if label else 0; im = Image.new('RGB', (cols * cell, rows * (cell + lh)), bg); d = ImageDraw.Draw(im); font = ImageFont.truetype(FONT, 15)
    for i, n in enumerate(names):
        s = Image.open(os.path.join(src, n + '.png')).convert('RGBA'); k = min((cell - 18) / s.width, (cell - 18) / s.height); s = s.resize((max(1, round(s.width * k)), max(1, round(s.height * k))), Image.LANCZOS); x, y = i % cols * cell, i // cols * (cell + lh); im.paste(s, (x + (cell - s.width) // 2, y + (cell - s.height) // 2 + 4), s)
        if label: d.text((x + cell / 2, y + cell + lh / 2 - 2), n, fill='#5b5f66', font=font, anchor='mm')
    im.save(out, quality=92); print(out, im.size)

GROUPS = {   # the order of the contact sheet. Anything not named here lands under "More"
    'People': 'person-red person-blue person-green person-white person-ink person-sand person-sky person-suit crowd bicycle-messenger robot',
    'Shares and registers': 'certificate certificate-split certificates-low certificates-mid certificates-tower paper-pile register-open register-closed cabinet-closed cabinet-open archive-box id-card ticket ballot-box',
    'Money': 'coin coins-low coins-high banknotes gold-bars piggy wallet card',
    'Tokens and chains': 'token tokens chain cube-chain hardware-wallet',
    'Custody and access': 'vault vault-closed safe padlock padlock-open key shield gate truck',
    'Places': 'exchange bank office house shop',
    'Screens and machines': 'phone phone-hand laptop monitor server calculator plug gear',
    'Paperwork': 'document invoice receipt envelope envelope-open inbox-tray folder clipboard calendar newspaper newspaper-blank books',
    'On the desk': 'desk typewriter telephone stamp stamp-pad pen pencil nameplate magnifier bulb mug plant briefcase clock hourglass',
    'Signs and signals': 'sign board chat-bubble chat-bubble-blank traffic-light-red traffic-light-amber traffic-light-green button-red bell gavel scales scales-tilted target arrow-up bar-blocks pie-blocks funnel dominoes magnet ladder umbrella globe',
}

def catalogue(src, out, cell=200, cols=12, bg='#ECEBE6'):
    """The whole library on one sheet: by theme, every object on the same ground line, what can be written on in blue."""
    I = json.load(open(os.path.join(src, 'index.json'))); rest = [n for n in I if not any(n in g.split() for g in GROUPS.values())]; G = [(t, [n for n in g.split() if n in I]) for t, g in {**GROUPS, 'More': ' '.join(rest)}.items()]; G = [(t, g) for t, g in G if g]
    font = lambda size, w='Regular': ImageFont.truetype(os.path.join(HERE, '../assets/fonts', f'IBMPlexSans-{w}.ttf'), size); f1, f2, f3, f4 = font(17, 'SemiBold'), font(14), font(12), font(34, 'SemiBold')
    left, top, rh = 210, 108, cell + 12; rows = sum(-(-len(g) // cols) for _, g in G); im = Image.new('RGB', (left + cols * cell + 30, top + rows * rh + len(G) * 18 + 20), bg); d = ImageDraw.Draw(im); y = top
    d.text((30, 34), 'Miniature set', fill='#22252B', font=f4); d.text((im.width - 30, 60), f'{len(I)} objects, one lens, one light. Blue: blank areas a scene can write on.', fill='#5B5F66', font=f2, anchor='rs')
    for t, g in G:
        d.line([(30, y), (im.width - 30, y)], fill='#CFCBC1', width=1); d.multiline_text((30, y + 16), t.replace(' and ', '\nand '), fill='#22252B', font=f1, spacing=4)
        for i, n in enumerate(g):
            m = I[n]; s = Image.open(os.path.join(src, m['file'])).convert('RGBA'); x0, y0, x1, y1 = m.get('box', [0, 0, 1, 1]); bw, bh = (x1 - x0) * m['w'], (y1 - y0) * m['h']; k = min(cell * .84 / bw, (cell - 50) * .97 / bh); s = s.resize((max(1, round(m['w'] * k)), max(1, round(m['h'] * k))), Image.LANCZOS)
            cx, base = left + (i % cols + .5) * cell, y + (i // cols) * rh + cell - 38; im.paste(s, (round(cx - (x0 + x1) / 2 * m['w'] * k), round(base - y1 * m['h'] * k)), s); d.text((cx, base + 22), n, fill='#3C4048', font=f2, anchor='mm'); w = (['screen'] if 'screen' in m else []) + list(m.get('slots', {}))
            if w: d.text((cx, base + 38), ', '.join(w), fill='#2447D6', font=f3, anchor='mm')
        y += -(-len(g) // cols) * rh + 18
    im.save(out, quality=91); print(out, im.size, len(I), 'objects')

if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('names', nargs='*'); [A.add_argument('--' + k, action='store_true') for k in ('final', 'all', 'missing', 'list', 'sheet', 'draft', 'turn')]; A.add_argument('--px', type=int); A.add_argument('--samples', type=int); A.add_argument('--threads', type=int, default=3); A.add_argument('--out'); A.add_argument('--cell', type=int, default=300); A.add_argument('--cols', type=int, default=8); A.add_argument('--bg', default='#ECEBE6'); o = A.parse_args()
    if o.sheet:
        src = o.out or (DRAFT if o.draft else SPR); have = json.load(open(os.path.join(src, 'index.json'))) if os.path.exists(os.path.join(src, 'index.json')) else {}; contact(o.names or list(have), src, os.path.join(src, 'contact.jpg'), o.cell, o.cols, o.bg) if o.names or o.draft else catalogue(src, os.path.join(src, 'contact.jpg')); sys.exit()
    import kit
    for f in sorted(glob.glob(os.path.join(HERE, 'objects/*.py'))): importlib.import_module('objects.' + os.path.basename(f)[:-3])
    if o.list: print(' '.join(kit.REG)); sys.exit()
    if o.turn: [turntable(n, o.px or 480, o.samples or 9, o.threads, out=o.out or SPR) for n in o.names]; sys.exit()
    names = list(kit.REG) if o.all or o.missing else [m for n in o.names for m in ([k for k in kit.REG if k.startswith(n[:-1])] if n.endswith('*') else [n])]; out = o.out or (SPR if o.final else DRAFT)
    if o.missing: have = json.load(open(os.path.join(out, 'index.json'))) if os.path.exists(os.path.join(out, 'index.json')) else {}; names = [n for n in names if n not in have]
    for n in names:
        if n not in kit.REG: print('no such object:', n); continue
        try: sprite(n, o.px or (round(kit.REG[n].get('px', 880) * .86) if o.final else 420), o.samples or (kit.REG[n].get('samples', 6) if o.final else 8), o.threads, out, o.final)
        except Exception as ex: import traceback; traceback.print_exc(); print('FAILED', n, ex, flush=True)
