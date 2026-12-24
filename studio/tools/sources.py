#!/usr/bin/env python3
"""Opens every source of a piece again, and looks for every quotation on the pages it came from.

    python3 studio/tools/sources.py articles/<slug> episodes/<slug> [more folders]
        --save        keep the result as sources.json beside the text (which page, which day, which line stands where)
        --all         also list what was found
        --offline     no network: only compare with what sources.json knows

Run it with --save when a piece is finished, and once more on the day it goes out. The second run says which pages have
changed since, and whether our lines are still on them. The idea comes from James's other project, which checks every
source again each morning before it prints anything.

What it looks for:
  - a quotation inside a link of an article, on that one page:     ["more pain than gain"](S13)
  - `lines:` in the front matter, for words that the piece itself does not quote (a figure, the original of a translation):
        S8: {what: "...", url: "...", lines: ["hij heeft informatie gedeeld over zijn arbeidsrelatie"]}
  - every other quotation of four words or more, on all the pages of the piece, in our own tests and in our research notes.
    Not found means "ask": it may be a line that we wrote ourselves, or a quotation whose source nobody named.

It asks for a page once, gently, under an honest name. A site that refuses is left alone and goes on the list of pages
that a person opens by hand. Nothing on a page is ever treated as an instruction.
"""
from __future__ import annotations

import argparse, html, json, re, subprocess, sys, tempfile, time, unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

import yaml

ROOT = Path(__file__).resolve().parents[2]
NAME = "studio-research/1.0"
TAKEN_BACK = re.compile(r"\b(has|have) been (retracted|withdrawn|superseded)\b|\b(was|were|is|are) (retracted|withdrawn|superseded by)\b|\bno longer (accurate|maintained)\b", re.I)
QUOTE = re.compile(r"\"([^\"\n]*)\"|“([^”\n]*)”")


def words(raw: bytes, kind: str) -> str:
    """The words of a page, or of a PDF."""
    if "pdf" in kind or raw[:5] == b"%PDF-":
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "a.pdf"
            f.write_bytes(raw)
            t = subprocess.run(["pdftotext", "-q", str(f), "-"], capture_output=True, cwd=d).stdout.decode("utf-8", "replace")
        return re.sub(r"-\n(?=[a-z])", "", t)
    t = raw.decode("utf-8", "replace")
    if re.search(r"json|text/plain", kind):
        return t
    t = re.sub(r"(?is)<(script|style|noscript|svg|template)\b.*?</\1>|<!--.*?-->", " ", t)
    return html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"(?i)<(br|/p|/div|/li|/h\d|/t[rdh])\b[^>]*>", " ", t)))


def tight(t: str) -> str:
    """Only letters and digits: spaces, dashes and the shape of quotation marks do not count."""
    return "".join(c for c in unicodedata.normalize("NFKC", t).lower() if c.isalnum())


def fetch(url: str) -> dict:
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / "page"
        r = subprocess.run(["curl", "-sSL", "--compressed", "--max-time", "40", "-A", NAME, "-o", str(out), "-w", "%{http_code} %{content_type}", "--", url], capture_output=True, text=True)
        code, _, kind = r.stdout.partition(" ")
        raw = out.read_bytes() if out.exists() else b""
    status = int(code or 0)
    ok = 200 <= status < 300
    return {"status": status, "ok": ok, "text": words(raw, kind.lower()) if ok else "", "why": r.stderr.strip()[-120:] if not status else ""}


def fetch_all(urls) -> dict:
    """One page at a time from each site, several sites side by side."""
    hosts: dict[str, list[str]] = {}
    for u in urls:
        hosts.setdefault(urlparse(u).netloc, []).append(u)
    got = {}

    def site(us):
        for i, u in enumerate(us):
            if i:
                time.sleep(1.5)
            got[u] = fetch(u)
            if got[u]["status"] == 429:          # asked to slow down: leave the rest of this site for another day
                for x in us[i + 1:]:
                    got[x] = {"status": 429, "ok": False, "text": "", "why": "not asked, because the site said: slow down"}
                return
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(site, hosts.values()))
    return got


def read(folder: Path):
    f = next((folder / n for n in ("article.md", "script.md") if (folder / n).exists()), None)
    if not f:
        sys.exit(f"{folder}: no article.md or script.md")
    m = re.match(r"---\n(.*?)\n---\n(.*)", f.read_text(encoding="utf-8"), re.S)
    return yaml.safe_load(m.group(1)) or {}, m.group(2)


def quoted(t: str) -> list[str]:
    """Pairs are taken from the left, so that a short quotation never turns the words between two others into a third."""
    return [q.strip() for m in QUOTE.finditer(t) if len(tight(q := m.group(1) or m.group(2) or "")) > 11]


def claims(meta, body) -> list[tuple[str, list[str]]]:
    """(the quoted words, the one source they must stand in, or nothing when the piece does not say)."""
    src = {k: v for k, v in (meta.get("sources") or {}).items() if isinstance(v, dict)}
    out: dict[str, list[str]] = {}
    text = re.sub(r"\[\[[^\]]*\]\]|\[(?:pause|beat)[^\]]*\]", "", "\n".join(l for l in body.split("\n") if not l.startswith((">", "## "))))
    text = re.sub(r"\{([^{}|]*)\|[^{}]*\}", r"\1", text)                         # {shown|spoken}: what is shown
    for m in re.finditer(r"\[([^\]]+)\]\(([A-Z]{1,2}\d{1,3})\)", text):
        for q in quoted(m.group(1)):
            if m.group(2) in src:
                out[q] = [m.group(2)]
    for p in re.split(r"\n\s*\n", re.sub(r"\]\([^)]*\)", "", text).replace("[", "")):
        for q in quoted(p):
            if len(q.split()) > 3:
                out.setdefault(q, [])
    for k, v in src.items():
        out.update({q: [k] for q in v.get("lines") or []})
    return list(out.items())


