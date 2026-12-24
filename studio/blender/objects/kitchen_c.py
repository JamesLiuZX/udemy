"""The last few things on the kitchen table: half a potato (it holds the skewer), the three pins, a paper boat for one word of Swahili."""
from kit import *
from table import prop
import orange
import bpy


def half():
    """The potato of orange.py with its foot at the origin, and the outline of its cut face."""
    foot = orange.C - Vector((math.sin(rad(orange.LEAN)), 0, math.cos(rad(orange.LEAN)))) * orange.DOWN; o = orange.potato()[0]; V = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3) - np.array([foot.x + .06, 0, 0]); low = V[V[:, 2] < .07]
    a = np.arctan2(low[:, 1], low[:, 0]); r = np.hypot(low[:, 0], low[:, 1]); n = 120; k = ((a + math.pi) / TAU * n).astype(int) % n; R = np.array([r[k == i].max() if (k == i).any() else np.nan for i in range(n)]); R = np.where(np.isnan(R), np.nanmean(R), R)
    for _ in range(5): R = (np.roll(R, 1) + 2 * R + np.roll(R, -1)) / 4
    at = lambda q: [(q * R[i] * math.cos(-math.pi + TAU * (i + .5) / n), q * R[i] * math.sin(-math.pi + TAU * (i + .5) / n)) for i in range(n)]
    move([o], (-foot.x - .06, 0, 0)); return o, at, V[:, 2].max()


@prop('potato', 'top', R=300, pad=.8)
def potato():
    """Half a potato, just cut: the pale face looks up."""
    o, at, h = half(); face = slab(at(.965), .05, .018, (0, 0, -.035), mat('#FBF0C6', 'satin', 1.0, sss=.25)); ring = tube([(x, y, -.0365) for x, y in at(.80)], .010, mat('#EBD99A', 'soft'), closed=True, curve=False, res=3, caps=False)
    return move(flat([o, face, ring]), (0, 0, h), (180, 0, 24))


@prop('potato-down', 'top', R=300, pad=.8)
def potato_down():
    """The same half, standing on its cut face, seen from above: ready for the skewer."""
    o, _, _ = half(); return move([o], (0, 0, 0), (0, 0, 24))


def pin(colour, turn):
    """A pin with a round head, lying on the cloth. The head is at the origin, the same size as on the turning orange."""
    r = .088; needle = tube([(0, 0, r), (1.02, 0, .012)], .020, mat('steel'), curve=False, res=6, radii=[.020, .006]); return move(flat([ball(r, (0, 0, r), mat(colour, 'gloss'), 56), needle]), (0, 0, 0), (0, 0, turn))


@prop('pin-blue', 'top', R=620, pad=.28)
def pin_blue(): return pin('#1F56C8', -38)


@prop('pin-white', 'top', R=620, pad=.28)
def pin_white(): return pin('#F7F7F4', -52)


@prop('pin-red', 'top', R=620, pad=.28)
def pin_red(): return pin('#C8261E', -24)


def fold(top, m, low=0.0):
    """A folded piece of paper: a polygon whose corners have heights of their own, closed down to z = low."""
    n = len(top); return mesh([*top, *((x, y, low) for x, y, _ in top)], [tuple(range(n)), tuple(reversed(range(n, 2 * n))), *((i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n))], m, name='fold')


@prop('boat', 'top', R=300, pad=.6)
def boat():
    """A paper boat, folded flat, lying on its side: seen from above it is the drawing that every child makes."""
    a, b = mat('#2F66D2', 'paper'), mat('#2A5CC0', 'paper'); s = [fold([(-.80, -.10, .03), (0, -.10, .15), (0, 1.06, .13)], a), fold([(0, -.10, .15), (.80, -.10, .03), (0, 1.06, .13)], b)]
    s += [fold([(-1.62, .34, .06), (-.98, -.66, .05), (0, -.66, .20), (0, .10, .24)], a, .03), fold([(0, .10, .24), (0, -.66, .20), (.98, -.66, .05), (1.62, .34, .06)], b, .03)]
    return move(flat(s), (0, 0, 0), (0, 0, 7))
