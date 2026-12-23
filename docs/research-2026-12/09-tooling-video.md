# 09. Tools for code-made video: motion, type, charts and 3D

Track: libraries and methods for video made by code. Written 24 December 2026. Every web source was opened that day, and every test was run that day (Singapore time), on the studio machine, held to two CPU cores.

**How to read our numbers.** Other work was running (load 40 to 65 on four cores), so clock times were 3 to 5 times too long. We quote **CPU time**: the work done, added up over all threads. It is steadier. It is also larger than clock time on a quiet machine, so do not compare it with the 45 ms per screenshot in the brief. Compare our numbers with each other.

Tags: **[M]** measured by us. **[C]** calculated from our measurements. **[P]** published by someone else. **[V]** claimed by the company that sells or makes it. **[H]** house rule: our judgement.

## What this means for us

1. **Keep our own engine: GSAP, Chromium, ffmpeg.** HyperFrames costs the same per frame here: 263 CPU ms against our 255 on a like page. [M] In an independent test without a graphics card, Remotion and HyperFrames came out level: "a wash once each tool is told to use its cores". [P] Moving would buy no speed. Borrow HyperFrames' parts instead: its licence allows it.
2. **Fix 4K first.** `--scale 2` writes 1920 x 1080 files and says nothing. One launch flag fixes it (section 4.1). [M] Then publish YouTube films in 4K. On two films we checked, YouTube's 4K copy had 5.7 and 7.5 times the data of its 1080p copy. [M]
3. **Do motion blur inside the browser.** Draw the page several times into one canvas, then take one picture. A blurred frame falls from 1,670 to 673 CPU ms. Twenty-four moments per frame then cost less than eight do today, and look like a camera instead of ghost edges. [M]
4. **Masters stay PNG into x264. The browser's own encoder is for drafts.** It is 4 times cheaper, but busy scenes break up: worst frame 24 dB against 36. [M] Also drop our JPEG shortcut: same cost, worse picture.
5. **Two lanes for 3D.** Blender Cycles for hero objects, turntables and rare shots of 3 to 5 seconds. three.js for simple live 3D. Skip Blender's EEVEE on this machine: half the price of Cycles and clearly worse. [M]
6. **Five looks to add now. All ran here today:** a page that turns or tears between two live scenes, a live app on a 3D screen, torn halftone pictures made from museum prints, window light across the page, and text that edits itself. Code is in section 4 and Appendix A.
7. **Put texture in the paper, not grain on the film.** Moving grain vanished completely at YouTube's 1080p rate. Strong grain made our master file 137 times bigger and still left only blotches. A still paper texture kept two thirds of its strength. [M]
8. **Free material is plentiful if we stay on one list:** Poly Haven and ambientCG for 3D, three museums for prints, Natural Earth for maps, Phosphor and Lucide for icons, Google Fonts for type. Traps: GADM maps, LYGIA shaders, OpenMoji, unDraw fetched by an agent, rawpixel's free plan, and pictures of real banknotes.
9. **Sameness is now the main risk.** Since September 2026 a good model makes tidy motion graphics from one prompt, so the default look is everywhere: Inter, white, rounded cards, springs. We win on art direction: type with character, full-bleed colour, real objects, one travelling camera, and holding still while people read.
10. **Order of work:** 4K flag, canvas blur, paper texture, text that edits itself, page turn, live screen in 3D. The stop list is in section 10.

## Contents

| If you are | Read |
| --- | --- |
| Choosing how to make a shot | 2 (tool per shot), 5 (fifteen techniques) |
| Working on the engine | 3 (measurements), 4 (code), 6 (what goes wrong) |
| Fetching a model, font, map or picture | 9 (free material), 8 (tool licences) |
| Tempted by a new library | 7 (every library checked), 10 (avoid), 11 (new in 2026) |
| Doubting a number | 12 and 13 |

---

## 1. The stack, decided

| Job | Use | Status | Why this one | Instead of |
| --- | --- | --- | --- | --- |
| Time | **GSAP 3.15.1**, one paused timeline per scene | Keep | Free, with every plugin. Flip, MorphSVG, DrawSVG, MotionPath, Physics2D, SplitText and ScrambleText are already in `studio/vendor/gsap.mjs`, so scenes can use them today | anime.js, Motion, Theatre.js |
| Picture | **Chromium 159** through Playwright | Keep | It sets text, lays out pages and draws SVG, and every other tool here plugs into it | Skia, PixiJS, p5 |
| Blur, layers, page effects | **HTML in canvas** (`drawElementImage`) | **Add** | In stable Chrome since version 157. Our own films came out the same inside a canvas (section 3.1) | Eight screenshots and ffmpeg `tmix` |
| Master file | PNG frames into **ffmpeg x264**, crf 17 | Keep | Best quality per CPU second in busy scenes | JPEG frames, direct browser H.264 |
| Draft file | **WebCodecs with Mediabunny 1.66.8** | **Add** | 78 CPU ms a frame, against 343 for a master frame today | `veryfast` x264 |
| Live 3D | **three.js r188**, our `stage3d` kit | Keep | One renderer, seekable, 0.2 to 0.8 CPU s a frame | React Three Fiber, Babylon |
| Rendered 3D | **Blender 5.3.1 Cycles** through `bpy` | Keep | Clean picture at 16 samples with no graphics card. The kit already has the best denoiser setting we found | EEVEE, three-gpu-pathtracer |
| Paper and shader transitions | **gl-transitions 3.9.0** | **Add** | 501 transitions, nearly all MIT. They run between two live pages | Video overlays, light-leak packs |
| Falling things | **Rapier 0.21**, baked to a table | **Add** | The same bake twice gave the same bytes | matter.js in the render loop |
| Charts | **d3 7.9** | Keep | We own every mark, so every mark can follow the voice | ECharts, Vega, lightweight-charts |
| Maps | **d3-geo with Natural Earth data** | Keep | Public domain, drawn as vectors. Add `d3-geo-projection` and `versor` when a globe has to unroll | Map tiles, GADM |
| Code and text that change | **Shiki with Magic Move keys**, and a word diff for prose | **Add** | Tested on our own timeline (technique 12) | Screen recordings of typing |
| Hand-drawn marks | **perfect-freehand, Rough.js**, our `marks.js` | Keep | Seeded, so a line boils the same way every time | rough-notation (runs on its own clock) |
| Formulas | KaTeX on a slide. **Manim CE 0.22.1** if a film is about a formula | Rarely | Typst formulas since version 0.21, so no LaTeX install | ManimGL |
| Look | ffmpeg `lut3d` with our own `.cube` file, plus one still paper texture | **Add** | Ties web page, photograph and Blender plate together | Film grain, vignette packs |

### 1.1 Why not move to Remotion or HyperFrames

Both are good. Neither gives us anything we cannot take.

| Question | Remotion 4.0.551 | HyperFrames 0.10.66 | Our studio |
| --- | --- | --- | --- |
| How a film is written | React components | HTML and a paused GSAP timeline | HTML and a paused GSAP timeline |
| Cost of a 1080p frame on this machine | Not run by us | 263 CPU ms [M] | 255 CPU ms on a like page [M] |
| Independent test: 300 simple frames, two cores, no graphics card, October 2026, older versions. As installed [P] | 24.8 to 25.0 s | 28.0 to 29.4 s | Not tested |
| Same test, both told to use both cores [P] | 16.1 s | 15.9 s | Not tested |
| Same test on four cores [P] | Not given | 26.6 to 26.8 s as installed, 9.6 s after tuning | Not tested |
| Licence | Own licence. Free for one person and for companies of up to three. Then 25 USD a seat a month, or at least 100 USD a month for automated rendering | Apache 2.0 | Ours |
| Data sent home | See its own page | Usage data on by default in most countries. Off with `HYPERFRAMES_NO_TELEMETRY=1` | None |
| Voice sync, screens, people, maps, 3D kit | Would be rebuilt | Would be rebuilt | Already there |

HyperFrames' own comparison gave Claude Code the same one-paragraph brief for each tool, once. Remotion took 12 min 30 s and 1,037 lines. HyperFrames took 11 min 50 s and 822 lines. HeyGen itself says "a single run decides nothing about quality". [V]

### 1.2 What to borrow from HyperFrames

It ships 452 ready blocks and components (213 and 239), all Apache 2.0, and each one is seekable HTML. [M, counted from its catalogue command] We installed eight and looked at four. The mechanisms are sound. The styling is the default look we must avoid, so **port the movement and redraw the surface.**

| Lane | Blocks worth opening | What to take |
| --- | --- | --- |
| AI and work | `cursor-zoom-follow`, `cursor-annotate`, `ai-chat-reveal`, `chat-thread`, `typed-prompt`, `terminal-simulator`, `notification-pileup` | Timing only. File 10 has our own parts for these |
| AI and work | `code-morph` | Magic Move driven by a paused timeline (we rebuilt it: technique 12) |
| Money | `bar-chart-race`, `chart-story`, `data-chart`, `number-wheel`, `apple-money-count` | The order in which axis, bars and labels arrive. `bar-chart-race` looked clean [M] |
| Tokenisation | `exploded-stack`, `extruded-logo`, `product-turntable` | The layer spread and the studio reflections. `product-turntable` looked good [M] |
| Maps | `world-map`, `us-map-flow`, `nyc-paris-flight` | Route drawing |
| Paper and hand | `marker-highlight`, `whiteboard-ink`, `hw-boil`, `hw-arrow`, `torn-paper-rip`, `paper-collage-reveal`, `ink-bleed-reveal` | Not judged: they need a host page |
| Camera | `camera-dolly-zoom`, `focus-rack`, `rack-focus`, `light-sweep-pass` | `rack-focus` has convincing six-sided highlights [M] |

Forty items need WebGPU and will not run here. Set `HYPERFRAMES_NO_TELEMETRY=1` before `npx hyperframes add NAME`.

**Its written advice is as useful as its code** [V, and we agree]:

- "Overlap, don't queue": the next thing starts while the last one settles.
- Things that already existed arrive together. Things that happen in sequence arrive one by one.
- Do not ask for "subtle breathing" to make a scene feel alive: "it reads as generated".
- Overshoot is for physical objects. Never for text, interface or numbers.
- Two of its own showpiece builds passed every check and failed review. One looked like "sparse frames floating in space". The other was "a well-dressed slideshow". The fix was not more animation. It was one camera that travels and then rests, in regions that arrive instead of cutting.

---

## 2. Which tool for which shot

Cost is CPU time for one 1080p frame, drawn and photographed, before encoding, unless it says once. A plain page costs about 40 to 60 ms. Numbers are ours [M]. Rules without a tag are house rules [H].

| Shot | Tool | Cost | Rule |
| --- | --- | --- | --- |
| Big words, titles, quotes | DOM, SplitText, variable fonts | about 55 ms | Text lands and holds still. 54 px is the smallest size for anything that must be read (`docs/20-studio-v2.md`) |
| Chart that builds with the voice | d3 and SVG | about 55 ms | Axis first, then the line at the speaker's pace, label on the tip |
| Number that matters | DOM, tabular figures | about 55 ms | It stops on the word that says it. It never overshoots |
| Diagram or flow | Our flow kit. `dagre` 3.1.5 or `elkjs` for a layout with many boxes | about 55 ms | At most five boxes on screen |
| Map, globe, route | d3-geo with Natural Earth | not measured | The camera flight uses `d3.interpolateZoom` |
| Email, contract or prompt being edited | Word diff on the timeline (Appendix A.3) | 57 ms | Kept words travel, cut words go red, new words arrive |
| Code that changes | Shiki and Magic Move keys | 37 ms | At most seven lines at 44 px |
| Card that opens into the next scene | `clip-path: inset()` and GSAP Flip | 53 to 58 ms | Change the colour in the first tenth of a second |
| Icon that becomes another icon | MorphSVG | 55 ms | Same number of parts, 0.4 s, with blur |
| Focus moves from near to far | CSS blur per plane | 157 ms | 40 px at most |
| Light through a window | A quarter-size picture with plain transparency | about 115 ms | Under the text, drifting about 8 px a second |
| Chapter change on paper | gl-transitions: PaperTear, BookFlip, InvertedPageCurl | 97 to 168 ms | Two kinds of transition per film, plus the plain cut |
| App on a tilted phone or laptop | three.js with a live page as the texture | 325 to 415 ms | Turn flat to camera before anyone has to read |
| Simple objects that turn live | three.js, `stage3d` kit | 220 to 350 ms | Soft shadow, no bloom on pale backgrounds |
| Glass or depth of field, live | three.js | 720 to 1,120 ms | Short shots only. Blender looks better |
| Hero object, sprite, turntable | Blender Cycles, 480 px, 8 to 16 samples | 22 to 23 s once per picture at 16 | Always ship its real shadow |
| Full-frame 3D shot | Blender Cycles, 1080p, 16 samples | 170 to 203 s per frame | 3 to 5 seconds, once or twice per film |
| Coins that pour, cards that land | Rapier, baked, then three.js or Blender | 3 to 4 s once for 200 coins and 5 s | The count must be true: 200 on screen means 200 |
| Collage from a museum print | Python script (Appendix A.1), then the DOM | 1.5 s once per picture | One picture, one colour field, one huge word |
| Proof of a formula | Manim CE | 82 ms, start-up included | Only when the formula is the story |
| Terminal session | VHS 2.0 or our own terminal | See file 10 | Real output only |
| Any real app | `studio/tools/record.mjs` | See file 10 | States, not live capture |

---

## 3. What we measured

Machine: four cores (we used two), 15 GB of memory, no graphics card, Chromium 159, ffmpeg 6.1, Node 22, Blender 5.3.1 from PyPI. All sizes are 1920 x 1080 unless noted.

### 3.1 Taking the picture

One test page, CPU time per frame:

| Way | CPU ms | Verdict |
| --- | --- | --- |
| Screenshot, PNG, full Chromium | 134 | Good |
| Screenshot, JPEG, full Chromium | 131 | No cheaper |
| Screenshot, PNG, headless shell | 173 | Good |
| Screenshot, JPEG, headless shell | 137 | Fine for contact sheets |
| `HeadlessExperimental.beginFrame`, JPEG or PNG | 220 or 279 | 1.6 times dearer, nothing gained here |
| Raw pixels sent out of the page | 1,050 to 1,130 | Dead end |

