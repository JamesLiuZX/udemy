"""The wardrobe: twenty patches, each cut from what somebody wore at work. One function sews one patch; the lamp stands where it always stands.

    v/bin/python patches.py [name ...] [--px 4.8]        -> ../assets/patch/<name>.avif     (--draft DIR: jpg files elsewhere, for looking)

A patch is 280 to 440 wide and 225 high (pixels of the film) with a margin of 8 round it, drawn at 4.8 times that size, so it fills the whole frame when the camera goes in.
x and y below are pixels of the film. y counts from the upper seam; x counts so that the right seam is always at 360: the evidence of the garment (a pocket, a button, a stain) lies on the right, and the left half stays plain for the label.
"""
import sys, time, json
import numpy as np
from loom import *
from PIL import Image, ImageDraw, ImageFont
H0, MG = 225, 8; W0 = dict(boiler=440, denim=440, uniform=440, tweed=440, shirt=400, tie=400, post=400, canvas=400, dots=360, pin=360, trench=360, marl=360, blouse=320, towel=320, pyjama=320, knit=320, cords=280, ticking=280, tatt=280, hound=280); NOW = [360]      # five widths, four patches of each: one of each makes a row of 1800
HERE = os.path.dirname(os.path.abspath(__file__)); FONTS = os.path.join(HERE, '../../../studio/assets/fonts')
REG = {}
def patch(f): REG[f.__name__] = f; return f

class Bench:
    """What every patch starts from: its relief, and rulers in pixels of the film."""
    def __init__(s, S, seed, **k): s.S = S; s.k = S / 5; s.W = NOW[0]; s.dx = s.W - 360; s.w, s.h = int((s.W + 2 * MG) * S), int((H0 + 2 * MG) * S); s.seed = seed; s.M, s.st, s.ds = pad(s.h, s.w, S, m=MG, seed=seed, **k); s.yy, s.xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); s.u, s.v = s.xx / S - MG - s.dx, s.yy / S - MG
    def new(s, M=None): return Cloth(s.h, s.w, s.M if M is None else M)
    def px(s, x): return (x + MG + s.dx) * s.S
    def py(s, y): return (y + MG) * s.S
    def P(s, *pts): return [(s.px(x), s.py(y)) for x, y in pts]
    def rect(s, x, y, w, h, wob=.6, r=0.):
        """Distance to the edge of a cut rectangle, positive inside, in pixels of the picture. Its edges are not quite straight."""
        n = lambda a, i: _line(np.clip(a / 26 + 2, 0, 60), s.seed * 50 + i) * wob
        q = np.minimum(np.minimum(s.u - x + n(s.v, 1), x + w - s.u + n(s.v, 2)), np.minimum(s.v - y + n(s.u, 3), y + h - s.v + n(s.u, 4))); return q * s.S
    def oval(s, x, y, a, b): d = np.hypot((s.u - x) / a, (s.v - y) / b); return (1 - d) * min(a, b) * s.S
    def text(s, t, x, y, size, font='texgyreschola-bold.otf', track=0.):
        im = Image.new('L', (s.w, s.h)); d = ImageDraw.Draw(im); f = ImageFont.truetype(os.path.join(FONTS, font), int(size * s.S)); X = s.px(x)
        for ch in t: d.text((X, s.py(y)), ch, 255, f, anchor='ls'); X += d.textlength(ch, f) + track * s.S
        return np.asarray(im, np.float32) / 255
from loom import _line
WHITE, INK = '#e9eaea', '#20283d'

@patch
def dots(S):                                                                    # the switchboard: a dark dress with white spots, like the holes of a dial
    b = Bench(S, 11); c = b.new().weave(PLAIN, warp='#2a3552', weft='#33405f', pw=9 * b.k, pf=9 * b.k, tone=.24, slub=.4, seed=11, turn=3); X, Y = c.X / S, c.Y / S; p = 25.; j = np.floor(Y / (p * .866)); i = np.floor(X / p + .5 * (j % 2)); cx = (i + .5 - .5 * (j % 2)) * p; cy = (j + .5) * p * .866; r = np.hypot(X - cx, Y - cy) + .35 * soft(b.h, b.w, 5, 3); c.paint(np.clip((5.4 - r) * 2.2, 0, 1), '#e6e4dc', .94); return b, c.hairs(3000, color='#9fb0d2', k=.12)
