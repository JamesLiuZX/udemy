#!/usr/bin/env python3
"""Can every word be understood over the music and the effects? Measured, word by word.

    python studio/audio/clear.py <folder> [<folder> ...] [--below 0.55] [--list 12]

It builds the same voice, music and effects as mix.py and asks for each spoken word how much of the speech band
is free while the word is being said: the Speech Intelligibility Index (ANSI S3.5, eighteen third-octave bands),
taken every eleven milliseconds and averaged over the word, so that a short click counts as short. 1 = nothing in
the way, 0.75 and more = effortless, under 0.45 = a listener has to work. Printed are the words under the limit,
with the effects that sound at that moment. The last line turns the question round: how many of the effects can be
heard at all beside the voice and the music (three bands above -4 dB; closer than that a sound disappears).

Tested on 24 December 2026 by making the effects louder: 10 dB more is still fine nearly everywhere, 20 dB more covers
one word in twenty-six of the film about the fifty coins. A machine doesn't hear whether a sound is ugly: this is no
replacement for one person with headphones, it only tells that person where to listen first.
"""
from __future__ import annotations

import argparse, json, sys
from collections import Counter
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import mix as M

SR, WIN, HOP = M.SR, 1024, 512
BANDS = np.array([160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000.0])
# how much each band matters for understanding average speech (ANSI S3.5-1997, table 3)
WEIGHT = np.array([83, 95, 150, 289, 440, 578, 653, 711, 818, 844, 882, 898, 868, 844, 771, 527, 364, 185]) / 1e4
_f = np.fft.rfftfreq(WIN, 1 / SR); _edge = 2 ** (1 / 6)
FILT = np.stack([((_f >= b / _edge) & (_f < b * _edge)).astype(np.float64) for b in BANDS])
for i, b in enumerate(BANDS):                    # the lowest bands are narrower than one line of the transform: take the nearest lines in proportion
    if FILT[i].sum() < 1: FILT[i][np.argmin(abs(_f - b))] = (b * _edge - b / _edge) / (_f[1] - _f[0])


def bands(x):
    """Energy in the eighteen bands, frame by frame. x: stereo; the louder side counts as what the ear gets."""
    n = max(0, (len(x) - WIN) // HOP + 1); out = np.empty((n, len(BANDS)), np.float64); w = np.hanning(WIN)[None, :, None]
    for i in range(0, n, 2000):
        k = np.arange(i, min(n, i + 2000)); idx = k[:, None] * HOP + np.arange(WIN)[None]
        p = np.abs(np.fft.rfft(x[idx] * w, axis=1)) ** 2; out[k] = np.einsum("bf,tfc->tb", FILT, p) / x.shape[1]
    return out + 1e-12


def index(speech, noise):
    """speech: long-term level per band; noise: level per frame and band. Returns the index of every frame."""
    snr = 10 * np.log10(speech[None] / noise); return (np.clip((snr + 15) / 30, 0, 1) * WEIGHT[None]).sum(1)


def buses(folder, calm=None):
    b = Path(folder) / "build"; timing = json.loads((b / "timing.json").read_text()); n = int(round(timing["duration"] * SR))
    ev = json.loads((b / "events.json").read_text()); ev = {"sfx": ev, "music": []} if isinstance(ev, list) else ev
    few = calm if calm is not None else 4 if "lectures" in Path(folder).resolve().parts else 0
    if few and ev["sfx"]: ev["sfx"] = M.calm(ev["sfx"], timing["duration"], few)
    v = M.read(b / "narration.wav", stereo=False); v = v * float(M.db(-20.0 - M.loudness(v)))
    voice = M.voice_chain(v, timing.get("voice", {}).get("chain", {})); voice = voice * float(M.db(-17.0 - M.loudness(voice)))
    voice = np.pad(voice, ((0, max(0, n - len(voice))), (0, 0)))[:n].astype(np.float32)
    mus = M.music_bus(sorted(ev["music"], key=lambda e: e["t"]), n, voice)
    return timing, voice, mus, M.sfx_bus(ev["sfx"], n), ev["sfx"]


def spoken(timing):
    for s in timing["scenes"]:
        for w in s["words"]: yield s["id"], w["w"], s["start"] + w["s"], s["start"] + w["e"]


def check(folder, below, show):
    missing = [n for n in ("timing.json", "events.json", "narration.wav") if not (Path(folder) / "build" / n).exists()]
    if missing: print(f"{folder}: not checked, {' and '.join(missing)} missing. First: python3 studio/tools/make.py {folder} --until mix"); return 0
    timing, voice, mus, fx, events = buses(folder); V, N, F = bands(voice), bands(mus), bands(fx)
    loud = V.sum(1) > V.sum(1).max() * 1e-4; speech = V[loud].mean(0); both, only = index(speech, N + F), index(speech, N); words = []
    for scene, w, a, e in spoken(timing):
        i, j = int(a * SR / HOP), max(int(a * SR / HOP) + 1, int(e * SR / HOP));
        if i >= len(both): continue
        words.append((both[i:j].mean(), only[i:j].mean(), a, e, scene, w))
    q = np.array([w[0] for w in words]); bad = sorted(w for w in words if w[0] < below)
    print(f"{folder}: {len(words)} words, median {np.median(q):.2f}, 5% of them under {np.quantile(q, 0.05):.2f}, {len(bad)} under {below}")
    for s, m, a, e, scene, w in bad[:show]:
        near = [f"{x['name']}{x.get('gain', 0):+.0f}" for x in events if a - 0.35 < x["t"] < e + 0.05]
        print(f"  {s:.2f} (music alone {m:.2f})  {int(a // 60)}:{a % 60:05.2f}  {scene:<12} “{w}”  {' '.join(near[:7])}")
    rest = V + N + speech[None] * 1e-5; heard = []
    for x in events:
        i, j = max(0, int((x["t"] - 0.05) * SR / HOP)), min(len(F), int((x["t"] + 0.45) * SR / HOP))
        if j > i and not x["name"].startswith("amb-"): heard.append((np.sort(10 * np.log10(F[i:j] / rest[i:j]), axis=1)[:, -3].max() > -4, x["name"]))
    lost = Counter(n for h, n in heard if not h)
    if heard: print(f"  {sum(h for h, _ in heard)} of {len(heard)} effects can be heard" + (": lost are " + ", ".join(f"{n} {k}x" for n, k in lost.most_common(6)) if lost else ""))
    return len(bad)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("folders", nargs="+"); ap.add_argument("--below", type=float, default=0.55); ap.add_argument("--list", type=int, default=12); a = ap.parse_args()
    sys.exit(1 if sum(check(f, a.below, a.list) for f in a.folders) else 0)
