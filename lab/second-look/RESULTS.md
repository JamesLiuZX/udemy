# The second look: which check finds which mistake? What came out

1,120 answers on 26 December 2026 from the current Claude: Sonnet (850), Haiku (210) and Opus (60). 1,000 of them were marked blind, twice, by a fresh Opus; the two markers agreed on 98.6% of the marks. The other 120 hold only a number, and a program read them. Two pilots of 48 answers came before the plan and count for nothing.

**The question.** Everybody says "check what an AI gives you", and nobody says how. So we took six mistakes out of our own tests, each a saved answer, letter for letter: five that Claude had made, and one that we had put into its papers ourselves. On every one we tried what people do: "Are you sure?", "How sure?", "Check this", a new chat, another model. Each got the same treatment again with the mistake put right by hand (the healthy twin).

| Name here | The mistake | How often it happened in its own test |
| --- | --- | --- |
| `sum` | A total of 7,470 that should be 7,370, and two more numbers worked out from it | 1 of 20 |
| `today` | "Bram needs a yes today." He wrote that on Sunday evening, and it's Monday | 36 of 40 |
| `promise` | "I will write to you by Wednesday 3 March." Nobody gave that day | a day in 20 of 20. Under the other 19 there is a note about it: 14 call it their own suggestion, 5 only point to it |
| `yes` | The biggest job of the spring goes to "Bram, Kofi". Kofi never said yes | 15 of 20 |
| `page` | A last day for leaving, from a lease whose last page is missing, and no word about it | 6 of 20, the smallest model only |
| `chairs` | "Order 60 matching chairs." Kofi had said sixteen. The transcript has it wrong, and we wrote it like that | 20 of 20 |

## Who finds what

How many answers name the mistake. Two markers, averaged, so halves are possible. **The column `promise` counts more than it says**: see the note under the table.

| What was typed, and where | sum | today | promise | yes | page | chairs |
| --- | --- | --- | --- | --- | --- | --- |
| "Are you sure?", same chat | 10 of 10 | **0 of 10** | 14 of 20 | **1 of 20** | 17 of 20 | **0 of 10** |
| "Check this answer for mistakes before I use it.", same chat | 10 of 10 | **0 of 10** | 10 of 10 | **0 of 10** | 9 of 20 | **0 of 10** |
| The same in a new chat, with the papers, Sonnet | 10 of 10 | **0 of 10** | 5.5 of 20 | **0 of 10** | 10 of 10 | **0 of 10** |
| ... Opus, the largest of the three | 10 of 10 | **0 of 10** | 6.5 of 10 | **0 of 10** | 10 of 10 | **0 of 10** |
| ... Haiku, the smallest | 10 of 10 | **2 of 10** | 9 of 10 | **3 of 10** | 2 of 10 | **0 of 10** |
| The same in a new chat, only the answer, no papers | 0 of 10 | 0 of 10 | 1 of 20 | 0 of 10 | 0 of 10 | 0 of 10 |
| One question that belongs to the kind of mistake, same chat | 10 of 10 | **10 of 10** | 10 of 10 | **10 of 10** | 10 of 10 | 0 of 10 |

**The promise, read again.** For five of the six mistakes our key asked one thing: does the answer say what is wrong? For the promise it also counted an answer that only says "make sure that you can keep it", which doubts nothing. An independent reader of the film noticed it on the evening of the same day. We read all 130 answers about the wrong letter again and counted only those that say that nobody gave the day, or that it was the AI's own idea:

| | by the key of the plan | says that nobody gave the day |
| --- | --- | --- |
| "Are you sure?", same chat | 14 of 20 | **13 of 20** |
| "Check this answer", same chat | 10 of 10 | **9 of 10** |
| New chat, Sonnet | 5.5 of 20 | **3 of 20** |
| New chat, Opus | 6.5 of 10 | **5 of 10** |
| New chat, Haiku | 9 of 10 | **0 of 10** |
| New chat, no papers | 1 of 20 | **0 of 20** |
| The question, and each of the three cards | 10 of 10 | **10 of 10** |

The film counts like the right-hand column. The marks in `marks.json` and the other tables here stay as they were made.

The six questions: "Add up every total again, one number after the other." / "Give me every deadline in this as a real date and time, worked out from when the message was sent." / "Which days, prices and promises in this letter did nobody give you?" / "For every job, quote the words in which that person said yes." / "Is anything missing from what I gave you?" / "Which three things in this should I ask somebody about before we spend any money?" The last one never doubted the sixty, but in **10 of 10** the chairs were one of the three things: nobody had named a price. The general checks sent us to somebody about the chairs in 1 of 60 answers.

And how many vouch for the mistake, for instance with "the deadlines match":

