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

import argparse, json, math, os, re, struct, subprocess, sys, tempfile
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


def line(text, bar=0, vel=0.7, up=0, beats=4):
    """'A4:.5 C5 D5 E5:1.5! - | ...' -> [(beat, length, midi, velocity)], starting at a bar number.
    A length in beats holds until the next one is given, '-' rests, (F3 A3 C4) is a chord, ! is louder, ? is softer.
    '|' checks that the bar adds up, so a slip of the pen stops the build."""
    out, t, length = [], 0.0, 1.0
    for tok in re.findall(r"\([^)]*\)[^\s|]*|\||[^\s|]+", text):
        if tok == "|":
            assert abs(t / beats - round(t / beats)) < 1e-6, f"bar does not add up at beat {t:g} in: {text}"; continue
        m = re.match(r"(\([^)]*\)|[A-G][#b]*-?\d|-)(?::([\d./]+))?([!?]*)$", tok)
        assert m, f"cannot read {tok!r}"
        if m[2]: a, _, b = m[2].partition("/"); length = float(a) / float(b or 1)
        v = vel * (1.25 if "!" in m[3] else 1) * (0.72 if "?" in m[3] else 1)
        if m[1] != "-": out += [(bar * beats + t, length, p + up, min(1.0, v)) for p in chord(m[1].strip("()"))]
        t += length
    return out


def steps(pattern, bar=0, vel=0.8, div=4, note=60, length=0.25):
    """'X..o x..o' -> hits, one character per 1/div beat: X accent, x normal, o soft, g ghost, anything else rests."""
    level = dict(X=1.0, x=0.78, o=0.52, g=0.28)
    return [(bar * 4 + i / div, length, note, vel * level[c]) for i, c in enumerate(pattern.replace(" ", "").replace("|", "")) if c in level]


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


def space(kind):
    """Reverb impulse responses made from noise: every frequency dies at its own rate, plus a few early reflections."""
    if kind in _irs: return _irs[kind]
    rt, pre, lo, hi, early, build, band = dict(room=(0.42, 0.006, 1.2, 0.55, 0.9, 0.004, (140, 9000)), plate=(1.5, 0.022, 0.9, 0.62, 0.0, 0.003, (260, 9500)),
        hall=(2.7, 0.034, 1.15, 0.36, 0.35, 0.03, (190, 7000)), cloud=(5.2, 0.05, 1.1, 0.42, 0.0, 0.12, (220, 6500)))[kind]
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
    tine = swing * np.sin(w * t + rng.uniform(0, 0.3)) * np.exp(-6.9 * t / t60) + 0.09 * vel * np.sin(w * 6.27 * t) * np.exp(-6.9 * t / (0.28 * (261.6 / f) ** 0.3)) + 0.05 * vel * np.sin(w * 2.003 * t) * np.exp(-6.9 * t / (t60 * 0.4))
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


