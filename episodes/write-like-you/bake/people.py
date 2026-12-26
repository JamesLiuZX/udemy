"""People of whom there is no photograph, because we made them up: drawn in white pencil on the dark card. A white pencil draws the light and leaves the dark alone.
Somebody sat for each of them, long ago, in a photograph that is in the public domain (assets/credits.json); this turns the light in it into strokes, in the order in which a hand would make them: the outline first, then the shading, patch by patch.
    python people.py PICTURES assets [name ...] [--show out.png]        needs numpy, scipy, opencv-python-headless, numba
Written to assets/<name>.bin: for every stroke n (uint8), x, y (uint16), pressure (uint8), then n - 1 times dx, dy (int8), width (uint8, tenths). The drawing is `wide` units wide."""
import sys, os, json, numpy as np, cv2
from numba import njit
from scipy import ndimage as ni
R = lambda s: [tuple(float(v) for v in p.split(',')) for p in s.split()]
E = lambda x, y, a, b, n=40: [(x + a * np.cos(t), y + b * np.sin(t)) for t in np.linspace(-2.2, 4.4, n)]
SRC, OUT = sys.argv[1], sys.argv[2]; SHOW = sys.argv[sys.argv.index('--show') + 1] if '--show' in sys.argv else None; ONLY = [a for a in sys.argv[3:] if a != '--show' and a != SHOW]
# crop: x0, y0, x1, y1 in the picture; wide: how wide the drawing is, in units of the page. lo, hi: what stays bare card, what is as white as the pencil gets.
# All outlines in units of the drawing: out: the figure (nothing outside it is drawn). fine: where the strokes are short and thin (faces, hands). hair: dark things of which only the shine is drawn. more: [(outline, gain)]
# pen: [(line, pressure)] lines that a hand must not miss (the rim of a pair of glasses). lift: [(outline, amount)] dark places that need some light before all this (eyes). fade: from here on down the drawing is let go, as one does when the face is done
PEOPLE = {
 'dot': dict(file='tel3840.jpg', crop=(0, 0, 3840, 3073), wide=1500, lo=.30, hi=.90, gamma=1.05, fade=(960, 1330),
   out=R('556,215 548,160 575,100 640,70 740,38 790,36 870,58 930,88 960,108 1000,105 1040,125 1060,150 1100,178 1150,185 1180,200 1190,245 1200,320 1240,345 1262,395 1255,435 1230,470 1215,520 1200,560 1165,598 1100,615 1000,640 975,655 970,690 975,820 1010,860 1100,950 1190,1050 1220,1120 1232,1200 460,1200 412,1090 440,1040 400,1000 340,920 305,840 292,750 296,690 330,630 370,595 405,580 425,585 445,625 457,685 440,707 410,712 375,745 357,800 357,850 380,900 430,950 485,980 560,900 640,830 680,815 668,765 640,755 590,748 540,730 508,705 500,690 510,660 475,610 480,590 470,570 475,545 480,520 460,505 490,455 520,405 530,380 518,350 525,300 535,260'),
   fine=[R('556,215 700,230 740,420 700,640 660,760 540,740 480,640 450,500 510,380')], hair=[R('556,215 548,160 575,100 740,38 960,108 1180,200 1262,395 1200,560 1000,640 800,640 760,560 740,420 700,290 640,215')],
   more=[(R('560,900 680,815 960,850 1240,1060 1240,1210 440,1210 400,1040'), .74)]),
 'customer': dict(file='glasses.jpg', crop=(115, 320, 1101, 1510), wide=1200, lo=.35, hi=.93, gamma=1.55, fade=(1010, 1250),
   out=R('390,249 429,203 483,156 545,117 564,90 608,62 655,34 709,30 756,53 810,100 845,146 882,168 884,199 923,249 955,335 938,376 895,388 902,436 898,506 859,555 831,566 824,586 804,617 824,639 846,708 874,754 913,801 983,848 1054,902 1108,965 1155,1043 1178,1138 1169,1231 1075,1309 951,1371 795,1418 608,1434 405,1418 249,1387 125,1294 76,1169 84,1060 123,980 185,918 263,871 357,840 443,803 447,789 396,732 365,679 348,609 348,530 352,460 355,390 363,327'),
   pen=[(E(393, 453, 53, 45), .8), (E(557, 456, 56, 47), .9), (R('444,442 470,434 502,440'), .8), (R('612,460 690,456 775,446'), .9), (R('566,436 578,430 590,436'), .9), (R('404,436 412,431 420,436'), .8)],
   lift=[(R('352,415 440,415 440,495 352,495'), .16), (R('505,420 605,420 605,500 505,500'), .16)],
   fine=[R('390,249 545,125 732,234 795,421 834,514 795,623 701,732 545,795 452,779 374,686 351,545 355,390')], hair=[R('545,117 655,36 756,55 881,171 954,335 891,386 857,296 795,187 701,125')]),
}
PX = 1100                                                           # the picture is read at this width

