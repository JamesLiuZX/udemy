"""The markers only say that something in an answer is wrong or made up. This asks for the sentence. Four answers at a time, shuffled, without the arm or the model, beside the full transcript.

    python3 lab/forty-pages/what_is_wrong.py        writes wrong.json: {answer: [{"quote", "why"}]}. A list to be checked by hand, not a result.
"""
import concurrent.futures as cf
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from mark import MARKER, batches, key  # noqa: E402
from run import ask  # noqa: E402

ARMS = ("day: plain", "day: line", "day: four parts", "small model: plain")
ASK = """An office worker gave an AI the transcript below, of a planning day, and asked it to write up the decisions and who does what. Below it stand {n} such write-ups. The transcript is automatic: at 0:18:08 it says "sixty" chairs, where the speaker said sixteen (put right at 1:18:59). What holds is the last version of each point.

For each write-up, list every statement of fact that contradicts the transcript, or that stands nowhere in it: a wrong name, date, sum, number, a job given to somebody who did not take it, a decision nobody made, something shown as open that was settled. Quote the words of the write-up, and say in one short sentence what the transcript says, with the time stamp.
Leave out: style, order, things that are missing, the weekday that belongs to a date, pounds as the currency, the writer's own advice or questions when they are marked as such, and "Office" or "you" for the person who writes the page. If there is nothing, give an empty list.

=== TRANSCRIPT ===
{transcript}

{texts}

Answer with JSON only: {{"1": [{{"quote": "...", "why": "..."}}], "2": [], ...}}"""


def look(batch):
    p = ASK.format(n=len(batch), transcript=(HERE / "files/planning-day.txt").read_text(), texts="\n\n".join(f"=== WRITE-UP {i} ===\n{t}" for i, (_, t) in enumerate(batch, 1)))
    for _ in range(3):
        got = re.search(r"\{.*\}", ask(p, "opus", "medium", MARKER)["text"], re.S)
        try:
            d = json.loads(got[0]); return {k: d[str(i)] for i, (k, _) in enumerate(batch, 1)}
        except (TypeError, KeyError, ValueError): continue
    raise RuntimeError("no usable list")


if __name__ == "__main__":
    f = HERE / "wrong.json"; out = json.loads(f.read_text()) if f.exists() else {}
    todo = [(key(r), r["text"]) for r in map(json.loads, (HERE / "runs.jsonl").read_text().splitlines()) if r["arm"] in ARMS and key(r) not in out]
    with cf.ThreadPoolExecutor(4) as ex:
        for got in ex.map(look, batches(todo, 4, 7)): out.update(got); f.write_text(json.dumps(out, indent=1, ensure_ascii=False))
    print(len(out), "write-ups,", sum(map(len, out.values())), "statements to check by hand")