**HTML in canvas works on our own films.** Chrome can now draw a live piece of page into a canvas, fonts, SVG, filters and all. It left its trial and shipped in Chrome 157. [P] We put the studio's own player inside such a canvas and compared 38 frames from seven films and kit demos (Swiss look, marker look, tour with four moving transitions, 3D, apps, places, explain). Nine were identical to the last pixel. The rest differed in at most 0.094% of pixels, along edges, and nothing could be seen at triple zoom.

What does and does not survive, from 24 page effects tested one by one:

| Result | Effects |
| --- | --- |
| Same, or rounding only | Shadows, blur, drop shadow, contrast, saturation, sepia, multiply, overlay, gradient and SVG masks, `clip-path`, squircle corners, SVG turbulence and displacement, text stroke, text filled with a picture, images, group opacity |
| Tiny edge differences, 0.8 to 1.3% of pixels | Frosted glass (`backdrop-filter`), a single tilted card, rotated layers with `will-change` |
| **Wrong** | Overlapping cards in one `preserve-3d` space: they lose their depth order (19% of pixels). The kit uses none |
| **Blank** | A canvas inside the page, until it gets the attribute `content="drawable"`. Then exact |

**Same picture every time?** Yes. We drew 16 frames forwards, then backwards, in both ways of capturing: no pixel differed. Two browsers side by side also gave the same bytes.

### 3.2 Motion blur

Measured on our own Swiss-look film. Today a fast frame is eight screenshots, averaged by ffmpeg. The new way draws eight or more moments into one canvas and takes one screenshot.

| One finished frame | CPU ms |
| --- | --- |
| No blur, as today | 343 |
| No blur, canvas and the browser's H.264 (drafts) | **78** |
| Eight moments, as today | 1,670 |
| Eight moments in a canvas, then x264 | **673** |
| Twenty-four moments in a canvas, then x264 | **1,332** |

- In that film 26% of frames move fast enough to blur. So blur is about 63% of today's render cost. [C]
- Both ways give the same picture (43.5 to 46.8 dB apart, which nobody can see).
- We looked at both. Eight moments show stepped ghost edges on big letters. Twenty-four look like a lens.
- **How many:** HyperFrames uses at least 32, one for every 2 px of smear, with the shutter open for two thirds of a frame. [V] File 10 worked out one for every 3 px, between 8 and 32. Use 16 as the default and 24 for a deep zoom.
- An ordinary 8-bit canvas is good enough for flat colour: worst error 13 levels of 255, average 0.8. For photographs and soft gradients use `{ colorType: 'float16' }`: 1,818 CPU ms instead of 1,205 for the same 24 moments.

### 3.3 The encoder

Measured on the busiest scene we have (the share register), 12 frames. "Worst" is the worst single frame. Higher dB is better: above about 40 is hard to tell from the original, below 30 shows.

| Way | CPU ms a frame | Brightness, mean and worst dB | Colour, mean and worst dB | KB a frame |
| --- | --- | --- | --- | --- |
| **PNG, x264 medium crf 17 (today)** | 1,155 | 38.0 / 36.0 | 32.4 / 28.5 | 258 |
| JPEG 96, x264 (what the studio does for busy scenes) | 1,154 | 36.5 / 34.6 | 31.4 / 26.6 | 291 |
| Browser H.264, 24 Mbps | 384 | 29.6 / **24.3** | 31.3 / 27.4 | 108 |
| Browser H.264, 50 Mbps | 297 | 33.9 / 29.6 | 31.8 / 28.1 | 220 |
| Browser VP9 with full colour, quality 12 | 774 | 49.5 / 49.0 | 48.3 / 48.0 | 1,459 |
| Browser VP9 with full colour, quality 28 | 758 | 45.4 / 45.0 | 45.7 / 45.2 | 994 |

- Direct browser H.264 is for drafts. On a light scene it did better than x264. On a busy one it broke up. Quality depends on the scene, so it cannot be trusted for a master.
- The JPEG branch in `engine/render.mjs` (line 127) saves nothing and loses 1.5 dB. Remove it.
- VP9 with full colour is an excellent in-between file if a shot must be composited twice. Turning it into the final x264 file costs another 597 CPU ms a frame.

### 3.4 4K

**Why bother.** We read YouTube's own list of files for two films by leading channels, both uploaded in 4K:

| Film | 1080p | 1440p | 2160p (4K) | 4K against 1080p |
| --- | --- | --- | --- | --- |
| ByteByteGo, "What Is Harness Engineering?", flat graphics, 30 frames a second | 282 kbps | 575 | 1,613 | 5.7 times |
| PolyMatter, "How America's 4,488 Banks Work", 60 frames a second | 2,660 kbps | 7,762 | 19,916 | 7.5 times |

VP9 files, 24 December 2026. [M] Two films are not a study, and the only outside writing we found on 4K uploads is old and mixed. But the direction is clear: four times the pixels got more than four times the data. Flat graphics at 282 kbps is very little, and small text suffers first.

**The bug.** `render.mjs --scale 2` opens a page at double density, then takes the picture through a second connection that does not know about it. The file is 1920 x 1080. `tools/stills.mjs` has the same fault, so thumbnails asked for at 3840 wide are enlarged 1080p pictures. We confirmed it with the studio's own `openPage`. The fix is in section 4.1, and it is right for vertical video too.

**What it costs**, CPU ms a frame:

| Scene and way | 1080p | 1440p | 2160p |
| --- | --- | --- | --- |
| Light scene, canvas and browser H.264 | 102 | 180 | 332 |
| Light scene, eight moments of blur, browser H.264 | 372 | 804 | 1,338 |
| Busiest scene, PNG and x264 medium | 1,155 | not run | 3,219 |

A 10-minute film as busy as our busiest scene would need about 16 CPU hours in 4K, or about 4 hours on four free cores. That is the worst case. Real films reuse still frames and are far lighter. [C] **If 4K takes too long, `--scale 1.3333` gives exactly 2560 x 1440** with the same fix, at about half the cost, and YouTube gave our two test films 2.0 and 2.9 times the 1080p data at that size. [M]

**YouTube's own upload advice** [P]: MP4 with the index at the front, H.264 High profile, two B frames, a closed group of pictures half a second long, 4:2:0 colour, BT.709. At 24 to 30 frames a second: 8 Mbps for 1080p, 16 for 1440p, 35 to 45 for 4K. Sound at 48 kHz, stereo 384 kbps. We use a 2-second group of pictures and 256 kbps sound: change both when the 4K setting is added.

### 3.5 Live 3D in the browser

three.js r188 on the software renderer, one scene with coins, a box and a floor. The two columns are separate runs on a busy machine, so small reversals mean nothing:

| Setting | Draw, CPU ms | With the screenshot | Note |
| --- | --- | --- | --- |
| Basic light | 220 | 240 | Looks like a game |
| Soft shadow, 2048 map | 350 | 343 | The least we should ship |
| Shadow and a live web page on a card | 260 to 345 | 325 to 415 | Needs the colour fix in 4.5 |
| Text drawn in 3D (troika) | 300 | 365 | Needs ttf, otf or woff. It cannot read woff2 |
| Glass | 720 | 770 | |
| Depth of field, then with clean edges | 770, then 1,013 | 815, then 1,120 | Without the second setting the edges are jagged |
| Contact shading (n8ao), half size | 970 | 807 | Full size costs 1,773 for no visible gain |
| Bloom | 487 | 580 | Washed a pale scene out completely. Dark scenes only |

### 3.6 Blender without a graphics card

One scene: stack of gold coins, one spinning coin, a glass cube, raised letters, three soft lights, f/1.4. Two threads.

| Renderer and size | Samples | CPU s per frame | Memory | How it looks |
| --- | --- | --- | --- | --- |
| **Cycles, 1920 x 1080** | 16 | 170, 172, 203 | 2.2 GB | Clean. Real reflections, soft contact shadows |
| Cycles, 1920 x 1080 | 8 | 136 | 2.0 GB | Very hard to tell from 16 in a still: 1% of pixels differ by more than 8 levels |
| Cycles, 960 x 540 | 16 | 55, 59 | 0.8 GB | Clean |
| **Cycles, 480 x 480** | 16 | 22, 23 | 0.5 GB | Clean. The size for sprites and turntables |
| EEVEE, 1920 x 1080 | 8 | 85, 82, 87 | 2.2 GB | Speckled contact shadows. The glass cube came out as a grey block with our settings |

- **Samples.** Use 8 for stills and sprites, 16 for a shot that moves. At 16, areas that should be still did not shimmer between frames.
- **EEVEE does start without a graphics card**, through the Mesa software driver: `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json`. It is still not worth using: half the CPU time, and clearly worse.
- **Denoiser, at 960 x 540.** "High" with accurate guides: 57 to 61 s. "Balanced" with fast guides: 48 to 52 s and no visible difference. "Fast" with none: 44 to 45 s and specks on the gold. `studio/blender/kit.py` already uses the middle one. Keep it.
- **Clock time on four free cores** [C]: 43 to 51 s for a full frame. A 5-second shot takes 1 h 45 to 2 h 05. A 36-picture turntable at 480 px takes about 3.5 minutes.
- **New in Blender 5.3** [P]: glass can split light into colours in Cycles (dispersion), which is what makes a diamond look like a diamond. Vulkan is now the default on Linux.

### 3.7 Two other engines on this machine

| Engine | Test | Result |
| --- | --- | --- |
| HyperFrames 0.10.66 | 60 frames of a like scene, two workers | 263 CPU ms a frame. 50 s on the clock, 20 of them encoding |
| Manim CE 0.22.1 | 60 frames of moving formula and graph | 82 CPU ms a frame, start-up included. Clean. The file carries no colour tags, so convert it with explicit settings |

`pip install manim` fails here: one of its parts, `manimpango` 0.7.1, has no ready-made Linux build. Installing from conda-forge with micromamba works and takes 1.2 GB.

### 3.8 What effects cost

Extra CPU ms on each frame in which something moves, on top of a page that costs 57:

| Effect | Extra ms | Cheaper way to the same look |
| --- | --- | --- |
| Live SVG noise as grain | 68 | A still paper picture as the background |
| Paper edge from an SVG filter, with shadow | 185 | Tear it once in Python (Appendix A.1). It looked the best of all, so keep the look |
| Paper edge from `clip-path` | about 0 | Put the shadow on the parent, or it is cut off |
| Frosted glass panel | 76 | A blurred still behind a plain tint |
| 40 px blur on a big heading, 8 px blur | 40, 12 | |
| 60 soft shadows that move | 82 | Shadow drawn into the picture |
| Window light, `multiply` blend | 213 | Plain transparency at a quarter of the size: 63 to 68 |
| ffmpeg colour look (`lut3d`) | 59 | It is already the cheap way |
| ffmpeg look, grain and vignette together | 83 | Leave out grain and vignette |

### 3.9 Transitions between two live pages

gl-transitions 3.9.0, both scenes still moving, 1080p, CPU ms before the screenshot. We looked at every one.

| Transition | CPU ms | Verdict |
| --- | --- | --- |
| `InvertedPageCurl` | 97 | **Use.** Reads as real paper |
| `Mosaic` | 120 | Only for a digital theme |
| `BookFlip` | 145 | **Use** for "next chapter" |
| `PaperTear` | 153 | **Use.** White torn fibre on both edges |
| `SplitFlap` | 165 | **Use** once: a departure board, good for prices and times |
| `PaperFold` | 168 | **Use.** The page folds up like a letter |
| `GlitchMemories` | 180 | No. Two texts on top of each other |
| `Halftone` | 205 | **Use** in a newsprint look |
| `ScreenPrintWipe` | 240 | No. It puts its own loud colours over ours |
| `Crumple` | 345 | **Use** once, for an idea that is thrown away |
| `PaperLayers` | 378 | No. It doubles the text |
| `InkBleed` | 390 | Use for one dark, slow moment |
| `DefocusBlur` | 428 | No. Both scenes turn to grey porridge |
| `WhipPan` | 445 | No. Our own push with blur is better and cheaper |
| `LensPush` | 588 | No |
| `FilmBurn` | 2,293 | No |

Others in the set that fit our looks and are untested: `Woodcut`, `OffsetPrint`, `ThreeInks`, `SlideProjector`, `FilmLeader`, `MarblingDissolve`, `ParallaxPush`, `StopMotion`.

### 3.10 Grain and paper after YouTube

We made a 3-second clip of text on paper, encoded our master, then squeezed it to 282 kbps, the rate YouTube really used for flat graphics at 1080p. We used the open VP9 encoder. YouTube's own encoder may behave a little differently.

| Texture | Our master | Texture in the master, in levels of 255 | Left at 282 kbps | Left at 1,000 kbps |
| --- | --- | --- | --- | --- |
| None | 0.8 Mbps | 0 | 0 | 0 |
| Moving grain, light | 1.0 Mbps | 0.05: our own encoder had already removed it | **0** | **0** |
| Moving grain, strong, encoded with x264's grain setting | 106 Mbps | 4.7 | 0.5, as blotches | 0.6 |
| Still fine noise | 2.0 Mbps | 1.7 | **0** | **0** |
| **Still soft paper, with features 3 to 40 px across** | 1.5 Mbps | 3.3 | **2.1** | **2.9** |

So texture must be still, and coarse enough to survive. Bake it into the background picture. Grain also cannot be relied on to hide bands in a dark gradient: keep dark backgrounds flat, or keep the gradient short.

### 3.11 Text that moves slowly

Chromium places text at quarter-pixel steps sideways, but only at **whole pixels up and down**. A slow push on a page of text therefore makes each line hop at a different moment.

| Slow push from 100% to 102.3% over eight lines | Typical wobble | Worst |
| --- | --- | --- |
| As it is | 0.28 px | 0.52 px |
| With `will-change: transform` | 0.01 px, but 8% softer, and it does nothing in the canvas way | 0.04 px |
| **With a tilt of 0.03 degrees** | **0.02 px**, in both ways of capturing | 0.06 px |

The tilt cannot be seen: half a pixel at the edge of the frame. We then ran the patch from section 4.4 inside the real engine, on the desk demo. Frames at rest: 38 of 38 unchanged to the last byte. One camera landing: the biggest jump of a line in a single frame fell from 0.76 to 0.46 px, and the last steps before the stop became 0.1 px or less. So this is polish, not a rescue. That demo has only 9 slow frames in 726, because our rule is that text holds still.

