"""The noises of five worlds: a printed form, a photograph album, a house of card, a quilt and a field guide.

sfx.py loads this file by itself, so build, check and add recordings there. Everything said at its top holds here too: what t means,
how loud, no network. These sounds stand under a voice, so they are close, dry and small: a viewer believes in the thing and
does not notice the sound.
"""
from scipy.ndimage import median_filter

from sfx import *

# CC0 1.0 by the clip list that comes with FSD50K (metadata/*_clips_info_FSD50K.json), read on 26 December 2026.
# Their own pages, https://freesound.org/s/<id>/, are still to be looked at by a person: the site asks AI robots to stay away.
WORLDS = {
    9923: ("Heigh-hoo", "steam_locomotive_distant.aif"),
    32912: ("ToddBradley", "glass being put down.wav"),
    59878: ("vibe_crc", "paper_crumpling.wav"),
    72674: ("j1987", "sewing_machine.wav"),
    75540: ("ra_gun", "swish Bamboo pole w insect net 08.wav"),
    75542: ("ra_gun", "swish Bamboo pole w insect net 10.wav"),
    75544: ("ra_gun", "swish Bamboo pole w insect net 12.wav"),
    81265: ("ra_gun", "FX-metal cissor w_spring-090720.wav"),
    83704: ("GallerShades", "vibrating phone on table.wav"),
    99630: ("tec studios", "foghorn.wav"),
    100400: ("vnss", "_boat_ prow_contact_small.wav"),
    112579: ("Dredile", "Old Heavy Parchment.wav"),
    118080: ("ipears1", "phonevibrate.wav"),
    118985: ("ragamuffin", "male-foot-walk-marble-stereo.aif"),
    119077: ("domrodrig", "Door opening; unlocking_1-2.aif"),
    125343: ("adeluc4", "wood stove latch.wav"),
    133048: ("temawas", "sewing machine.wav"),
    136544: ("jmdh", "DoorKnockerVarious.wav"),
    142332: ("fryzu82", "drawer open.wav"),
    151792: ("JamesMontour", "Focal TLR 35mm Camera - 1/15sec Shutter (WAV)"),
    151800: ("JamesMontour", "Polaroid Spirit 600 \"Shutter\" (WAV)"),
    151906: ("carroll27", "Drawer opened.aif"),
    157311: ("burkay", "Zum_Muckenkogel-crickets,birds.wav"),
    173081: ("deameon1427", "pen-signature.wav"),
    181160: ("l4red0", "opening_door_using_keys.wav"),
    184738: ("NickMorris", "CoinDrop1.wav"),
    191436: ("muse384", "Till Open and Close"),
    204605: ("pikachu09", "Finger Tap"),
    215473: ("JoeNovice", "CardboardBoxes_03.wav"),
    215476: ("JoeNovice", "CardboardBoxes_05.wav"),
    220959: ("Islabonita", "Cup_spoon_hotwater.wav"),
    223801: ("secretmojo", "Big Zipper"),
    244976: ("ani_music", "Wing Flap (Flag Flapping) 4a"),
    244977: ("ani_music", "Wing Flap (Flag Flapping) 3a"),
    244979: ("ani_music", "Wing Flap (Flag Flapping) 1a"),
    249931: ("hintringer", "pressing a light toggle switch"),
    261465: ("kd_jack", "Wooden Door opening and closing with key"),
    275617: ("Chernoby", "Marina Ambient.wav"),
    278985: ("cognito perceptu", "trapped fly.wav"),
    280205: ("memuse", "flapping cloth.wav"),
    318092: ("Vurca", "Seagull"),
    323626: ("Duasun", "Old clock tick-tock"),
    328398: ("bajko", "insect_bee_fly_buzz.wav"),
    332073: ("meisterleise", "Telephone Ring (old German W48)"),
    334214: ("Sethroph", "Cardboard Box with Tape"),
    334683: ("Yoyodaman234", "Metal Shed Door Close 1"),
    335498: ("newagesoup", "writing-short-10"),
    335504: ("newagesoup", "writing-short-18"),
    335519: ("newagesoup", "writing-short-9"),
    335754: ("j1987", "door_close.wav"),
    336499: ("Threlkeld", "paper-towel.WAV"),
    344433: ("Eipeiknip", "Wrapping Paper Rustle"),
    345053: ("azumarill", "epson receipt printer6"),
    345054: ("azumarill", "epson receipt printer5"),
    350755: ("aerror", "floatingpier.wav"),
    360510: ("chrillz3r", "Metal sound 3 (mutters and screws)"),
    364105: ("Rudmer_Rotteveel", "Wooden_Drawer_open_close_2 (of 2)"),
    364106: ("Rudmer_Rotteveel", "Wooden_Drawer_open_close_1 (of 2)"),
    364734: ("newagesoup", "handle-tear-cardboard-box.wav"),
    377046: ("13GPanska_Kovanda_Milan", "Putting glasses separately 2"),
    378272: ("13GPanska_Jirova_Tereza", "13. Cash-register.wav"),
    378286: ("13GPanska_Langerova_Lucie", "crumpling paper.wav"),
    379368: ("13FPanska_Sychra_Petr", "bus_air bleed.wav"),
    379372: ("13FPanska_Sychra_Petr", "bus_door_opening.wav"),
    379374: ("13FPanska_Sychra_Petr", "bus_door_closing.wav"),
    379379: ("13FPanska_Sychra_Petr", "bus_engine_running_inside.wav"),
    379383: ("13FPanska_Sychra_Petr", "bus_engine_running_outside.wav"),
    380941: ("mricken1", "wind in bushes edited.wav"),
    381954: ("bbrocer", "Flapping Foley"),
    386195: ("ldezem", "Leg vise - Slide"),
    386196: ("ldezem", "Leg vise - Clang"),
    389805: ("krnash", "Tearing Cotton Cloth.wav"),
    392153: ("vsipereck", "WritingPen.wav"),
    394625: ("Diego25", "Restaurant Bell.mp3"),
    395222: ("AGC66", "crickets2.wav"),
    399012: ("Anthousai", "wrench 01.wav"),
    406658: ("tlcolbe", "Tapping nails off table_slower.wav"),
    406661: ("tlcolbe", "Tapping nails off table_louder.wav"),
    406662: ("tlcolbe", "Tapping nails off table_more spread out.wav"),
    409093: ("hmilleo", "Werra.wav"),
    409094: ("hmilleo", "Olympus Trip 35.wav"),
    411846: ("SamuelGremaud", "WIND CROSSING REEDS - 2"),
    412820: ("blukotek", "sewing machine.wav"),
    424381: ("Maxyspb", "Scissors cut paper"),
    424740: ("Joaofmms", "Wind on grass"),
    425046: ("BEDEEN", "Ironer Steam"),
    426820: ("StarTowerStudio", "scissors_cut_1.wav"),
    426823: ("StarTowerStudio", "scissors_cut_4.wav"),
    426824: ("StarTowerStudio", "scissors_cut_3.wav"),
    426827: ("StarTowerStudio", "scissors_cut_7.wav"),
    431156: ("_Stregone_", "Rattling_chain_necklace_01.wav"),
    431535: ("AnnaFalzzzz", "ACRYLIC NAILS TAPPING-St.R.wav"),
    432422: ("WilliamJMeyer", "FOLEY_bottlecap_skidding_2.wav"),
}
CLIPS.update(WORLDS); QUALITY.update(dict.fromkeys(WORLDS, 0.3))


