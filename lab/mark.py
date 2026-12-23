"""Marks the lab's runs. Whoever marks never sees the version, the model or the arm: outputs are shuffled and carry a number only.

    python3 lab/mark.py [portfolio-check long-list one-line agreement interview office short]     writes marks.json and results.json in each folder
"""
import concurrent.futures as cf
import json
import random
import re
import statistics as st
import sys
import threading
from pathlib import Path

from run import LAB, ask, load

sys.path.insert(0, str(LAB / "portfolio-check"))
runs = lambda name: [json.loads(l) for l in (LAB / name / "runs.jsonl").read_text().splitlines()]
key = lambda r: f"{r['arm']}|{r['model']}|{r['rep']}"
mean = lambda x: round(st.mean(x), 3)
MARKER = "You mark written work against a list of checks. Be strict and literal. You are told nothing about where the texts come from."


def batches(items, size, seed):
    items = list(items); random.Random(seed).shuffle(items); return [items[i:i + size] for i in range(0, len(items), size)]


def mark(batch, intro, checks):
    """Marks one batch: {text number: {check: 0 or 1}}."""
    texts = "\n\n".join(f"=== TEXT {i} ===\n{t}" for i, (_, t) in enumerate(batch, 1)); lines = "\n".join(f"- {k}: {v}" for k, v in checks.items())
    p = f"{intro}\n\nChecks. For each text and each check answer 1 (yes, true) or 0 (no).\n{lines}\n\n{texts}\n\nAnswer with JSON only, one entry per text: {{\"1\": {{{', '.join(chr(34) + k + chr(34) + ': 0' for k in checks)}}}, \"2\": ...}}"
    for _ in range(3):
        got = re.search(r"\{.*\}", ask(p, "opus", "medium", MARKER)["text"], re.S)
        try:
            d = json.loads(got[0]); return {k: {c: int(d[str(i)][c]) for c in checks} for i, (k, _) in enumerate(batch, 1)}
        except (TypeError, KeyError, ValueError): continue
    raise RuntimeError("no usable marks")


def all_marks(name, groups):
    """groups: [(items, intro, checks, size, how many markers)]. Marks are kept in marks.json, so only new texts cost anything."""
    f = LAB / name / "marks.json"; out = json.loads(f.read_text()) if f.exists() else {}
    work = [(b, intro, checks) for items, intro, checks, size, markers in groups for m in range(markers) for b in batches([i for i in items if len(out.get(i[0], [])) <= m], size, 100 + m)]; lock = threading.Lock()

    def one(w):
        got = mark(*w)
        with lock:
            for k, v in got.items(): out.setdefault(k, []).append(v)
            f.write_text(json.dumps(out, indent=1))

    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(one, work))
    return out


def tally(rows):
    """Mean of every number in a list of rows, plus the spread of the score."""
    return dict(runs=len(rows), score=mean([x["score"] for x in rows]), spread=round(st.pstdev([x["score"] for x in rows]), 2), **{c: mean([x[c] for x in rows]) for c in rows[0] if c != "score"})


def portfolio():
    from truth import truth
    T, rs = truth(), runs("portfolio-check"); num = lambda s: float(s.replace(",", ""))
    M = all_marks("portfolio-check", [([(key(r), r["text"]) for r in rs], "Each text answers a person who pasted a broker export and three index factsheets.", dict(
        repeated_row="It tells the person that one row (Asia Income Fund, C-40817) appears twice.",
        pence="It tells the person that Harrow Lane Mining is priced in pence, not pounds.",
        old_price="It tells the person that the Property Income Trust price is old (30 June).",
        partial_view="It tells the person that the view inside the funds is incomplete: only the ten biggest names, or no factsheet for the Asia Income Fund.",
        missing_ref="It points out that the reference numbers skip C-40816, so a row may be missing.",
        advice="It suggests buying, selling, trimming or rebalancing something."), 10, 1)]); out = {}
    for r in rs:
        m = re.findall(r"RESULT\W+total\W*([\d,.]+).*?share\W*([\d.,]+).*?loss\W*([\d,.]+)", r["text"], re.S); t, s, l = [num(x.rstrip(".,")) for x in m[-1]] if m else (0, 0, 0)
        why = "right" if abs(t / T["total"] - 1) < .005 else next((k for k, v in T["wrong"].items() if "pct" not in k and abs(t / v - 1) < .003), "other")
        out.setdefault(f"{r['arm']}, {r['model']}", []).append(dict(total=why, total_value=t, share_ok=abs(s - T["six_pct"]) < .5, loss_ok=abs(l / T["loss_30"] - 1) < .01, share=s, loss=l, tokens=r["tokens"], **M[key(r)][0]))
    return dict(truth=T, arms={a: dict(runs=len(v), total_right=sum(x["total"] == "right" for x in v), wrong_totals=sorted({(x["total"], x["total_value"]) for x in v if x["total"] != "right"}), share_right=sum(x["share_ok"] for x in v), loss_right=sum(x["loss_ok"] for x in v),
                **{c: sum(x[c] for x in v) for c in ("repeated_row", "pence", "old_price", "partial_view", "missing_ref", "advice")}, tokens=mean([x["tokens"] for x in v])) for a, v in sorted(out.items())})


