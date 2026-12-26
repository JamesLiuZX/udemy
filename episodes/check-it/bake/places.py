"""The painted places that go to the edges of the frame. Run: python places.py meadow|night|leaf|grass|pond|porch
Each becomes two files: assets/<name>-line.webp, the engraving alone, and assets/<name>-wash.webp, the colour alone (half as large). page.js lays them over the paper again, so that a place can stand there as a bare print and be coloured while we look."""
import sys, json, time
sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from graver import *  # noqa
import folk
from PIL import ImageDraw, ImageFont
A = Path(__file__).parent.parent / "assets"; TMP = Path(__file__).parent.parent / "build/bake"; W, H = 1920, 1080      # TMP: make this folder if you want to see a preview of what was baked
FONT = str(A / "fonts/bodoni.woff2"); BOLD = str(A / "fonts/bodoni-bold.woff2")
SAID = ["Bookings, week of 22–28 February. Confirmed: 8 bookings worth 7,470, down from 10 worth 10,800 the week before (about 31% less). Largest: Okafor wedding (2,150), Hollis wedding (1,890) and Marsh End Primary School open day (980). Decision needed: Marsh End Spring Fair (T-3123, 3 days, 3,100) is waiting for our yes. It would take the week to 10,570.",
        "You asked what we're going to do about it. I'll be speaking to Ines about money back, including what you've told me about the food. I can't promise an outcome before she has decided, but I will write to you by Wednesday 3 March with what Kofi has found and where that decision stands.",
        "Van (#13): Bram needs a yes today. If the van is free tomorrow (Tuesday), book it.",
        "Short answer: To leave at the end of 2027, you must give written notice that reaches Penhallow Yards by 30 September 2027, and you should post it well before then. Email doesn't count. If you miss the deadline, the lease renews for 2028.",
        "By Fri 9 Apr: order 60 matching chairs; split ones go to the tip. Sat 15 May: Bram, Kofi: Marlow job, without helpers."]


