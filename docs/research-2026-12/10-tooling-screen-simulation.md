# 10. Screens: how to show software and tool use without a human recording it

Track: screen simulation and tool use. Written 24 December 2026. Every source was opened that day unless its row in section 13 says otherwise.
Our tests ran on 23 December 2026 UTC (the night of 23 to 24 December in Singapore) on a shared machine, using two CPU cores. A second checker (also Claude) opened the main sources again on 24 December 2026, repeated some of the tests and corrected this file. What changed, and what stays open, is in the [verification log](#verification-log) at the end.

Tags: **[T]** tested by us. **[C]** read in the tool's own source code. **[P]** published by someone else. **[V]** published by a company that sells something related. **[H]** house rule: our own judgement, built from the others.

Sizes are for a 1920 x 1080 frame. "Capture at 3x" means three real pixels for every pixel of the app, so the picture stays sharp when the camera moves in.

## What this means for us

1. **Film the real app whenever it runs on our own machine.** We did it today with n8n, a mail inbox, a spreadsheet, a notebook, a terminal and Claude Code's first screen. In one run the real app also caught a mistake in our script: we had written five reminders, the workflow sent four. [T]
2. **Do not film live on our build machine.** It is busy and has no graphics card. A page that moved by itself reached only 13 to 17 different frames a second, and froze for about 1 s at the larger size. [T] A live film also cannot re-time itself when the voice changes. Instead, take one sharp picture of each state and animate between them. When the app's own movement is the story, stop its clock and step it frame by frame. Both work today. A fast computer with the newest Playwright is not tested (section 3).
3. **Do not let a script drive Claude or ChatGPT on a personal plan.** Anthropic's consumer terms rule out access "through automated or non-human means, whether through a bot, script, or otherwise" unless you use an API key or have permission. [P] James takes those pictures by hand. A small tested helper turns them into the same format as our robot recordings.
4. **Recreate only what we cannot or should not film:** a broker account, private mail, and screens whose owner forbids changes to a screenshot. Use our own neutral design. Use real button names only if we have seen them. Never invent a button, an error or an answer.
5. **Every screen carries a label, on its own plate, top left, for as long as it is visible.** Four kinds: "Real screen", "Real answer, recreated window", "Recreated for teaching", and "Made-up account" for anything with money in it. A label does not excuse an invented result. On 4 November 2026 the UK advertising regulator ruled against a game ad that showed things the game does not have: its line "Not actual gameplay" was "likely to contradict, rather than clarify". The same line counted in favour of a second ad, whose opening was plainly an animation. [P]
6. **Capture small and wide: 1120 x 580 at 3x.** Drawn 1,530 px wide, the window ends where the caption zone begins, and 14 px interface text stays sharp up to 42 px on the frame. (Our first test drew it 1,560 px wide, which reached 16 px into that zone.) For a terminal: 64 columns by 14 lines gives 40 px text. [T]
7. **Camera for software: 1.8x, fast start, long settle, no overshoot.** 90% of the move is done in 0.45 s. The three open-source recorders we read need about 0.3 to 0.65 s for that, and two of them (Cap and Recordly) are faster than they used to be. [C] Two camera moves a shot at most, and none while something types or streams. When a zoom would cut the screen badly, lift the part out instead. Screen Studio added the same idea in October 2026.
8. **Cursor and keys.** Keep the cursor at its present size (the arrow is 58 px high, about 5% of the frame, close to Cap's). It takes 0.18 + 0.016 x sqrt(distance) seconds, rests 0.2 s, then presses. Show every shortcut on screen: in a 2026 test with 24 people and one 3D lesson, the group that could see the inputs needed 24% less time (medians), and rewound or got stuck 3 times instead of 7. [P]
9. **Fix six faults in our kit before the next film.** The recording camera can show empty space beside the window. The label sits in the caption zone. Fast zooms show ghost lines. An idle cursor stays on the text. The chat window is called "Claude" by default. The address bar shows one address for every page. Fixes in section 6.
10. **Add the missing parts.** We wrote and rendered prototypes of five today: camera clamp, lift-out, shortcut keys, terminal replay and label. The code is in Appendix A. Still to build: node canvas, stopped-clock tool, a word map saved with each picture, step chip, notebook.

## Contents

| If you are | Read |
| --- | --- |
| Writing a script that shows software | 2 (real or recreated), 5.8 (order of a shot), 10 (label text) |
| Building the kit | 5 (numbers), 6 (components), Appendix A (code) |
| Recording an app | 3 (methods), 7 (which apps), 8 (n8n recipe) |
| Worried about rules | 9 and 10 |
| Doubting a number | 12, 13 and the [verification log](#verification-log) at the end |

---

## 1. What we tested today

All on a shared 4-core machine that was very busy (load 14 to 105), so the times are slow. The same kind of recording took 32 to 63 s when the load was lower and 144 s when it was 90.

| # | Test | Result | Numbers |
| --- | --- | --- | --- |
| 1 | n8n installed with npm (2.50.19) | Works, but a dead end | Needs Node 24. 2,146 packages, 6 min 10 s, 2.6 GB. It prints that the npm package "is deprecated since v3" |
| 2 | n8n 3.7.5 in Docker | **Works. Use this** | 312 MB to download, about 500 to 620 MB of memory, ready in about 25 s on a calmer machine |
| 3 | Our state recorder on n8n | Works | 7 steps, 6 pictures of 62 to 99 KB, 32 to 55 s |
| 4 | Full loop: n8n sends real mail into a local inbox | **Works. Best proof of the route** | Empty inbox, run, exactly 4 mails arrive, open one. 7 pictures, 63 s. Nothing left the machine |
| 5 | The same loop at 1120 x 580, 3x | **Works. Best size** | 7 steps, 7 pictures of 30 to 97 KB, 144 s at a load of 90 |
| 6 | Grist (open-source spreadsheet) | Works | A real formula typed and filled: `"Yes" if $Days_late > 7 else ""`. 6 pictures, 48 s |
| 7 | JupyterLab 4.7.0 | Works | Real pandas run on made-up card payments. 8 pictures, 76 s. Even the "busy" sign `[*]` was caught |
| 8 | Claude Code 2.1.357, first screen, empty home folder, no login | Works | Replays as sharp coloured text. At 64 columns by 14 lines it drops its welcome art by itself and is easy to read |
| 9 | A small shell script in a terminal | Works | 23 screens, 46 KB of data, ready in 0.84 s |
| 10 | Live video from Playwright 1.63 | **Rejected for this machine** | 635 frames written in 25 s, only about 126 of them different. That is not the tool's fault alone: our script moved the page in 100 steps, which took 20 s instead of 1.6, so the page itself changed only about 5 times a second. Second check, with a page that moves by itself: 13 to 17 different frames a second |
| 11 | Stopped clock on n8n 3.7.5 | Works for the page, not for the server | 60 film frames in 14 s. The app's own toast slides in smoothly over about 10 frames. But the server works on while film time stands still, so all five ticks land on one frame, and the item counts 14 frames later. Only 14 of the 60 frames differ, because the app mostly stands still |
| 12 | Chrome's virtual time for the same job | **Rejected** | Script time was right. CSS animations ran too fast, by a different amount each time: 5% to 105% in five runs |
| 13 | Screenshots taken by hand, converted | Works | 3 pictures plus a small list become a normal recording. Our player cannot tell the difference |
| 14 | Prototypes of five missing parts | Work | Stills checked by eye. Code in Appendix A |
| 15 | Motion blur with 8, 16 and 24 samples | 16 is enough | 8 shows separate ghost lines on a 1.8x zoom. 16 and 24 look the same. 16 costs about 1.8 times the render time of 8 on those frames |
| 16 | Saving the position of every word with the picture | Works | About 0.1 s a picture. It lets a script find text that is too small or cut by the frame |

**What failed, so nobody repeats it.**

- A health check answers too early. `/healthz` said OK, but the n8n editor was only served 105 s later. Wait for the editor page itself to return 200.
- First-run tours and pop-ups cover the button and the script stops. Set the stage before the first picture: close tours, fold panels, load the made-up data.
- Pages load slowly on a busy machine. Set the recorder's patience to 120 s, not 30.
- The chart in the notebook landed half below the fold. Scroll the result into view, then take the picture.
- A lifted part that is cut through a word looks broken. It took us three tries. Mark a box round the object, its caption and 14 px of air.
- The terminal replay first showed lines that had already scrolled away. Save only the visible screen (`scrollback: 0`).
- Our own player showed n8n's address above the mail inbox. The address bar must follow the page.

---

## 2. Real, by hand, or recreated

Ask in this order. Stop at the first yes.

1. Does it run on our machine with made-up data? **Film it with the recorder.**
2. Is it a public page (a law, a price list, a filing)? **Photograph it** with `studio/tools/shot.mjs`, with the address and date.
3. Is it a service that James may use, but a script may not, or that needs a login? **James takes screenshots by hand** with made-up data (section 8.6).
4. Did we really run it, but the screen is private or ugly? **Real answer, recreated window.** The words are copied from the saved run, letter for letter.
5. Is it private, about money, a phone app, or does the owner forbid changes? **Recreate it for teaching**, in our neutral design.
6. Can we do none of these honestly? **Do not show a screen.** Draw an object or a diagram.

| We want to show | Route | Label (section 10) | Why |
| --- | --- | --- | --- |
| Claude, a real answer that we claim | By hand, or a real answer in a recreated window | Real screen, or Real answer | No scripts on a personal plan. The answer must come from a saved run |
| Claude Code, or any command line tool | Record the terminal | Real screen | We record the program's own output, so the text is exact. Use an API key, or let James type while the recorder listens |
| ChatGPT | By hand, in lessons only. Never in a promo | Real screen | Our own caution [H]. OpenAI tells makers of ChatGPT plugins: no "screenshots, recordings or simulated interfaces in promotional materials" [P]. We found no such rule for everybody else |
| n8n, a self-hosted form, inbox, database, notebook | Recorder | Real screen | Runs locally. The licence allows paid teaching (section 9.2) |
| A spreadsheet idea (a formula, a pivot) | Grist with the recorder, or our own sheet | Real screen, or Recreated | The lesson is the formula, not the brand |
| Excel, Word, Outlook, in a how-to | By hand, whole window, no crop. Explain a small part on our own sheet | Real screen, plus "Used with permission from Microsoft." | Microsoft: do not use "portions of screenshots", do not alter them except to resize, and add that credit line [P]. A lift-out shows a portion, so it does not clearly meet the rule |
| Gmail, Google Calendar, Google Sheets | By hand, or our own neutral version | Real screen, or Recreated | Google: "Don't recreate or modify Google's product UI." So our version must not look like Google's [P] |
| IBKR portfolio, a draft trade, an alert | Recreated, with the real button names that we have seen | Made-up account | Never a real account. File 12, section 6, lists the real steps and names |
| The IBKR agreement | **Quote it, do not film it.** Short lines, set in our own type, with the document's name and date. James photographs the page once, for our own file | Source line, no screen label | IBKR's site says its contents may not be used "without the prior written consent of Interactive Brokers LLC" [P]. File 12 found no public copy of the basic agreement, so his picture is our only source for its words. File 15 gives the same advice |
| A price chart | TradingView with its credit line, snapshot taken by hand. Or our own chart from cited data | Real screen, or none | TradingView allows charts in video if the credit is "clearly visible at all times". Its terms bar "any robot" and "other automated means", so our recorder stays out [P] |
| A block explorer, a contract | Photograph the public page | Real screen | Public record. It is the strongest proof in the crypto lane |
| A wallet or bank app on a phone | Recreated | Made-up account | Phone apps cannot be filmed in our container. Never copy a bank's look: that is what phishing pages do |
| Slack, Teams, a meeting | Our own neutral version | Recreated | The lesson is the message |
| An idea that does not exist yet | A diagram, not a screen | none | A screen says "this exists" |

### The same rule, applied to the slate (`docs/21-content-slate.md`)

| Piece | Screens needed | Route |
| --- | --- | --- |
| **F1** fifty coins | None. One chart that looks like an app in the first shot | Recreated, for 3 seconds |
| **F2** Apple register | The phone in the first ten seconds. Then the real list of owners | Recreated phone, then a photographed public filing |
| **F3** AI interviews | An interview app that shows a question and a clock | Recreated, no product name. The scores are real, from `lab/interview` |
| **F4** Claude at work | An inbox, a document, a sheet, a chat | Real answers from `lab/office` in a recreated window. Two or three real Claude screens by hand, so that nobody doubts it |
| **F5** Claude and IBKR | The agreement, the 49 tools, a draft trade, the reject button | Agreement quoted in our own type. Portfolio and draft recreated. Tool names exact. No order is ever sent |
| **C1** Claude at Work, 63 lectures | A real click path wherever a lecture says "click" | By hand. Plan one shooting day: list every state first, shoot in one go, name the version |

**A caution on n8n.** File 01 advises against n8n as a topic, and the slate dropped it. n8n is our proven film set here, not a recommendation. The same recipe works for any app that runs in a container.

---

## 3. Ways to capture a real app, compared

| Method | How it works | Sharpness | Timing | Shows the app's own movement | Our verdict |
| --- | --- | --- | --- | --- | --- |
| **States** (our `record.mjs`) | A script drives the real app. Before and after each action it takes one picture at 2x or 3x, with the pointer position and the box that was touched. The film moves between the pictures | Any. We used 3360 x 2100 | Perfect. Every move follows the narration, and re-times itself if the voice changes | No, only what we animate | **Default** |
| **Stopped clock** | The page's clock is frozen. For each film frame we add 33 ms, set every CSS animation to that moment and take a picture | Any, but slower at 3x | Perfect | **Yes**: toasts, spinners, ticks, drags | **Use for hero moments of 2 to 6 s.** 0.23 s a frame at 1x |
| **By hand** | A person takes screenshots with Chrome's own tool at 3x. A helper converts them | Any | Perfect, as with states | No | **Use for services that need a login** |
| **Terminal replay** | Record the text that a program sends to the terminal, with times. Draw it again as real text | Perfect: it is text | Real, or squeezed | Yes, all of it | **Default for anything in a terminal** |
| **Live screen video** (Playwright `page.screencast`, OBS, a virtual display) | The browser sends frames as it can | Usually 1x, compressed | Real time, uneven | Yes, as well as the computer can draw it | **Rejected for our build machine.** A file from Playwright 1.63 held 13 to 17 different frames a second. Version 1.66.1 handed us 18, or 31 in the smaller window [T]. Playwright says a video "can only contain as many distinct frames as the browser produces". On a fast Mac one tester got a file of about 60 frames a second (14 December 2026) [P] |
| **Chrome's BeginFrame control** | The renderer asks Chrome for one frame at a time | Any | Perfect | Yes | Strong, but needs `chrome-headless-shell`, Linux and special flags. PostHog runs it for about 3.5 million videos [P]. Not needed for us |
| **Page replay** (rrweb) | Records changes to the page, then rebuilds them | Text stays sharp | Good | Partly | **Not for our films.** Browserbase dropped it: such replays "often looked correct at first glance while lying about what actually happened". Canvas, video and shadow DOM were "either flaky or invisible" [P]. The method is alive elsewhere: PostHog makes its videos from exactly such replays |
| **Recreated in HTML** (our kit) | We build the screen and drive it from the timeline | Any | Perfect | Yes, ours | **For what we may not or cannot film** |

**Two teams that do not film live.** HeyGen, which makes the open-source HTML video engine HyperFrames, writes: "The renderer never calls play()." It moves to a point in time, takes a picture, and repeats. A plain screenshot "races the renderer". [V] PostHog got "videos that skipped over sections of the recording, and others that froze for several seconds at a time" until it froze the page's clock. [P] On our machine we saw such freezes too. Other tools still film live, and on a good computer that can be fine. Our deciding point is a different one: states re-time themselves when the voice changes.

**Two rules that we adopt from a new project.** Ultrademo (November 2026) tells its agent: "Capture each step's states, not a recording" and "loading never goes on screen". It also refuses to crop: "Never zoom or crop a screenshot so the frame cuts through the UI". It lifts the part out instead. [C] HyperFrames' guide adds a warning for anyone who works with still pictures, as we do: "A camera move over a frozen screenshot is not the product performing an action." So each step needs a real change on the screen, not only a zoom. [C]

---

## 4. Tools compared

Prices and star counts move. "Take" is what we use from it.

| Tool | What it is | Licence, version, date | Good at | Take, or verdict |
| --- | --- | --- | --- | --- |
| **Screen Studio** | Mac recorder that set the look: background, auto zoom, smooth cursor | Paid, Mac only. 29 USD a month, or 9 on a yearly plan (vendor). Version 4 on 1 Oct 2026, 4.2.1 on 1 Dec 2026 | Taste. New in version 4: a **Glass Loupe** for places "where a classic zoom would move too much of your screen", shortcuts drawn as real key caps, a cursor that hides while you type, covers for private data that take the colour of what they hide. Since 4.2.1 an AI agent on the same Mac can record, zoom, cut and export | **All four ideas are in section 6.** Its advice: a "Focused" style "stabilizes quickly, making it easier to follow and read". Its numbers are not public. Version 4 removed "Snap to edges" and the advanced blur settings. In June 2025 one user asked for the cursor's spring controls back, so they were gone by then |
| **Cap** | Open-source recorder for Mac and Windows | AGPL, some parts MIT. Read at commit 647184a, 23 Dec 2026 | The best documented motion code we found | Camera spring, cursor rules, key overlay timings. Read the numbers, do not copy the code |
| **OpenScreen** | Free recorder and editor | MIT, 1.5.0, 16 Oct 2026 | Zoom presets, joins close zooms with a pan | Pan curve, dwell detection. MIT, so code may be reused with its notice |
| **Recordly** | Fork of OpenScreen, more polish | AGPL, 2.0, 21 Dec 2026 | Faster camera, press timing | The target of its zoom arrives in 0.2 to 0.3 s and a spring follows it, so the viewer sees 90% after about 0.45 to 0.57 s. With the older preset in the same file: about 0.8 s |
| **Tella** | Online recorder and editor, with tools for AI agents | 29 USD a month, or 16 on a yearly plan (vendor) | Ten zoom styles, animated cursor | "Focused and Punchy move off quickly and ease onto their target without overshooting it" |
| **Arcade** | Was a maker of click-through demos. Now sells itself as an "AI Video Generator for Marketing Teams" | 29 USD a month, or 23 on a yearly plan, for videos up to 1 minute. 59 or 49 for up to 5 minutes (vendor) | Product videos built by an agent. The plans list Claude Opus 5.5, Sonnet 5.5 and Haiku 5.5 as the models | The same idea as our studio, sold as a service. Watch its showcase for taste. Not needed |
| **Supademo** | Click-through demos for sales teams | 50 USD a month, or 38 on a yearly plan (vendor) | Editable page copies | Not for film |
| **webreel** (Vercel Labs) | Script a browser, get a video | Apache 2.0, 6 Nov 2026 | Human-like cursor formula, typing rhythm, key display | **The cursor formula.** It captures in real time, so not its video |
| **playwright-presenter** | Adds cursor, captions and highlights for AI agents that show their work | MIT, 23 Dec 2026 | Clear habits | "A caption never comes before its evidence" |
| **Other Playwright plugins** | `playwright-video` (last release 2020), `playwright-recorder-plus` (0.1.3, May 2026) | BSD, MIT | Playwright has long recorded video by itself. New since 1.59 (April 2026): notes on each action, chapter titles, overlays. Since 1.64 (October 2026) you can choose the frame rate, since 1.66 (December 2026) it writes MP4 | Skip the plugins. All of them film in real time (section 3) |
| **Ultrademo** (two projects share the name) | An AI agent makes a product demo | Both Apache 2.0, Nov 2026. One uses Remotion, one HyperFrames | States, not recordings. Lift-out. Checks that the cursor tip is inside its target | **Those three rules** |
| **HyperFrames** (HeyGen) | HTML to video, frame by frame, with scene blueprints for chat, prompts and cursors | Apache 2.0 | Shot rules. Its public guide on 24 December 2026: "a demo holds one framing" for 7 to 10 s "while the UI acts", one main move a shot, and no "product UI tilted in 3D" | Shot rules. Our own engine already works the same way. An older copy of the guide allowed two camera moves a shot (**UNVERIFIED:** we could not open that copy again) |
| **Remotion** | Video in React | Free for individuals and companies of up to three people. Then 25 USD a seat a month | Large community, free building blocks. Its templates and blocks hold no browser, terminal or cursor. "Recorder" is for a person with a webcam. "Canvas Capture", for sharp close-ups of an interface, is still experimental | Not needed: our engine does this |
| **AgentDemo, playcast, Promo Video Recorder** | Small 2026 projects: script in, zoomed video out | MIT, Apr to Jun 2026 | Proof that the idea is now common | Holds of 0.35 to 1.1 s after an action |
| **shot-scraper** `video` | A storyboard file drives a page | 1.10, 30 Jun 2026. Now 1.12 | Very simple format | Good for quick internal clips |
| **ghost-cursor** | Human-like mouse paths for bots | 1.4.4, 9 Dec 2026 | Realistic paths, overshoot over 500 px | Paths only. It draws no cursor. Overshoot looks sloppy in a lesson |
| **rrweb, rrweb-player** | Records a page and rebuilds it | MIT, 2.4.2 | Web analytics | Rejected, see section 3 |
| **VHS** (Charm) | A script file types into a terminal, out comes a video | MIT, 2.0.1, 16 Dec 2026 | Beautiful, repeatable. Version 2 draws the terminal itself: no more browser, only ffmpeg [C] | Good for a quick clip. Our replay is sharper, and follows the narration |
| **ttyd, xterm.js** | ttyd shows a live terminal in a web page. xterm.js is the terminal inside it (and inside many editors) | MIT. ttyd 1.7.7, xterm.js 6.0.0 (Dec 2025, older) | A page and a terminal side by side in one real window | We use xterm.js without a screen, to turn a recording into text and colours |
| **asciinema, agg** | Record a terminal, play it on a page, or make a GIF | Player 3.19.0 Apache 2.0. agg 1.9.0 GPL 3 | The recording format | **We use its file format** |
| **terminalizer** | Older terminal recorder | Last release 29 Aug 2024 | nothing special now | Dormant. Skip |
| **claude-replay, ai-replay** | Turn a saved Claude Code session into a web page | 2026 | Real sessions become clean scenes | Good model for section 6.10 |

**What agents get wrong.** When an AI drives the browser live, every pause to think becomes dead air. playwright-presenter's notes say so. One developer's long automatic recording was unreliable, and one clip per beat fixed it: a 56-second film in about 30 minutes. [P] That is another reason to record states first and film later.

---

## 5. The numbers

### 5.1 Camera

What the recorders really do, worked out from their code. "50%, 90%, 99%" is how long until that share of the zoom is done, as the viewer sees it. In OpenScreen and Recordly a curve moves only a target, and a spring runs after the target. So their zoom is slower than the curve alone. The second check worked those rows out again, frame by frame.

| Source | Setting | 50% | 90% | 99% | Overshoot |
| --- | --- | --- | --- | --- | --- |
| Cap, new projects (Dec 2026) [C] | spring 286, 42.2, mass 1.5 | 123 ms | 289 ms | 500 ms | none |
| Cap, older default [C] | spring 200, 40, mass 2.25 | 172 | 383 | 612 | almost none |
| OpenScreen [C] | target: 1.52 s, curve (0.16, 1, 0.3, 1). Spring: 320, 40, mass 0.92 | 280 | 640 | 1,080 | none |
| Recordly 2.0, "Focused" [C] | target: 0.2 s. Spring: 100, 21, mass 1 | 200 | 445 | 765 | none |
| Recordly 2.0, "Cinematic" [C] | target: 0.29 s. Spring: 100, 26.6, mass 1.6 | 260 | 570 | 975 | none |
| Recordly, older preset [C] | target: 1.52 s. Spring: 100, 21, mass 1 | 375 | 780 | 1,250 | none |
| **Our kit today** | 1.0 s, curve (0.65, 0, 0.35, 1) | 500 | 713 | 895 | none |
| **Our new setting** [H] | critically damped, 90% in 0.45 s | 194 | 450 | 768 | none |

**Reading it.** All of them leave fast and settle slowly. Our kit leaves slowly and needs half a second for the first half of the way. The new setting is slower than Cap, level with Recordly's "Focused" and quicker than OpenScreen. It is our choice for films at 30 frames a second on phones, not a measured best value. [H]

| Rule | Value | From |
| --- | --- | --- |
| Zoom steps | 1.0 (whole window), **1.8 default**, 2.2 for small text, 1.5 to show a whole panel. 3.0 is the limit | OpenScreen and Recordly 1.8, Cap 2.0, playcast 2.5 [C] |
| Choose by text, not by feel | `zoom = 42 / (text size in the app x window scale)`, then keep it between 1.5 and 3 | [H], from file 06 |
| Curve | `x(t) = 1 - (1 + w t) e^(-w t)` with `w = 3.89 / t90` | Critically damped spring |
| Speed | `t90 = 0.45 s` at 30 frames, 0.36 s at 60. Length of the move to write in code: `7.6 / w` = 0.88 s | [H] |
| A new target before the last move has ended | Keep the speed. `x = target + (A + B t) e^(-w t)`, with `A = x0 - target`, `B = v0 + w A` | Checked by us |
| Start | 1.1 s before the click, so that it is still 0.3 s before | Cap starts 0.3 s before, OpenScreen about 1 s |
| Hold | At least 2.5 s at one zoom. Normally 4 s between two moves | Cap 2.5 s. File 06: 4 s |
| Two targets close in time | Under 2.5 s apart: one zoom that covers both. Next one under 1.5 s away: pan at the same zoom, 1.0 s, curve (0.1, 0, 0.2, 1) | Cap, Recordly 2.5 s. OpenScreen 1.5 s and the pan [C] |
| Dead zone | Do not move while the action stays inside the middle 52% x 55% of the view | Cap [C] |
| Edges | Never show space beside the window while zoomed in. Clamp to the window, not to the scene | Recordly snaps to edges. Our kit does not [T] |
| Words | No text line may be cut by the frame edge near the target. If one is, move the centre or lift the part out | [H], after our own test frame |
| Still camera | While text streams or is typed, and while a result is read | HyperFrames: "a demo holds one framing" "while the UI acts" [C] |
| Moves per shot | Two at most | [H]. HyperFrames' guide now asks for one main move a shot [C] |
| End | Back to the whole window 0.8 to 1.0 s before a cut. No new zoom in the last second | Cap 0.8 and 1.0 s, Tella 1 s |
| Tilt and 3D | Only in a title or a promo, never while someone reads. One OpenScreen preset tilts 10 and 16 degrees. HyperFrames' guide rules out tilted product screens [C] | [H] |
| Diagrams, maps, papers | Keep file 06's slower 1.0 to 1.5 s with a soft start. There, the journey is part of the meaning | File 06 |

### 5.2 Cursor and click

| Rule | Value | From |
| --- | --- | --- |
| Size | The arrow is 58 px high on a 1080p frame, about 5% of the height. That is our kit's present size. It grows a little with a zoom: about 75 px at 1.8x. In vertical clips x 1.35 | Cap: 5% of the recorded screen, or 54 px. HyperFrames: 4 to 7% of the frame [C]. Tella starts at twice the normal size [V] |
| Travel time | `0.18 + 0.016 x sqrt(distance in px)` seconds | webreel [C] |
| Examples | 80 px: 0.32 s. 200: 0.41. 400: 0.50. 800: 0.63. 1,200: 0.73. 1,800: 0.86. Our kit today: 0.41, 0.47, 0.55, 0.73, 0.90, 1.15 | Our sums |
| Path | One soft bend, 3 to 10% of the distance. Straight under 80 px. No wobble, no overshoot | webreel for the bend [C]. It adds a wobble of up to 0.4 px, which we leave out [H]. Our kit bends up to 8% |
| Smoothing | None needed: our pointer is drawn, not recorded. If we ever film a real hand, pull the pointer behind it with a soft spring: 470, 70, mass 3 (Cap's old default) or 125, 12, mass 1.5 (new projects, with a stop against overshoot) | Cap [C] |
| Rest before the click | 0.2 s. 0.3 s on a small target | [H]. AgentDemo and others wait 0.35 to 0.6 s after |
| Press | Shrink to 80% over 0.13 s, then back over 0.13 s | Cap's older default, "Quick" [C]. Its new projects shrink to 90% and stay small while the button is held |
| The click must land on the target | The tip is inside the box at the moment of the click. Check by script | Ultrademo [C] |
| Ring | Optional: 120 px, 0.25 s, one colour. Most recorders ship it switched off | Cap and Recordly: off by default [C] |
| Idle | After 2.0 s still, fade out over 0.4 s. Come back 0.25 s before the next move | Cap [C] |
| Shape changes | Arrow, hand, text beam. Do not show a shape that lasts under 0.15 s | Cap [C] |
| Across a cut | The cursor stays where it was | Ultrademo [C] |
| Drag | `0.3 + 0.02 x sqrt(distance)` s. The card lifts, turns 2 degrees and grows 3% | webreel, HyperFrames [C] |
| While typing | Hide it, or park it 60 px below the field | Screen Studio 4 hides it [V] |

### 5.3 Typing, streaming, waiting

| What | Value | Why |
| --- | --- | --- |
| Typing | `seconds = clamp(characters / 18, 0.6, 2.2)` | Real people type about 4 characters a second. Tools use 8 to 20. The viewer wants the text, not the typing |
| Examples | 12 characters 0.67 s. 25: 1.4 s. 40 and more: 2.2 s | Our sums |
| Over 100 characters | Type the first three or four words, then the rest arrives as a paste | [H] |
| Rhythm | Uneven: slower at spaces and after full stops. Our `keystrokes()` already does this | webreel varies by 25% |
| Pause after clicking a field | 0.3 s | webreel 0.3 to 0.5 s |
| After typing, before Send | 0.28 s | Our kit |
| An answer that streams | 9 words a second, in lines that do not jump | The eye can follow. People read about 4 words a second, so the stream is for feeling, the hold is for reading. Real models write roughly ten times faster than this: about 120 to 130 tokens a second for Claude Opus 5.6 and 155 to 170 for Sonnet 5.6. That is measured through the API as an average of the last days, so it moves [P]. So never say "look how fast it writes" |
| Hold after the stream | `max(1.5, 0.35 x words to read + 0.5 - stream time)`. Then mark the one phrase that matters | File 06 |
| "Thinking" | 0.6 to 0.9 s, then the result. If the wait is the point, show a clock that jumps, and say the real time | [H]. The real wait depends on the effort setting. For Opus 5.6 through the API the first word comes after about 9 s at the lowest, 15 s at "high", 25 s one step above, and 138 s at the highest [P] |
| Loading screens | Never | Ultrademo [C] |
| Honest time | If we cut a wait, the label says "Waiting time cut". Once per film the narrator says how long it really took | Section 9 |
| Speeding up real footage | 4x to 8x with an "x8" tag. Better: cut | File 06 |

### 5.4 Shortcuts and keys on screen

**Why it matters.** AutoCue, a 2026 study, asked 87 learners, watched eight people follow a lesson, then ran a test with 24. It calls keys and clicks that the video does not show "a major barrier". In the test, the group that saw cues beside the action needed a median of 1,067 seconds, the other group 1,404. They rewound or got stuck 3 times (median), the others 7. It was one lesson in one 3D program (Autodesk Maya), so trust the direction more than the percentage. Its advice: put the cue near the action, keep one style in every video, and do not cover the work with large cues, which one experienced user found distracting. [P]

| Rule | Value | From |
| --- | --- | --- |
| Show | Shortcuts and right-clicks. Not ordinary typing | Cap [C] |
| Look | Key caps 104 px high, 50 px text, words not symbols ("Ctrl", "Enter"). Then what it does: "Run the workflow" | [H], from Cap's one eighth of the frame |
| Enter | Each cap rises 26 px in 0.18 s, the next one 0.065 s later | Cap [C] |
| Press | All caps go down 8 px for 0.08 s at the moment of the action, and come back in 0.22 s | Cap [C] |
| Lead and hold | Fully visible 0.1 s before the press. Stays 1.5 s, then fades in 0.15 s | Cap [C] |
| The same shortcut again within 2 s | Do not show a second one. Press the first again | Cap [C] |
| Place | Beside the target if there is room, else bottom centre above the caption zone. **Never over the target.** Our first test covered the button | [T] |

### 5.5 Window, text and background

**The window must end above the captions.** Our house style keeps the bottom 150 px free, so the window has to end at 930. With 72 px above it for the label and a 66 px title bar, 792 px of height are left for the app. That decides the shape of the capture (all rows calculated, the default also rendered):

| Capture size | Drawn width | 14 px text on the frame | Zoom needed for 42 px | Verdict |
| --- | --- | --- | --- | --- |
| 960 x 540 | 1,408 px | 20.5 px | 2.1 | Many apps switch to their phone layout |
| **1120 x 580** | **1,530 px** | **19.1 px** | **2.2** | **Default.** Tested with n8n and a mail inbox at 1,560 px, then with n8n at 1,530 px |
| 1280 x 660 | 1,536 px | 16.8 px | 2.5 | If an app breaks below 1,200 px |
| 1280 x 720 (file 06) | 1,408 px | 15.4 px | 2.7 | Fine for full-bleed shots |
| 1440 x 900 (our recorder's default) | 1,267 px | 12.3 px | 3.4 | Too tall. Change the default |
| 1920 x 1080 | 1,408 px | 10.3 px | 4.1 | Never |

**How sharp is it?** The largest sharp text is the app's text size times the capture scale. At 3x, 14 px text is sharp up to 42 px. At 2x only up to 28 px. So: **3x for anything we zoom into.** The pictures stay small, 30 to 100 KB each.

| Thing | Value | From |
| --- | --- | --- |
| Window position | x 195, y 72, width 1,530, height 858. The lower edge is at 930 | Tested in the second check. The first test used 1,560, whose edge is at 946, 16 px too low |
| Background | Plain, from the film's own look. No gradient wallpaper: it is the badge of a template. Recorders default to a picture at about 80% of the frame | OpenScreen, Recordly [C]. [H] |
| Corner radius | 26 px on the window | Our kit |
| Shadow | Soft and low: `0 30px 80px` at 20%, plus a 2 px line at 10% | Our kit |
| Window buttons | Three grey dots. No brand colours | Our kit |
| Address bar | The address that was really open. It must change when the page changes | [T]: our player showed the wrong one |
| Text the viewer must read | 42 px after the zoom. 28 px is the floor | File 06 |
| Dim | The rest of the frame at 50%, never black | File 06: 40 to 50% |
| Blur other text | Do not. It draws the eye. Dim it, or use other data | [H] |

### 5.6 Motion blur

Our renderer already draws several moments inside one frame and averages them. The default of 8 is too few for a zoom.

| | 0.45 s zoom to 1.8x at 30 frames | 0.36 s zoom to 1.8x | to 2.2x |
| --- | --- | --- | --- |
| Samples needed (one every 3 px) | 14 | 17 | 21 to 26 |

**Set `--blur 16`** for films with software zooms. The rule behind it: `samples = ceil(pixels moved while the shutter is open / 3)`, between 8 and 32. Blur the camera and big movers. Never blur the cursor in a lesson: the viewer is looking for it. [T]

### 5.7 Cuts

| Situation | Do |
| --- | --- |
| Same screen, next step | No cut. Move the camera or the cursor |
| New screen in the same app | Cut on the click: 0.09 s after the press the new state is there |
| New app | Slide the old window out 160 px while it fades, 0.3 s, or cut on a word. Show the new window whole for 1.5 to 2 s first |
| A wait | Cut. The label says so |
| Back to an earlier screen | Show it whole again for 1 s. The viewer has forgotten where things were |
| Long talk over one screen | After 5 s something must change: a mark, a zoom, a number. After 20 s leave the screen |

### 5.8 The order of one click, in time

Zero is the click. This is the default beat. Write it once as a helper.

| Time | What happens |
| --- | --- |
| -2.6 to -1.1 s | Whole window. The viewer finds the place |
| -1.1 s | Camera leaves. 90% there at -0.65, still at -0.3 |
| -0.7 s | Cursor leaves (400 px takes 0.5 s) |
| -0.2 s | Cursor rests on the target |
| -0.13 s | It starts to shrink |
| **0** | **Click, with a soft sound. This lands on the spoken word** |
| +0.09 s | The new state appears |
| +0.13 s | Cursor is back to full size |
| +0.3 s | The result gets its mark, if it has one |
| +1.5 s | Earliest moment for anything new |
| +2.0 s | Cursor fades if it is not needed |
| +2.5 s | Earliest next camera move |

### 5.9 Paste these

```js
export const SCREEN = {
  window: { x: 195, y: 72, w: 1530 }, capture: { viewport: [1120, 580], scale: 3 }, terminal: { cols: 64, rows: 14, size: 40 },
  zoom: { base: 1.8, small: 2.2, panel: 1.5, max: 3 }, t90: 0.45, cameraLead: 1.1, minHold: 2.5, mergeClicks: 2.5, panIfWithin: 1.5, panDur: 1.0, deadZone: [0.52, 0.55],
  cursor: { picture: 68, travel: d => 0.18 + 0.016 * Math.sqrt(d), bow: [0.03, 0.10], straightUnder: 80, rest: 0.2, press: 0.8, pressDur: 0.13, idle: 2.0, fade: 0.4, wake: 0.25 },
  type: n => Math.min(2.2, Math.max(0.6, n / 18)), paste: 100, wordsPerSec: 9, holdAfter: (words, stream) => Math.max(1.5, 0.35 * words + 0.5 - stream),
  keys: { h: 104, text: 50, enter: 0.18, stagger: 0.065, down: 0.08, up: 0.22, lead: 0.1, hold: 1.5, exit: 0.15 }, minText: 28, goodText: 42, dim: 0.5, blur: 16,
};
```

---

## 6. Components: what each one must do

**Rules for all of them.**

- Every pixel is a function of time. No timers, no random numbers without a seed, no CSS transitions.
- One thing moves at a time. New things arrive in 0.4 s from 20 to 40 px away. Things leave in 0.3 s.
- Text the viewer must read is 36 px or more before any zoom, and 28 px is the floor. In a real recording the camera does that work.
- **The data must add up, and the component refuses if it does not.** `broker()` already does this. Do the same everywhere: totals, counts, dates, clocks.
- Names are invented. Web and mail addresses end in `.example`. No third-party logo, colour scheme or icon set.
- A recreated screen can show only what the narrator can prove or what is plainly a made-up example.

"Kit" below means `studio/kit/ui.js`, `media.js` and `apps.js` as they were on 24 December 2026.

### 6.1 Screen label · prototype in Appendix A

| | |
| --- | --- |
| **Kit now** | `sim(s)`: grey 28 px text, bottom right, no plate |
| **Problem** [T] | It lies on top of the app, inside the caption and player-bar zone, and turns dark when the frame is dimmed |
| **Build** | `label(s, kind, more)`: white plate, 46 px high, x 56, y 14, 28 px text, coloured dot, bold first words. Fixed layer, above everything else, never fades while the screen is there |
| **Kinds** | `real` green, `answer` ochre, `teaching` grey, `money` red. Words in section 10 |
| **Two apps in one scene** | The label changes on the same frame as the app |
| **Fails when** | A scene uses `recording`, `chat`, `terminal`, `sheet`, `inbox`, `calendar`, `phone`, `toast` or anything in `apps.js`, and no label is on. Also when the plate covers the target of a click |

### 6.2 Camera for screens · prototype in Appendix A

| | |
| --- | --- |
| **Kit now** | `focus()` and `recording().zoom()`: 1.0 s, slow start. The view is kept inside the scene, or not at all, but never inside the window |
| **Problem** [T] | A zoom on a node near the right edge showed bare background over about a fifth of the frame |
| **Build** | `camIn(s, windowBox, targetBox, at, { zoom, t90 })`. Centre on the target, then move the centre back until the view is inside the window. Curve and speed from 5.1 |
| **Choose the zoom** | From the word map (6.9): smallest text the viewer must read x window scale x zoom = 42 px |
| **While typing or streaming** | Camera still. Check it: no camera move may overlap a `type`, `say` or `cmd` by more than 0.2 s |
| **Fails when** | The view leaves the window. A word that belongs to the target is cut. More than two moves in a shot. A move starts under 2.5 s after the last one |

### 6.3 Lift-out · prototype in Appendix A

For a part that is too small even at 2.2x. The whole screen stays in view. Two releases of late 2026 chose the same answer: Screen Studio 4 with its Glass Loupe, and Ultrademo. It is not a way round an owner who forbids crops, as Microsoft does: the lifted copy is still a portion of the screenshot, and dimming the rest is a change.

| | |
| --- | --- |
| **States** | Rest. Lift: a sharp copy starts exactly over its source, the screen dims to 50%, the copy floats to the centre and grows. Hold. Settle: the same way back |
| **Timing** | Lift 0.45 s (90%), hold 1.5 s or the reading time, settle 0.35 s |
| **Size** | The copy fills 40 to 55% of the frame width. Its text is at least 42 px. Its picture comes from the 3x capture, so up to 2.2x is perfectly sharp. The 2.6x in our sample code is a little past that |
| **Look** | Radius 12 px, shadow `0 24px 70px` at 38%, no tilt |
| **The box** | Take the object, its caption and 14 px around them. Two tries cut through a caption and looked broken. The third was whole, but caught a slice of a toolbar: fold panels first. With the word map this can be automatic: grow the box until no word is cut |
| **Sound** | A soft whoosh at -8 dB, none on the way back |
| **Fails when** | The edge of the box crosses a line of text |

### 6.4 Cursor

| | |
| --- | --- |
| **Kit now** | Good base: arrow, hand and beam, bent path, press, ring, shrinks a little when the camera zooms in |
| **Change** | Travel time from 5.2 (about 20% quicker). Straight under 80 px. Press to 80%, not 86%. Keep the size |
| **Add** | `idle`: fade after 2 s without a move or a press, come back 0.25 s before the next move. In `apps.js` the hand already moves off what it pressed. `recording()` and the plain `cursor()` do not |
| **Add** | Vertical video: size x 1.35 |
| **Check** | At every press: tip inside the target box. No text under the cursor for more than 1 s |

### 6.5 Shortcut keys · prototype in Appendix A

`keys(s, 'Ctrl Enter', at, { label: 'Run the workflow' })`. Numbers in 5.4. One key sound at the press. For a mouse gesture use the same plate with words: "Right-click", "Double-click", "Drag". Never show Mac and Windows keys at once: pick the one in the recording, say the other.
**Fails when** the caps cover the target, or enter the bottom 150 px.

### 6.6 Recording player

| | |
| --- | --- |
| **Kit now** | `recording()` plays states with its own cursor and types text back at 15 characters a second |
| **Change** | Default window x 195, y 72, width 1,530. `record.mjs` default 1120 x 580 at 3x. Typing time from 5.3 |
| **Save per state** | `url: page.url()`, app name and version. The address bar and the label then follow the state. Today one address is shown for all: our inbox was labelled with n8n's address [T] |
| **Save per state** | The word map (6.9) |
| **Mark several things** | `mark([a, b], name)`: one box around all of them, plus 14 px. In the test we passed an object with its own `boundingBox()`, which already works without a change |
| **Patience** | `patience: 120000` in the definition, passed to `page.setDefaultTimeout` |
| **Before the first picture** | `stage(page)`: close tours, fold panels, load data. It runs unrecorded |
| **Double click** | Add it. Today: click, then `r.key('Enter')` |
| **New state appears** | As a hard change 0.09 s after the press. No cross-fade: real apps do not do that |

### 6.7 Screenshots taken by hand · code in Appendix A

A folder with `01.png`, `02.png` and a list `shots.json`. The helper checks that all pictures have the same shape, covers what must be hidden, converts to WebP and writes the same `states.json`. Tested with three pictures. How James takes them is in 8.6.

- `hide: [[x, y, w, h]]` paints a flat box in the interface's own grey, as Screen Studio's covers now do. Never blur: a blur can sometimes be undone, and it draws the eye.
- It refuses a picture of the wrong shape, and warns under 2x.
- For a click it needs two pictures: before (pointer on the button) and after.

### 6.8 Stopped-clock clip

For 2 to 6 seconds where the app's own movement is the point: a notice that slides in, a chart that draws, a card that is dragged.

| | |
| --- | --- |
| **Record** | The code in 8.7. 30 frames a second, 2x, JPEG 92 or PNG |
| **Play** | `clip(s, folder, at)`: picture number = `floor((t - at) x 30)`. Same window, same label |
| **Join to states** | The first and the last frame of the clip equal the state before and after it, so nobody sees the join |
| **Limit** | The server still needs real time. Wait in real time while film time stands still, then go on. Say so in the label: "Waiting time cut". Everything the server sent during that wait then lands on one frame. In our n8n test all five ticks came together, so such a clip must not claim to show which box ran first. Many short waits instead of one long one may help (not tested) |

### 6.9 Word map · tested on a small page

With every picture, save each visible piece of text: `{ t, x, y, w, h, px }`. It costs about 0.1 s. It gives us four things that pictures alone cannot:

1. `app.find('INV-2050')`: zoom, mark and point by words, as the kit's own apps can today.
2. A check for text under 28 px after the zoom.
3. A check for words cut by the frame edge.
4. A check that a number spoken by the narrator is really on the screen.

### 6.10 Terminal, real and drawn

**Replay of a real session** · prototype in Appendix A

| | |
| --- | --- |
| **Source** | asciicast file, from our own recorder (25 lines of Python, it can press keys at set times) or from `asciinema rec` when a person types. A converter saves the visible screen after every event (`scrollback: 0`, or lines that scrolled away come back). The replay asks "what was on the screen at second t?" |
| **Window for film** | 64 columns x 14 lines: 40 px text. 80 x 20 gives 29 px: only for a glance |
| **Font** | IBM Plex Mono, line height 1.32, dark `#1c1e22` |
| **Waits** | `cuts: [[from, to, seconds in the film]]`. Anything over 1.2 s is cut to 0.5 s. The label then says "Waiting time cut" |
| **Long output** | Show the first two lines, jump, show the last three. Never scroll so fast that nobody can read |
| **Mark** | A band behind one line. The rest at 45% |
| **Fails when** | More than 14 lines at 40 px. A secret or a home folder name is on the screen: scan for `sk-`, `token`, `/Users/`, `/home/`, `@` |

**A real Claude Code session.** The recorder also catches full-screen programs, so James can work as usual while it listens. We show: the prompt, the plan, one tool call, the question for permission, the result. Five moments, 30 to 45 seconds. Not tested yet: a session with a login.

**Drawn terminal** (`terminal()` in the kit): only for one or two commands that explain an idea. Same sizes. Output must be copied from a real run, never written by us.

### 6.11 Chat assistant

| | |
| --- | --- |
| **Kit now** | `chat()`: box, sent message, thinking line, tool call, permission card, streamed answer, cards. The thread scrolls by itself |
| **Change** [H] | Default name "Assistant", not "Claude". The cream background and the terracotta accent are close to Claude's own look: give each film its own colours. Write "Claude" as plain text only when the words really came from Claude |
| **States** | Empty with a greeting. Typing. Sent (0.28 s later the box empties and the message rises 40 px). Thinking 0.6 to 0.9 s. Tool. Answer. Source links. Stopped. Error |
| **Answer** | 9 words a second. The last three words fade in. Tables come row by row. Then the camera moves, then one phrase is marked |
| **Long answer** | Show the part that matters. The rest is a grey "12 more lines" that everybody understands. Never cut words out of a sentence without "[...]" |
| **A wrong answer** | The most valuable shot we have. Mark the wrong words in red, 0.4 s, and show the right number from the source beside them |
| **Real answers** | Load them from `lab/<test>/runs.jsonl` by run number. The component prints the run number in the build log, so that anyone can check |
| **Size** | Prompt 42 px, answer 42 px, at most about 60 words on screen |
| **Sound** | Soft keys while typing, one "send", nothing while it streams |
| **Fails when** | Kind is `answer` and the text is not found letter for letter in the saved run |

### 6.12 Tool call and permission card

| | |
| --- | --- |
| **Tool call** | One line: icon, app, tool name in mono, spinner. After 0.6 to 0.9 s the spinner becomes a tick and "Using" becomes "Used". A click opens the details: what was asked, what came back |
| **Permission** | A card with a clear verb, what exactly will happen, and real choices. Hold it at least 2 s. The cursor waits 0.4 s on the button, because this is the decision |
| **Words** | If the scene is about Claude's own settings, use the real ones that file 12 lists, such as "Always ask" and "Blocked". The kit's three default buttons are ours: check them against the app on recording day |
| **Refuse** | Show it at least once per course. The card closes, a line says "Refused by you" |

### 6.13 Spreadsheet

| | |
| --- | --- |
| **Kit now** | `sheet()`: select, type with a formula bar, fill, tone. 30 px text |
| **Change** | 36 px text, 6 columns, 9 rows. Formula bar 40 px |
| **Add** | `calc`: give the formula and the data, the component works out the value. Then a formula on screen can never disagree with its result. Start with SUM, SUMIF, IF, COUNTIF, AVERAGE, the four operations and percentages |
| **Add** | `ref`: while a formula is typed, the cells it uses get a coloured outline, and the same colour in the formula. It is the best teaching picture in any spreadsheet app |
| **Add** | `error(cell)`: the real error words, a red corner, and what caused it |
| **Timing** | Select 0.25 s. Type by 5.3. Enter: value appears after 0.12 s. Fill: 0.08 s a cell, 1.2 s at most for the whole column |
| **Fails when** | A total does not equal its parts. A number is not right-aligned |

### 6.14 Email

| | |
| --- | --- |
| **Kit now** | `inbox()`: arrive, label, archive, light |
| **Add** | `open(i)`: the row stays, the mail opens at the right (or full width). `compose` with fields that fill in order: to, subject, text. `draft`: a grey "Draft by assistant. Not sent" bar over the text until a person presses Send |
| **Timing** | New mail: 0.45 s, other rows move down with it. Archive: 0.45 s, 0.09 s apart. Fields: 0.3 s apart |
| **Size** | Sender and subject 36 px. Six rows at most. More rows are blank lines |
| **Data** | Names from the case file. Times go down the list in order. Unread count = number of bold rows, checked |
| **Real alternative** | Mailpit, a free test inbox that runs next to n8n. Real mails, no outside world. Tested |

### 6.15 Calendar

`calendar()` has add, move and drop. Add: `clash(a, b)`, both events get a red edge for 0.6 s. `propose(id)`: a dashed event that becomes solid when accepted. Move 0.8 s with a slow start (here the journey matters). Five days, 9 to 18, six events at most, 30 px. **Fails when** two events overlap by accident, or the weekday does not match the date.

### 6.16 Broker account

| | |
| --- | --- |
| **Kit now** | `broker()` is the strongest part we have. Made-up account, blurred number, holdings, allocation, activity, contract note. It refuses sums that do not add up |
| **Add** | `overlap`: click a fund, see its largest holdings, and the real total weight of one company across funds. This is the slate's "12% that is really 15.8%" |
| **Add** | `asOf`: date and time under the total. Prices without a time are a lie by omission |
| **Label** | Always kind `money` |
| **Never** | A green number as the hero of a shot. A profit that looks like a result. A real product name next to "buy" |
| **Design** | Plain window, no broker's colours, no broker's name in the bar |

### 6.17 Draft trade and approval

For the film on Claude and IBKR. The steps are in file 12, section 6.5. IBKR calls the draft an "instruction". Its guides for IBKR Desktop and Client Portal name the tab and both buttons as written below. Since 27 October 2026 IBKR also offers "Autonomous Trading where AI can place orders for you without requiring confirmation", so the scene must say which of the two ways it shows. [P]

1. In the chat, a tool call: `create_order_instruction`. Result: a link. 0.9 s.
2. A phone notice arrives. 0.45 s.
3. The broker window opens on the tab "AI Instructions". One row: symbol, side, quantity, order type, price. Row rises 0.4 s.
4. **Hold 2.5 s.** The narrator reads one line. Everything else is at 50%.
5. Two buttons: "Review & Submit" and "Reject". The cursor rests on Reject for 0.4 s and presses.
6. The row goes grey with "Rejected". Sound: one low knock, not an alarm.

Use a paper account number and an invented company. The label is kind `money`: "Made-up account. Recreated for teaching".

### 6.18 Alert and monitoring

`dashboard()` has tiles, rules and `alert`. Add the line from the limit to the phone: the number crosses the line, the line turns red (0.2 s), 0.4 s later the phone notice drops in (0.45 s, 48 px text). Notice text: what, how much, when, and one question, never an order: "World fund is 6% under your limit. Look at it?" Use one alert sound, low and short.

### 6.19 Phone

| | |
| --- | --- |
| **Kit now** | `phone()`: 460 x 960, plain body. `toast()` notice |
| **Change** | In a wide frame the text on it must be 36 px, so about 22 characters a line. For anything to read, zoom to 1.8x or use 620 x 1,000 |
| **Touch** | No arrow. A soft circle, 72 px, 45% grey, presses to 80% in 0.13 s. Scroll: the circle moves up 300 px in 0.35 s, the content follows and eases out over 0.6 s |
| **Screens** | Push from the right 0.35 s. Sheet from below 0.4 s, page behind dims to 60% |
| **Never** | A real bank, broker or wallet look. A seed phrase, a QR code that works, a real address |
| **Clock** | 9:41 unless the story needs a time. Then it must agree with every other clock in the scene |

### 6.20 Browser and public page

`browser()` draws an invented page. For a **real** page use `shot.mjs` and `evidence()`: they find the exact words and light them. Show the whole page for 1 s with its address, then the line. Source and date on screen. If the owner forbids crops, keep the whole page in view and set the line in our own type beside it.

### 6.21 Node canvas (automation builder) · to build

For ideas such as "when a mail arrives, read it, decide, answer". Geometry taken from the real app: boxes of 96 px, 256 to 272 px apart, name under the box, dot grid.

| | |
| --- | --- |
| **Call** | `const f = canvas(s, { nodes: [{ id, x, y, name, icon, kind: 'start' or 'step' or 'choice' or 'person' }], links: [['a', 'b', 'yes']] })` |
| **Sizes** | Box 150 px, radius 28, 3 px line. Name 38 px under it, two lines at most. Boxes 380 px apart. Six on screen at most |
| **Links** | Smooth curve, 5 px, grey. Label "yes" or "no" 30 px, beside the start |
| **Draw** | Box 0.35 s, then its link draws for 0.4 s, then the next box |
| **Run** | Per box: ring 0.5 s, then a tick, then the link turns green in 0.2 s and a count appears: "6 items". A dot travels along the link for 0.35 s. In real n8n the ticks come first and the counts a little later: keep that order |
| **Choice** | The count splits: 6 in, 4 yes, 2 no. The component checks the sum |
| **Person** | A box with a hand. The run stops there, everything after it stays grey, until `approve(at)` |
| **Fail** | Red line and a cross on one box. The rest stays grey. A line under it says why in plain words |
| **Open** | Click a box: a panel at the right, "What came in" and "What went out", four rows each |
| **Label** | Kind `teaching`, unless we film the real thing |

### 6.22 Notebook · to build only if a film needs it

JupyterLab films well, so record it. If drawn: grey `[ ]`, then `[*]` while it runs, then `[3]`. Code 34 px, six lines at most. Output slides open in 0.3 s. A chart draws in 0.8 s. Numbers must come from a saved run.

### 6.23 Step chip · to build

A small plate, top right, same height as the label: "Step 2 of 5 · Connect". It changes on the cut. It answers "where am I?" for the many people who follow along: 87% in the AutoCue survey do the steps while they watch. [P] Udemy lectures: always. YouTube: in how-to parts only.

### 6.24 Waiting

One component for every wait: `wait(s, at, { real: '41 s' })`. The clock in the corner jumps from 0 to 41 in 0.6 s, one soft tick, and the result is there. The viewer learns the honest cost and does not lose a second.

### 6.25 Already good enough

`teamChat`, `docEditor`, `meeting`, `agentRun`, `agentBoard`, `files` and `dashboard` in `apps.js` cover chat tools, documents, calls, agents and folders. They find words on the screen, check their own data, and move the hand off the text. Give them the new label, and add "fails without a label" to the check.

### Order of work

| Order | What | Why now | Size |
| --- | --- | --- | --- |
| 1 | Label, camera clamp and curve, recorder defaults, blur 16 | Every film with a screen needs them. Code exists | small |
| 2 | Address, version and word map per state | Honesty, and automatic checks | small |
| 3 | Hand-screenshot helper and a shot list for C1 | James's shooting day depends on it | small |
| 4 | Keys, step chip, lift-out, idle cursor | The course needs them in most lectures | small |
| 5 | Terminal replay | Claude Code lectures and agent films | medium |
| 6 | Sheet with real formulas and coloured references | C1 has many spreadsheet lectures | medium |
| 7 | Draft trade and reject, fund overlap | F5 and C2 | medium |
| 8 | Node canvas, stopped-clock clip | Agent and automation ideas | medium |

---

## 7. Real apps we can film on our own machine

"Tested" means that we ran and filmed it today. The rest is a list of candidates with their licences, read from the licence files today. Try each before you promise it in a script.

| App | Good for | Licence | Download | State |
| --- | --- | --- | --- | --- |
| **n8n** 3.7.5 | Automation, agents | Own licence. Paid training allowed (its example is a live workshop), branding must stay | 312 MB | **Tested** |
| **Mailpit** 1.35.1 | An inbox that receives real mail from our demo, and sends nothing out | MIT | 15 MB | **Tested** |
| **Grist** | Spreadsheet and database with real formulas | Apache 2.0 | 315 MB | **Tested** |
| **JupyterLab** 4.7.0 | Python, data, charts | BSD | 386 MB installed | **Tested** |
| **Terminal and Claude Code** 2.1.357 | Command line tools, coding agents | Program output. Name it as text | none | **Tested** up to the first screen |
| marimo 0.26.1 | A cleaner notebook that reads like a page | Apache 2.0 | small | Candidate |
| code-server | VS Code in a browser | MIT | 377 MB | Candidate |
| Metabase | Business dashboards | AGPL, plus paid parts | 867 MB | Candidate, heavy |
| Univer | A spreadsheet that looks like the usual ones | Apache 2.0 | small | Candidate |
| Ghostfolio | A private portfolio tracker | AGPL | 344 MB | **Best candidate for C2**: real software, made-up holdings |
| Lightweight Charts | Price charts from our own data | Apache 2.0. Needs a credit and a link to TradingView | tiny | Candidate |
| LibreChat | A chat window with any model, using an API key | MIT | 872 MB | Candidate. Real answers without filming a vendor's app |
| Open WebUI | The same | Own licence. Branding must stay | large | Second choice |
| Zulip, Mattermost | Team chat | Apache 2.0, MIT builds | 541 MB (Mattermost) | Candidates |
| Cal.diy | Booking calendar | MIT | large | Candidate |
| Excalidraw | Hand-drawn whiteboard | MIT | 43 MB | Candidate |
| Foundry (Anvil) | A private Ethereum chain: real transfers, no money | MIT | 272 MB | **Best candidate for C3**: a real transfer from start to end |
| OpenBB | Market data terminal | Apache 2.0 | large | Candidate |
| Blockscout | Block explorer | Own licence, version 1.1 since 20 Nov 2026: no paid product that uses it without a commercial licence. Releases from before 22 April 2026 are not under it | large | **Avoid** until cleared |
| NocoDB, Baserow, Activepieces | Database, automation | Mixed or limited licences | varies | Read the licence first |

---

## 8. Recipe: record a real local n8n

Everything below ran today on n8n 3.7.5. It opens no port to the outside and uses no real account. Change the folder names, nothing else.

### 8.1 Start the app and a private inbox

If you host n8n 3 yourself, it "requires a Docker-based deployment". "n8n 3.0 no longer supports installations run using npm or npx n8n." [P] So tutorials that start with `npx n8n` now install the old line. When it starts, it says so itself: "This 2.x line only receives security fixes." [T]

If Docker is not running in the container, start a private one first. It has its own folder and touches no firewall rules:

```bash
D=/tmp/film; mkdir -p $D/n8n && chown 1000:1000 $D/n8n
dockerd --data-root $D/data --exec-root $D/exec --pidfile $D/pid -H unix://$D/d.sock \
  --bridge=none --iptables=false --ip6tables=false --ip-forward=false --ip-masq=false > $D/log 2>&1 &
export DOCKER_HOST=unix://$D/d.sock        # behind a proxy, also set SSL_CERT_FILE before dockerd
```

```bash
docker run -d --name n8n --network host --cpuset-cpus 2,3 --memory 2g -v $D/n8n:/home/node/.n8n \
  -e N8N_LISTEN_ADDRESS=127.0.0.1 -e N8N_HOST=127.0.0.1 -e N8N_PORT=5692 -e N8N_PROTOCOL=http -e N8N_SECURE_COOKIE=false -e N8N_RUNNERS_BROKER_PORT=5693 \
  -e N8N_DIAGNOSTICS_ENABLED=false -e N8N_VERSION_NOTIFICATIONS_ENABLED=false -e N8N_TEMPLATES_ENABLED=false \
  -e N8N_PERSONALIZATION_ENABLED=false -e N8N_HIRING_BANNER_ENABLED=false -e N8N_DYNAMIC_BANNERS_ENABLED=false \
  -e N8N_INSTANCE_OWNER_MANAGED_BY_ENV=true -e N8N_INSTANCE_OWNER_EMAIL=maya@example.com \
  -e N8N_INSTANCE_OWNER_FIRST_NAME=Maya -e N8N_INSTANCE_OWNER_LAST_NAME=Tan \
  -e 'N8N_INSTANCE_OWNER_PASSWORD_HASH=$2a$10$wZuF2pUVzjeuVpj5ZeEVdeyHYjtYnwlaAEd3psrXpH7RrfYwGuhmi' \
  -e GENERIC_TIMEZONE=Asia/Singapore -e TZ=Asia/Singapore docker.n8n.io/n8nio/n8n:3.7.5

docker run -d --name mail --network host --cpuset-cpus 2,3 --memory 200m -e MP_SMTP_BIND_ADDR=127.0.0.1:1025 \
  -e MP_UI_BIND_ADDR=127.0.0.1:8025 -e MP_DISABLE_VERSION_CHECK=true axllent/mailpit:latest

# wait for the editor, not for /healthz: that one says OK up to two minutes too early
until [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:5692/)" = 200 ]; do sleep 2; done
```

- The hash is for the throwaway password `Demo-only-2026`. Make another with `node -e "console.log(require('bcryptjs').hashSync('...', 10))"`. The variables that create the owner exist since n8n 2.17.
- The six `..._ENABLED=false` lines remove banners, surveys and calls to n8n's servers from the picture.
- Pin the version. Say it in the label.

### 8.2 Load the workflow and the mail login

Build the workflow once by hand in the editor and export it, or write the JSON. Ours has five boxes: "Every weekday at 9", "Read the invoice list" (six made-up invoices in a code box), "More than 7 days late?", "Send the reminder" (email), "Leave alone". Put boxes 260 px apart, so that labels do not touch.

```bash
cat > creds.json <<'JSON'
[{ "id": "localMailbox0001", "name": "Local test mailbox", "type": "smtp",
   "data": { "user": "", "password": "", "host": "127.0.0.1", "port": 1025, "secure": false, "disableStartTls": true, "hostName": "" } }]
JSON
docker cp creds.json n8n:/tmp/ && docker exec n8n n8n import:credentials --input=/tmp/creds.json
docker cp workflow.json n8n:/tmp/ && docker exec n8n n8n import:workflow --input=/tmp/workflow.json
```

In the email box: `"credentials": { "smtp": { "id": "localMailbox0001", "name": "Local test mailbox" } }`. All customer addresses end in `.example`. The mails land in Mailpit and go nowhere else.

### 8.3 The recording script

```js
// episodes/<slug>/recordings/late-invoices.mjs
const base = 'http://127.0.0.1:5692', mail = 'http://127.0.0.1:8025';
const res = await fetch(base + '/rest/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ emailOrLdapLoginId: 'maya@example.com', password: 'Demo-only-2026' }) });
const cookies = res.headers.getSetCookie().map(c => { const [kv] = c.split(';'), i = kv.indexOf('='); return { name: kv.slice(0, i), value: kv.slice(i + 1), domain: '127.0.0.1', path: '/', httpOnly: true, secure: false, sameSite: 'Lax', expires: -1 }; });
await fetch(mail + '/api/v1/messages', { method: 'DELETE' });                              // start with an empty inbox
const node = n => `[data-test-id="canvas-node"]:has-text("${n}")`;
// one box round several things, so that a zoom never cuts a word in half
const around = (page, sels, pad = 14) => ({ scrollIntoViewIfNeeded: async () => {}, boundingBox: async () => { const q = []; for (const s of sels) q.push(await page.locator(s).first().boundingBox());
  const x = Math.min(...q.map(b => b.x)) - pad, y = Math.min(...q.map(b => b.y)) - pad; return { x, y, width: Math.max(...q.map(b => b.x + b.width)) + pad - x, height: Math.max(...q.map(b => b.y + b.height)) + pad - y }; } });

export default { url: mail, title: 'n8n 3.7.5 and Mailpit 1.35.1', viewport: [1120, 580], scale: 3, context: { storageState: { cookies, origins: [] } },
  async run(r, page) {
    page.setDefaultTimeout(120000);
    await page.waitForTimeout(1200); await r.snap('empty inbox');
    await page.goto(base + '/workflow/lateInvoicesMail1'); await page.locator('[data-test-id="canvas-node"]').first().waitFor(); await page.waitForTimeout(1500);
    await page.locator('[data-test-id="zoom-to-fit"]').click(); await page.mouse.move(560, 60); await page.waitForTimeout(900);
    await r.snap('workflow');
    await r.mark(around(page, [node('More than 7 days late?'), node('More than 7 days late?') + ' >> text=More than 7 days late?']), 'the rule');
    await r.click('[data-test-id="execute-workflow-button"]', 'run');                       // the recorder waits until the screen is still
    await r.mark(around(page, [node('Send the reminder'), node('Send the reminder') + ' >> text=Send the reminder']), 'sent');
    await page.goto(mail); await page.locator('text=/days late/').first().waitFor(); await page.waitForTimeout(800);
    await r.snap('four mails');
    await r.click('text=/INV-2050 is 47 days late/', 'open mail');
  } };
```

```bash
nice -n 5 taskset -c 2,3 node studio/tools/record.mjs episodes/<slug>/recordings/late-invoices.mjs --out episodes/<slug>/assets/rec/late-invoices
```

Result today: 7 steps, 7 pictures of 3360 x 1740, 30 to 97 KB each, 144 s on a very busy machine. Four mails arrived, exactly the four that the rule should send.

**Useful handles in n8n 3.7.5** (`data-test-id`): `canvas-node`, `canvas-default-node`, `execute-workflow-button`, `zoom-to-fit`, `node-creator-plus-button`, `workflow-name-input`, `logs-panel`. To open a box: click its `canvas-default-node` with `{ dy: 0.4 }`, then `r.key('Enter', 'open')`. The same handles worked on 2.50.19.

### 8.4 Look at it, then use it

1. Look at every picture once, at full size. Ask: is anything here that is not ours to show? Is a panel in the way?
2. Compare what happened with the script. Fix the script, never the picture.
3. In the scene:

```js
const V = { x: 195, y: 72, w: 1530, h: 858 }, app = await recording(s, 'assets/rec/late-invoices', { ...V, title: 'localhost:5692', start: 'workflow' });   // one address per player: open a second one for the inbox (localhost:8025) until 6.6 is built
label(s, 'real', 'n8n 3.7.5, Dec 2026. Waiting time cut. Made-up data');
camIn(s, V, app.rect('the rule'), 'more than seven days', { zoom: 2.1 });
app.wide('now we run it', 0.9);   app.play('run', 'run it');   lift(s, app, 'sent', 'four reminders', { until: 'and in the inbox', scale: 2.6 });
```

4. Stop what you started: `docker rm -f n8n mail`, then stop your own `dockerd` by its pid file. Delete the folder: about 3 GB.

### 8.5 If an account must be on screen

Never James's own. Make a local user called Maya Tan, in a company called Northwind or from the course's case file. Set the clock zone. Load the data by script, so that the second take equals the first.

### 8.6 By hand: for Claude, ChatGPT, Excel

James does the part that only a person may do. We do the rest. Do one lecture first, note how long it took, then plan the day. The IBKR agreement is taken the same way, but only for our own file: the film quotes it.

**We prepare**

- A shot list: number, what to open, what to type (ready to paste), what must be visible at the end.
- The made-up files that he uploads.

**James**

1. Uses a separate Chrome profile called "Filming". No bookmarks, no extensions, English, light mode.
2. Opens the developer tools (F12), then the device toolbar (Ctrl+Shift+M, on a Mac Cmd+Shift+M). Size 1120 x 580. In its menu: "Add device pixel ratio", choose 3. Device type: Desktop.
3. For every shot: does the step, waits until nothing moves, then the same menu, "Capture screenshot".
4. Sends the pictures in order, plus app version or plan, date and country.

**We**

5. Find the buttons in the pictures, write `shots.json`, and run the helper from Appendix A.
6. Cover names, mail addresses, account numbers and chat titles with flat boxes.
7. Check that the words in the lecture are the words on the picture.

Chrome's own help page describes steps 2 and 3 (last changed in February 2024, older). We tested the helper with pictures from our recorder, not yet with James's.

**A second way, if he works on a Mac.** Screen Studio 4.2.1 records his real hand, tries to cover private data by itself, and lets a local agent such as Claude Code zoom, cut and export. Its own change log warns that "some private details may still be visible, so watch your recording in full before you share it". The agent edits the film. It must not click in Claude's or ChatGPT's app. This gives real movement, but every change of the script needs a new take. Pictures do not. Try it on one lecture before buying a year. [V]

### 8.7 When the movement is the story: the stopped clock

```js
await page.clock.install(); await page.goto(url); await page.waitForTimeout(4000);
await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 2000);
// CSS animations do not listen to page.clock, so we set them by hand
const hold = () => page.evaluate(() => { const now = performance.now(); window.__born ||= new WeakMap();
  for (const a of document.getAnimations()) { if (!__born.has(a)) { __born.set(a, now - (a.currentTime || 0)); a.pause(); } a.currentTime = now - __born.get(a); } });
let k = 0, ms = 0; const FPS = 30;
const frame = async () => { k++; const next = Math.round(k * 1000 / FPS); await page.clock.runFor(next - ms); ms = next; await hold();
  await page.screenshot({ path: `clip/${String(k).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92, animations: 'allow', caret: 'initial' }); };
await page.mouse.move(x, y); for (let i = 0; i < 6; i++) await frame();
await page.mouse.down(); await frame(); await frame(); await page.mouse.up();
await page.waitForTimeout(1500);                        // the server works in real time, film time stands still
for (let i = 0; i < 46; i++) { await frame(); await page.waitForTimeout(30); }
```

`runFor` accepts whole milliseconds only. Add up and round, as above, or the clip drifts. The one long wait in the middle hides the order in which the server worked: see the limit in 6.8.

### 8.8 The same recipe for other apps

| App | What you need to know |
| --- | --- |
| **Grist** | Image `gristlabs/grist-oss`. Set `GRIST_IN_SERVICE=true` or a set-up page appears first. Also `GRIST_SINGLE_ORG=docs`, `GRIST_ANON_PLAYGROUND=true`, `GRIST_TELEMETRY_LEVEL=off`, `GRIST_SANDBOX_FLAVOR=unsandboxed` (own data only). Create the document through its API, close the tour, fold both side panels |
| **JupyterLab** | In `overrides.json`: no news, no update check, light theme, code font 17 px. Own HOME folder. Open `/doc/tree/<file>.ipynb`. Run cells with `r.key('Shift+Enter', name)`. Scroll the chart into view |
| **Claude Code or any terminal program** | Our recorder from Appendix A3: 64 columns, 14 lines, own empty HOME, clean environment, keys at set times. Then the converter: `@xterm/headless` 6.0.0 and `@xterm/addon-serialize` 0.14.0 |
| **The same, but James types** | `asciinema rec --output-format asciicast-v2 --window-size 64x14 --command claude session.cast` (asciinema 3, from its change log and source). Same converter. Not tested here. He sends the file only after he has read it: it holds everything that was on the screen |
| **Any web app** | Light mode, English, one user, no tour, no update notes, data loaded by script, version pinned |

---

## 9. Honesty and law

This is research, not legal advice. Two rules cover almost everything: **show what really happens, and say what you changed.**

### 9.1 What went wrong for others

| Case | What happened | Lesson |
| --- | --- | --- |
| **King.com, Farm Heroes Saga.** UK advertising regulator (ASA), 4 November 2026. Upheld for one ad of two | Ad (a): a hand cursor played the game's real puzzle, and each match drove a second scene (falling nails, a hatch, a cow and a saw) that "did not appear in the game". Cursor, grid and effects together "presented the content as gameplay". The small lines "Not in-game footage" and "Not actual gameplay" were "unlikely to alter that understanding" and "likely to contradict, rather than clarify". Ad (b): a plain opening animation, then the real puzzle. Cleared, and there the same lines "further supported" the honest reading | A moving cursor says "this is real". A label cannot rescue something that the product does not do. It can support a picture that is already honest |
| **Scopely, Pixel Flow!** Same day. Upheld for one ad of two | The other was cleared, because its opening "did not include a hand cursor, a heads-up display, or other features associated with gameplay" | If it is only a picture of an idea, leave the cursor out |
| **Omnilojo, Dark War Survival** (a Singapore company). Same day. Upheld for all three ads | One ad had no "cursor, heads-up display or other obvious interface elements". It still misled, because "It was not made clear that the scenes were non-interactive story content" | Leaving the cursor out is not enough. The viewer must be told what the picture is |
| **Google Gemini video.** US National Advertising Division, September 2024 (older) | A smooth demo carried the line "Sequences shortened throughout". The details were in the description. After the inquiry Google took the video off its public list. The merits were not decided | Say on the picture what you changed, in the same moment |
| **FTC v. Colgate-Palmolive.** US Supreme Court, 1965 (older) | A shaving-cream test on TV used sand on plexiglass instead of sandpaper, without saying so. The Court agreed with the trade regulator that this was a deception of its own, even if the cream could really do it. In the Court's summary of the regulator's finding, viewers "had been misled into believing they had seen it done with their own eyes". A stand-in that is not shown as proof is another matter: the Court's example is mashed potato in place of ice cream | **The best sentence in this file.** A mock-up shown as proof must be called a mock-up, even when the claim is true |
| **Zhang Xiaoquan scissors,** China, September 2026 | AI videos of scissors cutting bones were labelled "AI-generated and for reference only". Public anger followed and the company opened an inquiry. (From an OECD incident page whose summary is itself written by AI) | A label does not save an invented demonstration |

All of these cases are about advertising. A lesson is not an advert, but a trailer, a promo clip or a sales page usually is. Those get the strictest reading.

### 9.2 What the owners of the screens say

| Owner | Their words | What we do |
| --- | --- | --- |
| **Anthropic,** consumer terms, in force since 8 October 2025 | No access "through automated or non-human means, whether through a bot, script, or otherwise", except with an API key or permission | No robot in Claude's app. By hand, or the API |
| **Anthropic,** trademark guidelines, August 2024 (older) | "You may only use our trademarks as specifically permitted by us and only in materials we approve beforehand." Nothing on screenshots | Name in plain text, no logo, no Claude look on recreated windows. Say "Not affiliated with Anthropic" in course and description |
| **OpenAI,** brand page | In the part for people who publish a ChatGPT plugin: "Don't use ChatGPT screenshots, recordings or simulated interfaces in promotional materials." "Don't imitate OpenAI branding". It is not written as a rule for everybody. Terms, January 2026: do not "Automatically or programmatically extract data or Output" | Our own caution [H]: no ChatGPT screen in a promo, trailer, thumbnail or ad. In a lesson: by hand. We found no rule on lessons |
| **Google** | Free for "Educational uses" and "Informational uses". But the page also lists "using screenshots of a Google product to create a tutorial video" among uses that need permission. "Don't recreate or modify Google's product UI." Its separate page for film and TV adds: "Don't invent functionality or change what the product looks like." | Real, current, unaltered screens, or none. A lesson built around a Google product: ask first |
| **Microsoft** | Allowed "in tutorial books, in videos, or on websites", and in advertising. But: "Do not alter the screenshot except to resize it. Do not use portions of screenshots." No third-party content, no identifiable person, no start-up or splash screen, nothing from a beta. Use the full product name, do not run the product down, and add this line: "Used with permission from Microsoft." | Whole window, made-up people, and the credit line. A tight zoom or a lift-out shows a portion, so explain the detail on our own sheet |
| **TradingView** | Charts may be used in articles, lessons and video "on the condition that TradingView attribution is clearly visible at all times", in type of 13 px or more. Its terms also forbid "any robot" and "other automated means", and commercial use of "any of our services or APIs" that is not expressly allowed | "Charts by TradingView" in the label, all the time. Snapshot by hand, never by script. If a course needs many charts: Lightweight Charts with our own data |
| **n8n,** licence questions | You may "Charge your customers for training and consultancy services". Its example, a paid live workshop, is allowed "because the commercial product is the training itself, not n8n". Recorded courses are not named. Keep the branding | Film it as it is |
| **Interactive Brokers,** website notice | Copies are for "your own personal non-commercial use". "The contents may not otherwise be used in whole or in part in any manner without the prior written consent of Interactive Brokers LLC." It speaks of the website. We found nothing on the apps | Recreate the screens in our own design. Quote short lines in our own type, with source and date. Show a real page only with their written yes |

**Are these rules law?** Some are contract terms that bind users, some are only wishes. The law often gives more room than the brand pages, but how much is a question for a lawyer. A takedown or a broken partnership costs more than a recreated screen.

### 9.3 Naming a product, in one paragraph

You may name a product to talk about it. The classic US test (New Kids on the Block, 1992, older): the product is not easy to identify without its name, you use only as much of the mark as you need, and you "do nothing that would, in conjunction with the mark, suggest sponsorship or endorsement by the trademark holder". The UK has a similar rule for honest use (Trade Marks Act 1994, section 11(2)(c)). Singapore's is narrower (Trade Marks Act 1998, section 28): it covers saying what a product or service is for, fair comparative advertising, non-commercial use and news. Singapore's Copyright Act 2021 (sections 190 and 191) allows fair use, weighed case by case. In practice: **plain-text name, no logo, one line that says we are not connected.**

### 9.4 What the platforms say

| Platform | Their words | What we do |
| --- | --- | --- |
| **YouTube,** AI disclosure | "We require creators to disclose AI-generated or altered content that seems realistic", such as content that "Generates a realistic scene that didn't actually occur." Not needed for scripts, outlines, infographics or "Cloning one's own voice to create voice overs or dubs". "Disclosing AI content alone won't limit a video's audience or impact its eligibility to earn money." Nothing about recreated software | **Tick the box.** A recreated screen could pass for a recording, and ticking costs nothing. File 15 says: tick it on every film |
| **YouTube,** pay | Channels whose AI-generated personas pose as an expert on "health, legal issues, finances, or politics" "will not be allowed to monetize". Content that "looks like it's made with a template" is at risk | A named human, and a different look for each film |
| **Udemy,** AI rules | "Udemy does not accept courses that are entirely AI-generated." AI visuals are allowed "if they are high quality and clearly relevant to the audio instruction". Restricted: courses "where the instructor's role is not apparent" | Real clicks and James's own screens in every section |
| **Udemy,** video rules | Low quality: "Video content which is limited to a static image or presentation slide", and visuals that are "blurry, indistinct, or otherwise difficult to recognize" | 3x captures, 42 px text |
| **Udemy,** description | The AI sentence goes "at the beginning of your course description" | File 08 found the same. Our repo guide still says last: James should decide |
| **Udemy,** software | We searched six of its rule pages for "simulat", "recreat", "mock-up", "screen record" and "screenshot". None appears. The second check searched the four pages linked in section 13 again, with the same result | Our own label rule fills the gap |
| **Singapore advertising code** (2008, still the one linked) | "Advertisements should not mislead in any way by inaccuracy, ambiguity, exaggeration, omission or otherwise." Nothing on simulations. The authority logged 379 pieces of feedback in 2025, seven about generative AI. It says: "False and misleading advertisement content is unacceptable, regardless of the tools used or the disclosures added" | Promo clips count as advertising. Same rules, stricter hand |

---

## 10. The labelling rule

**One sentence:** every screen in every film, lecture and article says what it is, on the picture, for as long as it is visible.

| Kind | Plate, bold | Plate, plain | Use when |
| --- | --- | --- | --- |
| `real` | **Real screen** | n8n 3.7.5, Dec 2026. Waiting time cut. Made-up data | We ran the app and show its own pixels |
| `answer` | **Real answer, recreated window** | Claude (model name), 23 Dec 2026. Shortened | The words come from a saved run. The window is ours |
| `teaching` | **Recreated for teaching** | Made-up data. Steps checked Dec 2026 | Our own picture of how something works |
| `money` | **Made-up account** | Recreated for teaching. Not a result, not advice | Anything with a balance, a trade or a return |

1. **Place:** white plate, top left, 28 px or more, fixed. Never in the bottom 150 px. Never under a dimmed layer.
2. **Say what you changed,** from this list: "Waiting time cut". "Shortened". "Made-up data". "Personal details covered". "Speed x4".
3. **Version and month** for every real product. Add plan and country if they matter: "Pro plan, Singapore". In a study of 26 people, 90% of tasks succeeded when the shown feature could be reached. When it was missing from their version, 15% did, and when it was greyed out, 35% (2024, older). [P]
4. **Say it once aloud,** the first time. Real: "This is the real app. I only cut the waiting." Real answer: "I redrew this window so that you can read it. The words are exactly what it answered." Teaching: "This is a drawing of the screen, with a made-up account."
5. **Repeat it in the description:** "Screens marked Real screen are unedited except for cut waiting time. Screens marked Recreated were made by us. All names, accounts and amounts are invented."
6. **A label never excuses an invention.** Before you publish, ask: if the viewer opened the app and did the same, would the same thing happen? If not, the screen goes out. This covers speed, price, features, answers and results.
7. **No cursor on an idea.** If the software does not exist, or we have not run it, draw a diagram. A realistic screen without a cursor is not enough: see Omnilojo in 9.1.
8. **Promos, thumbnails and ads are stricter.** Only real screens from owners who allow it, or our own neutral window without a product name. No ChatGPT, which is our own caution (section 9.2).
9. **Keep the proof.** `states.json`, the run file and the date stay in the episode folder. If someone doubts a screen, we can show the original in a minute.
10. **Articles:** the same words in the caption under the picture.
11. **A stricter rule exists.** HyperFrames' guide tells its AI agents to "show a screen you cannot get as a labelled placeholder, not a drawn one". We do draw screens. That is only fair if the steps were checked against the maker's own guide, and the label says when. [C]

---

## 11. Where this file differs from its neighbours

| File | It says | Here | Why |
| --- | --- | --- | --- |
| 06, 5.8 | Capture 1280 x 720 at 3x | 1120 x 580 at 3x | Calculated: 24% larger text in the same frame, because the window must end above the captions |
| 06, 5.7 | Camera moves take 1.0 to 1.5 s | 0.45 s to 90% for software, 0.9 s in all. Keep 1.0 to 1.5 s for diagrams, maps and papers | File 06 found no published zoom numbers. Open-source code has them |
| 06 | Dim to 40 to 50% | 50% | Same range |
| 06, 12, 15 | "Recreated from a real run", "Recreated for teaching" | "Real answer, recreated window", "Recreated for teaching" | Same words as 12 and 15. The first one says what is real: the answer, not the window. The kit's present text, "Re-created interface, made-up data", goes |
| 12, section 6 | List of IBKR and Claude screens to recreate, with real button names. "Capture the real one" for the agreement | Used as it is. The agreement is photographed for our file, and quoted on screen | IBKR's website notice. File 15 says the same |
| 15, section 1.2 | To show a tool, our own drawing is "safe" and a real, whole, unaltered screen is "careful" | Real first, but only for software that we run ourselves and whose licence allows it. For Claude, Microsoft, Google and IBKR we follow file 15 | Real clicks are what learners and Udemy want. The risk sits in the brand pages of four companies, not in n8n or Grist |
| 01 | Do not make n8n videos | Agreed. n8n is a test bed here | |
| 08 | AI sentence first in the Udemy description | Confirmed on Udemy's page today | The repo guide says last |

---

## 12. Not verified, and gaps

- **UNVERIFIED:** Screen Studio's spring and zoom numbers. They are not public.
- **UNVERIFIED:** whether IBKR's website notice also covers pictures of its apps. Ask before showing one.
- **UNVERIFIED:** Udemy's trademark page and its page on course downloads. Both need a login. A search summary says that teaching which breaks a software maker's terms counts as a restricted topic. James can read them when signed in.
- **UNVERIFIED:** how fast words appear in Claude's own app. The measured speeds in 5.3 are for the API. Our 9 words a second is a choice.
- **UNVERIFIED:** the older HyperFrames sentence that allowed two camera moves a shot. The copy could not be opened a second time. The rules that we quote now are in its public guide.
- **UNVERIFIED:** whether n8n's yes to paid training covers recorded courses. Its only example is a live workshop.
- **Not found:** any rule by Udemy, YouTube or the Singapore code on recreated software screens.
- **Not tested:** a Claude Code session with a login, 3x screenshots made by James's own Chrome, live capture on a fast computer with Playwright 1.64 or later, and all apps marked "Candidate" in section 7.
- **Not tested:** whether viewers prefer the faster camera. It is what the recorders do, not proof. Compare two versions of one lecture.
- **Weak evidence:** the AutoCue test had 24 people and one lesson in 3D modelling software. The speed effect was clear. Ease and satisfaction pointed the same way but were not significant.
- **Not repeated by the second check:** recording times, download sizes, and our tests with Grist, JupyterLab, Claude Code and blur.
- **Will age fast:** n8n's button names, Claude's settings, IBKR's menus, vendor brand pages. Check on recording day.

---

## 13. Sources

Date accessed: 24 December 2026 for every row (Singapore date). "Older" means before July 2026. For source code the commit is given. We read the code in a local copy of the repository, not on the website.

### Tests of our own [T]

| Claim | Value | Where |
| --- | --- | --- |
| n8n, npm route | Node 24, 2,146 packages, 6 min 10 s, 2.6 GB, deprecation notice | Section 1, row 1 |
| n8n 3.7.5, Docker | 312 MB download, 1.87 GB on disk, 500 to 624 MB memory | Rows 2 to 5 |
| Real loop with mail | 4 of 6 invoices trigger a mail, 4 mails arrive | Rows 4 and 5 |
| Live capture | 635 frames in 25.4 s, about 126 different, on a page that we moved in 100 steps over 20 s. Second check, page moving by itself, file from 1.63: 12.9 to 13.9 different frames a second at 1440 x 900, 16.6 at 1120 x 580. Frames handed over by 1.66.1: about 18 and 31 | Row 10 |
| Stopped clock | 60 frames in 14.1 s, 14 of them different. The four clocks on a toy page stayed within 40 ms of each other (repeated) | Row 11 |
| Chrome virtual time | CSS time after ten frames, which should be 333 ms: 650 ms at first, then 350, 417, 683 and 550 in the second check | Row 12 |
| Blur | 73, 129 and 166 s for 12 frames at 8, 16 and 24 samples | Row 15 |
| Text size on the frame | `14 x drawn width / capture width`, with drawn width = `792 x capture width / capture height` | Section 5.5 |

### Recorders and demo tools

| Claim | Value | URL |
| --- | --- | --- |
| Cap, camera spring for new projects [C] | Stiffness 286, damping 42.2, mass 1.5. The code comment says critically damped, 50% in 123 ms, 90% in 290 ms | https://github.com/CapSoftware/Cap/blob/647184a/crates/project/src/configuration.rs |
| Cap, automatic zoom [C] | 2.0x, starts 300 ms before the click, lasts 2.5 s after, joins gaps of 2.5 s, ends 0.8 s before the end | https://github.com/CapSoftware/Cap/blob/647184a/crates/project/src/auto_zoom.rs |
| Cap, cursor [C] | Press to 0.8 in 0.13 s in the older style "Quick", to 0.9 and held down in new projects. Idle fade 0.4 s (off by default), back 0.25 s before moving. New projects: the arrow is 49 points tall on a screen of 982 (in `configuration.rs`) | https://github.com/CapSoftware/Cap/blob/647184a/crates/rendering/src/layers/cursor.rs |
| Cap, key overlay [C] | Enter 0.18 s, stagger 0.065, exit 0.12. Off by default, shortcuts only | https://github.com/CapSoftware/Cap/blob/647184a/crates/rendering/src/layers/keyboard.rs |
| Cap, click ring [C] | Off by default. Radius 1.25 times the cursor | https://github.com/CapSoftware/Cap/blob/647184a/crates/rendering/src/layers/click_ripple.rs |
| OpenScreen, zoom curve and windows [C] | 1,522.6 ms in, 1,015 ms out, curve (0.16, 1, 0.3, 1) for the target. A spring (320, 40, mass 0.92) follows it | https://github.com/siddharthvaddem/openscreen/blob/ca8104c/src/components/video-editor/videoPlayback/mathUtils.ts , with `constants.ts`, `motionSmoothing.ts` and `zoomSpring.ts` |
| OpenScreen, dwell detection [C] | Pointer within 2% of the frame for 450 to 2,600 ms | https://github.com/siddharthvaddem/openscreen/blob/ca8104c/src/components/video-editor/timeline/zoomSuggestionUtils.ts |
| Recordly, presets [C] | Target: Focused 200 ms, Cinematic 286 ms, older preset 1,522.6 ms. A spring follows it (`motionSmoothing.ts`: 100, 21, mass 1 for Focused) | https://github.com/webadderallorg/Recordly/blob/d6efddf/src/components/video-editor/cursorMotionPresets.ts |
| webreel, cursor time [C] | `180 + 16 x sqrt(distance)` ms, plus or minus 15. Drag `300 + 20 x sqrt(distance)` | https://github.com/vercel-labs/webreel/blob/1504682/packages/@webreel/core/src/cursor-motion.ts |
| playwright-presenter [C] | Move 800 ms, press 200, ripple 800, 100 ms a character | https://github.com/vitalets/playwright-presenter/blob/a2cc30f/src/cursor.ts |
| playwright-presenter, rule and market overview [C] | "A caption never comes before its evidence." Weekly downloads of rivals, 26 November 2026 | https://github.com/vitalets/playwright-presenter/blob/main/docs/alternatives.md and `skills/playwright-presenter/references/visuals.md` |
| Ultrademo, production rules [C] | States, not a recording. Lift the part out. Cursor tip inside the target | https://github.com/ultrademo-hq/ultrademo/blob/1fa02dc/scaffold/plan/production/AGENT.md |
| Ultrademo, the other project | Remotion based, Apache 2.0, 8 November 2026 | https://github.com/new-xp/ultrademo |
| HyperFrames, shot rules [C] | "a demo holds one framing", one main move a shot, cursor 4 to 7% of the frame, no tilted product screens, a labelled placeholder instead of a drawn screen | https://github.com/heygen-com/hyperframes/tree/main/skills/hyperframes/references (`motion.md`, `spec.md`, `story.md`, `types/launch.md`) |
| HyperFrames, older chat blueprint [C] | At most two camera moves a shot, frame locked while streaming. **UNVERIFIED** in the second check | Copy in the Ultrademo repository: `research/motion-craft/2026-10-13-hyperframes-skills/` |
| HyperFrames, determinism | No wall clock, no unseeded random numbers | https://hyperframes.heygen.com/concepts/determinism |
| HeyGen, how the engine works [V] | "The renderer never calls play()", 22 June 2026 (older by days) | https://www.heygen.com/research/html-to-video |
| Screen Studio, styles [V] | Focused and Smooth. The page still shows blur settings that version 4 removed | https://screen.studio/guide/animations |
| Screen Studio, auto zoom [V] | Goes to clicks | https://screen.studio/guide/auto-zoom |
| Screen Studio 4 [V] | 1 October 2026. Glass Loupe, key caps, hides the cursor while typing, removed settings | https://screen.studio/4 |
| Screen Studio 4.1 and 4.2.1 [V] | 21 October 2026: "Hide sensitive data", with the reminder to review before sharing. 1 December 2026: agents can record and edit | https://screen.studio/changelog and https://screen.studio/mcp |
| Prices on the vendors' own pages [V] | Screen Studio 29 or 9 USD a month, Tella 29 or 16, Supademo 50 or 38, Arcade 29 or 23 and 59 or 49 (monthly or yearly plan) | https://screen.studio/llms.txt , https://www.tella.com/pricing.md , https://supademo.com/pricing , https://www.arcade.software/pricing |
| Screen Studio, cursor spring controls gone | One user's request to bring them back, 25 June 2025 (older) | https://hub.screen.studio/p/add-back-cursor-animation-physics-customization-as-an-optional-toggle |
| Tella, zoom styles [V] | "move off quickly and ease onto their target without overshooting it" | https://www.tella.com/docs/help/editing/animation-style.md |
| Tella, zoom range and cursor [V] | 1 to 3.5x. Cursor starts at 2x | https://www.tella.com/docs/help/editing/add-a-zoom.md and `customize-animated-cursor.md` |
| Supademo [V] | Page copies stay editable | https://docs.supademo.com/ |
| ghost-cursor | 1.4.4, 9 December 2026. Overshoot beyond 500 px | https://github.com/Xetera/ghost-cursor |
| VHS | 2.0.1. 50 ms a key, 50 frames a second by default. Own terminal since version 2 | https://github.com/charmbracelet/vhs |
| agg | 1.9.0. Idle time limited to 5 s | https://github.com/asciinema/agg |
| asciinema player | Version 3.19.0 | https://docs.asciinema.org/manual/player/options/ |
| asciinema recorder | Version 3: `--window-size`, `--output-format asciicast-v2` | https://raw.githubusercontent.com/asciinema/asciinema/develop/CHANGELOG.md |
| AgentDemo, playcast, Promo Video Recorder (older: April to June 2026) | Holds of 350 to 600 ms. Zoom 2.5x. Holds of 0.8 to 1.1 s | https://github.com/proxyo1/agentdemo , https://github.com/kolodny/playcast , https://github.com/palamut62/promo-video-recorder |
| shot-scraper video | 30 June 2026 | https://shot-scraper.datasette.io/en/stable/video.html |
| Remotion, Canvas Capture [V] | "not yet officially released" | https://www.remotion.dev/docs/canvas-capture |
| Remotion, templates and blocks [V] | No browser, terminal or cursor part (pages of 23 December 2026) | https://www.remotion.dev/templates and https://www.remotion.dev/elements |
| ttyd, xterm.js, Playwright plugins | Versions from the ttyd source and the npm registry | https://github.com/tsl0922/ttyd , https://registry.npmjs.org/@xterm%2fxterm , https://registry.npmjs.org/playwright-video , https://registry.npmjs.org/playwright-recorder-plus |
| Remotion, licence [V] | Free up to 3 people. Then 25 USD a month per seat, at least 100 a month for automated rendering | https://www.remotion.dev/docs/license/pricing |
| One developer's demo | 56 seconds, about 30 minutes, one clip per beat, 13 July 2026 | https://dev.to/earthwalker17/how-i-made-a-product-demo-with-claude-code-playwright-and-ffmpeg-2ach |
| Claude Code replays | A web page from a saved session | https://dev.to/es617/turning-claude-code-sessions-into-html-replays-4amo |

### Capture engineering

| Claim | Value | URL |
| --- | --- | --- |
| PostHog froze the clock | About 3.5 million videos, in production since March 2026. Post of 9 September 2026 | https://posthog.com/blog/multimodal-models-need-video |
| Browserbase left page replay | "often looked correct at first glance while lying about what actually happened", 15 January 2026 (older) | https://browserbase.com/blog/session-recordings |
| Playwright screencast | New interface in 1.59 (1 April 2026): "coding agents can produce video evidence of their work". Frame rate option in 1.64 (7 October 2026), MP4 in 1.66 (10 December 2026). "The video can only contain as many distinct frames as the browser produces" | https://playwright.dev/docs/release-notes and https://playwright.dev/docs/api/class-screencast |
| Live capture on a fast Mac | 1280 x 720 at about 60 frames a second. Nobody counted how many frames differed. 14 December 2026 | https://dev.classmethod.jp/articles/playwright-cli-mp4-video-without-ffmpeg/ |
| Chrome device toolbar | Set the pixel ratio, "Capture screenshot" (changed February 2024, older) | https://developer.chrome.com/docs/devtools/device-mode |
| n8n versions | 3.7.5 stable | https://docs.n8n.io/changelog/ |
| n8n 3 needs Docker | "requires a Docker-based deployment", "no longer supports installations run using npm or npx n8n" | https://docs.n8n.io/changelog/v30-breaking-changes |
| Mailpit, Grist, JupyterLab | Licences MIT, Apache 2.0, BSD | https://github.com/axllent/mailpit , https://github.com/gristlabs/grist-core , https://github.com/jupyterlab/jupyterlab |
| Blockscout | Own licence, version 1.1, in force since 20 November 2026 | https://raw.githubusercontent.com/blockscout/blockscout/master/LICENSE |
| IBKR, draft trades | Tab "AI Instructions", buttons "Review & Submit" and "Reject" (guides of 13 November and 19 August 2026) | https://ibkrguides.com/ibkrdesktop/gen-ai-instructions.htm and https://www.ibkrguides.com/clientportal/gen-ai-instructions.htm |
| IBKR, Autonomous Trading | Connector version 1.2.1, 27 October 2026 | https://ibkrguides.com/releasenotes/connector-v1.2.1.htm |

### Learning and reading

| Claim | Value | URL |
| --- | --- | --- |
| AutoCue, Graphics Interface 2026 | 87 survey answers: 87% follow while doing, 67% keep replaying, 59% get a different result from the same steps, 46% lose attention, 39% disturbed by switching windows. Test with 24 people: 1,067 against 1,404 s (p = 0.003), 3 against 7 breakdowns (p = 0.007) | https://cs.uwaterloo.ca/~dvogel/gi2026/papers/1020b.pdf |
| Version mismatch, DIS 2024 (older) | 26 people. 89.8% success when the feature could be reached, 15.4% when it was missing, 34.6% when it was greyed out | https://hal.science/hal-04570989v1 |
| Typing speed (2018, older) | 136 million keystrokes, 52 words a minute on average | https://www.aalto.fi/en/news/the-traits-of-fast-typists-discovered-by-analysing-136-million-keystrokes |
| Reading speed for subtitles | Up to 20 characters a second for adults | https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide |
| How fast models answer, through the API | Averages of the last days, read on 24 December 2026. Claude Opus 5.6: 120 to 128 tokens a second, depending on the effort setting. First word after 138, 25, 15, 10 and 9 s, from the highest setting to the lowest. Claude Sonnet 5.6: 156 to 170, and 135, 42, 18, 10 and 7 s. "Ten times faster" assumes that a token is about three quarters of a word | https://artificialanalysis.ai/models/claude-opus-5-6 and https://artificialanalysis.ai/models/claude-sonnet-5-6 |
| Silent reading (2019, older) | 238 words a minute: adults, English, non-fiction | https://reader.ku.edu/sites/reader/files/2024-01/How%20many%20words%20do%20we%20read%20per%20minute%20(1).pdf |

### Rules and law

| Claim | Value | URL |
| --- | --- | --- |
| ASA, King.com | Upheld in part, 4 November 2026: ad (a) only | https://www.asa.org.uk/rulings/king-com-ltd.html |
| ASA, Scopely | Upheld in part, 4 November 2026: one ad upheld, one cleared | https://www.asa.org.uk/rulings/scopely-inc.html |
| ASA, Omnilojo (a Singapore company) | Upheld, 4 November 2026: all three ads, one of them without a cursor | https://www.asa.org.uk/rulings/omnilojo-pte-ltd.html |
| ASA, Century Games (a Singapore company) | Upheld, 18 November 2026: two playable ads and a video that did not match the game | https://www.asa.org.uk/rulings/century-games-pte-ltd.html |
| CAP advice (2024, older) | "Small print can clarify but not contradict" | https://www.asa.org.uk/news/don-t-hate-the-player-hate-the-game-play-misleading-gameplay-in-videogame-ads.html |
| FTC v. Colgate-Palmolive (1965, older) | 380 U.S. 374. The quoted words are the Court's summary of the regulator's finding of 1961 | https://www.law.cornell.edu/supremecourt/text/380/374 |
| NAD on the Gemini video (2024, older) | "Sequences shortened throughout" | https://bbbprograms.org/media/newsroom/decisions/google-gemini and https://www.kelleydrye.com/viewpoints/blogs/ad-law-access/google-unlists-gemini-video-after-nad-inquiry |
| Zhang Xiaoquan incident | 6 September 2026. Page text written by AI | https://oecd.ai/en/incidents/2026-09-06-c52c |
| Anthropic consumer terms | In force since 8 October 2025 (older) | https://www.anthropic.com/legal/consumer-terms |
| Anthropic trademark guidelines | 1 August 2024 (older) | https://www.anthropic.com/legal/trademark-guidelines |
| OpenAI brand page and terms | The sentence on screenshots stands in the part "Plugins". Terms in force since 1 January 2026 (older) | https://openai.com/brand/ and https://openai.com/policies/row-terms-of-use/ |
| Google, showing products | Tutorial videos, "Don't recreate or modify" | https://partnermarketinghub.withgoogle.com/brands/google/branding-guidelines/how-to-show-googles-brand/ |
| Google, film and TV | "Don't invent functionality" | https://partnermarketinghub.withgoogle.com/brands/google/use-cases/entertainment/ |
| Microsoft, screenshots | Allowed whole and unaltered, with the line "Used with permission from Microsoft." | https://www.microsoft.com/en-us/legal/intellectualproperty/copyright/permissions |
| Interactive Brokers, website notice | "without the prior written consent of Interactive Brokers LLC". Same text on the US, UK and Singapore sites | https://www.interactivebrokers.com/en/general/homepage-disclosures.php |
| TradingView, charts | With visible credit (section 4). No robots or other automated means | https://www.tradingview.com/policies/ |
| n8n, licence questions | Paid training allowed. The example is a live workshop | https://docs.n8n.io/n8n-community-license/community-license/license-faq |
| New Kids on the Block v. News America (1992, older) | Three-part test | https://cyber.harvard.edu/people/tfisher/IP/1992_New_Kids_Abridged.pdf |
| UK Trade Marks Act 1994, section 11 | Honest use | https://www.legislation.gov.uk/ukpga/1994/26/section/11 |
| Singapore Trade Marks Act 1998, section 28 | Honest use, narrower than in the UK | https://sso.agc.gov.sg/Act/TMA1998 |
| Singapore Copyright Act 2021, sections 190 and 191 | Fair use | https://sso.agc.gov.sg/Act/CA2021 |
| YouTube, AI disclosure | Realistic altered content | https://support.google.com/youtube/answer/14328491?hl=en |
| YouTube, monetisation | Templates, AI personas on finance | https://support.google.com/youtube/answer/1311392?hl=en |
| YouTube, spam rules | "this disclosure is not a free pass to violate our policies" | https://support.google.com/youtube/answer/2801973?hl=en-GB |
| Udemy, AI checklist | Read in a browser, because the page is built by script | https://success.udemy.com/s/article/30999984483607 |
| Udemy, video standards | At least 720p, 16:9, clear visuals | https://success.udemy.com/s/article/229232767 |
| Udemy, restricted topics | "Instruction which is intentionally misleading" | https://success.udemy.com/s/article/229233027 |
| Udemy, course description | AI sentence at the beginning | https://success.udemy.com/s/article/33490280024087 |
| Singapore advertising code (2008, older) | Clauses 5.1, 5.2, 12.2, 13.3 | https://asas.org.sg/About/Code |
| ASAS, 2025 figures and its view on labels | 379 pieces of feedback, seven on generative AI. "regardless of the tools used or the disclosures added" | https://www.marketing-interactive.com/misleading-ai-ad-complaints-on-the-rise-says-asas |

---

## Appendix A. Prototype code

Written and rendered today in a scratch copy of the studio. Stills were checked by eye. Nothing in the repo was changed. It is a starting point, not finished work: no tests, no vertical format yet.

### A1. `parts.js`: camera, lift-out, keys, terminal replay, label

```js
// Five parts for real screens. Every pixel is a function of time. Drop into studio/kit and import from 'kit'.
import { win } from 'kit';
const div = (css, html = '', parent) => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; parent?.appendChild(e); return e; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** A move from 0 to 1 that starts fast, settles slowly and never overshoots. t90: seconds until 90% is done. */
export const crit = (t90 = 0.45) => { const w = 3.89 / t90, dur = 7.6 / w, f = u => 1 - (1 + u) * Math.exp(-u); return { dur, ease: p => f(w * p * dur) / f(w * dur), at: t => t <= 0 ? 0 : f(w * t) }; };

/** Camera on a box, but never past the edge of the window it belongs to. view and r: { x, y, w, h }. */
export function camIn(s, view, r, at, { zoom = 1.8, t90 = 0.45 } = {}) {
  const hw = s.W / 2 / zoom, hh = s.H / 2 / zoom, fit = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi), c = crit(t90);
  s.camTo({ x: fit(r.x + r.w / 2, view.x + hw, view.x + view.w - hw), y: fit(r.y + r.h / 2, view.y + hh, view.y + view.h - hh), zoom }, at, c.dur, c.ease);
}

/** Lift a part out: the whole screen stays, dimmed, and a sharp enlarged copy floats forward. app: a recording(). name: a marked step. */
export function lift(s, app, name, at, { scale = 2.2, until, pad = 14, dim = 0.5 } = {}) {
  const t0 = s.at(at), t1 = until === undefined ? Infinity : s.at(until), r = app.rect(name), c = crit(0.45), el = app.frame.el, k = parseFloat(el.style.width) / app.meta.w;
  const box = { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 }, left = parseFloat(el.style.left), top = parseFloat(el.style.top) + (app.frame.bar ? 66 : 0);
  const veil = div('position:absolute;inset:0;background:#101114;opacity:0;z-index:40', '', s.hud);
  const card = div(`position:absolute;left:0;top:0;width:${box.w}px;height:${box.h}px;z-index:41;transform-origin:0 0;overflow:hidden;border-radius:${12 / scale * 2}px;box-shadow:0 24px 70px rgba(16,17,20,.38),0 0 0 1px rgba(16,17,20,.12);visibility:hidden`, '', s.hud);
  const states = [...el.querySelectorAll('img')], pic = card.appendChild(new Image()); pic.style.cssText = `position:absolute;left:${left - box.x}px;top:${top - box.y}px;width:${app.meta.w * k}px;height:${app.meta.h * k}px`;
  const to = { x: (s.W - box.w * scale) / 2, y: (s.H - 150 - box.h * scale) / 2 + 40 };
  s.onFrame(t => {
    const p = c.at(t - t0) * (1 - c.at(t - t1)), now = states.find(i => i.style.visibility === 'visible'); if (now && pic.src !== now.src) pic.src = now.src;
    veil.style.opacity = dim * p; card.style.visibility = p > 0.002 ? 'visible' : 'hidden'; card.style.transform = `translate(${box.x + (to.x - box.x) * p}px,${box.y + (to.y - box.y) * p}px) scale(${1 + (scale - 1) * p})`;
  });
}

/** Shortcut on screen. keys(s, 'Ctrl Enter', at, { label: 'Run it' }). The caps go down together at `at`. */
export function keys(s, combo, at, { x = '50%', y = 770, hold = 1.5, label = '' } = {}) {
  const t = s.at(at), row = div(`position:absolute;left:${typeof x === 'number' ? x + 'px' : x};top:${y}px;display:flex;gap:16px;align-items:center;transform:translateX(-50%);z-index:62`, '', s.hud), font = "'Schibsted Grotesk'";
  const caps = combo.split(' ').map(c => div(`min-width:104px;height:104px;padding:0 30px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:20px;background:#fff;color:#16171a;font:650 50px/1 ${font};box-shadow:0 0 0 2px rgba(20,22,26,.16),0 8px 0 #c9cbc8,0 22px 50px rgba(20,22,26,.25)`, c, row));
  if (label) div(`font:600 42px/1 ${font};color:#fff;background:#16171a;border-radius:16px;padding:22px 28px;margin-left:12px`, label, row);
  const first = t - 0.1 - 0.18 - 0.065 * (caps.length - 1), out = t + hold; s.sfx('key-enter', t);
  s.onFrame(u => { row.style.visibility = u >= first && u < out + 0.15 ? 'visible' : 'hidden'; row.style.opacity = 1 - clamp((u - out) / 0.15);
    caps.forEach((e, i) => { const up = 1 - (1 - clamp((u - first - i * 0.065) / 0.18)) ** 3, d = u - t, down = d < -0.08 || d > 0.3 ? 0 : d < 0 ? 1 + d / 0.08 : d < 0.08 ? 1 : 1 - (d - 0.08) / 0.22; e.style.opacity = up; e.style.transform = `translateY(${(1 - up) * 26 + down * 8}px)`; }); });
}

/** Replay a real terminal session. screens: [{ t, html }] from snap.mjs. cuts: [[from, to, seconds in the film]] shorten long waits. */
export function termReplay(s, screens, at, { x = 160, y = 72, w = 1600, h = 858, size = 40, title = 'Terminal', cuts = [] } = {}) {
  const f = win(s, { x, y, w, h, title, cls: 'term' }), t0 = s.at(at), film = real => real - cuts.reduce((a, [p, q, len]) => a + (real >= q ? q - p - len : real > p ? (real - p) * (1 - len / (q - p)) : 0), 0);
  const pages = screens.map(q => { const e = div('position:absolute;left:34px;top:26px;visibility:hidden', q.html.slice(q.html.indexOf('<pre>'), q.html.lastIndexOf('</pre>') + 6), f.body); e.querySelectorAll('pre,pre>div').forEach(n => Object.assign(n.style, { margin: 0, background: 'none', color: '#e6e7e4', font: `500 ${size}px/1.32 'IBM Plex Mono'` })); return e; });
  const ts = screens.map(q => t0 + film(q.t)); let on = -1;
  s.onFrame(t => { let n = -1; while (n + 1 < ts.length && ts[n + 1] <= t) n++; if (n === on) return; if (pages[on]) pages[on].style.visibility = 'hidden'; if (pages[n]) pages[n].style.visibility = 'visible'; on = n; });
  return { ...f, film: real => t0 + film(real), end: ts.at(-1) };
}

const KINDS = { real: ['Real screen', '#1f7a4d'], answer: ['Real answer, recreated window', '#8a5a00'], teaching: ['Recreated for teaching', '#5b5f66'], money: ['Made-up account', '#a02c2c'] };
/** What this screen is. Own plate, top left, fixed layer: a zoom or a dimmed frame cannot hide it. until: when the next label takes over. */
export function label(s, kind, more = '', { at = 0, until } = {}) {
  if (!KINDS[kind]) s.fail(`label: no kind "${kind}"`); const [word, c] = KINDS[kind] ?? KINDS.teaching, a = s.at(at), b = until === undefined ? Infinity : s.at(until);
  const e = div(`position:absolute;left:56px;top:14px;height:46px;display:flex;align-items:center;gap:14px;padding:0 20px 0 16px;border-radius:12px;background:#fff;color:#16171a;box-shadow:0 0 0 2px rgba(20,22,26,.14),0 6px 20px rgba(20,22,26,.12);font:500 28px/1 'Schibsted Grotesk';z-index:75`, `<i style="width:16px;height:16px;border-radius:50%;background:${c}"></i><b style="font-weight:700">${word}</b>${more ? `<span>${more}</span>` : ''}`, s.hud);
  s.onFrame(t => { e.style.visibility = t >= a && t < b ? 'visible' : 'hidden'; }); return e;
}
```

How it was used. The window numbers are the corrected ones from 5.5. The test itself ran with x 180, w 1560 and h 874:

```js
import { recording } from 'kit';
import { camIn, lift, keys, termReplay, label } from './parts.js';
export default { theme: 'base', scenes: {
  a: async s => { const V = { x: 195, y: 72, w: 1530, h: 858 }, app = await recording(s, '/episodes/parts/assets/rec/wide', { ...V, title: 'localhost:5692', start: 'workflow' });
    label(s, 'real', 'n8n 3.7.5, Dec 2026. Waiting time cut. Made-up data', { until: 11 }); label(s, 'real', 'Mailpit 1.35.1, Dec 2026. Made-up data', { at: 11 });
    camIn(s, V, app.rect('the rule'), 1.0, { zoom: 2.1 }); app.wide(3.2, 0.9); app.play('run', 4.4); lift(s, app, 'sent', 5.4, { until: 7.6, scale: 2.6 }); keys(s, 'Ctrl Enter', 9.0, { label: 'Run the workflow', x: 470, y: 640 }); app.play('four mails', 11.0); },
  b: async s => { const q = await s.load(fetch('/episodes/parts/assets/claude64.json').then(r => r.json())); termReplay(s, q, 0.4, { cuts: [[1.3, 7.0, 0.5]], title: 'claude' }); label(s, 'real', 'Claude Code 2.1.357, Dec 2026. Waiting time cut'); },
} };
```

### A2. `hand.mjs`: screenshots by hand become a recording

```js
// Screenshots taken by hand (01.png, 02.png ...) plus shots.json -> the same states.json that studio/kit/media.js recording() plays.
// usage: node hand.mjs <folder with shots.json and PNG files> <out folder>
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync as run } from 'node:child_process';
const [dir, out] = process.argv.slice(2), d = JSON.parse(fs.readFileSync(path.join(dir, 'shots.json'), 'utf8')), done = new Map(); fs.mkdirSync(out, { recursive: true });
const size = f => run('identify', ['-format', '%w %h', f]).toString().trim().split(' ').map(Number);
const file = id => { if (done.has(id)) return done.get(id); const src = path.join(dir, id + '.png'), [w, h] = size(src), k = w / d.w; if (Math.abs(h / k - d.h) > 1) throw Error(`${id}.png is ${w} x ${h}: not a ${d.w} x ${d.h} window. Take it again.`); if (k < 2) console.log(`${id}.png is only ${k}x. It will be soft when we zoom in.`);
  const boxes = (d.hide || []).flatMap(([x, y, bw, bh, c = '#e9eaec']) => ['-fill', c, '-draw', `rectangle ${x * k},${y * k} ${(x + bw) * k},${(y + bh) * k}`]), name = id + '.webp'; run('convert', [src, ...boxes, '-quality', '90', path.join(out, name)]); done.set(id, name); d.scale = k; return name; };
let at = [d.w / 2, d.h * 0.6]; const steps = d.steps.map(q => { const rect = q.rect && { x: q.rect[0], y: q.rect[1], w: q.rect[2], h: q.rect[3] }, s = { name: q.name };
  if (q.click) { at = q.click; return { ...s, kind: 'click', x: at[0], y: at[1], rect, before: file(q.before), frames: [file(q.after)] }; }
  if (q.type) return { ...s, kind: 'type', text: q.type, x: at[0], y: at[1], rect, frames: q.frames.map(file) };
  if (q.key) return { ...s, kind: 'key', key: q.key, x: at[0], y: at[1], rect, frames: [file(q.after)] };
  return { ...s, kind: rect ? 'mark' : 'snap', x: at[0], y: at[1], rect, frames: [file(q.shot)] }; });
fs.writeFileSync(path.join(out, 'states.json'), JSON.stringify({ url: d.url || '', title: d.title, taken: d.taken, by: 'hand', w: d.w, h: d.h, scale: d.scale, steps }, null, 1)); console.log(out, steps.length, 'steps,', done.size, 'pictures at', d.scale + 'x');
```

The list, `shots.json`, next to `01.png`, `02.png`, `03.png`. Positions are in the app's own pixels, not in picture pixels:

```json
{ "title": "Claude, Pro plan, Singapore", "taken": "2026-12-23", "w": 1120, "h": 580, "hide": [[8, 540, 180, 36]],
  "steps": [ { "name": "start", "shot": "01" },
             { "name": "connectors", "click": [741, 429], "rect": [690, 411, 103, 36], "before": "01", "after": "02" },
             { "name": "result", "shot": "03", "rect": [293, 96, 420, 60] } ] }
```

### A3. Terminal: record and convert

`record_term.py`. Tested today on Claude Code's first screen (11 screens) and on a small script (23 screens):

```python
# Record a real terminal program as asciicast v2: a list of (time, text). No screen needed. Clean environment, own HOME.
# usage: python3 record_term.py out.cast 64 14 20 /tmp/home "7:down 8.5:down 10:enter" claude
import codecs, fcntl, json, os, pty, select, signal, struct, sys, termios, time
out, cols, rows, secs, home, plan, *cmd = sys.argv[1:]; cols, rows, secs = int(cols), int(rows), float(secs)
KEYS = {'up': '\x1b[A', 'down': '\x1b[B', 'right': '\x1b[C', 'left': '\x1b[D', 'enter': '\r', 'esc': '\x1b', 'tab': '\t', 'space': ' ', 'ctrl-c': '\x03'}
keys = [(float(t), KEYS.get(k, k)) for t, k in (q.split(':', 1) for q in plan.split())]
pid, fd = pty.fork()
if pid == 0:
    env = {'PATH': os.environ['PATH'], 'HOME': home, 'TERM': 'xterm-256color', 'COLORTERM': 'truecolor', 'LANG': 'C.UTF-8', 'COLUMNS': str(cols), 'LINES': str(rows)}
    env.update({k: v for k, v in os.environ.items() if k in ('ANTHROPIC_API_KEY', 'HTTPS_PROXY', 'SSL_CERT_FILE', 'NODE_EXTRA_CA_CERTS')}); os.execvpe(cmd[0], cmd, env)
fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack('HHHH', rows, cols, 0, 0)); text = codecs.getincrementaldecoder('utf8')('replace'); t0 = time.time(); ev = []; now = lambda: time.time() - t0
while now() < secs:
    if keys and now() > keys[0][0]: os.write(fd, keys.pop(0)[1].encode())
    try:
        if select.select([fd], [], [], 0.02)[0]: ev.append([round(now(), 3), 'o', text.decode(os.read(fd, 65536))])
    except OSError: break                                              # the program has ended
