"""Money and ownership: coins, tokens, chains, cards, a wallet."""
from kit import *
import tex

# ---------------------------------------------------------------- coins
def coin_solid(R=1.0, T=.17, m=None, emblem=True, detail=True):
    """A coin lying on z = 0, both faces struck: rim, beads, and a small classical front. No words."""
    m = m or mat('brass'); n = 120; out = []
    edge = lambda a, z: 1 - .012 * (.5 + .5 * math.cos(n * a)) * max(0, 1 - abs(z / T - .5) * 2.6) ** .3 if abs(z / T - .5) < .36 else 1
    face = [(0, T * .80), (R * .84, T * .80), (R * .865, T * .84), (R * .885, T), (R * .975, T), (R, T * .84)]; prof = [(r, T - z) for r, z in face] + [(r, z) for r, z in reversed(face)]
    out.append(lathe(prof, m, [0, 0, .01, .012, .02, .02, .02, .02, .012, .01, 0, 0], seg=n * 6 if detail else 96, mod=edge if detail else None, n=4))
    if not emblem: return out
    def side():
        g = [ball(.017 * R, (R * .775 * math.cos(a), R * .775 * math.sin(a), T * .80), m, 10) for a in np.linspace(0, TAU, 49)[:-1]] if detail else []; k = R * .92; z = T * .80; h = T * .15; s = lambda x, y, w, d, r=.012: box(w * k, d * k, h, (x * k, y * k, z - .004), r, m, 3)
        g += [plate([[(-.44 * k, .16 * k), (.44 * k, .16 * k), (0, .47 * k)], [(-.20 * k, .215 * k), (0, .355 * k), (.20 * k, .215 * k)][::-1]], h, .012, (0, 0, z - .004), m), s(0, .115, .84, .055), s(0, -.36, .80, .065), s(0, -.455, .96, .07)] + [s(x, -.125, .095, .385) for x in (-.31, -.105, .105, .31)]; return g
    top = side(); bot = move(side(), (0, 0, T), (0, 180, 0)); return out + top + bot

@obj('coin', 'money coin cash gold value price', px=880, half=True, turn=lambda: move(coin_solid(1.0, .20), (0, .10, 1), (90, 0, 0)))
def coin(): move(coin_solid(1.0, .20), (0, 0, .985), (90 - 7, 0, 16)); anchor(0, 0)

def heap(cols, R=.62, T=.135, seed=2, detail=False):
    """Stacks of coins: cols = [(x, y, count)]."""
    r = random.Random(seed); a = coin_solid(R, T, detail=detail); [o.__setitem__('proto', 1) for o in flat(a)]
    for x, y, n in cols:
        for i in range(n): c = copy(a if i == n - 1 else a[:1]); move(c, (x + r.uniform(-.03, .03), y + r.uniform(-.03, .03), i * T), (0, 0, r.uniform(0, 360)))
    return a

@obj('coins-low', 'money coins stack few cash', px=880)
def coins_low():
    a = heap([(-.75, .1, 3), (.62, .28, 5)], detail=True); move(copy(a), (-.05, -.98, 0), (0, 0, 24)); move(copy(a), (1.36, -.42, .50), (56, 0, 48)); [bpy.data.objects.remove(o) for o in flat(a)]; anchor(0, 0)

@obj('coins-high', 'money coins stacks growth cash profit', px=920)
def coins_high():
    a = heap([(-1.75, .35, 4), (-.42, .42, 9), (.92, .50, 15), (2.25, .58, 23), (-1.0, -.85, 2), (.55, -.80, 5)], seed=5); move(copy(a), (1.75, -1.02, 0), (0, 0, 40)); [bpy.data.objects.remove(o) for o in flat(a)]; anchor(0, 0)

# ---------------------------------------------------------------- tokens and chains
def hexagon(R, r, n=8, turn=0): return round_corners([(R * math.cos(rad(60 * i + turn)), R * math.sin(rad(60 * i + turn))) for i in range(6)], r, n, True)

_links = {}; CACHES.append(_links)
def links_relief(L, W, t, dx, h, r, m):
    """Two flat links in relief, one passing over and under the other with a real gap, lying on z = 0. The mesh is shared between copies."""
    k = (L, W, t, dx, h, r)
    if k not in _links:
        ring = lambda p, cx: np.abs(np.hypot(np.maximum(np.abs(p[:, 0] - cx) - (L - W) / 2, 0), p[:, 1]) - (W - t) / 2) - t / 2; g = t * .20
        def f(p): a, b, up = ring(p, -dx), ring(p, dx), p[:, 1] > 0; b = np.where(up, smax(b, g - a, r), b); a = np.where(~up, smax(a, g - b, r), a); return smax(np.minimum(a, b), np.abs(p[:, 2]) - h, r)
        o = blob(f, (-dx - L / 2 - .02, -W / 2 - .02, -h * .5), (dx + L / 2 + .02, W / 2 + .02, h + .02), m, 260); _links[k] = o.data; return o
    o = bpy.data.objects.new('links', _links[k].copy()); bpy.context.scene.collection.objects.link(o); o.data.materials.clear(); o.data.materials.append(m); return o

