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

## On a fresh machine

```bash
bash studio/setup.sh          # installs what is missing: programs, browser packages, the voice. Then it makes a film of fifteen seconds as a proof
bash studio/setup.sh check    # only says what is there
```

A cloud session starts on an empty machine, so run this first when you want to draw or speak. Tested on 24 December 2026 with a clean copy of this repository and a new voice
environment: 80 seconds, plus the time to fetch the two models (about 800 MB) if they aren't there yet. In that clean copy every film and lecture opened with all its pictures: the
repository holds everything except the finished videos. Only the two trailers need the finished films first. For articles, slides and the gates, `bash studio/setup.sh pictures` is enough.
If James wants every new session to start ready, the way is a cloud environment of its own with this script as its setup script. Propose it, and let him decide.

## Ask for it in one line

The way of working is written down as skills. Type the name, or just say what you want:

| Say | What happens |
| --- | --- |
| `/make-film` | one YouTube film, from a row of the slate to the finished video |
| `/make-lecture` | one or more lectures of a studio course |
| `/make-clip` | one vertical clip, 30 to 50 seconds |
| `/make-article` | one long X article with figures, covers and a LinkedIn version |
| `/make-deck` | a PowerPoint workshop with notes |

Behind them stand six workflows in `.claude/workflows/`, for work that is too big for one pair of eyes. In the order in which a film needs them:
`studio-scripts` (one lead per film runs a test of our own and writes the script from what came out), `studio-worlds` (one art director per film builds the
material, the people, the lettering and the master picture before anything is drawn), `studio-script-doctor` (a fact checker and a cold reader work apart,
an editor applies what holds up) and `studio-film` (a director, then a reviewer). Beside them `studio-lectures` (several directors in lanes) and
`studio-articles` (write, check, draw, look). They use many tokens. Say "use a workflow" when you want them.

## The loop

```bash
PY=/home/user/.venvs/audio/bin/python                                 # studio/setup.sh makes it
HF_HUB_OFFLINE=1 $PY studio/audio/voice.py episodes/<slug> --check    # narration.wav, timing.json, captions.srt, word error rate
$PY studio/audio/voice.py episodes/<slug> --silent                    # or: estimated timing, no voice, while writing
node studio/engine/lint.mjs episodes/<slug>                           # find problems without looking (--scene id, --step 0.5)
node studio/engine/render.mjs episodes/<slug> --sheet --step 1.5      # one contact sheet: build/sheet.jpg (--scene a,b to limit)
node studio/tools/look.mjs episodes/<slug> --step 2.5                  # the same with the spoken words under every picture: build/look-01.jpg and so on
node studio/tools/transcript.mjs episodes/<slug>                       # all that a viewer hears, reads and could count, as text: build/transcript.md. For a fact check by fresh eyes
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

One command does all of it and only repeats what changed: `python3 studio/tools/make.py episodes/<slug>` (or `--course courses/<slug> --only 1.2,1.3`,
with `--draft`, `--until voice|lint|mix|render`). The script gate is `python3 studio/tools/qc.py <folder>`: spelling, dashes, reading speed, open slots,
sources, the sign-off. `python3 studio/tools/publish.py episodes/<slug>` writes `build/upload.md`: title options, description, chapters, sources and a list of
what is still missing. `python3 studio/tools/article.py articles/<slug> --check` is the gate for articles, `--pictures` draws their figures and covers.
`python3 studio/tools/kit.py <folder> [more]` (or `--all`) puts everything for the day of release into one numbered folder and one zip under `build/kits/`: the video, the captions,
the thumbnails, the texts to paste and a first page for the browser, with copy buttons and everything that is still missing. `--all --list` prints only that. Dates and clearances stand in `studio/release.yaml`.

Fast camera moves and the `push` and `zoom` transitions get motion blur by themselves in a full render (not in drafts or stills).
For anything else that flies across the frame, ask for it: `s.blur('spoken phrase', 0.5)`.

Lint first, then one contact sheet, then fix. Do not look at frames one at a time. The machine has 4 cores
and is often shared: prefix heavy commands with `nice -n 5`, use `--workers 2`, render only the scenes you changed.

## Read it yourself

Your own voice beats any synthetic one, and Udemy's reviewers and YouTube's rules both prefer it. You need a quiet room, a phone or a USB
microphone, and no editing at all:

1. Open "Read every word" under the piece on the review page or in the classroom, and press **Read it aloud**: one passage at a time in large type, with the waits and the odd pronunciations
   (`studio/gallery/aloud.html`; space or a tap goes on). Fluffed a line? Pause, say it again, go on. Skip what you like and record it later.
2. Put the files in `episodes/<slug>/recordings/` (any names; wav, m4a, mp3, or a video: mp4, mov) and run the usual command:
   `$PY studio/audio/voice.py episodes/<slug> --check`. Or name them: `--recorded take1.m4a take2.m4a`.

The studio listens to the whole recording, finds every passage of the script, keeps the last good take of each, evens out the levels and re-times
the film to you. Passages you have not read yet are spoken by the synthetic voice as a stand-in, so the film can be watched at any moment.
It prints `NOT READ YET` and `READ DIFFERENTLY` with the words. (Tested in December 2026 with a deliberately messy take: false starts, an apology in the middle, one passage read twice,
one forgotten, some hiss. 78 seconds went in, a clean 50 came out, and only the forgotten sentence was spoken by the stand-in. The reader in that test was a synthetic voice, not a person.) `qc.py --release` refuses a film that still has stand-ins.

### And be seen, if you like

Film yourself while you read, instead of only recording the sound. Nothing else changes: the same folder, the same command, one take with all its mistakes.
The studio remembers which seconds of the video each passage came from, and a scene can show you in sync with your own words:

```js
const me = await presenter(s, { x: 1130, y: 90, w: 700, h: 875, pos: [0.5, 0.35] });   // null while there is no video: draw what the film shows without you
```

- The picture is cut where the voice is cut, a moment earlier. In a pause it runs on for as long as you stayed silent. `me.el` can be moved, turned and scaled like any other element.
- A phone on a shelf at eye height, turned sideways for a full picture and upright for a window beside the drawing. A window in front of you, not behind you. Look into the lens. The same clothes and the same place if you add a line later.
- `pos` says where your face is in the picture (0 to 1), `zoom` comes closer, `mirror` turns the picture round. Bright phone colours (HDR) and uneven frame rates are straightened out by `studio/tools/footage.py`, which `make.py` runs by itself.
- Where a scene only calls `presenter()` for its first sentences, cut to the drawing on a word, as between any two shots.
- Only some scenes in your voice? `me: [camera]` in the front matter names them. The computer voice reads the others, and the label on the screen and the upload text say so.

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
- Every source in the front matter has a `url`. If the piece leans on words that it does not quote (a figure, the original of a translation), add them: `lines: ["exact words"]`.
  `studio/tools/sources.py` opens the page again and looks for them, before the piece goes out.
- `{shown|spoken}` separates what captions show from what is said. Money, percentages, years, times and most acronyms are
  normalised for you; add stubborn words to `studio/audio/lexicon.yaml`.
- A paragraph that starts with `@sam:` is spoken by another voice, named in the front matter: `voices: { sam: { name: am_michael } }`. Use it for
  quotes that must sound like somebody else. Two voices are plenty.
- Write for the ear: short sentences, one idea each, plain words. British spelling. No em or en dashes.
- Pace: 175 to 190 words a minute while talking in a film, 160 to 175 in a lesson, with planned silences on top. The voice at
  `speed: 1.0` already does this; slow a sum or a definition with short sentences and `[pause]`, not with `speed`.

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
      s.music('curious', 0);                                              // sits about 20 dB under the voice by itself
      source(s, 'Apple Form 10-K, 23 Oct 2026', '#reveal');
    },
  },
};
```

