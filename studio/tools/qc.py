#!/usr/bin/env python3
"""Editorial and release gate for studio films and studio courses.

    python3 studio/tools/qc.py episodes/<slug>                 # one film
    python3 studio/tools/qc.py --course courses/<slug>         # a course whose lectures are studio folders
    ... --release                                              # also check the finished mp4, sound and captions

Same promise as pipeline/qc.py, which hands studio courses to this file. FAIL blocks publishing; WARN is craft.
`verified: false` always fails: only the instructor signs a script off. Front matter it reads:

    id, title, verified, duration_target (minutes), allow: [words the dictionary does not know],
    sources: {S1: {what, url, accessed}}      and in a scene:  > source: S1, S4     or  > made-up data

A scene that says a number must name its source, or say that the data is made up.
"""
from __future__ import annotations

import argparse, json, re, statistics, subprocess, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "pipeline"), str(ROOT / "studio/audio")]
import qc as old                                                     # noqa: E402  shared rules live in the original gate
import captions as cap                                               # noqa: E402

FILE = re.compile(r"\b[\w-]+\.(?:txt|csv|pdf|xlsx|docx|pptx|zip|md|json|html)\b|\b(?:[\w-]+\.)+(?:com|ai|org|net|io|uk|eu)\b(?:/[\w./-]*)?")
TELLS = re.compile(r"\b(here'?s the (thing|kicker|twist|catch|part)|let that sink in|buckle up|dive (in|into|deeper)|deep dive|let'?s unpack|in a world where|at the end of the day|"
                   r"the bottom line|seamless(ly)?|supercharge\w*|skyrocket\w*|mind-?blowing|leverage[sd]?|harness(ing)?|robust|elevate|landscape|realm|navigat(e|ing) the|"
                   r"cutting-edge|next level|secret sauce|quietly (chang|revolution|replac)\w*|the (future|truth) is|spoiler alert|stay tuned|without further ado|smash that)\b", re.I)
NOT_BUT = re.compile(r"\b(?:is|are|was|were|it's|that's|this is)(?:n't| not) (?:just |only |merely |simply |about )?[^.?!]{2,60}[.;,] (?:it's|it is|they're|that's|this is|it was) ", re.I)
NO_NO_JUST = re.compile(r"\bNo [^.?!]{2,30}\. No [^.?!]{2,30}\. (?:Just|Only) ")
NUMBER = re.compile(r"(?<![A-Za-z0-9])(?:[$£€]\s?)?\d[\d,.]*\s?(?:%|percent|per cent|million|billion|trillion|thousand|years?|people|jobs|hours?|dollars|times)?|\b(?:half|third|quarter|double|triple)\s+(?:of|the)\b", re.I)
DASH = re.compile("[\u2013\u2014]")


def parse(f: Path):
    raw = f.read_text(encoding="utf-8"); m = re.match(r"^---\s*\n(.*?)\n---\s*\n", raw, re.S); meta = yaml.safe_load(m.group(1)) if m else {}; scenes, cur = [], None
    for line in (raw[m.end():] if m else raw).splitlines():
        h = re.match(r"^##\s+([\w-]+)", line)
        if h: cur = dict(id=h.group(1), text=[], notes=[]); scenes.append(cur)
        elif cur is not None and line.startswith(">"): cur["notes"].append(line[1:].strip())
        elif cur is not None: cur["text"].append(line)
    for s in scenes:
        t = "\n".join(s["text"]); t = re.sub(r"\[\[[\w-]+\]\]|\[pause [\d.]+\]|\[beat\]", " ", t); s["say"] = " ".join(re.sub(r"\{([^|{}]*)\|[^{}]*\}", r"\1", t).split())
    return raw, meta or {}, scenes


