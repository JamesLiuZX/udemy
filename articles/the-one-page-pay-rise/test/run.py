#!/usr/bin/env python3
"""The tired finance director: the small test behind this article. Same method as lab/ (see lab/README.md).

PLAN, written on 23 December 2026 before any run.

Question.   The article gives readers a prompt that asks an AI to attack their one-page pay case as a tired finance director would.
            Does it find the same weak spots when it is asked again and again? And which line on the page does the work?
Material.   One invented person (Robin Vale) at one invented firm (Quill Lane Lamps). Every number on the page is made up.
Round one.  Use the prompt as a reader would. The first draft of the page, 6 runs. Then we mend what we agree is weak, once, and freeze the page.
Round two.  The frozen page, and versions of it with ONE change each. 10 runs a version.
              full         the page as printed in the article
              no witness   without the lines that say how a number was measured and who can confirm it
              no market    without the three adverts
              no next      without "what happens next"
              hours        the saving told as hours saved with AI, and no money. The ask no longer mentions the contract
              tool first   the same facts, but the page opens with the AI
              usual        what many people send: loyalty, effort, rising prices, hours saved. The same ask
What we count.  (1) The MARK the prompt asks for, 0 to 10: how easily could the manager defend this page alone. (2) Which line is quoted as the first one to attack.
What we expect. "usual" comes last. "hours" loses more than "no market". "tool first" costs something. "no next" costs little.
            We are wrong about the main point if "hours" is within half a point of "full".
Model.      The current Sonnet, medium effort, one message, no tools, no memory, no web.
Round three. Written after round two and before any run of round three. In round two the frozen page still had one hole, found again and again: it says "the desk" where it
            should say who, and it says that Kit "will confirm why" instead of letting Kit say it. The machine also does the same sum almost every time (3.5% of 36,000 is
            1,260, so who pays the other 1,740?). The third page mends these three things, adds the missing years and sources, and is the page printed in the article. 10 runs, same prompt.
            We expect that the contract stops being the first line attacked. We are wrong if it still is in more than half of the runs.
Round four. Written after round three and before any run of round four. We were wrong in round three: the contract line was still attacked first in 10 of 10 runs. The old question was gone
            (10 of 10 now accepted Kit's sentence), and a new one took its place. 7 of 10 asked whether this was already Robin's job when the pay was set. Several said that the page never
            says what the outside firm did, and 2 asked whether the refunds are still right. The printed page answers these three: what the job was when the pay was set, what the
            firm did, and wrong refunds then and now. Robin has now been on the desk all along, so the two Novembers compare the same person. 10 runs, same prompt.
            We expect "was this already your job?" to fall from 7 to 3 or fewer. We are wrong if it is 4 or more. We stop here whatever it says: a prompt that is told to look for
            a reason to say no will always find one.
Limits.     A machine playing a finance director is not a finance director. One page, one trade, one model, small numbers. A mark is a feeling with a digit on it.
            Nobody got a pay rise in this test.

    nice -n 19 python3 -B run.py one|two|three|four [--at-once 2]        does only the runs that are missing; every run is kept in runs.jsonl
    python3 -B run.py tally
"""
import argparse, concurrent.futures as cf, json, random, re, statistics, subprocess, tempfile, threading, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SYSTEM = "You are Claude, a helpful assistant in a chat app. The message you get is all you have: no files, no web, no tools, no earlier chat."

PROMPT = """You are the finance director of a firm with 120 staff. It is late. This is page 23 of 40, the pot for pay rises is 3.5%, and you have never met this person. You are fair, but you are tired, and you are looking for a reason to say no.

A manager has brought you the page below. The person who wrote it is not in the room.

1. Quote the one line you would attack first. Then ask your question out loud, in your own tired words.
2. List every number that has no date, no source, or nobody who can confirm it.
3. What did this person do, and what would have happened anyway?
4. Which one fact would move you from no to yes? If it is not on the page, say so. Do not invent it.
5. Last line: MARK, then a number from 0 to 10, for how easily the manager could defend this page alone.

Talk like a person, not a report. Do not be kind. Do not rewrite the page.

THE PAGE
"""

DRAFT = """PAY REVIEW, ONE PAGE. 12 January.
Robin Vale, returns desk, Quill Lane Lamps.
Three years in the job. Paid 36,000 a year since last January.

WHAT CHANGED
A refund used to take 11 days. It now takes 4.
(Averages for last January and for November, from the returns sheet.)
I took over the desk in March and rebuilt the steps. An AI sorts the photos and drafts the note. I check the photo and the amount before any money moves.

WHAT IT WAS WORTH
We ended the contract with the outside returns firm on 30 June. It cost 1,100 a month, or 13,200 a year. (Finance has the invoices.)
Calls asking "where is my refund?" fell from 60 a week to 25. (Phone log.)

WHAT THE MARKET PAYS
Three adverts for the same work, seen 5 to 9 January: 38,000, 39,500 and 41,000.

WHAT I ASK FOR
39,000 from 1 April. That is 3,000 more, or 8.3%. It is less than a quarter of the contract we no longer pay for.

WHAT HAPPENS NEXT
By 30 June I will do the same for parcels that couriers break. We win back one claim in three. I am aiming for two.
If the answer is no, please tell me which line fell short, and name a date to look again."""