def hold(x, until, floor=-50, lead=0.0, up=-25):
    """A mono sound as it is until `until` seconds, then a fade to nothing by its end. lead: seconds of fade in."""
    n = len(x); y = x * fade(n, (0, 0), (until, 0), (n / SR, floor))
    return y * fade(n, (0, up), (lead, 0)) if lead else y


def air(turn, top):
    """The quiet of a room, one turn long: the recording behind amb-room, so that a bed never falls to digital nothing."""
    half = ring(low(twin(371244, 0.5, 8.0, turn / 2 + 1.2, lo=55), top), turn / 2); return np.concatenate([half, half])


def begin(x):
    """Seconds to where a rustle can first be heard: start() with a finer ear, for paper that crackles later on."""
    return start(np.sign(x) * np.abs(x) ** 0.6)


def even(x, ms=120, by=0.5):
    """Lift the soft strokes of a hand towards the loud ones: `by` 0 leaves it, 1 makes every moment the same."""
    e = level(x[:, None], ms); return x / (e / e.max() + 0.03) ** by


# ================================================================== 1. the form
def join(*parts, blend=0.012):
    """Pieces of one recording end to end, each melting into the next for a moment, so that no cut can be heard."""
    x = parts[0]; e = size(blend); q = np.linspace(0, 1, e)
    for y in parts[1:]: x = np.concatenate([x[:-e], x[-e:] * (1 - q) + y[:e] * q, y[e:]])
    return x


@sound("punch", "form", -26, 0.06, "a conductor's ticket punch bites through card; the bite lands at t, the jaws spring open a tenth of a second later", foley=True)
def _(r):
    for a, k, b, f, gap in ((0.180, 426820, 0.548, 1.0, 0.125), (2.046, 426824, 0.400, 0.94, 0.14), (4.174, 426823, 0.874, 1.06, 0.115), (6.028, 426827, 0.536, 0.9, 0.15)):
        jaw, card = speed(cut(81265, a - 0.02, a + 0.1, lo=160), f), cut(k, b - 0.05, b + 0.06, lo=300, hi=6500)
        back = speed(cut(81265, a - 0.02, a + 0.05, lo=900), 1.3 * f)
        x = mix((land(0.05, (unit(jaw), -2), (unit(card), 0)), 0, 0), (unit(back), 0.05 + gap - peak(back), -10))
        yield place(low(x, 7500), wet=-16), 0.05


@sound("chad", "form", -41, 0.04, "the dots of card out of the punch fall on paper, a few tiny specks; t is the first one", foley=True)
def _(r):
    dry = cut(378286, 0.2, 1.76, lo=1400, quiet=(0.04, 0.27))
    dots = [dry[size(a - 0.204): size(a - 0.188)] for a in (0.444, 0.566, 0.670, 1.140, 1.199, 1.289, 1.580, 1.700)]
    for n in (6, 4, 7):
        t, parts = 0.0, []
        for k, i in enumerate(r.permutation(len(dots))[:n]):
            x = speed(dots[i], r.uniform(1.0, 1.5)); x = x * fade(len(x), (0, -20), (0.002, 0), (0.005, 0), (len(x) / SR, -40))
            parts.append((unit(x), t, -1.2 * k + r.uniform(-3, 1), r.uniform(-0.35, 0.35))); t += r.uniform(0.025, 0.085)
        yield place(low(mix(*parts), 7500), wet=-18), 0.004


@sound("pen-click", "form", -33, 0.05, "a ballpoint is clicked; the louder half lands at t, the softer one a tenth of a second before it", foley=True)
def _(r):
    for a, b, f, gap in ((0.200, 0.402, 1.0, 0.115), (0.640, 0.792, 0.95, 0.1), (1.680, 1.846, 1.05, 0.13), (4.752, 4.944, 0.91, 0.11)):
        down, up = (speed(cut(392153, t - 0.01, t + 0.07, lo=300), f) for t in (a, b))
        yield place(low(mix((unit(down), 0, -5), (unit(up), gap, 0)), 6800, 3), wet=-16), gap + peak(up)


@sound("biro", "form", -32, 0.05, "a ballpoint writes a word or two on a pad; t is the first stroke", foley=True)
def _(r):
    for a, b in ((5.52, 6.80), (20.52, 21.68), (22.74, 23.80), (7.46, 8.26)):
        x = high(cut(392153, a, b, lo=320, hi=6500, quiet=(2.94, 3.19)), 460, 4); x = hold(tame(even(x, by=0.35), 5), (b - a) - 0.08, lead=0.02)
        yield place(x, wet=-17), start(x)


@sound("staple", "form", -26, 0.07, "a desk stapler: the arm goes down, and the staple is through the paper at t", foley=True)
def _(r):
    desk = unit(cut(320456, 0.05, 0.45, lo=70, hi=1500)); desk = hold(desk, peak(desk) + 0.03)[: size(peak(desk) + 0.14)]
    for k, a, b, f in ((335754, 0.0, 0.3, 1.15), (125343, 4.74, 5.06, 1.1), (335754, 0.0, 0.3, 1.3)):
        x = unit(speed(cut(k, a, b, lo=150), f)); at = peak(x)
        yield place(low(mix((hold(x, 0.14), 0, 0), (desk * fade(len(desk), (0, 0), (len(desk) / SR - 0.08, 0), (len(desk) / SR, -40)), max(0, at - peak(desk)), -9)), 7500), wet=-15), at


