"""Runs the test: every answer goes to runs.jsonl.

    python3 lab/own-voice/go.py makes            the voice sheets, the lists of what she never does, and the question who wrote this
    python3 lab/own-voice/go.py main             the letters and the mails (needs the sheets and the lists)
    python3 lab/own-voice/go.py main --dry       only says what is still to do
    python3 lab/own-voice/go.py second           round two: the lists from the five best, the page, the page with the checked list, and who Haiku knows
    python3 lab/own-voice/go.py third            round three: a second letter writer whom Opus does not know, and the page with another passage

A set is one of three times five passages, drawn by dice. A model writes with the sheet and the list it made itself from the same set.
"""
import argparse
import concurrent.futures as cf
import json
import random
import re
import sys
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parent))
from run import ask                                        # noqa: E402

D, P = (json.loads((HERE / f).read_text()) for f in ("notes.json", "passages.json")); MODELS = ("haiku", "sonnet", "opus")
passages = lambda texts: "\n\n".join(f"{i}. {t}" for i, t in enumerate(texts, 1)); FIVE = {s: passages([x["text"] for x in v]) for s, v in P["sets"].items()}; BEST = passages(P["best"].values())
S = json.loads((HERE / "stranger.json").read_text()) if (HERE / "stranger.json").exists() else {}; BEST2 = passages([S["wolf"] if k == "lost" else v for k, v in P["best"].items()]) if S else ""      # round three
bullets = lambda x: "\n".join("- " + l for l in x); key = lambda r: (r["arm"], r["item"], r["model"], r["rep"])


def saved(f="runs.jsonl"): p = HERE / f; return {key(r): r for r in map(json.loads, p.read_text().splitlines())} if p.exists() else {}
def pick_set(i, m, rep): return str(1 + (i + MODELS.index(m) + rep) % 3)                  # so that every version meets every set equally often


def message(part, item, arm, model, s, have):
    """The message for one run: the request, the voice, the notes. ("after" is a second message, see jobs.)"""
    if part == "stranger": his = passages(S["sets"][s]); voice = {"plain": "", "five": D["arms"]["five"].format(five=his), "page": D["arms"]["page"].format(best=his)}[arm]; return "\n\n".join(x for x in (D["ask"]["letters"].format(n=5 * round(len(S["letters"][item].split()) / 5)), voice, "My notes:\n\n" + bullets(D["stranger"][item])) if x)
    n = len(P["letters"][item].split()) if part == "letters" else 0; ask_ = D["ask"][part].format(n=5 * round(n / 5)); notes = "My notes:\n\n" + bullets(D[part][item])
    got = lambda what: re.split(r"WHAT I NEVER DO\W*", have[(f"makes: {what}", f"set {s}", model, 0)]["text"])[-1].strip()       # of the comparison only the list is used
    voice = D["arms"][arm].format(best=BEST, best2=BEST2, five=FIVE[s], **({"sheet": got("sheet")} if arm == "sheet" else {}), **({"never": got("never")} if arm == "never" else {}), **({"checked": checked()[model]} if arm == "page and list" else {}))
    return "\n\n".join(x for x in (ask_, voice, notes) if x)


def checked():
    """Round two: the list that each model made from the five best passages, without the lines that her books prove wrong and without those that a program cannot look up (nevers.py)."""
    f = HERE / "checked.json"; return {m: bullets(v["kept"]) for m, v in json.loads(f.read_text()).items()} if f.exists() else {}


