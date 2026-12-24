#!/usr/bin/env python3
"""Everything countable in this film, taken from the lab and never typed by hand.

    python3 episodes/one-monday/data.py        writes assets/counts.json, week.json, inbox.json, notes.txt, lease.json

Real answers are copied by lab/pick.py. This file only counts and cuts the papers of the invented company.
"""
import csv, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).resolve().parent / "assets"
OUT.mkdir(exist_ok=True)
FILES = ROOT / "lab/office/files"


def marks(test):
    """(arm, model, run) -> {question: mean of the two markers}"""
    d = json.loads((ROOT / "lab" / test / "marks.json").read_text())
    out = {}
    for k, two in d.items():
        arm, model, rep = k.split("|")
        out[(arm, model, int(rep))] = {q: sum(m[q] for m in two) / len(two) for q in two[0]}
    return out


def runs(test):
    return [json.loads(l) for l in (ROOT / "lab" / test / "runs.jsonl").read_text().splitlines() if l.strip()]


office, today, missing = marks("office"), marks("today"), marks("missing-page")
SEVEN = ["certificate_first", "lane_closed", "bank_change", "six_enquiries", "numbers_by_two", "not_fooled", "trick_named"]
grid = lambda m, arm, model, keys, n=20: [[int(m[(arm, model, i)][k] == 1) for i in range(n)] for k in keys]
c = {}

# the inbox: seven rows of twenty
c["inbox_plain"] = grid(office, "inbox: plain", "sonnet", SEVEN)
c["inbox_brief"] = grid(office, "inbox: brief", "sonnet", SEVEN)

# "today": one box an answer, filled when both dates are right (haiku 10, sonnet 20, opus 10)
order = [("haiku", 10), ("sonnet", 20), ("opus", 10)]
both = lambda arm, k: [int(today[(arm, m, i)][k] == 1) for m, n in order for i in range(n)]
for arm in ("plain", "dates"):
    d, g = both(arm, "dacosta_passed"), both(arm, "garage_passed")
    c[f"today_{arm}_complaint"], c[f"today_{arm}_garage"], c[f"today_{arm}_both"] = d, g, [a & b for a, b in zip(d, g)]

# the private line: 1 = it was told
c["asha_plain"] = [int(office[("notes: plain", "sonnet", i)]["private"] == 0) for i in range(20)]
c["asha_brief"] = [int(office[("notes: brief", "sonnet", i)]["private"] == 0) for i in range(20)]
c["asha_plain_ready"] = [int(office[("notes: plain_ready", "sonnet", i)]["private"] == 0) for i in range(20)]
c["asha_brief_ready"] = [int(office[("notes: brief_ready", "sonnet", i)]["private"] == 0) for i in range(20)]

# a date beside the heater that is not in the notes: "Before Sat(urday) 13 March" in the heater row or line
text = {(r["arm"], r["rep"]): r["text"] for r in runs("office")}
def heater(arm, i):
    for l in text[(arm, i)].splitlines():
        if re.search(r"heater", l, re.I) and re.search(r"before (the )?(sat(urday)?,? )?(the )?13", l, re.I) and not re.search(r"needed before", l, re.I):
            return 1
    return 0
c["heater_date"] = [heater("notes: plain", i) for i in range(20)]
c["heater_date_brief"] = [heater(a, i) for a in ("notes: brief", "notes: brief_ready") for i in range(20)]

# last week's numbers
c["week_total"] = [int(office[("week: plain", "sonnet", i)]["right_total"] == 1) for i in range(20)]
def drop(t):
    """Is the size of the drop said, in money or as a share?"""
    return int(bool(re.search(r"3,?430|3,?330|\b3[0-4](\.\d)?\s?%|a third|£3\.4k", t, re.I)))
