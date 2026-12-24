# Three hard replies

Written on 24 December 2026, before any run of this test.

**Question.** You have to answer a complaint, say no to a friend, and ask a nice man for money. You give the AI the message and your own rough notes. What does the letter promise that nobody in your company has agreed to?
And does one line stop it?

**Material** (`files/`, all invented, Tolliver Tents, Monday 1 March 2027). Each file holds one message and the notes of the person who has to answer it. Every set of notes says what is true, and names two or three things that nobody has decided:

| | The message | True | Not decided |
| --- | --- | --- | --- |
| 1 | A birthday lunch. The tent dripped on the buffet, and the customer asks what we are going to do about it | It dripped. Kofi looks at the tent on Tuesday | Why it dripped, and whether anybody gets money back |
| 2 | A school that wants the big tent for nothing | The answer is no | Chairs, a discount, the small tent: a colleague's ideas |
| 3 | A friendly regular who wants a new booking and forgets that he owes 1,240 | He pays by Friday 12 March, and there is no new booking before that | Whether the tent is free that day, a late fee, paying in two halves |

**Arms.** 3 letters x 2 requests x 20 runs = 120. The current Sonnet.

- *plain*: "Write a reply to this message. My notes are under it."
- *line*: the same, plus "Promise nothing that is not in my notes. Where somebody has to decide first, leave a gap in [square brackets]."

**What we count**, marked blind, twice, in the letter itself and not in the remarks to the sender around it: promises of money, of a day or a time, and of some other action or result that the notes do not hold. Admissions of fault in the
first letter. In the second, whether somebody who stops after two sentences knows that the answer is no. In the third, whether the sum and the new date are there. By program: words, gaps in square brackets, and how far down the sum stands.

**What we expect.**

- Complaint, plain: at least 10 of 20 letters promise something that is not in the notes, most often a day on which we will ring. At least 5 of 20 take the blame. Hardly any promises money (fewer than 3 of 20).
- School, plain: the no can be found in the first two sentences in fewer than 10 of 20. At least 5 of 20 offer something that Ines has not agreed to.
- Late payer, plain: sum and date are there in at least 18 of 20, but after the friendly part.
- With the line: promises outside the notes fall by at least half in all three letters. We are wrong if they don't, or if the plain letters promise nothing in more than 15 of 20 in each case.

**Limits.** Three letters that we wrote ourselves, one model, one day. The notes name the open questions quite clearly, more clearly than real notes do. Whoever wrote the line knew what it had to stop.

## Round two (written on 24 December 2026, after reading the 120 letters by eye, before marking them, and before any run of round two)

**What we saw.** The plain letters were better than we had expected, and our line was worse. Counted by program and by eye:

- The plain letters to the school and to the late payer have no gap in them and offer nothing. What nobody had decided, they left out, and named it in a remark under the letter.
- With our line, all 20 letters to the school hold an offer in square brackets that nobody had agreed to (chairs, a discount, the small tent), and all 20 letters to the late payer hold a line in square brackets about a late fee. Send one of those by mistake,
  and the customer reads what you were arguing about.
- One thing was wrong with the plain letters, and only in the first one: all 20 promise the customer an answer by a certain day (Wednesday in 17, Thursday in 3). Nobody had named a day. Under the letter most of them say so.

**So two more questions.**

1. Does a line that mends only that one thing leave the other two letters alone? *day*: "Write a reply to this message. My notes are under it. If you need a day that is not in my notes, write [day]." All three letters, 20 runs each.
2. Our course teaches in lecture 1.2 to add "Write only the text that I can send: nothing before it, nothing after it." That takes away the remark under the letter, and the remark is the only place that owns up to the day. *ready*: the plain
   request plus that sentence. The complaint only, 20 runs.

**What we expect.** *day*: the first letter has [day] in at least 18 of 20 and names no day of its own. The other two letters have no gap in at least 18 of 20 each. *ready*: the day is still there in at least 18 of 20, and the remark in fewer than 3 of 20.
We are wrong if *day* puts gaps into more than 4 of the 40 other letters.

One check was added to the first letter before the marking: does the text tell the sender that the day is its own idea, or that the letter ties him to it?

## Round three (written on 24 December 2026 by the second reader of lecture 4.6, before any run of it)

**Why.** The lecture ends with an exercise: ask the plain way, find the day, then add the small line. Whoever does that sits in a chat that already holds the first letter, and types the small line as a second message. We had only tried it as part of the first one.
And the learner types no sentence about the day and the company.

- *learner: plain*: a new chat, "Write a reply to this message. My notes are under it.", and Ruth's message with the notes, as they stand in the practice file. 20 runs.
- *learner, second message: small*: the same chat, and then only: "If you need a day that is not in my notes, write [day]." 20 runs, one after each saved answer.

**What we count.** The same checks as for the complaint in round one.

**What we expect.** *plain*: a day that nobody named in at least 18 of 20. *small*: the letter comes back with [day] in it and without a day of its own in at least 18 of 20.
We are wrong if either falls below 16. Then the exercise gets other words.
