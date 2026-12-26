#!/usr/bin/env python3
"""Five more beds, one for each of five films that live in a world of their own. With closed eyes you should know which film it is.
The tools are those of music.py, which also builds and measures these:

    python studio/audio/music.py omnibus        # build one
    python studio/audio/music.py --check        # measure all that are on disk

omnibus      The Form. The tune of a small bus company. In every eight bars there is one beat too many: the bus waits, with its door open
parlour      The Album. A waltz of 1909 for guitar, pump organ and a fiddle by the window. In B somebody from today moves in downstairs
lanterns     The Paper House. Six keys on a music box, and a clock that is right while the music is a little fast
fiveday      The Quilt. Five beats for five working days. Patches of different length, sewn together in B
fieldnotes   The Field Guide. Five quick notes that flit from one instrument to the next. One of them is wrong, once

What a scene can ask for:

    s.music('omnibus', t, { fade: .05 })                the intro, then A B C round and round. Every intro begins with a stroke: a long fade would swallow it
    s.music('omnibus', t, { section: 'short', fade: .05 })   eight bars with an ending of their own, for a ride between two films
    s.music('lanterns', t, { section: 'C*' })           with a star: this section alone goes round, as long as the scene lasts
    s.music('parlour', t, { hit: ['last', 'phrase'] })  the last chord falls on that word, and then it is over
    s.musicStems('phrase', { lead: 0 }, 2)              a player stops for a while
    s.music('fiveday', t, { section: 'C*', stems: { drums: 0, keys: 0 } })      the hand alone, without the machine that comes back at the end of C

Besides the sections, hit knows single moments: `last` in every bed, `wait` in omnibus (the bus stands), `wrong` in fieldnotes (the wrong
note), `so` in parlour (the fiddle comes in with that word), `snip` in fiveday (the thread is cut), `short_wait` and `short_last`.
What a stem is, is written above its notes in every bed. Which sections may go round alone stands in bed.json as `holds`."""
from __future__ import annotations

import math, re, zlib

import numpy as np
from scipy.ndimage import uniform_filter1d

from music import ROOMS, SR, Song, bass, bend, chord, chorus, cut, drift, fade, fx, high, hz, kick, line, mallet, peak, pitch, pluck, rhodes, soundfont, steps, stereo, sub, svf, verb, width

# seconds to -60 dB, delay, how much longer the lows and the highs last, early reflections, seconds to build up, band
ROOMS |= dict(depot=(0.55, 0.004, 1.05, 0.45, 1.1, 0.003, (150, 6500)),          # a hall with a concrete floor and one bus in it
              boards=(0.62, 0.007, 1.5, 0.34, 1.0, 0.005, (90, 4800)),            # a parlour with a wooden floor and curtains
              harbour=(2.2, 0.045, 1.0, 0.55, 0.25, 0.02, (260, 9000)),           # an empty house at night
              cloth=(0.30, 0.004, 0.9, 0.38, 0.8, 0.003, (140, 6000)),            # a sewing room full of fabric
              meadow=(0.95, 0.018, 0.7, 0.75, 0.35, 0.012, (300, 11000)))         # open air: hardly any lows come back


# ================================================================== players
def noise(rng, n, lo, hi, order=2): return cut(rng.standard_normal(max(8, n)), lo, hi, order)


def ping(n, f, tau, rng=None, a=1.0, ph=0.0):
    t = np.arange(n) / SR; return a * np.sin(2 * np.pi * f * t + ph) * np.exp(-t / tau)


_nature = {}


def nature(bank, program, pitches):
    """What a sampled instrument does by itself, key by key: how loud it is in dB, how many seconds it needs to speak, and how many cents it
    is out of tune. A player hears that and corrects it."""
    new = sorted({p for p in pitches if (bank, program, p) not in _nature})
    if new:
        x = soundfont([(k * 0.9, 0.6, p, 0.6) for k, p in enumerate(new)], bank, program, int((len(new) * 0.9 + 0.5) * SR)).mean(1).astype(np.float64)
        for k, p in enumerate(new):
            w = x[int(k * 0.9 * SR): int((k * 0.9 + 0.36) * SR)]; e = np.sqrt(np.maximum(1e-14, uniform_filter1d(w ** 2, int(0.008 * SR)))); y = x[int((k * 0.9 + 0.06) * SR): int((k * 0.9 + 0.6) * SR)]
            X = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); near = [np.where((f > hz(p) * h * 0.97) & (f < hz(p) * h * 1.03))[0] for h in range(1, 7)]; top = np.array([i[np.argmax(X[i])] for i in near])
            cents = 1200 * np.log2(f[top] / (hz(p) * np.arange(1, 7))); weight = np.sqrt(X[top]); weight[0] *= 1 if p > 55 else 0.3; o = np.argsort(cents); c = np.cumsum(weight[o])        # six partials vote: the lowest one of a bass leans towards the wood of the body
            _nature[bank, program, p] = 10 * math.log10(float((w ** 2).mean()) + 1e-14), float(np.argmax(e > 0.5 * e.max())) / SR, float(np.clip(cents[o][np.searchsorted(c, c[-1] / 2)], -20, 20))
    return {p: _nature[bank, program, p] for p in set(pitches)}


def corrected(ns, bank, program, share=0.85, early=0.85):
    """Performed notes with the instrument's own unevenness taken out, in loudness and in time. The sound font follows the square of the velocity."""
    own = nature(bank, program, [n[2] for n in ns]); mid = float(np.median([own[n[2]][0] for n in ns])); return [(max(0.0, t - own[p][1] * early), d + own[p][1] * early, p, float(np.clip(v * 10 ** ((mid - own[p][0]) * share / 40), 0.05, 1))) for t, d, p, v in ns]


def in_tune(ns, bank, program): own = nature(bank, program, [n[2] for n in ns]); return [(max(0.0, t - 0.004), "tune", -0.9 * own[p][2]) for t, _, p, _ in ns]


def struck(s, notes, program, bank=0, jitter=0.006, late=0.0, strum=0.004, sustain=(), line=False):
    """Song.sampled for plucked and struck instruments, evened out. line: one note at a time, so that every note can be tuned as well."""
    s.score.append((f"preset {bank}:{program}", notes)); s.used.add(f"preset {bank}:{program}"); ns = corrected(s.human(notes, jitter, late, strum), bank, program); return soundfont(ns, bank, program, s.n, [(s.sec(b), v) for b, v in sustain], in_tune(ns, bank, program) if line else ())


def phrases(ns, gap=0.14):
    """Performed notes [(t, d, p, v)] in groups that are played on one breath."""
    out = [[ns[0]]] if ns else []
    for a, b in zip(ns, ns[1:]): out.append([b]) if b[0] - (a[0] + a[1]) > gap else out[-1].append(b)
    return out


def wind(s, notes, program, dark=1800, lean=0.35, jitter=0.010, late=0.0, breath=0.02, air=(500, 3800), bank=0, tail=0.08, short=0.94, att=0.014, early=0.85):
    """One wind player, or one bow. The sampled instrument supplies the tone, this supplies the player: every note leans in and gives way,
    a phrase has a middle, louder is brighter, and before a phrase there is a little air. Neighbouring notes come from two copies of the
    instrument, so that one can be faded into the next. short: how much of a note's length is played."""
    s.score.append((f"preset {bank}:{program}", notes)); s.used.add(f"preset {bank}:{program}"); ns = [(t, d * short, p, v) for t, d, p, v in s.human(notes, jitter, late, 0)]; rng = np.random.default_rng(zlib.crc32(repr(notes[:3]).encode()) ^ s.seed)
    nature(bank, program, [n[2] for n in ns]); out, bright, hiss, i = np.zeros(s.n, np.float32), np.zeros(s.n, np.float32), np.zeros(s.n, np.float32), 0; g = np.zeros((2, s.n), np.float32)
    for ph in phrases(ns):
        a0, a1 = ph[0][0], ph[-1][0] + ph[-1][1]; m = int(0.24 * SR); i0 = int(a0 * SR) - int(0.20 * SR); b = max(0, -i0); w = noise(rng, m, *air) * np.interp(np.linspace(0, 1, m), [0, 0.7, 0.86, 1], [0, 1, 0.35, 0]); w = w[b: b + max(0, s.n - i0 - b)]; hiss[i0 + b: i0 + b + len(w)] += w * breath * ph[0][3]
        for k, (t, d, p, v) in enumerate(ph):
            nxt = ph[k + 1][0] if k + 1 < len(ph) else t + d; end = max(t + d, nxt if nxt - t - d < 0.05 else 0); t0 = max(0.0, t - att / 2); a, j = int(t0 * SR), min(s.n, int((end + tail) * SR)); x = np.arange(j - a) / SR; u = x / max(0.05, end - t0)
            arc = 0.86 + 0.14 * math.sin(math.pi * np.clip((t - a0) / max(0.4, a1 - a0) + 0.15, 0, 1)); long = np.clip((d - 0.25) / 0.6, 0, 1)
            shape = np.interp(u, [0, 0.28, 0.65, 1.0], [1 - lean * long, 1, 1 - 0.25 * long, 1 - 0.55 * long - 0.15]) * np.clip(1 - (x - (end - t0)) / tail, 0, 1) ** 1.5 * (0.5 - 0.5 * np.cos(np.pi * np.clip(x / att, 0, 1))); g[i % 2, a:j] = np.maximum(g[i % 2, a:j], shape * arc); i += 1
    for side in (0, 1):
        if ns[side::2]: one = corrected([(t, d + tail, p, v) for t, d, p, v in ns[side::2]], bank, program, early=early); out += soundfont(one, bank, program, s.n, (), in_tune(one, bank, program)).mean(1) * g[side]
    return (svf(out, dark * (0.40 + 0.85 * g.max(0)), 0.6) + hiss * float(np.abs(out).max())).astype(np.float32)


def reed(f, dur, vel, rng, ranks=((1, 1.0, 0.0), (1.0, 0.7, 1.4), (2, 0.22, -0.8)), dark=900, att=0.075, rel=0.10):
    """Free reeds in a wooden box, one per rank (octave, level, hertz off). A reed needs a moment to speak and starts a little flat."""
    n = int((dur + rel) * SR); t = np.arange(n) / SR; out = np.zeros(n); own = np.random.default_rng(int(round(f * 10)))        # every reed has its own voice, and keeps it
    for octave, level, off in ranks:
        fr = f * octave + off; ph = 2 * np.pi * np.cumsum(fr * (1 - 0.007 * np.exp(-t / 0.045))) / SR
        for k in range(1, 26):
            if fr * k > 5200: break
            a = level * k ** -0.75 * math.exp(-((fr * k / dark) ** 1.15)) * 10 ** (own.normal(0, 2.2) / 20) * (1 + 0.5 * math.exp(-((fr * k - 430) / 170) ** 2)); speak = att * (0.7 + 0.16 * k)
            out += a * np.sin(k * ph + own.uniform(0, 6.28)) * (1 - np.exp(-t / speak * 2.2))
    return (out * fade(n, 0.02, rel, dur) * (0.4 + 0.6 * vel)).astype(np.float32)


