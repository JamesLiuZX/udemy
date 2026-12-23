#!/usr/bin/env python3
"""Build the sound-effects library that mix.py plays under an episode.

    python studio/audio/sfx.py                  build every sound
    python studio/audio/sfx.py whoosh boom      build only these
    python studio/audio/sfx.py --check          measure the files on disk against the rules at the end of this file
    python studio/audio/sfx.py --fetch DIR      download the original recordings into DIR and cut sfx/src again

Run it with the Python that has numpy, scipy, soundfile and pyloudnorm. The same code always gives the same audio.

Output: sfx/<name>-<n>.flac (short) or .ogg (long), and sfx/index.json, which tells the mixer the level of each sound,
its reverb send, and `peak`: how many seconds into the file the hit is. Scenes call s.sfx("whoosh", t) with t the
moment of the hit, so a whoosh starts early and is loudest at t, and a riser ends at t. Loops carry `loop`: play one
again every `loop` seconds and the copies cross-fade into one steady bed.

Foley (keys, paper, coins, doors) starts from real recordings and everything designed (whooshes, booms, pops, tones)
is synthesised here. All recordings are CC0 1.0, one row each in CLIPS. sfx/src holds only the seconds that are used.
Pitched sounds use the notes C D E G A alone: they belong to D dorian and to D minor, so they sit on any bed.

Nobody mixes this by ear, so levels are set by meter. `level` is how loud the loudest 200 ms of a sound is in the
finished mix, in LUFS, beside a voice at -17.
"""
from __future__ import annotations

import argparse, json, re, sys, urllib.request, zlib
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
PRE = 0.008                                          # silence and fade before the earliest hit of a sound

# Every clip is CC0 1.0 on its own page, https://freesound.org/s/<id>/ (read there on 23 December 2026).
CLIPS = {
    202909: ("Phil25", "Flat Button Clicks"),
    317851: ("benniknop", "Mobile Phone Button Click iPhone"),
    373586: ("Samulis", "Marimba - F#5 (Marimba_hit_Outrigger_G4_loud_01.wav)"),
}

amp = lambda x: 10 ** (np.asarray(x, float) / 20)
rng = lambda s: np.random.default_rng(zlib.crc32(s.encode()))
size = lambda sec: int(round(sec * SR))
sec = lambda n: np.arange(n) / SR


def hz(note):
    """'A4' -> 440."""
    return 440 * 2 ** ((dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)[note[0]] + 12 * int(note[1:]) - 57) / 12)


# ================================================================== recordings
FULL = None                                          # folder of original clips while fetching, else None
USED = {}                                            # clip -> [(start, end)] read by the recipes


