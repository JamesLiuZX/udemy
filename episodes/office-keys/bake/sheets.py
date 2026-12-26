"""Paper to read from, photographed: a letter with its two folds, the caretaker's slip, a luggage label, a page torn out of something printed. Lit from the front by one lamp, high on the left.

    python sheets.py letter,note,tag,page [scale .75] [samples 16] [moon,lamp,behind]     ->  $BAKE_TMP/raw/sheet-<name>-moon.npy, -lamp.npy, -behind.npy (the lamp behind it: what is written on the other side shows)
"""
from paper import *
import rooms
BOX = dict(letter=[190, 44, 1540, 926], note=[330, 66, 1260, 884], tag=[210, 96, 1500, 800], page=[380, 40, 1160, 930])            # x, y, w, h in the frame
R = lambda *a: (lambda x, y, w, h: P(f'M{x},{y} L{x + w},{y} L{x + w},{y + h} L{x},{y + h} Z'))(*a)
def shapes(n):
    """Outline, bend (cm towards the back) and sort of paper. A crease is where two flat pieces meet at an angle."""
    x, y, w, h = BOX[n]; s = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1); soft = lambda v, r: np.sqrt(v * v + r * r) - r
    if n == 'letter':
        g = P(f'M{x},{y + 5} L{x + w - 4},{y} L{x + w},{y + h - 6} L{x + 7},{y + h} Z'); a, b = y + h / 3 + 6, y + 2 * h / 3 - 4
        def bend(X, Y): u, v = Y - a + .006 * (X - 960), Y - b - .004 * (X - 960); cm = 1 / PX; return cm * (.150 * soft(u, 2) - .175 * soft(v, 2) - .02 * (Y - 540)) + .10 * np.cos((X - x) / w * 2.6 + .5) - .30 * s(X, x + w - 330, x + w) ** 2 * s(Y, y + h - 300, y + h) ** 1.4 - .16 * s(X, x + 240, x) ** 2 * s(Y, y + 260, y)
        return g, bend, 'letter'
    if n == 'note':
        teeth = ' '.join(f'L{x + i * 21:.0f},{y + (9 if i % 2 else 0)}' for i in range(1, 60)); g = P(f'M{x},{y} {teeth} L{x + w},{y + 4} L{x + w - 3},{y + h - 3} L{x + 4},{y + h} Z'); return g, lambda X, Y: -.62 * s(Y, y + h * .35, y + h) ** 2.1 - .22 * s(X, x + 260, x) ** 2 + .07 * np.sin((X - x) / w * 3.4), 'note'
    if n == 'tag':
        c = 118; g = minus(P(f'M{x + c},{y} L{x + w},{y + 4} L{x + w - 3},{y + h} L{x + c},{y + h - 4} L{x},{y + h - c - 22} L{x},{y + c + 22} Z'), disc(x + 92, y + h / 2, 30, n=26)); return g, lambda X, Y: -.34 * s(X, x + w * .45, x + w) ** 2 + .09 * np.sin((X - x) / w * 3 + (Y - y) / h * 1.4), 'tag'
    r = np.random.default_rng(4); L = [(x + 22 + r.uniform(-11, 11), y + h - i * (h / 34)) for i in range(35)]; B = [(x + w - i * (w / 40), y + h - 26 + r.uniform(-13, 13)) for i in range(1, 40)]
    g = Polygon([(x + 20, y), (x + w, y + 3), (x + w - 4, y + h - 22), *B, *L]).buffer(0); return g, lambda X, Y: .15 / PX * soft(Y - (y + h * .52) + .01 * (X - x), 3) - .46 * s(X, x + w * .62, x + w) ** 2 - .20 * s(Y, y + h * .7, y + h) ** 2 + .05 * np.sin((X - x) / w * 4), 'print'

def build(n):
    fresh(); rooms.SORTS.update(letter=('#ece7d8', .30, '#f4e6c6'), note=('#e6e6dc', .30, '#f4e6c6'), tag=('#cdb588', .12, '#d8ae78'), print=('#e2dfd2', .34, '#f4e6c6')); M = rooms.papers(); g, bend, m = shapes(n); sheet(g, 0, M[m], name=n, bend=bend, grid=11, wave=0, seed=len(n), edges=False)
    if n == 'tag': x, y, w, h = BOX[n]; sheet(minus(disc(x + 92, y + h / 2, 62, n=30), disc(x + 92, y + h / 2, 30, n=26)), -.05, M['dark'], name='ring', wave=0, grid=0, bevel=1.6)
    panel((-20, -34, 22), (1.0, 3, -1.0), 5, 5200, '#b9d9dc', 'moon'); panel((14, -40, 6), (0, 3, 0), 26, 1500, '#5fa3ad', 'moon')
    panel((1.2, 7.5, 1.6), (0, 0, 0), 5.2, 520, '#ffe0b0', 'behind'); panel((-17, -15, 16), (.8, 0, -1.2), 1.4, 3400, '#ffe6c4', 'lamp'); panel((6, -30, 10), (0, 0, 0), 22, 1700, '#ffe3bc', 'lamp'); sky('#3a7d8a', .0)

if __name__ == '__main__':
    k = float(sys.argv[2]) if len(sys.argv) > 2 else .75; s = int(sys.argv[3]) if len(sys.argv) > 3 else 16; os.makedirs(TMP + '/raw', exist_ok=True)
    for n in sys.argv[1].split(','):
        build(n); ready(s, k, 4, bounces=3, clear=True)
        for g in (sys.argv[4].split(',') if len(sys.argv) > 4 else ('moon', 'lamp')): np.save(f'{TMP}/raw/sheet-{n}-{g}.npy', shoot(f'{n}-{g}', None, [g]).astype(np.float16))
