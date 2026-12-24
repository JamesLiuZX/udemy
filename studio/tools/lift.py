#!/usr/bin/env python3
"""Turn a lecture of the three older courses (slides plus narration, one Markdown file) into a lecture of the studio:
a school-book page that moves with the voice. No director is needed, and no word of the lecture is changed.

    python3 studio/tools/lift.py courses/ai-for-pms/lectures/4.1-*.md      one lecture, or several
    python3 studio/tools/lift.py --course courses/ai-for-pms [--only 4.1,4.2]   a whole course
    python3 studio/tools/make.py --course build/lift/ai-for-pms --only 4.1      then: voice, lint, sound, film

What it writes: build/lift/<course>/lectures/<name>/{script.md, slides.json, scenes.js}. That folder can be thrown away and made again
at any time, so it is not in git. The source stays courses/<course>/lectures/<name>.md, and its sign-off stays there too.

Pictures of its own: a lecture gets better with five to ten pictures that belong to what is being said. They stand in
courses/<course>/pictures/<id>.yaml, one entry each, and are described in studio/kit/lift.js:

    - at: "five people"            # words of the narration (the picture stands from here ...)
      until: "Offline is"          # ... until here. Without it: until the end of the next sentence
      kind: people                 # say, number, slips, people, bars, versus, swap, note, chain, dates, quote, stamp
      n: 5
      labels: [2, 3, 3, 4, 5]

slide: 3 looks for the words only on that slide, n_th: 2 takes the second place at which they are said.
"""
from __future__ import annotations

import argparse, html, json, re, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))
from lecture import parse_lecture          # noqa: E402
import markup                              # noqa: E402

VOICE = {"name": "af_heart", "speed": 0.97, "para": 0.55}
KINDS = {"say", "number", "slips", "people", "bars", "versus", "swap", "note", "chain", "dates", "quote", "stamp", "none"}
norm = lambda w: re.sub(r"[^\w%$'.]", "", w.lower().replace("\u2019", "'")).strip(".'")


def sentences(p: str) -> list:
    """Split at the end of a sentence, but not after 'e.g.', a single capital or a number like 0.4."""
    out, buf = [], []
    for w in p.split():
        buf.append(w)
        if re.search(r"[.!?…][\"'”’)\]]*$", w) and not re.search(r"^(?:[A-Z]|e\.g|i\.e|vs|etc|Mr|Mrs|Ms|Dr|St|No)\.$", w):
            out.append(" ".join(buf)); buf = []
    return out + ([" ".join(buf)] if buf else [])


def passages(p: str, low=19, high=38) -> list:
    """Groups of whole sentences. The voice reads best when it gets 19 to 38 words at a time."""
    out, buf, n = [], [], 0
    for s in sentences(p):
        k = len(s.split())
        if buf and n + k > high: out.append(" ".join(buf)); buf, n = [], 0
        buf.append(s); n += k
    if buf: out.append(" ".join(buf))
    if len(out) > 1 and len(out[-1].split()) < 8 and len((out[-2] + " " + out[-1]).split()) <= high + 8: out[-2:] = [out[-2] + " " + out[-1]]
    return out


def script_text(narration: str) -> str:
    """The narration of one slide in the form that studio/audio/script.py reads."""
    t = narration.replace("[pause]", "[pause 0.7]")
    t = re.sub(r"(?m)^>", " ", t); t = re.sub(r"[*_`]{1,2}([^*_`]+)[*_`]{1,2}", r"\1", t)
    paras = [" ".join(p.split()) for p in re.split(r"\n\s*\n", t) if p.strip()]
    return "\n\n".join(" [pause 0.2] ".join(passages(p)) for p in paras)


def cells(rows):
    return [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]


def slide(i, s, pics):
    """One slide as data. The page is laid out in the browser, where words can be measured."""
    d = dict(id=f"s{i:02d}", layout=s.layout, kicker=s.meta.get("kicker", ""), lead="", heading="", figcap=s.meta.get("figcap", ""), num=str(s.meta.get("sec_num", "")), who=s.meta.get("attrib", ""), html="", figure=None, mermaid=None)
    body = s.body
    m = re.search(r"(?m)^#{1,3}\s+(.*(?:\n(?![\s]*$|[#\-*|>:`\d]).*)*)", body)
    if m and s.layout not in ("two-col",) or m and body.lstrip().startswith("#"):
        d["heading"] = markup._inline(" ".join(m.group(1).split())); body = body[:m.start()] + body[m.end():]
    if s.meta.get("lead"): d["lead"] = markup._inline(s.meta["lead"])
    f = re.search(r"(?s)```figure\n(.*?)```", body)
    if f: d["figure"] = yaml.safe_load(f.group(1))
    g = re.search(r"(?s)```mermaid\n(.*?)```", body)
    if g: d["mermaid"] = g.group(1); body = body[:g.start()] + body[g.end():]
    d["html"] = re.sub(r"font-family=\"[^\"]*\"", "", markup.render(body))
    d["pictures"] = pics
    return d


