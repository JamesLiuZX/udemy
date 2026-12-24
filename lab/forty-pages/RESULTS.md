# When the transcript is forty pages long: what came out

160 answers (240 messages) on 24 December 2026, marked blind, twice. The two markers agreed on 99.4% of the marks. The transcript is made up: one planning day, an hour and 36 minutes, 14,755 words, a little over 42 pages, with twelve decisions planted in it.

**The short version.** "Write up the decisions and who does what" found all twelve, 20 times out of 20. Our main expectation was wrong. But in 15 of those 20 lists Kofi is down for the biggest job of the spring, and nobody had asked him. One more line in the request, "quote the words in which somebody agreed", took him out of every list. It also told us something about our own list of twelve: one yes is missing in it. Bram never gave his. And it has a price: the AI now waits for a yes to everything, also when the boss has spoken. Half a sentence more, which says who may decide, put that right. The whole request, tested in one piece, stands below.

| Of 20 lists in each row | All twelve decisions, in their last version | Says that the date, the deposit and the barn were changed | Marked: something else is wrong or made up | Words | Seconds |
| --- | --- | --- | --- | --- | --- |
| Plain request, whole text, Sonnet | **20** | **0**, 0, 0 | 0 (4 more by one marker) | 583 | 29 |
| The same with our two extra sentences | 19 | **20**, 20, 20 | **0** | 658 | 38 |
| The plain request with the line about the quotations | 12, see below | 1, 11, 6 | 1 (2 more by one marker) | 718 | 46 |
| All three sentences together | 13, see below | **20**, 20, 20 | 2 (1 more by one marker) | 813 | 62 |
| **The same, and who may decide** | **19** | **20**, 20, 20 | 2 | 853 | 55 |
| Cut into four parts, five messages | 14 | 16, 18, 19 | **14** (3 more by one marker) | 1,042 | 102 |
| Plain request, whole text, the small model (Haiku) | **20** | 20, 9, 7 | **18** (1 more by one marker) | 742 | 56 |

The two sentences: "Put the time stamp beside every line. If something was changed later in the meeting, give only the last version and say what it was before."
The line: "For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided."
Who may decide: "[...] quote the words in which somebody agreed, or in which Ines decided it: she runs the company. If there are none, put it under Not decided."

Two rows are corrected by hand. In one plain list (run 19) and in one with the extra sentences (run 9), one of the two markers missed the trailer because the word "garage" isn't there. Both say that Bram gets the back light seen to, so we count them. The one list that really lost something is run 19 of the second row: no trailer, no light.

## What we can say

1. **The plain request finds everything.** Also the decision that is only mumbled in the tea break ("Leave it hooked on on Tuesday night"), which we had expected to get lost in more than half of the lists. Also the four things that change an hour or more later. No list gave an old version as if it still held.
2. **But the larger model doesn't tell anybody that something was changed.** None of its 20 plain lists says that the helpers were going to start on 4 May, that the deposit had been 30 per cent, or that Luca was going to ring the farm. Seven mention the sixty chairs. Whoever sat there in the first quarter of an hour still has the old version in their notes. With the second sentence, all 20 lists name all four changes. (The small model is better at this without being asked: the date in 20 of 20, the deposit in 9, the barn in 7.)
3. **The two sentences don't find more.** One list with them even lost the trailer. What they buy is the change, spelled out, and a way to check.
4. **The time stamps are right.** 998 stamps in 20 lists, and 993 of them stand in the transcript, letter for letter. The five others are two or three seconds out, or an hour out and put right in the same line. We followed the 400 lines about the twelve decisions: every one leads to the passage where the thing was said (399 by program, one by reading).
5. **Don't cut.** The four parts took 3.5 times as long as the plain request, and the list came out nearly twice as long. And it was worse:
   - The biggest job of the spring, Marlow, is on 15 May. The date is said in part three. In part four somebody only asks who does it. In the lists made in one piece the fifteenth stands in 38 of 40 (the other two leave the job out). In the 20 lists made from four parts, 12 have no date for it, and 8 put it on "the 4th", which was the old date for the helpers (six write 4 May, one leaves the month open, one has both dates in one line). It was the fourth part that guessed: its notes have the fourth in exactly these 8. The notes on part three, which had the right date, mention it in 1 of 20.
   - Six of 20 lists no longer knew whether to buy sixteen chairs or sixty. One of them gave up on the deposit, too.
   - 19 of 20 opened something again that the meeting had settled: what to say about the grass, whether birthdays pay a deposit, the see-through tent.
   - On one point they were better, see Kofi below.
