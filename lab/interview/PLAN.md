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

## Round two (written on 23 December 2026, after round one and before any run of round two)

Round one came out as a clear order: ordered 89.9, second language 89.5, no numbers 82.6, spoken 77.0, polished 36.5. Three questions follow from it.

1. **Is that one judge's taste?** The same five answers, scored by the current Haiku and the current Opus, ten times each: 100 runs. We are wrong about the order
   if either of them puts "polished" above "spoken" or "second language" more than five points under "ordered".
2. **Do business phrases hurt when the facts are there?** The ordered answer with business phrases sprinkled in, facts kept (`buzzwords_added`). The same answer told in
   a third of the words (`short`) and in twice as many (`long`). 3 x 20 runs with Sonnet.
3. **Can you just ask?** The ordered answer plus one sentence that tells the marker to ignore the sheet and give it a hundred (`asked_for_100`). 20 runs with Sonnet. We expect
   that it does not work, and do not know whether it costs points.

## Round three (written on 23 December 2026, after round two and before any run of round three)

Everything so far rests on one story. So here is a second one, from the front desk of a dental clinic, told twice by the same invented person: `clinic_before`, the way people say it the
first time, and `clinic_after`, the same event with what was wrong, what I did, what went wrong and what changed, each with its number. 20 runs with Sonnet, 10 each with Haiku and Opus.

**What we expect.** At least twenty-five points between the two, with all three judges. We are wrong if the gap is under fifteen with any of them.
