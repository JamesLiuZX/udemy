#!/usr/bin/env python3
"""One folder and one zip for a finished piece: everything that goes up with it, numbered in the order in which it is needed.

    python3 studio/tools/kit.py episodes/one-monday articles/eight-hidden-mistakes     -> build/kits/<name>/ and build/kits/<name>.zip
    python3 studio/tools/kit.py --all                                                  every film, clip, trailer and article that exists
    python3 studio/tools/kit.py --all --list                                           only say what each of them still waits for

A film, clip or trailer:  0 Read me first · 1 the video · 2 captions · 3 thumbnails · 4 texts to paste · 5 files for viewers
An article:               0 Read me first · 1 the article, with copy buttons · its pictures

The first page says what is still missing: the gate's failures, the lines that only James can fill in, and what studio/release.yaml says
(a date, a clearance, a person's own voice). Until nothing is missing, the name starts with DRAFT. Nothing is sent anywhere.
"""
from __future__ import annotations

import argparse, json, re, shutil, subprocess, sys, zipfile
from datetime import date
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "build/kits"
RELEASE = yaml.safe_load((ROOT / "studio/release.yaml").read_text(encoding="utf-8"))
front = lambda f: yaml.safe_load(re.match(r"^---\s*\n(.*?)\n---", f.read_text(encoding="utf-8"), re.S).group(1))
name_ok = lambda t: re.sub(r'[\\/:*?"<>|]+', "", t).strip()
clock = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
day = lambda d: f"{d.day} {d:%B %Y}"


def gate(d: Path):
    """What the studio's own gate still objects to, in words for a person."""
    tool = ["studio/tools/article.py", d, "--check"] if d.parts[-2] == "articles" else ["studio/tools/qc.py", d]
    said = subprocess.run([sys.executable, *map(str, tool)], cwd=ROOT, capture_output=True, text=True).stdout
    fails = [re.sub(r"^\s*FAIL\s+\[[^\]]*\]\s*", "", line) for line in said.splitlines() if re.match(r"\s*FAIL", line)]
    if not re.search(r"\d+ fail", said):
        sys.exit(f"{d}: the gate gave no result:\n{said[-600:]}")
    return fails


def waits(d: Path, fails, texts):
    """What stands between this piece and its public: pairs of a few words for the list and the sentence for the first page."""
    r, out = RELEASE.get(d.relative_to(ROOT).as_posix()) or {}, []
    slots = sorted({*re.findall(r"\[INSTRUCTOR-INPUT: ([^\]]*)\]", " ".join([*fails, texts]))})
    if any("verified: false" in f for f in fails):
        out.append(("your signature", 'Your signature. Watch or read it, then tell Claude: "I stand behind it." Nobody else may set that mark.'))
    if slots:
        out.append((f"{len(slots)} line{'s' if len(slots) > 1 else ''} from you", "Lines that only you can fill in (studio/channel.yaml, or just say them to Claude):\n" + "\n".join(f"     . {s}" for s in slots)))
    if r.get("clearance"):
        out.append(("a clearance", "A written clearance. The reasons and the letter are in your private repository." + (f" Here: {r['why']}." if r.get("why") and not r.get("not_before") else "")))
    if r.get("own_voice"):
        out.append(("a person's voice", "A person's voice. This recording is a stand-in: read it yourself, or leave the piece where it is."))
    if r.get("not_before") and date.today() < r["not_before"]:
        out.append((f"{day(r['not_before'])}", f"The date. Not before {day(r['not_before'])}: {r.get('why', '')}."))
    rest = [f for f in fails if "verified: false" not in f and "INSTRUCTOR-INPUT" not in f and "open slot" not in f]
    out += [("a repair", f"To repair: {f}") for f in rest]
    return out


def put(folder, n, label, src):
    """A link, so that a film does not lie on the disk twice."""
    if src.exists():
        (folder / f"{n} {name_ok(label)}{src.suffix}").symlink_to(src.resolve())
        return True


