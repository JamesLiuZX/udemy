"""The six rooms, photographed. Two pictures of each: one by moonlight, one with only the lamps on. Light adds up, so the darkroom (grade.py) mixes them afterwards.

    . env; python rooms.py post,till [scale .5] [samples 20]      ->  $BAKE_TMP/raw/<room>-<back|mid|fore>-<moon|lamp>.npy, leaf-*.npy, front-*.npy   (linear light, half size floats). The layers are photographed one by one, so that they can slide past each other; what isn't in the picture still throws its shadow.
"""
from paper import *
import draw

SORTS = {                       # colour from the front, how much light goes through, colour against the light
    'wall-post': ('#c6c5ae', .46, '#f0e0bc'), 'wall-book': ('#cdc9b8', .46, '#f2e3c6'), 'wall-till': ('#c0b99a', .44, '#ecd9ac'), 'wall-files': ('#cbc3b2', .44, '#efdfc4'), 'wall-phone': ('#cfbaa8', .44, '#f2d9bc'), 'wall-ward': ('#bac3aa', .46, '#e6e2b8'),
    'card': ('#3f6f77', .10, '#c39a68'), 'dark': ('#2a525c', .04, '#8a6238'), 'wood': ('#5d7f7c', .14, '#cba070'), 'grey': ('#8aa5a1', .20, '#dcc29a'), 'white': ('#e9e8dc', .34, '#f7ecd2'), 'pale': ('#dcd9c4', .40, '#f4e6c6'),
    'thin': ('#c9c0a4', .52, '#f4e2c0'), 'tissue': ('#dcd5bc', .58, '#f6e8c8'), 'kraft': ('#a39272', .22, '#d8ae78'), 'shade': ('#e4e2cc', .48, '#ffeac0'), 'tape': ('#c2b48c', .40, '#c79b58'), 'front': ('#2f6069', .03, '#8a6238'), 'side': ('#7d9a97', .30, '#e2c698'), 'floor': ('#4d7376', .06, '#a87c48'), 'board': ('#7fa8aa', .10, '#d8b27a'), 'board2': ('#3c626a', .05, '#c08a50'), 'board3': ('#90b4b3', .10, '#d8b27a'), 'roof': ('#41798a', .04, '#a87c48'), 'roof2': ('#376a79', .04, '#a87c48'), 'roof3': ('#528a98', .05, '#a87c48'), 'brick': ('#7396a0', .05, '#a87c48'), 'stone': ('#4c7780', .03, '#8a6238'), 'stone2': ('#8fb2b0', .05, '#a87c48'), 'leaf': ('#5f959d', .34, '#f3dcb0'), 'leaf2': ('#74a6ab', .20, '#e2be88'),
    'red': ('#d8301f', .32, '#ff5a30'), 'yellow': ('#efb321', .34, '#ffc83a'), 'blue': ('#2257c4', .28, '#4a7ae0')}
def papers(): return {k: paper(c, t, glow=g, cloud=.42 if k.startswith('wall') or k in ('thin', 'tissue') else .24, name=k, edge='#f3efe0' if t > .15 else '#cfe0da') for k, (c, t, g) in SORTS.items()}

def put(sheets, M, scale=1.0):
    for s in sheets:
        o = {k: v for k, v in s.items() if k not in ('name', 'g', 'depth', 'paper')}; d = s['depth']
        if o.get('edges') is False and 'tape' not in s['name'] and s['paper'] in ('dark', 'white', 'ink', 'skin2', 'hair2', 'ochre'): o['wave'] = 0; d -= .05 * scale      # lines that are glued on: never let a wave swallow them
        sheet(s['g'], d, M[s['paper']], name=s['name'], **o)

FILL = dict(book=5.5, leaf=2.4)                    # how much lamp light falls on the things from the front

def box(M):
    """Floor, ceiling and side walls behind the opening. Px of the first sheet, straight back."""
    x0, y0, x1, y1 = draw.OPEN; D = draw.DEEP + .3; c = lambda x, y, d: (lambda p: (p.x, d, p.z))(space(x, y, 0))
    quad([c(x0, y1, 0), c(x1, y1, 0), c(x1, y1, D), c(x0, y1, D)], M['floor'], 'back-floor'); quad([c(x0, y0, D), c(x1, y0, D), c(x1, y0, 0), c(x0, y0, 0)], M['side'], 'back-ceil')
    quad([c(x0, y0, 0), c(x0, y0, D), c(x0, y1, D), c(x0, y1, 0)], M['side'], 'back-left'); quad([c(x1, y0, D), c(x1, y0, 0), c(x1, y1, 0), c(x1, y1, D)], M['side'], 'back-right')
    for i in range(1, 6): d = D * i / 6; w = .02; quad([c(x0, y1 - 1, d - w), c(x1, y1 - 1, d - w), c(x1, y1 - 1, d + w), c(x0, y1 - 1, d + w)], M['dark'], f'back-plank{i}')

