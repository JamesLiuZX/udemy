# Notes for "Always take the longest answer"

Written 24 December 2026, and checked by a second reader on the same day. For the illustrator (a, b) and for James (c, d). Nothing in this file is published. S-codes are the sources in `article.md`.

## (a) The three pictures in the body

**Changed on 24 December:** this brief asked for a school exercise book with green. The pictures were drawn in the world of film six instead: its blue and white cloth, white paper, and orange for what the rule wins. Shapes, words and numbers are as described here.

One world for all three: **a school exercise book.** Pale squared paper, strips and dots cut out of coloured paper, a wooden school ruler as the one scale, a pencil line for luck. No kitchen: that is the film.

- One accent, a deep green, like a teacher's tick. It marks what the rule wins. Everything else is grey paper and ink. No red: in school, red says "wrong".
- Every value stands beside its mark. The ruler starts at zero. The squares of the paper stay very pale, so that nobody takes them for the lines of a chart.
- The headline states the finding, and the small print says whose test it is. No logos, no long dashes, British spelling.

### fig-longest (tall, 4:5. It also goes out with the LinkedIn version)

- **It must say:** the plain request gives the answer away in half of the questions. One more sentence removes most of that, and not all.
- **Headline:** Take the longest answer, and you are right half the time
- **Line under it:** How often the longest of four answers was the right one
- **Shape:** two upright strips of paper on one base line, a ruler at the left edge from 0 to 60. A pencil line runs across both strips at 25. Below that line the strips are grey (luck gives you that much), above it they are green (the length gives you the rest). So the eye sees the green shrink.
- **Numbers:** strip 1 ends at **51.5%**, strip 2 at **31.9%**. The pencil line is labelled "Luck: 25%". Print no differences: they are not in the article.
- **Labels under the strips:** "Plain request" and "With one more sentence". Under those, across the width: "Make the four options equally long, and spread the right letters evenly."
- **Small print:** 600 questions for each request. Claude in three sizes, three pages. Our test, 24 December 2026, counted by a program. We did not check whether the questions are good.
- Headline, strips and both values belong in the upper square, in case a feed cuts the picture.
- **Alt text:** How often the longest of four answers was the right one, in 600 questions each. Plain request: 51.5%. With one more sentence in the request: 31.9%. Luck would give 25%.

### fig-sixty (wide, 16:9)

- **It must say:** somebody who has read nothing passes about half of the quizzes.
- **Headline:** Nothing read. Half marks or better in 32 of 60 quizzes
- **Line under it:** One dot is one quiz. The rule: always take the longest answer
- **Shape:** the ruler lies along the bottom, 0 to 10, labelled "right answers out of ten". Above it 60 round paper dots, as a hole punch makes them, stacked at whole marks. Dots at 5 and more are green (32), the others grey (28). A thin pencil line between 4 and 5.

| Mark | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Quizzes | 0 | 1 | 3 | 13 | 11 | 10 | 4 | 11 | 6 | 1 | 0 |

- **Print** the count above each stack, and over the two groups "Below half marks: 28" and "Half marks or better: 32".
- **Small print:** Where two answers were equally long, they shared the point, and the marks are rounded down here. On average the rule gets just over 5, blind guessing 2.5. Nobody sat these quizzes: a program applied the rule. Our test, 24 December 2026, Claude in three sizes.
- Do not draw the average as a mark on the ruler. The dots are rounded down, and their own average is 5.0.
- **Alt text:** Sixty quizzes, answered by always taking the longest answer. 28 quizzes end below half marks, 32 at five or more out of ten, 18 of them at seven or more. The best one is nine.

### fig-strips (wide, 16:9)

- **It must say:** the right answer is nearly as long as the three wrong ones together.
- **Headline:** The right answer is nearly as long as the other three together
- **The question, on top:** Why does slowly risen dough taste better?
- **Shape:** four strips of paper, one under the other, all starting at the same edge, in the order of the quiz. The type has one size, so the length of a strip is the length of its answer. The ruler lies under them. The last strip is green and has a tick.

| Strip | Words on it | Length, with spaces |
| --- | --- | --- |
| A | The yeast makes more gas | 24 |
| B | The gluten dissolves | 20 |
| C | The salt evaporates | 19 |
| D, right | Bacteria and enzymes have more time to make flavour compounds | 61 |

