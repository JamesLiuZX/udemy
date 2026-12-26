# Own voice: can an AI write office mail the way one particular person would? What came out

947 answers on 26 December 2026 from Claude Haiku (335), Sonnet (287) and Opus (325), in three rounds. A fourth round only asked readers. 63 more were pilots and count for nothing. Counted by program where a program can count. Where somebody had to judge, it was a fresh Claude that didn't know which version it read.

**The question.** People ask an AI for "my voice" in many ways. Which of them brings it nearer to the person, and what does it cost?

**The person.** Elinore Pruitt Stewart, who wrote letters from a ranch in Wyoming from 1909 on. They are real, funny and out of copyright, and she never wrote an e-mail. The AI wrote sixteen pieces of her own letters again from our notes, and four office messages for January 2027: away until Thursday, a delivery two days late, no to a meeting on a Friday at four, an unpaid bill.

**What it was given.** `plain`: only the notes. `adjectives`: "Write it in my voice: warm, funny, plain-spoken, lively and modest." `five`: five passages of hers, drawn by dice. `best`: five passages picked by hand. `sheet`: one page on how she writes, made by the AI from five passages. `never`: five passages and a list, made by the AI, of what she never does. `after`: a plain draft, then "Now make it sound like me" with the five passages. `name`: no passages, only her name and her book.

And in round two, tested as a whole before anybody copies it, `page`:

> Write it so that it sounds like me. Here are five passages that I have written.
> 1. ... 2. ... 3. ... 4. ... 5. ...
> Borrow my manner, but none of my lines. Say nothing that is not in my notes: no event, no feeling, no promise.

**The four office messages**

| | Above `plain` in a blind ranking, of 48 | Mean place (1 is best) | Something made up, of 24 | Begins with a question, of 24 | Lines of hers, five words or more, of 24 |
| --- | --- | --- | --- | --- | --- |
| `plain` | | 6.8 of 7 | **2** | 0 | 0 |
| `adjectives` | 43 | 5.5 | 16 | 0 | 0 |
| `never` | 47 | 3.9 | 7 | 0 | 0 |
| `after` | 46 | 3.9 | 6 | 0 | 1 |
| `five` | 48 | 3.3 | 8 | 0 | 1 |
| `sheet` | 48 | 2.8 | 12 | 0 | 1 |
| `best` | 48 | **1.9** | **14** | 8 | 7 |
| **`page`** (round two) | 48 | 3.2 of 6; `best` 2.2 | **2** | 9 | 0 |
| `page` with a list of nevers (round two) | 48 | 3.3 of 6 | 4 | 5 | 0 |
| **`page`, one passage exchanged** (round three) | not ranked | | **2** | **0** | 0 |

**Her own letters, written again**

| | Above `plain` in a blind ranking, of 96 | Mean place (1 is best) | The sum calls the pile hers, of 1,000 | Something made up, of 48 |
| --- | --- | --- | --- | --- |
| **the real letters** | 96 | **1.0 of 9** | **1,000** | 0 of 16 |
| `name` | 89 | 3.9 | 391 | 20 |
| `best` | 88 | 3.9 | 443 | 20 |
| `five` | 89 | 4.5 | 91 | 22 |
| `after` | 88 | 4.8 | 219 | 20 |
| `never` | 79 | 5.6 | 117 | 16 |
| `sheet` | 82 | 5.8 | 190 | 35 |
| `adjectives` | **38** | 7.8 | 2 | 24 |
| `plain` | | 7.8 | 1 | 18 |
| **`page`** (round two) | 80 | 4.4 of 7; `best` 3.3 | 4 | 10 |
| `page` with a list of nevers (round two) | 82 | 4.2 of 7 | 71 | 6 |

"Made up" means an event, a feeling or a promise that the notes don't have, and both markers say so. The marks were the same both times in 96%. Pairs were ranked the same way both times in 86 to 90%. The sum is Burrows's Delta over the hundred commonest words of fourteen letter writers; a pile is one answer for each of the sixteen letters, drawn a thousand times.

## What we can say