def outside():
    """What stands behind a window: night, a hill, the water. It shines by itself and is only in the moon's picture."""
    for n, g, d, c, p in (('sky', rect(-900, -700, 3720, 2500), 20, '#2a7480', .034), ('hill', P('M-900,470 C-200,380 300,470 760,430 C1100,400 1350,300 1700,330 C2000,350 2400,440 2820,420 L2820,1800 L-900,1800 Z'), 19.5, '#1f5a66', .030), ('sea', P('M-900,560 L2820,548 L2820,1800 L-900,1800 Z'), 19, '#19505c', .032)): sheet(g, d, shine(c, p, n), name='sky-' + n, edges=False, wave=0, grid=0)

def lights(r, k=1.0):
    for x, y, d, p in r['lamps']: lamp(x, y, d, 34 * p * k, '#ffe0b4', .30)
    for x, y, s, p in r['glow']: q = space(x, y, draw.DEEP + 3.4); panel((q.x, q.y, q.z), (q.x, 0, q.z), s, 62 * p * k, '#ffdfb2', spread=150)
    q = space(960, 420, draw.DEEP + 7); panel((q.x, q.y, q.z), (q.x, 0, q.z), 17, 120 * k, '#ffdfb2', size_y=9)
    q = space(960, 20, .3); panel((q.x, q.y, q.z), (0, 5.2, -1.6), 15, 46 * FILL.get(r.get('name'), 2.0) * k, '#ffdfb2', size_y=1.4)
    panel((-20, -34, 22), (1.0, 3, -1.0), 5, 5200, '#b9d9dc', 'moon'); panel((14, -40, 6), (0, 3, 0), 26, 1500, '#5fa3ad', 'moon')

def build(name):
    if name == 'desk': fresh(); M = papers(); r = draw.desk(); r['name'] = name; put(r['sheets'], M); lights(r); panel((-22, 9, 3), (4, 5, -4), 6, 900, '#b9d9dc', 'moon'); sky('#3a7d8a', .0); return r, M
    fresh(); M = papers(); r = draw.ROOMS[name]() if name != 'leaf' else dict(sheets=[q for q in draw.ward()['sheets'] if q['name'].startswith('back-wall')] + draw.leaves(), lamps=[(960, 300, 3.4, 1.2)], glow=[(520, 480, 5, 1.2), (1400, 480, 5, 1.2)], fill=2)
    box(M); put(r['sheets'], M); outside()
    x0, y0, x1, y1 = draw.OPEN; sheet(knife(minus(rect(-420, -420, 2760, 1920), rect(x0, y0, x1 - x0, y1 - y0)), 5, .8, 26), 0, M['front'], name='front', wave=.02, grid=90)
    frame = minus(draw.crook(x0 - 34, y0 - 22, x1 - x0 + 70, y1 - y0 + 58, 4, len(name)), rect(x0 + 6, y0 + 5, x1 - x0 - 12, y1 - y0 - 11)); sheet(frame, -.32, M['card'], name='front-frame', seed=8, knf=dict(j=1.4, over=24), wave=.03)
    sheet(join(line([(x0 - 60, y0 - 9), (W + 40, y0 - 11)], 1.6), line([(-40, y1 + 74), (x1 + 34, y1 + 71)], 1.6), line([(x1 + 22, 30), (x1 + 24, H + 40)], 1.6)), -.02, M['dark'], name='front-pencil', edges=False, wave=.0)
    r['name'] = name; lights(r); sky('#3a7d8a', .0); return r, M

PASSES = dict(back=['back', 'sky'], mid=['mid'], fore=['fore'], leaf=['leaf'], front=['front'])
if __name__ == '__main__':
    names = sys.argv[1].split(','); k = float(sys.argv[2]) if len(sys.argv) > 2 else .5; n = int(sys.argv[3]) if len(sys.argv) > 3 else 20; os.makedirs(TMP + '/raw', exist_ok=True)
    for name in names:
        M = build(name)[1]; ready(n, k, 4, bounces=6, clear=True)
        for p in (['leaf'] if name == 'leaf' else ['back', 'mid', 'front'] if name == 'ward' else ['back', 'mid', 'fore'] if name in ('post', 'phone') else ['back', 'mid']):
            if p == 'fore': put(draw.basket() if name == 'post' else draw.handset(), M)
            for g in ('moon', 'lamp'): np.save(f'{TMP}/raw/{name}-{p}-{g}.npy' if p not in ('leaf', 'front') else f'{TMP}/raw/{p}-{g}.npy', shoot(f'{name}-{p}-{g}', PASSES[p] if p != 'back' or g == 'moon' and name != 'desk' else ['back'], [g]).astype(np.float16))