- **Print** the four lengths at the ends of the strips. The three wrong ones make 63.
- **Mind the width:** at 58 px on the 1920 canvas, answer D is about 1,730 px wide in IBM Plex Sans. That just fits on one line. A face that can be narrowed (Archivo) leaves room for the number. Never wrap D, and never set one strip smaller than the others.
- **Small print:** A real question, word for word, from Claude (Haiku), 24 December 2026. The numbers count letters and spaces. We picked a clear case. Over 600 questions, the longest answer was the right one in 51.5%.
- **Alt text:** One question, "Why does slowly risen dough taste better?", with its four answers as strips of paper. The three wrong ones are 24, 20 and 19 letters long, the right one 61: "Bacteria and enzymes have more time to make flavour compounds".

There is no picture for the three sizes of the model and the three pages, on purpose. Six more numbers would hide the one that counts.

## (b) Three covers, 3000 x 1200, no words, no digits

1. **cover-tassel (first choice).** A black mortarboard, seen from the front and a little from above. Its tassel is a yellow measuring tape, which hangs over the edge, reaches the ground and runs on across the picture, much too long. Marks on the tape, no digits. It says: passed, by length. (Solid, like a thing you could pick up.)
2. **cover-straws.** A glass with four drinking straws. Three end at the same height. The fourth stands far above them, and you know which one a hand would take. (A quick drawing with a pen.)
3. **cover-ruler.** Four blank strips of paper, all starting at the same edge. Three are short. The fourth runs on past the end of a wooden school ruler. (Cut paper. Closest to the pictures in the body, so use it if the set should look like one piece.)

## (c) What James must check or decide

1. **Read it and sign it.** `verified` is false.
2. **The title.** Taken alone, it can sound like a tip for a real exam. The text warns against that, at the end of the section about teachers. If it bothers you, "You can pass an AI quiz knowing nothing" says the same without giving advice. Two more are in the front matter.
3. **Counts that are ours, but not in `lab/quiz-maker/RESULTS.md`.** Claude found them afterwards in the same 120 quizzes. Confirm them or cut them. The script at the end prints every one.
   - 18 of the 60 plain quizzes give the rule seven points or more. The best gives nine.
   - One answer sticks out (at least half as long again as the next) in 142 of 600 questions. It is right in 119. With the longer request there is no such question.
   - Only 215 of the 600 plain questions differ in wording. Count each wording once, and the longest answer is right in 54% (54.49).
   - On bread, the largest size did worst: Opus 76.0%, Sonnet 60.5%, Haiku 57.5%. On the balance sheet and the seasons it was Haiku.
   - With the longer request, a new quiz took 12 to 28 seconds, and the middle one 15.
   - Luck alone gives half marks in 7.8% of quizzes: one in thirteen, or about 5 in 60.