### 3.12 A whole film

A 10-minute film, 18,000 frames, light scenes, no reused frames, 26% of frames fast. [C]

| Setting | CPU hours | On four free cores |
| --- | --- | --- |
| Today: eight screenshots for each fast frame | 3.4 | 52 min |
| Canvas blur, eight moments | 2.1 | 32 min |
| Canvas blur, twenty-four moments | 3.0 | 45 min |
| Busiest scene throughout, 4K, no blur | 16 | 4 h |

---

## 4. Code to paste

Every block here and in Appendix A was run as printed on 24 December 2026. We changed nothing in the repository.

### 4.1 The 4K fix

The browser must be told the density when it starts, because the studio takes its pictures through its own connection. In `engine/render.mjs` (two places) and `tools/stills.mjs` (one place):

```js
const b = await chromium.launch({ args: [...CHROME, `--force-device-scale-factor=${scale}`] });
// keep deviceScaleFactor: scale in newPage as it is
```

Checked: 3840 x 2160 for landscape, 2160 x 3840 for vertical, 2560 x 1440 with `--scale 1.3333`, and contact-sheet tiles still 480 x 270. `stills.mjs` works out its density after the browser has started, so it has to decide first or start the browser a second time. A second fix, `Emulation.setDeviceMetricsOverride` on the same connection, also gives 4K but stays landscape when the page turns vertical. Do not use it.

### 4.2 Motion blur in a canvas

In `player.html`, put the stage inside a canvas:

```html
<canvas id="cv" content="drawable"><div id="stage" drawable><div id="fx"></div><div id="over"></div></div></canvas>
```

Before `window.__ready = true`:

```js
const cv = document.getElementById('cv'), stage = document.getElementById('stage'), density = +(q.get('density') || 1);
Object.assign(cv, { width: ep.W * density, height: ep.H * density }); cv.style.cssText = `display:block;width:${ep.W}px;height:${ep.H}px`;
const cx = cv.getContext('2d');                                     // { colorType: 'float16' } for photographs and soft gradients
const painted = () => new Promise(ok => { cv.addEventListener('paint', ok, { once: true }); cv.requestPaint(); });
window.__blur = async times => {                                    // one finished frame made from many moments
  let moved = false;
  for (let k = 0; k < times.length; k++) {
    moved = await window.__seek(times[k]) || moved;
    for (const c of stage.querySelectorAll('canvas:not([content])')) c.setAttribute('content', 'drawable');   // or 3D and charts come out blank
    await painted();
    cx.globalAlpha = 1 / (k + 1); cx.drawElementImage(stage, 0, 0); // running average
  }
  cx.globalAlpha = 1; return moved;                                 // false: same picture as last time, reuse it
};
```

In the renderer: `n` moments spread over half a frame, kept inside the scene as `clampTo` does today, then one screenshot.

```js
const times = Array.from({ length: n }, (_, k) => clampTo((f + ((k + 0.5) / n - 0.5) * 0.5) / fps, f));
const changed = await page.evaluate(ts => __blur(ts), times);
```

For 4K, pass `density=2`: the page is drawn sharp at double size. The names changed during 2026. Older articles say `layoutsubtree` and `texElementImage2D`. The names that work are `content="drawable"`, `drawable`, `requestPaint`, `drawElementImage` and, for WebGL, `texElementSubImage2D`. [P]

### 4.3 A draft encoder that needs no screenshots

```js
import { Output, Mp4OutputFormat, BufferTarget, CanvasSource, Quality } from 'mediabunny';
const out = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() });
const src = new CanvasSource(cv, { codec: 'avc', fullCodecString: 'avc1.640028', quality: new Quality({ bitrate: 50e6 }) });
out.addVideoTrack(src, { frameRate: 30 }); await out.start();
for (let i = 0; i < frames; i++) { await __blur([i / 30]); await src.add(i / 30, 1 / 30); }
await out.finalize();                                               // out.target.buffer is the MP4
```

For 1440p use `avc1.640032`, for 4K `avc1.640033`. For a master with full colour use `WebMOutputFormat`, codec `vp9`, `vp09.01.40.08.03` and `new Quality({ quantizer: 12 })`.

**Colour trap.** Chrome writes full-range colour. When ffmpeg converts the file, say so, or the picture turns grey: `scale=in_color_matrix=bt709:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p`.

### 4.4 Text that does not wobble under a moving camera

In `engine/runtime.js`. Read the camera's moves from the timeline once, at the end of `mount` (after line 176). Then turn the world by three hundredths of a degree more while a move is running (line 183):

```js
this.camMoves = gsap.getTweensOf([this.cam, this.driftV]).map(w => [w.startTime(), w.startTime() + w.duration()]);   // once
const steady = this.camMoves?.some(([a, b]) => t > a && t < b) ? 0.03 : 0;                                           // in apply(t)
// ... rotate(${c.rot + steady}deg) ...
```

Chromium then stops snapping lines of text to whole pixels. Three details matter:

- Take the answer from the timeline, never from "did the camera move since the last frame". Chunks are rendered separately and have no last frame.
- Add the tilt to the camera's own angle, not only when that angle is zero. Papers on the desk are tilted and the camera turns back by the same amount, which makes the sum zero again.
- 0.015 degrees is not enough. 0.03 is.

### 4.5 A live page on a 3D screen

```js
// live-screen.js   el is a child of the WebGL canvas: <canvas id="cv" content="drawable"><div id="screen" drawable>...</div></canvas>
import { HTMLTexture, SRGBColorSpace, LinearFilter, MeshBasicMaterial } from 'three';          // r188
export function liveScreen(canvas, el) {
  const map = new HTMLTexture(el); map.colorSpace = SRGBColorSpace; map.minFilter = LinearFilter; map.anisotropy = 8;
  const glass = new MeshBasicMaterial({ map, toneMapped: false });
  glass.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>',                          // r188 forgets to decode page colours
    'vec4 hx=texture2D(map,vMapUv);hx.rgb=mix(pow((hx.rgb+.055)/1.055,vec3(2.4)),hx.rgb/12.92,vec3(lessThanEqual(hx.rgb,vec3(.04045))));diffuseColor*=hx;'); };
  const refresh = async () => { await new Promise(ok => { canvas.addEventListener('paint', ok, { once: true }); canvas.requestPaint(); }); map.needsUpdate = true; };
  return { glass, refresh };                                           // each frame: change the page, await refresh(), render
}
```

Checked with three flat colours on a plane: 27, 243 and 192 came back as 27, 243 and 192. Without the replaced line, r188 washes page colours out: ink that should be 27 came out as 89. Draw the page at twice the size it will have on screen, because the texture has no smaller copies to fall back on.

### 4.6 A page turn between two live scenes

```js
// page-turn.js   <canvas id="cv" width="1920" height="1080" content="drawable"><div drawable>old scene</div><div drawable>new scene</div></canvas>
import list from 'gl-transitions/gl-transitions.json';                 // bundle once with esbuild, like the studio's other libraries
export function pageTurn(canvas, from, to, name) {
  const W = canvas.width, H = canvas.height, T = list.find(t => t.name === name), gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }), prog = gl.createProgram();
  const add = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); };
  add(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 _uv;void main(){gl_Position=vec4(p,0.,1.);_uv=p*.5+.5;}');
  add(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 _uv;uniform sampler2D from,to;uniform float progress,ratio;
    vec4 getFromColor(vec2 u){return texture2D(from,vec2(u.x,1.-u.y));} vec4 getToColor(vec2 u){return texture2D(to,vec2(u.x,1.-u.y));}
    ${T.glsl}
    void main(){gl_FragColor=transition(_uv);}`);
  gl.linkProgram(prog); gl.useProgram(prog); gl.viewport(0, 0, W, H);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 4, 4, -1]), gl.STATIC_DRAW);   // one big triangle covers the frame
  const p = gl.getAttribLocation(prog, 'p'), at = n => gl.getUniformLocation(prog, n); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const tex = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]); return t; });
  gl.uniform1i(at('from'), 0); gl.uniform1i(at('to'), 1); gl.uniform1f(at('ratio'), W / H);
  const kind = { float: 'uniform1f', int: 'uniform1i', bool: 'uniform1i', vec2: 'uniform2fv', vec3: 'uniform3fv', vec4: 'uniform4fv', ivec2: 'uniform2iv' };
  for (const k in T.defaultParams || {}) gl[kind[T.paramsTypes[k]]](at(k), T.paramsTypes[k] === 'bool' ? +T.defaultParams[k] : T.defaultParams[k]);
  return async k => {                                                  // k runs from 0 to 1. First move both scenes to the right moment, then call this
    await new Promise(ok => { canvas.addEventListener('paint', ok, { once: true }); canvas.requestPaint(); });
    [from, to].forEach((el, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, el, { width: W, height: H }); });
    gl.uniform1f(at('progress'), k); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));   // wait until it is drawn
  };
}
```

Use: `const turn = pageTurn(cv, oldScene, newScene, 'BookFlip')`, then `await turn(k)` for each frame. At 0 the frame is exactly the old scene and at 1 exactly the new one, so there is no jump at either end. The other names we recommend are in section 3.9.

### 4.7 Physics, worked out once

```js
// bake.mjs   npm i @dimforge/rapier3d-compat
import R from '@dimforge/rapier3d-compat'; await R.init({});
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function bakeCoins(n, seconds, { fps = 30, steps = 4, seed = 7 } = {}) {
  const rnd = seeded(seed), w = new R.World({ x: 0, y: -29.4, z: 0 }), F = Math.round(seconds * fps), out = new Float32Array(F * n * 7);   // three times real gravity: small things look quick
  w.timestep = 1 / (fps * steps); w.createCollider(R.ColliderDesc.cuboid(20, 0.1, 20).setTranslation(0, -0.1, 0).setFriction(0.8));
  const coins = Array.from({ length: n }, (_, i) => {                  // CCD stops thin coins from falling through each other
    const b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation((rnd() - 0.5) * 2, 2 + i * 0.18, (rnd() - 0.5) * 2).setRotation({ x: rnd() * 0.3, y: rnd(), z: rnd() * 0.3, w: 1 }).setCcdEnabled(true));
    w.createCollider(R.ColliderDesc.roundCylinder(0.05, 0.45, 0.02).setRestitution(0.15).setFriction(0.6).setDensity(8), b); return b; });
  for (let f = 0; f < F; f++) { for (let k = 0; k < steps; k++) w.step();
    coins.forEach((b, i) => { const t = b.translation(), q = b.rotation(); out.set([t.x, t.y, t.z, q.x, q.y, q.z, q.w], (f * n + i) * 7); }); }
  return out;                                                          // coin i in frame f starts at (f * n + i) * 7: x, y, z, then its turn in four numbers
}
```

200 coins for 5 seconds: 3 to 4 CPU seconds, 840 KB, and the same bytes on the second run. The same table can drive three.js, Blender or flat pictures.

---

## 5. Fifteen techniques that make code-made video look expensive

Each one was run here, or is already in our kit. "Cost" is CPU time per frame on top of a plain page, unless it says once. What makes them look expensive is restraint: **two or three per film**, chosen because the story needs them.

### 1. A real camera shutter

- **On screen:** fast moves smear like film. Slow ones stay crisp.
- **How:** section 4.2. Sixteen moments over half a frame, twenty-four for a deep zoom.
- **Library:** none. The browser's own `drawElementImage`.
- **Cost:** 330 ms extra at eight moments, about 990 at twenty-four, only on fast frames.
- **Trap:** never average across a cut, and never blur the mouse pointer in a lesson.

### 2. One camera that travels, then rests

- **On screen:** the film is one wide wall. The camera goes from place to place, and the next place is already in view before it arrives. Then everything stops for at least two seconds.
- **How:** build all the places in one world. Fly with `d3.interpolateZoom([x, y, width], [x2, y2, width2])`. If you only zoom, tween the logarithm of the zoom, so that every tenth of the move grows the picture by the same share.
- **Why it matters:** with a plain zoom and pan to 6x, the target first swings out to 1.8 times its starting distance, and the viewer loses it. With d3's path it never swings out at all. [M] Below about 2x the difference is nothing.
- **Depth:** the far layer moves one fifth as fast as the camera, and one blurred object close to the lens six times as fast. [V]
- **Library:** GSAP, `d3-interpolate`. **Cost:** none.
- **Trap:** one idea per move. A camera that is always moving is as tiring as one that never does. For lines of text add the tilt in 4.4.

### 3. The object carries the cut

- **On screen:** a card in a list opens and becomes the next scene. A bank turns into a coin. Nobody notices a cut.
- **How:** lay out the next scene at its full size on top, and reveal it from the card's own box:

```js
const r = card.getBoundingClientRect();
tl.fromTo(next, { clipPath: `inset(${r.top}px ${1920 - r.right}px ${1080 - r.bottom}px ${r.left}px round 26px)` },
                { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.7, ease: 'power3.inOut' }, t);
