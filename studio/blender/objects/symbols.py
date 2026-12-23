"""Ideas as objects: gear, bulb, bell, magnifier, scales, globe, blocks, arrow and friends."""
import kit
from kit import *
import tex, json
from PIL import Image, ImageDraw

upright = lambda o, at=(0, 0, 0), rot=(90, 0, 0): move(o, at, rot)

def cog(R, teeth, t, m, hole=.18, spokes=0, tooth=.17, turn=0, r=.03):
    """A gear in the xy plane, centred, t thick."""
    p = []; w = TAU / teeth
    for i in range(teeth):
        a = i * w + rad(turn)
        for f, q in ((-.29, 1 - tooth), (-.17, 1), (.17, 1), (.29, 1 - tooth)): p.append((R * q * math.cos(a + f * w), R * q * math.sin(a + f * w)))
        p.append((R * (1 - tooth) * math.cos(a + .5 * w), R * (1 - tooth) * math.sin(a + .5 * w)))
    H = [round_corners(p, R * .045, 4, True), circle(R * hole, 48)[::-1]]
    for i in range(spokes):   # windows between the spokes
        a0, a1 = TAU * (i + .16) / spokes, TAU * (i + .84) / spokes; ri, ro = R * .34, R * .64; g = [(ro * math.cos(a), ro * math.sin(a)) for a in np.linspace(a0, a1, 14)] + [(ri * math.cos(a), ri * math.sin(a)) for a in np.linspace(a1 - .10, a0 + .10, 8)]; H.append(round_corners(g, R * .05, 4, True)[::-1])
    return plate(H, t, r, (0, 0, -t / 2), m)

@obj('gear', 'gear settings process automation mechanism', px=880)
def gear():
    A, S, R = mat('cobalt', 'soft'), mat('steel', 'satin'), mat('red', 'soft'); o = [cog(1.18, 12, .44, A, .20, 5, r=.05), plate([circle(.40, 72), circle(.235, 48)[::-1]], .54, .04, (0, 0, -.27), A), plate([circle(.235, 48), circle(.13, 40)[::-1]], .60, .025, (0, 0, -.30), S)]; upright(o, (0, 0, 1.18 * math.cos(math.pi / 12) * .985)); move(o, rot=(0, 15, 0), about=(0, 0, 1.165))
    b = [cog(.62, 7, .36, R, .20, 0, .26, 10, .04), plate([circle(.25, 48), circle(.125, 40)[::-1]], .46, .03, (0, 0, -.23), S)]; upright(b, (1.50, -.02, .595)); move([o, b], rot=(0, 0, 10)); anchor(.4, 0)

@obj('bulb', 'light bulb idea insight energy', px=860)
def bulb():
    G = mat('#FFF3D2', 'soft', glow=.62, rough=.25, sss=0, rim='#F2A33C'); B, K, W = mat('brass'), mat('ink', 'soft'), mat('white', 'plaster'); z = .92; pr = [(0, z + .02)] + [(r, zz) for r, _, zz in spline([(.30, 0, z + .02), (.335, 0, z + .20), (.46, 0, z + .52), (.70, 0, z + .92), (.80, 0, z + 1.30), (.71, 0, z + 1.68), (.45, 0, z + 1.95), (.14, 0, z + 2.05)], 9)] + [(0, z + 2.06)]
    o = [lathe(pr, G, sharp=180), lathe([(0, z - .30)] + [(.305 + .028 * math.cos(TAU * 4 * t), z - .30 + .34 * t) for t in np.linspace(0, 1, 49)] + [(0, z + .04)], B, sharp=80)]; o += [lathe([(0, 0), (.78, 0), (.76, .12), (.56, .26), (.47, .34), (.45, .64), (0, .64)], W, .05), lathe([(.36, .60), (.47, .60), (.47, .70), (.36, .70)], B, .02), lathe([(.755, .05), (.795, .05), (.795, .10), (.755, .10)], B, .012)]; anchor(0, 0)