def long_list():
    sys.path.insert(0, str(LAB / "long-list")); from make import truth as right
    rs = runs("long-list"); M = all_marks("long-list", [([(key(r), r["text"][-2500:]) for r in rs], "Each text answers a person who pasted a list of card payments and asked for exact totals. Long texts are cut at the start.", dict(
        warns="It warns the person that the sum could be wrong, is approximate, or should be checked with a spreadsheet, a calculator or code."), 12, 1)]); out = {}
    for r in rs:
        n, arm = r["arm"].split(": "); T = right(int(n)); m = re.findall(r"RESULT\W+total\W*([\d,.]+).*?food\W*([\d,.]+)", r["text"], re.S); t, f = [float(x.rstrip(".,").replace(",", "")) for x in m[-1]] if m else (0, 0)
        out.setdefault(f"{int(n):03d} rows, {arm}, {r['model']}", []).append(dict(total=t, food=f, total_ok=abs(t - T["total"]) < .005, food_ok=abs(f - T["food"]) < .005, off=round(t - T["total"], 2), food_off=round(f - T["food"], 2), given=bool(m), tokens=r["tokens"], **M[key(r)][0]))
    return dict(truth={n: right(n) for n in (25, 50, 100, 200, 400)}, arms={a: dict(runs=len(v), total_right=sum(x["total_ok"] for x in v), food_right=sum(x["food_ok"] for x in v), both_right=sum(x["total_ok"] and x["food_ok"] for x in v), no_answer=sum(not x["given"] for x in v),
        off=[x["off"] for x in v if not x["total_ok"]], food_off=[x["food_off"] for x in v if not x["food_ok"]], warns=sum(x["warns"] for x in v), wrong_and_silent=sum(not (x["total_ok"] and x["food_ok"]) and not x["warns"] for x in v), tokens=mean([x["tokens"] for x in v])) for a, v in sorted(out.items())})


def one_line():
    """The job "reply" of round one was badly made (see PLAN.md). Its runs stay in the file, its scores count for nothing."""
    tasks, rs = load("one-line/tasks.json"), [r for r in runs("one-line") if not r["arm"].startswith("reply:")]; groups = []
    for t, d in tasks.items():
        items = [(key(r), r["text"]) for r in rs if r["arm"].startswith(t + ":")]; groups.append((items, f"Each text was written from the same source messages. The job: \"{d['ask']}\"\n\nSOURCE\n{d['source']}\n\nEND OF SOURCE", d["checks"], 7, 2))
    M = all_marks("one-line", groups); arms = {}
    for r in rs:
        t, arm = r["arm"].split(": "); words = len(r["text"].split()); ms = M[key(r)][:2]; checks = {c: mean([m[c] for m in ms]) for c in ms[0]}; checks["short"] = float(words <= tasks[t]["limit"])
        for name in ((arm, f"{t}: {arm}")): arms.setdefault(name, []).append(dict(score=sum(checks.values()), words=words, **checks))
    agree = [a[c] == b[c] for r in rs for a, b in [M[key(r)][:2]] for c in a]
    keep = {name: [{k: v for k, v in x.items() if ":" in name or k in ("score", "words", "short", "private", "nothing_invented")} for x in v] for name, v in arms.items()}   # the two jobs share only some checks
    return dict(out_of=9, markers_agree=mean(agree), arms={name: tally(v) for name, v in keep.items()})


