---
name: make-film
description: Make one YouTube film in the studio, from a row of the slate to a finished video with sound, thumbnails and upload text. Use when asked for the next video, to continue, repair or re-render a film in episodes/, or when James has recorded his own voice for a film.
---

# Make one film

One finished film beats three half ones. Take the slug from the user, or the first
row of the film table in `docs/21-content-slate.md` that is not finished.

On a fresh machine: `bash studio/setup.sh` first (about two minutes; `check` only looks).

Read before the first edit: `docs/20-studio-v2.md` (engine, kit, looks), `docs/22-script-craft.md`
(how we write), and for money, crypto or law `docs/research-2026-12/15-policy-and-compliance.md`.
The model of a finished film is `episodes/fifty-coins/`.

## 1. The promise, before any scene

Write one sentence: what does the viewer know or have at the end? Then three titles and one
thumbnail idea. The rules per lane are in `docs/research-2026-12/05-creators-packaging.md`.
If you cannot draw the thumbnail as one object or one face with four words, the idea is not ready.

## 2. The evidence

- Every number, quotation, price and rule gets a line under `sources:` in the front matter, opened
  by you in this session. Prices and buttons of AI tools go stale in weeks: look again.
- Does the film say what an AI does? Then test it. `lab/README.md` has the house rules:
  plan first, sample data only, many runs, blind marking, losers left in.
  `python3 lab/run.py <test>` and `python3 lab/mark.py <test>`. The plan goes on record before the first run:
  `bash studio/tools/commit-plan.sh lab/<test> "Plan for <test>, before its runs"`.
- The workflow `studio-scripts` does steps 2 and 3 together: one lead per film plans, runs and reads the test, opens the
  published evidence, and writes the script last, from what came out.
- Nothing about James is invented: no stories, no clients, no credentials. What only he can say
  is a note line under the passage: `> james: [INSTRUCTOR-INPUT: ...]`. Never inside spoken text.

## 3. The script

`episodes/<slug>/script.md`, 1,500 to 2,100 words. Three things per scene: what is said, `> see:`
what is seen, `> source:` where it comes from. "Text appears" is not something seen.

```bash
python3 studio/tools/qc.py episodes/<slug>
```

A pass has one expected fail, `verified: false`, plus open slots that wait for James. Then have it
checked by people who did not write it: the workflow `studio-script-doctor` (a fact checker and a
cold reader work apart, an editor applies what holds up). Without that workflow do both reads
yourself, one after the other: first every claim at its source, then once through as a tired
stranger who may click away.

## 4. A draft voice

```bash
HF_HUB_OFFLINE=1 /home/user/.venvs/audio/bin/python studio/audio/voice.py episodes/<slug> --check
```

It prints the share of words that came out wrong, and passages that are too short or too long.
Repair stubborn words with `{shown|spoken}` or `studio/audio/lexicon.yaml`. Never delete
`build/voice/`: each passage is kept there.

## 5. The pictures

**The world first.** Before one scene is drawn, somebody builds the material the film is made of: its light, its people, its
lettering, how it counts and how it shows a real answer. That is `episodes/<slug>/world.js`, and its header is the manual for
everybody who draws after that. The workflow `studio-worlds` does it, one art director per film, and it can run while the script
is being written. Look at its sheet of style frames once, and write down what must change, before you go on. It is the cheapest
moment to say no. (For a small film, choose a look from the table in the guide that the last film did not use.)

Decide on one master picture that returns and grows, and carries a third to a half of the film.

The workflow `studio-film` does this step: a director draws the whole film, then a fresh
reviewer watches and repairs. Its arguments are explained at the top of
`.claude/workflows/studio-film.js`. By hand: write `scenes.js` act by act, never the whole film at once.

```bash
node studio/engine/lint.mjs episodes/<slug> --scene a,b      # 0 errors before you look, and no "a flash" among the warnings (a drawing that is seen for a frame or two at a cut)
node studio/engine/render.mjs episodes/<slug> --sheet --step 3 --scene a,b
node studio/tools/look.mjs episodes/<slug> --step 2.5      # the whole film, with the spoken words under every picture
node studio/tools/transcript.mjs episodes/<slug>           # build/transcript.md: all that is heard, read and drawn, for a fact check by fresh eyes
node studio/tools/twice.mjs episodes/<slug>                  # must report 0 different
```

The last scene is always `receipt`, the end card: thirteen silent seconds with the test on a till receipt and room for
YouTube's buttons (`docs/20-studio-v2.md`, "The last thirteen seconds"). Its numbers need `> source:` notes like all others.

Look at one contact sheet for every three scenes, write down everything that is weak, repair it
in one go. Do not look at frames one at a time.

## 6. Render

```bash
nohup python3 studio/tools/make.py episodes/<slug> > /tmp/<slug>.log 2>&1 &
node studio/tools/stills.mjs episodes/<slug> --scenes thumbs.js
python3 studio/tools/publish.py episodes/<slug>              # build/upload.md
python3 studio/tools/kit.py episodes/<slug>                  # one folder and one zip for the day of release, with what is still missing on its first page
python3 studio/tools/sources.py episodes/<slug> --save       # every source page opened again; once more on the day of release
```

Only one render at a time on 4 cores: about 10 frames a second for flat looks, 1 to 3 for real 3D.
A render that was cut off goes on where it stopped. After a small repair use `--redo a,b`.
Then look at one overview of the finished film, once.

## 7. When James has recorded

Put his files in `episodes/<slug>/recordings/` and run step 4 again. The studio finds every
passage, keeps the last good take, and re-times the film. It lists `NOT READ YET` and
`READ DIFFERENTLY`. Then step 6. Films about money, crypto or law go out in his voice only.

If he filmed himself, the voice comes out of the video in the same way, and `presenter(s, {…})` shows him in sync
(`docs/20-studio-v2.md`, "And be seen"). Give him the whole frame in the first minute, or a window beside the drawing,
never a small circle in a corner. Look at three frames of him: is his face in the crop, and is his mouth open on an open vowel?

## 8. Close it

- Update the row in `docs/21-content-slate.md` and what waits for James in the private HQ repository, `plans/2026-12-24-studio/decisions.md` (this repository is public: `docs/23-decisions-for-james.md`).
- Put the film into `studio/gallery/gallery.yaml` and run `python3 studio/tools/gallery.py`.
- Commit the script, scenes, data and thumbnails' source. Never `build/`. Land on `main` as CLAUDE.md says.
- Never upload, post or send anything. James does that, with the "AI use" box ticked.

Say honestly what you did not check: a film nobody has listened to on headphones is not finished.
