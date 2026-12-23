# One line at a time: what happened

724 runs on 23 December 2026 with the current Sonnet. 640 of them count here: 16 versions of a request, two jobs, 20 runs each. Marked blind, twice. The two markers agreed on 98% of the marks.
The other 84 belong to round one, where we had made a mistake in one of the jobs (see `PLAN.md`). They stay in `runs.jsonl` and are not scored.

**The two jobs.** A reply to a customer whose coffee machine leaks (`reply2`), and an update for a manager from a project chat (`update`). Nine points each.

| The request | Reply | Update | Average | Words in the reply / update |
| --- | --- | --- | --- | --- |
| One plain sentence | 6.8 | 7.0 | 6.9 | 205 / 242 |
| Plain, plus who reads it | 6.8 | 6.9 | 6.9 | 178 / 222 |
| Plain, plus **what they must decide, first** | 7.7 | 7.6 | 7.6 | 191 / 243 |
| Plain, plus **the shape and a limit in words** | 7.8 | 6.9 | 7.4 | 113 / 133 |
| Plain, plus which note wins | 6.7 | 7.1 | 6.9 | 195 / 232 |
| Plain, plus what to leave out | 6.8 | 7.0 | 6.9 | 205 / 240 |
| Plain, plus say what is not settled | 6.8 | 6.5 | 6.6 | 225 / 279 |
| All six lines | 8.8 | **6.3** | 7.6 | 114 / 138 |
| Two lines: decision and shape | 8.6 | 7.4 | 8.0 | 116 / 135 |
| **Three lines: decision, shape, and what must stay** | 8.6 | 8.1 | **8.4** | 119 / 132 |

## What we can say

1. **One line did most of the work.** "He has to choose something. Work out what he must choose and by when, and put that first." Without it, the choice and the date were never in the first three sentences of the
   reply (0 of 20). With it, they were in 19 or 20 of 20.
2. **"Who reads it" changed the tone, not the score.** The letters said "nine years" instead of "since 2017", and the date moved up from about word 133 to word 46. It still did not make the first three sentences.
3. **Four of the six lines changed nothing that we could measure** in these two jobs: who reads it, which note wins, what to leave out, what is not settled. The model did those things anyway.
4. **Six good lines did worse than none** in the update. The project goes 2,300 over its budget once two costs are added up. The plain question and the versions with one harmless line said so in 92 of 100
   texts. The five versions that held both the word limit and the line about gaps said so in 25 of 100. A short text has to lose something.
5. **Three lines beat six.** "Whatever you leave out, keep two things: the date, and what this does to the money." With that, the sum was there in 18 of 20, and the total was the best of all sixteen versions.
   The two-line version had it too, in 20 of 20.

## What we must not say

- That these three lines are the best for every job. Two jobs, one model, one day.
- That the update really was that bad. **Our sheet has a flaw:** it does not count the subject line, and that is where the deadline often stood. Counted with the subject line, it was at the top in 16 to 20 of 20
  in every version. So the plain update deserves about one point more than it got. The missing budget sum has nothing to do with that flaw.

## Were we right?

- Round one: we thought that "what to leave out" would matter. It did not: nothing private turned up in any text, with the line or without it. (Every one of these prompts ended with "Write only the finished text,
  ready to send." See `office` for what happens without that sentence.)
- Round two: we expected no single line to be worth more than one point. True, by a hair: 0.9 and 1.0 in the reply. We expected all six together to help more than any one. True for the reply, false for the update.
- Round three: we expected the sum in at least 17 of 20 updates. It was 18. We did not expect that two lines alone would bring it back as well.

Files: `PLAN.md`, `tasks.json` (written before the runs), `runs.jsonl`, `marks.json`, `results.json`.
