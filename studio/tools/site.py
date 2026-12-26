#!/usr/bin/env python3
"""The website for the receipts, built from this repository: every test with every answer, the sentences to copy, films, articles, files, corrections.

    python3 studio/tools/site.py                 build/site/          the private preview: everything, drafts marked as drafts
    python3 studio/tools/site.py --public        build/site-public/   what may be seen by everybody. Refuses until studio/site/site.yaml says may_go_up: true and the
                                                                      lines in studio/channel.yaml are filled in. Leaves out what has no signature, what needs clearance, and films that are not out
    python3 studio/tools/site.py --claude        build/site-claude/   the preview again, as a private page on claude.ai: that viewer refuses downloads, so they are left out
    python3 studio/tools/site.py --no-pictures   quicker: no thumbnails, no figures
    python3 studio/tools/site.py --check         builds nothing new: looks for dead links, leftover markup and outside addresses in what was built

What is on it stands in studio/site/site.yaml and lines.yaml. The tests come from lab/ (the table in lab/README.md, RESULTS.md, PLAN.md, runs.jsonl, marks.json), films and articles from their front matter.
Plain files, no server, no cookies, no counter, nothing loaded from anywhere else. A test page needs nothing by hand: add the row to lab/README.md and build again.
A film is out when studio/release.yaml says so:   episodes/<slug>: { out: 2027-01-05, url: "https://youtu.be/..." }
"""
from __future__ import annotations

import argparse, collections, contextlib, html, importlib.util, io, json, os, re, shutil, subprocess, sys, zipfile
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
SRC, LAB = ROOT / "studio/site", ROOT / "lab"
sys.path[:0] = [str(LAB), str(ROOT / "studio/tools")]
SITE = yaml.safe_load((SRC / "site.yaml").read_text(encoding="utf-8"))
LINES = yaml.safe_load((SRC / "lines.yaml").read_text(encoding="utf-8"))
CHANNEL = yaml.safe_load((ROOT / "studio/channel.yaml").read_text(encoding="utf-8"))
RELEASE = yaml.safe_load((ROOT / "studio/release.yaml").read_text(encoding="utf-8")) or {}
SLOT = re.compile(r"\[INSTRUCTOR-INPUT[^\]]*\]")
SEARCH = "A small website for the receipts of our AI tests: a barcode in which every bar is one test, a page for each test with its plan and results, a reader for every single answer, sentences to copy with counts before and after, films and articles. White paper, black and red bars. Also called: test archive, prompt tests, receipts site."
VERDICT = {"right": "we were right", "partly": "partly", "wrong": "we were wrong"}
MODELS = {"haiku": "Haiku", "sonnet": "Sonnet", "opus": "Opus"}
e = lambda s: html.escape(str(s), quote=True)
num = lambda n: f"{n:,}"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
MONTHS = "January February March April May June July August September October November December".split()
day = lambda d: f"{int(str(d)[8:10])} {MONTHS[int(str(d)[5:7]) - 1]} {str(d)[:4]}"
listed = lambda x: x[0] if len(x) == 1 else ", ".join(x[:-1]) + " and " + x[-1]
stop = lambda t: t if re.search(r"[.?!:\u2026][\"'\u201d\u2019)]*$", t) else t + "."


def curly(t):
    """Printed quotation marks instead of typed ones. Only for running text: a request that people copy keeps its own."""
    t = re.sub(r"(^|[\s(\[{*>/\u201c\u2018-])'(?=\S)", "\\1\u2018", t).replace("'", "\u2019"); return re.sub(r"(^|[\s(\[{*>/\u2018-])\"(?=\S)", "\\1\u201c", t).replace('"', "\u201d")


say = lambda s: curly(html.escape(str(s), quote=False))        # words for people, not for an attribute


# ---------------------------------------------------------------- the few kinds of Markdown that the lab and the articles use
class Words:
    """Turns text into HTML. tests: the names that get a link of their own. up: the way back to the root of the site."""
    def __init__(self, tests, up, sources=None, picture=None):
        self.tests, self.up, self.sources, self.picture = tests, up, sources or {}, picture

    def test_in(self, ref):
        m = re.fullmatch(r"(?:\.\./|lab/)?([a-z][a-z0-9-]+)(?:/(?:RESULTS\.md|PLAN\.md)?)?", ref); return m.group(1) if m and m.group(1) in self.tests else None

    def inline(self, t):
        kept = []
        def keep(s): kept.append(s); return f"\x00{len(kept) - 1}\x00"
        def code(m):
            t = self.test_in(m.group(1)); return keep(f'<a href="{self.up}tests/{t}/index.html">{e(t.replace("-", " "))}</a>' if t else f"<code>{e(m.group(1))}</code>")
        def link(m):
            words, ref = m.group(1), m.group(2)
            if re.fullmatch(r"S\d+", ref): ref = self.sources.get(ref, {}).get("url", "")
            t = self.test_in(ref); ref = f"{self.up}tests/{t}/index.html" if t else ref
            return f"{keep(f'<a href={chr(34)}{e(ref)}{chr(34)}>')}{words}{keep('</a>')}" if t or ref.startswith("http") else words
        t = re.sub(r"\[(`[^`]+`)\]\([^)\s]+\)", r"\1", t); t = re.sub(r"`([^`]+)`", code, t); t = re.sub(r"\[([^\]\[]+)\]\(([^)\s]+)\)", link, t); t = html.escape(t, quote=False)
        t = curly(t); t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t); t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
        while "\x00" in t: t = re.sub(r"\x00(\d+)\x00", lambda m: kept[int(m.group(1))], t)
        return t

    def html(self, text):
        out, para, lines, i = [], [], text.splitlines(), 0
        def flush():
            if para: out.append(f"<p>{self.inline(' '.join(x.strip() for x in para))}</p>"); para.clear()
        def items(i, deep):
            """One list, from line i on. A deeper list stands inside its item."""
            kind = "ol" if re.match(r"\s*\d+\. ", lines[i]) else "ul"; got = []
            while i < len(lines) and lines[i].strip():
                m = re.match(r"(\s*)(?:- |\* |\d+\. )(.*)", lines[i]); d = len(m.group(1)) if m else None
                if m and d < deep: break
                if m and d > deep + 1 and got: inner, i = items(i, d); got[-1][1] += inner; continue
                if m: got.append([m.group(2), ""])
                else: got[-1][0] += " " + lines[i].strip()
                i += 1
            return f"<{kind}>" + "".join(f"<li>{self.inline(a)}{b}</li>" for a, b in got) + f"</{kind}>", i
        while i < len(lines):
            l, s = lines[i], lines[i].strip()
            if not s: flush()
            elif s.startswith("```"):
                flush(); keep, i = [], i + 1
                while i < len(lines) and not lines[i].strip().startswith("```"): keep.append(lines[i]); i += 1
                out.append(copy_box("\n".join(keep)))
            elif m := re.match(r"(#{1,5}) (.*)", s): flush(); n = min(4, max(2, len(m.group(1)))); out.append(f"<h{n}>{self.inline(m.group(2))}</h{n}>")
            elif re.fullmatch(r"-{3,}", s): flush(); out.append("<hr>")
            elif self.picture and (m := re.fullmatch(r"!\[(.*?)\]\(([\w./-]+)\)", s)): flush(); out.append(self.picture(m.group(2), m.group(1), self))
            elif s.startswith("|"):
                flush(); rows = []
                while i < len(lines) and lines[i].strip().startswith("|"):
                    r = [c.strip().replace("\x01", "|") for c in re.sub(r"\\\|", "\x01", lines[i].strip()).strip("|").split("|")]
                    if not all(re.fullmatch(r":?-+:?", c) for c in r): rows.append(r)
                    i += 1
                head = [self.inline(c) for c in rows[0]]; flat = [re.sub("<[^>]+>", "", c) for c in head]
                out.append(f'<div class="scroll"><table class="stack"><thead><tr>{"".join(f"<th>{c}</th>" for c in head)}</tr></thead><tbody>'
                           + "".join("<tr>" + "".join(f'<td data-l="{e(html.unescape(flat[k])) if k < len(flat) else ""}">{self.inline(c)}</td>' for k, c in enumerate(r)) + "</tr>" for r in rows[1:]) + "</tbody></table></div>"); continue
            elif s.startswith(">"):
                flush(); q = []
                while i < len(lines) and lines[i].strip().startswith(">"): q.append(lines[i].strip()[1:].strip()); i += 1
                got = ""; last = ""
                for x in q:        # a long line was wrapped by hand, a short one ends where it ends
                    got += ("</p><p>" if not x else " " if len(last) > 95 else "<br>" if last else "") + self.inline(x) if x else "</p><p>"; last = x
                out.append(f"<blockquote><p>{got}</p></blockquote>".replace("<p></p>", "")); continue
            elif re.match(r"(- |\* |\d+\. )", s) and not para: got, i = items(i, len(l) - len(l.lstrip())); out.append(got); continue
            else: para.append(l)
            i += 1
        flush(); return "\n".join(out)


