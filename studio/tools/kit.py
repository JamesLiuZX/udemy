#!/usr/bin/env python3
"""One folder and one zip for a finished piece: everything that goes up with it, numbered in the order in which it is needed.

    python3 studio/tools/kit.py episodes/one-monday articles/eight-hidden-mistakes     -> build/kits/<name>/ and build/kits/<name>.zip
    python3 studio/tools/kit.py --all                                                  every film, clip, trailer and article that exists
    python3 studio/tools/kit.py --all --list                                           only say what each of them still waits for
    python3 studio/tools/kit.py --season                                               every piece of the season, and one page with the day and the hour of each: one sitting loads all of it

A film, clip or trailer:  0 Open this first · 1 the video · 2 captions · 3 thumbnails · 4 texts to paste · 5 files for viewers
An article:               0 Open this first · 1 the article, with copy buttons · its pictures · a sheet to print, where there is one

Page 0 is for a browser: the steps for the day, and every text with a copy button. It also says what is still missing: the gate's failures, the lines that only James can fill in, and what studio/release.yaml says
(a date, a clearance, a person's own voice). Until nothing is missing, the name starts with DRAFT. Nothing is sent anywhere.
"""
from __future__ import annotations

import argparse, html, json, re, shutil, subprocess, sys, zipfile
from datetime import date, timedelta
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
        out.append((f"{len(slots)} line{'s' if len(slots) > 1 else ''} from you", "Lines that only you can fill in (studio/channel.yaml, or just say them to Claude):\n" + "\n".join(f"\u2022 {s}" for s in slots)))
    if r.get("clearance"):
        out.append(("a clearance", "A written clearance. The reasons and the letter are in your private repository." + (f" Here: {r['why']}." if r.get("why") and not r.get("not_before") else "")))
    if r.get("own_voice"):
        out.append(("a person's voice", "A person's voice. This recording is a stand-in: read it yourself, or leave the piece where it is."))
    if r.get("not_before") and date.today() < r["not_before"]:
        out.append((f"{day(r['not_before'])}", f"The date. Not before {day(r['not_before'])}: {r.get('why', '')}."))
    rest = [f for f in fails if "verified: false" not in f and "INSTRUCTOR-INPUT" not in f and "open slot" not in f]
    out += [("a repair", f"To repair: {f}") for f in rest]
    return out


def paste(texts):
    """The pieces of build/upload.md that somebody pastes: [(heading, text)], and the boxes to tick on YouTube."""
    part = lambda name: (re.search(rf"^## {name}[^\n]*\n(.*?)(?=^## |\Z)", texts, re.S | re.M) or [0, ""])[1]
    block = lambda name: (re.search(r"```\n(.*?)\n```", part(name), re.S) or [0, ""])[1]
    titles = [re.sub(r" \(\d+ characters\)$", "", x) for x in re.findall(r"^- (.+)$", part("Titles to test"), re.M)]
    out = [(f"Title {i}" if len(titles) > 1 else "Title", x) for i, x in enumerate(titles, 1)] + [("Description", block("Description")), ("Pinned comment", block("Pinned comment"))]
    return [x for x in out if x[1]], [x.replace("**", "") for x in re.findall(r"^- \[ \] (.+)$", part("On YouTube's upload page"), re.M)]


STYLE = """*{box-sizing:border-box}body{margin:0;background:#fff;color:#14181c;font:18px/1.5 "Public Sans",-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}main{max-width:820px;margin:0 auto;padding:34px 20px 90px}
h1{font-size:34px;line-height:1.15;letter-spacing:-.02em;margin:0 0 6px;text-wrap:balance}h2{font-size:22px;margin:40px 0 12px;border-top:3px solid #14181c;padding-top:16px}.sub{color:#536471;margin:0}ol{padding-left:26px;margin:0}li{margin:0 0 9px;white-space:pre-line}
.open{border:2px solid #b3261e;padding:16px 20px 10px;margin:26px 0 0}.open h2{border:0;margin:0 0 10px;padding:0;color:#b3261e}.ready{border-color:#1c7a4a}.ready h2{color:#1c7a4a}
.t{position:relative;margin:0 0 14px}.t b{display:block;font-size:15px;color:#536471;font-weight:600;margin:0 0 4px}.t pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.5 inherit;font-family:inherit;border:1px solid #cfd9de;padding:14px 100px 14px 16px;max-height:420px;overflow:auto}
button{position:absolute;right:10px;top:36px;font:600 14px/1 inherit;font-family:inherit;padding:10px 14px;border:1px solid #9fb0ba;background:#fff;color:#14181c;border-radius:4px;cursor:pointer}button:hover{background:#eef2f4}button:focus-visible{outline:3px solid #1257a8;outline-offset:2px}
mark{background:#ffe08a;color:inherit}label{display:block;margin:0 0 8px}input{width:18px;height:18px;margin:0 10px 0 0;vertical-align:-3px}.p{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.p figure{margin:0}.p img{width:100%;display:block;border:1px solid #cfd9de}.p figcaption{font-size:15px;color:#536471;margin-top:4px}a{color:#1257a8}"""
SCRIPT = """document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const t=b.parentNode.querySelector('pre').textContent;try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}const o=b.textContent;b.textContent='Copied';setTimeout(()=>b.textContent=o,1400)})"""