4. **Two lines in our results file were wrong. Both are corrected since 24 December.** The first was a number. `RESULTS.md` says that the rule gets 5.2 out of ten on average. The exact figure is 5.149 (308.9 right in 60 quizzes), so with one decimal it is 5.1. The 5.2 came from rounding twice. The article says "just over five", which is true either way. The second is the reason. `RESULTS.md` says that the right answer "carries the 'if' and the 'because'" and that the wrong ones are "three words long". "If" stands in 2 of 600 right answers and in 14 of 1,800 wrong ones, "because" in 1 and 3. The wrong ones have 4.9 words on average, the right ones 6.6. So the article says "the truth mostly comes with details", and marks that as our reading. The film F6 tells the reason as a fact ("The right answer has to be true, and that takes more words"). The clip calls it our guess, and the source lists of both say "our own reading". The film should say so too.
5. **A study with fifteen AI models is in the article as S11**, under "Where we could be wrong". Published on 5 November 2026: [fifteen AI models, among them three from Claude's maker, wrote 12,000 medical questions](https://doi.org/10.3352/jeehp.2026.23.36). The first draft left it out. We put it in, because a reader should know that others saw this before us. Opened twice on 24 December 2026, by two readers, and the numbers are right: 10.9% after a plain request against 2.9% in old questions of the medical board. The article makes no claim about any other maker.
6. **In case somebody asks for people against AI.** With the yardstick of the Australian study (right, longest, and at least one and a half times the shortest) ours are 227 of 600 and theirs 12 of 263. With the yardstick of the study in point 5 (at least four words, and over a quarter longer than every wrong one) ours are 167 of 600. We do not print that comparison. Their subject was accounting, a third of their questions were sums, and their questions came from the publishers of textbooks.
7. **One wording of the open request.** "Ask me five questions about this page, one at a time. No options. Wait for my answer." was counted 40 times, with one page (the seasons). An earlier draft also had "Now ask me five open questions, one at a time. No options." We used that only once, in the real chat `lab/tutor-card/talk.json`, so it is out.
8. **How the sources were read.** All ten were opened on 24 December 2026. S6 and S7 only as summaries, and the source list says so. The count in S4 (48 of 113, 42%) is ours, from their open data. `sources.py` found all quotations, and after the last changes they were compared once more with the saved pages. It prints "LOOK" for S1, because the guide uses the words "no longer accurate" about old exam questions. Nothing was withdrawn. For S10, the site now shows some programs a test for robots. We did not try to get past it, and read the same open paper through the public service of Europe PMC. If `sources.py` calls S10 "almost empty", open the link by hand.
9. **What the learning studies (S6 to S9) do not show.** None of them had an AI in it. The Swahili study asked again and again on one day, and once more a week later. "Ask the same questions again in a week" is our advice from it, not its result. The article says both.
10. **"Half of them or more, and out it goes"** is our own line, and one clean quiz in thirteen falls under it by luck. The article says so. Whether the longer request makes the questions themselves better or worse, we did not check.
11. **Claude tested Claude,** and we ran it through a tool for programmers. A program counted the quizzes. The replies in the other two tests were marked by Claude (Opus), twice, without the name of the model. All of this is in the text. Try the two requests once in the app that you would recommend, and count one quiz by hand.
12. **The same bread question is in the film** (F6), and the clip about the longest answer may show it too. They are planned for the same week. If that is once too often, take this one for the strips. It is not in the film, and its right answer is longer than the other three together (47 against 33): "Which growing line deserves a second look?" Long-term loans (15). Fixed assets (12). Equity (6). Unpaid invoices, if they grow faster than sales (47). It is question 8 of the quiz that opens the article: balance sheet, Haiku, run 0. The section "A wrong answer only has to be wrong" would then need a new first half.
13. **A line from you would help, but nothing is missing without it.** One true sentence about a quiz that you passed and should not have, from something you learned in private. Nothing from work.
14. **Left out on purpose:** the card of three lines from `lab/tutor-card` (it has its own place in the film), the flash cards, and the count of the letters (B and C were right in 60% of the plain questions, and in 50% with the longer request). The second reader also took out three things:
    - **The word "and".** It stands in 137 of 600 right answers and in 135 of 1,800 wrong ones. But it was picked from about twenty words after the count, and it rests on 47 different answers, many of them the same few facts from our own pages.
    - **The eye that misses small gaps.** Somebody who does not see gaps under a tenth would get 51.2% with the plain request and 27.0% with the longer one, and would pass 32 and 1 of 60 quizzes. It is true, and one number too many.
    - **The plain request as something to copy.** It had a button, and it stood above the better one. The article now shows only the better one, and says that its first sentence is the plain one.

## (d) What goes stale, and where to look again

| What | Why it ages | Where to look |
| --- | --- | --- |
| Claude in three sizes, and all our numbers | They mean the Haiku, Sonnet and Opus of 24 December 2026. There are other sizes, so the text says "the largest of the three" | Move `lab/quiz-maker/runs.jsonl` aside, then `python3 lab/run.py quiz-maker` and `python3 lab/quiz-maker/count.py` |
| "A new one took less than half a minute" | Speed changes, and an app is not our tool. "About ten seconds" was wrong for the longer request | The field with the seconds in `runs.jsonl` |
| The post of the kind "news" | It says "January" | Change the first sentence |
| S1, the guide of the medical board | Edition of October 2024. Page numbers and address change with the next one | nbme.org, "Item-Writing Guide" |
| S10 and point 5 | More studies of this kind are coming out | Search for "longest option" and "item-writing flaws" |
| All links | Pages move | `python3 studio/tools/sources.py articles/take-the-longest-answer`, again on the day it goes out |

## The sums behind (c) 3, 4, 6 and 14

Run from the root of the repository. It takes a second and changes nothing. "plain" is the first request, "fair" the longer one.

```python
import importlib.util, json, re, statistics as st
from math import comb
spec = importlib.util.spec_from_file_location("count", "lab/quiz-maker/count.py"); count = importlib.util.module_from_spec(spec); spec.loader.exec_module(count)
runs = [json.loads(line) for line in open("lab/quiz-maker/runs.jsonl")]
size = lambda q: {k: len(v) for k, v in q["options"].items()}
def hit(q, blind=0):                      # blind=.1: an eye that misses gaps under a tenth, and guesses among what looks equally long
    L = size(q); top = [k for k in L if L[k] >= max(L.values()) * (1 - blind) - 1e-9]; return (q["right"] in top) / len(top)
for arm in ("plain", "fair"):
    quizzes = [count.read(r["text"]) for r in runs if r["arm"].endswith(": " + arm)]; qs = [q for z in quizzes for q in z]
    right = [q["options"][q["right"]] for q in qs]; wrong = [v for q in qs for k, v in q["options"].items() if k != q["right"]]
    marks = [sum(map(hit, z)) for z in quizzes]; eye = [sum(hit(q, .1) for q in z) for z in quizzes]
    once = {}; [once.setdefault(re.sub(r"[^a-z0-9 ]", "", q["q"].lower()), []).append(hit(q)) for q in qs]
    took = [r["seconds"] for r in runs if r["arm"].endswith(": " + arm)]
    print(f"\n{arm}: {len(quizzes)} quizzes, {len(qs)} questions,", len({re.sub(r'[^a-z0-9 ]', '', q['q'].lower()) for q in qs}), "different in wording")
    print("  the longest is right:", round(100 * st.mean(map(hit, qs)), 1), "% | average", round(st.mean(marks), 1), "| 5 or more:", sum(m >= 5 for m in marks), "| 7 or more:", sum(m >= 7 for m in marks), "| best:", max(marks))
    print("  each wording once:", round(100 * st.mean(map(st.mean, once.values())), 2), "% | seconds:", min(took), "to", max(took), "| middle", round(st.median(took), 1))
    print("  by page and size:", {f"{p}, {m}": round(100 * st.mean(hit(q) for r in runs if r["arm"] == f"{p}: {arm}" and r["model"] == m for q in count.read(r["text"])), 1) for p in ("bread", "balance sheet", "seasons") for m in ("haiku", "sonnet", "opus")})
    print("  whole marks:", {n: sum(int(m + 1e-9) == n for m in marks) for n in range(11)})
    out = [q for q in qs if sorted(size(q).values())[-1] >= 1.5 * sorted(size(q).values())[-2]]
    print("  one sticks out:", len(out), "| and is right:", sum(hit(q) == 1 for q in out))
    print("  the eye:", round(10 * st.mean(eye), 1), "% | 5 or more:", sum(m >= 5 for m in eye))
    print("  yardstick of S5:", sum(hit(q) == 1 and size(q)[q["right"]] >= 1.5 * min(size(q).values()) for q in qs),
          "| of the study in (c) 5:", sum(len(q["options"][q["right"]].split()) >= 4 and all(size(q)[q["right"]] > 1.25 * n for k, n in size(q).items() if k != q["right"]) for q in qs))
    for w in ("and", "if", "because"):
        n = lambda vs: sum(bool(re.search(rf"\b{w}\b", v, re.I)) for v in vs); print(f'  "{w}": {n(right)} of {len(right)} right answers, {n(wrong)} of {len(wrong)} wrong ones')
    print("  words in a right answer:", round(st.mean(len(v.split()) for v in right), 1), "| in a wrong one:", round(st.mean(len(v.split()) for v in wrong), 1))
print("\nblind guessing, 5 or more out of ten:", round(sum(comb(10, k) * .25 ** k * .75 ** (10 - k) for k in range(5, 11)), 3))
```
