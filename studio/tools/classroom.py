#!/usr/bin/env python3
"""A course as a learner meets it: one private page with every lecture, quiz, exercise and download, in their order.

    python3 studio/tools/classroom.py courses/claude-at-work --first     # the first edition -> build/classroom/claude-at-work/
    python3 studio/tools/classroom.py courses/claude-at-work --first --data      # only the texts and the list, no new videos (seconds)
    python3 studio/tools/classroom.py courses/claude-at-work --first --sent      # after the page has gone out: remember what it holds

The page (studio/classroom/index.html) is a player with the list of the course beside it. James uses it to take his own course
before anybody else does: he watches or reads, ticks what he stands behind, writes down what has to change, and one button
copies all of that for the next session. A tick is his mark on a page, not the signature: `verified: true` in a script is
set only when he says so himself.

Videos are made small, in two passes, so that a whole edition stays under what one page may hold (256 MiB). Papers and sheets
become pictures, because such a page may hold no PDF. build/classroom/<slug>/calls.json divides the files into calls.
"""
import argparse, hashlib, importlib.util, json, re, shutil, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
ROOM = 224e6                    # bytes for all videos of an edition; the rest of the page needs about ten million more
_spec = importlib.util.spec_from_file_location("gallery", ROOT / "studio/tools/gallery.py")
g = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(g)     # its helpers know how to make pictures and the pages with every spoken word


def video(src, dst, rate):
    """720p in two passes at a fixed rate: a white board with little on it needs very little, and quiet moments pay for the busy ones."""
    if g.fresh(src, dst):
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp, log = dst.with_suffix(".part.mp4"), str(dst.with_suffix(".pass"))
    head = ["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", "scale=-2:720:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-tune", "animation",
            "-b:v", int(rate), "-maxrate", int(rate * 6), "-bufsize", int(rate * 24), "-pix_fmt", "yuv420p", "-passlogfile", log]
    g.run(*head, "-pass", 1, "-an", "-f", "null", "/dev/null")
    g.run(*head, "-pass", 2, "-ac", "1", "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", tmp)
    for q in dst.parent.glob(dst.stem + ".pass*"):
        q.unlink()
    tmp.replace(dst)


def pages(src, name):
    """A PDF or a sheet as pictures, one for each page."""
    stamp, have = g.OUT / "img" / f"{name}.stamp", sorted((g.OUT / "img").glob(f"{name}-p*.webp"))
    if not (have and g.fresh(src, stamp)):
        work = ROOT / "build/classroom-work" / name
        shutil.rmtree(work, ignore_errors=True)
        work.mkdir(parents=True)
        pdf = src
        if src.suffix != ".pdf":
            g.run("soffice", "--headless", f"-env:UserInstallation=file://{work}/lo", "--convert-to", "pdf", "--outdir", work, src)
            pdf = work / (src.stem + ".pdf")
        g.run("pdftoppm", "-png", "-r", "120", pdf, work / "s")
        (g.OUT / "img").mkdir(parents=True, exist_ok=True)
        for p in have:
            p.unlink()
        for i, p in enumerate(sorted(work.glob("s*.png")), 1):
            g.run("convert", p, "-resize", "1000x>", "-quality", "84", g.OUT / "img" / f"{name}-p{i}.webp")
        stamp.write_text("made")
        shutil.rmtree(work, ignore_errors=True)
        have = sorted((g.OUT / "img").glob(f"{name}-p*.webp"))
    return [g.keep(p) for p in have]


