"""The one job that needs the web: six things to look up. A fresh Claude per answer, with a search tool and nothing else.

    python3 lab/one-week/look.py [--at-once 3] [--to runs.jsonl]

The request stands in jobs.json under "web". The same request without the web is a job like the others there ("look, one missing").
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

HERE = Path(__file__).resolve().parent
SYSTEM = "You are Claude, a helpful assistant in a chat app. You can search the web. Apart from that, the message you get is all you have: no files, no other tools, no earlier chat."


def ask(prompt, model, effort="medium", tries=4):
    """Like ask() in lab/run.py, with one tool: a web search. Keeps how often it searched."""
    cmd = ["claude", "-p", "--model", model, "--effort", effort, "--tools", "WebSearch", "--allowedTools", "WebSearch", "--strict-mcp-config", "--setting-sources", "", "--disable-slash-commands", "--no-session-persistence", "--system-prompt", SYSTEM, "--output-format", "json"]
    for k in range(tries):
        t = time.time()
        with tempfile.TemporaryDirectory() as empty:
            try:
                r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, cwd=empty, timeout=900); out = json.loads(r.stdout); out = out[-1] if isinstance(out, list) else out
                if not out.get("is_error") and out.get("result"): return dict(text=out["result"], seconds=round(time.time() - t, 1), tokens=out["usage"]["output_tokens"], searches=sum(m.get("webSearchRequests", 0) for m in out.get("modelUsage", {}).values()))
                why = str(out.get("result"))[:200]
            except (json.JSONDecodeError, subprocess.TimeoutExpired) as e: why = repr(e)[:200]
        time.sleep(15 * (k + 1))
    raise RuntimeError(why)


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--at-once", type=int, default=3); a.add_argument("--to", default="runs.jsonl"); a.add_argument("--each", type=int); o = a.parse_args()
    w = json.loads((HERE / "jobs.json").read_text())["web"]; f = HERE / o.to; have = {(r["arm"], r["model"], r["rep"]) for r in map(json.loads, f.read_text().splitlines())} if f.exists() else set(); lock = threading.Lock()
    todo = [(f"look: {arm}", m, r, p) for arm, p in w["arms"].items() for m, n in w["runs"].items() for r in range(o.each or n) if (f"look: {arm}", m, r) not in have]; random.Random(2027).shuffle(todo); print(len(todo), "to do", flush=True)

    def one(x):
        arm, model, rep, p = x
        try: r = ask(p, model)
        except RuntimeError as e: print("FAILED", arm, model, rep, e, flush=True); return
        with lock, f.open("a") as g: g.write(json.dumps(dict(arm=arm, model=model, rep=rep, day=time.strftime("%Y-%m-%d", time.gmtime()), **r), ensure_ascii=False) + "\n")

    with cf.ThreadPoolExecutor(o.at_once) as ex: list(ex.map(one, todo))