```

- To let a word travel too, use `Flip.getState(el, { props: 'fontSize,color' })`, change the class, then `Flip.from(state, ...)`. Shapes use `tl.to('#bank', { morphSVG: '#coin' })`.
- **Library:** GSAP with Flip and MorphSVG, already bundled. **Cost:** nothing measurable.
- **Traps:** Flip mixes colours along a straight line, so white to dark green goes through mud. Switch the colour in the first tenth of a second. MorphSVG looks lumpy when the two shapes have different numbers of parts (six pieces of bank into one coin). Draw the shapes with matching parts, take 0.4 s, and let blur hide the middle.

### 4. The page turns, or tears

- **On screen:** the old scene is a sheet of paper. It curls, folds or rips, and the new scene is already alive underneath.
- **How:** section 4.6. `BookFlip` for a new chapter, `PaperTear` for "that was wrong", `PaperFold` for a letter that gets put away.
- **Library:** gl-transitions 3.9.0. **Cost:** 97 to 168 ms, for about 20 frames.
- **Trap:** two kinds per film at most. Give it a paper sound, placed on the loudest moment of the rip.

### 5. A live app on a screen you could touch

- **On screen:** a phone or laptop stands on a desk. The portfolio on it is real page, numbers still counting, reflections moving over the glass. Then it turns flat to the camera and we are inside the app.
- **How:** section 4.5: a page as the texture of a plane, set into a device model. Our `stage3d` kit has the devices.
- **Library:** three.js r188 `HTMLTexture`. **Cost:** 325 ms in all with the colour fix, 1080p.
- **Trap:** tilt is for the entrance. Nobody should have to read at an angle (file 10, section 5.1). Show no real broker account: use the made-up one, with its label.

### 6. A hero object with its own shadow

- **On screen:** one gold bar, one vault door, one coin, as if photographed for a magazine, standing on our page.
- **How:** Blender Cycles with a transparent background and a shadow-catching floor. `studio/blender/kit.py` does both. To go further: round every edge a little, vary the roughness with an ambientCG map (`Fingerprints009`, `SurfaceImperfections017`), light with one large soft lamp plus a Poly Haven studio picture (`studio_small_09`, 1.6 MB at 1k), open the lens to f/1.4 to f/2.8.
- **Library:** `bpy` 5.3.1. **Cost:** 22 s once at 480 px, 170 s at 1080p.
- **Trap:** an object without its shadow looks like clip art. Never cut the shadow off. Bloom and glow do not make it look better.

### 7. Things that fall like things

- **On screen:** 200 coins pour into two unequal piles. That is the chart.
- **How:** section 4.7. Work the fall out once, store it, look it up by frame. Let the pile end in a tidy shape by easing the last half second to exact positions, if people have to count.
- **Library:** Rapier 0.21. **Cost:** 3 to 4 s once for 200 coins and 5 seconds.
- **Trap:** the number must be true. Say what one coin stands for, on screen.

### 8. Torn paper and old prints

- **On screen:** an engraving of a harbour, turned into newspaper dots, torn out by hand, laid on a field of solid colour next to one huge word. It moves in steps, like stop motion.
- **How:** take a public-domain print from the Cleveland Museum or the Art Institute of Chicago. Appendix A.1 turns it into dots or two colours and tears its edge, in 1.5 CPU seconds. Move it on every third frame: `Math.floor(t * 10 + 1e-6) / 10` at 30 frames a second, or every second frame with 15. Not 12: that holds some frames for two and some for three, and it limps. [M]
- **Library:** NumPy and Pillow, then the DOM. **Cost:** none per frame.
- **Trap:** the same paper edge done live with an SVG filter costs 185 ms on every frame. And credit the picture in the description, even though CC0 does not ask for it: it is good manners and it shows we did not generate it.

### 9. Type as the picture

- **On screen:** one word fills the frame. The letters themselves act: "SQUEEZED" gets narrower, "HEAVY" gets heavier, "OLD" crumbles.
- **How:** variable fonts and `tl.fromTo(el, { fontVariationSettings: '"wdth" 100, "wght" 500' }, { fontVariationSettings: '"wdth" 25, "wght" 900' })`. Same axes, same order, on both sides. Let one axis mean one thing. SplitText with `mask: 'lines'` for the entrance.
- **Fonts:** Google Sans Flex (width 25 to 151, weight 1 to 1000), Anybody (width 50 to 150), Science Gothic (width 50 to 200), Fraunces (soft and wonky axes), Redaction 10 to 100 (the same serif, more and more broken).
- **Cost:** none. **Trap:** give the word its own box, or everything beside it moves. Never animate an axis while somebody should be reading.

### 10. A pen that arrives before the line

- **On screen:** a real nib circles a number. The line grows behind it, thick on the curve, thin on the way out. For a second it wriggles, then it is still.
- **How:** `getStroke(points.slice(0, n))` from perfect-freehand, and put the pen at point `n`. Slow down in the corners. For the wriggle, draw three versions from three seeds and change them 8 times a second, for one second only.
- **Library:** perfect-freehand 1.2.3, Rough.js 4.6.6. The marker look has this. **Cost:** none measurable.
- **Trap:** marks must touch what they mark. Work out the position from the word's own box, never by eye.

### 11. A chart that is told, not shown

- **On screen:** the axis arrives alone, and the voice says what it is. The line grows at the speed of the sentence, carrying its own value at the tip. Then the axis stretches, because the next number does not fit. That stretch is the shock.
- **How:** d3 scales. Tween a plain object that holds the axis limits, `tl.to(axis, { max: 330 })`, and redraw the chart from it in `s.onFrame`. Grey for context, one colour for the story, labels on the lines and no legend.
- **Library:** d3 7.9. **Cost:** about 55 ms in all.
- **Trap:** ready-made chart libraries animate on their own clock. Do not use them in a frame-by-frame renderer.

### 12. Text that edits itself

- **On screen:** a woolly email. The weak words turn red and vanish. The words worth keeping travel to their new places. The new words arrive in green. In five seconds the viewer has seen what "tighten this" means.
- **How:** Appendix A.3, 20 lines: match the two versions word by word, lay both out, move what matches. For code, Shiki's Magic Move does the matching when the film is built (Appendix A.6), so the page itself needs no library.
- **Library:** GSAP. For code, `@shikijs/magic-move` 4.8.2. The old name, `shiki-magic-move`, was retired in June 2026 and most articles still use it. **Cost:** nothing measurable.
- **Trap:** if fewer than a fifth of the words survive, do not use it: words fly everywhere. Show the two versions side by side.

### 13. Focus that moves

- **On screen:** a card in front, sharp, with the building behind it blurred. The voice says "but who really holds the shares?", and the focus slides back.
- **How:** give each layer a distance and the lens a focus distance. Blur near things faster than far ones, as a real lens does:

```js
const blur = (d, f) => Math.min(40, d < f ? 42 * (f - d) / d : 9 * (d - f) / f);    // px at 1080p
tl.to(lens, { f: 2.4, duration: 0.9, ease: 'power2.inOut' }, t);
s.onFrame(() => layers.forEach(l => { const b = blur(l.d, lens.f); l.el.style.filter = b < 0.3 ? 'none' : `blur(${b.toFixed(2)}px)`; }));
```

- **Library:** none. **Cost:** about 100 ms with two large layers.
- **Trap:** two layers, three at most. Text at 1 to 3 px of blur looks like a mistake: pass through that range quickly.

### 14. Light from a window

- **On screen:** warm light falls across the page in four soft panes and drifts a little. The flat page becomes a place.
- **How:** Appendix A.4. Draw the panes once, soften them once, save them as one small picture, and slide it.
- **Library:** none. **Cost:** 63 to 68 ms. The obvious way (`mix-blend-mode: multiply`) costs 213 for the same look.
- **Trap:** put it under the text, or black letters turn brown in the shade. Use the same light direction as the shadows of the sprites. One scene in five, not all of them.

### 15. One paper, one grade

- **On screen:** web page, old print, Blender object and screenshot all look as if the same camera filmed them on the same afternoon.
- **How:** first, one still paper texture with features 3 to 40 px across, as the background picture (Appendix A.5). Second, one colour look over the finished film: `lut3d=look.cube:interp=tetrahedral` in ffmpeg. Appendix A.2 writes the file: softer whites, slightly lifted blacks, warm light, cool shade.
- **Library:** ffmpeg. **Cost:** 59 ms for the look, none for the paper.
- **Trap:** moving film grain does not survive YouTube (section 3.10). Leave out grain, vignettes and light leaks. Do not grade a film whose point is the exact colour of somebody's interface.

**Four finishing habits that cost nothing** [H]: exits are quicker than entrances. Numbers use tabular figures, so they do not shake while they count. Every sound sits on the loudest moment of its own wave, not on its start (file 11). And before a full render, look at one still per beat on a contact sheet.

---

## 6. Drawing one frame at a time: what goes wrong

The rule under all of these: **a frame is a function of its time and nothing else.** No clock, no memory, no luck. Chunks are drawn by separate browsers, in any order.

| Trap | What you see | Do this |
| --- | --- | --- |
| Your own browser connection does not know the page density | "4K" files that are 1080p | Section 4.1 [M] |
| Text snaps to whole pixels up and down | Lines hop during slow camera moves and at every soft landing | Section 4.4 [M] |
| A clock inside the page: `requestAnimationFrame`, timers, CSS transitions, GIFs, `<video>` | Speed depends on how busy the machine is | Everything on the paused timeline. Turn video into numbered pictures first [V] |
| Unseeded chance: `Math.random`, `gsap.utils.random`, `random()` in a tween, `Date.now` | Things jump where two chunks meet | A seeded function, one seed per element [V] |
| "Did it change since the last frame?" | A jump at the first frame of a chunk | Work it out from the timeline |
| `repeat: -1` | A timeline without an end | A counted repeat: `Math.max(0, Math.floor(total / cycle) - 1)` [V] |
| Tweens on `left`, `top`, `width`, `fontSize`, `letterSpacing` | Slow moves stutter, because boxes land on whole pixels | `transform`, or `clip-path` as in technique 3 [V] |
| `from({ opacity: 0 })` on something the CSS already hides | It never appears | `fromTo`, with the end written out [V] |
| Two tweens on one property at the same time, or `+=` with two writers | A different result after a jump in time | One writer per property [V] |
| Several `fromTo` on one element | It starts in the wrong state | `immediateRender: false` on all but the first [V] |
| A chain of MorphSVG tweens | Played backwards, edges differ by a hair (0.1% of pixels) | Harmless for us, because every chunk plays forwards. Do not compare a scrubbed still with a rendered frame [M] |
| A curve measured before its path is set | A line with no length, or drawn at once | Set `d` first, then `getTotalLength()` [V] |
| Round line ends on a hidden line | A dot before the line starts | A dash slightly longer than the path: `stroke-dasharray: 100 120`, offset 110 [V] |
| Fonts that load late | The first frames in Arial, and every box the wrong width | Load every face, wait for `document.fonts.ready`, then measure. `player.html` does this [M] |
| **A font name with a typo, or a face that is not in `fonts.css`** | Text in Times, and no error. `document.fonts.check()` even answers `true` for a font that does not exist, and `load()` returns an empty list | Compare the first family of every text on screen with the families in `document.fonts`. Our player also hides load errors (`.catch(() => {})`, line 33). We checked four finished films: all clean. Add the check to `lint.mjs` [M] |
| 3D textures that load late | A black first frame | Load, render once, throw it away, then start [V] |
| A canvas inside the page, in the canvas way | An empty hole | `content="drawable"` on it [M] |
| `preserve-3d` cards that overlap, in the canvas way | Wrong card in front | three.js, or one card per layer [M] |
| `will-change` on something the camera enlarges | Soft text | Remove it [V, M] |
| Blur across a cut | Two scenes in one frame | Keep every moment inside its own scene. Our `clampTo` does [M] |
| Colour: full range, limited range, the older JPEG matrix, missing tags | Grey blacks, dull reds | Say both sides in every ffmpeg `scale`, and tag the file BT.709 [M] |
| Web page as a 3D texture | Washed-out colour | Section 4.5 [M] |
| Physics worked out while drawing | A different pile in every chunk | Bake it [M] |
| Many WebGL canvases | The oldest one goes blank | One renderer that copies into plain canvases, as `stage3d` does [H] |
| Missing media that only warns | A silent hole in the film | Treat every page error and every 404 as a failed render. HyperFrames' default lets it pass: use `--strict` there [V] |

**A test worth keeping in the gate.** Draw 16 frames spread over the film, forwards, then the same 16 backwards, and compare the bytes. A difference means something remembers. Appendix A.7 is that test, ready for `studio/tools/`. Both look films passed, in 15 and 24 seconds on the clock.

---

## 7. Every library checked

Versions, dates and downloads come from npm, PyPI or GitHub releases, stars from GitHub, all read on 24 December 2026. "npm a week" is blank for Python tools and programs. Stars show fame, not fit.

### 7.1 Whole video engines

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| Remotion | 4.0.551, 2026-12-21 | Own licence | 81.0k | 4.5M | **No** | React. No faster here. The licence costs money as soon as a company has more than three people. Its documentation is worth reading for ideas |
| HyperFrames | 0.10.66, 2026-12-23 | Apache-2.0 | 112.4k | 1.7M | **Borrow** | Same idea as our studio, open licence, 452 blocks. Take mechanisms, not the look |
| Motion Canvas | 3.17.2, 2024-12-14 | MIT | 21.5k | 23.6k | **No** | No release for two years |
| Revideo | 0.11.0, 2026-07-10 | MIT | 4,302 | 120.1k | **No** | A fork of Motion Canvas, alive again, now under Midrender. Small community, a new language of scenes to learn |
| Theatre.js | 0.7.2, 2024-05-19 | Apache-2.0 | 13.4k | 61.7k | **No** | Its page says 1.0 is "around the corner". Nothing public has moved since August 2024 |
| Manim CE | 0.22.1, 2026-10-27 | MIT | 44.8k |  | **Rarely** | The best tool when a formula is the story. Install from conda-forge |
| ManimGL | 1.7.2, 2024-12-13 | MIT | 98.0k |  | **No** | The tool of 3Blue1Brown, made for one person. No release since December 2024 |
| Diffusion Studio core | 4.0.3, 2025-11-30 | MPL-2.0 | 1,254 | 1,001 | **No** | A library for building editors. Little used |
| Etro | 0.14.1, 2026-08-12 | GPL-3.0 | 1,159 | 1,353 | **No** | GPL-3.0, tiny |
| MoviePy | 2.2.1, 2025-05-21 | MIT | 15.4k |  | **No** | ffmpeg does the same for us with less in between |

### 7.2 Motion and shapes

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| GSAP | 3.15.1, 2026-11-04 | GSAP standard, free | 32.8k | 8.9M | **Keep** | Free with every plugin since 2025. A paused timeline can be moved to any time |
| anime.js | 5.1.0, 2026-12-16 | MIT | 76.4k | 1.1M | **No need** | Good and MIT. It gives us nothing GSAP lacks |
| Motion | 15.0.3, 2026-12-15 | MIT | 37.2k | 39.3M | **No** | Made for interfaces that react to people. A film needs one long timeline, which is what GSAP is good at |
| Rive | 2.61.0, 2026-12-17 | MIT | 1,080 | 1.9M | **No** | Characters are drawn in its own editor. Nothing in our lanes needs one |
| lottie-web | 5.13.0, 2025-05-21 | MIT | 33.3k | 10.9M | **Rarely** | For one ready-made animation. No release since May 2025. Mind the licence of public files (9.3) |
| dotLottie web | 0.85.0, 2026-12-22 | MIT | 984 | 2.9M | **Rarely** | The newer player from LottieFiles |
| flubber | 0.4.2, 2018-03-01 | MIT | 7,054 | 175.7k | **No** | Last release 2018. MorphSVG does this better and is bundled |
| SplitType | 0.3.4, 2023-10-22 | ISC | 739 | 76.5k | **No** | Last release 2023. GSAP SplitText replaces it |
| Splitting | 1.1.0, 2024-05-31 | MIT | 1,790 | 8,507 | **No** | SplitText replaces it too |
| opentype.js | 2.0.2, 2026-12-12 | MIT | 5,070 | 5.9M | **Keep** | Turns letters into outlines: for letters that are cut, filled or built in Blender |
| perfect-freehand | 1.2.3, 2026-02-01 | MIT | 5,909 | 5.6M | **Keep** | Pen strokes with pressure, from any list of points |
| Rough.js | 4.6.6, 2023-11-20 | MIT | 21.7k | 31.2M | **Keep** | Takes a seed, so sketchy shapes stay the same from frame to frame |
| rough-notation | 0.5.1, 2020-10-30 | MIT | 9,796 | 141.9k | **No** | Last release 2020 and it animates on its own clock. Our `marks.js` does it on the timeline. It is in `studio/package.json` and nothing imports it: remove it |
| Paper.js | 0.17.0, 2026-11-03 | MIT | 15.3k | 306.7k | **Rarely** | For cutting and joining vector shapes |
| Penrose | 3.3.1, 2026-08-30 | MIT | 8,035 | 1,128 | **Rarely** | Geometry and set diagrams from a few lines of text |
| NumberFlow | 0.6.2, 2026-07-18 | MIT | 7,914 | 3.4M | **No** | Pretty rolling numbers, on the browser clock. We have our own |
| Pretext | 1.0.0, 2026-10-14 | MIT | 51.2k | 2.4M | **Rarely** | Measures wrapped text without laying out a page. Useful for lint, not for drawing |

### 7.3 3D

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| three.js | 0.188.0, 2026-12-21 | MIT | 122.2k | 46.5M | **Keep** | Runs on the software renderer. `HTMLTexture` needs our colour fix |
| React Three Fiber | 9.8.2, 2026-10-14 | MIT | 34.6k | 9.7M | **No** | React around the same three.js |
| drei | 10.7.9, 2026-09-25 | MIT | 10.3k | 6.4M | **No** | Same reason. Good source to read for ideas |
| postprocessing | 6.39.6, 2026-11-01 | Zlib | 3,138 | 2.0M | **No** | This version does not accept three r188. three.js has the passes we need |
| n8ao | 2.1.2, 2026-12-17 | CC0-1.0 | 536 | 1.6M | **Rarely** | Contact shading. Half size only: full size is twice the price for no visible gain |
| three-gpu-pathtracer | 0.0.31, 2026-12-09 | MIT | 2,209 | 241.7k | **No** | Path tracing on a pretended graphics card. Blender does it properly |
| troika-three-text | 0.54.0, 2026-11-25 | MIT | 2,017 | 6.6M | **Rarely** | Sharp text in 3D. Cannot read woff2 |
| three-bvh-csg | 0.0.19, 2026-11-24 | MIT | 973 | 323.5k | **Rarely** | Cuts holes in shapes, live |
| three.quarks | 0.18.0, 2026-11-17 | MIT | 1,509 | 131.1k | **No** | Particles. We have no use for sparks |
| Blender as a module (`bpy`) | 5.3.1, 2026-12-08 | GPL-3.0 |  |  | **Keep** | The best pictures this machine can make. The code is GPL, the pictures are ours |
| MCP for Blender | 2.0.0, 2026-09-16 | MIT | 40.7k |  | **No** | Drives a Blender window by chat. Our scripts are repeatable, a chat is not |
| Mitsuba 3 | 3.10.0, 2026-12-23 | Not checked | 3,067 |  | **No** | A research renderer. No reason to leave Cycles |

### 7.4 2D drawing and shaders

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| PixiJS | 8.24.0, 2026-12-18 | MIT | 49.3k | 2.1M | **No** | Fast on a graphics card. Here a plain canvas is enough |
| p5.js | 2.4.0, 2026-11-11 | LGPL-2.1 | 24.6k | 176.7k | **No** | For sketching and teaching. LGPL |
| CanvasKit (Skia) | 0.42.0, 2026-08-18 | BSD-3 | 11.1k | 4.3M | **No** | The browser already contains Skia |
| skia-canvas | 4.0.2, 2026-12-03 | MIT | 2,640 | 285.4k | **No need** | Drawing without a browser. We have one |
| Satori | 0.67.1, 2026-12-18 | MPL-2.0 | 14.3k | 9.9M | **No need** | Turns simple HTML into SVG where there is no browser |
| Takumi | 2.23.2, 2026-12-12 | MIT or Apache-2.0 | 3,297 | 1.2M | **No need** | The same, in Rust |
| resvg-js | 2.6.2, 2024-03-26 | MPL-2.0 | 2,024 | 9.9M | **No need** | SVG to PNG. No release since March 2024 |
| gl-transitions | 3.9.0, 2026-12-22 | MIT | 2,310 | 14.0k | **Add** | 501 transitions, tested between live pages (3.9) |
| Paper Shaders | 0.0.84, 2026-12-02 | Apache-2.0 | 4,259 | 1.8M | **Rarely** | Moving backgrounds as shaders. Easy to overuse |
| OGL | 1.0.11, 2025-01-27 | Unlicense | 4,799 | 1.1M | **No need** | A small WebGL layer. No release since January 2025 |
| LYGIA | 1.4.1, 2026-02-07 | Prosperity (non-commercial) | 3,620 | 3,010 | **Never** | Its licence forbids commercial use without paying |
| culori | 4.0.2, 2025-06-27 | MIT | 1,277 | 8.1M | **Rarely** | Colour mixing that does not go through mud |

### 7.5 Charts and diagrams

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| d3 | 7.9.2, 2026-11-03 | ISC | 114.2k | 37.9M | **Keep** | Every mark is ours, so every mark can follow the voice |
| d3-sankey | 0.12.3, 2019-09-02 | BSD-3 | 945 | 32.9M | **Keep** | Money flows. Finished, so its age does not matter |
| Observable Plot | 0.6.19, 2026-11-05 | ISC | 5,471 | 1.4M | **Rarely** | Quick look at new data before drawing the real chart |
| ECharts | 6.1.0, 2026-05-19 | Apache-2.0 | 68.0k | 12.7M | **No** | Animates on its own clock, looks like a dashboard |
| Vega | 6.4.3, 2026-12-16 | BSD-3 | 12.1k | 2.8M | **No** | Same reason |
| Vega-Lite | 6.5.0, 2026-10-08 | BSD-3 | 5,592 | 2.8M | **No** | Same reason |
| visx | 4.0.0, 2026-06-11 | MIT | 21.1k | 87.9k | **No** | React |
| Lightweight Charts | 5.4.0, 2026-12-09 | Apache-2.0 | 18.5k | 1.8M | **Rarely** | A faithful price chart. It must show credit to TradingView |
| Mermaid | 13.0.0, 2026-12-16 | MIT | 91.6k | 31.2M | **Old decks only** | Reads as a default diagram at once |
| D2 | 0.12.0, 2026-12-19 | MPL-2.0 | 26.3k | 206.3k | **Rarely** | Another diagram language, for handouts. Its npm package moved from `@terrastruct/d2` to `@d2lang/d2` |
| dagre | 3.1.5, 2026-12-11 | MIT | 5,894 | 10.8M | **Add when needed** | Places boxes and arrows. We draw them |
| elkjs | 0.12.2, 2026-11-25 | EPL-2.0 or GPL-3.0+ | 2,963 | 26.7M | **Rarely** | Stronger layout, bigger library |
| React Flow | 13.1.0, 2026-12-10 | MIT | 39.5k | 25.8M | **No** | For editors that people click |
| Excalidraw | 0.18.1, 2026-04-20 | MIT | 137.9k | 2.4M | **Rarely** | For a whiteboard James draws himself. Its shape libraries are MIT too |
| tldraw | 5.7.0, 2026-12-02 | Own licence | 51.9k | 552.9k | **No** | Needs a paid key in production |

### 7.6 Code, maths and print

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| Shiki | 4.8.2, 2026-12-22 | MIT | 14.0k | 47.0M | **Add** | Colours code with the same grammars as VS Code. Run it when the film is built |
| Magic Move for Shiki (`@shikijs/magic-move`) | 4.8.2, 2026-12-22 | MIT | 14.0k | 262.5k | **Borrow** | Its `/core` does the matching, our timeline the movement (A.6). **Renamed in June 2026:** `shiki-magic-move` 1.4.0 is retired |
| Code Hike | 1.1.0, 2026-03-17 | MIT | 5,408 | 59.5k | **No** | Lovely, and React |
| KaTeX | 0.19.1, 2026-10-23 | MIT | 20.6k | 52.1M | **Keep** | Formulas on a slide |
| MathJax | 4.1.3, 2026-07-03 | Apache-2.0 | 11.0k | 283.9k | **No need** | KaTeX is enough |
| Typst | 0.15.2, 2026-11-05 | Apache-2.0 | 58.1k |  | **Rarely** | Handouts and PDF cheat sheets that look typeset |
| manim-web | 0.42.0, 2026-11-15 | MIT | 538 | 2,444 | **No** | A copy of Manim for the browser. 538 stars |

### 7.7 Maps

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| topojson-client | 3.1.0, 2019-11-06 | ISC | 245 | 13.9M | **Keep** | Unpacks the map files. Finished |
| world-atlas | 2.0.2, 2019-09-05 | ISC | 1,242 | 3.7M | **Keep** | Natural Earth in small files, from 2019. For borders that changed, take the newer file from Natural Earth itself |
| d3-geo-projection | 4.0.1, 2026-11-27 | ISC | 1,160 | 5.2M | **Add when needed** | A globe that unrolls into a flat map |
| versor | 1.0.1, 2026-11-26 | ISC | 38 | 6,513 | **Add when needed** | Turns a globe along the shortest way |
| globe.gl | 2.46.2, 2026-08-22 | MIT | 3,277 | 370.3k | **No** | A finished globe that looks like everybody else's |
| MapLibre GL | 6.23.1, 2026-12-21 | BSD-3 | 12.4k | 13.1M | **Rarely** | Street level. OpenStreetMap must be credited |
| deck.gl | 9.4.3, 2026-12-22 | MIT | 14.9k | 297.5k | **No** | For millions of points on a graphics card |

### 7.8 Physics

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| Rapier | 0.21.0, 2026-09-25 | Apache-2.0 | 6,460 | 24.6M | **Add** | Bake and look up (4.7) |
| Matter.js | 0.20.0, 2024-06-23 | MIT | 18.8k | 708.4k | **Rarely** | 2D only. No release since June 2024 |
| Planck | 1.5.1, 2026-10-12 | MIT | 5,336 | 259.1k | **No need** | 2D, well kept. Rapier has a 2D version too |
| cannon-es | 0.20.0, 2022-08-12 | MIT | 2,107 | 438.9k | **No** | Last release 2022 |

### 7.9 Files and recording

| Library | Newest version, date | Licence | GitHub stars | npm a week | Verdict | Why |
| --- | --- | --- | --- | --- | --- | --- |
| Mediabunny | 1.66.8, 2026-12-15 | MPL-2.0 | 7,685 | 9.7M | **Add** | Writes MP4 and WebM inside the browser. Its author replaced mp4-muxer and webm-muxer with it |
| mp4-muxer | 5.2.2, 2025-07-02 | MIT | 621 | 764.5k | **No** | Replaced by Mediabunny |
| webcodecs-encoder | 0.3.2, 2026-02-07 | MIT |  | 96 | **No** | 96 downloads a week |
| Playwright | 1.66.1, 2026-12-17 | Apache-2.0 | 103.3k | 201.4M | **Keep** | Drives Chromium for us |
| Puppeteer | 26.3.0, 2026-12-17 | Apache-2.0 | 96.0k | 15.5M | **No need** | The same job |
| rrweb | 2.4.2, 2026-12-23 | MIT | 20.6k | 7.4M | **See file 10** | Records a page as data |
| VHS | v2.0.0, 2026-12-04 | MIT | 21.7k |  | **See file 10** | Films a terminal from a script |
| asciinema player | 3.19.0, 2026-11-22 | Apache-2.0 | 2,942 | 305.8k | **See file 10** | Replays a terminal |

---

## 8. Licences of the tools

We are not lawyers. This is what the pages said on 24 December 2026.

| Tool | Licence | What it means for paid courses and monetised video |
| --- | --- | --- |
| **GSAP**, all plugins | Its own "standard no charge" licence, dated 30 April 2025, changed 30 May 2025 | Free, commercial use included. The company says "AI-generated code is not a 'Prohibited Use'". Forbidden only inside no-code animation builders that compete with Webflow. One small gap: "permitted uses" are "any website, web application, or digital interface". Rendered video is not named. We see no sign that anybody minds, but nobody has said so in writing |
| three.js, Rough.js, perfect-freehand, Shiki, Magic Move, gl-transitions, opentype.js, KaTeX, Manim CE | MIT | Free. Keep the licence text with the code |
| Two of the 501 gl-transitions | BSD | `InvertedPageCurl` is one (Hewlett-Packard, BSD 3-clause). Keep the notice in the code |
| d3, topojson, versor | ISC | Free, same as MIT in practice |
| HyperFrames and its blocks | Apache 2.0 | Free. If we copy a block, keep its notice and say that we changed it |
| Rapier, ECharts, Typst | Apache 2.0 | Free |
| Lightweight Charts | Apache 2.0 with a notice | Credit TradingView with a link. The option `attributionLogo` does it |
| Mediabunny, Satori, resvg-js | MPL 2.0 | Free. Changes to their own files must be shared. Our films are not touched by it |
| Blender, `bpy` | GPL 3 | "The GPL only applies to the Blender application and not the artwork you create with it" (Blender manual). Scripts that call `bpy` are GPL if we hand them out, so do not sell them as a course download under another licence |
| **Remotion** | Its own | Free for one person, companies of up to three, and non-profits. Then 25 USD a seat a month, or 0.01 USD a render with at least 100 USD a month for automated work. From version 5.0 founders and contractors count as people |
| **tldraw** | Its own | A paid key in production |
| **LYGIA** | Prosperity 3.0 | Not for commercial use without paying. A 30-day trial only |
| ffmpeg with x264 | GPL | Free to use. Matters only to people who ship ffmpeg inside a product |

---

## 9. Free material we may use commercially

**House rule:** every picture, sound, typeface and model gets a line in the film's `credits.json`: maker, licence, link (file 15).

### 9.1 3D models, light and surfaces

| Source | Licence | What is there | How to fetch |
| --- | --- | --- | --- |
| **Poly Haven** | CC0 | 1,006 studio and outdoor light pictures (HDRIs), 522 models, 877 surfaces | Free API, commercial use allowed since 18 July 2026. Send a unique `User-Agent`. `https://api.polyhaven.com/assets?t=models`, then `https://api.polyhaven.com/files/classic_laptop` gives the links (Blender, glTF, USD, FBX, 1k to 8k). Tested |
| **ambientCG** | CC0 | 2,971 surfaces, among them paper, card, metal, fingerprints and scratches | `https://ambientcg.com/api/v2/full_json?q=paper&include=downloadData`. Tested |
| The Base Mesh | CC0 | More than 1,250 plain everyday shapes. A good start for our own miniature look | By hand |
| TextureCan | CC0 | More than 650 surfaces | By hand |
| Kenney | CC0 | Game pieces in a toy style | By hand |
| Quaternius | CC0, or its own QAL (no reselling as they are) | Low-detail people, buildings, props | Read the licence on each kit |
| Blendkit (formerly BlenderKit) | Royalty Free or CC0, per item | Very large library | Royalty Free allows commercial films, not reselling the model |
| Khronos glTF samples | Different for each model, many CC BY 4.0 | Test objects with difficult glass and metal | Read each one and credit it |
| NASA 3D | "Generally not subject to copyright" | Spacecraft, Earth, Moon | Say thank you, and **never in a crypto film**. NASA says it will not appear to endorse any product, and adds: "This includes cryptocurrency" |
| ShareTextures | "Custom CC0 with specific restrictions" | | Skip it. That is not CC0 |

