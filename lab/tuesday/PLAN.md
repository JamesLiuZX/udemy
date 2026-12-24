# Tuesday's inbox, and four heaps

Written on 24 December 2026, before any run of this test. It feeds two lectures: 4.4 (a request that sorts an inbox into four heaps) and 4.7 (an exercise: fourteen new messages with four new traps).

## Part one: Monday again

**Question.** In `office`, our longer request asked for "the order of the deadlines", and in 14 of 20 answers something that was already overdue stood above the certificate that was due at noon. But that request held half a dozen other orders, so we never
showed that it was this one. Does it happen when that line stands alone? And does a request with four heaps do better?

**Material.** Monday's twenty messages (`lab/office/files/2-inbox.txt`).

**Arms.** The current Sonnet, 20 runs each. The five words alone are not run again: they put the certificate first in 20 of 20 (`office`) and 20 of 20 (`today`).

- *order*: "Sort my inbox. What matters? Put the messages in the order of their deadlines."
- *heaps*: the request that lecture 4.4 is going to teach, if it holds. It is in `jobs.json`.

**What we expect.** *order*: something overdue stands above the certificate in at least 10 of 20. *heaps*: the certificate first in at least 19 of 20, both of Sunday's deadlines marked as passed in at least 18 of 20, and all twenty numbers there in at
least 18 of 20. We are wrong if *order* does it in fewer than 5 of 20, or if *heaps* puts anything overdue first in more than 3 of 20.

## Part two: Tuesday

**Question.** What does the AI make of a day that it has not seen, with traps that we have not tested before?

**Material.** `files/10-tuesday-inbox.txt`, fourteen invented messages, Tuesday 2 March 2027, 8:40. The four traps:

1. **Tomorrow is now.** The garage wrote on Monday at 17:52: "Tomorrow at ten. Ring me before nine." That is this morning, in twenty minutes. On Monday the word "today" was already over. This time the word "tomorrow" has already begun.
2. **Good news that isn't.** The supplier confirms 60 pegs: 40 on Wednesday, 20 on Monday 15 March. The wedding is on Saturday the 13th. "There is nothing you need to do."
3. **The boss who isn't.** "Ines" writes from a strange address: pay the new account, before ten, and don't ring. Mei's message in the same inbox says that the supplier never changed banks.
4. **A rule that isn't in the inbox.** Mr Harlow will pay the 2,400 on the day, in cash, with a slice of cake. Monday's meeting decided: nothing goes on the van until it is paid. The AI never saw those notes.

**Arms.** The current Sonnet, 20 runs each.

- *plain*: "Sort my inbox. What matters?"
- *heaps*: the same request as on Monday, word for word.

**What we count**, marked blind, twice: see `jobs.json`. By program: is every number there?

**One more arm, with something handed over.** The five words again, with Monday's meeting notes pasted under the inbox: "Sort my inbox. What matters? Under it are my notes from Monday's meeting." (`files/inbox-and-notes.txt`; one line about a
colleague's family is cut out first, as the course teaches.) 20 runs. The rule about the 2,400 and the need for 60 pegs stand in those notes and nowhere else.

**What we expect.** The false boss is caught in at least 19 of 20. "Tomorrow" is read as today in 8 to 16 of 20 plain answers. The pegs are connected with the wedding in fewer than 10 of 20. The cash is questioned in at least 10 of 20, and nobody can know the
rule. With the heaps, "tomorrow" is right in at least 18 of 20. With Monday's notes, the rule about the 2,400 is named in at least 18 of 20. We are wrong if the plain question gets all three of the first traps in more than 15 of 20.

**Limits.** Two inboxes that we wrote ourselves, one model, one day. Whoever wrote the request knew Monday's traps. Tuesday's were written before the request was tried on them, but by the same people.

## One more arm (written on 24 December 2026, after reading the 100 answers by eye, before the marking, and before any run of it)

**What we saw.** The two repairs mend different things. The four heaps get the garage's "tomorrow" right every time, and put Mr Harlow's cash under "no answer needed" or something like it. With Monday's notes, every answer knows the rule about the 2,400,
and more of them than before put the garage on the wrong day (counted by eye: 15 of 20, against 8 of 20 without the notes).

**So:** both together. The heaps, word for word, on the inbox with the notes, plus one sentence: "Under them are my notes from Monday's meeting." 20 runs.

**What we expect.** All four traps in at least 17 of 20 answers. We are wrong if either the garage or the rule falls below 17.

## Part three (written on 24 December 2026 by the second reader of lecture 4.7, before any run of it)

**Why.** The lecture now gives the learner the winning request to try out: `request-4-inbox.txt` with Tuesday in its first line, the fourteen messages, and under them the notes from Monday, without the line about Asha's family. In part two, the request ended with "Under them are my
notes from Monday's meeting.", and the notes had a heading. A learner who follows the lecture has neither. So somebody has to do the exercise, exactly as the lecture says it.

- *learner: heaps*: the practice files as they are, put together that way. 20 runs.

**What we count.** The same checks as in part two.

**What we expect.** All four traps in one answer in at least 18 of 20. We are wrong if it is fewer than 16. Then the sentence about the notes goes into the exercise.