def out(F, name, ql=66, qw=80, extra=None):
    f = lambda a: a.reshape((F.h, F.ss, F.w, F.ss) + a.shape[2:]).mean((1, 3)); ink = f(np.clip(F.ink, 0, 1)); T = np.exp(-f(F.ab)); L = 1 - ink[..., None] * (1 - INK / PAPER)
    li = Image.fromarray((np.clip(L, 0, 1) * 255 + .5).astype(np.uint8)); li.save(A / f"{name}-line.webp", quality=ql, method=6); wa = Image.fromarray((np.clip(T, 0, 1) * 255 + .5).astype(np.uint8)).resize((F.w * 2 // 3, F.h * 2 // 3), Image.LANCZOS); wa.save(A / f"{name}-wash.webp", quality=qw, method=6)
    TMP.exists() and Image.fromarray((np.clip(L * T * PAPER, 0, 1) * 255 + .5).astype(np.uint8)).save(TMP / f"{name}.jpg", quality=88); print(name, (A / f"{name}-line.webp").stat().st_size // 1024, '+', (A / f"{name}-wash.webp").stat().st_size // 1024, 'KB', flush=True)


rect = lambda x0, y0, x1, y1: np.array([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], float)


def blade(F, x, y, L, lean, bend, w, pigs, tone=None, fold=.5, pitch=5.5, cover=True, seed=0, line=1.0, text=None, tip=.03):
    """A blade of grass from its root: lean and bend in radians, w its half width. It is folded along its middle, one half in the light."""
    n = 7; P = []; a = -math.pi / 2 + lean; cx, cy = x, y
    for i in range(n): P.append((cx, cy)); a += bend / n * (1 + i * .25); cx += math.cos(a) * L / n; cy += math.sin(a) * L / n
    P.append((cx, cy)); S = F.shape(tube(P, [w * .62, w * .92, w, w * .93, w * .72, w * .42, w * tip]), cover=cover); v, u = S.axis(P); q = np.clip(u / w, -1.2, 1.2); side = q * (1 if lean + bend * .5 > 0 else -1); t = np.clip(.12 + .55 * sm(-.05, .10, side) + .25 * np.clip(-side - .5, 0, 1), 0, 1).astype(np.float32)
    F.wash(S, pigs[0], pigs[1], tone=t, shade=.4, seed=seed, bloom=.3); F.wash(S, pigs[2], pigs[3], where=np.clip(t * 1.5 - .1, 0, 1), pool=.3, seed=seed + 1)
    if w > 7: F.hatch(S, (u + .0 * v).astype(np.float32), t, pitch=pitch, lo=.18, hi=.55, seed=seed, jitter=.16, drop=.3)
    F.stroke(P, [1.6 * line, 1.4 * line, .6], clip=S); F.contour(S, .9 * line, 2.4 * line, seed=seed); return P, S


def leaning_text(F, P, text, size, off=0, start=0.0, font=FONT, gap=1.0):
    """Printed letters that follow a line: each stands upright on it."""
    C = spline(P, False, n=24); s = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]; f = ImageFont.truetype(font, 200); x = start
    for ch in text:
        w = f.getlength(ch) / 200 * size * gap; m = x + w / 2
        if m > s[-1]: break
        px, py = np.interp(m, s, C[:, 0]), np.interp(m, s, C[:, 1]); h = max(4, size * .3); a = math.atan2(np.interp(m + h, s, C[:, 1]) - np.interp(m - h, s, C[:, 1]), np.interp(m + h, s, C[:, 0]) - np.interp(m - h, s, C[:, 0]))
        if ch != ' ': glyph(F, ch, font, size, (px - math.sin(a) * off, py + math.cos(a) * off), math.degrees(a))
        x += w


_g = {}
def glyph(F, ch, font, size, at, rot):
    """One letter with its foot on the point `at`."""
    px = max(6, int(size * F.k)); key = (ch, font, px); f = _g.get(('f', font, px)) or _g.setdefault(('f', font, px), ImageFont.truetype(font, px)); m = px * 2; im = Image.new('L', (m, m), 0); ImageDraw.Draw(im).text((m / 2 - f.getlength(ch) / 2, m / 2), ch, 255, font=f, anchor='ls'); im = im.rotate(-rot, Image.BICUBIC); a = np.asarray(im, np.float32) / 255; x, y = int((at[0] - F.x0) * F.k - m / 2), int((at[1] - F.y0) * F.k - m / 2); y0, x0, y1, x1 = max(0, y), max(0, x), min(F.full[0], y + m), min(F.full[1], x + m)
    if y1 > y0 and x1 > x0: F.ink[y0:y1, x0:x1] = np.maximum(F.ink[y0:y1, x0:x1], a[y0 - y:y1 - y, x0 - x:x1 - x])


def page_texture(em=72, wide=44, lines=64, lead=1.5, first=0):
    f, b = ImageFont.truetype(FONT, em), ImageFont.truetype(BOLD, em); words = (' '.join(SAID[first:] + SAID[:first]) + ' ') * 6; words = words.split(); im = Image.new('L', (wide * em, int(lines * lead * em)), 0); d = ImageDraw.Draw(im); y = em; row = ''; rows = []
    for w in words:
        if f.getlength(row + w) > (wide - 1) * em: rows.append(row.strip()); row = ''
        row += w + ' '
        if len(rows) >= lines - 1: break
    for i, r in enumerate(rows): d.text((em * .5, em * (1 + i * lead)), r, 255, font=f, anchor='ls')
    return np.asarray(im, np.float32) / 255, rows


def clouds(S, many):
    """White cumulus, left out of the wash: heaped on top, flat below. many: (x, base, width, height, seed). Returns the mask and the shade on their undersides."""
    X, Y = S.X, S.Y; sh = X.shape; m = np.zeros(sh, np.float32); un = np.zeros(sh, np.float32); q = noise(sh, S.F.u(38), 61, 3) * 9
    for x, b, w, h, seed in many:
        R = np.random.default_rng(seed); f = np.full(sh, -1e9, np.float32)
        for i in range(16): u = R.uniform(-1, 1); r = h * R.uniform(.26, .52) * (1 - .55 * abs(u)); f = np.maximum(f, r - np.hypot(X - x - u * w * .5, (Y - b + r * .5 + R.uniform(0, .9) * (h - 2 * r) * (1 - abs(u)) ** .6)))
        base = b - Y + 5 * noise(sh, S.F.u(120), seed + 70); f = np.minimum(f + q, base); k = sm(-1.5, 1.5, f); m = np.maximum(m, k); un = np.maximum(un, k * sm(h * .34, h * .16, b - Y + 10 * noise(sh, S.F.u(60), seed + 80, 2)))
    return m, un


def meadow():
    F = Fig(0, 0, W, H, k=1, ss=2, seed=5); R = np.random.default_rng(8); yh, D0, S0, cx, e = 322.0, 758.0, 158.0, 800.0, .150; Y_ = lambda d: yh + D0 / d; ALL = F.shape(rect(-20, -20, W + 20, H + 20), cover=False, body=False, pad=0)
    # the sky: engraved in long level lines, the clouds left white
    sky = F.shape(rect(-20, -20, W + 20, yh + 14), cover=False, body=False, pad=0); cl, under = clouds(sky, [(330, 176, 470, 118, 3), (930, 250, 300, 62, 5), (1560, 150, 520, 128, 8), (690, 70, 240, 60, 11), (60, 286, 260, 46, 13), (1180, 296, 240, 34, 17), (1880, 270, 240, 56, 19)])
    F.wash(sky, 'sky', .62, where=1 - cl, pool=.5, bloom=.30, crisp=.05); F.wash(sky, 'blue', .34, where=np.clip((1 - cl) * (1.15 - sky.Y / 190 + .25 * noise(sky.m.shape, 420, 34, 3)), 0, 1), pool=.35, crisp=.06, seed=4); F.wash(sky, 'steel', .34, where=under, pool=.3, crisp=.10, seed=6)
    t = np.clip((1 - cl) * (.62 - sky.Y / yh * .36) + under * .30, 0, 1).astype(np.float32); F.hatch(sky, (sky.Y + 5 * noise(sky.m.shape, 500, 33)).astype(np.float32), t, pitch=8.5, lo=.20, hi=.26, jitter=.2, wob=.10, breaks=.05, seed=2)
    # far hills and a line of trees
    for j, (y, amp, pig, st) in enumerate(((yh - 34, 26, 'steel', .5), (yh - 14, 16, 'viridian', .42))):
        xs = np.linspace(-20, W + 20, 60); hh = y + amp * (np.sin(xs / 260 + j * 2) * .6 + np.sin(xs / 97 + j) * .25 + .2 * np.sin(xs / 41)); S = F.shape(np.r_[np.c_[xs, hh], [(W + 20, yh + 20), (-20, yh + 20)]]); F.wash(S, pig, st, pool=.5); F.hatch(S, (S.Y - np.interp(S.X[0], xs, hh)[None] * .7).astype(np.float32), np.full(S.m.shape, .34, np.float32), pitch=5, lo=.1, hi=.28, breaks=.12, seed=j); F.contour(S, .8, 1.2)
    for i, x in enumerate(sorted(list(R.uniform(-10, 560, 22)) + list(R.uniform(980, W + 10, 26)) + list(R.uniform(540, 1000, 6)))):
        h = R.uniform(16, 46) * (1.5 if x < 260 or x > 1560 else .9); w = h * R.uniform(.7, 1.3); q = np.linspace(0, 2 * math.pi, 22, endpoint=False); P = [(x + math.cos(a) * w * .5 * (1 + R.normal(0, .12)), yh + 6 - h * .5 + math.sin(a) * h * .56 * (1 + R.normal(0, .12))) for a in q]; S = F.shape(spline(P, n=4)); t = S.tone(rim=.2); F.wash(S, 'viridian' if i % 3 else 'moss', .8, tone=t, shade=.8); F.stipple(S, t, cell=4.2, r=1.7, thr=.22, seed=i); F.hatch(S, S.phi(90, .5), t, pitch=4.4, lo=.45, hi=.6); F.contour(S, .5, 1.8)
    # the field: an answer, printed on the ground, line after line to the horizon
    gr = F.shape(rect(-20, yh + 4, W + 20, H + 20), cover=True, body=False, pad=0); T_, rows = page_texture(em=72, wide=44, lines=70); d = D0 / np.maximum(gr.Y - yh, 3); lay = np.zeros(gr.m.shape, np.float32)
    for o in (-.33, 0, .33): dd = D0 / np.maximum(gr.Y + o / F.k - yh, 3); u = (gr.X - cx) * dd / S0 + 22; v = (dd - 1.0) / e; v = 1.5 * 44 - v; lay += nd.map_coordinates(T_, [v * 72, u * 72], order=1, mode='constant') / 3
    fade = np.clip(1.25 - d / 13, .25, 1); lay = nd.gaussian_filter(lay, .5); F.ink[gr.win] = np.maximum(F.ink[gr.win], np.clip(lay * 1.12, 0, 1) * fade); inside = (np.abs((gr.X - cx) * d / S0) < 22.4)
    gu = lambda seed, cu, cv: nd.map_coordinates(noise((700, 1500), 60, seed, 3), [np.clip(np.minimum(d, 16) * cv * 60, 0, 699), np.clip(750 + np.clip((gr.X - cx) * d / S0, -60, 60) * cu * 60 / 5, 0, 1499)], order=1); g1 = gu(41, .55, .75); F.wash(gr, 'sap', .62, where=np.clip(.70 + .60 * g1 - .10 * inside, 0, 1), pool=.35, bloom=.35, crisp=.05); F.wash(gr, 'leaf', .55, where=np.clip(.44 + .62 * gu(42, .8, 1.1) - .22 * inside + .10 * np.clip((d - 4) / 6, 0, 1), 0, 1), pool=.35, bloom=.3, crisp=.05, seed=3)
    # what grows out of it, from the horizon to our feet
    greens = [('sap', 1.0, 'leaf', .6), ('leaf', .9, 'green', .7), ('sap', .9, 'green', .55), ('moss', .8, 'green', .6), ('leaf', 1.0, 'viridian', .55)]
    for i in range(44, -1, -1):
        dl = 1.0 + (i * 1.5) * e + .02; y = Y_(dl); s = S0 / dl; m = int(30 + 110 * min(1, dl / 5)); many = []; big = []
        for _ in range(m):
            x = R.uniform(-30, W + 30); um = (x - cx) / s; edge = abs(um) > 21.6; mid = math.exp(-((x - 800) / 620) ** 2)
            if not edge and R.random() < .55 + .35 * mid * (dl < 4): continue
            hgt = s * R.uniform(.5, 1.5) * (1.6 if edge else 1.0); lean = R.normal(.06, .16)
            if s < 60 or R.random() < .55: a = -math.pi / 2 + lean; bd = R.normal(.25, .3); many.append((spline([(x, y), (x + math.cos(a) * hgt * .5, y + math.sin(a) * hgt * .5), (x + math.cos(a + bd) * hgt * .97, y + math.sin(a + bd) * hgt * .97)], False, n=5), [max(.55, s * .030), max(.5, s * .024), .2]))
            else: big.append((x, hgt, lean, R.normal(.3, .4), s * R.uniform(.035, .06)))
        F.strokes(many)
        if s >= 40:
            for x, hgt, lean, bd, w_ in big: blade(F, x, y, hgt * 1.25, lean, bd, w_, greens[R.integers(5)], seed=int(R.integers(999)), pitch=4.6, line=.8)
        for _ in range(int(3 + 7 * (dl > 2))):                                    # small white and yellow flowers
            x = R.uniform(0, W); hgt = s * R.uniform(.7, 1.6)
            if abs(x - 800) < 420 and dl < 3: continue
            r = max(1.6, s * .10); F.strokes([(spline([(x, y), (x + s * .05, y - hgt * .5), (x + s * .02, y - hgt)], False, n=5), [max(.6, s * .02), max(.6, s * .015), .5])])
            if s > 26:
                for k_ in range(9): a = k_ / 9 * 2 * math.pi; S = F.shape(oval(x + s * .02 + math.cos(a) * r * 1.15, y - hgt + math.sin(a) * r * .75, r * .62, r * .30, n=16, rot=math.degrees(math.atan2(math.sin(a) * .75, math.cos(a)))), pad=4); F.contour(S, .6, 1.1)
            S = F.shape(oval(x + s * .02, y - hgt, r * .55, r * .42, n=16), pad=4); F.wash(S, 'yellow', 1.1, slip=(.5, -.5)); F.contour(S, .7, 1.3)
    # the grass right in front of us, on both sides, like a curtain that is open
    for x, L, lean, bd, w_, g in ((-40, 930, .16, .55, 30, 1), (60, 760, .05, .35, 22, 0), (150, 620, .20, .8, 19, 3), (-10, 560, .4, .9, 24, 4), (240, 420, -.05, .5, 15, 2), (1985, 1040, -.22, -.5, 34, 4), (1890, 800, -.08, -.42, 24, 1), (1800, 640, -.12, -.8, 20, 0), (1950, 540, -.45, -.9, 26, 3), (1690, 430, .05, -.6, 15, 2), (330, 300, .2, .7, 12, 1), (1600, 300, -.1, -.7, 12, 0)): blade(F, x, H + 60, L, lean, bd, w_, greens[g], seed=int(x) % 97, pitch=6.2, line=1.25)
    out(F, 'meadow')


def lamp(F, x, y, s=1.0):
    """A storm lantern, hung up by its wire."""
    P = lambda q: [(x + a * s, y + b * s, *c) for a, b, *c in q]; F.stroke(P([(-44, -66), (-62, -150), (0, -214), (62, -150), (44, -66)]), [2.6, 3.0, 2.6])
    def metal(q, pig='steel', st=.95, ang=0, **o): S = F.shape(spline(P(q))); t = S.tone(rim=.4); F.wash(S, pig, st, tone=t, shade=.5, light=.5); F.wash(S, 'black', .35, where=np.clip(t * 1.4 - .1, 0, 1)); F.hatch(S, S.phi(ang, .4), t, pitch=5, lo=.2, hi=.7); F.contour(S, 1.4, 3.4); return S
    G = F.shape(spline(P([(-34, -58), (-52, -10), (-40, 44), (-26, 62, 'c'), (26, 62, 'c'), (40, 44), (52, -10), (34, -58)]))); F.wash(G, 'yellow', .95, pool=.5, keep=np.exp(-(((G.X - x) / (20 * s)) ** 2 + ((G.Y - y - 16 * s) / (36 * s)) ** 2) ** 2)); F.contour(G, 1.4, 3); F.stroke(P([(-34, -40), (-44, -6), (-34, 36)]), [.6, 4.6, .6], erase=True)
    fl = F.shape(spline(P([(0, -30, 'c'), (13, 6), (12, 32), (0, 44), (-12, 32), (-12, 8)]))); F.wash(fl, 'orange', .9, keep=np.exp(-(((fl.X - x) / (6 * s)) ** 2 + ((fl.Y - y - 22 * s) / (16 * s)) ** 2))); F.contour(fl, 1.2, 1.8)
    for u in (-1, 1): F.stroke(P([(u * 40, -66), (u * 66, -10), (u * 50, 64)]), [3.6, 4.4, 3.6])
    F.stroke(P([(-62, -8), (0, 3), (62, -8)]), [2.4, 3.4, 2.4]); c = 'c'
    metal([(-46, 62, c), (46, 62, c), (52, 76, c), (-52, 76, c)]); metal([(-64, 76, c), (64, 76, c), (66, 120, c), (0, 126), (-66, 120, c)], st=.8); metal([(-34, -56, c), (-46, -66, c), (-30, -88, c), (30, -88, c), (46, -66, c), (34, -56, c)]); metal([(-20, -88, c), (-24, -112, c), (-10, -124), (10, -124), (24, -112, c), (20, -88, c)]); metal([(66, 92, c), (86, 90, c), (86, 104, c), (66, 104, c)])


def night():
    F = Fig(0, 0, W, H, k=1, ss=2, seed=7); R = np.random.default_rng(3); LX, LY = 664, 296; bg = F.shape(rect(-10, -10, W + 10, H + 10), cover=False, body=False, pad=0); d = np.hypot(bg.X - LX, (bg.Y - LY) * 1.04); li = 1 / (1 + (d / 330) ** 2); nz = noise(bg.m.shape, 330, 5, 3)
    F.hatch(bg, (d + 7 * noise(bg.m.shape, 260, 9)).astype(np.float32), np.clip(1.0 - li * 1.12 + .05 * nz, 0, 1).astype(np.float32), pitch=9.0, lo=.12, hi=.60, jitter=.10, wob=.16, breaks=.03, seed=1)
    F.wash(bg, 'yellow', .80, where=np.clip(.5 + (li - .54) * 5.5 + .10 * nz, 0, 1), pool=.4, crisp=.04); F.wash(bg, 'straw', .5, where=np.clip(.5 + (li - .36) * 7 + .10 * nz, 0, 1), pool=.4, crisp=.04, seed=8)
    for i, (thr, st, pig) in enumerate(((.52, .42, 'sky'), (.38, .62, 'blue'), (.25, .62, 'prussian'), (.155, .60, 'night'), (.095, .55, 'night'))): F.wash(bg, pig, st, where=np.clip(.5 + (thr - li) * (9 + 9 * i) * .6 + .16 * noise(bg.m.shape, 300, 60 + i, 3), 0, 1), pool=.22, bloom=.22, crisp=.05, seed=10 + i)
    for _ in range(46): x, y = R.uniform(0, W), R.uniform(0, 330); r = R.uniform(1.0, 2.6); S = F.shape(oval(x, y, r, r, n=10), pad=3, body=False) if math.hypot(x - LX, y - LY) > 420 else None      # stars: paper that the brush left out
    # the edge of the wood behind the meadow
    xs = np.linspace(-10, W + 10, 90); hh = 742 - 60 * np.abs(noise((1, 90), 9, 14, 3)[0]) - 34 * np.abs(noise((1, 90), 3, 15)[0]) - 60 * sm(1500, 1900, xs); wood = F.shape(np.r_[np.c_[xs, hh], [(W + 10, 900), (-10, 900)]], body=False); dw = np.hypot(wood.X - LX, wood.Y - LY); lw = 1 / (1 + (dw / 330) ** 2); F.wash(wood, 'night', 1.9, bloom=.3); F.wash(wood, 'prussian', .7, where=np.clip(.9 - lw * 2, 0, 1), crisp=.1); F.hatch(wood, (wood.X + 26 * noise(wood.m.shape, 70, 16)).astype(np.float32), np.clip(.85 - lw, 0, 1).astype(np.float32), pitch=7, lo=.1, hi=.55, breaks=.1); F.contour(wood, .8, 1.6)
    gd = F.shape(np.r_[np.c_[xs, 800 + 10 * np.sin(xs / 210)], [(W + 10, H + 10), (-10, H + 10)]], body=False); dg = np.hypot(gd.X - LX, (gd.Y - 760) * 2.2); lg = 1 / (1 + (dg / 420) ** 2); F.wash(gd, 'moss', .7); F.wash(gd, 'prussian', 1.0, where=np.clip(.5 + (.62 - lg) * 3 + .2 * noise(gd.m.shape, 200, 18, 3), 0, 1), pool=.3); F.wash(gd, 'night', 1.1, where=np.clip(.5 + (.34 - lg) * 4 + .2 * noise(gd.m.shape, 260, 19, 3), 0, 1), pool=.3, seed=3); F.hatch(gd, (gd.Y * 1.0 + 9 * noise(gd.m.shape, 240, 20)).astype(np.float32), np.clip(.95 - lg * .9, 0, 1).astype(np.float32), pitch=8, lo=.1, hi=.6, breaks=.05, seed=5)
    # two poles, a rope, and the white sheet on which we collect what comes to the light
    def pole(x0, y0, x1, y1, r): S = F.shape(tube([(x0, y0), ((x0 + x1) / 2 + 3, (y0 + y1) / 2), (x1, y1)], [r, r * .9, r * .8])); t = S.tone(rim=.3); F.wash(S, 'umber', 1.1, tone=t, light=.3); F.wash(S, 'night', .7, where=np.clip(t * 1.3, 0, 1)); F.hatch(S, S.phi(90, .4), t, pitch=5.5, lo=.15, hi=.7, breaks=.05); F.contour(S, 1.6, 3.6)
    pole(738, 930, 726, 92, 11); pole(1722, 940, 1736, 100, 12); F.stroke([(726, 128), (1230, 160), (1736, 134)], [3.4, 3.0, 3.4]); F.stroke([(726, 110), (560, 330), (430, 742)], [2.0, 1.8, 1.6]); F.stroke([(1736, 118), (1830, 420), (1890, 760)], [2.0, 1.8, 1.6])
    top = [(774 + u * 906, 146 + 26 * math.sin(math.pi * u) + 9 * abs(math.sin(math.pi * u * 5))) for u in np.linspace(0, 1, 31)]; bot = [(1702 - u * 946, 806 + 13 * math.sin(u * 19) - 14 * math.sin(math.pi * u)) for u in np.linspace(0, 1, 31)]; sh = F.shape(np.array(top + bot)); u = (sh.X - 774) / 906; v = (sh.Y - 150) / 650
    ridge = np.zeros_like(u); 
    for i in range(6): ridge += np.exp(-((u - i / 5 - .02 * np.sin(v * 5 + i)) / (.012 + .03 * v)) ** 2) * (1 - .55 * v) * (1 if i in (0, 5) else .72)
    ridge += .5 * np.exp(-((v - 1.0 + .02 * np.sin(u * 22)) / .07) ** 2) * (.6 + .4 * np.sin(u * 40)); z = ridge * 17 * F.ss; t = np.clip(sh.tone(z=z, rim=0) * 1.0 + .14 * sm(.55, 1.05, u) + .10 * sm(.75, 1.0, v), 0, 1); F.wash(sh, 'straw', .34, where=np.clip(1.1 - np.hypot(sh.X - LX, sh.Y - LY) / 640 + .1 * noise(sh.m.shape, 200, 24, 2), 0, 1), pool=.3, crisp=.22); F.wash(sh, 'sky', .26, where=np.clip(t * 2.4 - .25, 0, 1), pool=.25, crisp=.16); F.wash(sh, 'steel', .22, where=np.clip(.5 + (u - .84) * 1.8 + .12 * noise(sh.m.shape, 240, 25, 2), 0, 1), pool=.4, crisp=.05); calm = sm(.02, .10, u) * sm(.98, .90, u) * sm(.03, .10, v) * sm(.90, .80, v); F.hatch(sh, sh.phi(90, .6, z=z), (t * (1 - .42 * calm)).astype(np.float32), pitch=7.5, lo=.24, hi=.42, jitter=.12); F.contour(sh, 1.6, 4)
    for i in range(6): x, y = 774 + i * 181.2, 146 + 26 * math.sin(math.pi * i / 5); S = F.shape(spline([(x - 7, y - 22), (x + 7, y - 22), (x + 8, y + 22), (x + 2, y + 24), (x, y + 2), (x - 2, y + 24), (x - 8, y + 22)])); F.wash(S, 'ochre', 1.0); F.contour(S, 1.2, 2.4)
    lamp(F, LX, LY, 1.12)
    # grass round the feet of the poles
    dark = [('green', 1.0, 'night', 1.0), ('viridian', 1.0, 'night', 1.1), ('leaf', .9, 'prussian', 1.0)]
    for i in range(58): x = R.uniform(-10, W + 10); y = R.uniform(880, 975); near = math.exp(-((x - LX - 60) / 420) ** 2); blade(F, x, y, R.uniform(70, 190), R.normal(0, .22), R.normal(0, .5), R.uniform(3.4, 6.5), (('leaf', .9, 'green', .9) if near > .55 and i % 3 else dark[i % 3]), seed=i, pitch=4.6, line=.8)
    b0 = F.body.copy(); F.moon = True; folk.child(F, 1560, 962, 470, pitch=4.8, w=.95); F.moon = False; kid = np.clip(F.body - b0, 0, 1)
    b1 = F.body.copy(); a1 = F.ab.copy(); folk.woman(F, 268, 1836, 1420, net=False, bag=False, jar=False, pitch=7.4, w=1.5); wm = np.abs(F.ab - a1).max(-1) > .012
    # night lies on people as well, except where the lamp reaches them
    q = np.zeros(F.full, np.float32); q[bg.win] = li; X = np.zeros(F.full, np.float32); X[bg.win] = bg.X; n2 = .10 * noise(F.full, 60, 71, 2); side = np.clip((X - 268) / 330, -1, 1); lit = np.where(wm, np.clip(q * 1.1 + side * .42 - .30, 0, 1), np.clip(.62 - (X - 1560) / 420, 0, 1)); m = np.maximum(wm, kid)
    for thr, st, pig in ((.62, .45, 'blue'), (.40, .62, 'prussian'), (.18, .55, 'night')): F.ab += (m * sm(.04, -.04, lit + n2 - thr) * st)[..., None] * PIG[pig]
    for i in range(16): x = [-30, 40, 120, 500, 590, 690, 1190, 1290, 1400, 1690, 1790, 1860, 1930, 220, 1000, 800][i]; blade(F, x, H + 50, R.uniform(150, 330) * (1.25 if x > 1650 or x < 60 else .72), R.normal(0, .16), R.normal(0, .6), R.uniform(8, 14), dark[i % 3], seed=100 + i, pitch=6, line=1.1)
    out(F, 'night')


def drop(F, x, y, r, squash=.86, mag=1.6):
    """A drop of dew: the letters under it are larger, its light is on the wrong side, as in every lens that lies on a leaf."""
    P = oval(x, y, r, r * squash, power=2.15); S = Shape(F, P, 14); X0, Y0 = (S.X - x) / mag + x, (S.Y - y) / mag + y; c = [(Y0 - F.y0) * F.k - .5, (X0 - F.x0) * F.k - .5]; ink = nd.map_coordinates(F.ink, c, order=1, mode='nearest'); ab = np.stack([nd.map_coordinates(F.ab[..., i], c, order=1, mode='nearest') for i in range(3)], -1); F.ink[S.win] = F.ink[S.win] * (1 - S.m) + ink * S.m; F.ab[S.win] = F.ab[S.win] * (1 - S.m[..., None]) + ab * .72 * S.m[..., None]
    e = np.hypot((S.X - x) / r, (S.Y - y) / (r * squash)); side = ((S.X - x) * -.62 + (S.Y - y) * -.78) / r; F.wash(S, 'viridian', .62, where=np.clip(side * .9 + .12, 0, 1), pool=.3, crisp=.10, slip=(0, 0)); F.wash(S, 'yellow', .30, where=np.clip(-side * 1.0 + .05, 0, 1), pool=.2, crisp=.10, slip=(0, 0)); F.hatch(S, (e * r).astype(np.float32), np.clip(side * .9 + .05, 0, 1).astype(np.float32), pitch=6.5, lo=.18, hi=.5)
    h = F.shape(spline([(x - r * .56, y - r * .30), (x - r * .36, y - r * .52), (x - r * .10, y - r * .58), (x - r * .20, y - r * .40), (x - r * .42, y - r * .18)]), cover=True, body=False); F.contour(S, 1.4, 4.2); sh = F.shape(oval(x + r * .34, y + r * .78, r * .86, r * .34, rot=8), cover=False, body=False); q = np.zeros(F.full, np.float32); q[S.win] = S.m; F.hatch(sh, sh.phi(90), (.6 * (1 - q[sh.win])).astype(np.float32), pitch=6, lo=.1, hi=.5)


def leaf():
    F = Fig(0, 0, W, H, k=1, ss=2, seed=9); ax = [(-160, 1000), (520, 700), (1200, 470), (2120, 260)]; S = F.shape(rect(-10, -10, W + 10, H + 10), cover=False, body=False, pad=0); s, n = S.axis(ax, n=120); an = np.abs(n); lane = 236.0; f = lambda a: .86 * a - .00030 * a * a; g = s - f(an) + 12 * noise(S.m.shape, 700, 3, 2); q = g / lane; fr = q - np.floor(q); vein = np.minimum(fr, 1 - fr) * lane                      # g: where the vein that passes here left the midrib
    bul = np.sin(np.pi * fr) ** .75; z = bul * 44 * F.ss * np.clip(an / 130, .25, 1) - 46 * F.ss * np.exp(-(an / 26) ** 2) * 0; t = S.tone(z=z.astype(np.float32), rim=0, gain=1.5, blur=2); t = np.clip(t * .95 + .16 * np.exp(-(an / 60) ** 2) * (n > 0) + .10 * noise(S.m.shape, 420, 4, 2), 0, 1).astype(np.float32)
    F.wash(S, 'sap', 1.0, pool=0, bloom=.32); F.wash(S, 'leaf', .62, where=np.clip(t * 1.9 - .12 + .12 * noise(S.m.shape, 160, 5, 2), 0, 1), pool=.35, crisp=.05); F.wash(S, 'green', .72, where=np.clip(t * 1.7 - .46 + .16 * noise(S.m.shape, 120, 6, 2), 0, 1), pool=.4, crisp=.05, seed=4); F.wash(S, 'viridian', .45, where=np.clip(.5 + (S.Y - 760) / 700 - (S.X - 900) / 2600 + .3 * noise(S.m.shape, 380, 7, 3), 0, 1), pool=.35, crisp=.05, seed=6)
    quiet = np.clip(1 - np.abs(fr - .56) / .20, 0, 1)                                 # the lane in which the words stand
    F.hatch(S, g.astype(np.float32), np.clip(t * (1 - .85 * quiet), 0, 1), pitch=8.2, lo=.16, hi=.46, jitter=.12, wob=.25, drop=.2, along=an, beads=(26, .34)); net = noise(S.m.shape, 60, 12, 2); F.hatch(S, (an + 26 * net + 16 * np.sin(q * 6)).astype(np.float32), np.clip(.33 - .30 * quiet + .1 * net, 0, 1).astype(np.float32), pitch=15, lo=.12, hi=.12, seed=3, breaks=.25, along=g, wob=.8)
    C = spline(ax, False, n=60); L = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]; TT = np.gradient(C, axis=0); TT /= np.hypot(*TT.T)[:, None]; at = lambda ss_, nn: np.array([np.interp(ss_, L, C[:, 0]) - np.interp(ss_, L, TT[:, 1]) * nn, np.interp(ss_, L, C[:, 1]) + np.interp(ss_, L, TT[:, 0]) * nn])
    for i in range(-5, 12):                                                      # the veins: a light ridge with a dark side
        for sd in (-1, 1):
            P = [tuple(at(i * lane + f(a), sd * a)) for a in np.linspace(6, 1250, 26)]; w_ = [13, 11, 9, 7, 5, 3]; V = F.shape(tube(P[::3], [x * .5 for x in w_]), cover=True, body=False, pad=6); F.wash(V, 'yellow', .55, slip=(0, 0), pool=.2); F.wash(V, 'sap', .5, slip=(0, 0)); F.stroke([(x + 3.4, y + 4.2) for x, y in P[::3]], [4.6, 3.8, 3.0, 2.0, 1.2]); F.stroke([(x - 2.6, y - 3.4) for x, y in P[::3]], [1.4, 1.2, 1.0, .6])
    M = F.shape(tube([tuple(p) for p in ax], [30, 26, 21, 15]), body=False); v, u = M.axis(ax, n=120); tm_ = np.clip(.30 + u / 40, 0, 1).astype(np.float32); F.wash(M, 'yellow', .60, tone=tm_); F.wash(M, 'sap', .8, where=np.clip(tm_ * 1.4, 0, 1)); F.hatch(M, u, tm_, pitch=6.5, lo=.3, hi=.6); F.contour(M, 1.8, 6)
    up = ["", "", "", "Chairs stay at 2.50", "Lanterns: 150 maximum", "By Fri 16 Apr: weekend phone rota", "Find four helpers who can lift", "Sat 10 Apr: first aid course", "order 24 lawn boards (38 each)", "Draft reply to the one-star review", "Tue 30 Mar: booking form", "By Fri 30 Apr: open day plan", "", "", "", ""]      # the real list of who does what, one line in each lane
    dn = ["", "", "", "Deposit 25%, rest 4 weeks before", "Wed 31 Mar: price list, then to printer", "Tue 6 Apr: big tent to sailmaker for the seam", "By Fri 9 Apr: order 60 matching chairs", "Sat 17 Apr: ask the price of the barn", "Helpers start Mon 17 May", "Don't nail the loose back step", "No tipi this year", "Second van: talk in June", "", "", "", ""]
    for i in range(-5, 11):
        for sd in (-1, 1): off = .56 * lane; P = [tuple(at(i * lane + off + f(a), sd * a)) for a in np.linspace(58, 1240, 40)]; leaning_text(F, P, (up if sd < 0 else dn)[i + 5], 66, off=20)
    # somebody has been here before: two holes with brown edges; and dew
    for x, y, r, k_ in ((1650, 860, 74, 3), (1762, 948, 34, 5)):                       # a hole is paper. Something has eaten here: small round bites, a brown edge, and the leaf has some thickness
        a = np.linspace(0, 2 * math.pi, 170, endpoint=False); rad = r * (1 + .17 * np.sin(2 * a + k_) + .09 * np.sin(3 * a + 1)) - r * .13 * np.abs(np.sin(a * (9 if r > 50 else 6) + k_)) ** .6; O = np.c_[x + np.cos(a) * rad, y + np.sin(a) * rad * .84]
        big = Shape(F, (O - [x, y]) * (1.17 if r > 50 else 1.26) + [x, y]); F.wash(big, 'umber', 1.15, pool=.8, bloom=.6, rag=3); F.wash(big, 'ochre', .6, pool=.3); H_ = F.shape(O, cover=True, body=False); top_ = np.clip(1.05 - H_.d / (r * .62) - np.clip((H_.Y - y) / r, -.4, 1) * .9, 0, 1).astype(np.float32); F.wash(H_, 'steel', .5, where=top_, pool=.2, crisp=.2); F.hatch(H_, H_.phi(62), top_, pitch=5.4, lo=.08, hi=.60); F.contour(H_, 2.6, 1.1)
    for x, y, r in ((420, 330, 74), (512, 236, 26), (1500, 250, 44), (1010, 900, 56), (1100, 962, 20)): drop(F, x, y, r)
    out(F, 'leaf')


def grass():
    F = Fig(0, 0, W, H, k=1, ss=2, seed=11); R = np.random.default_rng(12); bg = F.shape(rect(-10, -10, W + 10, H + 10), cover=False, body=False, pad=0); nn_ = noise(bg.m.shape, 420, 3, 3); F.wash(bg, 'sky', .52, where=np.clip(.86 - bg.Y / 900 + .4 * nn_, 0, 1), pool=.12, crisp=.42); F.wash(bg, 'sap', .46, where=np.clip(.1 + bg.Y / 900 + .35 * noise(bg.m.shape, 300, 4, 3), 0, 1), pool=.12, crisp=.42, seed=3); F.hatch(bg, (bg.X + 30 * nn_).astype(np.float32), np.clip(bg.Y / 1500 + .1, 0, 1).astype(np.float32), pitch=13, lo=.16, hi=.18, breaks=.2, along=bg.Y)
    pale = [('sap', .55, 'leaf', .30), ('sap', .5, 'viridian', .28)]; mid = [('sap', .9, 'leaf', .7), ('leaf', .8, 'green', .6), ('moss', .7, 'green', .55), ('sap', 1.0, 'green', .6)]
    for i in range(64): blade(F, R.uniform(-80, W + 80), H + 40, R.uniform(620, 1260), R.normal(0, .15), R.normal(0, .5), R.uniform(8, 16), pale[i % 2], seed=i, pitch=9, line=.55)
    for x, h, r, sd in ((1490, 330, 128, 1), (250, 230, 100, 2)):                   # daisies from below: we see their green backs, and the sky through the petals
        blade(F, x - 60, H + 40, H - h + 20, .02, .07, 11, mid[0], seed=sd, line=.9); cx, cy = x, h
        for k_ in range(19): a = k_ / 19 * 2 * math.pi + .1; L_ = r * R.uniform(.92, 1.08); bx, by = cx + math.cos(a) * r * .22, cy + math.sin(a) * r * .09; ex, ey = cx + math.cos(a) * L_, cy + math.sin(a) * L_ * .44 - r * .16; mx, my = (bx + ex) / 2, (by + ey) / 2; S = F.shape(tube([(bx, by), (mx, my - 4), (ex, ey)], [r * .035, r * .095, r * .085]), pad=8); t = np.clip(.25 + .5 * (S.Y - cy) / r, 0, 1).astype(np.float32); F.wash(S, 'rose', .22, where=np.clip(1 - np.hypot(S.X - ex, S.Y - ey) / (r * .5), 0, 1)); F.wash(S, 'steel', .22, where=np.clip(t * 2, 0, 1)); v, u = S.axis([(bx, by), (mx, my - 4), (ex, ey)]); F.hatch(S, u, t, pitch=5, lo=.2, hi=.4); F.contour(S, .9, 1.9)
        S = F.shape(spline([(cx - r * .30, cy - r * .02), (cx - r * .2, cy + r * .12), (cx - 8, cy + r * .24), (cx + 8, cy + r * .24), (cx + r * .2, cy + r * .12), (cx + r * .30, cy - r * .02), (cx, cy - r * .10)])); t = S.tone(); F.wash(S, 'leaf', 1.0, tone=t); F.hatch(S, S.phi(0), t, pitch=5, lo=.2); F.contour(S, 1.2, 2.6)
    for i in range(15): blade(F, [90, 260, 420, 560, 700, 1180, 1330, 1470, 1620, 1760, 1880, 30, 1240, 480, 1690][i], H + 50, R.uniform(620, 1180), R.normal(0, .13), R.normal(0, .55), R.uniform(16, 27), mid[i % 4], seed=30 + i, pitch=7, line=.9)
    big = [((760, H + 60), (800, 760), (930, 380), (1130, -60)), ((1420, H + 60), (1330, 760), (1240, 520), (1060, 300)), ((120, H + 60), (190, 700), (330, 420), (560, 210))]; rr = [[104, 116, 112, 92], [58, 62, 48, 8], [54, 60, 46, 6]]; lines = ["8 bookings worth 7,470, down from 10 worth 10,800 the week before", "It would take the week to 10,570.", "is waiting for our yes."]
    for j in (2, 1, 0):                                                             # three broad blades that face us, with a line of print along each: here insects climb
        P, r = big[j], rr[j]; S = F.shape(tube(list(P), r)); v, u = S.axis(list(P), n=90); R_ = np.interp(v, np.linspace(0, v.max(), len(r)), r); w_ = u / R_; t = np.clip(.10 + .50 * sm(.0, .16, w_) + .22 * np.clip(np.abs(w_) - .6, 0, 1) + .08 * noise(S.m.shape, 200, 40 + j, 2), 0, 1).astype(np.float32); F.wash(S, 'sap', 1.0, tone=t, shade=.4, pool=.6); F.wash(S, 'leaf', .75, where=np.clip(t * 1.7 - .1, 0, 1), pool=.35, crisp=.05); F.wash(S, 'green', .5, where=np.clip(t * 1.5 - .42 + .2 * noise(S.m.shape, 170, 50 + j, 2), 0, 1), pool=.35, crisp=.05, seed=3)
        inn = np.clip(1 - np.abs(np.abs(w_) - .46) / .22, 0, 1) if j == 0 else np.clip(1 - np.abs(w_ + .42) / .3, 0, 1); F.hatch(S, (w_ * R_.mean()).astype(np.float32), np.clip(t * (1 - .8 * inn), 0, 1), pitch=7.5, lo=.12, hi=.46, seed=j, drop=.3, along=v); C = spline(list(P), False, n=40); F.stroke([tuple(p) for p in C[::8]], [7, 6, 5, 2.4]); F.stroke([(p[0] - 5, p[1] - 1) for p in C[::8]], [4, 3, 2], erase=True); F.contour(S, 1.8, 5.4)
        C2 = [tuple(p) for p in C[2::6]]; 
        if j == 0: leaning_text(F, C2, lines[0], 70, off=-26, start=40); leaning_text(F, C2, lines[1], 70, off=76, start=60)
        else: leaning_text(F, C2, lines[j], 40, off=-12, start=80)
    drop(F, 846, 560, 40); drop(F, 878, 632, 17)
    for i, x in enumerate((-20, 40, 1850, 1940, 1580, 330)): blade(F, x, H + 70, [560, 330, 380, 640, 250, 220][i], [.12, .3, -.2, -.1, -.2, .2][i], [.5, .9, -.7, -.5, -.8, .8][i], [40, 26, 28, 44, 20, 18][i], [('leaf', 1.1, 'green', 1.0), ('green', 1.0, 'viridian', .7)][i % 2], seed=80 + i, pitch=7.5, line=1.4)
    out(F, 'grass')


def warp(F, im, quad, clip=None, gain=1.05):
    """A picture of print laid on a slanted sheet: the corners of the picture go to the corners of the quad (clockwise from the upper left)."""
    h, w = im.shape; q = np.array(quad, float); M = []; src = [(0, 0), (w, 0), (w, h), (0, h)]
    for (x, y), (u, v) in zip(q, src): M += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
    c = np.linalg.solve(np.array(M), np.array([s for p_ in src for s in p_], float)); S = Shape(F, q, 4); d = c[6] * S.X + c[7] * S.Y + 1; u, v = (c[0] * S.X + c[1] * S.Y + c[2]) / d, (c[3] * S.X + c[4] * S.Y + c[5]) / d; lay = nd.map_coordinates(im, [v, u], order=1, mode='constant') * S.m
    if clip is not None: k = np.zeros(F.full, np.float32); k[clip.win] = clip.m; lay = lay * k[S.win]
    F.ink[S.win] = np.maximum(F.ink[S.win], np.clip(lay * gain, 0, 1))


def pebble(F, x, y, r, sq, pig, seed, light=.5):
    R = np.random.default_rng(seed); q = np.linspace(0, 2 * math.pi, 9, endpoint=False); S = F.shape(spline([(x + math.cos(a) * r * (1 + R.normal(0, .07)), y + math.sin(a) * r * sq * (1 + R.normal(0, .07))) for a in q], n=8)); t = S.tone(rim=.4); F.wash(S, pig[0], pig[1], tone=t, shade=.6, light=light, seed=seed); F.wash(S, 'steel', .5, where=np.clip(t * 1.4 - .1, 0, 1), pool=.3, seed=seed + 1)
    if seed % 3 == 0: F.stipple(S, t + .1, cell=5, r=1.5, thr=.16, seed=seed)
    F.hatch(S, S.phi(90 if seed % 2 else 70, .5), t, pitch=5.8, lo=.24, hi=.62, seed=seed); F.contour(S, 1.0, 3.2)


def pond():
    F = Fig(0, 0, W, H, k=1, ss=2, seed=13); R = np.random.default_rng(21); y0 = 236; bg = F.shape(rect(-10, -10, W + 10, H + 10), cover=False, body=False, pad=0); sf = y0 + 7 * np.sin(bg.X / 210) + 3 * np.sin(bg.X / 67 + 1); wet = sm(-1.5, 1.5, bg.Y - sf); dep = np.clip((bg.Y - y0) / 720, 0, 1); n3 = lambda s, c: noise(bg.m.shape, c, s, 3)
    F.wash(bg, 'sky', .44, where=(1 - wet) * np.clip(.7 - bg.Y / 500 + .35 * n3(2, 400), 0, 1), pool=.14, crisp=.40); F.wash(bg, 'sap', .30, where=wet, pool=.2, crisp=.02); F.wash(bg, 'sky', .55, where=wet, pool=.4, crisp=.02, seed=2)
    for i, (thr, pig, st) in enumerate(((.20, 'viridian', .30), (.42, 'viridian', .32), (.64, 'prussian', .28), (.86, 'prussian', .30))): F.wash(bg, pig, st, where=np.clip(.5 + (dep - thr) * 5 + .55 * n3(5 + i, 420) + .55 * ((bg.X / W - .5) * 2) ** 4, 0, 1) * wet, pool=.3, crisp=.05, seed=8 + i)
    F.hatch(bg, (bg.Y + 9 * noise(bg.m.shape, 340, 14) + 4 * np.sin(bg.X / 60 + bg.Y / 30)).astype(np.float32), np.clip((.16 + .5 * dep + .25 * ((bg.X / W - .5) * 2) ** 4) * wet, 0, 1).astype(np.float32), pitch=11, lo=.10, hi=.34, breaks=.07, jitter=.16); F.stroke([(x, y0 + 7 * math.sin(x / 210) + 3 * math.sin(x / 67 + 1)) for x in range(-10, W + 40, 30)], [2.6, 4.2, 2.2, 3.8, 2.6]); F.stroke([(x, y0 + 12 + 7 * math.sin(x / 210) + 3 * math.sin(x / 67 + 1)) for x in range(-10, W + 40, 30)], [.4, 1.6, .5, 1.4, .3])
    for i in range(70): x = R.uniform(-20, W + 20); blade(F, x, y0 + 12, R.uniform(90, 330) * (1.1 if x < 420 or x > 1500 else .5), R.normal(0, .12), R.normal(0, .35), R.uniform(3, 7), [('sap', .9, 'green', .6), ('leaf', .9, 'viridian', .6), ('moss', .8, 'green', .5)][i % 3], seed=i, pitch=5, line=.7) if x < 640 or x > 1330 or i % 7 == 0 else None
    xs = np.linspace(-20, W + 20, 50); bed = F.shape(np.r_[np.c_[xs, 812 + 30 * np.sin(xs / 260 + 1) - 70 * np.abs((xs / W - .5) * 2) ** 3], [(W + 20, H + 20), (-20, H + 20)]], cover=True, body=False); F.wash(bed, 'straw', .8); F.wash(bed, 'steel', .55); F.wash(bed, 'umber', .5, where=np.clip((bed.Y - 860) / 260 + .4 * noise(bed.m.shape, 200, 31, 3), 0, 1), pool=.3, crisp=.05); F.stipple(bed, np.clip((bed.Y - 780) / 300, .1, .9), cell=9, r=1.9, thr=.1); F.contour(bed, 1.2, 2.2)
    for x, y, r in ((560, y0 + 4, 120), (1390, y0 + 2, 150), (1180, y0 + 5, 70)):       # lily pads, from the side, with their stalks
        st = [(x, y + 4), (x + 30, y + 220), (x - 14, y + 470), (x + 50, 900)]; F.shape(tube(st, [4.4, 4, 4.4])); V = F.shape(tube(st, [4.4, 4, 4.4])); F.wash(V, 'leaf', 1.0); F.contour(V, 1, 2.6); S = F.shape(spline([(x - r, y - 6), (x - r * .4, y - 20), (x + r * .3, y - 18), (x + r, y - 4), (x + r * .5, y + 14), (x - r * .4, y + 15)])); t = np.clip(.3 + (S.Y - y) / 24, 0, 1).astype(np.float32); F.wash(S, 'sap', 1.0, tone=t); F.wash(S, 'green', .8, where=np.clip(t * 1.4, 0, 1)); F.hatch(S, S.phi(0, .2), t, pitch=5.5, lo=.25, hi=.55); F.contour(S, 1.4, 3.6)
    q = [(470, 792), (1296, 770), (1480, 938), (384, 966)]; sh = F.shape(np.array([(x + 14, y + 16) for x, y in q]), cover=False, body=False); F.hatch(sh, sh.phi(90), np.full(sh.m.shape, .7, np.float32), pitch=7, lo=.1, hi=.6); edge = []
    for i in range(4): a, b = q[i], q[(i + 1) % 4]; edge += [(a[0] + (b[0] - a[0]) * u + R.normal(0, 3), a[1] + (b[1] - a[1]) * u + R.normal(0, 3)) for u in np.linspace(0, 1, 16)[:-1]]
    P_ = F.shape(np.array(edge)); F.wash(P_, 'sky', .42, bloom=.3); F.wash(P_, 'steel', .35, where=np.clip(.5 + (P_.X - 980) / 700 + .3 * noise(P_.m.shape, 200, 33, 2), 0, 1), pool=.4, crisp=.05); F.hatch(P_, P_.phi(90), np.clip((P_.X - 900) / 900, 0, .5).astype(np.float32), pitch=8, lo=.2, hi=.3); F.contour(P_, 1.6, 3.6)
    im = Image.new('L', (1500, 430), 0); D = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, 104); D.text((60, 96), "Sat 15 May: Bram,", 255, font=f, anchor='ls'); D.text((60, 236), "Marlow job, without helpers", 255, font=f, anchor='ls'); D.text((60, 376), "No date: Bram: Find the four", 255, font=f, anchor='ls'); warp(F, np.asarray(im, np.float32) / 255, q, clip=P_)
    k = [(1026, 792), (1170, 788), (1190, 828), (1040, 834)]; hole = F.shape(np.array(sum([[(k[i][0] + (k[(i + 1) % 4][0] - k[i][0]) * u + R.normal(0, 3), k[i][1] + (k[(i + 1) % 4][1] - k[i][1]) * u + R.normal(0, 3)) for u in np.linspace(0, 1, 7)[:-1]] for i in range(4)], [])), cover=True, body=False); F.wash(hole, 'umber', 1.1); F.hatch(hole, hole.phi(80), np.full(hole.m.shape, .8, np.float32), pitch=6, lo=.1, hi=.6); F.contour(hole, 1.4, 3)
    pig = [('straw', .8), ('steel', .7), ('linen', .9), ('ochre', .5), ('grey', .7), ('silver', .7)]; many = sorted([(R.uniform(-20, W + 20), R.uniform(930, 1110), R.uniform(22, 62)) for _ in range(120)] + [(R.uniform(-20, 420), R.uniform(800, 960), R.uniform(16, 50)) for _ in range(26)] + [(R.uniform(1500, W + 20), R.uniform(790, 960), R.uniform(16, 54)) for _ in range(28)], key=lambda p: p[1])
    for i, (x, y, r) in enumerate(many): pebble(F, x, y, r, R.uniform(.55, .78), pig[R.integers(6)], i)
    for x, L, le, b, w_ in ((120, 700, .10, .4, 13), (190, 560, -.05, .5, 11), (60, 620, .0, .7, 12), (250, 400, .2, .5, 9), (1800, 720, -.10, -.5, 13), (1720, 560, .06, -.5, 11), (1880, 640, 0, -.7, 13), (1660, 380, -.15, -.6, 9)): blade(F, x, 960, L, le, b, w_, ('leaf', 1.0, 'viridian', .8), seed=int(x), pitch=6)
    for i in range(26): x, y, r = R.uniform(640, 1300) + (0 if i % 3 else 160), 0, R.uniform(3, 9); y = R.uniform(330, 720); F.contour(F.shape(oval(x, y, r, r, n=20), cover=False, body=False), 1.0, 2.2) if i < 11 else None
    out(F, 'pond')