**Poly Haven models that fit our four lanes:** `CashRegister_01`, `classic_laptop`, `desk_lamp_arm_01`, `metal_office_desk`, `binder_notebook`, `clipboard`, `stationery_supplies`, `book_encyclopedia_set_01`, `alarm_clock_01`, `mantel_clock_01`, `wall_clock`, `Television_01`, `Camera_01`, `security_camera_01`, `Megaphone_01`, `korean_public_payphone_01`, `lightbulb_01`. **Light for objects:** 96 studio HDRIs, for example `studio_small_09` (1.6 MB at 1k, which is enough for reflections).

### 9.2 Old pictures for collage

| Source | Licence | Note |
| --- | --- | --- |
| **Cleveland Museum of Art** | CC0 on its open-access works | `https://openaccess-api.clevelandart.org/api/artworks/?q=ship&cc0=1&has_image=1&type=Print`. Tested: 58 prints of ships |
| **Art Institute of Chicago** | CC0, more than 50,000 pictures | `https://api.artic.edu/api/v1/artworks/search?q=stock+exchange&query[term][is_public_domain]=true&fields=id,title,image_id`, then `https://www.artic.edu/iiif/2/IMAGE_ID/full/843,/0/default.jpg`. Tested. It holds pieces of the Chicago Stock Exchange of 1894. The museum asks for a caption: artist, title, date, "The Art Institute of Chicago" |
| Library of Congress | "Free to use and reuse" sets, item by item | More than 100 sets of 25 to 50 pictures, among them signs, posters and maps |
| Rijksmuseum | Public domain or CC0, some CC BY 4.0 | Read the line under each picture |
| The Met | CC0 for works marked so | The website refused us today. Its GitHub page confirms the rule |
| Old Book Illustrations | Believed to be public domain | The pictures are fine. The texts are non-commercial. Check the original date |
| **rawpixel, free plan** | **Personal licence** | "You MUST NOT use them for any business or commercial purpose". Not for us |

