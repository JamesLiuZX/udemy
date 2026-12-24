"""A person's own recording in place of the synthetic voice.

Read the script into any phone or microphone, start to finish. Make a mistake? Stop, and say that sentence or paragraph
again. The last good take of every passage is found, cut and evened out, then the film is timed to it.
A video works as well as a sound file: then the film can also show the person, in sync (kit/footage.js, presenter()).

    voice.py episodes/<slug> --recorded take1.m4a [take2.m4a ...]      or a folder of files

Later files win: to replace one line, record only that line and add the file. Passages nobody has read yet get the synthetic
voice as a stand-in, so a draft always plays. `qc.py --release` refuses a film with stand-ins.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
from pathlib import Path

import numpy as np
import script as sc

SR = 48000
KINDS = {".m4a", ".mp3", ".wav", ".aac", ".flac", ".ogg", ".opus", ".webm", ".mp4", ".mov", ".caf", ".aif", ".aiff"}
CLEAN = "highpass=f=70,afftdn=nr=10:nf=-52:tn=1"       # rumble out, a light touch on steady hiss


def files(paths):
    out = []
    for p in map(Path, paths): out += sorted((f for f in p.iterdir() if f.suffix.lower() in KINDS), key=lambda f: (f.stat().st_mtime, f.name)) if p.is_dir() else [p]
    if not out: raise SystemExit("no recordings found")
    return out


def load(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-af", CLEAN, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def heard(wav, key, cache):
    """What was said and when: [(plain word, start, end)]. Kept, because listening is the slow part."""
    f = cache / f"heard-{key}.json"
    if f.exists(): return json.loads(f.read_text())
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=3, local_files_only=True); lex, out = sc.Lexicon(), []
    # Whisper tidies up: it drops repeats and false starts. Telling it nothing about earlier text and a low bar for silence keeps them in.
    for s in m.transcribe(resample_poly(wav, 1, 3).astype(np.float32), beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=True, vad_parameters=dict(min_silence_duration_ms=400))[0]:
        for w in s.words:
            plain = [x for t in sc.tokenise(w.word.strip(), lex)[0] for x in t.align]; n = max(1, len(plain))
            out += [(x, round(w.start + (w.end - w.start) * i / n, 3), round(w.start + (w.end - w.start) * (i + 1) / n, 3)) for i, x in enumerate(plain)]
    cache.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(out)); return out


def takes(want, said, slack=.34):
    """Every place in `said` where the passage was read: [(cost, first word, last word + 1)]. Free start, free end, edits cost 1."""
    n, m = len(want), len(said)
    if not n or not m: return []
    cost = np.zeros(m + 1); start = np.arange(m + 1)
    for i, w in enumerate(want, 1):
        new = np.empty(m + 1); ns = np.empty(m + 1, int); new[0], ns[0] = i, 0
        for j in range(1, m + 1):
            a, b, c = cost[j - 1] + (0 if said[j - 1] == w else 1), cost[j] + 1, new[j - 1] + 1
            if a <= b and a <= c: new[j], ns[j] = a, start[j - 1]
            elif b <= c: new[j], ns[j] = b, start[j]
            else: new[j], ns[j] = c, ns[j - 1]
        cost, start = new, ns
    good = sorted((float(cost[j]) / n, int(start[j]), j) for j in range(1, m + 1) if cost[j] / n <= slack and j - start[j] >= n * .5); out = []
    for c, a, b in good:                            # best first; drop anything that overlaps a better one
        if all(b <= x or a >= y for _, x, y in out): out.append((c, a, b))
    return sorted(out, key=lambda t: t[1])


def choose(cands, skip=.6):
    """One take per passage, in the order of the script. A later take wins unless it is clearly worse. A passage may be missing from this file."""
    best = [(0.0, 0, None)]                         # states: (cost so far, last word used, link)
    for i, cs in enumerate(cands):
        new = [(c + skip, end, (prev, None)) for prev, (c, end, _) in enumerate(best)]
        for k, (c, a, b) in enumerate(cs):
            fit = [(bc, p) for p, (bc, end, _) in enumerate(best) if end <= a]
            if fit: bc, p = min(fit); new.append((bc + c - .03 * (k + 1) / len(cs), b, (p, k)))
        keep = {}                                   # only the cheapest state for each end point matters
        for s in new:
            if s[1] not in keep or s[0] < keep[s[1]][0]: keep[s[1]] = s
        best = sorted(keep.values(), key=lambda s: s[1]); cands[i] = (cs, best)
    out, p = [], min(range(len(best)), key=lambda q: best[q][0])
    for cs, states in reversed(cands): prev, k = states[p][2]; out.append(None if k is None else cs[k]); p = prev
    return out[::-1]


def cut(wav, said, a, b):
    """The sound of words a..b, up to half-way into the silence on each side, and where it stood: (from, silent since, silent until), in seconds."""
    left = said[a - 1][2] if a else 0.0; right = said[b][1] if b < len(said) else len(wav) / SR
    s, e = max(said[a][1] - .25, (left + said[a][1]) / 2), min(said[b - 1][2] + .35, (right + said[b - 1][2]) / 2)
    s = max(0.0, s); return wav[int(s * SR):int(e * SR)], (int(s * SR) / SR, left, right)


def even(clips):
    """Bring passages recorded at different distances to one level, at most 6 dB either way."""
    level = lambda w: 20 * np.log10(np.sqrt(np.mean(np.square(w[np.abs(w) > .004]))) + 1e-9) if (np.abs(w) > .004).any() else None
    ls = [level(w) if w is not None else None for w in clips]; mid = np.median([x for x in ls if x is not None])
    return [None if w is None else w if l is None else (w * 10 ** (np.clip(mid - l, -6, 6) / 20)).astype(np.float32) for w, l in zip(clips, ls)]


def passages(segs, paths, cache):
    """-> ([48k clip or None] per segment, report, [where it stood or None] per segment). `segs` is the list voice.py works from."""
    want = [[re.sub(r"[^a-z']", "", x) for t in g.tokens for x in t.align] for _, g in segs]; pick, report = [None] * len(segs), []
    for f in files(paths):
        key = hashlib.sha1(f.read_bytes() + CLEAN.encode()).hexdigest()[:16]; wav = load(f); said = heard(wav, key, cache); words = [re.sub(r"[^a-z']", "", w) for w, _, _ in said]
        got = choose([takes(w, words) for w in want]); n = sum(g is not None for g in got); print(f"  {f.name}: {len(wav) / SR:.0f} s, {len(said)} words, {n} of {len(segs)} passages read in it")
        for i, g in enumerate(got):
            if g: w, (s0, since, until) = cut(wav, said, g[1], g[2]); pick[i] = (w, g[0], " ".join(words[g[1]:g[2]]), {"file": str(Path(f).resolve()), "from": s0, "since": since, "until": until})
    for (s, g), w, p in zip(segs, want, pick):
        if p is None: report.append(("missing", s.id, g.say[:90]))
        elif p[1] > .12: report.append(("differs", s.id, f"script: {' '.join(w)[:120]} | read: {p[2][:120]}"))
    return even([p[0] if p else None for p in pick]), report, [p[3] if p else None for p in pick]