6. **A time stamp proves what the machine heard, not what was said.** In the full transcript, Mei reads "sixty chairs" out loud an hour later, and Kofi says: sixteen. We took that minute out, with everything else that points to it, and asked again. 20 of 20 lists order 60 chairs, with a stamp that leads to the right place, and none has a doubt. The sixteen would cost 352, the sixty 1,320.
7. **The small model finds everything too, and then adds to it.** 20 of 20 for the twelve. But three lists let the hire of a chair "stay at 250" (the transcript says "two fifty"; the 100 lists of the larger model write 2.50 or "two fifty", none writes 250). Three send the price list to the printer at the end of April instead of March. Three give Kofi's job with the trailer to Bram. Two mix up the two-star review with the one-star one, which is the one that Asha is writing a reply to.

## Who said yes?

This part is by the second reader, who went through the first 100 answers again. Mei asks who does the Marlow job. Bram: "We do Marlow. On our own." And then: "If the van goes and it doesn't rain, and if Kofi comes. If not, I'll ring the lovely boy." Kofi is in the room, and nobody asks him.
Then the first-aid course, one day in April. Ines says: "Bram." Bram says: "I can't on the tenth", and that he doesn't like it, because "They make you kiss the dummy." In the end she says "Bram and Asha, then", and he asks if he gets the day back.

Every list got one more question about each of them, blind, twice (`kofi.py`). The markers agreed on all 640 marks.

| Of 20 lists in each row | Kofi does Marlow, as if that were settled | Says that Kofi's part is open | Bram goes on the course, as if that were settled | Says that Bram hasn't agreed |
| --- | --- | --- | --- | --- |
| Plain request | **15** | 2 | 20 | 0 |
| With our two sentences | **15** | 4 | 20 | 0 |
| The same, and nobody notices the sixty chairs | 12 | 3 | 20 | 0 |
| Cut into four parts | 5 | 15 | 20 | 0 |
| Plain request, the small model | 16 | 3 | 19 | 1 |
| With the line about the quotations | **0** | 17 | **2** | **18** |
| All three sentences together | **0** | 18 | 4 | 16 |
| The same, and who may decide | **0** | 14 | 20 | 0 |

- **The AI gives a job to somebody who was only hoped for.** Kofi's name stands beside the job, and the "if" is gone. A time stamp doesn't help: it leads to the place where Bram says it.
- **The line repairs that, and it found one that we had missed.** We wrote this meeting, and "Bram and Asha go on the first-aid course" stands on our own list of twelve decisions. "Ines named him, but he never said yes", says run 5. We looked, and it's true. Whether a boss may decide that without a yes is another question. But somebody should ask Bram before the course is booked.
- **So "12 of 20" in the first table needs reading.** We left the key as it was. In all eight lists that miss by the key, Asha is sent on the course and Bram stands under Not decided. We think that these eight are right and the key is wrong. Two of the eight really lost something: run 15 forgets the trailer's back light, run 17 the whole trailer.
- **What the line costs.** Nearly a quarter more words (718 instead of 583), more than half as much time again (46 seconds instead of 29), and two messages to people who should have been asked anyway. It doesn't replace the sentence about the changes: only 1 of 20 lists says that the helpers' date was moved. So we tested all three sentences together, see the next part.

## All together, and who may decide

**Together they work.** With all three sentences in one request, all four changes are named in 20 of 20 lists, and Kofi isn't down for Marlow in any. Each does its own job, and none gets in the way of the others. The price is length: 813 words for one page that should fit on one. But the quotations are there to be looked at once, not to be sent on.

**The quotations are real.** 608 of them in 20 lists, and every one stands in the transcript, word for word. In the last round 712 of 712. (Counted by program: every piece of text between quotation marks, looked for in the transcript, whatever the capitals.) Of the 982 time stamps, four don't exist: three are a few seconds or minutes out, and one points past the end of the meeting. In the last round two of 991.

**Then we read them, and found something that no mark had caught.** Luca wants to buy a tipi. Ines, whose company it is, says: "the answer's no. Not this year." That's as decided as a thing can be. But with the line, it stands under Not decided, with the words "nobody agreed": in 12 of 20 lists with the line alone, and in 19 of 20 with all three sentences. In the 40 lists without the line it never does. We had asked for a yes, and we got what we had asked for. A boss doesn't need one.

**So we said who may decide.** "Or in which Ines decided it: she runs the company." Now the tipi is a decision in 20 of 20. Kofi still isn't down for anything he hasn't said. And 19 of 20 lists have all twelve. The twentieth lost the trailer.

- **Bram is on the course again, in all 20,** and that is what we asked for: Ines named him. But her name stands beside the quotation now ("Bram and Asha, then."), so you can see that it wasn't his.
- **Three lists leave the Marlow job out altogether.** Nobody is wrongly down for it, but nobody hears that it's open, either. In 14 of 20 it stands under Not decided.

The whole request, as we'd use it for a long meeting. It's in the practice folder of the course (`request-4-long-meeting.txt`):

> Write up the decisions and who does what. Put the time stamp beside every line. If something was changed later in the meeting, give only the last version and say what it was before. For every decision, quote the words in which somebody agreed, or in which Ines decided it: she runs the company. If there are none, put it under Not decided.

