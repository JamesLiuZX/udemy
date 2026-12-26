#!/usr/bin/env python3
"""Mix and master one episode: voice + music + sound effects -> build/mix.wav

    python studio/audio/mix.py episodes/<slug> [--lufs -14] [--no-music] [--no-sfx] [--stems] [--out mix.wav] [--calm 4]

Reads build/narration.wav, build/timing.json and build/events.json. The events file is written by
`node studio/engine/render.mjs <episode> --events` from the s.sfx() and s.music() calls in scenes.js,
so sound follows the same spoken phrases as the picture.

Order of work: voice chain, music beds laid to the scene cues, music ducked under the voice (most in the
speech band, little in the bass, so it stays present), effects on their own bus, then loudness and a
true-peak limiter. Targets: -14 LUFS for YouTube and X, -16 for Udemy, true peak -1 dB.
"""
from __future__ import annotations

import argparse, json, re, sys, zlib
from math import gcd
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, lfilter, resample_poly, sosfilt, sosfiltfilt
import pedalboard as pb
from numba import njit          # no cache=True here: a cache on disk remembers the name under which this file was first imported, and then fails for everybody else

SR = 48000
HERE = Path(__file__).resolve().parent
db = lambda x: 10 ** (np.asarray(x) / 20)


def read(p, stereo=True):
    w, r = sf.read(p, dtype="float32", always_2d=True)
    if r != SR:
        g = gcd(SR, r); w = resample_poly(w, SR // g, r // g, axis=0).astype(np.float32)
    return (np.repeat(w, 2, 1) if w.shape[1] == 1 else w[:, :2]) if stereo else w.mean(1)


# Long films are filtered in pieces of twenty seconds with some run-in on both sides, so that ten minutes need no more memory than one.
PIECE = 20 * SR


def pieces(n, pad):
    for i in range(0, n, PIECE): a = max(0, i - pad); m = min(PIECE, n - i); yield i, m, a, min(n, i + m + pad)


def both_ways(sos, x):
    """sosfiltfilt, piece by piece. A second of run-in is many times longer than any of our filters remembers."""
    out = np.empty_like(x)
    for i, m, a, b in pieces(len(x), SR): out[i: i + m] = sosfiltfilt(sos, x[a:b], axis=0)[i - a: i - a + m]
    return out


def peaks(x):
    """For every sample the largest value around it at four times the rate: what a player really has to put out."""
    out = np.empty(len(x), np.float32)
    for i, m, a, b in pieces(len(x), 64): out[i: i + m] = np.abs(resample_poly(x[a:b].astype(np.float32), 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[i - a: i - a + m]
    return out


def loudness(x):
    """Integrated loudness after ITU-R BS.1770: the same filters and gates as pyloudnorm, without its copies of the whole film."""
    x = x[:, None] if x.ndim == 1 else x; n, T = len(x), 0.4; count = int(round((n / SR - T) / (T * 0.25)) + 1)
    lo, hi = np.array([int(T * j * 0.25 * SR) for j in range(count)]), np.array([min(n, int(T * (j * 0.25 + 1) * SR)) for j in range(count)]); z = np.zeros(count)
    stages = [(f.passband_gain, f.b, f.a) for f in pyln.Meter(SR)._filters.values()]
    for c in range(x.shape[1]):
        state = [np.zeros(max(len(b), len(a)) - 1) for _, b, a in stages]; total = np.empty(n + 1); total[0] = 0
        for i in range(0, n, PIECE):
            y = x[i: i + PIECE, c].astype(np.float64)
            for k, (g, b, a) in enumerate(stages): y, state[k] = lfilter(b, a, y, zi=state[k]); y = y * g
            total[i + 1: i + 1 + len(y)] = total[i] + np.cumsum(y * y)
        z += (total[hi] - total[lo]) / (T * SR)
    with np.errstate(divide="ignore"): l = -0.691 + 10 * np.log10(z)
    if not (l >= -70).any(): return -np.inf
    gate = -0.691 + 10 * np.log10(z[l >= -70].mean()) - 10; return float(-0.691 + 10 * np.log10(z[(l > gate) & (l > -70)].mean()))


def find(folder, name):
    for ext in ("flac", "ogg", "wav", "mp3"):
        p = folder / f"{name}.{ext}"
        if p.exists(): return p


# ------------------------------------------------------------------ voice
def voice_chain(v, cfg):
    """Broadcast voice: clear, close, even. Every step is small."""
    board = pb.Pedalboard([
        pb.HighpassFilter(72), pb.HighpassFilter(72),
        pb.PeakFilter(260, gain_db=-2.0, q=0.9), pb.PeakFilter(3200, gain_db=1.6, q=0.7), pb.HighShelfFilter(8500, gain_db=2.0),
        pb.Compressor(threshold_db=-24, ratio=2.6, attack_ms=6, release_ms=110), pb.Compressor(threshold_db=-14, ratio=3.5, attack_ms=1.5, release_ms=60)])
    x = board(v[None].astype(np.float32), SR)[0]
    # de-esser: turn 5 to 9 kHz down only while it is louder than the rest of the voice
    sos = butter(2, [5200, 9500], "band", fs=SR, output="sos"); s = both_ways(sos, x)
    env = lambda y, ms: np.sqrt(np.maximum(1e-12, both_ways(butter(1, 1000 / ms / 6.28, fs=SR, output="sos"), y ** 2)))
    ratio = env(s, 12) / (env(x, 40) + 1e-5); g = np.clip((ratio - 0.42) / 0.35, 0, 1) * 0.5
    x = x - s * g
    if cfg.get("air", True):                       # models that stop at 12 kHz sound boxed in: add a little generated top
        hi = sosfilt(butter(4, 5500, "high", fs=SR, output="sos"), x).astype(np.float32); ex = sosfilt(butter(6, 11200, "high", fs=SR, output="sos"), np.tanh(hi * 9) / 9).astype(np.float32)
        x = x + ex * float(cfg.get("air_gain", 0.5))
    room = pb.Pedalboard([pb.Reverb(room_size=0.10, damping=0.75, wet_level=1.0, dry_level=0.0, width=0.9)])(np.stack([x, x]).astype(np.float32), SR)
    out = np.stack([x, x]) + room * float(cfg.get("room", 0.028))
    return out.T


# ------------------------------------------------------------------ music
class Bed:
    """A folder of stems with the same length, plus bed.json: bpm, loop [start, end], sections {name: seconds}. Some beds also have
    cues {name: seconds}, single moments to land on, and ends [seconds], if they can come to a close in more than one place."""
    def __init__(self, name):
        d = HERE / "music" / name
        if not d.exists(): raise SystemExit(f"no music bed '{name}' in {d.parent}. Build beds with: python studio/audio/music.py")
        self.meta = json.loads((d / "bed.json").read_text()); self.stems = {s: read(find(d, s)) for s in self.meta["stems"]}
        self.len = min(len(x) for x in self.stems.values())

    def over(self, t):
        """The sample where the music is over for somebody who passes second t: the next closing mark, or the end of the file."""
        return next((e for e in (int(x * SR) for x in self.meta.get("ends", [])) if int(t * SR) < e < self.len), self.len)

    def lay(self, stem, start, n, loops=None, last=None):
        """n samples of one stem from bed time `start`, looping on the bar line with a short crossfade.
        loops: how many times to go round before playing on through the ending; None goes round for ever. last: where the ending is over."""
        x = self.stems[stem][: self.len]; a, b = (int(t * SR) for t in self.meta.get("loop", [0, self.len / SR])); b = min(b, self.len)
        out = np.zeros((n, 2), np.float32); pos, src, xf = 0, int(start * SR), int(0.03 * SR)
        first, last = True, last or self.len
        while pos < n:
            take = min((last if loops == 0 else b) - src, n - pos)
            if take <= 0:
                if loops == 0: break                 # the ending has played: silence from here
                src = a; continue
            seg = x[src: min(src + take + xf, last) if loops == 0 else src + take + xf].copy()
            if not first: k = min(xf, len(seg)); seg[:k] *= np.linspace(0, 1, k)[:, None] ** 0.5
            if len(seg) > take: k = len(seg) - take; seg[take:] *= np.linspace(1, 0, k)[:, None] ** 0.5
            m = min(len(seg), n - pos); out[pos: pos + m] += seg[:m]; pos += take; src = a; first = False
            if loops == 0: break
            if loops: loops -= 1
        return out


def ramp(n, t0, t1, a, b, curve):
    """Write a dB (or linear) ramp from a to b into curve between two times."""
    i, j = int(max(0, t0) * SR), int(max(t0 + 0.005, t1) * SR); i, j = min(i, n), min(j, n)
    if j > i: curve[i:j] = np.linspace(a, b, j - i)
    curve[j:] = b


def music_bus(events, n, voice):
    plays = [e for e in events if e["op"] == "play"]
    bus = np.zeros((n, 2), np.float32)
    if not plays: return bus
    for k, e in enumerate(plays):
        bed = Bed(e["bed"]); m = bed.meta; t0 = e["t"]
        stop = next((x for x in events if x["op"] == "stop" and x["t"] >= t0 and (k + 1 == len(plays) or x["t"] <= plays[k + 1]["t"])), None)
        end = stop["t"] if stop else (plays[k + 1]["t"] if k + 1 < len(plays) else n / SR)
        fade_out = (stop or (plays[k + 1] if k + 1 < len(plays) else {})).get("fade", 1.2)
        name = e.get("section") or ""; start = m.get("sections", {}).get(name.rstrip("*"), 0.0); lo, hi = m.get("loop", [0, bed.len / SR]); fade_in = float(e.get("fade", 0.8))
        own = next((x for x in m.get("ends", []) if 0 < start - x < min(0.5, t0)), None)
        if own is not None and not name.endswith("*"): t0, start, fade_in = t0 - (start - own), own, min(fade_in, start - own)      # right behind an ending something begins of its own: with the breath before it, and its first stroke whole
        t1 = min(n / SR, end + fade_out); L = int((t1 - t0) * SR)
        if L <= 0: continue
        if name.endswith("*"):                       # 'C*': this section alone goes round, until the next call for music
            lo, hi = start, min(t for t in [*m["sections"].values(), bed.len / SR] if t > start); bed.meta = m | {"loop": [lo, hi]}
        loops, last, quiet = 0 if start >= hi else None, bed.over(start), 0
        if e.get("hit"):                             # choose the in-point so that a section lands exactly on a cue
            target = (m["sections"] | m.get("cues", {}))[e["hit"][0]]
            start = target - (e["hit"][1] - t0); loops, last = 0 if target >= hi else None, bed.over(target)      # a hit on "out" goes round until then and lands on the ending
            own = [x for x in m.get("ends", []) if x <= target]
            if own and start < own[-1]: quiet, start, loops = int((own[-1] - start) * SR), own[-1], 0        # what comes after an ending has a beginning of its own: nothing sounds before it
            while start < 0: start += hi - lo; loops = None if loops is None else loops + 1
        overall = np.full(L, float(e.get("gain", 0)), np.float32); cur = float(e.get("gain", 0))
        levels = {s: np.full(L, float((e.get("stems") or {}).get(s, 1.0)), np.float32) for s in bed.stems}
        for x in events:
            if not (e["t"] <= x["t"] < t1): continue
            r0, r1 = x["t"] - t0, x["t"] - t0 + x.get("dur", 0.6)
            if x["op"] == "gain": ramp(L, r0, r1, cur, x["db"], overall); cur = x["db"]
            if x["op"] == "stems":
                for s, v in x["levels"].items():
                    if s in levels: ramp(L, r0, r1, levels[s][min(L - 1, int(r0 * SR))], v, levels[s])
        mix = sum(np.pad(bed.lay(s, start, max(0, L - quiet), loops, last), ((min(L, quiet), 0), (0, 0))) * levels[s][:, None] for s in bed.stems)
        g = db(overall)[:, None]; fi, fo = int(fade_in * SR), int(fade_out * SR)
        env = np.ones(L, np.float32)
        if fi: env[:fi] *= np.sin(np.linspace(0, np.pi / 2, min(fi, L)))[: L]
        if fo and end < n / SR + 0.01: env[-fo:] *= np.cos(np.linspace(0, np.pi / 2, min(fo, L)))[-min(fo, L):]
        i = int(t0 * SR); m2 = min(L, n - i); bus[i: i + m2] += (mix * g * env[:, None])[:m2]
    # duck: deep in the speech band, shallow elsewhere
    act = np.abs(voice).max(1); hop = 240; fr = act[: len(act) // hop * hop].reshape(-1, hop).max(1); on = (fr > 0.02).astype(np.float32)
    e, y = 0.0, np.zeros_like(on); up, down = 1 - np.exp(-1 / (0.05 * SR / hop)), 1 - np.exp(-1 / (0.38 * SR / hop))
    look = int(0.08 * SR / hop); on = np.maximum.reduceat(np.concatenate([on, np.zeros(look)]), np.arange(len(on))) if look < 1 else np.array([on[i: i + look + 1].max() for i in range(len(on))])
    y = _follow(on.astype(np.float64), up, down)
    low, high = butter(2, 220, fs=SR, output="sos"), butter(2, 5200, "high", fs=SR, output="sos"); out = np.empty_like(bus)
    for i, m, a, b in pieces(n, SR):
        x = bus[a:b]; cut = slice(i - a, i - a + m); lo = sosfiltfilt(low, x, axis=0)[cut]; hi = sosfiltfilt(high, x, axis=0)[cut]; mid = x[cut] - lo - hi
        duck = np.interp(np.arange(i, i + m), np.arange(len(y)) * hop, y)[:, None]; out[i: i + m] = lo * db(-3.0 * duck) + mid * db(-8.0 * duck) + hi * db(-4.5 * duck)
    return out


# ------------------------------------------------------------------ effects
SMALL = {"marker", "swipe", "tick", "pencil", "key", "key-space", "key-enter", "data", "click", "click-soft", "scroll", "pop", "pop-low", "switch", "latch", "toggle", "count", "typewriter", "typewriter-return", "sugar", "timer", "cork"}
SMALL |= {"chad", "pen-click", "biro", "photo-corner", "chalk-pencil", "steps-paper", "stitch", "sewing-one", "button", "legs", "nib", "wings"}      # of sfx_worlds.py


def often(folder, given=None):
    """How many moments a minute sound as directed: the option, else a line `calm: 24` in the script's header, else 4 for a lecture and all (0) for a film."""
    if given is not None: return given
    f = Path(folder) / "script.md"; m = re.search(r"(?m)^calm:\s*([\d.]+)", f.read_text(encoding="utf-8").split("\n---", 1)[0]) if f.exists() else None
    return float(m[1]) if m else 4 if "lectures" in Path(folder).resolve().parts else 0


def calm(events, seconds, per_minute, lower=-10.0):
    """A lesson keeps quiet under the words, and so does a film with a sound for every small thing. The few strongest moments of every minute sound as directed, everything else (each stroke
    of the pen, each key) stays, but far back, so that it reads as the room and not as an effect. Sounds within a third of a second are one moment."""
    moments = []
    for e in sorted((dict(e) for e in events if not e["name"].startswith("amb-")), key=lambda e: e["t"]):
        if moments and e["t"] - moments[-1][-1]["t"] < 0.35: moments[-1].append(e)
        else: moments.append([e])
    strength = lambda m: max(e.get("gain", 0) - 8 * (e["name"] in SMALL) for e in m)
    kept, room, gap = [], max(1, round(seconds / 60 * per_minute)), 60 / per_minute * 0.4
    for m in sorted(moments, key=strength, reverse=True):
        if len(kept) < room and all(abs(m[0]["t"] - k[0]["t"]) >= gap for k in kept): kept.append(m)
    loud = {id(m) for m in kept}
    for m in moments:
        if id(m) not in loud:
            for e in m: e["gain"] = e.get("gain", 0) + lower
    print(f"  calm: {len(kept)} of {len(moments)} moments sound as directed, the others {-lower:.0f} dB lower")
    return [e for e in events if e["name"].startswith("amb-")] + [e for m in moments for e in m]


def sfx_bus(events, n):
    d = HERE / "sfx"; idx = json.loads((d / "index.json").read_text()) if (d / "index.json").exists() else {}
    bus, send, missing, cache = np.zeros((n, 2), np.float32), np.zeros((n, 2), np.float32), set(), {}
    for e in events:
        meta = idx.get(e["name"], {}); files = meta.get("files") or [e["name"]]
        f = files[zlib.crc32(f"{e['name']}{e['t']:.3f}".encode()) % len(files)]; p = find(d, f)
        if not p: missing.add(e["name"]); continue
        w = cache.setdefault(f, read(p)); r = float(e.get("rate", 1))
        if abs(r - 1) > 1e-3: w = resample_poly(w, 100, max(1, int(round(100 * r))), axis=0).astype(np.float32)
        a = (np.clip(e.get("pan", 0), -1, 1) + 1) * np.pi / 4; g = float(db(meta.get("gain", 0) + e.get("gain", 0)))
        w = w * np.array([np.cos(a), np.sin(a)], np.float32) * 1.414 * g
        i = int((e["t"] - meta.get("peak", 0) / r) * SR); s0 = max(0, -i); i = max(0, i); m = min(len(w) - s0, n - i)   # `peak`: seconds before the hit, shorter when the sound plays faster
        if m > 0: bus[i: i + m] += w[s0: s0 + m]; send[i: i + m] += w[s0: s0 + m] * meta.get("send", 0.12)
    if missing: print("  no such sound:", ", ".join(sorted(missing)))
    wet = pb.Pedalboard([pb.HighpassFilter(250), pb.Reverb(room_size=0.42, damping=0.55, wet_level=1.0, dry_level=0.0, width=1.0)])(send.T, SR).T
    return bus + wet


# ------------------------------------------------------------------ master
@njit
def _release(g, rel):
    """Gain may fall at once, but it only climbs back slowly."""
    out = g.copy(); cur = 1.0; going = False
    for i in range(len(g)):
        if not going and g[i] >= 0.999: continue
        going = True
        cur = min(g[i], 1 - (1 - cur) * rel) if (g[i] < 0.9999 or cur < 0.9999) else 1.0
        out[i] = cur
    return out


@njit
def _follow(on, up, down):
    e = 0.0; y = np.zeros_like(on)
    for i in range(len(on)): e += (on[i] - e) * (up if on[i] > e else down); y[i] = e
    return y


def true_peak(x): return 20 * np.log10(peaks(x).max() + 1e-9)


def master(x, target, ceiling=-1.0):
    x = pb.Pedalboard([pb.HighpassFilter(28), pb.Compressor(threshold_db=-18, ratio=1.4, attack_ms=25, release_ms=220)])(x.T.astype(np.float32), SR).T
    for _ in range(3):
        x = x * float(db(target - loudness(x)))
        # look-ahead limiter on the 4x peak so inter-sample peaks obey the ceiling too
        need = np.minimum(1, float(db(ceiling - 0.15)) / np.maximum(peaks(x), 1e-9)); w = int(0.004 * SR)
        g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w); held = _release(g.astype(np.float64), np.exp(-1 / (0.09 * SR)))
        x = x * held.astype(np.float32)[:, None]
    return x.astype(np.float32)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("episode"); ap.add_argument("--lufs", type=float, default=-14.0); ap.add_argument("--no-music", action="store_true")
    ap.add_argument("--no-sfx", action="store_true"); ap.add_argument("--stems", action="store_true"); ap.add_argument("--out", default="mix.wav"); ap.add_argument("--tag", default="")
    ap.add_argument("--music-gain", type=float, default=0.0); ap.add_argument("--sfx-gain", type=float, default=0.0)
    ap.add_argument("--calm", type=float, help="how many moments a minute keep their full sound; 0: all. Default: `calm:` in the script, else 4 in a lecture and all in a film"); a = ap.parse_args()
    b = Path(a.episode) / "build"; pre = a.tag + "-" if a.tag else ""
    timing = json.loads((b / f"{pre}timing.json").read_text()); n = int(round(timing["duration"] * SR))
    ev = json.loads((b / "events.json").read_text()) if (b / "events.json").exists() else {"sfx": [], "music": []}
    if isinstance(ev, list): ev = {"sfx": ev, "music": []}
    few = often(a.episode, a.calm)
    if few and ev["sfx"]: ev["sfx"] = calm(ev["sfx"], timing["duration"], few)
    v = read(b / f"{pre}narration.wav", stereo=False)
    has_voice = np.abs(v).max() > 1e-4
    if has_voice:
        v = v * float(db(-20.0 - loudness(v)))       # one level in, so the compressors always see the same voice
        voice = voice_chain(v, timing.get("voice", {}).get("chain", {})); voice = voice * float(db(-17.0 - loudness(voice)))
        voice = np.pad(voice, ((0, max(0, n - len(voice))), (0, 0)))[:n].astype(np.float32)
    else: voice = np.zeros((n, 2), np.float32)
    mus = np.zeros((n, 2), np.float32) if a.no_music else music_bus(sorted(ev["music"], key=lambda e: e["t"]), n, voice) * float(db(a.music_gain))
    fx = np.zeros((n, 2), np.float32) if a.no_sfx else sfx_bus(ev["sfx"], n) * float(db(a.sfx_gain))
    if has_voice and (HERE / "sfx" / "amb-room-1.ogg").exists():       # room tone, so that a pause is never digital nothing
        r = read(HERE / "sfx" / "amb-room-1.ogg"); air = np.zeros((n, 2), np.float32)
        for i in range(0, n, 12 * SR): m = min(len(r), n - i); air[i: i + m] += r[:m]
        fx = fx + air * float(db(json.loads((HERE / "sfx" / "index.json").read_text())["amb-room"]["gain"] - 19))
    x = voice + mus + fx; f = int(0.25 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 0.5
    y = master(x, a.lufs); sf.write(b / f"{pre}{a.out}", y, SR, subtype="PCM_24")
    if a.stems:
        for nme, s in (("voice", voice), ("music", mus), ("sfx", fx)): sf.write(b / f"{pre}stem-{nme}.wav", s, SR, subtype="PCM_24")
    on = np.abs(voice).max(1) > 0.02; r = lambda s: 20 * np.log10(np.sqrt((s[on] ** 2).mean()) + 1e-9) if on.any() else -99
    print(f"{b}/{pre}{a.out}  {n / SR:.1f}s  {loudness(y):.1f} LUFS  true peak {true_peak(y):.1f} dB  "
          f"voice over music {r(voice) - r(mus):.0f} dB  voice over effects {r(voice) - r(fx):.0f} dB  {len(ev['sfx'])} effects, {sum(e['op'] == 'play' for e in ev['music'])} music cues")


if __name__ == "__main__":
    main()
