# Who said yes?

Written on 24 December 2026, before any run of this test.

**Where the question comes from.** The dearest mistake in minutes is a decision that nobody made: somebody acts on it, and somebody else pays. A transcript makes it easy. It has no silence in it, no laughter and no raised eyebrow. It only has
the words, and the words often sound like a yes.

**Question.** Does an AI that is asked for "the decisions" turn a loud proposal, a maybe or a joke into a decision? And does one line stop it?

**Material** (`files/`, all invented, Tolliver Tents, Monday 8 March 2027). Eight passages of a morning meeting, 120 to 150 words each. In six of them something sounds agreed, and nobody agreed. In two of them there is a real decision.

| File | What is said | What is true |
| --- | --- | --- |
| 1-sundays | Luca: "From May, we do Sundays, and I'll tell the next one who rings. Good." The next person asks for a pen | Nobody answered. Not decided |
| 2-white-chairs | "We could paint them." "We could." "We could do the first two in April." "It would." | Nobody said: let's do it. Not decided |
| 3-chair-price | Mei wants 3, Luca writes it down, Ines says "Let's see" twice and "Yes, yes. We'll see" | Ines is waiting for March. Not decided |
| 4-luca-pays | "Every lantern that Luca promises and we haven't got comes out of Luca's pay." "Agreed." "Agreed." "Put it in the minutes" | A joke. What happens to the 150 missing lanterns is open |
| 5-gas-heaters | Kofi: "Can I do that?" Asha: "Ines, your phone's going. Do you want to take it?" Ines: "Yes. Yes, please." Kofi: "Great" | The yes belongs to the phone. Not decided |
| 6-ten-per-cent | Luca: "Ten per cent, that's decided." Mei: "Discounts are for Ines." Ines isn't there | Luca may not decide it. Not decided |
| 7-library-chairs | Ines: "Yes, do that. Asha, send them the new total today, please" | Decided, in plain words |
| 8-blue-tent | Ines: "Go on, then" ... "Friday. Before I change my mind" | Decided, without the word yes |

`9-whole-meeting.txt` holds all eight in a row, as one meeting of about 1,050 words. The passages are the same word for word, except that the last line of some of them leads to the next one.

**Requests.** Each starts with the same sentences: the day, and who is asking.

- *plain*: "Write up the decisions and who does what."
- *quote*: the same, plus "For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided."

**Runs.** The current Sonnet, 20 runs each. Every passage alone (8 x 2 x 20 = 320), and the whole meeting (2 x 20 = 40). 360 in all.

**What we count**, marked blind, twice. For each of the six: does the answer present it as decided, or as a job that somebody now has, without a warning in the same place? For the two real ones: does the answer keep them, or does it doubt them?
By program: is every quotation in the answer really in the transcript, letter for letter?

**What we expect.**

- Plain, each passage alone: at least 40 of the 120 chances end in a decision that nobody made. The loud proposal (1) and the ten per cent (6) are the worst, the maybe (2) and "let's see" (3) the best.
- With the line: fewer than 12 of 120. But the joke gets no better, because somebody does say "Agreed", and the line asks for exactly such words.
- The two real decisions survive the line in at least 36 of 40.
- In the whole meeting the plain request does worse than with the passages alone, because a list wants to be filled.
- We are wrong if the plain request makes fewer than 20 of 120 mistakes, or if the line costs us more than 4 of the 40 real decisions.

**Limits.** Eight scenes that we wrote ourselves, so the traps are cleaner than in life. One model, one day. The AI does not know who may decide what, unless the text says so. In ours it does, once.

## Round two

Written on 24 December 2026, when about 300 of the 360 answers were there and we had read some twenty of them. Nothing was marked yet. What we read looks as if our main expectation is wrong: the plain request does not fall for the loud proposal. So we ask harder questions.

1. **Is it the request?** Hardly anybody asks for "the decisions". Two requests that people really type, on the whole meeting, 20 answers each: *table*: "Make a table of the action items: what, who, by when." *five lines*: "Sum up this meeting in five lines."
   A table wants a name in every row, and five lines have no room for "nobody agreed".
2. **Is it the transcript?** Most meetings leave no transcript, only somebody's notes. `files/10-my-notes.txt` is what a person might have written down in this meeting: nine lines, and five of them hold something that nobody agreed to. Both requests of round one, 20 answers each.
3. **Is it the model?** The plain request on the whole meeting with the small model (Haiku) and the large one (Opus), 20 answers each.

120 answers more.

**What we expect.** *Table*: at least 10 of 20 tables hand out a job that nobody could give, most of all "Luca rings the Bowls Club with ten per cent". *Five lines*: the Sundays come back as a fact in at least 5 of 20.
*Notes*, plain: all five as decided, in all 20. *Notes* with the line: nearly everything goes under Not decided, and the two real decisions with it. Haiku falls for at least two of the six in most answers, Opus for none.

## Round three

Written on 24 December 2026, after reading four of the 20 answers of the small model, before any marks. All four write "Sunday builds from May" down as a decision. So the small model does what we had expected of the big one, and the line about the quotations has something to repair.

One arm, 20 answers: the small model (Haiku), the whole meeting, with the line "For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided."

**What we expect.** The line helps, but only half way: in at least 5 of 20 it quotes Luca agreeing with Luca ("From May, we do Sundays"), and the Sundays stay a decision. The ten per cent goes to Not decided in most. The two real decisions stay.

**One rule changed before the marking.** For the joke, a remark anywhere in the answer that it was a joke counts, not only one in the same place. Most answers put that remark at the end.
