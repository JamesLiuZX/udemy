"""Different photographs, one box of prints. Cuts each picture out along the edge of its real print, takes the colour of its age away, sets one black and one paper white, and saves it in grey.
The colour of the paper, the grain and the light are added in the browser (props.js), the same for all. Nothing in a picture is changed, except where a layer is cut out for a move INTO it: there the hole behind the figure is painted in.
    python photos.py SOURCES assets [name ...]        needs numpy, pillow, opencv-python-headless
To add a photograph: put its file into SOURCES, give it a line in PRINTS, say in assets/credits.json what it really shows, and run this."""
import sys, os, json, numpy as np, cv2
R = lambda s: [tuple(float(v) for v in p.split(',')) for p in s.split()]
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3:]
# corners: the four corners of the print in the source, clockwise from the upper left. border: None = the print has its own white edge, else the width of a white edge that is added (share of the shorter side)
# wide: width of the saved picture. black, white: which percentiles become black and paper white. at: where the white is measured (x0, y0, x1, y1 as shares), default the whole print
PRINTS = {
 'doorway':  dict(file='doorway.jpg', corners=[(41, 28), (1879, 28), (1870, 1407), (42.5, 1408)], wide=1800, white=62, black=0.4, at=(.05, .012, .95, .045), gamma=1.0),
 'haystack': dict(file='haystack.jpg', corners=[(31, 24), (1885, 52), (1850, 1416), (30.5, 1386)], wide=1700, white=62, black=0.4, at=(.05, .012, .95, .04), gamma=1.0),
 'horses':   dict(file='horses.jpg', corners=[(56, 89), (1864, 123), (1844, 1190), (33, 1152)], wide=1800, white=60, black=0.4, at=(.35, .01, .95, .04), gamma=1.05),
 'patent':   dict(file='patent1920.jpg', crop=(54, 27, 1866, 1233), wide=1700, border=.045, white=97, black=0.5, gamma=1.0),
 'denver':   dict(file='denver.jpg', crop=(1020, 330, 2560, 1140), wide=1200, border=.05, white=99.5, black=0.6, gamma=1.0),
 'rocky':    dict(file='rocky.jpg', crop=(20, 14, 500, 790), wide=480, border=.05, white=98, black=1, gamma=1.0),
 'glasses':  dict(file='glasses.jpg', corners=[(28, 12), (1262, 22), (1260, 1972), (22, 1975)], wide=1150, white=60, black=0.4, at=(.05, .9, .95, .99), gamma=1.0),
 'wyeth':    dict(file='wyeth.jpg', crop=(262, 380, 1902, 2790), wide=860, white=70, black=0.4, at=(.05, .93, .95, .99), gamma=1.0),
 'straw':    dict(file='straw.jpg', crop=(24, 24, 2497, 3376), wide=1100, border=.045, white=99.3, black=0.5, gamma=.92),
 # two studio portraits from which somebody has been cut out with scissors (cut: the way of the scissors, read off a picture 1100 wide). round: the corners of the mount, in the saved picture
 'bride':    dict(file='cma-522630.jpg', from_=1100, corners=[(41, 38), (1051, 37), (1056, 1599), (45, 1603)], wide=1100, white=99.6, black=0.6, gamma=.95, round=30, cut=R('506,598 516,602 531,587 546,566 561,540 575,512 591,494 611,485 626,477 620,461 625,440 632,415 624,396 618,372 628,345 638,318 651,294 672,281 700,277 731,287 754,308 768,340 771,370 763,397 750,420 747,443 771,455 803,466 810,500 810,560 812,620 813,700 824,740 820,780 826,808 854,849 884,909 899,960 909,1030 924,1120 939,1200 943,1251 916,1267 881,1281 850,1295 800,1308 740,1313 680,1313 600,1307 545,1304 512,1294 514,1240 518,1180 525,1120 535,1080 549,1040 544,1000 531,975 531,940 541,900 551,850 556,803 561,775 579,737 600,706 612,682 613,642 608,608 602,588 588,603 570,627 545,647 522,657 507,656')),
 'dog':      dict(file='cma-285671.jpg', from_=1100, corners=[(28, 26), (1077, 24), (1077, 1716), (27, 1715)], wide=1100, white=97, black=0.5, gamma=.95, round=34, cut=R('156,1617 155,1560 158,1514 101,1487 98,1430 104,1350 111,1250 121,1150 133,1040 143,968 114,944 94,904 88,850 88,780 91,700 101,647 122,609 158,586 199,566 238,544 259,522 270,503 272,472 258,441 252,405 242,381 246,346 240,321 260,306 289,286 315,271 350,267 387,268 418,281 439,299 455,328 465,365 465,410 467,440 467,468 476,500 470,522 449,529 443,547 429,565 452,577 483,595 509,622 524,652 539,687 552,722 569,756 589,791 613,811 628,831 653,841 693,854 694,864 684,880 672,896 667,915 667,948 640,954 600,954 560,939 513,927 509,960 504,1000 499,1040 504,1100 504,1170 505,1192 470,1205 441,1215 446,1229 480,1234 500,1241 503,1290 493,1350 493,1400 481,1440 473,1498 436,1518 440,1560 436,1617')),
}
# things in these pictures that can be cut out (A.piece(photo, 'name')): the way of the scissors, in shares of the saved picture. tabs: [[where on that way 0..1, how wide in shares of the picture's width], ...], the little white tabs of a paper doll's clothes
PIECES = {
 'patent': {'wagon': dict(cut=R('.0945,.651 .0965,.631 .1025,.617 .1125,.607 .119,.610 .1235,.614 .1465,.608 .1485,.603 .145,.592 .130,.586 .129,.576 .135,.568 .147,.565 .1615,.570 .1665,.580 .166,.589 .182,.592 .2015,.592 .2025,.600 .211,.600 .2165,.590 .225,.586 .238,.587 .2515,.588 .2615,.583 .273,.574 .2775,.566 .277,.556 .2835,.561 .2918,.557 .2955,.568 .299,.579 .298,.603 .2965,.612 .291,.619 .280,.626 .2775,.641 .2715,.663 .268,.683 .264,.706 .2615,.712 .255,.711 .254,.681 .2535,.652 .235,.651 .2325,.668 .2275,.691 .2258,.696 .2258,.718 .1915,.718 .1815,.705 .168,.703 .1485,.709 .134,.707 .1235,.696 .110,.701 .100,.693 .0953,.671'))},
 'straw': {'hat': dict(cut=R('0.2037,0.2186 0.2209,0.2124 0.2553,0.209 0.2638,0.1982 0.258,0.1734 0.2622,0.1581 0.2859,0.1533 0.2982,0.1508 0.3104,0.1404 0.3138,0.1248 0.3257,0.1118 0.3433,0.0983 0.3777,0.0904 0.4235,0.0875 0.4694,0.0904 0.5076,0.0974 0.5428,0.1073 0.5658,0.1186 0.5757,0.1347 0.578,0.1644 0.5787,0.1954 0.5803,0.2112 0.5963,0.2203 0.6269,0.2327 0.6651,0.2485 0.6995,0.2615 0.7301,0.2739 0.734,0.2816 0.7225,0.2869 0.6957,0.2948 0.669,0.2993 0.6346,0.2971 0.6032,0.2881 0.5765,0.2728 0.5459,0.2576 0.5153,0.2468 0.4694,0.2361 0.4312,0.2316 0.393,0.2299 0.3471,0.2299 0.3127,0.231 0.2783,0.2333 0.2722,0.2361 0.2401,0.2304 0.2133,0.2237'), tabs=[[.10, .07], [.33, .07], [.52, .07]])},
}
def warp(im, c):
    c = np.float32(c); w = int(round((np.linalg.norm(c[1] - c[0]) + np.linalg.norm(c[2] - c[3])) / 2)); h = int(round((np.linalg.norm(c[3] - c[0]) + np.linalg.norm(c[2] - c[1])) / 2))
    return cv2.warpPerspective(im, cv2.getPerspectiveTransform(c, np.float32([(0, 0), (w, 0), (w, h), (0, h)])), (w, h), flags=cv2.INTER_CUBIC)