def first_page(x, todo, folder):
    e, rel = html.escape, x["rel"]
    slot = lambda s: re.sub(r"\[INSTRUCTOR-INPUT[^\]]*\]", lambda m: f"<mark>{m[0]}</mark>", e(s))
    texts, ticks = paste(x["texts"]) if x["kind"] != "Article" else ([], [])
    thumbs = sorted(f.name for f in folder.iterdir() if f.suffix == ".jpg")
    return "".join([
        f'<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(x["title"])}</title><style>{STYLE}</style><main>',
        f'<h1>{e(x["title"])}</h1><p class="sub">{e(x["kind"])}, {e(x["size"])}. Put together on {day(date.today())} from {e(rel)}</p>',
        f'<section class="open"><h2>A draft. It still waits for</h2><ol>{"".join(f"<li>{e(t)}</li>" for _, t in todo)}</ol></section>' if todo else '<section class="open ready"><h2>Ready</h2><p>Signed, checked, nothing open.</p></section>',
        f'<h2>On the day</h2><ol>{"".join(f"<li>{e(t)}</li>" for t in x["steps"])}</ol><p>Nothing in here posts itself. A person presses the button.</p>',
        '<p><a href="1%20Open%20this%20in%20a%20browser.html">Open the article with its copy buttons</a></p>' if x["kind"] == "Article" else "",
        f'<h2>To paste</h2>{"".join(f"<div class=t><b>{e(h)}, {len(v)} characters</b><button>Copy</button><pre>{slot(v)}</pre></div>" for h, v in texts)}' if texts else "",
        f'<h2>To tick on YouTube</h2>{"".join(f"<label><input type=checkbox>{e(t)}</label>" for t in ticks)}' if ticks else "",
        f'<h2>Thumbnails</h2><div class="p">{"".join(f"<figure><img src={chr(34)}{e(n)}{chr(34)} alt={chr(34)}{chr(34)}><figcaption>{e(n)}</figcaption></figure>" for n in thumbs)}</div>' if thumbs else "",
        f"</main><script>{SCRIPT}</script></html>"])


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
    texts = (b / "upload.md").read_text(encoding="utf-8").replace("build/captions.srt", "file 2").replace("put all three from build/thumbs into", "put files 3a, 3b and 3c into")
    long = json.loads((b / "timing.json").read_text())["duration"]
    tall, kind = meta.get("format") == "9:16", "Clip" if meta.get("format") == "9:16" else "Trailer" if d.name.startswith("trailer") else "Film"
    put(folder, 1, meta["title"], video)
    put(folder, 2, "Captions, English", b / "captions.srt")
    thumbs = sorted((b / "thumbs").glob("thumb-*.jpg"))
    for i, t in enumerate(thumbs):
        put(folder, f"3{'abcdefgh'[i]}", f"Thumbnail {t.stem.replace('thumb-', '')}", t)
    (folder / "4 Texts to paste.txt").write_text(texts, encoding="utf-8")
    for i, z in enumerate(sorted((d / "files").glob("*.zip"))):
        put(folder, 5, f"For viewers, {z.stem}", z)
    steps = ["Upload file 1." + (" As a Short. On X the title is the post, with the clip under it. Not on LinkedIn: there a picture does better than an upright video." if tall else ""), "Paste the title, the description and the pinned comment (all below, with copy buttons; file 4 has the same texts), and tick what the list says."]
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
    if meta.get("sheet"):                                      # under its own name, because the page links to it
        (folder / meta["sheet"]).symlink_to((d / meta["sheet"]).resolve())
        steps.append(f"{meta['sheet']} is a sheet to print. Send it to whoever asks, or post it on LinkedIn as a document on another day.")
    return dict(kind="Article", title=meta["title"], size=f"about {round(words, -2):,} words", texts=page.read_text(encoding="utf-8"), steps=steps)


