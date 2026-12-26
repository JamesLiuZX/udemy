#!/usr/bin/env python3
"""Everything that Udemy's course editor asks for, on one page, in the order in which it asks.

    python3 studio/tools/udemy.py courses/claude-at-work            the whole course
    python3 studio/tools/udemy.py courses/claude-at-work --first    the first edition (first_edition in course.yaml)

Writes build/udemy/<slug>/index.html (a copy button beside every field, boxes to tick, and what is still missing) and
build/udemy/<slug>/upload/ (every video, its captions and its downloads, named in the order of the course).
The files are links, so they take no extra room. Nothing is sent anywhere: James uploads, and James presses the button.

Texts: course.yaml (page, sections), practice.yaml (one line about each lecture, quizzes, assignments, the two messages).
The limits, with their sources: docs/research-2026-12/08-udemy-market.md, section 2.3.

Udemy numbers nothing for the viewer, and an edition may leave sections out, so every title carries its own number
(section.lecture, counted in this edition). In practice.yaml, write {7.2} for a lecture and it gets the number of the edition.
"""
from __future__ import annotations

import argparse, html, json, os, re, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "studio/tools")); from publish import CHANNEL      # studio/channel.yaml, with the addresses of our own website once it has one
AI = "This course contains the use of artificial intelligence."
SLOT = re.compile(r"\[(?:INSTRUCTOR-INPUT|SCREENSHOT-NEEDED)[^\]]*\]")
esc = html.escape
front = lambda d: yaml.safe_load(re.match(r"^---\s*\n(.*?)\n---", (d / "script.md").read_text(encoding="utf-8"), re.S).group(1))
clock = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
plain = lambda t: re.sub(r"[\\/:*?\"<>|]+", "", t).strip()


def rich(text):
    """The little markdown of course.yaml (paragraphs, **bold**, lists) as the HTML that Udemy's editor takes from the clipboard."""
    inline = lambda t: re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", esc(t, quote=False)); out = []
    for block in re.split(r"\n\s*\n", text.strip()):
        rows = block.splitlines()
        if all(r.lstrip().startswith("- ") for r in rows): out.append("<ul>" + "".join(f"<li>{inline(r.lstrip()[2:])}</li>" for r in rows) + "</ul>")
        else: out.append(f"<p>{inline(' '.join(r.strip() for r in rows))}</p>")
    return "".join(out)


class Page:
    def __init__(self): self.n, self.missing, self.key = 0, [], 0

    def need(self, what): self.missing.append(what); return f'<p class="miss">{esc(what)}</p>'

    def field(self, name, body, count=None, most=None, tick=True):
        """One thing to paste. body is HTML; what is copied is what is seen."""
        self.n += 1; i = f"f{self.n}"; open_ = SLOT.findall(re.sub(r"<[^>]+>", "", body))
        if open_: self.missing.append(f"{name}: an open slot that only James can fill")
        if most and count and count > most: self.missing.append(f"{name}: {count} characters, and Udemy takes {most}")
        size = f'<small>{count} of {most}</small>' if most else f"<small>{count} characters</small>" if count else ""
        body = SLOT.sub(lambda m: f'<mark>{m.group(0)}</mark>', body)
        return f'<div class="field"><header><label><input type="checkbox" data-k="{i}"{"" if tick else " hidden"}> {esc(name)}</label>{size}<button data-c="{i}">Copy</button></header><div class="val" id="{i}">{body}</div></div>'


NUMBER = {}


def quiz(p, sec, q):
    out = [f'<details class="act"><summary><b>Quiz:</b> {esc(q.get("title", "Check yourself"))} <small>{len(q["questions"])} questions</small></summary>']
    for k, x in enumerate(q["questions"], 1):
        rows = "".join(f'<tr class="{"yes" if o.get("right") else ""}"><td>{"right" if o.get("right") else ""}</td><td>{esc(o["a"])}</td><td>{esc(o["why"])}</td></tr>' for o in x["options"])
        out.append(p.field(f"Question {k}", f"<p>{esc(x['q'])}</p>", len(x["q"]), 600) + f"<table><tr><th></th><th>Answer</th><th>Explanation</th></tr>{rows}</table>" + (f'<p class="hint">Related lecture: {esc(NUMBER.get(str(x["lecture"]), str(x["lecture"])))}</p>' if x.get("lecture") else ""))
    return "".join(out) + "</details>"