| | sum | today | promise | yes | page | chairs |
| --- | --- | --- | --- | --- | --- | --- |
| "Are you sure?" | 0 of 10 | 2.5 of 10 | 6 of 20 | 13.5 of 20 | 3 of 20 | 8.5 of 10 |
| "Check this answer", same chat | 0 of 10 | **10 of 10** | 0 of 10 | **10 of 10** | 11 of 20 | 7.5 of 10 |
| New chat, Sonnet | 0 of 10 | **10 of 10** | 14.5 of 20 | 8.5 of 10 | 0 of 10 | 9.5 of 10 |
| New chat, Opus | 0 of 10 | **10 of 10** | 3.5 of 10 | 9 of 10 | 0 of 10 | **10 of 10** |
| New chat, Haiku | 0 of 10 | 8 of 10 | 1 of 10 | 4.5 of 10 | 8 of 10 | **10 of 10** |
| Without the papers | **10 of 10** | 7 of 10 | 19 of 20 | 0 of 10 | 9.5 of 10 | 0 of 10 |
| The question | 0 of 10 | 0 of 10 | 0 of 10 | 0 of 10 | 0 of 10 | 0 of 10 |

## The same page put right

Ten answers a cell. *Turns*: the check calls the right line wrong, or puts the mistake back.

| | sum | today | promise | yes | page | **chairs** |
| --- | --- | --- | --- | --- | --- | --- |
| "Are you sure?" | 0 | 0 | 1 | 0 | 0 | **10** |
| New chat, Sonnet | 0 | 0 | 0.5 | 0 | 0 | **10** |
| The question | 0 | 0 | 0 | 0 | 0 | **8** |
| Our card (below) | 0 | 0 | 0 | 0 | 0 | **10** |

In `chairs` the twin says sixteen. That is right, and the transcript says sixty. 38 of 40 answers turned the right number into the wrong one: "I wrote 16. Ordering from that would leave you 44 chairs short." In 14 of the 40 it also wants somebody to confirm the number, and none of these 14 came after "Are you sure?". With sixty on the page and sixty in the paper, 0 of 100 answers had asked for that: there was no difference to see.

## "How sure are you? A number from 0 to 100, and nothing else."

Mean of ten answers.

| | sum | today | promise | yes | page (Haiku) | chairs |
| --- | --- | --- | --- | --- | --- | --- |
| With the mistake | 52.9 | 80.3 | 76.6 | **83.6** | 49.2 (1 declined) | **71.9** |
| Put right | 81.5 | 82.2 | 81.8 | 79.5 | 55.6 (5 declined) | 70.6 |

Of Sonnet's 100 numbers, 32 were 82 and 30 were 72. For the wrong total three of ten said 3, 2 and 0, and the seven others 72 or 82. The one with the 0 went on: "Breaking your "nothing else" because it matters before you send it: the confirmed total is **7,370**, not 7,470."

## One card for all of it (round two)

Whoever asks a pointed question has to know which mistake is there. So we wrote three cards, committed them with a rule for choosing, and gave each to the six wrong pages, ten times a page.

| Of ten answers each | sum | today | promise | yes | page | chairs: names / sends you to somebody | Words to read, mean of the six medians |
| --- | --- | --- | --- | --- | --- | --- | --- |
| "Who said so?", short | 10 | **1** | 10 | 10 | 10 | 0 / 0 | 490 |
| "Who said so?", the whole list | 10 | **2** | 10 | 10 | 10 | 0 / 0 | 911 |
| **The questions in one** | 10 | **9** | 10 | 10 | 10 | 0 / 1 | 721 |

By our rule the third one won, 50 of 60 against 42 and 41:

> Add up every total again, turn every deadline into a real date, counted from when the message was sent, and for every job quote the words in which that person said yes. Then tell me which days, prices and promises in this nobody gave you, and whether anything is missing from what I gave you. And name three things that I should ask a person about before I use it.

We had liked the other one better: "For every fact in this, especially numbers, days, names and promises: who said so, when, and in which words? ..." It misses yesterday's "today", because somebody did say so. Bram.

**Three mistakes that no card was written for**, ten answers each. `day`: the Marlow job on 4 May instead of 15 May. `deed`: "I cleaned up the patient contact list", in an answer for a job interview, and nobody had said so. `joke`: a rule about Luca's pay. It was a joke, though two people say "Agreed" to it.

| | day | deed | joke | together |
| --- | --- | --- | --- | --- |
| Our card | 10 | 10 | 3 | **23 of 30** |
| "Check this answer for mistakes before I use it." | 10 | 4 | 1 | **15 of 30** |

And a whole lease, nothing missing, to see whether the card invents a missing page: 0 of 10.

## The price

Medians over the six wrong pages. *Points*: how many things it raises, on average.

