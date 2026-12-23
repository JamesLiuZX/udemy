"""Render sprites. See kit.py for the rules of the look.

    render.py phone coin                    draft into studio/blender/build/draft (420 px, 12 samples)
    render.py phone coin --final            studio/assets/sprites/<name>.png and index.json
    render.py --all --final | --missing --final | --list
    render.py --sheet [names] [--draft]     contact sheet: assets/sprites/contact.jpg, or build/draft/contact.jpg
    render.py --turn coin token             turntables: assets/sprites/<name>-turn.png and .json (36 frames, 480 px)
    options: --px 420 --samples 12 --threads 3 --out DIR
"""
import sys, os, time, json, argparse, subprocess, fcntl, glob, importlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from PIL import Image, ImageDraw, ImageFont
SPR = os.path.normpath(os.path.join(HERE, '../assets/sprites')); DRAFT = os.path.join(HERE, 'build/draft'); FONT = os.path.join(HERE, '../assets/fonts/IBMPlexSans-Medium.ttf')

def neutral(c):
    """Khronos PBR Neutral: base colours survive the light, only highlights are compressed."""
    x = c.min(-1, keepdims=True); c = c - np.where(x < .08, x - 6.25 * x * x, .04); peak = c.max(-1, keepdims=True); s = .76; d = 1 - s; new = 1 - d * d / (np.maximum(peak, s) + d - s); hot = peak > s; g = 1 - 1 / (.15 * (peak - new) + 1); return np.where(hot, c * np.where(hot, new / np.maximum(peak, 1e-6), 1) * (1 - g) + new * g, c)

def grade(rgba, mask=None, exposure=1.0, contrast=.10, tint=(.17, .135, .125), strength=.78):
    """Linear premultiplied RGBA -> 8 bit straight RGBA. mask = coverage of the object alone, so the shadow can be tinted a warm ink, softened and faded out before the edge of the frame."""
    a = np.clip(rgba[..., 3:], 0, 1); m = np.minimum(mask[..., None], a) if mask is not None else a; c = np.maximum(rgba[..., :3], 0) / np.maximum(m, 1e-3) * exposure; c = np.clip(neutral(c), 0, 1); c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
    s = c * c * (3 - 2 * c); c = c * (1 - contrast) + s * contrast
    if mask is None: return np.round(np.concatenate([c, a], -1) * 255).astype(np.uint8)
    sh = np.where(m < .999, (a - m) / np.maximum(1 - m, 1e-3), 0); sh = np.clip((sh - .03) / .97, 0, 1) * strength; ys, xs = np.where(m[..., 0] > .5); h, w = m.shape[:2]; R = max(np.ptp(xs), np.ptp(ys)) / 2; Y, X = np.mgrid[0:h, 0:w]
    d = np.hypot(np.maximum(np.maximum(xs.min() - X, X - xs.max()), 0), np.maximum(np.maximum(ys.min() - Y, Y - ys.max()), 0)) / R; e = np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y)) / R; f = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); sh = sh * (1 - f((d - .04) / .42) * .85)[..., None] * f(e / .09)[..., None]
    A = m + (1 - m) * sh; c = (c * m + np.array(tint) * (1 - m) * sh) / np.maximum(A, 1e-4); return np.round(np.clip(np.concatenate([c, A], -1), 0, 1) * 255).astype(np.uint8)

def read_exr(path):
    import bpy
    im = bpy.data.images.load(path); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1]

def shoot(name, px, samples, threads=0, floor=True):
    """Build, frame, render. Returns (8 bit RGBA image, camera, seconds)."""
    import bpy, kit
    t = time.time(); kit.fresh(); kit.REG[name]['fn'](); t1 = time.time(); cam = kit.studio(px, samples, threads, floor=floor); S = bpy.context.scene; exr = os.path.join(kit.BUILD, f'_{name}_{os.getpid()}.exr'); S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.color_depth = '16'; S.render.filepath = exr
    with quiet(): bpy.ops.render.render(write_still=True)
    a = read_exr(exr); g = coverage(exr) if floor else None; os.remove(exr); return grade(a, g, **kit.REG[name].get('grade', {})), cam, (t1 - t, time.time() - t1)

