# The lab: small, honest tests behind our films, lectures and articles

Anyone can repeat what other people found. This folder holds the things only we have: tests we designed, ran and
published, with the losers left in.

**House rules**

1. The plan is written and committed before the first run. It says what we count and what would prove us wrong.
2. Every run is kept in `runs.jsonl`, the bad ones too. Nothing is dropped unless the plan said so.
3. Sample data only. Invented people, invented companies, invented messages. Real numbers carry a source and a date.
4. We say how many times we ran it, on what, and on which day. A small test is called small.
5. Whoever scores the answers does not know which version they are scoring.
6. If the result is dull, or proves us wrong, we publish that.

| Test | Question | Runs | State |
| --- | --- | --- | --- |
| [`coin-flips`](coin-flips/) | How good does the luckiest of fifty coin flips look, and what does it do next? | 2,000 repeats, no AI involved | done |
| [`portfolio-check`](portfolio-check/) | Give AI the same messy portfolio again and again. How often are the sums right, and does a better brief help? | 120 | see folder |
| [`long-list`](long-list/) | Paste a longer and longer list. When does the total go wrong, and does the answer say so? | 144 | see folder |
| [`one-line`](one-line/) | Delete one line at a time from a good prompt. Which line mattered? | 168 | see folder |
| [`agreement`](agreement/) | Ask the same question while leaning each way. Does the AI follow? | 180 | see folder |
| [`interview`](interview/) | Score one job interview answer told five ways, twenty times each. What moves the score? | 100 | see folder |

**How the AI tests are run.** Each run is a fresh Claude that sees one message, plus a few lines of technical housekeeping that
Claude Code adds to every call (the date, the operating system). No memory, no web, no files, no tools, no earlier chat. The runs go
through the Claude Code command line at medium effort, not through the Claude app, so the app may behave a little differently.
Models are the ones current on the day in the folder's plan. Repeat the tests later and you will get other numbers.
That is normal, and it is one of the lessons.

```bash
python3 lab/run.py portfolio-check long-list one-line agreement interview   # does only the runs that are missing
python3 lab/mark.py                                               # blind marking, then results.json in each folder
```
