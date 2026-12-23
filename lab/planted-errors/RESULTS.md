# Planted errors: what happened

240 runs on 23 December 2026: three models, a one-page report with eight mistakes in it, and the same report without any. Marked blind, twice. The two markers agreed on 99% of the marks.

| Mistakes found, of 8 (average of 20 runs) | Haiku | Sonnet | Opus |
| --- | --- | --- | --- |
| "Check this report for mistakes before I send it", **with the four sources** | 7.95 | 8.0 | 8.0 |
| The same, asked line by line | 8.0 | 8.0 | 8.0 |
| "Check this report for mistakes before I send it", **the report alone** | 2.1 | 2.3 | 2.3 |

With the sources, all eight were found in 119 of 120 runs. Without them, never more than three.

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

## What we can say

- With the sources on the table it found everything, with a five-word question or a long one.
- Without them it checks whether the page fits together. It cannot check whether the page is true.
- The five mistakes that nobody found without sources are the five that hurt: a wrong total, a wrong price, a wrong name, a booking that is gone, and words in a customer's mouth.

## Were we right?

About the report alone, yes: we expected two at most, and got a little over two. About the rest, no. We expected the checks to miss some of the eight, and they missed one of 960. We expected the plain question to complain
about something in more than half of the clean reports, and it hardly ever did.

## What it does not say

One page, four short sources, mistakes that we chose. A real report is longer, and its mistakes are quieter. "It found all eight here" is not "it finds everything".

Files: `PLAN.md`, `make.py`, `report-errors.md`, `report-clean.md`, `sources.md`, `runs.jsonl`, `marks.json`, `results.json`.
