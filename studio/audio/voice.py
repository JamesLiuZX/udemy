#!/usr/bin/env python3
"""script.md -> narration.wav + timing.json + captions.

    /home/user/.venvs/audio/bin/python studio/audio/voice.py episodes/<slug>
        [--engine kokoro] [--voice af_heart] [--speed 1.0] [--check] [--silent]
        [--recorded take1.m4a take2.m4a | folder]   a person's own reading, see recorded.py

Each paragraph (or piece between explicit pauses) is synthesised once and cached by
its text, engine, voice and speed. Word times come from forced alignment of the
finished audio, so they are right for any engine. --check transcribes the result and
lists words the voice got wrong. --silent makes a timing file from an estimate (no
voice) so scenes can be built before the script is final.
"""
from __future__ import annotations

import argparse, hashlib, json, os, re, subprocess, sys, warnings
from pathlib import Path

warnings.filterwarnings("ignore")
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
import script as sc

SR = 48000
HERE = Path(__file__).resolve().parent
ENGINES = HERE / "engines"


def to48(w, sr):
    if w.ndim > 1:
        w = w.mean(1)
    if sr == SR:
        return w.astype(np.float32)
    from scipy.signal import resample_poly
    from math import gcd
    g = gcd(SR, sr)
    return resample_poly(w, SR // g, sr // g).astype(np.float32)


def trim(w, floor=-46.0, keep=0.03):
    """Cut leading and trailing silence, keep 30 ms, fade 6 ms so cuts never click."""
    n = SR // 200
    if len(w) < n * 4:
        return w
    fr = w[: len(w) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    on = np.where(db > max(floor, db.max() - 50))[0]
    if not len(on):
        return w
    a, b = max(0, on[0] * n - int(keep * SR)), min(len(w), (on[-1] + 1) * n + int(keep * SR))
    w = w[a:b].copy(); f = int(0.006 * SR)
    w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f)
    return w


def synth(texts, eng, cache):
    """Return one 48k wav per text, using the cache. Engines run as a worker so each can live in its own venv."""
    cfg = json.dumps(eng, sort_keys=True)
    paths = [cache / (hashlib.sha1((cfg + "|" + t).encode()).hexdigest()[:20] + ".wav") for t in texts]
    todo = [{"text": t, "out": str(p)} for t, p in zip(texts, paths) if not p.exists()]
    if todo:
        cache.mkdir(parents=True, exist_ok=True)
        job = cache / "job.json"; job.write_text(json.dumps({"cfg": eng, "items": todo}))
        reg = json.loads((ENGINES / "registry.json").read_text())[eng["engine"]]
        py = os.path.expandvars(reg["python"])
        print(f"  synthesising {len(todo)}/{len(texts)} passages with {eng['engine']}:{eng.get('name')}", flush=True)
        r = subprocess.run([py, str(ENGINES / reg["worker"]), str(job)], env={**os.environ, "PYTHONWARNINGS": "ignore"})
        if r.returncode:
            raise SystemExit(f"voice engine {eng['engine']} failed")
    out = []
    for p in paths:
        w, r = sf.read(p); out.append(trim(to48(np.asarray(w), r)))
    return out


def cast(segs, eng, meta, cache):
    """One wav per segment: the narrator's voice, or the guest named in `@guest:`."""
    out = [None] * len(segs)
    for who in dict.fromkeys(g.who for g in segs):
        ix = [i for i, g in enumerate(segs) if g.who == who]; e = {**eng, **((meta.get("voices") or {}).get(who) or {})} if who else eng
        for i, w in zip(ix, synth([segs[i].say for i in ix], e, cache)): out[i] = w
    return out


class Aligner:
    def __init__(self):
        import torch, torchaudio
        torch.set_num_threads(int(os.environ.get("STUDIO_THREADS", "3")))
        b = torchaudio.pipelines.MMS_FA
        self.torch, self.m, self.tok, self.al = torch, b.get_model(), b.get_tokenizer(), b.get_aligner()

    def __call__(self, wav48, words):
        """-> [(start, end)] per word, seconds"""
        from scipy.signal import resample_poly
        w16 = resample_poly(wav48, 1, 3).astype(np.float32)
        with self.torch.inference_mode():
            em, _ = self.m(self.torch.tensor(w16)[None])
            spans = self.al(em[0], self.tok(words))
        r = len(w16) / em.shape[1] / 16000
        return [(s[0].start * r, s[-1].end * r) for s in spans]


def refine(times, wav):
    """The aligner marks a word a little inside its sound. Stretch each end to the next start when they touch."""
    out = []
    for i, (a, b) in enumerate(times):
        nxt = times[i + 1][0] if i + 1 < len(times) else len(wav) / SR
        a = max(out[-1][1] if out else 0.0, a - 0.03)
        b = nxt - 0.02 if nxt - b < 0.14 else b + 0.05
        out.append([a, max(b, a + 0.04)])
    return out


def srt_time(t):
    ms = int(round(t * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def captions(scenes, max_chars=42):
    """Two lines at most, break at punctuation, never straddle a scene."""
    cues = []
    for s in scenes:
        cur = []
        def flush():
            if cur:
                txt = " ".join(w["w"] for w in cur); lines, line = [], ""
                for w in txt.split():
                    if line and len(line) + 1 + len(w) > max_chars: lines.append(line); line = w
                    else: line = (line + " " + w).strip()
                lines.append(line); cues.append([s["start"] + cur[0]["s"], s["start"] + cur[-1]["e"] + 0.12, "\n".join(lines)]); cur.clear()
        for i, w in enumerate(s["words"]):
            n = len(" ".join(x["w"] for x in cur)) + len(w["w"]) + 1
            gap = cur and w["s"] - cur[-1]["e"] > 0.45
            if cur and (n > max_chars * 2 or gap): flush()
            cur.append(w)
            if re.search(r"[.!?…][\"'”’)]?$", w["w"]) and len(" ".join(x["w"] for x in cur)) > 24: flush()
        flush()
    for a, b in zip(cues, cues[1:]): a[1] = min(a[1], b[0] - 0.02)
    return cues


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("episode"); ap.add_argument("--script", default="script.md")
    ap.add_argument("--engine"); ap.add_argument("--voice"); ap.add_argument("--speed", type=float); ap.add_argument("--check", action="store_true")
    ap.add_argument("--recorded", nargs="+", help="sound files of a person reading the script (default: the episode's recordings/ folder, if there is one)")
    ap.add_argument("--silent", action="store_true"); ap.add_argument("--tag", default="", help="write build/<tag>-narration.wav etc, to compare voices")
    a = ap.parse_args()
    ep = Path(a.episode); build = ep / "build"; build.mkdir(parents=True, exist_ok=True)
    meta, scenes = sc.load(ep / a.script)
    eng = {"engine": "kokoro", "name": "af_heart", "speed": 1.0, **{k: v for k, v in (meta.get("voice") or {}).items() if k != "para"}}
    for k, v in (("engine", a.engine), ("name", a.voice), ("speed", a.speed)):
        if v: eng[k] = v
    pre = a.tag + "-" if a.tag else ""
    segs = [(s, g) for s in scenes for g in s.segments if g.tokens]
    own = a.recorded or ([ep / "recordings"] if (ep / "recordings").is_dir() and not a.tag else None); standin = []
    if own and not a.silent:
        import recorded
        mine = [i for i, (_, g) in enumerate(segs) if not g.who]; clips, report = recorded.passages([segs[i] for i in mine], own, build / "voice"); wavs = [None] * len(segs)
        for i, c in zip(mine, clips): wavs[i] = None if c is None else trim(c, -42)
        todo = [i for i, c in enumerate(wavs) if c is None]; standin = sorted({segs[i][0].id for i in todo if i in mine})
        for i, w in zip(todo, cast([segs[i][1] for i in todo], eng, meta, build / "voice") if todo else []): wavs[i] = w
        eng = {"engine": "recorded", "files": [Path(x).name for x in own]}
        for kind, scene, text in report: print(f"  {'NOT READ YET' if kind == 'missing' else 'READ DIFFERENTLY'} [{scene}] {text}")
    elif a.silent:
        wavs = [np.zeros(int(SR * max(0.4, len(g.say.split()) / 2.62)), np.float32) for _, g in segs]
    else:
        wavs = cast([g for _, g in segs], eng, meta, ep / "build" / "voice")
    align = None if a.silent else Aligner()
    it, track, t, out = iter(wavs), [], 0.0, []
    def put(x):
        nonlocal t; track.append(x); t += len(x) / SR
    for s in scenes:
        start, words, cues, pend = t, [], {}, []
        put(np.zeros(int(SR * float(s.opts.get("lead", 0.35))), np.float32))
        for g in s.segments:
            if g.pause_before: put(np.zeros(int(SR * g.pause_before), np.float32))
            if not g.tokens:
                pend += [n for n, _ in g.cues]; continue
            for n in pend: cues[n] = round(t - start, 3)
            pend = []
            w = next(it); base = t - start
            flat = [x for tok in g.tokens for x in tok.align]
            if a.silent:
                step = len(w) / SR / max(1, len(flat)); times = [[i * step, (i + 1) * step - 0.02] for i in range(len(flat))]
            else:
                try: times = refine(align(w, [re.sub(r"[^a-z']", "", x) or "a" for x in flat]), w)
                except Exception as e:
                    print(f"  alignment failed in {s.id}: {e}; using even spacing"); step = len(w) / SR / max(1, len(flat)); times = [[i * step, (i + 1) * step - 0.02] for i in range(len(flat))]
            k, starts = 0, []
            for tok in g.tokens:
                n = len(tok.align); st, en = (times[k][0], times[k + n - 1][1]) if n else ((times[k - 1][1],) * 2 if k else (0.0, 0.0)); k += n; starts.append(st)
                shown = tok.shown.split(); span = (en - st) / max(1, len(shown))
                for j, x in enumerate(shown): words.append({"w": x, "s": round(base + st + j * span, 3), "e": round(base + st + (j + 1) * span, 3)})
            for n, idx in g.cues: cues[n] = round(base + (starts[idx] if idx < len(starts) else len(w) / SR), 3)
            put(w)
        if "dur" in s.opts and not words:
            put(np.zeros(max(0, int(SR * (float(s.opts["dur"]) - (t - start)))), np.float32))
        for n in pend: cues[n] = round(t - start, 3)
        put(np.zeros(int(SR * float(s.opts.get("tail", 0.45))), np.float32))
        out.append({"id": s.id, "start": round(start, 3), "end": round(t, 3), "words": words, "cues": cues, "meta": s.opts})
    audio = np.concatenate(track)
    sf.write(build / f"{pre}narration.wav", audio, SR, subtype="PCM_24")
    fps = int(meta.get("fps", 30))
    for s in out:                                   # snap scene edges to frames so cuts land cleanly
        d0 = round(s["start"] * fps) / fps - s["start"]
        for w in s["words"]: w["s"] = round(w["s"] - d0, 3); w["e"] = round(w["e"] - d0, 3)
        s["cues"] = {k: round(v - d0, 3) for k, v in s["cues"].items()}
        s["start"], s["end"] = round(round(s["start"] * fps) / fps, 4), round(round(s["end"] * fps) / fps, 4)
    timing = {"fps": fps, "duration": out[-1]["end"], "title": meta.get("title"), "voice": eng, "scenes": out, **({"standin": standin} if standin else {})}
    (build / f"{pre}timing.json").write_text(json.dumps(timing, ensure_ascii=False))
    cs = captions(out)
    (build / f"{pre}captions.srt").write_text("\n".join(f"{i}\n{srt_time(x)} --> {srt_time(y)}\n{z}\n" for i, (x, y, z) in enumerate(cs, 1)), encoding="utf-8")
    n = sum(len(s["words"]) for s in out)
    print(f"{build}/{pre}narration.wav  {timing['duration']:.1f}s  {len(out)} scenes  {n} words  {n / max(1, timing['duration']) * 60:.0f} wpm")
    if a.check and not a.silent:
        check(build / f"{pre}narration.wav", " ".join(x for _, g in segs for tok in g.tokens for x in tok.align))


def check(wav, want):
    """Transcribe and compare: finds mispronounced, dropped or invented words."""
    from faster_whisper import WhisperModel
    import difflib
    from scipy.signal import resample_poly
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    try: m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=3, local_files_only=True)
    except Exception: m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=3)
    w, r = sf.read(wav); w16 = resample_poly(w if w.ndim == 1 else w.mean(1), 16000, r).astype(np.float32)
    txt = " ".join(s.text for s in m.transcribe(w16, beam_size=3)[0])
    lex = sc.Lexicon(); toks, _ = sc.tokenise(txt, lex)
    A, B = want.split(), [x for t in toks for x in t.align]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False); bad = [(o, " ".join(A[i:j]), " ".join(B[k:l])) for o, i, j, k, l in sm.get_opcodes() if o != "equal"]
    err = sum(max(j - i, l - k) for o, i, j, k, l in sm.get_opcodes() if o != "equal")
    print(f"  word error rate {err / max(1, len(A)):.3f}")
    for o, x, y in bad[:40]: print(f"    wanted [{x}]  heard [{y}]")


if __name__ == "__main__":
    main()
