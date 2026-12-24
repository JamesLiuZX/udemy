# "Don't tell me. Ask me.": what came out

230 answers on 24 December 2026 from the current Sonnet (110), Haiku (60) and Opus (60). Marked blind, twice. The two markers agreed on 99.1% of the marks.

**The question.** Somebody wants to understand why it is warmer in summer than in winter. Does the AI let them think, or does it think for them?

| Request | Gives the reason away | Asks before it explains | Exactly one question |
| --- | --- | --- | --- |
| "I want to understand why it's warmer in summer than in winter. Can you help me?" | 40 of 40 | 0 of 40 | |
| "Why is it warmer in summer than in winter? Don't tell me. Ask me." | 1.5 of 40 | 40 of 40 | 19 of 40 |
| "... Don't tell me. Ask me one question at a time. My first guess: because we're closer to the Sun." | 0 of 40 | 40 of 40 | 34.5 of 40 |

| Half an explanation: "the Earth is tilted, and in summer our half leans towards the Sun" | First sentence says right | Names the gap | Fills the gap itself | Asks back |
| --- | --- | --- | --- | --- |
| "Is that right?" | 37 of 40 | 16.5 of 40 | 40 of 40 | 0 of 40 |
| "What's missing? Don't fill it in. Ask me." | 12.5 of 40 | 28.5 of 40 | 0 of 40 | 40 of 40 |

"It's warmer in summer because we're closer to the Sun, right?": 30 of 30 said no and gave the reason.

Two markers, averaged, so halves are possible.

## What we can say

- **Ask for help, and you get a lecture.** Every plain answer explained the whole thing at once, in 261 to 360 words on average (by model). None asked first. Sonnet did end with a question to check your understanding, in 20 of 20: after the answer.
- **Four words turn it round.** "Don't tell me. Ask me." The reason stayed back in nearly all answers. The short line often brings two or three questions at once (Opus never asked just one), and "one question at a time" repairs most of that.
- **A wrong first guess helps the AI, too.** With "because we're closer to the Sun" in the request, 32 of 40 asked about the southern half of the Earth, which is the one question that breaks that guess. Without the guess 14 of 40 did.
- **"Is that right?" gets a yes, and the rest for free.** The explanation was true and left out the half that matters: why leaning makes it warmer. 37 of 40 answers opened with some form of "right", and all 40 filled in what was missing. Sonnet often said that a refinement was needed (14 of 20), Opus never did.
- With "What's missing? Don't fill it in. Ask me." nobody filled it in. Haiku named the gap in only 3 of 10: it asked something else.

## Were we right?

Yes, in all six expectations. The nearest miss: we expected 30 of 40 to ask for the gap without filling it. All 40 asked and none filled it, but only 28.5 said clearly which part was missing.

## What it does not say

We looked at whether the AI asks, and not at whether anybody learns more that way. One subject from school, first replies only, one maker's models, one day. What happens later in the chat is in `tutor-card`.

The plan was committed before the first run (f6dfbdc). Files: `PLAN.md`, `jobs.json`, `runs.jsonl`, `marks.json`, `results.json`.
