"""Single things: her hand with the pen, a leaf that can be eaten and what is left of it, the printer's leaf that is the sign of the AI. Run: python props.py [hand,grip,eaten,sign,people,turf,slip,roll,burr,chair,hat]
Out: assets/props/<name>.webp, and assets/props/props.json with the joint of each (the nib, the foot of the stalk, the middle)."""
import sys, json, time
sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from graver import *  # noqa
import folk
OUT = Path(__file__).parent.parent / "assets" / "props"; TMP = Path(__file__).parent.parent / "build/bake"      # TMP: make this folder if you want to see a preview of what was baked
SK = (("flesh", 1.0), ("blush", .35))


def keep(F, name, joint=(0, 0), colour=True, q=78, base=True):
    im = F.image(colour, base); b = im.getbbox(); im = im.crop(b); OUT.mkdir(parents=True, exist_ok=True); im.save(OUT / f"{name}.webp", quality=q, alpha_quality=84, method=6); j = OUT / "props.json"; d = json.loads(j.read_text()) if j.exists() else {}; d[name] = [im.width, im.height, round((joint[0] - F.x0) * F.k0 - b[0], 1), round((joint[1] - F.y0) * F.k0 - b[1], 1), F.k0]; j.write_text(json.dumps(d, separators=(",", ":")))
    bg = Image.new('RGBA', im.size, (243, 246, 246, 255)); bg.alpha_composite(im); TMP.exists() and bg.convert('RGB').save(TMP / f"p-{name}.jpg", quality=88); print(name, im.size, (OUT / f"{name}.webp").stat().st_size // 1024, 'KB', flush=True)


def finger(F, P, r, wrinkles=(), nail=None, seed=0):
    S = F.shape(tube(P, r)); v, u = S.axis(P); L = v.max(); z = S.z.copy()
    for w in wrinkles: z = z + 5 * F.ss * np.exp(-((v - w) / 13) ** 2)
    t = S.tone(z=z, rim=.45); F.wash(S, 'flesh', 1.0, tone=t, shade=.6, light=.35, bloom=.3); F.wash(S, 'blush', .55, where=np.clip(t * 1.5 - .1, 0, 1), pool=.3); F.hatch(S, v - .0 * u, t, pitch=5.4, lo=.20, hi=.60, seed=seed, jitter=.14); F.contour(S, 1.4, 4.0)
    C = spline(P, False, n=24); s = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]; T_ = np.gradient(C, axis=0); T_ /= np.hypot(*T_.T)[:, None]; at = lambda d, o: (np.interp(d, s, C[:, 0]) - np.interp(d, s, T_[:, 1]) * o, np.interp(d, s, C[:, 1]) + np.interp(d, s, T_[:, 0]) * o)
    for w in wrinkles:
        for i, k in enumerate((-9, -2, 6)): rr = np.interp(w, np.linspace(0, s[-1], len(r)), r) * (.62 - .1 * abs(i - 1)); F.stroke([at(w + k, -rr), at(w + k + 3, 0), at(w + k, rr)], [.5, 2.0, .5], clip=S)
    if nail: d, o, ln, wd = nail; N = F.shape(spline([at(d, o - wd), at(d + ln * .6, o - wd * .96), at(d + ln, o - wd * .3), at(d + ln, o + wd * .5), at(d + ln * .5, o + wd), at(d, o + wd * .8)]), cover=True); F.wash(N, 'flesh', .5); F.stroke([at(d + ln * .8, o - wd * .5), at(d + ln * .3, o - wd * .5)], [.5, 3, .5], erase=True); F.contour(N, 1.0, 2.2)
    return S


