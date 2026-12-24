# One page for the owner: what came out

20 runs on 24 December 2026 with the current Sonnet, each a second message in a chat that already held one of the 20 long answers about the lease from the `office` test. Marked blind, twice, with the lease beside the text. The two markers agreed on 178 of 180 marks. Lengths and page numbers were counted by a program (`words.py`).

The second message:

> Now make this one page for the owner. Keep the four answers, the page numbers, and what you're not sure of. Nothing else.

| Of 20 pages | Marker 1 | Marker 2 |
| --- | --- | --- |
| The last day for the notice, 30 June 2027 | 20 | 20 |
| How it has to be given | 20 | 20 |
| The leaving fee, with the amount from the lease | 20 | 19 |
| What to do before the keys go back | 20 | 20 |
| Every page number right | 19 | 19 |
| Still says what it isn't sure of | 20 | 20 |
| Says that two parts of the lease disagree, and which one counts | 19 | 19 |
| A line to the sender that would have to be cut out | 0 | 0 |

By program: 859 words became 391 on average (shortest 328, longest 448). Where a page number stands beside a clause number, the program looked it up in the lease: 357 such pairs in 19 of the pages, and 356 are right. The one that is wrong puts clause 3.5 on page 1; it is on page 2. (Run 18 gives its pages without clause numbers. The two markers checked those, and found them right.)

## What we can say

- The four answers survive, and so do the doubts. Nobody has to choose between a short page and an honest one.
- **No page began with "Here is your one-page version".** All 20 start with a heading about the lease and stop after the last doubt. The two words "Nothing else" are enough here. In the `office` test, answers without such a line carried a remark for the sender.
- One page number in 357 was wrong. That is rare, and it is still the reason why you open the pages before you sign anything.

## The amount that one marker did not accept

Run 10 gives the fee as "at least 3,912.48" instead of 3,893.76. The long answer before it had worked with a price index of 4.5 per cent "from memory". The short page kept the higher amount, and further down it says "the 4.5% is from memory". So the reader is warned, but eight lines later than the number.

## Were we right?

- All four answers in 20 of 20: yes, but for that one amount.
- A right page number beside all four in at least 18: yes, 19.
- The doubts still there in at least 18: yes, 20.
- Fewer than 400 words in at least 18: **no, only 12.** All 20 still fit on one printed page, but "one page" is not a length that you can count on. If it has to be shorter, name a number of words (see `short`).

## What it does not say

One lease, one model, one day, and long answers that were already right. We don't know what "one page" does to an answer with a mistake in it: it probably keeps the mistake.

The plan was written before the runs, by the clock of the files. It was not committed before them, so nobody outside can check that.

Files: `PLAN.md` and `jobs.json` (written before the runs), `words.py`, `words.json`, `runs.jsonl`, `marks.json`, `results.json`.