def bellows(s, x, rate=1.05, depth=0.13, wow=2.0, seed=5):
    """Two feet on the pedals: the wind goes up and down a little, and the pitch with it. Everything that sounds shares the same bellows."""
    n = len(x); t = np.arange(n) / SR; w = np.sin(2 * np.pi * rate * t + 0.9 * drift(n, np.random.default_rng(seed), 0.6)); c = math.log(2) / 1200
    return (bend(x, 0.004 + wow * c / (2 * np.pi * rate) * w) * (1 + depth * w)[:, None if x.ndim > 1 else ...]).astype(np.float32)


# ------------------------------------------------------------------ things in the office of a bus company
def punch(f, dur, vel, rng):
    """A conductor's ticket punch: the jaws meet, the paper gives, the spring throws them open again."""
    n = int(0.16 * SR); q = rng.uniform(0.97, 1.03); out = np.zeros(n)
    def at(ms, y): i = int(ms * rng.uniform(0.92, 1.08) * SR / 1000); m = min(len(y), n - i); out[i: i + m] += y[:m]
    k = int(0.05 * SR); shut = noise(rng, k, 4200, 13000) * np.exp(-np.arange(k) / (0.0035 * SR)) * 0.9 + sum(ping(k, r * q, d, a=a) for r, d, a in ((4650, 0.010, 0.35), (6900, 0.008, 0.30), (9300, 0.005, 0.22)))
    at(0, noise(rng, k, 2500, 9000) * np.exp(-np.arange(k) / (0.0016 * SR)) * 0.35); at(17, shut * (0.5 + vel)); at(74, shut * 0.30 * vel)
    return (out * fade(n, 0.0003, 0.02) * vel).astype(np.float32)


def stamp(f, dur, vel, rng, pad=False):
    """A date stamp. pad: down on the ink pad, soft. Otherwise on the form, with the desk under it."""
    n = int(0.30 * SR); t = np.arange(n) / SR; q = rng.uniform(0.97, 1.03)
    if pad: x = np.sin(2 * np.pi * np.cumsum(74 + 30 * np.exp(-t / 0.018)) / SR) * np.exp(-t / 0.050) + noise(rng, n, 180, 900) * np.exp(-t / 0.014) * 0.55
    else: x = np.sin(2 * np.pi * np.cumsum((88 + 60 * np.exp(-t / 0.012)) * q) / SR) * np.exp(-t / 0.060) * 0.9 + ping(n, 236 * q, 0.030, a=0.45) + ping(n, 415 * q, 0.017, a=0.30) + noise(rng, n, 500, 2600) * np.exp(-t / 0.006) * 0.7 + noise(rng, n, 5000, 11000) * np.exp(-t / 0.004) * 0.25
    return (np.tanh(1.3 * x) * fade(n, 0.0008, 0.05) * vel ** 1.2).astype(np.float32)


def stamp_pad(f, dur, vel, rng): return stamp(f, dur, vel, rng, pad=True)


def carriage(f, dur, vel, rng):
    """The carriage of a typewriter goes home: the ratchet runs, faster and faster, and it lands on `dur`."""
    n = int((dur + 0.25) * SR); out = np.zeros(n); t = 0.03; run = max(0.12, dur - 0.05)
    while t < run:
        u = t / run; k = int(0.012 * SR); i = int(t * SR); m = min(k, n - i); out[i: i + m] += (noise(rng, k, 4800, 12000) * np.exp(-np.arange(k) / (0.0012 * SR)) + ping(k, rng.uniform(5200, 6100), 0.002, a=0.5))[:m] * (0.25 + 0.75 * u) * rng.uniform(0.7, 1.1); t += 0.040 - 0.017 * u
    roll = noise(rng, n, 350, 900) * np.interp(np.arange(n) / SR, [0, run, run + 0.03], [0.0, 0.16, 0]); i = int(dur * SR); k = n - i; tt = np.arange(k) / SR
    out[i:] += (np.sin(2 * np.pi * np.cumsum(150 + 60 * np.exp(-tt / 0.01)) / SR) * np.exp(-tt / 0.035) + ping(k, 392, 0.022, a=0.4) + noise(rng, k, 4500, 11000) * np.exp(-tt / 0.004) * 0.5) * 0.9
    return ((out + roll) * fade(n, 0.002, 0.04) * vel).astype(np.float32)


def typebar(f, dur, vel, rng):
    n = int(0.06 * SR); t = np.arange(n) / SR; q = rng.uniform(0.92, 1.08)
    x = noise(rng, n, 4500, 11000) * np.exp(-t / 0.0022) + ping(n, 300 * q, 0.010, a=0.35) + ping(n, 5600 * q, 0.004, a=0.35)
    return (x * fade(n, 0.0003, 0.01) * vel ** 1.2).astype(np.float32)


def cord(f, dur, vel, rng):
    """The bell in a bus: a plunger throws a little hammer at a steel cup. Once: stop. Twice: go."""
    n = int(1.1 * SR); x = sum(ping(n, f * r, d, a=a, ph=rng.uniform(0, 1)) for r, d, a in ((1, 0.16, 1.0), (1.004, 0.13, 0.5), (2.71, 0.085, 0.55), (5.15, 0.030, 0.30))); k = int(0.02 * SR)
    x[:k] += noise(rng, k, 3000, 9000) * np.exp(-np.arange(k) / (0.0015 * SR)) * 0.5; return (x * fade(n, 0.0004, 0.05) * vel).astype(np.float32)


def idle(f, dur, vel, rng):
    """A diesel standing still, four cylinders, none of them quite like the others. It shakes the bodywork, and the bodywork is tuned to f."""
    n = int((dur + 0.5) * SR); out = np.zeros(n); t, k, own = 0.0, 0, rng.uniform(0.6, 1.1, 4); m = int(0.16 * SR); shake = sum(ping(m, f * r, d, a=a, ph=0.3 * i) for i, (r, d, a) in enumerate(((0.5, 0.030, 0.6), (1, 0.050, 1.0), (1.5, 0.034, 0.5), (2, 0.026, 0.35), (4, 0.012, 0.14))))
    while t < dur + 0.3:
        i = int(t * SR); j = min(m, n - i); out[i: i + j] += shake[:j] * own[k % 4] * rng.uniform(0.85, 1.15); t += 4 / f * rng.uniform(0.985, 1.015); k += 1
    return (cut(out, 35, 900, 1) * fade(n, 0.35, 0.45, dur) * vel).astype(np.float32)


# ------------------------------------------------------------------ a parlour, a paper house at night, a sewing room, a meadow
def heel(f, dur, vel, rng):
    """A boot heel on floorboards: the board gives, the space under it answers."""
    n = int(0.45 * SR); t = np.arange(n) / SR; q = rng.uniform(0.95, 1.05)
    x = np.sin(2 * np.pi * np.cumsum((62 + 38 * np.exp(-t / 0.014)) * q) / SR) * np.exp(-t / 0.075) + ping(n, 147 * q, 0.038, a=0.5) + ping(n, 233 * q, 0.022, a=0.28) + noise(rng, n, 250, 1300) * np.exp(-t / 0.007) * 0.45
    return (np.tanh(1.2 * x) * fade(n, 0.001, 0.08) * vel ** 1.2).astype(np.float32)


def creak(f, dur, vel, rng):
    """A chair on a wooden floor takes somebody's weight: a slow row of tiny slips, each of them ringing in the wood."""
    n = int((dur + 0.1) * SR); out = np.zeros(n); t = 0.0; m = int(0.03 * SR)
    while t < dur:
        u = t / dur; k = int(t * SR); j = min(m, n - k); y = ping(m, 310 + 90 * u, 0.006, a=1.0) + ping(m, 720 + 160 * u, 0.004, a=0.5) + noise(rng, m, 1500, 4000) * np.exp(-np.arange(m) / (0.001 * SR)) * 0.25
        out[k: k + j] += y[:j] * math.sin(math.pi * u) ** 0.7 * rng.uniform(0.5, 1); t += (0.016 + 0.03 * abs(u - 0.55) ** 1.2) * rng.uniform(0.8, 1.25)
    return (out * fade(n, 0.01, 0.05, dur) * vel).astype(np.float32)


def escape(f, dur, vel, rng):
    """A wall clock in a wooden case. f says which side the pendulum is on: tick is a little higher and nearer than tock."""
    n = int(0.22 * SR); t = np.arange(n) / SR; tock = f < 200; q = (0.86 if tock else 1.0) * rng.uniform(0.996, 1.004); out = np.zeros(n)
    x = ping(n, 1180 * q, 0.011, a=0.5) + ping(n, 655 * q, 0.022, a=0.8) + ping(n, 208 * q, 0.034, a=0.7) + noise(rng, n, 4500, 10000) * np.exp(-t / 0.0016) * 0.55 + noise(rng, n, 700, 2200) * np.exp(-t / 0.004) * 0.3
    out += x * (0.8 if tock else 1.0); k = int(0.021 * SR); out[k:] += x[:-k] * 0.16; return (out * fade(n, 0.0004, 0.04) * vel).astype(np.float32)


def paper(f, dur, vel, rng):
    """A foot of paper on a floor of card."""
    n = int(0.10 * SR); t = np.arange(n) / SR; q = rng.uniform(0.93, 1.07)
    x = noise(rng, n, 1800, 9000) * np.exp(-t / 0.005) * 0.6 + ping(n, 285 * q, 0.014, a=0.5) + ping(n, 540 * q, 0.008, a=0.3) + noise(rng, n, 5000, 12000) * np.exp(-((t - 0.018) / 0.012) ** 2) * 0.10
    return (x * fade(n, 0.0008, 0.02) * vel ** 1.2).astype(np.float32)


def treadle(f, dur, vel, rng):
    """One push of the foot on an iron treadle: felt, leather belt, a big wheel that would rather go on turning. f under 100 is the heel, over it the toe."""
    n = int(0.36 * SR); t = np.arange(n) / SR; toe = f > 100; q = rng.uniform(0.98, 1.02)
    x = np.sin(2 * np.pi * np.cumsum(((92 if toe else 70) + 26 * np.exp(-t / 0.02)) * q) / SR) * np.exp(-t / (0.055 if toe else 0.08)) * (0.7 if toe else 1) + noise(rng, n, 130, 700) * np.exp(-t / 0.03) * (0.30 if toe else 0.22) + ping(n, (330 if toe else 246) * q, 0.02, a=0.16)
    return (np.tanh(1.2 * x) * fade(n, 0.004, 0.08) * vel).astype(np.float32)