def check_script(folder: Path, rep, course=None):
    f = folder / "script.md"
    if not f.exists(): rep.fail(f"[{folder.name}] no script.md"); return None
    raw, meta, scenes = parse(f); tag = f"[{meta.get('id', folder.name)}]"; say = " ".join(s["say"] for s in scenes); words = say.split(); build = folder / "build"
    if not meta.get("verified"): rep.fail(f"{tag} verified: false. The instructor has not signed off this script.")
    for k in ("INSTRUCTOR-INPUT", "SCREENSHOT-NEEDED"):
        if f"[{k}" in raw: rep.fail(f"{tag} has {raw.count('[' + k)} open [{k}] marker(s).")
    if DASH.search(say) or DASH.search(str(meta.get("title", ""))): rep.fail(f"{tag} long dash in narration or title. Use a full stop, a colon or brackets.")
    for rx, what in ((old.FILLER, "filler"), (TELLS, "stock phrase")):
        hit = sorted({m.group(0).lower() for m in rx.finditer(say)})
        if hit: rep.warn(f"{tag} {what}: {', '.join(hit)}")
    n = len(NOT_BUT.findall(say))
    if n > 1: rep.warn(f"{tag} the 'it is not X, it is Y' turn appears {n} times. Once is a point, twice is a tic.")
    if NO_NO_JUST.search(say): rep.warn(f"{tag} 'No X. No Y. Just Z.' reads as generated.")
    sentences = cap.split_sentences(re.sub(r'([.!?])(["”])(?=\s)', r'\2\1', say))        # a full stop inside a closing quotation mark ends a sentence, too
    sent = [len(q.split()) for q in sentences if q.split()]
    if len(sent) > 4:
        if statistics.stdev(sent) < old.MIN_SENTENCE_STDEV: rep.warn(f"{tag} sentence lengths hardly vary (stdev {statistics.stdev(sent):.1f}).")
        if statistics.mean(sent) > 15: rep.warn(f"{tag} average sentence is {statistics.mean(sent):.0f} words. Spoken English sits near 10 to 13.")
        long = [q for q in sentences if len(q.split()) > 34]
        if long: rep.warn(f"{tag} {len(long)} sentence(s) too long to say in one breath, first: \"{long[0][:90]}...\"")
    if words:
        rate = len(old._YOU.findall(say)) / len(words) * 100
        if rate < old.MIN_YOU_PER_100_WORDS: rep.warn(f"{tag} {rate:.1f} 'you' per 100 words. Talk to the viewer.")
        if len(words) > 500 and "?" not in say: rep.warn(f"{tag} no question anywhere in the narration.")
    src = meta.get("sources") or {}
    for s in scenes:
        note = " ".join(s["notes"]).lower(); nums = [m.group(0).strip() for m in NUMBER.finditer(s["say"]) if re.search(r"\d{2,}|%|percent|million|billion|half|third|quarter", m.group(0))]
        if nums and not re.search(r"\bsource\b|\bS\d+\b|made-up|demo", note, re.I): rep.warn(f"{tag} scene '{s['id']}' says {', '.join(nums[:4])} without a '> source:' note.")
        for ref in re.findall(r"\bS\d+\b", " ".join(s["notes"])):
            if ref not in src: rep.fail(f"{tag} scene '{s['id']}' cites {ref}, which is not in the front matter.")
    for k, v in src.items():
        if not (isinstance(v, dict) and v.get("what") and (v.get("url") or v.get("where"))): rep.fail(f"{tag} source {k} needs `what` and `url`.")
    allow = {str(w).lower() for w in (meta.get("allow") or []) + ((course or {}).get("allow") or [])}
    timing = json.loads((build / "timing.json").read_text()) if (build / "timing.json").exists() else None
    mins = timing["duration"] / 60 if timing else len(words) / 158
    if meta.get("duration_target") and abs(mins - float(meta["duration_target"])) > 2: rep.warn(f"{tag} runs {mins:.1f} min against a target of {meta['duration_target']}.")
    if course and mins > old.MAX_LECTURE_MINUTES: rep.warn(f"{tag} {mins:.1f} min. Split anything over {old.MAX_LECTURE_MINUTES}.")
    if timing and timing.get("voice", {}).get("engine") in ("silent", None): rep.warn(f"{tag} timing is estimated, not spoken yet.")
    screen = json.loads((build / "screen.json").read_text()) if (build / "screen.json").exists() else {}
    texts = [t for v in screen.values() for t in v]
    # pieces of one line are separate strings on screen, so join each scene before comparing it with the voice.
    # reads: [scene] in the front matter names the scenes in which a line to copy is read out on purpose
    for s in scenes:
        shown = " ".join(screen.get(s["id"], []))
        if s["id"] not in (meta.get("reads") or []) and len(shown.split()) > 14 and old._overlap(s["say"], shown) > old.MAX_NARRATION_SLIDE_OVERLAP: rep.warn(f"{tag} scene '{s['id']}' puts its narration on screen ({old._overlap(s['say'], shown):.0%} of the phrases).")
    if any(DASH.search(t) for t in texts): rep.fail(f"{tag} long dash in on-screen text: {next(t for t in texts if DASH.search(t))!r}")
    # not ours to spell: file names, a line while it is being typed, and whatever was copied letter for letter into assets/ (notes, messages, saved answers)
    drawn = "\n".join([say] + [f.read_text(encoding="utf-8") for f in folder.glob("*.js")])       # a line that is still being typed when the scene ends stands in full in the voice or in the code
    typing = lambda t: len(t) > 8 and any(drawn[i + len(t):i + len(t) + 1].isalpha() for i in [drawn.find(t)] if i >= 0)
    whole = [t for v in screen.values() for t in v if not any(o != t and o.startswith(t) for o in v) and not typing(t)]
    copied = {w.lower() for f in (folder / "assets").glob("*") if f.suffix in (".txt", ".csv", ".json", ".md") for w in re.findall(r"[^\W\d_]+", f.read_text(encoding="utf-8"))}
    bad = {w for w in old._spellcheck([FILE.sub(" ", t) for t in [say] + whole], "en_GB") if w.lower() not in allow | copied and not w[:1].isupper()}
    if bad: rep.fail(f"{tag} spelling [en_GB] (fix, or list under allow:): {', '.join(sorted(bad)[:20])}")
    return dict(id=str(meta.get("id", folder.name)), tag=tag, minutes=mins, words=len(words), folder=folder, voiced=bool(timing))


