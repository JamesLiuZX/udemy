---
name: make-clip
description: Make a vertical clip (9:16, 30 to 50 seconds) in the studio, for YouTube Shorts and X (not for LinkedIn, where vertical video gets less reach than a picture), from one idea of a finished film, lecture, article or lab test. Use when asked for shorts, clips, teasers or vertical videos.
---

# Make one vertical clip

A clip is its own small film. It is never a film cropped to 9:16. The pattern is
`episodes/short-eight-mistakes/`: copy its shape, not its look.

On a fresh machine: `bash studio/setup.sh` first (about two minutes; `check` only looks).

## 1. One strange, true thing

- One idea, 75 to 130 words, 30 to 50 seconds. If it needs a "first, some background", it is not a clip.
- The strange thing stands in the first second, in the picture and in the words. No greeting, no logo.
- The last line loops into the first one, or names the film. "Part 1" and "follow for more" are out.
- Every number comes from a source or one of our tests, with its line under `sources:`.
- Money, crypto and law: James speaks them himself, with his interests on screen
  (`docs/research-2026-12/15-policy-and-compliance.md`). A computer voice is for drafts there.

## 2. The script

`episodes/short-<slug>/script.md`, four to seven scenes, `format: "9:16"` in the front matter.

```bash
python3 studio/tools/qc.py episodes/short-<slug>
HF_HUB_OFFLINE=1 /home/user/.venvs/audio/bin/python studio/audio/voice.py episodes/short-<slug> --check
```

Clips run at 180 to 195 words a minute. A passage under 100 characters sounds hollow with Kokoro:
join very short sentences to their neighbours.

## 3. The frame: 1080 by 1920

| Zone | What stands there |
| --- | --- |
| y 0 to 100 | nothing: the phone's own bar |
| y 112 to 172 | the plate that says what is shown ("Recreated for teaching", 34 px), and "Computer voice" for the first eight seconds |
| y 196 to 1340 | the picture |
| y 1392 to 1560 | captions, burnt in: `overlay: ep => captions(ep, { y: 1392, size: 84, max: 4 })` |
| below y 1560 | nothing that matters: the apps put their buttons there |

- Type at 80 px and up. Only a page that is shown as a page may be smaller, and then 32 px is the least.
- One thing in a shot. Two things stand one above the other, never side by side.
- A new picture every two to three seconds. The first frame is already full: no empty board, no build-up.
- `studio/kit/clip.js` has the helpers. `export default { ...lesson({ board, scenes }), ...CLIP }` sets the
  format, the captions and the place of "Computer voice". `plate()` is the label, `slip()` a sheet with
  large words, `come()` its arrival, `tiles()` a grid of small things that can change colour.
- Two patterns. Marker look: `episodes/short-sunday/scenes.js`. Two inks: `episodes/short-hundred/scenes.js`,
  which borrows people, machine and dial from its film (`import * as W from '../ai-interview/world.js'`).
  Marker, riso, ledger and miniature measure the stage themselves; swiss is still fixed to 16:9 in many places.
- Paper that carries a mark is not tilted, and the words in a `.win` stand in one inner `<div>`,
  or each bold word drops to its own line.
- A line that viewers should copy may be spoken word for word: name its scene in the front matter
  (`reads: [scene]`), and the gate leaves it alone. Put the same words, exactly as they were tested, under
  `copy: {title: ..., text: ...}`: the upload text then offers them to be pasted.

## 4. Check, render, hand over

```bash
node studio/engine/lint.mjs episodes/short-<slug>                       # 0 errors. It also sees what a caption covers
node studio/engine/render.mjs episodes/short-<slug> --sheet --step 1.4 --cols 11
python3 studio/tools/make.py episodes/short-<slug>
python3 studio/tools/kit.py episodes/short-<slug>                        # one folder and one zip for the day of release
```

Look at the sheet once, at the size of a phone. Can you follow it without sound? Does the last frame
lead back to the first?

Put the clip under `clips:` in `studio/gallery/gallery.yaml`, and one line in `docs/21-content-slate.md`: which film it
points to, and in which week. James posts it by hand. Nothing is posted by a session.