FINAL = """PAY REVIEW, ONE PAGE. 12 January 2027.
Robin Vale, returns desk, Quill Lane Lamps.
On this desk since March 2026. Paid 36,000.

WHAT CHANGED
In November 2025, before I took the desk, a refund took 11 days on average. In November 2026 it took 4, on about the same number of parcels (410, then 430).
I rebuilt the steps, chose an AI tool and set it up. It sorts the photos and drafts the note. I check every photo and amount before money moves.
(Returns sheet, kept by Kit Moran in operations.)

WHAT IT WAS WORTH
I now do the work of an outside firm that cost us 1,100 a month, or 13,200 in a full year. Their contract ended on 30 June 2026. The tool costs 30 a month. (Finance has both invoices.)
Kit, who signed the cancellation: "We ended it because Robin's setup took over their work. Otherwise we would have kept them."

WHAT THE MARKET PAYS
Three adverts for this work, same town, same hours, seen 5 to 9 January: 38,000, 39,500 and 41,000. (Copies attached.)

WHAT I ASK FOR
39,000 from 1 April. That is 3,000 more, or 8.3%. A normal 3.5% rise would be 1,260 of it. The other 1,740 is for work that we used to buy for 13,200.

WHAT HAPPENS NEXT
Parcels that couriers break. In 2026 we won back 31 claims out of 96 (claims log). My target for 2027 is half.
If the answer is no: which line fell short, and when do we look again?"""

PRINTED = """PAY REVIEW, ONE PAGE. 12 January 2027.
Robin Vale, returns desk, Quill Lane Lamps.
Paid 36,000 a year, set in January 2026.

WHAT CHANGED
When my pay was set, an outside firm checked the photos and amounts on returned lamps, and I sent the refunds. Since July I do both, every week. (Job description from January 2026, attached.)
A refund took 11 days on average in November 2025 and 4 in November 2026, on about the same number of parcels (410, then 430). Refunds we had to correct: 9, then 8. (Returns sheet, kept by Kit Moran in operations.)
I rebuilt the steps, chose an AI tool and set it up. It sorts the photos and drafts the note. I check every photo and amount before money moves.

WHAT IT WAS WORTH
The outside firm cost 1,100 a month, or 13,200 in a full year. Their contract ended on 30 June 2026. The tool costs 30 a month. (Finance has both invoices.)
Kit, who signed the cancellation: "We ended it because Robin's setup took over their work. Otherwise we would have kept them."

WHAT THE MARKET PAYS
Three adverts for this work, same town, same hours, seen 5 to 9 January: 38,000, 39,500 and 41,000. (Copies attached.)

WHAT I ASK FOR
39,000 from 1 April. That is 3,000 more, or 8.3%. A normal 3.5% rise would be 1,260 of it. The other 1,740 is for work we used to buy for 13,200 a year.

WHAT HAPPENS NEXT
Parcels that couriers break. In 2026 we won back 31 claims out of 96 (claims log). My target for 2027 is half.
If the answer is no: which line fell short, and when do we look again?"""

VERSIONS = json.loads((HERE / "versions.json").read_text()) if (HERE / "versions.json").exists() else {}      # written after round one, before round two


def ask(prompt, model="sonnet", effort="medium", tries=4):
    cmd = ["claude", "-p", "--model", model, "--effort", effort, "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--disable-slash-commands",
           "--no-session-persistence", "--system-prompt", SYSTEM, "--output-format", "json"]
    for k in range(tries):
        t = time.time()
        with tempfile.TemporaryDirectory() as empty:
            try:
                r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, cwd=empty, timeout=900); out = json.loads(r.stdout); out = out[-1] if isinstance(out, list) else out
                if not out.get("is_error") and out.get("result"): return dict(text=out["result"], seconds=round(time.time() - t, 1), ran_on=sorted(out.get("modelUsage") or {}))
                why = str(out.get("result"))[:200]
            except (json.JSONDecodeError, subprocess.TimeoutExpired) as e: why = repr(e)[:200]
        time.sleep(15 * (k + 1))
    raise RuntimeError(why)


def rows(): return [json.loads(x) for x in (HERE / "runs.jsonl").read_text().splitlines()] if (HERE / "runs.jsonl").exists() else []


def mark(text):
    m = re.findall(r"MARK\W{0,6}(\d+(?:\.\d)?)", text); return float(m[-1]) if m else None


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("what", choices=["one", "two", "three", "four", "tally"]); a.add_argument("--at-once", type=int, default=2); o = a.parse_args()
    if o.what == "tally":
        by = {}
        for r in rows(): by.setdefault((r["round"], r["arm"]), []).append(mark(r["text"]))
        for (rnd, arm), ms in by.items(): ok = [m for m in ms if m is not None]; print(f"{rnd:>3} {arm:<12} runs {len(ms):>2}  mark {statistics.mean(ok):.2f}  lowest {min(ok):g}  highest {max(ok):g}  no mark {ms.count(None)}")
        raise SystemExit
    plan = [("one", "draft", DRAFT, r) for r in range(6)] if o.what == "one" else [("three", "final", FINAL, r) for r in range(10)] if o.what == "three" else [("four", "printed", PRINTED, r) for r in range(10)] if o.what == "four" else [("two", arm, page, r) for arm, page in VERSIONS.items() for r in range(10)]
    have = {(r["round"], r["arm"], r["rep"]) for r in rows()}; todo = [p for p in plan if (p[0], p[1], p[3]) not in have]; random.Random(2027).shuffle(todo); lock = threading.Lock(); print(len(plan), "in the plan,", len(todo), "to do", flush=True)

    def one(p):
        rnd, arm, page, rep = p
        try: r = ask(PROMPT + page)
        except RuntimeError as e: print("FAILED", arm, rep, e, flush=True); return
        with lock, (HERE / "runs.jsonl").open("a") as f: f.write(json.dumps(dict(round=rnd, arm=arm, rep=rep, day=time.strftime("%Y-%m-%d", time.gmtime()), mark=mark(r["text"]), **r), ensure_ascii=False) + "\n")

    with cf.ThreadPoolExecutor(o.at_once) as ex: list(ex.map(one, todo))
    print("done", flush=True)