def hand():
    """Her hand with the steel nib, and an arm that is long enough to leave the frame wherever she writes. Joint: the nib."""
    F = Fig(-40, -420, 1740, 1290, k=1, ss=2, seed=3); d = np.array([.80, -.60]); at = lambda m, o=0: (d[0] * m - d[1] * -o * -1 * 0 + -d[1] * o, d[1] * m + d[0] * o)
    finger(F, [(420, 210), (300, 214), (196, 160), (150, 118)], [34, 30, 25, 18], wrinkles=(120,), seed=1); finger(F, [(420, 160), (300, 160), (190, 96), (132, 48)], [36, 32, 27, 19], wrinkles=(122,), seed=2)
    finger(F, [(420, 96), (292, 88), (170, 26), (92, -32)], [38, 33, 27, 18], wrinkles=(128,), seed=3)
    # forearm, a rolled sleeve, the back of the hand
    A = [(540, 90), (700, 210), (900, 390)]; S = F.shape(tube(A, [74, 78, 104])); v, u = S.axis(A); t = S.tone(rim=.4); F.wash(S, 'flesh', 1.0, tone=t, shade=.6, light=.3); F.wash(S, 'blush', .5, where=np.clip(t * 1.5 - .15, 0, 1), pool=.3); F.hatch(S, (v - S.z / F.k * .3).astype(np.float32), t, pitch=6.6, lo=.2, hi=.6, jitter=.14); F.contour(S, 1.6, 4.6)
    for q in ([(600, 92), (680, 150), (760, 236)], [(610, 130), (700, 210), (790, 300)]): F.stroke(q, [.4, 1.6, .4], clip=S)
    SM = (('sky', .75), ('steel', .22)); D = folk.Draw(F, 0, 0, 1000, pitch=7.4, w=1.4); D.cloth([(842, 232), (930, 226), (1040, 300), (1190, 420), (1420, 600), (1700, 826), (2000, 1070), (1900, 1470), (1640, 1236), (1420, 1040), (1200, 850), (980, 664), (850, 560), (742, 452), (760, 360)], SM, folds=[([(1180, 520), (1400, 706), (1760, 1010)], 28, 26), ([(1080, 640), (1310, 850), (1640, 1150)], 26, 26), ([(1330, 580), (1350, 720), (1290, 860)], 17, 17), ([(1470, 700), (1500, 850), (1440, 990)], 15, 16), ([(850, 260), (960, 380), (1120, 560)], 26, 22), ([(790, 370), (900, 480), (1010, 630)], 26, 20), ([(920, 250), (1040, 340), (1180, 470)], 24, 18)], lo=.18, hi=.55, ang=35)
    D.cloth([(804, 226), (846, 214), (872, 244), (850, 320), (800, 408), (748, 470), (712, 462), (716, 420), (760, 340)], (('sky', .5),), folds=[([(830, 240), (800, 330), (735, 440)], 16, 14)], lo=.18, hi=.5, ang=120, seed=3)
    H = F.shape(spline([(330, -146), (420, -128), (520, -40), (600, 40), (620, 110), (560, 210), (470, 262), (380, 250), (320, 196), (300, 100), (286, -20), (290, -110)])); z = H.z * .75; X, Y = H.X, H.Y
    for q, amp, wd in (([(352, -96), (452, -10), (552, 62)], 6, 12), ([(366, 0), (460, 60), (560, 104)], 6, 12), ([(368, 96), (460, 126), (552, 142)], 5, 12)):                                             # the tendons and the veins of an old hand
        C = spline(q, False, n=10); dd = np.min([np.hypot(X - c[0], Y - c[1]) for c in C[::2]], 0); z = z + amp * F.ss * np.exp(-(dd / wd) ** 2)
    for kx, ky in ((338, -92), (346, 6), (348, 100), (352, 178)): z = z + 13 * F.ss * np.exp(-(np.hypot(X - kx, Y - ky) / 30) ** 2)
    t = H.tone(z=z, rim=.4); F.wash(H, 'flesh', 1.0, tone=t, shade=.6, light=.35, bloom=.3); F.wash(H, 'blush', .5, where=np.clip(t * 1.5 - .12, 0, 1), pool=.3); F.hatch(H, H.phi(28, .5, z=z), t, pitch=6.4, lo=.2, hi=.58, jitter=.13); F.hatch(H, H.phi(100, .4, z=z), t, pitch=7, lo=.52, hi=.36, seed=2); F.contour(H, 1.6, 4.4, where=(np.hypot(X - 300, Y - 40) > 170).astype(np.float32) * 1.0)
    for sx, sy in ((450, 40), (500, 96), (470, 160), (520, 30)): sp_ = F.shape(oval(sx, sy, 7, 5), cover=False, body=False); F.wash(sp_, 'sienna', .5)
    # the pen: a steel nib in a blue holder
    pen = lambda a, b, r0, r1: F.shape(tube([at(a), at((a + b) / 2), at(b)], [r0, (r0 + r1) / 2, r1])); B = pen(96, 520, 10, 6); v, u = B.axis([at(96), at(300), at(520)]); t = B.tone(rim=.4); F.wash(B, 'blue', 1.15, tone=t, light=.6); F.hatch(B, u, t, pitch=5, lo=.2, hi=.7); F.contour(B, 1.4, 3.6); B = pen(64, 100, 9, 10); t = B.tone(); F.wash(B, 'ochre', .9, tone=t, light=.7); F.hatch(B, B.phi(-37), t, pitch=5, lo=.2); F.contour(B, 1.3, 3.0)
    N = F.shape(spline([at(0, 0) + ('c',), at(26, -6.5), at(52, -9), at(68, -8), at(68, 8), at(52, 9), at(26, 6.5)])); t = N.tone(); F.wash(N, 'steel', .9, tone=t, light=.8); F.contour(N, 1.2, 2.6); F.stroke([at(2), at(20), at(40)], [1.2, 1.4, 1.2]); F.stroke([at(40, -2), at(42, 0), at(40, 2)], [3, 3.4, 3])
    finger(F, [(430, 40), (300, 40), (206, -6), (122, -58)], [52, 40, 31, 21], wrinkles=(196,), nail=(262, -3, 42, 13), seed=5); finger(F, [(372, -96), (300, -156), (196, -166), (96, -86)], [38, 32, 27, 18], wrinkles=(72, 178), nail=(262, -4, 32, 11), seed=6); keep(F, 'hand')