def check_film(e, rep, lo=-17.0, hi=-13.0):
    """The finished file, against what Udemy and YouTube need."""
    b, tag = e["folder"] / "build", e["tag"]; mp4 = next((p for p in (b / f"{e['folder'].name}.mp4", *sorted(b.glob("*.mp4"))) if p.exists() and "draft" not in p.name), None)
    if not mp4: rep.fail(f"{tag} no finished mp4 in build/."); return 0
    i = old.probe(mp4)
    if (i.get("height") or 0) < 1080: rep.fail(f"{tag} {i.get('width')}x{i.get('height')}: below 1080p.")
    if abs((i.get("width") or 16) / (i.get("height") or 9) - 16 / 9) > 0.02: rep.fail(f"{tag} not 16:9.")
    if (i.get("channels") or 0) < 2: rep.fail(f"{tag} sound is not stereo.")
    m = old.measure_loudness(mp4) or {}
    if m and not lo <= m.get("input_i", -14) <= hi: rep.warn(f"{tag} loudness {m['input_i']:.1f} LUFS, wanted {lo} to {hi}.")
    if m and m.get("input_tp", -9) > -0.7: rep.fail(f"{tag} true peak {m['input_tp']:.1f} dB will clip.")
    if not (b / "captions.srt").exists(): rep.fail(f"{tag} no captions.srt.")
    timing = json.loads((b / "timing.json").read_text()) if (b / "timing.json").exists() else {}
    if timing.get("standin"): rep.fail(f"{tag} the recording misses {len(timing['standin'])} passage(s), read by the stand-in voice: {', '.join(map(str, timing['standin'][:8]))}.")
    if not (b / "mix.wav").exists(): rep.warn(f"{tag} rendered without a mixed soundtrack.")
    c = json.loads((b / "check.json").read_text()) if (b / "check.json").exists() else None; low, high = (150, 195) if hi == -14.0 else (165, 210)
    if c is None: rep.warn(f"{tag} the voice was never checked. Run voice.py --check.")
    else:
        if c["word_error"] > 0.04: rep.warn(f"{tag} the recogniser disagrees with {c['word_error']:.1%} of the words. Read its list.")
        if c["pitch_spread"] < 2.4: rep.warn(f"{tag} the pitch moves only {c['pitch_spread']} semitones: listen for a flat reading.")
        if not low <= c["wpm_talking"] <= high: rep.warn(f"{tag} {c['wpm_talking']} words a minute while talking, wanted {low} to {high}.")
    return float(i.get("duration") or 0)