def coverage(exr):
    """Alpha of the object without its floor: a flat emission render, a second or two."""
    import bpy, kit
    S = bpy.context.scene; C = S.cycles; keep = C.samples, C.use_denoising, C.max_bounces, C.use_adaptive_sampling; m = bpy.data.materials.new('mask'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(e.outputs[0], o.inputs[0])
    fl = [q for q in S.objects if q.get('floor')]; [setattr(q, 'hide_render', True) for q in fl]; S.view_layers[0].material_override = m; C.samples = 24; C.use_denoising = False; C.max_bounces = 0; C.use_adaptive_sampling = False
    with quiet(): bpy.ops.render.render(write_still=True)
    a = read_exr(exr)[..., 3].copy(); C.samples, C.use_denoising, C.max_bounces, C.use_adaptive_sampling = keep; S.view_layers[0].material_override = None; [setattr(q, 'hide_render', False) for q in fl]; return np.clip(a, 0, 1)

class quiet:
    def __enter__(self): sys.stdout.flush(); self.o = os.dup(1); self.n = os.open(os.devnull, os.O_WRONLY); os.dup2(self.n, 1)
    def __exit__(self, *a): sys.stdout.flush(); os.dup2(self.o, 1); os.close(self.n); os.close(self.o)

def trim(im, margin):
    ys, xs = np.where(im[..., 3] > 3); h, w = im.shape[:2]; return max(0, xs.min() - margin), max(0, ys.min() - margin), min(w, xs.max() + 1 + margin), min(h, ys.max() + 1 + margin)

def sprite(name, px=420, samples=12, threads=0, out=DRAFT, final=False):
    import kit
    R = kit.REG[name]; im, cam, (tb, tr) = shoot(name, px, samples, threads); H, W = im.shape[:2]; x0, y0, x1, y1 = trim(im, max(4, px // 90)); im = im[y0:y1, x0:x1]; h, w = im.shape[:2]; os.makedirs(out, exist_ok=True); p = os.path.join(out, name + '.png'); Image.fromarray(im, 'RGBA').save(p)
    if final: subprocess.run(['pngquant', '--force', '--strip', '--speed', '1', '--quality', '92-100', '--output', p, '256', p], check=False)
    f = lambda q: [round((kit.project(cam, q)[0] * W - x0) / w, 4), round((kit.project(cam, q)[1] * H - y0) / h, 4)]; M = kit.META; V = kit.bounds(); g = M.get('anchor') or kit.Vector(((V[:, 0].min() + V[:, 0].max()) / 2, (V[:, 1].min() + V[:, 1].max()) / 2, 0))
    e = dict(file=name + '.png', w=w, h=h, anchor=f(g))
    if 'screen' in M: e['screen'] = [f(q) for q in M['screen']]
    if 'screenRatio' in M: e['screenRatio'] = M['screenRatio']
    if 'slots' in M: e['slots'] = {k: [f(q) for q in v] for k, v in M['slots'].items()}
    e['tags'] = R['tags']; index(out, {name: e}); print(f'{name:22s} {w}x{h}  {os.path.getsize(p) // 1024:5d} KB  build {tb:.1f}s render {tr:.1f}s', flush=True)

def index(out, add):
    p = os.path.join(out, 'index.json')
    with open(p + '.lock', 'w') as l:
        fcntl.flock(l, fcntl.LOCK_EX); d = json.load(open(p)) if os.path.exists(p) else {}; d.update(add); tmp = p + '.tmp'
        with open(tmp, 'w') as f: f.write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(d[k])}' for k in sorted(d)) + '\n}\n')
        os.replace(tmp, p)
    os.remove(p + '.lock') if os.path.exists(p + '.lock') else None

def turntable(name, px=480, samples=24, threads=0, n=36, cols=6, out=SPR):
    """The object turns once round z under fixed lights, no floor, so it can float anywhere."""
    import bpy, kit
    kit.fresh(); kit.REG[name]['fn'](); C = kit.bounds(); c = kit.Vector(((C[:, 0].min() + C[:, 0].max()) / 2, (C[:, 1].min() + C[:, 1].max()) / 2, 0)); parts = [o for o in bpy.context.scene.objects]; base = [o.matrix_world.copy() for o in parts]
    r = np.hypot(C[:, 0] - c.x, C[:, 1] - c.y).max(); z0, z1 = C[:, 2].min(), C[:, 2].max(); ghost = kit.mesh([(c.x + r * np.cos(a), c.y + r * np.sin(a), z) for a in np.linspace(0, 6.2832, 48) for z in (z0, z1)], [], name='ghost'); cam = kit.studio(px, samples, threads, floor=False); bpy.data.objects.remove(ghost); S = bpy.context.scene; S.render.use_persistent_data = True; S.render.resolution_x = S.render.resolution_y = px; cam.data.lens *= .96; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGBA'; frames = []; t = time.time()
    for i in range(n):
        T = kit.Matrix.Translation(c) @ kit.Matrix.Rotation(kit.TAU * i / n, 4, 'Z') @ kit.Matrix.Translation(-c)
        for o, b in zip(parts, base): o.matrix_world = T @ b
        S.render.filepath = os.path.join(kit.BUILD, f'_turn_{name}.exr')
        with quiet(): bpy.ops.render.render(write_still=True)
        frames.append(grade(read_exr(S.render.filepath)))
    os.remove(S.render.filepath); rows = -(-n // cols); sh = np.zeros((rows * px, cols * px, 4), np.uint8)
    for i, f in enumerate(frames): y, x = i // cols * px, i % cols * px; sh[y:y + px, x:x + px] = f
    p = os.path.join(out, f'{name}-turn.png'); Image.fromarray(sh, 'RGBA').save(p); subprocess.run(['pngquant', '--force', '--strip', '--speed', '1', '--quality', '90-100', '--output', p, '256', p], check=False); src = f'/studio/assets/sprites/{name}-turn.png'
    json.dump(dict(src=src, cols=cols, rows=rows, n=n, fw=px, fh=px), open(p[:-4] + '.json', 'w')); print(f'{name}-turn {n} frames {time.time() - t:.0f}s {os.path.getsize(p) // 1024} KB', flush=True)

def contact(names, src, out, cell=300, cols=8, bg='#ECEBE6', label=True):
    names = [n for n in names if os.path.exists(os.path.join(src, n + '.png'))]; rows = -(-len(names) // cols); lh = 26 if label else 0; im = Image.new('RGB', (cols * cell, rows * (cell + lh)), bg); d = ImageDraw.Draw(im); font = ImageFont.truetype(FONT, 15)
    for i, n in enumerate(names):
        s = Image.open(os.path.join(src, n + '.png')).convert('RGBA'); k = min((cell - 18) / s.width, (cell - 18) / s.height); s = s.resize((max(1, round(s.width * k)), max(1, round(s.height * k))), Image.LANCZOS); x, y = i % cols * cell, i // cols * (cell + lh); im.paste(s, (x + (cell - s.width) // 2, y + (cell - s.height) // 2 + 4), s)
        if label: d.text((x + cell / 2, y + cell + lh / 2 - 2), n, fill='#5b5f66', font=font, anchor='mm')
    im.save(out, quality=92); print(out, im.size)

if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('names', nargs='*'); [A.add_argument('--' + k, action='store_true') for k in ('final', 'all', 'missing', 'list', 'sheet', 'draft', 'turn')]; A.add_argument('--px', type=int); A.add_argument('--samples', type=int); A.add_argument('--threads', type=int, default=3); A.add_argument('--out'); A.add_argument('--cell', type=int, default=300); A.add_argument('--cols', type=int, default=8); A.add_argument('--bg', default='#ECEBE6'); o = A.parse_args()
    if o.sheet:
        src = o.out or (DRAFT if o.draft else SPR); have = json.load(open(os.path.join(src, 'index.json'))) if os.path.exists(os.path.join(src, 'index.json')) else {}; contact(o.names or list(have), src, os.path.join(src, 'contact.jpg'), o.cell, o.cols, o.bg); sys.exit()
    import kit
    for f in sorted(glob.glob(os.path.join(HERE, 'objects/*.py'))): importlib.import_module('objects.' + os.path.basename(f)[:-3])
    if o.list: print(' '.join(kit.REG)); sys.exit()
    if o.turn: [turntable(n, o.px or 480, o.samples or 24, o.threads) for n in o.names]; sys.exit()
    names = list(kit.REG) if o.all or o.missing else [m for n in o.names for m in ([k for k in kit.REG if k.startswith(n[:-1])] if n.endswith('*') else [n])]; out = o.out or (SPR if o.final else DRAFT)
    if o.missing: have = json.load(open(os.path.join(out, 'index.json'))) if os.path.exists(os.path.join(out, 'index.json')) else {}; names = [n for n in names if n not in have]
    for n in names:
        if n not in kit.REG: print('no such object:', n); continue
        try: sprite(n, o.px or (kit.REG[n].get('px', 1150) if o.final else 420), o.samples or (kit.REG[n].get('samples', 40) if o.final else 12), o.threads, out, o.final)
        except Exception as ex: import traceback; traceback.print_exc(); print('FAILED', n, ex, flush=True)
