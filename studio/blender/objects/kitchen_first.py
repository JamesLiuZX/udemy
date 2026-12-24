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


@prop('plate', 'top', R=190, pad=.7)
def plate_():
    """A white dinner plate, 21 cm across, with one ink-blue line near the rim. The big numbers of the film are served on it."""
    W, B = mat('#FCFBF7', 'gloss'), mat('#1E3C8C', 'gloss'); prof = [(0, .05), (1.55, .05), (1.72, .02), (1.80, .08), (2.05, .20), (2.88, .36), (2.93, .40), (2.90, .45), (2.80, .45), (2.02, .29), (1.86, .20), (1.72, .145), (0, .13)]
    return [lathe(prof, W, [0, .02, .03, .05, .10, .04, .02, .02, .04, .10, .08, .10, 0], seg=160), lathe([(2.665, .4235), (2.70, .4290), (2.70, .4350), (2.665, .4295)], B, seg=160)]