def place_pictures(lec, pics, name):
    """Give every picture to the slide in whose narration its first words stand."""
    out = [[] for _ in lec.slides]; said = [[norm(w) for w in s.narration.split()] for s in lec.slides]; bad = []
    for p in pics or []:
        if p.get("kind") not in KINDS: bad.append(f"{name}: no picture kind '{p.get('kind')}' ({', '.join(sorted(KINDS))})"); continue
        want = [norm(w) for w in str(p.get("at", "")).split()]; n = int(p.get("n_th", 1)); hit = None
        for i, h in enumerate(said):
            if p.get("slide") and int(p["slide"]) != i + 1: continue
            here = [k for k in range(len(h) - len(want) + 1) if h[k:k + len(want)] == want]
            if len(here) >= n: hit = i; p["n_at"] = n; break
            n -= len(here)
        if hit is None or not want: bad.append(f"{name}: '{p.get('at')}' is not said in this lecture"); continue
        out[hit].append({k: v for k, v in p.items() if k not in ("slide", "n_th")})
    return out, bad


def lift(path: Path, course: str):
    lec = parse_lecture(path); out = ROOT / "build/lift" / course / "lectures" / path.stem; out.mkdir(parents=True, exist_ok=True)
    src = ROOT / "courses" / course / "pictures" / f"{lec.id}.yaml"; pics, bad = place_pictures(lec, yaml.safe_load(src.read_text(encoding="utf-8")) if src.exists() else [], src.name)
    slides = [slide(i + 1, s, pics[i]) for i, s in enumerate(lec.slides)]
    front = dict(title=lec.title, kind="lifted", verified=False, look="page", voice=VOICE, carried_from=str(path.relative_to(ROOT)))
    text = "---\n" + yaml.safe_dump(front, sort_keys=False, allow_unicode=True) + "---\n\n"
    for d, s in zip(slides, lec.slides):
        if not s.narration.strip(): bad.append(f"slide {d['id']} has no narration"); continue
        text += f"## {d['id']} {{lead: 0.35, tail: 0.6}}\n\n{script_text(s.narration)}\n\n"
    (out / "script.md").write_text(text, encoding="utf-8")
    (out / "slides.json").write_text(json.dumps(dict(no=lec.id, title=lec.title, slides=[d for d, s in zip(slides, lec.slides) if s.narration.strip()]), ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "scenes.js").write_text("// Written by studio/tools/lift.py. Change the lecture, its pictures file or studio/kit/lift.js, not this file.\nimport { lifted } from 'kit/lift.js';\nexport default await lifted(import.meta.url);\n", encoding="utf-8")
    return out, len(lec.slides), lec.word_count, sum(len(p) for p in pics), bad


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("files", nargs="*"); ap.add_argument("--course"); ap.add_argument("--only"); a = ap.parse_args()
    files = [Path(f).resolve() for f in a.files]
    if a.course: pick = set(a.only.split(",")) if a.only else None; files += [f.resolve() for f in sorted((Path(a.course) / "lectures").glob("*.md")) if not pick or f.name.split("-")[0] in pick]
    if not files: ap.error("name a lecture, or --course")
    wrong = 0
    for f in files:
        course = f.parents[1].name; out, n, words, pics, bad = lift(f, course); wrong += len(bad)
        yml = ROOT / "build/lift" / course / "course.yaml"
        if not yml.exists(): yml.write_text((ROOT / "courses" / course / "course.yaml").read_text(encoding="utf-8"), encoding="utf-8")
        print(f"{out.relative_to(ROOT)}  {n} slides, {words} words, {pics} pictures of its own" + "".join(f"\n  ! {b}" for b in bad))
    return 1 if wrong else 0


if __name__ == "__main__":
    raise SystemExit(main())