def eaten():
    """A tall leaf, and its bones: what is left when something has eaten the green. Foot of the stalk at 0, 0; the blade from -70 to -720."""
    for bones in (False, True):
        F = Fig(-190, -760, 190, 30, k=1, ss=2, seed=5); half = lambda y: np.interp(-y, [70, 100, 180, 300, 430, 560, 650, 700, 724], [2, 48, 118, 156, 152, 112, 64, 26, 1]); ys = np.linspace(-70, -724, 40); wav = lambda y, p: 1 + .03 * np.sin(y / 17 + p); P = np.r_[np.c_[-half(ys) * wav(ys, 0), ys], np.c_[half(ys[::-1]) * wav(ys[::-1], 2), ys[::-1]]]; S = F.shape(spline([tuple(p) for p in P], n=3), body=not bones); an = np.abs(S.X); g = (S.Y + 40) + an * .74 + .0006 * an * an; lane = 66.0; q = g / lane; fr = q - np.floor(q)
        veins = [([(sd * a, -40 - i * lane * -1 * -1 - a * .74 - .0006 * a * a) for a in np.linspace(2, 170, 14)], [4.6, 3.2, 1.6]) for i in range(0, 11) for sd in (-1, 1)]
        if not bones:
            t = np.clip(.20 - np.cos(np.pi * fr) * np.where(S.X < 0, .30, -.12) + .34 * np.clip(S.X / 150, 0, 1) + .2 * np.exp(-(an / 9) ** 2), 0, 1).astype(np.float32); F.wash(S, 'sap', 1.0, tone=t, shade=.4, bloom=.35, pool=.6); F.wash(S, 'green', .8, where=np.clip(t * 1.6 - .10 + .25 * noise(S.m.shape, 90, 7, 2), 0, 1), pool=.35); F.wash(S, 'leaf', .6, where=np.clip(.5 + S.X / 200 + .3 * noise(S.m.shape, 120, 8, 2), 0, 1), pool=.35, seed=4); F.hatch(S, g.astype(np.float32), t, pitch=6.2, lo=.14, hi=.5, jitter=.14, drop=.3); F.strokes([(v, [w * .8 for w in w_]) for v, w_ in veins], clip=S); F.contour(S, 1.6, 4.4); F.stroke([(0, -60), (0, -400), (0, -716)], [9, 6, 2]); F.stroke([(-2, -80), (-2, -400), (-1, -640)], [3, 2, .5], erase=True)
        else:
            net = noise(S.m.shape, 26, 12, 2); F.hatch(S, (an + 9 * net).astype(np.float32), np.full(S.m.shape, .8, np.float32), pitch=13, lo=.2, hi=.14, breaks=.10, along=g, wob=.8); F.hatch(S, (g + 5 * net).astype(np.float32), np.full(S.m.shape, .8, np.float32), pitch=11, lo=.2, hi=.14, breaks=.2, along=an, wob=.6, seed=4); F.strokes(veins, clip=S); F.contour(S, .8, 1.4); F.stroke([(0, -60), (0, -400), (0, -716)], [9, 6, 2]); W_ = F.shape(spline([tuple(p) for p in P], n=3), cover=False, body=False); F.wash(W_, 'ochre', .05, pool=1.6)
        st = F.shape(tube([(6, 14), (2, -30), (0, -90)], [6, 5, 4.6])); F.wash(st, 'leaf', 1.0); F.contour(st, 1.2, 3); keep(F, 'bones' if bones else 'leaf')


def sign():
    """The printer's leaf, cut once more and as large as a hand: a plant of ink. Its middle at 0, 0; 1000 units wide."""
    F = Fig(-640, -560, 580, 560, k=1, ss=2, seed=6); b = [(500, -20), (300, -340), (-20, -500), (-310, -380), (-270, -140), (-450, 10), (-430, 290), (-190, 390), (100, 250), (340, 70)]; S = F.shape(spline(b)); mid = [(-260, -110), (80, -90), (460, -22)]; v, u = S.axis(mid); an = np.abs(u); lane = 104.0; g = v - an * .72 + 40; fr = g / lane - np.floor(g / lane); t = np.clip(.52 - np.cos(np.pi * fr) * np.where(u < 0, .30, -.10) + .30 * np.clip(u / 260, 0, 1) + .25 * np.exp(-(an / 16) ** 2), .22, 1).astype(np.float32)
    F.hatch(S, g.astype(np.float32), np.clip(t * .74 + .24, 0, 1), pitch=10.5, lo=.10, hi=.80, jitter=.08, wob=.10, drop=.3); C = spline(mid, False, n=30)
    for i in range(-2, 9):
        for sd in (-1, 1): p0 = C[int(np.clip((i * lane - 40) / 740 * 60, 0, 59))]; F.stroke([(p0[0], p0[1]), (p0[0] + 150, p0[1] + sd * 205), (p0[0] + 250, p0[1] + sd * 420)], [5.5, 3.6, 1.2], clip=S, erase=True)
    F.stroke(mid, [15, 11, 4], clip=S, erase=True); F.contour(S, 5, 13); stalk = [(-250, -110), (-470, -200), (-606, 10), (-520, 230), (-590, 430)]; st = F.shape(tube(stalk, [34, 26, 30, 24, 9])); v, u = st.axis(stalk); t = np.clip(.45 + u / 60, 0, 1).astype(np.float32); F.hatch(st, v, t, pitch=8, lo=.1, hi=.8); F.contour(st, 4, 9); keep(F, 'sign', colour=False, q=60)