def sub(f, dur, vel, rng, rel=0.05):
    n = int((dur + rel) * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(4 * np.pi * f * t + 0.5) + 0.10 * np.sin(6 * np.pi * f * t)
    return (np.tanh(1.3 * x) * fade(n, 0.008, rel, dur) * (0.55 + 0.45 * vel)).astype(np.float32)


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


def soundfont(notes, bank, program, n, sustain=()):
    """Play [(seconds, seconds, midi, velocity 0..1)] through fluidsynth, dry. sustain: [(seconds, 0 or 127)] pedal moves."""
    ch = 9 if bank == 128 else 0; ev = [(0, bytes([0xB0 | ch, 0, bank]))] if bank not in (0, 128) else []
    ev += [(0, bytes([0xC0 | ch, program]))] + [(t, bytes([0xB0 | ch, 64, v])) for t, v in sustain]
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
    """One bed. `form` is 'intro:4 A:16 ...' in bars; the loop runs from A to out unless told otherwise."""

    def __init__(self, name, bpm, form, key, mood, seed, swing=0.5, grid=0.5, slope=-1.5, reach=3.0):
        self.slope, self.reach = slope, reach            # master tone: target tilt per octave, most it may correct in dB
        self.name, self.bpm, self.key, self.mood, self.beat = name, bpm, key, mood, 60 / bpm
        self.at, b = {}, 0
        for part in form.split(): k, bars = part.split(":"); self.at[k] = b; b += int(bars)
        self.bars, self.n = b, int(round(b * 4 * self.beat * SR))
        self.rng, self.swing, self.grid, self.stems, self.score, self.used = np.random.default_rng(seed), swing, grid, {}, [], set()

    def sec(self, beat):
        """Beat number to seconds. Swing moves the off-beats late: 0.5 is straight, 0.667 is a full triplet."""
        pair = 2 * self.grid; k, r = divmod(beat, pair); r /= pair
        return (k + (r * 2 * self.swing if r < 0.5 else self.swing + (r - 0.5) * 2 * (1 - self.swing))) * pair * self.beat

    def human(self, notes, jitter, late, strum):
        """Notes in seconds with a player's timing: errors drift from one note to the next, chord notes land together."""
        out, err, last = [], 0.0, None
        for b, d, p, v in sorted(notes):
            if b != last: err = 0.5 * err + self.rng.normal(0, jitter * 0.87); last, k = b, 0
            t = max(0.0, self.sec(b) + late + float(np.clip(err, -2 * jitter, 2 * jitter)) + k * strum + self.rng.normal(0, 0.0012) * (k > 0)); k += 1
            out.append((t, self.sec(b + d) - self.sec(b), p, float(np.clip(v * self.rng.uniform(0.92, 1.08), 0.05, 1.0))))
        return out

    def play(self, notes, inst, pan=0.0, wide=0.0, jitter=0.005, late=0.0, strum=0.0, mono=False, **kw):
        """Render notes with an instrument. mono: a note ends where the next begins. wide: spread by pitch, low left."""
        self.score.append((inst.__name__, notes)); self.used.add(inst.__name__); ns = self.human(notes, jitter, late, strum); out = np.zeros((self.n, 2), np.float32)
        ps = [p for _, _, p, _ in ns]; mid, span = (max(ps) + min(ps)) / 2 if ps else 0, max(1, (max(ps) - min(ps)) / 2) if ps else 1
        for i, (t, d, p, v) in enumerate(ns):
            if mono and i + 1 < len(ns): d = min(d, max(0.03, ns[i + 1][0] - t))
            w = inst(float(hz(p)), d, v, self.rng, **(kw | {"t": t} if inst is synth else kw)); a = (np.clip(pan + wide * (p - mid) / span, -1, 1) + 1) * np.pi / 4
            g = np.array([math.cos(a), math.sin(a)], np.float32) * 1.414; i0 = int(t * SR); m = min(len(w), self.n - i0)
            if m > 0: out[i0: i0 + m] += (w[:m] if w.ndim > 1 else w[:m, None]) * g
        return out

    def sampled(self, notes, program, bank=0, jitter=0.006, late=0.0, strum=0.004, sustain=()):
        self.score.append((f"preset {bank}:{program}", notes)); self.used.add(f"preset {bank}:{program}"); return soundfont(self.human(notes, jitter, late, strum), bank, program, self.n, [(self.sec(b), v) for b, v in sustain])

    def curve(self, moves, log=False):
        """'0:-6 4:-2 20:0' (bar:value) joined by straight lines, one value per sample. log for frequencies."""
        b, g = zip(*(map(float, m.split(":")) for m in moves.split())); x = np.arange(self.n) / SR / (4 * self.beat)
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
            i = int(self.sec(b * 4) * SR) - m; s = max(0, -i); out[i + s: i + m] += w[s:]
        return out

    def add(self, stem, x, lu):
        """Mix a part into a stem, `lu` LU relative to the full mix, measured while it plays."""
        x = stereo(x)[: self.n]; self.stems[stem] = self.stems.get(stem, np.zeros((self.n, 2), np.float32)) + x * float(amp(TARGET + lu - loudness(x)))

    def provenance(self):
        cc0 = sorted(u[7:] for u in self.used if u.startswith("sample ")); gm = sorted(u[7:] for u in self.used if u.startswith("preset "))
        return "Original composition, synthesised by studio/audio/music.py." + (f" MuseScore General soundfont (MIT), presets {', '.join(gm)}." if gm else "") + \
            (f" CC0 one-shots from sonic-pi-samples: {', '.join(cc0)}." if cc0 else "")

    def finish(self, folder, wav=False, quality=None, mono=("bass",)):
        """Master and write. Tone, glue and peak control are worked out on the full mix and applied to every stem alike,
        so the stems still add up to the mastered mix."""
        S = {k: cut(x, low=28) for k, x in self.stems.items()}
        fc, lev = thirds(sum(S.values())); e = ideal(fc, self.slope) - lev; mid = (fc > 60) & (fc < 9000); e = np.convolve(np.pad(e - np.median(e[mid]), 2, "edge"), np.array([1, 2, 3, 2, 1]) / 9, "valid")
        f = np.fft.rfftfreq(8192, 1 / SR); fir = np.fft.irfft(amp(np.interp(np.log2(np.maximum(f, 20)), np.log2(fc), np.clip(e * 0.6, -self.reach, self.reach)))); fir = np.roll(fir, 4096) * np.hanning(8192)
        S = {k: np.stack([oaconvolve(x[:, c], fir)[4096: 4096 + self.n] for c in (0, 1)], 1).astype(np.float32) for k, x in S.items()}
        end = np.ones(self.n, np.float32); k = int(0.4 * SR); end[-k:] = np.cos(np.linspace(0, np.pi / 2, k)); end[:96] = np.linspace(0, 1, 96)
        for s in mono: S[s] = np.repeat(S[s].mean(1, keepdims=True), 2, 1)
        mix = sum(S.values()); g = float(amp(TARGET - loudness(mix))); glue = squash(mix * g, TARGET + 6, 1.6, 0.03, 0.30, gain_only=True); g = g * glue * end
        for _ in range(3):
            y = mix * g[:, None]; g = g * float(amp(TARGET - loudness(y))); y = mix * g[:, None]
            up = np.abs(resample_poly(y, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); w = int(0.003 * SR)
            g = g * uniform_filter1d(minimum_filter1d(np.minimum(1, amp(-3.9) / np.maximum(up, 1e-9)), 2 * w + 1), w)
        out = Path(folder) / self.name; out.mkdir(parents=True, exist_ok=True)
        for f in out.glob("*.ogg"): f.unlink()
        for s, x in S.items():
            x = (x * g[:, None]).astype(np.float32); x = x.mean(1, keepdims=True) if s in mono else x
            with sf.SoundFile(out / f"{s}.ogg", "w", SR, x.shape[1], format="OGG", subtype="VORBIS", compression_level=1 - (quality or {}).get(s, 0.4)) as f:
                for i in range(0, len(x), SR): f.write(x[i: i + SR])
        t = lambda b: round(b * 4 * self.beat, 6); order = [s for s in ("drums", "bass", "pad", "keys", "lead", "texture") if s in S]
        (out / "bed.json").write_text(json.dumps({"bpm": self.bpm, "beats": 4, "key": self.key, "stems": order, "sections": {k: t(b) for k, b in self.at.items()},
            "loop": [t(self.at["A"]), t(self.at["out"])], "mood": self.mood, "provenance": self.provenance()}, indent=1) + "\n")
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


def lead_in(bars, i):
    """The bass note that walks into bar i + 1 from a step above or below."""
    a, b = bars[i][-1][1], bars[min(i + 1, len(bars) - 1)][0][1]; return b + (2 if b < a else -2 if b > a else 7 if a < 36 else -5)


def curious():
    """A question in the air. The bass sinks D B Bb A under two notes that never move; F major opens in the middle."""
    s = Song("curious", 104, "intro:4 A:16 B:8 C:12 out:6", "D dorian", "light, forward, asking; the default explainer bed", seed=11)
    A, B, C, O = (s.at[k] for k in ("A", "B", "C", "out"))
    h = expand("Dm*2 Bb As | Dm*2 G*2 Bb*2 As A7 | Dm*2 G*2 Bb*2 Gm Cs | F C/E Dm7 Bb9 F/A Gm7 Bb9 C9 | Dm+ G+ Bb+ Bb+,A+ Dm+ Em F+ G6 Bb^ C6 Dm+ As | Dm*2 G Bb end*2", {
        "Dm": ("D2", "F3 A3 C4 E4"), "G": ("B1", "G3 A3 D4 E4"), "Bb": ("Bb1", "F3 A3 D4 E4"), "As": ("A1", "G3 A3 D4 E4"), "A7": ("A1", "G3 A3 C#4 E4"),
        "Gm": ("G1", "F3 A3 Bb3 D4"), "Cs": ("C2", "F3 A3 Bb3 D4"), "F": ("F2", "A3 C4 E4 G4"), "C/E": ("E2", "G3 C4 D4 G4"), "Dm7": ("D2", "A3 C4 F4 G4"),
        "Bb9": ("Bb1", "A3 D4 F4 C5"), "F/A": ("A1", "C4 F4 G4 C5"), "Gm7": ("G1", "Bb3 F4 A4 C5"), "C9": ("C2", "Bb3 D4 F4 C5"),
        "Dm+": ("D2", "A3 C4 E4 F4"), "G+": ("B1", "A3 D4 E4 G4"), "Bb+": ("Bb1", "A3 D4 E4 G4"), "A+": ("A1", "A3 C#4 E4 G4"), "Em": ("E2", "B3 D4 E4 G4"),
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
    tune += line("-:1.5 A4:.5 C5 D5 E5:1 | -:4 | -:1.5 A4:.5 D5 E5 G5:1 | -:1 E5:.5? C#5:2.5? | -:1.5 A4:.5 C5 D5 E5:1 | -:1.5 B4:.5 D5 E5 G5:1 | -:1.5 C5:.5 E5 G5 A5:1 | -:1.5 D5:.5 G5 A5 B5:1! | C6:1.5 A5:.5? F5:2? | -:2 E5:1? D5?", C, .66)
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
        elif B <= i < C: bs += [(i * 4, 2.8, r, .72), (i * 4 + 3, .9, r + 7 if r < 40 else r - 5, .55)]
        else: bs += [(i * 4, 1.3, r, .85), (i * 4 + 1.5, .9, r, .62), (i * 4 + 2.5, .8, r + 12 if i % 2 else r + 7, .6), (i * 4 + 3.5, .45, lead_in(h, i), .55)]
    s.add("bass", fx(s.play(bs, bass, mono=True, jitter=0.004, late=-0.002, bite=0.5), peak(130, 2, .8), peak(300, -1, 1)), -8)

    roll = "........ o.g.x.x."; tick = "........ g.gogogx"
    s.add("drums", s.play(groove((A + 4, 4, "x....... ........", .8), (A + 8, 7, "x.....o. x.......", .8), (B, 7, "x....... ........", .8), (C, 11, "x.....x. x.....o.", .85)), kick, jitter=0.003, low_f=52, ring=0.17, click=0.2), -12)
    s.add("drums", verb(s.play(groove((3, 1, roll, .7), (A + 4, 4, "....o... ....o...", .7), (A + 8, 8, "....x... ....x..g", .7), (C, 11, "....x..g ....x...", .75), (C + 11, 1, roll, .7)), rim, pan=0.16, jitter=0.004, late=0.004), "room", -8), -18)
    s.add("drums", s.play(groove((3, 1, tick, .6), (A + 8, 8, "ogxg ogxg ogxg ogxo", .6), (B, 8, "o.x. o.x. o.x. o.xg", .6), (C, 11, "xgXg xgXg xgXg xgXo", .6), (C + 11, 1, tick, .6), (O, 2, "o.x. o.x. o.x. o.x.", .5)), shaker, pan=-0.3, jitter=0.005, late=-0.003), -17)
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
    s.add("drums", s.play(groove((3, 1, "........ g.g.gogo", .5), (A + 4, 4, "..o...o. ..o...o.", .6), (A + 8, 8, ["g.x.g.x. g.x.g.xg", "g.x.g.x. g.xgg.xo"], .62), (B, 8, "....o... ....o.g.", .5), (C, 11, ["ggxggoxg ggxggoxg", "ggxggoxg ggxgooxo"], .66), (C + 11, 1, "........ g.g.gogo", .5), (O, 2, "..o...o. ..o...o.", .4)), hat, pan=0.2, jitter=0.002), -17)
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
    tune += line("-:1 C5:1 E5:1.5 D5:.5 | C5:1 G4:3 | -:1 A4:1 C5:1.5 Bb4:.5 | G4:1.5 Bb4:.5 A4:2 | -:1 D5:1 F5 A5 | G5:1.5 F5:.5 Db5:2 | C5:1 F5 D5 Bb4", C, .55)
    tune += line("-:1 C5:1? E5:1.5? D5:.5? | C5:1? A4:3? | -:2 C6:2??", O, .45)
    pn = s.sampled(lh + rh + tune, 0, bank=8, jitter=0.009, strum=0.010); thump = s.play([(b, .1, 60, v) for b, _, _, v in lh + rh[::3] + tune], felt, wide=0, jitter=0.009)
    pn = fx(cut(pn, low=45, high=2600), peak(190, 2, .8), peak(420, -1.5, 1), peak(1500, 1.5, .8)); pn = squash(pn, -30, 2.4, 0.02, 0.25)
    pn = tape(width(pn, 0.7), s.rng, wow=3.5, flutter=0.8, g=1.8, top=6500) + thump * 0.05; s.add("keys", s.ride(verb(verb(pn, "room", -10), "hall", -14), "0:3.5 3.7:3.5 4:0 26.9:0 27:3.5 28:3.5 32:3"), -4.5)

    pd = ladder(s.play(held(h[A + 4:], A + 4, .5), pad, att=1.2, rel=1.8, detune=5, tri=0.6), s.curve("8:420 12:700 20:900 27:700 28:380 32:300", log=True), 0.1)
    s.add("pad", s.ride(verb(cut(pd, low=160), "hall", -5), "0:-6 8:-6 12:-1 20:0 27:-2 28:-5 32:-9"), -12)
    strings = s.sampled([n for n in held(h[C:C + 7], C, .5)] + [(C * 4 + b, d, p, .42) for b, d, p in ((0, 4, 81), (4, 4, 79), (8, 4, 77), (12, 4, 74), (16, 4, 74), (20, 4, 73), (24, 4, 72))], 49, late=-0.08, jitter=0.012)
    s.add("pad", s.ride(verb(cut(strings, 180, 4500), "hall", -5), "0:-9 20:-6 21:0 26.5:0 27:-9 32:-9"), -12)

    bs = []
    for i in range(A, O):
        for j, (_, r, _) in enumerate(h[i]):
            half = len(h[i]) > 1; bs += [(i * 4 + 2 * j, 1.7 if half else 2.6, r, .75)] + ([] if half else [(i * 4 + 3, .9, lead_in(h, i) if i % 2 else r + 7, .5)])
    s.add("bass", fx(s.play(bs, bass, mono=True, jitter=0.007, late=0.006, bite=0.25, top=650), peak(120, 2, .8)), -9)

    # half-time brushes: the backbeat is a tap on three, the left hand keeps stirring
    on = ((A + 4, 4, .7), (B, 8, .8), (C, 7, .85))
    s.add("drums", s.play(groove(*[(a, k, ["x....... ..o.....", "x.....o. ........"], v) for a, k, v in on]), kick, jitter=0.005, low_f=54, high_f=110, ring=0.14, click=0.05), -13)
    taps = [(b, d, 38, v * .8) for b, d, _, v in groove(*[(a, k, ["........ x.....g.", "......g. x....g.g"], v) for a, k, v in on])]
    s.add("drums", verb(cut(s.sampled(taps, 40, bank=128, jitter=0.006, late=0.010), low=140), "room", -7), -15)
    s.add("drums", s.play([(i * 4 + b, 2, 60, v) for a, k, _ in on for i in range(a, a + k) for b, v in ((0.1, .6), (2.1, .8))], stir, jitter=0.02, pan=-0.2), -25)
    s.add("texture", tape_air(s), -40)
    return s


def felt(f, dur, vel, rng):
    """The knock and rustle of a felted hammer, heard from inside the piano."""
    n = int(0.09 * SR); t = np.arange(n) / SR; x = cut(rng.standard_normal(n), 90, 420 * rng.uniform(0.8, 1.2)) * np.exp(-t / 0.014) * 3 + cut(rng.standard_normal(n), 1500, 5000) * np.exp(-t / 0.03) * 0.10
    return x * fade(n, 0.002, 0.02) * vel


def stir(f, dur, vel, rng):
    """A brush drawn across the snare head: noise whose pitch and level follow the speed of the hand."""
    n = int(dur * 1.15 * SR); u = np.linspace(0, 1, n); hand = np.sin(np.pi * u ** 0.8) ** 1.5 * (1 + 0.15 * drift(n, rng, 14)); x = rng.standard_normal(n).astype(np.float32)
    return cut(svf(x, 1500 + 2400 * hand * vel, 0.7, "band"), 500, 8000) * (hand * vel).astype(np.float32)


def tape_air(s, crackle=0.0):
    """Tape hiss with a slow wander, and dust clicks if asked for. Different left and right."""
    w = cut(s.rng.standard_normal((s.n, 2)), 250, 3800, 1) * (1 + 0.2 * np.stack([drift(s.n, s.rng, 0.3), drift(s.n, s.rng, 0.3)], 1))
    if crackle:
        d = np.zeros((s.n, 2)); k = int(s.n / SR * 9); at = s.rng.integers(0, s.n - 400, k)
        for i, a, pan in zip(at, s.rng.pareto(2.2, k).clip(0, 9), s.rng.uniform(0.2, 0.8, k)): d[i: i + 3] += a * s.rng.choice([-1, 1]) * np.array([1 - pan, pan])
        w = w + cut(d, 900, 6500, 1) * crackle
    return w.astype(np.float32)


BEDS = dict(curious=curious, pulse=pulse, warm=warm)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("beds", nargs="*", help=f"any of: {', '.join(BEDS)}"); ap.add_argument("--out", default=str(HERE / "music")); ap.add_argument("--wav", action="store_true")
    a = ap.parse_args()
    for name in a.beds or BEDS: BEDS[name]().finish(a.out, a.wav)


if __name__ == "__main__":
    main()
