#!/usr/bin/env python3
"""Build the sound-effects library that mix.py plays under an episode.

    python studio/audio/sfx.py                  build every sound
    python studio/audio/sfx.py whoosh boom      build only these
    python studio/audio/sfx.py --check          measure the files on disk against the rules at the end of this file; names after it: only these
    python studio/audio/sfx.py --add DIR        a new sound: download its recordings into DIR, cut and build what index.json does not have yet,
                                                and touch nothing that is there (names after it: only these)
    python studio/audio/sfx.py --fetch DIR      download the original recordings into DIR and cut sfx/src again

Run it with the Python that has numpy, scipy, soundfile and pyloudnorm. The same code always gives the same audio.

Output: sfx/<name>-<n>.flac (short) or .ogg (long), and sfx/index.json, which tells the mixer the level of each sound,
its reverb send, and `peak`: how many seconds into the file the moment t of s.sfx(name, t) is. What t means:

    a strike (click, stamp, thump, coin, china)     lands at t; a signal of several notes plays its first at t
    a run (slide, count, scroll, pencil, page)      starts at t, like the movement it belongs to
    a pass (whoosh, swipe, send, towel)             is loudest at t
    a climb (riser, reverse, swell)                 ends at t

Loops carry `loop`: play one again every `loop` seconds and the copies cross-fade into one steady bed.

Foley (keys, paper, coins, doors) starts from real recordings and everything designed (whooshes, booms, pops, tones)
is synthesised here. All recordings are CC0 1.0, one row each in CLIPS. sfx/src holds only the seconds that are used, so
a normal build needs no network. --add is for a new sound, --fetch for changing an old recording: it cuts all of them again.
The noises that belong to the world of one film (a ticket punch, a needle, a hoist) stand in sfx_worlds.py, in the same style.
Pitched sounds use the notes C D E G A alone: they belong to D dorian and to D minor, so they sit on any bed.

Nobody mixes this by ear, so levels are set by meter. `level` is how loud the loudest 200 ms of a sound is in the
finished mix, in LUFS, beside a voice at -17.
"""
from __future__ import annotations

import argparse, json, os, re, sys, urllib.error, urllib.request, zlib
from functools import lru_cache
from math import gcd
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.interpolate import PchipInterpolator
from scipy.signal import butter, istft, oaconvolve, resample_poly, sosfilt, sosfiltfilt, stft

SR = 48000
OUT = Path(__file__).resolve().parent / "sfx"
SRC = OUT / "src"
SONIC_PI = Path("/usr/share/sonic-pi/samples")         # only read by --fetch
PRE = 0.008                                          # silence and fade before the earliest hit of a sound

# Every clip is CC0 1.0: checked on its own page, https://freesound.org/s/<id>/, on 23 December 2026.
CLIPS = {
    52161: ("wogelife", "unlockopenclose_1-2.aif"),
    93110: ("Tgruber", "city_street_distant_siren.wav"),
    128178: ("FunnyMan374", "Unlock and Lock the Front door.wav"),
    149268: ("organicmanpl", "ding 3.wav"),
    149270: ("organicmanpl", "ding 1.wav"),
    173941: ("JohnsonBrandEditing", "wood hammer, gavel, knock, pound, jury, court.mp3"),
    181189: ("Raventhornn", "coin flip.wav"),
    181773: ("keweldog", "tearing paper4.wav"),
    184372: ("clairinski", "Coin Spill"),
    198402: ("ani_music", "ANI - Pint Glass - Hard"),
    211246: ("Tomoyo Ichijouji", "PageRustle"),
    213982: ("FenrirFangs", "coin clatter 8.wav"),
    213985: ("FenrirFangs", "coin clatter 5.wav"),
    235661: ("Coonick", "Unlocking Door.mp3"),
    237937: ("jankooiker", "Knock on door"),
    243630: ("Silvacine", "keyboard single strokes.wav"),
    244688: ("meisterammac", "Canon 8-2 Super 8 Camera"),
    245858: ("blukotek", "Glass ding.wav"),
    256436: ("HunteR4708", "Pressing Enter 3"),
    256438: ("HunteR4708", "Pressing Spacebar"),
    257016: ("PickleJones", "Whiteboard marker writing.wav"),
    269395: ("SirMediabert", "clink of glasses"),
    317851: ("benniknop", "Mobile Phone Button Click iPhone"),
    318686: ("ramsamba", "Typewriter Carriage Return.wav"),
    319154: ("cmorris035", "Index Card Flips (handle business paper mvmt) 02.wav"),
    319184: ("jjjeahh", "traffic.wav"),
    320456: ("Kukensius", "Notebook close"),
    321137: ("elliottmoo", "Sharpie marker drawing circle 01.wav"),
    329546: ("ivolipa", "Computer_Tower_Fan_Front.wav"),
    332112: ("rambler52", "newspaper_open_point.wav"),
    333575: ("Sillyslimeball", "Mouse Click"),
    337225: ("Anthousai", "pentax me - shutter 05.wav"),
    337226: ("Anthousai", "pentax me - shutter 01.wav"),
    337231: ("Anthousai", "pentax me - shutter 02.wav"),
    339069: ("cabled_mess", "Wall clock [loop]"),
    343098: ("edsward", "tear paper.wav"),
    344149: ("Brokenphono", "Thump_001.wav"),
    344153: ("Brokenphono", "Thump_002.wav"),
    360603: ("cabled_mess", "Typewriter snippet 01 mono [loop]"),
    365891: ("rui_aires", "writing_pencil_2.aif"),
    366897: ("Marissrar", "Flashlight clicking.wav"),
    366909: ("Marissrar", "Paper Tear.wav"),
    369924: ("mephisto_egmont", "Metal Doors Close.wav"),
    371244: ("kintana24", "office ari conditioning.wav"),
    373364: ("Samulis", "Glockenspiel - C5 (glock_medium_C5.wav)"),
    373365: ("Samulis", "Glockenspiel - C6 (glock_medium_C6.wav)"),
    373366: ("Samulis", "Glockenspiel - C7 (glock_medium_C7.wav)"),
    373368: ("Samulis", "Glockenspiel - F#5 (glock_medium_G5.wav)"),
    373369: ("Samulis", "Glockenspiel - F#6 (glock_medium_G6.wav)"),
    373586: ("Samulis", "Marimba - F#5 (Marimba_hit_Outrigger_G4_loud_01.wav)"),
    373919: ("Samulis", "Timpani - A#2 (Timpani2_Hit_v4_rr1_Sum.wav)"),
    373920: ("Samulis", "Timpani - C#3 (Timpani3_Hit_v4_rr1_Sum.wav)"),
    373921: ("Samulis", "Timpani - E3 (Timpani4_Hit_v4_rr1_Sum.wav)"),
    373922: ("Samulis", "Timpani - F3 (Timpani5_Hit_v4_rr1_Sum.wav)"),
    375397: ("Samulis", "Snare (snare1_rimshot_fff_1.wav)"),
    375493: ("Samulis", "Cymbals (crash_hit_ff_loose.wav)"),
    375496: ("Samulis", "Cymbals (crash_hit_fff_loose.wav)"),
    375519: ("Samulis", "Cymbals (susp_hit_softmall_roll2_cresc.wav)"),
    375532: ("Samulis", "Gong (gong_hit_fff.wav)"),
    375626: ("Samulis", "Windchimes (windchimes_asc1.wav)"),
    382654: ("bbrocer", "Paper Fluttering.wav"),
    387992: ("monotraum", "cash register.wav"),
    389703: ("suspensiondigital", "Enter Key Hard.wav"),
    418705: ("Mrtenant", "alarm bell.mp3"),
    421030: ("ChazzRavenelle", "Desk Slide Drawer Open and Close.wav"),
    423889: ("Groschi", "Vinyl Lead-In Groove 02.flac"),
    423890: ("Groschi", "Vinyl Lead-In Groove 01.flac"),
    426587: ("MootMcnoodles", "Door close far distance.wav"),
    433596: ("mincedbeats", "Typewriter BELL.wav"),
    "perc_impact1": ("hullum", 415578),
    "perc_impact2": ("hullum", 415581),
}
# The kitchen table, added on 24 December 2026. CC0 1.0 too, by the clip list that comes with FSD50K (metadata/*_clips_info_FSD50K.json).
# Their own pages are still to be looked at by a person: the site asks AI robots to stay away. Only 142593 was opened, and it agrees.
KITCHEN = {
    81119: ("Josh Herman", "19 scissors TLM_16-AIFF 48:24.aiff"),
    142593: ("timgormly", "Ticking.aif"),
    188032: ("AntumDeluge", "Rotating Bicycle Bell"),
    235605: ("tcrocker68", "Small_GlassBottle_Roll_WoodFloor.wav"),
    330247: ("Adam_N", "Rubber squeeze 8.wav"),
    353105: ("milpower", "place glass object.wav"),
    365518: ("Caitlin_100", "Picking up a banana, peeling & eating.mp3"),
    381399: ("BeeProductive", "Wine.wav"),
    389170: ("akennedybrewer", "Fabric Flap.wav"),
    398396: ("Caitlin_100", "Knife scrape"),
    398491: ("Anthousai", "writing - chalk - center 01.wav"),
    413720: ("are_the", "Scrape - palette knife"),
    418523: ("14FPanskaKremenakova_Marie", "put_down_a_plate.wav"),
}
CLIPS.update(KITCHEN)
DULL = set(KITCHEN) - {142593, 235605}               # stored at half the rate, which nobody will miss; the ticks and the rolling would suffer

amp = lambda x: 10 ** (np.asarray(x, float) / 20)
rng = lambda s: np.random.default_rng(zlib.crc32(s.encode()))
size = lambda sec: int(round(sec * SR))
sec = lambda n: np.arange(n) / SR


def hz(note):
    """'A4' -> 440."""
    return 440 * 2 ** ((dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)[note[0]] + 12 * int(note[1:]) - 57) / 12)


# ================================================================== recordings
QUALITY = dict.fromkeys(KITCHEN, 0.2)                # of a clip in sfx/src, 0 to 1; what is not listed gets 0.5
FULL = None                                          # folder of original clips while fetching, else None
KEPT = set()                                         # clips that --add reads from sfx/src although FULL is set: they stay as they are
USED = {}                                            # clip -> [(start, end)] read by the recipes


def original(k): return Path(FULL) / f"{k}.wav" if isinstance(k, int) else SONIC_PI / f"{k}.flac"


