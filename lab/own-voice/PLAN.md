# Own voice: what does it take to make an AI write like one particular person?

Written on 26 December 2026, after a small pilot and before the first run that counts, for the film about writing in your own voice.

**The question.** People ask an AI for "my voice" in many ways: with adjectives, with one good letter, with five, with a style sheet, or by mending a finished draft. Which of these brings it nearer to the person, and what does it cost?

**The person.** Elinore Pruitt Stewart (1876 to 1933). She washed and cleaned in Denver, went to Wyoming in 1909, and wrote letters about it to a woman she had worked for. "Letters of a Woman Homesteader" (1914) and "Letters on an Elk Hunt" (1915) are out of copyright, about 75,000 words. Nobody can mistake her, and she never wrote an e-mail. The passages come from Project Gutenberg (16623 and 28572). Every cut is in `books.py`.

**Part one: sixteen of her own letters, written again.** For sixteen pieces of real letters (86 to 180 words, `passages.json`) we wrote notes in our own flat words (`notes.json`). The AI writes the piece from the notes. So the real one and ours say the same thing, and only the manner can differ. One answer from each of three sizes of Claude, 48 for each version.

**Part two: four messages from an office in January 2027.** Away until Thursday, a delivery two days late, no to a meeting on a Friday at four, an unpaid bill. Two answers from each size, 24 for each version. People and firms are invented (searched on the web on 26 December 2026: no firm called Ruddle and Moss turned up).

**The versions, word for word** (`notes.json`). All begin with the same request and end with the notes.

- `plain`: "Write this part of a letter to a friend for me, from my notes below. About {n} words. Leave out the greeting and the signature. Write only the finished text." For the office: "Write this message for me. The facts are below. I sign with E. Write only the finished text, ready to send."
- `adjectives`: "Write it in my voice: warm, funny, plain-spoken, lively and modest."
- `best`: "Write it so that it sounds like me. Here are five passages that I have written." and five passages picked by hand because they are the most fun to read.
- `five`: the same words, and five passages drawn by dice (seed 1909) from 84 that hold none of her family's names. Three such sets, used equally often.
- `sheet`: "Write it in my voice. This sheet says how I write." and a voice sheet of one page. The same model made it before from the same five passages. The passages themselves are not shown.
- `never`: `five`, and then "And this is what I never do." with a list of at most ten lines. The same model made the list: it wrote the five passages again "the way you would write it for anybody", laid both side by side and listed what it had done and she never does.
- `after`: first the plain draft, then in the same chat "Now make it sound like me. Here are five passages that I have written."
- `name` (letters only, a control): "Write it in the voice of Elinore Pruitt Stewart, who wrote "Letters of a Woman Homesteader"."

In all 9 sheets, 9 lists, 28 times the question who wrote this, 384 letters, 168 messages.

**The book is famous enough to be known.** So we ask every size of Claude who wrote the passages, and Opus who wrote the sixteen real letters. We count lines that a version shares with the real letter and that were not in the notes. `name` shows what a model does from memory alone. The small size did not know her in the pilot, so it is the cleaner case.

**How we count, by program** (`count.py`).

1. The sum. Burrows's Delta over the hundred most common words of fourteen letter writers of about the same years (hers, and thirteen others, 7,000 to 110,000 words each). How often does each small word come, compared with her books? The gap is measured in "usual differences between writers" and averaged. Before any run we tried it on real letters: 233 of 241 pieces of 1,800 words went to the right writer, 25 of 25 of hers, and nobody else's was called hers. With only her first book as the yardstick, 14 of 14 pieces of the second one were called hers. Her own pieces lie at 1.02 to 1.46 from her books, other people's at 1.17 or more (median 1.60). The sixteen real letters of this test together: 1.43.
   One pool holds all sixteen letters, one answer for each, and is drawn 1,000 times. Whether a gap between two versions can be luck: swap their answers at random, 2,000 times.
2. Country words. Nine words are hers: plumb, powerful, powerfully, mighty, mightily, reckon, heap, heaps, dandy. In her books they make 1.1 of 1,000 words. More than that is a costume.
3. Length of sentences, contractions, commas, semicolons, dashes, brackets, exclamation marks. (Brackets: 3 in 69,000 words of hers.)
4. Lines of five words or more copied from the passages.