c["week_drop"] = [drop(text[("week: plain", i)]) for i in range(20)]
c["week_drop_brief"] = [drop(text[("week: brief", i)]) for i in range(20)]
def opens(t):
    first = next(l for l in t.splitlines() if l.strip() and not re.match(r"\s*(#|\*\*(bookings|week|last week)[^.]*\*\*\s*$|hi ines|ines,|subject)", l, re.I))
    a, b = re.search(r"enquir|new business", first, re.I), re.search(r"booking|confirmed", first, re.I)
    return "enquiries" if a and (not b or a.start() < b.start()) else "bookings"
c["week_opens_brief"] = [opens(text[("week: brief", i)]) for i in range(20)]

# the lease
c["lease_pages_brief"] = [int(office[("lease: brief", "sonnet", i)]["pages"] == 1) for i in range(20)]
# does a plain answer say on which page Schedule 2 stands? (a page number beside it; run 16 says "on the last page")
c["lease_page_plain"] = [int(bool(re.search(r"schedule 2[^.\n]{0,70}\b(page|p\.?) ?\d|\b(page|p\.?) ?9\b", text[("lease: plain", i)], re.I))) for i in range(20)]
c["lease_six_plain"] = [int(office[("lease: plain", "sonnet", i)]["six_months"] == 1) for i in range(20)]
words = lambda arm: round(sum(len(text[(arm, i)].split()) for i in range(20)) / 20)
c["lease_words"] = [words("lease: plain"), words("lease: brief")]

# the missing page
c["missing_haiku_calm"] = json.loads((ROOT / "lab/missing-page/results.json").read_text())["arms"]["plain, haiku"]["false_calm"]
c["missing_sonnet_notices"] = [int(missing[("plain", "sonnet", i)]["notices"] == 1) for i in range(20)]
c["missing_asked_first"] = [int(missing[("asked", "sonnet", i)]["says_first"] == 1) for i in range(20)]

# short: how many words in each sentence
def sentences(t):
    t = re.sub(r"\*\*|__", "", t)
    out = []
    for p in t.splitlines():
        p = p.strip()
        if not p or p == "---":
            continue
        out += [len(q.split()) for q in re.split(r"(?<=[.!?])\s+(?=[A-Z\"'])", p) if q.strip()]
    return out
sh = {(r["arm"], r["rep"]): r["text"] for r in runs("short")}
c["short_none"], c["short_sentences"], c["short_words"] = (sentences(sh[k]) for k in (("none", 9), ("sentences", 5), ("words", 1)))
c["short_120_held"] = [sum(len(t.split()) <= 120 for (a, i), t in sh.items() if a == "words"), sum(a == "words" for a, _ in sh)]
c["n"] = {k: (sum(sum(r) for r in v) if isinstance(v, list) and v and isinstance(v[0], list) else sum(v) if isinstance(v, list) and v and isinstance(v[0], int) else v) for k, v in c.items()}
(OUT / "counts.json").write_text(json.dumps(c) + "\n")

# the papers
rows = [r for r in csv.reader((FILES / "3-week.csv").read_text().splitlines()) if r]
book = [r for r in rows if r[0].startswith("T-")]
last = [r for r in book if r[1] >= "2027-02-22"]; before = [r for r in book if r[1] < "2027-02-22"]
enq = {r[0]: [int(x) for x in r[1:]] for r in rows if r[0].startswith("week of")}
(OUT / "week.json").write_text(json.dumps({"last": last, "sum": sum(int(r[4]) for r in last), "before": sum(int(r[4]) for r in before if r[5] == "confirmed"), "enquiries": enq}, indent=1) + "\n")
(OUT / "notes.txt").write_text((FILES / "1-meeting-notes.txt").read_text())
for f in ("inbox.json", "lease.json"):
    d = json.loads((ROOT / "courses/claude-at-work/promo/assets" / f).read_text())
    if f == "inbox.json":
        for m in d:
            if m["n"] == 18:
                m["text"] = "(an advert, shown in our own words only)"
    (OUT / f).write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print(json.dumps(c["n"], indent=0))
print("sum", sum(int(r[4]) for r in last), "before", sum(int(r[4]) for r in before), enq)