@lru_cache(None)
def clip(k):
    x, sr = sf.read(original(k) if FULL and k not in KEPT else SRC / f"{k}.ogg", always_2d=True)
    g = gcd(SR, sr); return resample_poly(x.mean(1), SR // g, sr // g)


def cut(k, a, b, lo=70, hi=None, quiet=None):
    """Seconds a to b of a recording, rumble removed. quiet=(c, d) names a stretch with only background noise,
    which is then turned down under the sound."""
    USED.setdefault(k, []).append((a, b)); x = clip(k)[size(a): size(b)].copy()
    if quiet: x = hush(x, cut(k, *quiet, lo=None))
    if lo: x = sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
    if hi: x = low(x, hi)
    n = size(0.003); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    return x


def hush(x, noise, depth=-20):
    """Spectral gate: each frequency is turned down by up to `depth` dB while it is no louder than the background."""
    kw = dict(fs=SR, nperseg=1024, noverlap=768); floor = (np.abs(stft(noise, **kw)[2]) ** 2).mean(1)[:, None]
    Z = stft(x, **kw)[2]; P = np.abs(Z) ** 2; P = (np.roll(P, 1, 1) + 2 * P + np.roll(P, -1, 1)) / 4
    return istft(Z * np.clip(1 - 2.5 * floor / (P + 1e-20), amp(depth), 1), **kw)[1][: len(x)]


def speed(x, ratio):
    """Tape speed: ratio 2 is an octave up and half as long."""
    r = int(round(1000 * ratio)); g = gcd(1000, r); return resample_poly(x, 1000 // g, r // g)


# ================================================================== building blocks
def low(x, f, order=2): return sosfilt(butter(order, f, fs=SR, output="sos"), x, axis=0)
def high(x, f, order=2): return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x, axis=0)
def band(x, a, b, order=1): return sosfilt(butter(order, [a, b], "band", fs=SR, output="sos"), x, axis=0)


def curve(n, *pts, log=True):
    """A smooth line through (seconds, value) points, drawn on a log scale because pitch is heard that way."""
    t, v = np.array(pts, float).T; y = PchipInterpolator(t, np.log(v) if log else v)(np.clip(sec(n), t[0], t[-1]))
    return np.exp(y) if log else y


def fade(n, *pts):
    """The same, through (seconds, dB) points, returned as a gain."""
    return amp(curve(n, *pts, log=False))


def glide(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)


def wind(r, centre, below=1.0, above=1.0, wide=0.6):
    """Stereo noise through a band-pass that moves. below and above: how far the band reaches each way, in octaves.
    wide: 0 is mono, 1 is two unrelated channels. Equal loudness at any centre."""
    n = len(centre); w = r.standard_normal((3, n)); w = np.stack([w[0] * (1 - wide) ** 0.5 + w[k] * wide ** 0.5 for k in (1, 2)])
    f, t, Z = stft(w, SR, nperseg=2048, noverlap=1536); fc = np.interp(t, sec(n), centre)
    o = np.log2(np.maximum(f, 10)[:, None] / fc); Z *= np.exp(-0.5 * (o / np.where(o < 0, below, above)) ** 2) * fc ** -0.5
    x = istft(Z, SR, nperseg=2048, noverlap=1536)[1][:, :n].T
    return x / np.sqrt((x ** 2).mean() + 1e-20)


def modal(n, f, modes, soft=0.0006, r=None):
    """A struck object: decaying partials, given as (ratio, dB, seconds to fall 60 dB). soft: contact time of the hammer."""
    t = sec(n); x = np.zeros(n)
    for ratio, level, t60 in modes:
        if f * ratio < 0.45 * SR: x += amp(level) * np.exp(-6.91 * t / t60) * np.sin(2 * np.pi * f * ratio * t + (r.uniform(-0.4, 0.4) if r else 0))
    return x * (1 - np.exp(-t / soft))


def burst(r, length, f, decay, q=0.7):
    """A puff of band-limited noise that dies away: the contact noise of small objects."""
    n = size(length); x = r.standard_normal(n + 256); x = band(x, f / (1 + q), f * (1 + q), 1)[256:]
    return x * np.exp(-sec(n) / decay) * (1 - np.exp(-sec(n) / 0.0003))


def drop(n, start, end, fall, t60):
    """Drum skin or chest thump: a sine that falls in pitch while it dies away."""
    t = sec(n); return glide(end + (start - end) * np.exp(-t / fall)) * np.exp(-6.91 * t / t60) * (1 - np.exp(-t / 0.0012))


def warm(x, drive=2.0):
    """Soft saturation: rounds the peaks and adds the harmonics that let small speakers suggest low notes."""
    m = np.abs(x).max() + 1e-12; return np.tanh(x / m * drive) / np.tanh(drive) * m


def mix(*parts):
    """Lay (signal, seconds, dB) parts on one stereo track. A fourth value pans, -1 to 1."""
    n = max(size(p[1]) + len(p[0]) for p in parts); out = np.zeros((n, 2))
    for x, at, level, *pan in parts:
        x = np.repeat(x[:, None], 2, 1) if x.ndim == 1 else x; p = (pan[0] if pan else 0) * np.pi / 4 + np.pi / 4
        i = size(at); out[i: i + len(x)] += x * amp(level) * np.array([np.cos(p), np.sin(p)]) * 2 ** 0.5
    return out


def unit(x): return x / (np.abs(x).max() + 1e-12)


def peak(x, ms=4):
    """Seconds to the loudest moment, as the ear weighs it."""
    k = size(ms / 1000); return np.convolve((weigh(x.reshape(len(x), -1)) ** 2).sum(1), np.ones(k), "same").argmax() / SR


def start(x):
    """Seconds to the first moment that is within 10 dB of the loudest: where a stroke or a pour begins."""
    k = size(0.004); e = np.convolve(weigh(x) ** 2, np.ones(k), "same"); return np.nonzero(e > 0.1 * e.max())[0][0] / SR


def land(at, *parts):
    """Stack (signal, dB) parts so that the loudest moment of each falls on the same instant."""
    late = [(x, peak(x), level) for x, level in parts]; return mix(*((x[max(0, size(p - at)):], max(0, at - p), level) for x, p, level in late))


@lru_cache(None)
def space(kind):
    """Impulse responses. desk: the half metre around a microphone in a furnished room. room: an office. hall: big and dark."""
    rt, top, first, n = dict(desk=(0.16, 6500, 0.004, 0.25), room=(0.42, 5200, 0.009, 0.6), hall=(1.9, 3000, 0.022, 2.6))[kind]
    r = rng("space " + kind); n = size(n); f, t, Z = stft(r.standard_normal((2, n)), SR, nperseg=512, noverlap=384)
    life = rt * np.clip((f / 350 + 1e-9) ** -0.28, 0.25, 1.1)
    x = istft(Z * np.exp(-6.91 * t / life[:, None]), SR, nperseg=512, noverlap=384)[1][:, :n].T
    x = high(low(x, top), 90); x[: size(first)] = 0
    for _ in range(9): x[size(first * (0.5 + 4 * r.random()))] += r.normal(0, 1, 2) * 2 * x.std()
    return x / np.sqrt((x ** 2).sum(0).mean())


def place(x, kind="desk", wet=-12, dry=0.0):
    """Put a sound in a space. wet: dB of reflections next to the direct sound."""
    x = np.repeat(x[:, None], 2, 1) if x.ndim == 1 else x; h = space(kind); y = oaconvolve(x, h, axes=0) * amp(wet)
    y[: len(x)] += x * amp(dry); return y


def swing(x, *pts):
    """Move a stereo sound across the picture: (seconds, pan) points."""
    p = (curve(len(x), *pts, log=False) + 1) * np.pi / 4; return x * np.stack([np.cos(p), np.sin(p)], 1) * 2 ** 0.5


# ================================================================== the library
LIB = {}


def sound(name, kind, level, send, use, foley=False):
    """Register a recipe. It gets a random generator and yields takes: (signal, seconds from its start to the hit).
    A loop yields one turn and its length, and if it has a beat also the overlap and the time of the first beat.
    foley: recordings only, nothing synthesised."""
    def add(f): LIB[name] = dict(make=f, kind=kind, level=level, send=send, use=use, foley=foley); return f
    return add


# ------------------------------------------------------------------ interface
def tone(note, length=0.7, t60=0.55, bright=-17):
    """The house voice for interface notes: a soft mallet on a warm bar, a real marimba stroke under a sine body."""
    f, n = hz(note), size(length)
    x = modal(n, f, [(1, 0, t60), (2, -27, t60 * 0.6), (3.98, bright, t60 * 0.25), (10.1, bright - 13, t60 * 0.08)], soft=0.0022)
    m = speed(cut(373586, 0, 1.6, lo=250), f / 782.7)[:n]
    return mix((x, 0, 0), (unit(m) * np.exp(-sec(len(m)) * 2.5 / t60), 0, -9)).mean(1)


def bubble(note, length=0.12, decay=0.016, rise=0.009, start=0.52):
    """A drop of air escaping: pitch climbs to the note while it dies. Shape measured on real bubble pops."""
    n = size(length); t = sec(n); f = hz(note)
    return glide(f * (1 - (1 - start) * np.exp(-t / rise))) * np.exp(-t / decay) * (1 - np.exp(-t / 0.0016))


@sound("click", "ui", -34, 0.05, "a mouse click on something in shot", foley=True)
def _(r):
    for f in (1, 0.94, 1.07, 0.9):
        press, release = (speed(cut(333575, a, a + 0.085, lo=low_cut, quiet=(0.02, 0.14)), f) for a, low_cut in ((0.148, 280), (0.248, 400)))
        yield place(low(mix((unit(press), 0, 0), (unit(release), r.uniform(0.075, 0.09), -9 + r.uniform(-2, 1))), 5500), wet=-17), peak(press)


@sound("click-soft", "ui", -36, 0.05, "a quieter tap: selecting a row, ticking a box")
def _(r):
    for a, f in ((0.072, 1), (1.511, 0.94), (4.505, 1.05)):
        x = low(speed(cut(317851, a - 0.008, a + 0.05, lo=200), f), 3600)
        yield place(mix((unit(x), 0, 0), (drop(size(0.05), 330, 240, 0.008, 0.045), peak(x), -8)), wet=-17), peak(x)


@sound("key", "ui", -37, 0.05, "one keystroke; fire one per typed character, the takes rotate")
def _(r):
    strokes = ((0.797, 0.912), (1.512, 1.637), (2.656, 2.787), (5.382, 5.533), (6.133, 6.255), (7.265, 7.420), (8.536, 8.683),
            (11.192, 11.343), (14.330, 14.486), (16.879, 17.022), (21.996, 22.156), (25.267, 25.431))
    for a, b in strokes:
        press, release = cut(243630, a - 0.01, a + 0.06, lo=260), cut(243630, b - 0.01, b + 0.05, lo=300); f = r.uniform(0.92, 1.08)
        x = mix((unit(press), 0, 0), (drop(size(0.06), 340 * f, 225 * f, 0.008, 0.045), 0.009, -11),
                (unit(release), r.uniform(0.066, 0.088), -9 + r.uniform(-2, 1)))
        yield place(low(low(x, 5200, 1), 9000), wet=-16), 0.01


@sound("key-space", "ui", -36, 0.05, "the space bar: a wider, lower key", foley=True)
def _(r):
    for f in (1, 0.95, 1.05):
        x = speed(cut(256438, 0, 0.24, lo=130), f); yield place(low(x, 7500), wet=-16), peak(x[: size(0.08)])


@sound("key-enter", "ui", -33, 0.07, "the return key: a line is sent")
def _(r):
    for k, a in ((389703, 0.14), (256436, 0)):
        x = cut(k, a, a + 0.24, lo=110)
        yield place(low(mix((unit(x), 0, 0), (drop(size(0.08), 170, 115, 0.01, 0.07), peak(x[: size(0.08)]), -9)), 8000),
                wet=-15), peak(x[: size(0.08)])


@sound("toggle", "ui", -34, 0.06, "a switch in a user interface flips over")
def _(r):
    for a, b, note in ((0.548, 0.834, "A5"), (1.834, 2.086, "D6"), (4.753, 4.993, "G5")):
        first, second = cut(366897, a - 0.008, a + 0.05, lo=200), cut(366897, b - 0.008, b + 0.09, lo=200); at = 0.05
        yield place(low(mix((unit(first), 0, -8), (unit(second), at, 0), (tone(note, 0.12, 0.09), at + peak(second), -7)), 7500),
                wet=-14), at + peak(second)


@sound("tick", "ui", -40, 0.08, "one small mark: a point on an axis, a bullet arriving")
def _(r):
    for f in ("A6", "G6", "C7", "D7"):
        x = modal(size(0.09), hz(f), [(1, 0, 0.05), (2.71, -9, 0.022), (0.5, -8, 0.04)], soft=0.0005)
        yield place(low(mix((x, 0, 0), (burst(r, 0.02, 3800, 0.0022), 0, -4)), 7500), wet=-13), 0.002


@sound("pop", "ui", -30, 0.12, "something appears: an icon, a label, a dot on a map")
def _(r):
    for note in ("A5", "G5", "C6", "E5"):
        x = mix((bubble(note, 0.16, 0.021), 0, 0), (bubble(note, 0.05, 0.006, 0.004) * 0.5, 0, -8), (burst(r, 0.012, 2600, 0.0016), 0, -15))
        yield place(low(warm(x, 1.4), 7000), "room", -17), 0.006


@sound("pop-low", "ui", -28, 0.12, "something larger appears: a card, a photograph, a panel")
def _(r):
    for note in ("A4", "G4", "E4"):
        x = mix((bubble(note, 0.24, 0.034, 0.014, 0.45), 0, 0), (drop(size(0.12), hz(note) * 0.5, hz(note) * 0.35, 0.02, 0.1), 0, -8),
                (burst(r, 0.015, 1700, 0.002), 0, -17))
        yield place(low(warm(x, 1.6), 5500), "room", -17), 0.009


@sound("blip", "ui", -32, 0.14, "a small neutral signal: a value updates, a marker lights up")
def _(r):
    for note in ("D6", "A5", "E6"):
        n = size(0.2); f = hz(note); t = sec(n)
        x = glide(f * (1 + 0.12 * np.exp(-t / 0.006))) + 0.16 * glide(np.full(n, 2 * f)) * np.exp(-t / 0.02) + 0.05 * glide(np.full(n,
                3 * f)) * np.exp(-t / 0.01)
        yield place(low(x * np.exp(-6.91 * t / 0.16) * (1 - np.exp(-t / 0.0018)), 6500), "room", -18), 0.006


@sound("notify", "ui", -26.5, 0.25, "a phone or desktop notification arrives")
def _(r):
    x = mix((tone("A5", 0.6, 0.4), 0, -2), (tone("D6", 1.1, 0.8), 0.115, 0), (tone("D7", 0.6, 0.35, -30), 0.115, -21))
    yield place(low(x, 7500), "room", -18), 0.004


@sound("send", "ui", -28.5, 0.18, "a message or an order leaves")
def _(r):
    n = size(0.42)
    air = wind(r, curve(n, (0, 500), (0.13, 1500), (0.3, 3000), (0.42, 3300)), 0.7, 0.6) * fade(n, (0, -40), (0.1, -6), (0.17, 0),
            (0.28, -16), (0.42, -60))[:, None]
    up = glide(curve(n, (0, hz("A4")), (0.05, hz("D5")), (0.17, hz("A5")), (0.42, hz("D6")))) * fade(n, (0, -40), (0.03, -4), (0.1, 0),
            (0.18, -9), (0.4, -60))
    yield place(low(mix((swing(air, (0, -0.4), (0.42, 0.5)), 0, -9), (up, 0, 0)), 7000), "room", -16), 0.13


@sound("receive", "ui", -28.5, 0.2, "a message or a payment arrives")
def _(r):
    x = mix((bubble("A5", 0.3, 0.04, 0.012, 0.6), 0, -2), (bubble("D6", 0.5, 0.075, 0.012, 0.6), 0.085, 0), (tone("D6", 0.7, 0.5, -24), 0.09, -9))
    yield place(low(x, 6500), "room", -18), 0.008


@sound("error", "ui", -26.5, 0.1, "refused, wrong, not allowed")
def _(r):
    def buzz(length):
        n = size(length); t = sec(n); x = sum(glide(np.full(n, hz("D3") * k * d)) / k for k in range(1, 16) for d in (1, 1.007))
        return low(high(x * np.minimum(1, t / 0.004) * np.clip((length - t) / 0.03, 0, 1), 330),
                1800)      # small speakers have no 147 Hz: let the overtones carry it
    x = mix((buzz(0.1), 0, 0), (buzz(0.24), 0.145, 0), *((drop(size(0.1), 190, 120, 0.012, 0.08), at, -12) for at in (0, 0.145)))
    yield place(warm(x, 1.6), "room", -18), 0.006


@sound("success", "ui", -25.5, 0.28, "done, paid, approved")
def _(r):
    x = mix((tone("G5", 0.5, 0.4), 0, -3), (tone("C6", 0.6, 0.45), 0.09, -2), (tone("E6", 1.4, 1.0), 0.18, 0),
            (tone("C6", 1.2, 0.9, -26), 0.18, -9), (tone("E7", 0.8, 0.5, -30), 0.19, -22))
    yield place(low(x, 7500), "room", -18), 0.004


@sound("scroll", "ui", -38, 0.05, "a page or a list scrolls: a short run of wheel clicks from t")
def _(r):
    for steps in (7, 5):
        t, parts = 0, []
        for k in range(steps):
            x = mix((modal(size(0.05), r.uniform(1450, 1650), [(1, 0, 0.02), (2.3, -6, 0.012)], soft=0.0004), 0, 0),
                    (burst(r, 0.012, 3000, 0.0016), 0, -3))
            parts.append((x, t, -abs(k - 1.5) * 1.3 + r.uniform(-1, 1))); t += 0.032 * 1.27 ** k
        yield place(low(mix(*parts), 6500), wet=-15), 0.034


# ------------------------------------------------------------------ movement
def rush(r, length, hit, pitch, reach=0.85, air=-14, weight=-10, tone_db=-11, close=0.5, way=1):
    """Something passes the ear. Three layers of moving air share one envelope: a dark body whose pitch climbs to the hit
    and sinks lower afterwards (Doppler), a thin bright edge, and a low push. A narrow whistle rides on the speed, and an
    echo from an imagined floor closes in and opens again, which is the hollow sweep that says `it went past`."""
    n = size(length); t = sec(n); lo, hi = pitch
    path = curve(n, (0, lo), (hit * 0.55, (lo * hi) ** 0.5), (hit, hi), (hit + (length - hit) * 0.4, hi * close), (length, lo * 0.7))
    env = fade(n, (0, -60), (hit * 0.35, -24), (hit * 0.75, -6), (hit, 0), (hit + (length - hit) * 0.25, -8),
            (hit + (length - hit) * 0.6, -26), (length, -64))
    flutter = band(r.standard_normal(n + SR), 5, 22)[SR:]; flutter = 1 + 0.16 * flutter / flutter.std()
    body = wind(r, path, 0.9 * reach, 0.6 * reach, 0.45) * (env * flutter)[:, None]
    edge = wind(r, path * 4.6, 0.8, 0.7, 0.9) * (env ** 1.5 * flutter)[:, None]
    push = wind(r, curve(n, (0, 70), (hit, 120), (length, 60)), 0.5, 0.5, 0.1) * (env ** 1.2)[:, None]
    whistle = wind(r, path * 1.9, 0.09, 0.09, 0.3) * (env ** 1.3)[:, None]
    x = mix((body, 0, 0), (edge, 0, air), (whistle, 0, tone_db)); late = curve(n, (0, 0.0029), (hit, 0.0008), (length, 0.0024))
    x += 0.5 * np.stack([np.interp(t - late * k, t, c, left=0) for c, k in zip(x.T, (1, 1.07))], 1)
    return swing(mix((x, 0, 0), (push, 0, weight)), (0, -0.55 * way), (hit, 0), (length, 0.6 * way))


@sound("whoosh", "motion", -23, 0.12, "the standard cut or camera move; t is its loudest point")
def _(r):
    for k, (length, hit, lo, hi) in enumerate(((0.75, 0.27, 150, 860), (0.7, 0.24, 170, 980), (0.8, 0.3, 140, 760), (0.72, 0.25, 160, 1080))):
        x = place(rush(r, length, hit, (lo, hi), way=(-1) ** k), "room", -17); yield x, peak(x, 70)


@sound("whoosh-soft", "motion", -28, 0.12, "a gentle move under speech: a card slides, a push in")
def _(r):
    for k, (length, hit, lo, hi) in enumerate(((0.95, 0.4, 150, 480), (0.9, 0.36, 170, 560), (1.0, 0.43, 140, 420))):
        x = place(low(rush(r, length, hit, (lo, hi), 1.0, air=-22, weight=-12, tone_db=-15, close=0.6, way=(-1) ** k), 5000), "room", -17)
        yield x, peak(x, 70)


@sound("whoosh-long", "motion", -23, 0.18, "a long camera flight or a change of chapter; peaks after 0.9 s")
def _(r):
    for k, (length, hit, lo, hi) in enumerate(((1.9, 0.95, 120, 760), (2.0, 0.9, 110, 900))):
        x = place(rush(r, length, hit, (lo, hi), 1.0, air=-15, weight=-8, tone_db=-10, close=0.45, way=(-1) ** k), "room", -14); yield x, peak(x, 70)


@sound("swipe", "motion", -29, 0.08, "a quick flick: a phone screen, a small label")
def _(r):
    for k, (length, hit, lo, hi) in enumerate(((0.3, 0.1, 500, 1700), (0.28, 0.09, 600, 2100), (0.33, 0.12, 450, 1500))):
        x = place(low(rush(r, length, hit, (lo, hi), 0.9, air=-19, weight=-26, tone_db=-15, close=0.6, way=(-1) ** k), 9000), wet=-14)
        yield x, peak(x, 70)


@sound("slide", "motion", -28.5, 0.08, "a drawer runs and shuts: a panel or a bar slides into place; t is when it starts to move", foley=True)
def _(r):
    for a, b, f in ((5.28, 6.05, 1), (1.92, 2.68, 1.06), (8.48, 9.20, 0.95)):
        x = speed(cut(421030, a, b, lo=110, hi=9500), f); n = len(x); e = level(np.repeat(x[:, None], 2, 1), 40)
        x /= (e + 0.02 * e.max()) ** 0.9            # the run comes up to the clack at the end, so the movement is heard and not only the stop
        yield place(x * fade(n, (0, -14), (0.05, 0), (n / SR - 0.15, 0), (n / SR, -45)), wet=-15), 0.03


def climb(r, length, octaves=1.0, root="D3", wash=None):
    """A riser: a stack of detuned saws and a band of noise climb together, the filter opens, the pulse quickens."""
    n = size(length); up = curve(n, (0, 1), (length * 0.6, 2 ** (0.38 * octaves)), (length, 2 ** octaves)); x = np.zeros((n, 2))
    for ratio, level in ((1, 0), (1.5, -4), (2, -5), (3, -12)):
        for d in (-0.09, 0.0, 0.07):
            phase = np.cumsum(hz(root) * ratio * up * 2 ** (d / 12)) / SR + r.random(); saw = 2 * (phase % 1) - 1; p = d * 7
            x += saw[:, None] * amp(level) * np.array([1 - p * 0.6, 1 + p * 0.6])
    f, t, Z = stft(x.T, SR, nperseg=2048, noverlap=1536); top = np.interp(t, sec(n), curve(n, (0, 260), (length * 0.6, 900), (length, 4200)))
    x = istft(Z / (1 + (f[:, None] / top) ** 4) ** 0.5, SR, nperseg=2048, noverlap=1536)[1][:, :n].T; x /= x.std()
    air = wind(r, curve(n, (0, 420), (length * 0.6, 1300), (length, 4600)), 1.1, 0.6, 0.8)
    pulse = np.cumsum(curve(n, (0, 3), (length, 13))) / SR; pulse -= pulse[-1]
    grow = fade(n, (0, -46), (length * 0.35, -23), (length * 0.75, -9), (length, 0)); beat = 1 - 0.3 * (0.5 - 0.5 * np.cos(2 * np.pi * pulse))
    parts = [(x * (grow * beat)[:, None], 0, -4), (air * grow[:, None], 0, -8)]
    if wash is not None: w = wash[-n:]; parts.append((unit(w) * 4, length - len(w) / SR, -9))
    x = mix(*parts); b = size(0.014); x[-b:] *= np.linspace(1, 0, b)[:, None] ** 0.7; return x


def backwards(k, a, length, lo=180, hi=9000):
    """A recorded cymbal or gong played in reverse: the pull that no filter sweep gives."""
    x = cut(k, a, a + length, lo=lo, hi=hi)[::-1].copy(); x[: len(x) // 3] *= np.linspace(0, 1, len(x) // 3) ** 2; return x


@sound("riser", "motion", -21, 0.2, "two seconds of tension into a reveal; t is the end of the climb")
def _(r): yield place(climb(r, 2.0, wash=backwards(375493, 0.07, 1.6)), "hall", -19), 1.99


@sound("riser-long", "motion", -20.5, 0.2, "four seconds of tension before a turn in the story; t is the end")
def _(r): yield place(climb(r, 4.2, 1.0, "D2", wash=backwards(375493, 0.07, 3.4)), "hall", -18), 4.19


@sound("reverse", "motion", -23, 0.15, "a short pull backwards into a cut; t is the cut")
def _(r):
    for k, length in ((375493, 1.05), (375496, 0.8)):
        x = backwards(k, 0.07, length); n = len(x); x = unit(x) * fade(n, (0, -30), (length * 0.5, -14), (length, 0)); b = size(0.01)
        x[-b:] *= np.linspace(1, 0, b)
        pad = sum(modal(size(length), hz(m), [(1, 0, length * 1.6), (2, -8, length), (3, -14, length * 0.7)])[::-1] for m in ("D4", "A4", "D5"))
        pad = unit(pad) * fade(n, (0, -40), (length * 0.6, 0), (length, 0)); pad[-b:] *= np.linspace(1, 0, b)
        yield place(mix((x, 0, 0), (pad, 0, -9)), "room", -17), length - 0.012


# ------------------------------------------------------------------ impacts
def thud(r, start, end, t60, body=600, slap=-14):
    """A soft heavy contact: falling low sine, a puff of dull noise, the first millisecond of contact."""
    n = size(max(0.12, t60 * 1.4))
    return warm(mix((drop(n, start, end, 0.022, t60), 0, 0), (burst(r, 0.12, body, 0.02), 0, slap),
            (burst(r, 0.02, 2200, 0.0025), 0, slap - 7)).mean(1), 2.2)


@sound("thump", "impact", -21, 0.1, "a heavy thing lands: a title, a block of a chart")
def _(r):
    for k, a, b, f in ((344149, 0.06, 0.40, 1), (344153, 0.12, 0.33, 0.95), (344149, 0.06, 0.40, 0.86)):
        x = unit(speed(cut(k, a, b, lo=45, hi=9000), f)); n = len(x); x *= fade(n, (0, 0), (n / SR * 0.5, 0), (n / SR, -40)); at = start(x)
        yield place(low(mix((x, 0, 0), (drop(size(0.25), 120 * f, 58 * f, 0.02, 0.22), at, -11)), 8500), wet=-15), at


@sound("thump-deep", "impact", -20, 0.12, "a slower, lower landing for a big number or a full-screen card")
def _(r):
    for start, end, t60, f in ((125, 48, 0.55, 0.62), (115, 45, 0.62, 0.55)):
        body = speed(cut("perc_impact1", 0, 0.75, lo=60, hi=2200), f); n = len(body); body *= fade(n, (0, 0), (0.12, -3), (n / SR, -40))
        yield place(low(warm(mix((land(0.016, (unit(body), 0)), 0, 0), (thud(r, start, end, t60, 420, -9), 0.004, -3)), 1.8), 4200), "room",
                -14), 0.016


@sound("boom", "impact", -17.5, 0.16, "the largest hit, once or twice in a film: a reveal, a collapse, a chapter card")
def _(r):
    for start, end, k, f in ((150, 55, 373919, 0.6), (138, 49, 373920, 0.52)):
        n = size(2.6); sub = drop(n, start, end, 0.035, 1.7)
        blow = speed(cut("perc_impact1", 0, 1.05, lo=50, hi=5000), f)
        skin = speed(cut(k, 0, 2.2, lo=35, hi=1200), 0.72); skin *= fade(len(skin), (0, 0), (0.25, -4), (len(skin) / SR, -45))
        metal = speed(cut(375532, 0.05, 1.9, lo=110, hi=4000), 0.6); metal *= fade(len(metal), (0, -4), (0.12, 0), (0.7, -9), (len(metal) / SR, -46))
        rumble = wind(r, curve(n, (0, 190), (0.6, 110), (2.6, 60)), 0.7, 0.7, 0.5) * fade(n, (0, -30), (0.04, 0), (0.5, -9), (2.6, -50))[:, None]
        x = mix((warm(sub, 3.2), 0.006, -4), (land(0.02, (unit(blow), 0), (unit(skin), -9)), 0, 0), (unit(metal), 0, -11), (unit(rumble), 0, -11))
        x *= fade(len(x), (0, 4), (0.05, 3), (0.2, 0), (len(x) / SR, 0))[:, None]       # the strike leads, the weight follows
        yield place(low(warm(x, 1.8), 6500), "hall", -11), 0.02


@sound("hit", "impact", -18.5, 0.18, "a tight punch on a word or a hard cut")
def _(r):
    for skin, start, end, f in ((373922, 190, 73, 1.0), (373921, 175, 65, 0.88), (373922, 205, 82, 1.12)):
        blow = speed(cut("perc_impact1", 0, 0.8, lo=70, hi=7000), f); n = len(blow); blow *= fade(n, (0, 0), (0.1, -2), (n / SR, -45))
        wood = speed(cut("perc_impact2", 0, 0.45, lo=150, hi=6000), f); wood *= fade(len(wood), (0, 0), (len(wood) / SR, -40))
        plate = modal(size(0.8), hz("D4"), [(1, 0, 0.6), (1.51, -3, 0.5), (2.32, -5, 0.36), (3.18, -7, 0.28), (4.41, -10, 0.2),
                (6.2, -14, 0.12)], r=r)
        x = mix((land(0.012, (unit(blow), 0), (unit(wood), -6), (unit(cut(skin, 0, 0.9, lo=60, hi=2600)), -7),
                (unit(cut(375397, 0, 0.25, lo=180, hi=5200)), -13)), 0, 0), (thud(r, start, end, 0.26, 700), 0.004, -5), (plate, 0.008, -19))
        yield place(low(warm(x, 2.0), 8000), "room", -13), 0.012


@sound("knock", "impact", -27, 0.12, "one knuckle on a wooden door; fire two or three for a visitor")
def _(r):
    for a, b, f in ((0.05, 0.25, 1), (0.25, 0.485, 0.93), (0.485, 0.8, 1.06)):
        x = speed(cut(237937, a, b, lo=90), f)
        yield place(low(mix((unit(x), 0, 0), (drop(size(0.1), 210 * f, 150 * f, 0.01, 0.09), peak(x), -10)), 6500), wet=-15), peak(x)


@sound("gavel", "impact", -22, 0.2, "a judge, a ruling, an auction: one strike")
def _(r):
    for a in (0.24, 1.21, 2.30):
        x = cut(173941, a, a + 0.55, lo=90, quiet=(3.2, 3.6))
        yield place(low(mix((unit(x), 0, 0), (drop(size(0.16), 240, 165, 0.012, 0.14), peak(x), -9)), 7500), "room", -14), peak(x)


@sound("stamp", "impact", -21, 0.08, "a rubber stamp comes down on paper", foley=True)
def _(r):
    frame, paper = unit(cut(337225, 0, 0.3, lo=300, hi=8000)), unit(cut(319154, 2.02, 2.34, lo=300, hi=9000))
    for f, gap in ((1.12, 0.063), (1.0, 0.07)):      # the frame clacks, then the desk takes the blow through the paper
        desk = unit(speed(cut(344149, 0.06, 0.40, lo=60, hi=9500), f)); n = len(desk); desk *= fade(n, (0, 0), (0.1, 0), (n / SR, -45))
        yield place(low(warm(mix((frame, 0, -13), (land(0.012, (desk, 0), (paper, -9)), gap, 0)), 1.4), 8500), wet=-14), gap + 0.012


@sound("switch", "impact", -28, 0.08, "a light switch or a breaker: power on, power off")
def _(r):
    for a, f in ((4.027, 0.82), (13.748, 0.86), (9.260, 0.9)):
        x = unit(speed(cut(366897, a - 0.02, a + 0.12, lo=120), f))
        yield place(low(mix((x, 0, 0), (drop(size(0.08), 260, 160, 0.008, 0.07), peak(x), -6)), 7000), wet=-12), peak(x)


# ------------------------------------------------------------------ money and metal
def coinring(n, f, t60, r):
    """A free round plate: the ratios of its bending modes, each split in two because no coin is perfectly round."""
    modes = [(1, 0, 1), (1.73, -8, 0.45), (2.33, -3, 0.75), (3.91, -14, 0.3), (4.11, -10, 0.4)]
    return modal(n, f, [(q * s, level - 3, t60 * t * r.uniform(0.85, 1.1)) for q, level, t in modes for s in (1, 1.0035)], soft=0.0002, r=r)


@sound("coin", "money", -29, 0.14, "one coin set down on a table")
def _(r):
    for k, a, b, f in ((213985, 0.02, 0.8, 0.72), (181189, 0.07, 1.0, 0.74), (213982, 0.0, 0.8, 0.75)):
        x = unit(speed(cut(k, a, b, lo=350), f)); n = len(x); x *= fade(n, (0, 0), (n / SR * 0.5, -3), (n / SR, -50)); at = peak(x)
        yield place(low(mix((x, 0, 0), (coinring(size(0.5), 3300 * f / 0.74, 0.3, r), at, -13),
                (drop(size(0.06), 620, 480, 0.01, 0.04), at, -12)), 5600, 3), wet=-13), at


@sound("coins", "money", -27, 0.12, "a handful of coins poured out; t is when they start to fall", foley=True)
def _(r):
    for a, f in ((0.70, 0.86), (1.62, 0.8)):
        x = speed(cut(184372, a, a + 1.25, lo=260), f); n = len(x); x *= fade(n, (0, 0), (n / SR * 0.45, -2), (n / SR, -48))
        yield place(low(x, 6500), wet=-15), start(x)


@sound("cash", "money", -24.5, 0.16, "ka-ching: a sale, a fee, money changes hands; t is the bell", foley=True)
def _(r):
    for a, note, gap in ((1.9, "D7", 0.13), (1.9, "A6", 0.15)):
        clunk = cut(387992, a, a + 0.6, lo=130, hi=7500, quiet=(3.5, 3.9)); at = peak(clunk); f = hz(note)
        ring = speed(cut(149268, 0.13, 1.9, lo=300), f / 2262); ring = ring[size(max(0, peak(ring) - 0.004)):]
        ring *= fade(len(ring), (0, 0), (0.3, -4), (len(ring) / SR, -50)); two = mix((unit(ring), 0, 0), (unit(ring), 0.075, -3))
        change = speed(cut(184372, 1.62, 2.4, lo=400), 0.9); change *= fade(len(change), (0, -12), (0.15, 0), (len(change) / SR, -45))
        yield place(low(mix((unit(clunk), 0, 0), (two, at + gap, -5), (unit(change), at + gap + 0.03, -15)), 8500), "room", -15), at + gap + 0.004


@sound("latch", "impact", -28, 0.12, "a door lock turns: access given or refused")
def _(r):
    for k, a, b, quiet in ((128178, 3.80, 4.30, None), (235661, 0.42, 0.90, (0.12, 0.3)), (52161, 8.62, 9.05, (8.1, 8.5))):
        x = cut(k, a, b, lo=90, quiet=quiet)
        yield place(low(mix((unit(x), 0, 0), (drop(size(0.09), 230, 140, 0.01, 0.08), peak(x), -10)), 7500), wet=-13), peak(x)


@sound("vault", "impact", -19.5, 0.25, "a heavy steel door shuts: money, custody, no way back")
def _(r):
    x = unit(cut(426587, 1.72, 2.9, lo=60, hi=6000)); at = peak(x); door = unit(speed(cut(369924, 0.04, 2.0, lo=60, hi=4500), 0.8))
    ring = modal(size(2.0), hz("D3"), [(1, 0, 1.5), (1.58, -3, 1.25), (2.24, -3, 1.05), (2.92, -5, 0.85), (4.1, -8, 0.6), (5.7, -11, 0.42),
            (8.3, -16, 0.28), (11.9, -22, 0.16)], soft=0.002, r=r)
    bolt = unit(cut(128178, 3.88, 4.2, lo=150, hi=5000))
    yield place(low(warm(mix((x, 0, 0), (door, at - peak(door), -2), (thud(r, 120, 50, 0.6, 420, -8), at - 0.004, -5),
            (unit(ring), at, -10), (bolt, at + 0.42, -14)), 1.8), 7000), "hall", -10), at


# ------------------------------------------------------------------ paper, pen and machine
@sound("paper-slide", "paper", -28, 0.08, "a document slides into place; t is when it starts to move", foley=True)
def _(r):
    for a, b, f in ((0.47, 1.08, 1), (1.32, 1.62, 0.9), (0.70, 1.10, 0.94)):
        x = speed(cut(211246, a, b, lo=160, hi=8500), f); n = len(x); x *= fade(n, (0, -30), (0.05, 0), (n / SR - 0.1, 0), (n / SR, -40))
        yield place(tame(x, 4), wet=-15), start(x)


@sound("paper-flip", "paper", -29, 0.08, "one card or sheet is turned over with a snap", foley=True)
def _(r):
    for a, b in ((0.40, 0.72), (2.02, 2.34), (3.66, 3.98), (5.44, 5.76), (7.42, 7.74)):
        x = cut(319154, a, b, lo=170, hi=9000); yield place(warm(x, 1.8), wet=-15), peak(x)


@sound("paper-tear", "paper", -27, 0.08, "a page is ripped: a claim fails, a contract ends", foley=True)
def _(r):
    for k, a, b in ((343098, 0.12, 0.68), (181773, 0.55, 1.25), (366909, 0.45, 1.05)):
        x = cut(k, a, b, lo=190, hi=8500); yield place(warm(x, 1.5), wet=-15), peak(x, ms=40)


@sound("paper-stack", "paper", -27, 0.08, "a bundle of papers is knocked square on a desk, or a file is dropped")
def _(r):
    for a, b, f in ((11.5, 12.25, 1.0), (12.75, 13.4, 0.93)):
        x = unit(warm(cut(319154, a, b, lo=320, hi=8000), 5)); at = peak(x, 20); desk = unit(cut(320456, 0.05, 0.45, lo=70, hi=1500))
        yield place(low(warm(mix((x, 0, 0), (thud(r, 190 * f, 105 * f, 0.1, 800, -8), at, -7), (desk, max(0, at - peak(desk) + 0.004), -7)),
                1.8), 7500), wet=-13), at


@sound("page", "paper", -28.5, 0.08, "a page of a report or a book is turned; t is when it starts to turn", foley=True)
def _(r):
    for k, a, b in ((382654, 8.76, 9.5), (382654, 15.68, 16.3), (332112, 0.6, 1.3)):
        x = cut(k, a, b, lo=150, hi=8500); n = len(x); x *= fade(n, (0, -24), (0.03, 0), (n / SR - 0.15, 0), (n / SR, -40))
        yield place(warm(x, 2.2), wet=-15), start(x)


@sound("pencil", "paper", -32, 0.05, "a pencil line is drawn; t is when it starts", foley=True)
def _(r):
    for a, b in ((4.24, 4.86), (5.13, 5.76), (6.06, 6.66)):
        x = low(high(cut(365891, a, b, lo=420, quiet=(5.83, 6.02)), 380), 5200); yield place(x, wet=-16), start(x)


@sound("marker", "paper", -31, 0.05, "a marker underlines or circles; t is when it starts", foley=True)
def _(r):
    for k, a, b in ((321137, 0.04, 0.56), (257016, 1.97, 2.42), (257016, 3.02, 3.38)):
        x = cut(k, a, b, lo=420, hi=6000, quiet=(0.66, 0.78) if k == 321137 else (2.5, 2.9)); yield place(x, wet=-16), start(x)


@sound("typewriter", "machine", -31, 0.1, "one typebar strike; fire one per character for documents of the 1960s")
def _(r):
    for a in (0.537, 0.811, 1.077, 5.644, 6.774, 7.777, 9.058, 14.904, 15.953, 16.575, 18.198):
        x = cut(360603, a - 0.012, a + 0.2, lo=95); n = len(x); x *= fade(n, (0, 0), (0.12, 0), (n / SR, -45))
        yield place(low(warm(mix((unit(x), 0, 0), (drop(size(0.07), 230, 140, 0.01, 0.06), peak(x), -11)), 1.6), 8500), wet=-13), peak(x)


@sound("typewriter-bell", "machine", -29, 0.15, "the bell near the end of a line")
def _(r):
    x = cut(433596, 0.0, 0.3, lo=300); n = len(x); x *= fade(n, (0, 0), (0.1, 0), (n / SR, -40)); f = hz("D7")
    ring = modal(size(1.4), f, [(1, 0, 1.1), (1.0035, -7, 0.95), (0.4675, -15, 0.35), (2.55, -7, 0.55), (3.58, -26, 0.3)], soft=0.0004, r=r)
    yield place(low(mix((unit(speed(x, f / 2488)), 0, 0), (ring, peak(x), -6)), 9000), wet=-14), peak(x)


@sound("typewriter-return", "machine", -28.5, 0.1, "the carriage runs back; t is when it starts, it stops half a second later", foley=True)
def _(r): yield place(warm(cut(318686, 0.0, 1.14, lo=170, hi=8000), 1.4), wet=-14), 0.12


@sound("camera", "machine", -27, 0.1, "a shutter: a photograph lands on the timeline", foley=True)
def _(r):
    for k in (337225, 337226, 337231): x = cut(k, 0, 0.7, lo=110, hi=6500); yield place(warm(x, 1.5), wet=-14), peak(x)


# ------------------------------------------------------------------ bells and signals
GLOCK = {373364: 1054, 373368: 1579, 373365: 2112, 373369: 3165, 373366: 4245}    # recorded bars and their pitch


def bar(note, length, t60=None):
    """A real glockenspiel bar, retuned from the nearest recording."""
    k = min(GLOCK, key=lambda k: abs(np.log(GLOCK[k] / hz(note)))); x = speed(cut(k, 0, 2.6, lo=400), hz(note) / GLOCK[k])[: size(length)]
    return unit(x * np.exp(-6.91 * sec(len(x)) / (t60 or length)))


def bell(note, length, t60, r):
    """A small cast bell: each partial is a close pair, so it shimmers a little while it fades."""
    f = hz(note); modes = [(0.5, -13, 1.2), (1, 0, 1), (1.19, -18, 0.6), (2.0, -9, 0.62), (2.74, -17, 0.4), (3.76, -21, 0.28), (5.4, -27, 0.16)]
    return modal(size(length), f, [(q * s, a - 3, t * t60) for q, a, t in modes for s in (1, 1 + 0.9 / f)], soft=0.0014, r=r)


@sound("ding", "tone", -26.5, 0.2, "one clean bell: an idea, a correct answer, a price is hit", foley=True)
def _(r):
    for note, k, a in (("A6", 149270, 0.09), ("D7", 149268, 0.16)):
        x = speed(cut(k, a - 0.01, a + 1.9, lo=300), hz(note) / 2262); n = len(x); x *= fade(n, (0, 0), (0.25, -3), (n / SR, -50))
        yield place(low(x, 7500), "room", -16), peak(x)


@sound("market-bell", "tone", -25, 0.2, "the brass bell that opens and closes trading; t is the first stroke", foley=True)
def _(r):
    x = speed(cut(418705, 1.2, 4.5, lo=250, hi=7000), hz("D7") / 2288); n = len(x); x *= fade(n, (0, 0), (1.8, 0), (n / SR, -48))
    yield place(low(x, 6500), "hall", -13), start(x)


@sound("chime", "tone", -25, 0.3, "a warm open chord: a chapter opens, a good result settles")
def _(r):
    for notes in (("D5", "A5", "D6", "E6"), ("G4", "D5", "A5", "D6")):
        parts = [(bell(m, 2.6, 2.4 - 0.3 * k, r), 0.042 * k, -2.0 * k, (-0.4, 0.3, -0.1, 0.5)[k]) for k, m in enumerate(notes)]
        parts += [(tone(m, 1.2, 0.9), 0.042 * k, -5 - 2 * k) for k, m in enumerate(notes)]
        yield place(low(mix(*parts), 7000), "hall", -17), 0.045


@sound("sparkle", "tone", -29, 0.3, "a little magic: a highlight, a finished build", foley=True)
def _(r):
    for notes in ("G6 C7 D7 A6 E7 D7 G7 E7 C8", "A6 D7 E7 G6 C7 G7 D7 A7 G7"):
        t, parts = 0, []
        for k, m in enumerate(notes.split()):
            parts.append((bar(m, 1.1, 0.7), t, -5 * abs(k - 4) / 4 + r.uniform(-1.5, 1.5) - (5 if m[1] == "8" else 0), r.uniform(-0.7, 0.7)))
            t += r.uniform(0.04, 0.062)
        dust = cut(375626, 0.5, 2.1, lo=2500, hi=9000); parts.append((unit(dust) * fade(len(dust), (0, -30), (0.3, 0), (1.6, -40)), 0, -10))
        yield place(low(mix(*parts), 8000), "hall", -18), 0.004


@sound("confirm", "tone", -28.5, 0.18, "a small yes: a step is done, a box is checked")
def _(r):
    x = mix((tone("E5", 0.4, 0.28), 0, -3), (tone("A5", 0.8, 0.55), 0.075, 0), (bar("A6", 0.6, 0.4), 0.075, -24))
    yield place(low(x, 7000), "room", -18), 0.004


@sound("glass", "tone", -29, 0.18, "a glass is touched: a toast, something fragile", foley=True)
def _(r):
    for k, a, b, f in ((245858, 0.03, 1.2, hz("E6") / 1372), (198402, 0, 1.15, hz("C6") / 1117), (269395, 0.28, 1.12, hz("E6") / 1406)):
        x = speed(cut(k, a, b, lo=350), f); n = len(x); x *= fade(n, (0, 0), (n / SR * 0.6, -4), (n / SR, -50))
        yield place(low(x, 8500), "room", -16), peak(x)


def grain(r, f):
    """The smallest sound here, about ten milliseconds: a fingernail on hard plastic."""
    return mix((modal(size(0.03), f, [(1, 0, 0.012), (1.84, -5, 0.008), (0.52, -7, 0.014)], soft=0.0004, r=r), 0, 0),
            (burst(r, 0.008, 3400, 0.001), 0, -5))


@sound("data", "ui", -44, 0.03, "one step of a running counter; fire many, up to 25 a second")
def _(r):
    for k in range(8): yield place(low(grain(r, 1750 * 2 ** (r.permutation(8)[0] / 24 + k / 40)), 6500), wet=-17), 0.002


@sound("count", "ui", -34, 0.06, "a counter runs up for one second; t is when it starts, add a thump or a tick where it lands")
def _(r):
    for steps, late in ((26, 0.62), (22, 0.85)):     # quick at first, then slowing into the last figure
        at = 1 - (1 - np.linspace(0, 1, steps)) ** late; last = steps - 1
        yield place(low(mix(*((grain(r, 1650 * 2 ** (0.4 * k / last)), t, -5 * k / last + (3 if k == last else 0) + r.uniform(-1.2, 1.2),
                r.uniform(-0.25, 0.25)) for k, t in enumerate(at))), 7000), wet=-15), 0.002


@sound("swell", "tone", -24, 0.25, "a chord grows out of nothing under a big line; t is the crest")
def _(r):
    n = size(3.4); crest = 2.0; env = fade(n, (0, -50), (crest * 0.4, -20), (crest * 0.8, -5), (crest, 0), (crest + 0.35, -8), (3.4, -60))
    x = np.zeros((n, 2))
    for note, level in (("D3", 0), ("A3", -2), ("D4", -3), ("E4", -7), ("A4", -6), ("D5", -11)):
        for d, p in ((-0.06, -0.8), (0.0, 0.0), (0.05, 0.8)):
            f = hz(note) * 2 ** (d / 12)
            y = sum(np.sin(2 * np.pi * (f * h * sec(n) + r.random()) + 0.6 * np.sin(2 * np.pi * (r.uniform(3.5,
                    5)) * sec(n))) * h ** -1.6 for h in range(1, 7))
            x += y[:, None] * amp(level) * np.array([1 - p * 0.5, 1 + p * 0.5])
    cym = cut(375519, 1.35, 4.75, lo=300, hi=8000)
    x = mix((x / x.std() * env[:, None], 0, 0), (cym / np.abs(cym).max() * 3 * fade(len(cym), (0, -30), (crest, 0), (3.4, -40)), 0, -11))
    yield place(low(x, 6000), "hall", -14), crest


# ------------------------------------------------------------------ beds that loop
def ring(x, period, blend=1.0):
    """Join a steady recording into a circle: its last `blend` seconds melt into what came just before its start."""
    p, b = size(period), size(blend); y = x[b: b + p].copy(); q = np.linspace(0, np.pi / 2, b); q = q[:, None] if x.ndim > 1 else q
    y[-b:] = y[-b:] * np.cos(q) + x[:b] * np.sin(q); return y


def wrap(x, period):
    """Fold whatever rings past the end of a bed back onto its start."""
    p = size(period); y = np.zeros((p, 2))
    for i in range(0, len(x), p): y[: len(x[i: i + p])] += x[i: i + p]
    return y


def tame(x, times):
    """Round off clicks that stick out more than `times` the average level, so a bed stays a bed."""
    top = times * x.std(); return top * np.tanh(x / top)


def twin(k, a, b, length, **kw):
    """Stereo from a mono recording of something steady: two moments of it, one for each ear, with a shared middle."""
    x, y, z = (unit(cut(k, t, t + length, **kw)) for t in (a, b, (a + b) / 2)); return np.stack([x + 0.6 * z, y + 0.6 * z], 1) / 1.6


@sound("amb-room", "loop", -43, 0, "the air of a quiet office, so that silence is never digital", foley=True)
def _(r): yield ring(low(twin(371244, 0.5, 8.0, 13.2, lo=55), 2400), 12), 12


@sound("amb-server", "loop", -39, 0, "a server room: fans and mains hum")
def _(r):
    fans = ring(low(twin(329546, 0.4, 4.6, 13.2, lo=60), 5200), 12); t = sec(len(fans))
    hum = sum(amp(a) * np.sin(2 * np.pi * f * t + r.random() * 6) * (1 + 0.25 * np.sin(2 * np.pi * k / 12 * t)) for k,
            (f, a) in enumerate(((100, 0), (150, -9), (200, -5), (300, -11), (400, -16), (1250, -27), (2500, -33)), 1))
    yield mix((fans / fans.std(), 0, 0), (hum / hum.std(), 0, -11)), 12


@sound("amb-vinyl", "loop", -38, 0, "the surface of an old record, for archive pictures and period music", foley=True)
def _(r):
    a, b = (ring(cut(k, 0.05, 0.05 + n + 0.8, lo=70, hi=9000), n, 0.8) for k, n in ((423890, 9), (423889, 8.1)))
    b = np.concatenate([b, b[: size(0.9)]]); b[-size(0.02):] *= np.linspace(1, 0, size(0.02)); b[: size(0.02)] *= np.linspace(0, 1, size(0.02))
    x = np.stack([a + 0.7 * b, a + 0.7 * np.roll(b, size(3.7))], 1); yield tame(x, 7), 9


@sound("amb-city", "loop", -39, 0, "a city from a high window: traffic, and once a round a siren far away", foley=True)
def _(r):
    far = ring(np.stack([unit(cut(319184, a, a + 15.2, lo=90, hi=6000)) for a in (0.2, 12.6)], 1), 14)
    siren = cut(93110, 12.8, 19.4, lo=500, hi=2600); siren *= fade(len(siren), (0, -45), (2.5, -3), (4, 0), (6.6, -50))
    yield wrap(mix((far / far.std(), 0, 0), (place(siren / siren.std(), "hall", -3, -2), 4.0, -12, -0.5)), 14), 14


@sound("amb-office-60s", "loop", -35, 0, "a typing pool in 1962: machines near and far, bells, carriages, the room", foley=True)
def _(r):
    P, strikes = 14.0, (0.537, 0.811, 1.077, 1.592, 5.644, 6.774, 7.777, 9.058, 10.028, 14.468, 14.904, 15.953, 16.575, 18.198); parts = []
    for desk, (pan, level, far, pace, start) in enumerate(((-0.45, -4, 3800, 0.17, 0.2), (0.6, -7, 2900, 0.15, 1.1),
            (0.15, -11, 2000, 0.19, 0.6), (-0.8, -13, 1700, 0.16, 2.0))):
        t = start; key = [low(cut(360603, a - 0.012, a + 0.2, lo=110), far) for a in strikes]
        while t < start + P - 0.6:
            for _ in range(r.integers(5, 17)):
                k = key[r.integers(len(key))]
                parts.append((k / np.abs(key[2]).max(), t, level + r.uniform(-3, 1.5), pan + r.uniform(-.04, .04)))
                t += pace * r.choice([0.75, 1, 1, 1.3, 1.9], p=[.2, .35, .2, .17, .08])
            if r.random() < 0.34:
                parts += [(low(unit(cut(433596, 0, 0.3, lo=300)), far * 1.4), t - 0.4, level - 7, pan),
                        (low(unit(cut(318686, 0, 1.14, lo=170)), far), t + 0.25, level - 6, pan)]
                t += 1.5
            t += r.uniform(0.35, 1.5)
    dry = mix(*parts); room = ring(low(twin(371244, 0.4, 6.4, 15.2, lo=55), 2000), P)
    x = wrap(place(dry, "room", -4, -3), P); yield x + room / room.std() * x.std() * amp(-15), P


@sound("clock", "loop", -36, 0.05, "a clock ticks once a second: waiting, a deadline", foley=True)
def _(r):
    parts = [(tick := cut(339069, a - 0.03, a + 0.55, lo=140, hi=8500), k + 0.3 - peak(tick), r.uniform(-1.2, 0.4)) for k,
            a in enumerate((0.1, 1.102, 2.105, 3.107) * 3)]
    yield wrap(place(mix(*parts, (np.zeros(10), 11.99, 0)), wet=-11), 12), 12, 0.2, 0.3


@sound("projector", "loop", -35, 0.04, "a film projector runs: archive footage", foley=True)
def _(r): yield wrap(place(tame(ring(cut(244688, 2.0, 12.8, lo=90, hi=7500), 9.72), 5), wet=-9), 9.72), 9.72


# ------------------------------------------------------------------ faults
@sound("glitch", "machine", -29, 0.06, "a digital fault: a broken feed, a hack, a wrong number")
def _(r):
    for _ in range(4):
        parts, t = [], 0.0
        while t < 0.3:
            n = size(r.choice([0.008, 0.012, 0.018, 0.026, 0.04])); s = sec(n)
            what = r.choice(["hold", "buzz", "stutter", "gap", "tone"], p=[.3, .2, .25, .15, .1])
            if what == "hold": x = np.repeat(r.uniform(-1, 1, n), h := int(r.integers(9, 40)))[:n]
            elif what == "buzz": x = np.sign(np.sin(2 * np.pi * r.choice([73.4, 110, 146.8, 220]) * s)) * 0.6
            elif what == "tone": x = np.sin(2 * np.pi * hz(r.choice(["D6", "A6", "E6"])) * s) * np.sign(np.sin(2 * np.pi * 90 * s)) * 0.6
            elif what == "stutter": g = size(0.0055); x = np.tile(r.standard_normal(g) * np.hanning(g) * 0.7, n // g + 1)[:n]
            else: x = np.zeros(n)
            e = size(0.0008); x = x * np.minimum(1, np.minimum(np.arange(n), n - 1 - np.arange(n)) / e)
            parts.append((np.round(x * 12) / 12, t, r.uniform(-7, 0), r.uniform(-0.6, 0.6))); t += n / SR
        x = low(band(mix(*parts), 330, 7000, 1), 8000); yield place(warm(x, 2), wet=-16), 0.012


# ------------------------------------------------------------------ the kitchen table
@sound("roll", "kitchen", -30, 0.08, "an orange or a ball rolls over the table and comes to rest within a second; t is when it starts", foley=True)
def _(r):
    for a, f, turns in ((2.88, 0.7, 2.2), (2.65, 0.78, 2.6)):
        x = low(speed(cut(235605, a, a + 0.92 * f, lo=60), f), 2600); n = len(x); left = 1 - sec(n) * SR / n        # time left, 1 to 0
        x *= left ** 1.3 / (level(x[:, None], 250) + 1e-6)                     # evened out, then as loud as it is fast
        x *= (1 + 0.3 * np.cos(2 * np.pi * turns * (1 - left ** 2.4))) * fade(n, (0, -25), (0.04, 0), (n / SR, 0))     # one wobble a turn
        yield place(x + 0.6 * low(x, 250), wet=-18), start(x)


@sound("china", "kitchen", -29, 0.1, "a plate, a bowl or a cup is set down on the table: the rim, then all of it; t is the first knock", foley=True)
def _(r):
    rim, rest = cut(418523, 2.165, 2.35, lo=110), cut(418523, 2.352, 2.64, lo=110)
    for f, gap, second in ((1.0, 0.187, 0), (0.94, 0.13, -3)):
        x = speed(mix((rim * fade(len(rim), (0, 0), (gap, 0), (gap + 0.03, -30)), 0, 0), (rest, gap, second)).mean(1), f)
        x += 0.8 * high(x, 1500); n = len(x); x *= fade(n, (0, 0), (0.25, 0), (n / SR, -40)); yield place(low(x, 7000), wet=-14), start(x)


@sound("sugar", "kitchen", -37, 0.05, "a sugar lump is put on the pile or on the cloth; short enough for quick rows", foley=True)
def _(r):
    for a, f in ((1.1819, 1.2), (1.5724, 1.3), (1.9399, 1.1), (2.5990, 1.25)):                 # chalk on a board, tap by tap
        x = low(speed(cut(398491, a - 0.004, a + 0.036, lo=450), f), 8000); n = len(x)
        yield x * fade(n, (0, 0), (0.008, 0), (0.02, -20), (n / SR, -65)), peak(x)


@sound("timer", "kitchen", -37, 0.06, "a wind-up egg timer for exactly one second, 4 ticks; t is the first tick, so use one every second", foley=True)
def _(r): yield place(speed(cut(142593, 0.029, 0.96, lo=200, hi=10000), 0.931), wet=-20), 0.045 / 0.931      # as recorded, 7 % slower


@sound("timer-ring", "kitchen", -28, 0.15, "the egg timer rings: a small bell with a clapper, short and friendly; t is the first stroke", foley=True)
def _(r):
    x = low(speed(cut(188032, 0.305, 1.107, lo=300), hz("C7") / 2479), 2600); n = len(x)               # C, and its loud overtone is an E
    yield place(x * fade(n, (0, 0), (0.55, 0), (0.9, -45), (n / SR, -60)), wet=-18), start(x)


@sound("scrape", "kitchen", -32, 0.05, "a table knife spreads butter on toast, one stroke there and one back; t is when it starts", foley=True)
def _(r):
    there, back = speed(cut(398396, 0.30, 0.78, lo=300, hi=8000), 0.92), speed(cut(413720, 0.0, 0.35, lo=400, hi=8000), 0.82)
    n = len(there); there *= fade(n, (0, -10), (0.02, 12), (0.12, 11), (0.22, 8), (0.3, 0), (n / SR, 0))          # the clip starts too softly
    x = mix((unit(there), 0, 0), (unit(back), 0.43, -7)).mean(1); n = len(x)
    yield tame(x * fade(n, (0, 0), (0.72, 0), (n / SR, -45)), 4), 0.04


@sound("scissors", "kitchen", -31, 0.06, "one snip of scissors through paper; t is when the blades close", foley=True)
def _(r):
    for a, b in ((0.71, 0.90), (2.01, 2.19)):
        x = warm(cut(81119, a, b, lo=300, hi=8000), 1.5); n = len(x)
        yield x * fade(n, (0, -20), (0.02, 0), (n / SR - 0.08, 0), (n / SR, -45)), peak(x)


@sound("peel", "kitchen", -31, 0.06, "an orange is peeled: the skin gives at t, then a long soft tear with a squeak in it", foley=True)
def _(r):
    x = speed(cut(365518, 4.53, 5.44, lo=300, hi=8000), 0.75); x *= fade(len(x), (0, -6), (0.22, -6), (0.3, 0), (len(x) / SR, 0))
    squeak = cut(330247, 1.09, 1.22, lo=500, hi=5000)
    x = mix((unit(x), 0, 0), (unit(speed(squeak, 0.75)), 0.42, -3), (unit(speed(squeak, 0.65)), 0.85, -6)).mean(1); n = len(x)
    x *= fade(n, (0, -25), (0.02, 0), (n / SR - 0.2, 0), (n / SR, -40)); yield low(x, 6500), start(x)


@sound("jar", "kitchen", -29, 0.1, "a glass jar is set down on the table", foley=True)
def _(r):
    for a, b in ((0.225, 0.52), (1.155, 1.50)):
        x = low(cut(353105, a, b, lo=150), 7500); n = len(x); yield x * fade(n, (0, 0), (0.18, 0), (n / SR, -50)), peak(x)


@sound("towel", "kitchen", -30, 0.08, "a tea towel is pulled off: a short soft rush of cloth, loudest at t", foley=True)
def _(r):
    for f in (1.0, 1.15):
        x = cut(389170, 0.05, 0.55, lo=90); x = speed(x + 0.5 * high(x, 1200), f); n = len(x)
        x *= fade(n, (0, -25), (0.06, 0), (n / SR - 0.15, 0), (n / SR, -40)); yield x, peak(x, 40)


@sound("cutter", "kitchen", -27, 0.08, "a pastry cutter goes through paper or dough: a small crunch, then a dull press; t is the press", foley=True)
def _(r):
    crunch = cut(343098, 0.15, 0.45, lo=300, hi=8000); crunch *= fade(len(crunch), (0, -14), (0.15, 0), (0.21, -2), (0.3, -30))
    metal = speed(cut(337225, 0.0, 0.4, lo=90), 0.6); metal *= fade(len(metal), (0, 0), (0.12, 0), (0.22, -30), (0.66, -60))
    press = (unit(metal), 0), (unit(cut(344149, 0.06, 0.34, lo=60)), -10)
    yield place(low(mix((unit(crunch), 0, -5), (land(0.1, *press), 0.09, 0)), 6000), wet=-16), 0.19


@sound("cork", "kitchen", -30, 0.1, "a cork comes out, or a pin goes into one: a small soft pop", foley=True)
def _(r):
    for f in (1.0, 1.12):
        x = low(speed(cut(381399, 12.53, 12.68, lo=140), f), 5500); n = len(x); yield x * fade(n, (0, 0), (0.05, 0), (n / SR, -45)), peak(x)


# ================================================================== finishing and files
def weigh(x):
    """The K-weighting filter of a loudness meter (ITU-R BS.1770, 48 kHz)."""
    return sosfilt([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, 0.73248077421585],
                    [1, -2, 1, 1, -1.99004745483398, 0.99007225036621]], x, axis=0)


def loudness(x, window=0.2):
    """LUFS of the loudest `window` seconds."""
    e = np.concatenate([np.zeros(size(window)), (weigh(x) ** 2).sum(1), np.zeros(size(window))]); c = np.cumsum(e)
    return -0.691 + 10 * np.log10((c[size(window):] - c[:-size(window)]).max() / size(window) + 1e-20)


def finish(x, front):
    """Common end of the line: stereo, no DC, nothing harsh on top, room before the hit, tail to silence, fades."""
    x = np.repeat(x[:, None], 2, 1) if x.ndim == 1 else x
    x = low(high(np.concatenate([np.zeros((size(front), 2)), x, np.zeros((size(0.02), 2))]), 24), 13500)
    e = np.sqrt(np.convolve((x ** 2).max(1), np.ones(480) / 480, "same")); end = np.nonzero(e > e.max() * amp(-58))[0][-1] + size(0.012)
    x = x[: min(len(x), end)].copy(); a, b = size(0.006), min(len(x) // 3, size(0.03) + len(x) // 12)
    x[:a] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))[:, None]; x[-b:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b))[:, None]
    return x