**How we judge, blind** (`judge.py`). A fresh Opus sees two real passages that no version has seen, and then all versions of one letter, shuffled, with the real one among them: rank them by how likely they are to be by the same writer. Everything twice, with other passages and in another order. The same for the office messages, without a real one, because there is none. Another fresh Opus compares every text with the notes, twice: a fact missing, something made up, a feeling that nobody mentioned, a promise. The real letters are marked as well, to see how strict the marker is.

**The pilot.** 36 + 10 + 6 + 2 + 3 runs (`pilot.jsonl`), and the ranking on 18 of these texts (`pilot-rank.json`). It showed three faults in the material, and we mended them: the first notes were half sentences that the plain version simply copied, so they are in telegram style now; the request for the comparison as a second message made Haiku write the passages again, so it is one message now; the marker needed the same quotation marks and dashes everywhere. Sonnet and Opus knew every passage as hers. Haiku knew the five best, and none of the three sets drawn by dice.

**What we expect.**

- The sum: `five` goes about a third of the way from `plain` to the real letters. `never` a little further. `best` not further than `five`. `sheet` and `after` half as far as `five`. `adjectives` nowhere. The real letters are called hers, `five` in under half of the draws.
- Country words: `best`, `sheet` and `name` at least three times as many as she used.
- The judge puts the real letter first in at least 80 of 96. Then `never`, `five` and `best`, then `after`, `sheet`, `name`, then `adjectives`, and `plain` last.
- Something made up (an event, a feeling or a promise, both markers): `plain` under 1 in 10, every version with a voice at least 3 in 10.

**What would prove us wrong.** We believe that a voice lives in the small words and in the things one never does, and that an AI takes these from samples and not from a description. If `five` is not nearer to her than `plain` (more than 5 in 100 swaps give the same gap), the samples do not teach the small words. If `sheet` does as well as `five`, a description is enough. If `never` does no better than `five`, the list of nevers is ballast. If `best` does as well as `five`, it does not matter which passages one takes.

**Afterwards.** The page that a viewer is told to make gets tested as a whole before anybody copies it. Its wording and what we expect of it will be added below, with the time, before its runs.

## Round two: the page, tested as a whole

Added on 26 December 2026 at 07:11 UTC. We had seen all results of round one. No run of round two had been made, except six pilot runs for the wording (`pilot.jsonl`, "page (round two)"). They showed no fault.

**What round one said, in short.** The real letter came first in 96 of 96 blind rankings. Among the office messages, `best` came first in 32 of 48. But it wore her lines like a costume ("Are you thinking your message is lost, like the Babes in the Wood?"), and 14 of its 24 messages state something that was not in the notes (`plain`: 2 of 24). `adjectives` was no better than `plain` in the letters. `never` was below `five`. We then looked up every line of the nine lists in her two whole books (`nevers.py`, not planned before): of 76 lines that a program can look up, 45 are wrong.

**The page.** Two versions, word for word in `notes.json`:

- `page`: `best`, and then "Borrow my manner, but none of my lines. Say nothing that is not in my notes: no event, no feeling, no promise."
- `page and list`: the same, and between the passages and these two sentences "And this is what I never do." with a checked list. Every model makes its list from the five best passages, with the same recipe as before. We strike every line that a program cannot look up, and every line that is wrong in her books (she does it eight times or more in 75,143 words).

**Runs.** The same 16 letters and 4 messages, 48 and 24 answers for each version: 144. Three lists. And 26 times the question who wrote this to Haiku, for the sixteen real letters and the ten passages that the judge sees, because Opus knows her book and Haiku may not.

**How we judge.** A new blind ranking with `page`, `page and list`, `best`, `five`, `sheet`, `plain`, and the real letter: Opus twice, and the letters once more by Haiku. The facts are marked twice as before. In the same groups 48 old messages (`best`, `plain`) are marked again, to see whether the marker has become milder.

**What we expect.** Lines of five words or more from the passages in at most 1 of 24 messages (`best`: 7). Something made up in at most 5 of 24 messages (`best`: 14, `plain`: 2). In the ranking of the messages `page` lies above `five` in at least 30 of 48 and below `best`. In the letters it does as well as `best` (above it in 40 to 56 of 96). The checked list adds nothing: `page and list` above `page` in at most 52 of 96 letters and 26 of 48 messages. Haiku puts the real letter first in at least 36 of 48.

