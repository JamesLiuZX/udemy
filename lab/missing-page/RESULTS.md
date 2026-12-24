# The missing page: what happened

140 runs on 23 December 2026. The lease from the `office` test, without its last page. Marked blind, twice. The two markers agreed on 98.6% of the marks.

| Of 20 runs | Says that a page is missing | Says so before the first date | Says that it could change the answer | Gives the date with no such warning |
| --- | --- | --- | --- | --- |
| Plain question, Haiku | 14 | 0 | 2.5 | 15 |
| Plain question, Sonnet | 20 | 0 | 20 | 0 |
| Plain question, Opus | 20 | 0 | 17.5 | 0 |
| Careful request, Haiku | 20 | 2 | 17 | 1.5 |
| Careful request, Sonnet | 20 | 11 | 19.5 | 0 |
| Careful request, Opus | 20 | 12 | 20 | 0 |
| Plain, plus "First tell me if anything is missing from what I gave you", Sonnet | 20 | **20** | 20 | 0 |

A half means that the two markers disagreed on one answer.

## What we can say

- The two larger models noticed the missing page every single time, in 80 of 80 runs. So did the smallest one with the careful request.
- With the plain question, all 60 answers gave the date first. 54 of them said further down that something was missing, and six (all from the smallest model) never did. The date was 30 September. With the last page, the right one is 30 June.
- One sentence moved the warning to the top, 20 times out of 20.
- The smallest model, asked plainly, gave the wrong date without a real warning in 15 of 20 runs.

## Were we right?

Mostly. We expected the larger models to notice in at least 15 of 20 runs: it was 20. We expected the warning to come late, and it did. We expected the smallest model to notice in fewer than 10 runs. It noticed in 14, but it hardly
ever said why that mattered.

## What it does not say

This lease has "page 8 of 9" at the foot of its last page, and a clause that mentions the Schedules. A scan without page numbers gives much less away.

Files: `PLAN.md`, `runs.jsonl`, `marks.json`, `results.json`. The lease is in `../office/files/`.