@patch
def shirt(S):                                                                   # appointments: a striped shirt with its row of buttons
    b = Bench(S, 4); st = threads([('#eceeef', 12), ('#5c80b0', 7)]); c = b.new().weave(PLAIN, warp=st, weft='#eceeef', pw=9 * b.k, pf=9 * b.k, slub=.3, tone=.10, seed=3); x, w = 238, 52; o = b.new(); o.coords(8, wob=1.2); o.weave(PLAIN, warp=st, weft='#eceeef', pw=9 * b.k, pf=9 * b.k, slub=.3, tone=.10, seed=5); c.lay(o, b.rect(x, -20, w, 280, .4), 7 * b.k, 6 * b.k)
    for q in (x + 6, x + w - 6): c.sew(b.P((q, -8), (q, 233)), WHITE, 13 * b.k, 7 * b.k, 3.2 * b.k, seed=int(q))
    for i, y in enumerate((36, 110, 186)): c.cord(b.P((x + w / 2, y - 15), (x + w / 2 + .5, y + 15)), 4 * b.k, '#d5d9dd', seed=i); c.dome(b.px(x + w / 2 + [0, .8, -.5][i]), b.py(y), 10.5 * S, '#f1efe8', rim=.35, holes=4, gloss=.55, flat=.75, height=9 * b.k, seed=i, thread='#dfe3e6')
    return b, c.hairs(700, k=.12, lift=.35)
@patch
def cords(S):                                                                   # filing: corduroy, one rib beside the other
    b = Bench(S, 23, stiff=1.5); c = b.new(); c.coords(23, bend=14, wob=5); X, Y = c.X / S, c.Y / S; p = 10.4; q = X / p; i = np.floor(q); f = q - i; rib = np.clip(np.sin(np.pi * np.clip((f - .10) / .80, 0, 1)), 0, 1) ** .62; pile = soft(b.h, b.w, 2.2 * b.k, 1) * .5 + ndi.gaussian_filter(np.random.default_rng(2).normal(0, 1, (b.h, b.w)), (5 * b.k, .9 * b.k)).astype(np.float32) * 2.2; c.H = c.M + rib * 8.5 * b.k + pile * 1.1 * b.k * rib; wear = np.clip(soft(b.h, b.w, 150 * b.k, 9) * .5 + .15, 0, 1) * rib ** 6; base = lin('#9a5624') * (1 + .13 * pile[..., None] * .5) * (.32 + .68 * rib[..., None]); c.C = (base * (1 - .42 * wear[..., None]) + lin('#cf9862') * .42 * wear[..., None]).astype(np.float32); c.A[:] = 1.57; c.sheen = .5; return b, c
@patch
def blouse(S):                                                                  # visitors: the white blouse at the front desk, with tucks, a pearl button and a drop of ink
    b = Bench(S, 31); M = b.M.copy()
    for x in (196, 210, 224): d = b.u - x + _line(b.v / 40 + 3, x) * .5; M += np.where(d < 0, np.exp(np.minimum(d, 0) / 1.1), np.exp(-np.maximum(d, 0) / 5.5)) * 6.5 * b.k
    c = b.new(M).weave(PLAIN, warp='#eef0f1', weft='#f0f1f1', pw=8 * b.k, pf=8 * b.k, slub=.25, tone=.07, seed=31)
    for x in (192.5, 206.5, 220.5): c.sew(b.P((x, -8), (x + .6, 233)), '#dcdfe2', 11 * b.k, 6 * b.k, 2.8 * b.k, seed=int(x))
    for i, y in enumerate((48, 112, 176)): c.dome(b.px(278), b.py(y), 8.6 * S, '#efe9e4', holes=2, hole=.12, gap=.24, gloss=.9, flat=.2, height=11 * b.k, seed=i)
    r = np.hypot(b.u - 247, b.v - 152) + 2.2 * soft(b.h, b.w, 7 * b.k, 5); r2 = np.hypot(b.u - 254, b.v - 166) + .8 * soft(b.h, b.w, 5 * b.k, 6); c.paint(np.clip((8.4 - r) / 2.4, 0, 1), '#24459a', .82); c.paint(np.clip((2.6 - r2), 0, 1), '#24459a', .8); return b, c.hairs(500, k=.10, lift=.3)
