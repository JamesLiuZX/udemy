"""Things that keep other things safe: vault, safe, padlock, key, shield."""
from kit import *

def wheel(R=.42, m=None, spokes=5, t=.045, at=(0, 0, 0)):
    """A spoked hand wheel lying in the xy plane, facing up."""
    m = m or mat('brass'); o = [tube([(R * math.cos(a), R * math.sin(a), .16) for a in np.linspace(0, TAU, 73)[:-1]], t, m, closed=True, curve=False), lathe([(0, 0), (.17, 0), (.15, .06), (.10, .10), (.10, .16), (.15, .20), (.13, .27), (0, .29)], m, .02, seg=48)]
    for i in range(spokes): a = TAU * i / spokes + .3; c, s = math.cos(a), math.sin(a); o += [tube([(.08 * c, .08 * s, .19), (R * 1.24 * c, R * 1.24 * s, .16)], t * .72, m, curve=False), ball(t * 1.75, (R * 1.30 * c, R * 1.30 * s, .16), m, 32)]
    return move(o, at)

def vault_build(theta):
    S, K, B, W = mat('steel', 'satin'), mat('ink', 'soft', 1.25), mat('brass'), mat('sand', 'plaster', 1.03); zc = 1.86; R = 1.30; o = []
    wall = plate([rr(3.9, 3.62, .16), circle(R, 128)[::-1]], .86, .06, m=W); move(wall, (0, 0, 1.81), (90, 0, 0)); o += [wall, box(4.15, 1.10, .13, (0, -.42, 0), .04, mat('sand', 'plaster', .82))]
    for sx in (-1, 1):
        for sz in (0, 1): o.append(move(plate([rr(.5, .5, .06), circle(.0001 + .06, 24)[::-1]], .03, .01, m=mat('sand', 'plaster', .9)), (sx * 1.60, -.855, .42 + sz * 2.86), (90, 0, 0)))
    ring = lathe([(R - .02, 0), (R + .22, 0), (R + .20, .07), (R + .05, .10), (R - .02, .10), (R - .02, 0)], S, seg=128, sharp=30); move(ring, (0, -.855, zc), (90, 0, 0)); o.append(ring)
    for a in np.linspace(0, TAU, 29)[:-1]: o.append(ball(.032, ((R + .135) * math.cos(a), -.935, zc + (R + .135) * math.sin(a)), S, 16))
    tun = lathe([(R - .01, 0), (R - .01, 1.0)], mat('ink', 'soft', 1.0), seg=96); move(tun, (0, .14, zc), (90, 0, 0)); o += [tun, move(cyl(R, .04, m=mat('ink', 'soft', 1.0), b=0), (0, .16, zc), (90, 0, 0))]; 
    def bar(x, y, z, t=0): g = mesh([(-.24, -.11, 0), (.24, -.11, 0), (.24, .11, 0), (-.24, .11, 0), (-.20, -.075, .13), (.20, -.075, .13), (.20, .075, .13), (-.20, .075, .13)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], B); bevel(g, .016, 3); return move(g, (x, y, z), (0, 0, t))
    r = random.Random(6)
    for k in range(14):   # a wall of bars, ends towards the door, higher on the left where the door leaves a gap
        z = zc - 1.02 + k * .138
        for i in range(9):
            x = -1.0 + i * .25 + (.06 if k % 2 else 0); top = .92 - .10 * i - r.uniform(0, .16)
            if math.hypot(x, z + .07 - zc) < R - .14 and z - zc < top: o.append(bar(x, -.40 + r.uniform(-.05, .05), z, 90 + r.uniform(-3, 3)))
    if theta > 5: L = bpy.data.lights.new('in', 'POINT'); L.energy = 13; L.color = (1, .84, .60); L.shadow_soft_size = .3; q = bpy.data.objects.new('in', L); q.location = (-.35, -1.0, zc + .95); bpy.context.scene.collection.objects.link(q)
    # the door, built face up and then hung on its hinge
    D = [lathe([(0, 0), (1.00, 0), (1.02, .20), (1.10, .22), (1.12, .42), (1.20, .44), (1.22, .54), (0, .54)], S, .012, seg=128, sharp=28), lathe([(0, .54), (1.36, .54), (1.40, .58), (1.40, .74), (1.35, .79), (0, .79)], S, .015, seg=128, sharp=28), lathe([(0, .78), (1.20, .78), (1.17, .83), (0, .83)], K, .012, seg=128)]
    for i in range(12): a = TAU * i / 12 + .13; D.append(cyl(.062, .20, (1.06 * math.cos(a), 1.06 * math.sin(a), .31), S, .015, (0, 90, math.degrees(a)), 24))
    D.append(lathe([(.60, .82), (.60, .87), (.67, .87), (.67, .82)], S, .015, seg=96))
    for i in range(10): a = TAU * i / 10; c, s = math.cos(a), math.sin(a); D += [tube([(.66 * c, .66 * s, .865), (1.06 * c, 1.06 * s, .865)], .038, S, curve=False), move(box(.12, .17, .10, (0, 0, .815), .02, S), (.98 * c, .98 * s, 0), (0, 0, math.degrees(a)))]
    for i in range(20): a = TAU * (i + .5) / 20; D.append(ball(.024, (1.28 * math.cos(a), 1.28 * math.sin(a), .795), S, 14))
    D += wheel(.40, B, 5, .042, (0, 0, .83)); D += [lathe([(0, .83), (.13, .83), (.13, .87), (.09, .93), (0, .93)], B, .012, (0, -.0, 0))]
    move(D, (0, 0, 0), (90, 0, 0)); hx, hy = 1.62, -1.08; move(D, (0, -.40, zc)); arm = [box(.62, .17, .30, (1.42, -1.08, zc + s * .62 - .15), .05, S, 4) for s in (-1, 1)]; D += arm; move(D, rot=(0, 0, theta), about=(hx, hy, 0)); o += D
    o += [cyl(.115, .42, (hx, hy, zc + s * .62 - .21), S, .03, seg=48) for s in (-1, 1)] + [cyl(.075, 1.9, (hx, hy, zc - .95), B, .02, seg=40)] + [box(.26, .30, .24, (hx + .04, -.94, zc + s * .62 - .12), .04, S) for s in (-1, 1)]; anchor(0, -.5); return o

