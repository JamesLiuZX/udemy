# Tells: do the famous signs of an AI show up in Claude's office letters? What came out

Counted on 26 December 2026, by program. No new runs. On one side 144 letters that Claude wrote from a plain request in three of our tests (20,285 words, without subject lines and without the notes that it puts underneath). On the other 42,290 mails that people at one American firm, Enron, had sent (2,639,612 words, nine in ten of them from 2000 and 2001). Of the mails we kept totals only.

| | Claude, 144 office letters | People, 42,290 office mails |
| --- | --- | --- |
| Long dash (as one, as two hyphens, or as a hyphen between spaces) | **0** | 2.96 per 1,000 words, in 12 of 100 mails |
| "I hope this finds you well" and its sisters | **0** | in 1 of 100 mails |
| "Not just X but Y" | **0** | 46 times in 42,290 mails |
| Exclamation mark | 0.99 per 1,000 words, in 14 of 100 | 3.18, in 11 of 100 |
| Bracket | 4.39 | 7.45 |
| Colon | 3.11 | 4.81 |
| Thank you, thanks | 2.27, in 32 of 100 | 5.23, in 31 of 100 |
| Sorry, apologise | 5.27, in 60 of 100 | 0.70, in 4 of 100 |
| "Let me know" | 2.22, in 26 of 100 | 2.06, in 12 of 100 |
| "I understand" | 1 time in all | 0.14, in 1 of 100 |
| Please | 3.99 | 4.24 |
| Contractions | 36.0 | 12.1 |
| Bold type | in 40 of 144: in all 40 letters of `one-line` and in none of the other 104 | none: the archive keeps plain text only, so nobody can say whether there was any |
| Words in a letter | 141 | 62 |
| Words in a sentence, and how much that varies | 11.7, spread 7.6 | 11.4, spread 8.4 |

In every answer that we had saved by 07:46 UTC that day, letters or not (8,765 answers from 35 tests, 1,763,006 words; `own-voice` left out): "I hope this" 0 times. The program found twelve long dashes. Four are empty cells in tables, six stand in the names of web pages, two in a gap that somebody has to fill in. It found "not X but Y" nine times. Read by eye, one is the figure of speech, one could pass for it, and seven are something else ("a tool that isn't approved, that's a more serious matter").

## What we can say

- **The most famous sign is gone here.** About one in eight of these old office mails has a dash in the middle of a sentence. None of the 144 letters by Claude has one. In these two piles, whoever looks for dashes finds people.
- **What stands out in Claude's letters is dull.** They are more than twice as long, and they have three times as many short forms (I'm, don't). One kind of request brought bold type into every letter, the others into none. And in `hard-replies` 79 of 80 letters came with a note for the sender underneath ("Before you send"), and 70 were signed "[Your name]". Whoever forgets to take that out has given it away.
- **The length of the sentences is no sign either.** 11.7 words against 11.4.

## Were we right?

Partly. Right: the dash is rarer in Claude's letters than in people's mail, "I hope this" stands in under 5 of 144 (it is 0), exclamation marks are fewer. Right, but worth little: Claude says sorry far more often. Our letters answer customers whose day has gone wrong, and the mails go to colleagues. Wrong: we expected far more thanks from Claude (it thanks in about as many letters, and less often per word), and far more "I understand" (there is one). The threes we cannot judge, see below.

## What must not be said

- **"This gives an AI away."** Nothing here shows that. We compared two piles that differ in more than the writer: one firm, one country, twenty-five years ago, mostly colleagues, against letters that go mostly to customers (112 of 144; 20 go to a boss, 6 to a colleague, 6 are automatic replies).
- **"AI no longer uses the dash."** It isn't gone altogether. When Claude told somebody's story again "the way you would write it for anybody" (the lists of `own-voice`, not planned for this count), a long dash stood in 6 of 12 answers. And we counted one maker's models, asked through a chat prompt of two sentences, in December 2026. Others may differ, and the next version may as well. Graphite, a marketing firm that counted 90,000 articles by nine models, found that more than half of a model's habits belonged to one of its two latest versions only (16 September 2026).
- Anything about who wrote one single text.

## What went wrong on our side

- **Our first count was wrong.** It took Claude's whole answer: the subject line (129 of 144 have one) and the notes underneath (79 of 144). The people's mails were counted without either. So this page said for a few hours that five letters in six have bold type, that Claude uses nearly twice as many colons, and that a letter has 185 words. In the letters alone it is 40 of 144, fewer colons than the people, and 141 words. An independent reader found it while checking our article. The zeros for the dash, "I hope this" and "not X but Y" were zeros in both counts. `count.py` counts both now.
- The plan says that the letters go to "customers, a parent and a boss". The parent is a head teacher who hires tents every year.
- **The count of threes is worthless.** The program found 111 in the 144 answers (43 in the letters alone). 39 are the subject line of a customer's own mail ("The tent, the rain and the salmon"), and at least 36 are no list at all ("still wet, and Kofi will ..."). We make no claim about threes.
- "Not X but Y" catches too much, as the list above shows. It only works as an upper limit.
- The letters come from three tests, 120 of them from the middle size.

Where the mails come from: https://www.cs.cmu.edu/~enron/, opened as a stream, sent folders only, without quoted and forwarded parts, without repeats, 20 to 400 words of the sender's own. It is private mail of real people, public since an investigation. Nothing of it is stored, shown or given to a model.

The plan was committed before the first count (1854815). Since then the program has learned to take the letter out of the answer, and to write down which tests the big pile came from.
Files: `PLAN.md`, `count.py`, `people.json` (totals), `results.json`.