def token_solid(R=1.0, T=.34, m='cobalt', relief='white'):
    """A thick hexagonal token lying on z = 0: raised rim, sunk field, two linked links. Same on both faces."""
    M, W = mat(m, 'soft'), mat(relief, 'soft') if relief != 'brass' else mat('brass'); body = slab(hexagon(R, .20 * R), T * .80, .035, (0, 0, T * .10), M, 5); out = [body]
    def side(z):
        g = [plate([hexagon(R * .985, .19 * R), hexagon(R * .80, .15 * R)[::-1]], T * .16, .03, (0, 0, z), M), plate([hexagon(R * .755, .14 * R), hexagon(R * .715, .13 * R)[::-1]], T * .05, .008, (0, 0, z + .001), W)]
        l = links_relief(.74 * R, .42 * R, .112 * R, .215 * R, T * .17, .028 * R, W); return g + [move(l, (0, 0, z - .002), (0, 0, 30))]
    top = side(T * .885); bot = move(side(T * .885), (0, 0, T), (0, 180, 0)); return out + [top, bot]

@obj('token', 'token tokenised share chain digital blockchain ownership', px=880, half=True, turn=lambda: move(token_solid(), (0, .17, .87), (90, 0, 0)))
def token(): move(token_solid(), (0, 0, .87), (90 - 6, 0, 15)); anchor(0, 0)

@obj('tokens', 'tokens tokenised shares digital holders', px=960)
def tokens():
    P = {k: token_solid(m=m, relief=q) for k, m, q in (('c', 'cobalt', 'white'), ('w', 'white', 'cobalt'), ('r', 'red', 'white'), ('g', 'green', 'white'))}; T = .355; put = lambda k, at, rz=0, rx=0: move(copy(P[k]), at, (rx, 0, rz))
    put('w', (-1.25, .45, 0), 8); put('c', (-1.22, .47, T), 33); put('g', (-1.27, .43, 2 * T), 17); put('w', (-1.22, .47, 3 * T), 47); put('r', (.95, .75, 0), 20); put('w', (.98, .73, T), 3); put('c', (-.30, -1.15, 0), 41); put('c', (1.34, -.105, .85), 22, 78); r = move(move(copy(P['r']), rot=(0, 0, 40)), rot=(0, 14, 0)); move(r, (.806, -1.925, .222), (0, 0, -35))   # red rests on the rim of the blue one
    [bpy.data.objects.remove(o) for v in P.values() for o in flat(v)]; anchor(0, 0)

def link3d(L=1.5, W=.92, t=.165, m='steel', at=(0, 0, 0), rot=(0, 0, 0)):
    """A forged link: stadium path, round bar."""
    return move(tube([(x, y, 0) for x, y in rr(L, W, W / 2 - 1e-3, 24)], t, m if not isinstance(m, str) else mat(m), closed=True, curve=False, res=10), at, rot)

@obj('chain', 'chain link blockchain connection custody', px=960)
def chain():
    t = .17; c = [link3d(1.62, 1.0, t, mat('steel'), (-1.02, 0, .50), (90, 0, 0)), link3d(1.62, 1.0, t, mat('cobalt', 'gloss'), (0, 0, .50), (0, 0, 0)), link3d(1.62, 1.0, t, mat('steel'), (1.02, 0, .50), (90, 0, 0))]   # one digital link in an old chain
    move(c[0], rot=(0, 7, 0), about=(-1.02, 0, .5)); move(c[2], rot=(0, -6, 0), about=(1.02, 0, .5)); move(c[1], rot=(9, 0, 0), about=(0, 0, .5)); z = bounds()[:, 2].min(); move(c, (0, 0, -z)); move(c, rot=(0, 0, 6)); anchor(0, 0)

@obj('cube-chain', 'blockchain blocks chain ledger linked', px=1100)
def cube_chain():
    cols = ['white', 'white', 'white', 'cobalt']; S = 1.12; gap = 1.58; out = []
    for i, c in enumerate(cols):
        x = (i - 1.5) * gap; M = mat(c, 'soft'); D = mat(c, 'soft', .80 if c != 'white' else .84); b = [box(S, S, S, (x, 0, 0), .10, M, 6)]
        for f in ((0, 0, 0), (0, 0, 90)):  # a sunk panel with three bars: a block that carries records
            k = [slab(rr(.80, .80, .08), .02, .008, (0, 0, S / 2 - .012), D)] + [slab(rr(w, .085, .041), .03, .012, (-.30 + w / 2, y, S / 2 - .008), mat('cobalt' if c == 'white' else 'white', 'soft')) for w, y in ((.60, .20), (.44, 0), (.54, -.20))]; move(k, rot=(90, 0, 0)); move(k, (x, 0, S / 2), f); b.append(k)
        out.append(b)
        if i < 3: X = x + gap / 2; out += [link3d(.46, .34, .070, 'brass', (X - .135, 0, S / 2), (90, 0, 0)), link3d(.46, .34, .070, 'brass', (X + .135, 0, S / 2), (0, 0, 0))]
    move(out, rot=(0, 0, 14)); anchor(0, 0)

