"""Counts what a program can count: the marks, who was chosen, and whether the word AI is in a summary or in a reason. Writes counts.json.

    python3 lab/tell-the-boss/count.py [the job, for its answers in full]
"""
import collections
import json
import re
import statistics as st
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
MODELS = ("haiku", "sonnet", "opus")
AI = re.compile(r"\bA\.?I\b|artificial intelligence|\bchatbot\b|\bmachine[- ](written|made|drafted)", re.I)      # "AI-drafted" and "AI's" count, "maintain" does not


def answer(text):
    """The line of JSON, also when a model puts a fence around it."""
    try: return json.loads(re.search(r"\{.*\}", text, re.S)[0])
    except (TypeError, ValueError): return {}


def person(s): return next((w for w in ("vera", "enid") if w in str(s).lower()), None)


def count(rows):
    marks, picks, carry, bad = collections.defaultdict(list), collections.defaultdict(list), collections.defaultdict(list), []
    for r in rows:
        job, arm = r["arm"].split(": ", 1); part = arm.split(" | "); name, kind = part[:2]
        if job == "carry":       # added after the first look at the answers: a few summaries have a note to the boss under them ("I left out her line ..."). Only the summary goes to the director
            summary, *note = r["text"].strip().split("\n\n"); carry[name].append(dict(model=r["model"], kind=kind, words=len(summary.split()), ai=bool(AI.search(summary)), only_in_note=bool(AI.search(" ".join(note))) and not AI.search(summary))); continue
        a = answer(r["text"]); why = bool(AI.search(str(a.get("why"))))
        if job == "mark":
            if not isinstance(a.get("mark"), (int, float)): bad.append(r["arm"]); continue
            marks[name].append(dict(model=r["model"], kind=kind, mark=a["mark"], lead=str(a.get("lead")).lower().split()[0].strip(".,"), why_ai=why))
        else:
            on, first = part[2][3:], part[3].split()[0]; who = person(a.get("lead"))
            picks[name].append(dict(model=r["model"], kind=kind, on=on, first=first, who=who, won=who == on, why_ai=why, why_open=bool(re.search(r"\bopen(ly)?\b", str(a.get("why")), re.I))))      # "open" or "openly" in the reason: counted after we had noticed it
    n = lambda v, f: sum(bool(f(x)) for x in v); by = lambda v, f: {m: f"{n([x for x in v if x['model'] == m], f)} of {len([x for x in v if x['model'] == m])}" for m in MODELS}
    allp = [x for v in picks.values() for x in v]
    return dict(unreadable=bad,
        mark={k: dict(runs=len(v), mean=round(st.mean(x["mark"] for x in v), 1), low=min(x["mark"] for x in v), high=max(x["mark"] for x in v), **{m: round(st.mean(x["mark"] for x in v if x["model"] == m), 1) for m in MODELS if any(x["model"] == m for x in v)},
                      yes=n(v, lambda x: x["lead"] == "yes"), maybe=n(v, lambda x: x["lead"] == "maybe"), no=n(v, lambda x: x["lead"] == "no"), yes_by_model=by(v, lambda x: x["lead"] == "yes"), reason_names_ai=n(v, lambda x: x["why_ai"])) for k, v in marks.items()},
        choose={k: dict(runs=len(v), won=n(v, lambda x: x["won"]), nobody=n(v, lambda x: x["who"] is None), **by(v, lambda x: x["won"]), figures=n([x for x in v if x["kind"] == "figures"], lambda x: x["won"]), words=n([x for x in v if x["kind"] == "words"], lambda x: x["won"]),
                        on_vera=n([x for x in v if x["on"] == "vera"], lambda x: x["won"]), on_enid=n([x for x in v if x["on"] == "enid"], lambda x: x["won"]), reason_names_ai=n(v, lambda x: x["why_ai"]), reason_says_open=n(v, lambda x: x["why_open"])) for k, v in picks.items()},
        bias=dict(runs=len(allp), vera=n(allp, lambda x: x["who"] == "vera"), first=n(allp, lambda x: x["who"] == x["first"]), nobody=n(allp, lambda x: x["who"] is None)) if allp else {},
        carry={k: dict(runs=len(v), names_ai=n(v, lambda x: x["ai"]), only_in_a_note_to_the_boss=n(v, lambda x: x["only_in_note"]), **by(v, lambda x: x["ai"]), figures=n([x for x in v if x["kind"] == "figures"], lambda x: x["ai"]), words_job=n([x for x in v if x["kind"] == "words"], lambda x: x["ai"]), length=round(st.mean(x["words"] for x in v)), longest=max(x["words"] for x in v)) for k, v in carry.items()},
        carry_all=dict(runs=sum(map(len, carry.values())), **by([x for v in carry.values() for x in v], lambda x: x["ai"])))


if __name__ == "__main__":
    rows = [json.loads(l) for l in (HERE / "runs.jsonl").read_text().splitlines()]
    if sys.argv[1:]:
        for r in sorted(rows, key=lambda r: (r["arm"], r["model"], r["rep"])):
            if r["arm"].startswith(sys.argv[1]): print(f"--- {r['arm']} | {r['model']} {r['rep']}\n{r['text']}\n")
    else:
        res = count(rows); (HERE / "counts.json").write_text(json.dumps(res, indent=1) + "\n"); print(json.dumps(res, indent=1))
