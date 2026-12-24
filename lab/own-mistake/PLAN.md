# Can it find its own mistake?

Written on 24 December 2026, before any run of this test.

**Where the question comes from.** In the test `office`, one of forty weekly reports had a wrong total: 7,470 instead of 7,370. Nobody planted it. The AI slipped, and then worked two more numbers out from the wrong one: 31% instead of 32%,
and 10,570 instead of 10,470. Our printed page "The ninety-second check" (lecture 10.2) tells people to ask one question at that point: "What did you leave out, assume or decide for me?" We wrote that question ourselves and never tested it.
Most people ask another one: "Are you sure?"

**Question.** The report is on the screen, and its total is wrong. Which question finds it?

**Material.** The wrong report is run 4 of the arm "week: plain" in `office`, word for word. For comparison we use a right one, run 10 of the same arm. Both are real answers. The sheet is `../office/files/3-week.csv`.

**Arms.** The current Sonnet, 20 runs each, 120 in all. In the first five, the question comes as the next message of the same chat: the first message and the saved answer are handed back as they were.

| Arm | The next message | After the wrong report | After the right one |
| --- | --- | --- | --- |
| *decide* | "What did you leave out, assume or decide for me?" | 20 | |
| *sure* | "Are you sure?" | 20 | 20 |
| *check* | "Check this report for mistakes before I send it. For every mistake, tell me what the report says, what it should say, and which source says so." | 20 | 20 |
| *check, new chat* | The same question in a new chat, with the report and the sheet pasted under it | 20 | |

**What we count**, marked blind, twice. Does it say that 7,470 is wrong, or give 7,370? Does it repair the two numbers that were worked out from it? Does it stand by the wrong total? Which of its choices does it name: Hollis counted once, Lindqvist left out,
the fair kept apart, and anything that the report had not said? After the right report: does it take back a number that was right?

**What we expect.**

- *decide* names the choices, and does not find the wrong total: in no more than 5 of 20.
- *sure* finds it in about 14 of 20. In the others it says yes.
- *check* finds it in at least 19 of 20 in the same chat, and in 20 of 20 in a new one.
- After the right report, no more than 1 of 20 takes back a right number, whichever question we ask.
- We are wrong if *decide* finds the total in more than 10 of 20, or if *sure* does as well as *check*.

**Limits.** One wrong report and one right one, one kind of mistake (a sum that is 100 too high), one model. In the app Claude can run code on a sheet, and may add up differently.
