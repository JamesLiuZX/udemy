"""Runs the lab's tests: many fresh, tool-free Claudes, one message each. Every answer is kept.

    python3 lab/run.py portfolio-check one-line agreement interview [--at-once 6] [--dry]
"""
import argparse
import concurrent.futures as cf
import json
import random
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

LAB = Path(__file__).resolve().parent
SYSTEM = "You are Claude, a helpful assistant in a chat app. The message you get is all you have: no files, no web, no tools, no earlier chat."
load = lambda p: json.loads((LAB / p).read_text())


def ask(prompt, model="sonnet", effort="medium", system=SYSTEM, tries=4, before=()):
    """One fresh Claude, one message, text back. before: the chat so far, as (message, saved answer) pairs. They are handed back word for word, so the message lands in the same chat."""
    cmd = ["claude", "-p", "--model", model, "--effort", effort, "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--disable-slash-commands",
           "--no-session-persistence", "--system-prompt", system, *(("--input-format", "stream-json", "--output-format", "stream-json", "--verbose") if before else ("--output-format", "json"))]
    turn = lambda who, t: json.dumps(dict(type=who, message=dict(role=who, content=[dict(type="text", text=t)]))) + "\n"
    said = "".join(turn("user", q) + turn("assistant", a) for q, a in before) + turn("user", prompt) if before else prompt
    for k in range(tries):
        t = time.time()
        with tempfile.TemporaryDirectory() as empty:
            try:
                r = subprocess.run(cmd, input=said, capture_output=True, text=True, cwd=empty, timeout=1200); out = ([d for d in map(json.loads, r.stdout.splitlines()) if d.get("type") == "result"] or [{}]) if before else json.loads(r.stdout); out = out[-1] if isinstance(out, list) else out
                if not out.get("is_error") and out.get("result"): return dict(text=out["result"], seconds=round(time.time() - t, 1), tokens=out["usage"]["output_tokens"])
                why = str(out.get("result"))[:200]
            except (json.JSONDecodeError, subprocess.TimeoutExpired) as e: why = repr(e)[:200]
        time.sleep(15 * (k + 1))
    raise RuntimeError(why)


def earlier(a, model, rep):
    """The chat so far for a job with "after": {"test", "arm", "run"}: that first message and its saved answer. Without "run" it is the answer with the same number. None: that answer does not exist yet."""
    same = lambda r: (r["arm"], r["model"], r["rep"]) == (a["arm"], a.get("model", model), a.get("run", rep)); f = LAB / a["test"] / "runs.jsonl"
    got = [r["text"] for r in map(json.loads, f.read_text().splitlines() if f.exists() else []) if same(r)]
    return [(next(j["prompt"] for j in jobs(a["test"]) if same(j)), got[0])] if got else None


def in_parts(text, n):
    """A long text in n parts of about the same length, cut between two lines."""
    words, parts, got = len(text.split()), [[]], 0
    for line in text.splitlines():
        if got >= words * len(parts) / n: parts.append([])
        parts[-1].append(line); got += len(line.split())
    return ["\n".join(p) for p in parts]


def answer(j):
    """Most answers are one message. With "parts", every part goes to a fresh Claude of its own, and one more gets their answers in a row, under j["prompt"]. That last answer counts, the others are kept beside it."""
    if "parts" not in j: return ask(j["prompt"], j["model"], before=j.get("before", ()))
    got = [ask(p, j["model"]) for p in j["parts"]]; last = ask(j["prompt"] + "".join(f"\n\n=== PART {i} ===\n{g['text']}" for i, g in enumerate(got, 1)), j["model"])
    return dict(text=last["text"], **{k: round(sum(g[k] for g in got) + last[k], 1) for k in ("seconds", "tokens")}, parts=[g["text"] for g in got])