@obj('bell', 'bell opening bell market notification alert', px=960)
def bell():
    B, O, K, R = mat('brass'), mat('oak', 'plaster', .92), mat('ink', 'soft'), mat('red', 'soft'); o = [slab(rr(2.3, 1.35, .16), .20, .06, m=O, seg=6), slab(rr(2.02, 1.07, .10), .07, .03, (0, 0, .19), mat('oak', 'plaster', .75))]; o += [cyl(.13, .05, (-.82, 0, .25), B, .015), tube([(-.82, 0, .25), (-.82, 0, 1.30), (-.80, 0, 1.95), (-.62, 0, 2.38), (-.25, 0, 2.58), (.06, 0, 2.60), (.16, 0, 2.60)], .085, K), ball(.12, (.17, 0, 2.60), B, 32)]; z = 1.18; x = .16
    p = [(0, 1.18), (.12, 1.18), (.20, 1.14), (.30, 1.02), (.34, .82), (.37, .58), (.44, .34), (.56, .14), (.70, .03), (.705, -.02), (.66, -.035), (.60, .0), (.50, .10), (.38, .30), (.31, .60), (.26, .92), (0, 1.0)]; o.append(lathe([(a, z + b) for a, b in p], B, .02, (x, 0, 0), sharp=70)); o += [lathe([(r - .012, z + h - .014), (r + .014, z + h - .010), (r + .014, z + h + .010), (r - .012, z + h + .014)], B, .004, (x, 0, 0)) for h, r in ((.205, .515), (.255, .485), (.90, .328))]
    o += [tube([(x, 0, z + 1.16), (x, 0, 2.56)], .05, K, curve=False), ball(.135, (x, 0, z - .015), K, 32), tube([(x, 0, z), (x + .01, 0, z - .26), (x - .02, -.02, z - .50)], .028, R), lathe([(0, 0), (.075, .02), (.085, .10), (.05, .16), (.045, .19), (0, .20)], R, .01, (x - .02, -.02, z - .66)), lathe([(0, 0), (.095, 0), (.055, .16), (0, .17)], R, 0, (x - .02, -.02, z - .80), mod=lambda a, zz: 1 - .06 * (.5 + .5 * math.cos(16 * a)), seg=128)]; move(o, rot=(0, 0, 8)); anchor(0, 0)

@obj('magnifier', 'magnifying glass search inspect due diligence zoom', px=880)
def magnifier():
    B, K = mat('brass'), mat('ink', 'gloss'); R = .98; o = [lathe([(R - .02, -.10), (R + .10, -.13), (R + .135, 0), (R + .10, .13), (R - .02, .10), (R - .045, 0), (R - .02, -.10)], B, 0, seg=128, sharp=20), cyl(R - .02, .02, (0, 0, -.01), glass((.95, .98, 1), .10, .10, 0), 0)] + [plate([round_corners([(x0, -y0), (x0 + w, -y1), (x0 + w, y1), (x0, y0)], .02, 3, True)], .004, .001, (0, 0, .02), glass((1, 1, 1), .40, 0, 0), (0, 0, -68)) for x0, w, y0, y1 in ((-.62, .24, .56, .72), (-.29, .075, .77, .80))]
    h = [lathe([(0, 0), (.085, 0), (.085, .20), (0, .20)], B, .01), lathe([(0, .17), (.165, .17), (.165, .38), (0, .38)], B, .02), lathe([(0, .37)] + [(r, z) for r, _, z in spline([(.150, 0, .38), (.175, 0, .70), (.205, 0, 1.10), (.205, 0, 1.45), (.165, 0, 1.72), (.10, 0, 1.79)], 6)] + [(0, 1.80)], K, sharp=80), lathe([(.168, .44), (.182, .44), (.182, .48), (.168, .48)], B, .005)]; move(h, (0, -R - .09, 0), (90, 0, 0)); o.append(h); a = 36; f = dict(rot=(0, 0, a)); move(o, **f); st = dict(rot=(78, 0, 0)); move(o, **st); tn = dict(rot=(0, 0, 16)); move(o, **tn); zz = bounds()[:, 2].min(); move(o, (0, 0, -zz))
    g = lambda p: xf(xf(p, **st), **tn) + Vector((0, 0, -zz)); s = R * .97; slot('lens', [g(p) for p in ((-s, s, .03), (s, s, .03), (s, -s, .03), (-s, -s, .03))]); V = bounds(); q = V[V[:, 2] < .03].mean(0); anchor(q[0], q[1])

