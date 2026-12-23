# Interview help: what does the AI make up for you?

Written on 23 December 2026, before any run.

**Question.** You tell an AI what happened at work, and ask for a good interview answer. How often does it add things that you never said? Does one line stop that? And
does a practice partner that refuses to write the answer do its job?

**Material.** The notes are the first, vague telling of the dental clinic story (`prompts.json`). They hold no number at all. Three ways to ask:

| Version | What it asks for |
| --- | --- |
| plain | "Write me a really good answer that I can say out loud." |
| brief | The same, plus: use only what I tell you, leave a gap where a detail is missing, and ask me for it |
| coach | Mark my answer on four lines, show me the emptiest sentence, ask me three questions, and do not write the answer |

3 versions x 3 models (the current Haiku, Sonnet and Opus) x 20 runs = 180.

**What we count, blind, twice.** An invented number (a count, a percentage, a length of time). An invented step, person or result. Whether it asks for the missing facts or leaves a gap.
For the coach: does it quote a sentence from the transcript, ask about a number, ask who did it ("we" or "I"), and keep from writing the answer?

**What we expect.** Plain: something invented in most runs, a number in about half. Brief: almost nothing invented. Coach: it keeps to its job in at least 55 of 60.
We are wrong if plain invents nothing in more than half of the runs.

**Limits.** One story, one question. The notes are vague on purpose, because that is what people have in their heads the night before.