### 9.3 Illustrations

| Source | Licence | Verdict |
| --- | --- | --- |
| Open Peeps, Humaaans, Open Doodles | CC0 | Allowed, but seen everywhere for years. Use only redrawn in our own line |
| unDraw | Free, no credit | Allowed by hand. **Its licence forbids automated searching and downloading, and any AI training**, so no agent may fetch it. It also shouts "template" |
| DrawKit | Free for commercial use, no AI training | Same remark |
| Storyset | Its terms, February 2022 | Not cleared: we could not find a plain rule on credit |
| Excalidraw shape libraries | MIT | Fine for whiteboards |
| LottieFiles, public files | Lottie Simple License | Commercial use is allowed and credit is optional. But showing a file must "contain (and be subject to) the same terms", which is awkward inside a paid course. Avoid |

**Our own people and objects are the better answer.** The studio already draws them (`kit/explain-cast.js`, `studio/blender/objects`). That is part of not looking like everybody else.

### 9.4 Icons and logos

| Set | Licence | Note |
| --- | --- | --- |
| **Phosphor** 2.1.1 | MIT | 1,512 icons in six weights. In the kit. No release since March 2024 |
| **Lucide** 1.96.0 | ISC | In the kit |
| Tabler 3.61.0, Iconoir 7.12.2 | MIT | Good for gaps |
| Material Symbols | Apache 2.0 | Reads as Google |
| Fluent Emoji | MIT | If an emoji must be shown as a thing. House rule: no emoji as decoration |
| OpenMoji | CC BY-SA 4.0 | **Avoid.** Share-alike could reach our film |
| Logo sets: Simple Icons 16.41.0 (CC0), `@web3icons/core` 4.1.1 (MIT), `cryptocurrency-icons` 0.18.1 (CC0, last changed 2022), `@lobehub/icons-static-svg` 1.107.0 (MIT) | Free drawings of **protected marks** | **Not in films, covers or listings.** File 15 rules: names in plain letters, no logos. Simple Icons itself warns that a missing licence "does not imply" that there is none |
| `flag-icons` 7.9.0 | MIT | Flags |
| Maki | CC0 | Map signs |

To show which tool or coin we mean, write its name in our own type. File 15, section 9, has the reasons and the three exceptions.

### 9.5 Type with character

Google Fonts lists 1,961 families, all under open licences. We may use them in video, bundle them and subset them. The studio loads fourteen today: Archivo, Bricolage Grotesque, Caveat, Courier Prime, Gloock, IBM Plex Mono, IBM Plex Sans, IM Fell English, Newsreader, Schibsted Grotesk, TeX Gyre Schola (as `Schola`), Shantell Sans, Source Serif 4 and Young Serif. (Martian Mono is in `package.json` but not in `fonts.css`, so asking for it gives Times.) **Worth adding, for one film each:**

| Face | What it can do | Use it for |
| --- | --- | --- |
| **Redaction** and Redaction 10, 20, 35, 50, 70, 100 (on Google Fonts since 28 October 2026) | One newspaper serif in seven stages of decay | Fees, inflation, trust that erodes |
| **Playfair** (variable) | Sizes from 5 to 1200, width, weight. Hairlines get finer as the letters get bigger | Magazine titles about wealth |
| **Fraunces** | Soft and wonky axes, weight 100 to 900 | Friendly money and career films |
| **Bodoni Moda**, **Instrument Serif** | High contrast, elegant | Luxury, old money, art |
| **Libre Caslon Condensed** (28 September 2026) | Narrow book serif | Long titles in few lines |
| **Science Gothic** | Width 50 to 200, weight 100 to 900, contrast axis | Words that stretch or get squeezed |
| **Google Sans Flex** | Width 25 to 151, weight 1 to 1000, roundness | The widest acting range of all |
| **Anybody** | Width 50 to 150 | Sport, competition, rankings |
| **Special Gothic** with Expanded One and Condensed One | Wide and narrow partners | Posters with two voices |
| **Big Shoulders** | Tall signboard letters | Markets, ports, trade |
| **Boldonse**, **BBH Bartle**, **BBH Bogle**, **BBH Hegarty** | Very loud display faces | One word per film |
| **Strichpunkt Sans** (12 May 2026) | Width 100 to 200 | Broad, modern headlines |
| **Nabla** | Colour letters with real depth | Games, crypto culture. Once |
| **Doto**, **Geist Pixel** (29 June 2026) | Dot and pixel letters | Tickers, machines, clocks |
| **Climate Crisis** | Letters that melt from 1979 to 2050 | Anything that shrinks over the years |

Other sources: **UNCUT.wtf** lists 163 faces as "free for commercial use" (check each one). **Fontshare** has 100 families: 36 under the open licence, 64 under its own. That licence (version 2.0, 17 August 2026) allows commercial video but **forbids changing, subsetting, converting or passing on the files, contractors included. So never commit those files to a repository.** Good ones: Clash Display, Cabinet Grotesk, Boska, Sentient, Zodiak, Tanker, Gambarino.

### 9.6 Maps

| Source | Licence | Note |
| --- | --- | --- |
| **Natural Earth** | Public domain, no credit needed | Countries, coasts, cities, rivers at three scales. Our default |
| geoBoundaries | CC BY 4.0 or ODbL | Provinces and districts. Credit it |
| OpenStreetMap | ODbL | Streets. "© OpenStreetMap contributors" must be visible |
| **GADM** | **Non-commercial** | "Redistribution or commercial use is not allowed without prior permission". Never |

Disputed borders: any map takes a side. Say "borders as drawn by Natural Earth" in the notes, and avoid close-ups of disputed areas.

### 9.7 Money in the picture

**Draw our own notes and coins.** The rules for real ones do not fit video:

- **United States:** a colour picture must be smaller than three quarters or larger than one and a half times the real size, one-sided, and the files must be destroyed after their final use. (18 U.S.C. 504, as given by the US Currency Education Program)
- **Singapore:** the Monetary Authority sets conditions. A whole note shown flat to the camera must carry the word "SPECIMEN" in bold black letters across it, and neither the President's portrait nor national symbols may be distorted.
- A generic note with our own pattern and a large plain "100" is legal everywhere, clearer on a phone, and fits the look.

---

## 10. What to avoid

| Do not | Because |
| --- | --- |
| Move the studio to Remotion or HyperFrames | No faster here, and the voice sync, screens, people and maps would have to be rebuilt |
| Use Motion Canvas, Theatre.js, flubber, SplitType, rough-notation, webcodecs-encoder | No release for a year or more, or almost no users. We have something better for each |
| Use the browser's H.264 for a master | It broke up in our busiest scene: 24 dB in the worst frame |
| Use JPEG frames for the master | Same cost, worse picture |
| Render with EEVEE or with three-gpu-pathtracer | No graphics card. EEVEE turned our glass cube into a grey block |
| Add moving film grain, vignettes, light leaks, glitch or film burn | YouTube erases the first. The others are the look of 2015 templates |
| Run SVG paper-edge filters, frosted glass or big moving shadows live | 76 to 185 ms on every frame. Bake them |
| Use the common default look: Inter, white, rounded cards, a purple gradient, springs on text | Everybody's prompt gives that now |
| Bounce text, numbers or interface | It reads as cheap. Overshoot belongs to coins and paper |
| Keep something "breathing" to look alive | It reads as generated. Hold still, or change something true |
| Use LYGIA, GADM, OpenMoji, rawpixel's free plan, ShareTextures, tldraw | Licences that do not fit paid courses |
| Let an agent collect unDraw | Its licence forbids automated collecting |
| Commit Fontshare files that are under the ITF licence | It forbids passing the files on |
| Put a company's logo in a film, a cover or a course listing | File 15: names in plain letters, no logos |
| Show real banknotes | Section 9.7 |
| Trust effects that need WebGPU | There is none on this machine. Forty HyperFrames blocks need it |
| Install an "agent makes videos" suite because it has many stars | Section 11: they are wrappers around the same two engines, plus paid generators |

---

## 11. New in 2026, and what it changes

| Newcomer | What it is | Size and licence | For us |
| --- | --- | --- | --- |
| **HTML in canvas** (Chrome 157, 2026) | The page itself becomes a picture that can be blurred, bent and mapped onto 3D | A web standard in progress, shipped in Chrome | **The biggest change of the year for our kind of video.** Sections 4.2, 4.5, 4.6 |
| **HyperFrames** (HeyGen) | HTML to video, made for agents | 112.4k stars, Apache 2.0, a release almost daily | Source of parts and of a good checklist |
| **Remotion effects** | About 80 shader effects, light leaks, blur in canvas | Own licence | Proof that the canvas way works at scale |
| **Claude Motion** (Anthropic) | Animated charts, text and shapes inside Claude | Generally available since 17 December 2026, on Team and Enterprise plans only | A topic for our films, not a tool for making them |
| **OpenMotion** (nexu-io) | Copies the style of a reference video with an agent. A file called `Motion.md` describes shots and timing | 20.7k stars, Apache 2.0 according to its page | Read `Motion.md` for ideas. Copying other people's films is not our way |
| **OpenMontage** | An agent that runs a whole production, with paid generators for pictures and voice | 90.6k stars | No. It joins services together. We want control of every frame |
| **FrameScript 2** | Video in TypeScript without a browser, on its own graphics engine | 325 stars, version 2.0.3 | Interesting, too young |
| **Editframe, Twick, Diffusion Studio** | Editors and cloud services to build products on | Own licences or MPL | No. We make films, not editors |
| raea (revid.ai) | "7.2 s" for a film that takes Remotion 25 s and HyperFrames 34.5 s, on a fast Mac [V] | Claimed by its maker | Not tested |

**What the best-known film of this kind teaches.** In late September 2026 a maker who signs as "zero" posted a film with the line "this entire video is code, zero After Effects". It reached 978,000 views on X, according to a later write-up. We read the write-up and its open code, not the posts. [P, second-hand]