@obj('scales', 'scales balance justice law regulation fair', px=960)
def scales(): balance(0, False)

@obj('scales-tilted', 'scales compare weigh trade-off token paper', px=960, samples=9)
def scales_tilted(): balance(8, True)

def balance(t, load):
    B, K = mat('brass'), mat('ink', 'soft'); o = [lathe([(0, 0), (.86, 0), (.86, .10), (.76, .18), (.30, .27), (.20, .34), (0, .34)], K, .035), lathe([(.80, .115), (.845, .115), (.845, .15), (.80, .15)], B, .01), lathe([(0, .33)] + [(r, z) for r, _, z in spline([(.175, 0, .34), (.10, 0, .52), (.085, 0, 1.2), (.075, 0, 2.2), (.12, 0, 2.42)], 6)] + [(0, 2.44)], B, sharp=70), lathe([(.07, 0), (.14, .03), (.14, .09), (.07, .12)], B, .02, (0, 0, .80)), ball(.13, (0, 0, 2.55), B, 40), lathe([(0, 0), (.055, 0), (.02, .20), (0, .22)], B, .01, (0, 0, 2.66))]; c, s = math.cos(rad(t)), math.sin(rad(t)); L = 1.36
    for sg in (-1, 1): o.append(tube([(0, 0, 2.55), (sg * .5 * c, 0, 2.55 + .07 - sg * .5 * s), (sg * 1.0 * c, 0, 2.55 + .03 - sg * 1.0 * s), (sg * L * c, 0, 2.55 - sg * L * s)], .055, B, radii=[1.25, 1.1, .9, .8])); o.append(ball(.085, (sg * L * c, 0, 2.55 - sg * L * s), B, 28))
    for sg in (-1, 1):
        x, z = sg * L * c, 2.55 - sg * L * s; pz = z - 1.36; R = .64; o.append(lathe([(0, -.17), (.25, -.155), (.48, -.09), (R, .03), (R + .03, .05), (R - .01, .055), (.46, -.045), (.24, -.11), (0, -.125)], B, .008, (x, 0, pz), sharp=70)); o.append(ball(.05, (x, 0, z - .13), B, 20))
        for i in range(3): a = TAU * i / 3 + .5; o.append(tube([(x, 0, z - .12), (x + R * .985 * math.cos(a), R * .985 * math.sin(a), pz + .05)], .013, B, curve=False, res=3))
        if load and sg < 0:
            from objects.money import token_solid
            o.append(move(token_solid(.42, .16), (x, 0, pz - .10), (0, 0, 12)))
        elif load: o += [move(slab(rr(.74, .50, .02), .022, .006, m=mat('white', 'paper')), (x + .01 * k, .01 * k, pz - .09 + .028 * k), (0, 0, 8 + 7 * k)) for k in range(6)] + [move(slab(rr(.36, .05, .02), .006, .002, m=mat('cobalt', 'soft')), (x + .02, .12, pz + .072), (0, 0, 43)), move(slab(rr(.26, .03, .015), .006, .002, m=mat('ink', 'soft')), (x + .08, .04, pz + .072), (0, 0, 43)), move(cyl(.075, .022, m=mat('red', 'soft'), b=.005, seg=32), (x + .16, -.10, pz + .070))]
    move(o, rot=(0, 0, 30)); anchor(0, 0)   # square to the camera, so that level looks level

