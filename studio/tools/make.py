#!/usr/bin/env python3
"""One command from script to finished film. Only does the steps whose inputs changed.

    python3 studio/tools/make.py episodes/<slug> [more folders]        voice, lint, sound cues, mix, render, checks
    python3 studio/tools/make.py --course courses/<slug> [--only 1.2,1.3]    every lecture of a studio course
    options: --draft (fast picture)  --until voice|lint|mix|render  --force (render although the lint complains)
             --lufs -14 (courses use -16)  --again (ignore the record of what is already done)  --upload (course: write the upload sheet)
             --redo a,b (one folder: draw only these scenes again, the rest stays as it is; studio/tools/stale.py names them)

Heavy steps wait in one queue for the whole machine, so several people can call this at the same time.
"""
from __future__ import annotations

import argparse, fcntl, hashlib, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
PY = os.environ.get("STUDIO_PY", "/home/user/.venvs/audio/bin/python")
if not Path(PY).exists(): PY = sys.executable
QUEUE = Path(os.environ.get("STUDIO_QUEUE", "/tmp/studio-queue.lock"))


class Queue:
    """A machine-wide lock: one heavy job at a time."""
    def __enter__(self):
        self.f = open(QUEUE, "w"); t = time.time()
        try: fcntl.flock(self.f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("  waiting in the render queue"); fcntl.flock(self.f, fcntl.LOCK_EX); print(f"  waited {time.time() - t:.0f}s")
        return self
    def __exit__(self, *_): fcntl.flock(self.f, fcntl.LOCK_UN); self.f.close()


def digest(paths):
    h = hashlib.sha1()
    for p in sorted({Path(p) for p in paths}):
        if p.is_dir(): h.update(digest([x for x in p.rglob("*") if x.is_file()]).encode())
        elif p.exists():
            h.update(str(p).encode()); st = p.stat()
            h.update(p.read_bytes() if st.st_size < 400_000 else f"{st.st_size}:{st.st_mtime_ns}".encode())
    return h.hexdigest()[:16]


def spoken(script: Path):
    """The part of a script that changes the voice: notes and most front matter do not."""
    raw = script.read_text(encoding="utf-8"); m = re.match(r"^---\s*\n(.*?)\n---\s*\n", raw, re.S); meta = yaml.safe_load(m.group(1)) if m else {}
    body = "\n".join(l for l in (raw[m.end():] if m else raw).splitlines() if not l.startswith(">"))
    return hashlib.sha1((json.dumps((meta or {}).get("voice"), sort_keys=True) + str((meta or {}).get("fps")) + body).encode()).hexdigest()[:16]


def run(cmd, nice=True):
    r = subprocess.run((["nice", "-n", "5"] if nice else []) + [str(c) for c in cmd], cwd=ROOT, env={**os.environ, "HF_HUB_OFFLINE": "1"})
    return r.returncode


def local_js(ep: Path):
    """scenes.js plus every module it imports from inside the repo."""
    seen, todo = set(), [ep / "scenes.js"]
    while todo:
        f = todo.pop()
        if f in seen or not f.exists(): continue
        seen.add(f)
        for spec in re.findall(r"""(?:from|import)\s*\(?\s*['"]([^'"]+)['"]""", f.read_text(encoding="utf-8")):
            todo.append((f.parent / spec).resolve() if spec.startswith(".") else ROOT / spec.lstrip("/") if spec.startswith("/") else ROOT / "studio/kit" / spec[4:] if spec.startswith("kit/") else f)
    return seen


def make(ep: Path, a, lufs):
    ep = ep.resolve(); rel = ep.relative_to(ROOT); b = ep / "build"; b.mkdir(exist_ok=True); rec = b / "made.json"
    done = json.loads(rec.read_text()) if rec.exists() and not a.again else {}
    save = lambda k, v: (done.__setitem__(k, v), rec.write_text(json.dumps(done, indent=1)))
    print(f"\n{rel}"); began = time.time()

    k = spoken(ep / "script.md") + digest([ROOT / "studio/audio/lexicon.yaml", ROOT / "studio/audio/script.py"])
    if done.get("voice") != k or not (b / "narration.wav").exists():
        with Queue():
            if run([PY, "studio/audio/voice.py", rel, "--check"]): return "voice failed"
        save("voice", k)
    if a.until == "voice": return "ok"

    if (ep / "footage.yaml").exists() or json.loads((b / "timing.json").read_text()).get("takes"):      # filmed pictures: clips, and a person's own video
        if run([sys.executable, "studio/tools/footage.py", rel]): return "footage failed"

    js = local_js(ep); shared = [ROOT / "studio/kit", ROOT / "studio/themes", ROOT / "studio/engine/runtime.js", ROOT / "studio/engine/transitions.js"]
    pic = digest([*js, *shared, b / "timing.json", *([ep / "assets"] if (ep / "assets").exists() else []), *(b / "footage").rglob("meta.json")])
    if done.get("lint") != pic:
        if run(["node", "studio/engine/lint.mjs", rel]) and not a.force: return "lint found errors (fix them, or --force)"
        save("lint", pic)
    if a.until == "lint": return "ok"

    snd = digest([b / "narration.wav", ROOT / "studio/audio/mix.py", ROOT / "studio/audio/sfx/index.json"]) + str(lufs) + "".join(re.findall(r"(?m)^calm:.*", (ep / "script.md").read_text(encoding="utf-8")))
    if run(["node", "studio/engine/render.mjs", rel, "--events"]): return "sound cues failed"
    snd += digest([b / "events.json"])
    if done.get("mix") != snd or not (b / "mix.wav").exists():
        with Queue():
            if run([PY, "studio/audio/mix.py", rel, "--lufs", lufs]): return "mix failed"
        save("mix", snd)
    if a.until == "mix": return "ok"

    out = b / (ep.name + ("-draft" if a.draft else "") + ".mp4"); film = pic + ("draft" if a.draft else "")
    if a.redo and out.exists():                                                  # the other scenes are taken to be as they should: see stale.py
        with Queue():
            if run(["node", "studio/engine/render.mjs", rel, "--redo", a.redo]): return "render failed"
        save("film", film); save("film_sound", snd)
    elif done.get("film") != film or not out.exists():
        with Queue():
            if run(["node", "studio/engine/render.mjs", rel, *(["--draft"] if a.draft else []), *(["--force"] if a.force else [])]): return "render failed"
        save("film", film); save("film_sound", snd)
    elif done.get("film_sound") != snd:                                          # only the sound changed: put the new mix on the same picture
        tmp = out.with_suffix(".tmp.mp4")
        if run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-i", b / "mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-movflags", "+faststart", tmp]): return "remux failed"
        tmp.replace(out); save("film_sound", snd)
    print(f"  {out.relative_to(ROOT)}  {out.stat().st_size / 1e6:.1f} MB  {time.time() - began:.0f}s in all"); return "ok"


def upload_sheet(path: Path, course):
    """Everything Udemy asks for while uploading, in curriculum order, next to the renamed files."""
    out = ROOT / "build" / course["slug"]; out.mkdir(parents=True, exist_ok=True); rows, total = [], 0.0
    folders = {p.name.split("-")[0]: p for p in (path / "lectures").iterdir() if p.is_dir()}; lines = [f"# {course['title']}\n", f"{course.get('subtitle', '')}\n"]; manifest = []
    for n, s in enumerate(course["sections"], 1):
        lines.append(f"\n## Section {n}: {s['title']}\n"); lines.append("| # | Lecture | Video file | Captions | Length | Free preview |\n| --- | --- | --- | --- | --- | --- |")
        for l in s["lectures"]:
            f = folders.get(str(l["id"])); mp4 = f and f / "build" / f"{f.name}.mp4"
            if not (mp4 and mp4.exists()): lines.append(f"| {l['id']} | {l['title']} | not built | | {l.get('duration', '')} min planned | |"); continue
            v, c = out / f"{f.name}.mp4", out / f"{f.name}.srt"; shutil.copy2(mp4, v); shutil.copy2(f / "build/captions.srt", c); d = json.loads((f / "build/timing.json").read_text())["duration"]; total += d
            manifest.append(dict(id=str(l["id"]), title=l["title"], video=v.name, srt=c.name, duration=d)); lines.append(f"| {l['id']} | {l['title']} | {v.name} | {c.name} | {int(d // 60)}:{int(d % 60):02d} | {'yes' if str(l['id']) in map(str, course.get('free_preview_lectures', [])) else ''} |")
    lines.append(f"\nTotal: {len(manifest)} lectures, {total / 3600:.2f} hours."); (out / "UPLOAD.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (out / "manifest.json").write_text(json.dumps(dict(provider="kokoro", engine="studio", lectures=manifest), indent=1), encoding="utf-8"); print(f"\n{out / 'UPLOAD.md'}  {len(manifest)} lectures, {total / 60:.0f} minutes")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("folders", nargs="*"); ap.add_argument("--course"); ap.add_argument("--only"); ap.add_argument("--draft", action="store_true"); ap.add_argument("--force", action="store_true")
    ap.add_argument("--again", action="store_true"); ap.add_argument("--redo", default=""); ap.add_argument("--until", default="render", choices=["voice", "lint", "mix", "render"]); ap.add_argument("--lufs", type=float); ap.add_argument("--upload", action="store_true"); a = ap.parse_args()
    jobs, course = [Path(f) for f in a.folders], None
    if a.course:
        course = yaml.safe_load((Path(a.course) / "course.yaml").read_text(encoding="utf-8")); pick = set(a.only.split(",")) if a.only else None
        jobs = [p for p in sorted((Path(a.course) / "lectures").iterdir(), key=lambda p: [int(x) if x.isdigit() else x for x in re.split(r"[.\-]", p.name)]) if (p / "script.md").exists() and (not pick or p.name.split("-")[0] in pick)]
    res = {str(j): make(j, a, a.lufs if a.lufs is not None else (-16 if course else -14)) for j in jobs}
    bad = {k: v for k, v in res.items() if v != "ok"}
    if course and a.upload: upload_sheet(Path(a.course), course)
    print(f"\n{len(res) - len(bad)} of {len(res)} done" + "".join(f"\n  {k}: {v}" for k, v in bad.items())); return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