@sound("perforation", "form", -28, 0.06, "a strip is torn off along its holes, tooth by tooth; t is when it starts, it takes a good half second", foley=True)
def _(r):
    whole = cut(336499, 9.915, 10.93, lo=220, hi=8500); a, b = whole[: size(0.315)], whole[size(0.315):]
    for x in (whole, speed(np.concatenate([b[: size(0.60)], a]), 1.12), speed(whole, 1.3)):
        x = hold(x, len(x) / SR - 0.05); yield place(tame(x, 6), wet=-16), start(x)


@sound("carbon", "form", -31, 0.06, "a sheet of carbon paper is lifted off, thin and waxy; t is when it starts to lift", foley=True)
def _(r):
    for k, a, b, f in ((344433, 17.26, 17.98, 0.95), (59878, 3.42, 4.00, 0.92), (344433, 12.55, 13.25, 1.0)):
        x = speed(cut(k, a, b, lo=300, hi=8000), f); n = len(x) / SR; x = hold(tame(x, 7), n - 0.3, lead=0.12); yield place(x, wet=-16), begin(x)


@sound("bus-bell", "form", -27, 0.16, "one pull of the cord, and the bell of an old bus rings once, on G; t is the stroke", foley=True)
def _(r):
    ring_ = lambda *spans: speed(join(*(cut(394625, a, b, lo=300) for a, b in spans), blend=0.05), 0.7273)     # its three partials come to G, C and B: it sits on the music of the bus film
    for spans, a in ((((0.404, 2.5),), 4.80), (((0.140, 0.395), (0.655, 2.5)), 4.93)):
        ding = ring_(*spans)[: size(2.5)]; ding = hold(ding, 0.4); clack = cut(125343, a - 0.01, a + 0.05, lo=300, hi=3500)
        yield place(low(mix((unit(clack), 0, -17), (unit(ding), 0.07, 0)), 7000), "room", -16), 0.07 + peak(ding[: size(0.05)])


@sound("bus-door", "form", -27, 0.1, "a folding bus door and its compressed air, opening or closing; t is when the air starts, the leaves come to rest a second later", foley=True)
def _(r):
    air = cut(379368, 0.04, 0.37, lo=500, hi=8000)
    for k, (a, b), (c, d), q, f, at in ((379372, (0.03, 0.52), (1.16, 2.0), (1.12, 1.37), 1.15, 0.2), (379374, (0.1, 0.46), (0.86, 1.9), (0.49, 0.74), 1.1, 0.14)):
        door = speed(join(cut(k, a, b, lo=190, quiet=q), cut(k, c, d, lo=190, quiet=q), blend=0.05), f); door = hold(door, len(door) / SR - 0.15)
        yield place(low(mix((unit(air), 0, -6), (unit(tame(door, 7)), at, 0)), 7000), "room", -17), 0.03


@sound("amb-bus", "loop", -38, 0, "an old bus stands with its engine running, seen from the pavement", foley=True)
def _(r):
    q = 6.964 / 0.999; near = ring(speed(cut(379383, 0.05, 8.1, lo=90, hi=5000), 0.999), q); near = np.concatenate([near, near])
    far = ring(low(cut(379379, 0.3, 15.4, lo=70), 1800), 2 * q); n = min(len(near), len(far))
    x = near[:n] / near.std(); y = far[:n] / far.std(); yield np.stack([y + 0.8 * x, y + 0.8 * np.roll(x, size(q * 0.5))], 1), 2 * q


@sound("photo-booth", "form", -28, 0.08, "the machine of a photograph booth whirrs for two seconds, and the strip drops into the slot at t", foley=True)
def _(r):
    for spans, f, fall in ((((0.62, 2.66),), 0.9, 2.02), (((0.62, 1.30), (1.62, 2.66)), 0.86, 5.44)):
        whirr = speed(join(*(cut(151800, a, b, lo=140, quiet=(0.09, 0.34)) for a, b in spans), blend=0.06), f); n = len(whirr) / SR
        strip, slot = speed(cut(319154, fall, fall + 0.32, lo=250, hi=6000), 0.85), speed(cut(220959, 8.88, 9.0, lo=300, hi=5000), 0.8)
        x = mix((unit(tame(whirr, 6)), 0, -4), (land(0.1, (unit(strip), 0), (unit(slot), -6)), n - 0.02, 0), (unit(slot), n + 0.14, -13))
        yield place(low(x, 7000), "room", -18), n + 0.08


# ================================================================== 2. the album
@sound("photo-corner", "album", -33, 0.05, "a corner of a photograph slips under its paper corner and is pressed down; the press is at t", foley=True)
def _(r):
    for (a, b), tap, f in (((1.65, 1.77), 0.586, 1.0), ((3.82, 3.93), 1.920, 1.08), ((7.22, 7.34), 5.492, 0.94)):
        slip, press = speed(cut(112579, a, b, lo=900, hi=7000), f), speed(cut(204605, tap - 0.012, tap + 0.1, lo=170, hi=2600), f)
        yield place(mix((unit(hold(slip, 0.05, lead=0.01)), 0, -9), (unit(press), 0.1, 0)), wet=-15), 0.1 + peak(press)


@sound("album-page", "album", -28.5, 0.09, "a heavy old page is turned over and comes to lie; t is when it lifts, it takes three quarters of a second", foley=True)
def _(r):
    lie = unit(cut(215473, 4.60, 4.95, lo=60, hi=900))
    for (a, b), f, at in (((1.20, 2.10), 0.9, 0.84), ((9.44, 10.22), 0.88, 0.78), ((3.36, 4.16), 0.86, 0.80)):
        x = speed(cut(112579, a, b, lo=100, hi=8500), f); n = len(x) / SR; x = hold(x, n - 0.2, lead=0.03)
        yield place(mix((unit(x), 0, 0), (lie, at, -15)), wet=-14), begin(x)


@sound("tissue", "album", -35, 0.06, "the thin leaf between two pages is laid over or lifted; t is when it starts", foley=True)
def _(r):
    for k, a, b in ((378286, 0.20, 1.10), (59878, 4.06, 4.85), (378286, 4.20, 5.02)):
        x = cut(k, a, b, lo=300, hi=8000); n = len(x) / SR; x = hold(tame(x, 6), n - 0.35, lead=0.1); yield place(x, wet=-15), begin(x)


