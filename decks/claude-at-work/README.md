# The workshop: one line that fixes the answer

`one-line-workshop.pptx` is 20 slides for 55 minutes. The room works three times, ten minutes each. It uses the practice files, the card and the tests of the course "Claude at Work".

**Nobody has taught it yet, and nobody has signed it off (`verified: false`).** "What can go wrong" in the notes is what we expect, not what we have seen. Correct it after your first room.

## Teach from it

| Slides | Minutes | What happens |
| --- | --- | --- |
| 1 to 4 | 5.5 | A real answer that says too much. One line stops it |
| 5, 6 | 12 | **Exercise 1**, the meeting notes. Then what the line costs |
| 7 | 1.5 | Five plain words beat our long request |
| 8 to 11 | 13 | **Exercise 2**, the inbox. Then the word "today" goes home to Sunday |
| 12 | 2 | We had made the same mistake |
| 13, 14 | 3.5 | Six lines of advice, three, and the card. Phones out for slide 14 |
| 15 to 18 | 14 | **Exercise 3**, the report with eight mistakes. Then what the papers change |
| 19, 20 | 3.5 | Three questions before you send. One job for tomorrow |

- Have slide 1 up while people come in. Say nothing about yourself until slide 3.
- Every slide has notes: the minutes and the running clock, what to say, what to ask, what can go wrong, answers, where the numbers come from. Use Presenter View, or print the notes pages: each one fits on a page.
- Let the room find it first. After exercises 2 and 3, our own result is on the next slide.
- Slides 4, 10, 11 and 17 move (Morph, in PowerPoint 2019 or later and in Microsoft 365). The sentence that leads into the click stands in the notes of the slide before. Click, let it finish, then speak. Elsewhere they fade, and still make sense.
- One line in the notes of slide 2 waits for you: `[INSTRUCTOR-INPUT]`. Fill it with something true, or delete it.

**Shorter.** 45 minutes: leave out slides 13 and 18, and give eight minutes to each exercise. 25 minutes: slides 1 to 6, 14, 19 and 20.

## Bring

- For everybody: `courses/claude-at-work/artifacts/tolliver-tents.zip` (the papers) and `workshop-requests.txt` from this folder (the words to copy). Afterwards, `workshop-answers.txt`.
- On paper, from `courses/claude-at-work/artifacts/`: `the-brief.pdf` (the card), `ninety-second-check.pdf`, `what-never-to-paste.pdf`.
- One account for every two people. Ask first which tool your company allows. Only the practice files go in.
- A board and a marker: you write down how many had the note, and how many mistakes they found.
- The day before, do all three exercises yourself. Models change, and then the answers do too.

## Rebuild

```bash
cd studio && npm ci && cd ..                                          # once
node decks/claude-at-work/build.mjs                                   # the deck and the two text files. Draws missing pictures
node decks/claude-at-work/build.mjs --pictures --only card,lens       # draws some pictures again
node decks/claude-at-work/build.mjs --numbers                         # every number and the lab file it comes from
python3 studio/decks/lint.py decks/claude-at-work/one-line-workshop.pptx
```

Change words in `build.mjs`, drawings in `pictures.js`. Text, charts and tables are native, so you can also edit the file in PowerPoint, but the next build writes over it. Pictures land in `build/`, which stays out of git. The tool behind it is `studio/decks/kit.mjs`, theme `marker`.

The numbers come from `lab/office`, `lab/today`, `lab/one-line` and `lab/planted-errors` (23 December 2026), and are read while the deck is built. If one has moved, the build stops and says which. They are small tests, on invented papers, on one day. Say so when somebody asks, and don't say "always".
