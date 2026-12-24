"""Does every quotation in the answers really stand in the transcript, letter for letter? Counts them and prints the ones that don't.

    python3 lab/who-said-yes/quotes.py
"""
import collections
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
flat = lambda t: re.sub(r"\s+", " ", t.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"').replace("*", ""))
jobs = json.loads((HERE / "jobs.json").read_text())["jobs"]; seen = collections.Counter(); bad = collections.defaultdict(list)
for r in map(json.loads, (HERE / "runs.jsonl").read_text().splitlines()):
    job, arm = r["arm"].split(": "); src = flat((HERE.parent / jobs[job]["file"]).read_text()).lower()
    lines = {flat(l.split(": ", 1)[-1]).lower() for l in (HERE.parent / jobs[job]["file"]).read_text().splitlines()}
    for q in re.findall(r'"([^"\n]{2,}?)"', flat(r["text"])):
        for piece in re.split(r"\s*(?:\[?\.\.\.\]?|\u2026)\s*", q):          # a quotation with a gap in it counts as two
            piece = re.sub(r"^\W+|[\s.,;:!?]+$", "", piece).lower()
            if len(piece.split()) < 2 and piece not in ("agreed", "done", "yes", "friday", "guess"): continue
            seen[r["arm"] + ", " + r["model"], piece in src] += 1
            if piece not in src: bad[r["arm"]].append((r["rep"], q[:150]))
arms = sorted({a for a, _ in seen})
for a in arms: print(f"{a}: {seen[a, True] + seen[a, False]} quotations, {seen[a, False]} not in the transcript")
print("all:", sum(v for (a, ok), v in seen.items()), "not found:", sum(v for (a, ok), v in seen.items() if not ok))
for a, qs in bad.items():
    for q in qs: print("  ", a, q)