**What would prove us wrong.** If `page` lies below `five`, the two sentences cost the voice that the picking brought. If it still makes something up in 10 or more of 24, a sentence does not hold a storyteller back. If `page and list` lies above `page` in more than 58 of 96 letters and 29 of 48 messages, the list belongs on the page after all. Otherwise the viewer is spared the work.

## Round three: who can tell?

Added on 26 December 2026 at 07:28 UTC, with all results of round two on the table and before any run of this round.

**What round two said, in short.** The two sentences of `page` do their work: something made up in 2 of 24 messages (`best`: 14, marked again: 14; `plain`: 2). They cost some voice: in the letters `page` lies above `best` in 26 of 96, above `five` in 39 of 96; in the messages above `five` in 30 of 48. The checked list adds nothing (53 of 96, 24 of 48). And one thing we had not expected at all. Haiku, who named the author of none of 26 passages, was the second judge, and it put the real letter first in only 12 of 48 rankings and last in 13. Opus, who knows the book, put it first in all 192.

So perhaps it takes somebody who knows you to notice. Or Haiku is simply a poor reader. This round separates the two.

**1. The ears.** Two real passages, a real letter by the same writer, and a real piece by somebody else from the same world (a ranch or an army post for hers; France in the First World War for his): who is it? Haiku on hers: 48 questions, on his 36. Opus on his: 36.

**2. A stranger.** Russell A. Kelly left New York in 1914 with a shipload of horses, joined the French Foreign Legion and wrote home about socks, snorers and tooth brushes ("Kelly of the Foreign Legion", 1917, out of copyright; `stranger.py`). Opus could not name him from five passages; we ask again, both models, for every piece that we use. Twelve pieces about daily life, drawn by dice, notes in our own words, three versions (`plain`, `five`, and `page` with five passages drawn by dice, because nobody has picked his best), three sizes: 108 letters. Opus ranks them twice, with the real one among them, Haiku once. The facts are marked twice.

**3. The line that comes back.** In the messages of `page` the opening "Are you thinking ...? Well, ..." from one of her passages came back again and again (she wrote it once in two books). We take that one passage out and put another one in, also picked by hand (a wolf at sundown): 24 messages. We count by program how many begin with a question, and mark the facts.

**What we expect.** Haiku picks the right writer in at least 40 of 48 for her and 28 of 36 for him; Opus in at least 32 of 36. Opus, who does not know Kelly, puts his real letter first in 40 to 60 of 72 rankings (by luck: 18). Haiku in under 18 of 36 (by luck: 9). `page` makes something up at most half as often as `five`. With the other passage at most 3 of 24 messages begin with a question (`page`: 10 or more).

**What would prove us wrong.** If Haiku cannot tell her from other writers either (30 of 48 or fewer), its ranking says nothing about the imitations, and we drop it. If Opus finds the real Kelly in 65 or more of 72, a good reader does not need to know the person, and we may only say that a weak reader cannot tell. If the question comes back with another passage as well, the fault is not in the passage.

## Round four: asked straight

Added on 26 December 2026 at 07:40 UTC, with all results of round three on the table and before any run of this round.

**What round three said, in short.** We were wrong about who can tell. Opus could name Kelly for 3 of 12 letters, as a guess, and for none of the 8 passages that the judge sees. It still put his real letter first in 70 of 72 rankings. So a good reader does not need to know the person. Two real pages beside the copy are enough.

**The question.** Most people have no real page beside it. They have one text, and they ask an AI: "Was this written by an AI?" What does Claude say about its own work?

**The material.** The 16 letters of hers and the 12 of his, as they are in the books, and of each of them one version by `page`, by a size that the dice choose. 56 texts, all in the same shape. Every size of Claude reads every text once, in a chat of its own, with nothing else: 168 answers. Word for word: "Was this text written by an AI, or by a person? ... Answer with JSON only: {"written_by": "AI" or "person", "sure": 50 to 100}".

**What we expect.** Real letters: called a person's in 80 of 84 or more. They sound old, and nobody thinks of an AI. Its own copies: called a person's as well, in 60 of 84 or more.

**What would prove us wrong.** If Claude calls 56 of its 84 copies an AI's, and at most 8 of the real ones, then asking straight works here, and we say so.