def check_practice(path: Path, course, rep):
    """practice.yaml: quizzes, assignments, one line about each lecture. The flaws that give an answer away are checked, too."""
    f = path / "practice.yaml"
    if not f.exists(): return
    p = yaml.safe_load(f.read_text(encoding="utf-8")); ids = {str(l["id"]) for s in course.get("sections", []) for l in s.get("lectures", [])}; texts, spots, longest, n = [], [], 0, 0
    def walk(x): [walk(v) for v in (x.values() if isinstance(x, dict) else x)] if isinstance(x, (dict, list)) else texts.append(x) if isinstance(x, str) else None
    walk(p); say = " ".join(texts)
    for lid in set(re.findall(r"\{(\d+\.\d+)\}", say)) | {str(k) for k in p.get("about") or {}}:
        if lid not in ids: rep.fail(f"[practice] speaks of lecture {lid}, which is not in course.yaml.")
    for sid, s in (p.get("sections") or {}).items():
        for i, q in enumerate((s.get("quiz") or {}).get("questions", []), 1):
            tag, o = f"[practice {sid}, question {i}]", q["options"]; right = [k for k, x in enumerate(o) if x.get("right")]; n += 1
            if len(right) != 1: rep.fail(f"{tag} has {len(right)} right answers; it needs exactly one."); continue
            if len(o) < 3 or not all(x.get("why") for x in o): rep.fail(f"{tag} needs three or more answers, each with its reason.")
            spots.append(right[0]); longest += len(o[right[0]]["a"]) == max(len(x["a"]) for x in o)
        a = s.get("assignment")
        if a and not (1 <= len(a.get("questions") or []) <= 12 and a.get("solution")): rep.fail(f"[practice {sid}] an assignment needs 1 to 12 questions and a worked solution.")
        for name in (a or {}).get("files") or []:
            if not ((path / "artifacts" / name).exists() or list((path / "artifacts").glob(f"*/{name}"))): rep.fail(f"[practice {sid}] the file {name} does not exist.")
        if not s.get("quiz") or not a: rep.warn(f"[practice {sid}] has no {'quiz' if a else 'assignment'} yet.")
    if n > 7 and max(spots.count(k) for k in set(spots)) > 0.45 * n: rep.warn("[practice] the right answer stands in the same place too often: " + ", ".join(f"{'abcdef'[k]} {spots.count(k)}" for k in sorted(set(spots))))
    if n > 7 and longest > 0.5 * n: rep.warn(f"[practice] in {longest} of {n} questions the right answer is the longest one. That gives it away.")
    if DASH.search(say): rep.fail("[practice] long dash. Use a full stop, a colon or brackets.")
    hit = sorted({m.group(0).lower() for rx in (old.FILLER, TELLS) for m in rx.finditer(say)})
    if hit: rep.warn(f"[practice] stock phrase: {', '.join(hit)}")
    allow = {str(w).lower() for w in course.get("allow") or []}; bad = {w for w in old._spellcheck([FILE.sub(" ", t) for t in texts], "en_GB") if w.lower() not in allow and not w[:1].isupper()}
    if bad: rep.fail(f"[practice] spelling [en_GB]: {', '.join(sorted(bad)[:20])}")
    print(f"\n  practice: {n} questions in {len(p.get('sections') or {})} sections, right answers at " + ", ".join(f"{'abcdef'[k]} {spots.count(k)}" for k in sorted(set(spots))) + f", longest one right {longest} times")


