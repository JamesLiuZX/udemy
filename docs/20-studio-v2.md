# Studio v2: how to make a video here

The studio turns a script and one JavaScript file into a finished video. The picture is a web page whose
every pixel is a function of time, so a frame can be rendered alone, in parallel and at any size. Motion is
timed to spoken words, so if the voice changes, the film re-times itself.

```
episodes/<slug>/
  script.md        narration, split into scenes
  scenes.js        the picture: one function per scene
  assets/          pictures for this episode only (with credits.json)
  build/           generated, never committed
```

## The loop

```bash
PY=/home/user/.venvs/audio/bin/python
HF_HUB_OFFLINE=1 $PY studio/audio/voice.py episodes/<slug> --check    # narration.wav, timing.json, captions.srt, word error rate
$PY studio/audio/voice.py episodes/<slug> --silent                    # or: estimated timing, no voice, while writing
node studio/engine/lint.mjs episodes/<slug>                           # find problems without looking (--scene id, --step 0.5)
node studio/engine/render.mjs episodes/<slug> --sheet --step 1.5      # one contact sheet: build/sheet.jpg (--scene a,b to limit)
node studio/engine/render.mjs episodes/<slug> --frames 4.2,18.0       # full-size stills
node studio/engine/render.mjs episodes/<slug> --events                # sound cues -> build/events.json
$PY studio/audio/mix.py episodes/<slug>                               # build/mix.wav, mastered to -14 LUFS (--lufs -16 for Udemy)
node studio/engine/render.mjs episodes/<slug>                         # build/<slug>.mp4 (--draft for a fast one, --scene id, --scale 2 for 4K)
```

```bash
node studio/tools/stills.mjs episodes/<slug> --scenes thumbs.js --sheet     # thumbnails, covers, figures: each scene in the file is one picture
node studio/tools/record.mjs episodes/<slug>/recordings/app.mjs             # real software as a set of sharp states (see the file header)
node studio/tools/shot.mjs https://... --find "exact words" --out ...       # a real page with the position of each quoted phrase
```

Fast camera moves and the `push` and `zoom` transitions get motion blur by themselves in a full render (not in drafts or stills).
For anything else that flies across the frame, ask for it: `s.blur('spoken phrase', 0.5)`.

Lint first, then one contact sheet, then fix. Do not look at frames one at a time. The machine has 4 cores
and is often shared: prefix heavy commands with `nice -n 5`, use `--workers 2`, render only the scenes you changed.

## script.md

```
---
title: "..."
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
---

## hook {lead: 0.5, tail: 0.6}
Open your trading app. [pause 0.3] Find a share you own.

It has {21,458|twenty one thousand, four hundred and fifty eight} names on it. [[reveal]] Yours is not one.
> A line like this is a note. It is never spoken.
```

- `## id {lead, tail, dur}` starts a scene. lead and tail are silence in seconds. `dur` makes a silent scene of that length.
- A blank line is a paragraph: about 0.5 s of silence and a fresh breath. `[pause 0.6]` and `[beat]` are explicit.
- `[[name]]` marks a moment for the picture: `s.at('#name')`.
- `{shown|spoken}` separates what captions show from what is said. Money, percentages, years, times and most acronyms are
  normalised for you; add stubborn words to `studio/audio/lexicon.yaml`.
- Write for the ear: short sentences, one idea each, plain words. British spelling. No em or en dashes.
- Pace is 155 to 165 words a minute.

## scenes.js

```js
import { text, speak, mark, source, icons } from 'kit';
export default {
  theme: 'swiss', transition: 'cut',
  transitions: { cede: 'push', paper: { type: 'wipe', dir: 'up' } },     // how each scene is entered
  scenes: {
    async hook(s) {
      s.css(`.big{left:120px;top:300px}`);                                // scoped to this scene
      const h = text(s, 'Who owns this?', { x: 120, y: 300, cls: 't-display' });
      speak(s, h, 'who owns');                                            // words land as they are said
      mark(s, h, 'owns', { kind: 'underline' });
      s.tl.to(h, { x: 200, duration: 0.8 }, s.at('this', { edge: 'end', offset: 0.3 }));
      s.sfx('thump', 'owns'); s.drift();
      s.music('curious', 0, { gain: -20 });
      source(s, 'Apple Form 10-K, 23 Oct 2026', '#reveal');
    },
  },
};
```