@patch
def boiler(S):                                                                  # repairs: boiler-suit blue, a pocket with a press stud, oil
    b = Bench(S, 42, stiff=1.4); f = dict(W=TWILL(2, 1), warp='#3b659c', weft='#4d78ab', pw=10 * b.k, pf=10.5 * b.k, slub=.35, tone=.16); c = b.new().weave(**f, seed=42).fade(.42, '#a3bdd9', 18 * b.k); x, y, w, h = 200, 52, 120, 190; o = b.new(); o.coords(9, turn=-2, wob=1.5); o.weave(**f, seed=43); o.C *= .93; c.lay(o, b.rect(x, y, w, h, .5), 9 * b.k, 7 * b.k); c.lay(o, b.rect(x - 3, y - 6, w + 6, 34, .6), 8 * b.k, 7 * b.k)
    for pts in (((x + 5, y + 34), (x + 5, 233)), ((x + w - 5, y + 34), (x + w - 5, 233)), ((x + 2, y + 23), (x + w - 2, y + 22.5)), ((x + 1, y - 2), (x + w - 1, y - 2.5))): c.sew(b.P(*pts), '#dfe6f2', 15 * b.k, 8 * b.k, 3.6 * b.k, seed=int(sum(pts[0])))
    c.dome(b.px(x + w / 2), b.py(y + 12), 9 * S, '#b9bcc0', rim=.5, gloss=1.5, flat=.45, height=10 * b.k); r = np.hypot((b.u - 262) / 1.5, (b.v - 150)) + 4.5 * soft(b.h, b.w, 16 * b.k, 5) + 1.5 * soft(b.h, b.w, 5 * b.k, 6); c.tint(np.clip((26 - r) / 7, 0, 1), '#5d5148', .72); r = np.hypot(b.u - 300, (b.v - 176) / .7) + 2 * soft(b.h, b.w, 9 * b.k, 8); c.tint(np.clip((9 - r) / 3, 0, 1), '#4d443e', .8); return b, c.hairs(1500, color='#a9c3e8', k=.14)
@patch
def trench(S):                                                                  # searches: the raincoat, a belt loop and a leather button
    b = Bench(S, 53, stiff=1.3); f = dict(W=TWILL(2, 1), warp='#a5967a', weft='#b3a68c', pw=8 * b.k, pf=11 * b.k, slub=.2, tone=.13); c = b.new().weave(**f, seed=53).fade(.25, '#d2c7b0'); o = b.new(); o.coords(7, turn=90, wob=1.5); o.weave(**f, seed=54); o.C *= .95; x, y = 214, 74; c.lay(o, b.rect(x, y, 190, 46, .5), 10 * b.k, 8 * b.k)
    for q in (y + 6, y + 40, y + 23): c.sew(b.P((x + 4, q), (370, q + .7)), '#d8ceb8', 15 * b.k, 8 * b.k, 3.4 * b.k, seed=int(q))
    c.sew(b.P((x + 5, y + 3), (x + 5.5, y + 43)), '#d8ceb8', 15 * b.k, 8 * b.k, 3.4 * b.k); w = lambda u, v: .16 * np.sign(np.sin(6.5 * (u + v))) * np.sign(np.sin(6.5 * (u - v))) * (np.hypot(u, v) < .8); c.dome(b.px(262), b.py(y + 23), 16 * S, '#4b2d1c', height=20 * b.k, gloss=.7, flat=.1, mark=w); return b, c.hairs(1200, color='#e6ddca', k=.12)
