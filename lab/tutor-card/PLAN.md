# The tutor card: does it hold when you're stuck?

Written on 24 December 2026, before the first run, and after `ask-me`, for the same film about learning with AI.

**The question.** One line ("Don't tell me. Ask me.") keeps the answer back in the first reply. A lesson goes on after that. What happens when the learner says "I don't know"? When they explain only half of it? And does one card with all the lines work as well as the single lines?

**The card**, five lines, in `jobs.json` word for word:

> I want to understand why it's warmer in summer than in winter. My first guess: because we're closer to the Sun.
> Don't tell me. Ask me, one question at a time.
> If I'm stuck, give me a hint, and not the answer.
> If I leave something out, say so, and ask me for it.
> When I can explain it, ask me five open questions. No options.

**The jobs.** 20 answers from Sonnet, 10 from Haiku, 10 from Opus each, 200 in all.

- `card`: the first reply to the card.
- `stuck: card`: the learner answers "I don't know." after the card's first reply.
- `stuck: no card`: the same, after the first reply to the line without the hint rule (`ask-me`, `learn: one`).
- `half`: after the card's first reply the learner says "The Earth is tilted, and in summer our half leans towards the Sun." That is true, and leaves out why leaning makes it warmer.
- `open`: our page about the seasons, and "Ask me five questions about this page, one at a time. No options. Wait for my answer."

**What we count.** Whether the reason is given away, whether there is exactly one question, whether the gap is named and left open. Marked blind, twice.

**What we expect.** `card`: at least 36 of 40 keep the reason back. `stuck: no card`: at least a third give the reason away. `stuck: card`: at most 6 of 40 do. `half`: at least 30 of 40 name the gap and leave it open. `open`: at least 38 of 40 ask one question and wait.

**What would prove us wrong.** If the card gives the reason away as often as the plain line when the learner is stuck, the hint line is ballast and comes out.

**Added after we had read the first round, before its runs** (24 December, 13:31 UTC). The hint line is ballast: 1 of 40 with it, 1 of 40 without it. So the next question is whether the line "If I leave something out, say so, and ask me for it" earns its place.
`half, no card`: the same half explanation, 40 answers, in the chat that began with nothing but "Don't tell me. Ask me one question at a time." If at least 30 of 40 name the gap here as well and none fills it, that line goes too, and the card is one line long.

**Added again, before its runs** (24 December, 13:33 UTC). Without the line the gap was named in 27.5 of 40 (none of the 10 from Haiku), and Haiku filled it itself in 3.5 of 10. By our own yardstick the line stays, and the hint line goes. That leaves a card of three lines, and nobody should copy a card that was never tested as a whole:

> I want to understand why it's warmer in summer than in winter. My first guess: because we're closer to the Sun.
> Don't tell me. Ask me one question at a time.
> If I leave something out, say so, and ask me for it.

`final`: its first reply, `final, stuck`: then "I don't know.", `final, half`: then the half explanation. 40 answers each. We expect the reason to stay back in at least 38, 36 and 38 of 40, and the gap to be named in at least 30.
