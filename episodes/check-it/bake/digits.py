"""The big numerals: Rozha One (SIL OFL), cut again with the graver. Only the lines are kept; paper and colour are put under them while the film runs. Run: python digits.py -> assets/digits.webp, assets/digits.json"""
import sys, json
sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from graver import *  # noqa
from PIL import ImageDraw, ImageFont
A = Path(__file__).parent.parent / "assets"; FONT = str(A / "fonts/rozha.woff2"); EM = 460; ss = 2; cells = {}; f = ImageFont.truetype(FONT, EM * ss)
for ch in "0123456789%,./":
    l, t, r, b = f.getbbox(ch, anchor='ls'); pad = 14 * ss; w, h = (r - l + 2 * pad) // ss * ss, (b - t + 2 * pad) // ss * ss; im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).text((pad - l, pad - t), ch, 255, font=f, anchor='ls'); M = np.asarray(im, np.float32) / 255
    F = Fig(0, 0, w / ss, h / ss, k=1, ss=ss, seed=ord(ch)); S = Shape.__new__(Shape); S.F = F; S.win = (slice(0, h), slice(0, w)); S.X, S.Y = np.meshgrid(F.xs, F.ys); on = M > .5; S.dd = (nd.distance_transform_edt(on) - nd.distance_transform_edt(~on) - np.where(on, .5, -.5)).astype(np.float32); S.dd = nd.gaussian_filter(S.dd, .8); S.d = S.dd / ss; S.m = np.clip(.5 + S.dd, 0, 1); S._z = None; S.small = False
    z = np.minimum(S.z, 40 * ss) * .9; t_ = S.tone(z=z, rim=.35, rimw=.2); F.hatch(S, S.phi(90, .42, z=z), t_, pitch=6.4, lo=.10, hi=.66, jitter=.08, seed=2); F.hatch(S, S.phi(35, .3, z=z), t_, pitch=7.2, lo=.62, hi=.42, seed=3); F.contour(S, 2.0, 6.2)
    a = np.clip(F.ink, 0, 1).reshape(h // ss, ss, w // ss, ss).mean((1, 3)); cells[ch] = (a, (pad - l) / ss, (pad - t) / ss)
W = 1500; x = y = row = 0; at = {}
for ch, (a, ox, oy) in sorted(cells.items(), key=lambda q: -q[1][0].shape[0]):
    h, w = a.shape
    if x + w > W: x, y, row = 0, y + row + 2, 0
    at[ch] = [x, y, w, h, round(ox, 1), round(oy, 1)]; x += w + 2; row = max(row, h)
sheet = np.zeros((y + row, W, 4), np.uint8); sheet[..., :3] = (INK * 255).astype(int)
for ch, (a, _, _) in cells.items(): X, Y, w, h = at[ch][:4]; sheet[Y:Y + h, X:X + w, 3] = (a * 255 + .5).astype(int)
Image.fromarray(sheet, 'RGBA').save(A / 'digits.webp', quality=60, alpha_quality=82, method=6); (A / 'digits.json').write_text(json.dumps(dict(em=EM, at=at), separators=(',', ':'))); print((A / 'digits.webp').stat().st_size // 1024, 'KB', sheet.shape)