@obj('vault', 'vault bank custody safe secure gold', px=1120)
def vault(): vault_build(56)
@obj('vault-closed', 'vault bank custody safe secure locked', px=960)
def vault_closed(): vault_build(0)

@obj('safe', 'safe custody secure money lock', px=880)
def safe():
    G, K, B, D = mat('green', 'soft'), mat('ink', 'soft'), mat('brass'), mat('green', 'soft', .80); w, d, h = 2.05, 1.75, 2.15; o = [box(w, d, h, (0, 0, .16), .11, G, 6)]; o += [cyl(.15, .17, (sx * .76, sy * .62, 0), K, .03, seg=40) for sx in (-1, 1) for sy in (-1, 1)]; y = -d / 2
    o.append(move(plate([rr(w - .22, h - .22, .10), rr(w - .30, h - .30, .08)[::-1]], .012, .004, m=D), (0, y + .004, .16 + h / 2), (90, 0, 0))); dr = move(slab(rr(w - .36, h - .36, .09), .11, .035, m=G, seg=5), (0, y + .02, .16 + h / 2), (90, 0, 0)); o.append(dr); o.append(move(plate([rr(w - .66, h - .66, .07), rr(w - .72, h - .72, .06)[::-1]], .02, .008, m=B), (0, y - .085, .16 + h / 2), (90, 0, 0))); f = y - .09
    di = [lathe([(0, 0), (.30, 0), (.30, .04), (.27, .07), (0, .07)], mat('white', 'soft'), .012), lathe([(0, .07), (.17, .07), (.155, .17), (.12, .19), (0, .19)], K, .015, mod=lambda a, z: 1 - .03 * (.5 + .5 * math.cos(24 * a)), seg=192)] + [move(box(.010 if i % 5 else .016, .035 if i % 5 else .055, .006, (0, .235, .068), 0, K), rot=(0, 0, 9 * i)) for i in range(40)] + [box(.02, .10, .01, (0, .09, .188), .003, mat('red', 'gloss'))]; o.append(move(di, (.30, f, 1.62), (90, 0, 0)))
    ha = [lathe([(0, 0), (.13, 0), (.12, .05), (.07, .09), (.07, .15), (0, .15)], B, .015)] + [move([tube([(0, 0, .12), (0, .34, .15)], .035, B, curve=False), ball(.062, (0, .36, .152), B, 32)], rot=(0, 0, 120 * i + 28)) for i in range(3)]; o.append(move(ha, (.30, f, .96), (90, 0, 0)))
    for z in (.62, 1.86): o += [cyl(.075, .36, (-w / 2 + .13, y - .055, z - .18), B, .02, seg=40)] + [cyl(.079, .012, (-w / 2 + .13, y - .055, z - .07 + .14 * i), K, 0, seg=40) for i in range(2)]
    o.append(slab(rr(.50, .22, .035), .02, .008, (0, 0, 0), B)); move(o[-1], (-.35, f + .004, 1.66), (90, 0, 0)); o.pop(); anchor(0, 0); move(bpy.context.scene.objects[:], rot=(0, 0, 4))