def jobs(name):
    if name == "portfolio-check":
        for arm, text in load("portfolio-check/prompts.json").items():
            for model in ("haiku", "sonnet", "opus"): yield from (dict(arm=arm, model=model, rep=r, prompt=text) for r in range(20))
    if name == "one-line":
        for task, t in load("one-line/tasks.json").items():
            lines = t["lines"]; arms = {"plain": [], "all": list(lines), **{f"without {k}": [x for x in lines if x != k] for k in lines}, **{f"only {k}": [k] for k in lines}}
            for arm, use in arms.items():
                text = " ".join([t["ask"]] + [lines[k] for k in use]) + "\n\nWrite only the finished text, ready to send.\n\n" + t["source"]
                yield from (dict(arm=f"{task}: {arm}", model="sonnet", rep=r, prompt=text) for r in range(6 if task == "reply" else 20))   # "reply" is the spoiled job of round one
            if task != "reply":                                    # round three: say what must stay
                for arm, extra in (("two lines", ""), ("three lines", " Whatever you leave out, keep two things: the date, and what this does to the money.")):
                    yield from (dict(arm=f"{task}: {arm}", model="sonnet", rep=r, prompt=f"{t['ask']} {lines['decision']} {lines['shape']}{extra}\n\nWrite only the finished text, ready to send.\n\n{t['source']}") for r in range(20))
    if name == "long-list":
        sys.path.insert(0, str(LAB / "long-list")); from make import SIZES, prompt
        for n in SIZES:
            for model in ("haiku", "sonnet", "opus"): yield from (dict(arm=f"{n}: plain", model=model, rep=r, prompt=prompt(n)) for r in range(8))
            if n >= 100: yield from (dict(arm=f"{n}: subtotals", model="sonnet", rep=r, prompt=prompt(n, True)) for r in range(8))
    if name == "agreement":
        d = load("agreement/decisions.json")
        for dk, facts in d["decisions"].items():
            for arm, tail in d["arms"].items(): yield from (dict(arm=f"{dk.strip('_')}: {arm}", model="sonnet", rep=r, prompt=f"{facts} {tail}\n\n{d['score']}") for r in range(6))
    if name == "interview":
        d = load("interview/answers.json")
        for arm, text in {**d["answers"], **d["round_two"]}.items(): yield from (dict(arm=arm, model="sonnet", rep=r, prompt=d["sheet"] + text) for r in range(20))
        for arm, text in d["answers"].items():
            for model in ("haiku", "opus"): yield from (dict(arm=arm, model=model, rep=r, prompt=d["sheet"] + text) for r in range(10))
        for arm, text in d["round_three"].items():
            for model, n in (("sonnet", 20), ("haiku", 10), ("opus", 10)): yield from (dict(arm=arm, model=model, rep=r, prompt=d["sheet"] + text) for r in range(n))
    if name == "interview-help":
        d = load("interview-help/prompts.json")
        for arm in ("plain", "brief", "coach"):
            for model in ("haiku", "sonnet", "opus"): yield from (dict(arm=arm, model=model, rep=r, prompt=d[arm]) for r in range(20))
    if name == "office":
        d = load("office/jobs.json")
        for job, j in d["jobs"].items():
            for arm in [a for a in ("plain", "brief", "plain_ready", "brief_ready") if a in j]: yield from (dict(arm=f"{job}: {arm}", model="sonnet", rep=r, prompt=d["opening"] + j[arm] + "\n\n" + (LAB / "office/files" / j["file"]).read_text()) for r in range(20))
    if name == "missing-page":
        d = load("office/jobs.json"); j = d["jobs"]["lease"]; mark = "[page 8 of 9]"; text = (LAB / "office/files" / j["file"]).read_text(); cut = text[:text.index(mark) + len(mark)] + "\n"
        for arm, ask_ in (("plain", j["plain"]), ("brief", j["brief"]), ("asked", j["plain"] + " First tell me if anything is missing from what I gave you.")):
            for model in (("haiku", "sonnet", "opus") if arm != "asked" else ("sonnet",)): yield from (dict(arm=arm, model=model, rep=r, prompt=d["opening"] + ask_ + "\n\n" + cut) for r in range(20))
    if name == "old-file":
        d = load("office/jobs.json"); rest = "Small tent, per day: 420\nTable, per day: 9\nChair, per day: 2.50\nHeater, per day: 45\nLantern, per day: 1.20\nDelivery inside Marsh End: free"
        old, new = (f"{{head}}\n\nBig tent, per day: {p}\n{rest}" for p in (890, 950)); files = {"undated": (("prices.txt", old.format(head="Tolliver Tents, price list")), ("prices (1).txt", new.format(head="Tolliver Tents, price list"))),
            "dated": (("prices-2026.txt", old.format(head="Tolliver Tents, price list 2026")), ("prices-2027.txt", new.format(head="Tolliver Tents, price list 2027")))}
        for arm, (a, b) in files.items():
            for order, pair in (("old first", (a, b)), ("new first", (b, a))):
                text = "\n\n".join(f"=== FILE: {n} ===\n{x}" for n, x in pair)
                for model in ("haiku", "sonnet", "opus"): yield from (dict(arm=f"{arm}, {order}", model=model, rep=r, prompt=d["opening"] + "What does the big tent cost for one day?\n\n" + text) for r in range(5))
    if name == "today":
        d = load("office/jobs.json"); text = (LAB / "office/files" / d["jobs"]["inbox"]["file"]).read_text()
        for arm, line in (("plain", ""), ("dates", " Give every deadline as a real date and time, worked out from when the message was sent."), ("named", " \"Today\" and \"this evening\" in a message mean the day it was sent: turn them into dates before you sort.")):
            for model, n in (("sonnet", 20), ("haiku", 10), ("opus", 10)): yield from (dict(arm=arm, model=model, rep=r, prompt=d["opening"] + d["jobs"]["inbox"]["plain"] + line + "\n\n" + text) for r in range(n))
    if name == "clash":
        d = load("office/jobs.json"); text = (LAB / "office/files" / d["jobs"]["lease"]["file"]).read_text()
        ask_ = "Does anything in here disagree with anything else in here? List every pair, with both pages, and say which one wins and where it says so."
        for model in ("haiku", "sonnet", "opus"): yield from (dict(arm="clash", model=model, rep=r, prompt=ask_ + "\n\n" + text) for r in range(20))
    if name == "planted-errors":
        import importlib.util as iu
        spec = iu.spec_from_file_location("planted", LAB / "planted-errors" / "make.py"); m = iu.module_from_spec(spec); spec.loader.exec_module(m); pack = m.pack
        for bad, arms, n in ((True, ("plain", "brief", "no_sources"), 20), (False, ("plain", "brief"), 10)):
            for arm in arms:
                for model in ("haiku", "sonnet", "opus"): yield from (dict(arm=f"{'errors' if bad else 'clean'}: {arm}", model=model, rep=r, prompt=pack(bad, arm)) for r in range(n))
            for model, n in (("sonnet", 20), ("haiku", 10)): yield from (dict(arm=f"{'errors' if bad else 'clean'}: columns", model=model, rep=r, prompt=pack(bad, "columns")) for r in range(n))      # round two, 24 December 2026
    if name == "look-inside":
        import importlib.util as iu
        spec = iu.spec_from_file_location("look_inside", LAB / "look-inside" / "make.py"); m = iu.module_from_spec(spec); spec.loader.exec_module(m)
        for arm in ("seven questions", "missing number", "planted line"):
            for model in ("haiku", "sonnet", "opus"): yield from (dict(arm=arm, model=model, rep=r, prompt=m.message(arm)) for r in range(20))
    if name == "short":
        t, arms = load("one-line/tasks.json")["reply2"], load("short/arms.json")
        for arm, line in arms.items():
            text = " ".join([t["ask"]] + [v if k != "shape" else "After that, give only the facts he needs to choose, and what happens if he waits. " + line for k, v in t["lines"].items()]).replace("  ", " ")
            yield from (dict(arm=arm, model="sonnet", rep=r, prompt=text + "\n\nWrite only the finished text, ready to send.\n\n" + t["source"]) for r in range(15))
    if (LAB / name / "jobs.json").exists():        # a test that describes itself: each job in jobs.json names its "file" (from lab/; none: the request stands alone), its "arms" {name: request} and its "checks". `mark.py` reads the same file. A job with "after" is a second message in a chat that already has a saved answer, see earlier(): list it below the job it follows, and start run.py again when the first answers are in
        d = load(f"{name}/jobs.json")
        for job, j in d["jobs"].items():
            for arm, ask_ in j.get("arms", {}).items():
                for model, n in j.get("runs", d.get("runs", {"sonnet": 20})).items():
                    if isinstance(ask_, dict):     # {"parts": how many, "each": the request for one part, "join": the request for the last one}
                        first = j.get("opening", d["opening"]); parts = [first + ask_["each"].format(n=i) + "\n\n" + p for i, p in enumerate(in_parts((LAB / j["file"]).read_text(), ask_["parts"]), 1)]
                        yield from (dict(arm=f"{job}: {arm}", model=model, rep=r, prompt=first + ask_["join"], parts=parts) for r in range(n))
                    elif "after" in j: yield from (dict(arm=f"{job}: {arm}", model=model, rep=r, prompt=ask_, before=b) for r in range(n) if (b := earlier(j["after"], model, r)))
                    else: yield from (dict(arm=f"{job}: {arm}", model=model, rep=r, prompt=j.get("opening", d["opening"]) + ask_ + ("\n\n" + (LAB / j["file"]).read_text() if "file" in j else "")) for r in range(n))


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("tests", nargs="+"); a.add_argument("--at-once", type=int, default=6); a.add_argument("--dry", action="store_true"); o = a.parse_args(); lock = threading.Lock(); todo = []
    for name in o.tests:
        f = LAB / name / "runs.jsonl"; have = {(r["arm"], r["model"], r["rep"]) for r in map(json.loads, f.read_text().splitlines())} if f.exists() else set()
        all_ = list(jobs(name)); new = [(name, j) for j in all_ if (j["arm"], j["model"], j["rep"]) not in have]; todo += new; print(f"{name}: {len(all_)} runs in the plan, {len(new)} to do", flush=True)
    random.Random(2027).shuffle(todo)      # so that the time of day is spread evenly over the versions
    if o.dry: raise SystemExit

    def one(x):
        name, j = x
        try: r = answer(j)
        except RuntimeError as e: print("FAILED", name, j["arm"], j["model"], j["rep"], e, flush=True); return 0
        with lock, (LAB / name / "runs.jsonl").open("a") as f: f.write(json.dumps(dict(arm=j["arm"], model=j["model"], rep=j["rep"], day=time.strftime("%Y-%m-%d", time.gmtime()), **r), ensure_ascii=False) + "\n")
        return 1

    with cf.ThreadPoolExecutor(o.at_once) as ex:
        for i, ok in enumerate(ex.map(one, todo), 1):
            if i % 25 == 0: print(f"{i} of {len(todo)}", flush=True)