@sound("chalk-pencil", "album", -32, 0.05, "a white pencil writes one word on black paper; t is the first stroke", foley=True)
def _(r):
    for k, a, b, f in ((335498, 0.06, 1.2, 0.95), (335519, 0.08, 1.56, 1.1), (335504, 0.34, 1.44, 0.98)):
        x = speed(high(cut(k, a, b, lo=450, hi=5200), 450, 4), f); x = hold(even(x, by=0.3), len(x) / SR - 0.08, lead=0.015); yield place(x, wet=-16), start(x)


@sound("shutter-old", "album", -28, 0.09, "an old camera with a leaf shutter: a light clack and its little clockwork; t is the clack", foley=True)
def _(r):
    for k, a, b in ((151792, 0.365, 0.66), (409093, 2.77, 3.0), (409094, 3.055, 3.22)):
        x = low(speed(cut(k, a, b, lo=200, hi=7000), 0.93), 6000); yield place(hold(x, len(x) / SR - 0.06), wet=-14), peak(x)


@sound("amb-prairie", "loop", -41, 0, "wind in long grass on an open plain", foley=True)
def _(r):
    q, P = 10.5, 21.0
    one, two = (ring(tame(even(cut(k, a, a + q + 1.0, lo=170, hi=7000), 500, 0.6), 4), q) for k, a in ((380941, 7.3), (424740, 0.9)))
    one, two = one / one.std(), two / two.std(); n = min(len(one), len(two)); one, two = one[:n], two[:n]
    base = np.stack([one + 0.7 * np.roll(two, size(4.0)), 0.7 * one + np.roll(two, size(1.5))], 1); base = np.concatenate([base, base]); n = len(base); t = sec(n)
    gust = amp(2.5 * np.sin(2 * np.pi * t / P) + 1.5 * np.sin(2 * np.pi * 3 * t / P + 1))[:, None]; grass = ring(tame(cut(411846, 2.3, 2.3 + 7.0 + 0.8, lo=900, hi=8000), 4), 7.0, 0.8); grass = np.tile(grass, 4)[:n]
    x = mix((base / base.std() * gust, 0, 0), (np.stack([grass, np.roll(grass, size(3.0))], 1) / grass.std() * gust, 0, -13))
    yield wrap(x, P), P                              # no bird: the free recording was of a European skylark, and this plain is in Wyoming


@sound("train-far", "album", -33, 0.12, "a steam whistle a long way off across a plain: it swells, and its echo dies away five seconds later; t is when it starts to be heard", foley=True)
def _(r):
    call = lambda a, b: cut(9923, a, b, lo=90, hi=9000); long = call(20.0, 24.2); long = long * fade(len(long), (0, -34), (0.35, -7), (0.8, 0))
    for x in (call(17.9, 24.2), join(call(18.05, 18.95), call(22.55, 23.6), long, blend=0.08)):                # one call as it was, and a short one before a long one
        n = len(x) / SR; x = x * fade(len(x), (0, -40), (0.4, 0), (n - 0.6, 0), (n, -45)); yield place(x, wet=-24), start(x)


@sound("phone-buzz", "album", -28, 0.06, "a mobile telephone of today buzzes twice on a wooden table; t is when it starts", foley=True)
def _(r):
    x = cut(83704, 0.37, 0.93, lo=110, quiet=(0.0, 0.25)); x += 1.2 * high(x, 500); y = hold(x, 0.42)
    yield place(low(mix((unit(y), 0, 0), (unit(y), 0.62, -0.5)), 7000), wet=-15), 0.03
    y = cut(118080, 0.74, 1.18, lo=110, quiet=(0.27, 0.52)); y = y + 0.8 * high(y, 400); y = hold(y, 0.34, lead=0.02)
    yield place(low(mix((unit(y), 0, 0), (unit(y), 0.6, -0.5)), 7000), wet=-15), 0.03


# ================================================================== 3. the paper house
@sound("paper-door", "house", -31, 0.08, "a small door of card opens on its fold; t is when it starts, it takes half a second", foley=True)
def _(r):
    for k, a, b, f in ((364734, 1.12, 1.92, 1.2), (334214, 1.98, 2.56, 1.0), (364734, 0.78, 1.42, 1.1)):
        x = speed(cut(k, a, b, lo=260, hi=6500), f); n = len(x) / SR; x = hold(tame(x, 5), n - 0.2, lead=0.03)
        stop = cut(215476, 5.50, 5.72, lo=120, hi=1800); yield place(mix((unit(x), 0, 0), (unit(stop), n - 0.12, -10)), "room", -17), begin(x)


@sound("key-turn", "house", -30, 0.1, "a small key turns in a small lock: two pins, then the click of the turn at t", foley=True)
def _(r):
    pins = [cut(142332, a - 0.006, a + 0.03, lo=700, hi=9000) for a in (0.135, 0.295, 0.338)]
    for k, a, b, f, lone in ((261465, 1.36, 1.80, 1.2, False), (181160, 4.19, 4.66, 1.2, False), (119077, 0.34, 0.60, 1.25, True)):
        x = speed(cut(k, a, b, lo=320, hi=8000), f); at = peak(x); x = hold(x, at + 0.07, lead=0.01)
        if lone: x = mix((unit(pins[0]), 0, -9), (unit(pins[2]), 0.075, -11), (unit(x), 0.06, 0)); at += 0.06
        else: x = mix((unit(x), 0, 0))
        yield place(x, "room", -17), at


@sound("lamp", "house", -29, 0.1, "a lamp with a pull chain goes on or off: the click is at t, the chain swings on for a moment", foley=True)
def _(r):
    for click, f, pull, swing_ in ((0.714, 0.95, 0.412, 0.612), (1.070, 0.95, 1.314, 0.946), (0.714, 0.87, 3.306, 1.545), (1.070, 1.03, 4.672, 3.685)):
        x = speed(cut(249931, click - 0.012, click + 0.08, lo=250), f)
        chain, tail_ = speed(cut(431156, pull, pull + 0.1, lo=1800, hi=8500), 0.9), speed(cut(431156, swing_, swing_ + 0.2, lo=1800, hi=8500), 0.9)
        yield place(low(mix((unit(chain), 0, -11), (unit(x), 0.09, 0), (unit(tail_), 0.21, -15), (unit(chain), 0.42, -21)), 7500), "room", -17), 0.09 + peak(x)


