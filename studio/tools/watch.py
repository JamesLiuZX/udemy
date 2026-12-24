#!/usr/bin/env python3
"""Watch finished videos the way a machine can: is every frame at its time, is the sound as long as the picture, is it as loud as it should be, and does the screen ever stand empty?

    python3 studio/tools/watch.py <video.mp4 or episode or lecture folder> ... [--empty 0.6] [--ink 0.0035] [--motion]

It says nothing about whether a film is good. It finds what makes a film look broken, in a minute or two, so that a person who watches it can look at the story.

    clock     every picture stands at its own time (a player that drops or doubles frames makes the voice run ahead)
    sound     the sound is as long as the picture, within a tenth of a second
    loudness  -14 LUFS for films (episodes/), -16 for lectures (courses/, build/lift/), within 1; true peak below -0.5 dB
    motion    (with --motion, it takes about as long as the video) what no still picture shows: something that flashes for one or two frames, a wrong first picture after a cut or
              a wrong last one before it, and the longest time without any movement. These are places to look at, not errors: a thing may be meant to jump
    empty     nothing drawn on the board for longer than --empty seconds. The label strip at the top doesn't count. A silent pause can be meant: look at the second it names

Exit status 1 if anything has to be repaired. An empty moment alone is a remark, not an error. (Needs numpy and ffmpeg.)
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]


def run(*a): return subprocess.run(a, capture_output=True, text=True)


def clock(f):
    d = json.loads(run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "packet=pts_time:stream=r_frame_rate", "-of", "json", f).stdout); p = sorted(float(x["pts_time"]) for x in d["packets"]); a, b = map(int, d["streams"][0]["r_frame_rate"].split("/")); fps = a / b
    if abs(fps - 30) < 1: fps = 30
    off = [i for i, t in enumerate(p) if abs(t - p[0] - i / fps) > 0.002]; s = run("ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=duration", "-of", "csv=p=0", f).stdout.strip()
    return len(p), len(p) / fps, len(off), float(s) if s else 0.0


def loud(f):
    t = run("ffmpeg", "-hide_banner", "-nostats", "-i", f, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr; t = t[t.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", t).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", t).group(1))


def empty(f, least, limit, W=192, H=108):
    """The share of pixels that differ from the ground, ten times a second, without the top strip."""
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", f, "-vf", f"fps=10,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE); t, since, out = 0.0, None, []
    while len(b := p.stdout.read(W * H)) == W * H:
        a = np.frombuffer(b, np.uint8).reshape(H, W)[8:].astype(int); bare = (np.abs(a - np.median(a)) > 26).mean() < limit
        if bare and since is None: since = t
        if not bare and since is not None: out.append((since, t)); since = None
        t += 0.1
    if since is not None: out.append((since, t))
    return [(a, b) for a, b in out if b - a >= least]


def motion(f, W=192, H=108, B=12, hard=20):
    """Faults that only a moving picture shows, compared in patches of 120 by 120 pixels of a picture 1920 wide:
    flash       a place that changes and is back as it was one or two frames later, with its whole neighbourhood (a thing that flies through isn't one, and neither is a shake)
    after cut   the first one or two frames of a new picture show something that is gone, or moved at a stroke, and then stands still
    before cut  the same in the last one or two frames of the old picture
    Returns [(kind, second, x, y, patches)] and the longest stillness as (from, to). Fewer than three patches: too small to be called a flash."""
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", f, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
    d = lambda a, b: np.abs(a - b).reshape(H // B, B, W // B, B).mean(axis=(1, 3)).astype(np.float32); K, D, still, best = [], ([], [], []), 0, (0, 0)
    while len(b := p.stdout.read(W * H)) == W * H:
        K = (K + [np.frombuffer(b, np.uint8).reshape(H, W).astype(np.int16)])[-4:]
        for lag in (1, 2, 3):
            if len(K) > lag: D[lag - 1].append(d(K[-1 - lag], K[-1]))
        n = len(D[0])
        if len(K) > 1:
            if np.abs(K[-1] - K[-2]).max() > 6: still = n
            elif n - still > best[1] - best[0]: best = (still, n)
    if len(D[0]) < 8: return [], (0, 0)
    D = [np.array(q) for q in D]; one = D[0]; N = len(one); out = []                                     # one[i]: from frame i to frame i + 1

    def near(q, r):                                                                                       # the mean of a patch and its neighbours
        q = np.pad(q, r, mode="edge").cumsum(0).cumsum(1); q = np.pad(q, ((1, 0), (1, 0))); w = 2 * r + 1; return (q[w:, w:] - q[:-w, w:] - q[w:, :-w] + q[:-w, :-w]) / w / w
    cut = [i for i in range(N) if one[i].mean() > 10 and (one[i] > 8).mean() > 0.4]; at = lambda kind, i, z: z.sum() > 2 and out.append((kind, i / 30, int((np.argwhere(z).mean(0)[1] + .5) * B * 10), int((np.argwhere(z).mean(0)[0] + .5) * B * 10), int(z.sum()))); busy = (one > 8).mean(axis=(1, 2)) > 0.35
    for size in (1, 2):
        for i in range(1, N - size):                                                                      # frame i is the first strange one
            if busy[i - 1:i + size].any(): continue                                                      # the camera is on its way
            there, home = one[i - 1], one[i + size - 1]; m = np.minimum(there, home)
            if m.max() <= hard or (size == 2 and (near(one[i], 1) > 0.25 * near(m, 1))[m > hard].all()): continue
            z = (m > hard) & (near(D[size][i - 1], 2) < 0.3 * near(m, 2)); z.any() and at("flash", i, z)
    for k in cut:                                                                                         # frame k is the last of the old picture, k + 1 the first of the new one
        for s in (1, 2):
            for kind, i, calm in (("after cut", k + s, [k + s + 1, k + s + 2] + ([k + 1] if s == 2 else [])), ("before cut", k - s, [k - s - 1, k - s - 2] + ([k - 1] if s == 2 else []))):
                if i < 0 or i >= N or any(q < 0 or q >= N for q in calm) or i in cut or any(q in cut for q in calm): continue
                z = (one[i] > hard) & np.all([near(one[q], 1) < 0.12 * near(one[i], 1) for q in calm], axis=0); z.any() and at(kind, i + 1, z)
    return [h for h in out if h[0] != "flash" or sum(q[0] == "flash" and abs(h[1] - q[1]) < 0.5 for q in out) < 3], (best[0] / 30, best[1] / 30)


if __name__ == "__main__":
    A = argparse.ArgumentParser(); A.add_argument("what", nargs="+"); A.add_argument("--empty", type=float, default=0.6); A.add_argument("--ink", type=float, default=0.0035); A.add_argument("--motion", action="store_true"); o = A.parse_args(); wrong = 0
    for w in o.what:
        p = Path(w).resolve(); f = p if p.is_file() else p / "build" / f"{p.name}.mp4"
        if not f.exists(): print(f"{w}: there is no video"); wrong += 1; continue
        n, long, off, s = clock(str(f)); say = [f"{n} frames, {int(long // 60)}:{long % 60:04.1f}"]; bad = []
        if off: bad.append(f"{off} frames are not at their time")
        if abs(s - long) > 0.1: bad.append(f"the picture lasts {long:.2f} s and the sound {s:.2f} s")
        if s:
            i, peak = loud(str(f)); goal = -16 if re.search(r"/courses/|/lift/", str(f)) or p.name[:1].isdigit() else -14; say.append(f"{i:.1f} LUFS, peak {peak:.1f} dB")
            if abs(i - goal) > 1: bad.append(f"loudness should be {goal}")
            if peak > -0.5: bad.append("the peak is too high")
        gaps = empty(str(f), o.empty, o.ink); say.append("empty at " + ", ".join(f"{a:.1f} to {b:.1f} s" for a, b in gaps) if gaps else "never empty")
        if o.motion:
            fl, (a, b) = motion(str(f)); say.append("look at " + ", ".join(f"{t:.2f} s {k} ({x}, {y}; {n})" for k, t, x, y, n in fl) if fl else "no flash"); say.append(f"still for {b - a:.1f} s at most (from {a:.1f})")
        print(f"{'WRONG' if bad else 'ok   '} {f.stem}: {'; '.join(bad + say)}", flush=True); wrong += bool(bad)
    sys.exit(1 if wrong else 0)