`s` gives you: `s.at(phrase | '#cue' | seconds, { n, edge, offset })` (0.1 s before the word, right for almost everything),
`s.arrive(phrase)` (0.27 s early, for a new set, a map, a page), `s.on(phrase)` (exactly on the word, for punchlines and prices), `s.dur`, `s.words`, `s.tl` (a paused GSAP timeline; a string
position is a spoken phrase), `s.html(markup, parent)`, `s.css()`, `s.$()`, `s.$$()`, `s.img(src)`, `s.load(promise)`, `s.after(fn)`,
`s.onFrame(fn(t))`, `s.value(v)`, `s.camTo({x,y,zoom,rot}, at, dur)`, `s.camSet()`, `s.drift()`, `s.rand()`, `s.sfx()`, `s.music()`,
`s.musicStop()`, `s.musicGain()`, `s.musicStems()`. Layers: `s.back` (behind the camera), `s.world` (moves with the camera),
`s.hud` (fixed). World is 1920 by 1080; `(960, 540)` is the centre. Eases by meaning: `enter` (0.3 to 0.5 s), `move` (0.5 to 0.8),
`exit` (0.2 to 0.3), `camera` (1.0 to 1.5), `none` for anything that is data (a line drawing, a counter, a clock), `snap` only for a
physical thing that lands (coin, ticket, stamp). Also `out`, `std`, `in`, `inout`.

**The one hard rule: a frame depends only on time.** No `setTimeout`, no CSS animation or transition, no `Date`, no video element,
no counters that add up between frames. Anything per-frame goes in `s.onFrame(t => ...)` and is computed from `t`. `Math.random`
is seeded while the scene is built; do not call it inside `onFrame` (use `noise(a, b)` or `wobble(t, seed)` from the kit).

**A trap in GSAP:** it rounds every length to whole numbers (`left`, `width`, `strokeDashoffset`). A line with `pathLength: 1` whose
dash offset runs from 1 to 0 therefore isn't drawn, it jumps in halfway. Write `autoRound: false` into such a tween.
- **A `//` in the middle of a long line switches off everything behind it.** That is how every pencil mark of film six went silent for forty minutes, and lint said nothing, because a missing sound
  is no error. In a dense one-line function a comment gets a line of its own. After a repair in a shared file, compare the number of sounds that lint counts before and after.
- **GSAP does nothing at 0 while it stands at 0.** `s.tl.set(el, { autoAlpha: 0 }, 0)` had no effect in the very first frame of a scene, so whatever was to be hidden stood there for a thirtieth of a
  second: the whole till receipt at the start of every end card, three pictures on top of each other in the trailers. The engine now asks for a millionth of a second instead. A look with an `apply()` of its
  own has to do the same: `s.tl.time(t || 1e-6, false)`.