`s` gives you: `s.at(phrase | '#cue' | seconds, { n, edge, offset })`, `s.dur`, `s.words`, `s.tl` (a paused GSAP timeline; a string
position is a spoken phrase), `s.html(markup, parent)`, `s.css()`, `s.$()`, `s.$$()`, `s.img(src)`, `s.load(promise)`, `s.after(fn)`,
`s.onFrame(fn(t))`, `s.value(v)`, `s.camTo({x,y,zoom,rot}, at, dur)`, `s.camSet()`, `s.drift()`, `s.rand()`, `s.sfx()`, `s.music()`,
`s.musicStop()`, `s.musicGain()`, `s.musicStems()`. Layers: `s.back` (behind the camera), `s.world` (moves with the camera),
`s.hud` (fixed). World is 1920 by 1080; `(960, 540)` is the centre. Eases: `out` (entrances), `std`, `inout` (camera), `in` (exits),
`snap` (small overshoot), `drop` (bounce), `shake`.

**The one hard rule: a frame depends only on time.** No `setTimeout`, no CSS animation or transition, no `Date`, no video element,
no counters that add up between frames. Anything per-frame goes in `s.onFrame(t => ...)` and is computed from `t`. `Math.random`
is seeded while the scene is built; do not call it inside `onFrame` (use `noise(a, b)` or `wobble(t, seed)` from the kit).

Transitions: `cut` (default), `fade`, `dip`, `push`, `zoom` ({x, y}), `wipe`, `iris`, `blocks`, `tear`. A cut is right most of the time.

## The kit (studio/kit, import from 'kit')

| Need | Use |
| --- | --- |
| Put text on screen, bring it in, take it out | `text`, `reveal(s, el, at, {mode: rise, words, chars, pop, slide, wipe, blur, stretch, fade})`, `hide` |
| Words land as spoken | `speak(s, el, 'from phrase', {mode: rise, pop, ink, type})` |
| Numbers | `counter`, `odometer`, `swap` (replace a word), `fmt.usd() .pct() .short` |
| Pen marks | `mark(s, el, at, {kind: highlight, underline, double, circle, box, strike, bracket, tick, cross})`, `arrow`, `callout`, `stroke` |
| Charts from data | `lineChart` (`draw`, `drawTo`, `domain`, `focus`, `point`, `band`, `ref`), `barChart` (`grow`, `focus`, `scale`, `order`, `value`), `units`, `splitBar`, `timeline` |
| Diagrams | `flow({nodes, links})` with `node`, `link`, `send`, `tone`, `dim` |
| Simulated software | `chat` (`type`, `user`, `think`, `tool`, `ask`, `say`, `card`), `terminal`, `code`, `sheet`, `table`, `inbox`, `calendar`, `phone`, `win`, `toast`, `typeInto` |
| Pointer and camera | `cursor` (`to`, `click`, `press`), `focus(s, el, at, {zoom})`, `wide`, `spotlight` |
| Real software | `tools/record.mjs` drives the real app and saves each state; `recording(s, path)` plays the states on the spoken words: `play('step', at)`, `zoom('step', at)`, `wide(at)` |
| Pictures | `picture`, `sprite` (Blender objects in assets/sprites), `flipbook`, `parallax`, `evidence` (a real page photographed with tools/shot.mjs), `doc` (quoted text set as a page) |
| Vertical clips | `overlay: ep => captions(ep, { y: 1330 })` burns in captions word by word |
| Icons | `await icons(s, ['bank'])` then `icon('bank', 64)` (Phosphor, MIT) |
| Credit a fact | `source(s, 'who, date', at)`; label re-created screens with `sim(s)` |
| Geometry | `box(s, el)`, `phrase(s, el, 'words')`, `ink(s)`, `place`, `wobble`, `noise`, `lerp`, `clamp` |

Read the file for exact options; each is short and commented. `d3`, `three`, `gsap`, `rough`, `topojson`, `freehand` are importable by name.
If the kit lacks something, build it inside the episode first. Move it to the kit only when a second scene needs it.

## What good looks like

1. **One idea per shot, and a new picture every 2 to 5 seconds.** A shot may hold longer only while something in it keeps developing.
2. **Show the thing being talked about.** The register, the app, the invoice, the chart. Text on an empty background is the last resort,
   and never two such shots in a row.
3. **The picture lands on the word.** Use `s.at('phrase')` for every entrance. Nothing arrives early and gives the line away.
4. **The voice explains, the screen proves.** Never put the narration on screen as sentences. Three to six words, a number, a label.
5. **Carry something across the cut.** An object, a colour, a position or a direction of movement links one shot to the next.
6. **Big.** Nothing a viewer must read is under 30 px. The subject takes most of the frame. Watch it at phone size.
7. **Motion has weight.** Fast start, long settle; exits quicker than entrances; two or three things overlap by 60 to 120 ms; no bounce on
   serious subjects; a slow camera drift so nothing is dead still.
8. **Sound every action that matters, quietly.** One whoosh for a big move, ticks for counts, a thump on the number of the film.
   Silence before the most important line: `s.musicStop()` or drop the drums.
9. **Every number and quote carries a source on screen**, and comes from the verified research files. Made-up data in a demonstration says so.
10. **Colour means something.** One accent for the thing that matters now. The same entity keeps its colour for the whole film.