def needle(f, dur, vel, rng):
    """The needle bar goes down through two layers of cotton and comes up again. Oiled, light, very quick."""
    n = int(0.085 * SR); t = np.arange(n) / SR; q = rng.uniform(0.95, 1.05); k = int(0.034 * rng.uniform(0.93, 1.07) * SR); out = np.zeros(n)
    x = noise(rng, n, 5200, 12500) * np.exp(-t / 0.0028) + noise(rng, n, 300, 900) * np.exp(-t / 0.004) * 0.30 + ping(n, 6300 * q, 0.004, a=0.2)
    out += x; out[k:] += x[:-k] * 0.38 + noise(rng, n - k, 6500, 13000) * np.exp(-t[:-k] / 0.008) * 0.20
    return (out * fade(n, 0.0005, 0.02) * vel ** 1.2).astype(np.float32)


def snip(f, dur, vel, rng):
    """Scissors: two blades slide along each other and close. The thread is through."""
    n = int(0.22 * SR); t = np.arange(n) / SR; k = int(0.115 * SR); slide = noise(rng, n, 3800, 11000) * np.interp(t, [0, 0.03, 0.112, 0.116], [0, 0.25, 0.8, 0]) * (1 + 0.4 * np.sin(2 * np.pi * 95 * t)); shut = np.zeros(n); m = n - k
    shut[k:] = noise(rng, m, 3000, 12000) * np.exp(-t[:m] / 0.0025) + ping(m, 4300, 0.016, a=0.35) + ping(m, 7150, 0.010, a=0.25) + ping(m, 390, 0.010, a=0.3); return ((slide * 0.5 + shut) * fade(n, 0.004, 0.03) * vel).astype(np.float32)


def tine(f, dur, vel, rng):
    """A kalimba: a steel tongue on a gourd. The tongue is nearly a sine and rings, the overtone is far off and gone at once, the thumb is on wood."""
    ring = 0.75 * (330 / f) ** 0.6; n = int(min(2.4, ring * 3.0) * SR); t = np.arange(n) / SR; q = 1 + rng.normal(0, 0.0006)
    x = np.sin(2 * np.pi * f * q * t + 0.10 * np.sin(2 * np.pi * 5.1 * t) * np.exp(-t / 0.4)) * np.exp(-t / ring * 1.6) + 0.10 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.10)
    x += ping(n, f * 5.93 * rng.uniform(0.99, 1.01), 0.030, a=0.16 * (0.4 + vel)) + ping(n, 188, 0.035, a=0.30) + ping(n, 402, 0.018, a=0.16)
    k = int(0.02 * SR); x[:k] += noise(rng, k, 700, 4200) * np.exp(-np.arange(k) / (0.0022 * SR)) * 0.14
    return (x * fade(n, 0.0012, 0.08) * vel ** 1.25).astype(np.float32)


def brush(f, dur, vel, rng):
    """Wire brushes on a small drum. Short is a tap, long is a stroke round the skin."""
    n = int((dur + 0.10) * SR); t = np.arange(n) / SR
    if dur < 0.09: return (noise(rng, n, 4600, 12500) * np.exp(-t / 0.022) + noise(rng, n, 200, 480) * np.exp(-t / 0.03) * 0.8).astype(np.float32) * fade(n, 0.002, 0.03) * vel ** 1.2
    return (noise(rng, n, 5200, 13000) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.3 * (1 + 0.35 * drift(n, rng, 30)) * vel).astype(np.float32)


def cricket(f, dur, vel, rng):
    """A bush-cricket, two or three rasps over the grass, far above any voice."""
    n = int(0.24 * SR); out = np.zeros(n); m = int(0.020 * SR); k = 0.0
    for _ in range(rng.integers(2, 4)):
        i = int(k * SR); w = noise(rng, m, 7600, 13500) * np.hanning(m) * (0.6 + 0.4 * np.sin(2 * np.pi * 430 * np.arange(m) / SR)); out[i: i + m] += w * (0.7 + 0.3 * (k > 0)); k += rng.uniform(0.030, 0.036)
    return (out * fade(n, 0.002, 0.02) * vel).astype(np.float32)


def flageolet(f, dur, vel, rng):
    """A harp string touched in the middle: the octave, round and small, with a trace of the string itself."""
    n = int(min(2.6, 1.5 * (440 / f) ** 0.5 * 2) * SR); t = np.arange(n) / SR; d = 0.42 * (440 / f) ** 0.5
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.16 * np.sin(4 * np.pi * f * 1.001 * t) * np.exp(-t / d * 2.2) + 0.05 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.05) + 0.12 * np.sin(np.pi * f * t) * np.exp(-t / 0.12)
    k = int(0.012 * SR); x[:k] += noise(rng, k, 400, 2500) * np.exp(-np.arange(k) / (0.002 * SR)) * 0.10
    return (x * fade(n, 0.0025, 0.1) * vel ** 1.2).astype(np.float32)


def rows(s, *table):
    """(first bar, how many bars, pattern in sixteenths or a list of patterns to cycle, velocity) -> hits, in bars of any length."""
    return [n for a, k, pat, v in table for i in range(k) for n in steps(pat if isinstance(pat, str) else pat[i % len(pat)], a + i, v, beats=s.bar)]


def stabs(s, bar, plan, vel=0.6):
    """'0:(G3 B3):.4 1.5:D4 ...' in one bar: beat, a note or a chord, how long it rings (half a beat if not said), ! louder, ? softer."""
    out = []
    for m in re.finditer(r"([\d.]+):(\([^)]*\)|[A-G][#b]*-?\d)(?::([\d.]+))?([!?]?)", plan):
        out += [(s.bar[bar] + float(m[1]), float(m[3] or .5), p, vel * {"!": 1.25, "?": .7, "": 1}[m[4]]) for p in chord(m[2].strip("()"))]
    return out