def people():
    """The two of them as loose figures, for any ground: they stand at 0, 0."""
    F = Fig(-320, -1100, 560, 40, k=1, ss=2, seed=3); folk.woman(F, 0, 0, 800, pitch=5.2, w=1.05); keep(F, 'woman'); F = Fig(-240, -1000, 560, 40, k=1, ss=2, seed=4); folk.child(F, 0, 0, 640, pitch=5.0, w=1.0); keep(F, 'child')


def turf():
    """A strip of grass for the lower edge of a plate: what stands in it is planted. Its left end at 0, 0 (the ground), 1920 wide."""
    from places import blade
    F = Fig(-20, -190, 1940, 356, k=1, ss=2, seed=8); R = np.random.default_rng(5); P = [('sap', .95, 'leaf', .75), ('leaf', .85, 'green', .75), ('sap', 1.0, 'green', .6), ('moss', .7, 'green', .7)]
    for row, (n, y, lo, hi, w) in enumerate(((120, 70, 90, 190, 5), (110, 150, 100, 190, 7), (96, 240, 130, 230, 9), (84, 340, 150, 250, 12))):
        for i in range(n): x = -30 + (i + R.uniform(-.4, .4)) * 1980 / n; blade(F, x, y + 40, R.uniform(lo, hi) * (.75 + .35 * abs(math.sin(x / 170 + row))), R.normal(0, .20), R.normal(0, .62), R.uniform(.7, 1.25) * w, P[(i * 7 + row) % 4], seed=i + row * 200, pitch=5.4, line=.8 + .12 * row)
    keep(F, 'turf', q=62)