def padlock_build(open_=False):
    u = .46 if open_ else 0   # how far the shackle has sprung up
    B, S, K = mat('brass'), mat('steel'), mat('ink', 'soft'); o = [move(slab(rr(1.7, 1.42, .30), .62, .13, m=B, seg=7), (0, .31, .71), (90, 0, 0))]; o += [move(plate([rr(1.42, 1.14, .20), rr(1.34, 1.06, .17)[::-1]], .02, .007, m=B), (0, -.305, .71), (90, 0, 0))]
    sh = [tube([(-.50, 0, 1.30 - u), (-.50, 0, 1.78)] + [(-.50 * math.cos(a), 0, 1.78 + .50 * math.sin(a)) for a in np.linspace(0, math.pi, 30)] + [(.50, 0, 1.34)], .125, S, curve=False, res=10)]; o.append(move(sh, (0, 0, u), (0, 0, 34 if open_ else 0), about=(-.50, 0, 0))); o += [cyl(.175, .07, (s * .50, 0, 1.40), S, .02, seg=48) for s in (-1, 1)] + ([cyl(.128, .012, (.50, 0, 1.462), mat('ink', 'soft', .35), 0, seg=48)] if open_ else [])
    o += [move(lathe([(0, 0), (.27, 0), (.27, .03), (.235, .05), (0, .05)], S, .01), (0, -.31, .74), (90, 0, 0)), move(slab(circle(.075, 32), .02, .004, m=K), (0, -.352, .80), (90, 0, 0)), move(slab([(-.032, 0), (-.062, -.21), (.062, -.21), (.032, 0)], .02, .004, m=K), (0, -.352, .78), (90, 0, 0))]
    o += [ball(.035, (sx * .70, -.30, .71 + sz * .55), S, 20) for sx in (-1, 1) for sz in (-1, 1)]; move(o, rot=(0, 0, 12)); anchor(0, 0)

@obj('padlock', 'lock secure privacy custody closed', px=820)
def padlock(): padlock_build()

