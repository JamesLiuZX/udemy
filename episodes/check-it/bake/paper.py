"""The sheet that everything is printed on: cool, bright plate paper, damp when it went through the press. The edge of the copper has left a step in it, the wiper has left a film of ink, and somebody has left a thumb.
Run: python paper.py   ->   assets/paper.webp (1920 x 1080)"""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from graver import *  # noqa
A = Path(__file__).parent.parent / "assets"; W, H = 1920, 1080; sh = (H, W)
v = 1 + .010 * noise(sh, 420, 2, 2) + .0045 * noise(sh, 60, 3, 2); fib = np.random.default_rng(4).standard_normal(sh).astype(np.float32); v += .0062 * nd.gaussian_filter(fib, (.8, 1.5)) * 2.4 + .0050 * nd.gaussian_filter(np.random.default_rng(5).standard_normal(sh), 1.7) * 5
y, x = np.mgrid[0:H, 0:W].astype(np.float32); wob = 1.3 * noise(sh, 300, 8); r = 26.0; qx, qy = np.abs(x - W / 2) - (W / 2 - 46) + r, np.abs(y - H / 2 - 2) - (H / 2 - 40) + r
d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r + wob                                                       # outside > 0
gy, gx = np.gradient(nd.gaussian_filter(d, 1.5)); lit = gx * LIGHT[0] + gy * LIGHT[1]; step = np.exp(-((d - 1) / 3.6) ** 2); v += step * lit * .075 + np.exp(-((d - 7) / 5) ** 2) * -.010
ins = sm(3, -5, d); streak = noise((H, W), 90, 9, 2) * .5 + noise((H // 6 + 1, W), 34, 10, 2).repeat(6, 0)[:H] * .5; a = math.radians(24); xr, yr = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a)
g = noise((1700, 420), 24, 12, 3); st = nd.map_coordinates(g, [np.clip(yr * .72 + 640, 0, 1699), np.clip(xr * .12 + 60, 0, 419)], order=1); corner = np.clip((x / W * .55 + y / H * .75 - .62) * 1.5, 0, 1) + np.clip((.16 - x / W) * 2.2, 0, .3)
film = ins * (.003 + .017 * corner * (1 + .55 * st) + .003 * st); v -= np.clip(film, 0, .09); v -= ins * np.exp(-np.clip(-d, 0, None) / 9) * .016                             # ink stays in the corner of the step
T = np.ones(sh + (3,), np.float32) * PAPER * v[..., None] * 1.018; T *= np.exp(-film[..., None] * PIG['black'] * .10)
F = Fig(0, 0, W, H, k=1, ss=1, seed=9); R = np.random.default_rng(12)
for i in range(11): cx, cy, l, an = R.random() * W, R.random() * H, 20 + 90 * R.random() ** 2, .42 + R.normal(0, .5); F.stroke([(cx, cy), (cx + math.cos(an) * l * .5, cy + math.sin(an) * l * .5 + R.normal(0, 3)), (cx + math.cos(an) * l, cy + math.sin(an) * l)], [.1, .55, .1])
ink = F.ink * .24
# the thumb, in the margin below on the right
cx, cy = 1800, 930; u, w_ = (x - cx) * math.cos(-.62) - (y - cy) * math.sin(-.62), (x - cx) * math.sin(-.62) + (y - cy) * math.cos(-.62); e = np.sqrt((u / 47) ** 2 + (w_ / 68) ** 2); warp = 9 * noise(sh, 40, 21, 2)
rid = np.sin((np.where(w_ < 6, np.hypot(u * 1.2, w_ - 6), np.abs(u) * 1.2 + (w_ - 6) * .16) + warp) * 2 * np.pi / 6.3)
tm_ = sm(1.0, .5, e + .30 * noise(sh, 22, 22, 2)) * sm(-.25, .8, rid + .55 * noise(sh, 5, 23)); ink = np.maximum(ink, tm_ * .085)
T = T * (1 - ink[..., None]) + INK * ink[..., None]; im = Image.fromarray((np.clip(T, 0, 1) * 255 + .5).astype(np.uint8)); im.save(A / 'paper.webp', quality=92, method=6); print((A / 'paper.webp').stat().st_size // 1024, 'KB')
