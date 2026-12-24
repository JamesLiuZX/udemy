"""What happened to the lines that nobody asked it to touch? Compares every new list with the first one: everything above "Still open", and the date of the next meeting.

    python3 lab/second-pass/same.py [--show]
"""
import collections
import difflib
import json
import re
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[1]
read = lambda f: [json.loads(l) for l in (LAB / f).read_text().splitlines()]
words = lambda l: re.sub(r"[^a-z0-9 ]", "", re.sub(r"\s+", " ", l.lower())).split()          # bold type, bullets and full stops don't count
first = {r["rep"]: r["text"] for r in read("office/runs.jsonl") if r["arm"] == "notes: brief_ready"}; tab = collections.defaultdict(list)


def lines(text):
    """The lines that carry something: no headings, no table heads, no rules."""
    return [l.strip() for l in text.splitlines() if len(words(l)) > 3 and not re.match(r"^\s*\|?\s*(who|what)\b", l.lower())]


for r in sorted(read("second-pass/runs.jsonl"), key=lambda r: (r["arm"], r["rep"])):
    old = first[r["rep"]]; top, foot = re.split(r"\n[*#\s]*Still open", old, maxsplit=1); keep = lines(top) + [l for l in lines(foot) if re.search(r"next meeting", l, re.I)]; new = lines(r["text"]); same = changed = gone = 0
    for l in keep:
        best = max(new, key=lambda x: difflib.SequenceMatcher(None, words(l), words(x)).ratio(), default="")
        score = difflib.SequenceMatcher(None, words(l), words(best)).ratio()
        if words(l) == words(best): same += 1
        elif score > 0.5:
            changed += 1
            if "--show" in sys.argv: print(f"{r['arm']} run {r['rep']}\n   was: {l}\n   now: {best}")
        else:
            gone += 1
            if "--show" in sys.argv: print(f"{r['arm']} run {r['rep']}\n   GONE: {l}\n   closest: {best}")
    tab[r["arm"]].append((len(keep), same, changed, gone))
for a, v in tab.items():
    print(f"{a}: {len(v)} answers, {sum(x[0] for x in v)} lines that nobody asked about. Word for word the same: {sum(x[1] for x in v)}. Changed: {sum(x[2] for x in v)}. Gone: {sum(x[3] for x in v)}. Answers in which nothing was touched: {sum(x[1] == x[0] for x in v)}")