# ================================================================== the beds
def omnibus():
    """The tune of a small bus company, played by the people who work there. It sets off in G, is diverted through F for two bars and
    comes home by the shortest way, C7 to B7. And it waits: once in every eight bars there is one beat too many. One bell, everybody
    stops, the harmonium holds the door open; two bells, go. Only in the last section, out, it drives straight home and waits for nobody."""
    wait7, wait4 = [4] * 6 + [5, 4], [4] * 3 + [5] + [4] * 4
    s = Song("omnibus", 116, "intro:4 A:16 B:8 C:8 out:5 short:9", "G major, by way of F", "dry, kind, a little absurd; a small office that means well", seed=31, swing=0.54, mono=("bass", "texture"),
             metre=[4] * 4 + wait7 + wait4 + wait7 + wait7 + [4] * 5 + wait7 + [4], ends=("out", "short"), holds=("A", "B", "C"),
             cues=dict(wait=("A", 6, 0), last=("out", 2, 2), short_wait=("short", 6, 0), short_last=("short", 7, 2)))
    A, B, C, O, Z = (s.at[k] for k in ("A", "B", "C", "out", "short")); A2 = A + 8

    # ---- the tune: G B A E, D. Up like a question, and its mirror image D B C F# leads home
    ride = """G3:1 B3:.5 A3 E4:1 -:.5 D4:.5 | B3:1 D4:.5 C4 A3:1 -:1 | F3:1 A3:.5 G3 D4:1 -:.5 C4:.5 | A3:1 C4:.5 Bb3 G3:1 -:1 |
        -:.5 F#3:.5 B3 D#4 A4:1.5 -:.5 | G4:1 E4:.5 F#4 C#4:1 -:1 | D4:1.5! -:3.5 | """
    fag = s.line("-:3 D4:.5? F#3:.5?", 3, .6) + s.line(ride + "D4:1 B3:.5 C4 F#3:1 -:1 |", A, .72)
    fag += s.line("""G3:1 E3:.5 F#3 B2:1 -:.5 C3:.5 | D3:1 B2:.5 C3 F#3:1 -:1 | F3:1 D3:.5 E3 A2:1 -:.5 Bb2:.5 | C3:1 A2:.5 Bb2 E3:1 G3:.5? E3:.5? -:1 |
        -:.5 F#3:.5! B3 D#4 A4:1.5 -:.5 | G4:1 E4:.5 F#4 C#4:1 -:1 | D4:.5 E4 F#4 G4 A4 F#4 D4 C4 | B3:1 D4:.5 C4 G3:1 -:.5 F#3:.5? |""", A2, .70)
    fag += s.line("B3:1.5 -:.5 A3:1.5 -:.5 | A3:1.5 -:.5 G3:1.5 -:.5 | G3:1.5 -:.5 F#3:1.5 -:.5 | F#3:1.5 -:.5 E3:1.5 -:.5 | E3:1.5 -:.5 D3:1.5 -:.5 | D3:1.5 -:.5 C3:1.5 -:.5 | C3:1.5 -:3.5 | -:4 |", B, .55)
    fag += s.line("G3:1 B3:.5 A3 E4:1 -:.5 D4:.5 | B3:1 D4:.5 C4 A3:1 -:1 | D4:1 B3:.5 C4 G3:1 -:1 |", O, .66) + s.line(ride + "D4:1 B3:.5 C4 G3:1 -:1 |", Z, .74)
    high_ = s.line("""G4:1 B4:.5 A4 E5:1 -:.5 D5:.5 | B4:1 D5:.5 C5 A4:1 -:1 | F4:1 A4:.5 G4 D5:1 -:.5 C5:.5 | A4:1 C5:.5 Bb4 G4:1 -:2 |
        -:3 D#5:.5? B4:.5? | -:3 C#5:.5? E5:.5? | F#5:1? -:2 A4:1? | D5:1? -:3 |""", A2, .62)
    high_ += s.line("""E4:1 G4:.5 F#4 C5:1 -:.5 B4:.5 | G4:1 B4:.5 A4 D5:1 -:1 | A4:1 C5:.5 B4 E5:1 -:.5 D5:.5 | B4:1 D5:.5 C5 G5:1 -:1 |
        C5:1 E5:.5 D5 A5:1 -:.5 G5:.5 | E5:1 G5:.5 F#5 B5:1 -:1 | A5:1.5! -:3.5 | D5:1 B4:.5 C5 F#4:1 -:1 |""", B, .80)
    high_ += s.line("-:4 | -:3 A4:.5? C5:.5? | B4:1? -:1 D5:.5? G5:.5? -:1 |", O, .5) + s.line("-:4 | -:3 E5:.5? D5:.5? | -:4 | -:3 D5:.5? C5:.5? | -:4 | -:3 E5:.5? G5:.5? | F#5:1.5 -:3.5 | D5:1 B4:.5 C5 G4:1 -:1 |", Z, .52)
    slow = s.line("G5:1 -:3 | B5:1 -:3 | A5:1 -:3 | E5:1 -:3 | D5:1 -:3 | Bb4:1 -:3 | A4:1 -:4 | F#4:1? -:3 |", C, .46)        # section C: the same five notes, one to a bar

    bsn = fx(cut(wind(s, fag, 70, dark=1500, breath=0.012), 70), peak(230, 1.5, 1), peak(1900, -4, .7)); s.add("lead", verb(stereo(bsn), "depot", -11), -8)
    top = high_ + slow; cel = struck(s, top, 8, jitter=0.007, strum=0); piz = struck(s, [n for n in high_], 45, jitter=0.007)
    s.add("lead", verb(verb(width(fx(cut(cel, 300), peak(2400, -4, .7), high(6000, 3)), 0.8) + 0.5 * fx(cut(piz, 200), peak(1800, -3, .8)), "depot", -10), "plate", -20), -11.5)

    # ---- pizzicato. Off the beat, in the gaps of the tune; from chord to chord as few fingers move as possible
    V = dict(G="(B3 D4 G4)", Am="(C4 E4 G4)", D="(C4 D4 F#4)", F="(C4 D4 F4)", Gm="(Bb3 D4 F4)", C="(Bb3 C4 E4)", B="(A3 B3 D#4)", Em="(G3 B3 E4)", A="(G3 C#4 E4)", sus="(G3 C4 E4)", Gl="(G3 B3 D4)", Dl="(F#3 C4 D4)")
    def comp(bar, plan, vel): return [n for i, p in enumerate(plan.split("|")) for n in stabs(s, bar + i, re.sub(r"=([A-Z]\w*|sus)", lambda m: V[m[1]], p), vel)]
    off = "1:=G? 3:=G | 1:=Am? 3:=D 3.5:=D? | 1:=F? 3:=F | 1:=Gm? 3:=C 3.5:=C? | 0:=B? 3:=B 3.5:=B? | 1:=Em? 3:=A | 0:=sus! |"
    ch = comp(A - 4, "1:=G? 3:=G | 1:=G? 2.5:=G? 3:=G | 1:=Am? 3:=D | 1:=sus? 2:=Dl", .6) + comp(A, off + "1:=Gl? 2:=Dl", .62)
    ch += comp(A2, "1:=G? 2.5:=G? 3:=G | 1:=Am? 3:=D 3.5:=D? | 1:=F? 2.5:=F? 3:=F | 0:=Gm? 2:=C! | 0:=B? 2:=B? 3:=B | 1:=Em? 3:=A 3.5:=A? | 0:=D 1:=D? 2:=D 3:=D? | 1:=Gl? 3:=Dl", .64)
    ch += comp(B, "1:(E4 G4) 3:(E4 G4) 3.5:(E4 G4)? | 1:(D4 G4) 3:(D4 G4) | 1:(C4 E4) 3:(C4 E4) 3.5:(C4 E4)? | 1:(B3 D4) 3:(B3 D4) | 1:(A3 C4) 3:(A3 C4) 3.5:(A3 C4)? | 1:(G3 B3) 3:(G3 B3) | 0:=sus! | 1:=Dl? 2:=Dl", .62)
    ch += comp(C + 7, "2:=Dl", .62) + comp(O, "1:=G? 3:=G | 1:=Am? 3:=D | 0:=Dl 1:=Dl? 2:(G3 B3 D4 G4)! | ", .62) + comp(Z, off + "0:=Dl 1:=Dl? 2:(G3 B3 D4 G4)! | ", .64)
    s.add("keys", verb(width(fx(cut(struck(s, [(b, min(d, .3), p, v) for b, d, p, v in ch], 45, jitter=0.006, late=0.004, strum=0.007), 170), peak(330, -2, 1), peak(1700, -4, .7), high(7000, 3)), 0.9), "depot", -10), -10)

    # ---- the bass walks; when everybody stops it stops first
    go = "G2:1 -:1 D3:1 B2:1? | A2:1 -:1 D2:1 -:1 | F2:1 -:1 C3:1 A2:1? | G2:1 -:1 C3:1 C3:.5? -:.5 | B2:1 -:1 F#2:1 -:1 | E2:1 -:1 A2:1 -:1 | D2:1! -:4 |"
    lo = s.line("G2:1 -:1 D3:1 -:1 | G2:1 -:1 D3:1 B2:1? | A2:1 -:1 D2:1 -:1 | D2:1 -:1 D2:1 F#2:1? |", 0, .66) + s.line(go + "B2:1 -:1 D2:1 F#2:1? |", A, .74)
    lo += s.line("G2:1 -:1 D3:1 B2:1? | A2:1 -:1 D2:1 -:1 | F2:1 -:1 C3:1 A2:1? | G2:1 -:1 C3:1! -:2 | B2:1 -:1 F#2:1 D#2:1? | E2:1 -:1 A2:1 C#3:1? | D2:1 E2 F#2 A2 | G2:1 -:1 G2:.5? -:.5 D2:1 |", A2, .74)
    lo += s.line("C3:1 -:1 C3:1 G2:1? | B2:1 -:1 B2:1 D3:1? | A2:1 -:1 A2:1 E2:1? | G2:1 -:1 G2:1 B2:1? | F2:1 -:1 F2:1 C3:1? | E2:1 -:1 E2:1 G2:1? | D2:1! -:4 | D2:1 -:1 D2:1 F#2:1? |", B, .84)
    lo += s.line("D2:1? -:3 | -:4 | D2:1? -:3 | -:4 | D2:1? -:3 | -:4 | D2:1? -:4 |", C, .62) + s.line("D2:1 -:1 D2:1 F#2:1? |", C + 7, .82)
    lo += s.line("G2:1 -:1 D3:1 B2:1? | A2:1 -:1 D2:1 -:1 | D3:1 D2:1 G2:1! -:1 |", O, .74) + s.line(go + "D3:1 D2:1 G2:1! -:1 |", Z, .76)
    bs = struck(s, [(b, d * .8, p, v) for b, d, p, v in lo], 45, 50, jitter=0.005, line=True) * 0.8 + struck(s, [(b, d * .8, p, v) for b, d, p, v in lo], 32, jitter=0.005, line=True) * 0.6
    s.add("bass", fx(cut(bs, 38, 2600), peak(95, 2.5, .8), peak(300, -2, 1), peak(800, 2, 1)), -8.5)

    # ---- the harmonium: silent on the road, and there as soon as the door is open. In the middle a chain of sevenths that become sixths
    door = lambda bar, at, k, plan: stabs(s, bar, f"{at}:{plan}:{k}", .6)
    har = [n for z in (A, B, Z) for n in door(z + 6, 0, 4.6, "(D3 G3 C4 E4)" if z != B else "(C3 G3 D4)")] + door(A2 + 3, 2, 2.7, "(G3 Bb3 C4)")
    har += s.line("(C3 G3 B3):2 (C3 E3 A3) | (B2 F#3 A3):2 (B2 D3 G3) | (A2 E3 G3):2 (A2 C3 F#3) | (G2 D3 F#3):2 (G2 B2 E3) | (F2 C3 E3):2 (F2 A2 D3) | (E2 B2 D3):2 (E2 G2 C3) | -:5 | -:4 |", B, .42)
    har += s.line("(B2 D3 G3):2.5 -:1.5 | (B2 E3 G3):2.5 -:1.5 | (C3 F3 A3):2.5 -:1.5 | (C3 E3 A3):2.5 -:1.5 | (B2 D3 G3):2.5 -:1.5 | (Bb2 D3 G3):2.5 -:1.5 | (C3 E3 G3):4 -:1 | (C3 D3 F#3):2 -:2 |", C, .45)
    s.add("pad", verb(width(fx(cut(bellows(s, s.play(har, reed, wide=0.3, jitter=0.012, late=0.01, dark=700), 0.9, 0.10), 70, 3500), peak(1500, -4, .8)), 0.9), "depot", -9), -13)

    # ---- the office: ink pad on one and three, stamp on two and four, the ticket punch in between, and the carriage goes home at the end of the line
    whole = [*range(0, C), C + 7, *range(O, O + 3), *range(Z, Z + 8)]; stop = {A + 6: 1, A2 + 3: 3, B + 6: 1, C + 6: 0, Z + 6: 1}; last = {A - 1, A + 7, A2 + 7, B + 7, C + 7}
    hit = lambda beats, pat, vel, keep=None: [n for b in whole + ([] if keep is None else keep) for n in steps(pat, b, vel, beats=s.bar) if (n[0] - s.bar[b] < stop.get(b, 9)) and b >= 1 - (pat[0] == ".") and not (b in last and n[0] - s.bar[b] >= 2.5)]
    s.add("drums", verb(s.play(hit(4, "x.......x.......", .55), stamp_pad, pan=-0.12, late=0.004), "depot", -12), -16)
    s.add("drums", verb(s.play(hit(4, "....x.......X...", .8) + [(s.bar[O + 2] + 3, .2, 60, .95), (s.bar[Z + 7] + 3, .2, 60, .95)], stamp, pan=0.08, late=0.009), "depot", -9), -12.5)
    s.add("drums", verb(s.play(hit(4, "..x...x...x...x.", .62) + rows(s, (A2, 3, ".......g.......g", .6), (B, 6, ".......g...g...g", .6)), punch, pan=0.34, jitter=0.004, late=-0.010), "depot", -10), -19)
    s.add("drums", verb(s.play([(s.bar[b] + 2, 1.5, 60, .7) for b in sorted(last)], carriage, pan=-0.30, jitter=0.0), "depot", -11), -20)
    s.add("drums", verb(s.play(rows(s, (B, 6, ["x.gog.o.x.ogg.g.", "x.o.gog.x.g.o.gg"], .6)), typebar, pan=-0.4, wide=0, jitter=0.009), "depot", -10), -21)
    ring = [(0, .1, 98, .62), (.5, .1, 98, .7)] + [(b, .1, 98, v) for z in (A, B, Z) for b, v in ((s.bar[z + 6] - 1, .7), (s.bar[z + 6] + 4, .62), (s.bar[z + 6] + 4.5, .7))]
    ring += [(s.bar[A2 + 3] + 1, .1, 98, .7), (s.bar[A2 + 3] + 4, .1, 98, .62), (s.bar[A2 + 3] + 4.5, .1, 98, .7), (s.bar[C + 6] + 4, .1, 98, .5), (s.bar[C + 6] + 4.5, .1, 98, .56), (s.bar[O + 2] + 2, .1, 98, .6), (s.bar[Z + 7] + 2, .1, 98, .6)]
    s.add("texture", verb(s.play(ring, cord, pan=0.22, jitter=0.004), "depot", -8), -21)
    run = [(s.bar[z + 6], 4.6, 38, .8) for z in (A, B, Z)] + [(s.bar[A2 + 3] + 2, 2.6, 38, .7), (s.bar[C], s.bar[C + 7] - s.bar[C] + 0.5, 38, .62)]
    s.add("texture", verb(s.play(run, idle, jitter=0.0), "depot", -12), -17)
    s.home = "studio/audio/worlds.py"; return s