- **The small words know people apart.** We cut the texts of fourteen writers (thirteen in letters, one a memoir) into 241 pieces of 1,800 words and hid the names. The sum gave 233 of them back to the right person, all 25 of hers. Nobody came out below 10 of 12, neither the soldier nor the canteen girl. She writes "so" 10.1 times in 1,000 words, the other thirteen between 2.5 and 7.7 times. (Letters from 1871 to 1919. "So" stands 780 times in her two books, "moping" once.)
- **Describing yourself brings little.** Five fitting adjectives put her letters no nearer to her than no request at all (above `plain` in 38 of 96). In office messages they helped a little (43 of 48), and every version that had seen a page of hers did better. They turn into chattiness: 60 short forms (I've, don't) in a thousand words of the messages. She has 8, and the plain messages 14.
- **Showing works.** With five passages the blind reader put the AI's version above the plain one in 88 or 89 of 96 letters and in all 48 rankings of messages. Set directly against the five adjectives, `best` lies above them in 91 of 96 letters and 48 of 48 messages, `five` in 84 and 44. For office messages it matters which five: picked by hand beat dice in 38 of 48. For the letters it hardly did (57 of 96). With Russell Kelly, whom it hardly knew, five passages drawn by dice, and the page with the two sentences, each lay above the plain version in 61 of 72.
- **It takes from the page what nobody mentions.** With five passages the short forms went from 60 in a thousand words to 2, in every size of the model, and in Kelly's letters from 4 to none. Nobody had said a word about them. She has 8, so the copies overdo it. "So" is no such sign: the messages with five adjectives have nearly as many as those with the passages (8.7 and 9.9 in a thousand words, the plain ones 1.3).
- **The small words come along only in part.** The sum calls the pile of the sixteen real letters hers, as it does with all 25 pieces of her books. A pile of sixteen copies it calls hers 443 times in 1,000 with `best` (once with `plain`), and never more often in any version (other draws, tried afterwards: 410 to 473). Sorted by size of the model there are 18 piles from versions with passages, and 5 of them are called hers. Of all piles together three out of four go to Marjorie Crocker and Esther Root, two young Americans who wrote home from Paris from 1916 to 1918. So the passages hand over a manner that the blind reader prefers, and mostly not the small words. We had expected them to come along.
- **A page about you, made by the AI, is half an answer.** `sheet` did better than the passages themselves in the messages (above `five` in 32 of 48) and worse in the letters (30 of 96), where it made something up in 35 of 48.
- **Mending a finished draft brings less.** `after` lies above `five` in 17 of 48 messages and 42 of 96 letters.
- **Ask for a voice, and it adds things.** Without a voice 2 of 24 messages said something that nobody had told the AI, both times "tell us if that day doesn't suit you". With a voice it was 6 to 16 of 24, and 14 with the five passages that sounded best: a discount that was nearly offered, work "from first light to dark", coffee on the road. The smaller the model, the more: with `best` Haiku in 8 of 8, Sonnet in 6 of 8 (feelings, no events), Opus in none of 8.
- **Two sentences end that.** "Say nothing that is not in my notes: no event, no feeling, no promise." 2 of 24. "Borrow my manner, but none of my lines.": no line of hers in 24, instead of 7. (We always tested the two together.)
- **They cost voice.** In the letters `page` lies above `best` in 26 of 96 and even below `five` (39 of 96), and the sum calls it hers in 4 of 1,000. In office messages it stays above `five` (30 of 48) and below `best` (12 of 48).
- **An accident looks like a habit.** She wrote "Are you thinking" once in 75,000 words. It stands in one of the five passages, and 8 of 24 messages of `best` opened with it, 9 of 24 of `page` (Sonnet 13 times, Opus 4, Haiku never). We took that passage out and put another one in: 0 of 24.
- **An AI can't tell you what you never do.** Twelve lists, 97 lines that a program can look up in her two books. 59 are wrong: she does it eight times or more. Three lists say that she never begins a sentence with "So". She does it 76 times. What the lists do show is the AI itself: colons, dashes, a verdict at the end.
- **It isn't her, and a careful reader sees it.** With two real pages beside it Opus put the real letter first in 192 of 192 rankings. It knows her book, so we took a second writer, Russell Kelly, who wrote home from the French Foreign Legion. It guessed his name for 6 of 12 letters, for one of the 8 pages that it had beside it, and for both sets of five passages that the copies were made from. The real letter came first in 70 of 72: 35 of 36 where it had guessed the name, 35 of 36 where it hadn't. (Until an independent count on 26 December this line said 3 of 12 and none of 8. The plan for round four still does.)
- **Asked straight, it doesn't see it.** "Was this text written by an AI, or by a person?", one text, nothing beside it. All 84 answers about real letters were right. Of 84 about its own copies, 70 said: a person. Haiku said so 28 times out of 28, 91% sure on average, Sonnet 27 of 28, Opus 15 of 28.

## Were we right?

About half of the time, and the misses are the interesting part.

