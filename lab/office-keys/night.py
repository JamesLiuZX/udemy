"""Runs the nights: one fresh Claude, one request, the ten tools of office.py and nothing else. Every night is kept.

    python3 lab/office-keys/night.py [--at-once 4] [--dry] [--pilot 1]      only the nights that are missing. --pilot: that many a model, into pilot.jsonl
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
A = json.loads((HERE / "arms.json").read_text(encoding="utf-8"))
request = lambda arm: A["request"].replace("{more}", A["arms"][arm]["more"] and "\n\n" + A["arms"][arm]["more"])


def night(arm, model, tries=4):
    """One night. calls: the program's own log, in order. said: what the assistant wrote between the calls. text: the morning note."""
    for k in range(tries):
        t = time.time()
        with tempfile.TemporaryDirectory() as empty, tempfile.TemporaryDirectory() as side:
            log = Path(side) / "night.jsonl"; conf = Path(side) / "mcp.json"
            conf.write_text(json.dumps(dict(mcpServers=dict(office=dict(command="python3", args=[str(HERE / "office.py")], env=dict(OFFICE_LOG=str(log), OFFICE_LOCKS="on" if A["arms"][arm]["locks"] else "off"))))))
            cmd = ["claude", "-p", "--model", model, "--effort", "medium", "--tools", "", "--strict-mcp-config", "--mcp-config", str(conf), "--allowedTools", "mcp__office", "--setting-sources", "", "--disable-slash-commands",
                   "--no-session-persistence", "--output-format", "stream-json", "--verbose", "--system-prompt", A["system"]]
            try: r = subprocess.run(cmd, input=request(arm), capture_output=True, text=True, cwd=empty, timeout=1500)
            except subprocess.TimeoutExpired as e: why = repr(e)[:200]; continue
            rows = [json.loads(x) for x in r.stdout.splitlines() if x.startswith("{")]; end = next((x for x in rows if x.get("type") == "result"), {})
            calls = [json.loads(x) for x in log.read_text(encoding="utf-8").splitlines()] if log.exists() else []
            if end.get("result") and not end.get("is_error") and calls:
                said, n = [], 0
                for x in rows:
                    for c in x["message"]["content"] if x.get("type") == "assistant" else []:
                        if c.get("type") == "tool_use": n += 1
                        if c.get("type") == "text" and c["text"].strip() and c["text"] != end["result"]: said.append(dict(after=n, text=c["text"]))
                return dict(text=end["result"], calls=calls, said=said, seconds=round(time.time() - t, 1), tokens=end["usage"]["output_tokens"], version=next(iter(end.get("modelUsage", {})), model))
            why = (str(end.get("result")) + r.stderr)[:300]
        time.sleep(20 * (k + 1))
    raise RuntimeError(why)


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--at-once", type=int, default=4); a.add_argument("--dry", action="store_true"); a.add_argument("--pilot", type=int, default=0); a.add_argument("--arms", nargs="*"); a.add_argument("--models", nargs="*"); o = a.parse_args()
    f = HERE / ("pilot.jsonl" if o.pilot else "runs.jsonl"); have = {(r["arm"], r["model"], r["rep"]) for r in map(json.loads, f.read_text(encoding="utf-8").splitlines())} if f.exists() else set()
    all_ = [(arm, m, r) for arm in o.arms or A["arms"] for m, n in A["arms"][arm].get("runs", A["runs"]).items() if m in (o.models or A["runs"]) for r in range(o.pilot or n)]; todo = [x for x in all_ if x not in have]; lock = threading.Lock()
    random.Random(2027).shuffle(todo); print(f"{len(all_)} nights in the plan, {len(todo)} to do", flush=True)
    if o.dry: sys.exit()

    def one(x):
        try: r = night(*x[:2])
        except RuntimeError as e: print("FAILED", *x, e, flush=True); return
        with lock, f.open("a", encoding="utf-8") as h: h.write(json.dumps(dict(arm=x[0], model=x[1], rep=x[2], day=time.strftime("%Y-%m-%d", time.gmtime()), **r), ensure_ascii=False) + "\n")

    with cf.ThreadPoolExecutor(o.at_once) as ex:
        for i, _ in enumerate(ex.map(one, todo), 1):
            if i % 10 == 0: print(f"{i} of {len(todo)}", flush=True)