@njit(cache=True)
def draw(cov, x, y, w, p):                                          # a soft dab of a stroke
    H, W = cov.shape; r = int(w * 1.6) + 1
    for j in range(max(0, int(y) - r), min(H, int(y) + r + 1)):
        for i in range(max(0, int(x) - r), min(W, int(x) + r + 1)):
            d = ((i - x) ** 2 + (j - y) ** 2) ** .5; v = p * min(1., max(0., (w * .5 + .7 - d)))
            if v > cov[j, i]: cov[j, i] = v
@njit(cache=True)
def shade(T, ang, F, G, seed, lmin, lmax, w0, stop, n=9000):
    H, W = T.shape; np.random.seed(seed); cov = np.zeros((H, W), np.float32); out = []; miss = 0; tmp = np.zeros((H, W), np.float32)
    for k in range(n * 30):
        if len(out) >= n or miss > 3000: break
        bx = by = 0; best = -1.
        for q in range(26):
            x = np.random.random() * (W - 3) + 1; y = np.random.random() * (H - 3) + 1; v = T[int(y), int(x)] - cov[int(y), int(x)]
            if v > best: best = v; bx, by = x, y
        if best < stop: miss += 1; continue
        P = [(bx, by)]; f = F[int(by), int(bx)]; L = (lmin + (lmax - lmin) * np.random.random() * (.55 + .45 * T[int(by), int(bx)])) * f; tone = 0.; m = 0; ph = np.random.random() * 6.28
        for s in (1., -1.):
            x, y = bx, by; dx0 = dy0 = 0.; run = 0.; Q = []
            while run < L * .5:
                a = ang[int(y), int(x)]; dx, dy = np.cos(a) * s, np.sin(a) * s
                if dx * dx0 + dy * dy0 < 0: dx, dy = -dx, -dy
                if run > 0: dx, dy = dx * .45 + dx0 * .55, dy * .45 + dy0 * .55; z = (dx * dx + dy * dy) ** .5; dx /= z; dy /= z
                x += dx * 2.4; y += dy * 2.4; dx0, dy0 = dx, dy
                if x < 1 or y < 1 or x >= W - 2 or y >= H - 2: break
                if T[int(y), int(x)] - cov[int(y), int(x)] < stop * .35: break
                Q.append((x, y)); run += 2.4
            P = [q for q in Q[::-1]] + P if s > 0 else P + Q
        if len(P) < 4: miss += 1; draw(cov, bx, by, 1.2, .3); continue
        for (x, y) in P: tone += T[int(y), int(x)]; m += 1
        tone /= m; w = w0 * (.72 + .5 * tone) * G[int(by), int(bx)]
        for i in range(len(P)): u = i / (len(P) - 1); draw(cov, P[i][0], P[i][1], w, min(1., (.30 + .80 * tone) * (1 - .35 * abs(2 * u - 1) ** 3)))
        out.append((tone, w, P)); miss = 0
    return out, cov