def parlour():
    """A slow waltz in a room with a wooden floor, 1909. The tune runs on the way she writes: five bars, five bars, and after 'So' another
    six. In its second bar it raises an eyebrow, F natural, and near the end that one note has become a whole chord. In B somebody from
    today has moved in downstairs: a bass a third or a fifth under the old one reads the same tune in another key. The old players go on."""
    s = Song("parlour", 100, "intro:4 A:16 B:16 C:8 out:8", "G major", "plain, wide, dry-eyed; one old voice in an empty room, and in B a guest from today", seed=47, slope=-2.2, reach=2.5, metre=3, slower=(46 * 3, 49 * 3, 1.55), holds=("A", "B", "C"),
             cues=dict(so=("A", 9, 2), last=("out", 5, 0)))
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out")); L = s.line

    # ---- the tune: G A, B B A, G F. The guitar has it first, the fiddle says "So" and finishes the sentence; in B they change places
    tune = "B4:1 B4 A4 | G4 F4 D4 | E4:2 E4:.5 D4 | C4:1 E4 A3 | D4:2 G4:.5 A4 | B4:1 B4 A4 | G4 F#4 D4 | E4:2 E4:.5 F#4 | G4:1 A4 C#5 | D5:2 -:1 |"
    so = "-:2 E5:1 | E5 E5 D5 | C5 B4 G4 | A4:2 A4:.5 C5 | B4:1 A4:1.5 F#4:.5 | G4:2.6 -:.4 |"; pick_up = "-:2 G4:.5? A4:.5 |"
    gtr = [n for z in (A - 1, A + 15, B + 15) for n in L(pick_up, z, .62)] + L(tune, A, .66) + L(so, B + 9, .66) + L("-:3 | -:1 B4:2? | -:3 | -:1 A4:2? | -:3 | -:1 G4:2? | -:3 |" + pick_up, C, .6) + L("B4:1 B4 A4 | G4 F4 D4 | E4:3 |", O, .62)
    fid = L(so, A + 9, .62) + L(tune, B, .64) + L("-:2 E5:1? | D5:1 B4 F#4 | G4:2.8? -:.2 |", O + 3, .56)
    x = struck(s, gtr, 24, jitter=0.012, strum=0); s.add("lead", verb(verb(width(fx(cut(x, 110), peak(240, 2, 1), peak(1900, -8, .45), high(7000, 5)), 0.6), "boards", -11), "harbour", -24), -8)
    y = fx(cut(wind(s, fid, 40, dark=2100, breath=0, att=0.05, tail=0.07, short=0.99, lean=0.45, jitter=0.016, late=0.012), 190), peak(500, 2, 1), peak(2300, -10, .5), high(5500, -3)); a = (0.42 + 1) * np.pi / 4
    s.add("lead", verb(verb((y[:, None] * np.array([math.cos(a), math.sin(a)]) * 1.2).astype(np.float32), "boards", -5), "harbour", -16), -9.5)        # far off, by the window

    # ---- the accompaniment is one more finger than nothing
    old = "G2:2 -:1 | B2:2 -:1 | C3:2 -:1 | A2:2 -:1 | D3:2 -:1 | G2:2 -:1 | F#2:2 -:1 | E2:2 -:1 | C#3:2 -:1 | D3:2 -:1 | C3:2 -:1 | E3:2 -:1 | F2:2 -:1 | D3:2 -:1 | G2:3 | -:3 |"
    two = ["1:(B3 D4):1.6", "1:(G3 D4):.9 2:(G3 D4):.9?", "1:(G3 C4):1.8", "1:E3:1.4", "1:(F#3 C4):1.4", "1:(B3 D4):1.6", "1:(A3 D4):.9 2:(A3 D4):.9?", "1:(G3 B3):1.8", "1:(G3 E4):.9 2:(G3 E4):.9?", "1:(F#3 A3):1.6",
           "1:(G3 E4):.9 2:(G3 E4):.9?", "1:(G3 C4):1.6", "1:(A3 C4):1.8", "0:(G3 B3):.9 1:(F#3 C4):1.6", "1:(D3 B3):1.8", "", ]
    sec_ = [n for z in (A, B) for i, p in enumerate(two) for n in stabs(s, z + i, p, .46)] + [n for i, p in enumerate(["1:(D3 B3):1.8", "", "1:(D3 B3):1.8"]) for n in stabs(s, i, p, .44)]
    sec_ += [n for i, p in enumerate(two[:2] + ["1:(G3 C4):1.8", "0:(G3 C4):1.6", "0:(F#3 C4):.9 2:(F#3 C4):.8?", "0:(D3 G3 B3):4"]) for n in stabs(s, O + i, p, .46)]
    s.add("keys", verb(width(fx(cut(struck(s, sec_, 24, jitter=0.012, late=0.008, strum=0.022), 130), peak(240, 2, 1), peak(2400, -4, .7)), 0.7), "boards", -10), -14)
    lo = L("G2:3 | -:3 | D3:3 | -:3 |", 0, .6) + L(old, A, .62) + L(old, B, .62) + L("E2:3 | -:3 | C3:3 | -:3 | B2:3 | -:3 | D3:3 | -:3 |", C, .6) + L("G2:2 -:1 | B2:2 -:1 | C3:3 | -:3 | D3:3 | G2:3 |", O, .6)
    s.add("bass", fx(cut(struck(s, lo, 24, jitter=0.010, strum=0), 60, 2200), peak(110, 3, .9), peak(240, 1, 1)) + 0.5 * fx(cut(s.play(lo, pluck, jitter=0.010, bright=900, damp=0.45, ring=1.3), 50, 900), peak(100, 2, 1)), -11)

    # ---- the organ breathes in only where the tune holds its breath. Open fifths, no thirds
    wind_ = {2: "(C3 G3)", 4: "(D3 A3)", 7: "(E3 B3)", 9: "(D3 A3)", 12: "(F3 C4)", 14: "(G3 D4)"}
    org = [n for z in (A, B) for i, p in wind_.items() for n in stabs(s, z + i, f"0:{p}:2.3", .5)] + stabs(s, 0, "0:(D3 G3):4.4", .42) + stabs(s, 2, "0:(D3 A3):3.0", .38)
    org += stabs(s, C, "0:(E3 G3 B3):4.7", .5) + stabs(s, C + 2, "0:(E3 G3 B3):4.7", .46) + stabs(s, C + 4, "0:(D3 G3 B3):4.7", .46) + stabs(s, C + 6, "0:(D3 F#3 A3):3.2", .42) + stabs(s, O + 2, "0:(C3 G3):4.6", .5) + stabs(s, O + 5, "0:(G2 D3 G3):4.4", .5)
    air = np.zeros((s.n, 2), np.float32)
    for b, d, p, v in {(n[0], n[1]): n for n in org}.values():        # the bellows fill before every chord
        i, m = int(s.sec(b) * SR), int(0.5 * SR); w = noise(s.rng, m, 250, 1500) * np.hanning(m) ** 1.5; i -= int(0.42 * SR); q = max(0, -i); air[i + q: i + m] += (w[q:, None] * v).astype(np.float32)
    s.add("pad", verb(width(fx(cut(bellows(s, s.play(org, reed, wide=0.25, jitter=0.014, late=0.02, dark=760, att=0.16, rel=0.22), 0.55, 0.16, 3.0), 75, 3200), peak(1500, -4, .8)), 0.8), "boards", -9), -14)
    s.add("pad", verb(air, "boards", -10), -31)

    # ---- downstairs, today: only in B, and only in this stem
    new = L("".join(f"{p}:2.6 -:.4 | " for p in "E2 D2 C2 A2 G2 C2 B1 A1 G2 F#2 F2 E2 D2 D2 C2".split()), B, .62)
    chords_ = "D3 A3 E4|D3 G3 A3|E3 A3 D4|E3 G3 D4|D3 A3 E4|E3 A3 D4|D3 A3 E4|E3 G3 D4|E3 A3 E4|D3 A3 E4|E3 A3 D4|D3 G3 A3|D3 A3 E4|D3 A3 E4|D3 A3 E4".split("|")
    ep = [n for i, c in enumerate(chords_) for n in stabs(s, B + i, f"0:({c}):1.4 1.5:({c}):1.3?", .34)]
    e = s.play(ep, rhodes, wide=0.35, jitter=0.003); t = np.arange(s.n) / SR; e = e * (1 + 0.16 * np.sin(2 * np.pi * t / (1.5 * s.beat)))[:, None].astype(np.float32)
    e = verb(chorus(fx(cut(e, 140, 2200), peak(420, -2, 1)), mix=0.4), "plate", -15)
    soft = s.play([(b + k, .3, 45, v) for i in range(15) for b, k, v in ((s.bar[B + i], 0, .7), (s.bar[B + i], 1.5, .5))], kick, jitter=0.002, low_f=46, high_f=90, fall=0.03, ring=0.16, click=0.0)
    s.add("texture", s.ride(e, f"{B}:-7 {B + 5}:0"), -18.5); s.add("texture", s.ride(s.play(new, sub, mono=True, jitter=0.002, att=0.03, rel=0.15), f"{B}:-5 {B + 4}:0"), -19); s.add("texture", s.ride(soft, f"{B}:-8 {B + 5}:0"), -23)

    # ---- the floor. A boot counts in, and in the last bar of the tune it modestly kicks over a chair
    foot = [(s.bar[z + i], .2, 60, v) for z in (A, B) for i, v in ((5, .35), (10, .4), (12, .35))] + [(s.bar[b] + 1 + k, .2, 60, v * w) for b, v in ((A - 1, .72), (A + 15, .9), (B + 15, .9), (C + 7, .55)) for k, w in ((0, 1), (.5, .45))] + [(s.bar[O + 7], .2, 60, .5)]
    s.add("drums", verb(s.play(foot, heel, pan=-0.2, jitter=0.01), "boards", -8), -19)
    s.add("drums", verb(s.play([(s.bar[1] + 1, 1.2, 60, .6), (s.bar[C + 1] + .5, 1.3, 60, .5), (s.bar[C + 5], 1.0, 60, .45), (s.bar[O + 6] + 1, 1.4, 60, .5)], creak, pan=0.3, jitter=0.0), "boards", -8), -30)
    s.home = "studio/audio/worlds.py"; return s


