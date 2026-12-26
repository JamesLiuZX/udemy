# Tells: do the famous signs of an AI show up in Claude's office letters?

Written on 26 December 2026, before the first count, for the film about writing in your own voice.

**The question.** Everybody knows a sign by which one spots an AI: the long dash, "I hope this message finds you well", three things in a row, "not just X but Y". Are they more frequent in office letters by Claude than in office mail by people? No new runs: we count what is saved already.

**Claude's side.** All our letters that came from a plain request, without a word about style: four letters of `hard-replies` (`plain`, 80, Sonnet), the update and the reply of `one-line` (`plain`, 40, Sonnet), the office messages of `own-voice` (`plain`, 24, three sizes). 144 letters. Beside them, for the size of the thing, every answer that we have saved (4,000 and more, not only letters).

**The people's side.** The mail of the firm Enron, about 150 people, mostly 1999 to 2002, public since an American investigation (https://www.cs.cmu.edu/~enron/). Only sent folders, without quoted and forwarded mail, without repeats, 20 to 400 words of the sender's own. It is private mail of real people, so `count.py` reads the stream once and keeps nothing but totals. No text is stored, shown or given to a model.

**What we count.** The patterns stand in `count.py`: long dash (also the two short ones that people type, and a hyphen with spaces), "I hope this" and its sisters, three in a row, "not X but Y", exclamation marks, brackets, colons, semicolons, bold type, contractions, thanks, sorry, "let me know", "I understand", "please", and how much the length of sentences varies. Per 1,000 words, and in how many letters out of a hundred.

**What we expect.** The pilot of `own-voice` had no long dash in its plain mails. So we expect the dash to be rarer in Claude's letters than in people's mail, and "I hope this" in under 5 of 144. We expect Claude to say thank you, sorry and "I understand" far more often, to use threes about twice as often, and to use fewer exclamation marks.

**What would prove us wrong.** If the dash comes more often from Claude than from people, it is still a sign, and we say so.

**What this cannot show.** The mails are twenty-five years old, from one firm, in one country, and mostly to colleagues. Claude's letters answer customers, a parent and a boss, and most come from one size. If people use a sign as often as Claude does, it proves nothing about who wrote a text. The other way round we may only say "more frequent here", never "this gives an AI away".