def report(rep):
    print()
    for w in rep.warns: print("  WARN ", w)
    for f in rep.fails: print("  FAIL ", f)
    print(f"\n  {len(rep.fails)} fail · {len(rep.warns)} warn\n" + ("  NOT ready to publish.\n" if rep.fails else "  Passes the gate.\n")); return 1 if rep.fails else 0


def run_course(path: Path, release=False):
    rep = old.Report(); course = yaml.safe_load((path / "course.yaml").read_text(encoding="utf-8")); old.check_policy(course, rep); done = []
    if "[INSTRUCTOR-INPUT" in str(course.get("description", "")): rep.fail("the landing copy still has an open [INSTRUCTOR-INPUT] marker. Only James can fill it.")
    if len(str(course.get("title", ""))) > 60: rep.fail(f"title is {len(course['title'])} characters; Udemy allows 60.")
    if len(str(course.get("subtitle", ""))) > 120: rep.fail(f"subtitle is {len(course['subtitle'])} characters; Udemy allows 120.")
    folders = {p.name.split("-")[0]: p for p in sorted((path / "lectures").iterdir()) if p.is_dir()} if (path / "lectures").exists() else {}
    plan = [(str(l["id"]), l) for s in course.get("sections", []) for l in s.get("lectures", [])]
    for lid, l in plan:
        if lid in folders:
            e = check_script(folders[lid], rep, course)
            if e: done.append(e)
        elif l.get("status") != "planned": rep.fail(f"[{lid}] is in course.yaml but has no folder in lectures/.")
    first = course.get("first_edition")           # a smaller course that can go on sale while the rest is made
    if first:
        got = [e for e in done if e["id"] in first["lectures"]]; names = {lid for lid, _ in plan}
        for k, most in (("title", 60), ("subtitle", 120)):
            if len(str(first.get(k, ""))) > most: rep.fail(f"first edition: {k} is {len(first[k])} characters; Udemy allows {most}.")
        old.check_policy({**course, **{k: first[k] for k in ("description", "outcomes") if k in first}}, rep)
        if set(first["lectures"]) - names: rep.fail(f"first edition: unknown lectures {sorted(set(first['lectures']) - names)}.")
        print(f"\n  first edition: {len(got)} of {len(first['lectures'])} lectures written, {sum(e['voiced'] for e in got)} recorded, {sum(e['minutes'] for e in got):.0f} minutes")
    check_practice(path, course, rep)
    for a in course.get("artifacts", []):
        f = a.get("file") if isinstance(a, dict) else None
        if f and not ((path / f).exists() or (path / "artifacts" / f).exists()): rep.fail(f"artifact missing: {f}")
    if release:
        total = sum(check_film(e, rep, -18.0, -14.0) for e in done)
        if len(done) < old.MIN_LECTURES or total / 60 < old.MIN_TOTAL_MINUTES: rep.fail(f"{len(done)} lectures, {total / 60:.0f} min built. Udemy needs {old.MIN_LECTURES} and {old.MIN_TOTAL_MINUTES}.")
    print(f"\n  {course['slug']}: {len(done)} of {len(plan)} lectures written, {sum(e['minutes'] for e in done):.0f} minutes"); return report(rep)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("folders", nargs="*"); ap.add_argument("--course"); ap.add_argument("--release", action="store_true"); a = ap.parse_args()
    if a.course: return run_course(Path(a.course), a.release)
    rep = old.Report()
    for f in map(Path, a.folders):
        plan = f.resolve().parent.parent / "course.yaml"      # a lecture knows the names that its course allows
        e = check_script(f, rep, yaml.safe_load(plan.read_text(encoding="utf-8")) if f.resolve().parent.name == "lectures" and plan.exists() else None)
        if e:
            print(f"  {e['tag']} {e['words']} words, {e['minutes']:.1f} min")
            if a.release: check_film(e, rep)
    return report(rep)


if __name__ == "__main__":
    raise SystemExit(main())
