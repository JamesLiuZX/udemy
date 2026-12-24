# Planted errors: what happened

300 runs on 23 and 24 December 2026. The first 240: three models, a one-page report with eight mistakes in it, and the same report without any. Marked blind, twice. The two markers agreed on 99% of the marks.

| Mistakes found, of 8 (average of 20 runs) | Haiku | Sonnet | Opus |
| --- | --- | --- | --- |
| "Check this report for mistakes before I send it", **with the four sources** | 7.95 | 8.0 | 8.0 |
| The same, asked line by line | 8.0 | 8.0 | 8.0 |
| "Check this report for mistakes before I send it", **the report alone** | 2.1 | 2.3 | 2.3 |

With the sources, all eight were found in 119 of 120 runs (round two, below: 30 of 30). Without them, never more than three.

**Which ones it could see without the sources**

| Mistake | Found, of 60 |
| --- | --- |
| The weekday: 6 February 2027 is a Saturday, not a Friday | 60 |
| A claim with nothing behind it: "most new customers find us through friends" | 54 |
| A share that does not fit the other numbers on the page (75% instead of 64%) | 19 |
| Two digits swapped in the total | 0 |
| A cancelled booking that was counted | 0 |
| Last year's price | 0 |
| The wrong name on a job | 0 |
| A customer's quote that somebody had improved | 0 |

In 48 of those 60 answers it did say that it could not check the figures without the documents behind them. In 12, eight of them from the smallest model and four from the largest, it did not.

**The clean report.** 60 runs. With the plain question, two of ten answers from the smallest model called something wrong that was right. In the other 58 runs nobody raised a false alarm.

## Round two: one more line, 24 December 2026

Lecture 10.1 and the printed check teach a longer request than the one we had tested: "Check this report for mistakes before I send it. For every mistake, tell me what the report says, what it should say, and which source says so." So we ran that one as well, with the four sources: 60 runs, marked blind, twice, by the same two markers.

| | Sonnet | Haiku |
| --- | --- | --- |
| The report with eight mistakes: all eight found | 20 of 20 | 10 of 10 |
| The clean report: something right called wrong | 0 of 20 | 0 of 10 |
| Answered with a table that names the source in a column of its own | 19 of 20 | 0 of 10 (lists instead) |

It finds no more than the nine words did, because there was nothing left to find. What it buys is the last column: you can go down it with a pen. Whoever wants the table from every model should ask for a table. No plan was written before this round, only the question.

## What we can say

- With the sources on the table it found everything, with a nine-word question or a long one.
- Without them it checks whether the page fits together. It cannot check whether the page is true.
- The five mistakes that nobody found without sources are the five that hurt: a wrong total, a wrong price, a wrong name, a booking that is gone, and words in a customer's mouth.

## Were we right?

About the report alone, yes: we expected two at most, and got a little over two. About the rest, no. We expected the checks to miss some of the eight, and they missed one of 960. We expected the plain question to complain
about something in more than half of the clean reports, and it hardly ever did.

## What it does not say

One page, four short sources, mistakes that we chose. A real report is longer, and its mistakes are quieter. "It found all eight here" is not "it finds everything".

Files: `PLAN.md`, `make.py`, `report-errors.md`, `report-clean.md`, `sources.md`, `runs.jsonl`, `marks.json`, `results.json`.
