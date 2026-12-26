"""The house, photographed: open and shut, by moonlight and with only its lamps on.

    python house.py open,shut [scale 1] [samples 20]      ->  $BAKE_TMP/raw/open-moon.npy, open-lamp.npy, shut-moon.npy, shut-lamp.npy; step: the lower left of the open house from near
"""
from paper import *
import draw, rooms

def cell_box(M, name):
    X, Y, w, h = draw.cell(name); k = draw.HK; D = (draw.DEEP + .3) * k; c = lambda x, y, d: (lambda p: (p.x, d, p.z))(space(x, y, 0)); x0, y0, x1, y1 = X, Y, X + w, Y + h
    quad([c(x0, y1, 0), c(x1, y1, 0), c(x1, y1, D), c(x0, y1, D)], M['floor'], name + '-floor'); quad([c(x0, y0, D), c(x1, y0, D), c(x1, y0, 0), c(x0, y0, 0)], M['side'], name + '-ceil')
    quad([c(x0, y0, 0), c(x0, y0, D), c(x0, y1, D), c(x0, y1, 0)], M['card'], name + '-left'); quad([c(x1, y0, D), c(x1, y0, 0), c(x1, y1, 0), c(x1, y1, D)], M['card'], name + '-right')

def cell_lights(r, name, k=1.0):
    X, Y, w, h = draw.cell(name); q = draw.HK; at = lambda x, y, d: (lambda p: Vector(((p.x + (960 - 960) / PX), d, p.z)))(space(X + (x - draw.OPEN[0]) * q, Y + (y - draw.OPEN[1]) * q, 0)); g = 'lamp'; e = q * q
    def phys(x, y, d): f = (CAM + d) / CAM; return X + (960 + (x - 960) * f - draw.OPEN[0]) * q, Y + (540 + (y - 540) * f - draw.OPEN[1]) * q, d * q
    def P3(x, y, d): u, v, z = phys(x, y, d); p = space(u, v, 0); return Vector((p.x, z, p.z))
    for x, y, d, p in r['lamps']:
        l = bpy.data.lights.new('l', 'POINT'); l.energy = 34 * p * k * e; l.shadow_soft_size = .30 * q; l.color = lin('#ffe0b4'); o = bpy.data.objects.new('l', l); o.location = P3(x, y, d); bpy.context.scene.collection.objects.link(o); o['group'] = g
    for x, y, s, p in r['glow']: a = P3(x, y, draw.DEEP + 3.4); panel(a, (a.x, 0, a.z), s * q, 62 * p * k * e, '#ffdfb2', g, spread=150)
    a = P3(960, 420, draw.DEEP + 7); panel(a, (a.x, 0, a.z), 17 * q, 120 * k * e, '#ffdfb2', g, size_y=9 * q); a = P3(960, 30, .4); b = P3(960, 620, 5.4); panel(a, b, 15 * q, 46 * rooms.FILL.get(name, 2.0) * k * e, '#ffdfb2', g, size_y=1.4 * q)

def build(shut):
    fresh(); M = rooms.papers()
    for n in draw.HOUSE:
        r = draw.ROOMS[n](); cell_box(M, n); s = r['sheets'] + (draw.handset() if n == 'phone' else draw.basket() if n == 'post' else [q for j in range(draw.CHEST['n']) for q in draw.drawer(j, j)] if n == 'files' else []); rooms.put(draw.into([q for q in s if 'tape' not in q['name']], n, n + '-'), M, draw.HK); cell_lights(r, n)
        if shut: rooms.put(draw.into(draw.leaves(n), n, n + '-'), M, draw.HK)
    rooms.put(draw.house() + draw.quay(), M)
    c = lambda x, y, d: (lambda p: (p.x, d, p.z))(space(x, y, 0)); quad([c(-900, 834, -4.1), c(2820, 834, -4.1), c(2820, 834, .5), c(-900, 834, .5)], M['stone2'], 'quay-top')
    # behind the name and the round window
    a = space(1128, 553, -.9); panel((a.x, -.75, a.z), (a.x, -2, a.z), 11, 3.2, '#ffdfb2', size_y=.5); a = space(938, 170, .6); panel((a.x, .75, a.z), (a.x, -2, a.z), .9, .5, '#ffdfb2')
    panel((-20, -34, 22), (1.0, 3, -1.0), 5, 5200, '#b9d9dc', 'moon'); panel((14, -40, 6), (0, 3, 0), 26, 1500, '#5fa3ad', 'moon'); sky('#3a7d8a', .0)

STEP = (110, 470, 1250, 962)                                                     # the quay in front of the post room and the till, twice as large: python house.py step 2 12

if __name__ == '__main__':
    k = float(sys.argv[2]) if len(sys.argv) > 2 else 1; n = int(sys.argv[3]) if len(sys.argv) > 3 else 20; os.makedirs(TMP + '/raw', exist_ok=True)
    for name in sys.argv[1].split(','):
        build(name == 'shut'); ready(n, k, 4, bounces=6, clear=True, crop=STEP if name == 'step' else None)
        for g in ('moon', 'lamp'): np.save(f'{TMP}/raw/{name}-{g}.npy', shoot(f'{name}-{g}', None, [g]).astype(np.float16))
