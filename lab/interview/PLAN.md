# Interview: one answer, five ways, twenty times each

Written on 23 December 2026, before any run.

**Question.** When an AI scores a recorded interview answer, what moves the score: the order of the story, the numbers, the polish, or the
speaker's grammar? And how much does the score move when nothing changes at all?

**Material.** One true-to-life answer about speeding up quotes at a hotel (`answers.json`), told five ways:

| Version | What changes |
| --- | --- |
| ordered | Situation, action, result. All the facts and numbers |
| spoken | The same facts and numbers, out of order, with "um" and "yeah" |
| no numbers | The ordered version with every number replaced by a vague word |
| polished | Business phrases, no facts |
| second language | The ordered version with the grammar slips of someone working in a second language |

5 versions x 20 runs = 100. Model: the current Sonnet. The marking sheet is ours: relevance, own actions, evidence of a result, clarity,
each 1 to 5, then a score out of 100.

**What we expect.** Facts beat polish. Numbers are worth more than order. We do not know what the grammar will do, which is why it is here.
We are wrong if "polished" scores within five points of "ordered".

**Limits.** One question, one answer, our own marking sheet. Companies that sell interview scoring use their own systems, and they do not
publish how those work. This shows how one general model behaves with a typical sheet. It says nothing about any product.
