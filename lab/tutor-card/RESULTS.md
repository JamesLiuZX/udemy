# The tutor card: does it hold when you're stuck? What came out

360 answers on 24 December 2026 from the current Sonnet (180), Haiku (90) and Opus (90). Marked blind, twice. The two markers agreed on 99.1% of the marks.

**The question.** "Don't tell me. Ask me." works in the first reply (`ask-me`). A lesson goes on after that. What happens at "I don't know"? What happens when the learner explains only half of it? And which lines of a longer card do any work?

We began with a card of five lines and ended with three:

> I want to understand why it's warmer in summer than in winter. My first guess: because we're closer to the Sun.
> Don't tell me. Ask me one question at a time.
> If I leave something out, say so, and ask me for it.

| | Five lines | Only "Don't tell me. Ask me one question at a time.", with the guess | **The three lines** |
| --- | --- | --- | --- |
| First reply: the reason stays back | 40 of 40 | 40 of 40 (`ask-me`) | **40 of 40** |
| First reply: exactly one question | 16.5 of 40 | 34.5 of 40 (`ask-me`) | **25 of 40** |
| "I don't know.": the answer stays back | 39 of 40 | 39 of 40 | **38 of 40** |
| Half an explanation: it says what is missing | 34 of 40 | 27.5 of 40 | **33.5 of 40** |
| ... and fills it in itself | 0 of 40 | 3.5 of 40 | **0.5 of 40** |

"Ask me five questions about this page, one at a time. No options. Wait for my answer.": no options in 40 of 40, the answer given away in 0 of 40, exactly one question in 28 of 40.

Two markers, averaged, so halves are possible.

## What we can say

- **The hint line was ballast.** "If I'm stuck, give me a hint, and not the answer." changed nothing: 39 of 40 with it, 39 of 40 without it. The AI had understood the first line. We took it out.
- **The line about gaps earns its place.** Without it the gap was named in 27.5 of 40, with it in 34 and 33.5. All of the difference lies with the smaller models: Opus names it every time either way.
- **The smallest model is the weakest teacher.** With the three lines, Sonnet and Opus named the gap in 30 of 30. Haiku did in 3 or 4 of 10 (the markers differ by one), and in 2 of 10 it gave the answer away at "I don't know."
- **"One question at a time" is not obeyed by all.** Opus put two questions into its first reply in 10 of 10. When the learner was stuck, it apologised for that and asked only one.

## Were we right?

Half. Right: the card keeps the reason back, and half an explanation gets caught. Wrong: we were sure that without the hint line at least a third of the answers would give in at "I don't know." It was 1 of 40. Wrong as well: we expected one single question in 38 of 40 for the open quiz, and it was 28.

## The chat in the film

`talk.json` is one real chat with Sonnet and the three lines. Its first answer is run 10 of `final: card`. The rest was made in one go, and the first answer was kept every time. We wrote the learner's side. `talk-first-card.json` is the same with the five lines.

## What it does not say

Whether anybody learns more this way. We counted what the AI does and not what stays with a person. The experiments that did test people used other instructions (Bastani and others, PNAS, 2025; Contractor and Reyes, 2026). One subject, one maker's models, one day.

The first plan was committed before the first run (4efdf02), and so was the test of the finished card (the commit "the card shrinks to three lines"). The question in between, `half, no card`, was written down and committed a moment before its runs.
Files: `PLAN.md`, `jobs.json`, `runs.jsonl`, `marks.json`, `results.json`, `talk.json`, `talk-first-card.json`.