- **A cut and a change never share a moment.** All pictures of a drawn lesson hang side by side on one board. A neighbour's arm that sets off 0.06 s before the camera leaves stands in the
  picture for two frames; a pose that changes with the first word stands there for one frame in its old state, because the cut comes 0.1 s before the word. Nobody sees that on a contact sheet,
  and everybody feels it. On 24 December there were 19 of them in 14 lectures. So: whatever belongs to the next picture comes with the cut or after it (use the camera's own time), and
  whatever changes across a cut changes 0.12 s before it. Lint names every such flash with its line of code; `.quick()` on the group tells it that a glimpse is meant.

Transitions: `cut` (default), `fade`, `dip`, `push`, `zoom` ({x, y}), `wipe`, `iris`, `blocks`, `tear`. A cut is right most of the time.

## The kit (studio/kit, import from 'kit')

| Need | Use |
| --- | --- |
| Put text on screen, bring it in, take it out | `text`, `reveal(s, el, at, {mode: rise, words, chars, pop, slide, wipe, blur, stretch, fade})`, `hide` |
| Words land as spoken | `speak(s, el, 'from phrase', {mode: rise, pop, ink, type})` |
| A text that edits itself | `editText(s, before, after, at, {x, y, w, cls})`: weak words are struck out, kept words travel, new ones arrive |
| Numbers | `counter`, `odometer`, `swap` (replace a word), `fmt.usd() .pct() .short` |
| Pen marks | `mark(s, el, at, {kind: highlight, underline, double, circle, box, strike, bracket, tick, cross})`, `arrow`, `callout`, `stroke`. A highlight lies on a sheet of its own that darkens the paper and leaves the words readable |
| Charts from data | `lineChart` (`draw`, `drawTo`, `domain`, `focus`, `point`, `band`, `ref`), `barChart` (`grow`, `focus`, `scale`, `order`, `value`), `units`, `splitBar`, `timeline` |
| Diagrams | `flow({nodes, links})` with `node`, `link`, `send`, `tone`, `dim` |
| Simulated software | `chat` (`type`, `user`, `think`, `tool`, `ask`, `say`, `card`), `terminal`, `code`, `sheet`, `table`, `inbox`, `calendar`, `phone`, `win`, `toast`, `typeInto` |
| Pointer and camera | `cursor` (`to`, `click`, `press`; it fades after two idle seconds), `focus(s, el, at, {zoom})`, `wide`, `spotlight` |
| Honest software on screen | `screens.label(s, 'real' or 'answer' or 'teaching' or 'money' or 'count', 'what, version, date')` on every scene with a screen (`count`: bars and tallies that show our own results), `screens.step`, `screens.keys`, `screens.wait` (the real seconds), `screens.cam` (never leaves the window), `screens.lift` (an enlarged copy floats forward), `screens.terminal` |
| Whole work tools | `teamChat`, `docEditor`, `meeting`, `agentRun`, `agentCard`, `agentBoard`, `broker`, `browser`, `files`, `dashboard` (`kit/apps.js`): they find words, check their own sums and move the hand by themselves |
| Numbers that must be felt | `sum` (a worked sum, line by line), `scorecard`, `gauge`, `trueScale`, `moneyFlow`, `multiples`, `dots` (`kit/numbers.js`) |
| Explaining | `rules`, `beforeAfter`, `panel`, `cutaway`, `slot`, `layers` (`kit/explain.js`), `chain` (`kit/explain-chain.js`), `figure`, `cast` (`kit/explain-cast.js`) |
| Places and papers | `desk`, `headlines` (needs a real address for each), `map`, `calendarPages`, `timelineWall`, `queue`, `quoteCard` (`kit/places.js`) |
| Real software | `tools/record.mjs` drives the real app and saves each state; `tools/hand.mjs` makes the same thing from screenshots that a person took (the only way for Claude, ChatGPT, Excel and brokers); `tools/terminal.py` and `tools/snap.mjs` record a real terminal; `recording(s, path)` plays the states on the spoken words: `play('step', at)`, `zoom('step', at)`, `wide(at)` |
| Filmed pictures | A line in `footage.yaml` (`coin: { src: ../fifty-coins/build/fifty-coins.mp4, from: 0, to: 6 }`), then `footage(s, 'coin', { x, y, w, h, at, from, speed, loop, pos, zoom })`: every frame of the film gets its own frame of the clip. For parts of finished films, screen recordings and anything filmed. `presenter(s, {…})` shows the person who reads (see "And be seen") |
| Pictures | `picture`, `sprite` (Blender objects in assets/sprites), `flipbook`, `parallax`, `evidence` (a real page photographed with tools/shot.mjs), `doc` (quoted text set as a page) |
| Vertical clips | `overlay: ep => captions(ep, { y: 1330 })` burns in captions word by word |
| Icons | `await icons(s, ['bank'])` then `icon('bank', 64)` (Phosphor, MIT) |
| Credit a fact | `source(s, 'who, date', at)` |
| End a film | `endCard(s, {...})` from `kit/receipt.js`: see "The last thirteen seconds" |
| Geometry | `box(s, el)`, `phrase(s, el, 'words')`, `ink(s)`, `place`, `wobble`, `noise`, `lerp`, `clamp` |

Read the file for exact options; each is short and commented. `d3`, `three`, `gsap`, `rough`, `topojson`, `freehand` are importable by name.
If the kit lacks something, build it inside the episode first. Move it to the kit only when a second scene needs it.

## Eight looks, and what each is for

| Look | Import | Ground | Use it for | A finished example |
| --- | --- | --- | --- | --- |
| **clay** | `film` from `kit/film.js` | strong flat colours | things you could hold: coins, jars, people, machines in real 3D | `episodes/fifty-coins/scenes.js` |
| **marker** | `film` from `kit/looks/marker.js`, drawings in `marker-art.js` and `marker-office.js` (the people of Tolliver Tents) | whiteboard | explaining step by step; the whole course "Claude at Work" | `episodes/looks/marker.js` |
| **swiss** | `kit/looks/swiss.js` | one colour field, huge type | numbers, rules, comparisons | `episodes/looks/swiss.js` |
| **ledger** | `kit/looks/ledger.js`, `ledger-art.js` | an investigator's desk, paper, stamps, string | documents, court cases, history | `episodes/looks/ledger.js` |
| **riso** | `film` from `kit/looks/riso.js`, drawings in `riso-art.js` | white paper, two printed inks | people, voices, scores; faster and rougher than swiss | `episodes/ai-interview/` |
| **page** | `kit/looks/page.js`, theme `page` | white paper, printed ink | an old course lecture made again, in that course's own look; a chart to hang on the wall (`articles/ten-sentences`) | `episodes/agent-maths/scenes.js` |
| **kitchen** | `kitchen`, `shot` and the rest from `episodes/learn-with-ai/world.js`, theme `kitchen` | a blue and white checked tablecloth from above and from the side | learning, habits, anything you can show with things from a cupboard | `episodes/learn-with-ai/` |
| **miniature** | `kit/looks/miniature.js` with `assets/sprites` | coloured table, long lens | short openers, covers, thumbnails | `episodes/looks/miniature.js` |

**How the kitchen was built, because the next world can be built the same way.** The things were modelled in Blender and photographed once, from above and from the side, with their shadows
(`studio/blender/table.py`; one thing = one function in `studio/blender/objects/kitchen_*.py`). The cloth and the wall were woven by a program (`studio/blender/cloth.py`). In the browser they are flat pictures that move
like stop motion: the clock of the things ticks twelve times a second, only the camera glides. That costs almost nothing to render, because most frames equal the one before, and it looks like a real table.
To run Blender's Python: `pip install bpy` in a virtual environment of its own (about 1 GB on disk), then `python -W ignore studio/blender/table.py --draft --sheet`.

### Six worlds, each made for one film

The films of season one don't use a look from the table. Each has a world of its own, built by an art director before the script was drawn (`studio-worlds`). The manual is the head of
`world.js`, the proof is its bench: `node studio/tools/stills.mjs episodes/<slug> --scenes bench.js --sheet`. What was baked by a program lies in `assets/`, the program in `bake/`.

| World | Where | What it is | The rule that carries the meaning |
| --- | --- | --- | --- |
| **the form** | `episodes/tell-your-boss/`, theme `form` | one endless office form, green print on thin white paper with a yellow and a pink copy under it; the camera is a lens on the paper | what somebody writes goes through to the copies, and somebody else gets those |
| **the album** | `episodes/write-like-you/`, theme `album` | an old photograph album with corners, tissue, pressed plants, a wagon and a straw hat | ink is hers, type is the machine's |
| **the paper house** | `episodes/office-keys/`, theme `paperhouse` | a vet's practice on a quay at night, a toy theatre of cut paper, photographed in Blender once by the moon and once by its lamps | a lit room is a place where somebody has looked |
| **the quilt** | `episodes/your-week/`, theme `quilt` | a blanket sewn from working clothes, every thing a relief under one low lamp, from a single stitch to 271 patches | the colour of the thread says who does the task |
| **the field guide** | `episodes/check-it/`, theme `plate` | copper engravings on cool white plate paper, coloured by hand; insects are mistakes, nets are checks | print is black, and only looking puts colour on it |
| **one piece of wire** | `episodes/whole-map/wire.js` | the bus ride of the free course, bent from a single wire before a white wall | the line never breaks, and its shadow tells the time |

They are not for a second film. What can be borrowed is the way they were made: decide on one material, let one lamp light everything, give every colour one meaning, and build the picture
that carries the film first.

One film, one look. Read the header of the look's file and its example before you write a line. The older `base` theme is for benches only.

**What looks machine-made changes every few months.** In December 2026 the newest sign is a whole screen flooded with flat yellow, pink or sky blue under a heavy headline. (Before that: cream with a
large serif, near-black with one neon colour, three cards in a row.) LinkedIn has a button for it, and flagged posts lose about 40% of their views. So a flooded ground in swiss, clay or riso has to be a
thing in the film (a room, a table, a sheet of coloured paper), it never carries a cover alone, and two pieces in a row never share it.

**Real 3D** (`kit/stage3d.js`, through `kit/film.js`): `st.add('coin' or 'person' or 'jar' or ..., {pos, size, color})`, `st.instances` for crowds,
`st.camera.shot('hero' or 'wide' or 'close' or ..., at, {dur})` (a `dur` of 0 is a cut), `st.label`, `st.measure`, `st.focus`, `st.mount` for a page on a phone.
A frame costs about 0.6 s here, so 3D belongs to films, not to sixty lectures. Its lights always add up to the colour of the page: a dark room has to be painted dark.

## Lectures (`kit/lesson.js`)

A lecture is one long whiteboard with windows and paper on it, one camera and one pen. `board` is drawn once; each scene gets a desk `L`:

```js
import { lesson, md } from 'kit/lesson.js'; import * as A from 'kit/looks/marker-art.js'; import * as O from 'kit/looks/marker-office.js';
export default lesson({ board: (b, T, ep) => { ... }, scenes: {
  paste: (s, L) => {
    const f = L.file({ x: 44, y: 84, w: 896, h: 912, title: 'notes.txt', text }), c = L.chat({ x: 980, y: 84, w: 896, h: 912 });
    L.label('teaching'); L.step(1, 3, 'Paste');
    L.to([f.el, 'Harlow deposit'], 'the deposit', { zoom: 2 }); L.under([f.el, 'before we load'], 'before you load', { c: 'red' });
  } } });
```

Marks: `ring, under, hl, strike, frame, tick, cross, brace, num, note, link, arrow, draw`. Camera: `start, cut, fly, to, wide` (prefer `cut` over a long flight: a flight makes the text tiny on the way). Windows: `file, page, chat, win, cursor`.
Red is you, checking. Blue is what the text says. Yellow marks the words to look at. Real answers are copied letter for letter with
`python3 lab/pick.py <test> "<arm>" <run> <out.json> [model]`, and `lab/pick.py --check courses episodes` proves that nobody changed them.
The patterns to copy are the lectures 1.1 to 1.3 of `courses/claude-at-work/`. What returns in every lecture (the brief card, the sheet, the squares, "Your turn",
the file list, the inbox) is in `courses/claude-at-work/shared.js`, so that it looks the same everywhere.

- **The wall.** Drawings stand at stations to the right (x 4300, 7000, 9700 and so on, y 540), windows to the left of zero, 2700 apart, so nobody peeks into the next picture.
  Keep a drawing within 900 left and right of its station, 430 above and 390 below. Windows start at y 84: the label plate sits above them.
- **Handwriting** takes about 0.5 of its size per letter with the pen face and 0.42 with the note face. Work the width out before you write near an edge.
- **Close views.** Window width times zoom stays under 1920, or every line is cut. Make the window narrower instead of the view closer.
- **Marks end.** A ring or highlight gets `until` when its window goes or changes, or it stays behind in the air.
- **Phrases are whole words as they are spoken:** `s.at("One booking's")`, not `s.at('One booking')`.
- **The pen knows the letters and signs of an English keyboard.** It has no sign for multiply, euro or accents and writes a question mark. The checker says so: use a word or draw it.
- **Tilted paper carries no marks.** A ring or highlight is measured on the straight page and lands beside the word.
- **Marks do not see a `transform`.** An element that is moved by `translate` is ringed where it would stand without it. Give it a plain `left` and `top`. (The message box, `c.composer`, has a plain place since 24 December 2026. If you give it a `left`, give it `right: 'auto'` as well.)
- **Numbers of lectures.** Sections 1 to 5 keep their number in the short first edition, all later ones don't. So say "section three", but name the later ones: "the lecture on what never to paste". The last line of a lecture leads to the one that comes next in the edition that is on sale.

## An old lecture as a moving page (`studio/tools/lift.py`)

The three older courses hold 259 lectures as slides. This turns any of them into a page of a school book that moves with the voice. It needs no director, and it changes no word:

```bash
python3 studio/tools/lift.py courses/ai-for-pms/lectures/4.1-*.md          # or: --course courses/ai-for-pms [--only 4.1,4.2]
node studio/tools/liftplan.mjs build/lift/ai-for-pms/lectures/4.1-the-eval-mindset   # what stands where, and where nothing new comes (needs the voice, or voice.py --silent)
python3 studio/tools/make.py --course build/lift/ai-for-pms --only 4.1     # voice, check, sound, film
```

- **What it does by itself.** A heading stands large, then its words walk to the head of the page. Points, rows and boxes wait until the voice comes to them, and the one being spoken about is
  large. A flow chart is read box after box and shown whole at the end. Charts are drawn again from their data. Between the points it turns spoken numbers into things that
  can be counted, and sets short, strong sentences alone on the page. No stretch longer than about twelve seconds stays without something new, unless one long sentence fills it.
- **What makes it good.** Five to ten pictures that belong to this lecture, in `courses/<course>/pictures/<id>.yaml`: people, bars, a note, two columns, a timeline, a struck-out line. The kinds
  stand at the top of `studio/kit/lift.js`, the pattern is `courses/ai-for-pms/pictures/4.1.yaml`. Ask `liftplan.mjs` where they belong. No drawing is needed.
- **What it is not.** A directed lecture (`episodes/agent-maths/`) still teaches better: there the pictures carry the argument. Use this for the ninety lectures that would otherwise stay slides.
- The result goes to `build/lift/` and is not in git, because it can be made again. The lecture itself, and its sign-off, stay where they are.

## What goes beside the videos (`practice.yaml`, `studio/tools/udemy.py`)

Udemy's editor asks for much more than films: a line about every lecture, a quiz and an assignment per section, a course picture without words, messages, a promo.
A course keeps the texts in `practice.yaml` and the plan in `course.yaml`. One command makes the sheet that James works from:

```bash
python3 studio/tools/udemy.py courses/claude-at-work --first      # the two-hour first edition; without --first the whole course
```

- `build/udemy/<course>[-first]/index.html` has every field in the order of Udemy's form, each with a copy button, its length and its limit, and a tick box that the browser remembers.
  At the top stands what is still missing: signatures, films, an open slot.
- `upload/` beside it holds the files in upload order, named with the numbers of that edition. They are links, so they cost no space.
- The gate checks practice as strictly as a script (`python3 studio/tools/qc.py --course courses/<course>`): one right answer to each question, a reason for each option, and no
  giveaway. If the right answer stands in the same place, or is the longest one, too often, it says so.
- Course pictures are scenes like thumbnails: `courses/<course>/promo/thumbs.js`, drawn with `stills.mjs`. No words in them: Udemy refuses those.

## The last thirteen seconds: the receipt

Every film ends on the same object, in its own colours: a till receipt prints what we tested, how often, and whether we were right, and gives the viewer one line to take away.
Beside it stand an empty frame and a round sign. On YouTube the "next video" and the subscribe button go exactly there, for the last 8 seconds, so they never cover a picture that matters.

- `script.md`: a silent scene at the very end, `## receipt {dur: 13}`, with `> see:`, `> sound:` and a `> source:` note for every number on the paper.
- `scenes.js`: `receipt(s) { endCard(s, { title, rows: [[label, value], ...], right, take, code: [values], hot, codeNote, foot, ground, field, bed }) }`. A row holds about 31 letters.
  The bars at the foot are real data, not decoration. The lines "Drawn and counted with Claude" and "Read by a computer voice" come by themselves; the second one goes when James has recorded.
- The pattern: `episodes/fifty-coins` and `episodes/two-doors`. Clips and lectures have none.
- The same sign is the channel's round picture (`studio/channel/`).

## Vertical clips (9:16)

A clip is its own small film of 30 to 50 seconds, never a cropped one. The pattern is `episodes/short-eight-mistakes/`, the recipe with all sizes is
the skill `make-clip`. In short: `format: '9:16'` in the script and in `scenes.js`, the plate at y 112, the picture between 196 and 1340, burnt-in captions at
y 1392, nothing below 1560. The checker also reports what a caption covers. The looks marker, riso, ledger and miniature measure the stage
themselves; swiss is still fixed to 16:9 in many places.

## Slides (`studio/decks`)

`decks/<course>/build.mjs` writes a real PowerPoint file with `studio/decks/kit.mjs`: native charts, text that can be edited, Morph between chosen slides,
notes with timings. Drawings come out of the marker look and are cut out with `cutout.py`. `python3 studio/decks/lint.py <file.pptx>` finds text that does not
fit, small type and missing notes. The pattern to copy is `decks/claude-at-work/`.

## Rendering, what to know

- **A long render can stop and go on.** The film is made in pieces of 5 seconds that stay in `build/chunks-<name>/` until it is whole. `--resume` keeps the finished
  ones (that is the default when nothing changed), `--fresh` starts over, and after a small correction `--redo a,b` makes only the scenes `a` and `b`
  again and cuts the rest, frame for frame, out of the finished film (a scene added at the end counts too). Mix again first: the sound is laid under the whole film once more.
  A browser that dies is replaced and its piece is made again.
- **Memory.** One browser needs about 1 GB in 3D. Use `--workers 3` there, and never run the voice at the same time as a 3D film. 16 GB is not much. The renderer looks at the free memory and starts fewer browsers when it is short.
  Until 26 December 2026 the engine kept every scene that was over (its timeline and all its canvases), and a browser grew by about 100 MB a scene until the machine killed it. Now a scene
  lets go of everything in `unmount()`. So a kit or a world may hang what it likes on the scene (`s.mine = …`), and it is gone when the scene is. What has to live longer belongs into the module.
  The mixer works in pieces of twenty seconds and needs about 1.5 GB for a film of ten minutes.
- **No short time limits.** On a busy machine a still can take a minute. Send long jobs to the background with `nohup`, and never wrap one in `timeout 30`.
- **Give one job the right of way** with `echo -9 > /proc/self/autogroup` at the start of its shell script. `nice` only counts inside one shell here. The renderer hands the number on to its
  browsers (since 26 December 2026: before, a browser opened a session of its own and lost it, and a film that should have come first got a tenth of the machine).
- **One voice and one render at a time.** Two queues, each a shell script that takes the next folder from a text file, are quicker than five jobs side by side, and nothing dies for want of memory.
  Start a queue with `nohup setsid <script> > log 2>&1 &`: an ordinary background job of a session is ended after two hours.
- **The same frame twice must be the same picture.** `node studio/tools/twice.mjs episodes/<slug>` draws frames in two different orders and compares them. It has to report
  0 different. Scenes are mounted, removed and mounted again: keep nothing in module variables, ask `s.root`.
- **Which finished videos are out of date?** When the kit has changed since a video was rendered, `python3 studio/tools/stale.py <folder>` draws its frames again, compares them with the
  finished file and names the scenes that differ, with the `--redo` command for only those. In the first five lectures and the promo it named 5 of 56 scenes.
- **Watch it by machine first.** `python3 studio/tools/watch.py <folders or videos>` checks what makes a video look broken: a frame off its time, a sound longer than the picture, the wrong
  loudness, a board that stands empty. It can't tell you whether a film is good. That takes a person with headphones. With `--motion` (about as long as the film itself) it also lists the places
  where something is there for one or two frames, or where the first picture after a cut is a wrong one. Most of them turn out to be ordinary movement; look at five frames in a row before you touch
  anything. It found that all nine clips showed two captions side by side for one frame at every change of caption.
- **Can every word be understood?** `/home/user/.venvs/audio/bin/python studio/audio/clear.py <folders>` measures it word by word (Speech Intelligibility Index, against music
  and effects) and names the words that something covers. On 24 December: five films, two trailers, 9,062 words, none covered. `two-doors` and the
  trailer came closest: one word in twenty there is under 0.95. It also counts the effects that nobody can hear. Whether a sound is pleasant takes a person with headphones.
- **What a frame costs** (processor time, 24 December 2026): a lecture about 170 ms, a printed look with grain about 290 ms. With four free cores a lecture of three and a half minutes
  takes about five minutes, a film of ten minutes about half an hour. Reading the pixels straight out of the canvas instead of photographing the page gave the same picture, bit for bit: a third
  cheaper for the printed look, no gain for lectures. It isn't built in.
- **Joining is checked.** Every film is looked at frame by frame before it replaces the old one: the right number, each at its time. A film whose pictures drift away from its words can't come out.
- **Frames that don't change are not drawn again,** so a quiet lecture renders faster than a busy one. `--nocanvas` turns off the shortcut for canvas scenes.
- **Sizes.** `--scale 1.3333` gives 1440p and `--scale 2` 4K. YouTube keeps more detail from those, and Udemy wants 1080p. PNG stills are made small with `pngquant`.
  Tested on 24 December 2026 with the last scene of `two-doors`: a true 3840 x 2160 picture, and letters and lines are sharper than in an enlarged one. It cost about two seconds a frame
  with one worker on a busy machine, so make the 4K copy once, at the very end, when the sign-off is there: `node studio/engine/render.mjs episodes/<slug> --scale 2 --out <file>`.
- **Kokoro reads passages, not films.** A passage is 19 to 38 words long. A blank line, `[pause]` and `[beat]` start a new one. Each is kept in `build/voice/` under its text, voice and
  speed, so a changed sentence costs one passage. `--check` listens to the result and prints the share of words that came out wrong.
- `studio/channel.yaml` holds the lines that only James can fill in: name, contact address, interests. A piece that needs one of them fails its gate until it is there.

## The gallery

`python3 studio/tools/gallery.py` puts everything that exists on one page (`build/gallery/`): the same opener in each look on one player, films, lectures, slides, articles with
their covers. James picks there, and the picks are kept. What stands in it is listed in `studio/gallery/gallery.yaml`.
`build/gallery/calls.json` lists the files that changed since the last upload, in portions that the upload accepts. After uploading them run it once more with `--sent`, or the next
list is wrong. One such page holds 256 MiB, so a whole course has a page of its own:

## The classroom

```bash
python3 studio/tools/classroom.py courses/claude-at-work --first      # build/classroom/claude-at-work/, --data for the texts alone
```

The course as a learner meets it: every lecture with its words, files, quizzes and exercises, in the order and with the numbers of that edition. James takes his own course
there before anybody else does. Beside each piece he can tick that he stands behind it and write down what has to change, and one button copies all of that as a text for the next
session. A tick on that page is not the signature: `verified: true` goes into a script only when he says so himself, in his own message.
The videos on it are small copies (720p, two passes, the rate worked out from the length of the whole edition). What goes to Udemy is the full file from `make.py`.
A paper or a sheet becomes pictures there, and a folder opens as a list.

## The website for the receipts (`studio/site`, `studio/tools/site.py`)

`python3 studio/tools/site.py` builds the whole site into `build/site/` in about a minute: a page for each test with its plan and its results, a reader for every single answer,
the sentences to copy, films, articles, files, corrections, and how we work. Open `build/site/index.html` from the folder: it needs no server.

- A new test needs nothing by hand: its row in `lab/README.md`, its `RESULTS.md`, and build again. To put it into a group, add its name to `studio/site/site.yaml`.
- A mistake in something that is out: one entry under `corrections` in `site.yaml` (date, piece, what it said, what is right). It then stands on the page of the piece and on the list.
- A film is out when `studio/release.yaml` says so: `episodes/<slug>: { out: 2027-01-05, url: "https://youtu.be/..." }`.
- `--public` builds what everybody may see. It leaves out what has no signature, what needs clearance and films that aren't out, and it refuses while James hasn't turned the switch.
- `--claude` is the same preview for a private page on claude.ai.

**The day James says yes:** he sets `may_go_up: true` and fills in his name, the address for corrections and the line about interests in `studio/channel.yaml`. Then `site.py --public`, look at it once,
and put the folder `build/site-public/` on any host that serves plain files. Write its address into `site.yaml`: from then on every film's description points to its own page there, by itself.

## One long video from finished pieces (`studio/tools/join.py`)

The free course is made of finished films with short joints between them. The joints are one episode of their own (`episodes/whole-map`), and the order stands in its front matter under `join:`.
`python3 studio/tools/join.py episodes/whole-map --plan` says what comes when and what isn't rendered yet. Without `--plan` it writes the video, the captions and the upload text with all chapters.

## Sound by meaning

`s.sfx(name, t)`: what `t` means depends on the sound. A **strike** lands at t (click, key, thump, hit, stamp, coin, knock, cash). A **run** starts at t
(slide, count, scroll, pencil, marker, page, paper-slide, coins). A **pass** is loudest at t (whoosh, swipe, send). A **climb** ends at t (riser, reverse, swell).
Levels are set for the voice: start at gain 0, use -3 to -6 for repeats. `studio/audio/sfx/index.json` lists all 128, each with a line (`use`) that says what it is and what t means.
Fifty of them are the noises of five worlds (a ticket punch, a needle, a small crane: `studio/audio/sfx_worlds.py`). They belong to their own film, so take them for another only with a reason.
A room (`amb-...`) plays once: lay it again every `loop` seconds, and the copies melt into each other. A new sound gets its recipe in that file, then `sfx.py --add DIR` builds it and touches nothing that exists.
Music beds: `curious` (the default),
`pulse` (tools), `warm` (money in real life), `lift` (the turn), `tension`, `minimal` (one quiet sentence), `lofi` (long tutorials), `archive` (history).
Five more belong to the five films with a world of their own: `omnibus` (the office form), `parlour` (the photo album), `lanterns` (the paper house), `fiveday` (the quilt)
and `fieldnotes` (the field guide). How a scene calls them stands at the top of `studio/audio/worlds.py`: one section that goes round (`section: 'C*'`), a last chord that falls on
a word (`hit: ['last', 'phrase']`), a wrong note, a bus that waits. Start them with a short fade, because every intro begins with a stroke.
Each bed is five or six stems, so `s.musicStems(at, { drums: 0 })` can take a layer away. Take one away where a sound does the same thing: no second clock over a clock,
no typing over a typewriter. The mixer lays quiet room tone under everything.

A computer voice is named on screen in the first ten seconds by itself (`voiceLabel` in the film sets its text and place).

## What good looks like

Numbers from 34 winning videos we measured (`research-2026-12/06-creators-craft.md`, sections 5, 6, 8 and 9: read them before a script or a scene).

1. **Decide the promise first.** One sentence, the title and the thumbnail before any scene. Then a script with three columns in your head:
   what is heard, what is seen, where it comes from. "Text appears" is not something seen.
2. **A new picture every 3 to 5 seconds on average** (2 to 3 in the first half minute, 5 to 8 in a lesson), uneven on purpose: 1.5 s next to 8 s.
   A shot may hold up to 20 s only while something in it keeps developing. Nothing is frozen for more than 4 s.
3. **One master picture per film that returns and grows.** Lay it out once in its final form and reveal it part by part. It carries a third
   to a half of the film, and ends whole.
4. **Show the thing being talked about.** The register, the app, the invoice, the chart, an object you could hold. Text on an empty
   background is the last resort, and never two such shots in a row.
5. **The voice explains, the screen proves.** About five words on screen, twelve at most, never the narration as sentences.
6. **Big.** 54 px for anything that must be read, 40 for labels, 28 for source lines, 96 to 200 for the number of the shot.
   The bottom 150 px stay free of anything essential: captions and player controls live there.
7. **The picture lands just before the word,** and choose the entrance by meaning: lines draw, bars grow from the base, moved things slide
   from where they were, verdicts stamp, input types, before and after wipes. If everything fades up, nothing means anything.
8. **One thing moves at a time, then stillness.** Text and charts hold still while they are read. `s.drift()` is for photographs, maps and 3D.
9. **A cut is a hard cut.** Zoom in means "inside this", a wipe means "before and after", pulling out means "so the whole picture is".
   Carry an object, a colour or a position across the cut.
10. **A worked example with real numbers in the middle,** on an almost empty frame, one line per spoken number, the total alone.
11. **Sound every action that matters, quietly.** Four to eight effects a minute in a film, one to three in a lesson. Music changes, drops a layer
    or stops every 20 to 60 s; none under teaching in a lesson. The mixer sees to it: in a lecture it leaves the four strongest moments a minute as they are and puts
    every other sound 10 dB further back (`mix.py --calm 0` switches that off). A film with a sound for every small thing says it in its script: `calm: 24` keeps 24 moments a minute. Half a second of silence before the line that matters.
12. **Every number and quote carries a source on screen,** and comes from the verified research files. Made-up data in a demonstration says so.
13. **Colour means something.** One ground, one ink, one voice colour, one warning colour. The same entity keeps its colour for the whole film.
