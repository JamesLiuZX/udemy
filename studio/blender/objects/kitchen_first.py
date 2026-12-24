"""The first things on the kitchen table: an orange from above, a sugar lump, a pencil."""
from kit import *
from table import prop
import orange


@prop('orange-top', 'top', R=300, pad=1.25)
def orange_top():
    """An orange, seen from above, its green button up and a little to the right."""
    return move(flat(orange.turning(pins=False, line=False)), (0, 0, .97), (-34, 26, 0))


@prop('sugar', 'top', 'side', R=300)
def sugar(): return [box(.5, .5, .42, (0, 0, 0), .045, mat('#FBFAF6', 'plaster', 1.0, grain=.08))]


@prop('pencil-top', 'top', R=200, pad=.4)
def pencil():
    """Lies from its point (at the origin) up to the right."""
    r, L = .105, 4.6; hexa = [(r * math.cos(TAU * i / 6 + .52), r * math.sin(TAU * i / 6 + .52)) for i in range(6)]; body = slab(hexa, L - .62, .012, (0, 0, .5), mat('#1F56C8', 'gloss')); tip = lathe([(0, 0), (.022, .02), (.03, .12), (.105, .52), (0, .52)], mat('#E9CFA2', 'plaster')); lead = lathe([(0, 0), (.020, .02), (.031, .125), (0, .125)], mat('ink', 'soft')); band = cyl(.112, .20, (0, 0, L - .13), mat('steel')); rub = cyl(.104, .26, (0, 0, L + .06), mat('#F2A7A0', 'rubber'))
    return move(flat([body, tip, lead, band, rub]), (0, 0, r), (0, 90, 38))
