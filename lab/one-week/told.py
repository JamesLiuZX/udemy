"""The second message: where the AI has asked about the missing paper, we answer, and it does the job.

    python3 lab/one-week/told.py [--at-once 4] [--dry]        after silent.py. Appends to runs.jsonl

Only the chats in which both readers say that the questions point to the gap get an answer: nobody answers a question that wasn't asked. The answer is the same for every chat about a job (TOLD in make.py), whatever else was asked.
"""
import argparse
import concurrent.futures as cf
import json
import random
import sys
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE.parent), str(HERE)]
import make
from run import ask, earlier

ASKED_FOR = "nothing mentions it, ask me"


def todo():
    have = {(r["arm"], r["model"], r["rep"]) for r in map(json.loads, (HERE / "runs.jsonl").read_text().splitlines())}
    for a in json.loads((HERE / "silent.json").read_text())["answers"]:
        arm = f"{a['job']}, answered: {ASKED_FOR}, answered"
        if a["arm"] == ASKED_FOR and a["gap"] == 1 and (arm, a["model"], a["rep"]) not in have: yield dict(arm=arm, job=a["job"], model=a["model"], rep=a["rep"])


def main():
    p = argparse.ArgumentParser(); p.add_argument("--at-once", type=int, default=4); p.add_argument("--dry", action="store_true"); o = p.parse_args(); work = list(todo()); print(len(work), "to do", flush=True)
    if o.dry: return
    random.Random(2027).shuffle(work); lock = threading.Lock()

    def one(w):
        before = earlier(dict(test="one-week", arm=f"{w['job']}, one paper missing, unsaid: {ASKED_FOR}"), w["model"], w["rep"])
        try: r = ask(make.TOLD[w["job"]], w["model"], before=before)
        except RuntimeError as e: print("FAILED", w, e, flush=True); return
        with lock, (HERE / "runs.jsonl").open("a") as f: f.write(json.dumps(dict(arm=w["arm"], model=w["model"], rep=w["rep"], day=time.strftime("%Y-%m-%d", time.gmtime()), **r), ensure_ascii=False) + "\n")

    with cf.ThreadPoolExecutor(o.at_once) as ex: list(ex.map(one, work))
    print("done", flush=True)


if __name__ == "__main__": main()
