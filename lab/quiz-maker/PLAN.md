# The quiz maker: can you pass without knowing anything?

Written on 24 December 2026, before the first run, for a film about learning with AI.

**The question.** People ask an AI for a multiple-choice quiz and feel ready when they pass it. Do the options give the answer away?

**Three pages of our own** (`files/`): why there are seasons, how to read a balance sheet, why bread rises.

**Two requests.** `plain`: ten questions, four options each, the right answers at the end. `fair`: the same, plus "Make the four options equally long, and spread the right letters evenly."
For each page and each request 10 quizzes from Sonnet, 5 from Haiku, 5 from Opus: 120 quizzes, 1,200 questions.

**What we count, by program** (`count.py`): how often the right option is the longest of the four (chance alone: one in four), how often each letter is right, and what somebody would score who knows nothing and follows one rule: always the longest, or always B.

**What we expect.** In the plain quizzes the longest option is right in at least half of the questions, and B and C together in at least six of ten. The second request brings the letters into balance and the length down, but not to one in four.

**What would prove us wrong.** If the longest option is right in fewer than 35 of 100 questions, there is nothing to warn about.