def copy_box(text, cls=""): return f'<div class="copy {cls}"><pre>{e(text)}</pre><button type="button" data-copy>Copy</button></div>'


# ---------------------------------------------------------------- the tests
def table_rows():
    for l in (LAB / "README.md").read_text(encoding="utf-8").splitlines():
        if l.startswith("| [`"):
            c = [x.strip() for x in l.strip().strip("|").split("|")]; name = re.search(r"`(.+?)`", c[0]).group(1)
            yield dict(name=name, label=name.replace("-", " "), q=c[1], runs=c[2], count=int(re.search(r"[\d,]+", c[2]).group(0).replace(",", "")), out=c[3], said=c[4],
                       verdict="right" if re.match(r"yes", c[4], re.I) else "wrong" if re.match(r"no\b", c[4], re.I) else "partly")


def program(name, file):
    """A test's own program, loaded by its path (two tests may both have a go.py)."""
    s = importlib.util.spec_from_file_location(f"{name}_{file}".replace("-", "_"), LAB / name / f"{file}.py"); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


def marking(name, rows=()):
    """{which answers: {check: sentence}}, read out of lab/mark.py without marking anything: it is asked for its groups, and gets the saved marks back."""
    import mark
    out = {}
    if name == "own-voice": j = program(name, "judge"); return {k: {**j.CHECKS, **(j.CLEAR if k.startswith("mails") else {})} for k in map(where, rows)}
    if name == "second-look":      # only what is a yes or a no: the place in the list, the number of points and the false alarms are in marks.json
        look = program(name, "look"); return {where(r): {c: t for c, t in look.sheet(*r["arm"].split(": ")[0].split(", ")).items() if c not in ("place", "points", "alarms")} for r in rows if not r["arm"].endswith(": number")}
    def saved(name, groups):
        for items_, _, checks, *_ in groups:
            for k, _ in items_: out[k] = checks
        f = LAB / name / "marks.json"; return json.loads(f.read_text()) if f.exists() else {}
    special = {"portfolio-check": mark.portfolio, "long-list": mark.long_list, "one-line": mark.one_line, "office": mark.office, "short": mark.short, "planted-errors": mark.planted, "look-inside": mark.look_inside,
               "interview-help": mark.interview_help, "missing-page": mark.missing_page, "today": mark.today, "old-file": mark.old_file, "clash": mark.clash}
    real, mark.all_marks = mark.all_marks, saved
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            if name in special: special[name]()
            elif (LAB / name / "jobs.json").exists(): mark.own(name)
    except Exception: pass          # its table wants something that is missing (a round marked by hand, a test counted by program). The checks are in by then
    finally: mark.all_marks = real
    return out


def told(asked, openings):
    """A short label for each request, in its own words: without the opening that a whole test shares, without the papers, and, where it is the first request of its job plus something, only what is new."""
    ends = r"(?<=[.?!:])\s+(?=[A-Z0-9\"'\[])"; whole = []
    for a in asked:
        t = "\n\n".join(x.strip() for x in a["say"] if isinstance(x, str))
        for o in openings: t = t[len(o):].strip() if o and t.startswith(o) else t
        whole.append(t)
    def first(t): q = [x.strip() for x in re.split(r"\n\s*\n", t) if x.strip()] or [""]; return " ".join(" ".join(q[:2] if len(q) > 1 and q[1].startswith("Write only") else q[:1]).split())
    own = [first(t) for t in whole]
    if len(set(own)) < len({(t, a["arm"].split(": ")[-1]) for t, a in zip(whole, asked) if not a["before"]}) and len(set(own)) == 1:      # they differ only further down: begin where they part
        cut = os.path.commonprefix(whole); cut = max([m.end() for m in re.finditer(r"\n\s*\n|" + ends, whole[0]) if m.end() <= len(cut)] or [0]); own = [first(t[cut:]) for t in whole]
    job = lambda a: a["arm"].split(": ")[0] if ": " in a["arm"] else ""; out, base = [], {}
    for a, o in zip(asked, own):
        b = re.split(ends, base.setdefault(job(a), o)); new = [x for x in re.split(ends, o) if x not in b]; t = o
        if new and all(x in re.split(ends, o) for x in b): t = "The same, with: " + " ".join(new)
        out.append(t if len(t) < 260 else t[:t.rfind(" ", 0, 250)] + " \u2026")
    return out


def where(r):
    """The name of an answer in marks.json."""
    return "|".join(str(r[k]) for k in ("arm", "item", "model", "was") if k in r) if "item" in r else f"{r['arm']}|{r['model']}|{r['rep']}"


