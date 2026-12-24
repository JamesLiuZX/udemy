"""The gingham tablecloth of the film episodes/learn-with-ai, drawn thread by thread. Its squares are the film's ruler: one square is exactly 180 pixels in these files, 120 on the screen.

    python3 studio/blender/cloth.py            writes episodes/learn-with-ai/assets/cloth/*.webp

top.webp and side.webp are tiles of 8 x 8 squares that repeat without a seam. side is the same cloth seen 18 degrees above the table (sin 18 = .309 as deep as it is wide), the camera of the lamp.
top-dusk and side-dusk: the room light is off. top-lit and side-lit: the pool of lamp light on it. wall*.webp: the tiles behind the table, 1920 x 960, repeating to the side. creases.webp: the folds from the cupboard, light and shade only, laid over the cloth once.
"""
import os
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../episodes/learn-with-ai/assets/cloth'); os.makedirs(OUT, exist_ok=True)
Q, N, TH = 180, 8, 5                                                      # pixels to a square, squares to a tile, pixels to a thread
WHITE, BLUE = np.array([255, 255, 255.]), np.array([176, 201, 236.]); rnd = np.random.default_rng(12)
S = Q * N; n = S // TH; y, x = np.mgrid[0:S, 0:S]; i, j = x // TH, y // TH
band = lambda k: ((k * TH) // Q) % 2 == 0                                    # a coloured band one square wide, then a white one
slub = lambda: np.repeat(rnd.normal(0, 1, n), TH)                            # no two threads are quite the same
warp = np.where(band(i)[..., None], BLUE, WHITE) * (1 + .010 * slub()[None, :, None]); weft = np.where(band(j)[..., None], BLUE, WHITE) * (1 + .010 * slub()[:, None, None]); over = ((i + j) % 2 == 0)[..., None]
u, v = (x % TH + .5) / TH * 2 - 1, (y % TH + .5) / TH * 2 - 1; round_ = np.where(over[..., 0], u, v); bend = np.where(over[..., 0], v, u); shade = 1.012 - .050 * round_ ** 2 - .030 * bend ** 2 - .018 * np.where(over[..., 0], u, v)      # each thread is a small cylinder that dips under the next one, lit from the upper left
woven = np.where(over, warp, weft); mean = (warp + weft) / 2; both = mean * .76 + woven * .24; img = both * shade[..., None]
def blur(a, s):
    k = np.exp(-.5 * (np.arange(-int(3 * s) - 1, int(3 * s) + 2) / s) ** 2); k /= k.sum(); m = len(k) // 2; f = lambda b: np.apply_along_axis(lambda r: np.convolve(np.pad(r, m, mode='edge'), k, 'valid'), 1, b); return f(f(a).T).T
def smooth(sig):
    """Soft blotches that repeat with the tile."""
    f = np.fft.fft2(rnd.normal(0, 1, (S, S))); k = np.hypot(*np.meshgrid(np.fft.fftfreq(S), np.fft.fftfreq(S))); g = np.real(np.fft.ifft2(f * np.exp(-2 * (np.pi * k * sig) ** 2))); return g / g.std()
img = img * (1 + .006 * smooth(60) + .005 * smooth(16))[..., None]
def save(a, name, q=86): Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGB').save(os.path.join(OUT, name + '.webp'), quality=q, method=6); print(name, a.shape[1], a.shape[0], os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')
def dusk(a): g = a.mean(-1, keepdims=True); return (a * .78 + g * .22) / 255 * np.array([62, 80, 142.])      # the same cloth in the last blue light
H = 445; flat = np.asarray(Image.fromarray(np.clip(np.vstack([img, img, img]), 0, 255).astype(np.uint8)).resize((S, H * 3), Image.BOX), float)[H:2 * H]
lit = lambda a: a * np.array([1.05, .955, .735])                                 # lamp light or a torch on it, seen by an eye that has got used to the dark
save(img, 'top'); save(flat, 'side'); save(dusk(img), 'top-dusk'); save(dusk(flat), 'side-dusk'); save(lit(img), 'top-lit'); save(lit(flat), 'side-lit')

# the folds: a cloth that lay in a cupboard, folded in three one way and in half the other way, and was put on the table this morning
W, Hc = 1920, 1200; yy, xx = np.mgrid[0:Hc, 0:W].astype(float); h = np.zeros((Hc, W)); wob = lambda a, s: np.interp(a, np.linspace(0, a.max(), 24), np.cumsum(rnd.normal(0, s, 24)) * .6)
def fold(d, w, up): return up * np.where(d < 0, np.exp(d / w), np.exp(-d / (w * .8)))                                                   # a sharp ridge or valley that softens away from its line
for k, up in ((.335, 1.), (.672, -1.)): h += 5.4 * fold(xx - W * k - wob(yy, 1.0) + 3, 58, up)
h += 4.6 * fold(yy - Hc * .52 - wob(xx, 1.0), 52, 1.)
r2 = np.random.default_rng(5); soft = lambda s: np.asarray(Image.fromarray(blur(r2.normal(0, 1, (Hc // 12, W // 12)), s).astype(np.float32), 'F').resize((W, Hc), Image.BICUBIC), float)
for s, a in ((9, 6.5), (4, 1.6)): g = soft(s); h += a * g / g.std()
gy, gx = np.gradient(h); li = gx * .80 + gy * .62; li = blur(li, 1.2); a = np.clip(np.abs(li) * 255 * .78, 0, 58)        # rises towards the window: lighter; falls away: darker
rgb = np.where((li > 0)[..., None], np.array([255, 255, 255.]), np.array([40, 62, 118.])); al = np.where(li > 0, a * .9, a); edge = np.clip(np.minimum.reduce([xx, W - 1 - xx, yy, Hc - 1 - yy]) / 90, 0, 1); al = al * edge
Image.fromarray(np.dstack([rgb, al]).round().astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'creases.webp'), quality=80, method=6); print('creases', W, Hc, os.path.getsize(os.path.join(OUT, 'creases.webp')) // 1024, 'KB')

# the wall behind the table: glazed tiles in a running bond, each a little different, a pale joint between them
Tw, Thh = 240, 120; WW, WH = 1920, 960; yy, xx = np.mgrid[0:WH, 0:WW].astype(float); row = (yy // Thh).astype(int); sx = (xx + (row % 2) * Tw / 2) % WW; cx = (sx // Tw).astype(int); lx, ly = sx % Tw, yy % Thh
r3 = np.random.default_rng(3); tone, tiltx, tilty = (r3.normal(0, 1, (WH // Thh, WW // Tw))[row, cx] for _ in range(3)); d = np.minimum.reduce([lx, Tw - lx, ly, Thh - ly]); joint = np.clip((d - 2.2) / 1.6, 0, 1); rim = np.exp(-np.clip(d - 3, 0, None) / 4.5)
near_tl = (np.minimum(lx, ly) <= np.minimum(Tw - lx, Thh - ly)); glaze = 1 + .007 * tone + .020 * (tiltx * (lx / Tw - .5) + tilty * (ly / Thh - .5)) + rim * np.where(near_tl, .030, -.055); tile = np.array([240, 245, 251.])[None, None] * glaze[..., None]; grout = np.array([213, 222, 234.]) * (1 + .012 * r3.normal(0, 1, (WH, WW)))[..., None]
wall = tile * joint[..., None] + grout * (1 - joint[..., None]); save(wall, 'wall', 82); save(dusk(wall) * .92, 'wall-dusk', 82); save(lit(wall) * .97, 'wall-lit', 82)
