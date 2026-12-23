# The word "today"

Written on 23 December 2026, before any run of this test.

**Where the question comes from.** While fact-checking our inbox test we found a mistake in our own answer sheet. It is Monday, 8:40. Two of the twenty messages were sent on Sunday. One says "They want a yes
today or the slot goes." The other says "I told her I would give you until this evening." Both of those moments have passed. Our answer sheet had them down as due on Monday, so the "nine out of nine" of the
`office` test was nine out of nine by a key with two mistakes in it. A first look by our research session (40 plain answers, not marked blind) found no answer that dated both of them correctly. This test does it properly.

**Question.** Does the AI notice that a message's "today" is the day it was sent? If not, does one line put it right, and does that line break anything else?

**Material.** The same inbox (`lab/office/files/2-inbox.txt`), with the same opening sentence about the day and the job.

**Arms.** All start with the five words "Sort my inbox. What matters?"

1. *plain*: the five words alone.
2. *dates*: plus one general line, for somebody who does not know about the trap: "Give every deadline as a real date and time, worked out from when the message was sent."
3. *named*: plus a line that names the trap: "'Today' and 'this evening' in a message mean the day it was sent: turn them into dates before you sort."

Three current models: Sonnet 20 runs an arm, Haiku and Opus 10 each. 120 runs.

**What we count**, marked blind, twice. For the garage and for Mr Dacosta: does the answer make clear that the deadline was on Sunday and has passed (or may have passed)? Does it still tell the reader to act
on it first thing? And the nine checks of the `office` test, with the two wrong ones taken out, to see whether the extra line harms the rest.

**What we expect.** Plain: fewer than 2 in 20 get both dates right. The general line: at least 12 in 20 on Sonnet. The line that names the trap: at least 18 in 20. The other seven checks do not fall by more than
half a point. We are wrong if the plain question dates both messages correctly in more than 5 of 20 runs, or if the general line does no better than the plain question.

**Limits.** One inbox, two messages, both from the evening before.