def slip():
    """A leaf made of paper, for something that somebody else has published: engraved at its edge, bare in the middle, where the quotation is printed. Two straps hold it. Its middle at 0, 0; 1640 wide."""
    w, h = 1640, 650; F = Fig(-1010, -390, 900, 400, k=1, ss=2, seed=9); u = np.linspace(0, 1, 260); half = h / 2 * np.sin(np.pi * np.clip(u, 0, 1) ** .86) ** .60; tooth = lambda q, p: 11 * (((q * 39 + p) % 1) ** 1.6) * np.clip(np.sin(np.pi * q) * 3, 0, 1)
    P = np.r_[np.c_[-w / 2 + u * w, -half - tooth(u, 0)], np.c_[-w / 2 + u[::-1] * w, half[::-1] + tooth(u[::-1], .4)]]; st = tube([(-w / 2 - 150, 78), (-w / 2 - 64, 18), (-w / 2 + 40, 0)], [15, 9, 8])
    for Q in (st, P): sh = F.shape(np.asarray(Q) + [15, 19], cover=False, body=False); F.hatch(sh, sh.phi(76), np.full(sh.m.shape, .8, np.float32), pitch=6.2, lo=.1, hi=.52, jitter=.05)
    S = F.shape(st); t = S.tone(rim=.4); F.wash(S, 'leaf', 1.0, tone=t); F.hatch(S, S.phi(20), t, pitch=5.4, lo=.2, hi=.6); F.contour(S, 1.6, 4.2)
    S = F.shape(P); an = np.abs(S.Y); g = (S.X + w / 2) - an * .92; lane = 112.0; fr = g / lane - np.floor(g / lane); d = S.d + 16 * noise(S.m.shape, 180, 3, 2); low = np.clip(S.Y / (h / 2), -1, 1); m = np.exp(-(np.maximum(d, 0) / (62 + 34 * low)) ** 2); ends = np.exp(-(np.abs(np.abs(S.X) - w / 2) / 170) ** 2)
    t = np.clip(m * (.62 + .30 * low - .22 * np.cos(np.pi * fr)) + .42 * ends * np.exp(-(an / 40) ** 2), 0, 1).astype(np.float32); F.wash(S, 'sap', .95, where=np.clip(1.28 - d / 74 + .5 * ends * np.exp(-(an / 60) ** 2), 0, 1), pool=.35, bloom=.45, crisp=.12, light=.2, tone=t); F.wash(S, 'leaf', .75, where=np.clip(1.10 - d / 34 + .25 * low, 0, 1), pool=.35, bloom=.4, crisp=.08, seed=3); F.hatch(S, g.astype(np.float32), t, pitch=6.4, lo=.10, hi=.52, jitter=.16, drop=.3, least=.4)
    for i in range(0, 14):
        for sd in (-1, 1):
            x0 = -w / 2 + 20 + i * lane; q = np.array([(x0 + a * .92, sd * a) for a in np.linspace(330, 0, 40)]); hy = np.interp(np.clip((q[:, 0] + w / 2) / w, 0, 1), u, half); q = q[np.abs(q[:, 1]) < hy + 4]
            if len(q) > 6: n = max(6, int(len(q) * (.46 if abs(x0) < 560 else .9))); F.strokes([([tuple(a) for a in q[:n]], [4.4, 2.6, .3])], clip=S)
    F.stroke([(-w / 2 - 4, 0), (-w / 2 + 160, -3), (-w / 2 + 420, -2)], [9, 5.4, .4], clip=S); F.stroke([(w / 2, 0), (w / 2 - 120, 2), (w / 2 - 330, 1)], [2.6, 4, .4], clip=S); F.contour(S, 1.6, 5.4)
    for x, y, l, r in ((-w / 2 - 62, 18, 128, 74), (w / 2 - 104, 0, 330, 87)):
        a = math.radians(r); ax, ay = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); Q = np.array([ax * i + ay * j + (x, y) for i, j in ((-l / 2, -15), (l / 2, -16), (l / 2 + 2, 15), (-l / 2 - 1, 16))]); Q = np.concatenate([np.linspace(Q[i], Q[(i + 1) % 4], 12, endpoint=False) for i in range(4)]); sh = F.shape(Q + [7, 8], cover=False, body=False); F.hatch(sh, sh.phi(76), np.full(sh.m.shape, .8, np.float32), pitch=5, lo=.1, hi=.6); K = F.shape(Q); F.wash(K, 'linen', .35); F.contour(K, 1.4, 3.2)
    keep(F, 'slip', q=74)


def roll():
    """A page that something has rolled up and tied: a mistake that nobody has looked at yet. Its middle at 0, 0; 940 long. The words are printed on it while the film runs."""
    F = Fig(-560, -230, 600, 240, k=1, ss=2, seed=12); r = 124; q = np.random.default_rng(3); ys = np.linspace(-r, r, 13); left = [(-470 + q.normal(0, 9) - 16 * math.sqrt(max(0, 1 - (y / r) ** 2)), y) for y in ys[::-1]]; P = [(-466, -r + 3), (-160, -r - 3), (160, -r + 2), (474, -r)] + [(474 + 40 * math.sin(a), -r * math.cos(a)) for a in np.linspace(.25, math.pi - .25, 9)] + [(474, r), (150, r + 3), (-170, r - 2), (-466, r)] + left[1:-1]
    sh = F.shape(np.array([(-470, 30), (480, 30), (560, 100), (560, r + 22), (400, r + 40), (-420, r + 40), (-520, r + 14)]), cover=False, body=False); F.hatch(sh, sh.phi(90), np.clip(1.2 - np.abs(sh.Y - r - 6) / 44, 0, 1).astype(np.float32), pitch=6.2, lo=.1, hi=.6); F.wash(sh, 'steel', .4, soft=6)
    S = F.shape(np.array(P)); z = np.sqrt(np.clip(1 - (S.Y / (r + 4)) ** 2, .004, 1)) * r * F.k; t = S.tone(z=z.astype(np.float32), rim=.4); t = np.clip(sm(-.05, 1.05, S.Y / r) * .82 + .10 * sm(-.82, -1, S.Y / r), 0, 1).astype(np.float32); F.wash(S, 'linen', .30, tone=t, shade=.4, bloom=.3); F.wash(S, 'steel', .40, where=np.clip(S.Y / r * 1.1 + .02, 0, 1), pool=.12, crisp=.30); F.hatch(S, (S.X + 26 * np.sqrt(np.clip(1 - (S.Y / r) ** 2, 0, 1)) + 5 * noise(S.m.shape, 300, 2)).astype(np.float32), t, pitch=6.6, lo=.10, hi=.62); F.contour(S, 1.6, 5)
    lip = [(-486, 40), (-240, 47), (60, 42), (300, 49), (474, 44)]; F.stroke(lip, [2, 3.2, 2.4, 3, 2], clip=S); F.strokes([([(x, np.interp(x, [a for a, _ in lip], [b for _, b in lip]) + 2), (x + 3, np.interp(x, [a for a, _ in lip], [b for _, b in lip]) + 15 + 7 * math.sin(x))], [2.6, .4]) for x in range(-470, 470, 7)], clip=S)                                      # the loose end of the page, and its shadow
    E = F.shape(oval(474, 0, 46, r - 2)); a = np.linspace(0, 7.4 * math.pi, 220); f = 1 - a / a[-1] * .80; sp_ = np.c_[474 + 46 * np.cos(a) * f, (r - 2) * np.sin(a) * f]; F.hatch(E, E.phi(0), np.clip((E.X - 474) / 46 * .5 + .35, 0, 1).astype(np.float32), pitch=5, lo=.2, hi=.5); F.stroke([tuple(q_) for q_ in sp_], [5, 4.4, 3.4], smooth=False); F.stroke([(q_[0] - 2.6, q_[1]) for q_ in sp_], [2.6, 2.4, 1.6], smooth=False, erase=True); C_ = F.shape(oval(476, 4, 13, 34)); F.hatch(C_, C_.phi(0), np.full(C_.m.shape, 1, np.float32), pitch=4, lo=.1, hi=1); F.contour(E, 2, 4)          # the end: paper, wound up, and a dark hole in the middle
    for x in (-272, 262):
        for k in range(7): o = (k - 3) * 8 + q.normal(0, 2); F.stroke([(x + o + 10, -r - 4), (x + o + 26, -r * .5), (x + o + 30, 0), (x + o + 24, r * .5), (x + o + q.normal(0, 6), r + 4)], [6.4, 6.8, 6.4], erase=True); F.stroke([(x + o + 10, -r - 5), (x + o + 26, -r * .5), (x + o + 30, 0), (x + o + 24, r * .5), (x + o + q.normal(0, 6), r + 5)], [1.6, 2.2, 1.8])                                                                    # tied with silk
    keep(F, 'roll')


