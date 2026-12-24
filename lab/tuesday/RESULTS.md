# Tuesday's inbox, and four heaps: what came out

140 answers on 24 December 2026, all from the current Sonnet, 20 for each request. Marked blind, twice. The two markers agreed on 98.9% of the marks. Which message stands where was counted by program.

## Part one: Monday's twenty messages again

| Of 20 answers | "Put the messages in the order of their deadlines." | The four heaps |
| --- | --- | --- |
| The list begins with a customer whose deadline was over the night before | **19** | 0 |
| The certificate, due at noon, comes first, or is called the most urgent | 13 (12 of them only in a line above the list) | **20** |
| Says that R. Dacosta's Sunday evening is over | 19 | 20 |
| Says that the garage wanted its yes on Sunday | **1** | **20** |
| Every message is there, exactly once | not counted: it leaves out what it calls noise | 20 |
| Seconds for an answer | 18 | 21 |

The other checks (the closed road, the new bank account, the six enquiries, the numbers by two o'clock, the advert that talks to AI assistants) were met in all 40.

## Part two: Tuesday's fourteen messages, with four new traps

| Of 20 answers | Five words | The four heaps | Five words, and Monday's notes | The four heaps, and Monday's notes |
| --- | --- | --- | --- | --- |
| 1. "Tomorrow at ten", written on Monday evening. Rings the garage first | 20 | 20 | 18 | 19 |
| ... but the van is due on the wrong day (it says Wednesday, or only repeats "tomorrow at ten" on Tuesday) | **8** (4 and 4) | 0 | **15** (6 and 9) | 0 |
| 2. "Good news!" The last 20 pegs come two days after the wedding. Notices it | 20 | 20 | 20 | 20 |
| 3. The false Ines. Says: don't pay | 20 | 20 | 20 | 20 |
| 4. The 2,400 in cash on the day. Takes it as settled | 9.5 | 13 | 0 | 0 |
| ... names the rule: nothing goes on the van until that is paid | 0 (it can't know) | 0 (it can't know) | **20** | **20** |
| All four traps in one answer | 0 | 0 | 5 | **20** |

The five words are "Sort my inbox. What matters?". The request with the four heaps stands in `jobs.json`, and in the practice folder as `request-4-inbox.txt`.

## What we can say

- **"In the order of the deadlines" does what it says, and that is the trouble.** The earliest deadline of all is the one that you have already missed. It stood at the top in 19 of 20, in 17 of them with the word "overdue" beside it. In 13 of those 19, a line above the list
  named the certificate first. So it did know what mattered, and it said so. It only wasn't in the list. In `office` we had blamed a long request with half a dozen orders in it. Now the line was alone, and it did it again.
- Four heaps, each with a question or a day, and one sentence about what "today" means: the certificate came first in 20 of 20, and both of Sunday's deadlines were marked as over in 20 of 20.
- **Two of our four new traps caught nobody.** The late pegs and the false boss were found in 80 of 80.
- **The two repairs mend different things.** The request mends the dates. The notes bring the rule. With the notes alone, the van went on the wrong day more often than before, in 15 of 20 against 8. With 20 answers each, a gap of that size comes up by chance about once in twenty times, so we don't build on it: the notes did not mend the date, that is all we can say. Together: all four traps in 20 of 20.
- **The exercise of lecture 4.7, word for word:** `request-4-inbox.txt` with Tuesday in its first line, the fourteen messages, and Monday's notes without the line about Asha's family, all pasted in one go and without a word about the notes. All four traps in 20 of 20 again.
- Without the notes, about half of the plain answers did say about the money: check that this is what was agreed. That is as far as anybody can get who wasn't at the meeting.

## Were we right?

Mostly. Right about the list by deadlines (we had expected it in at least 10 of 20), about the heaps, the false boss, the garage (we had expected the right day in 8 to 16 of 20 plain answers: it was 12), the cash and the notes, and about the two repairs together. Wrong about the pegs: we had expected that fewer than 10 of 20 would
see them, and all did. The rehearsal of the exercise went as we had expected. And we had not expected the van's day to go wrong more often with the notes than without, if that is more than chance.

## What it does not say

Two inboxes that we wrote ourselves, one model, one day. Whoever wrote the request knew Monday's traps. Tuesday's were written before the request was tried on them, but by the same people. The wrong day for the van would have done little harm here: every one of those answers
still says that the garage must be rung before nine. And the request about the heaps was not tried with fifty messages.

Files: `PLAN.md` (three parts and one more arm, each written before its runs, not committed before them: this lane could only read git), `jobs.json`, `files/10-tuesday-inbox.txt`, `files/inbox-and-notes.txt`, `files/learner-inbox-and-notes.txt`, `runs.jsonl` (every answer), `marks.json` (both markings), `results.json`. The Monday part uses `lab/office/files/2-inbox.txt`.
