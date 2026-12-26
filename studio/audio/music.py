#!/usr/bin/env python3
"""Compose and render the music beds that mix.py lays under an episode.

    python studio/audio/music.py                 build every bed
    python studio/audio/music.py curious lift    build only these
    python studio/audio/music.py --check         measure the beds on disk (loudness, balance, loop seam, faults)

Every bed is written here as code: chords, motif, bass line and drums, then sounds, then the mix. The output is
music/<bed>/bed.json plus one Ogg Vorbis file per stem. All stems of a bed have the same length and add up, at unity
gain, to a finished mix at -18 LUFS with true peak under -3 dB. Run it with the Python that has numpy, scipy, numba,
soundfile, pyloudnorm and pedalboard. fluidsynth must be on the path. The same code always gives the same audio.

Nobody mixes this by ear, so levels are set by meter: song.add("bass", part, -7) puts a part 7 LU under the full mix,
measured while the part is playing. Sound sources: numpy and numba synthesis written here, the MIT-licensed MuseScore
General soundfont, and CC0 one-shots from the sonic-pi-samples package. Nothing else.
"""
from __future__ import annotations

import argparse, itertools, json, math, os, re, struct, subprocess, sys, tempfile, zlib
from pathlib import Path

os.environ.setdefault("NUMBA_CACHE_DIR", str(Path(tempfile.gettempdir()) / "studio-numba"))
import numpy as np
import pedalboard as pb
import pyloudnorm as pyln
import soundfile as sf
from numba import njit
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, istft, oaconvolve, resample_poly, sosfilt, sosfiltfilt, stft

SR = 48000
HERE = Path(__file__).resolve().parent
SOUNDFONT = "/usr/share/sounds/sf3/MuseScore_General_Full.sf3"
SAMPLES = Path("/usr/share/sonic-pi/samples")
TARGET = -18.0                                       # LUFS of a full bed
METER = pyln.Meter(SR)
amp = lambda x: 10 ** (np.asarray(x, float) / 20)
hz = lambda p: 440.0 * 2 ** ((np.asarray(p, float) - 69) / 12)


# ================================================================== writing music down
def pitch(s):
    """'C#4' -> 61."""
    m = re.match(r"([A-G])([#b]*)(-?\d)$", s)
    return dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)[m[1]] + m[2].count("#") - m[2].count("b") + 12 * (int(m[3]) + 1)


def chord(s): return [pitch(x) for x in s.split()]


def begins(beats, bar): return beats[bar] if isinstance(beats, list) else bar * beats


def line(text, bar=0, vel=0.7, up=0, beats=4):
    """'A4:.5 C5 D5 E5:1.5! - | ...' -> [(beat, length, midi, velocity)], starting at a bar number.
    A length in beats holds until the next one is given, '-' rests, (F3 A3 C4) is a chord, ! is louder, ? is softer.
    '|' checks that the bar adds up, so a slip of the pen stops the build. beats: how long a bar is, or the list of beats
    on which the bars begin (song.bar), when they differ."""
    out, t, length, start, i = [], 0.0, 1.0, begins(beats, bar), bar
    for tok in re.findall(r"\([^)]*\)[^\s|]*|\||[^\s|]+", text):
        if tok == "|" and isinstance(beats, list):
            i += 1; assert abs(start + t - beats[i]) < 1e-6, f"bar {i - 1 - bar} does not add up at beat {t:g} in: {text}"; continue
        if tok == "|":
            assert abs(t / beats - round(t / beats)) < 1e-6, f"bar does not add up at beat {t:g} in: {text}"; continue
        m = re.match(r"(\([^)]*\)|[A-G][#b]*-?\d|-)(?::([\d./]+))?([!?]*)$", tok)
        assert m, f"cannot read {tok!r}"
        if m[2]: a, _, b = m[2].partition("/"); length = float(a) / float(b or 1)
        v = vel * (1.25 if "!" in m[3] else 1) * (0.72 if "?" in m[3] else 1)
        if m[1] != "-": out += [(start + t, length, p + up, min(1.0, v)) for p in chord(m[1].strip("()"))]
        t += length
    return out


def steps(pattern, bar=0, vel=0.8, div=4, note=60, length=0.25, beats=4):
    """'X..o x..o' -> hits, one character per 1/div beat: X accent, x normal, o soft, g ghost, anything else rests."""
    level = dict(X=1.0, x=0.78, o=0.52, g=0.28)
    return [(begins(beats, bar) + i / div, length, note, vel * level[c]) for i, c in enumerate(pattern.replace(" ", "").replace("|", "")) if c in level]


def shift(notes, bars=0, up=0, gain=1.0): return [(b + bars * 4, d, p + up, v * gain) for b, d, p, v in notes]


def repeat(notes, bars, times, every): return [n for k in range(times) for n in shift(notes, bars + k * every)]


# ================================================================== signal tools
@njit(cache=True, fastmath=True)
def _saw(f, ph):
    out = np.empty(len(f), np.float32)
    for i in range(len(f)):
        d = f[i] / SR; ph += d
        if ph >= 1: ph -= 1
        v = 2 * ph - 1
        if ph < d: x = ph / d; v -= x + x - x * x - 1       # polyBLEP: rounds the step so it does not alias
        elif ph > 1 - d: x = (ph - 1) / d; v -= x * x + x + x + 1
        out[i] = v
    return out


@njit(cache=True, fastmath=True)
def _ladder(x, fc, k):
    """Four-pole analogue-style low-pass, resonance k 0 to 3.5, soft clipping where the feedback enters."""
    s1 = s2 = s3 = s4 = 0.0; out = np.empty(len(x), np.float32)
    for i in range(len(x)):
        g = math.tan(math.pi * min(fc[i], 20000.0) / SR); G = g / (1 + g)
        S = (G * G * G * s1 + G * G * s2 + G * s3 + s4) / (1 + g)
        u = math.tanh((x[i] * (1 + 0.6 * k) - k * S) / (1 + k * G * G * G * G))
        v = (u - s1) * G; y = v + s1; s1 = y + v
        v = (y - s2) * G; y = v + s2; s2 = y + v
        v = (y - s3) * G; y = v + s3; s3 = y + v
        v = (y - s4) * G; y = v + s4; s4 = y + v
        out[i] = y
    return out


@njit(cache=True, fastmath=True)
def _svf(x, fc, r, mode):
    a = b = 0.0; out = np.empty(len(x), np.float32)
    for i in range(len(x)):
        g = math.tan(math.pi * min(fc[i], 20000.0) / SR); h = 1 / (1 + g * (g + r)); v3 = x[i] - b
        v1 = h * a + g * h * v3; v2 = b + g * h * a + g * g * h * v3; a = 2 * v1 - a; b = 2 * v2 - b
        out[i] = v2 if mode == 0 else v1 * r if mode == 1 else x[i] - r * v1 - v2
    return out


@njit(cache=True, fastmath=True)
def _string(exc, n, period, damp, loss):
    """Karplus-Strong string: a delay line with a low-pass and a loss in its loop."""
    size = int(period) + 3; buf = np.zeros(size); k = int(period); fr = period - k; y = 0.0; w = 0; out = np.empty(n, np.float32)
    for i in range(n):
        a = buf[(w - k) % size]; b = buf[(w - k - 1) % size]
        y = (1 - damp) * (a + fr * (b - a)) + damp * y
        s = loss * y + (exc[i] if i < len(exc) else 0.0)
        buf[w] = s; out[i] = s; w = (w + 1) % size
    return out


@njit(cache=True, fastmath=True)
def _reduce(level, thr, slope, att, rel):
    """Gain reduction in dB for a level in dB, smoothed by attack and release coefficients."""
    g = 0.0; out = np.empty(len(level), np.float32)
    for i in range(len(level)):
        want = min(0.0, (thr - level[i]) * slope); g = want + (g - want) * (att if want < g else rel); out[i] = g
    return out


@njit(cache=True)
def _ogg_crc(d):
    c = 0
    for b in d:
        c ^= int(b) << 24
        for _ in range(8): c = ((c << 1) ^ (0x04C11DB7 if c & 0x80000000 else 0)) & 0xFFFFFFFF
    return c


def steady(path):
    """The Ogg writer gives every file a random stream number. Set it to 1 in each page, so the same audio is the same file."""
    d = np.fromfile(path, np.uint8); i = 0
    while i < len(d):
        k = int(d[i + 26]); page = d[i: i + 27 + k + int(d[i + 27: i + 27 + k].sum())]; page[14:18] = (1, 0, 0, 0); page[22:26] = 0
        page[22:26] = np.array([_ogg_crc(page)], "<u4").view(np.uint8); i += len(page)
    d.tofile(path)


def sweep(n, fc): return np.full(n, float(fc)) if np.isscalar(fc) else np.asarray(fc, float)


def per_channel(fn, x): return fn(x) if x.ndim == 1 else np.stack([fn(np.ascontiguousarray(c)) for c in x.T], 1)


def ladder(x, fc, k=0.3): return per_channel(lambda c: _ladder(c, sweep(len(c), fc), k), x)


def svf(x, fc, q=0.7, mode="low"): return per_channel(lambda c: _svf(c, sweep(len(c), fc), 1 / q, ("low", "band", "high").index(mode)), x)


def cut(x, low=None, high=None, order=2):
    """Remove what is under `low` Hz and over `high` Hz."""
    if low: x = sosfilt(butter(order, low, "high", fs=SR, output="sos"), x, axis=0)
    if high: x = sosfilt(butter(order, high, "low", fs=SR, output="sos"), x, axis=0)
    return x.astype(np.float32)


def fx(x, *plugins): return pb.Pedalboard(list(plugins))(x.T.astype(np.float32), SR).T


def peak(f, g, q=0.8): return pb.PeakFilter(f, gain_db=g, q=q)


def low(f, g): return pb.LowShelfFilter(f, gain_db=g)


def high(f, g): return pb.HighShelfFilter(f, gain_db=g)


def drive(x, g=2.0, bias=0.12):
    """Soft tape-like saturation. The bias adds the even harmonics that make a plain source sound recorded."""
    return ((np.tanh(x * g + bias) - math.tanh(bias)) / g / (1 - math.tanh(bias) ** 2)).astype(np.float32)


def squash(x, thr=-20.0, ratio=2.0, att=0.012, rel=0.16, key=None, gain_only=False):
    """Compressor with both channels linked, so the stereo picture never leans."""
    k = x if key is None else key
    lev = 20 * np.log10(np.maximum(1e-6, np.abs(k).max(1) if k.ndim > 1 else np.abs(k)))
    g = amp(_reduce(lev.astype(np.float64), thr, 1 - 1 / ratio, math.exp(-1 / (att * SR)), math.exp(-1 / (rel * SR)))).astype(np.float32)
    return g if gain_only else x * (g[:, None] if x.ndim > 1 else g)


def bend(x, delay):
    """Read x through a moving delay (seconds per sample), four-point interpolation: chorus, tape wow, vibrato."""
    p = np.arange(len(x)) - delay * SR; i = np.floor(p).astype(int); f = (p - i).astype(np.float32); f = f[:, None] if x.ndim > 1 else f
    a, b, c, d = (x[np.clip(i + k, 0, len(x) - 1)] for k in (-1, 0, 1, 2))
    return (((0.5 * (d - a) + 1.5 * (b - c)) * f + (a - 2.5 * b + 2 * c - 0.5 * d)) * f + 0.5 * (c - a)) * f + b


def drift(n, rng, rate=0.5):
    """A smooth random curve around 0, roughly -1 to 1, that changes direction about `rate` times a second."""
    k = int(n / SR * rate) + 5; return np.interp(np.linspace(1, k - 3, n), np.arange(k), np.convolve(rng.normal(0, 0.8, k), [0.25, 0.5, 0.25], "same"))


def tape(x, rng, wow=5.0, flutter=1.2, g=1.6, top=11000):
    """Cassette colour: pitch wanders by a few cents, highs soften, peaks round off."""
    n, t = len(x), np.arange(len(x)) / SR; slow = 2 * np.pi * 0.55; fast = 2 * np.pi * 7.3; c = math.log(2) / 1200
    d = 0.012 + wow * c / slow * (np.sin(slow * t + 1) + 0.5 * drift(n, rng, 0.8)) + flutter * c / fast * np.sin(fast * t + 2 * drift(n, rng, 1.5))
    return cut(drive(bend(x, d), g), high=top, order=1)


def chorus(x, depth=0.0022, rate=0.45, mix=0.5):
    """Two slow opposite-phase voices, wide in stereo and calm in mono."""
    x = stereo(x); t = np.arange(len(x)) / SR; m = np.sin(2 * np.pi * rate * t)
    wet = np.stack([bend(x[:, 0], 0.011 + depth * m), bend(x[:, 1], 0.013 - depth * m)], 1); return x * (1 - 0.4 * mix) + wet * mix


def stereo(x): return x if x.ndim > 1 else np.repeat(x[:, None], 2, 1)


def width(x, w=1.0, mono_under=160):
    """Scale the side signal and keep the low end in the middle."""
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2; s = cut(s, low=mono_under) * w; return np.stack([m + s, m - s], 1).astype(np.float32)


_irs = {}
ROOMS = dict(room=(0.42, 0.006, 1.2, 0.55, 0.9, 0.004, (140, 9000)), plate=(1.5, 0.022, 0.9, 0.62, 0.0, 0.003, (260, 9500)),        # seconds to -60 dB, delay, how much longer the lows and the highs last, early reflections, seconds to build up, band
    hall=(2.7, 0.034, 1.15, 0.36, 0.35, 0.03, (190, 7000)), cloud=(5.2, 0.05, 1.1, 0.42, 0.0, 0.12, (220, 6500)))