@sound("letterbox", "house", -28, 0.1, "a letter comes through the flap (the clap is at t) and falls on the mat half a second later", foley=True)
def _(r):
    for clap, f, fall in ((4.30, 1.15, 5.44), (6.84, 1.25, 3.66)):
        flap = speed(cut(136544, clap, clap + 0.3, lo=220, hi=6000), f); flap = hold(flap, 0.08)
        letter = speed(cut(319154, fall, fall + 0.32, lo=170, hi=3500), 0.9); mat = cut(344149, 0.06, 0.34, lo=60, hi=700)
        yield place(mix((unit(flap), 0, 0), (land(0.1, (unit(letter), 0), (unit(mat), -7)), 0.40, -6)), "room", -16), peak(flap)


@sound("till", "house", -27, 0.12, "an old cash drawer springs open: the catch at t, the drawer runs out and stops with its coins", foley=True)
def _(r):
    for k, a, b, f in ((191436, 13.47, 14.62, 1.25), (378272, 0.71, 1.45, 1.0)):
        x = speed(cut(k, a, b, lo=130, hi=7500, quiet=(12.3, 12.9) if k == 191436 else (2.8, 3.05)), f); x = hold(x, len(x) / SR - 0.2)
        yield place(warm(x, 1.5), "room", -16), start(x)


@sound("phone-old", "house", -27, 0.12, "an old telephone with a bell rings once, the British double ring, brr-brr; t is when it starts, it takes a second", foley=True)
def _(r):
    x = cut(332073, 0.02, 2.6, lo=260, hi=7500); e = size(0.03); q = np.linspace(0, 1, e)
    def burst_(long, share=0.5):                      # the beginning of the ring and its end, joined where the clapper is busy
        i, j = size(long * share), size(1.0 - long * (1 - share)); y = np.concatenate([x[: i], x[j:]]); y[i - e: i] = x[i - e: i] * (1 - q) + x[j - e: j] * q; return y
    for one, two in ((0.5, 0.5), (0.72, 0.3)):
        a, b = burst_(0.40, one), burst_(0.42, two); b = b * fade(len(b), (0, 0), (0.6, -2), (len(b) / SR, -45)); a = a[: size(1.2)] * fade(size(1.2), (0, 0), (0.55, -2), (1.2, -45))
        yield place(low(mix((a, 0, 0), (b, 0.6, 0)), 6500), "room", -17), 0.015


@sound("steps-paper", "house", -36, 0.07, "four small steps of a figure of card on card, light and hollow; t is the first step, one every 0.2 s", foley=True)
def _(r):
    hits, ticks = (7.030, 4.488, 0.925, 5.042, 4.826), (0.40, 2.02, 3.66, 5.44, 7.42); shuffle = cut(344433, 17.26, 18.0, lo=700, hi=5000)
    for k in range(3):
        parts = []
        for i in range(4):
            a, b = hits[(i + 2 * k) % 5], ticks[(i + k) % 5]; box = low(speed(cut(215476, a - 0.02, a + 0.12, lo=180, hi=4000), r.uniform(1.5, 1.75)), 3500)
            card = speed(cut(319154, b + 0.1, b + 0.2, lo=900, hi=6000), r.uniform(1.0, 1.2)); c = r.uniform(0.15, 0.6); scuff = shuffle[size(c): size(c + 0.075)] * np.hanning(size(c + 0.075) - size(c))
            step = land(0.06, (unit(hold(box, 0.045)), 0), (unit(card), -9)); parts += [(mix((step, 0, 0), (unit(scuff), 0.0, -13)), 0.2 * i + (r.uniform(-0.008, 0.008) if i else 0), (-1.5, 0)[i % 2] + r.uniform(-1, 1), (-0.12, 0.12)[i % 2])]
        yield place(mix(*parts), wet=-15), 0.06


@sound("bolt", "house", -25, 0.14, "a heavy bolt slides across and is pushed home at t", foley=True)
def _(r):
    for f, a in ((0.85, 0.80), (0.92, 3.45)):
        slide, home = speed(cut(386195, 0.03, 0.36, lo=160, hi=6000), f), speed(cut(386196, 0.17, 0.42, lo=140, hi=6500), f * 0.85)
        body = speed(cut(334683, a, a + 0.5, lo=70, hi=2200), 1.1); s = len(slide) / SR
        yield place(low(warm(mix((unit(slide), 0, -9), (land(0.02, (unit(home), 0), (unit(hold(body, 0.1)), -5)), s, 0)), 1.5), 6500), "room", -14), s + 0.02


@sound("hoist", "house", -33, 0.08, "a small hand crane lifts something, click by click; t is the first click, it takes 1.3 seconds", foley=True)
def _(r):
    for a, b, f in ((0.0, 1.32, 1.0), (2.53, 3.50, 0.78)):
        x = speed(cut(399012, a, b, lo=300, hi=6500), f); yield place(low(x, 5200), wet=-13), 0.02


@sound("gull", "house", -37, 0.12, "one gull, far off over the water; t is its first call", foley=True)
def _(r):
    for a, b in ((3.36, 4.62), (11.95, 13.25)):
        x = cut(318092, a, b, lo=700, hi=3200, quiet=(13.3, 13.7)); n = len(x) / SR; x = hold(x, n - 0.2, lead=0.04); yield place(x, "hall", -5, -2), start(x)


@sound("amb-harbour", "loop", -40, 0, "a small harbour at night: water at the wall, a rope that works, and once a round a foghorn far out", foley=True)
def _(r):
    q, P = 12.0, 36.0
    far = ring(low(cut(275617, 7.0, 7.0 + q + 1.0, lo=160), 2200), q); far = np.tile(far / far.std(), 3); far = np.stack([far, np.roll(far, size(5.0))], 1)
    lap = cut(350755, 0.1, 7.35, lo=120, hi=4000, quiet=(8.99, 9.24)); lap = tame(lap, 6) * fade(len(lap), (0, -40), (0.5, 0), (6.7, 0), (7.25, -40)); late = speed(lap, 0.88)
    x = mix((far, 0, -9), (lap / lap.std(), 0.6, 0, -0.35), (late / late.std(), 7.3, -1, 0.3), (lap / lap.std(), 15.0, -2, 0.2), (late / late.std(), 21.7, 0, -0.25), (lap / lap.std(), 29.2, -1, 0.35))
    for a, b, at, lev, pan in ((4.0, 5.1, 5.2, -7, 0.5), (18.2, 19.2, 18.9, -9, 0.45), (7.9, 9.7, 31.0, -8, 0.5)):
        rope = low(speed(cut(100400, a, b, lo=250, hi=3500), 0.85), 2600); rope = rope / rope.std() * fade(len(rope), (0, -30), (0.25, 0), (len(rope) / SR - 0.35, 0), (len(rope) / SR, -40)); x = mix((x, 0, 0), (place(rope, "desk", -8), at, lev, pan))
    horn = speed(cut(99630, 0.05, 7.6, lo=80, hi=520), 0.94); horn = horn * fade(len(horn), (0, -30), (0.5, 0), (4.2, 0), (len(horn) / SR, -40)); x = mix((x, 0, 0), (place(horn / horn.std(), "hall", -2, -6), 11.5, -12, -0.3))
    yield wrap(x, P), P


