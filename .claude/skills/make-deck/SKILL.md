---
name: make-deck
description: Build a PowerPoint workshop or lecture deck with native charts, editable text, drawn pictures, Morph moves and timed speaker notes, from a script in decks/. Use for "make slides", "a workshop deck", "a PPT version of this lecture or film", or to change an existing deck in decks/.
---

# Make one deck

A deck here is for a room, not for reading at home. The person speaks, the slide shows. The pattern is
`decks/claude-at-work/`: 20 slides, 55 minutes, three exercises.

## 1. What will the room do?

Write the running order first: minutes, what happens, what people do with their hands. At least a third of
the time belongs to the room. Then one message for each slide, as a sentence that could be wrong.

## 2. Build it by script

`decks/<name>/build.mjs` uses `studio/decks/kit.mjs`; the drawings come from `pictures.js` in the marker look and are
cut out by `studio/decks/cutout.py`.

```bash
bash studio/setup.sh pictures                                 # once on a fresh machine
node decks/<name>/build.mjs
python3 studio/decks/lint.py decks/<name>/<file>.pptx         # text that does not fit, small type, missing notes
```

- Charts are native, with data that can be edited. Text is text. Only drawings are pictures.
- One size of type for one job on all slides. Titles state the finding.
- Morph moves an object from one slide to the next when both carry the same name. Use it two or three
  times, where the movement explains something. Elsewhere it fades, and the slide still makes sense.
- Notes on every slide: minutes and running clock, what to say, what to ask, what can go wrong, where the
  numbers come from. The notes must fit on one printed page.
- Numbers come from `lab/` or a source, with date. Made-up companies are called made-up on the slide.
- Not wanted: cream paper with a serif, a bar of colour at the edge, lines under titles, three equal boxes in a row.

## 3. Check it

Turn it into pictures once and look at every slide:

```bash
soffice --headless --convert-to pdf --outdir /tmp/deck decks/<name>/<file>.pptx && pdftoppm -jpeg -r 60 /tmp/deck/<file>.pdf /tmp/deck/s
```

LibreOffice does not show Morph. Say so, and name the slides that somebody has to click through in real PowerPoint.

## 4. Hand it over

A `README.md` beside the deck: how to teach from it, a shorter version, what to bring, what to rebuild.
Commit the script, the pictures' source, the texts and the finished `.pptx`. `verified` stays with James:
nobody has taught it until he has.