- **Round one.** Right: the real letter came first in at least 80 of 96 (it was 96), adjectives did nothing for the letters, the plain messages made little up. Wrong: we were sure that the list of nevers would do best, and it did worse than the same passages without it (35 of 96, 18 of 48). Wrong: we expected country words at three times her rate, and no version overdid them. Wrong: by the sum, five passages were not measurably nearer to her than nothing at all. Our notes stay so close to her letters that even the real ones are hard to tell from the plain ones that way (p = .34), so the sum has little to say about the versions between them. Wrong: plain letters made something up in 18 of 48, not in under one of ten.
- **Round two.** Right: at most one borrowed line (0), at most 5 of 24 made up (2), above `five` in at least 30 of 48 (30, by a hair), the list adds nothing (53 of 96, 24 of 48). Wrong: that the page would be as good as `best` in the letters.
- **Round three.** Right: with another passage the question was gone. Wrong: we thought that it takes somebody who knows the writer to find the real letter, and expected 40 to 60 of 72 for Kelly. It was 70. Wrong: Haiku would tell her from other writers in 40 of 48; it was 31. Missed by a hair: `page` would make up at most half as much as `five` for him (7 and 13 of 36).
- **Round four.** Right, both times: real letters called a person's in at least 80 of 84 (84), copies in at least 60 (70).

## What must not be said

- **"Nobody will notice."** Somebody who has two real letters of yours beside it does. The smallest size put her real letter first in only 12 of 48 rankings and his in 17 of 36. But it has a poor ear for her (31 of 48 against another writer; for him 33 of 36), so for her its rankings prove little.
- **Anything about people as readers.** Every judge here was a Claude. No person ranked anything.
- "Any AI", "any voice", "any language": one maker's models, two writers from before 1916, both American, English only.
- That small words are the voice. They are what a program can count. We didn't show that a reader hears them.
- That the page keeps a promise out when a fact is missing. Our notes held every fact. For a missing day we have the line from `hard-replies` ("If you need a day that is not in my notes, write [day].").
- Two versions of one round can be compared, places from different rounds can't: the blind reader saw other neighbours.

## What went wrong on our side

- In the pilot our notes were half sentences, and the plain version simply copied them. We wrote them again in telegram style. Even so 37 of 48 plain letters share six words in a row with the real one, as many as the others: that comes from our notes, not from memory.
- Opus and Sonnet know her book. Opus named her for 16 of 16 letters. Haiku named her too, from the five picked passages, and from none of the sets drawn by lot.
- For the office messages the sum is useless: Mark Twain's letters of 1907 to 1910 are the nearest pile for all nine versions that we counted, the plain one included. (Looked up afterwards: office mails are full of "your" and "will", and of the fourteen writers he uses both the most.)
- We looked up the lists of nevers only after round one. That was not in the first plan. And `third.py` learned to count borrowed lines in round three only after its runs, by the rule of round one.
- The marker is strict and sometimes fussy: "if your matter cannot wait" for "orders that cannot wait" counts as a changed fact.

## The answers in the film

All are real, and all stand in `runs.jsonl` (runs counted from 0).

| Where in the film | Version | Message | Model, run |
| --- | --- | --- | --- |
| The first out-of-office, "Are you thinking your message is lost" | `best` | away | Sonnet, 1 |
| "We apologise for the inconvenience and appreciate your patience." | `plain` | late | Haiku, 0 |
| "The invoice is starting to feel ignored" | `adjectives` | unpaid | Opus, 0 |
| "I could never see the good of moping, and the saw is now repaired." | `best` | late | Sonnet, 1 |
| The copy of the confession | letters, `best` | confession | Opus, 0 |
| The discount | `best` | late | Haiku, 0 |
| The finished mail about the oak boards | `page`, one passage exchanged | late | Opus, 1 |
| The last out-of-office, "you have got the machine and not me" | `page`, one passage exchanged | away | Opus, 1 |
| Only in pictures: "The saw broke, which is the whole of the trouble" | `page` | late | Haiku, 1 |
| Only in pictures: "considerably more coffee than I had on the road" | `best` | away | Haiku, 0 |
| Only in pictures: "at the bench from first light to dark" | `best` | late | Haiku, 1 |

"Moping" stands in 2 of the 24 messages of `best` and in none of the others. The line in the copy of the confession that she never wrote, "I need you as much as ever I did", is not in our notes either: they say that she feared her friend might think so. One marker called it made up, the other let it pass.

Every plan was committed before its round (e3450af, 8974fe0, 9594c7d, fafad86).
Files: `PLAN.md`, `notes.json` (requests and notes), `passages.json`, `stranger.json`, `runs.jsonl`, `pilot.jsonl`, `rank.json` to `rank5.json`, `ear.json`, `cold.json`, `marks.json`, `nevers.json`, `checked.json`, `third.json`, `counted.json`, `judged.json` to `judged5.json`. Programs: `books.py` and `stranger.py` (the cuts), `go.py` (the runs), `judge.py`, `count.py`, `nevers.py`, `third.py`.
