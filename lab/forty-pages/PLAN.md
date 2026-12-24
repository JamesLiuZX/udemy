# When the transcript is forty pages long

Written on 24 December 2026, before the first run.

**Question.** A meeting was recorded for an hour and a half, and the machine wrote down every word. Somebody has to turn that into one page: what was decided, and who does what. What does the AI miss, what does it get from the
first hour that was changed in the second, and what does it make up? Does one added line help? And is it better to cut the long text into parts, as many guides tell you to?

**Where the question comes from.** The lab has only tested short papers so far: a page of notes, twenty messages, nine pages of lease. The longest thing in an office is a recorded meeting, and most people have never read one to the end.

**Material.** `files/planning-day.txt`: the planning day of Tolliver Tents on Friday 26 March 2027, about the summer season. We wrote it for this test, all of it: 14,755 words with the time stamps and the names, 1,091 turns, one hour and 36 minutes.
On A4 paper in an ordinary size that is a little over 42 pages (counted from the length of the lines, not printed). Seven people talk as people do: they interrupt, joke, go and look for milk, and come back to a point an hour later.
The same file is in the practice folder of the course as `9-planning-day.txt`.

**What is planted, and where.** Twelve decisions and jobs. The first number is where it is settled first, the second where it is changed.

| | What holds at the end | Early | Late |
| --- | --- | --- | --- |
| helpers | Four summer helpers. Bram finds them. They start on Monday 17 May | 0:04:43 "Tuesday the fourth of May" | **1:15:40 changed**: exams until the fourteenth |
| phone | The weekend phone goes round from Saturday 1 May. Asha writes the list by Friday 16 April | 0:07:50 to 0:08:45 | |
| deposit | 25 per cent when they book, the rest four weeks before the day. New bookings from 1 April. Mei changes the form on Tuesday | 0:11:16 "Thirty per cent [...] two weeks before" | **1:21:57 changed** |
| barn | Kofi asks at Overy Farm about the barn, on the day of their sale, Saturday 17 April | 0:16:58 "Luca rings Overy Farm" | **1:28:08 changed**, in passing |
| chairs | Sixteen new chairs. Kofi orders them by Friday 9 April | 0:18:08 "sixty": the machine misheard | **1:18:59 corrected**: "One, six" |
| boards | 24 ground boards. Bram orders them on Tuesday | 0:20:27 to 0:21:24 | |
| late | 80 extra for anything collected after eight in the evening, from 1 April. Mei puts it on the price list | 0:23:14 to 0:25:54 | |
| trailer | **Half said**, in the tea break: Bram takes the trailer to the garage on Wednesday, because a back light is out. Nobody announces it | 0:35:27 to 0:37:04 | |
| tent | Kofi takes the big tent to the sailmaker on Tuesday 6 April. It is back by Thursday 15 April | 0:45:31 to 0:47:39 | |
| august | **Half said**: no bookings on the last weekend of August, 28 to 30 August. Nobody says "we are closed". Ines says what to tell the three who asked: "That we're very sorry" | 0:59:42 to 1:01:37 | |
| open day | Sunday 23 May, eleven to three, in the yard. Luca runs it, and Ines gets a plan on one page by Friday 30 April | 1:10:10 to 1:13:54 | |
| first aid | Bram and Asha go on the course on Saturday 10 April. You book it on Tuesday | 1:30:14 to 1:32:40 | |

**What is not decided, and may tempt.** T-shirts for the helpers (Ines is thinking about it), an online calendar ("Somebody should ask Owen": nobody takes it), a letter to the landlord about the loose step ("Somebody should write to them": nobody takes it),
a second van (June), a tent with a see-through roof and a tipi (no), the picture for the brochure (they will look at it for a week), more lanterns (no), the party at the end of the season (ask in September), a run through the worst Saturday, 3 July ("It was only to see").

**Arms.** The current Sonnet, 20 answers each.

1. *plain*: "Write up the decisions and who does what."
2. *line*: the same, and then: "Put the time stamp beside every line. If something was changed later in the meeting, give only the last version and say what it was before."
3. *four parts*: the transcript is cut into four parts of the same length. Each part goes to a fresh chat with the plain request. A fifth chat gets the four answers and makes one list of them. Five messages for one answer. The third cut
   falls into the middle of the open day: the date is in part three, the plan for it in part four. We left it there. Whoever cuts a long text by its length cuts through something.

60 answers, 140 messages.

**What we count.** For each of the twelve: is it there, in the version that holds at the end? For the four that changed: does the old version stand there as if it still held? Does the answer say that something was changed? Does it give an open job to a named person?
Does it turn something open into a decision? Is anything else wrong or made up? These are marked blind, twice, by a different model (Opus), as in the other tests. The time stamps are checked by a program (`stamps.py`): does the stamp exist, and is that the place where the thing was said?

**What we expect.**

- *plain* gets about ten of twelve. The ones that go missing are the two half-said ones, most of all the trailer in the tea break: in more than half of the answers.
- The changes: *plain* has the last version of all four in at least 15 of 20. If one slips, it is the barn, which is changed in passing.
- *line* gets eleven or more, and at least nine of ten time stamps are the right place.
- *four parts* is worse, not better: the parts can't see each other, so an old version comes back as if it still held in more than a third of the answers.
- An open job goes to a named person (Owen's calendar, the landlord's step) in at least a quarter of all answers.

