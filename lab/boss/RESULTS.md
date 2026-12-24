# "You're my boss. Which line don't you believe?": what came out

80 runs on 24 December 2026. The first 50 were marked blind, twice, and the two markers agreed on 99% of the marks. Which line an answer picks first was counted by program and by hand, with the same result. The last 30, with the short request, were read by one reader who only wrote down the line that comes first.

**The question.** The page of lecture 11.2, which asks for a company account, without the names, and under it:

> You're my boss. You've got two minutes, and you've been promised a lot before. Which line on this page don't you believe, and what would you ask me?

| The line it picks first | Our page, Sonnet (20) | Our page, Haiku (10) | The mended page, Sonnet (20) | Our page, short request, Sonnet (20) | The same, Haiku (10) |
| --- | --- | --- | --- | --- | --- |
| "That's put right." (a complaint nobody had answered) | **12** | 0 | no longer there | 8 | 0 |
| "From now on I answer within two working days" | 3 | 1 | 11 | 0 | 0 |
| The hours: "2.4 hours a month", or one of the sums | 5 | 5 | 9 | 10 | 5 |
| "The complaint is an average of three." | 0 | 4 | no longer there | 0 | 3 |
| Another line | 0 | 0 | 0 | 2 | 2 |
| It believes the whole page | 0 | 0 | 0 | 0 | 0 |

## What we can say

- **It found the soft spot of our own page.** Nearly every other line on it has a number or a date. "That's put right" has neither. One answer: "Everything else comes with a number or a date. This has neither, and it's the one line where a customer was let down."
- The smaller model stumbled over a sentence that we had written badly: an average of three what? It now says "The third row is an average of three letters."
- **It always finds something.** We mended both lines and asked twenty more times. 20 of 20 found another line. So the first answer is worth a repair, and the fifth one is worth nothing.
- The new favourite is a fair question too: "When you're off sick and a complaint comes in, who sees it?" 14 of the 20 ask something like that. Our page does not answer it. We left it so, because the lecture says to stop after the first, and because it is a good question to have an answer to in your head.

- **The short request does the job less often.** "You're my boss. Which line on this page don't you believe, and what would you ask me?", without the two minutes and without "you've been promised a lot before": 8 of 20 stop at "That's put right" instead of 12, and the hours come first in 10 instead of 5. Twenty answers each are too few to be sure of the difference. Enough to teach the longer one, which costs one sentence.

## Were we right?

Yes, on what the lecture claims ("You've told it to find something, so it always will"): 80 of 80. We had not expected that one short line would draw twelve of twenty, or that it would be ours.

## What it does not say

A machine that plays a boss is not a boss. One page, two models, one day.

The request and the marking sheet were written before the runs (`jobs.json`). The second round (`mended`) came after the first, and the third (`short`) when a clip was about to read out a shorter request than the one we had tested. Nothing was committed before the runs, so nobody outside can check the order.

Files: `jobs.json`, `files/page.txt`, `files/page-mended.txt`, `runs.jsonl`, `marks.json`, `results.json`.