def unroll(x, overlap=1.0):
    """One turn of a loop plus a second of the next, with straight fades: copies started one period apart add up to exactly
    the steady bed, and a single copy comes and goes softly."""
    k = size(overlap); x = np.repeat(x[:, None], 2, 1) if x.ndim == 1 else x
    y = low(high(np.concatenate([x, x, x[:k]]), 24), 13500)[len(x):]; y[:k] *= np.linspace(0, 1, k)[:, None]; y[-k:] *= np.linspace(1, 0, k)[:, None]
    return y


def origin(k):
    by, what = CLIPS[k]; return f"freesound {k} by {by} (CC0)" if isinstance(k, int) else f"sonic-pi CC0 sample {k}.flac (freesound {what} by {by})"


def build(name):
    s = LIB[name]; before = {k: len(v) for k, v in USED.items()}; loop = s["kind"] == "loop"; takes = list(s["make"](rng(name)))
    if loop: x, turn, *beat = takes[0]; overlap, hit = beat or (1.0, 0.0); out, how = [unroll(x, overlap)], lambda x: loudness(x, len(x) / SR)
    else: hit = max(h for _, h in takes) + PRE; out, how = [finish(x, hit - h) for x, h in takes], loudness
    out = [x * amp(-20 - how(x)) for x in out]; g = 0.7 / max(np.abs(x).max() for x in out); out = [x * g for x in out]
    for p in OUT.glob("*"):
        if re.fullmatch(name + r"-\d+\.(flac|ogg)", p.name): p.unlink()
    files = [f"{name}-{k + 1}" for k in range(len(out))]
    for f, x in zip(files, out): write(OUT / f, x, 0.18 if loop else 0.38)
    clips = [k for k, v in USED.items() if len(v) > before.get(k, 0)]; made = [] if s["foley"] else ["synthesis"]
    row = dict(files=files, gain=round(float(s["level"] - np.mean([how(x) for x in out])), 1), peak=round(hit, 4), send=s["send"],
            kind=s["kind"], use=s["use"],
               source=" + ".join(made + [origin(k) for k in clips]))
    if loop: row["loop"] = turn
    return row