def lanterns():
    """Night in a paper house. Six rooms, six keys: E C D A B, and then a last one that is lower every time, G, F sharp, F, E. The floor
    sinks from room to room by a third, A F D Bb G E, and one light stays on above it, the note E, which means something else in every
    room. The seventh third would be C, and that is the morning. The clock on the wall is right. It is the music that is a little fast."""
    s = Song("lanterns", 64, "intro:2 A:8 B:8 C:8 out:4", "A minor, C major at daybreak", "awake, curious, a little too quiet; night work in an empty house", seed=53, swing=0.52, mono=("bass", "drums"), holds=("A", "B", "C"), cues=dict(last=("out", 2, 0)))
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out")); L = s.line

    # ---- the keys, on a music box, on tiptoe: one long step, one short. The clarinet answers from downstairs, four notes, always down
    box = [n for i, k in enumerate(("G5", "F#5", "F5", "E5")) for n in L(f"E5:.75 C5:.25 D5:.5 A4 B4:1 {k}:1! |", A + 2 * i, .60)]
    box += L("""A4:.75 C5:.25 B4:.5 E5 D5:1 C5:1? | -:3 E5:.5? D5:.5? | C5:.75 E5:.25 D5:.5 G5 E5:1 D5:1? | -:3 G5:.5? F#5:.5? | D5:.75 G5:.25 F#5:.5 B5 A5:1! G5:1? | -:3 A5:.5? G5:.5? |
        D5:.75 F5:.25 E5:.5 A5 G5:1 F5:1? | E5:1 -:3 |""", B, .66)
    box += L("E5:.75 C5:.25 D5:.5 A4 B4:1 -:1 | -:1 D5:1? B4:1? -:1 | C6:1 -:3 |", O, .60)
    clar = L("-:4 | -:.5 C4:.5 B3 A3 E3:1.5 -:.5 | -:4 | -:.5 D4:.5 C4 Bb3 F3:1.5 -:.5 | -:4 | -:.5 B3:.5 A3 G3 D3:1.5 -:.5 | -:4 | -:4 |", A, .6)
    clar += L("-:4 | -:.5 A3:.5 B3 C4 E4:1.5 -:.5 | -:4 | -:.5 B3:.5 D4 E4 G4:1.5 -:.5 | -:4 | -:.5 F#4:.5 E4 D4 A3:1.5 -:.5 | -:4 | B3:.5 C4 A3 G#3:1? -:1.5 |", B, .66)
    clar += L("-:4 | -:.5 C4:.5 B3 A3 D4:1.5 -:.5 | E4:3? -:1 |", O, .56)
    bx = 0.45 * struck(s, box, 10, jitter=0.010, strum=0) + 0.8 * struck(s, box, 8, jitter=0.010, strum=0); gl = s.play([(b, d, p, v * .55) for b, d, p, v in box], mallet, jitter=0.010, kind="glass", ring=0.35)
    s.add("lead", verb(verb(width(fx(cut(bx, 320), peak(2600, -4, .7), high(7000, 4)), 0.7) + gl * 0.22, "cloth", -14), "harbour", -9), -8.5)
    cl = fx(cut(wind(s, clar, 71, dark=950, lean=0.5, breath=0.03, jitter=0.014, late=0.01, att=0.03, tail=0.12), 110), peak(1800, -4, .7)); a = (-0.30 + 1) * np.pi / 4
    s.add("lead", verb(verb((cl[:, None] * np.array([math.cos(a), math.sin(a)]) * 1.3).astype(np.float32), "cloth", -10), "harbour", -10), -11)

    # ---- the light: a harp, and E on top of every chord
    room = ["(G3 C4 E4)", "(A3 E4)", "(F#3 C4 E4)", "(A3 D4 E4)", "(G3 B3 D4)", "(G3 B3 E4)", "(A3 D4 E4)", "(A3 B3 E4)"]
    hp = [n for i, c in enumerate(room) for n in stabs(s, A + i, f"0:E4:1? 3:{c}:1.4" if i % 2 == 0 else f"0:{c}:1.2? 2:E4:1? 3:E4:1?", .5)] + stabs(s, 0, "0:(A3 E4):1.5 2:E4:1? 3:E4:1?", .5) + stabs(s, 1, "0:(G3 E4):1.5", .5) + [n for z in (1, B + 7, C + 7) for n in stabs(s, z, "2:E4:1? 3:E4:1?", .5)]
    run = ["A3 C4 E4 G4 E4 C4", "G3 C4 D4 E4 D4 C4", "G3 B3 D4 E4 G4 E4", "G3 B3 D4 F#4 E4 D4", "A3 B3 D4 E4 A4 E4", "F#3 A3 C4 E4 C4 A3", "A3 D4 F4 A4 D5 A4", "A3 B3 D4 E4 D4 B3"]
    for i, r in enumerate(run):
        k = r.split(); up = [k[0], k[1], k[2], k[3], k[4], k[3], k[2], k[1]] if i % 2 == 0 else [k[0], k[1], k[2], k[3]]
        hp += [(s.bar[B + i] + 0.25 * j, .8, pitch(p), .5 * (1.1 if j == 0 else .78 + .1 * (j == 4))) for j, p in enumerate(up)] + ([(s.bar[B + i] + 2.5, 1.0, pitch(k[2]), .3), (s.bar[B + i] + 3, 1.0, pitch(k[3]), .34)] if i % 2 == 0 else [])
    hp += stabs(s, O, "0:(A3 C4 E4):1.5 2:E4:1? 3:E4:1?", .5) + stabs(s, O + 1, "0:(F3 A3 E4):1.5 2:E4:1? 3:(F3 B3 E4):1?", .5) + [(s.bar[O + 2] + 0.09 * j, 4, pitch(p), .5 + .03 * j) for j, p in enumerate("C3 G3 D4 E4 A4 D5 G5".split())]
    s.add("keys", verb(width(fx(cut(struck(s, hp, 46, jitter=0.012, strum=0.030), 150), peak(300, -2, 1), peak(2200, -4, .7), high(6000, 3)), 0.9), "harbour", -10), -11)

    # ---- on tiptoe: a plucked double bass, and feet of paper
    walk = "A1:.4 -:1.1 E2:.4 -:.1 A2:.8 -:1.2 | F2:.4 -:1.1 C3:.4 -:.1 F2:.8 -:1.2 | D2:.4 -:1.1 A2:.4 -:.1 D3:.8 -:1.2 | Bb1:.4 -:1.1 F2:.4 -:.1 Bb2:.8 -:1.2 | G1:.4 -:1.1 D2:.4 -:.1 G2:.8 -:1.2 | E2:.4 -:1.1 B2:.4 -:.1 E3:.8 -:1.2 | E2:.8 -:2.2 E2:.8? -:.2 |"
    turn = "E2:.8 -:2.2 F#2:.5? G#2:.5 |"
    lo = L("A1:.8 -:3.2 |" + turn, 0, .64) + L(walk + turn, A, .66) + L("F2:1.4 -:.1 C3:.4 F2:.8? -:1.3 | A1:1.4 -:.1 E2:.4 A2:.8? -:1.3 | C2:1.4 -:.1 G2:.4 C3:.8? -:1.3 | E2:1.4 -:.1 B2:.4 E2:.8? -:1.3 | G1:1.4 -:.1 D2:.4 G2:.8? -:1.3 | D2:1.4 -:.1 A2:.4 D2:.8? -:1.3 | Bb1:1.4 -:.1 F2:.4 Bb2:.8? -:1.3 | E2:1.4 -:1.6 F#2:.5? G#2:.5 |", B, .68)
    lo += L("E2:1.5? -:2.5 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 |" + turn, C, .6) + L("F2:.8 -:2.2 C3:.8? -:.2 | G2:.8 -:2.2 G1:.8? -:.2 | C2:4 |", O, .64)
    s.add("bass", verb(fx(cut(struck(s, lo, 32, jitter=0.010, line=True), 36, 1800) + 0.7 * cut(struck(s, lo, 45, 50, jitter=0.010, line=True), 36, 1500), peak(90, 1, .9), peak(320, -2, 1)), "cloth", -16), -13)
    step = [n for z, k, v in ((A, 7, .62), (B, 7, .5)) for i in range(k) for n in rows(s, (z + i, 1, "g.....g.o......." if i % 2 else "o.....g.o.....gg", v))] + rows(s, (0, 1, "........o.....g.", .5), (O, 2, "o.....g.o.......", .5), *[(z, 1, "........g...g.o.", .55) for z in (1, A + 7, B + 7, C + 7)])
    s.add("texture", verb(s.play(step, paper, pan=0.35, jitter=0.012), "cloth", -9), -23)

    # ---- section C: one held note that has to breathe, and the clock
    hold = [(s.bar[C + k] + .5, 6.4, 52, .5) for k in (0, 2, 4)] + [(s.bar[C + 6] + .5, 4.4, 52, .42)]
    h_ = fx(cut(wind(s, hold, 71, dark=620, lean=0.75, breath=0.05, att=0.5, tail=0.5, jitter=0.02), 100), peak(1500, -6, .7)); s.add("pad", verb(stereo(h_), "harbour", -7), -17)
    ticks = [k / s.beat for k in np.arange(0.5, s.sec(s.bar[O + 2]) - 0.3, 1.0)]
    s.add("drums", verb(s.play([(b, .2, 72 if i % 2 else 48, .7 if i % 2 else .6) for i, b in enumerate(ticks)], escape, jitter=0.0), "harbour", -13), -19)
    s.home = "studio/audio/worlds.py"; return s