def pieces(q: str) -> list[str]:
    """A quotation with a cut in it counts when each part is there."""
    return [x for x in (tight(p) for p in re.split(r"\[?\.\.\.\]?|\[?…\]?|\[[^\]]*\]", q)) if len(x) > 7] or [tight(q)]


def own_words(*globs) -> str:
    """The words in files of our own, in one long line."""
    return "\n".join(tight(f.read_text(encoding="utf-8", errors="replace").replace("\\n", " ").replace('\\"', '"')) for g in globs for f in ROOT.glob(g))


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("folders", nargs="+")
    a.add_argument("--save", action="store_true")
    a.add_argument("--all", action="store_true")
    a.add_argument("--offline", action="store_true")
    a = a.parse_args()
    jobs = [(Path(f), *read(Path(f))) for f in a.folders]
    urls = {v["url"] for _, m, _ in jobs for v in (m.get("sources") or {}).values() if isinstance(v, dict) and str(v.get("url", "")).startswith("http")}
    pages = {} if a.offline else fetch_all(urls)
    tests = own_words("lab/**/*.jsonl", "lab/**/*.json", "lab/**/*.md", "lab/**/*.txt", "lab/*/make.py", "courses/*/artifacts/**/*.txt", "courses/*/artifacts/**/*.md", "articles/*/test/*")
    notes = own_words("docs/research-2026-12/*.md")
    stop = 0
    for folder, meta, body in jobs:
        src = {k: v for k, v in (meta.get("sources") or {}).items() if isinstance(v, dict) and str(v.get("url", "")).startswith("http")}
        f = folder / "sources.json"
        old = json.loads(f.read_text()) if f.exists() else {}
        hand, gone, moved, open_ = [], [], [], {}
        news = {"checked": date.today().isoformat(), "pages": {}, "lines": []}
        for k, v in src.items():
            p, was = pages.get(v["url"], {"status": 0, "ok": False, "text": "", "why": "not asked"}), (old.get("pages") or {}).get(k) or {}
            n = len(p["text"].split())
            news["pages"][k] = {"url": v["url"], "status": p["status"], "words": n}
            if p["status"] in (404, 410):
                gone.append(k)
            elif not p["ok"] or n < 60:
                hand.append(f"{k} ({p['status'] or p['why'] or 'no answer'}{', almost empty' if p['ok'] else ''})")
            else:
                open_[k] = tight(p["text"])
                if was.get("words", 0) >= 60 and abs(n - was["words"]) > 0.05 * was["words"]:
                    moved.append(f"{k} ({was['words']} words then, {n} now)")
                if m := TAKEN_BACK.search(p["text"]):
                    print(f"  LOOK  [{folder.name}] {k} says: ...{' '.join(p['text'][max(0, m.start() - 70):m.end() + 70].split())}...")
        shut, count = [k for k in src if k not in open_], {"found": 0, "look": 0, "blind": 0, "ask": 0}
        for q, must in claims(meta, body):
            at = next((t for t in (must or open_) if all(x in open_.get(t, "") for x in pieces(q))), None)
            if not at and not must:
                at = next((name for name, t in (("our own test", tests), ("our research notes", notes)) if all(x in t for x in pieces(q))), None)
            was = next((x["stands"] for x in old.get("lines", []) if x["line"] == q), "")
            state = "found" if at else "ask" if not must else "blind" if must[0] in shut else "look"
            count[state] += 1
            news["lines"].append({"line": q, "stands": at or {"ask": "nobody says where", "blind": f"{must and must[0]} would not open", "look": "not on its page"}[state]})
            if state == "look":
                print(f"  LOOK  [{folder.name}] not on {must[0]}: \"{q[:160]}\"" + (f" (it stood there on {old['checked']})" if was == must[0] else ""))
            elif state == "blind":
                print(f"  hand  [{folder.name}] {must[0]} would not open, so nobody has seen: \"{q[:130]}\"")
            elif state == "ask":
                print(f"  ask   [{folder.name}] on none of our pages: \"{q[:130]}\"")
            elif a.all:
                print(f"  ok    [{folder.name}] {at}: {q[:110]}")
        for word, what, why in (("GONE ", gone, "the page is not there any more"), ("hand ", hand, "open these yourself"), ("new  ", moved, f"changed since {old.get('checked')}")):
            if what:
                print(f"  {word} [{folder.name}] {why}: {', '.join(what)}")
        print(f"{folder.name}: {len(open_)} of {len(src)} pages opened. {sum(count.values())} quotations: {count['found']} found word for word, {count['look']} missing from their page, {count['blind']} on a page that would not open, {count['ask']} to ask about.\n")
        stop += len(gone) + count["look"]
        if a.save and not a.offline:
            f.write_text(json.dumps(news, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    sys.exit(1 if stop else 0)


if __name__ == "__main__":
    main()