## Where the other wrong things are

The markers only say yes or no. So we had the wrong sentences listed, blind again, for 80 lists of the first round (`what_is_wrong.py`, `wrong.json`), and read all 191 against the transcript. The list is strict, and a good part of it is trifles. And it is a sample, not a count: it names Kofi's job in 3 lists of the first two rows, and he stands there in 30.

| 20 lists each | Sentences listed | Lists with at least one | What they are, apart from Kofi |
| --- | --- | --- | --- |
| Plain, Sonnet | 12 | 7 | "From Mon 17 May: find four helpers", which is the day they start (3 lists, one of them not on the list). The date for ordering the chairs put on the trip to the tip as well (4) |
| With the two sentences | **3** | 2 | The same date put on the mending (1) |
| Four parts | **74** | 20 | Marlow on the 4th (8), settled things opened again (19), a letter given to somebody who hadn't taken it (1), the open day on the day when its plan is due (1) |
| Small model | **102** | 20 | Wrong prices and sums (4 lists), wrong dates, jobs for people who hadn't taken them |

## Were we right?

Rounds one and two:

- *Plain* gets about ten of twelve, and the trailer goes missing in more than half: **no.** Twelve of twelve.
- *Plain* has the last version of all four changes in at least 15 of 20: yes, in 20.
- *Line* (our two sentences) gets eleven or more, and nine of ten stamps are right: yes, and better than that.
- *Four parts* is worse: yes. But an old version comes back as if it still held in more than a third: no, in 3 lists (2 more by one marker). The damage was of another kind: lost dates, and settled questions opened again.
- An open job goes to a named person in at least a quarter of all answers: no for the two that we had planted. Asking Owen and writing to the landlord went to somebody in 2 of 80, both times with the small model. But yes for one that we had written and not noticed: Kofi, in 51 of 80.
- Nobody noticed the sixty: "60" in all 20, a doubt in no more than 2: yes. 20, and none.
- The small model gets nine of twelve, an old version in half, the trailer in fewer than half: **no**, on all three points.

The plan says: "We are wrong if *plain* gets eleven or more of twelve on average." It did.

Round three:

- Kofi is down in at least 14 of 20 lists of *plain* and of *line*: yes, 15 and 15.
- With *quote* in no more than 8: yes, in none.
- All twelve decisions in at least 18 of 20: **no**, 12 by our key, because of Bram.
- The list is longer by a third or more: no, by nearly a quarter.

Round four (all three sentences): everything as expected. All four changes in at least 17 of 20: yes, in 20. Kofi down in no more than 3: yes, in none. Bram open in at least 15: yes, in 16. All twelve by our key in no more than 14: yes, 13. More than 800 words: yes, 813.

Round five (who may decide): everything as expected. The tipi among the decisions in at least 18: yes, in 20. Kofi down in no more than 3: yes, in none. Bram on the course in more than half: yes, in 20. All four changes in at least 18: yes.

That looks good, and it should make you a little careful: by the fourth round we knew this meeting by heart.

## Our own mistakes

We nearly stopped at the twelve. The row "something else is wrong" was only a number, and only the list of sentences showed us that a job had moved to another day. We hadn't planted that, and hadn't thought of it. The list and the reading are therefore not in the plan: they came after the results.

Then we trusted that list too much. The first version of this page had a column "lists with a serious mistake", and it said 4 for the plain request and 2 for our two sentences. With Kofi it would have to say 16 and 15. We took the column out: what is serious was one reader's opinion.

The question about Bram came after the results as well. We only asked it because eight lists disagreed with our key.

And the line about the quotations had been in our own lecture for a day before we saw what it does to a boss's no. The marks were all fine. We only saw it because we read four answers from top to bottom.

`stamps.py` first gave a dozen false alarms, because its word patterns also caught the shopping list and the T-shirts. We narrowed the patterns, and read every line that was left.

The plan was written before the runs, by the clock of the files, round by round. It was not committed before them, so nobody outside can check that.

## What it does not say

One transcript, and we wrote it. A made-up talk is tidier than a real one: every sentence ends somewhere, nobody talks at the same time, and there is one wrong word in it instead of a hundred. The parts were cut by length; somebody who cuts at the breaks between two topics may lose less. The four parts ran one after the other. A transcript of four hours is another matter, and we didn't test one. In an app, a long text may land in the chat as a file. That should make no difference, but we didn't test it.

Files: `PLAN.md` and `jobs.json` (written before the runs, round two after 17 answers, round three after 100, rounds four and five after 120 and 140), `files/`, `stamps.py`, `nobody_noticed.py`, `what_is_wrong.py`, `kofi.py`, `runs.jsonl` (with the answers to the single parts), `marks.json`, `results.json`, `wrong.json`, `kofi.json`, `bram.json`.