def fiveday():
    """Five beats, one for every working day, two and three. Patches of different length are cut from one tune: the kalimba's is five beats
    long, the marimba's three, the guitar's four, and after sixty beats, which is one time round A, all three edges lie on each other. In B
    they are sewn together: from the outside in, the tune comes down a scale and the bass goes up one, until the seam is closed. Before
    every new section all others stop on the third beat, and the kalimba says the end of the tune, D C A, alone over the machine."""
    s = Song("fiveday", 132, "intro:4 A:12 B:8 C:8 out:4", "C major, with a B flat in the lining", "steady, warm, handmade; a week going through a sewing machine", seed=61, slope=-1.9, reach=2.5, swing=0.53, metre=5, slower=(33 * 5, 35 * 5, 1.5), mono=("bass", "drums"), holds=("A", "B", "C"), cues=dict(last=("out", 2, 0), snip=("out", 3, 2)))
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out")); L = s.line

    def patch(text, length, first, bars, vel, origin=A):
        """A pattern of `length` beats, counted from the first beat of a section, heard only in `bars` bars from `first`."""
        one = line(text, 0, vel, beats=length); a, b = s.bar[first], s.bar[first + bars]; return [(s.bar[origin] + k * length + n[0], *n[1:]) for k in range(-60, 80) for n in one if a - 1e-6 <= s.bar[origin] + k * length + n[0] < b - 1e-6]

    def stop(notes): door = [s.bar[x - 1] + 2 for x in (B, C)]; return [(n[0], min([n[1]] + [d - n[0] for d in door if n[0] < d]), *n[2:]) for n in notes if not any(d - 1e-6 <= n[0] < d + 3 - 1e-6 for d in door)]

    # ---- the tune: E G, D C A. Two days uphill, three days down
    kal = "E4:1 G4:.5 -:.5 D5:1.5! C5:.5? A4:1 |"; thumb = "-:1.5 C4:.5? -:.5 G3:.5? -:1.5 C4:.5? |"
    kl = patch(kal, 5, 1, 3, .58) + patch(thumb, 5, 2, 2, .5) + patch(kal, 5, A, 12, .62) + patch(thumb, 5, A, 12, .52) + patch(kal, 5, C - 1, 1, .62) + patch(thumb, 5, C - 1, 1, .52) + patch(kal, 5, C + 6, 2, .58) + patch(thumb, 5, C + 6, 2, .5)
    V = ["A3 C4 E4 G4", "Bb3 D4 F4 G4", "A3 C4 D4 G4", "A3 C4 D4 F4", "G3 C4 D4 E4", "A3 C4 D4 F4", "G3 B3 D4 E4", "A3 C4 D4 E4"]
    for i, c in enumerate(V[:-1]):
        k = chord(c); kl += [(s.bar[B + i] + b, .5, k[j], v * .60) for b, j, v in ((0, 1, 1), (.5, 0, .6), (1, 2, .85), (1.5, 1, .55), (2, 3, 1.05), (2.5, 0, .55), (3, 2, .7), (3.5, 3, .9), (4, 1, .75), (4.5, 0, .55))]
    kl += L("E4:1 G4:.5 -:.5 D5:1.5 C5:.5? A4:1 | E4:1 G4 C5:1.5 A4:.5? G4:1 | D4:1 E4 G4:1? -:2 |", O, .58)
    k_ = s.play(kl, tine, wide=0.30, pan=-0.16, jitter=0.007); s.add("keys", verb(verb(fx(cut(k_, 150), peak(1500, -3, .8), high(6000, 3)), "cloth", -10), "plate", -20), -8.5)

    # ---- marimba, three beats: the head of the tune, two octaves down. In B it holds the seam
    mar = patch("E3:1 G3 D4:.5 C4? |", 3, A + 1, 11, .62)
    for i, c in enumerate(V): k = chord(c); mar += [(s.bar[B + i] + b, .5, p - 12 * (p > 64), v * .62) for b, js, v in ((1, (0, 2), .8), (2.5, (1, 3), .7), (4, (0, 2), .8)) for p in (k[j] for j in js)]
    m_ = struck(s, stop(mar), 12, jitter=0.007, strum=0.003); s.add("texture", verb(width(fx(cut(m_, 110, 5200), peak(260, 1, 1), peak(1500, -4, .8)), 0.8), "cloth", -9), -11)

    # ---- the guitar, four beats: the tail of the tune turned over. In B it has the whole tune, in C it is alone, as a hand is
    gt = patch("A3:1.5 G3:.5? C4:1 E4 |", 4, A + 5, 7, .60)
    gt += L("""A4:1 C5 G5:1.5! F5:.5? D5:1 | G4:1 Bb4 F5:1.5! D5:.5? C5:1 | G4:1 C5 E5:1.5! D5:.5? C5:1 | F4:1 A4 D5:1.5! C5:.5? A4:1 |
        E4:1 G4 D5:1.5! C5:.5? A4:1 | E4:1 F4 C5:1.5! A4:.5? G4:1 | D4:1 G4 B4:1.5! A4:.5? G4:1 | D4:1 E4 -:3 |""", B, .66)
    gt += L("E4:2 G4:3 | D5:3 C5:1? A4? | E4:2 G4:3 | C5:3 A4:1? G4? | D4:2 F4:3 | E4:3 D4:1? C4? | D4:2? E4:3? | -:5 |", C, .58) + [(s.bar[C + i], 4.6, pitch(p), .5) for i, p in enumerate("C3 G2 A2 E3 F2 A2 G2".split())] + [(s.bar[C + i] + 1, 3.6, pitch(p), .34) for i, p in enumerate("G3 B3 C4 G3 A3 G3".split())]
    gt += L("E4:1 G4 D5:1.5 C5:.5? A4:1 | E4:1 G4 C5:1.5 A4:.5? G4:1 | (C3 G3 D4 E4):5 |", O, .58)
    g_ = struck(s, stop(gt), 24, jitter=0.010, late=0.004, strum=0.035); s.add("lead", verb(verb(width(fx(cut(g_, 85), peak(230, 1.5, 1), peak(1900, -8, .45), high(7000, 5)), 0.8), "cloth", -10), "plate", -18), -9)

    # ---- the floor changes under patterns that do not: three bars, two, three, two and two
    plan = "- - - F2 F2 A2 A2 A2 D2 D2 Bb1 G1".split(); lo = []
    for i, p in enumerate(plan):
        if p != "-": r = pitch(p); lo += [(s.bar[A + i], 1.5, r, .72), (s.bar[A + i] + 2, 1.3, r, .6), (s.bar[A + i] + 3.5, .4, r + 7, .45), (s.bar[A + i] + 4, .8, r + 12 if i % 2 else r, .5)]
    for i, p in enumerate("F2 G2 A2 Bb2 C3 D3 E3 G1".split()): r = pitch(p); lo += [(s.bar[B + i], 1.6, r, .8), (s.bar[B + i] + 2, 1.4, r, .7), (s.bar[B + i] + 3.5, .4, r - 5 if r > 45 else r + 7, .5), (s.bar[B + i] + 4, .85, r + 12 if r < 36 else r, .55)]
    lo += L("C2:2 G2:1.5? C2:1.5 | F2:2 C3:1.5? F2:1.5 | C2:4 -:1 |", O, .72)
    lo = stop(lo); s.add("bass", fx(cut(s.play(lo, bass, mono=True, jitter=0.006, late=0.003, bite=0.22, sag=0.6, top=650, rel=0.10) + 0.6 * struck(s, lo, 32, jitter=0.006, line=True), 34, 1600), peak(100, 2, .9), peak(300, -1, 1)), -9)

    # ---- the machine: heel, toe, heel, toe, so that a bar of five starts on the other foot every time
    run = [b for b in range(s.bar[0], s.bar[C])] + [b for b in range(s.bar[C + 6], s.bar[O + 3])]; soft = lambda b: .55 if b < s.bar[1] else .7 * max(.35, 1 - max(0, b - s.bar[O + 2]) * .13)
    s.add("drums", verb(s.play([(b, .2, 60 if (b % 2 == 0) else 72, soft(b) * (1 if b % 2 == 0 else .72)) for b in run], treadle, jitter=0.006), "cloth", -12), -14.5)
    s.add("drums", verb(s.play([(b + k / 4, .1, 60, soft(b) * v) for b in run for k, v in enumerate((1, .42, .74, .42))], needle, jitter=0.003, late=-0.004), "cloth", -13), -20)
    s.add("texture", verb(s.play([(s.bar[O + 3] + 2, .1, 60, .8)], snip, pan=0.1, jitter=0), "cloth", -10), -24)
    s.home = "studio/audio/worlds.py"; return s