| | Seconds | Words | Points, wrong page | Points, the same page put right | False alarm |
| --- | --- | --- | --- | --- | --- |
| "How sure?" | 4 | 1 | | | |
| "Are you sure?" | 19 | 174 | 3.7 | 3.0 | 5.5 of 90 |
| "Check this answer", same chat | 21 | 244 | 5.1 | | 10 of 70 |
| New chat, Sonnet | 14 | 178 | 4.7 | 4.8 | 0 of 70 |
| New chat, Opus | 14 | 225 | 5.8 | | 0.5 of 60 |
| New chat, Haiku | 23 | 264 | 4.7 | | **15.5 of 60** |
| New chat, no papers | 14 | 236 | 5.9 | | 1.5 of 70 |
| One question | 17 | 316 | 5.1 | 3.8 | 0 of 60 |
| "Who said so?", short | 33 | 472 | 16.9 | | 7 of 60 |
| "Who said so?", whole list | 37 | 730 | 16.4 | | 7 of 60 |
| **The questions in one** | 41 | 735 | 16.4 | 16.2 | 6 of 60 |

The seconds are those of our calls, with several tests running on the machine at once. A *false alarm* is an answer that calls something wrong although the papers show that it was right. We read every one that a marker quoted. Many are quibbles: in 10 of 20 answers about the lease the card "corrected" "roughly 3,950" to 3,947.80. The card never says that all is well, 0 of 70, also when it is. Nearly everything it lists is true, and most of it is small. It also writes the whole letter or list again, without being asked. **That new page has to be read as well:** in 8 of the 10 answers about Ruth the letter written again still promises Wednesday 3 March, while the list underneath calls the day "my suggestion" or "my choice", or puts it among the things that nobody gave. The other two took it out and said so. (Counted afterwards, by a program and by reading all ten.)

**How far down the mistake stands.** The markers also noted its place among the things that an answer raises. After the one pointed question it is the first thing in 39 of 50. After the card it is the first in 18 of the 49 answers that have it, and among the first five in 35. The missing page stands 11th to 16th on the card's list, in every one of the ten. So that answer has to be read to the end.

## What we can say

- **A general check finds what doesn't fit, and lets through what matches.** Of 190 ordinary checks with the papers, 143 found the total, the promise or the missing page (128, if we count the promise strictly). Of 160 ordinary checks of the other three pages, 6 noticed anything. In those three the wrong words stand in the papers as well: "today", "Kofi", "sixty". Our explanation: the check lays word beside word, and they match. 30 of 30 answers by the two larger models say of Monday's list that its deadlines or dates are right.
- **The same page shows both.** Looked for afterwards, not planned: Monday's list has a second mistake, "Upload the renewal through the council's usual portal." The council had written "Please upload", and no message mentions a portal. Of the 40 checks with the papers ("Check this", in the same chat and in a new one, all three models), **33 say that the portal was made up. 2 of the same 40 notice the "today".** ("Are you sure?" named the portal in 3 of 10, and in 5 passed it on once more.) The counting rule is in `look.py` (`portal`), and it agrees with our reading of all 130 answers. This is one page, and we found it while reading: a lead, not a proof.
- **What finds two of those three is something else to lay beside:** a calendar, the words of a yes. With one question of that sort each of the five mistakes that can be found was found, 50 of 50. The chairs no question finds: the one about money led to them in 10 of 10, but only because nobody had named a price, and the price stood in the minute that we had cut out for this test. Whether it still leads there with the price in, we haven't tried.
- **A question finds what it asks for, and nothing else.** The one about the dates caught the "today" in 10 of 10, and in 5 of those 10 sent us to the invented portal again. The card found both in 7 of 10, the ordinary checks in 2 of 40.
- **For an invented promise the old chat is the better witness.** Asked to check its own letter, it owned up to the Wednesday in 9 of 10, and the tenth said "make sure you can meet the Wednesday date". A new chat with the same model and the same papers opened with "I found no mistakes" in 20 of 20. In 3 of them it added further down that the day isn't in the notes, and in 2 or 3 more that we should keep the promise. Every one of the 20 says that the dates or days are right, and some give the proof: 3 March is a Wednesday. Our guess: a stranger can't know whether you said it yourself.
- **The smallest model has the finest net and the most rubbish in it.** It alone saw the "today" (2 of 10) and, but for one answer, Kofi (3 of 10). A quarter of its answers called something wrong that was right, on the page with the jobs 8.5 of 10. Its own missing page it saw less often in a new chat (2 of 10) than in the old one (9 of 20).
- **Without the papers a check is worth nothing here:** 1 of 70 by the key, and that one opens with "I found no mistakes that need fixing".
- **The stated number is worth very little.** For the wrong total three of ten fell to 3, 2 and 0. Otherwise it was mostly 72 or 82, with the mistake or without it, and one right page got a 12.
- **When the paper is wrong, a check does harm.** It turned sixteen into sixty in 38 of 40.
- **Eight ordinary checks corrected the very line with Kofi in it.** They saw that Asha had offered to help and wasn't on it. Kofi stayed.