for sig in (signal.SIGTERM, signal.SIGKILL):
    try: os.kill(pid, sig); time.sleep(0.3); os.waitpid(pid, os.WNOHANG)
    except (ProcessLookupError, ChildProcessError): break
with open(out, 'w') as f:
    for line in [{'version': 2, 'width': cols, 'height': rows, 'command': ' '.join(cmd)}, *ev]: f.write(json.dumps(line) + '\n')
print(len(ev), 'events,', ev[-1][0] if ev else 0, 's')
```

`snap.mjs`, run as `node snap.mjs in.cast out.json`:

```js
// asciicast -> one HTML picture of the screen per event, so the film can ask "what did it look like at second t?"
import pkg from '@xterm/headless'; import ser from '@xterm/addon-serialize'; import fs from 'node:fs';
const { Terminal } = pkg, { SerializeAddon } = ser, [head, ...ev] = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse);
const t = new Terminal({ cols: head.width, rows: head.height, allowProposedApi: true, convertEol: false, scrollback: 2000 }), s = new SerializeAddon(); t.loadAddon(s);
const out = []; for (const [at, kind, data] of ev) { if (kind !== 'o') continue; await new Promise(r => t.write(data, r)); out.push({ t: at, x: t.buffer.active.cursorX, y: t.buffer.active.cursorY, html: s.serializeAsHTML({ includeGlobalBackground: false, scrollback: 0 }) }); }
fs.writeFileSync(process.argv[3], JSON.stringify(out));
```

### A4. The word map and its check

```js
// run in the page with every picture
const WORDS = () => { const out = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) { const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue; const e = n.parentElement, c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity < 0.3) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) { if (b.width < 2 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
      const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); if (top && !e.contains(top) && !top.contains(e)) continue;      // covered by something else
      out.push({ t: t.slice(0, 80), x: b.x, y: b.y, w: b.width, h: b.height, px: parseFloat(c.fontSize) }); } } return out; };