# ================================================================== 4. the quilt
@sound("stitch", "quilt", -33, 0.05, "a needle goes through stretched cloth at t, and the thread follows it", foley=True)
def _(r):
    for a, b, f, lev in ((0.55, 1.36, 2.1, -5), (0.35, 1.20, 2.4, -7), (0.75, 1.38, 1.8, -6), (0.25, 1.10, 2.0, -8)):
        pierce = low(speed(cut(389805, 0.236, 0.262, lo=300, hi=5000), r.uniform(0.7, 0.85)), 3500); pierce = hold(pierce, 0.008)
        skin = speed(cut(381399, 12.53, 12.68, lo=140, hi=1500), 1.3 * r.uniform(0.9, 1.1))                       # a cork: the small drum that a stretched cloth is
        thread = speed(cut(223801, a, b, lo=900, hi=8000), f); n = len(thread) / SR; thread = thread * fade(len(thread), (0, -25), (n * 0.35, 0), (n * 0.7, -2), (n, -40))
        yield place(low(mix((land(0.02, (unit(pierce), 0), (unit(skin), -6)), 0, 0), (unit(thread), 0.06, lev)), 7000), wet=-17), 0.02


@sound("thread", "quilt", -34, 0.05, "a long thread is pulled through the cloth until it is tight; t is when it starts to run", foley=True)
def _(r):
    for a, b, f in ((0.22, 1.42, 1.3), (0.40, 1.42, 1.05)):
        x = speed(cut(223801, a, b, lo=800, hi=7500), f); n = len(x) / SR; x = even(x, 150, 0.4) * fade(len(x), (0, -40), (0.06, -16), (n * 0.3, -3), (n * 0.8, 0), (n - 0.03, -4), (n, -40))
        yield place(tame(x, 5), wet=-17), start(x)


def spin(x, *pts):
    """Tape speed that changes: (seconds of the new sound, ratio) points, so that a wheel gathers way or runs down."""
    at = np.cumsum(curve(size(pts[-1][0]), *pts)); return np.interp(at, np.arange(len(x)), x, right=0)


def machine(*spans, begin=0.3):
    """A sewing machine at work: stretches of one recording joined on a strike, and the whine of its motor taken out, so that needle
    and hook carry it, as they do in a machine with a treadle. begin: seconds until the wheel has gathered way."""
    x = plain(join(*(cut(72674, a, b, lo=170, hi=7500) for a, b in spans))); return spin(x, (0, 0.45), (begin, 1), (len(x) / SR + begin * 0.3, 1))


def plain(x, over=1.3, wide=15):
    """Take the hum of a motor out of a noise: in every short moment no frequency may stand out from its neighbours by more than `over`."""
    kw = dict(fs=SR, nperseg=2048, noverlap=1536); Z = stft(x, **kw)[2]; P = np.abs(Z) + 1e-12
    return istft(Z * np.minimum(1, over * median_filter(P, (wide, 1)) / P), **kw)[1][: len(x)]


@sound("sewing-run", "quilt", -30, 0.07, "an old sewing machine starts, runs for a second and a half and stops; t is the first stitch", foley=True)
def _(r):
    for spans, f in ((((13.10, 15.14),), 1.0), (((11.905, 12.835), (13.785, 15.14)), 1.07)):
        x = speed(machine(*spans), f); n = len(x) / SR; x = x * fade(len(x), (0, -12), (0.03, 0), (n - 0.55, -3), (n - 0.02, -22), (n, -45)); yield place(low(x, 6500), wet=-14), start(x)


@sound("sewing-one", "quilt", -32, 0.07, "one single slow stitch of the old machine, the wheel turned by hand: needle down at t, up a quarter of a second later", foley=True)
def _(r):
    turn = machine((14.10, 14.75), begin=0.01)
    for (k, a), (j, b), f, gap in (((412820, 5.800), (412820, 16.118), 1.0, 0.27), ((133048, 25.215), (133048, 25.12), 0.9, 0.24), ((412820, 8.640), (412820, 5.800), 1.12, 0.30)):
        down, up = speed(cut(k, a - 0.015, a + 0.12, lo=170, hi=6500), f), speed(cut(j, b - 0.015, b + 0.08, lo=220, hi=6500), f * 1.06)
        down, up = hold(down, 0.05, lead=0.004), hold(up, 0.03, lead=0.004); wheel = speed(turn, 0.9)[: size(gap + 0.16)]; wheel = wheel * fade(len(wheel), (0, -20), (0.05, 0), (gap, -3), (len(wheel) / SR, -40))
        yield place(low(mix((unit(down), 0.02, 0), (unit(up), 0.02 + gap, -6), (unit(wheel), 0.02, -15)), 6000), wet=-14), 0.02 + peak(down)


@sound("cloth-cut", "quilt", -30, 0.07, "heavy scissors go through cloth, one long bite; the blades meet at t", foley=True)
def _(r):
    for (a, b), f, (k, c) in (((0.035, 0.215), 0.56, (426827, 0.543)), ((2.28, 2.43), 0.47, (426820, 0.545)), ((1.72, 1.87), 0.5, (426827, 0.543))):
        bite = speed(cut(424381, a, b, lo=240, hi=11000), f); n = len(bite) / SR; bite = even(bite, 60, 0.5) * fade(len(bite), (0, -24), (0.05, -6), (n * 0.65, 0), (n - 0.04, -4), (n, -14))
        snick = speed(cut(k, c - 0.03, c + 0.07, lo=350, hi=7000), 0.9); at = peak(snick); snick = hold(snick, at + 0.02, lead=0.012)
        yield place(low(mix((unit(bite), 0, 0), (unit(snick), n - 0.015 - at, 0)), 6200), wet=-16), n - 0.015