- **Nothing fades in.** Things change shape instead: "a button grows and becomes the next screen". The writer calls this "the single most important rule", the difference between a slideshow and a film.
- **Taste is written down first**, with a long list of what is forbidden. "When you don't tell the model exactly what you want, it gives you the average of everything it's seen."
- **Stills are approved before the full render.** After that come two or three rounds of notes.
- **Art direction beats timing.** The writer's own first film "worked technically and still looked anemic", on pale paper. The second changed "not one second of timing", only the look: colour to the edges, type the size of a magazine cover, giant page numbers.
- He blurs with 6 to 8 moments and says 8 is smooth. On our large letters 8 was not enough (3.2).
- The "0 USD" in the title leaves out the tokens and the render time, as he says himself.

The newsletter Latent Space wrote in its issue for 24 to 25 September 2026 that Opus 5.5 "took over the timeline for explainer videos". That is why item 9 at the top matters: **clean motion is no longer rare. Taste, true numbers and a reason to watch still are.** [H]

---

## 12. Not confirmed

- Remotion was not installed here. Its speed is from an outside test, and its features are from its own pages.
- Whether a 4K upload makes 1080p playback sharper too. We measured only that YouTube's 4K files hold more data. Films were two, both in VP9.
- YouTube's own encoder may keep a little more texture than the open VP9 encoder we used.
- All of our times come from a busy machine. The order of the results is safe. The clock times "on four free cores" are calculated.
- GSAP's licence does not name rendered video, neither to allow nor to forbid it.
- Storyset's rule on credit. The licence of Rive's community files. Poly Pizza, Sketchfab, the Smithsonian, Mixkit, Pexels and the New York Public Library could not be read today, so they are not on the list.
- The view count and the working method of the "zero After Effects" film come from one secondary source.
- Whether depth of field, bloom and glass look better on a real graphics card. They would certainly be faster.
- The camera tilt (4.4) was tested on a test page and on two camera landings in one kit demo, not on a finished film.
- The transitions named as "untested" in 3.9 were chosen by name.

---

## 13. Sources

All opened on 24 December 2026, Singapore time. Facts marked [M] in the text are our own tests and have no link. Where a page belongs to the maker of the thing it praises, the value says [V].

### 13.1 HTML in canvas, engines and motion

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| HTML in canvas is stable | Since Chrome 157. Post of 26 October 2026 | https://developer.chrome.com/blog/html-in-canvas | 24 Dec 2026 |
| Its current names | `content="drawable"`, `drawable`, `requestPaint`, `drawElementImage`, `texElementSubImage2D` | https://developer.chrome.com/docs/web-platform/html-in-canvas/concepts | 24 Dec 2026 |
| Older post about the trial | Spoke of a trial until Chrome 160. Overtaken by the first row | https://developer.chrome.com/blog/html-in-canvas-ot-changes | 24 Dec 2026 |
| The proposal itself | Draft of the standard | https://github.com/WICG/html-in-canvas | 24 Dec 2026 |
| HyperFrames: motion blur | Shutter 240 degrees, at least 32 samples, about one per 2 px [V] | https://hyperframes.heygen.com/guides/motion-blur | 24 Dec 2026 |
| HyperFrames: motion advice | "Overlap, don't queue". Far layer at a fifth, near object at six times [V] | https://hyperframes.heygen.com/prompting/motion | 24 Dec 2026 |
| HyperFrames: one camera, dwell and sweep | Failed builds: "sparse frames floating in space", "a well-dressed slideshow" [V] | https://hyperframes.heygen.com/prompting/capstone | 24 Dec 2026 |
| HyperFrames: rules its checker enforces | Source of the rows marked [V] in section 6 | https://hyperframes.heygen.com/reference/lint-rules | 24 Dec 2026 |
| HyperFrames: how it keeps frames the same | No clock, seeded chance | https://hyperframes.heygen.com/concepts/determinism | 24 Dec 2026 |
| HyperFrames: rendering options | `--strict`, workers, 4:4:4 [V] | https://hyperframes.heygen.com/guides/rendering | 24 Dec 2026 |
| HyperFrames against Remotion, by HeyGen | 12 min 30 s and 1,037 lines, 11 min 50 s and 822 lines. "A single run decides nothing about quality" [V] | https://hyperframes.heygen.com/guides/hyperframes-vs-remotion | 24 Dec 2026 |
| HyperFrames: data it sends | On by default outside the EU, EEA, UK and Switzerland | https://hyperframes.heygen.com/privacy | 24 Dec 2026 |
| HyperFrames: licence | Apache 2.0 | https://raw.githubusercontent.com/heygen-com/hyperframes/main/LICENSE | 24 Dec 2026 |
| Independent speed test | 300 frames. Two cores: 24.8 to 25.0 s and 28.0 to 29.4 s as installed, 16.1 s and 15.9 s tuned. Four cores, HyperFrames only: 26.6 to 26.8 s, 9.6 s tuned. Versions 4.0.538 and 0.8.197, October 2026 | https://computingforgeeks.com/install-hyperframes-linux/ | 24 Dec 2026 |
| Remotion: licence text | Free up to three people | https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md | 24 Dec 2026 |
| Remotion: prices | 25 USD a seat a month. 0.01 USD a render, at least 100 USD a month. Enterprise from 500 USD | https://www.remotion.dev/docs/license/pricing | 24 Dec 2026 |
| Remotion: version 5 rules | Contractors and founders count | https://www.remotion.dev/docs/license/5-0-changes | 24 Dec 2026 |
| Remotion: HTML in canvas and effects | `<HtmlInCanvas>` since 4.0.455, about 80 effects | https://www.remotion.dev/docs/html-in-canvas and https://www.remotion.dev/effects | 24 Dec 2026 |
| Remotion: data it sends | See the page | https://www.remotion.dev/docs/telemetry | 24 Dec 2026 |
| "Zero After Effects" film | 978,000 views, method, limits. Second-hand, article of 19 October 2026 | https://yuv.ai/blog/motion-in-code-claude-launch-films | 24 Dec 2026 |
| The writer's own films and code | "Worked technically and still looked anemic". 6 to 8 moments of blur, -14 LUFS | https://raw.githubusercontent.com/hoodini/motion-in-code/main/README.md | 24 Dec 2026 |
| Opus 5.5 and explainer videos | "It took over the timeline for explainer videos". Issue for 24 to 25 September 2026 | https://www.latent.space/p/ainews-opus-55-is-good-at-explainer | 24 Dec 2026 |

### 13.2 New in 2026

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| Claude Motion | Generally available 17 December 2026, Team and Enterprise | https://claude.com/changelog/claude-motion-is-now-generally-available | 24 Dec 2026 |
| OpenMotion | v0.2.1, 21 November 2026. 20,654 stars | https://github.com/nexu-io/openmotion | 24 Dec 2026 |
| OpenMontage | 90,606 stars | https://github.com/OpenMontageInc/OpenMontage | 24 Dec 2026 |
| FrameScript 2 | 2.0.3, 325 stars | https://github.com/frame-script/FrameScript | 24 Dec 2026 |
| Round-up of code-to-video tools | Updated 9 December 2026 | https://alignify.co/blog/code-to-video | 24 Dec 2026 |
| raea against Remotion and HyperFrames | 7.2 s, 25 s, 34.5 s for 1,079 frames at 720p on an M5 Pro [V] | https://www.revid.ai/raea-vs-remotion | 24 Dec 2026 |

### 13.3 Library facts

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| Versions, dates, licences on npm | Section 7. All 118 npm names checked for a retired flag. Four had one: `mp4-muxer`, `webm-muxer`, `shiki-magic-move`, `@terrastruct/d2` | https://registry.npmjs.org/ followed by the package name | 24 Dec 2026 |
| Downloads | Week of 16 to 22 December 2026 | https://api.npmjs.org/downloads/point/last-week/ followed by the package name | 24 Dec 2026 |
| Python packages | `bpy` 5.3.1, `manim` 0.22.1, `manimgl` 1.7.2, `moviepy` 2.2.1, `mitsuba` 3.10.0, `typst` 0.15.2 | https://pypi.org/pypi/NAME/json | 24 Dec 2026 |
| GitHub stars and last push | Section 7 | https://ungh.cc/repos/OWNER/REPO (a public mirror of GitHub's counts) | 24 Dec 2026 |
| Theatre.js on its future | 1.0 "around the corner" | https://raw.githubusercontent.com/theatre-js/theatre/main/README.md | 24 Dec 2026 |
| Manim CE: formulas in Typst | Since 0.21 | https://docs.manim.community/en/stable/changelog/0.21.0-changelog.html | 24 Dec 2026 |
| manimpango 0.7.1 | No Linux wheels | https://pypi.org/pypi/manimpango/json | 24 Dec 2026 |
| Lightweight Charts: credit rule | Link to TradingView, or `attributionLogo` | https://raw.githubusercontent.com/tradingview/lightweight-charts/master/README.md | 24 Dec 2026 |
| gl-transitions: 501 transitions | 499 MIT, two BSD. Counted in the package | https://github.com/gl-transitions/gl-transitions | 24 Dec 2026 |
| VHS 2.0.0 | 4 December 2026 | https://github.com/charmbracelet/vhs | 24 Dec 2026 |

### 13.4 Licences of tools

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| GSAP | "AI-generated code is not a 'Prohibited Use'". "Any website, web application, or digital interface". Changed 30 May 2025 | https://gsap.com/community/standard-license/ | 24 Dec 2026 |
| Blender: who owns the pictures | "The GPL only applies to the Blender application and not the artwork you create with it" | https://docs.blender.org/manual/en/latest/getting_started/about/license.html | 24 Dec 2026 |
| Blender: scripts that use its interface | GPL when handed out. Read in a search summary only | https://www.blender.org/support/faq/ | 24 Dec 2026 |
| tldraw | Own licence | https://raw.githubusercontent.com/tldraw/tldraw/main/LICENSE.md | 24 Dec 2026 |
| LYGIA | Prosperity 3.0, non-commercial | https://raw.githubusercontent.com/patriciogonzalezvivo/lygia/main/LICENSE.md | 24 Dec 2026 |
| Excalidraw shape libraries | MIT | https://raw.githubusercontent.com/excalidraw/excalidraw-libraries/main/LICENSE | 24 Dec 2026 |

### 13.5 Blender and YouTube

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| Blender 5.3, EEVEE | Release notes | https://developer.blender.org/docs/release_notes/5.3/eevee/ | 24 Dec 2026 |
| Blender 5.3, Cycles | Dispersion and more | https://developer.blender.org/docs/release_notes/5.3/cycles/ | 24 Dec 2026 |
| YouTube: how to upload | H.264 High, two B frames, half-second closed group, 48 kHz, 384 kbps. 8, 16, and 35 to 45 Mbps at 24 to 30 frames | https://support.google.com/youtube/answer/1722171?hl=en-GB | 24 Dec 2026 |
| ByteByteGo, "What Is Harness Engineering?" | VP9: 282, 575, 1,613 kbps. Uploaded 22 December 2026 | https://www.youtube.com/watch?v=v5Uqw_HnVL4 | 24 Dec 2026 |
| PolyMatter, "How America's 4,488 Banks Work" | VP9: 2,660, 7,762, 19,916 kbps. Uploaded 3 July 2026 | https://www.youtube.com/watch?v=Jz5L3X453Jw | 24 Dec 2026 |
| Is a 4K upload worth it? | Opinion, older and mixed | https://www.provideocoalition.com/uploading-to-youtube-is-4k-worth-it/ | 24 Dec 2026 |

### 13.6 3D, light and surfaces

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| Poly Haven: licence | CC0, any purpose | https://polyhaven.com/license | 24 Dec 2026 |
| Poly Haven: API | Commercial use free since 18 July 2026. Unique `User-Agent` wanted | https://polyhaven.com/our-api and https://raw.githubusercontent.com/Poly-Haven/Public-API/master/ToS.md | 24 Dec 2026 |
| Poly Haven: how much | 1,006 HDRIs, 522 models, 877 surfaces, 96 studio HDRIs. Counted | https://api.polyhaven.com/assets?t=hdris (also `models`, `textures`) | 24 Dec 2026 |
| ambientCG | CC0. 2,971 assets | https://docs.ambientcg.com/license/ and https://ambientcg.com/api/v2/full_json?limit=1 | 24 Dec 2026 |
| The Base Mesh | CC0, more than 1,250 | https://www.thebasemesh.com/ | 24 Dec 2026 |
| TextureCan | CC0, more than 650 | https://www.texturecan.com/terms/ | 24 Dec 2026 |
| Kenney | CC0 | https://kenney.nl/support | 24 Dec 2026 |
| Quaternius | CC0 or QAL | https://quaternius.com/faq.html | 24 Dec 2026 |
| Blendkit | Royalty Free or CC0 | https://www.blenderkit.com/docs/licenses/ | 24 Dec 2026 |
| ShareTextures | "Custom CC0" with restrictions | https://www.sharetextures.com/p/license | 24 Dec 2026 |
| Khronos samples | Licence per model | https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/README.md | 24 Dec 2026 |
| NASA | No endorsement. "This includes cryptocurrency" | https://www.nasa.gov/nasa-brand-center/images-and-media/ | 24 Dec 2026 |

### 13.7 Pictures, icons and type

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| Cleveland Museum of Art | CC0 | https://www.clevelandart.org/open-access | 24 Dec 2026 |
| Art Institute of Chicago | CC0, more than 50,000. Caption asked for | https://www.artic.edu/open-access/open-access-images | 24 Dec 2026 |
| Rijksmuseum | Public domain, CC0 or CC BY 4.0 | https://data.rijksmuseum.nl/policy | 24 Dec 2026 |
| The Met | CC0 for marked works | https://raw.githubusercontent.com/metmuseum/openaccess/master/README.md | 24 Dec 2026 |
| Library of Congress | Free to use and reuse sets | https://www.loc.gov/free-to-use/ | 24 Dec 2026 |
| Old Book Illustrations | Pictures believed public domain. Texts CC BY-NC-SA | https://www.oldbookillustrations.com/terms-of-use/ | 24 Dec 2026 |
| rawpixel, free plan | "You MUST NOT use them for any business or commercial purpose" | https://www.rawpixel.com/services/licenses | 24 Dec 2026 |
| Open Peeps, Open Doodles, Humaaans | CC0 | https://www.openpeeps.com/ , https://www.opendoodles.com/about , https://www.humaaans.com/ | 24 Dec 2026 |
| unDraw | Free. No automated collecting, no AI training | https://undraw.co/license | 24 Dec 2026 |
| DrawKit | Free for commercial use, no AI training | https://www.drawkit.com/license | 24 Dec 2026 |
| Storyset | Terms. Credit rule not found | https://storyset.com/terms | 24 Dec 2026 |
| LottieFiles | Lottie Simple License. "Contain (and be subject to) the same terms" | https://lottiefiles.com/page/license | 24 Dec 2026 |
| Phosphor, Lucide, Tabler, Iconoir | MIT, ISC, MIT, MIT | Licence files in phosphor-icons/core, tabler/tabler-icons and iconoir-icons/iconoir on GitHub, and https://lucide.dev/license | 24 Dec 2026 |
| Simple Icons | CC0, with a warning about trademarks | https://raw.githubusercontent.com/simple-icons/simple-icons/develop/DISCLAIMER.md | 24 Dec 2026 |
| OpenMoji | CC BY-SA 4.0 | https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/README.md | 24 Dec 2026 |
| Google Fonts: families and axes | 1,961 families. Axes and dates added as in 9.5 | https://fonts.google.com/metadata/fonts | 24 Dec 2026 |
| Fontshare: families | 100, of which 64 under its own licence and 36 under the OFL | https://api.fontshare.com/v2/fonts?limit=100 | 24 Dec 2026 |
| Fontshare: licence text | Version 2.0, 17 August 2026 | https://api.fontshare.com/v2/fonts/download/clash-display (`FFL.txt` inside) | 24 Dec 2026 |
| UNCUT.wtf | 163 faces | https://uncut.wtf/ | 24 Dec 2026 |