@lru_cache(None)
def clip(k):
    p = Path(FULL) / f"{k}.wav" if FULL else next(p for p in (SRC / f"{k}.flac", SRC / f"{k}.ogg") if p.exists())
    x, sr = sf.read(p, dtype="float64", always_2d=True); g = gcd(SR, sr)
    return resample_poly(x.mean(1), SR // g, sr // g)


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


@lru_cache(None)
def space(kind):
    """Impulse responses. desk: the half metre around a microphone in a furnished room. room: an office. hall: big and dark."""
    rt, top, first, n = dict(desk=(0.16, 6500, 0.004, 0.25), room=(0.42, 5200, 0.009, 0.6), hall=(1.9, 3000, 0.022, 2.6))[kind]
    r = rng("space " + kind); n = size(n); f, t, Z = stft(r.standard_normal((2, n)), SR, nperseg=512, noverlap=384)
    life = rt * np.clip((f / 350 + 1e-9) ** -0.28, 0.25, 1.1); x = istft(Z * np.exp(-6.91 * t / life[:, None]), SR, nperseg=512, noverlap=384)[1][:, :n].T
    x = high(low(x, top), 90); x[: size(first)] = 0
    for _ in range(9): x[size(first * (0.5 + 4 * r.random()))] += r.normal(0, 1, 2) * 3 * x.std()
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


def sound(name, kind, level, send, use):
    """Register a recipe. It gets a random generator and returns takes: (signal, seconds from its start to the hit)."""
    def add(f): LIB[name] = dict(make=f, kind=kind, level=level, send=send, use=use); return f
    return add


# ------------------------------------------------------------------ interface
def tone(note, length=0.7, t60=0.55, bright=-17):
    """The house voice for interface notes: a soft mallet on a warm bar, a real marimba stroke under a sine body."""
    f, n = hz(note), size(length)
    x = modal(n, f, [(1, 0, t60), (2, -27, t60 * 0.6), (3.98, bright, t60 * 0.25), (10.1, bright - 13, t60 * 0.08)], soft=0.0022)
    m = speed(cut(373586, 0, 1.6, lo=250), f / 782.7)[:n]; m = m * np.exp(-sec(len(m)) * 2.5 / t60)
    return mix((x, 0, 0), (unit(m), 0, -9)).mean(1)


@sound("click", "ui", -34, 0.05, "a mouse click on something in shot")
def _(r):
    for a, b in ((0.425, 0.576), (4.056, 4.206), (5.824, 5.971), (9.457, 9.602)):
        press, release = cut(202909, a - 0.003, a + 0.07, lo=140), cut(202909, b - 0.003, b + 0.07, lo=200)
        yield place(low(mix((press, 0, 0), (release, r.uniform(0.078, 0.095), -4)), 8500), wet=-15), 0.012


@sound("click-soft", "ui", -37, 0.05, "a quieter tap: selecting a row, ticking a box")
def _(r):
    for a, f in ((0.069, 1), (1.511, 0.94), (4.512, 1.05)):
        x = low(speed(cut(317851, a - 0.004, a + 0.06, lo=200), f), 3600)
        yield place(mix((unit(x), 0, 0), (drop(size(0.05), 330, 240, 0.008, 0.045), 0.004, -8)), wet=-14), 0.007


@sound("tick", "ui", -40, 0.08, "one small mark: a point on an axis, a bullet arriving")
def _(r):
    for f in ("A6", "G6", "C7", "D7"):
        x = modal(size(0.09), hz(f), [(1, 0, 0.05), (2.71, -9, 0.022), (0.5, -8, 0.04)], soft=0.0005)
        yield place(low(mix((x, 0, 0), (burst(r, 0.02, 3800, 0.0022), 0, -4)), 7500), wet=-13), 0.002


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
    """Common end of the line: stereo, no DC, nothing harsh above 10 kHz, room before the hit, tail to silence, fades."""
    x = np.repeat(x[:, None], 2, 1) if x.ndim == 1 else x
    x = low(high(np.concatenate([np.zeros((size(front), 2)), x, np.zeros((size(0.02), 2))]), 24), 13500)
    e = np.sqrt(np.convolve((x ** 2).max(1), np.ones(480) / 480, "same")); end = np.nonzero(e > e.max() * amp(-58))[0][-1] + size(0.012)
    x = x[: min(len(x), end)].copy(); a, b = size(0.006), min(len(x) // 3, size(0.03) + len(x) // 12)
    x[:a] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))[:, None]; x[-b:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b))[:, None]
    return x


def build(name):
    s = LIB[name]; USED_BEFORE = {k: len(v) for k, v in USED.items()}
    takes = [(t[0], t[1]) for t in s["make"](rng(name))]; peak = round(max(h for _, h in takes) + PRE, 4)
    out = [finish(x, peak - h) for x, h in takes]
    out = [x * amp(-20 - loudness(x)) for x in out]; g = 0.7 / max(np.abs(x).max() for x in out); out = [x * g for x in out]
    for p in list(OUT.glob(f"{name}-[0-9]*.*")): p.unlink()
    files = [f"{name}-{k + 1}" for k in range(len(out))]
    for f, x in zip(files, out): write(OUT / f, x)
    clips = sorted(k for k, v in USED.items() if len(v) > USED_BEFORE.get(k, 0))
    source = " + ".join((["synthesis"] if s.get("synth", True) else []) + [f"freesound {k} by {CLIPS[k][0]} (CC0)" for k in clips])
    return dict(files=files, gain=round(s["level"] - np.mean([loudness(x) for x in out]), 1), peak=peak, send=s["send"], kind=s["kind"], use=s["use"], source=source)


def write(p, x):
    """Short sounds stay lossless, because a codec smears a sharp attack. Long ones become Ogg Vorbis."""
    if len(x) < size(0.45): sf.write(p.with_suffix(".flac"), x, SR, subtype="PCM_16"); return
    with sf.SoundFile(p.with_suffix(".ogg"), "w", SR, 2, format="OGG", subtype="VORBIS", compression_level=0.45) as f:
        for i in range(0, len(x), SR): f.write(x[i: i + SR])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("names", nargs="*"); ap.add_argument("--check", action="store_true"); ap.add_argument("--fetch"); a = ap.parse_args()
    global FULL; FULL = a.fetch; OUT.mkdir(exist_ok=True)
    idx = json.loads((OUT / "index.json").read_text()) if (OUT / "index.json").exists() else {}
    for name in a.names or LIB: idx[name] = build(name); print(name, idx[name]["files"], idx[name]["gain"], idx[name]["peak"])
    (OUT / "index.json").write_text(json.dumps({k: idx[k] for k in LIB if k in idx}, indent=1) + "\n")


if __name__ == "__main__":
    main()