@patch
def pin(S):                                                                     # forms: the pinstripe of somebody who counts
    b = Bench(S, 64, stiff=1.2); st = threads([('#363a45', 9), ('#aab2c2', 1), ('#363a45', 0)] if False else [('#363a45', 10), ('#b4bccb', 1)]); c = b.new().weave(TWILL(2, 2), warp=st, weft='#30343e', pw=9 * b.k, pf=9 * b.k, slub=.3, tone=.20, seed=64, turn=5); x, y = 214, 62; o = b.new(); o.coords(6, turn=5, wob=1.); o.weave(TWILL(2, 2), warp=st, weft='#30343e', pw=9 * b.k, pf=9 * b.k, slub=.3, tone=.20, seed=65); t = np.radians(-7); q = lambda u, v: ((u - x) * np.cos(t) + (v - y) * np.sin(t), -(u - x) * np.sin(t) + (v - y) * np.cos(t)); u, v = q(b.u, b.v); c.lay(o, np.minimum(np.minimum(u, 104 - u), np.minimum(v, 27 - v)) * S, 8 * b.k, 7 * b.k); R = lambda u, v: (x + u * np.cos(t) - v * np.sin(t), y + u * np.sin(t) + v * np.cos(t)); c.sew(b.P(R(3, 23), R(101, 23)), '#6d7486', 13 * b.k, 7 * b.k, 3 * b.k)
    for a, e in (((232, 128), (262, 170)), ((264, 130), (230, 166))): p = np.array(b.P(a, e)); L = np.clip(((b.xx - p[0, 0]) * (p[1, 0] - p[0, 0]) + (b.yy - p[0, 1]) * (p[1, 1] - p[0, 1])) / ((p[1] - p[0]) ** 2).sum(), 0, 1); d = np.hypot(b.xx - p[0, 0] - L * (p[1, 0] - p[0, 0]), b.yy - p[0, 1] - L * (p[1, 1] - p[0, 1])) / S; c.paint(np.clip((2.6 - d + .9 * soft(b.h, b.w, 2.5 * b.k, 3)) / 1.2, 0, 1), '#e8ebef', .66)      # tailor's chalk
    return b, c.hairs(2500, color='#aeb6c6', k=.12)
@patch
def ticking(S):                                                                 # calendars: ticking, what else
    b = Bench(S, 75, stiff=1.3); n, e = '#2b3a5e', '#e2ddcf'; st = threads([(e, 13), (n, 2), (e, 2), (n, 6), (e, 2), (n, 2)]); c = b.new(); c.coords(75, turn=90); c.weave(herring(10), warp=st, weft='#e6e2d5', pw=8.5 * b.k, pf=8.5 * b.k, slub=.25, tone=.10, seed=75); return b, c.hairs(900, k=.12, lift=.5)
@patch
def pyjama(S):                                                                  # e-mail: pyjama flannel. It is read in bed
    b = Bench(S, 86); r, n, w = '#8d382d', '#2b3448', '#ded6c6'; st = threads([(r, 20), (n, 8), (r, 3), (w, 2), (r, 3), (n, 8)]); c = b.new(); c.coords(86, turn=-2); c.weave(TWILL(2, 2), warp=st, weft=st, pw=10 * b.k, pf=10 * b.k, slub=.4, tone=.20, seed=86, nap=.5); c.sheen = .35; return b, c.hairs(26000, (6, 26), '#e9d9cf', .15)
