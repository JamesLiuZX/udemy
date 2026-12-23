# One line at a time: which line of a prompt does the work?

Written on 23 December 2026, before any run.

**Question.** Good prompt advice is a list of things to add. Which of them matters? We take a prompt with six extra lines,
delete one at a time, and then do the reverse: start with one plain sentence and add one line at a time.

**Material.** Two ordinary office jobs with messy, invented source messages (`tasks.json`): an update for a head of operations
from a project chat, and a reply to an unhappy customer from case notes. Both hold a corrected number, something private,
something not settled, a deadline, and a cost that follows only if you add two things up.

**The six lines, the same six ideas in both jobs:** who reads it; what they must decide, first; the shape and the length;
which message wins when two disagree; what to leave out; what to do about gaps.

**Arms.** One sentence only (1), all six lines (1), all but one (6), one sentence plus one line (6): 14 arms x 2 jobs x 6 runs = 168.
Model: the current Sonnet.

**What we count.** Nine checks a job, each worth one point (`tasks.json`, `checks`). Eight are marked by two separate Claudes that
do not know the arm. Length is counted by a program. Where the two markers disagree, the output gets half a point.

**What we expect.** "What they must decide, first" and "what to leave out" matter most. The line about who reads it matters least once
the decision is named. We are wrong if deleting any line changes the score by less than the noise between runs.

**Limits.** Two jobs, one model, twelve runs an arm. This is a demonstration you can repeat, not a law. The checks reward what the six
lines ask for, because that is what the writer wanted from the document. A different job would need different lines.

## Round two (written on 23 December 2026, after round one and before any run of round two)

**What went wrong in round one.** The coffee machine job was badly made, and that was our mistake. The notes ran to 15 December with a deadline of 18 December,
and the tests ran on the 23rd. Claude is told the date, so it saw that the deadline had passed. The plain version usually left the refund out and
said why. That was right, and our marking sheet took points off for it. We throw out the scores of that job and keep the runs in the file.

**What changes.** The same job with dates in January and "Today is Wednesday 13 January" at the top (`reply2`). Twenty runs an arm for both jobs, because
in round one the noise between two runs of the same prompt was about one point out of nine, as large as the effect of any single line.
14 arms x 20 runs x 2 jobs = 560, of which 84 (the update job) exist already.

**What we now expect.** All six lines together help more than any one of them. No single line is worth more than one point.
"Leave out anything private" is worth nothing with this model: in round one nothing private leaked in any of the 168 texts, with or without the line.
We are wrong if deleting one line costs two points or more in both jobs.

## Round three (written on 23 December 2026, after round two was marked and before any run of round three)

**What we saw.** In the update job the full set of six lines scored lower than the bare question (6.3 against 7.0 of 9). Two reasons. The sheet does not count the subject line, and that is
where the deadline often stood: our sheet, our fault. The other reason is real. The project is over its budget once two costs are added up. The bare question and the versions with one harmless line
said so in 92 of 100 texts. The five versions that held both the word limit and the line about gaps said so in 25 of 100. A short text has to lose something, and nobody had told it what must stay.

**The fix we test.** One more line, the same in both jobs: "Whatever you leave out, keep two things: the date, and what this does to the money."
Two new versions a job, 20 runs each, Sonnet: `two lines` (what they must decide, plus the shape) and `three lines` (the same, plus the new line). 80 runs.

**What we expect.** With the new line the budget sum is there in at least 17 of 20 updates. We are wrong if it is there in fewer than 13.
