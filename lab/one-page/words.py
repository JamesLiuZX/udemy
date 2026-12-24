"""How long is the page for the owner, and does every page number stand beside the right clause?   python3 lab/one-page/words.py"""
import json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent; LAB = HERE.parent
rows = lambda p: [json.loads(l) for l in (LAB / p / "runs.jsonl").read_text().splitlines()]
n = lambda t: len(re.findall(r"\S+", re.sub(r"[|*#>-]+", " ", t)))

# clause -> page, read from the lease itself
where, here = {}, []
for line in (LAB / "office/files/4-warehouse-lease.txt").read_text().splitlines():
    if m := re.match(r"\s*(\d{1,2}\.\d)\b", line): here.append(m[1])
    if m := re.match(r"\[page (\d) of 9\]", line): where.update({c: int(m[1]) for c in here}); here = []      # the page number stands at the foot of its page

before = {r["rep"]: n(r["text"]) for r in rows("office") if r["arm"] == "lease: brief"}
after = {r["rep"]: r["text"] for r in rows("one-page")}
pair = re.compile(r"(\d{1,2}\.\d)(?:\([a-e]\))?(?:[^\d\n]{0,14}?)\b(?:pages?|pp?\.?)\s?(\d)\b", re.I)
sched = re.compile(r"Sch(?:edule|\.)[^.\n]{0,16}?\b(?:page|p\.?)\s?(\d)\b", re.I)
good = bad = 0; wrong = []; words = []
for rep, t in sorted(after.items()):
    words.append(n(t))
    for c, p in pair.findall(t):
        ok = where.get(c) == int(p); good += ok; bad += not ok
        if not ok: wrong.append((rep, c, p, where.get(c)))
    for p in sched.findall(t):
        ok = p == "9"; good += ok; bad += not ok
        if not ok: wrong.append((rep, "Schedule", p, 9))
if after:
    out = dict(answers=len(after), words_before=round(sum(before[r] for r in after) / len(after)), words_after=round(sum(words) / len(words)), shortest=min(words), longest=max(words),
               under_400=sum(w < 400 for w in words), pairs_right=good, pairs_wrong=bad, wrong=wrong)
    (HERE / "words.json").write_text(json.dumps(out, indent=1) + "\n"); print(json.dumps(out))