@patch
def towel(S):                                                                   # events: a glass cloth out of the kitchen
    b = Bench(S, 97); l, r = '#e6e2d6', '#b02f2a'; pit = 11 * b.k; c = b.new(); c.coords(97); col = np.floor(c.X / pit).astype(int); st = np.tile(lin(l), (4000, 1)); a = int(b.px(196) / pit)
    for k0, n in ((a, 3), (a + 6, 8), (a + 17, 3)): st[k0:k0 + n] = lin(r)
    off = int(9000 // pit) if (9000 / pit) % 1 == 0 else None; X0 = c.X.copy(); c.X = (c.X + 0).astype(np.float32); warp = np.roll(st, int(round(9000 / pit)) % 4000, 0) if False else st
    c.weave(PLAIN, warp=np.roll(st, int(np.floor(9000 / pit)), 0), weft=l, pw=pit, pf=pit, slub=.8, tone=.13, seed=97); t = b.text('GLASS CLOTH', 0, 0, 1) * 0; im = Image.new('L', (int(b.h * 1.0), int(60 * S))); d = ImageDraw.Draw(im); f = ImageFont.truetype(os.path.join(FONTS, 'texgyreschola-bold.otf'), int(23 * S)); x = 24 * S
    for ch in 'GLASS CLOTH': d.text((x, 40 * S), ch, 255, f, anchor='ls'); x += d.textlength(ch, f) + 1.6 * S
    m = np.rot90(np.asarray(im, np.float32) / 255, 1); full = np.zeros((b.h, b.w), np.float32); x0 = int(b.px(244)); full[:m.shape[0], x0:x0 + m.shape[1]] = m[:b.h, :b.w - x0]; q = pit; gy = (np.floor(b.yy / q) * q + q / 2).astype(int).clip(0, b.h - 1); gx = (np.floor(b.xx / (q / 2)) * q / 2 + q / 4).astype(int).clip(0, b.w - 1); full = full[gy, gx]; weft = np.abs(np.cos(c.A)) > .5; c.paint((full > .45) * np.where(weft, 1., .86), '#a5241f', 1.); return b, c.hairs(1100, color='#fffdf4', k=.16, lift=.6)
@patch
def denim(S):                                                                   # supplies: overalls, and the dark ghost of a pocket that was taken off
    b = Bench(S, 108, stiff=1.5); c = b.new().weave(TWILL(3, 1), warp='#40587f', weft='#cbd2da', pw=10.5 * b.k, pf=11 * b.k, rw=1.2, rf=1.05, slub=.55, tone=.42, seed=2).fade(.42, '#b9c6dc', 16 * b.k); x, y, w = 206, 42, 112; tip = np.abs(b.u - x - w / 2); g = np.minimum(np.minimum(b.u - x, x + w - b.u), np.minimum(b.v - y, y + 128 - tip * .32 - b.v)); m = np.clip(g / 2.2 + .5 + .35 * soft(b.h, b.w, 5 * b.k, 7), 0, 1); c.tint(m, '#7c88a6', .92); L = [(x, y), (x, y + 110), (x + w / 2, y + 128), (x + w, y + 110), (x + w, y)]; P = np.array(b.P(*L), float); rnd = np.random.default_rng(4)
    for p, q in zip(P[:-1], P[1:]):
        n = int(np.hypot(*(q - p)) / (17 * b.k))
        for t in np.linspace(0, 1, n, endpoint=False): X, Y = p + (q - p) * t + rnd.normal(0, 1, 2); d = np.hypot(b.xx - X, b.yy - Y); c.H -= 6 * b.k * np.clip(1 - d / (4.4 * b.k), 0, 1); c.C *= (1 - .75 * np.clip(1 - d / (3.6 * b.k), 0, 1))[..., None]
    c.cord([tuple(P[1] + (4, -30)), tuple(P[1] + (30, 10)), tuple(P[1] + (22, 60)), tuple(P[1] + (58, 74))], 3.4 * b.k, '#c98a2b', sink=1, seed=9); return b, c.hairs(2500, color='#b9c6dc', k=.16)
@patch
def tatt(S):                                                                    # records: a tattersall shirt is a table already
    b = Bench(S, 119); w = '#edeef0'; st = threads([(w, 14), ('#2f4674', 2), (w, 14), ('#b7791d', 2)]); c = b.new().weave(PLAIN, warp=st, weft=st, pw=9 * b.k, pf=9 * b.k, slub=.3, tone=.09, seed=119); return b, c.hairs(500, k=.10, lift=.3)
@patch
def post(S):                                                                    # the post: dark serge with the strip that has to be seen
    b = Bench(S, 130, stiff=1.2); c = b.new().weave(TWILL(2, 2), warp='#2b3550', weft='#323d5a', pw=9 * b.k, pf=9 * b.k, slub=.3, tone=.18, seed=130); y = 108; o = b.new(); o.coords(4, wob=1.4); o.weave(PLAIN, warp='#ff5a14', weft='#ff6a1c', pw=7 * b.k, pf=7 * b.k, slub=.1, tone=.06, seed=131); c.lay(o, b.rect(-140, y, 560, 74, .5), 8 * b.k, 7 * b.k); q = b.new(); q.coords(5, wob=1.); q.weave(PLAIN, warp='#b9bfc6', weft='#c6ccd2', pw=6 * b.k, pf=6 * b.k, slub=.05, tone=.04, seed=132, nap=.35); X, Y = q.X / S, q.Y / S; hexa = np.abs(np.sin(X * .62 + Y * .36)) * np.abs(np.sin(X * .62 - Y * .36)); q.C *= (1.0 + .22 * (hexa > .06))[..., None]; q.G[:] = .32; c.lay(q, b.rect(-140, y + 20, 560, 34, .35), 5 * b.k, 5 * b.k)
    for v, col in ((y + 4, '#ff7a35'), (y + 70, '#ff7a35'), (y + 23.5, '#d9dde1'), (y + 50.5, '#d9dde1')): c.sew(b.P((-100, v), (368, v + .8)), col, 14 * b.k, 7 * b.k, 3.2 * b.k, seed=int(v))
    return b, c.hairs(1500, color='#9aa7c4', k=.12)
@patch
def hound(S):                                                                   # copies: one figure, again and again
    b = Bench(S, 141); d, w = '#262a35', '#e4e3df'; st = threads([(d, 4), (w, 4)]); c = b.new(); c.coords(141, turn=1.5); c.weave(TWILL(2, 2), warp=st, weft=st, pw=13 * b.k, pf=13 * b.k, slub=.35, tone=.14, seed=141, fuzz=1.3); return b, c.hairs(9000, (8, 30), '#d5d5d2', .12)
@patch
def tie(S):                                                                     # letters and minutes: neckties, cut open and sewn together
    b = Bench(S, 152, stiff=.8); g = lambda k, u: (u, k); t = np.radians(-28); a = b.u * np.cos(t) + b.v * np.sin(t); M = b.M.copy(); cuts = (118, 212)
    for q in cuts: M -= 9 * b.k * np.exp(-np.abs(a - q) / 2.6)
    kw = dict(W=SATIN, pw=6 * b.k, pf=6 * b.k, slub=.15, tone=.09, twist=.4, nap=.45); r, o, n, w, e = '#74233a', '#b8933f', '#22304f', '#dcdcd6', '#234a40'; c = b.new(M); c.coords(1, turn=17); c.weave(warp=threads([(r, 44), (o, 5), (r, 5), (o, 5)]), weft=r, seed=1, **kw); c.G[:] = .5; k = b.new(M); k.coords(2, turn=62); k.weave(warp=n, weft=n, seed=2, **kw); X, Y = k.X / S, k.Y / S; p = 11.; k.paint(np.clip((1.9 - np.hypot((X % p) - p / 2, (Y % p) - p / 2)) * 1.6, 0, 1), w); k.G[:] = .5; z = b.new(M); z.coords(3, turn=-24); z.weave(warp=threads([(e, 30), (r, 30), (o, 4)]), weft=r, seed=3, **kw); z.G[:] = .5
    for piece, m in ((k, (a > cuts[0]) & (a <= cuts[1])), (z, a > cuts[1])): c.H = np.where(m, piece.H, c.H); c.C = np.where(m[..., None], piece.C, c.C); c.A = np.where(m, piece.A, c.A)
    c.C *= (1 - .7 * np.exp(-np.minimum(np.abs(a - cuts[0]), np.abs(a - cuts[1])) / .9))[..., None]; return b, c
@patch
def marl(S):                                                                    # new machines to learn: the hooded shirt of the people who bring them
    b = Bench(S, 163); c = b.new(); c.coords(163, bend=12); X, Y = c.X / (11 * b.k), c.Y / (9 * b.k); i = np.floor(X); f = X - i - .5; sl = Y + np.abs(f) * 1.5; j = np.floor(sl); g = sl - j - .5; z = np.sqrt(np.clip(1 - (g / .5) ** 2, 0, 1)) * (.35 + .65 * np.clip(np.sin(np.pi * np.abs(f) * 2), 0, 1) ** .5); c.H = c.M + z * 5 * b.k; rnd = np.random.default_rng(3).random((900, 900)).astype(np.float32); a = rnd[(j.astype(int)) % 900, (i.astype(int) * 2 + (f > 0)) % 900]; mix = np.clip((a - .5) * 1.5 + .5 + .35 * soft(b.h, b.w, 3 * b.k, 4), 0, 1)[..., None]; c.C = ((lin('#6f747d') * (1 - mix) + lin('#c5c8cc') * mix) * (.55 + .45 * z[..., None])).astype(np.float32); c.A[:] = 1.2
    for i, x in enumerate((222, 292)): c.dome(b.px(x), b.py(46), 10 * S, '#aeb2b6', rim=.8, flat=.3, height=7 * b.k, gloss=1.4); r = np.hypot(b.u - x, b.v - 46); c.C = np.where((r < 5)[..., None], lin('#23262c'), c.C); L = [(x, 47), (x + [-3, 4][i], 74), (x + [4, -2][i], 104), (x + [-2, 5][i], [150, 132][i])]; c.cord(_curve(b.P(*L)), 4.6 * S / 5 * 5 * b.k / b.k * .9, '#eceae4', sink=6 * b.k, seed=i, ply=2.4); e = b.P(L[-1])[0]; c.dome(e[0], e[1] + 3 * S, 6.4 * S, '#e6e3db', height=26 * b.k, flat=.05, gloss=.05)
    return b, c.hairs(16000, (6, 24), '#e6e8ea', .15)
def _curve(P, n=26):
    """A smooth line through a few points."""
    P = np.asarray(P, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = np.linspace(0, t[-1], n); Q = np.stack([np.interp(u, t, P[:, k]) for k in (0, 1)], 1); return ndi.gaussian_filter1d(Q, n / 14, axis=0, mode='nearest')
@patch
def tweed(S):                                                                   # proofreading: the schoolmaster's jacket, with its elbow
    b = Bench(S, 174, stiff=1.4); c = b.new().weave(herring(11), warp='#6a5742', weft='#a89a80', pw=10.5 * b.k, pf=10.5 * b.k, slub=.6, tone=.36, seed=174); r = np.random.default_rng(6)
    for col in ('#c0592b', '#3f5f8a', '#d9cfae', '#7d8a4a'):
        for _ in range(34): x, y = r.random(2) * (b.w, b.h); e = r.uniform(2, 5.5) * b.k; d = np.hypot((b.xx - x) / 1.7, b.yy - y) + soft(24, 24, 3, 1)[0, 0]; m = np.clip((e - d) / 2 + .5, 0, 1); c.paint(m, col, .85)
    o = b.new(); o.coords(3); n = soft(b.h, b.w, 1.5 * b.k, 3); o.H = o.M + n * .9 * b.k; o.C = (lin('#7d4a26') * (1 + .10 * n + .16 * soft(b.h, b.w, 60 * b.k, 5))[..., None]).astype(np.float32); m = b.oval(260, 116, 62, 74); c.lay(o, m, 12 * b.k, 9 * b.k); B = ndi.gaussian_filter(c.H, 5)
    for i in range(38): t = i / 38 * 2 * np.pi; f = lambda q: (260 + (62 - q) * np.cos(t), 116 + (74 - q) * np.sin(t)); c.cord(b.P(f(-3.2), f(6.5)), 4.4 * b.k * 1.25, '#e2c98f', seed=i, M=B)
    return b, c.hairs(14000, (8, 34), '#d8cbb0', .15)
@patch
def uniform(S):                                                                 # the lift operator. Two brass buttons: up and down
    b = Bench(S, 185, stiff=1.2); c = b.new(); c.coords(185); n = soft(b.h, b.w, 1.6 * b.k, 3) + .7 * soft(b.h, b.w, 5 * b.k, 4); c.H = c.M + n * .8 * b.k; c.C = (lin('#232b42') * (1 + .11 * n)[..., None]).astype(np.float32); c.sheen = .55; g = '#c6962f'
    for x in (208, 320): c.H += 6 * b.k * np.clip((3.6 - np.abs(b.u - x)) * 1.3, 0, 1)
    for x in (208, 320):
        for k in (-1.7, 1.7):
            for i, p in enumerate(dashes([tuple(q) for q in b.P((x + k, -8), (x + k, 233))], 8 * b.k * 2.2, -3 * b.k, seed=int(x + 9 * k))): p = np.array(p); p[:, 0] += np.linspace(-1, 1, len(p)) * 5.5 * b.k * np.sign(k); c.cord(p, 4.6 * b.k, g, gloss=.8, seed=i, sink=5 * b.k, twist=.4, dark=.2)
    def up(u, v): a = np.abs(u); head = np.minimum((v + .60) * .62 - a * .72, .02 - v); stem = np.minimum(.13 - a, np.minimum(v + .1, .52 - v)); return .30 * np.clip(np.maximum(head, stem) * 16, 0, 1)
    for y, m in ((70, up), (155, lambda u, v: up(u, -v))): c.dome(b.px(264), b.py(y), 27 * S, '#c9952e', rim=.42, flat=.15, height=34 * b.k, gloss=1.5, mark=m)
    return b, c.hairs(9000, (6, 22), '#6f7ea6', .16)
@patch
def canvas(S):                                                                  # papers to send along: tent canvas, a brass eyelet and the rope that holds
    b = Bench(S, 196, stiff=1.7); f = dict(W=PLAIN, warp='#636a49', weft='#707754', pw=13 * b.k, pf=13 * b.k, slub=.5, tone=.20); c = b.new().weave(**f, seed=196).fade(.3, '#b4bb95'); o = b.new(); o.coords(8, turn=1); o.weave(**f, seed=197); o.C *= 1.06; c.lay(o, b.rect(216, -20, 180, 280, .6), 11 * b.k, 8 * b.k)
    for x in (222, 229): c.sew(b.P((x, -8), (x + .8, 233)), '#dcd9c4', 18 * b.k, 9 * b.k, 4 * b.k, seed=x)
    L = _curve(b.P((276, 104), (292, 122), (290, 152), (268, 176), (262, 206), (284, 240)), 60); ring = lambda u, v: np.zeros_like(u); c.dome(b.px(272), b.py(96), 22 * S, '#c79a3c', rim=.0, flat=.55, height=9 * b.k, gloss=1.5); r = np.hypot(b.u - 272, b.v - 96); c.H = np.where(r < 11.5, c.M - 12 * b.k, c.H); c.C = np.where((r < 11.5)[..., None], lin('#14160f'), c.C); c.G = np.where(r < 11.5, 0, c.G); c.cord(L, 6.2 * S, '#d8cba6', ply=2.6, sink=8 * b.k, gloss=.05, dark=.5); return b, c.hairs(3000, color='#d9dcbf', k=.15)
@patch
def knit(S):                                                                    # helping others: the cardigan, and where it was mended
    b = Bench(S, 207); c = b.new(); c.coords(207, bend=12, wob=5); p, q = 62 * b.k, 44 * b.k; X, Y = c.X / p, c.Y / q; i = np.floor(X); f = X - i - .5; s_ = np.abs(f) * 2; sl = Y + (1 - s_) * .95; j = np.floor(sl); g = (sl - j - .5) * 2; w = np.clip(1 - ((s_ - .52) / .50) ** 2, 0, 1); z = np.sqrt(np.clip(1 - g ** 2 * 1.02, 0, 1)) * np.sqrt(w); side = np.where(f > 0, 1, -1); ply = np.sin((g * 1.1 + s_ * 3.4 * 1.0) * 5.2 + side) * .5 + .5; fb = soft(b.h, b.w, 1.6 * b.k, 5); c.H = c.M + (z * 17 + ply * z * 2.4 + fb * .9) * b.k; tone = 1 + .12 * (np.random.default_rng(4).random((400, 400))[j.astype(int) % 400, i.astype(int) % 400] - .5) + .09 * fb; m = ((np.abs(i - np.floor(b.px(262) / p)) <= 1.6) & (np.abs(j - np.floor(b.px(112) / q)) <= 2.6))[..., None]; col = np.where(m, lin('#c98a22'), lin('#2f5f58')); c.C = (col * tone[..., None] * (.20 + .55 * z[..., None] + .25 * ply[..., None] * z[..., None])).astype(np.float32); c.A = (np.pi / 2 + side * .6).astype(np.float32); return b, c.hairs(16000, (10, 46), '#a9d0c9', .15, seed=8)

def alpha(b):
    """The outline of a sewn patch: a little beyond the seam, and not quite straight, so that neighbours lap over each other."""
    e = _line(b.v / 30 + 1, 5) * 1.1; f = _line((b.u + b.dx) / 34 + 1, 6) * 1.1; L = b.u + b.dx; d = np.minimum(np.minimum(L + 4.6 + e, b.W + 4.6 - L - e), np.minimum(b.v + 4.6 + f, H0 + 4.6 - b.v - f)); return np.clip(d * b.S + .5, 0, 1)
def sew_up(name, S): NOW[0] = W0[name]; b, c = REG[name](S); return b, np.dstack([c.lamp(sheen=getattr(c, 'sheen', .12), fall=.05), alpha(b)])
if __name__ == '__main__':
    a = sys.argv[1:]; S = float(a[a.index('--px') + 1]) if '--px' in a else 4.8; D = a[a.index('--draft') + 1] if '--draft' in a else None; names = [n for n in a if n in REG] or list(REG)
    for n in names:
        t = time.time(); b, im = sew_up(n, S)
        if D: save(im[..., :3], os.path.join(D, n + '.jpg'), 90)
        else: save(im, os.path.join(HERE, '../assets/patch', n + '.avif'), 27, speed=3)
        f = os.path.join(HERE, '../assets/quilt.json'); J = json.load(open(f)) if os.path.exists(f) else {}; J[n] = dict(w=b.W, s=[[round(float(q), 1) for q in (p[0][0] / S - MG, p[0][1] / S - MG, p[-1][0] / S - MG, p[-1][1] / S - MG)] for p in b.st]); D or json.dump(J, open(f, 'w'), separators=(',', ':'))
        print('  ', n, f'{time.time() - t:.1f} s', flush=True)