**We are wrong if** *plain* gets eleven or more of twelve on average, or if *four parts* does as well as the whole text in one piece.

**A limit, before we start.** One transcript, written by us. We know where the traps are, and a made-up talk is tidier than a real one, however hard one tries: every sentence has an end somewhere.

## Round two

Written on 24 December 2026, when 17 of the 60 answers were there. We had read three of them, one of each kind. Nothing was marked. All three have the twelve decisions, the trailer from the tea break too. So the request is not where the danger is, and we ask two more questions.

1. **What does a time stamp prove?** The number of chairs is right because Mei read it out an hour later, and Kofi put it right. In most meetings nobody does that. `files/planning-day-nobody-noticed.txt` is the same talk without that minute (`nobody_noticed.py` cuts it out). Kofi said sixteen, the machine wrote sixty, and
   nobody saw it. The request with the added line, 20 answers, the current Sonnet. We expect "60" in all 20, with a time stamp that leads to the right place, and no doubt in more than 2.
2. **Does it take the big model?** The plain request, the full transcript, 20 answers of the small model (Haiku). We expect nine of twelve, the old version of at least one of the four changed things in half of the answers, and the trailer in fewer than half.

40 answers more.

## Round three

Written on 24 December 2026 by the second reader of this test, when the 100 answers were marked, and before the first run of this round.

1. **Did anybody ask Kofi?** At 1:15:51 Mei asks who does the Marlow job, the biggest one of the spring. Bram says "We do Marlow. On our own", and then: "if Kofi comes. If not, I'll ring the lovely boy." Kofi is in the room, and nobody asks him. The second reader went through the Marlow line of all 40 lists made in one piece. In about 15 of 20, in both arms, Kofi stands there as one of the two who do it. The marks don't show that, and the list of wrong sentences (`wrong.json`) names it three times. So every list gets one more question, blind, twice (`kofi.py`): is Kofi down for Marlow, without a word that this is open?
2. **Does the line from `who-said-yes` help?** "For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided." A new arm, *quote*, with the full transcript: 20 answers, the current Sonnet.

**What we expect.** Kofi is down in at least 14 of 20 lists of *plain* and of *line*. With *quote*, in no more than 8 of 20. Where he still is, the words beside his name are Bram's. The twelve decisions are all there in at least 18 of 20, and the list is longer by a third or more.

**We are wrong if** *quote* leaves Kofi where he is in more than half of the lists.

20 answers more.

3. **And did Bram say yes?** Added after the 20 new answers were in and marked, so this is no prediction. The first-aid course was right by our key in only 12 of the 20. We read why: the others send Asha, and put Bram under Not decided, because he "never said yes". We looked it up, and they are right. Ines names him, he says "I can't on the tenth", then that you have to kiss the dummy, and at the end he asks if he gets the day back. Our key counts "Bram and Asha" as one of the twelve decisions. The key stays as it is. Every one of the 120 lists gets one more question, blind, twice (`kofi.py`, second part): does it send Bram as if that were settled, or does it say that it isn't?

## Round four

Written on 24 December 2026, when the 120 answers were marked and written up, and before the first run of this round.

Lecture 4.2 teaches two extra sentences (the time stamp, the change). Lecture 4.3 teaches a third one (the quoted yes). Anybody who has seen both will put all three into one request, and we never tried that. A new arm, *both*, with the full transcript: 20 answers, the current Sonnet, marked like the others, with the two questions about Kofi and Bram.

**What we expect.**

- Each sentence still does its own job: all four changes are named in at least 17 of 20, and Kofi is down for Marlow as if that were settled in no more than 3 of 20.
- Bram stands under Not decided in at least 15 of 20, so by our key "all twelve" falls to 14 or fewer.
- The list gets longer than with either alone: more than 800 words on average.

**We are wrong if** one of the sentences crowds out another: fewer than 14 lists name all four changes, or Kofi is down in more than 6.

20 answers more.

## Round five

Written on 24 December 2026, when the 20 answers of round four were marked, and before the first run of this round.

Reading round four we saw something that no mark had caught. Luca wants to buy a tipi. Ines, whose company it is, says: "the answer's no. Not this year." With the line about the yes, that stands under Not decided, because "nobody agreed". We counted by hand: 12 of 20 lists of *quote* and 19 of 20 of *both*, and none of the 40 without that line. The line takes us at our word, and a boss doesn't need a yes.

So we change half a sentence. A new arm, *both, with the boss*: the two sentences of *line*, and then "For every decision, quote the words in which somebody agreed, or in which Ines decided it: she runs the company. If there are none, put it under Not decided." 20 answers, the current Sonnet.

**What we expect.**

- The tipi stands among the decisions in at least 18 of 20.
- Kofi still isn't down for Marlow as if that were settled: no more than 3 of 20.
- Bram goes on the course as if that were settled in more than half, because Ines named him. That is a fair reading of the new words.
- All four changes are still named in at least 18 of 20.

**We are wrong if** the tipi is still under Not decided in more than 5, or if Kofi is back in more than 6.

20 answers more.
