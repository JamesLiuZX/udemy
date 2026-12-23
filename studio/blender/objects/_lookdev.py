"""Material and light test group: not part of the library."""
from kit import *

def _lookdev():
    box(1.1, 1.1, 1.1, (-1.2, .3, 0), .12, mat('red', 'plaster'))
    ball(.6, (.15, .55, .6), mat('cobalt', 'soft'))
    for i in range(4): cyl(.42, .11, (-.1 + .02 * i, -.75 + .02 * (i % 2), .112 * i), mat('brass'), .025)
    lathe([(0, 0), (.42, 0), (.42, .15), (.33, .22), (.30, 1.6), (.40, 1.68), (.40, 1.85), (0, 1.85)], mat('white', 'plaster'), .03, (1.35, .35, 0))
    box(.7, .5, .35, (1.25, -.75, 0), .06, mat('ink', 'soft'), rot=(0, 0, 12))
    sheet(.9, 1.2, lambda x, y: (x, y, .10 * x * x + .05 * (y + .6)), m=mat('white', 'paper'), at=(-1.1, -1.05, .02), rot=(0, 0, 20))
    ball(.2, (.62, -1.0, .2), mat('green', 'gloss')); ball(.17, (.2, -1.35, .17), mat('steel'))
REG['lookdev'] = dict(fn=_lookdev, tags=['test'])

def _peg(c, at, s=1):
    lathe([(0, 0), (.36, 0), (.40, .10), (.36, .55), (.27, .95), (.17, 1.10), (.12, 1.16), (0, 1.16)], mat(c, 'soft'), [0, .05, .3, .3, .3, .1, .05, 0], at); ball(.27, (at[0], at[1], at[2] + 1.36), mat(c, 'soft'))

def _people():
    _peg('white', (-.9, .2, 0)); _peg('red', (0, 0, 0)); _peg('cobalt', (.9, .2, 0)); _peg('green', (.45, -.75, 0)); _peg('sand', (-.45, -.75, 0)); _peg('ink', (1.4, -.6, 0)); _peg('sky', (-1.4, -.6, 0))
REG['people'] = dict(fn=_people, tags=['test'])
