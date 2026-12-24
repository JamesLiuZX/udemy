---
id: "10.1"
title: "Eight planted mistakes: what it finds, and what it misses"
verified: false
duration_target: 5
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
allow: [Ferreira, Tolliver, Kofi]
downloads: ["8-january-report.txt", "8-january-sources.txt", "request-10.txt"]
sources:
  T1: {what: "Our own test, 23 December 2026: an invented one-page report with eight mistakes, three Claude models (Haiku, Sonnet, Opus). The report alone, 60 runs: 2.1 to 2.3 of 8 found, five of the eight never. The weekday in 60, the claim without a source in 54, a doubt about the wedding share in 59 (about 19 of them called it wrong, so the best score is three). With its four sources and the same nine words, 60 runs: all eight in 59. With a longer request, 60 runs: all eight in 60, always as a table, which the nine words gave from Sonnet only. A corrected version of the whole report came with more than 50 of the 60 answers to the nine words. A clean version, 60 runs: no false alarm in 58. In 21 of the 120 answers to the bad report with its sources (15 to the nine words, 6 to the longer request), all from Sonnet, it asked which price the school had been quoted, and one of them did the sum 890 + 45 + 45. The added line of this lecture was tested on 24 December: 30 runs on the bad report (Sonnet 20, Haiku 10), all eight in 30, and 30 runs on the clean one, no false alarm. Sonnet answered with a table in 19 of 20, Haiku with lists", where: "lab/planted-errors/RESULTS.md, lab/planted-errors/results.json, lab/planted-errors/runs.jsonl", accessed: 2026-12-23}
---

## sign {lead: 0.3, tail: 1.0}
"Could you have a quick look at this, and send it on?" It's one page. Somebody else wrote it, and it's going out with your name under it. You read it twice. [pause 0.4] It's fine.

[pause 0.5] It has eight mistakes in it.
> see: the January report on a desk, calm and tidy, a pen beside it ready to sign. The pen comes down, and stops a finger's width above the line.
> sound: a pen cap. Then nothing.
> made-up data

## look {lead: 0.3, tail: 0.8}
We put them there ourselves. If you want to look for them, pause here. It's the January report, file number eight in your folder.

[pause 1.2] We'll give you one. The sixth of February isn't a Friday.
> see: the report fills the frame, sharp enough to read, for two full seconds. Then a calendar page for February 2027 slides in, and the 6th sits under Saturday.
> made-up data

## alone {lead: 0.3, tail: 0.9}
So let the AI do it. "Check this report for mistakes before I send it." And we gave it the report, and nothing else.

It saw the Friday. Every time. It asked who says that new customers come through friends. [pause 0.3] It said that the wedding numbers didn't quite add up, and left it open. And that was it. [[two]] Two out of eight. On a good day, three.
> see: the report on the left, the answer on the right. Two red rings land on the page, and a third, dotted one goes round "75%". The rest of the page stays quiet. A scale of eight boxes: two are filled, and the third stays pale. Label: real answer, recreated window, 23 December 2026. Made-up company.
> source: T1

## five {lead: 0.4, tail: 1.0}
Here's what it didn't see. Not once, in sixty tries.

[[total]] The total's wrong. Two digits have changed places, and there's no list on the page to check it against. [[gone]] One booking was cancelled. [[price]] The big tent has last year's price.

[[name]] The wrong person's doing the repair. [[quote]] And a customer who wrote to complain about cold heaters is quoted as saying that the evening was perfect.

[pause 0.5] Those are the ones that get you into trouble.
> see: five more places on the page get a ring, one after the other, but these rings are hollow: nobody had found them. At the last one, the customer's real email slides over the quote.
> sound: five low taps.
> source: T1

## fits {lead: 0.3, tail: 0.8}
It isn't lazy. It can see when a page doesn't fit together. It can't see when a page isn't true. [pause 0.3] For that, you need something to hold it against.
> see: a jigsaw: all the pieces fit, and the picture is of the wrong house. Then a photograph of the right house is laid beside it.
> source: T1

## four {lead: 0.3, tail: 1.1}
So we asked again, with the same sentence. But this time, we put four more things under the report. The list of bookings. The price list. The notes from the crew meeting. And the email from the customer.

[[eight]] [pause 0.4] Eight out of eight. In fifty-nine tries, out of sixty. And with a longer request, in all sixty.

There was nothing clever about it. It was four pieces of paper.
> see: four sheets slide in under the report. Threads run from every number, name and date to its place on one of them. Eight threads turn red. The scale of eight boxes fills in one go.
> sound: four sheets of paper. Then eight quick taps and a chord.
> source: T1

## wolf {lead: 0.3, tail: 0.8}
Does it cry wolf? We took a clean version of the report, with nothing wrong in it, and asked sixty times. In fifty-eight of them, it told us that the page was fine. [pause 0.3] That matters just as much. If it complained about everything, you'd stop listening.
> see: the clean report, sixty small stamps: "fine". Two of them say something else.
> source: T1

## ninth {lead: 0.3, tail: 0.9}
And on the bad report, about twenty answers asked about something that we hadn't planted. Which price did the school get, the old one or the new one?

We'd made those numbers up. It was a pure accident. But it's what a good colleague would ask you.
> see: the sheet with the eight mistakes comes back, and beside it the booking of the school: 980. A small sum writes itself in the margin: 890 + 45 + 45 = 980. A question mark beside it. The eight boxes, and a ninth one, dotted. Small print: asked in 21 answers of 120, all from Claude Sonnet. One of them did this sum.
> source: T1

## how {lead: 0.3, tail: 1.0}
So this is the way to do it. Your question goes on top. Then the report. And under it, everything that it was made from, each with its own heading. [[s1]] Source one. [[s2]] Source two.

And the question gets one more line. [[line]] "For every mistake, tell me what the report says, what it should say, and which source says so."

Ask for that as a table with three columns. Then go down it with a pen, one row at a time.
> see: the paste, seen from the side like a sandwich: the question on top, then the report, then four labelled layers. The extra line types itself into the top layer (small print: with this line all eight, 30 of 30). A real answer to it comes back as a table with three columns, and a pen ticks its rows.
> source: T1 (round two of the test, 24 December 2026)

## without {lead: 0.3, tail: 0.9}
And if there's no source? Then you've got your answer. "Most of our new customers now find us through friends." Says who? [pause 0.3] If nobody can show you, take it out.

One more trap. It'll often give you a corrected version at the end, all neat and finished. Don't send that one.

Fix your own, line by line. Somebody's going to ask you on Monday what was wrong with it, and you'll want to know.
> see: the sentence about friends, with a thread that runs out of the page and ends in nothing. It's struck out. Then a shiny new version is pushed aside, and a pen corrects the old one.
> source: T1

## turn {lead: 0.3, tail: 0.8}
Your turn. The report first, on its own. Count what it finds. Then again, with the sources.

And now the harder one. Hide a mistake of your own in there. A small one. And see if it finds it. You can do that with your own work, too, once the names are out.

One catch isn't proof, though. Our page was short, and we chose the mistakes. Yours is longer, and its mistakes are quieter.
> see: a card with the task and the harder one. A hand with an eraser turns a 6 into an 8. Then our one page lies beside a thick report, and looks very small.
> made-up data

## bridge {lead: 0.3, tail: 1.1}
That was a page that somebody else had written. But most days, the page comes from the AI itself. And then you've got about ninety seconds. [pause 0.3] So you have to know where to look.
> see: a stopwatch at 90 beside a fresh answer. Three marks light up on the sheet: the foot, the gap, the margin.
> made-up data