def space(kind):
    """Reverb impulse responses made from noise: every frequency dies at its own rate, plus a few early reflections."""
    if kind in _irs: return _irs[kind]
    rt, pre, lo, hi, early, build, band = ROOMS[kind]
    rng = np.random.default_rng(len(kind) * 7 + 1); n = int((rt * 1.25 + 0.1) * SR)
    f, t, Z = stft(rng.standard_normal((2, n)), SR, nperseg=1024)
    decay = rt * np.interp(np.log2(np.maximum(f, 30)), np.log2([60, 125, 1000, 8000, 20000]), [lo, lo, 1, hi, hi * 0.6])
    ir = istft(Z * 10 ** (-3 * t[None, None, :] / decay[None, :, None]), SR, nperseg=1024)[1].T[:n]
    ir *= (1 - np.exp(-np.arange(len(ir)) / SR / build))[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
    for k in range(9 if early else 0): i = int((0.004 + 0.055 * (k / 9) ** 1.4 * rng.uniform(0.85, 1.15)) * SR); ir[i] += early * 0.42 * 0.82 ** k * rng.uniform(-1, 1, 2)
    ir = np.pad(cut(ir, *band), ((int(pre * SR), 0), (0, 0))); _irs[kind] = ir / np.sqrt((ir ** 2).sum(0)); return _irs[kind]


def wet(x, kind):
    """The reverb of x alone. The input is folded a little towards the middle so a panned sound fills the whole room."""
    x = stereo(x); x = x * 0.8 + x[:, ::-1] * 0.35; ir = space(kind)
    return np.stack([oaconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1).astype(np.float32)


def verb(x, kind="hall", db=-12.0): return stereo(x) + wet(x, kind) * float(amp(db))


def echo(x, seconds, feedback=0.4, tone=2600, db=-10.0):
    """Ping-pong delay that gets darker with every repeat."""
    x = stereo(x); out = np.zeros_like(x); tap = cut(x, 250, tone); g = float(amp(db))
    for k in range(1, 7):
        i = int(k * seconds * SR)
        if i >= len(x): break
        tap = cut(tap, high=tone)[:, ::-1]; out[i:] += tap[: len(x) - i] * [[g * feedback ** (k - 1) * a for a in ((1.25, 0.6) if k % 2 else (0.6, 1.25))]]
    return (x + out).astype(np.float32)


def thirds(x):
    """Level per third of an octave, 31 Hz to 16 kHz."""
    f, _, Z = stft(stereo(x).T, SR, nperseg=8192); P = (np.abs(Z) ** 2).mean((0, 2)); fc = 1000 * 2.0 ** (np.arange(-15, 13) / 3)
    return fc, np.array([10 * math.log10(P[(f >= c * 2 ** (-1 / 6)) & (f < c * 2 ** (1 / 6))].sum() + 1e-14) for c in fc])


def ideal(fc, slope=-1.5):
    """Where a finished bed should sit per third of an octave: a pink-ish slope (-1.5 dB per octave here is -4.5 in density),
    room for the voice around 2 kHz, rolled off at both ends."""
    o = np.log2(fc / 1000); return slope * o - 3.0 * np.exp(-((o - 1) / 1.1) ** 2) - 9 * np.maximum(0, np.log2(50 / fc)) - 5 * np.maximum(0, np.log2(fc / 11000))


def loudness(x):
    x = stereo(x); return METER.integrated_loudness(x.astype(np.float64)) if np.abs(x).max() > 1e-6 else -99.0


def true_peak(x): return 20 * math.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-9)


# ================================================================== instruments: f(hertz, seconds, velocity, rng) -> audio
def fade(n, att, rel=0.0, hold=None):
    """Attack and release ramps around a flat top; `hold` seconds is where the release starts."""
    e = np.ones(n, np.float32); a = min(n, max(1, int(att * SR))); e[:a] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    if rel:
        h = int((n / SR - rel if hold is None else hold) * SR); k = np.arange(n - h) / SR
        if len(k): e[h:] *= np.exp(-4.6 * k / rel) * np.clip((n - h - np.arange(n - h)) / (0.004 * SR), 0, 1)
    return e


MALLETS = dict(  # partial ratios, their levels, seconds to -60 dB at middle C, how that shrinks with pitch, mallet noise
    marimba=((1, 3.93, 9.6, 16.4), (1, 0.16, 0.05, 0.015), (1.25, 0.32, 0.10, 0.05), 0.85, 0.10),
    vibes=((1, 4.0, 10.05, 17.2), (1, 0.15, 0.035, 0.01), (5.0, 1.3, 0.30, 0.10), 0.45, 0.05),
    glass=((1, 2.76, 5.42, 8.9), (1, 0.22, 0.10, 0.04), (3.2, 1.2, 0.5, 0.2), 0.40, 0.02))


def mallet(f, dur, vel, rng, kind="marimba", ring=1.0, soft=1.0):
    """Struck bar: a handful of decaying sines plus the knock of the mallet. Harder hits are brighter."""
    ratios, levels, t60, shrink, knock = MALLETS[kind]; scale = (261.6 / f) ** shrink * ring
    n = int(min(max(t60) * scale * 0.9, max(dur, 0.25) * 4 + 0.6) * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for r, a, d in zip(ratios, levels, t60):
        if f * r > 15000: continue
        a = a * rng.uniform(0.85, 1.15) * (1 if r == 1 else (0.35 + vel) ** 1.4 / soft)
        out += a * np.sin(2 * np.pi * f * r * t * (1 + rng.normal(0, 0.0004)) + rng.uniform(0, 0.4)) * np.exp(-6.9 * t / (d * scale))
    k = int(0.03 * SR); out[:k] += cut(rng.standard_normal(k), 250, 1800 + 2500 * vel) * np.exp(-np.arange(k) / (0.005 * SR)) * knock * (0.5 + vel)
    return (out * fade(n, 0.0016 * soft, 0.03) * vel ** 1.3).astype(np.float32)


def pluck(f, dur, vel, rng, bright=2600, damp=0.35, ring=1.4, where=0.17, body=True):
    """Plucked string. damp and ring decide how muted it is: 0.6 and 0.3 is a palm mute, 0.2 and 3 an open string."""
    w = 2 * np.pi * f / SR; damp = damp * rng.uniform(0.94, 1.06)
    period = SR / f - math.atan2(damp * math.sin(w), 1 - damp * math.cos(w)) / w
    ring *= (261.6 / f) ** 0.5; n = int(min(ring * 1.1, dur + 0.5) * SR); m = int(SR / f) + 8
    e = rng.standard_normal(m * 2); e = cut(e, 60, bright * (0.35 + vel)) * np.hanning(m * 2); gap = max(1, int(where * SR / f)); e = np.concatenate([e, np.zeros(gap)]); e[gap:] -= 0.9 * e[:-gap].copy()
    x = _string(e, n, period, damp, 10 ** (-3 / (f * ring))); x = x / (np.abs(x).max() + 1e-9)
    if body: x = fx(x, peak(105, 3, 1.4), peak(210, 3.5, 1.6), peak(430, 2, 1.8), high(5000, -4))
    return x * fade(n, 0.001, 0.06, min(dur + 0.2, n / SR - 0.06)) * vel ** 1.2


def rhodes(f, dur, vel, rng, ring=1.0):
    """Electric piano: a tine swinging past an off-centre magnetic pickup, which is where the bark comes from."""
    rel = 0.16; n = int((dur + rel * 2) * SR); t = np.arange(n) / SR; w = 2 * np.pi * f; t60 = 6.0 * (261.6 / f) ** 0.55 * ring
    swing = (0.16 + 0.62 * vel ** 1.6) * min(1.5, (261.6 / f) ** 0.3)
    tine = swing * np.sin(w * t + rng.uniform(0, 0.3)) * np.exp(-6.9 * t / t60)
    tine += 0.09 * vel * np.sin(w * 6.27 * t) * np.exp(-6.9 * t / (0.28 * (261.6 / f) ** 0.3)) + 0.05 * vel * np.sin(w * 2.003 * t) * np.exp(-6.9 * t / (t60 * 0.4))
    flux = 1 / (1 + (1.9 * (tine + 0.42)) ** 2); out = np.gradient(flux) * SR / w
    k = int(0.04 * SR); out[:k] += cut(rng.standard_normal(k), 90, 700) * np.exp(-np.arange(k) / (0.006 * SR)) * 0.05 * vel
    return (out * fade(n, 0.0012, rel, dur)).astype(np.float32)


def bass(f, dur, vel, rng, bite=0.4, rel=0.07, sag=0.5, top=900):
    """Round electric bass: a sine with a few fast-fading harmonics, driven so that small speakers still find it."""
    n = int((dur + rel) * SR); t = np.arange(n) / SR; w = 2 * np.pi * f * (t + 0.0035 * (1 - np.exp(-t / 0.03)) * bite)
    x = np.sin(w) + (0.32 * np.exp(-t / 0.5) + 0.10) * np.sin(2 * w + 0.4) + bite * 0.5 * np.exp(-t / 0.11) * np.sin(3 * w) + bite * 0.28 * np.exp(-t / 0.05) * np.sin(5 * w)
    x = np.tanh(1.5 * x * (sag * np.exp(-t / 0.35) + 1 - sag * 0.6)) * (0.5 + 0.5 * vel)
    k = int(0.02 * SR); x[:k] += cut(rng.standard_normal(k), 150, 1100) * np.exp(-np.arange(k) / (0.003 * SR)) * 0.10 * bite
    return cut(x * fade(n, 0.006, rel, dur), 30, top * (0.6 + 0.6 * vel))


def sub(f, dur, vel, rng, att=0.008, rel=0.05):
    n = int((dur + rel) * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(4 * np.pi * f * t + 0.5) + 0.10 * np.sin(6 * np.pi * f * t)
    return (np.tanh(1.3 * x) * fade(n, att, rel, dur) * (0.55 + 0.45 * vel)).astype(np.float32)


def pad(f, dur, vel, rng, att=0.5, rel=1.1, voices=5, detune=6.0, tri=0.35):
    """One note of an analogue ensemble: detuned saws whose tuning keeps wandering, spread across the stereo field."""
    n = int((dur + rel) * SR); out = np.zeros((n, 2), np.float32); t = np.arange(n) / SR
    for k in range(voices):
        c = detune * (2 * k / (voices - 1) - 1) + 2.2 * drift(n, rng, 0.45); w = _saw(f * 2 ** (c / 1200), rng.random())
        a = (0.8 * (-1) ** k * (k + 1) / voices + 1) * np.pi / 4; out += w[:, None] * np.array([math.cos(a), math.sin(a)], np.float32)
    soft = np.sin(2 * np.pi * f * t + 0.6 * drift(n, rng, 0.3))[:, None]
    return ((out / voices ** 0.5 * (1 - tri) + soft * tri * 1.6) * fade(n, att, rel, dur)[:, None] * vel).astype(np.float32)


def synth(f, dur, vel, rng, fc=900, amount=2.0, decay=0.16, k=0.6, rel=0.09, fat=5.0, sq=0.4, fc_at=None, t=0.0):
    """Analogue mono voice: two detuned oscillators through the ladder filter with its own envelope.
    fc_at(seconds) lets the resting cutoff follow the arrangement."""
    n = int((dur + rel) * SR); base = f * np.ones(n); c = 2 ** (fat / 2400); ph = rng.random()
    a = _saw(base * c, ph) + _saw(base / c, ph + 0.37); s = _saw(base / 2 * c, ph) - _saw(base / 2 * c, ph + 0.5)
    fc0 = fc_at(t) if fc_at else fc; e = np.exp(-np.arange(n) / SR / decay)
    x = _ladder((a * 0.42 + s * sq * 0.30).astype(np.float32), np.clip(fc0 * (1 + amount * vel * e), 60, 16000), k)
    return x * fade(n, 0.003, rel, dur) * vel ** 0.8


# ------------------------------------------------------------------ drums and noise
def kick(f, dur, vel, rng, low_f=50, high_f=165, fall=0.022, ring=0.20, click=0.25):
    n = int((ring * 2.2) * SR); t = np.arange(n) / SR; fr = low_f + (high_f * (0.7 + 0.3 * vel) - low_f) * np.exp(-t / fall)
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / ring * 2.2); c = int(0.012 * SR)
    x[:c] += cut(rng.standard_normal(c), 900, 5000) * np.exp(-np.arange(c) / (0.0016 * SR)) * click * vel
    return (np.tanh(1.7 * x) * fade(n, 0.0006, 0.02) * vel).astype(np.float32)


def shaker(f, dur, vel, rng, tone=6800, length=0.05, rise=0.012):
    """Beads hitting the shell: random impacts under a soft envelope, through the shell's resonance."""
    n = int((length * 3 + rise) * SR); t = np.arange(n) / SR; e = np.where(t < rise, (t / rise) ** 2, np.exp(-(t - rise) / length * 2.3))
    beads = rng.standard_normal(n) * (rng.random(n) < 0.35) * e; tone = tone * rng.uniform(0.96, 1.04)
    return (cut(svf(beads.astype(np.float32), tone, 1.6, "band"), 2800) * 1.6 + cut(beads, 7000) * 0.25).astype(np.float32) * vel ** 1.3


def hat(f, dur, vel, rng, length=0.035, tone=8200):
    """Closed hat: ring-modulated squares for metal, noise for air. Softer hits are darker and shorter."""
    n = int((length * 5) * SR); t = np.arange(n) / SR; q = rng.uniform(0.985, 1.015)
    metal = sum(np.sign(np.sin(2 * np.pi * r * q * t + rng.random() * 6)) for r in (3170, 4210, 5380, 6090, 7950, 8820)) / 6
    x = cut(metal * 0.5 + rng.standard_normal(n) * 0.6, tone * 0.85, 9000 + 6000 * vel, 3)
    return x * (fade(n, 0.0008) * np.exp(-t / length / (0.6 + 0.6 * vel))).astype(np.float32) * vel ** 1.2


def rim(f, dur, vel, rng):
    n = int(0.09 * SR); t = np.arange(n) / SR; q = rng.uniform(0.985, 1.015)
    x = np.sin(2 * np.pi * 415 * q * t) * np.exp(-t / 0.012) + 0.8 * np.sin(2 * np.pi * 1720 * q * t + 1) * np.exp(-t / 0.008) + 0.35 * cut(rng.standard_normal(n), 1500, 7000) * np.exp(-t / 0.004)
    return (np.tanh(x * 1.2) * fade(n, 0.0004, 0.01) * vel ** 1.2).astype(np.float32)


_shots = {}


def shot(name, tune=0.0, length=None, dark=None):
    """A CC0 one-shot as an instrument. Every hit gets its own pitch and brightness so repeats never sound copied."""
    if name not in _shots:
        w, r = sf.read(SAMPLES / f"{name}.flac", dtype="float32", always_2d=True); _shots[name] = resample_poly(w.mean(1), 160, 147)
    def play(f, dur, vel, rng):
        w = _shots[name]; rate = 2 ** ((tune + rng.normal(0, 0.12)) / 12); w = np.interp(np.arange(0, len(w) - 1, rate), np.arange(len(w)), w)
        if length: w = w[: int(length * SR)] * fade(min(len(w), int(length * SR)), 0.0002, length * 0.5)
        return cut(w, high=min(18000, (dark or 16000) * (0.45 + 0.6 * vel) * rng.uniform(0.92, 1.08)), order=1) * vel ** 1.3
    play.__name__ = f"sample {name}"; return play


def soundfont(notes, bank, program, n, sustain=(), moves=()):
    """Play [(seconds, seconds, midi, velocity 0..1)] through fluidsynth, dry. sustain: [(seconds, 0 or 127)] pedal moves.
    moves: [(seconds, controller, 0 to 127)] for a player who swells, or [(seconds, "tune", cents)] for one who corrects the instrument."""
    ch = 9 if bank == 128 else 0; ev = [(0, bytes([0xB0 | ch, 0, bank]))] if bank not in (0, 128) else []
    ev += [(0, bytes([0xC0 | ch, program]))] + [(t, bytes([0xB0 | ch, 64, v])) for t, v in sustain]
    ev += [(t + 0.02, bytes([0xE0 | ch, (w := int(8192 + v * 40.96)) & 127, w >> 7]) if c == "tune" else bytes([0xB0 | ch, c, v])) for t, c, v in moves]
    for t, d, p, v in notes: k = max(1, min(127, int(round(v * 127)))); ev += [(t + 0.02, bytes([0x90 | ch, int(p), k])), (t + 0.02 + d, bytes([0x80 | ch, int(p), 0]))]
    def vlq(v):
        b = [v & 127]
        while v := v >> 7: b.append(v & 127 | 128)
        return bytes(b[::-1])
    trk, last = b"\0\xff\x51\x03\x07\xa1\x20", 0         # 120 bpm at 10000 ticks a beat: one tick is 0.05 ms
    for tick, _, b in sorted((int(round(max(0, t) * 20000)), i, b) for i, (t, b) in enumerate(ev)): trk += vlq(tick - last) + b; last = tick
    trk += vlq(40000) + b"\xff\x2f\0"
    with tempfile.TemporaryDirectory() as d:
        Path(d, "a.mid").write_bytes(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 10000) + b"MTrk" + struct.pack(">I", len(trk)) + trk)
        subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.5", "-r", str(SR), "-O", "float", "-T", "wav", "-o", "synth.dynamic-sample-loading=1",
                        "-o", "synth.polyphony=512", "-F", f"{d}/a.wav", SOUNDFONT, f"{d}/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        w, _ = sf.read(f"{d}/a.wav", dtype="float32", always_2d=True)
    w = w[int(0.02 * SR):][:n]; return np.pad(w, ((0, n - len(w)), (0, 0)))


# ================================================================== the session: clock, arrangement, faders
class Song:
    """One bed. `form` is 'intro:4 A:16 ...' in bars; the loop runs from A to out unless told otherwise.
    metre: beats in a bar, or a list with the length of every bar. slower: (from beat, to beat, how much longer the last beats are).
    ends: sections after which the bed is over, if there is more than one. holds: sections that may go round by themselves.
    cues: {name: (section, bar in it, beat)}, single moments that a film can put on a spoken word, as it can with a section."""

    def __init__(self, name, bpm, form, key, mood, seed, swing=0.5, grid=0.5, slope=-1.5, reach=3.0, mono=("bass",), metre=4, slower=None, ends=(), holds=(), cues={}):
        self.slope, self.reach = slope, reach            # master tone: target tilt per octave, most it may correct in dB
        self.mono = mono                                 # stems written as one channel
        self.name, self.bpm, self.key, self.mood, self.beat = name, bpm, key, mood, 60 / bpm
        self.at, b = {}, 0
        for part in form.split(): k, bars = part.split(":"); self.at[k] = b; b += int(bars)
        assert isinstance(metre, int) or len(metre) == b, f"{len(metre)} bar lengths for {b} bars"
        self.metre, self.slower, self.ends, self.holds, self.cues, self.home = metre, slower, ends, holds, cues, "studio/audio/music.py"
        self.bar = [sum(metre[:i]) if isinstance(metre, list) else i * metre for i in range(b + 1)]        # the beat on which every bar begins
        self.bars, self.n = b, int(round(self.late(self.bar[-1] * self.beat) * SR))
        self.seed, self.rng, self.swing, self.grid, self.stems, self.score, self.used = seed, np.random.default_rng(seed), swing, grid, {}, [], set()

    def sec(self, beat):
        """Beat number to seconds. Swing moves the off-beats late: 0.5 is straight, 0.667 is a full triplet."""
        pair = 2 * self.grid; k, r = divmod(beat, pair); r /= pair
        return self.late((k + (r * 2 * self.swing if r < 0.5 else self.swing + (r - 0.5) * 2 * (1 - self.swing))) * pair * self.beat)

    def late(self, t):
        """Seconds of an even clock to seconds of players who take their time at the end."""
        if not self.slower: return t
        a, b, k = self.slower; a, b = a * self.beat, b * self.beat; return t if t <= a else t + (k - 1) * ((t - a) ** 2 / (2 * (b - a)) if t < b else (b - a) / 2 + t - b)

    def line(self, text, bar=0, vel=0.7, up=0): return line(text, bar, vel, up, self.bar if isinstance(self.metre, list) else self.metre)

    def human(self, notes, jitter, late, strum):
        """Notes in seconds with a player's timing: errors drift from one note to the next, chord notes land together.
        The random numbers depend only on where the notes are, so two layers of one part share their timing."""
        rng = np.random.default_rng(zlib.crc32(repr(sorted({round(n[0], 3) for n in notes})).encode()) ^ self.seed); out, err, last = [], 0.0, None
        for b, d, p, v in sorted(notes):
            if b != last: err = 0.5 * err + rng.normal(0, jitter * 0.87); last, k, touch = b, 0, rng.uniform(0.92, 1.08)
            t = max(0.0, self.sec(b) + late + float(np.clip(err, -2 * jitter, 2 * jitter)) + k * strum); k += 1
            out.append((t, self.sec(b + d) - self.sec(b), p, float(np.clip(v * touch, 0.05, 1.0))))
        return out

    def play(self, notes, inst, pan=0.0, wide=0.0, jitter=0.005, late=0.0, strum=0.0, mono=False, **kw):
        """Render notes with an instrument. mono: a note ends where the next begins. wide: spread by pitch, low left."""
        self.score.append((inst.__name__, notes)); self.used.add(inst.__name__); ns = self.human(notes, jitter, late, strum); out = np.zeros((self.n, 2), np.float32)
        rng = np.random.default_rng(zlib.crc32(f"{inst.__name__}{len(notes)}{notes[:1]}".encode()) ^ self.seed)
        ps = [p for _, _, p, _ in ns]; mid, span = (max(ps) + min(ps)) / 2 if ps else 0, max(1, (max(ps) - min(ps)) / 2) if ps else 1
        for i, (t, d, p, v) in enumerate(ns):
            if mono and i + 1 < len(ns): d = min(d, max(0.03, ns[i + 1][0] - t))
            w = inst(float(hz(p)), d, v, rng, **(kw | {"t": t} if inst is synth else kw)); a = (np.clip(pan + wide * (p - mid) / span, -1, 1) + 1) * np.pi / 4
            g = np.array([math.cos(a), math.sin(a)], np.float32) * 1.414; i0 = int(t * SR); m = min(len(w), self.n - i0)
            if m > 0: out[i0: i0 + m] += (w[:m] if w.ndim > 1 else w[:m, None]) * g
        return out

    def sampled(self, notes, program, bank=0, jitter=0.006, late=0.0, strum=0.004, sustain=()):
        self.score.append((f"preset {bank}:{program}", notes)); self.used.add(f"preset {bank}:{program}"); return soundfont(self.human(notes, jitter, late, strum), bank, program, self.n, [(self.sec(b), v) for b, v in sustain])

    def curve(self, moves, log=False):
        """'0:-6 4:-2 20:0' (bar:value) joined by straight lines, one value per sample. log for frequencies."""
        b, g = zip(*(map(float, m.split(":")) for m in moves.split())); x = np.arange(self.n) / SR / (4 * self.beat)
        if self.metre != 4 or self.slower: x = np.interp(np.arange(self.n) / SR, [self.late(k * self.beat) for k in self.bar], np.arange(self.bars + 1))
        return np.exp(np.interp(x, b, np.log(g))) if log else np.interp(x, b, g)

    def ride(self, x, moves): return (x * amp(self.curve(moves))[:, None]).astype(np.float32)

    def pump(self, x, hits, depth=4.0, rel=0.22):
        """Duck a part under the kick, by time, so the shape is the same on every beat."""
        g = np.zeros(self.n)
        for b, _, _, v in hits:
            i = int(self.sec(b) * SR); m = min(self.n - i, int(rel * 4 * SR)); s = np.arange(m) / SR; g[i: i + m] = np.maximum(g[i: i + m], v * np.minimum(1, s / 0.006) * np.exp(-s / rel * 1.6))
        return (x * amp(-depth * g)[:, None]).astype(np.float32)

    def swell(self, bars, inst=None, beats=2.0, p=72):
        """Reversed cymbal or note whose tail runs backwards into the first beat of each bar given."""
        out = np.zeros((self.n, 2), np.float32); inst = inst or shot("drum_splash_soft"); self.used.add(inst.__name__)
        for b in bars:
            m = int(beats * self.beat * SR); w = stereo(inst(float(hz(p)), 0.6, 0.9, self.rng)); w = np.pad(w, ((0, int(3 * SR)), (0, 0))); w = (w + wet(w, "hall") * 1.2)[:m][::-1] * (np.linspace(0, 1, m)[:, None] ** 1.6)
            i = int(self.sec(self.bar[b]) * SR) - m; s = max(0, -i); out[i + s: i + m] += w[s:]
        return out

    def add(self, stem, x, lu):
        """Mix a part into a stem, `lu` LU relative to the full mix, measured while it plays."""
        x = stereo(x)[: self.n]; self.stems[stem] = self.stems.get(stem, np.zeros((self.n, 2), np.float32)) + x * float(amp(TARGET + lu - loudness(x)))

    def provenance(self):
        cc0 = sorted(u[7:] for u in self.used if u.startswith("sample ")); gm = sorted(u[7:] for u in self.used if u.startswith("preset "))
        return f"Original composition, synthesised by {self.home}." + (f" MuseScore General soundfont (MIT), presets {', '.join(gm)}." if gm else "") + \
            (f" CC0 one-shots from sonic-pi-samples: {', '.join(cc0)}." if cc0 else "")

    def finish(self, folder, wav=False, quality=(("drums", 0.15), ("pad", 0.1), ("texture", 0.1))):
        """Master and write. Tone, glue and peak control are worked out on the full mix and applied to every stem alike,
        so the stems still add up to the mastered mix. quality is the Vorbis setting; parts that are mostly noise need less."""
        S = {k: cut(x, low=28) for k, x in self.stems.items()}
        fc, lev = thirds(sum(S.values())); e = ideal(fc, self.slope) - lev; mid = (fc > 60) & (fc < 9000); e = np.convolve(np.pad(e - np.median(e[mid]), 2, "edge"), np.array([1, 2, 3, 2, 1]) / 9, "valid")
        f = np.fft.rfftfreq(8192, 1 / SR); fir = np.fft.irfft(amp(np.interp(np.log2(np.maximum(f, 20)), np.log2(fc), np.clip(e * 0.6, -self.reach, self.reach)))); fir = np.roll(fir, 4096) * np.hanning(8192)
        S = {k: np.stack([oaconvolve(x[:, c], fir)[4096: 4096 + self.n] for c in (0, 1)], 1).astype(np.float32) for k, x in S.items()}
        end = np.ones(self.n, np.float32); k = int(0.4 * SR); end[-k:] = np.cos(np.linspace(0, np.pi / 2, k)); end[:96] = np.linspace(0, 1, 96)
        for s in self.mono: S[s] = np.repeat(S[s].mean(1, keepdims=True), 2, 1)
        mix = sum(S.values()); g = float(amp(TARGET - loudness(mix))); glue = squash(mix * g, TARGET + 6, 1.6, 0.03, 0.30, gain_only=True); g = g * glue * end
        for _ in range(3):
            y = mix * g[:, None]; g = g * float(amp(TARGET - loudness(y))); y = mix * g[:, None]
            up = np.abs(resample_poly(y, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); w = int(0.003 * SR)
            g = g * uniform_filter1d(minimum_filter1d(np.minimum(1, amp(-4.2) / np.maximum(up, 1e-9)), 2 * w + 1), w)
        out = Path(folder) / self.name; out.mkdir(parents=True, exist_ok=True)
        for f in out.glob("*.ogg"): f.unlink()
        for s, x in S.items():
            x = (x * g[:, None]).astype(np.float32); x = x.mean(1, keepdims=True) if s in self.mono else x
            with sf.SoundFile(out / f"{s}.ogg", "w", SR, x.shape[1], format="OGG", subtype="VORBIS", compression_level=1 - dict(quality).get(s, 0.25)) as f:
                for i in range(0, len(x), SR): f.write(x[i: i + SR])
            steady(out / f"{s}.ogg")
        t = lambda b: round(self.late(self.bar[b] * self.beat), 6); order = [s for s in ("drums", "bass", "pad", "keys", "lead", "texture") if s in S]
        marks = [*self.at.values(), self.bars]; more = {}        # what only some beds have: bars of different length, sections that may go round alone, a second ending
        if isinstance(self.metre, list) or self.slower: more["bars"] = [t(b) for b in range(self.bars + 1)]
        if self.holds: more["holds"] = list(self.holds)
        if self.cues: more["cues"] = {k: round(self.sec(self.bar[self.at[a] + b] + beat), 3) for k, (a, b, beat) in self.cues.items()}
        if self.ends: after = [marks[list(self.at).index(k) + 1] for k in self.ends]; more["ends"] = [round(t(b) - 0.3 * (b < self.bars), 6) for b in after]        # over before the players of the next section breathe in
        (out / "bed.json").write_text(json.dumps({"bpm": self.bpm, "beats": self.metre if isinstance(self.metre, int) else max(set(self.metre), key=self.metre.count), "key": self.key, "stems": order, "sections": {k: t(b) for k, b in self.at.items()},
            "loop": [t(self.at["A"]), t(self.at["out"])], "mood": self.mood, "provenance": self.provenance()} | more, indent=1) + "\n")
        if wav: sf.write(out / "mix.wav", mix * g[:, None], SR, subtype="PCM_16")
        size = sum(f.stat().st_size for f in out.glob("*.ogg")) / 1e6
        print(f"{self.name:8s} {self.n / SR:6.1f}s  {self.bpm} bpm  {len(S)} stems  {size:.2f} MB  glue {20 * math.log10(glue.min()):.1f} dB", flush=True)
        return S


# ================================================================== the beds
def expand(plan, book):
    """'Dm*2 G ...' and a chord book {name: (bass note, voicing)} -> one entry per bar, a list of (name, bass, [notes]).
    'As,A7' puts two chords in a bar."""
    out = []
    for tok in plan.replace("|", " ").split():
        names, _, k = tok.partition("*"); out += [[(c, pitch(book[c][0]), chord(book[c][1])) for c in names.split(",")]] * int(k or 1)
    return out


QUALITY = {"maj9": (4, 7, 11, 14), "69": (4, 7, 9, 14), "m9": (3, 7, 10, 14), "m11": (3, 7, 10, 17), "m69": (3, 7, 9, 14), "m7b5": (3, 6, 10, 17), "9": (4, 7, 10, 14), "13": (4, 9, 10, 14),
           "13sus": (5, 9, 10, 14), "7alt": (4, 8, 10, 13), "7b9": (4, 7, 10, 13), "7#5": (4, 8, 10, 14), "9#11": (4, 6, 10, 14), "dim7": (3, 6, 9, 12)}


def changes(plan, lo=52, hi=69, bass=(28, 40)):
    """A chord chart, 'Dm69 Em7b5,A7alt ...', to the same bar list as expand(). Voicings are rootless, and each one is the
    inversion that moves the fewest semitones from the chord before it, with a penalty for semitone and minor-ninth rubs."""
    out, prev = [], None
    for tok in plan.replace("|", " ").split():
        names, _, k = tok.partition("*"); bar = []
        for c in names.split(","):
            root, q = re.match(r"([A-G][#b]?)(.*)", c).groups(); r = pitch(root + "0") % 12; low = min((p for p in range(*bass) if p % 12 == r), key=lambda p: abs(p - 35)); best = None
            for shape in itertools.product(*[[p for p in range(lo, hi + 1) if (p - r - i) % 12 == 0] for i in QUALITY[q]]):
                v = sorted(shape); gaps = np.diff(v)
                if min(gaps) < 1 or max(gaps) > 9 or v[-1] - v[0] > 16 or (gaps == 1).sum() > 1: continue
                cost = sum(abs(a - b) for a, b in zip(v, prev)) if prev else abs(np.mean(v) - (lo + hi) / 2) * 4
                cost += sum(4 if b - a == 1 else 12 for a, b in itertools.combinations(v, 2) if (b - a) % 12 == 1) + 0.15 * abs(np.mean(v) - (lo + hi) / 2) ** 1.5 + 3 * (gaps[0] < 3 and v[0] < 53)
                if best is None or cost < best[0]: best = (cost, v)
            prev = best[1]; bar.append((c, low, prev))
        out += [bar] * int(k or 1)
    return out


def at_beat(bar, beat): return bar[min(len(bar) - 1, int(beat * len(bar) / 4))]


def held(bars, start=0, vel=0.65):
    """Pad notes from a chord list. A note shared with the next chord is held, not struck again."""
    out, ringing = [], {}
    for i, b in enumerate(bars):
        for j, c in enumerate(b):
            t = (start + i) * 4 + j * 4 / len(b)
            for p in [p for p in ringing if p not in c[2]]: a = ringing.pop(p); out.append((a, t - a, p, vel))
            for p in c[2]: ringing.setdefault(p, t)
    return out + [(a, (start + len(bars)) * 4 - a, p, vel) for p, a in ringing.items()]


def rows(*table):
    """Rows of (first bar, how many bars, pattern or list of patterns to cycle, velocity) -> (bar, pattern, velocity)."""
    return [(a + i, pat if isinstance(pat, str) else pat[i % len(pat)], v) for a, k, pat, v in table for i in range(k)]


def groove(*table): return [n for bar, pat, v in rows(*table) for n in steps(pat, bar, v)]


def pick(bars, *table, low=12):
    """Ostinato over a chord list. '0:L 3:1 6:3+ 14:2?' = 16th step : chord tone. L is the bass note `low` semitones up,
    a digit indexes the voicing, + is an octave higher, ! and ? are louder and softer."""
    out = []
    for bar, pat, v in rows(*table):
        for tok in pat.split():
            m = re.match(r"(\d+):(L|\d)(\+?)([!?]?)$", tok); c = at_beat(bars[bar], int(m[1]) / 4)
            p = c[1] + low if m[2] == "L" else c[2][int(m[2]) % len(c[2])]
            out.append((bar * 4 + int(m[1]) / 4, 0.25, p + 12 * bool(m[3]), v * {"!": 1.25, "?": 0.7, "": 1}[m[4]]))
    return out


def over(c):
    """The bass player's second note: a fifth up, or, where the fifth would rub (a chord with its third in the bass), the nearest chord tone."""
    r, tones = c[1], {p % 12 for p in c[2]}; k = 7
    if tones & {(r + 6) % 12, (r + 8) % 12}: k = min((k for k in range(3, 10) if (r + k) % 12 in tones), key=lambda k: abs(k - 7))
    return r + k - 12 * (r + k > 45)


def lead_in(bars, i):
    """The bass note that walks into bar i + 1 from a step above or below, whichever does not rub against the chord still ringing."""
    now, b = bars[i][-1], bars[min(i + 1, len(bars) - 1)][0][1]; a, tones = now[1], {p % 12 for p in now[2]}
    ways = (2, -2) if b < a else (-2, 2) if b > a else (7, -5) if a < 36 else (-5, 7); return b + next((k for k in ways if (b + k + 1) % 12 not in tones), ways[0])


def curious():
    """A question in the air. The bass sinks D B Bb A under two notes that never move; F major opens in the middle."""
    s = Song("curious", 104, "intro:4 A:16 B:8 C:12 out:6", "D dorian", "light, forward, asking; the default explainer bed", seed=11)
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    h = expand("Dm*2 Bb As | Dm*2 G*2 Bb*2 As A7 | Dm*2 G*2 Bb*2 Gm Cs | F C/E Dm7 Bb9 F/A Gm7 Bb9 C9 | Dm+ G+ Bb+ Bb+,A+ Dm+ Em F+ G6 Bb^ C6 Dm+ As | Dm*2 G Bb end*2", {
        "Dm": ("D2", "F3 A3 C4 E4"), "G": ("B1", "G3 A3 D4 E4"), "Bb": ("Bb1", "F3 A3 D4 E4"), "As": ("A1", "G3 A3 D4 E4"), "A7": ("A1", "G3 A3 C#4 E4"),
        "Gm": ("G1", "F3 Bb3 D4 A4"), "Cs": ("C2", "F3 Bb3 D4 A4"), "F": ("F2", "A3 C4 E4 G4"), "C/E": ("E2", "G3 C4 D4 G4"), "Dm7": ("D2", "A3 C4 F4 G4"),
        "Bb9": ("Bb1", "A3 D4 F4 C5"), "F/A": ("A1", "C4 F4 G4 C5"), "Gm7": ("G1", "Bb3 F4 A4 C5"), "C9": ("C2", "Bb3 D4 F4 C5"),
        "Dm+": ("D2", "F3 C4 E4 A4"), "G+": ("B1", "A3 D4 E4 G4"), "Bb+": ("Bb1", "A3 D4 E4 G4"), "A+": ("A1", "A3 C#4 E4 G4"), "Em": ("E2", "B3 D4 E4 G4"),
        "F+": ("F2", "C4 E4 G4 A4"), "G6": ("G1", "D4 E4 A4 B4"), "Bb^": ("Bb1", "D4 F4 A4 C5"), "C6": ("C2", "D4 E4 G4 A4"), "end": ("D2", "A3 D4 E4 B4")})

    # pizzicato and marimba share one pattern, three hits each to a bar, so neither ever sounds busy
    turn = "0:L 6:3 11:2 14:3?"
    pizz = s.sampled(pick(h, (0, 3, ["0:L 6:3 11:1?", "0:L 6:3 11:1"], .55), (3, 1, turn, .55), (A, 16, ["0:L 6:3 11:1", "0:L 6:3 10:2 14:1?"], .62), (B, 8, ["2:0 6:2 10:1 14:3", "2:0 6:2 10:3 14:1"], .55),
        (C, 11, ["0:L! 6:3 11:1", "0:L 6:3 10:2 14:1"], .72), (C + 11, 1, turn, .55), (O, 4, ["0:L 6:3 11:1", "0:L 6:3"], .5)), 45, jitter=0.007)
    mar = s.play(pick(h, (A + 4, 12, ["3:1+ 8:2+ 14:3+", "3:1+ 8:2+ 12:3+ 15:2+?"], .5), (B, 8, ["0:0+ 4:1+ 8:2+ 12:3+", "0:0+ 4:2+ 8:1+ 12:3+"], .5),
        (C, 11, ["3:1+ 8:2+ 14:3+", "3:1+ 8:3+ 12:2+ 15:1+?"], .6), (O, 2, "3:1+ 8:2+ 14:3+", .4)), mallet, pan=0.28, wide=0.2, jitter=0.006, kind="marimba", soft=0.9)
    pizz = drive(squash(fx(cut(pizz, low=120), peak(340, -2, 1), peak(3500, 3, .6), high(7000, 3)), -26, 2.5), 1.6)
    s.add("keys", verb(verb(width(pizz, 0.8), "room", -9), "hall", -15), -7); s.add("keys", verb(verb(fx(mar, peak(3000, 3, .6)), "room", -12), "hall", -13), -10)

    # the motif climbs four notes and stops on the ninth: it asks. Later phrases answer lower, then climb further
    tune = line("-:1.5 A4:.5 C5 D5 E5:1 | -:4 | -:1.5 B4:.5 D5 E5 D5:1 | -:2.5 B4:.5? A4:1? | -:1.5 A4:.5 C5 D5 E5:1 | -:2.5 G5:.5 E5:1 | -:1.5 D5:.5 F5 E5 D5:1 | -:4", A + 8, .62)
    tune += line("-:1 G4:.5 C5 E5:2 | -:4 | -:1 A4:.5 C5 F5:2 | -:2.5 E5:.5? D5:1? | -:1 C5:.5 F5 A5:2 | -:4 | -:1 A5:.5 F5 D5:2 | -:4", B, .55)
    tune += line("""-:1.5 A4:.5 C5 D5 E5:1 | -:4 | -:1.5 A4:.5 D5 E5 G5:1 | -:1 E5:.5? C#5:2.5? | -:1.5 A4:.5 C5 D5 E5:1 | -:1.5 B4:.5 D5 E5 G5:1 |
        -:1.5 C5:.5 E5 G5 A5:1 | -:1.5 D5:.5 G5 A5 B5:1! | C6:1.5 A5:.5? F5:2? | -:2 E5:1? D5?""", C, .66)
    tune += line("-:1.5 A4:.5 C5 D5 E5:1 | -:4 | -:4 | -:4 | -:1 A4:.5? D5? E5:2", O, .5)
    bell = s.play(tune, mallet, pan=-0.12, jitter=0.008, late=0.006, kind="marimba", ring=1.5) + s.play(shift(tune, up=12, gain=.55), mallet, pan=0.1, jitter=0.008, late=0.010, kind="glass", ring=0.5) * 0.4
    s.add("lead", verb(echo(bell, 0.75 * s.beat, 0.35, 2600, -13), "hall", -9), -8.5)

    air = 1 + 0.12 * np.sin(np.arange(s.n) / SR * 2 * np.pi / (8 * s.beat))
    pd = ladder(s.play(held(h, vel=.45), pad, att=0.7, rel=1.4), s.curve("0:520 4:560 12:800 20:1700 27:1400 28:1000 38:1300 39:520 40:560 46:300", log=True) * air, 0.25)
    pd = fx(cut(chorus(pd, mix=0.45), low=190), peak(400, -3, .8), high(3000, 3)); s.add("pad", s.ride(verb(width(pd, 1.15), "hall", -8), "0:-3 4:-3 12:-1.5 20:0 28:-1 38.9:-1 39:-3 40:-3 46:-6"), -10)

    bs = []
    for i in range(2, O + 3):
        r = h[i][0][1]
        if len(h[i]) > 1: bs += [(i * 4, 1.5, r, .8), (i * 4 + 2, 1.25, h[i][1][1], .7), (i * 4 + 3.5, .45, lead_in(h, i), .55)]
        elif i < A + 8 or i >= C + 11: bs += [(i * 4, 2.6, r, .7)] + [(i * 4 + 3.5, .45, lead_in(h, i), .5)] * (i % 2)
        elif B <= i < C: bs += [(i * 4, 2.8, r, .72), (i * 4 + 3, .9, over(h[i][0]), .55)]
        else: bs += [(i * 4, 1.3, r, .85), (i * 4 + 1.5, .9, r, .62), (i * 4 + 2.5, .8, r + 12 if i % 2 else over(h[i][0]), .6), (i * 4 + 3.5, .45, lead_in(h, i), .55)]
    s.add("bass", fx(s.play(bs, bass, mono=True, jitter=0.004, late=-0.002, bite=0.5), peak(130, 2, .8), peak(300, -1, 1)), -8)

    roll = "........ o.g.x.x."; tick = "........ g.gogogx"
    kk = groove((A + 4, 4, "x....... ........", .8), (A + 8, 7, "x.....o. x.......", .8), (B, 7, "x....... ........", .8), (C, 11, "x.....x. x.....o.", .85))
    rm = groove((3, 1, roll, .7), (A + 4, 4, "....o... ....o...", .7), (A + 8, 8, "....x... ....x..g", .7), (C, 11, "....x..g ....x...", .75), (C + 11, 1, roll, .7))
    sh = groove((3, 1, tick, .6), (A + 8, 8, "ogxg ogxg ogxg ogxo", .6), (B, 8, "o.x. o.x. o.x. o.xg", .6), (C, 11, "xgXg xgXg xgXg xgXo", .6), (C + 11, 1, tick, .6), (O, 2, "o.x. o.x. o.x. o.x.", .5))
    s.add("drums", s.play(kk, kick, jitter=0.003, low_f=52, ring=0.17, click=0.2), -12)
    s.add("drums", verb(s.play(rm, rim, pan=0.16, jitter=0.004, late=0.004), "room", -8), -18)
    s.add("drums", s.play(sh, shaker, pan=-0.3, jitter=0.005, late=-0.003), -17)
    s.add("drums", verb(s.play(groove((B, 8, "........ x.......", .7)), shot("perc_snap", dark=12000), pan=0.1, late=0.006), "plate", -8), -17)
    s.add("drums", verb(s.play(groove(*[(a, 1, "........ ..o.o.xx", .6) for a in (A + 15, B + 7, C + 7)]), shot("drum_tom_mid_soft", dark=4000), pan=-0.15), "room", -9), -17)
    s.add("texture", s.swell((A, A + 8, B, C, O)), -19)
    return s



def pulse():
    """Technology and tools. A sixteenth arpeggio built from notes all four chords share, so only the filter and the bass move."""
    s = Song("pulse", 112, "intro:4 A:16 B:8 C:12 out:4", "A minor", "modern, clean, moving; technology and tools", seed=23)
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    h = expand("Am*2 F Es | Am*2 F*2 Dm*2 Em*2 | Am*2 F*2 Dm*2 Em Es | F+ G+ Am+ C/E F^ G^ Dm+ E+ | Am+ Am+ F^ F^ C G+ Dm+ E+ F+ G+ Am+ Es | Am*2 F end", {
        "Am": ("A1", "G3 B3 C4 E4"), "F": ("F1", "G3 A3 C4 E4"), "Dm": ("D2", "F3 A3 C4 E4"), "Em": ("E2", "G3 B3 D4 E4"), "Es": ("E2", "A3 B3 D4 E4"),
        "F+": ("F1", "A3 C4 E4 G4"), "G+": ("G1", "B3 D4 E4 A4"), "Am+": ("A1", "B3 C4 E4 G4"), "C/E": ("E2", "C4 D4 G4 B4"), "F^": ("F1", "C4 E4 G4 A4"),
        "G^": ("G1", "D4 E4 A4 B4"), "Dm+": ("D2", "A3 C4 E4 F4"), "E+": ("E2", "A3 B3 D4 E4"), "C": ("C2", "B3 D4 E4 G4"), "end": ("A1", "G3 B3 E4 A4")})
    k_half, k_four = "x....... ..x.....", "x...x... x...x..."
    kicks = groove((A + 4, 4, "x....... ........", .85), (A + 8, 8, [k_half, "x.....o. ..x....."], .9), (B, 6, "x....... ........", .8), (C, 10, k_four, .92), (C + 10, 1, "x...x... x.......", .9))

    # arpeggio: ten of the sixteen steps, the gaps are the groove; a dotted-eighth echo fills some of them back in
    arp = pick(h, (0, 4, "0:0 2:2 3:1 6:3 8:0 10:2 11:1 14:3", .5), (A, 8, ["0:0! 2:2 3:1 6:3 8:0 10:2 11:1 14:3", "0:0! 2:2 3:1 6:3 8:0 11:2 12:1 14:3 15:2?"], .6),
        (A + 8, 8, ["0:0! 2:2 3:1 5:3? 6:3 8:0 10:2 11:1 13:2? 14:3", "0:0! 2:2 3:1 5:3? 6:3 8:0+ 10:2 11:1 13:2? 14:3 15:1?"], .66),
        (B, 8, "0:0 3:2 6:3 8:1 11:2 14:3", .55), (C, 11, ["0:0! 2:2 3:1 4:0+? 6:3 8:0 10:2 11:1 12:0+? 14:3", "0:0! 2:2 3:1 5:3? 6:3 8:0+ 10:2 11:1 13:2? 14:3 15:0+?"], .72),
        (C + 11, 1, "0:0 2:2 3:1 6:3 8:0 10:2 11:1 14:3", .5), (O, 3, "0:0 2:2 3:1 6:3 8:0 11:1", .5))
    open_ = s.curve("0:420 3.9:560 4:560 12:760 20:900 21:620 28:1000 29:1250 36:1700 38.9:1500 39:560 40:560 43:300", log=True); lfo = 1 + 0.22 * np.sin(np.arange(s.n) / SR * np.pi / (8 * s.beat))
    keys = s.play(arp, synth, wide=0.25, jitter=0.002, amount=2.2, decay=0.13, k=0.7, sq=0.5, fc_at=lambda t: float((open_ * lfo)[min(s.n - 1, int(t * SR))]))
    keys = s.pump(verb(echo(chorus(drive(keys, 1.5), mix=0.35), 0.75 * s.beat, 0.45, 2400, -9), "plate", -15), kicks, 2.0); s.add("keys", keys, -7)

    pd = ladder(s.play(held(h, vel=.45), pad, att=0.5, rel=1.0, detune=9, tri=0.2), s.curve("0:420 4:600 12:900 19:1500 20:2300 27:2600 28:1300 36:1900 38.9:1500 39:600 40:600 44:260", log=True), 0.4)
    s.add("pad", s.ride(s.pump(verb(width(cut(chorus(pd, 0.003, 0.3, 0.6), low=170), 1.2), "hall", -9), kicks, 4.5, 0.24), "0:-2 4:-2 20:0 28:-1.5 38.9:-1.5 39:-2 44:-6"), -9)

    bs = []
    for i in range(2, O + 3):
        r = h[i][0][1]
        if A + 8 <= i < B: bs += [(i * 4, .7, r, .85), (i * 4 + .75, .4, r, .55), (i * 4 + 1.5, .9, r, .7), (i * 4 + 2.75, .4, r + 12, .5), (i * 4 + 3.5, .45, lead_in(h, i), .55)]
        elif C <= i < C + 11: bs += [(i * 4 + b, .42, r + u, v) for b, u, v in ((.5, 0, .8), (1.5, 0, .75), (1.75, 12, .4), (2.5, 0, .8), (3.5, 0 if i % 2 else 12, .6))] + [(i * 4, .3, r, .5)]
        else: bs += [(i * 4, 3.9, r, .7)]
    low_ = s.play(bs, sub, mono=True, jitter=0.001) + fx(s.play(bs, synth, mono=True, jitter=0.001, fc=230, amount=1.4, decay=0.2, k=0.5, sq=0.8), high(1500, -6)) * 0.5
    s.add("bass", s.pump(squash(low_, -18, 2), kicks, 5.0, 0.13), -8)

    # the lead waits for the last section: long glassy notes over the moving floor, call in one bar, silence in the next
    tune = line("-:2 E5:1.5? D5:.5? | B4:3? -:1 | -:4 | -:4 | -:2 G5:1.5? E5:.5? | D5:3? -:1 | -:4 | -:4", B, .5)
    tune += line("E5:1.5 D5:.5 B4:2 | -:4 | E5:1.5 G5:.5 A5:2 | -:4 | G5:1.5 E5:.5 D5:2 | -:2 A5:1? B5:1? | A5:1.5 F5:.5 E5:2 | -:2 D5:1? B4:1? | C5:1.5 E5:.5 G5:2 | B5:1.5 A5:.5 G5:2 | E5:3 -:1", C, .7)
    glass = s.play(tune, mallet, kind="glass", pan=0.1, late=0.004) + s.play(shift(tune, up=-12, gain=.7), synth, pan=-0.1, fc=700, amount=1.5, decay=0.5, k=0.2, rel=0.5, sq=0.1) * 0.35
    s.add("lead", verb(echo(glass, 0.75 * s.beat, 0.5, 3200, -8), "hall", -7), -9.5)

    s.add("drums", s.play(kicks, kick, jitter=0.001, low_f=49, high_f=190, fall=0.018, ring=0.13, click=0.35), -9.5)
    hats = groove((3, 1, "........ g.g.gogo", .5), (A + 4, 4, "..o...o. ..o...o.", .6), (A + 8, 8, ["g.x.g.x. g.x.g.xg", "g.x.g.x. g.xgg.xo"], .62), (B, 8, "....o... ....o.g.", .5),
        (C, 11, ["ggxggoxg ggxggoxg", "ggxggoxg ggxgooxo"], .66), (C + 11, 1, "........ g.g.gogo", .5), (O, 2, "..o...o. ..o...o.", .4))
    s.add("drums", s.play(hats, hat, pan=0.2, jitter=0.002), -17)
    clap = groove((A + 8, 8, "........ x.......", .75), (B, 8, "........ o.......", .7), (C, 11, "....x... ....x...", .8))
    s.add("drums", verb(cut(s.play(clap, shot("perc_snap2", dark=14000), jitter=0.002), low=400) + 0.5 * cut(s.play(clap, shot("sn_dub", tune=3, length=0.09, dark=9000), jitter=0.002), low=500), "plate", -9), -15)
    s.add("drums", verb(s.play(groove((A + 8, 8, ["...g.... ......g.", ".....g.. ...g...g"], .6), (C, 11, ["...o.... .g....g.", ".....g.. ...o...g"], .6)), rim, pan=-0.35, jitter=0.002), "plate", -10), -23)

    # noise that breathes in for two bars before each new section, plus a quiet scatter of data ticks
    rise = np.zeros((s.n, 2), np.float32)
    for bar, k in ((A, 1), (A + 8, 1), (B, 2), (C, 2), (O, 1)):
        i, m = int(s.sec((bar - k) * 4) * SR), int(k * 4 * s.beat * SR); ramp = np.linspace(0, 1, m); rise[i: i + m] += svf(s.rng.standard_normal((m, 2)).astype(np.float32), 500 * 14 ** ramp, 1.2, "band") * (ramp ** 2.2)[:, None]
    s.add("texture", verb(rise, "hall", -8), -22)
    cell = [(float(x) / 4, .1, int(p), .3 + .4 * s.rng.random()) for x, p in zip(np.sort(s.rng.choice(32, 11, replace=False)), s.rng.choice([88, 91, 93, 95, 100, 103], 11))]
    s.add("texture", verb(cut(s.play(repeat(cell, A + 8, 4, 2) + repeat(cell, C, 5, 2), mallet, kind="glass", ring=0.12, wide=0.8, jitter=0.002), low=1500), "plate", -8), -25)
    return s


def warm():
    """Close felt piano. The bass walks down the scale from F to C, and once, near the end, B flat turns minor."""
    s = Song("warm", 78, "intro:4 A:8 B:8 C:8 out:4", "F major", "close, personal, unhurried; money in real life", seed=31, slope=-2.1)
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    h = expand("F2 Bb/F F2 C9 | F C/E Dm Cm,F7 Bb F/A Gm C9 | Bb+ C/Bb Am Dm+ Gm+ As,A7 Dm+ C9 | F C/E Dm Cm,F7 Bb Bbm F/A,Gm C9 | F2 Bb/F end*2", {
        "F2": ("F2", "A3 C4 G4"), "Bb/F": ("F2", "A3 D4 F4"), "C9": ("C2", "Bb3 D4 G4"), "F": ("F2", "A3 E4 G4"), "C/E": ("E2", "G3 D4 E4"), "Dm": ("D2", "F3 C4 E4"),
        "Cm": ("C2", "Eb3 Bb3 D4"), "F7": ("F2", "Eb3 A3 D4"), "Bb": ("Bb1", "D3 A3 C4"), "F/A": ("A1", "F3 C4 E4"), "Gm": ("G1", "Bb3 D4 F4"), "Bb+": ("Bb1", "D4 F4 A4"),
        "C/Bb": ("Bb1", "C4 E4 G4"), "Am": ("A1", "C4 E4 G4"), "Dm+": ("D2", "A3 C4 F4"), "Gm+": ("G1", "Bb3 D4 F4"), "As": ("A1", "G3 D4 E4"), "A7": ("A1", "G3 C#4 E4"),
        "Bbm": ("Bb1", "Db4 F4 G4"), "end": ("F2", "A3 C4 G4")})

    # left hand rolls the bass and a fifth, right hand answers with the chord; the melody is one three-note rise and its fall
    lh, rh = [], []
    for i, b in enumerate(h):
        for j, (nme, r, vo) in enumerate(b):
            t, half = i * 4 + 2 * j, len(b) > 1
            lh += [(t, 1.95 if half else 3.9, r, .52), (t + .5, 1.4 if half else 3.4, r + (12 if nme in ("C/E", "F/A", "C/Bb") else 7), .36)]
            if i < O + 2: rh += [(t + 1, .95 if half else 2.9, p, .34) for p in vo] + ([] if half or i % 2 == 0 else [(t + 2.5, 1.4, p, .26) for p in vo[-2:]])
    tune = line("-:1 C5:1 E5:1.5 D5:.5 | C5:1 G4:3 | -:1 A4:1 C5:1.5 Bb4:.5 | G4:1.5 Bb4:.5 A4:2 | -:1 D5:1 F5:1.5 E5:.5 | C5:1 A4:3 | -:1 Bb4:1 D5 F5 | F5:1.5 D5:.5 C5:2", A, .5)
    tune += line("F5:1.5 E5:.5 D5:1 C5 | E5:3 -:1 | -:1 C5:.5 D5 E5:1 G5 | F5:1.5 E5:.5 C5:2 | Bb4:1 D5 A5:1.5 G5:.5 | G5:1 E5 C#5:2 | D5:1 F5 E5:2 | D5:1.5 C5:.5 C5:2", B, .55)
    tune += line("-:1 C5:1 E5:1.5 D5:.5 | C5:1 G4:3 | -:1 A4:1 C5:1.5 Bb4:.5 | G4:1.5 Bb4:.5 A4:2 | -:1 D5:1 F5 A5 | G5:1.5 F5:.5 Db5:2 | C5:1 E5 D5 Bb4", C, .55)
    tune += line("-:1 C5:1? E5:1.5? D5:.5? | C5:1? A4:3? | -:2 C6:2??", O, .45)
    def piano(notes, thumps):
        x = s.sampled(notes, 0, bank=8, jitter=0.009, strum=0.010); x = fx(cut(x, low=45, high=2600), peak(190, 2, .8), peak(420, -1.5, 1), peak(1500, 1.5, .8)); x = squash(x, -30, 2.4, 0.02, 0.25)
        x = tape(width(x, 0.7), np.random.default_rng(3), wow=3.5, flutter=0.8, g=1.8, top=6500) + s.play([(b, .1, 60, v) for b, _, _, v in thumps], felt, jitter=0.009) * 0.05
        return s.ride(verb(verb(x, "room", -10), "hall", -14), "0:3.5 3.7:3.5 4:0 26.9:0 27:3.5 28:3.5 32:3")
    s.add("keys", piano(lh + rh, lh + rh[::3]), -6); s.add("lead", piano(tune, tune), -8)         # two stems from one piano: a scene can drop the tune and keep the chords

    pd = ladder(s.play(held(h[A - 1:A], A - 1, .5) + held(h[A + 4:], A + 4, .5), pad, att=1.2, rel=1.8, detune=5, tri=0.6), s.curve("0:380 4:380 8:420 12:700 20:900 26.9:700 27:380 28:380 32:300", log=True), 0.1)
    s.add("pad", s.ride(verb(cut(pd, low=160), "hall", -5), "0:-6 8:-6 12:-1 20:0 26.9:-2 27:-6 28:-6 32:-9"), -12)
    strings = s.sampled([n for n in held(h[C:C + 7], C, .5)] + [(C * 4 + b, d, p, .42) for b, d, p in ((0, 4, 81), (4, 4, 79), (8, 4, 76), (12, 4, 74), (16, 4, 74), (20, 4, 73), (24, 4, 72))], 49, late=-0.08, jitter=0.012)
    s.add("pad", s.ride(verb(cut(strings, 180, 4500), "hall", -5), "0:-9 20:-6 21:0 26.5:0 27:-9 32:-9"), -12)

    bs = []
    for i in range(A - 1, O):
        for j, (_, r, _) in enumerate(h[i]):
            half = len(h[i]) > 1; bs += [(i * 4 + 2 * j, 1.7 if half else 2.6, r, .75)] + ([] if half else [(i * 4 + 3, .9, lead_in(h, i) if i % 2 else over(h[i][0]), .5)])
    s.add("bass", fx(s.play(bs, bass, mono=True, jitter=0.007, late=0.006, bite=0.25, top=650), peak(120, 2, .8)), -9)

    # half-time brushes: the backbeat is a slap on three, the left hand barely stirs, the foot closes the hat on two and four
    on = ((A + 4, 4, .7), (B, 8, .8), (C, 7, .85)); brush = lambda pat, note, up=.8: [(b, d, note, v * up) for b, d, _, v in groove(*[(a, k, pat, v) for a, k, v in on])]
    s.add("drums", s.play(groove(*[(a, k, ["x....... ..o.....", "x.....o. ........"], v) for a, k, v in on]), kick, jitter=0.005, low_f=54, high_f=110, ring=0.14, click=0.05), -13)
    taps = brush(["........ x.......", "........ x......."], 39) + brush(["......g. ......g.", "...g.... ....g..g"], 38)
    s.add("drums", verb(cut(s.sampled(taps, 40, bank=128, jitter=0.006, late=0.010), low=160), "room", -6), -17)
    s.add("drums", verb(s.sampled(brush("....o... ....o...", 44, .7), 40, bank=128, jitter=0.006), "room", -8), -26)
    s.add("drums", verb(s.sampled([(i * 4 + b, 1.9, 40, v) for a, k, _ in on for i in range(a, a + k) for b, v in ((0, .4), (2, .6))], 40, bank=128, jitter=0.01), "room", -7), -29)
    s.add("texture", tape(s.swell((A, A + 4, B, C, O), rhodes, beats=3.5, p=67), s.rng, top=5000), -22)          # G belongs to every chord it leads into
    return s


def felt(f, dur, vel, rng):
    """The knock and rustle of a felted hammer, heard from inside the piano."""
    n = int(0.09 * SR); t = np.arange(n) / SR; x = cut(rng.standard_normal(n), 90, 420 * rng.uniform(0.8, 1.2)) * np.exp(-t / 0.014) * 3 + cut(rng.standard_normal(n), 1500, 5000) * np.exp(-t / 0.03) * 0.10
    return x * fade(n, 0.002, 0.02) * vel


def specks(s, rate=4.0):
    """Specks on an old record: a few clicks a second, most of them barely there. No hiss: under a voice it only sounds like a fault."""
    d = np.zeros((s.n, 2)); k = int(s.n / SR * rate)
    for i, a, side in zip(s.rng.integers(0, s.n - 400, k), s.rng.pareto(2.2, k).clip(0, 6) + 0.15, s.rng.uniform(0.25, 0.75, k)): d[i: i + 3] += a * s.rng.choice([-1, 1]) * np.array([1 - side, side])
    return cut(d, 500, 3500, 1)


def tension():
    """The problem gets worse. Everything hangs over a D that never leaves while one voice climbs A, B flat, B, C, C sharp."""
    s = Song("tension", 92, "intro:4 A:8 B:8 C:12 out:4", "D minor", "uneasy, ticking, tightening; the problem gets worse", seed=47, slope=-1.9)
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    h = expand("D5*3 A9 | Dm*2 Bb/D*2 Gm/D*2 Eb/D A9 | Dm Dm/C Bb A7 Dm A/C# F/C Bdim | Dm Bb/D G/D D7 Gm/D Eb/D Bb/D E0 F6 Gm+ A7+ A9 | Dm D5*3", {
        "D5": ("D2", "D3 A3 E4"), "A9": ("D2", "D3 G3 Bb3 E4"), "Dm": ("D2", "D3 A3 E4 F4"), "Bb/D": ("D2", "D3 Bb3 E4 F4"), "Gm/D": ("D2", "D3 Bb3 D4 G4"), "Eb/D": ("D2", "Eb3 Bb3 D4 G4"),
        "Dm/C": ("C2", "D3 A3 D4 F4"), "Bb": ("Bb1", "D3 A3 D4 F4"), "A7": ("A1", "C#3 G3 D4 E4"), "A/C#": ("C#2", "E3 A3 C#4 G4"), "F/C": ("C2", "F3 A3 C4 G4"), "Bdim": ("B1", "F3 A3 B3 D4"),
        "G/D": ("D2", "D3 B3 F4 G4"), "D7": ("D2", "D3 C4 F4 A4"), "E0": ("E2", "D3 Bb3 E4 G4"), "F6": ("F2", "D3 A3 D4 F4"), "Gm+": ("G2", "D3 Bb3 D4 G4"), "A7+": ("A1", "C#3 G3 Bb3 E4")})

    # drone: two slightly different tunings of the same open fifth, so it beats slowly by itself
    dr = s.play([(i * 8, 8.2, p, v) for i in range(s.bars // 2) for p, v in ((26, .5), (38, .8), (45, .55))], pad, att=1.6, rel=2.5, detune=7, tri=0.3, voices=6)
    wob = 1 + 0.35 * np.sin(np.arange(s.n) / SR * 2 * np.pi / (16 * s.beat)); dr = ladder(dr, s.curve("0:170 3:230 4:230 12:300 20:420 30:650 31:230 32:230 36:120", log=True) * wob, 0.9)
    s.add("bass", s.ride(cut(drive(dr, 2.2), low=32, high=420), "0:-4 4:-1 12:0 20:0 31:0 31.1:-2 36:-4"), -8)

    # low strings in eighths from B on, a touch of synth underneath so the bow noise has weight behind it
    st8 = [(i * 4 + k / 2, .42, h[i][0][1] + 12, (.55, .3, .42, .3, .5, .3, .42, .36)[k] * (.8 if i < C else 1)) for i in range(B, C + 11) for k in range(8)]
    cello = fx(cut(s.sampled(st8, 48, bank=40, jitter=0.005), low=70), peak(240, -2, .8), peak(1800, 2, .8)) + s.play(st8, synth, jitter=0.004, fc=320, amount=1.6, decay=0.12, k=0.4) * 0.12
    s.add("keys", s.ride(verb(verb(squash(cello, -24, 3, 0.01, 0.2), "room", -8), "hall", -11), "0:0 12:-6 16:-3 20:-2 28:0 31:0"), -8.5)

    # swells: each chord starts from nothing, leans on the bar line and is gone
    def leaning(bars_, start, span, program, vel, bank=0):
        ns = [n for k in range(0, len(bars_), span) for n in [((start + k) * 4, span * 4 - .1, p, vel) for p in bars_[k][0][2]]]; x = s.sampled(ns, program, bank=bank, jitter=0.01); g = np.zeros(s.n)
        for k in range(0, len(bars_), span):
            i, m = int(s.sec((start + k) * 4) * SR), int(span * 4 * s.beat * SR); u = np.linspace(0, 1, m); g[i: i + m] = np.maximum(g[i: i + m], (np.minimum(1, u / 0.82) ** 2.4 * np.minimum(1, (1 - u) / 0.10))[: s.n - i])
        return svf(x * g[:, None].astype(np.float32), 500 + 5200 * g ** 1.3, 0.6)
    sw = leaning(h[A:B], A, 2, 49, .6) + leaning(h[B:C], B, 1, 49, .55) * 0.8 + leaning(h[C:C + 11], C, 1, 44, .7)
    s.add("pad", verb(cut(sw, 150, 6000), "hall", -4), -10.5)
    climb = [(A * 4 + 8 * k, 7.5, p, .5) for k, p in enumerate((81, 82, 82, 79))] + [((C + k) * 4, 4.0, p, .5 + .03 * k) for k, p in enumerate((69, 70, 71, 72, 74, 75, 77, 79, 81, 82, 85))]
    s.add("pad", s.ride(verb(fx(cut(s.sampled(climb, 49, bank=20, late=-0.05), low=300), high(4000, -4)), "hall", -3), "0:-10 4:-10 12:-8 20:-6 30.8:2 31:-20 36:-20"), -15)

    # the clock: sixteenths, accents in threes across the bar so the pulse keeps slipping
    loud = ((.55, 0, A), (.7, A, B), (.8, B, C), (1.0, C, C + 11), (.55, C + 11, O), (.4, O, O + 2))
    tk = [(b * 4 + k / 4, .1, 84 if (k + b * 16) % 2 else 79, (.9 if (k + 2 * b) % 3 == 0 else .42) * a) for a, k0, k1 in loud for b in range(k0, k1) for k in range(16)]
    tk = [n for n in tk if n[0] >= 4 and not (n[0] >= 4 * (O + 1) and (n[0] * 4) % 4)]
    s.add("drums", verb(s.play(tk, clock, wide=0.35, jitter=0.0015), "room", -9), -19)
    heart = groove((2, 2, "x.o..... ........", .7), (A, 8, "x.o..... ........", .75), (B, 8, "x.o..... x.......", .8), (C, 11, "x.o..... x.o.....", .9), (C + 11, 1, "x.o..... ........", .7))
    s.add("drums", s.play(heart, kick, jitter=0.003, low_f=55, high_f=105, fall=0.03, ring=0.24, click=0.02), -10)
    tom = groove((B + 6, 1, "........ ....o.x.", .7), (B + 7, 1, "x...o... o.o.xoxx", .75), (C, 4, ["......x. ........", "......x. ..o....."], .7),
        (C + 4, 4, ["...x..x. ..o.....", "...x..x. ..o...oo"], .8), (C + 8, 3, ["...x..x. ..x...xx", "..xx..x. ..x.x.xx"], .95))
    s.add("drums", verb(cut(s.play(tom, shot("drum_tom_lo_hard", tune=-4, dark=2600), wide=0), low=50), "hall", -9), -15)

    # single low piano notes, long room: D, then the E flat that does not belong
    pn = line("D2:4 | - | - | -:2 A1:2? | D2:4 | - | D2:4 | -:2 Eb2:2 | D2:4 | - | Bb1:4 | -:2 A1:2", 0, .62) + line("D2:4 | -:3 F2:1? | Bb1:4 | A1:4 | D2:4 | C#2:4 | C2:4 | B1:4", B, .68)
    pn += line("D2:4 | -:2 Bb1:2 | B1:4 | C2:4 | -:2 G1:2 | Eb2:4 | D2:4 | E2:4 | F2:4 | G2:4 | A1:4 | -:2 A1:2?", C, .75) + line("D2:4 | -:4 | -:2 D2:2?", O, .6)
    piano = s.sampled(pn + [(b, d, p - 12, v * .7) for b, d, p, v in pn], 0, late=0.004); piano = drive(fx(cut(piano, low=35, high=3400), peak(110, 2, .8), peak(700, -2, .8)), 1.8)
    s.add("lead", verb(verb(piano, "room", -12), "cloud", -9), -11)

    metal = shot("perc_bell", tune=-14, dark=5200); far = s.play([(b * 4, 2, 60, .7) for b in (A, B, C, C + 4, C + 8)], metal) + s.swell((A, B, C, C + 8, O), beats=3)
    s.add("texture", verb(cut(far, 250), "cloud", -5), -22)
    return s


def clock(f, dur, vel, rng):
    """An escapement: a tiny knock with a bright ring, no two alike."""
    n = int(0.05 * SR); t = np.arange(n) / SR; q = f / 800 * rng.uniform(0.99, 1.01)
    x = np.sin(2 * np.pi * 5200 * q * t) * np.exp(-t / 0.0035) + 0.6 * np.sin(2 * np.pi * 7900 * q * t + 1) * np.exp(-t / 0.002)
    x += 0.35 * np.sin(2 * np.pi * 1150 * q * t) * np.exp(-t / 0.005) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.0012)
    return (x * fade(n, 0.0002, 0.01) * vel ** 1.4).astype(np.float32)


def lift():
    """The turn and the payoff. The bass climbs the scale under D major, the plucks open, strings carry a tune in long notes."""
    s = Song("lift", 108, "intro:4 A:8 B:8 C:16 out:6", "D major", "open, bright, steady; the turn and the payoff", seed=59)
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    h = expand("G D/F# Em As | D*2 G*2 Bm*2 As A | Em+ D/F#+ G+ A+ Bm+ A/C# G^ As+ | D+ A/C# Bm+ G+ D/F#+ G6 Em+ As+ D+ A/C# Bm+ G+ D/F#+ G^ Em+ As | G D/F# Em G D2*2", {
        "D": ("D2", "F#3 A3 D4 E4"), "G": ("G1", "F#3 A3 B3 D4"), "D/F#": ("F#1", "E3 A3 D4 F#4"), "Em": ("E2", "G3 B3 D4 F#4"), "As": ("A1", "G3 A3 D4 E4"), "Bm": ("B1", "F#3 A3 D4 E4"), "A": ("A1", "E3 A3 C#4 E4"),
        "Em+": ("E2", "B3 D4 E4 G4"), "D/F#+": ("F#2", "A3 D4 E4 A4"), "G+": ("G1", "B3 D4 F#4 A4"), "A+": ("A1", "C#4 E4 A4 B4"), "Bm+": ("B1", "D4 F#4 A4 B4"), "A/C#": ("C#2", "C#4 E4 A4 B4"),
        "G^": ("G1", "B3 D4 F#4 B4"), "As+": ("A1", "B3 D4 E4 A4"), "D+": ("D2", "A3 E4 F#4 A4"), "G6": ("G1", "B3 E4 F#4 A4"), "D2": ("D2", "F#3 A3 D4 E4")})
    kicks = groove((A + 4, 4, "x....... x.......", .85), (B, 7, "x...x... x...x...", .85), (B + 7, 1, "x...x... x.......", .85), (C, 15, "x...x... x...x...", .95))

    # plucks: a muted string pattern that lets its notes ring longer in every section
    low_p, hi_p = ["0:L 3:1 6:3 8:2 11:1 14:3", "0:L 3:1 6:3 8:2 10:3 13:2 14:1?"], ["0:L! 2:1? 3:2 6:3 8:1 11:2 14:3", "0:L! 2:1? 3:2 6:3 8:0+ 11:3 13:2? 14:1"]
    a_ = s.play(pick(h, (0, 4, low_p, .5), (A, 8, low_p, .62), (C + 15, 1, low_p[1], .5), (O, 4, low_p, .5)), pluck, wide=0.3, jitter=0.005, damp=0.42, ring=0.7, bright=3000)
    b_ = s.play(pick(h, (B, 8, low_p, .7), (C, 15, hi_p, .8)), pluck, wide=0.35, jitter=0.005, damp=0.30, ring=1.6, bright=4200)
    c_ = s.play(pick(h, (B, 8, ["4:3+ 12:2+", "4:2+ 12:3+ 14:1+?"], .5), (C, 15, ["2:3+? 4:2+ 8:3+ 12:1+ 14:2+?", "2:3+? 4:1+ 8:2+ 12:3+ 14:3+?"], .55)), pluck, pan=0.35, jitter=0.005, damp=0.25, ring=1.0, bright=5200)
    s.add("keys", s.pump(verb(verb(echo(squash(a_ + b_ + c_ * 0.8, -22, 2), 0.75 * s.beat, 0.35, 3200, -13), "room", -12), "hall", -12), kicks, 1.5), -6.5)

    # the tune: first the four-note rise from the curious bed, now in major and answered, then sung in long notes
    call = line("-:1.5 A4:.5 D5 E5 F#5:1 | -:4 | -:1.5 B4:.5 D5 F#5 E5:1 | -:4 | -:1.5 A4:.5 D5 E5 F#5:1 | -:2.5 A5:.5 F#5:1 | -:1.5 D5:.5 E5 D5 B4:1 | -:4", A, .6)
    song_ = line("G5:3 F#5:1 | F#5:2 E5 | D5:3 F#5:1 | E5:4 | F#5:3 A5:1 | A5:2 E5 | B5:3 A5:1 | A5:4", B, .5) + line("D5:4 | A4:4 | B4:2 D5 | B4:4 | A4:8", O, .5)
    song_ += line("""F#5:3 E5:1 | E5:2 C#5 | D5:3 B4:1 | B4:2 D5 | A4:2 D5 | E5:2 F#5 | G5:3 F#5:1 | E5:4 |
        A5:3 F#5:1 | E5:4 | F#5:2 D5 | B5:2 A5 | A5:3 F#5:1 | F#5:2 D5 | G5:3 F#5:1 | E5:4""", C, .6)
    bells = s.play(call + [(b, d, p, v * .8) for b, d, p, v in song_ if b >= C * 4], mallet, kind="glass", pan=0.12, late=0.004) + s.play(call, mallet, kind="marimba", pan=-0.1, late=0.006) * 0.8
    s.add("lead", verb(echo(bells, 0.75 * s.beat, 0.4, 3400, -11), "hall", -8), -10.5)
    vln = s.sampled(song_, 49, bank=20, late=-0.09, jitter=0.012) + s.sampled(shift(song_, up=-12, gain=.9), 49, bank=30, late=-0.09, jitter=0.015) * 0.8
    s.add("lead", s.ride(verb(fx(cut(vln, low=240), peak(2600, -2, .8), high(7000, -3)), "hall", -4), "0:-3 11.9:-3 12:1 19.9:1 20:0 35:0 36:-2 42:-9"), -10)

    pd = ladder(s.play(held(h, vel=.45), pad, att=0.6, rel=1.3, detune=8, tri=0.25), s.curve("0:480 4:620 12:1300 20:2600 34.8:2600 35:560 36:900 42:300", log=True), 0.25)
    lowstr = s.sampled(held(h[B:O - 1], B, .5), 49, late=-0.08, jitter=0.012)
    s.add("pad", s.ride(s.pump(verb(width(cut(chorus(pd, mix=0.5), low=180), 1.2), "hall", -8), kicks, 3.0), "0:-3 4:-3 12:-1 20:0 34.9:0 35:-3 36:-1 42:-6"), -9)
    s.add("pad", s.ride(verb(cut(lowstr, 180, 5000), "hall", -6), "0:-6 12:-4 20:0 42:0"), -13)

    bs = []
    for i in range(1, O + 4):
        r = h[i][0][1]
        if i < A + 4 or i >= C + 15: bs += [(i * 4, 3.6, r, .7)]
        elif i < C: bs += [(i * 4, 1.4, r, .8), (i * 4 + 1.5, .9, r, .6), (i * 4 + 2.5, 1.0, r, .7), (i * 4 + 3.5, .45, lead_in(h, i), .55)]
        else: bs += [(i * 4 + k / 2, .44, r + (12 if k in (3, 7) else 0), v) for k, v in enumerate((.85, .5, .7, .5, .8, .5, .7, .55))]
    s.add("bass", s.pump(fx(s.play(bs, bass, mono=True, jitter=0.003, bite=0.6, top=1200), peak(130, 1.5, .8)), kicks, 4.0, 0.12), -8)

    s.add("drums", s.play(kicks, kick, jitter=0.002, low_f=52, high_f=180, ring=0.15, click=0.25), -10.5)
    clap = groove((B, 8, "....x... ....x...", .75), (C, 15, "....x... ....x...", .85))
    snap = cut(s.play(clap, shot("perc_snap2", dark=14000), late=0.004), low=350) + 0.6 * cut(s.play(clap, shot("drum_snare_soft", tune=2, dark=9000), late=0.004), low=200)
    s.add("drums", verb(snap, "plate", -8), -14)
    sh = groove((3, 1, "........ g.gogogx", .6), (A, 4, "..o...o. ..o...o.", .5), (A + 4, 4, "g.x.g.x. g.x.g.xg", .55), (B, 8, "googoogo oogoogoo", .6),
        (C, 15, "xgXgxgXg xgXgxgXo", .62), (C + 15, 1, "........ g.gogogx", .6), (O, 3, "..o...o. ..o...o.", .5))
    s.add("drums", s.play(sh, shaker, pan=-0.3, jitter=0.004, late=-0.002), -18)
    s.add("drums", s.play(groove((C, 15, "..x...x. ..x...x.", .6)), hat, pan=0.3, jitter=0.003, length=0.07, tone=7600), -20)
    s.add("drums", verb(s.play(groove((A + 7, 1, "........ ..o.oxxX", .6), (B + 7, 1, "........ o.o.xxXX", .8), (C + 7, 1, "........ ....oxxX", .7)), shot("drum_tom_mid_soft", dark=5000), pan=-0.1), "hall", -10), -15)
    s.add("texture", s.swell((A, A + 4, B, C, C + 8, O), beats=3), -17); s.add("texture", verb(s.play([(b * 4, 4, 60, .8) for b in (B, C, C + 8)], shot("drum_cymbal_soft", tune=-2, dark=9000), pan=0.2), "hall", -6), -20)
    return s



def upright(f, dur, vel, rng):
    """The string of a double bass: finger pull, growl, wooden body. Laid under the sampled bass, which has the weight but no hands."""
    x = pluck(f, dur, 1.0, rng, bright=1500 + 1300 * vel, damp=0.30, ring=2.6, where=0.11, body=False); t = np.arange(len(x)) / SR; k = min(len(x), int(0.03 * SR))
    x = x * (1 + 0.6 * np.exp(-t / 0.05)); x[:k] += cut(rng.standard_normal(k), 180, 1400) * np.exp(-np.arange(k) / (0.007 * SR)) * 0.30
    return fx(cut(x.astype(np.float32), 55, 2600), peak(115, 3, 1.2), peak(290, -3, 1), peak(900, 3, .9)) * vel


def archive():
    """A quartet in a small room, about 1962: brushes, walking bass, piano, vibraphone. A minor swing tune with a major bridge."""
    s = Song("archive", 126, "intro:4 A:16 B:8 C:16 out:6", "D minor", "busy, dry, period; 1960s Wall Street back office", seed=62, swing=0.66, slope=-1.9, mono=("bass", "drums"))
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    turn = "Em7b5,A7alt"; first = f"Dm69 {turn} Dm69 Dm9,D7alt Gm9 C13 Fmaj9,Bb13 {turn}"; last = f"Dm69 {turn} Dm69 {turn}"
    h = changes(f"{last} | {first} | {first} | Fmaj9 Gm9,C13 Am9 Abdim7 Gm9 C13 F69 {turn} | {first} | {first} | {last.rsplit(' ', 1)[0]} Gm9,A7alt Dm69 Dm69")

    # walking bass, written out: roots or thirds on one, a scale or chromatic step into every change; two in the bar over the bridge
    walk = line("""D2:2 A2 | E2 A1 | D2 F2 | E2:1 G2 A2 C#2 |
        D2 E2 F2 A2 | E2 D2 C#2 A1 | D2 F2 A2 D3 | C3 A2 F#2 A2 | G2 Bb2 D3 Db3 | C3 Bb2 A2 G2 | F2 A2 Bb2 F2 | E2 G2 A2 C#3 |
        D3 A2 F2 D2 | E2 G2 C#2 A1 | D2 A2 B2 C3 | D3 C3 A2 F#2 | G2 A2 Bb2 B2 | C3 Bb2 G2 E2 | F2 C3 Bb2 D2 | E2 D2 C#2 E2 |
        F2:2 C3:1.5 F#2:.5? | G2:2 C3:1.5 E3:.5? | A2:2 E2:1.5 G2:.5? | Ab2:2 D3:1.5 Ab2:.5? | G2:2 D3:1.5 Db3:.5? | C3:2 G2:1.5 E2:.5? | F2:2 C3 | E2:1 Bb2 A2 C#3 |
        D3 C3 B2 A2 | G2 E2 A2 C#2 | D2 F2 E2 D2 | C2 D2 F#2 A2 | G2 Bb2 D3 F3 | E3 C3 Bb2 G2 | F2 A2 Bb2 F2 | E2 G2 A2 C#3 |
        D3 F3 D3 A2 | Bb2 G2 A2 E2 | F2 D2 A1 D2 | C2 A1 D2 F#2 | G2 A2 Bb2 B2 | C3 D3 Bb2 C3 | A2 F2 Bb2 D2 | E2 G2 A2 C#2 |
        D2 A2 F2 D2 | E2 G2 A2 C#2 | D2 F2 A2 F2 | G2 E2 A2 A1 | D2:4 | -:4""", 0, .74)
    skip = [(b + .5, .4, p, .3) for b, d, p, v in walk if d == 1 and s.rng.random() < 0.14 and b % 4 in (1, 3)]     # a ghosted skip note now and then
    accents = {0: 1.08, 1: .94, 2: 1.02, 3: .96}; walk = [(b, d * .96, p, v * accents[int(b) % 4]) for b, d, p, v in walk] + skip
    dbl = s.sampled(walk, 32, jitter=0.005, late=-0.004); string = s.play(walk, upright, mono=True, jitter=0.005, late=-0.004)
    dbl = dbl * float(amp(-20 - loudness(dbl))) + string * float(amp(-27.5 - loudness(string)))
    s.add("bass", verb(squash(drive(fx(cut(dbl, low=42), peak(100, 1.5, .8), peak(330, -2, 1)), 1.8), -24, 2.2, 0.02, 0.14), "room", -15), -7.5)

    # vibes: a riff that calls for two bars and leaves two empty, then the same shape a fourth up; long notes over the bridge
    riff = "-:.5 A4 D5 F5 E5:1 D5:.5 A4 | Bb4:1.5 A4:.5? -:2 | -:4 | -:4 | -:.5 D5 G5 Bb5 A5:1 G5:.5 D5 | E5:1.5 D5:.5? -:2 | -:4 | -:4 |"
    second = "-:.5 A4 D5 F5 E5:1 D5:.5 A4 | Bb4:1.5 A4:.5? -:2 | -:4 | -:3.5 D5:.5 | F5:1.5 D5:.5 -:2 | -:1.5 E5:.5 G5:1 E5:.5 C5 | D5:1 C5? -:2 | -:4 |"
    bridge = "A5:2.5 G5:.5 E5:1 | F5:1.5 D5:.5 -:2 | G5:2.5 E5:.5 C5:1 | D5:4 | F5:2.5 D5:.5 Bb4:1 | A4:1.5 D5:.5 -:2 | C5:1 D5:.5 F5 A5:1.5 G5:.5? | -:4 |"
    solo = """D5:.25 E5 F5:.5 A5:1.5 F5:.5? D5:1 | -:4 | -:1.5 A4:.5 C5 D5 F5:1 | E5:.5 C5 Bb4:1? -:2 | D5:.5 F5 A5:1.5 Bb5:.5 A5 G5 | E5:1.5 G5:.5? -:2 | -:1 A5:.5 G5 F5:1? D5 | -:4 |
        -:.5 F5 A5 D6 C6:1 A5:.5 F5 | G5:1.5 E5:.5? -:2 | -:4 | -:2.5 D5:.5 F#5 A5 | Bb5:1.5 G5:.5 D5:1 -:1 | -:1.5 E5:.5 D5 C5 A4:1 | C5:1 A4:.5? Ab4? -:2 | -:4"""
    tune = line(riff + second + bridge + solo, A, .62) + line("-:.5 A4 D5 F5 E5:1 D5:.5 A4 | Bb4:1.5 A4:.5? -:2 | -:4 | -:4 | -:2 A5:.1? -:1.9 | -:4", O, .55)
    tune += line("(B4 E5 A5):4", O + 4, .5)
    vb = s.play(tune, mallet, kind="vibes", wide=0.25, jitter=0.008, late=0.016, ring=0.8) + 0.25 * s.sampled(tune, 11, jitter=0.008, late=0.016)
    motor = np.sin(np.arange(s.n) / SR * 2 * np.pi * 4.3); vb = vb * np.stack([1 - 0.20 * (1 + motor), 1 - 0.20 * (1 + 0.8 * motor)], 1).astype(np.float32)
    s.add("lead", verb(verb(width(drive(vb, 1.5), 0.8), "room", -10), "plate", -12), -8)

    # piano comping: short rootless chords on the off-beats, a different figure each bar, pushing the next chord early now and then
    figures = ["0:.4 1.5:1.0", "1.5:.4 3.5:.45", "0.5:.4 2.5:1.0", "1:.35 2.5:.4 3.5:.4", "", "1.5:1.6", "2.5:.4 3:.35", "0:.4 1.5:.4 3.5:.4"]; comp = []
    for i in range(1, O + 4):
        busy = sum(b // 4 == i for b, *_ in tune) > 2; fig = figures[int(s.rng.integers(len(figures)))]; fig = "1.5:.4 3.5:.4" if busy and i % 2 else "2.5:.5" if busy else fig
        for tok in ("1.5:.4 2.5:1.0" if i in (3, O - 1) else ("0:1.9 2:1.6" if len(h[i]) > 1 else "0:3.3") if B <= i < C - 1 else fig).split():
            b, d = map(float, tok.split(":")); c = at_beat(h[min(i + (b >= 3.5), s.bars - 1)], 0 if b >= 3.5 else b); comp += [(i * 4 + b, d, p, .50 + .10 * (b % 1 > 0) + .05 * (p == max(c[2]))) for p in c[2]]
    comp += [(O * 4 + 16, 5, p, .5) for p in h[-1][0][2]] + [(O * 4 + 16, 5, 38, .45)]
    pn = s.sampled(comp, 0, jitter=0.008, late=0.008, strum=0.004); pn = drive(fx(cut(squash(pn, -26, 2.5), 150, 6500), peak(420, -2, .8), peak(1900, 2, .8)), 2.0)
    s.add("keys", verb(verb(width(pn, 0.5) * np.array([1.18, 0.78], np.float32), "room", -8), "plate", -18), -9.5)

    # brushes: the right hand taps the ride rhythm on the snare, the left hand stirs, the foot is on two and four
    hits = lambda pat, note, v: [(b, d, note, x) for b, d, _, x in groove(*[(a, k, pat, v * g) for a, k, g in ((3, 1, .8), (A, 16, .9), (B, 8, .7), (C, 16, 1.0), (O, 4, .85))])]
    ride = hits(["o...x.g.o...x.g.", "o...x.g.o...x.o.", "o...x.g.o.g.x.g.", "o...x...o...x.g."], 38, .8); slap = hits(["................", "..............g.", "................", "..........g.g..."], 39, .7)
    turns = ((A + 7, "........ ..o.oox."), (B - 1, "........ o.xoooxo"), (C - 1, "........ ooxoooxx"), (C + 7, "........ ....ooxo"), (O - 1, "........ ..o.oox."), (3, "........ ..o.oox."))
    fills = [(b, .2, 39 if v > .6 else 38, v) for b, _, _, v in groove(*[(bar, 1, pat, .8) for bar, pat in turns])]
    kit = lambda notes, **k: s.sampled(notes, 40, bank=128, jitter=0.004, **k)
    s.add("drums", verb(cut(kit(ride + slap + fills), low=170), "room", -7), -13)
    s.add("drums", verb(kit(hits("....x... ....x...", 44, .8)), "room", -8), -21)
    s.add("drums", verb(fx(kit([(b, d, 51, v * .5) for b, d, _, v in hits("x...x.o. x...x.o.", 51, .7) if C * 4 <= b < (O - 1) * 4]), high(7000, -5)) * np.array([.8, 1.15], np.float32), "room", -10), -24)
    s.add("drums", verb(kit([(i * 4 + b, .95, 40, v) for i in range(3, O + 4) for b, v in ((0, .4), (1, .65), (2, .4), (3, .65))]), "room", -7), -26)
    feather = groove((A, 16, "g...g... g...g...", .7), (B, 8, "g...g... g...g...", .7), (C, 15, ["g...g... g...g...", "g...g.o. g...g..."], .8), (O + 4, 1, "x....... ........", .6))
    s.add("drums", s.play(feather, kick, jitter=0.005, low_f=58, high_f=120, ring=0.10, click=0.05), -17)
    s.stems = {k: tape(width(v, 0.75), np.random.default_rng(6), wow=1.5, flutter=0.5, g=1.3, top=9500) for k, v in s.stems.items()}        # one machine recorded them all
    s.add("texture", specks(s), -46)
    return s


def lofi():
    """Ten minutes of this should be pleasant. The chords fall round the circle of fifths and never quite arrive."""
    s = Song("lofi", 84, "intro:4 A:8 B:8 C:16 out:4", "C major", "relaxed, dusty, patient; long tutorial stretches", seed=84, swing=0.58, grid=0.25, slope=-2.2, mono=("bass", "drums"))
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    loop_ = "Fmaj9 Em11,A7alt Dm9 G13 Cmaj9 Bm7b5,E7alt Am9 Gm9,C13"
    h = changes(f"Fmaj9 Em11,A7alt Dm9 Gm9,C13 | {loop_} | Dm9 G13 Em11 A7#5 Dm9 Fm69 Cmaj9 Gm9,C13 | {loop_} | {loop_} | Fmaj9 Fm69 Cmaj9 Cmaj9", lo=53, hi=72)

    # electric piano: one long chord and one soft echo of it, never the same two bars running. The top note sings, the middle stays back
    figs = ["0:1.7 1.75:.5? 2.5:1.4", "0:2.3 2.75:1.1?", "0:1.2 1.5:2.2?", "0:2.6 3.25:.6?"]; ep = []
    for i in range(O + 3):
        fig = figs[int(s.rng.integers(4))]
        if len(h[i]) > 1: fig = "0:1.8 2:1.7"
        for tok in fig.split():
            b, d = tok.rstrip("?").split(":"); c = at_beat(h[i], float(b)); ep += [(i * 4 + float(b), float(d), p, (.34 if "?" in tok else .5) * (1.12 if p == c[2][-1] else .88)) for p in (c[2][1:] if "?" in tok else c[2])]
    ep += line("-:3 G5:.5? E5? | -:4 | -:4 | -:4 | -:3 D5:.5? E5? | -:4 | -:4 | -:4", A, .42) + line("-:2.5 E5:.5? A5? G5? | -:4 | -:3 B4:.5? D5? | -:4 | -:2.5 E5:.5? F5? A5? | G5:1? -:3 | -:4 | -:4", B, .42)
    rd = s.play(ep, rhodes, wide=0.25, jitter=0.009, strum=0.011); tine = s.sampled(ep, 4, jitter=0.009, strum=0.011)
    rd = rd * float(amp(-20 - loudness(rd))) + tine * float(amp(-24 - loudness(tine)))        # the sampled one adds the wooden front of the note
    rd = drive(fx(cut(rd, 140, 8000, 1), peak(290, -6, .6), peak(1800, 2, .7)), 1.3); trem = 0.16 * np.sin(np.arange(s.n) / SR * 2 * np.pi * 1.4)
    kicks = groove(*[(a, k, ["x......o ..x.....", "x......o ..x..o.."], v) for a, k, v in ((A, 8, .85), (B, 7, .8), (C, 15, .9))], (B + 7, 1, "x......o ........", .8))
    rd = s.pump(verb(chorus(rd, 0.0016, 0.6, 0.35) * np.stack([1 + trem, 1 - trem], 1).astype(np.float32), "plate", -13), kicks, 1.5, 0.16)
    s.add("keys", tape(rd, np.random.default_rng(3), wow=2.5, flutter=0.4, g=1.1, top=12000), -5.5)

    pd = ladder(s.play(held(h, vel=.45), pad, att=0.9, rel=1.4, detune=5, tri=0.6), s.curve("0:380 12:420 20:600 27:480 28:560 35:520 36:380 40:260", log=True), 0.1)
    s.add("pad", tape(s.pump(verb(cut(pd, low=260), "hall", -8), kicks, 4.0, 0.2), np.random.default_rng(3), wow=2.5, flutter=0.4, g=1.1, top=9000), -15)

    bs = []
    for i in range(2, O + 3):
        r = h[i][0][1]
        if len(h[i]) > 1: bs += [(i * 4, 1.6, r, .8), (i * 4 + 2, 1.5, h[i][1][1], .75), (i * 4 + 3.75, .22, lead_in(h, i), .5)]
        elif i % 2: bs += [(i * 4, 1.5, r, .82), (i * 4 + 1.75, .5, r + 12 if r < 34 else r, .5), (i * 4 + 2.5, 1.3, r, .7)]
        else: bs += [(i * 4, 2.2, r, .82), (i * 4 + 2.5, .7, over(h[i][0]), .6), (i * 4 + 3.5, .4, lead_in(h, i), .55)]
    s.add("bass", s.pump(fx(s.play(bs, bass, mono=True, jitter=0.006, late=0.008, bite=0.22, top=520), peak(110, 2, .8)), kicks, 2.5, 0.10), -7.5)

    # a dusty kit: hats lean back, the snare a shade later still
    on = ((A, 8, .8), (B, 7, .75), (C, 15, .9)); dust = lambda x, top: cut(drive(squash(x, -18, 3, 0.004, 0.09), 3.0, 0.2), high=top)
    s.add("drums", dust(s.play(kicks, shot("drum_bass_soft", tune=-1, dark=2600), jitter=0.004) + 0.7 * s.play(kicks, kick, jitter=0.004, low_f=50, high_f=120, ring=0.13, click=0.05), 4500), -10)
    back = ["....x... ....x...", "....x..g ....x...", "....x... .g..x...", "....x... ....x.g."]
    sn = groove(*[(a, k, back, v) for a, k, v in on if a != B], (3, 1, "........ ....x.o.", .7), (B + 7, 1, "........ ....x.oo", .75), (C + 15, 1, "........ ....x.o.", .7))
    s.add("drums", verb(dust(s.play(sn, shot("drum_snare_soft", tune=-2, dark=8000), jitter=0.004, late=0.013) + 0.35 * s.play(sn, shot("sn_dub", tune=-3, dark=6000), jitter=0.004, late=0.013), 9000), "room", -10), -11.5)
    s.add("drums", verb(dust(s.play(groove((B, 8, ["....x... ....x...", "....x... ....x..g"], .7)), rim, pan=0.12, jitter=0.004, late=0.010), 9000), "room", -8), -16)
    ht = groove((1, 2, ["x.o.x.o. x.o.x.og", "x.o.x.o. x.o.x.o."], .5), (O, 2, ["x.o.x.o. x.o.x.og", "x...x... x...x..."], .45),
        *[(a, k, ["x.o.x.og x.o.x.o.", "x.o.xgo. x.o.x.og", "x.o.x.o. xgo.x.o."], v * .8) for a, k, v in on if a != B])
    s.add("drums", dust(s.play(ht, shot("drum_cymbal_closed", tune=-3, dark=8000), pan=0.18, jitter=0.005, late=0.005), 11000), -18.5)
    s.add("drums", dust(s.play(groove((B, 7, ["o.g.o.g. o.g.o.gg", "o.g.o.g. o.g.o.g."], .8), (C, 15, ["..g...g. ..g...g.", "..g...g. ..g..gg."], .6)), shaker, pan=-0.3, jitter=0.006, tone=5200), 10000), -23)

    # a muted guitar asks in one bar and leaves the next one alone; two phrases in A, a full verse in C
    gtr = line("-:4 | -:4 | -:1 F5:.5 E5 C5:1 -:1 | -:4 | -:4 | -:4 | -:1.5 B4:.5 C5 E5:1.5? | -:4", A, .5)
    gtr += line("""-:1 E5:.5 G5 A5:1 -:1 | -:4 | -:4 | -:2 B4:.5 D5 E5:1 | -:4 | -:4 | -:1 E5:.5 C5 B4:1? -:1 | -:4 |
        -:1 E5:.5 G5 A5:1 C6:1? | -:4 | -:1.5 F5:.5 E5 C5 A4:1 | -:4 | -:1 G5:.5 E5 D5:1 -:1 | -:4 | -:2 C5:.5 E5 G5:1 | -:4""", C, .55)
    gtr = fx(s.play(gtr, pluck, pan=-0.2, jitter=0.010, late=0.012, damp=0.38, ring=1.6, bright=2600), high(3000, -4)); gtr = verb(echo(gtr, 0.75 * s.beat, 0.35, 1800, -12), "room", -8)
    s.add("lead", tape(gtr, np.random.default_rng(3), wow=2.5, flutter=0.4, g=1.2, top=9000), -11)
    s.add("texture", specks(s, 5), -46)
    return s


def minimal():
    """Almost nothing. A and E ring through every chord while the bass and one inner voice move under them."""
    s = Song("minimal", 60, "intro:2 A:8 B:6 C:6 out:2", "D minor", "still, open, serious; one quiet sentence that matters", seed=5, slope=-2.4)
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    h = expand("D5 C | Dm*2 Bb*2 F/A*2 C*2 | Gm*2 Dm+*2 Bb+ C+ | Dm*2 Bb*2 F/A C | D5*2", {
        "D5": ("D2", "A3 D4 E4 A4"), "Dm": ("D2", "A3 F4 A4 E5"), "Bb": ("Bb1", "Bb3 D4 A4 E5"), "F/A": ("A1", "A3 C4 A4 E5"), "C": ("C2", "G3 D4 A4 E5"),
        "Gm": ("G1", "Bb3 D4 A4 F5"), "Dm+": ("D2", "A3 D4 F4 E5"), "Bb+": ("Bb1", "D4 F4 A4 C5"), "C+": ("C2", "E4 G4 A4 D5")})
    slow = 1 + 0.25 * np.sin(np.arange(s.n) / SR * 2 * np.pi / 16)
    pd = s.play(held(h, vel=.4), pad, att=2.4, rel=3.6, detune=7, tri=0.5, voices=7); pd = ladder(pd, s.curve("0:480 2:700 10:1200 14:1800 16:1500 21:900 22:700 24:450", log=True) * slow, 0.15)
    ch = s.sampled(held(h, vel=.35), 52, late=-0.1, jitter=0.02); pd = pd * float(amp(-20 - loudness(pd))) + cut(ch, 220, 2600) * float(amp(-29 - loudness(ch)))
    s.add("pad", verb(width(cut(chorus(pd, 0.004, 0.13, 0.6), low=110), 1.2), "cloud", -4), -2)
    air = s.play(shift(held(h, vel=.3), up=12), pad, att=3, rel=3.6, detune=11, tri=0, voices=5); air = cut(ladder(air, s.curve("0:2500 2:4000 14:7500 16:7000 22:4500 24:2500", log=True) * slow, 0.1), low=2200)
    s.add("pad", verb(air, "cloud", 0), -24)
    held_for = {0: 1, 1: 1, 2: 2, 4: 2, 6: 2, 8: 2, 10: 2, 12: 2, 14: 1, 15: 1, 16: 2, 18: 2, 20: 1, 21: 1, 22: 1.5}        # bar: bars
    # one low note at a time, because two of them a tone apart growl; no jitter, so the note under the loop point is the same wave twice
    s.add("bass", s.play([(i * 4, 4 * k - .15, h[i][0][1], .6) for i, k in held_for.items()], sub, jitter=0, att=0.25, rel=0.35), -9)
    nt = line("-:2 E6:2 | -:4 | -:1 D6:3 | A5:4 | -:2 C6:2 | -:4 | -:1 E6:1.5 D6:1.5 | G5:4", A, .42) + line("-:2 F6:2 | -:1 D6:3 | -:4 | -:2 A5:2 | -:1 C6:1.5 D6:1.5 | E6:4", B, .46)
    nt += line("-:1 A6:3 | -:2 E6:2 | -:1 D6:3 | A5:4 | -:2 C6:2 | -:4", C, .42) + line("-:2 E6:2? | -:4", O, .36)
    pn = s.sampled(nt + shift(nt, up=-12, gain=.55), 0, bank=8, jitter=0.02, strum=0.012); pn = drive(cut(pn, 180, 5200), 1.5)
    s.add("keys", verb(echo(pn, 1.5, 0.5, 2600, -9), "cloud", -2), -9)
    back = np.zeros((s.n, 2), np.float32); w = wet(pn, "hall"); m = int(3.5 * SR)         # the piano's own reverb, backwards, breathing into the next phrase
    for b in (A, A + 4, B, C, C + 4): i = int(s.sec(b * 4) * SR); back[i - m: i] += w[i + SR: i + SR + m][::-1] * np.linspace(0, 1, m)[:, None] ** 2
    s.add("texture", verb(back, "cloud", -3), -17)
    return s


# ================================================================== measuring
def check(folder):
    """Measure the beds on disk the way mix.py hears them: stems decoded and added at unity gain. Two lines of figures per
    bed, then a line for every fault. Returns the number of faults."""
    faults, total = [], 0.0; rms = lambda x: 10 * math.log10(float((x.astype(np.float64) ** 2).mean()) + 1e-15)
    for name in BEDS:
        d = Path(folder) / name; bad = lambda text: faults.append(f"{name}: {text}")
        if not (d / "bed.json").exists(): bad("not built"); continue
        m = json.loads((d / "bed.json").read_text()); S = {}; bar = m["beats"] * 60 / m["bpm"]
        for k in m["stems"]:
            x, rate = sf.read(d / f"{k}.ogg", dtype="float32", always_2d=True); S[k] = np.repeat(x, 2, 1) if x.shape[1] == 1 else x
            if rate != SR: bad(f"{k} is at {rate} Hz")
        if len({len(x) for x in S.values()}) > 1: bad("stems differ in length"); continue
        mix = sum(S.values()); n = len(mix); size = sum(f.stat().st_size for f in d.iterdir()) / 1e6; total += size; marks = [*m["sections"].values(), n / SR]
        for t in marks + m["loop"]:
            if min(abs(t - x) for x in m["bars"]) > 1e-3 if "bars" in m else abs(t / bar - round(t / bar)) > 1e-3: bad(f"{t} s is not on a bar line")

        lufs, tp, lev = loudness(mix), true_peak(mix), rms(mix); corr = lambda x: float(np.corrcoef(x.T)[0, 1]); wide, deep = corr(mix), corr(cut(mix, high=120, order=4)); dc = float(np.abs(mix.mean(0)).max())
        fc, l3 = thirds(mix); off = l3 - (-1.5 * np.log2(fc / 1000)); body = (fc > 80) & (fc < 8000); off = off - np.median(off[body]); voice = rms(cut(mix, 1000, 4000, 4)) - lev
        parts = "  ".join(f"{k} {loudness(mix[int(a * SR): int(b * SR)]):.1f}" for k, a, b in zip(m["sections"], marks, marks[1:]))

        # the loop: the half bar before A and the half bar before the loop end must sound the same. Then join the two ends as
        # mix.py does, with a 30 ms crossfade, and compare the steepest step there with the usual bar line, or with the same
        # beat when the music simply plays on: a tune that starts with a stroke isn't a fault
        a, b = (int(round(t * SR)) for t in m["loop"]); w = int(bar / 2 * SR); near = lambda i: thirds(mix[i - w: i])[1][3:24]; seam = float(np.abs(near(a) - near(b)).mean())
        k, up = 1440, np.linspace(0, 1, 1440)[:, None] ** 0.5; joined = np.concatenate([mix[b - 3 * k: b], mix[b: b + k] * up[::-1] + mix[a: a + k] * up, mix[a + k: a + 3 * k]])
        lines = [int(t * SR) for t in m["bars"] if m["loop"][0] < t < m["loop"][1]] if "bars" in m else range(a + int(bar * SR), b, int(bar * SR))
        edge = lambda x: float(np.abs(np.diff(x, axis=0)).max()); usual = max(float(np.median([edge(mix[i - 3 * k: i + 3 * k]) for i in lines])), edge(mix[a - 3 * k: a + 3 * k])); step = 20 * math.log10(edge(joined) / usual)
        turns = [(h, float(np.abs(near(int(m["sections"][h] * SR)) - near(int(next(t for t in marks if t > m["sections"][h] + 0.01) * SR))).mean())) for h in m.get("holds", [])]        # sections that may go round alone
        # clicks: a corner in the waveform far sharper than anything around it. Drums and dust are clicks by nature, so not there
        clicks = 0
        for k, x in S.items():
            if k in ("drums", "texture"): continue
            c = np.abs(np.diff(x, 3, axis=0)).max(1); clicks += int((c > np.maximum(0.004, 30 * uniform_filter1d(c, 960))).sum())
        hop = SR // 10; frames = 10 * np.log10((mix[a: b][: (b - a) // hop * hop].reshape(-1, hop, 2) ** 2).mean((1, 2)) + 1e-12); quiet = run = 0
        for q in frames < -60: run = run + 1 if q else 0; quiet = max(quiet, run)

        print(f"{name:8s} {n / SR:5.1f} s  {size:.2f} MB  {lufs:.1f} LUFS  true peak {tp:.1f}  crest {20 * math.log10(np.abs(mix).max()) - lev:.1f}  stereo {wide:.2f}, under 120 Hz {deep:.2f}  1 to 4 kHz {voice:.1f} dB  "
              f"off the tilt {np.abs(off[body]).mean():.1f} dB\n{'':8s} {parts}  loop seam {seam:.1f} dB, step {step:.0f} dB  clicks {clicks}  longest silence {quiet / 10:.1f} s"
              + (f"  seams of the sections alone {', '.join(f'{h} {v:.1f}' for h, v in turns)}" if turns else ""), flush=True)
        for h, v in turns:
            if v >= 4: bad(f"section {h} doesn't join its own beginning, {v:.1f} dB")
        for ok, text in ((abs(lufs - TARGET) < 0.5, f"loudness {lufs:.1f}"), (tp < -3, f"true peak {tp:.1f}"), (dc < 1e-3, f"DC {dc:.4f}"),
                         (deep > 0.9, f"bass is not mono enough, {deep:.2f}"), (wide > 0.3, f"too wide for mono, {wide:.2f}"),
                         (voice < -9, f"crowds the voice, {voice:.1f} dB between 1 and 4 kHz"), (clicks == 0, f"{clicks} clicks"),
                         (seam < 3, f"loop seam changes the sound by {seam:.1f} dB"), (step < 6, f"a step at the loop, {step:.0f} dB over the usual bar line"), (quiet < 10, "a hole in the loop")):
            if not ok: bad(text)
    if total > 3 * len(BEDS): faults.append(f"all beds together are {total:.1f} MB, over {3 * len(BEDS)}")
    print(f"{total:.1f} MB in all, {len(faults)} faults"); [print("  " + f) for f in faults]; return len(faults)


BEDS = dict(curious=curious, pulse=pulse, warm=warm, tension=tension, lift=lift, archive=archive, lofi=lofi, minimal=minimal)


def main():
    sys.modules["music"] = sys.modules[__name__]; sys.path.insert(0, str(HERE)); import worlds; BEDS.update(worlds.BEDS)        # five films have a bed of their own, written in worlds.py
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("beds", nargs="*", help=f"any of: {', '.join(BEDS)}"); ap.add_argument("--out", default=str(HERE / "music")); ap.add_argument("--wav", action="store_true", help="also write mix.wav, all stems together")
    ap.add_argument("--check", action="store_true", help="measure what is on disk instead of building"); a = ap.parse_args()
    if a.check: sys.exit(1 if check(a.out) else 0)
    for name in a.beds or BEDS: BEDS[name]().finish(a.out, a.wav)


if __name__ == "__main__":
    main()
