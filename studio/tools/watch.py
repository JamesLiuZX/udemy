#!/usr/bin/env python3
"""Watch finished videos the way a machine can: is every frame at its time, is the sound as long as the picture, is it as loud as it should be, and does the screen ever stand empty?

    python3 studio/tools/watch.py <video.mp4 or episode or lecture folder> ... [--empty 0.6] [--ink 0.0035]

It says nothing about whether a film is good. It finds what makes a film look broken, in a minute or two, so that a person who watches it can look at the story.

    clock     every picture stands at its own time (a player that drops or doubles frames makes the voice run ahead)
    sound     the sound is as long as the picture, within a tenth of a second
    loudness  -14 LUFS for films (episodes/), -16 for lectures (courses/, build/lift/), within 1; true peak below -0.5 dB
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


if __name__ == "__main__":
    A = argparse.ArgumentParser(); A.add_argument("what", nargs="+"); A.add_argument("--empty", type=float, default=0.6); A.add_argument("--ink", type=float, default=0.0035); o = A.parse_args(); wrong = 0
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
        print(f"{'WRONG' if bad else 'ok   '} {f.stem}: {'; '.join(bad + say)}", flush=True); wrong += bool(bad)
    sys.exit(1 if wrong else 0)