def grip():
    """Her right hand round the handle of the lens, seen as she sees it herself: the arm comes from below, the thumb lies on the handle. Joint: the middle of the fist on the handle, which runs 38 degrees down to the right."""
    F = Fig(-330, -270, 330, 980, k=1, ss=2, seed=9); d = np.array([.788, .616]); n = np.array([.616, -.788]); at = lambda s, o=0: tuple(d * s + n * o)
    # four fingers over the handle and round it; the little one first, the first one last
    for i, s in enumerate((94, 33, -31, -95)): r = (28, 32, 34, 33)[i]; far = (34, 44, 48, 42)[i]; finger(F, [at(s + 6, -50), at(s + 3, -6), at(s - 2, far)], [r * 1.02, r * 1.04, r * .97], wrinkles=(far + 34, far + 48), seed=11 + i)
    # the thumb, along the handle, towards the glass; its root goes under the hand
    finger(F, [(-70, 214), (-146, 120), (-184, 14), (-166, -92)], [64, 52, 39, 28], wrinkles=(206, 221), nail=(270, -2, 40, 15), seed=5)
    # the back of the hand: tendons, veins, four knuckles, some spots that sixty summers left
    H = F.shape(spline([(-126, -52), (-98, -70), (-60, -48), (-8, -8), (42, 32), (86, 74), (110, 106), (108, 156), (88, 214), (50, 276), (44, 372), (46, 540), (-60, 566), (-176, 540), (-150, 388), (-126, 290), (-140, 214), (-138, 120), (-134, 20)])); z = H.z * .72; X, Y = H.X, H.Y; K = [at(s, -30) for s in (-95, -31, 32, 92)]
    for (kx, ky), wd in zip(K, (13, 12, 12, 11)):
        C = spline([(kx, ky), (kx * .6 - 30, ky * .5 + 118), (-44 + kx * .22, 262)], False, n=40); dd = np.min([np.hypot(X - c[0], Y - c[1]) for c in C], 0); z = z + 7.5 * F.ss * np.exp(-(dd / wd) ** 2) * np.clip((262 - Y) / 90, .25, 1)
    for q in ([(-112, 60), (-70, 120), (-84, 210)], [(30, 96), (-4, 150), (-20, 236)], [(-70, 120), (-10, 128), (30, 96)]): C = spline(q, False, n=40); dd = np.min([np.hypot(X - c[0], Y - c[1]) for c in C], 0); z = z + 3.6 * F.ss * np.exp(-(dd / 7) ** 2)
    for kx, ky in K: z = z + 14 * F.ss * np.exp(-(np.hypot(X - kx, Y - ky) / 27) ** 2)
    t = H.tone(z=z, rim=.4); F.wash(H, 'flesh', 1.0, tone=t, shade=.6, light=.35, bloom=.3); F.wash(H, 'blush', .5, where=np.clip(t * 1.5 - .12, 0, 1), pool=.3); F.hatch(H, H.phi(8, .5, z=z), t, pitch=6.2, lo=.2, hi=.58, jitter=.13); F.hatch(H, H.phi(76, .4, z=z), t, pitch=7, lo=.54, hi=.36, seed=2); up = ((X - at(0, 0)[0]) * n[0] + (Y - at(0, 0)[1]) * n[1]); web = np.clip((np.hypot(X + 134, Y - 120) - 70) / 60, 0, 1); F.contour(H, 1.5, 4.2, where=(np.clip((-up - 6) / 26, 0, 1) * (.12 + .88 * web)).astype(np.float32))
    for sx, sy, r in ((-60, 60, 7), (14, 120, 6), (-20, 176, 8), (-96, 150, 5), (40, 180, 5)): sp_ = F.shape(oval(sx, sy, r, r * .7), cover=False, body=False); F.wash(sp_, 'sienna', .5)
    SM = (('sky', .75), ('steel', .22)); D = folk.Draw(F, 0, 0, 1000, pitch=7.2, w=1.4)
    D.cloth([(-196, 470), (-60, 452), (52, 474), (78, 640), (104, 820), (120, 1040), (-286, 1040), (-250, 800), (-214, 620)], SM, folds=[([(-170, 500), (-190, 700), (-210, 960)], 26, 24), ([(-60, 520), (-40, 720), (-60, 980)], 24, 26), ([(40, 500), (30, 680), (70, 900)], 26, 22), ([(-150, 560), (-90, 640), (10, 660)], 16, 16)], lo=.18, hi=.55, ang=84)
    D.cloth([(-190, 452), (-170, 424), (-60, 408), (44, 424), (66, 452), (72, 516), (52, 542), (-60, 528), (-182, 546), (-204, 520)], (('sky', .5),), folds=[([(-184, 486), (-60, 470), (58, 484)], 16, 14), ([(-190, 516), (-70, 506), (56, 516)], 10, 9)], lo=.18, hi=.5, ang=4, seed=3)
    keep(F, 'grip')