def also(name, rows, jobs):
    """Requests that lab/run.py doesn't send itself: look-ups with a search ("web" in jobs.json), and a second message that only some of the chats got ("told")."""
    f = LAB / name / "jobs.json"; d = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}; w, t = d.get("web"), d.get("told"); text = {(r["arm"], r["model"], r["rep"]): r["text"] for r in rows}
    for arm, say in (w["arms"] if w else {}).items():
        yield from (dict(arm=f"{w['job']}: {arm}", model=m, rep=r, prompt=say) for m, n in w["runs"].items() for r in range(n))
    for job, say in (t["say"] if t else {}).items():
        for arm, m, r in text:
            if arm == t["arm"].format(job): k = (t["after"].format(job), m, r); yield dict(arm=arm, model=m, rep=r, prompt=say, before=[(jobs[k]["prompt"], text[k])])
    if name == "office-keys":      # whole nights with tools (lab/office-keys/night.py): the same request, with one of eight sets of rules in it
        A = json.loads((LAB / name / "arms.json").read_text(encoding="utf-8"))
        for arm, m, r in text: more = A["arms"][arm]["more"]; yield dict(arm=arm, model=m, rep=r, prompt=A["request"].replace("{more}", more and "\n\n" + more), role=A["system"])
    if name == "own-voice":        # sixteen letters and four mails under one name: the program of the test says which request an answer belongs to
        go = program(name, "go"); have = go.saved(); new = {(r["arm"], r["item"], r["model"], r["was"]): r["rep"] for r in rows}
        for phase in ("makes", "main", "second", "third"): yield from (dict(j, rep=new[go.key(j)]) for j in go.jobs(phase, have) if go.key(j) in new)
    if name == "second-look":      # a wrong text out of another test, or the same text put right, and then the check
        look = program(name, "look"); one = {}
        for arm, m, r in text:
            if arm not in one: a, net = arm.split(": ", 1); one[arm] = look.message(*a.split(", "), net)
            yield dict(arm=arm, model=m, rep=r, prompt=one[arm][0], before=one[arm][1])


def steps(r):
    """Where it worked with tools: every step that it took before its answer, without the papers that it was shown."""
    line = lambda c: f"{c['n']}. {c['tool'].replace('_', ' ')}" + "".join(f"; {k.replace('_', ' ')}: {v}" for k, v in c["args"].items()) + (f" [the door was locked: {c['answer']}]" if c["locked"] else "")
    return "\n".join(map(line, r["calls"]))


def answers(name):
    """Everything that the page with the answers needs: each distinct request once, each paper once, every answer, every mark."""
    import run
    f = LAB / name / "runs.jsonl"
    if not f.exists(): return None
    rows = [json.loads(l) for l in f.read_text(encoding="utf-8").splitlines() if l.strip()]
    if not rows or not {"arm", "model", "rep", "text"} <= set(rows[0]): return None
    if "item" in rows[0]:          # several letters under one name: the answers are numbered through, letter by letter
        n = collections.Counter(); rows.sort(key=lambda r: (r["arm"], r["item"], r["model"], r["rep"]))
        for r in rows: r["was"] = r["rep"]; r["rep"] = n[r["arm"], r["model"]]; n[r["arm"], r["model"]] += 1
    try: jobs = {(j["arm"], j["model"], j["rep"]): j for j in run.jobs(name)}
    except Exception as x: print(f"  {name}: the requests could not be rebuilt ({x!r:.90})"); jobs = {}
    jobs.update({(j["arm"], j["model"], j["rep"]): j for j in also(name, rows, jobs)})
    lent = [LAB / t / "files" for t in dict.fromkeys(v["from"][0] for v in json.loads((LAB / name / "specimens.json").read_text(encoding="utf-8")).values())] if (LAB / name / "specimens.json").exists() else []
    known = {p.name: p.read_text(encoding="utf-8").strip() for d in (LAB / "office/files", LAB / name / "files", *lent) if d.is_dir() for p in sorted(d.iterdir()) if p.suffix in (".txt", ".csv", ".md") and p.stat().st_size > 400}
    papers, index, asked, seen = [], {}, [], {}
    def cut(text):
        """A request as a list of pieces: its own words, and a number for each paper that came with it."""
        for n, t in known.items():
            if t and t in text:
                a, b = text.split(t, 1)
                if n not in index: index[n] = len(papers); papers.append([n, t])
                return [*cut(a), index[n], *cut(b)]
        return [text.strip("\n")] if text.strip() else []
    sheet, marks = marking(name, rows), json.loads((LAB / name / "marks.json").read_text()) if (LAB / name / "marks.json").exists() else {}
    checks, out = [], []
    for r in rows:
        k = where(r); j = jobs.get((r["arm"], r["model"], r["rep"])); mine = sheet.get(k); before = j.get("before", ()) if j else ()
        key = json.dumps([r["arm"], j["prompt"] if j else None, [b for b, _ in before]]); c = None
        if key not in seen:
            seen[key] = len(asked); asked.append(dict(arm=r["arm"], say=cut(j["prompt"]) if j else [], before=[cut(b) for b, _ in before], parts=[cut(p) for p in j.get("parts", [])] if j else [], **(dict(role=j["role"]) if j and j.get("role") else {})))
        if mine:
            if mine not in checks: checks.append(mine)
            c = checks.index(mine)
        out.append([seen[key], MODELS.get(r["model"], r["model"]), r["rep"] + 1, r.get("day", ""), r.get("seconds"), len(r["text"].split()), r["text"], c, [[m.get(x) for x in mine] for m in marks.get(k, [])][:2] if mine else [], *([[a for _, a in before]] if before else [r["parts"]] if r.get("parts") else [steps(r)] if r.get("calls") else [])])
    order = {a: i for i, a in enumerate(dict.fromkeys(j[0] for j in jobs))}; by = sorted(range(len(asked)), key=lambda i: (order.get(asked[i]["arm"], 99), i)); said = [json.loads(f.read_text(encoding="utf-8")) for f in (LAB / "office/jobs.json", LAB / name / "jobs.json") if f.exists()]
    for i, t in zip(by, told([asked[i] for i in by], [o.strip() for d in said for o in (d.get("opening", ""), *(j.get("opening", "") for j in d.get("jobs", {}).values()))])): asked[i]["short"] = t; out.sort(key=lambda x: (order.get(asked[x[0]]["arm"], 99), x[0], ["Sonnet", "Haiku", "Opus"].index(x[1]) if x[1] in ("Sonnet", "Haiku", "Opus") else 9, x[2]))
    return dict(papers=papers, asked=asked, checks=[list(c.values()) for c in checks], answers=out, matched=sum((r["arm"], r["model"], r["rep"]) in jobs for r in rows))


# ---------------------------------------------------------------- films and articles
def front(f):
    raw = f.read_text(encoding="utf-8"); m = re.match(r"^---\s*\n(.*?)\n---\s*\n", raw, re.S); return (yaml.safe_load(m.group(1)) or {}, raw[m.end():]) if m else ({}, raw)


def tests_of(meta): return list(dict.fromkeys(t for v in (meta.get("sources") or {}).values() for t in re.findall(r"lab/([a-z][a-z0-9-]+)/", str(v.get("where", "")))))


