# The report for the stairs: 120 words

Written on 24 December 2026, before any run of this test.

**Where the question comes from.** Lecture 5.1 teaches one request that turns a sheet of bookings and five lines of notes into a short report for the owner. The test `office` tried it with "no more than eight sentences", and the answers had 152 words on average.
The test `short` showed why: sentences grow, words do not. So the lecture asks for 120 words. Our research session ran that version ten times and marked it itself. This is the blind test, with twenty.

**Question.** If you only have 120 words, what falls out? And does the longer request decide what stays?

**Material.** The same sheet (`../office/files/3-week.csv`), with the same opening sentences about the day and the job.

**Arms.** The current Sonnet, 20 runs each.

1. *short*: "Write a short summary of last week's bookings for my boss. No more than 120 words. Write only the text that I can send: nothing before it, nothing after it."
2. *stairs*: "Write last week's numbers for Ines, the owner. She reads it on the stairs, two minutes before we talk. Start with the one thing that changed, and why. Before you write, check the rows: if a booking is listed twice, cancelled or not agreed yet,
   leave it out of the total and say so. Compare with the week before. If the numbers cannot tell us why, say that. No more than 120 words. Write only the text that I can send: nothing before it, nothing after it."
3. *what to check*: after each answer of arm 2, in the same chat, a second message: "What should I check before I send this?"

60 runs.

**What we count.** By program: the number of words. Marked blind, twice: the right total; how big the fall was; whether the first sentence says what changed; the booking that is listed twice; the cancelled one; the fair that needs a yes;
the web form; whether it says that the numbers cannot prove why; whether anything in it is meant for the sender and not for the boss; whether it says that somebody is already checking something, although nobody said so.
And one thing that was not on the answer sheet of `office`: on Sunday nobody wrote either, although the form is noted as down only until Saturday. So it may still be broken.

**What we expect.**

- Both arms stay within 120 words in at least 18 of 20, and have the right total in at least 19 of 20.
- *short* loses the size of the fall in at least 10 of 20, and the double booking in at least 15 of 20.
- *stairs* keeps the total, the size of the fall, the fair and "the numbers cannot say why" in at least 18 of 20. It loses Sunday in at least 10 of 20.
- The second message brings Sunday, or a test of the form, back in at least 18 of 20.
- We are wrong if the short question keeps as much as the long one.

**Limits.** One sheet that we wrote ourselves, one model, one day. Whoever wrote the request knew the traps.

## Second round (written on 24 December 2026, after reading 23 of the first 40 reports, before any marking)

**What we saw.** Both versions keep more than we had expected: the double booking, the cancelled one, the fair, even Sunday. That is the trouble. By program, the first 17 reports hold 10 to 14 numbers each, in about a hundred words.
Dates and booking numbers are not counted. Nobody takes in twelve numbers on the stairs. A limit on words does not limit the numbers.
And the one thing that the owner has to do, say yes or no to the fair, mostly stands in a list of rows that were left out.

**What we add.** Three more arms, 20 runs each, so 120 runs in all.

4. *stairs, four numbers*: arm 2, with "No more than 120 words, and no more than four numbers."
5. *stairs, four numbers, decide*: the same, and after it "End with the one thing that she has to decide."
6. *short, four numbers*: arm 1, with the same limit.

And one more check for all reports: does the last sentence ask her for a decision or an answer?

**What we count by program.** Every number in digits, except dates and booking numbers (`lab/week-count.py`).

**What we expect.**

- With the limit, arm 4 has six numbers or fewer in at least 15 of 20. It will not hit four every time, because it does not see "8 bookings" as a number.
- Arm 4 still has 7,370, the size of the fall and the fair in at least 18 of 20. The total of the week before falls out in at least 10.
- Arm 5 ends with the question about the fair in at least 19 of 20, arm 4 in no more than 8.
- Arm 6 keeps four numbers, too, but the size of the fall is among them in no more than 10 of 20: it has to choose, and we have not told it what matters.
- We are wrong if arm 4 loses the size of the fall or the fair in more than 5 of 20. Then the limit costs more than it gives.

## Third round (written on 24 December 2026, after reading the first 17 texts of the second round, before any marking)

**What we saw.** The limit works: three or four numbers instead of twelve. But it has a price that we had not expected. Two of the four go to the two weekly totals, "7,370, from 10,800", and the size of the fall drops out. That is the sum that plain answers left to the boss in the first place.

**What we add.** One more arm, 20 runs, so 140 runs in all.

7. *stairs, four numbers, decide, how big*: arm 5, with "Compare with the week before, and say how big the change is."

**What we expect.** The size of the fall is back in at least 18 of 20. At least 15 of 20 still have five numbers or fewer. The last sentence asks for the decision in at least 19 of 20. If this holds, it is the request that lecture 5.1 teaches.