REVERSED = bytes(int(f"{i:08b}"[::-1], 2) for i in range(256))


def vorbis(p, x, rate, quality):
    """Ogg Vorbis, fed a second at a time because the encoder fails on one large block. The encoder gives every file a
    random serial number: it is set to 1 here and the page checksums are repaired, so a rebuild changes no byte in git."""
    with sf.SoundFile(p, "w", rate, x.ndim, format="OGG", subtype="VORBIS", compression_level=1 - quality) as f:
        for i in range(0, len(x), rate): f.write(x[i: i + rate])
    d, at = bytearray(p.read_bytes()), 0
    while at < len(d):
        end = at + 27 + d[at + 26]; end += sum(d[at + 27: end]); d[at + 14: at + 18], d[at + 22: at + 26] = b"\1\0\0\0", bytes(4)
        crc = zlib.crc32(d[at: end].translate(REVERSED), 0xFFFFFFFF) ^ 0xFFFFFFFF      # Ogg reads bits in the other order than zlib
        d[at + 22: at + 26] = crc.to_bytes(4, "big").translate(REVERSED); at = end
    p.write_bytes(d)


def write(p, x, quality):
    """Short sounds stay lossless, because a codec smears a sharp attack. Long ones become Ogg Vorbis."""
    if len(x) < size(0.3): sf.write(p.with_suffix(".flac"), x, SR, subtype="PCM_16")
    else: vorbis(p.with_suffix(".ogg"), x, SR, quality)