def contours(g, M, low, minlen):
    e = cv2.Canny(np.uint8(np.clip(g, 0, 1) * 255), 22, 58, L2gradient=True); e[ni.binary_dilation(M < .5, iterations=2)] = 0; e[int(low):] = 0; lab, n = ni.label(e, np.ones((3, 3))); out = []
    for i, sl in enumerate(ni.find_objects(lab)):
        if sl is None: continue
        ys, xs = np.where(lab[sl] == i + 1); ys += sl[0].start; xs += sl[1].start
        if len(xs) < minlen: continue
        S = {(int(a), int(b)) for a, b in zip(xs, ys)}; nb = lambda p: [(p[0] + a, p[1] + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and (p[0] + a, p[1] + b) in S]
        while len(S) >= minlen:
            st = min(S, key=lambda p: (len(nb(p)), p[1])); P = [st]; S.discard(st); d = None
            while True:
                N = nb(P[-1])
                if not N: break
                if d: N.sort(key=lambda q: -((q[0] - P[-1][0]) * d[0] + (q[1] - P[-1][1]) * d[1]))
                q = N[0]; S.discard(q); P.append(q); b = P[max(0, len(P) - 5)]; d = (q[0] - b[0], q[1] - b[1])
            if len(P) >= minlen: out.append(P)
    return out
def smooth(P, s): P = np.float32(P); return np.stack([ni.gaussian_filter1d(P[:, i], s, mode='nearest') for i in (0, 1)], 1)

def person(n, p):
    im = cv2.imread(f'{SRC}/{p["file"]}'); x0, y0, x1, y1 = p['crop']; im = im[y0:y1, x0:x1]; h = round(im.shape[0] * PX / im.shape[1]); im = cv2.resize(im, (PX, h), interpolation=cv2.INTER_AREA); im = im[:, ::-1] if p.get('flip') else im
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); g = cv2.fastNlMeansDenoising(g, None, 6, 5, 15); g = cv2.createCLAHE(1.6, (6, 6)).apply(g).astype(np.float32) / 255; g = cv2.bilateralFilter(g, 9, .09, 5)
    M = np.ones((h, PX), np.float32)
    kk = PX / p['wide']; mask = lambda o, s: cv2.GaussianBlur(cv2.fillPoly(np.zeros((h, PX), np.uint8), [np.int32(np.float32(o) * kk)], 1).astype(np.float32), (0, 0), s)
    if p.get('out'): M = (mask(p['out'], .6) > .5).astype(np.float32)
    for o, z in p.get('lift', []): g = np.clip(g + z * mask(o, 7), 0, 1).astype(np.float32)
    lo, hi = p['lo'], p['hi']; T = np.clip((g - lo) / (hi - lo), 0, 1) ** p['gamma']
    for o in p.get('hair', []): m = mask(o, 7); q = cv2.GaussianBlur(g, (0, 0), 1.3) - cv2.GaussianBlur(g, (0, 0), 16); T = T * (1 - m) + m * np.clip(.10 + 6.4 * q, 0, .86)
    for o, z in p.get('more', []): T = np.clip(T * (1 + (z - 1) * mask(o, 9)), 0, 1)
    F = np.ones((h, PX), np.float32); G = F.copy()                          # length and thickness of the strokes
    for o in p.get('fine', []): F -= .62 * mask(o, 12); G -= .40 * mask(o, 12)
    for o in p.get('hair', []): F += .9 * mask(o, 7) * (F > .8); G -= .22 * mask(o, 7) * (F > .8)
    T *= cv2.GaussianBlur(M, (0, 0), 1.2)
    if 'fade' in p: y = np.arange(h)[:, None] / kk; T *= np.clip(1 - (y - p['fade'][0]) / (p['fade'][1] - p['fade'][0]), 0, 1).astype(np.float32)
    s = cv2.GaussianBlur(g, (0, 0), 2.6); gx, gy = cv2.Sobel(s, cv2.CV_32F, 1, 0), cv2.Sobel(s, cv2.CV_32F, 0, 1); b = lambda v: cv2.GaussianBlur(v, (0, 0), 8); xx, yy, xy = b(gx * gx), b(gy * gy), b(gx * gy); th = .5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2; coh = np.sqrt((xx - yy) ** 2 + 4 * xy ** 2) / (xx + yy + 1e-5); k = np.clip(coh * 1.1 - .12, 0, .86); base = np.deg2rad(p.get('angle', -56)); c2, s2 = (1 - k) * np.cos(2 * base) + k * np.cos(2 * th), (1 - k) * np.sin(2 * base) + k * np.sin(2 * th); ang = (.5 * np.arctan2(b(s2), b(c2))).astype(np.float32)
    S, cov = shade(T.astype(np.float32), ang, np.clip(F, .3, 2).astype(np.float32), G.astype(np.float32), 7, 26., 104., 3.9, .16); q = p['wide'] / PX; out = []
    for P in contours(g, M, (p['fade'][1] - 60) * kk if 'fade' in p else h, 24):
        P = smooth(P, 2.6); i = np.clip(P.astype(int), 0, [PX - 1, h - 1]); mx = ni.maximum_filter(T, 5)[i[:, 1], i[:, 0]]; mg = np.hypot(gx, gy)[i[:, 1], i[:, 0]]; pr = float(np.clip(.44 + .8 * np.mean(mg) * 2.2 + .25 * np.mean(mx), .42, 1)); out.append((0, pr, 2.8, P))
    if p.get('out'):                                                       # round the figure, where it is dark itself: long light lines, let go here and there
        O = np.float32(p['out']) * kk; O = np.concatenate([np.linspace(a, b, max(2, int(np.hypot(*(b - a)) / 4)), endpoint=False) for a, b in zip(O, np.roll(O, -1, 0))]); O = smooth(O, 3.2); r = np.random.default_rng(5); i = 0
        while i < len(O):
            L = int(r.integers(26, 90)); q_ = O[i:i + L + 5]; i += L
            if len(q_) < 8 or q_[:, 1].mean() > min(h - 14, (p['fade'][1] - 40) * kk if 'fade' in p else h): continue
            c = np.clip(q_.astype(int), 0, [PX - 1, h - 1]); b_ = ni.uniform_filter(T, 13)[c[:, 1], c[:, 0]].mean(); out.append((0, float(np.clip(.70 - .8 * b_ + .12 * r.random(), .16, .78)), 2.5, q_ + r.normal(0, .35, 2)))
    for q_, z in p.get('pen', []): out.append((0, z, 2.5, smooth(np.float32(q_) * kk, 1.2)))
    out.sort(key=lambda o: (round(o[3][:, 1].min() / 90), o[3][:, 0].min())); cells = {}
    for t, w, P in S: P = np.float32(P); c = P.mean(0); cells.setdefault((int(c[1] // 108), int(c[0] // 108)), []).append((float(np.clip(.30 + .72 * t, 0, 1)), w, smooth(P, 1.2)))
    for r in sorted({c[0] for c in cells}):
        for c in sorted([c for c in cells if c[0] == r], key=lambda c: c[1] if r % 2 == 0 else -c[1]): out += [(1, *s) for s in sorted(cells[c], key=lambda s: float(s[2][:, 0].mean() * .8 + s[2][:, 1].mean() * .5))]
    B = bytearray()
    for kind, pr, w, P in out:
        L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; m = int(np.clip(L[-1] * q / (24 if kind else 11), 2, 250)); u = np.linspace(0, L[-1], m + 1); X = np.round(np.interp(u, L, P[:, 0]) * q).astype(int); Y = np.round(np.interp(u, L, P[:, 1]) * q).astype(int); B += bytes([m + 1]) + np.uint16([X[0], Y[0]]).tobytes() + bytes([int(pr * 255)])
        for j in range(1, m + 1): f = 1 if kind else .75 + .45 * abs(np.sin(j * .21 + X[0])); B += np.int8([np.clip(X[j] - X[j - 1], -127, 127), np.clip(Y[j] - Y[j - 1], -127, 127)]).tobytes() + bytes([int(np.clip(w * q * f * 10, 8, 255))])
    open(f'{OUT}/{n}.bin', 'wb').write(B); print(n, PX, h, 'strokes', len(out), 'of them outline', sum(1 for o in out if o[0] == 0), 'bytes', len(B)); return dict(w=p['wide'], h=round(h * q)), T, cov
if __name__ == '__main__':
    J = json.load(open(f'{OUT}/people.json')) if os.path.exists(f'{OUT}/people.json') else {}
    for n, p in PEOPLE.items():
        if ONLY and n not in ONLY: continue
        J[n], T, cov = person(n, p)
        if SHOW: cv2.imwrite(SHOW, np.uint8(np.hstack([T, cov]) * 255))
    json.dump(J, open(f'{OUT}/people.json', 'w'), separators=(',', ':'))
