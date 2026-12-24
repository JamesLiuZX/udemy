#!/usr/bin/env python3
"""Which scenes of a finished video no longer look the way they would be drawn today? Then only those are made again.

    python3 studio/tools/stale.py <episode or lecture folder> [--step 0.8] [--least 26] [--keep]

It draws one frame every --step seconds with today's kit, takes the same frames out of build/<name>.mp4 and compares them in small blocks: compression changes
every block a little, a lost stroke or a moved word changes one block a lot. Moments in which the video itself is moving are left out, because there the finished video
has motion blur and a single frame has none. It prints the scenes that differ and the command that repairs them:

    python3 studio/tools/make.py <folder> --redo scene,scene        (lectures: --lufs -16)

Run it after a change in the kit, before rendering forty lectures again. (Needs numpy and Pillow in the Python that runs it.)
"""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
a = argparse.ArgumentParser(); a.add_argument('folder'); a.add_argument('--step', type=float, default=0.8); a.add_argument('--least', type=float, default=26.0); a.add_argument('--block', type=int, default=16); a.add_argument('--keep', action='store_true')
o = a.parse_args(); F = (ROOT / o.folder).resolve(); B = F / 'build'; film = B / f'{F.name}.mp4'; T = json.loads((B / 'timing.json').read_text()); fps = T.get('fps', 30)
if not film.exists(): sys.exit(f'{film} is not there')
out = B / 'stale'; shutil.rmtree(out, ignore_errors=True); out.mkdir()
shots = []                                                                                    # (scene, frame number): never the first or last three frames of a scene, where a cut may fall one frame earlier or later
for s in T['scenes']:
    n0, n1 = round(s['start'] * fps) + 4, round(s['end'] * fps) - 5; k = max(1, round(o.step * fps)); shots += [(s['id'], n) for n in range(n0, max(n0 + 1, n1), k)]
now = {}
for i in range(0, len(shots), 120):
    part = shots[i:i + 120]; r = subprocess.run(['node', str(ROOT / 'studio/engine/render.mjs'), str(F.relative_to(ROOT)), '--frames', ','.join(f'{n / fps:.4f}' for _, n in part), '--out', 'stale/now'], cwd=ROOT, capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-800:] or r.stdout[-800:])
files = sorted((out).glob('now-*.png'), key=lambda p: float(p.stem.split('-')[-1])); want = sorted({n for _, n in shots})
if len(files) != len(want): sys.exit(f'{len(files)} pictures for {len(want)} moments')
need = sorted({m for n in want for m in (n - 1, n, n + 1)}); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(film), '-vf', "select='" + '+'.join(f'eq(n\\,{n})' for n in need) + "'", '-fps_mode', 'passthrough', str(out / 'old-%05d.png')], check=True)
old = dict(zip(need, sorted(out.glob('old-*.png')))); by = {n: (files[i], old[n]) for i, n in enumerate(want)}; worst = {}; b = o.block; load = lambda p: np.asarray(Image.open(p).convert('RGB'), np.float32)


def blocks(x, y):
    """How much every block of b x b pixels differs, on average."""
    h, w = x.shape[0] // b * b, x.shape[1] // b * b; return np.abs(x[:h, :w] - y[:h, :w]).mean(2).reshape(h // b, b, w // b, b).mean((1, 3))


moving = 0
for sid, n in shots:
    q = worst.setdefault(sid, [0, 0, 0, 0])
    if float(blocks(load(old[n - 1]), load(old[n + 1])).max()) > o.least / 3: moving += 1; continue
    x, y = (load(p) for p in by[n])
    if x.shape != y.shape: sys.exit(f'sizes differ: {x.shape} and {y.shape}')
    d = blocks(x, y); m = float(d.max())
    if m > q[0]: q[:3] = [m, n / fps, int((d > o.least).sum())]
    q[3] += m > o.least
bad = [k for k, q in worst.items() if q[3]]
for k, q in worst.items(): print(f'{"CHANGED" if q[3] else "same   "} {k:<14} worst block {q[0]:5.1f} at {q[1]:7.2f} s, {q[2]} blocks, {q[3]} moments')
print(f'{len(bad)} of {len(worst)} scenes differ ({len(shots)} moments looked at, {moving} of them left out because the picture was moving)'); (B / 'stale.json').write_text(json.dumps(dict(changed=bad, worst=worst), indent=1))
if bad: print(f'python3 studio/tools/make.py {F.relative_to(ROOT)} --redo {",".join(bad)}' + (' --lufs -16' if str(F.relative_to(ROOT)).startswith('courses/') else ''))
if not o.keep: shutil.rmtree(out, ignore_errors=True)
