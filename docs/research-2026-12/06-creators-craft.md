# 06. Craft: how the best explainers are built, and the numbers we build to

Track: craft. Written 24 December 2026. Every source was opened that day unless its row in section 14 says otherwise. A second checker (also Claude) re-opened the main sources the same day and corrected this file. What changed is in [section 15](#15-verification-log).

Tags: **[P]** published by someone else. **[V]** published by a company that sells something related. **[M]** measured by us on 24 December 2026. **[H]** house rule: our own judgement, built from the others. Change an [H] rule as soon as our own retention data disagrees with it.

Sizes are for a 1920 x 1080 frame. One frame is 33 ms (30 frames a second).

## What this means for us

1. **Topic, title and promise come before any animation.** Ben Felix has 5.3M views, about 28 times the videos he uploaded around it, from one locked shot. Nate Herk has 606K, nearly three times the videos around it, from a plain screen recording. Nothing enters animation until the title, the thumbnail and a one-sentence promise are agreed.
2. **Every script has three columns: hear, see, source.** A new row every one or two sentences. "Text slide" and "B-roll" are banned entries.
3. **Change the picture every 3 to 5 seconds on average.** In the 14 fully edited videos we sampled, a new picture arrives about every 3 to 4 seconds (an estimate from preview frames, not a count of cuts). Our old previews scored zero, and one held a single frozen picture for 63 seconds.
4. **One master picture per video, that comes back and grows.** Jeff Su, ByteByteGo, Johnny Harris and 3Blue1Brown all do this. Draw it once in its final form, then reveal it.
5. **Put a worked example with real numbers in the middle.** The one tall hump in Ben Felix's replay curve is the minute in which he works his two sums. That is one video, so it is a bet to test. Across 20 videos, explanatory graphics are on screen at 57 to 59% of the strongest replay peaks and in 41% of random frames: a real lean, not a law.
6. **Speak with more energy, then stop on purpose.** 175 to 190 words a minute while talking in videos, 160 to 175 in lectures, with planned silences. Our old model was 150. Speed tends to go with energy, and the largest study we have advises against forcing it (5.5).
7. **Few words, big.** 54 px or more for anything the viewer must read, 40 px for labels, 96 to 200 px for the hero number. About 5 words on screen is normal. 12 is the ceiling.
8. **Land the picture on the word.** Start 3 frames before it. Two frames late is the limit. The old pilot's drift of 0.4 to 0.9 seconds fails this.
9. **Sound is designed, not added.** Music sits 18 to 22 dB under speech in videos and changes every 20 to 60 seconds. No music under teaching in lectures. Half a second of silence before the line that matters. A tested mix recipe is in 5.17.
10. **James is the named human, in his own voice or a clone of it.** YouTube will not pay channels whose AI personas give finance advice. Each video also needs its own subject and a real point of view: YouTube allows a repeated format only if the substance of each video is different. Fresh art direction for each one is our choice, not their rule.

## Contents

| If you are | Read |
| --- | --- |
| Writing a script | 2.4 openings, 5.1 to 5.5, template 6 or 7, devices 8, slop list 9 |
| Animating | 5.6 to 5.16, devices 8, checks 11 |
| Mixing sound | 5.17 |
| Changing the repo | 10 and 11 |
| Doubting a number | 13, 14 and 15 |

1. [How we measured](#1-how-we-measured-and-what-the-numbers-cannot-tell-you)
2. [Evidence: what the winning videos do](#2-evidence-what-the-winning-videos-do)
3. [Evidence: what the makers say](#3-evidence-what-the-makers-say)
4. [Evidence: retention benchmarks](#4-evidence-retention-benchmarks)
5. [The rulebook](#5-the-rulebook)
6. [Beat template: 8 to 10 minute explainer](#6-beat-template-8-to-10-minute-explainer)
7. [Beat template: 6 minute lecture](#7-beat-template-6-minute-lecture)
8. [Thirty visual devices](#8-thirty-visual-devices)
9. [Looks like AI slop: avoid](#9-looks-like-ai-slop-avoid)
10. [Old repo rules: keep, change, drop](#10-old-repo-rules-keep-change-drop)
11. [Checks a script can run](#11-checks-a-script-can-run)
12. [Where code lets us beat them](#12-where-code-lets-us-beat-them)
13. [Unverified, and gaps](#13-unverified-and-gaps)
14. [Sources](#14-sources)
15. [Verification log](#15-verification-log)

---

## 1. How we measured, and what the numbers cannot tell you

- **Picking the videos.** For 24 channels we listed the latest uploads (up to 150) and compared each video with its channel's median. "x26" means 26 times that median. This rewards ideas that travelled, not channels that are simply large.
- **Read those multiples as rough.** YouTube changed what a public view is. Since 24 August 2026 a view counts from the first frame, and since November 2026 the public number also adds people estimated to be watching together on a TV. 13 of our 34 videos came out after the August change. In one ad platform's sample of more than 75,000 videos, only six in ten of the new public views were "engaged" views, meaning people who stayed past the first seconds [V, September 2026]. A median over a whole channel also mixes its small years with its big ones. So 14.2 adds a second multiple, against the 20 uploads nearest in time, which cancels most of both problems. Where the two disagree, trust the second.
- **Pictures a minute.** YouTube publishes small preview frames for each video, about one every 5 seconds (10 seconds for longer videos). We counted how often two neighbouring frames had a different composition, then estimated a rate. It counts pictures, not cuts.
  - At a 10-second gap the rate is a floor.
  - It cannot see small things added to a constant background. Drawn videos (3Blue1Brown, ByteByteGo, Finematics, Whiteboard Crypto) score near zero although something is always being drawn. They are marked "drawn".
- **Replays.** YouTube shows a public "most replayed" curve with 100 points per video. A peak means people went back. It is not retention.
- **Words and text size.** 102 full-size frames, three per video, from 34 videos.
- **Speaking speed.** Ten public transcripts: words divided by running time, pauses included.

**The big caveat.** We studied winners only. A technique that appears in all of them may also appear in thousands of failures. Nothing here proves that fast pictures cause views. Ben Felix and 3Blue1Brown show that they do not have to.

---

## 2. Evidence: what the winning videos do

### 2.1 Case studies

We viewed a contact sheet for 24 videos and read ten transcripts. Times are minutes and seconds. The "x" figures are against the channel's median. Against neighbouring uploads (14.2) several fall by about half: Patrick Boyle x1.6, Wendover x2.3, Nate Herk's trader x2.8, Fireship x3.5, ByteByteGo x4.6, Whiteboard Crypto's Web 3.0 x10.6. Neo rises, to x30.3.

#### Software and AI

**Jeff Su, "AI Agents, Clearly Explained"** (`FwOTs4UxQS4`, April 2025, 10:09). 6.02M views, x26.

- Built: quick cuts of people saying "agent" (0:03 to 0:19). The gap at 0:19: explanations are "either too technical or too basic". A three-step map at 0:36. Teaching starts at 1:04. One diagram (input, model, output) returns at 1:24, 2:23, 3:08 and 9:14, and gains a part each time. A real example in a real tool from 4:12 to 5:16: zoomed to one node, the rest dimmed, an amber outline. At 6:00, on "this is the most important sentence in this entire video", a robot takes his place in the diagram.
- Take: three levels, each a small change to the same picture.
- Beat: replays sag at 0:18, 0:30 and in the long demo near 8:43. Shorten the preamble and halve the demo.

**Fireship, "Every app on Earth is now open source..."** (`wajoP_5Cpw8`, October 2026, 5:55). 6.80M, x6.8.

- Built: a new picture in four out of five samples. Real posts, repositories, a terminal, page headlines at about 140 px, orange highlighter, hand-drawn arrows. No face.
- Take: specific, real artefacts in place of stock.
- Beat: the replay trough at 1:53 to 2:04 falls on its longest still picture (24 seconds from 1:47). Never park.

**ByteByteGo, "Kubernetes Explained in 6 Minutes"** (`TlHvYWVUZyc`, January 2023, 6:28). 2.04M, x9.3.

- Built: one architecture diagram fills about 37% of the samples. Zoom into a part, explain it, return to the whole. Single-word cards between parts.
- Take: for a system topic, the diagram is the video.
- Beat: labels are about 27 px until zoomed, and replays sag on the pros and cons lists. Show pros and cons as changes to the diagram.

**Nate Herk, "I Turned GPT-6 Astra Into a 24/7 Stock Trader"** (`TLQLfa7yH4I`, September 2026, 17:05). 606K, x5.2 the channel's median but x2.8 the uploads around it. This is our lane 2.

- Built: about 25 seconds to camera, then one fixed layout (presenter strip, desktop) for 16 minutes. The longest unchanged stretch is 5:45, from 8:42. Screen text is about 23 to 33 px. One diagram: a day timeline at 1:58.
- Take: the pull is a real account and a real tool.
- Beat: the production gap is wide open. Same honesty, readable screens, one loop diagram, a scorecard at the end.
- Also: `DByAR5Su1Yw`, "I Told Claude to 'Make it better' 100 Times" (1.02M, x8.7), shows the ugly starting page four seconds in. The "before" picture is the hook.

#### Motion-graphics explainers

**Vox, "Creatine, debunked"** (`uK_1UiwTANw`, November 2026, 9:35, sponsored). 1.58M, x17.3.

- Built: three social clips side by side at 0:04, a chart that grows at 0:24, an expert at 0:34, the title at 1:09. A battery metaphor from 2:18 to 2:43: one battery refills another, and the weightlifter greys out when it is empty. Study pages with a yellow highlight and the rest blurred. It ends on a scorecard (8:40 to 9:05): green ticks for proven, question marks for not proven.
- Take: one metaphor, then one honest scorecard.
- Also: `tFHOzuW8Fio`, "Vancouverism, explained" (813K, x8.9): bars added one at a time with the value on top, and a building cut open to show its layers.

**Johnny Harris, "Gold Explained, Finally"** (`JMObz0Dgq7M`, October 2025, 32:15). 5.70M, x1.6.

- Built: opens on all the gold ever mined as one cube on a lawn. A hand-drawn "belief" line on cream paper returns about 11 times and gains an item each time (cow, gold, paper, dollar, flag, bitcoin). The central bank becomes a control panel of levers (17:12 to 21:10). He is talking to camera for about a third of it.
- Take: an object first, then one home-made diagram that carries half an hour.

**fern, "The Death of Educational Content on YouTube"** (`-Gnrp_caPvo`, September 2026, 28:11). 11.9M, x2.6. And **"Mapping the Trump Shooting"** (`aVA7aXOH1pk`, July 2024, 6:11). 22.2M, x4.9.

- Built: a pale clay 3D world with one coloured figure. The same set seen from many cameras, cut with real footage. Documents with the unneeded text faded. A statement card ("ENOUGH IS ENOUGH") at 0:39. The makers' names on screen at 1:48.
- Take: one set, many cameras, one colour. Credit the humans.

**Kurzgesagt, "AI Just Crossed the Terrifying Line - Now What?"** (`ujkD4SxPKOI`, October 2026, 21:44). 25.3M, x2.5.

- Built: one central subject per frame, one cast throughout, a maze that returns as the metaphor, dark ground with bright accents. It ends on "Support Human-Made Art".
- Take: one subject per frame, one metaphor per film.

**3Blue1Brown, "But how does bitcoin actually work?"** (`bBC-nXj3Ng4`, July 2017, 25:15). 18.2M, x6.7. And **"Transformers, the tech behind LLMs"** (`wjZofJX0v4M`, April 2024, 27:14). 12.0M, x4.4.

- Built: asks "What does it mean to have a Bitcoin?" and builds one from nothing. A fixed stage: the ledger on the left, four people on the right. A list of rules grows at 3:18, 7:15, 8:05 and 11:33. Characters voice the viewer's objections. A five-idea recap at 21:37 is a replay peak. The transformers film shows its whole map at 3:08 and again at 26:04.
- Take: invent it with the viewer, one rule at a time. This is the best teaching model for our crypto lane.

**PolyMatter, "How McDonald's Really Makes Money"** (`kJVj3vp-lho`, November 2020, 9:06). 3.99M, x4.4.

- Built: pale paper, cut-out stickers, typewriter labels, numbers as stickers. Contract, signature and receipt on a desk. Two floor plans to scale (4,500 against 50,000 square feet). The twist at 1:27: "first and foremost a real estate company".
- Take: set up the obvious answer, then break it before 1:30.

**neo, "Why Dubai's Man-Made Islands Are Still Empty"** (`riETCR7FnZE`, May 2020, 10:56). 34.8M, x14.5.

- Built: one satellite map is home for about half the film, always pushing in slowly. Everything dims except the subject (1:53 to 2:03). Short white labels.
- Take: one place, one question, one home picture.

**Wendover, "How Airlines Quietly Became Banks"** (`ggUduBmvQ_4`, December 2021, 16:45). 7.37M, x4.1.

- Built: opens on a rare filing. The number lands at 1:13 and the twist, that the airlines themselves are worth nothing, at about 2:10. Real documents on a desk with a highlighter. A diagram of how points flow, at 6:42, is a replay peak.
- Take: a document nobody has read, then a number, then a twist.

#### Finance

**Ben Felix, "Renting vs. Buying a Home: The 5% Rule"** (`Uwl3-jBNEd4`, May 2019, 10:36). 5.32M, x31.5: the highest multiple of a channel median we found (x27.9 against the uploads around it, second only to neo).

- Built: one locked shot. Text and a small icon beside his head. Green means rent and orange means own, all the way through. "6.9%" at about 200 px.
- Take: a question millions ask, one rule, one sum.

**Bloomberg Originals, "How India's Day Retail Traders Lost Billions"** (`cndVRiZ9Pdc`, September 2026, 11:28). 2.76M, x5.2.

- Built: arbitrage and options explained with orange carts and printed OPTION tickets on a black set, in about a quarter of the samples. Thin white price lines point at real objects. Greyscale charts with one white bar. The tickets are its two tallest replay peaks (7:54 and 8:42).
- Take: turn the abstract thing into an object you could hold. This is the best single model for our finance and stablecoin videos.

**How Money Works, "The (Overdue) Collapse of the 9-5 Job"** (`2LiOOzEOrx8`, February 2024, 11:22). 3.32M, x3.7.

- Built: the fastest picture change in our set. Stock cut-outs, headline cards with an orange highlighter, numbered REASON cards, green chalkboard charts.
- Take: numbered reasons keep an argument easy to follow.
- Beat: stock footage carries most of it. Give each reason its own object.

**Plain Bagel, "The Numbers Behind Anthropic"** (`6ZrgRjdJs3o`, October 2026, 17:50). 1.19M, x4.1.

- Built: about half the frames are the filing itself, with cyan highlight and red boxes. The replay peak is 7:40, the start of the chapter on the finances.
- Take: read the real document together with the viewer.

**Patrick Boyle, "Is the AI Bubble About to Be Tested?"** (`T-oXyXwD6sE`, September 2026, 34:36). 2.52M, x3.4.

- Built: a man talking, dry jokes, about three pictures a minute.
- Take: a strong script and a known human can carry half an hour. A synthetic voice cannot borrow that trust.

**Financial Times, "Why birth rates are falling everywhere all at once"** (`6lFXmDk-tps`, June 2026, 12:13). 1.06M, x12. Also "The graduate 'jobpocalypse'" (`IeTFpsuCor8`, September 2025). 1.49M, x16.9.

- Built: presenter beside the chart, lines that draw on, grids of small charts, a purple box that picks out one panel. The world map at 0:29 is the replay peak.
- Take: one good chart, revealed properly, is an event.

**Wall Street Journal, "Why These Three Letters Are on Billions of Zippers"** (`VFUAHyuADxc`, July 2026, 6:46). 3.29M, x8.7.

- Built: the zip itself opens and closes the frame. Pale green paper, green document highlight.
- Take: make the transition out of the subject.

#### Crypto

**Finematics, "How do LIQUIDITY POOLS work?"** (`cizLhxSKrAc`, July 2020, 10:32). 1.02M, x11.3.

- Built: a whiteboard drawn as it is spoken, then a zoom out to the whole board. Replay peaks at 4:44, 5:09 and 6:00 are all pool diagrams.
- Beat: labels are about 44 px and the numbers never move. Same idea with live numbers in the pool.

**Whiteboard Crypto, "What is Web 3.0?"** (`nHhAEkG1y2U`, October 2021, 8:39). 2.40M, x24.4.

- Built: everyday comparisons drawn by a hand on a grey board. The hand hides the drawing.
- Take: plain comparisons win in crypto. Apart from 3Blue1Brown, the crypto winners in our set are all whiteboards from 2020 and 2021. A modern build of the same questions looks like open ground (our reading, not a market survey).

### 2.2 How often the picture changes [M]

| Video | Published | Length | Views | Sample gap | Pictures a minute (est.) | Seconds per picture | Longest unchanged |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [How Money Works: The (Overdue) Collapse of the 9-5 Job](https://www.youtube.com/watch?v=2LiOOzEOrx8) | Feb 2024 | 11:22 | 3.32M | 5 s | 42.9 | 1.4 | 5 s at 1:29 |
| [Bloomberg: Why Is Everyone Leaving New Zealand?](https://www.youtube.com/watch?v=zIxTKc67tHU) | Nov 2026 | 11:58 | 6.66M | 5 s | 32.3 | 1.9 | 15 s at 6:01 |
| [WSJ: Why These Three Letters Are on Billions of Zippers](https://www.youtube.com/watch?v=VFUAHyuADxc) | Jul 2026 | 6:46 | 3.29M | 5 s | 32.1 | 1.9 | 15 s at 5:38 |
| [fern: Mapping the Trump Shooting](https://www.youtube.com/watch?v=aVA7aXOH1pk) | Jul 2024 | 6:11 | 22.18M | 5 s | 27.5 | 2.2 | 10 s at 5:56 |
| [WSJ: Why Elon Musk Is Killing His Polarizing Tesla](https://www.youtube.com/watch?v=FRteYO6Jxeo) | Nov 2026 | 7:29 | 2.90M | 5 s | 25.6 | 2.3 | 10 s at 3:42 |
| [Bloomberg: How India's Day Retail Traders Lost Billions](https://www.youtube.com/watch?v=cndVRiZ9Pdc) | Sep 2026 | 11:28 | 2.76M | 5 s | 22.8 | 2.6 | 10 s at 3:43 |
| [Vox: Vancouverism, explained](https://www.youtube.com/watch?v=tFHOzuW8Fio) | Dec 2026 | 9:28 | 813K | 5 s | 21.1 | 2.8 | 20 s at 7:39 |
| [Fireship: Every app on Earth is now open source...](https://www.youtube.com/watch?v=wajoP_5Cpw8) | Oct 2026 | 5:55 | 6.80M | 5 s | 20.2 | 3.0 | 24 s at 1:47 |
| [neo: Why Dubai's Man-Made Islands Are Still Empty](https://www.youtube.com/watch?v=riETCR7FnZE) | May 2020 | 10:56 | 34.83M | 5 s | 19.8 | 3.0 | 15 s at 1:14 |
| [Vox: Creatine, debunked](https://www.youtube.com/watch?v=uK_1UiwTANw) | Nov 2026 | 9:35 | 1.58M | 5 s | 19.0 | 3.2 | 25 s at 2:19 |
| [FT: The graduate 'jobpocalypse'](https://www.youtube.com/watch?v=IeTFpsuCor8) | Sep 2025 | 13:57 | 1.49M | 5 s | 16.2 | 3.7 | 20 s at 7:36 |
| [FT: Why birth rates are falling everywhere all at once](https://www.youtube.com/watch?v=6lFXmDk-tps) | Jun 2026 | 12:13 | 1.06M | 5 s | 13.8 | 4.3 | 20 s at 1:34 |
| [PolyMatter: How McDonald's Really Makes Money](https://www.youtube.com/watch?v=kJVj3vp-lho) | Nov 2020 | 9:06 | 3.99M | 5 s | 13.3 | 4.5 | 25 s at 0:49 |
| [Jeff Su: AI Agents, Clearly Explained](https://www.youtube.com/watch?v=FwOTs4UxQS4) | Apr 2025 | 10:09 | 6.02M | 5 s | 11.1 | 5.4 | 40 s at 1:59 |
| [Nate Herk: I Told Claude to "Make it better" 100 Times](https://www.youtube.com/watch?v=DByAR5Su1Yw) | Oct 2026 | 13:50 | 1.02M | 5 s | 8.5 | 7.1 | 84 s at 11:56 |
| [Finematics: How do LIQUIDITY POOLS work?](https://www.youtube.com/watch?v=cizLhxSKrAc) | Jul 2020 | 10:32 | 1.02M | 5 s | 4.7 | drawn | 54 s at 5:11 |
| [ByteByteGo: Kubernetes Explained in 6 Minutes](https://www.youtube.com/watch?v=TlHvYWVUZyc) | Jan 2023 | 6:28 | 2.04M | 5 s | 0.8 | drawn | 216 s at 0:00 |
| [Ben Felix: Renting vs. Buying a Home: The 5% Rule](https://www.youtube.com/watch?v=Uwl3-jBNEd4) | May 2019 | 10:36 | 5.32M | 5 s | 0.5 | one shot | 503 s at 1:14 |
| [Whiteboard Crypto: What is Web 3.0?](https://www.youtube.com/watch?v=nHhAEkG1y2U) | Oct 2021 | 8:39 | 2.40M | 5 s | 0.0 | drawn | 514 s at 0:00 |
| [How Money Works: It Turns Out Layoffs Have Consequences](https://www.youtube.com/watch?v=2zsPXbWKMwE) | Dec 2026 | 19:19 | 2.97M | 10 s | 22.1 | 2.7 | 20 s at 16:11 |
| [Johnny Harris: Gold Explained, Finally](https://www.youtube.com/watch?v=JMObz0Dgq7M) | Oct 2025 | 32:15 | 5.70M | 10 s | 15.9 | 3.8 | 10 s at 2:49 |
| [fern: The Death of Educational Content on YouTube](https://www.youtube.com/watch?v=-Gnrp_caPvo) | Sep 2026 | 28:11 | 11.91M | 10 s | 14.0 | 4.3 | 30 s at 11:32 |
| [Kurzgesagt: AI Just Crossed the Terrifying Line - Now What?](https://www.youtube.com/watch?v=ujkD4SxPKOI) | Oct 2026 | 21:44 | 25.31M | 10 s | 13.2 | 4.5 | 40 s at 4:46 |
| [Wendover: How Airlines Quietly Became Banks](https://www.youtube.com/watch?v=ggUduBmvQ_4) | Dec 2021 | 16:45 | 7.37M | 10 s | 11.2 | 5.4 | 30 s at 9:22 |
| [Johnny Harris: How Money Actually Works](https://www.youtube.com/watch?v=XXpqejgnaB0) | Aug 2026 | 178:30 | 4.03M | 10 s | 10.9 | 5.5 | 70 s at 82:11 |
| [Howtown: What the actual science says about "brain rot"](https://www.youtube.com/watch?v=tdIUMkXxtHg) | Dec 2025 | 25:30 | 5.18M | 10 s | 10.1 | 5.9 | 30 s at 17:46 |
| [Johnny Harris: The Business of Keeping People Poor](https://www.youtube.com/watch?v=w3nwdRIXGjc) | Apr 2025 | 36:17 | 5.16M | 10 s | 8.2 | 7.3 | 40 s at 25:11 |
| [Plain Bagel: The Numbers Behind Anthropic](https://www.youtube.com/watch?v=6ZrgRjdJs3o) | Oct 2026 | 17:50 | 1.19M | 10 s | 8.0 | 7.5 | 30 s at 13:42 |
| [Ben Felix: The Biggest Myths in Personal Finance](https://www.youtube.com/watch?v=3u-mP3C26mg) | Jul 2026 | 20:48 | 761K | 10 s | 4.4 | 13.6 | 50 s at 16:11 |
| [Patrick Boyle: Is the AI Bubble About to Be Tested?](https://www.youtube.com/watch?v=T-oXyXwD6sE) | Sep 2026 | 34:36 | 2.52M | 10 s | 3.1 | 19.4 | 189 s at 30:08 |
| [3Blue1Brown: Transformers, the tech behind LLMs](https://www.youtube.com/watch?v=wjZofJX0v4M) | Apr 2024 | 27:14 | 11.99M | 10 s | 2.3 | drawn | 149 s at 15:41 |
| [3Blue1Brown: But how does bitcoin actually work?](https://www.youtube.com/watch?v=bBC-nXj3Ng4) | Jul 2017 | 25:15 | 18.20M | 10 s | 1.2 | drawn | 277 s at 8:45 |
| [Nate Herk: I Turned GPT-6 Astra Into a 24/7 Stock Trader](https://www.youtube.com/watch?v=TLQLfa7yH4I) | Sep 2026 | 17:05 | 606K | 10 s | 0.8 | over 60 | 345 s at 8:42 |
| [Whiteboard Crypto: What is DeFi?](https://www.youtube.com/watch?v=17QRFlml4pA) | May 2021 | 16:25 | 1.04M | 10 s | 0.4 | drawn | 492 s at 5:15 |

"Seconds per picture" is 60 divided by the rate. "Drawn" means the measure cannot see it.

What to take from this:

- The 14 fully edited videos sampled at 5 seconds run from 11 to 43 pictures a minute by this estimate. The median is 20.7, or one new picture every 2.9 seconds. **Read it as "about every 3 to 4 seconds".** The estimate assumes that changes arrive at random, and the pace looks slower when we keep fewer of the same frames: 3.9 seconds a picture at a 10-second gap, 4.7 at 15.
- What we saw directly, with no estimate: in the median video of that group, 82% of 5-second steps show a new composition. The range is 60 to 97%.
- The group leaves out the five slowest of the 19 videos sampled at 5 seconds (a screen recording, three drawn videos and one locked shot). So it describes an edited style. It does not show that the style wins.
- Rows with a 10-second gap read low. Do not compare them with the 5-second rows.
- The median longest unchanged stretch in that group is 17.5 seconds. The worst is 40 seconds (Jeff Su holding a diagram while he talks).
- Slower is possible when a known person is on screen (Patrick Boyle, Ben Felix) or when the drawing itself keeps moving (3Blue1Brown).
- MrBeast, the byword for fast cutting, slowed down. Tubefilter counted 38 cuts in one minute from the middle of a March 2023 video and 23 in the same test of a later one [P, 2024, older]. He wrote that the "overstim era" style "doesn't even work". Twenty-three a minute is still one every 2.6 seconds.
- We found no published study of shot length in YouTube explainers. This table is original data.

### 2.3 Our own old videos on the same ruler [M]

Same method, run on the four files in `proofs/video/`.

| File | Length | Pictures a minute | Half-second steps with no visible change | Longest frozen stretch |
| --- | --- | --- | --- | --- |
| `ai-for-pms-preview.mp4` | 6:51 | 0.0 | 99% | 57 s |
| `ai-agents-for-work-preview.mp4` | 6:42 | 0.0 | 99% | 63 s |
| `ai-ugc-ads-preview.mp4` | 5:05 | 0.0 | 99% | 56 s |
| `ai-for-pms-0.3-motion-pilot.mp4` | 0:47 | 0.0 | 95% | 20 s |

Every slide shares one layout on one white page, so the measure sees a single picture for the whole video. On the stricter frozen-frame check in section 11, all three previews are frozen for 100% of their running time and the pilot for 95%. That is the plainest description of "6 out of 10". The motion pilot barely moved the number.

### 2.4 The first minute: seven openings that worked

| Pattern | Who did it, and how | Use it for |
| --- | --- | --- |
| **Object to scale** | Johnny Harris: all the gold in history as one cube. "It would look like this." | Anything with a surprising size: reserves, debt, fees |
| **Broken belief** | Ben Felix: the common belief about renting is wrong, and he has "boiled it down to a simple calculation" | Money and career topics |
| **Name the gap** | Jeff Su: other explanations are "either too technical or too basic" (0:19) | AI topics with a hundred rival videos |
| **A picture that accuses** | Johnny Harris, on poverty: "there's people getting rich off this graph" | Data stories |
| **A document nobody has read** | Wendover: a rare filing, then a figure (21.9 billion) at 1:13 | Companies, brokers, stablecoin issuers |
| **Build it yourself** | 3Blue1Brown: what does it mean to have a Bitcoin? Let us invent one | Crypto, agents, anything with rules |
| **The bad "before"** | Nate Herk: the ugly starting page at 0:04 | Tool demos and prompt work |

What they share:

- The first moving picture is the subject, not a logo or a greeting.
- The title question is said or shown inside the first 20 seconds.
- Teaching starts by 1:04 (Jeff Su), 1:09 (Vox title card), 1:27 (PolyMatter's twist).
- Jeff Su speaks only 57 words in the first 30 seconds. The pictures do the work.

### 2.5 What people replay [M]

We took the six tallest replay peaks in each video (152 peaks in the 27 videos that have chapters).

- **Chapters pull people in, in tutorials and lists.** 30% of peaks sit on a chapter start, against about 20% by chance. But three videos make that gap: 11 of 12 peaks in Nate Herk's two tutorials and 5 of 6 in Ben Felix's list of myths. In the other 24 videos it is 22% against 20%, which is chance. So in a lecture, a tutorial or a numbered list, every chapter must make sense on its own. For story-led explainers we have no evidence that people jump to chapters.
- **Explanations pull people back, a little.** We looked at the 58 strongest peaks that are not chapter starts, across 20 videos. What was on screen:

| On screen at the peak | Count |
| --- | --- |
| Mechanism diagram or comparison | 15 |
| Footage, collage or archive | 14 |
| Someone talking | 9 |
| Highlighted document | 6 |
| Chart or map | 5 |
| Physical prop or 3D scene | 3 |
| Recreated screen or page | 3 |
| Worked sum | 2 |
| Illustrated scene | 1 |

34 of 58 (59%) are explanatory graphics. The second checker labelled the same frames again, mixed blind with 58 random frames from the same 20 videos: 33 of 58 peaks (57%) against 24 of 58 random frames (41%). So the lean is probably real (one-sided p about 0.04) but modest, and footage is replayed almost as often as diagrams.

- **Worked sums may be magnets.** This rests on one video. In Ben Felix's 5% rule one hump towers over the rest, from 6:40 to 7:37. It holds both of his sums: 7:00 ("$2,083 per month") and 7:19 ("$720,000"). On YouTube's scale, where the top is 1, the hump averages 0.62 and the rest of the video 0.09. It also fills most of his chapter "Applying the five percent rule", so people may be coming back for the chapter rather than for the sums.
- **Lists sag.** ByteByteGo's troughs are its pros and cons (4:58 to 5:10, and 6:00). Fireship's trough is its longest still picture.
- **Endings sag.** In 31 of the 35 curves we saved, the last 5% sits below the middle of that same video.
- A peak can also mean confusion. YouTube says a spike may show that "your content isn't clear and your audience had to rewatch a section".

### 2.6 How fast they speak [M]

| Video | Words a minute |
| --- | --- |
| PolyMatter, McDonald's | 154 |
| Johnny Harris, keeping people poor | 173 |
| Wendover, airlines | 174 |
| 3Blue1Brown, bitcoin | 179 |
| Ben Felix, 5% rule | 190 |
| 3Blue1Brown, transformers | 191 |
| Whiteboard Crypto, Web 3.0 | 194 |
| Johnny Harris, gold | 199 |
| Jeff Su, agents | 203 |
| Whiteboard Crypto, DeFi | 214 |

Median: 190. The old repo target was 150. Our Kokoro test clips, at normal speed with no added pauses, read a 39-word passage at 174 (`af_heart`), 161 (`am_michael`), 170 (`bm_george`) and 192 (`bf_emma`) words a minute. So the voice can already do this. The scripts and pauses held it back.

This table shows how winners sound. It does not show that speed made them win (5.5).

### 2.7 Text on screen: size and amount [M]

Size, converted to a 1080p frame. "Font" is the approximate font size, worked out from the height of the capitals.

| Where | Font size |
| --- | --- |
| Ben Felix, hero number "6.9%" | 203 px |
| ByteByteGo, single-word card "k8s" | 195 px |
| Whiteboard Crypto, "DAO" | 174 px |
| Fireship, page headline | 144 px |
| Whiteboard Crypto, key line | 118 px |
| Bloomberg, headline card | 110 px |
| Ben Felix, sum "$500,000" | 94 px |
| Ben Felix, caption beside head | 81 px |
| Jeff Su, diagram label | 76 px |
| WSJ, name tag | 69 px |
| 3Blue1Brown, speech bubble / node label | 65 / 61 px |
| FT, name tag / second line | 50 / 40 px |
| fern, lower third | 35 px |
| ByteByteGo, diagram label before zoom | 27 px |
| Nate Herk, screen recording text | 23 to 33 px |

Amount. We ran text recognition on the 102 frames and ignored channel logos and anything too small to read at normal size.

- 57 of 102 frames (56%) have no designed text at all.
- Of the 45 that do, the median is about **5 words**. Three quarters have 9 or fewer. Nine in ten have 14 or fewer. One frame passes 20 words, and it is a web page.

### 2.8 Colour and background [M]

- Of 34 videos, 12 are mostly dark, 3 are mostly light and 19 are mixed. No single background wins.
- Each winner has one ground and one voice colour. Jeff Su: near-black `#151515` with amber `#d2a82a`. FT births: slate `#282c34`. Vox creatine: pale `#e9eae9` with purple, green and blue. PolyMatter: paper `#d5d3d1`. How Money Works (layoffs): board green `#52805f`. fern: warm grey `#2c2b2c` with yellow `#e0c62b`.
- Colour carries meaning and never swaps. Ben Felix keeps green for rent and orange for own for ten minutes.

---

## 3. Evidence: what the makers say

Quotes were checked word for word against the page or transcript. Transcripts of spoken interviews are automatic, so punctuation is ours.

**On what matters most**

- 3Blue1Brown: "Topic choice matters way more than production quality." And: "Concrete before abstract." "Never start with definitions."
- Johnny Harris decides the packaging first: seven or more title options, two or three different thumbnail directions. He must "reinforce the promise of the thumbnail within the first minute".
- Cleo Abram tests an idea three ways: is it visually compelling, is there a satisfying explanation, is it accurate. (Second-hand: a vidIQ host describes her method. [V, 2025, older])
- Mario Joos, who worked on retention for MrBeast: "It's not the cutting speed, it's the speed at which you introduce progressive novel information." [V, February 2026]

**On writing for pictures**

- Johnny Harris writes a two-column script where "every sentence or two has a new row". He calls the right-hand column "coding the visuals".
- Cleo Abram adds a third column for the source of each claim (same second-hand account).
- Harris then makes a "shame draft": the voice, rough pictures and music on a timeline, to test flow and length before real work starts.
- Estelle Caswell (Vox): point at the screen in the script. "Look at this thing", and then show it. She calls it "a magic trick that not enough people use in the world of explainers".
- Caswell on B-roll: it "implies that it's not important". Her hiring test: given a 30-second script, how much can this person help us understand it?
- Fireship, on not showing his face: it "forces me to find useful graphics that actually represent what I'm talking about".
- Harris looks for "visual anchors": things "anyone in the world could look at and understand". He says finding them takes most of the preparation. [P, 2020, older]

**On motion**

- 3Blue1Brown: "Every movement on the screen should be deliberate, with an identifiable purpose." And "each visual and movement should communicate the same point that the narration is".
- Caswell: "In storytelling, transitions mean nothing. They give you no information." So "just jump cut to the next thing". She uses a transition only for pacing, and rarely.
- 3Blue1Brown on 3D: "you need the illusion created by the rotation to keep the depth alive." On easing: smooth almost always, but linear when the motion stands for real data, because then the shape "needs to be kept rather than masked".
- 3Blue1Brown warns against building a whole film in one animation tool: "This is just a tool for making individual clips to be edited together later."

**On sound**

- Joss Fong (Vox): "I think every 20 seconds I'm stopping and changing a song." The start or end of a track is itself a signal. She avoids instruments that sit at the pitch of the voice.
- Nicholas Torres, audio engineer: "If I find myself looping a song for more than 30 seconds to a minute, I'm already thinking about changing something in the track." [V, July 2026]
- Kent Lamm, filmmaker: "The cartoony sounds draw too much attention to themselves." [V, July 2026]
- Kurzgesagt composes a new soundtrack for each film. The voiceover "provides the timing for the animation team".

**On house style**

- Harris gives every video its own art direction and mood board. Of a heavily branded, perfect look he says: "I think it wouldn't be us."

**On effort (so we plan honestly)**

- Harris: about four months a video, three to four weeks of it research, about 25 people, some 30 videos a year.
- Kurzgesagt: about 1,200 hours a video [P, 2020, older].
- We cannot match those hours. We can match the decisions, and let code do the hours.

---

## 4. Evidence: retention benchmarks

YouTube publishes no official "good" number. It defines the intro as the share still watching after 30 seconds. Second-by-second retention data has been available since 25 November 2026.

| Source | Finding | Weight |
| --- | --- | --- |
| Humble&Brag, a YouTube agency, 19 December 2026: its own channel and three others, 12 months [V] | Share watched, from the lowest to the highest of the channel medians: 3 to 8 min 35 to 45%. 8 to 15 min 28 to 44%. 15 to 25 min 22 to 39%. 25 to 45 min 13 to 19% | Best we found: real data, dated, method stated. But only four channels |
| Same, the AI education channel | Medians 35.8% (3 to 8 min), 27.8% (8 to 15), 22.1% (15 to 25). Its best video of 8 to 15 min reached 37% | Closest to our lane 1 |
| Same, all four channels | The best long video held 54.9% of nine minutes. The author calls 50% "rare for long-form" | 50% is a ceiling, not a target |
| Same, the business coaching channel | A 23-minute video with 1.33M views held 28.3%. Its other videos of that length hold 28 to 35% | A breakout with ordinary retention. The author credits title, thumbnail and reach |
| Same, the AI education channel | A three-hour course held 38 minutes on average: 82 on a TV, 17 on a phone | Courses work on TV |
| vidIQ, 29 June 2026 [V] | At 30 seconds aim for 60%. Strong is over 65%. Its own channel averages 30.3% watched | Usable target |
| MrBeast production guide, 2024 (leaked, older) | On one video, 21M of 60M viewers left in the first minute | Even the best lose a third |
| Mario Joos, February 2026 [V] | "I cannot tell you a single video that has 70% retention." | Ignore anyone who promises 70% |
| edX study, 2014 (older, 6.9M sessions) | Median engagement is at most 6 minutes, whatever the length | Keep lectures near 6 minutes |

**Our targets [H].** Review after ten uploads.

| Measure | Floor | Good | Excellent |
| --- | --- | --- | --- |
| Still watching at 0:30 | 55% | 62% | 68% |
| Average share watched, 8 to 10 min | 28% | 38% | 50% |
| Average share watched, lecture of 6 min | 45% | 60% | 75% |

The lecture row has no published basis. It is a guess to be replaced by Udemy's own data. "Good" for 8 to 10 minutes is a stretch: it is above the best such video on the AI channel in the table (37%).

**A fairer yardstick:** YouTube compares each video with others of similar length. Studio shows it under "See more", and the YouTube Analytics API gives a score where 0.5 is the median. Aim to be above it. Share watched is worked out from engaged views, so the change to public view counts (section 1) does not distort it.

**How to read the curve**

- Fast drop before 0:30: the title promised something the opening did not show.
- Step down at one moment: a list, an advert, or a picture parked too long.
- Spike: a great moment or an unclear one. Watch it and decide.
- Slow slide: the information is arriving too slowly. Cut, do not decorate.

**Who is watching, on what.** Across 20 markets, TV sets took 35% of YouTube viewing time in December 2025, up from 28% in January 2024. Mobile took 31%, down from 35% (Digital i figures, reported by Variety, which cites The Guardian). In the US, Nielsen gave YouTube 13.6% of all TV viewing in September 2026, and Skydance passed it in October with 14.4%. (The record 15.8% of August came from an older method. Do not compare the two.) So every frame must work across a room and in one hand.

---

## 5. The rulebook

### 5.1 Before any animation

| Step | Rule | Basis |
| --- | --- | --- |
| Promise | One sentence: "After this you will know / be able to ..." If it needs an "and", split the video | [H] |
| Packaging | Seven title options and two or three different thumbnail ideas before the script | [P] Harris |
| Script | Three columns: hear, see, source. New row every one or two sentences | [P] Harris, Abram |
| Picture test | Each "see" cell names an object and a change. "Text appears" fails. So does "B-roll" | [H], after Caswell |
| Pointing | At least five lines a video tell the viewer to look: "Look at this line." "This is ..." "Here is ..." | [P] Fong, Caswell |
| Evidence | Every number has a source cell. No source, no number | [P] Harris, Abram |
| Rough cut | Voice, grey boxes with labels, one music track, on a real timeline. Watch it at normal speed on a phone. Fix the script now, not later | [P] Harris's "shame draft" |
| Look | A mood board and an 8 to 12 swatch colour strip for this video only | [P] Harris; [H] |

### 5.2 The first 30 seconds

| Time | Job | Rule |
| --- | --- | --- |
| 0 to 5 s | Show the strange, true thing | It is already moving in frame one. No logo, no greeting, no "in this video". 10 to 14 words |
| 5 to 15 s | Say why the usual answer is wrong or missing | One number or one contradiction |
| 15 to 25 s | Make the promise | Uses the words of the title |
| 25 to 30 s | Give the first new fact | Prove that the video has started |

- New picture every 2 to 3 seconds here [H, from 2.2].
- One silence of half a second, before the number [H].
- Show the thumbnail's picture, or the thing it promised, inside the first 15 seconds [H]. Harris allows himself a minute.
- A title card is fine at 0:20 to 0:35 if it lasts under 2 seconds. Vox waits until 1:09.

### 5.3 Pace

| | Explainer | Lecture | Basis |
| --- | --- | --- | --- |
| Average time per picture, first 30 s | 2 to 3 s | 3 to 5 s | [M] 2.2, [H] |
| Average time per picture, body | 3 to 5 s | 5 to 8 s | [M] 2.2, [H] |
| Worked sum or demo | 5 to 8 s, with something moving at least every 3 s | 6 to 10 s | [H] |
| Same composition, at most | 20 s | 40 s, only if it is being built | [M] median longest hold is 17.5 s |
| Frozen frame (nothing moves at all), at most | 5 s | 8 s | [H] code has no natural movement, so a still reads as a fault |
| Change of kind (diagram, document, person, chart, object) | every 20 to 40 s | every 40 to 60 s | [H] |
| New idea | every 30 to 45 s | every 60 to 90 s | [H], after Joos |

- Count new ideas first, pictures second. A new picture with no new idea is decoration.
- Do not cut on an even beat. Mix 1.5-second and 8-second pictures. Even rhythm is a template tell.
- Slow down for the one thing they must remember. Speed up through what they already know.

### 5.4 Open loops and pattern interrupts

**Open loops**

- One main question, asked by 0:20, answered at 80 to 90% of the running time.
- Three to five smaller loops of 60 to 120 seconds each. Close one, then open the next in the same breath: "So the money is real. Then why did the price fall?"
- Two planned turns, at about 3:00 and 6:00. MrBeast's production guide plans re-engagement at the same marks [P, 2024, older].
- Never hold back a definition the viewer needs in order to follow. That is confusion, not curiosity.
- What the science says: a 2025 meta-analysis found that unfinished tasks are **not** remembered better, but people do tend to go back to them. So a loop keeps people watching. It does not teach. Lectures still need a recap.

**Pattern interrupts.** An interrupt is a change of *kind*, tied to meaning. In rising order of strength:

1. A new object on the same stage.
2. A cut from diagram to real document.
3. Music stops.
4. A statement card.
5. The voice asks the viewer a direct question, then waits a second.
6. The picture we have been using all along breaks.

Use 1 and 2 freely, 3 to 5 about once a minute, 6 once a video.

### 5.5 Voice

| | Explainer | Lecture |
| --- | --- | --- |
| Speed while talking | 175 to 190 words a minute | 160 to 175 |
| Overall, with pauses | 165 to 180 | 150 to 160 |
| Planned silence | 20 to 30 s in nine minutes | 25 to 35 s in six minutes, mostly in the demo |
| Pause before the key line | 0.3 to 0.8 s | 0.5 to 1 s |
| Pause after a new picture arrives | 0.2 to 0.4 s | 0.4 to 0.8 s |

- Ten winners ran at a median of 190 [M]. In the edX study engagement usually rose with speaking speed, but videos of 6 to 12 minutes dipped at 145 to 165 words a minute, where the teachers were the least energetic. The authors call speed "merely a surface feature that correlates with enthusiasm" and recommend "not to force instructors to speak faster" [P, 2014, older]. So write tighter and sound interested. Do not just turn up the playback speed.
- Vary it. Slow by 10 to 15% for sums and definitions.
- Sentences of 8 to 14 words. One idea each. Second person.
- **Whose voice.** Mayer's review gives a human voice a clear edge over a machine voice (0.74, 6 of 7 tests), but much of that work used the speech engines of the 2000s. A later experiment found that learners who heard a modern engine were "in most respects" not statistically different from those who heard a person (Craig and Schroeder, 2018, abstract only). Making a synthetic voice sound more excited did not raise test scores in a study of 244 learners. So a good synthetic voice can teach. People may like it less: in a 2021 study of audiobook stories (older engines, abstract only) listeners enjoyed the human voice more, paid more attention and remembered more. Nothing we found shows that a synthetic voice builds a following.
- **YouTube rules on voice.** Cloning your *own* voice for a voiceover is on YouTube's list of things that do **not** need an AI disclosure. So is using AI for a script, thumbnail, title or infographic. A stock synthetic voice is not mentioned either way. AI personas that present themselves as experts on finance cannot be monetised. Ticking the AI box does not by itself limit a video's audience or its pay, YouTube says. Consistently leaving it unticked when it is required can bring a forced label, removal of the video or suspension from the Partner Program.
- Order of preference: James recorded; James's own cloned voice; stock synthetic voice with James named on screen as the author. Do not use the last one for finance or crypto videos until the policy question in section 13 is settled.

### 5.6 Reveal timing against the word

| Situation | Start of the move | Limit |
| --- | --- | --- |
| Normal reveal: label, bar, diagram part | 3 frames (100 ms) before the stressed word starts | 2 to 4 frames early is fine. Never more than 2 frames late |
| Big arrival: map, new scene, document page | 6 to 10 frames early, so it has landed when it is named | Same |
| Punchline, answer, price | On the first frame of the word, or 1 to 3 frames after | Never early |
| Text that repeats a spoken phrase | With the phrase | Never more than 1.5 s early |
| Sound effect and its picture | Same frame | 1 frame early to 3 frames late |

Why these numbers:

- The broadcast standard ITU-R BT.1359 says people start to notice sound that leads the picture at about 45 ms, and sound that trails it at about 125 ms. They stop accepting it at about 90 ms and 185 ms. So a picture may lead its word by three frames (100 ms) unnoticed. Two frames late (67 ms) can be noticed but is still accepted, which is why it is our limit and not our aim. The standard is for matching lips and sound, not for graphics. We borrow it [P, 1998, older].
- With the "enter" curve below at 400 ms, the element is 83% in place after 100 ms and 95% after 200 ms [M, calculated]. Start three frames early and it looks settled as the word is heard.
- Mayer's review: words and pictures shown together beat one after the other in 8 of 8 tests, effect 1.31, the largest in that chapter's three tables. Those tests compared together with fully separate. They say nothing about a lead of three frames.
- The BBC says "Do not pre-empt an effect", and text should not run more than 1.5 seconds ahead of speech.
- This needs real word timings from forced alignment. Guessing from word counts gave the old pilot 0.4 s average drift.

### 5.7 Eases and durations

| Token | For | Duration | Curve | Basis |
| --- | --- | --- | --- | --- |
| `enter` | Something appears | 300 to 500 ms | `cubic-bezier(0.05, 0.7, 0.1, 1)` | [P] Material 3 "emphasized decelerate" |
| `move` | Something travels or resizes | 500 to 800 ms | `cubic-bezier(0.2, 0, 0, 1)` | [P] Material 3 "emphasized" |
| `exit` | Something leaves | 200 to 300 ms | `cubic-bezier(0.3, 0, 0.8, 0.15)` | [P] Material 3 "emphasized accelerate" |
| `camera` | Push, pull or pan | 1,000 to 1,500 ms | `cubic-bezier(0.4, 0.14, 0.3, 1)` | [P] IBM Carbon "expressive" |
| `data` | Chart lines, counters, clocks, anything real | 800 to 2,500 ms | `linear` | [P] 3Blue1Brown |
| `mark` | Highlighter under text | 500 ms a line | `linear` | [H] |
| `dim` | Everything else steps back | 200 ms, to 25 to 35% | `ease-out` | [H] |
| stagger | Gap between siblings | 60 to 100 ms; 150 ms or more if each is named | | [H] |

The curves are published. The durations are ours: interface guides stop at about 500 ms because the user is waiting (Nielsen Norman Group, 2020, older), while a viewer needs time to follow a move across a large frame. Material's own scale runs up to 1,000 ms.

- **One thing moves at a time.** Everything else holds.
- **Choose the entrance by meaning.** Lines draw. Bars grow from the base. Moved things slide from where they were. Verdicts stamp. Input types. Before-and-after wipes. If everything fades up by 20 px, nothing means anything.
- Entrance travel is 0 to 24 px, unless the thing really comes from somewhere.
- No bounce, no elastic. One overshoot of about 4% is allowed for a physical object that lands (coin, ticket, stamp). Never for text, charts or interface.
- The whole frame is a function of time. No wall clock, no unseeded random. Frame 1,234 must always render the same.

```js
// Times in seconds, sizes in px at 1920 x 1080.
const FPS = 30;
const EASE = { enter: [.05, .7, .1, 1], move: [.2, 0, 0, 1], exit: [.3, 0, .8, .15], camera: [.4, .14, .3, 1] };
const DUR  = { enter: .40, move: .65, exit: .25, camera: 1.2, dim: .2, mark: .5, stagger: .08 };
const LEAD = { normal: 3, arrival: 8, punchline: 0 };                       // frames before the word starts
const revealFrame = (wordStart, kind = "normal") => Math.round(wordStart * FPS) - LEAD[kind];
const hold    = (words, longNumbers = 0) => Math.max(1.2, .35 * (words + 3 * longNumbers) + .5);
const zoomFor = (uiPx, captureWidth, targetPx = 42) => targetPx / (uiPx * 1920 / captureWidth);
const mixZoom = (a, b, e) => a * Math.pow(b / a, e);                        // even-feeling zoom, e from 0 to 1
```

### 5.8 Camera moves and 2.5D

| Move | Numbers [H] | Use it for |
| --- | --- | --- |
| Zoom to a part | To 1.8x to 3x in 1.0 to 1.5 s | Diagram, document, screen: "inside this" |
| Pull out | 1.2 to 1.8 s, and stop on the whole | Recap, or revealing true size |
| Slow push | 1.00 to 1.06 over 4 to 8 s | A photo, map or face at a serious moment |
| Pan | At most one frame width in 1.5 s | Following a paper trail or timeline |
| Drift | 1 to 3% over 5 to 8 s. Photos, maps and 3D only | Keeping a still image alive |
| Shake, spin, whip | Never | |

- Interpolate zoom by ratio, not by addition (`mixZoom` above). For a combined pan and zoom use `d3.interpolateZoom`. It is based on van Wijk and Nuij's "Smooth and efficient zooming and panning" and returns a recommended duration.
- Text must be still while it is being read. Reading time starts when the camera lands.
- **2.5D (layered photo).** At least three layers: far, middle, near [P, ProVideo Coalition, 2022, older]. Paint in the holes behind each cut-out. Camera travel is 2 to 4% of the frame width over 4 to 6 s. The near layer moves two to three times as far as the far one. Total scale stays under 1.10 [H]. Avoid flat skies, fine hair and glass.

### 5.9 3D

- Use it only when depth is the message: true size, a place, layers, the inside of something. If 2D explains it, use 2D.
- Never hold it still. Orbit 3 to 8 degrees over 5 to 8 s [H, after 3Blue1Brown].
- Clay look: one pale matt material, one accent colour, one soft light, soft shadow [M, fern].
- Long lens: field of view 20 to 30 degrees. Wide lenses look like a game.
- Build one set. Shoot it from 6 to 10 cameras. Cut hard between them.
- Labels are flat overlays at a fixed pixel size, joined by a thin line. Never print them on the object.

### 5.10 Transitions

- At least nine in ten are hard cuts, on a word or a beat.
- Four transitions carry meaning: **zoom in** means "inside this". **Match cut** means "the same as this". **Wipe** means "before and after". **Pull out** means "so the whole picture is".
- A transition made of the subject beats any preset: WSJ opens the frame with a zip.
- Push with a blur that peaks on the edit point, 6 to 8 frames: twice a video at most [P for the shape, PremiumBeat 2021; H for the limit].
- Fade to black means time has passed or someone has died. Never use it between ideas.
- Chapter card: under 1.5 s, one short sound, five at most.

### 5.11 Text on screen

| Role | Size | Basis |
| --- | --- | --- |
| Hero number, single word | 120 to 200 px | [M] winners 94 to 203 |
| Statement, up to six words | 88 to 120 px | [M] 81 to 144 |
| Title or chapter card | 72 to 110 px | [M] |
| **Anything they must read** | **54 px minimum** | On a phone held upright (390 points wide) that is 11 points, Apple's minimum |
| Diagram label that the voice also says | 40 px minimum, 56 to 76 better | 8 points upright, 14 points sideways; [M] 61 to 76 |
| Name tag, date | 40 to 50 px | [M] FT |
| Source line | 28 px minimum | Above Apple's 23-point minimum for TV, whose canvas is 1920 wide |

| Size at 1080p | Phone upright | Phone sideways | 1280 px laptop player |
| --- | --- | --- | --- |
| 24 px | 4.9 pt | 8.7 pt | 16 px |
| 28 px | 5.7 pt | 10.1 pt | 19 px |
| 40 px | 8.1 pt | 14.4 pt | 27 px |
| 54 px | 11.0 pt | 19.5 pt | 36 px |
| 96 px | 19.5 pt | 34.7 pt | 64 px |

For a phone of 390 x 844 points. Held sideways, the picture is limited by the height of the screen, so a 16:9 video is 693 points wide, not 844.

- **Words:** about 5 is normal, 12 is the ceiling. Two lines at most. A highlighted passage in a document: 15 words at most.
- **Line length:** 32 characters at most [H]. Subtitles allow 37 (BBC broadcast) to 42 (Netflix), but subtitles are not design.
- **Time on screen:** 1.2 s, or 0.35 s a word plus 0.5 s, whichever is longer. Count a long number as three extra words. The BBC asks for at least 0.3 s a word and more for long figures.

| Words | 1 | 3 | 5 | 8 | 12 |
| --- | --- | --- | --- | --- | --- |
| Hold | 1.2 s | 1.6 s | 2.3 s | 3.3 s | 4.7 s |

- **Safe area:** 96 px at the sides, 54 px top and bottom (EBU R95). Keep the bottom 150 px free of anything essential: captions and player controls live there [H].
- **Contrast:** 4.5 to 1 for everything, source lines included [H]. WCAG asks that of normal text, and only 3 to 1 of large text (18 points, or 14 points bold).
- **No karaoke captions** on long videos. Upload an SRT file instead.
- **Do not read the screen aloud.** The science here is weak (Mayer's redundancy effect is 0.10, 8 of 12 tests). We keep the rule because it is dull, and because our own QC enforces it.

### 5.12 Type

- Two families a video. Three weights. No more.
- Choose the face from the subject: typewriter for contracts, a plain grotesque for data, a book serif for history. PolyMatter labels a contract story in typewriter. Vox uses heavy yellow capitals for a city story.
- Counters and tables use tabular figures (`font-variant-numeric: tabular-nums`), or the numbers will jitter.
- Sentence case. Capitals for three words or fewer, with 3 to 5% letter spacing.
- Big text: letter spacing -1 to -2%, line height 1.0 to 1.1. Labels: line height 1.25.
- Left-align explanation. Centre only a statement card or a single number.

### 5.13 Colour script

A colour script is an early map of the colour, light and mood of a whole film, a method made popular by Pixar. For us it is a strip of 8 to 12 swatches, one per beat, made before animation. [H]

1. Pick one ground, one ink, one voice colour and one warning colour.
2. Write down what each colour means. Never swap them. (Ben Felix: green is rent, orange is own.)
3. Move lightness or warmth at the turns, not at random.
4. Keep the voice colour under about 10% of the frame. On a statement card it may fill it.
5. Check the strip in greyscale and in a colour-blind simulation.

| Beat | Ground | Voice colour | Feeling |
| --- | --- | --- | --- |
| Proof | Darkest of the film | One small hit | Something is off |
| Mechanism | Settles to the home ground | Grows with the diagram | Calm, clear |
| "But" | Same ground | Warning colour appears for the first time | Unease |
| Worked sum | Plainest, almost empty | On the total only | Focus |
| Whole picture | Lightest of the film | On the finished diagram | Relief |

Dark and light both win (2.8), so choose by subject. Black with one neon accent stays banned: it is the default look of generated design. A dark ground needs texture and a muted voice colour, as in Jeff Su or fern.

### 5.14 Grain, texture and stepped motion

- Grain has two jobs: it hides banding in flat areas, and it ties drawings and photographs together.
- Keep it fine and faint. A PremiumBeat test found that coarse grain turned to mush after YouTube's compression [P, 2017, older]. Start at 2 to 4% opacity, one pixel, brightness only [H].
- Put it under text and charts, never over them.
- Step it: a new pattern every 3 frames at 30 fps (10 a second). The hand-made look often credited to Vox is graphics at 12 a second inside a 24 fps edit [P, a recreation, 2021]. Twelve does not divide into 30, so use 10 or 15.
- Step texture and hand-drawn wobble only. Never step the camera, the cursor or a chart.
- Paper texture belongs to stories about paper: contracts, history, money. It is not a default.
- Judge it on the uploaded video, not on the export.

### 5.15 Charts

Order of events:

| Step | Time | What happens |
| --- | --- | --- |
| 1 | 0.4 s | Frame and axis arrive. The voice says what the chart measures |
| 2 | 0.6 s | Context lines or bars, in grey |
| 3 | 1.2 to 2.5 s, linear | The hero line draws, or bars rise one at a time (450 ms each, 150 ms apart) |
| 4 | 0.3 s | Its label lands at the end of the line |
| 5 | 0.5 s | Nothing moves. Nobody speaks |
| 6 | 0.4 s | The "so what": a bracket, a shaded span or a short note |

- One message a chart, written as a sentence at the top.
- Say where to look before it moves: "Watch the blue line after 2022."
- Label values on the marks. No legend for four series or fewer.
- Hero line 6 px, context 2 to 3 px, hairline grid, no dashes.
- Bars start at zero. If a line chart does not, say so on screen.
- Source and date at the bottom left, 28 px, for as long as the chart is up.
- Values come from a data file. A test checks that what is drawn equals the file.

### 5.16 Screen recordings

**Capture**

- Real product, real run. Window of 1280 x 720 CSS pixels at three times pixel density, which gives a 3840 x 2160 capture. That stays sharp up to a 2x zoom in a 1080p video [M, calculated].
- Do Not Disturb on. Close other tabs. Hide bookmarks.
- Broker accounts: use a paper account, or mask the account number and balances before anything else is edited.

**How far to zoom.** Size of 14 px interface text in the final frame:

| Capture width | 1x | 1.5x | 2x | 2.5x | 3x |
| --- | --- | --- | --- | --- | --- |
| 1280 | 21 px | 32 px | **42 px** | 52 px | 63 px |
| 1440 | 19 px | 28 px | 37 px | **47 px** | 56 px |
| 1920 | 14 px | 21 px | 28 px | 35 px | **42 px** |

Aim for 42 px or more. So: 2x from a 1280 window. From a full 1920 desktop you need 3x, and then the viewer loses the map. Nate Herk's stock trader video never does this, and its text is 23 to 33 px.

**Move**

1. Show the whole window for 1.5 to 2 s, so the viewer knows where they are.
2. The camera lands 300 to 500 ms before the click.
3. Frame the action *and* its result, not the click itself.
4. Hold until the result can be read, at least 1.5 s after it appears. Reading time starts when the camera stops.
5. Stay put while the next step is in the same panel. One camera move every 4 s at most.
6. Pull out, or cut.

**Point**

- Dim everything else by 40 to 50%, or outline the target with a 4 px line in the voice colour. Jeff Su does both.
- One callout at a time, five words at most, 54 px.
- Redraw the cursor from the click log. Size 2x for a full window, 1.5x in a deep zoom, 2.5x to 3x for phone clips. Hide it when idle [V, Tella].
- Click ring 250 ms. Click sound on the clicks that matter, not on all of them.
- Cut the waiting. Typing and loading run at 4x to 8x with a small "x8" tag. Say the real time it took.

**Recreated screens** are allowed when the real one is unreadable or private. Conditions: the words are the tool's real output, a 28 px line says "Recreated from a real run" with the date, and we never invent a result, a balance or a trade.

No maker of screen recorders publishes a standard zoom level or hold time. These are house rules built from text size.

### 5.17 Sound

**Levels**

| Track | Target | Basis |
| --- | --- | --- |
| Final mix, YouTube and X | -14 LUFS integrated, true peak at or under -1 dBTP | [P] Ian Shepherd measures YouTube playback at -14. Not on an official page |
| Final mix, Udemy lectures | -16 LUFS | The repo's existing setting. Its check allows -18 to -14 |
| Voice before the final gain | -16 LUFS | [H] |
| Music under speech | 18 to 22 dB below the voice, on the meter that `mix.py` prints | [H], between these. [P] At least 10 LU for TV commentary (Torcoli 2019, abstract only). At least 20 dB in an accessibility rule written for sound-only recordings (WCAG 1.4.7, AAA). [V] One vendor gives 20 to 26 for finance and 22 to 30 for dense teaching, and its own blind test settled on 18. When the narration is dense, use the quiet end |
| Music in gaps | 10 to 14 dB below the voice level | [H], tested below |
| Music under lecture teaching | None. First 15 s and last 10 s only | [P] a field test with 175 learners: harmful in the easier video, no effect in the harder one (2022) |
| Ambience (street, office, room) | 24 to 30 dB below the voice | [P] at least 15 LU (same study, abstract only); [H] |
| Normal effect | 10 to 14 dB below voice peaks | [H] |
| Hero hit, two a video at most | 4 to 6 dB below voice peaks | [H] |
| Silence before the key line | 0.3 to 0.8 s, everything out | [H] |

**Music**

- Change it, drop it or strip a layer every 20 to 60 s. Start and stop on meaning.
- No vocals. No lead melody at the pitch of the voice.
- Dip 2 to 4 kHz by 3 to 5 dB so consonants stay clear.
- **Music and disclosure.** YouTube's rule asks for an AI label on music "that's the main focus of the video", but its list of examples says simply "AI generated music". A quiet bed is a grey area. Our beds are written as code by Claude, so tick the box [H]. YouTube says the label alone does not limit reach or pay (5.5). Licensed or commissioned music avoids the question.

**Effects.** One sound means one thing for the whole video.

| Sound | Length | Use | Limit |
| --- | --- | --- | --- |
| Tick | 30 to 80 ms | A label or item lands | Not on every item of a list |
| Paper or slide | 150 to 300 ms | A document or card moves | |
| Thud or stamp | 100 to 250 ms | A verdict, a big number | 4 a video |
| Whoosh | 250 to 500 ms | A real camera journey | 1 every 30 s |
| Riser | 1.5 to 4 s, cut dead 2 to 4 frames before the reveal | The two biggest turns | 2 a video |
| Room tone | Fades over 1 to 2 s | We are in a place | |

Density: 4 to 8 effects a minute in an explainer, 1 to 3 in a lecture [H]. There is no published figure. One vendor guide says no correct number exists and that finance explainers may need very few.

**Tested mix recipe [M].** We ran this on a Kokoro voice clip and a synthetic chord bed. Result: **-13.9 LUFS, true peak -1.2 dBTP, music 19 dB under speech and 12.5 dB under in the pauses.** The second checker ran it as printed and got the same loudness and peak. Use one meter when you compare: the 19 is an average of 0.4-second windows, and the meter in `mix.py` reads the same audio as 22 dB.

```bash
# mix.sh voice.wav music.wav out.wav
V=$1; M=$2; O=$3
lufs(){ ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/I:/{v=$2;f=0} END{print v}'; }
gain(){ python3 -c "print(round($1-($2),2))"; }
# 1. Voice: clean, gently compressed, limited
ffmpeg -y -v error -i "$V" -af "highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=8:release=160,alimiter=limit=0.5:attack=3:release=60:level=false" v.wav
VG=$(gain -16 $(lufs v.wav)); MG=$(gain -30 $(lufs "$M"))   # music starts 14 dB down; ducking adds the rest
# 2. Music: dip the consonant band, then duck it under the voice
ffmpeg -y -v error -i v.wav -i "$M" -filter_complex "[0]volume=${VG}dB,asplit=2[v][k];[1]aresample=48000,volume=${MG}dB,equalizer=f=2500:t=q:w=0.8:g=-4[m];[m][k]sidechaincompress=threshold=0.05:ratio=2:attack=120:release=900[d];[v][d]amix=inputs=2:normalize=0:duration=first" pre.wav
# 3. Raise to -14 LUFS, limit with oversampling
G=$(python3 -c "print(round(-14-($(lufs pre.wav))+0.4,2))")
ffmpeg -y -v error -i pre.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.87:attack=2:release=50:level=false,aresample=48000" -c:a pcm_s16le "$O"
```

**Trap we hit.** If you set the music to its final level *and* then duck it, the two cuts add up: we measured 27 dB under speech, well below the range we want. Set the level after ducking, and measure it. The new studio engine had this trap in its first defaults. It has been fixed (11.2).

### 5.18 Export and endings

- YouTube's own upload advice: MP4, H.264 High, progressive, closed GOP of half the frame rate, 4:2:0, BT.709. Audio AAC-LC at 48 kHz, 384 kbps for stereo. Video 8 Mbps for 1080p, 16 for 1440p, 35 to 45 for 4K at 24 to 30 fps.
- Render at 30 fps. Render flagship videos at 1440p or 4K if the budget allows. Lectures stay at 1080p.
- End screens can only appear in the last 5 to 20 seconds. Design the last 20 seconds with two clean areas for them.
- The last spoken line opens the next video's question. Do not say "in conclusion" or "that's it for today". The MrBeast guide says never to "signal the end of the video" unless it is to build hype for the payoff. About nine in ten of the replay curves we saved sink at the end (2.5).

---

## 6. Beat template: 8 to 10 minute explainer

Model length 9:00. About 1,530 spoken words, or 170 a minute overall. For 8:00 cut one step from "Build it". For 10:00 add one. Device numbers refer to section 8.

| Time | Beat | Its job | Words | Picture | Sound | Devices |
| --- | --- | --- | --- | --- | --- | --- |
| 0:00 to 0:08 | **Proof** | Show the strange, true thing | 22 | One object, moving in frame one. The hero number lands on its word | One low note, no beat. A single hit on the number | 6, 13, 21 |
| 0:08 to 0:20 | **Gap** | Break the usual answer | 36 | The expected answer appears, then fails | Music enters at 0:08, cut to silence for 0.5 s before the turn | 22, 29 |
| 0:20 to 0:35 | **Promise** | Ask the main question in the title's words | 40 | The question at 88 to 120 px, then the title card for under 2 s | First full bar of the theme | 30 |
| 0:35 to 1:00 | **Stage and cast** | Show the empty board and who is on it | 72 | Three to five actors take fixed places. The master picture appears in outline | Light bed. A tick for each actor | 1, 19 |
| 1:00 to 2:30 | **Simplest true version** | Explain it with the smallest working case | 265 | One coin, one user, one click. Every step on the master picture | Bed drops a layer | 1, 13, 15 |
| 2:30 to 3:00 | **First payoff, first turn** | Answer a small question, open a bigger one | 85 | The simple version works once, then something it cannot handle arrives | Music change on the turn | 8, 20 |
| 3:00 to 5:00 | **Build it** | Three steps of 40 s. Each step: problem, new part, proof | 350 | Same picture, one new part a step. At least one real document or screen | New cue at each step | 1, 3, 16, 21, 26 |
| 5:00 to 5:30 | **But** | Say what is wrong with it | 85 | The picture we trust breaks, or the warning colour appears for the first time | Music out. Room tone only | 8, 14, 18 |
| 5:30 to 7:00 | **Worked sum** | Run it once with real numbers | 250 | Almost empty frame. A ledger, one line at a time. Total lands alone | No music, or one held note. Tick per line, thud on the total | 4, 7, 9 |
| 7:00 to 8:00 | **Cost and verdict** | Who loses, what is proven, what is not | 170 | Scorecard: ticks, crosses, question marks, each with its source | Bed returns, quiet | 5, 11, 21 |
| 8:00 to 8:40 | **Whole picture** | Pull back and say it in three sentences | 110 | The camera pulls out over the finished master picture. Lightest ground of the film | Fullest music of the film | 1 |
| 8:40 to 9:00 | **Last line** | Turn the answer into the next question | 45 | One object from the opening, now understood. Two clean areas for end screens | Theme resolves, then stops before the last word | 6, 30 |

Rules for using it:

- The main question opens by 0:20 and closes between 7:00 and 8:40.
- The master picture is on screen for 35 to 50% of the video. (ByteByteGo: about 37%.)
- Chapters: five to seven, named as questions. Each should make sense to someone who jumps straight there. We only saw people do that in tutorials and lists (2.5), so in a story do not break the thread for it.
- Sponsor or course mention: after the first payoff, never before. Fifteen seconds at most.
- The worked sum is our bet for the replay peak (2.5). Spend the most animation time there and on the first 35 seconds.

### Sample: the first minute, at the standard we want

Format sample only, not a finished script. The figures come from a Federal Reserve note of 17 December 2025.

| Time | Hear | See | Sound | Source |
| --- | --- | --- | --- | --- |
| 0:00 | One weekend in March 2023, this digital dollar fell to eighty-six cents. | A heavy coin turns on a black table. A clean slice is missing from its edge. "86c" lands at 180 px on "eighty-six" | One low note | Fed: "At its trough, USDC traded at 86 cents to the dollar" |
| 0:05 | Nobody hacked it. Eight per cent of the money behind it was stuck in a bank that had just failed. | 100 small coins in a grid. Eight turn red on "eight per cent" and slide behind a closing bank door | Door shuts on "failed" | Fed: 3.3 billion dollars at SVB, around 8% of reserves |
| 0:12 | Eight per cent stuck. *(half a second)* Fourteen per cent off the price. | Two bars, one at a time. The second stops well above the first | Everything out, then two thuds | 100 minus 86 |
| 0:17 | The rest is fear, with the exit shut. And that is what a stablecoin really is: a promise, and a door. | The gap between the bars fills with small figures walking to a door. The door is shut. Cut to a statement card: "A promise, and a door" | Music enters on "promise" | Fed: it lost its peg "when Circle shut down primary market operations over the weekend". "Fear" is our reading |
| 0:24 | So let us build one, from an empty box, and find the exact point where the promise breaks. | An empty glass box on a clay table. Camera pushes in for 1.2 s. The title sits beside it: "What holds a digital dollar at a dollar?" | Theme, one bar | |
| 0:31 | You hand me a dollar. I put it in the box, and I hand you a token that says: good for one dollar. | Two figures. A coin drops into the box, a token comes back along the same line | Coin, then a tick | |
| 0:40 | You like it, because it moves in seconds, on a Sunday, to anyone. So you tell your friends, and the box fills up. | The token hops to three new figures. The box fills. A counter runs, linear | Ticks get closer | |
| 0:49 | Now I have a problem. A box full of cash earns nothing. So I do what the big issuers do, and move a lot of it somewhere else. | The coins turn grey. A lever drops. A second box opens, marked with a question mark | Music loses its top layer | New York Fed, July 2026: USDC's reserves are mainly cash and short-term US government securities |

Why it works: object first, a real contradiction (8 against 14), the promise at 0:24, a home picture that can grow for eight more minutes, and no jargon until the box exists.

---

## 7. Beat template: 6 minute lecture

Model length 6:00. About 920 spoken words, or 154 a minute overall, because the demo needs quiet. Median engagement in the edX study was at most six minutes whatever the length of the video, so split anything longer.

| Time | Beat | Its job | Words | Picture | Sound | Devices |
| --- | --- | --- | --- | --- | --- | --- |
| 0:00 to 0:15 | **A moment at work** | A situation they had this week | 41 | A real artefact: the messy email, the wrong total, the 14 open tabs | Room tone or a short sting | 29, 21 |
| 0:15 to 0:30 | **What you will be able to do** | One skill, said as an action | 40 | The finished result, shown for five seconds | Music ends by 0:25 | 29 |
| 0:30 to 1:30 | **The idea** | One idea on the course's running picture | 165 | The master picture from the last lecture gains one part | None. Ticks only | 1, 3 |
| 1:30 to 3:45 | **Watch it done** | Three to five numbered steps on a real screen | 320 | Zoomed capture, the rest dimmed. About 25 s of silence spread through it | Soft clicks | 26, 27, 28 |
| 3:45 to 4:30 | **How it goes wrong** | The most common failure and how to spot it | 122 | A bad result beside a good one. The wrong part is circled | One low thud on the mistake | 29, 5 |
| 4:30 to 5:15 | **The rule** | What to do every time | 118 | A list of three to five lines, built one by one | A tick per line | 3 |
| 5:15 to 5:45 | **Tomorrow morning** | One action, one file | 80 | The download, opened and half filled in | Music returns softly at 5:35 | 26 |
| 5:45 to 6:00 | **Bridge** | The question the next lecture answers | 36 | The master picture, with the next empty slot glowing | Resolves | 1 |

How a lecture differs from a video:

- **No open loop without a recap.** Curiosity does not help memory (5.4).
- **Learner does something every lecture.** Active work has a solid effect in Mayer's review (0.71, 37 of 44 tests).
- **Say names before the mechanism.** Teaching the key terms first helps (pre-training: 0.78, 10 of 10).
- **Cut the interesting but irrelevant.** Coherence: 0.86, 18 of 19.
- **Label next to the part, not in a legend.** Spatial contiguity: 0.82, 9 of 9.
- **Draw it as you say it.** In the edX study, tablet drawing held attention 1.5 to 2 times as long as slides or code screens.
- **Same master picture across a section.** It is the cheapest continuity a course can have, and it makes a slide deck worth downloading.
- A person on camera: only if it is James. A still picture of a presenter adds little (0.19, 4 of 7).

---

## 8. Thirty visual devices

Start from the question the line answers, then pick the device.

| The line answers | Use |
| --- | --- |
| How big is it? | 6, 7, 8, 11 |
| How does it work? | 1, 13, 15, 16, 17 |
| What are the rules? | 3, 14 |
| Who wants what? | 19, 9 |
| What changed? | 10, 20, 29, 2 |
| Is it true? | 5, 21, 22, 23 |
| What does it cost me? | 4, 9, 7 |
| Where, and what happened there? | 24, 25, 18 |
| How do I do it? | 26, 27, 28 |
| What must I remember? | 30, 1 |

**Shared kit.** `p` runs from 0 to 1 and comes from the timeline. We rendered all six of these in the repo's browser and they work as written [M].

| Need | How |
| --- | --- |
| Draw a line | `<path pathLength="1">` with `stroke-dasharray:1; stroke-dashoffset: calc(1 - p)`. Square ends only: round ends show a dot at p = 0 |
| Ride along a line | `path.getPointAtLength(p * path.getTotalLength())` |
| Dim all but one box | One element over the target with `box-shadow: 0 0 0 4000px rgba(0,0,0,.45)` inside a clipped frame |
| Highlighter | A block over the line: `mix-blend-mode: multiply; transform-origin: left; transform: scaleX(p)` |
| Wipe | `clip-path: inset(0 calc(100% - p * 100%) 0 0)` |
| Camera on a box | `translate(W/2, H/2) scale(W / boxWidth) translate(-cx, -cy)`, with the origin at the top left |

### A. Devices that carry a whole video

**1. The master diagram that grows**

- Suits: any system. How an agent works. How a card payment settles. How a token is issued.
- Seen: Jeff Su (1:24, 2:23, 3:08, 9:14). ByteByteGo (about 37% of the video). 3Blue1Brown (3:08 and 26:04).
- Build: one SVG, laid out once in its final form, one group id per part. Each scene holds a list of visible parts and a camera box. Hidden parts keep their space. Finished parts rest at 60%, unused at 0. End on the whole board.
- Fails when: the layout shifts between scenes and the viewer has to learn it again.

**2. The line that collects things**

- Suits: a history, a scale of trust, a scale of risk, "what is money".
- Seen: Johnny Harris's belief line, about 11 returns.
- Build: one long path. Items sit at fixed distances along it. The camera pans to the new item, which scales in over 400 ms. Everything before it stays.
- Fails when: it holds more than about seven items at once. Harris can go further in half an hour.

**3. The rule list that grows**

- Suits: protocols, agent instructions, checklists, an investing policy.
- Seen: 3Blue1Brown bitcoin (3:18, 7:15, 8:05, 11:33).
- Build: a fixed column. Each new rule flies from the object on stage that proves it: measure both boxes, then animate the transform between them. Old rules drop to 60%.
- Fails when: the full list is shown first.

**4. The worked sum**

- Suits: fees, rent or buy, compounding, a pay rise, what a trade really cost.
- Seen: Ben Felix (7:00 and 7:19, both inside the one tall hump in his replay curve).
- Build: tabular figures, right-aligned. One line lands per spoken number. The total counts up in a straight line over 600 ms and stops on the word. All values come from one data file, shared with the article and the download.
- Fails when: the counter still moves while the voice says the next number.

**5. The honest scorecard**

- Suits: "does this tool do what it says", myths, product tests, risk reviews.
- Seen: Vox creatine (8:40 to 9:05).
- Build: four to six rows and three marks: tick, cross, question mark. Use shape as well as colour. Each mark stamps in over 200 ms with one soft hit. The source sits under each row at 28 px.
- Fails when: every row is a tick.

### B. Devices that make a number felt

**6. True scale**

- Suits: market sizes, reserves, debt, land, storage.
- Seen: Johnny Harris (gold cube on a lawn). PolyMatter (4,500 against 50,000 square feet).
- Build: compute the size from the data. Side of a square is the square root, side of a cube is the cube root. Put one familiar object beside it at true size. In 3D, orbit slowly.
- Fails when: a circle's width, not its area, is scaled. That is a lie.

**7. A hundred dots, or a thousand**

- Suits: risk, odds, error rates, "how many traders lose".
- Seen: nobody in our set. A gap we can own.
- Build: Canvas 2D. Dots on a 40 by 25 grid. A seeded random order. Colour the affected dots on the word, then slide them into one block so the share can be read. Use 100 for whole percentages and 1,000 for anything under 1%.
- Fails when: dots are used for money. Use area for money.

**8. The gauge**

- Suits: reserves, an emergency fund, a context window, a daily limit.
- Seen: Vox's two batteries (2:18 to 2:43).
- Build: a rectangle inside a clip path, height tied to a value. A second gauge refills the first. At zero, what depends on it turns grey.
- Fails when: the metaphor needs more explaining than the thing.

**9. Where the money goes**

- Suits: how a card fee splits, what backs a stablecoin, who earns from a "free" broker.
- Seen: Wendover's points diagram (6:42, a replay peak).
- Build: `d3-sankey` for the layout. Draw one band at a time from source to end. Label amount and share. A test checks that the ends add up to the source.
- Fails when: it has more than six ends.

### C. Charts

**10. One line in colour**

- Suits: a trend with one turning point.
- Seen: FT graduates (1:07, a replay peak).
- Build: draw context lines in grey, then the hero line, linear, 1.2 to 2.5 s. The label rides on its end. Shade the span the voice mentions.
- Fails when: the axis is cut and nobody says so.

**11. Bars, one at a time**

- Suits: a ranking or a comparison with a surprise.
- Seen: Vox Vancouver (8:32, a replay peak).
- Build: `scaleY` from the base, 450 ms each. The value sits on top. Hold for half a second before the last bar.
- Fails when: all the bars rise together.

**12. Many small charts, then one**

- Suits: the same pattern in many countries, funds, chains or models.
- Seen: FT births (4:46, a replay peak).
- Build: a grid of small SVG charts on one shared scale. Draw all of them within 1.5 s. Dim the rest to 20%, then zoom the camera to one.
- Fails when: the scales differ.

### D. Devices that explain a mechanism

**13. The physical stand-in**

- Suits: options, arbitrage, order books, liquidity pools, collateral.
- Seen: Bloomberg India (orange carts, printed OPTION tickets, about a quarter of the video, its two tallest peaks).
- Build: three to five simple 3D props on a plain set, one key light. Real text on the props. The same props all the way through. Price labels are flat overlays joined by thin lines: project the 3D point to screen with `vector.project(camera)`.
- Fails when: the prop does not behave like the real thing. Test it: can the story be told only by moving the props?

**14. The control panel**

- Suits: interest rates, agent settings, portfolio risk, prompt parameters.
- Seen: Johnny Harris (17:12 to 21:10).
- Build: levers and dials tied to values. Move the lever, wait 300 ms, then move the result. The wait is what shows cause.
- Fails when: a lever has no visible effect.

**15. The packet on a path**

- Suits: a payment, an API call, a tool call, a token transfer, settlement.
- Seen: 3Blue1Brown's messages between four people.
- Build: a labelled token rides the path. It carries its real content ("Pay Bob 10"). Speed is linear and to scale: a two-day step visibly drags. A tick on arrival.
- Fails when: dotted lines crawl everywhere and nothing arrives.

**16. The cutaway**

- Suits: what sits under an app, a token, a fund, a building.
- Seen: Vox Vancouver's building section.
- Build: the outside layer wipes away with `clip-path`. Hatched fill on the cut edge. Labels in one column on the right with leader lines.
- Fails when: it shows more than five labels.

**17. The exploded stack**

- Suits: layers. A model, a settlement chain, a fund wrapper, a tech stack.
- Seen: 3Blue1Brown transformers (3D slabs).
- Build: Three.js boxes, field of view 20 to 25 degrees. Slabs part along one axis in 800 ms. Orbit 5 degrees over 6 s. Flat HTML labels.
- Fails when: it stands still. The depth goes.

**18. The clay set**

- Suits: a story with a place and a sequence: a bank run, a hack, a trading day.
- Seen: fern, Trump shooting.
- Build: Blender, or Three.js with matt materials. Pale grey everything, one coloured object. One set, six to ten cameras, hard cuts.
- Fails when: it uses stock models in clashing styles, or shows a private person's likeness.

**19. Actors with motives**

- Suits: markets, incentives, negotiations, office politics.
- Seen: 3Blue1Brown's four people. Johnny Harris, who calls it "loading up the icon with motives".
- Build: one icon style. Each actor gets a name, a colour and a goal in a bubble. Speech of five words or fewer. Standing closer means agreeing. A step means a decision.
- Fails when: there are more than five of them.

**20. The swap**

- Suits: "who does this job now". Automation, cutting out a middleman.
- Seen: Jeff Su (6:00). A robot takes his place in the diagram.
- Build: set up the slot early. Old occupant leaves in 250 ms. Silence for 300 ms. New one drops in. The slot's label never changes.
- Fails when: the slot was not set up in advance.

### E. Devices that prove it

**21. The document with a highlighter**

- Suits: filings, terms of service, research papers, contracts.
- Seen: Vox, WSJ, Wendover. About half of Plain Bagel's Anthropic video.
- Build: render the page at twice the size. Get line boxes from the PDF's own text layer. The highlighter sweeps each line in step with the voice. The rest of the page fades to 45% and blurs slightly. Title, date and page number at 28 px.
- Fails when: more than 15 words are lit, or a retyped page is passed off as the original.

**22. The headline stack**

- Suits: "everyone is saying it", a hype cycle, a panic.
- Seen: Bloomberg, How Money Works.
- Build: set the exact words in type, with publication and date. Three to five cards, 400 ms apart. The last one stays. Orange marker on the key words.
- Fails when: the headline is invented or trimmed to change its meaning. Quote the words, not the site's photograph.

**23. The paper trail**

- Suits: who owns what, contracts, KYC, how a share is really held.
- Seen: PolyMatter (contract, signature, receipt).
- Build: a desk from above. Sheets are HTML turned into images, rotated 1 to 4 degrees, with a short hard shadow. The camera follows the chain. Signatures draw as paths.
- Fails when: a mock document could be taken for a real one. Print "illustration" on it.

**24. The map that pushes in**

- Suits: regulation by country, where servers or banks sit, supply chains.
- Seen: neo (home base for half the video). FT births (0:29, its top peak).
- Build: `d3-geo` with Natural Earth data, which is public domain. `d3.interpolateZoom` over 1.5 s. Dim everything but the subject. Four labels at most, 40 px or more.
- Fails when: it uses satellite images without a licence.

**25. The layered photo**

- Suits: a person, a street or a historic moment with only one still.
- Seen: a documentary standard since "The Kid Stays in the Picture".
- Build: cut into three or more layers and paint in the holes. Give the parent `perspective: 1200px`. Give each layer `translateZ(z) scale(1 - z / 1200)`, so it keeps its size at rest. Move the group sideways by 2 to 4% of the frame over 5 s.
- Fails when: edges show, or the photo has no rights attached.

### F. Devices that show software

**26. The guided screen**

- Suits: every tool demo.
- Seen: Jeff Su (4:12 to 5:16).
- Build: a scripted browser drives the real product and writes each click and each element's box to a log. Camera moves, dimming and the redrawn cursor are all computed from that log. Numbers are in 5.16.
- Fails when: the camera zooms on every click.

**27. The conversation**

- Suits: prompts, agent runs, a bad answer beside a good one.
- Seen: fern's recreated chat screen.
- Build: our own neutral chat design, not a copy of a brand. The prompt types in about two seconds in total, whatever its length. The answer arrives in word groups. Then one phrase is highlighted and the rest dims. The full real transcript is saved beside the script. Caption: "Real output, [date], shortened".
- Fails when: the output is invented, or the viewer must read a whole answer.

**28. The terminal and the diff**

- Suits: coding agents, settings, "what did it change".
- Seen: Fireship.
- Build: monospace at 40 px or more, eight lines at most. Old line slides out in red with a minus, new line in with green and a plus. Everything else at 30%.
- Fails when: a full editor window is on screen.

**29. Before and after**

- Suits: a rewritten prompt, a messy sheet made clean, a portfolio before and after fees.
- Seen: Nate Herk (0:04).
- Build: two layers, same crop, same scale. One wipe over 900 ms. Hold each side for two seconds.
- Fails when: two things change at once.

### G. Punctuation

**30. The statement card**

- Suits: the thesis, the twist, the price of being wrong.
- Seen: fern (0:39). ByteByteGo's single words.
- Build: flat colour, up to six words, 88 to 200 px. Hard cut in. Music out. Half a second before the voice speaks.
- Limit: three a video. At four it becomes a slide.
- Fails when: it stands in for a picture we did not think of.

---

## 9. Looks like AI slop: avoid

| Tell | Why it reads as cheap | Do this instead |
| --- | --- | --- |
| Text slides with a voice on top | Our own old videos. YouTube refuses pay for "image slideshows" and "scrolling text" only where there is "minimal or no narrative, commentary, or educational value", so for a narrated lesson this is a quality problem first | One object or diagram a scene |
| The same template every episode | The policy refuses pay for AI content "made with generic or unoriginal templates giving the impression of mass production without adding the creator's original, authentic insights or perspective". A steady format is allowed if the substance is "materially varied". Tutorials could be caught too if they repeat what is already common on YouTube (YouTube's Matt Halprin, reported by TechCrunch, July 2026) | One engine, a new subject and point of view each time. In a tutorial, show our own test, not the standard tour. New art direction too, by choice |
| Black, one neon accent, Inter | The default look of generated design | A ground with texture, a muted voice colour, a face chosen for the subject |
| Gradients, glass cards, glows, big rounded corners | Same | Flat colour, hairlines, real shadows |
| Everything fades up by 20 px | Motion with no meaning | Draw, grow, slide, stamp or wipe, by meaning (5.7) |
| Everything drifts all the time | Hides the lack of an idea | Stillness, then one move |
| Bounce, elastic, confetti, particles | Template software habits | None |
| Perfectly even cuts, one every four seconds | Machine rhythm | Mix 1.5 s and 8 s |
| A whoosh on every cut | "The viewer starts hearing the editing system", says a sound guide [V]. "The cartoony sounds draw too much attention to themselves", says a filmmaker [V] | One whoosh every 30 s, on a real journey |
| One track looping at one level | An audio engineer changes something every 30 to 60 s to keep music "from becoming wallpaper" [V] | Change every 20 to 60 s, and use silence |
| A voice that never pauses and never changes pitch | In an Animoto survey, 55% named unnatural voices as a giveaway of AI video and 51% a lack of emotional tone [V, survey of 2025, older] | Planned silences, slower sums, James's own voice |
| The voice reads the screen | It adds nothing | The screen shows, the voice argues |
| Avatar presenter with synced lips | The top tell in the same survey: robotic gestures, 67%. And a policy risk in finance | James, or nobody |
| Stock handshakes, typing hands, skylines | Caswell: B-roll "implies that it's not important" [P, older] | A real artefact or an object |
| Pictures with broken text, odd hands, wrong flags | Learners call it out by name (`docs/09`) | Generate every label from data |
| Icons that only decorate: brain, rocket, light bulb | Filler | An actor with a goal, or no icon |
| Spinning gold coins, blue wireframe globes, glowing chains | Crypto's stock clichés | A box, a door, a ticket, a ledger |
| Logo sting, greeting, "in this video we will" | Wastes the only seconds everyone sees | Open on the object |
| "It's not X, it's Y." "Let that sink in." "Here's the thing." Three-part lists | Generated prose | Say the fact |
| Numbers with no source or date | Cannot be trusted | 28 px source line, always |
| Fake screens with invented output | Dishonest, and easily spotted | Real output, labelled if recreated |
| Six cards with an icon, a heading and a line | The default generated infographic | One diagram |
| Karaoke captions on a long video | A Shorts habit | SRT captions |
| Zoom on every click | Dizzying | One camera move per result |
| Realistic AI footage of real places or people, unlabelled | YouTube requires disclosure | Do not use it, or label it |
| "Thanks for watching, like and subscribe", fade out | Tells people to leave | End on the next question |

**One-minute test.** Mute the video and watch 60 seconds. Can you tell what it is about, and what is claimed? Then listen without looking. Does it make sense? If both fail, no amount of polish will help.

---

## 10. Old repo rules: keep, change, drop

These are recommendations. James or the main session decides.

**Keep as they are**

- Figures drawn from data, never by an image model. The two-series pair `#2E6DB4` and `#C1741A`.
- Colour one thing, grey the rest. No hover, every value readable.
- Narration does not read the screen. No em dashes. Concrete before abstract. Name the cost.
- Real screenshots in tool lectures. No bounce, no particles, no camera shake.
- `verified: false` until James signs, `[INSTRUCTOR-INPUT]` never invented, and the AI disclosure sentence at the end of each course description.
- The ban on black with one neon accent and Inter. Read it as written: it does not mean "never dark". 12 of our 34 winners are mostly dark.

**Change**

| Old rule | Where it lives | New rule | Why |
| --- | --- | --- | --- |
| 150 words a minute | `CLAUDE.md` 4, `pipeline/lecture.py`, `pipeline/qc.py`, lecture template | 160 to 175 while talking in lectures, 175 to 190 in videos (5.5) | Ten winners run at a median of 190. A guide for writing, not a speed to force on a voice |
| No music beds | `docs/04` 5 | Still true under lecture teaching. Designed music in videos (5.17) | The field test backs silence for lessons. Videos need the signal that music gives |
| All eases 200 to 400 ms | `docs/10` 3 and 8 | The tokens in 5.7 | A 400 ms camera move across a full frame is a jerk |
| Heading never moves between cuts | `CLAUDE.md` 5, `docs/10` 3 | Lectures only | In a video it makes the whole film one picture (2.3) |
| Cue times worked out from word counts | `docs/10` 8 | Word times from forced alignment, inside the limits in 5.6 | 0.4 s average drift, 0.9 s at worst. The new engine already does this |
| One white page and two typefaces for everything | `CLAUDE.md` 5 | One engine, one art direction per video. The old look stays for handouts and as one lecture theme | Our own judgement: films that share one page look like one film. YouTube's policy is about substance, not looks (9) |
| Slide text at 33 px, labels from 17 to 28 px | `theme/deck.css` | 54, 40 and 28 px (5.11) | 33 px is under 7 points on an upright phone |
| Warn when one slide holds more than 90 s of narration | `docs/04` 7 | Frozen frame: 5 s in a video, 8 s in a lecture. Same composition: 20 s and 40 s | A minute of stillness passed the old check |
| Mermaid for flows | `CLAUDE.md` 6, `docs/09` 1 | Handouts and articles only. Lay out video diagrams by hand | Mermaid moves every box when one is added, which breaks device 1 |

**Drop**

- "Ship v1 as stills and add motion as v2" (`docs/10`, pilot result; same idea in its section 2). Stills with a voice are what was judged 6 out of 10. This one is James's call.

---

## 11. Checks a script can run

### 11.1 The checks

| Check | Limit | How |
| --- | --- | --- |
| Frozen picture | 5 s in a video, 8 s in a lecture | Script below |
| New pictures | Video: at least 60% of 5-second steps show a new composition. Lecture: 35% [H] | 80 x 45 px frames, 5 s apart. "New" means a mean difference over 22 of 255, or over 12 with less than 62% shared colour histogram. The 14 edited winners score 60% to 97% |
| Smallest text | 54, 40 and 28 px by role | Computed font size times camera scale, every half second |
| Words on screen | 12 at most. Source lines, documents and software do not count | Count visible text |
| Reading time | At least `hold(words)` (5.7), counted from when the camera stops | Same probe |
| Reveal timing | 4 frames early to 2 late. Arrivals 10 to 6 early | Tween start against the aligned word |
| Speaking speed | The ranges in 5.5 | Words divided by speech time, pauses removed |
| Loudness | -14 LUFS (Udemy -16), within 0.5. True peak at or under -1 dBTP | `ebur128=peak=true` |
| Music under voice | 18 to 22 dB | The "voice over music" figure that `mix.py` prints: the two separate tracks, compared only while the voice is on |
| Contrast | 4.5 to 1 [H]. WCAG's own minimum for large text is 3 to 1 | WCAG formula |
| Flashes | Never more than three in one second | WCAG 2.3.1 |
| Facts | Every drawn value equals its data file. Every number in the script has a source | Unit test |

```bash
#!/bin/bash
# freeze.sh video.mp4 [seconds]   frozen stretches, including one that runs to the end of the file
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")
ffmpeg -hide_banner -nostats -i "$1" -vf "freezedetect=n=-50dB:d=${2:-5}" -an -f null - 2>&1 |
awk -v D="$D" '/freeze_start/{s=$NF;open=1} /freeze_duration/{d=$NF;n++;t+=d;if(d>m)m=d;open=0} END{if(open){d=D-s;n++;t+=d;if(d>m)m=d} printf "%d freezes, %.0f of %.0f s frozen (%.0f%%), longest %.1f s\n",n,t,D,100*t/D,m}'
```

On our old files this prints "9 freezes, 402 of 402 s frozen (100%), longest 63.6 s" for the agents preview. One trap: when a freeze runs to the end of the file, ffmpeg prints its start but no duration. A check that only reads durations will miss it.

**Five minutes by hand, every video.** Watch it on an upright phone. Watch one minute muted. Listen to one minute with eyes shut. Ask "could this frame be from our last video?" Ask "did we pay off the title?"

### 11.2 The new studio engine against these numbers

A snapshot of `studio/` at 05:20 Singapore time on 24 December 2026. It replaces one taken a few hours earlier: the engine is being built in parallel and has already adopted most of that list. Check the code before acting. The music row was measured on a copy of the mixer. The rest was read from the code.

| Engine today | Against this rulebook | Suggestion |
| --- | --- | --- |
| Music starts at `gain: -13`, then ducks | **20 dB under speech with our two test clips, 18 to 20 dB with the studio's five own beds [M].** In range. The first default, -20, gave 27 dB | Keep. Read the "voice over music" figure on every film |
| Text check: error under 28 px (22 inside recreated software), warning under 40 px (36 on chart axes) | Fits | Keep |
| Text classes: body 54, small 40, label 40, source 28 px | Fits | Keep |
| Contrast warning at 4.5 to 1, about 3 to 1 for very large type | Fits | Keep |
| Warning at more than 14 words on screen | Our ceiling is 12 | Write to 12, let the check shout at 14 |
| Reading time: 0.35 s a word plus 0.5 s, warning below 80% of that | Fits, but a long number counts as two extra words and ours as three | Pick one and use it in both places |
| Moves start 0.1 s before the word (`at`), big arrivals 0.27 s (`arrive`) | Fits 5.6 | Set the lead to 0 for a punchline, a price or a verdict |
| `drift()` is documented for photographs, maps and 3D only | Fits | Keep |
| `snap`, a small overshoot of about 1%, is still used by `flow` boxes, by the `pop` way of showing text and by calendar entries | The engine's own comment on `snap` says "Never for text or charts" | Use `enter` or `out` there |
| Still-frame warning after 4 s, forced word timing, `focus` zoom limit of 3.2x | Fits | Keep |

### 11.3 Which of the 30 devices the kit can already build

Read from the code at the same moment as 11.2, not tested one by one. The kit has grown a great deal since this file was first written.

| State | Devices |
| --- | --- |
| Has its own helper | 1 (`flow`, `camTo`), 2 (`timeline`), 3 (`rules`), 4 (`sum`), 5 (`scorecard`), 6 (`trueScale`, `trueScale3d`), 7 (`units`, `dots`), 8 (`gauge`), 9 (`moneyFlow`, `splitBar`), 10 (`lineChart`), 11 (`barChart`), 12 (`multiples`), 14 (`panel`), 15 (`flow.send`), 16 (`cutaway`), 17 (`layers`), 19 (`cast`, `figure`), 20 (`slot`), 21 (`evidence`, `doc`, `mark`), 22 (`headlines`), 23 (`desk`), 24 (`map`), 25 (`parallax`), 26 (`win`, `cursor`, `focus`, `spotlight`; for a real product `tools/record.mjs` with `recording`), 27 (`chat`), 28 (`terminal`, `code`), 29 (`beforeAfter`), 30 (`text`, `speak`) |
| Parts exist, the set does not | 13 and 18: `stage3d` and `blender/objects` hold props and people. Each story still needs its own set, light and cameras |

What is left is proof, not building. Render one test scene for each helper and look at it before a script depends on it. Start with the devices that serve the most topics in our four lanes: 4, 26 on a real recording, 3, 13, 24, 29.

---

## 12. Where code lets us beat them

1. **The numbers stay true.** Every figure comes from a data file. When a fact changes we re-render the scene, the article figure and the handout together.
2. **Every reveal lands on the word.** Editors do this by hand. We get it from alignment, in every scene, and it survives a new voice recording.
3. **One drawing, five uses.** The master picture serves the video, the lecture, the slide deck, the article figure and the vertical clip.
4. **Free cameras.** One 3D set gives ten angles at no extra cost. That is most of fern's look.
5. **Cheap versions.** The same script in three art directions for James to choose from. Singapore dollars or US dollars. Wide or tall.
6. **A check on every half second of every video,** before anyone has to watch it.
7. **An open lane.** The one "AI meets a broker" video we studied is a plain screen recording with one layout for 16 minutes, and it has 606K views, 2.8 times the uploads around it. Real tool, real account, better pictures: nobody in our set does that yet. We did not survey the whole market.

**Where code loses:** faces, places, live reporting, a joke told in the moment. So spend James's scarce time there: his face or hands for ten seconds in each video, his real screens, his real documents, and experiments that only we have run.

**Warning from the master.** 3Blue1Brown treats his animation library as "a tool for making individual clips to be edited together later". Do the same. Render scenes as separate clips. Decide the cut with the voice and music running, not inside the code.

---

## 13. Unverified, and gaps

**Not confirmed, or weak**

- No published average shot length for YouTube explainers exists that we could find. Ours is an estimate from preview frames.
- **UNVERIFIED: our pace figure.** It has never been checked against a true count of cuts. Count one video by hand before quoting it in public.
- **UNVERIFIED by a second reading: 17 of the 34 view counts.** YouTube began asking our tool to sign in, and we did not push past that. The 17 that were read again matched within 0.11%.
- The replay curve is not retention. We had no access to anyone's real retention graph.
- The lean towards explanatory graphics at replay peaks (2.5) rests on 58 peaks and 58 random frames, labelled by us. Do not quote it as a finding about YouTube.
- Word counts on screen come from text recognition (characters divided by five). Font sizes are worked out from the height of capitals. Both are approximate. Depending on which logos and small print are dropped, 50 to 61 of the 102 frames have no designed text.
- The -14 LUFS playback level is measured by an engineer. It is not on an official YouTube page.
- **Open policy question:** YouTube bars pay for AI personas that present themselves as human experts on finance. It does not say how it treats a disclosed stock synthetic voice with a named human author. Settle this before using one on finance or crypto.
- **Smaller policy question:** whether a quiet AI-made music bed needs the AI label. The rule and its examples do not quite match (5.17).
- Three studies were read as abstracts only: Torcoli 2019 (22 listeners, whose tastes differed widely, and non-experts wanted the background 4 LU quieter than experts did), Craig and Schroeder 2018, and the 2021 audiobook study.
- An Adobe survey was seen only as a search excerpt. Its figures are not used.
- fern's production hours and team size appear only in an AI-written summary. Not used.
- Retention Rabbit's widely copied averages could not be traced to the original. Not used.
- How Money Works' tallest replay peak (4:53) is probably people skipping a sponsor message.
- vidIQ's two pages disagree: "roughly 30%" is typical on one, and 40 to 55% is the target for 5 to 15 minutes on the other. We follow the measured data.

**Gaps we could not fill**

- No maker or tool publishes a standard zoom level, zoom time or hold time for screen recordings.
- No published number for sound effects per minute.
- No first-hand account of how Kurzgesagt's or Vox's sound is designed, or of colour scripts at a YouTube studio. Our colour script advice comes from film animation.
- No basis for lecture retention targets. They are guesses until Udemy shows us data.
- We looked at winners only. We did not measure failures with the same techniques.

**How to replace the guesses.** After ten uploads, compare our own second-by-second retention with the script. Note the beat, the device and the picture length at each drop and each spike. Then rewrite every [H] rule in section 5 that the data does not support.

---

## 14. Sources

"V" marks a company that sells something related. "Older" means published before June 2026. "Abstract only" means we read the summary of a paper, not the paper.

### 14.1 Videos

Views, dates and lengths of all 34 videos were read from their own watch pages on 24 December 2026. The links are in the table in 2.2. Each multiple is that view count divided by the channel median below. The second checker read 17 of the 34 pages again and all matched within 0.11%. The other 17 counts are UNVERIFIED by a second reading (section 13).

### 14.2 Channel medians

Latest 150 uploads or fewer, from each channel's Videos tab. Vox's median is low because its podcast episodes sit in the same tab. Two more channels were checked and not studied (Logically Answered, Modern MBA).

| Channel | Uploads counted | Median views | URL | Accessed |
| --- | --- | --- | --- | --- |
| 3Blue1Brown | 144 | 2.70M | https://www.youtube.com/@3blue1brown/videos | 24 Dec 2026 |
| Ben Felix | 150 | 169K | https://www.youtube.com/@BenFelixCSI/videos | 24 Dec 2026 |
| Bloomberg Originals | 149 | 529K | https://www.youtube.com/@business/videos | 24 Dec 2026 |
| ByteByteGo | 145 | 218K | https://www.youtube.com/@ByteByteGo/videos | 24 Dec 2026 |
| fern | 149 | 4.50M | https://www.youtube.com/@fern-tv/videos | 24 Dec 2026 |
| Finematics | 57 | 90K | https://www.youtube.com/@Finematics/videos | 24 Dec 2026 |
| Fireship | 150 | 1.00M | https://www.youtube.com/@Fireship/videos | 24 Dec 2026 |
| Financial Times | 150 | 88K | https://www.youtube.com/@FinancialTimes/videos | 24 Dec 2026 |
| How Money Works | 150 | 899K | https://www.youtube.com/@HowMoneyWorks/videos | 24 Dec 2026 |
| Howtown | 31 | 749K | https://www.youtube.com/@Howtown/videos | 24 Dec 2026 |
| Jeff Su | 150 | 230K | https://www.youtube.com/@JeffSu/videos | 24 Dec 2026 |
| Johnny Harris | 146 | 3.60M | https://www.youtube.com/@johnnyharris/videos | 24 Dec 2026 |
| Kurzgesagt | 150 | 10.00M | https://www.youtube.com/@kurzgesagt/videos | 24 Dec 2026 |
| Nate Herk | 146 | 117K | https://www.youtube.com/@nateherk/videos | 24 Dec 2026 |
| neo | 65 | 2.40M | https://www.youtube.com/@neoexplains/videos | 24 Dec 2026 |
| Patrick Boyle | 150 | 745K | https://www.youtube.com/@PBoyle/videos | 24 Dec 2026 |
| Plain Bagel | 150 | 291K | https://www.youtube.com/@ThePlainBagel/videos | 24 Dec 2026 |
| PolyMatter | 150 | 910K | https://www.youtube.com/@PolyMatter/videos | 24 Dec 2026 |
| Vox | 132 | 91K | https://www.youtube.com/@Vox/videos | 24 Dec 2026 |
| Wendover Productions | 150 | 1.80M | https://www.youtube.com/@Wendoverproductions/videos | 24 Dec 2026 |
| Whiteboard Crypto | 150 | 98K | https://www.youtube.com/@WhiteboardCrypto/videos | 24 Dec 2026 |
| Wall Street Journal | 144 | 376K | https://www.youtube.com/@wsj/videos | 24 Dec 2026 |

**The same 34 videos against their neighbours.** The last column divides the views by the median of the 20 uploads nearest in time on the same channel (fewer for very recent videos). Sorted by that column. A star marks videos published after views began to count from the first frame.

| Video | Published | Times the channel median | Times its 20 nearest uploads |
| --- | --- | --- | --- |
| neo: Why Dubai's Man-Made Islands Are Still Empty | May 2020 | 14.5 | 30.3 |
| Ben Felix: Renting vs. Buying a Home: The 5% Rule | May 2019 | 31.5 | 27.9 |
| Vox: Creatine, debunked | Nov 2026 * | 17.3 | 17.0 |
| FT: Why birth rates are falling everywhere all at once | Jun 2026 | 12.0 | 15.7 |
| Jeff Su: AI Agents, Clearly Explained | Apr 2025 | 26.2 | 15.5 |
| Finematics: How do LIQUIDITY POOLS work? | Jul 2020 | 11.3 | 13.1 |
| FT: The graduate 'jobpocalypse' | Sep 2025 | 16.9 | 13.1 |
| Whiteboard Crypto: What is Web 3.0? | Oct 2021 | 24.4 | 10.6 |
| Bloomberg: Why Is Everyone Leaving New Zealand? | Nov 2026 * | 12.6 | 10.2 |
| Vox: Vancouverism, explained | Dec 2026 * | 8.9 | 8.8 |
| Nate Herk: I Told Claude to "Make it better" 100 Times | Oct 2026 * | 8.7 | 8.2 |
| WSJ: Why These Three Letters Are on Billions of Zippers | Jul 2026 | 8.7 | 6.6 |
| 3Blue1Brown: Transformers, the tech behind LLMs | Apr 2024 | 4.4 | 5.8 |
| 3Blue1Brown: But how does bitcoin actually work? | Jul 2017 | 6.7 | 5.7 |
| Bloomberg: How India's Day Retail Traders Lost Billions | Sep 2026 * | 5.2 | 5.4 |
| Howtown: What the actual science says about "brain rot" | Dec 2025 | 6.9 | 5.3 |
| fern: Mapping the Trump Shooting | Jul 2024 | 4.9 | 5.0 |
| WSJ: Why Elon Musk Is Killing His Polarizing Tesla | Nov 2026 * | 7.7 | 4.9 |
| PolyMatter: How McDonald's Really Makes Money | Nov 2020 | 4.4 | 4.6 |
| ByteByteGo: Kubernetes Explained in 6 Minutes | Jan 2023 | 9.3 | 4.6 |
| How Money Works: The (Overdue) Collapse of the 9-5 Job | Feb 2024 | 3.7 | 4.3 |
| Whiteboard Crypto: What is DeFi? | May 2021 | 10.6 | 3.7 |
| Fireship: Every app on Earth is now open source... | Oct 2026 * | 6.8 | 3.5 |
| Plain Bagel: The Numbers Behind Anthropic | Oct 2026 * | 4.1 | 3.1 |
| Ben Felix: The Biggest Myths in Personal Finance | Jul 2026 | 4.5 | 2.8 |
| Nate Herk: I Turned GPT-6 Astra Into a 24/7 Stock Trader | Sep 2026 * | 5.2 | 2.8 |
| Kurzgesagt: AI Just Crossed the Terrifying Line - Now What? | Oct 2026 * | 2.5 | 2.8 |
| fern: The Death of Educational Content on YouTube | Sep 2026 * | 2.6 | 2.5 |
| How Money Works: It Turns Out Layoffs Have Consequences | Dec 2026 * | 3.3 | 2.5 |
| Wendover: How Airlines Quietly Became Banks | Dec 2021 | 4.1 | 2.3 |
| Johnny Harris: The Business of Keeping People Poor | Apr 2025 | 1.4 | 1.6 |
| Patrick Boyle: Is the AI Bubble About to Be Tested? | Sep 2026 * | 3.4 | 1.6 |
| Johnny Harris: Gold Explained, Finally | Oct 2025 | 1.6 | 1.5 |
| Johnny Harris: How Money Actually Works | Aug 2026 | 1.1 | 1.2 |

### 14.3 Retention and audience

| Claim | Value | URL | Accessed |
| --- | --- | --- | --- |
| Share watched, 8 to 15 min | Four channel medians from 27.8 to 43.9%. The AI education channel is the lowest, and its best such video reached 37% | https://humbleandbrag.com/blog/youtube-audience-retention-benchmarks (V, 19 Dec 2026) | 24 Dec 2026 |
| Best long video of four channels; a breakout video; a three-hour course; the relative score | 54.9% of 9 min; 1.33M views and 28.3% of 23 min; 38 min average, 82 on a TV, 17 on a phone; 0.5 is the median | Same page | 24 Dec 2026 |
| What a public view is | Counted from the first frame since 24 Aug 2026 | https://www.tubefilter.com/2026/08/18/youtubes-now-counting-public-views-from-the-first-frame-hoping-inflated-numbers-will-help-creators-negotiate-brand-deals/ (quoting YouTube) | 24 Dec 2026 |
| Public views add people watching together on a TV | Since November 2026, an estimate | https://support.google.com/youtube/answer/2991785?hl=en | 24 Dec 2026 |
| How many public views are "engaged" views | About 6 in 10 over more than 75,000 videos. Education 63%, technology 46% | https://www.tubefilter.com/2026/09/04/youtubes-new-public-viewcounts-over-report-actual-engagement-by-40/ (data from Agentio, V) | 24 Dec 2026 |
| Share watched is worked out from engaged views | Definition | https://support.google.com/youtube/answer/12220281?hl=en | 24 Dec 2026 |
| Still watching at 0:30 | Aim for 60%, strong over 65%. Own channel 30.3% watched | https://vidiq.com/blog/post/increase-audience-retention-youtube/ (V, 29 Jun 2026) | 24 Dec 2026 |
| Target share watched, 5 to 15 min | 40 to 55%. Conflicts with the row above | https://vidiq.com/blog/post/average-view-duration/ (V, 21 Jul 2026) | 24 Dec 2026 |
| What a spike means; intro measure; finer data | Rewatched, shared or unclear; share left after 30 s; second by second from 25 Nov 2026 | https://support.google.com/youtube/answer/9314415?hl=en | 24 Dec 2026 |
| MrBeast production guide | 21M of 60M left in the first minute. Re-engagement at 3 and 6 min | https://gwern.net/doc/economics/advertising/2024-mrbeast-howtosucceedinmrbeastproduction.pdf (2024, leaked, older) | 24 Dec 2026 |
| MrBeast cuts in 60 seconds | 38 in a 2023 video, 23 in a 2024 one | https://tubefilter.com/2024/03/04/mrbeast-editing-style-number-of-cuts-per-video/ (older) | 24 Dec 2026 |
| Mario Joos on pace and on 70% retention | "It's not the cutting speed, it's the speed at which you introduce progressive novel information." | https://vidpros.com/retention-editing-what-you-can-learn-from-mario-joos/ (V, 25 Feb 2026, older) | 24 Dec 2026 |
| Share of YouTube viewing time by screen, 20 markets | TV 28% to 35%, mobile 35% to 31%, Jan 2024 to Dec 2025 | https://au.variety.com/2026/tv/news/youtube-overtakes-netflix-in-global-viewing-time-new-data-shows-37283/ | 24 Dec 2026 |
| YouTube share of all US TV viewing | 13.6%, September 2026, new method. Skydance first in October with 14.4% | https://www.nielsen.com/news-center/2026/media-distributor-gauge-sep-oct-2026/ (15 Dec 2026) | 24 Dec 2026 |
| The same under the old method | 15.8%, August 2026, a record. Not comparable with the row above | https://www.nielsen.com/news-center/2026/tv-viewing-cools-off-in-nielsens-august-gauge-reports-as-sports-take-a-breather-and-school-resumes/ (22 Oct 2026) | 24 Dec 2026 |

### 14.4 Learning science

| Claim | Value | URL | Accessed |
| --- | --- | --- | --- |
| Video length, drawing, speaking speed (6.9M sessions) | Median engagement at most 6 min. Drawing 1.5 to 2 times slides. Engagement usually rises with speed, but the authors advise against forcing it. Four maths and science courses from 2012 | https://up.csail.mit.edu/other-pubs/las2014-pguo-engagement.pdf (2014, older) | 24 Dec 2026 |
| Mayer's principles, tests and effect sizes | Temporal contiguity 1.31 (8 of 8). Coherence 0.86 (18 of 19). Spatial contiguity 0.82 (9 of 9). Pre-training 0.78 (10 of 10). Voice 0.74 (6 of 7). Redundancy 0.10 (8 of 12) | https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf (older) | 24 Dec 2026 |
| Background music in teaching videos | 175 learners. Harmful for the easier video, no effect for the harder | https://pmc.ncbi.nlm.nih.gov/articles/PMC9438891 (2022, older) | 24 Dec 2026 |
| Unfinished tasks | No memory advantage. A general tendency to go back to them | https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html (2025, older) | 24 Dec 2026 |
| Enthusiastic synthetic voice | 244 learners. No higher test scores | https://link.springer.com/article/10.1007/s10639-022-11255-6 (2022, older) | 24 Dec 2026 |
| Modern speech engine against a human voice | "In most respects" no statistical difference in perceptions, learning or efficiency (Craig and Schroeder) | https://doi.org/10.1177/0735633118802877 (2018, older, abstract only) | 24 Dec 2026 |
| Stories read by a synthetic or a human voice | Human voice enjoyed more, held more attention, remembered better | https://doi.org/10.1177/14614448211024142 (2021, older, abstract only) | 24 Dec 2026 |

### 14.5 Makers

| Claim | Value | URL | Accessed |
| --- | --- | --- | --- |
| 3Blue1Brown on topic, motion and editing | "Topic choice matters way more than production quality." | https://www.3blue1brown.com/about/ (the old FAQ and thanks pages now lead here) | 24 Dec 2026 |
| 3Blue1Brown on 3D rotation and linear motion | "you need the illusion created by the rotation to keep the depth alive" | https://rosetta.to/u/3blue1brown/how-i-animate-3blue1brown-a-manim-demo-with-ben-sparks (Oct 2024, older) | 24 Dec 2026 |
| Johnny Harris on scripts, packaging, team and time | Two columns; about 4 months and 25 people a video | https://sozai.app/transcript/johnny-harris-writing-youtube-videos/ (Mar 2025, older, automatic transcript) | 24 Dec 2026 |
| Johnny Harris on visual anchors | Things "anyone in the world could look at and understand" | https://www.storybench.org/?p=12011 (2020, older) | 24 Dec 2026 |
| Cleo Abram, three tests and three columns | Method, as described by a vidIQ host | https://rosetta.to/u/vidiq/the-unexpected-rise-of-cleo-abram (V, Mar 2025, older, second-hand) | 24 Dec 2026 |
| Joss Fong (Vox) on music | "every 20 seconds I'm stopping and changing a song" | https://www.theopennotebook.com/2020/01/07/videogram-how-a-vox-video-explains-the-science-behind-the-first-photo-of-a-black-hole/ (2020, older) | 24 Dec 2026 |
| Estelle Caswell (Vox) on transitions, pointing and B-roll | "transitions mean nothing" | https://www.schoolofmotion.com/blog/estelle-caswell-vox-podcast (about 2018 to 2019, older) | 24 Dec 2026 |
| Fireship on not showing his face | It "forces me to find useful graphics" | https://rosetta.to/u/fireship/how-to-get-a-million-youtube-subscribers-in-100-seconds (Dec 2021, older) | 24 Dec 2026 |
| Kurzgesagt: own soundtrack, voice sets the timing | Process page | https://kurzgesagt.org/what-we-do?visit=videos | 24 Dec 2026 |
| Kurzgesagt: hours a video | About 1,200 | https://kottke.org/20/02/how-to-make-a-kurzgesagt-video-in-just-1200-hours (2020, older) | 24 Dec 2026 |
| Transcripts used for speaking speed and quotes | Ten videos | https://you-tldr.com/transcript/FwOTs4UxQS4 for Jeff Su. The rest are on rosetta.to under each channel's name | 24 Dec 2026 |

### 14.6 Sound and sync

| Claim | Value | URL | Accessed |
| --- | --- | --- | --- |
| When people notice sound and picture drifting apart | Noticed: sound early by 45 ms, late by 125 ms. No longer accepted: 90 ms, 185 ms | https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf (1998, older) | 24 Dec 2026 |
| YouTube playback level | -14 LUFS | https://productionadvice.co.uk/youtube-loudness/ (engineer's measurement) | 24 Dec 2026 |
| Background under speech, accessibility rule | At least 20 dB down (level AAA, for recordings that are sound only) | https://w3c.github.io/wcag/understanding/low-or-no-background-audio | 24 Dec 2026 |
| Commentary over music, and over ambience | At least 10 LU, at least 15 LU | https://doi.org/10.17743/jaes.2019.0052 (2019, older, abstract only, 22 listeners) | 24 Dec 2026 |
| Music under a voiceover | Finance 20 to 26 dB. Dense teaching 22 to 30 dB. Blind test settled on 18 LU | https://www.overseeros.com/blog/background-music-volume-under-voiceover (V, 20 Oct 2026) | 24 Dec 2026 |
| How many effects | "There is no correct" number a minute | https://www.overseeros.com/blog/youtube-sound-design (V, 23 Oct 2026) | 24 Dec 2026 |
| Changing music; cartoony effects | Change something every 30 to 60 s. "The cartoony sounds draw too much attention to themselves" | https://www.descript.com/blog/article/how-to-sound-design-a-youtube-video (V, 29 Jul 2026) | 24 Dec 2026 |

### 14.7 Text, layout, motion and camera

| Claim | Value | URL | Accessed |
| --- | --- | --- | --- |
| Subtitles: line length, speed, not early | 37 characters; about 0.3 s a word; at most 1.5 s ahead of speech | https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/ | 24 Dec 2026 |
| Subtitles: line length | 42 characters | https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide | 24 Dec 2026 |
| Safe area for graphics | 5% each side | https://tech.ebu.ch/docs/r/r095.pdf (older) | 24 Dec 2026 |
| Smallest text | Phone 11 pt (17 default). TV 23 pt (29 default) | https://developer.apple.com/design/human-interface-guidelines/typography | 24 Dec 2026 |
| Contrast; flashes | 4.5 to 1, or 3 to 1 for large text; no more than three in a second | https://w3c.github.io/wcag/understanding/contrast-minimum and https://w3c.github.io/wcag/understanding/three-flashes-or-below-threshold | 24 Dec 2026 |
| Material 3 motion curves | `enter`, `move` and `exit` in 5.7 | https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss | 24 Dec 2026 |
| IBM Carbon expressive curve | `camera` in 5.7 | https://carbondesignsystem.com/elements/motion/overview/ | 24 Dec 2026 |
| Interface animation length | 100 to 500 ms | https://www.nngroup.com/articles/animation-duration/ (Feb 2020, older) | 24 Dec 2026 |
| Smooth pan and zoom | Function returns a recommended duration | https://d3js.org/d3-interpolate/zoom | 24 Dec 2026 |
| Layered photo | Three or more separate layers | https://www.provideocoalition.com/animating-parallax-images-in-after-effects-and-apple-motion/ (Oct 2022, older) | 24 Dec 2026 |
| Vox look: 12 pictures a second, blurred push | A recreation, not Vox itself | https://www.premiumbeat.com/blog/replicating-vox-motion-graphic/ (2021, older) | 24 Dec 2026 |
| Coarse grain after YouTube compression | Turns to mush | https://www.premiumbeat.com/blog/grain-overlays-affecting-youtube-upload/ (Oct 2017, older) | 24 Dec 2026 |
| Colour script | Early map of colour, light and mood. Made popular by Pixar | https://baianat.com/articles/the-power-of-color-in-animation (2019, older) | 24 Dec 2026 |
| Map data | Public domain | https://www.naturalearthdata.com/about/terms-of-use/ | 24 Dec 2026 |
| Cursor size in recordings | 2x laptop, 1.5x deep zoom, 2.5x to 3x phone clips | https://www.tella.com/blog/animated-cursors-for-screen-recordings (V, 9 Sep 2026) | 24 Dec 2026 |
| Zoom on the action and its result | Advice, no numbers | https://open-design.ai/blog/product-demo-zoom-effects/ (V, 8 Nov 2026) | 24 Dec 2026 |
| Automatic zoom follows clicks | Feature page, no numbers | https://screen.studio/guide/auto-zoom (V) | 24 Dec 2026 |
| Enlarge the interface before recording | 110 to 125% | https://www.clueso.io/blog/how-to-make-tasteful-screen-capture-videos (V, Oct 2025, updated Nov 2026) | 24 Dec 2026 |

### 14.8 YouTube rules and AI content

| Claim | Value | URL | Accessed |
| --- | --- | --- | --- |
| What cannot be monetised | AI content from generic templates with no original insight; slideshows with little or no narrative or educational value; AI personas giving finance advice. A repeated format with varied substance is allowed | https://support.google.com/youtube/answer/1311392?hl=en | 24 Dec 2026 |
| What needs an AI label | Realistic scenes, and AI music (certain when it is the main focus). Not your own cloned voice, nor AI help with a script or infographic. The label alone does not limit reach or pay | https://support.google.com/youtube/answer/14328491?hl=en | 24 Dec 2026 |
| The clarification of July 2026 | "The rules themselves haven't changed" (Tubefilter's words). YouTube's Matt Halprin says tutorials could be caught if they reproduce what is already common on the platform, as TechCrunch reports it | https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/ and https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/ | 24 Dec 2026 |
| Upload settings | 8 Mbps at 1080p, 16 at 1440p, 35 to 45 at 4K; stereo 384 kbps | https://support.google.com/youtube/answer/1722171?hl=en | 24 Dec 2026 |
| End screens | Last 5 to 20 s, up to four elements | https://support.google.com/youtube/answer/6388789?hl=en | 24 Dec 2026 |
| AI videos shown to a new account | 104 of the first 500 Shorts (21%) | https://www.kapwing.com/blog/ai-slop-report-the-global-rise-of-low-quality-ai-videos/ (V, Nov 2025, older) | 24 Dec 2026 |
| What gives AI video away | Robotic gestures 67%, unnatural voices 55%, no emotional tone 51%. The release does not say whether that is of all consumers or of the 83% who had suspected a video. 460 US participants, September 2025 ("over 450" on Animoto's page) | https://www.adweek.com/adweek-wire/83-of-consumers-can-spot-ai-videos-36-say-it-hurts-brand-trust-new-animoto-report/ and https://animoto.com/state-of-video and, for the 460, https://www.netinfluencer.com/consumers-detect-ai-generated-video-content-while-marketers-embrace-tools-study-finds/ (V, Jan 2026, older) | 24 Dec 2026 |

### 14.9 Facts in the sample script

| Claim | Value | URL | Accessed |
| --- | --- | --- | --- |
| USDC at its lowest | 86 cents | https://www.federalreserve.gov/econres/notes/feds-notes/in-the-shadow-of-bank-run-lessons-from-the-silicon-valley-bank-failure-and-its-impact-on-stablecoins-20251217.html (17 Dec 2025, older) | 24 Dec 2026 |
| Reserves stuck at Silicon Valley Bank | 3.3 billion dollars, around 8% of total reserves | Same page | 24 Dec 2026 |
| Why it lost its peg on secondary markets | "when Circle shut down primary market operations over the weekend" | Same page | 24 Dec 2026 |
| What backs USDC now | Mainly cash and short-term US government securities | https://libertystreeteconomics.newyorkfed.org/2026/07/stablecoins-and-noncrypto-shocks-a-2026-update/ (Jul 2026) | 24 Dec 2026 |

### 14.10 Our own measurements

| Claim | Value | Where | Date |
| --- | --- | --- | --- |
| Our old previews | Frozen for 402 of 402 s, 411 of 411 s, 305 of 305 s; pilot 45 of 47 s | Files in `proofs/video/`, script in 11.1. Run twice, same figures | 24 Dec 2026 |
| Mix recipe in 5.17 | -13.9 LUFS, -1.2 dBTP, music 19 dB under speech, 12.5 dB under in pauses | Run on a 20 s Kokoro clip and a synthetic chord bed. Loudness and peak repeated as printed. 22 dB under speech on the meter in `mix.py` | 24 Dec 2026 |
| New engine, music level | 27 dB under speech at the first default (-20). 20 dB at the current one (-13), and 18 to 20 dB with the five studio beds | Copy of `studio/audio/mix.py`, its own meter, same voice clip | 24 Dec 2026 |
| Kokoro reading speed at normal setting | 161 to 192 words a minute, four voices | One 39-word passage | 24 Dec 2026 |
| Animation recipes in section 8 | All six drew correctly | One test page in the repo's Chromium | 24 Dec 2026 |
| Pace, replays, words, colour | Sections 2.2 to 2.8 | YouTube preview frames, replay curves and 102 full frames | 24 Dec 2026 |
| Explanatory graphics at replay peaks against random frames | 33 of 58 against 24 of 58 | 116 frames from 20 videos, labelled blind | 24 Dec 2026 |

---

## 15. Verification log

A second checker opened the sources below on 24 December 2026 and tried to prove this file wrong. "Fixed" means the text above has been changed. About 75 claims were checked. The table lists the ones that matter most.

| Claim | Verdict | Checked against |
| --- | --- | --- |
| Views, titles, dates and lengths of the 34 videos | 17 confirmed within 0.11%. 17 UNVERIFIED by a second reading | YouTube watch pages. YouTube then asked for a sign-in, so we stopped |
| "x" multiples of the channel median | Sums right, meaning overstated: they mix two ways of counting a view and all of a channel's years. Second multiple added (14.2) | Saved channel lists; Tubefilter 18 Aug and 4 Sep 2026; YouTube Help 2991785 |
| "One new picture every 2.9 seconds" | Softened to about 3 to 4 seconds, as an estimate | The same preview frames, thinned to 10, 15 and 20 second gaps |
| Old previews frozen for 100% of their length, pilot 95% | Confirmed on all four files | `freeze.sh` run again |
| 30% of replay peaks sit on chapter starts | True, but two tutorials and one list make the whole gap. Fixed | 152 peaks in the saved curves |
| 59% of strong peaks show explanatory graphics | Confirmed (57 to 59%), but random frames show 41%. Softened | 116 frames labelled blind |
| Ben Felix's "only two tall replay peaks" | Wrong: one hump of about a minute, inside one chapter. Fixed | Replay curve of `Uwl3-jBNEd4` |
| Ten winners speak at a median of 190 words a minute | Confirmed, each within 2 | Saved transcripts and running times |
| Faster speech brings more engagement | Overstated. The dip and the authors' own warning added | edX study (PDF) |
| Engagement at most 6 minutes; drawing 1.5 to 2 times slides | Confirmed | Same PDF |
| Mayer's effect sizes and test counts | Confirmed. "Strongest effect" narrowed to the chapter's tables | Mayer's chapter (PDF) |
| Modern synthetic voice teaches as well | Wrong study cited. Replaced with the 2018 experiment | Abstract, DOI in 14.4 |
| Music: 175 learners. Excited synthetic voice: 244 learners | Both confirmed | PMC9438891; Springer page |
| Sound noticed at 45 ms early, 125 ms late | Confirmed. Limits of acceptance added | ITU-R BT.1359-1 |
| YouTube: no pay for AI personas on finance; own cloned voice needs no label | Confirmed word for word. How a stock synthetic voice with a named author is treated stays open | YouTube Help 1311392 and 14328491 |
| "Sameness is what the policy targets" | Overstated: a repeated format with varied substance is allowed. Fixed in four places | YouTube Help 1311392 |
| "The policy change in July 2026" | Wrong: a clarification of old rules. Fixed | Tubefilter 13 Jul 2026; TechCrunch 20 Jul 2026 |
| Share watched, 8 to 15 min, 28 to 44% | Right figures. They are the range of four channel medians, from an agency. Fixed | Humble&Brag, 19 Dec 2026 |
| 1.33M views at 28.3% | Right, but ordinary for that channel and length. Context added | Same page |
| US TV share 15.8%, "highest so far" | Out of date: new method since September. Fixed | Nielsen, 22 Oct and 15 Dec 2026 |
| TV 35%, phones 31% of viewing time | Confirmed. The source says "mobile" | Variety |
| 54 px is 11 points on an upright phone | Confirmed | Apple guidelines; arithmetic |
| Motion curves, subtitle limits, safe area, upload settings, end screens, playback at -14 LUFS | Confirmed | Pages in 14.6 to 14.8 |
| Text sizes on a phone held sideways | Wrong: the height limits the picture. Column recalculated | Arithmetic |
| Contrast 4.5 to 1 for everything; music 20 dB down | WCAG asks 3 to 1 of large text, and the 20 dB rule is for sound-only recordings. Fixed | WCAG pages in 14.6 and 14.7 |
| Music at least 10 LU down, ambience 15 LU (Torcoli) | Confirmed from the abstract | DOI in 14.6 |
| Mix recipe | Loudness and peak repeat as printed. Its "19 dB" and the engine's "27 dB" came from two meters about 3 dB apart. Fixed | Recipe run again; three meters on the same audio |
| New engine: 27 dB, small text, slow checks (11.2, 11.3) | Out of date. The default is now 20 dB. Both tables rewritten | `studio/` at 05:20 Singapore time |
| Sample script: "a promise you can walk out on" | Contradicted its own source: the exit was shut. Rewritten, and "was worth" is now "fell to" | Federal Reserve note, 17 Dec 2025 |
| Makers' quotes | Those we checked are word for word. Cleo Abram's method is second-hand. Kent Lamm is a filmmaker | Pages in 14.5 and 14.6 |
| MrBeast: 21M of 60M left; 38 and 23 cuts | Confirmed. One minute from each of two videos | The guide (PDF); Tubefilter |
| Animoto 67%, 55%, 51% | Confirmed. Who the shares are of is not stated | Adweek, Animoto and Net Influencer pages |
| 12 dark, 3 light, 19 mixed | Confirmed | Saved frame data |
| 56% of frames have no designed text; median about 5 words | Confirmed as rough figures: 49 to 60%, depending on which logos are dropped, and a median near 5 | Saved text-recognition data |
| Kokoro reads at 161 to 192 words a minute | Confirmed | The four saved clips, 39 words each |