def film(d: Path, folder: Path):
    meta, b = front(d / "script.md"), d / "build"
    video = b / f"{d.name}.mp4"
    if not video.exists():
        return None
    subprocess.run([sys.executable, "studio/tools/publish.py", str(d)], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    texts = (b / "upload.md").read_text(encoding="utf-8")
    long = json.loads((b / "timing.json").read_text())["duration"]
    tall, kind = meta.get("format") == "9:16", "Clip" if meta.get("format") == "9:16" else "Trailer" if d.name.startswith("trailer") else "Film"
    put(folder, 1, meta["title"], video)
    put(folder, 2, "Captions, English", b / "captions.srt")
    thumbs = sorted((b / "thumbs").glob("thumb-*.jpg"))
    for i, t in enumerate(thumbs):
        put(folder, f"3{'abcdefgh'[i]}", f"Thumbnail {t.stem.replace('thumb-', '')}", t)
    (folder / "4 Texts to paste.txt").write_text(texts.replace("build/captions.srt", "file 2").replace("put all three from build/thumbs into", "put files 3a, 3b and 3c into"), encoding="utf-8")
    for i, z in enumerate(sorted((d / "files").glob("*.zip"))):
        put(folder, 5, f"For viewers, {z.stem}", z)
    steps = ["Upload file 1." + (" As a Short, and on X. Not on LinkedIn: there a picture does better than an upright video." if tall else ""), "Paste the title, the description and the pinned comment from file 4, and tick what it says."]
    if (d / "files").exists():
        steps.append("Put file 5 where people can download it, and write its address into the description.")
    steps += ["Add the captions (file 2)" + (" and the three thumbnails. YouTube can test them against each other." if thumbs else "."), "Watch it once on a phone before you make it public."]
    return dict(kind=kind, title=meta["title"], size=f"{clock(long)} minutes, {'upright, 1080 x 1920' if tall else '1920 x 1080'}", texts=texts, steps=steps)


def article(d: Path, folder: Path):
    meta = front(d / "article.md")
    page, before = d / "index.html", (d / "index.html").stat().st_mtime if (d / "index.html").exists() else 0
    subprocess.run([sys.executable, "studio/tools/article.py", str(d)], cwd=ROOT, stdout=subprocess.DEVNULL)       # its exit status is the gate's, not the page's
    if not page.exists() or page.stat().st_mtime == before:
        sys.exit(f"{d}: article.py did not write the page")
    (folder / "1 Open this in a browser.html").symlink_to(page.resolve())
    (folder / "pictures").symlink_to((d / "pictures").resolve())
    words = len(re.sub(r"[^\w\s']", " ", (d / "article.md").read_text(encoding="utf-8").split("\n---", 1)[1]).split())
    steps = ["Open file 1. Its buttons copy the article for X, the title, the teaser, each follow-up post and the LinkedIn version.",
             "Three hours before: the teaser. Then the article on a Tuesday or Wednesday, about 21:00 in Singapore.",
             "Where the page shows a picture, add the same one from the folder pictures: X does not take pictures from the clipboard.",
             "Two or three days later: the LinkedIn version with its upright picture, and the link in the first comment."]
    return dict(kind="Article", title=meta["title"], size=f"about {round(words, -2):,} words", texts=page.read_text(encoding="utf-8"), steps=steps)


def make(d: Path, only_list=False):
    rel = d.relative_to(ROOT).as_posix()
    work = OUT / ".work"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir(parents=True)
    x = (article if rel.startswith("articles/") else film)(d, work)
    if not x:
        shutil.rmtree(work)
        return print(f"  no video yet: {rel}")
    todo = waits(d, gate(d), x["texts"])
    label = name_ok(f"{'DRAFT ' if todo else ''}{x['kind']}, {d.name}")
    print(f"  {label}: " + ("ready" if not todo else ", ".join(short for short, _ in todo)))
    if only_list:
        return shutil.rmtree(work)
    page = [x["title"], f"{x['kind']}, {x['size']}. Made up on {day(date.today())}. Source: {rel}", "",
            *(["THIS IS A DRAFT. IT STILL WAITS FOR", *(f"{i}. {t}" for i, (_, t) in enumerate(todo, 1))] if todo else ["READY: signed, checked, nothing open."]), "",
            "ON THE DAY", *(f"{i}. {t}" for i, t in enumerate(x["steps"], 1)), "",
            "Nothing in here posts itself. A person presses the button."]
    (work / "0 Read me first.txt").write_text("\n".join(page) + "\n", encoding="utf-8")
    for old in OUT.glob(f"*{x['kind']}, {d.name}*"):
        shutil.rmtree(old) if old.is_dir() else old.unlink()
    folder = OUT / label
    work.rename(folder)
    with zipfile.ZipFile(OUT / f"{label}.zip", "w", zipfile.ZIP_STORED) as z:       # films and pictures are packed already
        for f in sorted(folder.iterdir()):
            for g in sorted(f.iterdir()) if f.is_dir() else [f]:
                z.write(g, f"{label}/{f.name}/{g.name}" if f.is_dir() else f"{label}/{f.name}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pieces", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    wrong = [k for k in RELEASE if not (ROOT / k).is_dir()]
    if wrong:
        sys.exit(f"studio/release.yaml names a folder that is not there: {', '.join(wrong)}")
    pieces = [Path(p).resolve() for p in a.pieces]
    if a.all:
        pieces = [f.parent for g in ("episodes/*/script.md", "articles/*/article.md") for f in sorted(ROOT.glob(g)) if f.parent.name not in ("_smoke", "looks", "agent-maths")]
    if not pieces:
        sys.exit(__doc__)
    OUT.mkdir(parents=True, exist_ok=True)
    for d in pieces:
        make(d, a.list)
    if not a.list:
        print(f"build/kits: {sum(z.stat().st_size for z in OUT.glob('*.zip')) / 1e6:.0f} MB in {len(list(OUT.glob('*.zip')))} zips")


if __name__ == "__main__":
    main()
