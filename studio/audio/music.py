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
    for tok in re.findall(r"\([^)]*\)\S*|\S+", text):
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
    return play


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