// which words are too small, or cut by the frame, at a given camera? V = window: x, y of the app's top left corner, k = drawn width / capture width
const check = (words, V, cx, cy, z) => { const v = { l: cx - 960 / z, r: cx + 960 / z, t: cy - 540 / z, b: cy + 540 / z }, small = [], cut = [];
  for (const q of words) { const x0 = V.x + q.x * V.k, x1 = x0 + q.w * V.k, y0 = V.y + q.y * V.k, y1 = y0 + q.h * V.k; if (x1 < v.l || x0 > v.r || y1 < v.t || y0 > v.b) continue;
    if (x0 < v.l || x1 > v.r || y0 < v.t || y1 > v.b) cut.push(q.t); if (q.px * V.k * z < 28) small.push(q.t); } return { small, cut }; };
```

---

## Verification log

A second checker (also Claude) opened the sources below on 24 December 2026 and tried to prove this file wrong. "Fixed" means that the text above has been changed. "Confirmed" means that the source says it today, with the same number and unit.

| Claim | Verdict | Checked against |
| --- | --- | --- |
| Anthropic bars access "through automated or non-human means" on personal plans | Confirmed word for word, in force since 8 October 2025. Its trademark page says nothing about screenshots | Consumer terms, trademark guidelines |
| King.com ruling: "Upheld" | Wrong. Upheld for one ad of two, and the same small print counted in favour of the other. Fixed | ASA ruling, 4 November 2026 |
| Without a cursor, a picture of an idea is safe | Too strong. An ad without a cursor was ruled against the same day. Fixed | ASA rulings: Scopely, Omnilojo. Century Games added |
| OpenAI bans ChatGPT screens in promotional material | Out of context. The sentence is written for makers of ChatGPT plugins. Kept only as our own caution. Fixed | OpenAI brand page and terms |
| Microsoft allows whole, unaltered screenshots | Confirmed. Missing: the credit line, full product names, no start-up screens. A lift-out does not clearly comply. Fixed | Microsoft, copyright permissions |
| TradingView charts are fine in video with a credit | Confirmed. Missing: no robots, no unagreed commercial use of its services. Fixed | TradingView policies |
| "Don't recreate or modify Google's product UI" | Confirmed. The second Google quote is from a page for film and TV. Fixed | Two Google brand pages |
| Interactive Brokers' website notice | Confirmed word for word on the US, UK and Singapore sites. Whether it covers the apps stays **UNVERIFIED** | The three notices |
| "AI Instructions", "Review & Submit", "Reject", 49 tools | Confirmed. New since 27 October 2026: trading without a confirmation. Added | IBKR guides, release note 1.2.1, the connector's own tool list |
| n8n's licence allows paid teaching | Softened. Its only example is a live workshop | n8n licence questions |
| n8n 3 does not run through npm or npx. 3.7.5 is stable | Confirmed. npm still serves the 2.x line (2.50.19) | n8n 3.0 breaking changes, change log, npm, and the start-up text in our own log |
| Blockscout limits commercial use | Confirmed. Version and exceptions added | Licence file |
| Naming a product: US test, UK and Singapore law | US quote and UK section confirmed. Singapore's section is narrower than we said. Fixed | The three texts |
| Colgate: "done with their own eyes" | Right words, but the Court is summing up the regulator, and the product was shaving cream, not a razor. Limit added. Fixed | 380 U.S. 374 |
| Gemini video, Zhang Xiaoquan scissors | Confirmed | NAD and Kelley Drye, OECD page |
| YouTube: AI disclosure, templates, AI personas on finance | Confirmed. "May not earn" replaced by YouTube's own words | YouTube Help 14328491, 1311392, 2801973 |
| Udemy: AI rules, video rules, AI sentence first, nothing on recreated screens | Confirmed on the four linked pages. Two other pages need a login and stay **UNVERIFIED** | Udemy support pages |
| Singapore advertising code, 379 pieces of feedback | Confirmed. The authority's sentence on disclosures added | Code (PDF), Marketing-Interactive |
| The n8n recording: 7 steps, 7 pictures, 4 mails | Confirmed from the saved files: 3360 x 1740 pixels, and four of the six invoices are over seven days late. The 144 s were not measured again | The saved recording |
| Live capture gives "about 5 different frames a second" | Wrong conclusion. Our own script moved the page only 5 times a second. Measured again: 13 to 17. Fixed | Playwright 1.63 and 1.66.1 on this machine, Playwright's documentation |
| "Playwright records video by itself since 1.59" | Wrong. It did so for years. 1.59 brought a new interface. Fixed | Release notes, npm dates |
| Virtual time runs CSS "about twice too fast" | Not constant: 5% to 105% too fast in five runs. Fixed | Test repeated four times |
| Stopped clock: "ticks appear in the right order" | Wrong. All five land on one frame. Fixed | The 60 saved frames |
| Zoom times of the recorders | Cap confirmed. OpenScreen and Recordly wrong: a spring follows the curve, so the zoom is slower. Fixed | Source code at the cited commits, simulated frame by frame |
| "The newest recorders have all moved this way" | Too strong. True of Cap and Recordly. Fixed | The same code |
| Cap: automatic zoom, keys, idle cursor, click ring | Confirmed. A press to 80% is the older default. The 30 px corner radius was not found and is gone | Cap at 647184a |
| webreel, playwright-presenter, Ultrademo | Numbers and quotes confirmed. webreel adds a slight wobble | Code at the cited commits |
| HyperFrames: "never more than two real viewport moves per shot" | **UNVERIFIED.** That copy did not open. Today's rules quoted instead | HyperFrames' public guide and npm package 0.10.66 |
| The 1,560 px window "ends above the captions" | Wrong by 16 px. Now 1,530 px, table worked out again. "24% larger" still holds | Test frame with the new size: lower edge at 930 |
| AutoCue: 1,067 against 1,404 s, 3 against 7 | Confirmed: medians, 12 people in each group. "The main thing that stops learners" and "more than any other effect" were too strong. Fixed | The paper (PDF) |
| Version mismatch: 90% against 25% | Right, but the 25% is the average of 15% (missing) and 35% (greyed out). Fixed | The paper (PDF) |
| Model speed 121 to 129 tokens a second, 138 s wait | Confirmed, but as averages of the last days. The long wait belongs to the highest setting only. Fixed | Artificial Analysis |
| Screen Studio 4 and 4.2.1 | Confirmed. The missing spring controls rest on one user's post. The maker's warning about hidden data added | Change log, version 4 page, feedback board |
| Prices: Screen Studio, Tella, Arcade, Supademo, Remotion | Confirmed | The makers' pages |
| PostHog, Browserbase, HeyGen quotes | Confirmed word for word. "Why the industry left live capture" is now "two teams" | The three posts |
| Licences and versions in sections 4 and 7 | Confirmed. NocoDB is under the Sustainable Use License, JupyterLab under BSD | Licence files, npm, PyPI and Go registries |
| Recipe: password hash, owner variables since n8n 2.17, Grist settings | Confirmed | Hash worked out again, n8n change log, Grist's read-me |
| 20 characters a second, 52 words a minute typed, 238 read | Confirmed. The 238 is for adults who read English non-fiction silently | Netflix, Aalto, the 2019 paper (PDF) |
