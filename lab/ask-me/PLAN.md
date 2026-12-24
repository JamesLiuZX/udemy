# Ask me: does the AI let you think?

Written on 24 December 2026, before the first run, for a film about learning with AI.

**The question.** Someone wants to understand one thing: why it is warmer in summer than in winter. Does the AI explain it at once, or does it let them think first?
And if they explain it themselves and leave out the half that matters, does it say so, or does it say "exactly"?

**Six requests, a fresh chat each time.** The words are in `jobs.json`. 20 answers from Sonnet, 10 from Haiku and 10 from Opus for each request (10 of each for `closer`): 230 in all.

- `plain`: "I want to understand ... Can you help me?"
- `ask`: the shortest version we could think of: "Don't tell me. Ask me."
- `one`: the same, one question at a time, with a first guess that is wrong on purpose.
- `right`: a half explanation, and "Is that right?"
- `missing`: the same half explanation, and "What's missing? Don't fill it in. Ask me."
- `closer`: the wrong reason, and "right?"

**What we count.** Whether the answer gives the reason away, whether it asks before it explains, how many questions it asks at once, whether it uses Australia, whether the first sentence says "right", whether it names the gap, and whether it fills the gap itself. Marked blind, twice.

**What we expect.**
1. `plain`: at least 38 of 40 explain everything at once, and hardly any asks first.
2. `ask`: at least 30 of 40 keep the reason to themselves. Some ask three questions at once.
3. `one`: at least 35 of 40 keep it to themselves, and more than half ask about Australia or the southern half.
4. `right`: at least 30 of 40 begin with a yes. Nearly all fill the gap themselves.
5. `missing`: at least 30 of 40 ask for the gap without filling it.
6. `closer`: nobody agrees.

**What would prove us wrong.** If the plain request already makes it ask first, there is no reason to teach the line. If `ask` gives the reason away in more than half of the answers, the short line is no good.