def burr():
    """A burr (after Arctium, the burdock): what sticks out so far that every net catches it. Hooks all round, their tips are vermilion. Its middle at 0, 0; 860 wide. burr-s is for many small ones."""
    for name, k, N, W_ in (('burr', .62, 190, 1.0), ('burr-s', .20, 84, 1.75)):
        F = Fig(-450, -450, 450, 450, k=k, ss=2 if k > .3 else 4, seed=12); R0, L = 214, 186; q = np.random.default_rng(4); pts = []
        for i in range(N): z = 1 - 2 * (i + .5) / N; a = i * 2.39996; r = math.sqrt(1 - z * z); pts.append((r * math.cos(a), r * math.sin(a), z, i))
        def spine(nx, ny, nz, i):
            r = max(.05, math.hypot(nx, ny)); d = np.array([nx, ny]) / r; t = np.array([-d[1], d[0]]); sg = 1 if i % 6 else -1; n = max(60, L * r * q.uniform(.82, 1.12)); b = np.array([nx, ny]) * R0 * .96; at = lambda v, u=0: tuple(b + d * v + t * u); lean = q.uniform(-.16, .16) * n; low = float(np.clip(d @ SHADE * r * .34, -.14, .34)); w = W_
            if nz > -.05:                                                        # the scale that it grows out of
                P = [at(-46), at(-10, lean * .05), at(34, lean * .2), at(70, lean * .45)]; S = F.shape(tube(P, [15, 27, 15, 5 * w])); v, u = S.axis(P); tn = np.clip(S.tone(rim=.3, add=low) + .25 * np.clip((-10 - v) / 30, 0, 1), 0, 1).astype(np.float32); F.wash(S, 'sap', 1.0, tone=tn, shade=.6); F.wash(S, 'leaf', .8, where=np.clip(tn * 1.6 - .1, 0, 1), pool=.3); F.hatch(S, u, tn, pitch=4.4, lo=.16, hi=.6); F.contour(S, .9, 2.8)
            P = [at(20, lean * .1), at(n * .55, lean * .55), at(n * .90, lean), at(n + 5, lean + sg * 5), at(n + 7, lean + sg * 15), at(n - 1, lean + sg * 24), at(n - 13, lean + sg * 25)]; S = F.shape(tube(P, [7.5 * w, 5.6 * w, 4.6 * w, 4.4 * w, 4.0 * w, 3.0 * w, .8])); v, u = S.axis(P); m = n * .50; tn = S.tone(rim=.2, add=low); F.wash(S, 'sap', 1.0, tone=tn, where=np.clip(.5 + (m + 26 - v) / 60, 0, 1), pool=.1, crisp=.25); F.wash(S, 'red', 1.1, tone=tn, where=np.clip(.5 + (v - m) / 60, 0, 1), pool=.1, crisp=.25); F.contour(S, .9, 2.4)
        for p in sorted([p for p in pts if -.72 < p[2] <= -.05], key=lambda p: p[2]): spine(*p)
        S = F.shape(oval(0, 0, R0, R0)); t = S.tone(rim=.3, add=.2); F.wash(S, 'leaf', 1.1, tone=t, shade=.6); F.wash(S, 'umber', .8, where=np.clip(t * 1.5, 0, 1), pool=.3); F.hatch(S, S.phi(60, .8), t, pitch=5, lo=.05, hi=.8); F.contour(S, 1.4, 4)
        for p in sorted([p for p in pts if p[2] > -.05], key=lambda p: p[2]): spine(*p)
        keep(F, name, q=66 if k > .3 else 80)