### 13.8 Maps and money

| Claim | Value | Link | Opened |
| --- | --- | --- | --- |
| Natural Earth | Public domain. "No permission is needed" | https://www.naturalearthdata.com/about/terms-of-use/ | 24 Dec 2026 |
| geoBoundaries | CC BY 4.0 or ODbL | https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/README.md | 24 Dec 2026 |
| OpenStreetMap | ODbL, visible credit | https://www.openstreetmap.org/copyright | 24 Dec 2026 |
| GADM | No commercial use without permission | https://gadm.org/license.html | 24 Dec 2026 |
| US banknotes in pictures | Under three quarters or over one and a half times the size | https://www.uscurrency.gov/media/currency-image-use | 24 Dec 2026 |
| Singapore banknotes in pictures | Page updated 24 August 2026 | https://www.mas.gov.sg/currency/using-images-of-singapore-currency | 24 Dec 2026 |

---

## Appendix A. Scripts for the looks

Each file was run as printed. The Python ones need only NumPy and Pillow. The browser ones need GSAP, which the studio has.

### A.1 A museum print becomes a cut-out

```python
# print_treat.py in.jpg out-prefix width      -> out-prefix-duo.png, -dots.png, -torn.png
import sys, numpy as np
from PIL import Image

def ink(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def grey(im, w):                                   # stretched contrast, 0 is black, 1 is white
    im = im.convert('L'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    g = np.asarray(im, float); a, b = np.percentile(g, (1, 99)); g = np.clip((g - a) / (b - a), 0, 1)
    return g * g * (3 - 2 * g) * .6 + g * .4

def duotone(g, dark, light): return ink(dark) + (ink(light) - ink(dark)) * g[..., None]

def halftone(g, dark, light, pitch=9, angle=35):   # round dots on a turned grid, edges soft by a pixel
    y, x = np.mgrid[:g.shape[0], :g.shape[1]]; a = np.radians(angle)
    u, v = (x * np.cos(a) + y * np.sin(a)) / pitch, (y * np.cos(a) - x * np.sin(a)) / pitch
    cell = (np.cos(2 * np.pi * u) + np.cos(2 * np.pi * v)) / 4 + .5
    return duotone(np.clip((g - (1 - cell)) * pitch / 3.2 + .5, 0, 1), dark, light)

def noise(w, h, seed, cells=(220, 90, 36, 14, 6), amp=(1, .6, .4, .25, .15)):
    r, out = np.random.default_rng(seed), np.zeros((h, w))
    for c, a in zip(cells, amp):
        n = Image.fromarray((r.random((h // c + 3, w // c + 3)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC)
        out += a * (np.asarray(n, float) / 255 - .5)
    return out

def torn(rgb, seed=1, pad=60, rough=26, fibre=9):  # the picture, a white fibre edge, nothing outside
    h, w = rgb.shape[:2]; H, W = h + 2 * pad, w + 2 * pad; y, x = np.mgrid[:H, :W]
    d = np.minimum(np.minimum(x - pad, W - pad - 1 - x), np.minimum(y - pad, H - pad - 1 - y)) + noise(W, H, seed) * rough
    sheet = np.clip(d + .5, 0, 1)
    pic = np.clip(d - fibre - 2 + noise(W, H, seed + 7, (60, 22, 8, 4)) * fibre * 1.6, 0, 1)[..., None]
    full = np.full((H, W, 3), 246.); full[pad:pad + h, pad:pad + w] = rgb
    edge = np.array((250., 247., 240.)) + noise(W, H, seed + 3, (5, 3))[..., None] * 30
    return Image.fromarray(np.dstack([np.clip(edge * (1 - pic) + full * pic, 0, 255), sheet * 255]).astype('uint8'))

src, out, width = sys.argv[1:4]; g = grey(Image.open(src), int(width))
Image.fromarray(duotone(g, '#17372F', '#F6EBCB').astype('uint8')).save(out + '-duo.png')
dots = halftone(g, '#15171C', '#F3EFE6'); Image.fromarray(dots.astype('uint8')).save(out + '-dots.png')
torn(dots).save(out + '-torn.png')
```

1 to 1.5 CPU seconds for a picture 900 px wide. Change the two ink colours to the film's own. Good subjects: ships, exchanges, banks, offices, harbours, presses, scales, clocks.

### A.2 One look for the whole film

```python
# grade.py look.cube       then: ffmpeg -i film.mp4 -vf lut3d=look.cube:interp=tetrahedral ...
import sys
N = 33
def curve(v): return .022 + (v + (v * v * (3 - 2 * v) - v) * .18) * .963      # a soft S, black lifted a little, white held back
with open(sys.argv[1], 'w') as f:
    print(f'LUT_3D_SIZE {N}', file=f)
    for b in range(N):
        for g in range(N):
            for r in range(N):
                c = [curve(x / (N - 1)) for x in (r, g, b)]; y = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
                c = [y + (x - y) * .94 for x in c]; w = (y - .5) * 2           # 6% less colour, then warm light and cool shade
                print(*(f'{min(1, max(0, x + k * w)):.5f}' for x, k in zip(c, (.012, .002, -.014))), file=f)
```

Paper of 204, 194, 177 becomes 207, 196, 178. Deep green of 28, 57, 50 becomes 28, 55, 51. That is all: if you can see it, it is too strong.

### A.3 Text that edits itself

```js
// edit-text.js   box: an empty, positioned element with the type already set. `at`: when the first word turns red
const pairs = (a, b) => {                                              // the longest run of words that both versions share
  const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1)), out = [];
  for (let i = a.length; i--;) for (let j = b.length; j--;) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  for (let i = 0, j = 0; i < a.length && j < b.length;) a[i] === b[j] ? out.push([i++, j++]) : L[i + 1][j] >= L[i][j + 1] ? i++ : j++;
  return out;
};
export function editText(tl, box, before, after, at, { cut = '#C6402B', fresh = '#1F7A4D', ink = '#15171C' } = {}) {
  const lay = words => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0'; box.append(d);
    return words.map(w => { const e = document.createElement('span'); e.style.display = 'inline-block'; e.textContent = w; d.append(e, ' '); return e; }); };
  const A = before.split(' '), B = after.split(' '), same = pairs(A, B), from = new Map(same.map(([i, j]) => [j, i])), stay = new Set(same.map(p => p[0]));
  const a = lay(A), b = lay(B), swap = at + 1;
  a.forEach((e, i) => stay.has(i) ? tl.set(e, { autoAlpha: 0 }, swap)
    : tl.to(e, { color: cut, textDecorationLine: 'line-through', duration: 0.01 }, at + i * 0.02).to(e, { autoAlpha: 0, duration: 0.2, ease: 'none' }, swap - 0.1));
  b.forEach((e, j) => {
    if (!from.has(j)) return tl.fromTo(e, { autoAlpha: 0, color: fresh }, { autoAlpha: 1, duration: 0.22, ease: 'none' }, swap + 0.5 + j * 0.03).to(e, { color: ink, duration: 0.5 }, swap + 1.8);
    const o = a[from.get(j)];                                          // a kept word starts where it was and travels to its new place
    tl.fromTo(e, { x: o.offsetLeft - e.offsetLeft, y: o.offsetTop - e.offsetTop, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, swap).to(e, { x: 0, y: 0, duration: 0.7, ease: 'power3.inOut' }, swap + 0.02);
  });
}
```

Call it when the fonts are ready, because it measures the words. Kept words may cross for a moment on their way. That is fine.

### A.4 Light through a window

```js
// window-light.js   put it between the background and the text: tl.fromTo(img, { x: -40 }, { x: 40, duration: 10, ease: 'none' }, 0)
export async function windowLight(k = 0.25) {
  const c = Object.assign(document.createElement('canvas'), { width: 2400 * k, height: 1400 * k }), p = c.getContext('2d');
  p.scale(k, k); p.fillStyle = 'rgba(92,66,28,.26)'; p.fillRect(0, 0, 2400, 1400);          // the shade
  p.filter = `blur(${13 * k}px)`; p.globalCompositeOperation = 'destination-out';           // now cut the light out of it
  p.transform(1, 0.09, -0.55, 1, 1060, -40);                                                // the slant of the sun
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) p.fillRect(i * 330, j * 330, 268, 268);
  const img = new Image(); img.src = c.toDataURL('image/png'); await img.decode();          // a picture is cheaper to move than a canvas
  img.style.cssText = 'position:absolute;left:-240px;top:-160px;width:2400px;height:1400px'; return img;
}
```

### A.5 Paper that survives YouTube

```python
# paper.py out.png         one still sheet for the whole film: coarse enough to survive YouTube
import sys, numpy as np
from PIL import Image
W, H, colour, depth = 1920, 1080, (243, 239, 230), 3.2
r, n = np.random.default_rng(3), np.zeros((H, W))
for cell, strength in ((3, 1.0), (9, .9), (40, 1.1)):
    s = Image.fromarray((r.random((H // cell + 3, W // cell + 3)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC)
    n += strength * (np.asarray(s, float) / 255 - .5)
Image.fromarray(np.clip(np.array(colour) + (n * depth / n.std())[..., None], 0, 255).astype('uint8')).save(sys.argv[1])
```

### A.6 Code that changes

When the film is built:

```js
// code-steps.mjs   runs once, when the film is built. Needs: npm i shiki @shikijs/magic-move
import { createHighlighter } from 'shiki'; import { codeToKeyedTokens, syncTokenKeys } from '@shikijs/magic-move/core';
export async function codeStep(before, after, lang = 'python', theme = 'github-light') {
  const h = await createHighlighter({ themes: [theme], langs: [lang] }), key = code => codeToKeyedTokens(h, code, { lang, theme });
  const { from, to } = syncTokenKeys(key(before), key(after)), slim = s => s.tokens.map(t => ({ k: t.key, s: t.content, c: t.color || t.htmlStyle?.color || '#24292e' }));
  return { from: slim(from), to: slim(to) };                                                // save as JSON next to the scene
}
```

In the scene:

```js
// code-morph.js   box: an empty, positioned element with a monospaced font, white-space: pre, and a line height of `line` px
export function codeMorph(tl, gsap, box, step, at, line = 76) {
  const make = (s, c) => { const e = document.createElement('span'); e.style.cssText = `position:absolute;left:0;top:0;color:${c}`; e.textContent = s; box.append(e); return e; };
  const probe = make('M'.repeat(50)), cw = probe.getBoundingClientRect().width / 50; probe.remove();
  const place = tokens => { let col = 0, row = 0; return tokens.flatMap(t => { const at = { ...t, x: col * cw, y: row * line }, parts = t.s.split('\n');
    if (parts.length > 1) { row += parts.length - 1; col = parts.at(-1).length; return []; } col += t.s.length; return [at]; }); };
  const old = new Map(place(step.from).map(t => [t.k, t]));
  for (const t of place(step.to)) { const o = old.get(t.k), e = make(t.s, t.c); old.delete(t.k);
    if (o) tl.fromTo(e, { x: o.x, y: o.y }, { x: t.x, y: t.y, duration: 0.6, ease: 'power3.inOut' }, at);
    else { gsap.set(e, { x: t.x, y: t.y }); tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'none' }, at + 0.45 + t.y / line * 0.12); } }
  for (const t of old.values()) { const e = make(t.s, t.c); gsap.set(e, { x: t.x, y: t.y }); tl.to(e, { autoAlpha: 0, duration: 0.18, ease: 'none' }, at); }
}
```

### A.7 Draw it twice: a test for the gate

```js
// twice.mjs   node studio/tools/twice.mjs episodes/looks swiss.js      draws 16 frames forwards, then backwards, and compares them
import { createHash } from 'node:crypto'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { serve } from '../engine/server.mjs'; import { openPage, episodeUrl, CHROME } from '../engine/render.mjs';
const { chromium } = createRequire(import.meta.url)(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
const [dir, scenes] = process.argv.slice(2), { server, url } = await serve(), b = await chromium.launch({ args: CHROME });
const p = await openPage(b, episodeUrl(url, dir, { scenes }), 1920, 1080), info = await p.evaluate(() => ({ W: ep.W, H: ep.H, end: ep.duration })), seen = {};
await p.setViewportSize({ width: info.W, height: info.H });
const times = Array.from({ length: 16 }, (_, i) => Math.round((i + 0.5) / 16 * info.end * 30) / 30); let bad = 0;
for (const list of [times, [...times].reverse()]) for (const t of list) {
  await p.evaluate(async t => { await __prepare(t, t); await __seek(t); }, t);
  const { data } = await p.cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }), h = createHash('md5').update(data).digest('hex');
  if (seen[t] && seen[t] !== h) { bad++; console.log(`DIFFERENT at ${t.toFixed(2)} s`); } seen[t] = h;
}
console.log(bad ? `${bad} of 16 frames remember something` : '16 of 16 frames are the same both ways'); await b.close(); server.close(); process.exit(bad ? 1 : 0);
```