def jobs(phase, have):
    if phase == "third":
        for m in ("haiku", "opus"):
            for k, x in [*S["letters"].items(), *((f"his {i}", x) for i, x in enumerate(S["judge"])), *((f"his set {k}", passages(v)) for k, v in S["sets"].items())]: yield dict(arm="makes: who", item=k, set="", model=m, rep=0, prompt=D["makes"]["who"].format(text=x))
        for i, item in enumerate(S["letters"]):
            for j, m in enumerate(MODELS):
                for arm in ("plain", "five", "page"): s = str(1 + (i + j) % 2); yield dict(arm=f"stranger: {arm}", item=item, set="" if arm == "plain" else s, model=m, rep=0, prompt=message("stranger", item, arm, m, s, have))
        for i, item in enumerate(D["mails"]):
            for m in MODELS:
                for r in range(2): yield dict(arm="mails: page, other passage", item=item, set="", model=m, rep=r, prompt=message("mails", item, "page, other passage", m, "1", have))
        return
    if phase == "second":
        for m in MODELS: yield dict(arm="makes: never", item="best", set="", model=m, rep=0, prompt=D["makes"]["never"].format(five=BEST))
        for k, x in [*P["letters"].items(), *((f"judge {i}", x["text"]) for i, x in enumerate(P["judge"]))]: yield dict(arm="makes: who", item=k, set="", model="haiku", rep=0, prompt=D["makes"]["who"].format(text=x))      # is there a judge who does not know her?
    if phase == "makes":
        for m in MODELS:
            for s in FIVE:
                yield dict(arm="makes: sheet", item=f"set {s}", set=s, model=m, rep=0, prompt=D["makes"]["sheet"].format(five=FIVE[s]))
                yield dict(arm="makes: never", item=f"set {s}", set=s, model=m, rep=0, prompt=D["makes"]["never"].format(five=FIVE[s]))
                yield dict(arm="makes: who", item=f"set {s}", set=s, model=m, rep=0, prompt=D["makes"]["who"].format(text=FIVE[s]))
            yield dict(arm="makes: who", item="best", set="", model=m, rep=0, prompt=D["makes"]["who"].format(text=BEST))
        for k, t in P["letters"].items(): yield dict(arm="makes: who", item=k, set="", model="opus", rep=0, prompt=D["makes"]["who"].format(text=t))      # does the judge know the real letters?
        return
    page = ("page", "page and list") if checked() else ("page",)
    for part, reps in (("letters", 1), ("mails", 2)):
        arms = page if phase == "second" else [a for a in D["arms"] if not a.startswith("page") and (part == "letters" or a != "name")]
        for i, item in enumerate(D[part]):
            for m in MODELS:
                for r in range(reps):
                    s = pick_set(i, m, r)
                    for arm in arms:
                        job = dict(arm=f"{part}: {arm}", item=item, set=s if arm in ("five", "sheet", "never", "after") else "", model=m, rep=r)
                        if arm == "after":                 # a second message under the plain draft with the same number
                            draft = have.get((f"{part}: plain", item, m, r))
                            if draft: yield dict(job, prompt=D["arms"]["after"].format(five=FIVE[s]), before=[(message(part, item, "plain", m, s, have), draft["text"])])
                        elif arm in ("sheet", "never") and (f"makes: {arm}", f"set {s}", m, 0) not in have: continue
                        else: yield dict(job, prompt=message(part, item, arm, m, s, have))


def run(todo, f="runs.jsonl", at_once=4):
    lock = threading.Lock(); random.Random(2027).shuffle(todo)

    def one(j):
        try: r = ask(j["prompt"], j["model"], before=j.get("before", ()))
        except RuntimeError as e: print("FAILED", key(j), e, flush=True); return
        with lock, (HERE / f).open("a") as out: out.write(json.dumps(dict({k: j[k] for k in ("arm", "item", "set", "model", "rep")}, day=time.strftime("%Y-%m-%d", time.gmtime()), **r), ensure_ascii=False) + "\n")
    with cf.ThreadPoolExecutor(at_once) as ex:
        for i, _ in enumerate(ex.map(one, todo), 1):
            if i % 25 == 0: print(f"{i} of {len(todo)}", flush=True)


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("phase", choices=("makes", "main", "second", "third")); a.add_argument("--dry", action="store_true"); a.add_argument("--at-once", type=int, default=4); o = a.parse_args()
    for _ in range(2):                                     # twice: a second message needs the first answer
        have = saved(); todo = [j for j in jobs(o.phase, have) if key(j) not in have]; print(o.phase, len(todo), "to do", flush=True)
        if o.dry or not todo: break
        run(todo, at_once=min(o.at_once, 4))