def world_map(W=2048, sea=(36, 71, 214), land=(244, 241, 234)):
    """Land as an equirectangular picture and as a relief, from the public domain Natural Earth outlines in studio/assets."""
    p1, p2 = os.path.join(BUILD, 'tex/earth.png'), os.path.join(BUILD, 'tex/earth-relief.png'); T = json.load(open(os.path.join(HERE, '../assets/land-110m.json'))); sc, tr = T['transform']['scale'], T['transform']['translate']; arcs = []
    for a in T['arcs']:
        x = y = 0; q = []
        for d in a: x += d[0]; y += d[1]; q.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        arcs.append(q)
    ring = lambda r: [p for i, k in enumerate(r) for p in ((arcs[k] if k >= 0 else arcs[~k][::-1])[1 if i else 0:])]; S = 2; im = Image.new('L', (W * S, W * S // 2), 0); d = ImageDraw.Draw(im); geo = T['objects']['land']; polys = [p for g in geo.get('geometries', [geo]) for p in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']])]
    for p in polys:
        for j, r in enumerate(p): d.polygon([((lo + 180) / 360 * W * S, (90 - la) / 180 * W * S / 2) for lo, la in ring(r)], fill=0 if j else 255)
    im = im.resize((W, W // 2), Image.LANCZOS); m = np.asarray(im)[..., None] / 255.; c = np.array(sea) * (1 - m) + np.array(land) * m; g = np.zeros((W // 2, W)); 
    for lo in range(0, 360, 30): x = int(lo / 360 * W); g[:, max(0, x - 1):x + 2] = 1
    for la in range(30, 180, 30): y = int(la / 180 * W / 2); g[y - 1:y + 2] = 1
    c = c * (1 - .16 * g[..., None] * (1 - m)) + 255 * .16 * g[..., None] * (1 - m); Image.fromarray(c.astype(np.uint8)).save(p1); im.save(p2); return p1, np.asarray(im) / 255.

@obj('globe', 'globe world earth global markets international', px=960)
def globe():
    B, O = mat('brass'), mat('oak', 'plaster', .92); p, H = world_map(); n, k = 360, 180; R = 1.12; v, uv, f = [], [], []
    for j in range(k + 1):
        la = math.pi * (j / k - .5)
        for i in range(n + 1): lo = TAU * (i / n - .5); h = H[min(H.shape[0] - 1, int((1 - j / k) * (H.shape[0] - 1))), min(H.shape[1] - 1, int(i / n * (H.shape[1] - 1)))]; q = R * (1 + .014 * h); v.append((q * math.cos(la) * math.cos(lo), q * math.cos(la) * math.sin(lo), q * math.sin(la))); uv.append((i / n, j / k))
    for j in range(k):
        for i in range(n): a = j * (n + 1) + i; f.append((a, a + 1, a + n + 2, a + n + 1))
    g = mesh(v, f, mat('white', 'soft', tex=p, rough=.38), uv, 180, 'globe'); move(g, rot=(0, 0, -90 + 30 - 12)); ax = [tube([(0, 0, -R - .12), (0, 0, -R + .02)], .04, B, curve=False), tube([(0, 0, R - .02), (0, 0, R + .12)], .04, B, curve=False)]; o = [g] + ax; zc = 1.80; mer = plate([[(q * math.cos(rad(a)), q * math.sin(rad(a))) for q, rg in ((R + .20, range(-90, 91, 3)), (R + .09, range(90, -91, -3))) for a in rg]], .09, .02, (0, 0, -.045), B); upright(mer); mer = [mer] + [ball(.075, (0, 0, s * (R + .145)), B, 24) for s in (-1, 1)]; o += mer; move(o, rot=(0, 23, 0)); move(o, (0, 0, zc)); move(o, rot=(0, 0, 22))
    b = xf((0, 0, -R - .15), rot=(0, 23, 0)); q = xf((b.x, b.y, b.z + zc), rot=(0, 0, 22)); o += [lathe([(0, 0), (.80, 0), (.80, .10), (.70, .17), (.26, .24), (.13, .32), (.085, .44), (0, .44)], O, .03, (q.x * .32, q.y * .32, 0)), lathe([(.745, .105), (.785, .105), (.785, .14), (.745, .14)], B, .01, (q.x * .32, q.y * .32, 0)), tube([(q.x * .32, q.y * .32, .40), (q.x * .45, q.y * .45, .52), tuple(q)], .055, B)]; anchor(q.x * .32, q.y * .32)

@obj('hourglass', 'hourglass time waiting settlement delay patience', px=900)
def hourglass():
    B, O = mat('brass'), mat('oak', 'plaster', .9); S = mat('red', 'plaster'); H = 2.5; o = []
    for z, d in ((0, 1), (H + .32, -1)): o += [lathe([(0, 0), (.92, 0), (.92, .10), (.84, .16), (0, .16)] if d > 0 else [(0, 0), (.84, 0), (.92, .06), (.92, .16), (0, .16)], O, .03, (0, 0, z)), lathe([(0, 0), (.62, 0), (.62, .05), (0, .05)], B, .012, (0, 0, z + (.155 if d > 0 else -.045)))]
    zz = .20; prof = [(.10 + (.60 - .10) * (math.sin(math.pi / 2 * min(1, abs(t) / .62)) ** 1.5 if abs(t) < .62 else math.sqrt(max(0, 1 - ((abs(t) - .62) / .40) ** 2.6))), zz + H / 2 * (1 + t) - .02) for t in np.linspace(-1, 1, 81)]; o.append(lathe(prof, glass(), sharp=180))
    ins = lambda z: float(np.interp(z, [p[1] for p in prof], [p[0] for p in prof])) - .022; zs = np.linspace(zz + .01, zz + .60, 14); heap = [(0, zz + .01)] + [(ins(z), z) for z in zs if ins(z) > 0 and z < zz + .42]; r1, z1 = heap[-1]; heap += [(r1 * (1 - t), z1 + .34 * t ** .9) for t in np.linspace(.08, 1, 10)]; o.append(lathe(heap, S, sharp=60)); top = [(ins(z), z) for z in np.linspace(zz + H / 2 + .03, zz + H / 2 + .62, 14)]; r2, z2 = top[-1]; o.append(lathe([(0, top[0][1])] + top + [(r2 * (1 - t), z2 - .16 * t) for t in np.linspace(.08, 1, 8)], S, sharp=60)); o.append(cyl(.020, .66, (0, 0, zz + .60), S, 0, seg=12))
    for i in range(3): a = TAU * i / 3 + rad(30 - 90 + 60); x, y = .78 * math.cos(a), .78 * math.sin(a); o += [lathe([(0, 0)] + [(r, z) for r, _, z in spline([(.075, 0, .0), (.05, 0, .18), (.045, 0, .8), (.075, 0, 1.24), (.045, 0, 1.84), (.05, 0, 2.5), (.075, 0, 2.70)], 5)] + [(0, 2.70)], B, 0, (x, y, .15), seg=32, sharp=70)]
    anchor(0, 0)

@obj('chat-bubble', 'chat message conversation ai comment speech', px=880)
def chat_bubble(): bubble(True)
@obj('chat-bubble-blank', 'chat message conversation speech blank label', px=880)
def chat_bubble_blank(): bubble(False)

def bubble(dots):
    W, H, T = 2.7, 1.62, .42; Bm = mat('white', 'soft'); C = mat('cobalt', 'soft'); d2 = lambda p, w, h, tx, ty: smin(sd.box(np.c_[p[:, :2], 0 * p[:, 0]], (0, 0, 0), (w / 2, h / 2, 9), .52 * h / 1.62), sd.poly(p[:, :2], [(tx - .30, -h / 2 + .28), (tx + ty, -h / 2 - .40), (tx + .34, -h / 2 + .28)]) - .03, .16)
    f = lambda w, h, tx, ty, t: (lambda p: np.where(True, smax(d2(p, w, h, tx, ty), np.abs(p[:, 2]) - t / 2, .16), 0)); o = [blob(f(W, H, -.62, -.30, T), (-W / 2 - .2, -H / 2 - .65, -T / 2 - .1), (W / 2 + .2, H / 2 + .2, T / 2 + .1), Bm, 190)]
    if dots: o += [move(blob(lambda p: sd.egg(p, (0, 0, 0), (.185, .185, .12)), (-.25, -.25, -.2), (.25, .25, .2), C, 50), (x, .02, T / 2 + .02)) for x in (-.62, 0, .62)]
    b = blob(f(1.75, 1.05, .50, .26, .34), (-1.1, -1.1, -.3), (1.1, .75, .3), mat('red' if dots else 'cobalt', 'soft'), 130); move(b, (1.12, -.98, .24)); o.append(b) if dots else bpy.data.objects.remove(b)
    if dots: o += [move(slab(rr(w, .10, .048), .05, .02, m=mat('white', 'soft')), (1.12 - .56 + w / 2, -.98 + y, .40)) for w, y in ((1.12, .16), (.80, -.10))]
    st = dict(at=(0, 0, 0), rot=(84, 0, 13)); move(o, **st); z = bounds()[:, 2].min(); move(o, (0, 0, -z)); s = lambda x, y: xf((x, y, T / 2 + .005), **st) + Vector((0, 0, -z)); 
    if not dots: slot('face', [s(-1.15, .62), s(1.15, .62), s(1.15, -.62), s(-1.15, -.62)])
    V = bounds(); q = V[V[:, 2] < .04].mean(0); anchor(q[0], q[1])

@obj('funnel', 'funnel sales leads filter pipeline', px=880)
def funnel():
    R, S, K = mat('red', 'soft'), mat('steel'), mat('ink', 'soft'); z = .55; o = [lathe([(.115, z), (.15, z + .62), (.20, z + .72), (1.14, z + 1.78), (1.18, z + 2.02), (1.25, z + 2.04), (1.25, z + 2.10), (1.11, z + 2.10), (1.07, z + 1.80), (.14, z + .74), (.09, z + .62), (.075, z)], R, .03, sharp=60), lathe([(.52, 0), (.60, 0), (.60, .06), (.52, .06), (.52, 0)], K, .015, (0, 0, z + 1.05))]; rr_ = .62
    o.append(tube([(rr_ * math.cos(a), rr_ * math.sin(a), z + 1.12) for a in np.linspace(0, TAU, 61)[:-1]], .045, K, closed=True, curve=False)); o.pop(1)
    for i in range(3): a = TAU * i / 3 + rad(-90 + 30 + 60); c, s = math.cos(a), math.sin(a); o += [tube([(rr_ * c, rr_ * s, z + 1.12), (.98 * c, .98 * s, .06)], .045, K, curve=False), ball(.075, (.985 * c, .985 * s, .075), mat('ink', 'rubber'), 24)]
    r = random.Random(3); cols = ['cobalt', 'white', 'sky', 'brass', 'green', 'white', 'cobalt', 'sky', 'white']
    for i, c in enumerate(cols): a = i * 2.4; q = .16 + .27 * math.sqrt(i); o.append(ball(.225, (q * math.cos(a), q * math.sin(a), z + 1.86 + .10 * (i % 2) + .10 * (q < .4)), mat(c, 'soft'), 40))
    o.append(ball(.105, (0, 0, .105), mat('brass'), 32)); anchor(0, 0)

@obj('bar-blocks', 'bar chart growth rising numbers profit', px=880)
def bar_blocks():
    o = [slab(rr(3.1, 1.35, .14), .12, .04, m=mat('white', 'soft'), seg=5)]
    for x, h, c in ((-.92, .85, 'sky'), (0, 1.55, 'cobalt'), (.92, 2.45, 'red')): o += [box(.74, .74, h, (x, 0, .115), .075, mat(c, 'soft'), 6), box(.80, .80, .035, (x, 0, .11), .012, mat('white', 'soft', .8), 2)]
    move(o, rot=(0, 0, 6)); anchor(0, 0)

@obj('pie-blocks', 'pie chart share split fraction portion', px=880)
def pie_blocks():
    o = [cyl(1.52, .10, (0, 0, 0), mat('white', 'soft'), .035, seg=128)]
    def wedge(a0, a1, R, h, c, off=0, z=.10): g = .018; a, b = rad(a0), rad(a1); mid = (a + b) / 2; P = [(g / math.sin((b - a) / 2) * math.cos(mid), g / math.sin((b - a) / 2) * math.sin(mid))] if b - a < math.pi else [(g * math.cos(mid), g * math.sin(mid))]; P += [(R * math.cos(t), R * math.sin(t)) for t in np.linspace(a + g / R, b - g / R, max(8, int((a1 - a0) / 3)))]; return plate([round_corners(P, [.03] + [.06] + [0] * (len(P) - 3) + [.06], 4, True)], h, .05, (off * math.cos(mid), off * math.sin(mid), z), mat(c, 'soft'))
    o += [wedge(-60, 30, 1.38, .82, 'red', .20), wedge(30, 175, 1.38, .52, 'cobalt'), wedge(175, 240, 1.38, .52, 'sky'), wedge(240, 300, 1.38, .52, 'sand')]; anchor(0, 0)

@obj('arrow-up', 'arrow up growth increase rise', px=820)
def arrow_up():
    G, W = mat('green', 'soft'), mat('white', 'soft'); P = [(-.42, 0), (.42, 0), (.42, 1.25), (1.02, 1.25), (0, 2.55), (-1.02, 1.25), (-.42, 1.25)]; o = [plate([round_corners(P, [.10, .10, .06, .14, .16, .14, .06], 6, True)], .52, .09, m=G, res=6)]; Q = [(-.28, .15), (.28, .15), (.28, 1.39), (.72, 1.39), (0, 2.31), (-.72, 1.39), (-.28, 1.39)]; o += [plate([round_corners(Q, [.06, .06, .04, .06, .08, .06, .04], 5, True), round_corners([tuple(q) for q in kit._inset(Q, .072)], [.03, .03, .05, .02, .04, .02, .05], 5, True)[::-1]], .03, .012, (0, 0, .505), W)]; o = upright(o, (0, .26, .14)); o += [slab(rr(1.35, .95, .14), .15, .05, m=W, seg=5)]; move(o, rot=(0, 0, 12)); anchor(0, 0)

@obj('magnet', 'magnet attract liquidity leads capital', px=860)
def magnet():
    R, S = mat('red', 'soft'), mat('steel', 'satin'); a, b = 1.02, .50; H = 1.12; arc = lambda r, n=40, rev=False: [(r * math.cos(t), r * math.sin(t)) for t in (np.linspace(math.pi, TAU, n) if not rev else np.linspace(TAU, math.pi, n))]; P = [(a, 0), (a, H), (b, H), (b, 0)] + arc(b, rev=True)[1:-1] + [(-b, 0), (-b, H), (-a, H), (-a, 0)] + arc(a)[1:-1]; o = [plate([P], .56, .08, m=R, res=6)]; o += [plate([rr(a - b, .46, .05)], .56, .07, (s * (a + b) / 2, H + .25, 0), S, res=6) for s in (-1, 1)] + [plate([rr(a - b + .02, .05, .012)], .58, .015, (s * (a + b) / 2, H + .01, -.01), mat('white', 'soft')) for s in (-1, 1)]; move(o, rot=(0, 0, -13)); upright(o, (0, .28, 1.0)); z = bounds()[:, 2].min(); move(o, (0, 0, -z)); move(o, rot=(0, 0, 14)); V = bounds(); q = V[V[:, 2] < .03].mean(0); anchor(q[0], q[1])

@obj('ladder', 'ladder climb steps progress career', px=900)
def ladder():
    O, R, S = mat('oak', 'plaster', .98), mat('red', 'soft'), mat('steel', 'satin'); H = 3.3; o = []
    def side(sg, lean, n, rail=.15): 
        g = []; w = lambda t: .72 - .20 * t; L = H / math.cos(rad(lean))
        for s in (-1, 1): P = [(-.075, 0), (.075, 0), (.075, L), (-.075, L)]; q = plate([round_corners(P, .03, 4, True)], .075, .02, m=O); move(q, rot=(90, 0, 90)); move(q, (s * .72 - (.0375), 0, 0)); move(q, rot=(0, -s * math.degrees(math.atan(.20 / L)), 0), about=(s * .72, 0, 0)); g.append(q)
        for i in range(n):
            t = (i + .8) / (n + .35); g.append(box(2 * w(t) + (.10 if sg < 0 else -.05), .30 if sg < 0 else .07, .065, (0, 0, L * t), .02, R if sg < 0 and i == n - 1 else O, 3, (-sg * 0 + (lean if sg < 0 else 0), 0, 0)))
        return g
    f = side(-1, 13, 6); move(f, (0, -.76, 0), (-13, 0, 0)); b = side(1, 13, 3); move(b, (0, .76, 0), (13, 0, 0)); o += [f, b]; o += [box(1.32, .56, .09, (0, 0, H - .015), .03, R, 4)]; o += [tube([(s * .60, -.36, 1.62), (s * .60, .36, 1.62)], .018, S, curve=False) for s in (-1, 1)]; move(o, rot=(0, 0, 10)); anchor(0, 0)