@sound("cloth-flap", "quilt", -27, 0.1, "a quilt is shaken out once, heavy and soft; loudest at t", foley=True)
def _(r):
    for k, b, f, (c, d) in ((244976, 0.5, 0.85, (4.02, 4.60)), (244977, 0.5, 0.9, (7.32, 7.75)), (244979, 0.5, 0.95, (2.47, 2.95))):
        x = speed(cut(k, 0.0, b, lo=130, hi=5000), f); x = unit(hold(x, len(x) / SR - 0.2)); at = peak(x, 40)
        cloth = cut(280205, c, d, lo=320, hi=6500, quiet=(9.43, 9.68)); cloth = unit(tame(hold(cloth, d - c - 0.25, lead=0.02), 5))
        yield place(warm(mix((x, 0.1, 0), (cloth, max(0, 0.1 + at - peak(cloth, 40)), 0)), 1.4), wet=-15), 0.1 + at


@sound("button", "quilt", -34, 0.06, "a button is put down on wood and settles; t is when it touches", foley=True)
def _(r):
    for k, one, two, three in ((406658, 0.774, 0.692, 0.652), (406661, 1.326, 1.246, 1.190), (406662, 1.944, 1.857, 1.824)):
        a, b, c = (cut(k, t - 0.012, t + 0.06, lo=350, hi=7500) for t in (one, two, three))
        yield place(mix((unit(a), 0, 0), (unit(b), 0.055, -9), (unit(c), 0.095, -14), (unit(b), 0.122, -19)), wet=-16), peak(a)


@sound("pins", "quilt", -34, 0.06, "a few pins drop into a small tin; t is the first", foley=True)
def _(r):
    dry = cut(360510, 0.0, 3.0, lo=2000, hi=9500); at = [a for a in (0.166, 0.310, 0.532, 0.914, 1.290, 1.664, 2.088, 2.210, 2.330, 2.860)]
    tin = cut(184738, 0.968, 1.05, lo=700, hi=8000)
    for n in (5, 7, 4):
        t, parts = 0.0, []
        for k, i in enumerate(r.permutation(len(at))[:n]):
            pin = speed(dry[size(at[i] - 0.012): size(at[i] + 0.05)], r.uniform(1.5, 2.1)); pin = hold(pin, 0.01)
            parts += [(land(0.01, (unit(pin), 0), (unit(speed(tin, r.uniform(1.25, 1.5))), -8)), t, -1.3 * k + r.uniform(-3, 0), r.uniform(-0.2, 0.2))]; t += r.uniform(0.03, 0.11)
        yield place(low(mix(*parts), 8500), wet=-16), 0.01


@sound("iron", "quilt", -27, 0.09, "a heavy iron is put down on the board at t, and breathes out a little steam", foley=True)
def _(r):
    for a, f in ((3.30, 1.0), (7.10, 1.08)):
        clang, board = speed(cut(386196, 0.17, 0.42, lo=200, hi=3200), 0.7), speed(cut(344149, 0.06, 0.34, lo=55, hi=1200), 0.9)
        steam = speed(cut(425046, a, a + 0.9, lo=700, hi=7500), f); n = len(steam) / SR; steam = steam * fade(len(steam), (0, -24), (0.09, 0), (n * 0.35, -3), (n * 0.7, -14), (n, -48))
        yield place(low(mix((land(0.02, (unit(clang), 0), (unit(board), -1)), 0, 0), (unit(steam), 0.10, -7)), 7000), wet=-14), 0.02


@sound("amb-sewing", "loop", -41, 0, "a sewing machine at work in the next room: it runs, it waits, it runs", foley=True)
def _(r):
    P = 16.0; one, two = machine((8.12, 15.14)), machine((1.0, 3.3), (13.785, 15.14))
    tail = lambda x: x * fade(len(x), (0, -10), (0.05, 0), (len(x) / SR - 0.6, -2), (len(x) / SR, -40))
    x = place(low(low(mix((tail(one), 0.5, 0), (tail(two), 10.4, -1)), 900), 1600), "room", -3, -3)
    x = wrap(x, P); room = air(P, 1500)[: len(x)]; yield x + room / room.std() * x.std() * amp(-12), P


# ================================================================== 5. the field guide
@sound("wings", "guide", -35, 0.05, "the wings of a moth or a butterfly, close, for half a second; t is the first beat", foley=True)
def _(r):
    for a, b, f in ((5.42, 6.30, 1.55), (6.38, 7.25, 1.5), (4.82, 5.62, 1.45)):
        x = speed(cut(381954, a, b, lo=190, hi=6500, quiet=(8.55, 8.80)), f); x = high(x, 230); n = len(x) / SR
        x = hold(even(x, 60, 0.4), n - 0.12, lead=0.02); yield place(low(x, 7000), wet=-18), start(x)


@sound("buzz", "guide", -32, 0.07, "a fly passes and stops; loudest at t, silent a quarter of a second later", foley=True)
def _(r):
    for k, a, b, f, at, way in ((328398, 1.92, 2.56, 1.0, 0.33, 1), (278985, 14.60, 15.53, 1.0, 0.68, -1), (278985, 13.82, 14.46, 1.06, 0.42, 1)):
        x = speed(cut(k, a, b, lo=175, hi=6500), f); x = high(x, 175); n = len(x) / SR
        x = x * fade(len(x), (0, -32), (at * 0.55, -9), (at, 0), (n - 0.06, -5), (n, -45)); yield place(swing(np.stack([x, x], 1), (0, -0.6 * way), (at, 0), (n, 0.25 * way)), wet=-17), at


@sound("legs", "guide", -39, 0.04, "a beetle walks over paper on six hard feet; t is when it starts, it takes two thirds of a second", foley=True)
def _(r):
    dry = cut(431535, 0.0, 5.8, lo=1200, hi=7000); steps = (0.102, 0.190, 0.956, 1.052, 1.168, 1.290, 1.538, 2.350, 0.562, 0.796, 2.886)
    paper = cut(378286, 0.28, 1.36, lo=1200, hi=7000, quiet=(0.04, 0.27)); skin = [hold(speed(cut(204605, a - 0.004, a + 0.03, lo=300, hi=3000), 1.9), 0.006) for a in (0.586, 1.920, 5.492)]
    for n in (13, 11, 15):
        t, parts = 0.0, []
        for k in range(n):
            a = steps[r.integers(len(steps))]; tick = hold(speed(dry[size(a - 0.006): size(a + 0.02)], r.uniform(1.1, 1.6)), 0.004); g, pan = r.uniform(-7, 0), -0.35 + 0.7 * k / n
            parts += [(unit(tick), t, g, pan), (unit(skin[r.integers(3)]), t + 0.001, g - 3, pan)]; t += (0.03, 0.06)[k % 3 == 2] * r.uniform(0.75, 1.3)
        parts.append((unit(paper[: size(t)] * np.hanning(size(t)) ** 0.5), 0, -15))
        yield place(low(mix(*parts), 5500), wet=-18), 0.005


