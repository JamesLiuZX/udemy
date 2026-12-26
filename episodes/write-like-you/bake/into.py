"""The way INTO a photograph: a part of it as big as the screen, taken apart into what is far and what is near. The hole behind a figure is painted in, everything else is the photograph as it is.
    python into.py FULLSCANS assets [name ...]        needs numpy, pillow, opencv-python-headless; run photos.py first
Each entry: file (the full scan), corners (of the print in it), crop (in the straightened print, 16:9), layers from far to near: outline of the piece in the crop, depth (0 = the wall, 1 = as near as it gets).
Read the outlines off a grid; they may be out by a few pixels, GrabCut finds the edge."""
import sys, os, json, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3:]
ns = {'__name__': 'photos', '__file__': HERE + '/photos.py'}; a = sys.argv; sys.argv = ['photos.py', SRC, OUT]; exec(compile(open(HERE + '/photos.py').read(), 'photos.py', 'exec'), ns); sys.argv = a
R = lambda s: [tuple(int(v) for v in p.split(',')) for p in s.split()]
INTO = {
 'doorway': dict(file='nara-7829554.jpg', scale=3586 / 1920, crop=(1412, 868, 3332, 1948), layers=[
   dict(name='woman', depth=.45, cut=True, out=R('1720,312 1695,333 1690,355 1696,380 1702,402 1713,420 1694,434 1665,441 1650,455 1644,475 1647,505 1652,550 1648,594 1665,603 1655,630 1642,670 1632,720 1625,780 1620,830 1616,868 1675,905 1675,1030 1700,1042 1716,1040 1740,1060 1770,1079 1919,1079 1919,790 1908,740 1895,706 1870,682 1855,662 1875,650 1895,615 1911,580 1911,550 1895,495 1875,460 1850,434 1806,422 1770,420 1778,395 1783,370 1776,340 1755,317')),
   dict(name='trunk', depth=1, cut=False, out=R('1065,936 1078,926 1098,924 1090,905 1076,893 1076,885 1150,882 1226,881 1226,888 1205,905 1192,926 1232,932 1240,945 1240,890 1262,882 1310,862 1380,850 1450,842 1485,847 1550,857 1620,872 1675,905 1674,1000 1674,1079 1066,1079'))]),
}
for n, p in INTO.items():
    if (ONLY and n not in ONLY) or not os.path.exists(f'{SRC}/{p["file"]}'): continue
    P = ns['PRINTS'][n]; im = ns['warp'](cv2.imread(f'{SRC}/{p["file"]}'), [(x * p['scale'], y * p['scale']) for x, y in P['corners']]); t = ns['tone'](ns['grey'](im), P); H, W = t.shape; x0, y0, x1, y1 = p['crop']; c = t[y0:y1, x0:x1]; h, w = c.shape; print(n, W, H, 'crop', w, h)
    g8 = np.clip(c * 235 + 8, 0, 255).astype(np.uint8); hole = np.zeros((h, w), np.uint8); L = []; k3 = np.ones((3, 3), np.uint8)
    for l in p['layers']:
        m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(l['out'])], 1)
        if l['cut']:
            wide, tight = cv2.dilate(m, k3, iterations=9), cv2.erode(m, k3, iterations=9); q = np.where(wide > 0, cv2.GC_PR_BGD, cv2.GC_BGD).astype(np.uint8); q[(m > 0)] = cv2.GC_PR_FGD; q[tight > 0] = cv2.GC_FGD
            b = cv2.GaussianBlur(g8, (0, 0), 3); f = np.dstack([g8, b, cv2.convertScaleAbs(cv2.GaussianBlur(cv2.absdiff(g8, b), (0, 0), 3), alpha=3)]); cv2.grabCut(f, q, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); m = ((q == 1) | (q == 3)).astype(np.uint8); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, k3, iterations=2), cv2.MORPH_CLOSE, k3, iterations=4); a_, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
        hole |= m; L.append((l, m))
    # behind the figures: painted in at half size from the edges, then given the grain of the rest
    s = cv2.resize(g8, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); hs = cv2.dilate(cv2.resize(hole, (s.shape[1], s.shape[0]), interpolation=cv2.INTER_NEAREST), k3, iterations=3); fill = cv2.inpaint(s, hs, 6, cv2.INPAINT_TELEA); fill = cv2.resize(fill, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32); r = np.random.default_rng(3); fill += cv2.GaussianBlur(r.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 1.1) * 14
    M = cv2.GaussianBlur(cv2.dilate(hole, k3, iterations=5).astype(np.float32), (0, 0), 1.5); base = g8 * (1 - M) + fill * M
    cv2.imwrite(f'{OUT}/{n}-in.webp', np.clip(base, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 74]); info = dict(rect=[x0 / W, y0 / H, x1 / W, y1 / H], w=w, h=h, layers=[])
    for i, (l, m) in enumerate(L):
        al = cv2.GaussianBlur(cv2.erode(m, k3, iterations=1).astype(np.float32), (0, 0), 1.1); al[-3:] = m[-3:]; al[:, -3:] = m[:, -3:]; ys, xs = np.where(al > .02); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; g = Image.fromarray(g8[Y0:Y1, X0:X1]).convert('RGB'); g.putalpha(Image.fromarray(np.uint8(np.clip(al[Y0:Y1, X0:X1], 0, 1) * 255))); f = f'{n}-in-{l["name"]}.webp'; g.save(f'{OUT}/{f}', quality=76, method=6); info['layers'].append(dict(image=f, x=int(X0), y=int(Y0), depth=l['depth'])); print('  ', f, X1 - X0, Y1 - Y0, os.path.getsize(f'{OUT}/{f}'))
    J = json.load(open(f'{OUT}/photos.json')); J[n]['into'] = info; json.dump(J, open(f'{OUT}/photos.json', 'w'), separators=(',', ':')); print('  ', f'{n}-in.webp', os.path.getsize(f'{OUT}/{n}-in.webp'))