# ================================================================== the source recordings
def fetch(folder):
    """Download the originals that are not in the folder yet. FSD50K mirrors Freesound clips under their own licence."""
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True)
    for k in CLIPS:
        if k in KEPT: continue
        p = folder / f"{k}.wav"
        for part in ("dev", "eval"):
            if isinstance(k, str) or p.exists(): break
            url = f"https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{part}/{k}.wav"
            try: p.write_bytes(urllib.request.urlopen(url, timeout=90).read())
            except urllib.error.HTTPError: pass


def keep():
    """Write sfx/src: every recording at its own level, with the seconds no recipe reads blanked. Times stay
    those of the original clip, and silence costs nothing. Long beds and DULL clips get by with half the rate and a lower quality.
    With --add only the new recordings are written; an old one is a cut already, so a new sound may use the seconds it holds and no others."""
    SRC.mkdir(exist_ok=True)
    for p in SRC.glob("*"):
        if not KEPT: p.unlink()
    for k, spans in USED.items():
        if k in KEPT:
            for a, b in spans:
                if (np.abs(clip(k)[size(a): size(b)]) < 1e-6).mean() > 0.2: sys.exit(f"sfx/src/{k}.ogg does not hold the seconds {a} to {b}: --fetch cuts it again")
            continue
        x, sr = sf.read(original(k), always_2d=True); x = x.mean(1); y = np.zeros(len(x)); end = 0
        for a, b in spans: i, j = max(0, int((a - 0.03) * sr)), int((b + 0.03) * sr); y[i: j] = x[i: j]; end = max(end, j)
        if (y != 0).sum() < 8 * sr and k not in DULL: vorbis(SRC / f"{k}.ogg", y[:end], sr, QUALITY.get(k, 0.5))
        else: vorbis(SRC / f"{k}.ogg", resample_poly(y[:end], 1, 2), sr // 2, 0.2)


# ================================================================== measuring what is on disk
def read(f): return sf.read(next(p for p in (OUT / f"{f}.flac", OUT / f"{f}.ogg") if p.exists()), always_2d=True)


def level(x, ms):
    """Loudness envelope: a running average of the weighted power, as an amplitude."""
    k = size(ms / 1000); c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), (weigh(x) ** 2).sum(1), np.zeros(k - k // 2)]))
    return np.sqrt(np.maximum(0, c[k:] - c[:-k])[: len(x)] / k)


def alike(x, y):
    """Largest correlation of two takes at any offset, 0 to 1."""
    n = 2 * max(len(x), len(y)); a, b = np.fft.rfft(x[:, 0], n), np.fft.rfft(y[:, 0], n)
    return np.abs(np.fft.irfft(a * np.conj(b))).max() / np.sqrt((x[:, 0] ** 2).sum() * (y[:, 0] ** 2).sum())


def seam(x, period):
    """Lay copies one period apart. Returns how far the level around the join strays outside the rest of the bed, in dB, and
    the largest step at the join next to the largest steps elsewhere."""
    n = size(period); y = np.zeros((3 * n + len(x), 2))
    for k in range(4): y[k * n: k * n + len(x)] += x
    y = y[n: 3 * n]; lev = 20 * np.log10(level(y, 400)[size(0.3): -size(0.3): 480] + 1e-9); mid = len(lev) // 2
    near, rest = lev[mid - 60: mid + 60], np.delete(lev, slice(mid - 60, mid + 60))
    step = np.abs(np.diff(y, axis=0)).max(1)
    return max(near.max() - rest.max(), rest.min() - near.min()), step[n - 96: n + 96].max() / np.quantile(step, 0.9999)


def check(names=()):
    """One line per sound, then a list of faults. Levels are those in the finished mix, beside a voice at -17 LUFS."""
    idx, bad = json.loads((OUT / "index.json").read_text()), []
    bad += [f"{k}: not in index.json" for k in names or LIB if k not in idx]
    print(f"{'sound':18s} takes  secs   level   peak  attack  to -20 dB  centre  hit at")
    for name, m in idx.items():
        if names and name not in names: continue
        rows, seen, loop = [], [], m.get("loop")
        for f in m["files"]:
            x, sr = read(f); top = np.abs(x).max(); e = level(x, 5); at = int(e.argmax()); hit = size(m["peak"]); up = e[: at + 1] / e[at]
            begin, onset, full = (np.nonzero(up > q)[0][0] for q in (0.1, 0.3, 0.9)); fall = np.nonzero(e[at:] > 0.1 * e[at])[0][-1]
            power, freq = (np.abs(np.fft.rfft(x, axis=0)) ** 2).sum(1), np.fft.rfftfreq(len(x), 1 / SR)
            loud = loudness(x, len(x) / SR if loop else 0.2) + m["gain"]; peaks = 20 * np.log10(top) + m["gain"]
            rows.append((len(x) / SR, loud, peaks, (full - begin) / 48, fall / 48, (freq * power).sum() / power.sum()))
            rules = {
                "not 48 kHz stereo": sr != SR or x.shape[1] != 2,
                "clipped": top > 0.9 or np.convolve((np.abs(np.diff(x[:, 0])) < 2e-5) & (np.abs(x[1:, 0]) > 0.9 * top), np.ones(8)).max() > 7,
                "DC offset": np.abs(x.mean(0)).max() > 0.001,
                "starts or ends with a step": max(np.abs(x[:48]).max(), np.abs(x[-48:]).max()) > 0.01 * top,
                "tail cut off": not loop and e[-960:].max() > 0.02 * e[at],
                "harsh, too much above 10 kHz": power[freq > 10000].sum() > 0.05 * power.sum(),
                f"nothing happens at the hit, {m['peak']} s": not loop and not (onset / SR - 0.03 < m["peak"] < at / SR + 0.035 or e[hit - 480: hit + 1440].max() > 2 * e[max(0, hit - 2400): max(1, hit - 720)].min()),
                "peaks too close to the voice": peaks > -7,
                "nearly the same as another take": any(alike(x, y) > 0.97 for y in seen),
                "audible join": bool(loop) and (lambda gap, step: gap > 0.5 or step > 2)(*seam(x, loop))}
            bad += [f"{f}: {text}" for text, broken in rules.items() if broken]; seen.append(x)
        r = np.array(rows); a = r.mean(0)
        print(f"{name:18s} {len(r):3d} {a[0]:7.2f} {a[1]:7.1f} {r[:, 2].max():6.1f} {a[3]:5.0f} ms {a[4]:7.0f} ms {a[5]:6.0f}  {m['peak']:7.3f}")
    total = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file()) / 1e6
    print(f"{len(idx)} sounds, {sum(len(m['files']) for m in idx.values())} files, {total:.2f} MB with sources")
    if total > 12: bad.append("the library is over 12 MB")    # 5 until December 2026, when five films brought 50 sounds of their own
    print("\n".join(["FAULTS"] + bad) if bad else "no faults"); return not bad


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0]); ap.add_argument("names", nargs="*")
    ap.add_argument("--check", action="store_true"); ap.add_argument("--fetch", metavar="DIR"); ap.add_argument("--add", metavar="DIR"); a = ap.parse_args()
    if a.check: sys.exit(not check(a.names))
    OUT.mkdir(exist_ok=True); names = a.names or list(LIB); idx = json.loads((OUT / "index.json").read_text()) if (OUT / "index.json").exists() else {}
    if a.add: names = [k for k in names if k not in idx]; KEPT.update(int(p.stem) if p.stem.isdigit() else p.stem for p in SRC.glob("*.ogg"))
    if a.fetch or a.add:                             # one dry run to learn which seconds are used, then build from the cuts
        global FULL; FULL = a.fetch or a.add; fetch(FULL)
        for name in LIB if a.fetch else names: list(LIB[name]["make"](rng(name)))
        keep(); FULL = None; clip.cache_clear()
    for name in names:
        m = idx[name] = build(name); print(f"{name:18s} {len(m['files']):2d} takes  gain {m['gain']:6.1f} dB  hit at {m['peak']:.3f} s", flush=True)
    new = OUT / "index.json.new"; new.write_text(json.dumps({k: idx[k] for k in LIB if k in idx}, indent=1) + "\n")
    os.replace(new, OUT / "index.json")              # in one move, because a film may be reading it


sys.modules.setdefault("sfx", sys.modules[__name__])   # sfx_worlds registers its sounds in this very module, also when it runs as a script
import sfx_worlds                                      # noqa: E402,F401  it needs everything above

if __name__ == "__main__":
    main()