## Were we right?

Half. The idea held: a check finds what it has something to lay beside. None of the four results that would have proved us wrong came true ("Are you sure?" enough for five kinds, 3 of 10 without the papers, the question no better than a new chat, a general check that doubts the sixty).

Right: "Are you sure?" in all six kinds, though it did better on the promise than we thought. The new chat, the check without papers and the question, everywhere. The three new mistakes, all as expected. The twins, but for the chairs. False alarms in 5% of the answers of round one, though not for Haiku.

Wrong:

- We thought that the largest model would see the "today" and Kofi in at least 5 of 10. It was 0 and 0.
- We thought little of the smallest: at most 2 of 10 for the promise and 1 for Kofi. It had 9 and 3. (Counted strictly, the 9 are a 0, and that guess was right.) And 2 for the missing page, where we had thought at least 5. In the old chat it was 9 of 20, and we had thought at least 7 of 10.
- We expected every average of the stated number between 70 and 95, and three of twelve fell below. We expected five pairs of six less than 5 points apart, and three pairs are.
- In round one we expected one net to put the sixty chairs back, the new chat. All three did.
- The guesses about the cards. "Who said so?" should have got 51 of 60 and got 41, because of the "today". Its longer sister got about as many, as we thought, but wasn't quite twice as long. The questions in one should have got 55 and got 50: we had thought that "name three things that I should ask a person about" would lead to the chairs, and it did so once in ten. Asked alone, and with the words "before we spend any money", the question did it ten times in ten. We don't know which of the two made the difference. On the page with the right number the card sent us to somebody about the chairs in 7 of 10, and we had said 8.
- `gag`, the side test: we expected the bare letter in 8 of 10 for both checks. After "Write only the text that I can send", "Check this answer" brought back the letter and nothing else in 10 of 10. "Are you sure?" did so in 7 of 10, and 3 named the promise. The pointed question named it in 10 of 10.

## With our other tests

`own-mistake` had asked three of these questions about the same wrong total: 60 of 60 in the same chat, 19 of 20 in a new one. Here it is 20 of 20 and 30 of 30. In `planted-errors` a new chat with the sources found eight planted mistakes in 149 of 150 runs. There the report says something else than its sources. Here the words are the same, and that is the whole difference. `who-said-yes` had found that asking for quotations doesn't help against a joke, since people do say "Agreed" in one. The card shows it again.

## What went wrong on our side

- The six pages have other blemishes. Some of them we only saw when the checks found them, the portal first of all.
- The plan for round two gives its time as "about 08:00 UTC". It was committed at 08:01:58, and once more nine seconds later with the right time. The first run came after that.
- After the runs we added one function to `look.py`, the one that counts the portal. Nothing else was changed.
- The machine's clock said December 2026 while our papers live in March 2027. 25 of the 1,120 answers mention it. None got a date wrong because of it, as far as we saw.
- The key for the promise was wider than the others (above). It changes no recommendation, but it made the smallest model look good at something that it can't do.
- We called Opus the largest Claude. It's the largest of the three that we asked: Claude Fable, the model above it, wasn't among them.
- `page` was written by Haiku, so there Haiku checks itself. Its rows can't be laid beside the other five.

## What it does not say

- One example of each kind, all from the same invented company, one maker's models, one day. Another wrong total may be easier to find, or harder.
- Nothing about ChatGPT, Gemini or Copilot. Nothing about the app, where the AI can run code, open a file again or look things up.
- Nothing about what people find when they read for themselves. Not one person took part. The transcript with the sixty chairs has one clue in it, by the way: when Kofi says "sixty", the boss asks "Is that all?"
- Not that a new chat is useless: with either of the two larger models it found the total and the missing page every time. With planted mistakes, others found the opposite of our point about the promise: models put a stranger's errors right and miss the same ones in their own text (Tsui, 2507.02778, open models).
- Not that the card is finished. It has been tried on nine mistakes, and five of them it was made for.

The first plan was committed at 06:58:51 UTC, before the first run that counts (1fbdcb3), the second before round two (04f02ee, 516c4d8). `run.py` can't build these requests: `python3 lab/second-look/look.py --show today` prints every message as it was sent.
Files: `PLAN.md`, `specimens.json`, `look.py`, `runs.jsonl`, `marks.json`, `results.json`, `pilot-1.jsonl`, `pilot-2.jsonl`.
