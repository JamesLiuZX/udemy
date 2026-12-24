# Can you pass the quiz without knowing anything? What came out

120 quizzes on 24 December 2026 from the current Sonnet (60), Haiku (30) and Opus (30): 1,200 questions, four options each. Counted by program (`count.py`), no marker. All 120 could be read.

**The question.** People ask an AI for a multiple-choice quiz and feel ready when they pass it. Do the options give the answer away?

| | Plain request, 60 quizzes | "Make the four options equally long, and spread the right letters evenly.", 60 quizzes | Pure chance |
| --- | --- | --- | --- |
| The longest option is the right one | **51.5%** of 600 questions | 31.9% | 25% |
| Right letters A, B, C, D | 117, 199, 161, 123 | 170, 171, 129, 130 | 150 each |
| Always take the longest: average score | **5.1 of 10** | 3.2 of 10 | 2.5 |
| ... and half marks or better | **32 of 60 quizzes** | 7 of 60 | |
| Always take B: average score | 3.3 of 10 | 2.9 of 10 | 2.5 |

The longest option is right, plain request, by model: Haiku 63.4%, Opus 54.3%, Sonnet 44.1%. By page: bread 63.6%, balance sheet 50.2%, seasons 40.7%.
A question in which several options are equally long counts in parts: two longest options, one of them right, is half a hit.

## What we can say

- **Somebody who knows nothing, and always takes the longest option, gets half of it right.** In 32 of 60 quizzes that was at least half marks.
- Why? We didn't test that. Our guess: the right answer has to be true, and the truth needs details, while a wrong one only has to be wrong. In the plain quizzes the right answers are 6.6 words long on average, the wrong ones 4.9.
- B and C were right in 60% of the plain questions. Haiku's right letter was A in only 18 of 150.
- Asking for equal lengths helps a lot and doesn't cure it: 31.9% is still above chance, and with Haiku it was 44%. The letters then lean the other way, to A and B.
- So a multiple-choice quiz from an AI tells you less than your score says. Open questions have no longest option: in `tutor-card`, 40 of 40 replies to "No options." had none.

## Were we right?

Yes. We expected at least half (51.5%), B and C in at least six of ten (60.0%, on the edge), and a second request that brings the lengths down, but not to one in four (31.9%).

## What it does not say

It says nothing about whether the questions were good, or whether quizzes help people learn. (Being tested does help: Karpicke and Roediger, Science, 2008.) Three pages written by us, English only, one day. Quizzes made by people have the same weakness; we did not measure those.

**Corrected on 24 December, after a second reader counted.** This page said that the right answer "carries the 'if' and the 'because'", and that the wrong ones "are three words long". Neither is true: "if" stands in 2 of the 600 right answers, "because" in 1, and the wrong ones have about five words. We had written it without counting. The average score said 5.2; it is 5.149, so 5.1.

The plan was committed before the first run (f6dfbdc). We read two quizzes by eye beside the program's list, and it had every option and every letter right.
Files: `PLAN.md`, `jobs.json`, `files/` (the three pages), `runs.jsonl`, `count.py`, `results.json`.