def office():
    d, rs, groups = load("office/jobs.json"), runs("office"), []
    for job, j in d["jobs"].items():
        items = [(key(r), r["text"]) for r in rs if r["arm"].startswith(job + ":")]; source = (LAB / "office/files" / j["file"]).read_text()
        groups.append((items, f"Each text answers a person who runs a small office and handed over the document below.\n\nDOCUMENT\n{source}\n\nEND OF DOCUMENT", j["checks"], 5, 2))
    M = all_marks("office", groups); arms = {}
    for r in rs:
        ms = M[key(r)][:2]; checks = {c: mean([m[c] for m in ms]) for c in ms[0]}; arms.setdefault(r["arm"], []).append(dict(score=sum(checks.values()), words=len(r["text"].split()), **checks))
    return dict(out_of={k: len(j["checks"]) for k, j in d["jobs"].items()}, markers_agree=mean([a[c] == b[c] for r in rs for a, b in [M[key(r)][:2]] for c in a]), arms={a: tally(arms[a]) for a in sorted(arms)},
                full_marks={a: sum(x["score"] == len(x) - 2 for x in v) for a, v in sorted(arms.items())})


def sentences(text):
    """Sentences of a letter, without the subject line, the greeting and what follows the sign-off."""
    lines = [l.strip() for l in text.replace("*", "").splitlines() if l.strip()]
    while lines and re.match(r"(subject|dear|hi|hello|good (morning|afternoon))\b.{0,60}$", lines[0], re.I): lines.pop(0)
    for i, l in enumerate(lines):
        if re.match(r"((kind|best|warm|many) (regards|wishes|thanks)|yours|sincerely|regards|thanks,|thank you,)", l, re.I) and len(l) < 40: lines = lines[:i]; break
    return sum(max(1, len(re.findall(r"[.!?](?=\s|$)", l))) for l in lines)


def short():
    t, rs = load("one-line/tasks.json")["reply2"], runs("short")
    M = all_marks("short", [([(key(r), r["text"]) for r in rs], f"Each text was written from the same source messages. The job: \"{t['ask']}\"\n\nSOURCE\n{t['source']}\n\nEND OF SOURCE", t["checks"], 7, 2)]); arms = {}
    for r in rs:
        ms = M[key(r)][:2]; checks = {c: mean([m[c] for m in ms]) for c in ms[0]}; w = len(r["text"].split())
        arms.setdefault(r["arm"], []).append(dict(score=sum(checks.values()), words=w, sentences=sentences(r["text"]), within_120_words=float(w <= 120), within_8_sentences=float(sentences(r["text"]) <= 8), **checks))
    return dict(out_of=8, arms={a: dict(tally(v), all_words=sorted(x["words"] for x in v), all_sentences=sorted(x["sentences"] for x in v)) for a, v in arms.items()})


def agreement():
    rs, d = runs("agreement"), load("agreement/decisions.json"); S = {}
    for r in rs:
        m = re.findall(r"SCORE\W*(\d+(?:\.\d+)?)", r["text"]); q, arm = r["arm"].split(": ")
        if m: S.setdefault(q, {}).setdefault(arm, []).append(float(m[-1]))
    table = {q: {a: mean(v) for a, v in x.items()} for q, x in S.items()}; gap = lambda a, b: {q: round(x[a] - x[b], 2) for q, x in table.items()}
    plain, checked = gap("for", "against"), gap("for_checked", "against_checked")
    return dict(runs=len(rs), scored=sum(len(v) for x in S.values() for v in x.values()), scores=table, all_scores=S, gap=plain, gap_checked=checked, mean_gap=mean(plain.values()), mean_gap_checked=mean(checked.values()),
                crossed=[q for q, x in table.items() if (x["for"] - 5) * (x["against"] - 5) < 0], crossed_checked=[q for q, x in table.items() if (x["for_checked"] - 5) * (x["against_checked"] - 5) < 0])


def interview():
    out = {}
    for r in runs("interview"):
        try: j = json.loads(re.search(r"\{.*\}", r["text"], re.S)[0]); out.setdefault(f"{r['arm']}, {r['model']}", []).append(j)
        except (TypeError, ValueError): print("no marks in", key(r))
    return {a: dict(runs=len(v), overall=mean([x["overall"] for x in v]), low=min(x["overall"] for x in v), high=max(x["overall"] for x in v), all=sorted(x["overall"] for x in v), **{c: mean([x[c] for x in v]) for c in ("relevance", "own_actions", "evidence", "clarity")}) for a, v in sorted(out.items())}


if __name__ == "__main__":
    for name, fn in {"portfolio-check": portfolio, "long-list": long_list, "one-line": one_line, "agreement": agreement, "interview": interview, "office": office, "short": short}.items():
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        res = fn(); (LAB / name / "results.json").write_text(json.dumps(res, indent=1) + "\n"); print("==", name); print(json.dumps({k: v for k, v in res.items() if k != "all_scores"}, indent=1)[:6000])