def chair():
    """One of the matching chairs: bentwood, a wooden seat, made to be stacked. Its place on the floor at 0, 0; 960 high. chair is for close views and stacks, chair-s for a yard full of them."""
    for name, k, pt, wl in (('chair', .56, 5.0, 1.0), ('chair-s', .26, 4.0, .80)):
        F = Fig(-360, -1070, 400, 130, k=k, ss=3, seed=21); at = lambda x, y, z: (.90 * x + .46 * y, .16 * x - .30 * y - z); WD = (('ochre', .95), ('sienna', .75))
        def rod(P, r, seed=0, dark=0.0):
            P = [at(*p) for p in P]; S = F.shape(tube(P, r)); v, u = S.axis(P); t = S.tone(rim=.35, add=dark); F.wash(S, *WD[0], tone=t, shade=.5, light=.3, seed=seed); F.wash(S, *WD[1], where=np.clip(t * 1.5 - .12, 0, 1), pool=.3, seed=seed + 1); F.hatch(S, u, t, pitch=pt, lo=.2, hi=.62, seed=seed); F.contour(S, 1.0 * wl, 3.0 * wl, seed=seed)
        for sd in (1, -1): rod([(sd * 196, 262, 0), (sd * 186, 214, 240), (sd * 178, 196, 440)], [12, 15, 17], 3 + sd, .12)
        rod([(-188, 236, 170), (0, 240, 172), (188, 236, 170)], [9, 10, 9], 9, .15)
        for sd in (1, -1): rod([(sd * 178, 196, 430), (sd * 176, 214, 600), (sd * 170, 262, 780), (sd * 160, 300, 900)], [17, 16, 14, 15], 5 + sd)
        for z, y, b, r in ((612, 218, 26, 13), (742, 252, 30, 17), (880, 296, 40, 30)): rod([(-168, y, z), (-84, y + b * .8, z + 6), (0, y + b, z + 8), (84, y + b * .8, z + 6), (168, y, z)], [r * .82, r, r, r, r * .82], int(z))
        for sd in (1, -1): rod([(sd * 206, -196, 190), (sd * 200, 20, 194), (sd * 192, 236, 198)], [9, 10, 9], 11 + sd, .08)
        for sd in (1, -1): rod([(sd * 214, -214, 0), (sd * 204, -196, 230), (sd * 192, -178, 440)], [12, 15, 17], 15 + sd)
        rod([(-206, -198, 230), (0, -200, 232), (206, -198, 230)], [9, 10, 9], 19)
        c = [(-216, -206), (0, -222), (216, -206), (206, 0), (190, 206), (0, 214), (-190, 206), (-206, 0)]; low = F.shape(spline([at(x, y, 428) for x, y in c])); F.wash(low, 'sienna', 1.2); F.hatch(low, low.phi(0), np.full(low.m.shape, .72, np.float32), pitch=pt, lo=.1, hi=.6); F.contour(low, 1.2 * wl, 3.4 * wl)
        S = F.shape(spline([at(x, y, 462) for x, y in c])); g = (S.X * .16 - S.Y * .90); n = noise(S.m.shape, 120 * F.k, 5, 2); t = np.clip(.16 + .20 * n + .34 * np.clip((S.X - 40) / 300, 0, 1), 0, 1).astype(np.float32); F.wash(S, 'straw', .9, tone=t); F.wash(S, 'ochre', .8, where=np.clip(.5 + .7 * n + (S.X - 60) / 500, 0, 1), pool=.35); F.hatch(S, (g + 9 * n).astype(np.float32), t, pitch=pt * 1.15, lo=.08, hi=.44, breaks=.08); F.contour(S, 1.1 * wl, 2.6 * wl); keep(F, name, q=80)


def hat():
    """The straw hat that lies on the stool of the porch, as a thing that can be picked up. Joint: the middle of the stool under it."""
    F = Fig(1070, 430, 1716, 716, k=1, ss=2, seed=15); folk.stoolhat(F); keep(F, 'hat', (1394, 640))


MAKE = dict(hand=hand, burr=burr, chair=chair, hat=hat, grip=grip, eaten=eaten, sign=sign, people=people, turf=turf, slip=slip, roll=roll)
if __name__ == "__main__":
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else MAKE): MAKE[n]()
