"""People, animals, harbour and post, photographed: every plate twice, by moonlight and by lamplight.

    python plates.py admiral,crake [scale 1] [samples 20]      ->  $BAKE_TMP/raw/<plate>-moon.npy, <plate>-lamp.npy
"""
from paper import *
import draw, rooms, cast, harbour
MORE = {                                                                           # colour, how much light goes through, colour against the light
    'red': ('#d93a26', .30, '#ff6a3a'), 'red2': ('#b5241f', .26, '#e8482c'), 'yellow': ('#efb22a', .34, '#ffd060'), 'blue': ('#2a5fc9', .24, '#5a88e8'), 'bone': ('#e6dcc2', .30, '#f4e4bb'), 'boot': ('#2b5058', .05, '#8a6238'), 'tweed': ('#5f7168', .10, '#b98c54'), 'skin': ('#d6b091', .26, '#efc698'), 'skin2': ('#bd9073', .22, '#dca878'), 'wool': ('#8a9a86', .16, '#d0ab72'), 'wool2': ('#74866f', .14, '#c79f66'), 'coat': ('#b09a6c', .20, '#d9ab66'), 'coat2': ('#93804f', .16, '#c2934f'), 'hair': ('#cdcfc6', .26, '#eadcb8'), 'hair2': ('#8f938b', .1, '#cda872'), 'ochre': ('#c39547', .16, '#e0aa50'),
    'navy2': ('#3a5a68', .08, '#a87c48'), 'brown': ('#8a5b3f', .16, '#bd7a4c'), 'brown2': ('#6e4731', .14, '#a4683e'), 'tunic': ('#b3c6bf', .28, '#ecdcb6'), 'cardi': ('#8d7876', .16, '#cf9f78'), 'cardi2': ('#786564', .14, '#bd8f6a'), 'ink': ('#2c3236', .03, '#7a5834'), 'fur': ('#b89a72', .18, '#dcb27a'), 'fur2': ('#7f664d', .12, '#b98a58'), 'fur3': ('#dccbaa', .26, '#f0d8a8'), 'conepaper': ('#ece4cb', .62, '#ffe9b8'), 'tabby': ('#aab0a8', .18, '#dcc49a'), 'tabby2': ('#707b78', .12, '#bd9a68'), 'tabby3': ('#dcdacd', .28, '#f2e0b8'), 'shell': ('#5f8070', .10, '#b99a5c'), 'beak': ('#c0904f', .14, '#e0a858'), 'gwing': ('#bcc6c2', .22, '#e6d4ac'),
    'sky': ('#2c6975', .02, '#ffffff'), 'sky2': ('#377885', .03, '#ffffff'), 'moonpaper': ('#eef0dc', .7, '#fdf6d8'), 'hill1': ('#3a7682', .03, '#a87c48'), 'hill2': ('#2c626d', .03, '#a87c48'), 'cloud': ('#5b96a0', .16, '#cfe0d8'), 'cloud2': ('#7fb0b6', .20, '#e0ece0'), 'boat': ('#33626e', .05, '#a87c48'), 'boat2': ('#7c6955', .08, '#b98c54'), 'white2': ('#c9d5cf', .20, '#ecdcb6'), 'board2b': ('#5c8991', .08, '#c89a60'), 'water0': ('#2f6f7b', .05, '#c89a60'), 'water1': ('#28636f', .05, '#c89a60'), 'water2': ('#225863', .05, '#c89a60'), 'water3': ('#1d4d58', .05, '#c89a60'), 'water4': ('#18424c', .05, '#c89a60'), 'bluewool': ('#4b7f9c', .14, '#8f9a92'), 'rosebit': ('#cfa08a', .2, '#e6b48c'), 'envelope': ('#e0d8c2', .44, '#f2e2ba'), 'kraftcard': ('#c0aa82', .18, '#dcb27a')}
rooms.SORTS.update(MORE); ALL = {**cast.PLATES, **harbour.PLATES}

def build(name):
    fresh(); M = rooms.papers(); o = ALL[name]() if name not in cast.PLATES else cast.lay(ALL[name]())[0]
    for part in o.values(): rooms.put(part, M)
    if name == 'sky':                                                              # the light behind the holes
        a = space(330, 236, 6); panel((a.x, 6, a.z), (a.x, 0, a.z), 3.4, 150, '#eef4dc', 'moon'); quad([tuple(space(x, y, 9)) for x, y in ((-300, 1300), (2220, 1300), (2220, -300), (-300, -300))], shine('#dfeee6', .16, 'stars'), 'behind')
    panel((-20, -34, 22), (1.0, 3, -1.0), 5, 5200, '#b9d9dc', 'moon'); panel((14, -40, 6), (0, 3, 0), 26, 1500, '#5fa3ad', 'moon')
    # lamplight: from above and in front, and a softer one behind, that shines through what is thin
    panel((6, -26, 20), (0, 0, -1), 8, 3000, '#ffe0b4', 'lamp'); panel((-18, -30, 2), (0, 0, 0), 20, 700, '#ffd8a4', 'lamp'); panel((0, 9, 2), (0, 0, 0), 20, 700, '#ffdfb2', 'lamp', size_y=12); sky('#3a7d8a', .0)

if __name__ == '__main__':
    k = float(sys.argv[2]) if len(sys.argv) > 2 else 1; n = int(sys.argv[3]) if len(sys.argv) > 3 else 20; os.makedirs(TMP + '/raw', exist_ok=True)
    for name in sys.argv[1].split(','):
        build(name); ready(n, k, 4, bounces=4, clear=True)
        for g in (('moon',) if name in ('sky', 'far', 'water') else ('moon', 'lamp')): np.save(f'{TMP}/raw/{name}-{g}.npy', shoot(f'{name}-{g}', None, [g]).astype(np.float16))