def pieces(public):
    films, arts, lessons = [], [], []
    for f in sorted((ROOT / "episodes").glob("*/script.md")):
        meta, body = front(f); name = f.parent.name
        if not meta.get("chapters") or not (f.parent / "thumbs.js").exists() and not (LAB / name).exists() and "receipt" not in body: continue      # clips, trailers and trials of a look have no chapters
        r = RELEASE.get(f"episodes/{name}") or {}; signed = bool(meta.get("verified")); films.append(dict(kind="film", id=name, dir=f.parent, meta=meta, signed=signed, clear=not r.get("clearance"), out=r.get("out"), url=r.get("url", ""), tests=tests_of(meta), show=not public or signed and bool(r.get("out"))))
    for f in sorted((ROOT / "articles").glob("*/article.md")):
        meta, body = front(f); name = f.parent.name; r = RELEASE.get(f"articles/{name}") or {}; signed = bool(meta.get("verified"))
        arts.append(dict(kind="article", id=name, dir=f.parent, meta=meta, body=body, signed=signed, clear=not r.get("clearance"), out=r.get("out"), url=r.get("url", ""), tests=list(dict.fromkeys([*tests_of(meta), *re.findall(r"lab/([a-z][a-z0-9-]+)", (f.parent / "notes.md").read_text(encoding="utf-8") if (f.parent / "notes.md").exists() else "")])), show=not public or signed and (not r.get("clearance") or bool(r.get("out")))))
    for f in sorted((ROOT / "courses/claude-at-work/lectures").glob("*/script.md"), key=lambda f: [int(x) for x in re.findall(r"\d+", f.parent.name.split("-")[0])]):
        meta, _ = front(f); lessons.append(dict(no=f.parent.name.split("-")[0], title=meta.get("title", ""), tests=tests_of(meta), signed=bool(meta.get("verified"))))
    order = SITE.get("films") or []; films.sort(key=lambda x: (order.index(x["id"]) if x["id"] in order else 99, x["id"]))
    return [x for x in films if x["show"]], [x for x in arts if x["show"]], [x for x in lessons if not public or x["signed"]]