@sound("net", "guide", -30, 0.08, "an insect net goes through the air once; loudest at t", foley=True)
def _(r):
    for k, way in ((75540, 1), (75542, -1), (75544, 1)):
        x = cut(k, 0.02, 0.42 if k != 75540 else 0.42, lo=None); x = high(high(x, 420), 300); x = low(speed(x, 0.8), 7000); at = peak(x, 40); n = len(x) / SR
        x = x * fade(len(x), (0, -30), (at * 0.6, -4), (at, 0), (n, -45)); yield place(swing(np.stack([x, x], 1), (0, -0.5 * way), (n, 0.5 * way)), wet=-17), at


@sound("glass-over", "guide", -29, 0.08, "a drinking glass is put upside down over something on paper; the rim touches at t", foley=True)
def _(r):
    rub = cut(378286, 1.62, 1.76, lo=900, hi=5000, quiet=(0.04, 0.27)); ring_ = cut(198402, 0, 0.32, lo=700, hi=7000); ring_ = unit(ring_ * fade(len(ring_), (0, 0), (0.05, -8), (0.14, -28), (0.32, -60)))
    for k, a, b, f, q in ((32912, 1.935, 2.2, 1.0, (1.64, 1.89)), (32912, 4.835, 5.10, 0.94, (1.64, 1.89)), (377046, 1.43, 1.56, 0.86, None)):
        x = speed(cut(k, a, b, lo=190, hi=9000, quiet=q), f); x = hold(x, 0.07); at = peak(x)
        yield place(low(mix((unit(x), 0, 0), (speed(ring_, 0.96 * f), at, -8), (unit(rub), 0.09, -20)), 7500), wet=-15), at


@sound("drawer", "guide", -29, 0.09, "a flat wooden drawer for specimens is drawn out; t is when it starts to run, it takes a second", foley=True)
def _(r):
    for k, a, b, f in ((364106, 0.05, 1.0, 1.0), (151906, 0.40, 1.50, 1.05), (364105, 0.02, 0.98, 0.93)):
        x = speed(cut(k, a, b, lo=130, hi=6500), f); n = len(x) / SR; x = hold(tame(x, 4), n - 0.2, lead=0.03); yield place(x, wet=-14), begin(x)


@sound("nib", "guide", -32, 0.05, "a steel nib scratches one word on paper; t is the first stroke", foley=True)
def _(r):
    for k, a, b, f in ((173081, 0.40, 1.34, 1.0), (173081, 1.02, 2.12, 1.12), (173081, 0.44, 0.90, 0.8)):
        x = speed(cut(k, a, b, lo=700, hi=8000), f); x = hold(even(x, 90, 0.6), len(x) / SR - 0.06, lead=0.01); yield place(tame(x, 5), wet=-17), start(x)


@sound("loupe", "guide", -31, 0.08, "a brass magnifier is laid on a wooden table: the rim at t, then the handle", foley=True)
def _(r):
    for a, b, f in ((6.294, 6.40, 0.7), (8.896, 9.0, 0.75), (17.24, 17.36, 0.66)):
        rim, stem = speed(cut(432422, a, a + 0.25, lo=160, hi=7000), f), speed(cut(204605, 1.908, 2.0, lo=120, hi=2500), 0.9)
        x = mix((unit(hold(rim, 0.12)), 0, 0), (unit(stem), 0.0, -4), (unit(stem), 0.095, -7), (unit(speed(hold(rim, 0.05), 1.2)), 0.095, -14)); yield place(low(x, 5500), wet=-15), peak(rim)


@sound("amb-meadow", "loop", -42, 0, "a summer meadow at noon with crickets near and far, no wind", foley=True)
def _(r):
    P = 11.49035; a, b = (ring(cut(395222, s, s + P + 0.9, lo=900, hi=9000), P, 0.9) for s in (0.6, 0.9)); far = ring(cut(157311, 1.0, 1.0 + P + 1.0, lo=2500, hi=8000), P)
    n = min(len(a), len(b), len(far)); x = np.stack([a[:n] + 0.5 * b[:n], b[:n] + 0.5 * a[:n]], 1); x = x - 0.7 * low(x, 2200)
    yield mix((x / x.std(), 0, 0), (np.stack([far[:n], np.roll(far[:n], size(4.0))], 1) / far.std(), 0, -10)), P


@sound("amb-museum", "loop", -41, 0, "a quiet hall of a museum: a tall clock, and once a round a step far away", foley=True)
def _(r):
    P = 16.0; parts = []
    for k in range(16):
        a = (0.106, 0.522, 1.104, 1.520, 2.104, 2.520, 3.094, 3.524)[k % 8]; tick = cut(323626, a - 0.02, a + 0.3, lo=250, hi=5000, quiet=(1.79, 2.04))
        parts.append((unit(hold(tick, 0.12)), 0.48 + k, r.uniform(-1, 0) - (2 if k % 2 else 0)))
    clock = place(mix(*parts), "hall", -5, -3); step = cut(118985, 3.90, 4.3, lo=120, hi=1500, quiet=(0.44, 0.69)); step = place(hold(step, 0.15), "hall", 0, -12)
    x = wrap(mix((clock / np.abs(clock).max(), 0, 0), (step / np.abs(step).max(), 6.7, -9, 0.5), (step / np.abs(step).max(), 7.45, -11, 0.6)), P)
    room = air(P, 900)[: len(x)]; yield x + room / room.std() * x.std() * amp(-9), P


# ================================================================== the end of all five
@sound("printer", "all", -30, 0.07, "a small receipt printer types out a strip, line by line; t is when it starts, it takes a second and a half. The tear after it is paper-tear or perforation", foley=True)
def _(r):
    for k, a, b, q in ((345053, 2.70, 4.51, (4.58, 4.84)), (345054, 4.67, 6.24, (8.24, 8.44))):
        x = cut(k, a, b, lo=320, hi=7000, quiet=q); n = len(x) / SR; x = hold(tame(even(x, 80, 0.3), 5), n - 0.09, lead=0.015); yield place(low(x, 6000), wet=-16), start(x)