def paper(shelf, name):
    """One download: a text that can be copied, a paper as pictures, or a folder that opens."""
    src = shelf / name if (shelf / name).exists() else next(iter(sorted(shelf.glob(f"*/{name}"))), None)
    if src is None:
        g.missing.append(f"download {name}")
        return None
    if src.suffix == ".zip":
        inside = shelf / src.stem
        return {"name": name, "folder": [paper(shelf, p.name) for p in sorted(inside.iterdir(), key=lambda p: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", p.name)]) if p.is_file()]} if inside.is_dir() else None
    if src.suffix in (".pdf", ".xlsx", ".pptx"):
        return {"name": name, "pages": pages(src, src.stem)}
    dst = g.OUT / "files" / (src.name if src.suffix == ".txt" else src.name + ".txt")       # a table is shown as text too, ready to paste
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists() or dst.read_bytes() != src.read_bytes():
        shutil.copyfile(src, dst)
    return {"name": name, "text": g.keep(dst)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("course"), ap.add_argument("--first", action="store_true"), ap.add_argument("--data", action="store_true"), ap.add_argument("--sent", action="store_true")
    a = ap.parse_args()
    d = Path(a.course).resolve()
    c, pr = yaml.safe_load((d / "course.yaml").read_text(encoding="utf-8")), yaml.safe_load((d / "practice.yaml").read_text(encoding="utf-8"))
    g.OUT = ROOT / "build/classroom" / c["slug"]
    if a.sent:
        (g.OUT / "sent.json").write_text(json.dumps(json.loads((g.OUT / "calls.json").read_text())["digest"], indent=1))
        return print("marked as sent")
    first = (c.get("first_edition") or {}) if a.first else {}
    if a.first and not first:
        sys.exit("course.yaml has no first_edition")
    want = list(map(str, first["lectures"])) if first else [str(l["id"]) for s in c["sections"] for l in s["lectures"]]
    folders = {x.name.split("-")[0]: x for x in (d / "lectures").iterdir() if (x / "script.md").exists()}

    # the sections of this edition, and the number that each lecture has in it (the same rule as in studio/tools/udemy.py)
    parts = [(s, rows) for s in c["sections"] if (rows := [l for l in s["lectures"] if str(l["id"]) in want])]
    if first and len(parts) > 1 and [l["title"] for l in parts[-1][1]] == ["Bonus Lecture"]:
        parts[-2][1].extend(parts.pop()[1])
    number = {str(l["id"]): f"{n}.{k}" for n, (_, rows) in enumerate(parts, 1) for k, l in enumerate(rows, 1)}
    told = lambda x: {k: told(v) for k, v in x.items()} if isinstance(x, dict) else [told(v) for v in x] if isinstance(x, list) else re.sub(r"\{(\d+\.\d+)\}", lambda m: number.get(m.group(1), m.group(1)), x) if isinstance(x, str) else x
    time = lambda i: json.loads(p.read_text())["duration"] if i in folders and (p := folders[i] / "build/timing.json").exists() else 0
    whole = sum(time(i) for i in number)
    rate = min(500e3, ROOM * 8 / max(whole, 1) - 52e3)
    shelf, titles, sections = d / "artifacts", {str(k): v for k, v in (first.get("lecture_titles") or {}).items()}, []
    for n, (sec, rows) in enumerate(parts, 1):
        items = []
        for l in rows:
            i = str(l["id"])
            row = {"kind": "lecture", "id": i, "no": number[i], "title": titles.get(i, l["title"]), "about": re.sub(r"\s*Files?: .*$", "", told(pr.get("about", {}).get(i, "")).strip(), flags=re.S), "seconds": round(time(i), 1)}
            if i in folders:
                key, master = "l-" + i.replace(".", "-"), folders[i] / "build" / f"{folders[i].name}.mp4"
                row["words"] = g.words(f"{(folders[i] / 'script.md').relative_to(ROOT)}", key)
                row["files"] = [f for x in g.front((folders[i] / "script.md").relative_to(ROOT)).get("downloads") or [] if (f := paper(shelf, x))]
                small = g.OUT / "media" / f"{key}.mp4"
                if master.exists() and g.probe(master) > 0:
                    if not a.data:
                        print(f"  {i} ...", flush=True)
                        video(master, small, rate)
                    if small.exists():
                        row["video"], row["poster"] = g.keep(small), g.poster(str(master.relative_to(ROOT)), key, l.get("poster", 6))
            items.append(row)
        act = told((pr.get("sections") or {}).get(sec["id"]) or {})
        if act.get("quiz"):
            items.append({"kind": "quiz", "id": f"quiz-{sec['id']}", "title": act["quiz"]["title"], "questions": [{**q, "lecture": number.get(str(q.get("lecture")), "")} for q in act["quiz"]["questions"]]})
        if act.get("assignment"):
            t = act["assignment"]
            items.append({"kind": "task", "id": f"task-{sec['id']}", **{k: t[k] for k in ("title", "minutes", "task", "questions", "solution", "stretch") if t.get(k)}, "files": [f for x in t.get("files") or [] if (f := paper(shelf, x))]})
        if items and items[-1]["kind"] != "lecture" and any(x["title"] == "Bonus Lecture" for x in items):      # the bonus lecture is always the last thing in a course
            items.sort(key=lambda x: x["title"] == "Bonus Lecture")
        sections.append({"no": n, "title": (first.get("section_titles") or {}).get(sec["id"], sec["title"]), "goal": (first.get("section_goals") or {}).get(sec["id"], sec.get("goal", "")), "items": items})
    data = {"slug": c["slug"], "title": first.get("title", c["title"]), "subtitle": first.get("subtitle", c.get("subtitle", "")), "minutes": round(whole / 60), "welcome": told(pr.get("welcome", "")), "goodbye": told(pr.get("goodbye", "")), "sections": sections}
    g.OUT.mkdir(parents=True, exist_ok=True)
    (g.OUT / "course.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    page = (ROOT / "studio/classroom/index.html").read_text(encoding="utf-8")
    (g.OUT / "index.html").write_text(page, encoding="utf-8")

    every = [f.relative_to(g.OUT).as_posix() for f in sorted(g.OUT.rglob("*")) if f.is_file() and f.name not in ("calls.json", "sent.json") and f.suffix != ".stamp" and ".part" not in f.name and ".pass" not in f.name]
    sent = json.loads((g.OUT / "sent.json").read_text()) if (g.OUT / "sent.json").exists() else {}
    digest, calls, now, size = {f: hashlib.sha256((g.OUT / f).read_bytes()).hexdigest() for f in every}, [], [], 0
    for f in sorted((f for f in every if sent.get(f) != digest[f]), key=lambda f: (f not in ("index.html", "course.json"), (g.OUT / f).stat().st_size)):
        n = (g.OUT / f).stat().st_size
        if now and (size + n > 60e6 or len(now) >= 240):
            calls, now, size = calls + [now], [], 0
        now.append(f)
        size += n
    calls += [now] if now else []
    (g.OUT / "calls.json").write_text(json.dumps({"calls": calls, "digest": digest, "gone": [f for f in sent if f not in digest]}, indent=1))
    seen = sum(bool(x.get("video")) for s in sections for x in s["items"])
    total = sum((g.OUT / f).stat().st_size for f in every)
    print(f"{g.OUT.relative_to(ROOT)}: {seen} of {len(number)} lectures with pictures, {whole / 60:.0f} minutes in all, {rate / 1e3:.0f} kbit/s; {len(every)} files, {total / 1e6:.0f} of 268 MB. To send: {sum(map(len, calls))} files in {len(calls)} calls.")
    for m in g.missing:
        print("  not there yet:", m)


if __name__ == "__main__":
    main()