# ---------------------------------------------------------------- pages
class Site:
    def __init__(self, public, pictures, claude=False):
        self.public, self.pictures, self.claude, self.out = public, pictures, claude, ROOT / ("build/site-public" if public else "build/site-claude" if claude else "build/site"); self.hold = set(SITE.get("hold") or [])
        self.tests = [t for t in table_rows() if (LAB / t["name"] / "RESULTS.md").exists()]; self.films, self.articles, self.lessons = pieces(public)
        self.shown = [t for t in self.tests if not (public and t["name"] in self.hold)]; self.names = {t["name"] for t in self.shown}; self.cache = ROOT / "build/site-cache"
        for t in self.tests: t["held"] = t["name"] in self.hold; t["ai"] = (LAB / t["name"] / "runs.jsonl").exists()
        self.total = sum(sum(1 for l in (LAB / t["name"] / "runs.jsonl").open(encoding="utf-8") if l.strip()) for t in self.shown if t["ai"])

    def words(self, up, **k): return Words(self.names, up, **k)
    def write(self, path, text):
        if self.claude and path.endswith(".html"): text = re.sub(r"<a [^>]*\bdownload>(.*?)</a>", r'<span class="off">\1</span>', text)
        f = self.out / path; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(text, encoding="utf-8")
    def count(self, v): return sum(t["verdict"] == v for t in self.shown)
    def slot(self, s): return SLOT.sub(lambda m: f"<mark>{m.group(0)}</mark>", e(s))

    def page(self, path, title, body, about="", cls="", script=(), here=""):
        up = "../" * path.count("/"); nav = [("Tests", "index.html#tests", "tests"), ("Sentences to copy", "sentences.html", "lines"), ("Films", "films.html", "films"), ("Articles", "articles.html", "articles"), ("Files", "files.html", "files"), ("How we work", "how.html", "how")]
        nav = [n for n in nav if not (n[2] == "films" and not self.films or n[2] == "articles" and not self.articles or n[2] == "lines" and self.public and not LINES.get("verified"))]
        draft = "" if self.public else '<p class="draft">Private preview. Nothing here is public, and what carries the word Draft has not been signed.</p>'
        foot = f'''<footer><div class="in"><p><b>{e(SITE["name"])}</b><br>{e(SITE["line"])}</p><p>{self.slot(CHANNEL["name"])} answers for what stands here.<br>Found a mistake? {self.slot(CHANNEL["contact"])}</p>
<p><a href="{up}corrections.html">Corrections</a><br><a href="{up}how.html">How we work, and what the AI does here</a></p><p>No cookies, no counter, nothing to sign up for.</p></div></footer>'''
        self.write(path, f'''<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>{f"""
<meta name="claude:search" content="{e(SEARCH)}">""" if self.claude else ""}
<meta name="description" content="{e(about or SITE["line"])}">{'' if self.public else chr(10) + '<meta name="robots" content="noindex,nofollow">'}
{self.share(path, title, about)}<link rel="icon" href="{up}sign.png"><link rel="stylesheet" href="{up}site.css">
</head><body class="{cls}">
<a class="skip" href="#main">Go to the text</a>{draft}
<header><div class="in"><a class="name" href="{up}index.html"><img src="{up}sign.png" alt="" width="34" height="34">{e(SITE["name"])}</a><nav aria-label="Pages">{"".join(f'<a href="{up}{h}"{" aria-current=page" if k == here else ""}>{n}</a>' for n, h, k in nav)}</nav></div></header>
<main id="main">
{body}
</main>
{foot}
{"".join(f'<script src="{up}{s}"></script>' for s in ("site.js", *script))}
</body></html>
''')

    def share(self, path, title, about):
        """What a link to a page looks like when somebody shares it. It needs the site's own address."""
        a = str(SITE.get("address") or "").rstrip("/"); own = re.match(r"(film|article)s/([a-z0-9-]+)/index\.html", path); pic = f"pictures/{own.group(1)}-{own.group(2)}.webp" if own and self.pictures else "share.jpg"
        return "" if not (a and self.public) else "".join(f'<meta property="{k}" content="{e(v)}">\n' for k, v in (("og:title", title), ("og:description", about or SITE["line"]), ("og:url", f"{a}/{path}"), ("og:image", f"{a}/{pic}"), ("og:type", "article" if own else "website"))) + '<meta name="twitter:card" content="summary_large_image">\n'

    def bars(self, up, now=None, tag="nav", label="All tests, as a barcode", tall=False):
        thick = lambda n: 1 if n < 100 else 2 if n < 200 else 3 if n < 400 else 4
        one = lambda i, t: (f'<a href="{up}tests/{t["name"]}/index.html" class="{t["verdict"]}{" on" if t["name"] == now else ""}" style="flex-grow:{thick(t["count"])}" data-i="{i}" aria-label="{e(t["q"])} {e(VERDICT[t["verdict"]])}"{"" if tall or t["name"] == now else " tabindex=-1"}></a>'
                            if t["name"] in self.names else f'<span class="held" style="flex-grow:{thick(t["count"])}" title="This test belongs to a film that is not out yet."></span>')
        return f'<{tag} class="code{" tall" if tall else ""}" aria-label="{label}">' + "".join(one(i, t) for i, t in enumerate(self.tests)) + f"</{tag}>"

    def draft(self, signed): return "" if signed else ' <span class="tag">Draft</span>'

    def picture(self, src, width=1600):
        """A picture as WebP, made once and kept in build/site-cache."""
        out = self.cache / f"{src.parent.parent.name}-{src.parent.name}-{src.stem}-{width}.webp"
        if not out.exists() or out.stat().st_mtime < src.stat().st_mtime: out.parent.mkdir(parents=True, exist_ok=True); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-vf", f"scale='min({width},iw)':-2", "-c:v", "libwebp", "-quality", "86", "-compression_level", "6", str(out)], check=True)
        return out

    def thumb(self, film):
        """The first thumbnail of a film. Drawn now if nobody has drawn it yet."""
        d = film["dir"] / "build/thumbs"; js = film["dir"] / "thumbs.js"
        if not self.pictures or not js.exists(): return None
        first = film["dir"] / "build/thumbs/.first"
        if not first.exists() or first.stat().st_mtime < js.stat().st_mtime:
            said = subprocess.run(["node", "studio/tools/stills.mjs", str(film["dir"].relative_to(ROOT)), "--scenes", "thumbs.js"], cwd=ROOT, capture_output=True, text=True).stdout
            made = re.findall(r"^(\S+\.jpg)\s", said, re.M)
            if not made: print(f"  {film['id']}: no thumbnail ({said.strip()[-160:]})"); return None
            d.mkdir(parents=True, exist_ok=True); first.write_text(made[0])
        return ROOT / first.read_text().strip()

    # ------------------------------------------------ the front page
    def home(self):
        T = [dict(q=curly(t["q"]), out=self.words("").inline(stop(t["out"])), n=t["runs"] if not t["ai"] else f'{num(t["count"])} answers', v=t["verdict"], label=t["label"], href=f'tests/{t["name"]}/index.html') if t["name"] in self.names else None for t in self.tests]
        first = next((i for i, t in enumerate(self.tests) if t["name"] == SITE.get("first") and t["name"] in self.names), 0); a = T[first]
        rows = lambda names: "".join(self.row(t) for n in names for t in self.shown if t["name"] == n); grouped = {n for g in SITE["groups"] for n in g["tests"]}
        groups = [(g["title"], g.get("about", ""), rows(g["tests"])) for g in SITE["groups"]] + [("New", "", rows([t["name"] for t in self.shown if t["name"] not in grouped]))]
        works = [] if self.public and not LINES.get("verified") else [w for w in LINES["works"] if w["test"] in self.names][:3]
        body = f'''<section class="hero"><h1>{e(SITE["name"])}</h1><p class="line">{e(SITE["line"])}</p></section>
{self.bars("", self.tests[first]["name"], tall=True)}
<section class="read" id="read" aria-live="off"><p class="meta"><b>{e(a["label"])}</b><span>{e(a["n"])}</span><span class="v {a["v"]}">{VERDICT[a["v"]]}</span></p><div><h2><a href="{a["href"]}">{say(a["q"])}</a></h2><p class="what">{a["out"]}</p></div></section>
<section class="intro"><p>Before we say that something works with AI, we try it. We write down what we expect, we run it many times, and we count. Each bar is one test. <b>Black: we were right. <em>Red: we were wrong.</em></b> Half and half: partly. A thicker bar has more answers behind it, and you can read every one of them.</p></section>
{f"""<section class="dark"><div class="in"><h2>Sentences that changed a count</h2><p class="sub">Each thin bar is one answer. Red went wrong.</p>{"".join(self.sentence(w, "") for w in works)}<p class="more"><a href="sentences.html">All {len(LINES["works"])} sentences, and three that sound good and don’t help</a></p></div></section>""" if works else ""}
<section class="tests" id="tests"><div class="in"><h2>{len(self.shown)} tests, {num(self.total)} answers</h2>
<p class="filter" role="group" aria-label="Show"><button type="button" aria-pressed="true" data-show="all">All {len(self.shown)}</button>{"".join(f'<button type="button" aria-pressed="false" data-show="{v}">{w[0].upper() + w[1:]}: {self.count(v)}</button>' for v, w in VERDICT.items())}</p>
{"".join(f'<div class="group"><h3>{say(t)}</h3>{f"<p>{say(ab)}</p>" if ab else ""}<ul>{r}</ul></div>' for t, ab, r in groups if r)}</div></section>
{self.shelf("")}
<script type="application/json" id="data">{json.dumps(T, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'''
        self.page("index.html", SITE["name"], body, f'{SITE["line"]} {len(self.shown)} small tests of what AI does with ordinary work, with every answer.', "home")

    def row(self, t):
        return f'<li class="{t["verdict"]}"><a href="tests/{t["name"]}/index.html"><b>{say(t["q"])}</b></a><p>{self.words("").inline(stop(t["out"]))}</p><span class="n">{num(t["count"])}<small>{" answers" if t["ai"] else " repeats"}</small></span><span class="v {t["verdict"]}">{VERDICT[t["verdict"]]}</span></li>'

    def shelf(self, up):
        """Films and articles on the front page: pictures first."""
        def card(x):
            pic = self.cover(x, up); return f'<li><a href="{up}{x["kind"]}s/{x["id"]}/index.html">{pic}<b>{say(x["meta"]["title"])}</b></a>{self.draft(x["signed"])}</li>'
        return "".join(f'<section class="shelf"><div class="in"><h2>{h}</h2><ul class="{c}">{"".join(card(x) for x in L[:n])}</ul>{f"""<p class="more"><a href="{up}{c}.html">All {len(L)}</a></p>""" if len(L) > n else ""}</div></section>' for h, c, L, n in (("Films", "films", self.films, 4), ("Articles", "articles", self.articles, 6)) if L)

    def cover(self, x, up, width=960):
        if not self.pictures: return ""
        src = self.thumb(x) if x["kind"] == "film" else x["dir"] / "pictures" / f'{x["meta"].get("cover")}.png'
        if not src or not src.exists(): return ""
        name = f'pictures/{x["kind"]}-{x["id"]}.webp'; f = self.out / name; f.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(self.picture(src, width), f)
        return f'<img src="{up}{name}" alt="" loading="lazy" decoding="async">'

    # ------------------------------------------------ one test
    def test(self, i, t):
        name, d = t["name"], LAB / t["name"]; up, w = "../../", self.words("../../"); text = (d / "RESULTS.md").read_text(encoding="utf-8"); text = re.sub(r"\A# .*\n", "", text)
        data = answers(name); res = json.loads((d / "results.json").read_text()) if (d / "results.json").exists() else {}; agree = res.get("markers_agree") if isinstance(res, dict) else None
        rows = data["answers"] if data else []; models = [m for m in ("Haiku", "Sonnet", "Opus") if any(r[1] == m for r in rows)]; days = sorted({r[3] for r in rows if r[3]})
        if data:
            if data["matched"] < len(rows): print(f"  {name}: {len(rows) - data['matched']} answers without a saved request")
            self.write(f"tests/{name}/data.js", "const ANSWERS = " + json.dumps({k: v for k, v in data.items() if k != "matched"}, ensure_ascii=False, separators=(",", ":")) + ";\n")      # a script and not .json: it loads from a folder on a disk as well
            self.page(f"tests/{name}/answers.html", f"The answers: {t['label']}", f'''<section class="head"><p class="back"><a href="index.html">{say(t["q"])}</a></p><h1>{num(len(rows))} answers, word for word</h1><p class="sub">Each thin bar is one answer. Pick one, or walk through them with the arrow keys.</p></section>
<div id="reader" class="reader"><p class="wait">Fetching the answers …</p></div>''', f"Every answer of the test: {t['q']}", "answers", (f"tests/{name}/data.js", "answers.js"), "tests")
        z = self.zip(f"downloads/{name}.zip", [d]); plan = (d / "PLAN.md").read_text(encoding="utf-8") if (d / "PLAN.md").exists() else ""
        used = [f'<li><a href="{up}{x["kind"]}s/{x["id"]}/index.html">{e(x["meta"]["title"])}</a> <small>{x["kind"]}</small>{self.draft(x["signed"])}</li>' for x in [*self.films, *self.articles] if name in x["tests"]] + [f'<li>{e(x["title"])} <small>lecture {x["no"]} of the course Claude at Work</small></li>' for x in self.lessons if name in x["tests"]]
        facts = [("Answers" if t["ai"] else "Runs", num(t["count"]) if t["ai"] else e(t["runs"])), *([("From", "Claude: " + listed(models))] if models else []), *([("Day" if len(days) == 1 else "Days", listed([day(x) for x in days]))] if days else []), *([("Marked", "blind, twice. The two markers agreed on " + ("every mark" if agree > .9995 else f"{agree * 100:.1f}%"))] if agree else []), ("Were we right?", f'<span class="v {t["verdict"]}">{e(t["said"])}</span>')]
        near = [self.shown[(self.shown.index(t) + k) % len(self.shown)] for k in (-1, 1)]
        self.page(f"tests/{name}/index.html", t["label"][0].upper() + t["label"][1:], f'''{self.bars(up, name)}
<section class="head"><p class="back"><a href="{up}index.html#tests">All tests</a> <span>{e(name)}</span></p><h1>{say(t["q"])}</h1><p class="out">{w.inline(stop(t["out"]))}</p>
<dl>{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in facts)}</dl>
<p class="do">{f'<a class="btn" href="answers.html">Read the {num(len(rows))} answers</a>' if rows else ""}<a class="btn quiet" href="{up}{z[0]}" download>Everything in one zip, {z[1]}</a></p></section>
<article class="text">{w.html(text)}</article>
{f'<details class="plan"><summary>The plan, as we wrote it before the runs</summary><div class="text">{w.html(re.sub(chr(92) + "A# .*" + chr(92) + "n", "", plan))}</div></details>' if plan else ""}
{f'<section class="used"><h2>Where it went</h2><ul>{"".join(used)}</ul></section>' if used else ""}
<nav class="near" aria-label="Next test">{"".join(f'<a href="../{x["name"]}/index.html"><small>{c}</small>{say(x["q"])}</a>' for c, x in zip(("Before it", "After it"), near))}</nav>''', t["q"], "test", (), "tests")

    def zip(self, name, folders):
        f = self.out / name; f.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(f, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for d in folders:
                for p in sorted(d.rglob("*")):
                    if p.is_file() and "__pycache__" not in p.parts and not p.name.startswith("."):
                        i = zipfile.ZipInfo(str(p.relative_to(LAB)), (2027, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16; z.writestr(i, p.read_bytes())
        n = f.stat().st_size; return name, f"{n / 1048576:.1f} MB" if n > 900000 else f"{max(1, round(n / 1024))} KB"

    # ------------------------------------------------ sentences to copy
    def sentence(self, w, up):
        """One sentence with its two rows of bars: before and after. Every bar is one answer (or one line)."""
        def row(when, bad):
            n = w["of"]; ok = n - bad; part = lambda k, c: f'<i class="{c}" style="width:{k / n * 100:.4f}%;background-size:{100 / k:.5f}% 100%"></i>' if k else ""
            return f'<div class="count"><span>{when}</span><div class="ticks" role="img" aria-label="{bad} of {n}">{part(bad, "bad")}{part(ok, "ok")}</div><b>{bad} of {n}</b></div>'
        return f'''<div class="sentence"><h3>{say(w["when"])}</h3>{copy_box(w["line"], "one")}<div class="counts"><p>{say(w["what"][0].upper() + w["what"][1:])}</p>{row("Before", w["bad"][0])}{row("After", w["bad"][1])}</div><p class="cost"><b>What it costs.</b> {say(w["cost"])} <a href="{up}tests/{w["test"]}/index.html">The test</a></p></div>'''

    def sentences(self):
        if self.public and not LINES.get("verified"): return
        works = [w for w in LINES["works"] if w["test"] in self.names]; a = LINES["all_at_once"]
        self.page("sentences.html", "Sentences to copy", f'''<section class="head"><h1>{len(works)} sentences that changed a count</h1><p class="out">Ask plainly first. Look at the answer. Then add the one sentence for the thing that you would otherwise put right by hand. Each thin bar is one answer. Red went wrong.{self.draft(LINES.get("verified"))}</p></section>
<section class="list"><div class="in">{"".join(self.sentence(w, "") for w in works)}</div></section>
<section class="head"><h2>Not all at once</h2><p>{say(a["text"])} <a href="tests/{a["test"]}/index.html">The test</a></p></section>
<section class="head"><h2>Three that sound good and don’t help</h2><ul class="nots">{"".join(f'<li><q>{say(x["line"])}</q><p>{say(x["text"])} <a href="tests/{x["test"]}/index.html">The test</a></p></li>' for x in LINES["does_not"] if x["test"] in self.names)}</ul>
<p class="sub">The tests were small, 20 to 40 answers a row, and most of these rows come from one model, Claude Sonnet, in December 2026. Other AIs, and later ones, may need other sentences.</p></section>''', "Short sentences that you can add to a request to an AI, each with the count before and after.", "lines", (), "lines")

    # ------------------------------------------------ films and articles
    def film(self, x):
        m, up = x["meta"], "../../"; w = self.words(up); copy = m.get("copy") or {}; files = [f for f in SITE.get("files") or [] if f["piece"] == f"episodes/{x['id']}"]
        src = [(k, v) for k, v in (m.get("sources") or {}).items()]; own = [t for t in self.shown if t["name"] in x["tests"]]; ref = lambda v: next((t for t in re.findall(r"lab/([a-z][a-z0-9-]+)/", str(v.get("where", ""))) if t in self.names), None)
        watch = f'<p class="do"><a class="btn" href="{e(x["url"])}">Watch it on YouTube</a></p>' if x["url"] else '<p class="do"><span class="tag">Not out yet</span></p>'
        self.page(f"films/{x['id']}/index.html", m["title"], f'''<section class="head"><p class="back"><a href="{up}films.html">Films</a></p><h1>{say(m["title"])}</h1><p class="out">{say(m.get("promise", ""))}{self.draft(x["signed"])}</p>{watch}</section>
<div class="big">{self.cover(x, up, 1280)}</div>
{f'<section class="head"><h2>{e(copy.get("title", "To copy"))}</h2>{copy_box(str(copy["text"]).strip())}</section>' if copy else ""}
{f'<section class="head"><h2>Files</h2><ul class="files">{"".join(self.file(f, up) for f in files)}</ul></section>' if files else ""}
{f'<section class="tests"><div class="in"><h2>The tests behind it</h2><ul>{"".join(self.row(t).replace(chr(34) + "tests/", chr(34) + up + "tests/") for t in own)}</ul></div></section>' if own else ""}
<section class="head"><h2>Sources</h2><ol class="src">{"".join(f'<li>{w.inline(str(v["what"]))}{f""" <a href="{e(v["url"])}">Open</a>""" if v.get("url") else ""}{f""" <a href="{up}tests/{ref(v)}/index.html">Our test</a>""" if ref(v) else ""}</li>' for _, v in src)}</ol></section>
{self.wrong(f"episodes/{x['id']}")}''', m.get("promise", ""), "film", (), "films")

    def article(self, x):
        m, up = x["meta"], "../../"; made = {}
        def pic(name, cap, w):
            f = x["dir"] / "pictures" / f"{name}.png"
            if not self.pictures or not f.exists(): return f'<figure><figcaption>{w.inline(cap)}</figcaption></figure>'
            to = f"articles/{x['id']}/{name}.webp"; (self.out / to).parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(self.picture(f), self.out / to); return f'<figure><img src="{name}.webp" alt="{e(re.sub(r"[*_`]", "", cap))}" loading="lazy" decoding="async"><figcaption>{w.inline(cap)}</figcaption></figure>'
        w = self.words(up, sources=m.get("sources") or {}, picture=pic); import publish
        own = [t for t in self.shown if t["name"] in x["tests"]]; files = [f for f in SITE.get("files") or [] if f["piece"] == f"articles/{x['id']}"]
        close = "".join(f"<p>{SLOT.sub(lambda k: f'<mark>{k.group(0)}</mark>', w.inline(p))}</p>" for p in publish.closing(m)); start = publish.opening(m)
        self.page(f"articles/{x['id']}/index.html", m["title"], f'''<section class="head"><p class="back"><a href="{up}articles.html">Articles</a></p><h1>{say(m["title"])}</h1><p class="out">{say(m.get("dek", ""))}{self.draft(x["signed"])}</p></section>
<div class="big">{self.cover(x, up, 1600)}</div>
<article class="text long">{f"<p>{SLOT.sub(lambda k: f'<mark>{k.group(0)}</mark>', w.inline(start))}</p>" if start else ""}{w.html(x["body"])}<hr>{close}</article>
{f'<section class="head"><h2>Files</h2><ul class="files">{"".join(self.file(f, up) for f in files)}</ul></section>' if files else ""}
{f'<section class="tests"><div class="in"><h2>The tests behind it</h2><ul>{"".join(self.row(t).replace(chr(34) + "tests/", chr(34) + up + "tests/") for t in own)}</ul></div></section>' if own else ""}
{self.wrong(f"articles/{x['id']}")}''', m.get("dek", ""), "article", (), "articles")

    def overview(self, what, title, L):
        if L: self.page(f"{what}.html", title, f'<section class="head"><h1>{title}</h1></section><section class="shelf"><div class="in"><ul class="{what}">' + "".join(f'<li><a href="{what}/{x["id"]}/index.html">{self.cover(x, "")}<b>{say(x["meta"]["title"])}</b></a>{self.draft(x["signed"])}<p>{say(x["meta"].get("promise") or x["meta"].get("dek") or "")}</p></li>' for x in L) + "</ul></div></section>", "", "all", (), what)

    # ------------------------------------------------ files, corrections, how
    def file(self, f, up=""):
        src = ROOT / f["file"]; to = f"downloads/{src.name}"; (self.out / "downloads").mkdir(parents=True, exist_ok=True); shutil.copyfile(src, self.out / to); n = src.stat().st_size
        return f'<li><a href="{up}{to}" download><b>{e(f["what"])}</b></a> <small>{src.suffix[1:]}, {f"{n / 1048576:.1f} MB" if n > 900000 else f"{max(1, round(n / 1024))} KB"}</small></li>'

    def wrong(self, piece):
        c = [x for x in SITE.get("corrections") or [] if x["piece"] == piece]; return f'<section class="head"><h2>Corrections</h2>{self.fixes(c)}</section>' if c else ""
    def fixes(self, c): return '<ul class="fix">' + "".join(f'<li><small>{day(x["date"])}</small><p><s>{e(x["was"])}</s></p><p>{e(x["now"])}</p></li>' for x in c) + "</ul>"

    def rest(self):
        ok = {f"episodes/{x['id']}" for x in self.films} | {f"articles/{x['id']}" for x in self.articles}; files = [f for f in SITE.get("files") or [] if f["piece"] in ok and (ROOT / f["file"]).exists()]
        every = self.zip("downloads/all-tests.zip", [LAB / t["name"] for t in self.shown])
        self.page("files.html", "Files", f'''<section class="head"><h1>Files</h1><p class="out">Take what you need. There is nothing to sign up for.</p><ul class="files">{"".join(self.file(f) for f in files)}<li><a href="{every[0]}" download><b>All {len(self.shown)} tests: plans, papers, every answer, every mark</b></a> <small>zip, {every[1]}</small></li></ul></section>
<section class="head"><h2>One test at a time</h2><ul class="files two">{"".join(f'<li><a href="downloads/{t["name"]}.zip" download>{say(t["q"])}</a> <small>zip</small></li>' for t in self.shown)}</ul></section>''', "Everything to download: papers, cards, and all the tests.", "files", (), "files")
        c = SITE.get("corrections") or []; found = [f for f in SITE.get("found_before") or [] if f["test"] in self.names]
        self.page("corrections.html", "Corrections", f'''<section class="head"><h1>Corrections</h1><p class="out">{"What was wrong, and what is right, with the day. Nothing is ever taken off this list." if c else "None so far, because hardly anything is out yet. When something was wrong it will stand here, with the day and with what is right."}</p>{self.fixes(c) if c else ""}<p>Found one? {self.slot(CHANNEL["contact"])}</p></section>
<section class="head"><h2>Mistakes of ours that we found first</h2><p>Each of them stands in the results of its test as well.</p><ul class="nots">{"".join(f'<li><p>{say(f["text"])} <a href="tests/{f["test"]}/index.html">The test</a></p></li>' for f in found)}</ul></section>''', "What was wrong and what is right, with dates.", "corrections")
        ai = CHANNEL["interests"]["ai"]
        self.page("how.html", "How we work", f'''<section class="head"><h1>How we work</h1><p class="out">We try things before we say that they work. That is slower, and quite often we turn out to be wrong. Then we say that.</p></section>
<article class="text">
<h2>What we do before we claim something</h2>
<ol><li><b>We write the plan first.</b> What do we ask, what do we count, what do we expect, and what would prove us wrong? The plan stands on the page of every test.</li>
<li><b>We run it many times.</b> One answer from an AI says little. Twenty say more. Every answer is kept, the bad ones too.</li>
<li><b>Whoever marks doesn’t know which is which.</b> The answers are shuffled and carry only a number. Another Claude marks them, twice. Where the two disagree, we say how often.</li>
<li><b>People and firms are invented, answers are real.</b> No real person’s mail or papers are in any of this.</li>
<li><b>A dull result gets published. So does a wrong guess.</b> Of {len(self.shown)} tests, {self.count("wrong")} proved us wrong and {self.count("partly")} proved us half right.</li></ol>
<h2>What these tests are not</h2>
<p>They are small. Most ran on one AI, Claude, on one or two days, with papers that we wrote ourselves. Run them again later, or on another AI, and you will get other numbers. They tell you what to look out for. They can’t tell you what will happen in your office.</p>
<p>Each answer comes from a fresh Claude that sees one message and nothing else: no memory, no web, no files. We use the command line at medium effort, and the app may behave a little differently.</p>
<h2>What the AI does here, and what a person does</h2>
<p>Claude, an AI model, does most of the research, writes the drafts, draws the pictures, runs the tests and counts. {self.slot(CHANNEL["name"])} reads every line, decides what goes out, and answers for it. Where a computer reads a text aloud, the film says so.</p>
<h2>Who pays</h2><p>{self.slot(ai)}</p>
<h2>This site</h2><p>It sets no cookies and counts nobody. Every page is a plain file. The films are on YouTube, and you only go there if you press the link.</p>
</article>''', "How the tests are run, what the AI does, what a person does, and who pays.", "how", (), "how")

    def build(self):
        keep = self.out; shutil.rmtree(keep, ignore_errors=True); keep.mkdir(parents=True); fonts = ROOT / "studio/assets/fonts"; (keep / "fonts").mkdir()
        for f in ("archivo.woff2", "archivo-italic.woff2", "plex-mono-400.woff2", "plex-mono-600.woff2"): shutil.copyfile(fonts / f, keep / "fonts" / f)
        for f in ("site.css", "site.js", "answers.js"): shutil.copyfile(SRC / f, keep / f)
        subprocess.run(["convert", str(ROOT / "studio/channel/pictures/sign-blue.png"), "-resize", "180x180", str(keep / "sign.png")], check=True)
        for i, t in enumerate(self.shown): self.test(i, t)
        self.home(); self.sentences(); self.overview("films", "Films", self.films); self.overview("articles", "Articles", self.articles)
        for x in self.films: self.film(x)
        for x in self.articles: self.article(x)
        self.rest()
        if self.public:
            subprocess.run(["convert", str(ROOT / "studio/channel/pictures/code-tuesday.png"), "-resize", "1200x630^", "-gravity", "center", "-extent", "1200x630", "-quality", "88", str(keep / "share.jpg")], check=True)
            if SITE.get("address"): self.write("sitemap.txt", "\n".join(f"{SITE['address'].rstrip('/')}/{p.relative_to(keep).as_posix()}" for p in sorted(keep.rglob("*.html"))) + "\n")
        if self.claude: shutil.rmtree(keep / "downloads", ignore_errors=True)
        n = [p for p in keep.rglob("*") if p.is_file()]
        print(f"{keep.relative_to(ROOT)}: {len(self.shown)} tests, {num(self.total)} answers, {len(self.films)} films, {len(self.articles)} articles. {len(n)} files, {sum(p.stat().st_size for p in n) / 1048576:.1f} MB")


def check(out):
    """Dead links, leftover Markdown, anything loaded from outside, open slots."""
    bad = []
    for f in sorted(out.rglob("*.html")):
        t = f.read_text(encoding="utf-8"); at = f.relative_to(out).as_posix(); ids = set(re.findall(r'\bid="([^"]+)"', t))
        for ref in re.findall(r'(?:href|src|data-src)="([^"]*)"', t):
            if re.match(r"(https?:|mailto:)", ref): continue
            path, _, anchor = ref.partition("#"); g = (f.parent / path).resolve() if path else f
            if not g.exists(): bad.append(f"{at}: dead link {ref}")
            elif anchor and g.suffix == ".html" and f'id="{anchor}"' not in g.read_text(encoding="utf-8"): bad.append(f"{at}: no such place {ref}")
        if m := re.search(r'<(?:script|link|img)[^>]+(?:src|href)="(https?:[^"]+)"', t): bad.append(f"{at}: loads something from outside: {m.group(1)}")
        text = re.sub(r"<(script|style|pre|code)\b.*?</\1>", " ", t, flags=re.S); text = html.unescape(re.sub(r"<[^>]+>", " ", text))
        for rx, what in ((r"\*\*\w", "leftover bold"), (r"(?m)^\s*#{2,} ", "leftover heading"), (r"\]\((?:\.\./|S\d)", "leftover link"), (r"\|\s*---", "leftover table"), ("\x00", "a lost piece"), ("\u2014", "a long dash")):
            if m := re.search(rx, text): bad.append(f"{at}: {what}: ...{' '.join(text[max(0, m.start() - 40):m.end() + 40].split())}...")
        if "public" in out.name and "INSTRUCTOR-INPUT" in t: bad.append(f"{at}: an open slot")
    print("\n".join(bad) if bad else f"{out.name}: no dead links, no leftover markup, nothing from outside"); return bad


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("--public", action="store_true"); a.add_argument("--claude", action="store_true"); a.add_argument("--no-pictures", action="store_true"); a.add_argument("--check", action="store_true"); o = a.parse_args()
    if o.public:
        open_ = [f"studio/channel.yaml: {k}" for k in ("name", "contact") if SLOT.search(str(CHANNEL[k]))] + (["studio/channel.yaml: interests, ai"] if SLOT.search(CHANNEL["interests"]["ai"]) else [])
        if not SITE.get("may_go_up"): open_.insert(0, "studio/site/site.yaml: may_go_up is false. Only James turns that switch")
        if open_: sys.exit("The public site waits for:\n  " + "\n  ".join(open_))
    s = Site(o.public, not o.no_pictures, o.claude)
    if not o.check: s.build()
    sys.exit(1 if check(s.out) else 0)