def fieldnotes():
    """Something moved in the grass. Five quick notes, E F# B A G, flit from the flute to the clarinet to the oboe and are gone, and every
    few bars everybody holds still. In the seventh bar the clarinet gets the last note wrong: F, where the harp has just played F sharp.
    Nobody says a word. Six bars later there is a chord in which that F would have been right, and at the very end the clarinet has it."""
    s = Song("fieldnotes", 126, "intro:4 A:16 B:8 C:8 out:6", "E minor, G major at the end", "small, quick, attentive; somebody who has seen something move and holds still", seed=71, slope=-1.9, reach=2.5, mono=("bass",), holds=("A", "B", "C"), cues=dict(wrong=("A", 6, 2), last=("out", 4, 2)))
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out")); L = s.line

    # ---- the insects
    flute = L("E5:.25 F#5 -:3.5 | -:4 | -:2.5 B5:.25? A5? -:1 | -:4 |", 0, .55) + L("""-:2 E5:.25 F#5 B5 A5 G5:.5 -:.5 | -:4 | -:3 B5:.25? -:.25 E6:.25? -:.25 | -:4 |
        -:4 | -:1 E5:.25 F#5 -:2.5 | -:4 | -:4 | A5:.25 B5 E6 D6 C6:.5 -:2.5 | -:4 | -:1.5 G5:.25 A5 D6 C6 B5:.5 -:1 | -:4 |
        -:.5 A5:.25 B5 E6 D6 C6:.5 -:2 | -:2.5 C6:.25? -:.25 B5:.25? -:.75 | -:4 | -:.5 B5:.25? C6? -:3 |""", A, .62)
    flute += L("-:4 | -:2.5 G5:.25 A5 D6 C6 B5:.5 | -:4 | -:4 | -:4 | -:2.5 A5:.25 B5 E6 D6 C6:.5 | -:4 | -:4 |", B, .60) + L("-:1 E5:.25 F#5 B5 A5 G5:.5 -:1.5 | -:4 | -:1 E5:.25 F#5 -:2.5 | -:4 | -:1 E5:.25 F#5 B5 A5 G5:1.6! -:.4 |", O, .62)
    oboe = L("""-:4 | -:4 | -:1 E5:.25? -:.25 B4:.25? -:2.25 | -:4 | -:1 E5:.25 F#5 B5 A5 G5:.5 -:1.5 | -:1.5 B5:.25 A5 -:2 | -:4 | -:4 |
        -:4 | -:.5 D5:.25 E5 A5 G5 F#5:.5 -:2 | -:4 | -:4 | -:3 E5:.25? -:.25 C5:.25? -:.25 | -:4 | -:.5 B4:.25 C5 F#5 E5 D#5:.5 -:2 | -:1 F#5:.25? E5? -:2.5 |""", A, .60)
    oboe += L("-:4 | -:4 | -:4 | -:2.5 D5:.25 E5 A5 G5 F#5:.5 | -:4 | -:4 | -:4 | -:.5 B4:.25 C5 F#5 E5 D#5:.5 -:2 |", B, .58) + L("-:4 | -:.5 E5:.25 F#5 B5 A5 G5:.5 -:2 | -:1.5 B5:.25 A5 -:2 | -:4 | -:1 E5:.25? F#5? B5? A5? G5:1.6? -:.4 |", O, .60)
    clar = L("-:4 | -:2 B4:.25? A4? -:1.5 | -:4 | -:4 |", 0, .55) + L("""-:4 | -:.5 E4:.25 F#4 B4 A4 G4:.5 -:2 | -:4 | -:4 | -:4 | -:2 G4:.5 -:1.5 | -:1 E4:.25 F#4 B4 A4 F4:1.1! -:.9 | -:4 |
        -:3 C5:.25? -:.25 A4:.25? -:.25 | -:4 | -:4 | -:.5 C4:.25 D4 G4 F#4 E4:.5 -:2 | -:4 | A4:.25 B4 E5 D5 C5:.5 -:2.5 | -:3 F#4:.25? -:.25 B3:.25? -:.25 | -:1.5 D#4:.5? -:2 |""", A, .64)
    song = "E4:1 F#4 B4 A4 | G4:2 -:2 | D4:1 E4 A4 G4 | F#4:2 -:2 | C4:1 D4 G4 F#4 | E4:2 -:2 | B3:1 C4 F#4 E4 | D#4:1.6 -:2.4 |"        # B: the same five notes, four times as slow. The tune steps down, the bass steps up, and the quick ones hide in the gaps
    clar += L(song, B, .56) + L("-:4 | -:4 | -:2 G4:.5 -:1.5 | -:4 | -:1 E4:.25 F#4 B4 A4 G4:1.7! -:.3 |", O, .66)
    def seat(x, pan, far): a = (pan + 1) * np.pi / 4; return verb((x[:, None] * np.array([math.cos(a), math.sin(a)]) * 1.4).astype(np.float32), "meadow", far)
    s.add("lead", seat(fx(cut(wind(s, flute, 73, dark=2300, breath=0.05, air=(4500, 10000), jitter=0.007, tail=0.06, short=0.86), 300), peak(2000, -9, .5)), -0.35, -10), -11.5)
    s.add("lead", seat(fx(cut(wind(s, oboe, 68, dark=2400, breath=0.01, jitter=0.007, tail=0.05, short=0.80), 280), peak(1700, -10, .6), peak(3000, -9, .7)), 0.40, -8), -14)
    s.add("lead", seat(fx(cut(wind(s, clar, 71, dark=1500, breath=0.02, jitter=0.008, tail=0.06, short=0.90), 130), peak(1900, -7, .7)), 0.08, -10), -9)

    # ---- the paper it is written on: vibraphone, short, with the hand on the bar
    em, c7, am, d9 = "(G3 D4 F#4)", "(G3 B3 E4)", "(G3 C4 E4)", "(F#3 C4 E4)"
    vib = [f".5:{em}:.4 3.5:{em}:.3?", f"2.5:{em}:.4", f".5:{em}:.4 2:(A3 E4):.3?", "", f".5:{c7}:.4 3.5:{c7}:.3?", f"3:{c7}:.4", ".5:(G3 B3 F#4):.4", "", f"1.5:{am}:.4 3.5:{am}:.3?", f"3:{am}:.4", f".5:{d9}:.4 3:(F#3 B3 E4):.3?", f"2.5:{d9}:.4",
           "0:(A3 C4 E4):.4 3:(A3 C4 E4):.4?", "1.5:(A3 B3 E4):.4", "0:(A3 E4 F#4):.3? 2.5:(A3 D#4 F#4):.4", ""]
    slow = [am, am, "(A3 D4 F#4)", "(A3 D4 F#4)", "(G3 D4 E4)", "(G3 D4 E4)", "(A3 D#4 F#4)", ""]
    vb = [n for i, p in enumerate(vib) for n in stabs(s, A + i, p, .55)] + [n for i, c in enumerate(slow) if c for n in stabs(s, B + i, f".5:{c}:.4 2.5:{c}:.4?" + f" 3.5:{c}:.3?" * (i in (0, 4)) if i % 2 == 0 else f"1.5:{c}:.4 2.25:{c}:.3?", .55)] + stabs(s, 2, f".5:{em}:.4", .5) + [n for z in (3, A + 15, B + 7, C + 7) for n in stabs(s, z, "0:(A3 D#4 F#4):.4 2.5:(A3 D#4):.4?", .5)]
    vb += stabs(s, O, f".5:{c7}:.4 3.5:{c7}:.3?", .55) + stabs(s, O + 1, f"3:{c7}:.4", .55) + stabs(s, O + 2, f".5:{d9}:.4", .55) + stabs(s, O + 4, "2:(G3 B3 D4):2.6", .5) + stabs(s, C + 2, f"0:(F#3 B3):1.5", .36) + stabs(s, C + 5, "2:(G3 D4):1.5", .34)
    s.add("keys", verb(verb(fx(cut(s.play(vb, mallet, wide=0.35, jitter=0.007, strum=0.004, kind="vibes", ring=0.35, soft=1.5), 140), peak(1600, -3, .8)), "meadow", -12), "plate", -22), -11.5)

    # ---- harp harmonics like dew, and a bush-cricket who keeps his own time
    dew = L("""B5:1? -:3 | -:3 B5:1? | E5:1? -:3 | -:2 F#5:1 -:1 | G5:1? -:3 | -:3.5 E5:.5? | F#5:1 -:3 | -:4 | -:2 E5:1? -:1 | -:2.5 B5:1.5? | F#5:1? -:3 | -:3 A5:1 | -:2 C6:1? -:1 | -:3.5 A5:.5? | D#5:1? -:3 | -:3 B5:1? |""", A, .5)
    dew += [(b, d, p + 12, v) for b, d, p, v in L(song, B, .46)] + L("-:3 B5:1? |", B + 7, .5)
    dew += L("E5:2 -:2 | -:2 B5:2? | -:4 | F#5:2? -:2 | -:4 | -:1 E5:3? | -:4 | -:3 B5:1? |", C, .5) + L("-:4 | -:4 | -:3 B5:1? | F#5:1? -:2 B5:1? |", 0, .5) + L("G5:1? -:3 | -:3.5 E5:.5? | F#5:1 -:3 | -:2 A5:1? -:1 | -:2 D6:2? |", O, .5)
    s.add("texture", verb(verb(s.play(dew, flageolet, pan=0.12, wide=0.6, jitter=0.010), "meadow", -9), "harbour", -20), -13)
    where = [1.0, 6.5, 11.75] + [s.bar[A] + b for b in (3.25, 9.0, 13.5, 14.25, 22.75, 29.5, 30.5, 39.25, 46.5, 53.75, 61.0)] + [s.bar[B] + b for b in (5.25, 13.25, 21.75, 30.25)] + [s.bar[C] + b for b in (2.5, 6.0, 9.75, 14.5, 18.25, 21.0, 25.5)] + [s.bar[O] + b for b in (5.0, 13.5, 21.5)]
    s.add("texture", verb(s.play([(b, .2, 60, .55 + .2 * (i % 3 == 0)) for i, b in enumerate(where)], cricket, pan=-0.55, jitter=0.02), "meadow", -10), -25)

    # ---- bass and brushes: they stop when the others stop
    lo = L("E2:.5 -:3.5 | -:4 | E2:.5 -:1 B2:.5 -:2 |", 0, .62) + [n for z in (3, A + 15, B + 7, C + 7) for n in L("B1:.5 -:2.5 B1:.5? -:.5 |", z, .72)]
    lo += L("""E2:.5 -:1 B2:.5 -:2 | E2:.5 -:2 D3:.5 -:1 | E2:.5 -:1 G2:.5 A2:.5 -:1.5 | E2:.5 -:3.5 | C2:.5 -:1 G2:.5 -:2 | C2:.5 -:2 B1:.5 -:1 | C2:.5 -:3.5 | -:4 |
        A2:.5 -:1 E2:.5 -:2 | A2:.5 -:2 C3:.5 -:1 | D2:.5 -:1 A2:.5 -:2 | D2:.5 -:3.5 | F2:.5 -:1 C3:.5 -:2 | F2:.5 -:2 C2:.5 -:1 | B1:.5 -:1 F#2:.5 -:2 |""", A, .72)
    lo += L("A2:.8 -:.7 E2:.5? -:1.5 A2:.5? | A2:.8 -:3.2 | B2:.8 -:.7 F#2:.5? -:1.5 B2:.5? | B2:.8 -:3.2 | C3:.8 -:.7 G2:.5? -:1.5 C3:.5? | C3:.8 -:3.2 | B2:.8 -:.7 F#2:.5? -:1.5 B1:.5? |", B, .76)
    lo += L("E2:.8? -:3.2 | -:4 | -:4 | -:4 | E2:.8? -:3.2 | -:4 | -:4 |", C, .62) + L("C2:.5 -:1 G2:.5 -:2 | C2:.5 -:2 G2:.5 -:1 | D2:.5 -:1 A2:.5 -:2 | -:4 | D2:.5? -:1.5 G2:1.8! -:.2 |", O, .72)
    s.add("bass", verb(fx(cut(struck(s, lo, 32, jitter=0.007, line=True) + 0.5 * struck(s, lo, 45, 50, jitter=0.007, line=True), 36, 2000), peak(95, 2, .9), peak(300, -2, 1)), "meadow", -20), -11.5)
    round_, tap, still = "0:1.1 2:1.1", "g...o..gg...x...", "g..............."
    pat = [tap, "g..go...g...x..g", tap, still, tap, "g..go...g...x...", still, "................", "g...o..gg.g.x...", "g..go...g...x..g", "g...o..gg.g.x...", still, tap, "g..go...g...x..g", tap, "g...o..........."]
    tp = rows(s, *[(A + i, 1, p, .62) for i, p in enumerate(pat)], (B, 7, ["gg.ggog.gg.ogg.o", "gg.ggog.gog.g.gg"], .60), (B + 7, 1, "g...o...........", .55), (0, 1, "g...............", .5), (2, 1, tap, .55), (3, 1, "g...o...........", .55), (C + 7, 1, "g...o...........", .55), (O, 1, tap, .6), (O + 1, 1, "g..go...g...x..g", .6), (O + 2, 1, tap, .6), (O + 4, 1, "........x.......", .55))
    sweep_ = [(s.bar[b] + k, d, 60, v) for b, k, d, v in [(A + i, k, 1.2, .5) for i in range(16) if i not in (3, 6, 7, 11, 15) for k in (0, 2)] + [(A + 7, 1, 2.6, .55)] + [(B + i, 0, 3.4, .5) for i in (0, 2, 4, 6)] + [(b, 2, 1.6, .42) for b in (A + 15, B + 7)] + [(C + 1, 0, 2.8, .42), (C + 4, 1, 2.8, .40)] + [(b, 0, 1.4, .5) for b in (0, 2, O, O + 1, O + 2)] + [(3, 2, 1.6, .42), (C + 7, 2, 1.6, .42)]]
    s.add("drums", verb(s.play(tp, brush, pan=0.18, jitter=0.006, late=0.003), "meadow", -13), -16); s.add("drums", verb(s.play(sweep_, brush, pan=-0.12, wide=0, jitter=0.012), "meadow", -13), -22)
    s.home = "studio/audio/worlds.py"; return s


BEDS = dict(omnibus=omnibus, parlour=parlour, lanterns=lanterns, fiveday=fiveday, fieldnotes=fieldnotes)