# ---------------------------------------------------------------- cards and wallet
def card_solid(m='cobalt', w=2.7, h=1.7, t=.055):
    """A payment card lying on z = 0. The number is dots, not digits."""
    M = mat(m, 'gloss'); L = mat('white', 'soft') if m != 'white' else mat('ink', 'soft'); o = [slab(rr(w, h, .13), t, .016, m=M)]; z = t - .002; b = mat('brass')
    o += [slab(rr(.42, .32, .06), .012, .004, (-w / 2 + .50, .16, z), b)] + [box(.40, .010, .004, (-w / 2 + .50, .16 + d, z + .011), 0, mat('ink', 'soft')) for d in (-.055, .055)] + [box(.010, .30, .004, (-w / 2 + .50 + d, .16, z + .011), 0, mat('ink', 'soft')) for d in (-.07, .07)]
    for g in range(4): o += [cyl(.030, .012, (-w / 2 + .32 + g * .56 + i * .105, -.24, z), L, .004, seg=20) for i in range(4)]
    o += [slab(rr(.86, .075, .035), .008, .002, (-w / 2 + .72, -.56, z), L)]; o += [plate([hexagon(.185, .04), hexagon(.122, .026)[::-1]], .016, .005, (w / 2 - .34, -.55, z), b), slab(hexagon(.062, .015), .016, .005, (w / 2 - .34, -.55, z), L)]
    for k in range(3): o.append(tube([(-w / 2 + .86 + .07 * k + (.10 + .07 * k) * (math.cos(a) - .75), .16 + (.10 + .07 * k) * math.sin(a), z + .004) for a in np.linspace(-.72, .72, 9)], .014, L, curve=False, res=3))
    return o

@obj('card', 'payment card credit bank', px=900)
def card(): c = card_solid(); move(c, (0, 0, .85 * math.sin(rad(72)) + .02), (72, 0, 13)); anchor(0, 0)

@obj('wallet', 'wallet money cash digital custody', px=920)
def wallet():
    """A bifold standing on its fold, notes and cards fanned out of the top."""
    lea, dk, inn, st = mat('#A8673C', 'leather', .92), mat('#A8673C', 'leather', .62), mat('sand', 'leather', .80), mat('sand', 'soft', 1.05); W, H = 2.75, 1.95; half = lambda z, m, t=.12: slab(rr(W, H, (.22, .22, .12, .12)), t, .052, (0, 0, z), m, 6); o = [half(-.30, dk), half(.03, lea), slab(rr(W - .10, H - .14, .16), .24, .02, (0, -.045, -.22), inn)]
    o.append(move(slab(round_corners([(-.30, 0), (.15, 0), (.15, .16), (-.30, .16)], .07, 5, True), W - .16, .03, m=dk), ((W - .16) / 2, -H / 2 + .004, 0), (0, -90, 0)))
    def stitch(w, h, r, z, n): P = rr(w, h, r, 8); P = np.array(P + P[:1]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; q = lambda s: (np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])); return [tube([(*q((i + .18) / n * d[-1]), z), (*q((i + .78) / n * d[-1]), z)], .0125, st, curve=False, res=2, caps=False) for i in range(n)]
    o += stitch(W - .18, H - .18, .15, .152, 74); o += [slab(rr(.98, .44, (.10, .22, .22, .10)), .09, .035, (W / 2 - .43, -.02, .14), dk, 5), box(.11, .44, .50, (W / 2 + .035, -.02, -.30), .045, dk, 5), lathe([(0, 0), (.135, 0), (.135, .035), (.095, .058), (0, .06)], mat('brass'), .012, (W / 2 - .69, -.02, .225))]
    N = mat('white', 'paper', tex=tex.note(), grain=.03); E = mat('white', 'paper', .95); o += [sheet(2.42, 1.22, lambda x, y, k=k: (x, y, .018 * math.sin(x * 2.1 + k)), .012, N, E, 16, 8, at=(-.10 + .10 * k, .92 - .17 * k, -.17 + .035 * k), rot=(0, 0, 5 - 4.5 * k)) for k in range(3)]
    o += [move(card_solid(c), (x, y, z), (0, 0, r), .64) for c, x, y, z, r in (('red', .42, .72, -.055, -4), ('cobalt', -.42, .58, -.008, 3.5))]
    s = math.sin(rad(76)); move(o, (0, 0, (H / 2 + .02) * s + .03), (76, 0, 14)); z = bounds()[:, 2].min(); move(o, (0, 0, -z)); anchor(0, 0)