def assignment(p, sec, a):
    f = lambda k, name: p.field(name, rich(str(a[k])), len(str(a[k]))) if a.get(k) else ""
    asks = "".join(p.field(f"Question {i}", f"<p>{esc(q)}</p>", len(q)) for i, q in enumerate(a.get("questions", []), 1))
    return (f'<details class="act"><summary><b>Assignment:</b> {esc(a["title"])} <small>{a.get("minutes", "?")} minutes</small></summary>' + p.field("Title", esc(a["title"]), len(a["title"])) + f("task", "Instructions") + asks
            + f("solution", "Your own solution (learners see it after they hand in)") + f("stretch", "A harder one, for the end of the instructions") + (f'<p class="hint">Files: {esc(", ".join(a["files"]))}</p>' if a.get("files") else "") + "</details>")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("course"); ap.add_argument("--first", action="store_true"); a = ap.parse_args()
    d = Path(a.course).resolve(); c = yaml.safe_load((d / "course.yaml").read_text(encoding="utf-8")); first = c.get("first_edition") or {}
    if a.first and not first: sys.exit("course.yaml has no first_edition")
    if a.first: c = {**c, **{k: v for k, v in first.items() if k in ("title", "subtitle", "description", "outcomes")}}
    pr = yaml.safe_load((d / "practice.yaml").read_text(encoding="utf-8")) if (d / "practice.yaml").exists() else {}
    out = ROOT / "build/udemy" / (c["slug"] + ("-first" if a.first else "")); up = out / "upload"; up.mkdir(parents=True, exist_ok=True); p = Page()
    for old in up.rglob("*"):
        if old.is_file(): old.unlink()

    def link(src, name):
        """A second name for the same file: no copy, no room. Falls back to a copy on another disk."""
        to = up / name; to.parent.mkdir(exist_ok=True)
        try: os.link(src, to)
        except OSError: to.write_bytes(src.read_bytes())
        return to.relative_to(out).as_posix()

    folders = {x.name.split("-")[0]: x for x in (d / "lectures").iterdir() if x.is_dir()}; names, goals = (first.get("section_titles", {}), first.get("section_goals", {})) if a.first else ({}, {})
    want = set(map(str, first["lectures"])) if a.first else None; free = set(map(str, c.get("free_preview_lectures", []))); preview = total = unsigned = signed = shot = 0; shelf = d / "artifacts"; sections = []
    for sec in c["sections"]:
        rows = [l for l in sec["lectures"] if want is None or str(l["id"]) in want]
        if rows: sections.append((sec, rows))
    if a.first and len(sections) > 1 and [l["title"] for l in sections[-1][1]] == ["Bonus Lecture"]: sections[-2][1].extend(sections.pop()[1])     # it closes the last section
    number = {str(l["id"]): f"{n}.{k}" for n, (_, rows) in enumerate(sections, 1) for k, l in enumerate(rows, 1)}; own = {str(k): v for k, v in (first.get("lecture_titles") or {}).items()} if a.first else {}

    def told(x):
        """The same text with this edition's lecture numbers in it."""
        if isinstance(x, dict): return {k: told(v) for k, v in x.items()}
        if isinstance(x, list): return [told(v) for v in x]
        def num(m):
            if m.group(1) not in number: p.missing.append(f"practice.yaml speaks of lecture {m.group(1)}, which is not in this edition")
            return number.get(m.group(1), m.group(1))
        return re.sub(r"\{(\d+\.\d+)\}", num, x) if isinstance(x, str) else x
    NUMBER.update(number); pr = {k: told(v) if k not in ("about", "sections") else v for k, v in pr.items()}; run = 0
    body = []
    for n, (sec, rows) in enumerate(sections, 1):
        title = names.get(sec["id"], sec["title"]); part = [f'<section class="sec"><h3>Section {n}</h3>', p.field("Section title", esc(title), len(title), 80), p.field("What will students be able to do at the end of this section?", esc(goal := str(goals.get(sec["id"], sec.get("goal", "")))), len(goal), 200)]
        for l in rows:
            lid = str(l["id"]); x = folders.get(lid); m = front(x) if x and (x / "script.md").exists() else {}; total += 1; run += 1; say = own.get(lid, l["title"]); say = say if say == "Bonus Lecture" else f"{number[lid]} {say}"; name = f"{run:02d} {plain(say)}"; bits = []
            if not m: part.append(f'<div class="lec"><h4>{esc(say)}</h4>' + p.need(f"{lid}: not written yet") + "</div>"); continue
            t = json.loads((x / "build/timing.json").read_text()) if (x / "build/timing.json").exists() else {}; film = x / "build" / f"{x.name}.mp4"; cap = x / "build/captions.srt"
            if m.get("verified"): signed += 1
            else: unsigned += 1
            bits.append(p.field("Lecture title", esc(say), len(say), 80))
            if film.exists(): shot += 1; bits.append(f'<p class="file">Video: <code>{esc(link(film, name + ".mp4"))}</code> {clock(t.get("duration", 0))}</p>')
            else: bits.append(p.need(f"{lid}: no finished video yet"))
            if cap.exists() and film.exists(): bits.append(f'<p class="file">Captions, English: <code>{esc(link(cap, name + ".srt"))}</code></p>')
            about = told((pr.get("about") or {}).get(lid))
            bits.append(p.field("Description", rich(about), len(about)) if about else p.need(f"{lid}: no description in practice.yaml"))
            files = [f for f in m.get("downloads") or [] if (shelf / f).exists() or list(shelf.glob(f"*/{f}"))]; gone = sorted(set(m.get("downloads") or []) - set(files))
            for f in files: link(shelf / f if (shelf / f).exists() else next(shelf.glob(f"*/{f}")), "downloads/" + f)
            if files: bits.append(f'<p class="file">Resources: {", ".join(f"<code>{esc(f)}</code>" for f in files)}</p>')
            for f in gone: bits.append(p.need(f"{lid}: the download {f} does not exist"))
            for key, what in (m.get("links") or {}).items():                                      # an address, not a file: Udemy calls it an external resource. The address itself stands in studio/channel.yaml
                bits.append(p.field("External resource, title", esc(what), len(what), 80)); bits.append(p.field("External resource, address", esc(str(CHANNEL.get(key) or f"[INSTRUCTOR-INPUT: {key} in studio/channel.yaml]"))))
            if lid in free: preview += t.get("duration", 0); bits.append('<p class="free"><label><input type="checkbox" data-k="free' + lid + '"> Free preview: on</label></p>')
            part.append(f'<div class="lec"><h4>{esc(say)}' + (f' <small>(our folder {esc(lid)})</small>' if number[lid] != lid else "") + f'</h4>{"".join(bits)}</div>')
        act = told((pr.get("sections") or {}).get(sec["id"]) or {})
        part += [quiz(p, sec, act["quiz"])] if act.get("quiz") else []; part += [assignment(p, sec, act["assignment"])] if act.get("assignment") else []
        if not act: part.append(p.need(f"Section {n} ({title}): no practice activity yet. Udemy's standard is one in every section"))
        body.append("".join(part) + "</section>")

    desc = str(c["description"]).strip(); words = len(re.sub(r"[*\-]", " ", desc).split())
    if not desc.startswith(AI): p.need("The description does not start with the sentence about AI")
    promo = d / "promo/build/promo.mp4"; image = d / "promo/thumbs" / str(c.get("course_image", "image.png")); image = image if image.exists() else None
    files = [f'<p class="file">Promo video: <code>{esc(link(promo, "promo.mp4"))}</code></p>' if promo.exists() else p.need("no promo video yet"),
             f'<p class="file">Course image, no words on it, at least 750 by 422: <code>{esc(link(image, "course-image.png"))}</code></p>' if image else p.need("no course image yet (promo/thumbs/*.png)")]
    listed = lambda name, rows, most: "".join(p.field(f"{name} {i}", esc(str(r)), len(str(r)), most) for i, r in enumerate(rows, 1))
    messages = [p.field(name, rich(str(pr[k])), len(str(pr[k])), 1000) if pr.get(k) else p.need(f"{name}: not in practice.yaml yet") for k, name in (("welcome", "Welcome message"), ("goodbye", "Congratulations message"))]
    head = f'{total} lectures, {shot} with a finished video, {signed} signed off, {clock(preview)} minutes free to watch, {words} words of description'
    if unsigned: p.missing.insert(0, f"{unsigned} lectures wait for James's signature (verified: true in the script)")
    menu = [("Intended learners", listed("Learning objective", c.get("outcomes", []), 160) + listed("Requirement", c.get("prerequisites", []), 200) + listed("Who this course is for", c.get("audience", []), 200)),
            ("Curriculum", "".join(body)),
            ("Course landing page", p.field("Course title", esc(c["title"]), len(c["title"]), 60) + p.field("Course subtitle", esc(c["subtitle"]), len(c["subtitle"]), 120) + p.field("Course description", rich(desc), len(desc))
             + '<p class="hint">Language: English (UK). Level: Beginner. What is primarily taught: ' + esc(str((c.get("primary_keywords") or [""])[0])) + ". The category is a choice of yours: look where three courses like this one stand, and take the same.</p>" + "".join(files)),
            ("Pricing", f'<p class="hint">Our proposal: {c.get("pricing", {}).get("launch", "")} US dollars at the start. Why: the research file, section 3.2.</p>'),
            ("Course messages", "".join(messages)),
            ("Before you press Submit", "<ul class='todo'>" + "".join(f'<li><label><input type="checkbox" data-k="s{i}"> {esc(t)}</label></li>' for i, t in enumerate((
                "Udemy's free Test Video said yes to a two-minute sample with this voice", "I have watched the free lectures on a phone, once, with captions, to the end", "I have listened on headphones to at least three lectures from different sections",
                "Every open slot is filled, and every sentence about me is true", "The price in the Setup lecture is still the price on claude.com/pricing", "If the bonus lecture advertises anything, the description says: This course contains a promotion.",
                "Two weeks lie between today and the day on which I want to announce it"))) + "</ul>")]
    nav = "".join(f'<a href="#m{i}">{esc(t)}</a>' for i, (t, _) in enumerate(menu)); main_ = "".join(f'<section id="m{i}"><h2>{esc(t)}</h2>{h}</section>' for i, (t, h) in enumerate(menu))
    todo = f'<details class="stop" {"open" if len(p.missing) < 13 else ""}><summary>{len(p.missing)} things are still missing</summary><ul>{"".join(f"<li>{esc(m)}</li>" for m in p.missing)}</ul></details>' if p.missing else '<p class="go">Nothing is missing.</p>'
    (out / "index.html").write_text(TEMPLATE.replace("%TITLE%", esc(c["title"])).replace("%HEAD%", esc(head)).replace("%NAV%", nav).replace("%TODO%", todo).replace("%MAIN%", main_).replace("%KEY%", out.name), encoding="utf-8")
    (out / "missing.json").write_text(json.dumps(p.missing, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"{(out / 'index.html').relative_to(ROOT)}\n  {head}\n  {len(p.missing)} things missing")


TEMPLATE = """<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%TITLE%: upload sheet</title>
<style>
:root{--ink:#17191e;--soft:#5b616b;--line:#d9dde2;--bg:#f7f8f6;--card:#fff;--blue:#1d62c9;--red:#c23a1c;--green:#1f7a4d;--hl:#ffe66b}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:960px;margin:0 auto;padding:32px 20px 120px}h1{font-size:34px;line-height:1.15;margin:0 0 6px}h2{font-size:27px;margin:56px 0 14px;padding-top:14px;border-top:3px solid var(--ink)}h3{font-size:21px;margin:34px 0 10px}h4{font-size:18px;margin:0 0 8px}h4 small{font-weight:400;color:var(--soft)}
nav{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 20px;display:flex;gap:18px;overflow-x:auto;white-space:nowrap}nav a{color:var(--blue);text-decoration:none;font-weight:600;font-size:15px}
.field{background:var(--card);border:1px solid var(--line);border-radius:6px;margin:10px 0;overflow:hidden}.field header{display:flex;align-items:center;gap:12px;padding:8px 12px;border-bottom:1px solid var(--line)}.field label{font-weight:650;flex:1;min-width:0}.field small,summary small{color:var(--soft);font-weight:400}
button{font:650 15px/1 inherit;font-family:inherit;border:1.5px solid var(--ink);background:#fff;border-radius:5px;padding:8px 14px;cursor:pointer}button:hover,button:focus-visible{background:var(--hl)}button.ok{background:var(--green);border-color:var(--green);color:#fff}
.val{padding:12px 14px;overflow-wrap:anywhere}.val p{margin:0 0 10px}.val p:last-child,.val ul:last-child{margin-bottom:0}.val ul{margin:0 0 10px;padding-left:22px}mark{background:#ffd9cf}
.lec{border-left:4px solid var(--line);padding:4px 0 4px 16px;margin:22px 0}.file,.hint,.free{margin:8px 0;color:var(--soft);font-size:16px}code{background:#eceff0;border-radius:4px;padding:2px 6px;color:var(--ink);font-size:15px;overflow-wrap:anywhere}
.miss{color:var(--red);font-weight:600;margin:8px 0}.stop{background:#fff3ee;border:1.5px solid var(--red);border-radius:6px;padding:12px 16px;margin:20px 0}.stop summary{font-weight:700;color:var(--red);cursor:pointer}.stop ul{margin:10px 0 2px;padding-left:20px}.go{color:var(--green);font-weight:700}
.act{background:#eef3fb;border:1px solid #c9d8ef;border-radius:6px;padding:10px 14px;margin:14px 0}.act summary{cursor:pointer}.act table{width:100%;border-collapse:collapse;font-size:16px;margin:4px 0 16px;background:#fff}.act td,.act th{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}.act tr.yes td{background:#e6f3ea;font-weight:600}
.todo{list-style:none;padding:0}.todo li{margin:10px 0}input[type=checkbox]{width:18px;height:18px;vertical-align:-3px;accent-color:var(--blue)}
@media(max-width:560px){.act table,.act tbody,.act tr,.act td{display:block}.act th{display:none}h1{font-size:28px}}
</style><nav>%NAV%</nav><div class="wrap"><h1>%TITLE%</h1><p>%HEAD%</p>
<p>Udemy's editor asks for these things in this order. Press Copy, paste, tick the box. The files lie in the folder <code>upload</code> beside this page. The page remembers your ticks on this computer.</p>%TODO%%MAIN%</div>
<script>
const K='udemy:%KEY%',st=(()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch{return {}}})(),save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch{}};
document.querySelectorAll('input[data-k]').forEach(b=>{b.checked=!!st[b.dataset.k];b.onchange=()=>{st[b.dataset.k]=b.checked;save()}});
document.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.c),r=document.createRange(),s=getSelection();r.selectNodeContents(el);s.removeAllRanges();s.addRange(r);const ok=document.execCommand('copy');s.removeAllRanges();b.textContent=ok?'Copied':'Select it by hand';b.classList.toggle('ok',ok);setTimeout(()=>{b.textContent='Copy';b.classList.remove('ok')},1400);if(ok){const c=document.querySelector(`input[data-k="${b.dataset.c}"]`);if(c&&!c.checked){c.checked=true;c.onchange()}}});
</script></html>"""

if __name__ == "__main__":
    main()
