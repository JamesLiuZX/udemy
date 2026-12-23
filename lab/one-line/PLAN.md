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