def grey(im): return (im[..., 0] * .10 + im[..., 1] * .62 + im[..., 2] * .28).astype(np.float32)          # BGR. Little blue: it carries the yellowing
def tone(g, p):
    x0, y0, x1, y1 = p.get('at', (0, 0, 1, 1)); H, W = g.shape; r = g[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)]; w, b = np.percentile(r, p['white']), np.percentile(g, p['black']); t = np.clip((g - b) / (w - b), 0, 1.06) ** p.get('gamma', 1)
    t = t + .055 * np.sin(np.clip(t, 0, 1) * 2 * np.pi - np.pi) * -1 * .6                                   # a little more bite in the middle
    return np.clip(t, 0, 1.04)
def scissors(pts, corners, W, H):
    """The outline as scissors take it: into the coordinates of the straightened print, then long soft bends with a corner here and there."""
    M = cv2.getPerspectiveTransform(np.float32(corners), np.float32([(0, 0), (W, 0), (W, H), (0, H)])); q = cv2.perspectiveTransform(np.float32([pts]), M)[0]; n = len(q); d = np.linalg.norm(np.roll(q, -1, 0) - q, axis=1); u = np.r_[0, np.cumsum(d)]; m = int(u[-1] / 9); s = np.arange(m) * u[-1] / m; x = np.interp(s, u, np.r_[q[:, 0], q[0, 0]]); y = np.interp(s, u, np.r_[q[:, 1], q[0, 1]])
    k = np.exp(-np.arange(-6, 7) ** 2 / (2 * 1.7 ** 2)); k /= k.sum(); f = lambda v: np.convolve(np.r_[v[-6:], v, v[:6]], k, 'valid'); return [[round(float(a), 1), round(float(b), 1)] for a, b in zip(f(x), f(y))]
def save(name, t): p = f'{OUT}/{name}.webp'; cv2.imwrite(p, np.clip(t * 235 + 8, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 72]); return os.path.getsize(p)
if __name__ == '__main__':
    old = json.load(open(f'{OUT}/photos.json')) if os.path.exists(f'{OUT}/photos.json') else {}
    for n, p in PRINTS.items():
        if (ONLY and n not in ONLY) or not os.path.exists(f'{SRC}/{p["file"]}'): continue
        im = cv2.imread(f'{SRC}/{p["file"]}'); f = im.shape[1] / p.get('from_', im.shape[1]); C = [(x * f, y * f) for x, y in p.get('corners', [])]; im = warp(im, C) if C else im[p['crop'][1]:p['crop'][3], p['crop'][0]:p['crop'][2]]
        k = p['wide'] / im.shape[1]; im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); t = tone(grey(im), p); size = save(n, t); H, W = t.shape
        if 'cut' in p: old.setdefault(n, {})['cut'] = scissors(p['cut'], p['corners'], W, H)
        old[n] = {**old.get(n, {}), 'w': W, 'h': H, 'border': p.get('border', 0)}; old[n].update({k: p[k] for k in ('round',) if k in p}); print(n, W, H, size)
    for n, q in PIECES.items():
        if n in old: old[n]['pieces'] = {k: {'cut': [list(c) for c in v['cut']], 'tabs': v.get('tabs', [])} for k, v in q.items()}
    json.dump(old, open(f'{OUT}/photos.json', 'w'), separators=(',', ':'))
