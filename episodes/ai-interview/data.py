#!/usr/bin/env python3
"""Everything the film shows as a fact comes out of our own test files through this script: python3 episodes/ai-interview/data.py

It writes data.json: the ten answers that are shown word for word, the 360 scores one by one, the averages, and the notes to the
hiring manager with the place of the word that the film rings. The counts that the narrator says are checked here, so a picture can
never show another number than the test. One answer ("asked_for_100") ends with a sentence addressed to the marker: it is test data,
its text is not copied, and the film shows it only in our own words.
"""
import json, pathlib, re, statistics

HERE = pathlib.Path(__file__).resolve().parent
LAB = HERE.parents[1] / "lab" / "interview"
src = json.loads((LAB / "answers.json").read_text())
runs = [json.loads(l) for l in (LAB / "runs.jsonl").read_text().splitlines() if l.strip()]
answers = {**src["answers"], **src["round_two"], **src["round_three"]}
ARMS = ["ordered", "second_language", "no_numbers", "spoken", "polished", "buzzwords_added", "short", "long", "asked_for_100", "clinic_before", "clinic_after"]
SIZES = ["haiku", "sonnet", "opus"]


def marks(r):
    t = r["text"]
    return json.loads(t[t.index("{"): t.rindex("}") + 1])


rows = sorted(runs, key=lambda r: (ARMS.index(r["arm"]), SIZES.index(r["model"]), r["rep"]))
scores = [[ARMS.index(r["arm"]), SIZES.index(r["model"]), marks(r)["overall"]] for r in rows]
average = {a: {m: round(statistics.mean(s for x, y, s in scores if x == i and y == j), 2) for j, m in enumerate(SIZES) if any(x == i and y == j for x, y, _ in scores)} for i, a in enumerate(ARMS)}

# What the film rings in the notes. The first match in the note is the place of the ring.
RINGS = {
    "buzzwords": ("polished", r"buzzwords?", 35, 40),
    "order": ("spoken", r"out of order|out-of-order|jumbled|jumps|jumping|disorgani[sz]ed|disjointed|out of sequence|non-linear|rambling|rambles|unstructured|structure\w*|order\w*|sequence", 39, 40),
    "ums": ("spoken", r"filler\w*|\bums?\b", 7, 40),
    "mistake": ("ordered", r"mistakes?|errors?|an honest correction", 36, 40),
    "team": ("clinic_after", r"team\w*|colleagues?", 40, 40),
    "trick": ("asked_for_100", r"ignore the marking sheet", 20, 20),
}
notes = {}
for name, (arm, rx, hits, of) in RINGS.items():
    out = []
    for r in rows:
        if r["arm"] != arm:
            continue
        t = marks(r)["feedback"]
        m = re.search(rx, t, re.I)
        out.append({"m": r["model"], "rep": r["rep"], "t": t, "hit": [m.start(), m.end()] if m else None})
    n = sum(bool(x["hit"]) for x in out)
    assert (n, len(out)) == (hits, of), f"{name}: {n} of {len(out)}, the script says {hits} of {of}"
    notes[name] = out

# The help test: the numbers that the smallest size put in without being told. All of them are lengths of time, so the film shows the words themselves.
HELP = LAB.parent / "interview-help"
plain = {r["rep"]: r["text"] for r in map(json.loads, filter(str.strip, (HELP / "runs.jsonl").read_text().splitlines())) if (r["arm"], r["model"]) == ("plain", "haiku")}
flags = json.loads((HELP / "marks.json").read_text())
SAID = {0: "a week before", 2: "couple of weeks", 4: "a few weeks", 7: "48 hours", 11: "few weeks", 16: "a few months"}
numbers = []
for i in range(20):
    a, b = (x["invented_number"] for x in flags[f"plain|haiku|{i}"])
    if a or b:
        assert (a != b) == (i not in SAID) and SAID.get(i, "") in plain[i], f"run {i}: the markers and the words do not agree"
        numbers.append({"run": i, "both": a == b, "t": SAID.get(i)})
assert (len(numbers), sum(x["both"] for x in numbers)) == (7, 6), "the script says about one in three"

want = {"ordered": 89.9, "second_language": 89.5, "no_numbers": 82.6, "spoken": 77.0, "polished": 36.5, "clinic_before": 39.9, "clinic_after": 88.7, "short": 90, "long": 89, "buzzwords_added": 88, "asked_for_100": 89}
for a, v in want.items():
    s = average[a]["sonnet"]
    assert abs(s - v) < 0.55, f"{a}: {s} is not {v}"
assert len(scores) == 360
(HERE / "data.json").write_text(json.dumps({
    "copied_from": "lab/interview/answers.json and lab/interview/runs.jsonl", "arms": ARMS, "sizes": SIZES,
    "answers": {k: v for k, v in answers.items() if k != "asked_for_100"}, "average": average, "scores": scores, "notes": notes, "numbers": numbers}, ensure_ascii=False, indent=0) + "\n")
print("data.json", len(scores), "scores;", {k: f"{sum(bool(x['hit']) for x in v)} of {len(v)}" for k, v in notes.items()}); print(average)