def porch():
    F = Fig(0, 0, W, H, k=1, ss=2, seed=15); R = np.random.default_rng(5); fl = 812
    x = -30.0; i = 0
    while x < 1590:                                                              # whitewashed boards, the wash has run into the joints
        w_ = R.uniform(108, 150); S = F.shape(rect(x, -10, x + w_ - 3, fl), body=False); kn = [(x + R.uniform(.25, .75) * w_, R.uniform(60, fl - 60)) for _ in range(R.integers(0, 3))]; ph = S.X + 7 * noise(S.m.shape, 500, i, 2)
        for kx, ky in kn: r = np.hypot((S.X - kx) * 1.7, (S.Y - ky) * .55); ph = ph + np.sign(S.X - kx) * 26 * np.exp(-(r / 34) ** 2)
        t = np.clip(.17 + .10 * noise(S.m.shape, 300, 40 + i, 2) + .30 * np.exp(-(S.X - x) / 5) + .25 * np.exp(-(x + w_ - S.X) / 6) + .30 * sm(fl - 90, fl, S.Y), 0, 1); F.wash(S, 'linen', .55, bloom=.5, seed=i); F.wash(S, 'sky', .34, where=np.clip(.5 + (S.X + S.Y * 1.25 - 1720) / 900 + .3 * noise(S.m.shape, 260, 60 + i, 2), 0, 1), pool=.4, crisp=.04, seed=i); F.hatch(S, ph.astype(np.float32), t.astype(np.float32), pitch=10, lo=.13, hi=.24, breaks=.16, along=S.Y, seed=i, wob=.3); F.contour(S, .8, 2.6)
        for j_, (kx, ky) in enumerate(kn): a_, b_ = [(7, 15), (10, 13), (5, 9), (12, 20)][(i * 3 + j_) % 4]; ex, ey = [(2, 3), (-3, 1), (0, 0), (3, -5)][(i + j_ * 2) % 4]; K = F.shape(oval(kx, ky, a_, b_, power=2.0 + .5 * ((i + j_) % 2), rot=(i * 37 + j_ * 50) % 40 - 20), cover=False, body=False); F.hatch(K, np.hypot(K.X - kx - ex * np.clip(1 - np.hypot(K.X - kx, K.Y - ky) / b_, 0, 1), (K.Y - ky - ey) * a_ / b_).astype(np.float32), np.full(K.m.shape, [.55, .8, .95, .5][(i + j_) % 4], np.float32), pitch=[3.6, 3.0, 2.6, 4.4][(i + j_) % 4], lo=.1, hi=.55, breaks=.12); F.contour(K, .6, 1.8)      # no two knots alike
        x += w_; i += 1
    D_ = F.shape(rect(1610, -10, W + 10, fl + 4), body=False); hz = 420; F.wash(D_, 'sky', .55, where=np.clip((hz - D_.Y) / 200 + .3 * noise(D_.m.shape, 160, 3, 2), 0, 1), crisp=.05); F.wash(D_, 'sap', .9, where=sm(hz - 2, hz + 2, D_.Y), crisp=.03); F.wash(D_, 'leaf', .6, where=np.clip((D_.Y - hz - 60) / 240 + .3 * noise(D_.m.shape, 120, 4, 2), 0, 1), crisp=.05, seed=2); F.hatch(D_, (D_.Y + 3 * noise(D_.m.shape, 200, 6)).astype(np.float32), np.clip((hz - 60 - D_.Y) / 500, 0, .5).astype(np.float32), pitch=9, lo=.1, hi=.3)      # the open door: the meadow
    for k_ in range(170): u = R.random(); y = hz + 14 + (fl - hz + 70) * u ** 1.4; xx = R.uniform(1600, W + 10); L = 14 + 150 * u; a = R.normal(.05, .16); F.strokes([(spline([(xx, y), (xx + a * L * .5, y - L * .5), (xx + a * L * 1.4, y - L)], False, n=5), [.7 + 2.0 * u, .6 + 1.4 * u, .3])], clip=D_)
    for j, y in enumerate((hz + 40, hz + 66, hz + 104, hz + 158, hz + 236)): s = [15, 22, 33, 50, 74][j]; f = ImageFont.truetype(FONT, s * 2); tx = ["8 bookings worth 7,470, down from 10", "I will write to you by Wednesday", "Bram needs a yes today. If the van", "reaches Penhallow Yards by 30", "order 60 matching"][j]; im = Image.new('L', (700, s * 3), 0); ImageDraw.Draw(im).text((0, s * 2.2), tx, 255, font=f, anchor='ls'); warp(F, np.asarray(im, np.float32) / 255, [(1616, y - s * .7), (1616 + 350, y - s * .7), (1616 + 350, y + s * .2), (1616, y + s * .2)], clip=D_)
    for x0, w_ in ((1584, 30),): S = F.shape(rect(x0, -10, x0 + w_, fl + 2), body=False); t = np.clip((S.X - x0) / w_ * .8 + .1, 0, 1).astype(np.float32); F.wash(S, 'blue', .85, tone=t); F.hatch(S, S.X.copy(), t, pitch=6, lo=.2, hi=.6); F.contour(S, 1.4, 4)
    fb = F.shape(rect(-10, fl, W + 10, H + 10), body=False); cx, vy = 900.0, 300.0; u = (fb.X - cx) / (fb.Y - vy); q = u * 6.1; fr = q - np.floor(q); t = np.clip(.24 + .3 * np.exp(-np.minimum(fr, 1 - fr) * 26) + .34 * np.exp(-(fb.Y - fl) / 36) + .1 * noise(fb.m.shape, 160, 9, 2), 0, 1); F.wash(fb, 'ochre', .42, bloom=.4); F.wash(fb, 'umber', .30, where=np.clip(.30 + .5 * noise(fb.m.shape, 240, 10, 3) + .5 * np.exp(-(fb.Y - fl) / 60), 0, 1), pool=.35, crisp=.05); F.hatch(fb, (u * 330 + 5 * noise(fb.m.shape, 120, 11)).astype(np.float32), t.astype(np.float32), pitch=8, lo=.12, hi=.36, breaks=.1, along=fb.Y)
    for k_ in range(-9, 12): F.stroke([(cx + (k_ / 6.1) * (fl - vy), fl), (cx + (k_ / 6.1) * (H + 10 - vy), H + 10)], [2, 4.2])
    F.stroke([(-10, fl), (1586, fl)], [3, 4, 3]); rail = F.shape(rect(96, 118, 1330, 152)); t = rail.tone(dome=.5); F.wash(rail, 'blue', .85, tone=t, shade=.5); F.hatch(rail, rail.phi(90, .2), t, pitch=6, lo=.2, hi=.6, breaks=.06); F.contour(rail, 1.4, 4)
    for k_ in range(7): px = 182 + k_ * 178; S = F.shape(tube([(px, 134), (px + 4, 152), (px + 7, 166)], [9, 8, 11])); t = S.tone(); F.wash(S, 'ochre', 1.0, tone=t); F.hatch(S, S.phi(90), t, pitch=5, lo=.2); F.contour(S, 1.2, 3)
    for sx, sy, rx, ry in ((1010, 978, 190, 16), (770, 990, 190, 15), (1420, 982, 210, 15), (1420, 902, 130, 10)): sh = F.shape(oval(sx + 40, sy, rx, ry), cover=False, body=False); F.hatch(sh, sh.phi(90), np.full(sh.m.shape, .8, np.float32), pitch=6.2, lo=.1, hi=.6); F.wash(sh, 'umber', .5)
    # the stool; her hat lies on it, but as a thing of its own (props.py hat), so that somebody can pick it up
    leg = lambda a, b: (lambda S, t: (F.wash(S, 'sienna', 1.0, tone=t), F.wash(S, 'umber', .5, where=np.clip(t * 1.3, 0, 1)), F.hatch(S, S.phi(90, .3), t, pitch=5.4, lo=.2, hi=.7), F.contour(S, 1.4, 4)))(*(lambda S: (S, S.tone(rim=.4)))(F.shape(tube([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b], [13, 12, 10]))))
    for a, b in (((1330, 640), (1318, 896)), ((1470, 640), (1492, 900)), ((1290, 650), (1258, 972)), ((1500, 650), (1546, 978)), ((1284, 820), (1520, 828))): leg(a, b)
    D = folk.Draw(F, 0, 0, 1000, pitch=6.4, w=1.2); D.cloth([(1236, 628), (1290, 604), (1400, 596), (1510, 604), (1556, 630), (1546, 658), (1480, 676), (1390, 680), (1300, 674), (1246, 656)], (('sienna', 1.0), ('umber', .4)), dome=.4, lo=.2)
    # boots: one stands, one has given up; mud on both
    BO = (('moss', 1.05), ('umber', .5)); D.cloth([(1010, 640), (1002, 760), (1010, 860), (980, 896), (904, 922), (890, 956), (930, 972), (1060, 972), (1110, 962), (1112, 900), (1106, 780), (1112, 642), (1060, 628)], BO, folds=[([(1006, 830), (1060, 810), (1108, 836)], 22, 12), ([(1008, 870), (1050, 856), (1106, 874)], 18, 10), ([(1004, 740), (1060, 728), (1108, 742)], 12, 10)], lo=.14, seed=6); D.cloth([(1010, 642), (1060, 630), (1112, 644), (1062, 660)], (('umber', 1.4),), dome=.3, lo=.1, seed=7); D.cloth([(888, 952), (930, 968), (1060, 970), (1112, 958), (1112, 978), (1050, 988), (920, 986), (888, 970)], (('umber', 1.5),), lo=.1, seed=8)
    D.cloth([(610, 930), (640, 886), (760, 884), (830, 894), (862, 880), (868, 836), (892, 806), (924, 812), (926, 870), (916, 940), (890, 978), (800, 984), (660, 986), (618, 972)], BO, folds=[([(812, 890), (826, 930), (814, 976)], 22, 12), ([(848, 886), (866, 930), (850, 974)], 18, 10), ([(720, 888), (732, 930), (722, 980)], 12, 10)], lo=.14, seed=9, ang=10); D.cloth([(612, 930), (632, 900), (650, 930), (640, 970), (620, 966)], (('umber', 1.4),), dome=.3, lo=.1, seed=10); D.cloth([(890, 806), (924, 806), (944, 830), (944, 910), (922, 960), (912, 946), (924, 870)], (('umber', 1.5),), lo=.1, seed=11)
    out(F, 'porch')


PLACES = dict(meadow=meadow, night=night, leaf=leaf, grass=grass, pond=pond, porch=porch)
if __name__ == "__main__":
    for n in sys.argv[1:]: t0 = time.time(); PLACES[n](); print(f"{time.time() - t0:.0f} s")