@obj('key', 'key private key access custody unlock', px=880)
def key():
    B = mat('brass'); o = []; R = .46; T = .17
    for a in (90, 210, 330): c = (.36 * math.cos(rad(a)), .36 * math.sin(rad(a)) + 1.75); o.append(tube([(c[0] + .30 * math.cos(t), c[1] + .30 * math.sin(t), 0) for t in np.linspace(0, TAU, 61)[:-1]], .088, B, closed=True, curve=False))
    o += [lathe([(0, -.10), (.15, -.06), (.15, .06), (0, .10)], B, .03, (0, 1.75, 0)), lathe([(0, 0), (.105, 0), (.105, .12), (.165, .16), (.165, .24), (.12, .28), (.12, .36), (.165, .40), (.165, .46), (.10, .50), (.095, 2.55), (.075, 2.62), (0, 2.62)], B, .012, (0, 1.36, 0), (90, 0, 0), 48)]
    o.append(plate([[(.06, -1.12), (.52, -1.12), (.52, -.98), (.40, -.98), (.40, -.90), (.52, -.90), (.52, -.74), (.34, -.74), (.34, -.66), (.52, -.66), (.52, -.50), (.06, -.50)]], .11, .022, (0, 0, -.055), B)); st = dict(rot=(74, 0, 0)); move(o, rot=(0, 0, 32)); move(o, **st); move(o, rot=(0, 0, 16)); z = bounds()[:, 2].min(); move(o, (0, 0, -z)); V = bounds(); q = V[V[:, 2] < .03].mean(0); anchor(q[0], q[1])

@obj('shield', 'shield protection insurance investor safe security', px=840)
def shield():
    def out(k): s = [(-1, 1.02), (-.55, 1.09), (0, 1.24), (.55, 1.09), (1, 1.02), (1.0, .30), (.86, -.34), (.50, -.88), (0, -1.24), (-.50, -.88), (-.86, -.34), (-1.0, .30)]; p = [q[:2] for q in spline([(x * k, y * k, 0) for x, y in s[4:]] + [(-1 * k, 1.02 * k, 0)], 10)]; t = [q[:2] for q in spline([(x * k, y * k, 0) for x, y in s[:5]], 10)]; return (t[:-1] + p[:-1])[::-1]
    def dome(o, a=.20):  # a shield bulges
        me = o.data; v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); v[:, 2] += a * (1 - (v[:, 0] ** 2 * .9 + v[:, 1] ** 2 * .45)); me.vertices.foreach_set('co', v.ravel()); me.update(); return o
    def grid(poly, h, m, z):  # a dense plate, so that it can bend
        P = lambda p: sd.poly(p[:, :2], poly); xs = np.array(poly); lo, hi = xs.min(0) - .08, xs.max(0) + .08; return blob(lambda p: smax(P(p), np.abs(p[:, 2] - z - h / 2) - h / 2, .05), (*lo, z - .06), (*hi, z + h + .06), m, 130)
    C, D, W, B = mat('cobalt', 'soft'), mat('cobalt', 'soft', .70), mat('white', 'soft'), mat('brass'); o = [grid(out(1.0), .17, W, 0)]; I = out(.84)
    q = lambda sx, sy: [(-.02 if sx > 0 else -2, -.02 if sy > 0 else -2), (2 if sx > 0 else .02, -.02 if sy > 0 else -2), (2 if sx > 0 else .02, 2 if sy > 0 else .02), (-.02 if sx > 0 else -2, 2 if sy > 0 else .02)]
    def quarter(sx, sy, m): P = lambda p: smax(smax(sd.poly(p[:, :2], I), .022 - sx * p[:, 0], .02), .022 - sy * (p[:, 1] - .10), .02); return blob(lambda p: smax(P(p), np.abs(p[:, 2] - .19) - .045, .035), (-.95, -1.12, .10), (.95, 1.12, .28), m, 130)
    o += [quarter(-1, 1, C), quarter(1, 1, W), quarter(-1, -1, W), quarter(1, -1, C)]; [dome(x) for x in o]; e = out(.925); n = len(e)
    for i in range(0, n, 8): x, y = e[i]; o.append(ball(.036, (x, y, .17 + .20 * (1 - (x * x * .9 + y * y * .45))), B, 20))
    move(o, (0, 0, 0), (90 - 9, 0, 0)); z = bounds()[:, 2].min(); move(o, (0, 0, -z)); move(o, rot=(0, 0, 15)); anchor(0, 0)