def make(d: Path, only_list=False):
    rel = d.relative_to(ROOT).as_posix()
    work = OUT / ".work"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir(parents=True)
    x = (article if rel.startswith("articles/") else film)(d, work)
    if not x:
        shutil.rmtree(work)
        print(f"  no video yet: {rel}")
        return None
    todo = waits(d, gate(d), x["texts"])
    label = name_ok(f"{'DRAFT ' if todo else ''}{x['kind']}, {d.name}")
    print(f"  {label}: " + ("ready" if not todo else ", ".join(short for short, _ in todo)))
    if only_list:
        shutil.rmtree(work)
        return label, todo
    (work / "0 Open this first.html").write_text(first_page({**x, "rel": rel}, todo, work), encoding="utf-8")
    for old in OUT.glob(f"*{x['kind']}, {d.name}*"):
        shutil.rmtree(old) if old.is_dir() else old.unlink()
    folder = OUT / label
    work.rename(folder)
    with zipfile.ZipFile(OUT / f"{label}.zip", "w", zipfile.ZIP_STORED) as z:       # films and pictures are packed already
        for f in sorted(folder.iterdir()):
            for g in sorted(f.iterdir()) if f.is_dir() else [f]:
                z.write(g, f"{label}/{f.name}/{g.name}" if f.is_dir() else f"{label}/{f.name}")
    return label, todo


DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
HOW = [("The films and clips, on YouTube", "Create, Upload videos, choose file 1. On the last page choose Schedule: the day, the hour, and Singapore as the time zone. Until then nobody but you can see the video.",
        "https://support.google.com/youtube/answer/1270709"),
       ("If YouTube stops you", "There is a limit for uploads in one day, and YouTube doesn't say how high it is. Go on the next day: nothing is lost.", "https://support.google.com/youtube/answer/9890437"),
       ("The articles, on LinkedIn", "Paste the LinkedIn version, add the upright picture, and press the small clock at the bottom. It takes any time from ten minutes to three months ahead.", "https://www.linkedin.com/help/linkedin/answer/a1347212"),
       ("The articles, on X", "X has no date for a long article. This one stays a job for the day itself, about three minutes.", "https://help.x.com/en/using-x/articles")]


def season(only_list=False):
    """The pieces of the season in the order in which they go out: [(day, hour, folder, what it is)], and one page for one sitting."""
    S = yaml.safe_load((ROOT / "studio/season/season.yaml").read_text(encoding="utf-8"))
    when = lambda monday, text: (monday + timedelta(days=DAYS.index(text.split()[0])), text.split()[1])
    rows, first = [], S["weeks"][0]["from"]
    rows.append((first, "as soon as the channel is open", f"episodes/{S['opening']['film']}", "The channel's trailer"))
    for w in S["weeks"]:
        rows.append((*when(w["from"], S["days"]["film"]), f"episodes/{w['film']}", "The film of the week"))
        if w.get("article"):
            rows.append((*when(w["from"], S["days"]["article"]), f"articles/{w['article']}", "The article"))
        rows += [(*when(w["from"], t), f"episodes/short-{c}", "A clip") for c, t in zip(w.get("clips") or [], S["days"]["clips"])]
    e, out, week = html.escape, [], None
    for d, hour, folder, what in rows:
        p = ROOT / folder
        there = (p / ("article.md" if folder.startswith("articles/") else "script.md")).exists()
        x = make(p, only_list) if there else None
        title = front(p / ("article.md" if folder.startswith("articles/") else "script.md"))["title"] if there else p.name
        if d.isocalendar()[1] != week:
            week = d.isocalendar()[1]
            out.append(f"<h2>Week of {day(d - timedelta(days=d.weekday()))}</h2>")
        state = "still being made" if not x else "ready" if not x[1] else "waits for " + ", ".join(short for short, _ in x[1])
        link = f'<a href="../{e(x[0]).replace(" ", "%20")}/0%20Open%20this%20first.html">{e(title)}</a>' if x else e(title)
        out.append(f'<label><input type="checkbox"{"" if x and not x[1] else " disabled"}><b>{f"{d:%A}, {day(d)}, {hour}" if ":" in hour else hour.capitalize()}</b>. {e(what)}: {link}<br><span class="sub">{e(state)}</span></label>')
    if only_list:
        return
    how = "".join(f'<li><b>{e(h)}.</b> {e(t)} <a href="{u}">The page that says so</a></li>' for h, t, u in HOW)
    folder = OUT / "Season one"
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    (folder / "0 Open this first.html").write_text(
        f'<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Season one, in one sitting</title><style>{STYLE}label{{padding:10px 0;border-bottom:1px solid #cfd9de}}</style><main>'
        f'<h1>Season one, in one sitting</h1><p class="sub">Every hour is an hour in Singapore. Put together on {day(date.today())}. A line without a box to tick still waits for something.</p>'
        f'<section class="open ready"><h2>How one sitting is enough</h2><ol>{how}</ol></section>{"".join(out)}</main></html>', encoding="utf-8")
    print("  Season one: the list for one sitting")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pieces", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--season", action="store_true")
    a = ap.parse_args()
    if a.season:
        OUT.mkdir(parents=True, exist_ok=True)
        return season(a.list)
    wrong = [k for k in RELEASE if not (ROOT / k).is_dir()]
    if wrong:
        print(f"  studio/release.yaml names a folder that is not there (yet): {', '.join(wrong)}")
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
