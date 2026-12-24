---
id: "5.1"
title: "Workflow 3: the report your boss reads on the stairs"
verified: false
duration_target: 4
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
reads: [message, comes]
allow: [Ines, Kofi, Bram, Hollis, Tolliver, Asha, sat]
downloads: ["3-week.csv", "1-meeting-notes.txt", "request-5-report.txt"]
sources:
  T1: {what: "Our own test, 24 December 2026: the same weekly report from the current Sonnet, 20 answers a version, marked twice by another Claude model that did not know which request had been used. Numbers in digits, without dates and booking numbers, counted by program. The longer request with no more than 120 words: 10 to 15 numbers, 12.7 on average, and the right total in 20 of 20. No more than four numbers, asked for in 80 reports of four versions: never a fifth. The size of the fall: 16 of 20 before that limit, 0 of 20 with it and nothing else changed, 20 of 20 when the request also says how big the change is. That last version ends with the question about the fair in 19 of 20. After the question what to check, the web form is the first point in 20 of 20", where: "lab/stairs/RESULTS.md, lab/stairs/runs.jsonl", accessed: 2026-12-24}
  T2: {what: "The practice files: Ines's message is number 15 of the inbox, Monday 07:30, about a talk at two o'clock. The notes of the morning meeting say that the website form broke again on Saturday and that Asha is to chase it. About the fair they say that Ines is for it if the crew is, and that Bram wants two extra hands", where: "courses/claude-at-work/artifacts/tolliver-tents/2-inbox.txt, 1-meeting-notes.txt", accessed: 2026-12-24}
---

## message {lead: 0.3, tail: 1.0}
Monday, half past seven. "Can you send me last week's numbers before we talk? The short version. I read it on the stairs." That's Ines, your boss.

[pause 0.3] You've got a sheet with twenty-one rows, and five more lines under it. She's got one staircase.
> see: Ines's message on a phone. Beside it the sheet and the five lines. Then the master picture of this lecture: a staircase from the side, a door at the bottom, a door at the top, and nothing on the steps. Ines stands at the foot of it with her phone in her hand. Label: made-up company, made-up files.
> source: T2

## boxes {lead: 0.3, tail: 1.1}
So you ask the way you know by now. Who reads it, which rows stay out, a hundred and twenty words at most. And it's good. The total's right, and it says how big the fall was.

Now count the numbers in it. [pause 1.4] [[thirteen]] Thirteen.

On a desk, a number is one more word. On the stairs, it's a box, and she has to climb over every single one.
> see: the answer on the phone. One number after the other lights up, lifts off, and lands on a step as a wooden box with its number on it: 59, 26, 2, 38, 8, 7,370, 10, 10,800, 32%, 1,890, 1,670, 3,100, 640. The stairs are full. The smallest box of all is the 32%. Ines climbs, the phone in one hand and the rail in the other. Label: real answer, recreated window, Claude Sonnet, 24 December 2026. (stairs, report: stairs, run 9)
> sound: thirteen boxes, one after the other, wood on stone.
> source: T1

## four {lead: 0.3, tail: 1.0}
So say it. "No more than 120 words, and no more than four numbers." We asked for that eighty times, and it never used a fifth.

But look what's lying on the trolley, with the rest. [[small]] The smallest box: how big the fall was. Before, sixteen reports out of twenty had that. [[none]] Now, none. [pause 0.4] You've said how many. You haven't said which.
> see: Kofi carries boxes down on a trolley, whistling. Four are left on the steps: 59, 26, 7,370, 10,800. Ines stops between the last two, puts one on each hand like a pair of scales, and frowns. Then the trolley at the foot of the stairs, and right on top of the pile the small box. Label: real answer, recreated window, Claude Sonnet, 24 December 2026. (stairs, report: stairs, four numbers, run 7)
> source: T1

## which {lead: 0.3, tail: 1.0}
So say which one you can't do without. "Compare with the week before, and say how big the change is." [[twenty]] Twenty out of twenty.

And there's a door at the top of those stairs. Behind it, somebody wants a yes or a no. "End with the one thing that she has to decide." [[ask]] And now it ends on a question.
> see: the first sentence types itself under the others, and Kofi brings the small box back and puts it on the lowest step. On the second, the door at the top opens a little, and behind it somebody from the fair waits with a calendar. Small print: both lines are part of our longer request. It has nine sentences, and it's in the downloads.
> source: T1

## comes {lead: 0.3, tail: 1.0}
And this comes back. "Confirmed bookings fell by about a third last week, from 10,800 to 7,370. The numbers can't tell us why." Then the web form, and what isn't in the total. And at the very end: "For you to decide: do we say yes to the Spring Fair, worth 3,100 over several days?"
> see: the whole report on one phone screen, no scrolling. Its four boxes stand on the steps, the small one first: about a third, 10,800, 7,370, 3,100. Between them there's room for a foot. Label: real answer, recreated window, Claude Sonnet, 24 December 2026. (stairs, report: stairs, four numbers, decide, how big, run 18)
> source: T1

## check {lead: 0.3, tail: 1.2}
Don't send it yet. Same chat: "What should I check before I send this?" [[first]] "Is the web form working now? Send a test enquiry." In twenty tries, that always came first.

And you know more than the sheet does. You were at the meeting this morning. [[form]] "website form broke again on sat". So that line changes. [[fair]] And the fair? Ines said "yes, if the crew's ok with it". And Bram's ok with it, if he gets two extra hands. [pause 0.4] So that's your last line now. Can he have them?
> see: the answer to the second question, its first line large. Then your handwritten notes of the meeting slide in beside the report, with a ring from a coffee cup on them. A finger stops at one line, and in the report a pen rewrites the line about the form: it's down again, Asha's chasing it. The finger stops at a second line, and the pen strikes out the last question and writes: "two extra hands for Bram?" Label: real answer, recreated window, Claude Sonnet, 24 December 2026. (stairs, second message: what to check, run 3. Small print: it belongs to another report of the same test.)
> source: T1, T2

## price {lead: 0.3, tail: 0.8}
And she's upstairs.

[pause 0.4] What does it cost? Nine numbers aren't in there any more, and she'll ask for one of them. So keep the long version in your pocket.

And four is for stairs. The bank has a desk, a pencil and all afternoon. The bank gets all thirteen.
> see: Ines steps over four boxes without looking up, opens the door at the top, and she's already speaking. Then she turns round and holds out her hand, and you pull a folded sheet from your pocket. Then a man at a wide desk, thirteen boxes in a neat row in front of him, and he's delighted.
> made-up data

## turn {lead: 0.3, tail: 0.8}
Your turn. Open the file called "three, week", and paste it under the words from "request five, report". Count the numbers in what comes back. Then read it out loud, standing up. If you have to stop and think, a box has to go.

The harder one: the last report you sent. Count the boxes.
> see: a card with the task and the harder one. Beside it an old email with a lot of small boxes in it.
> made-up data

## bridge {lead: 0.3, tail: 1.1}
So that's four numbers, and Ines is going to say them out loud, up there, in front of other people. [pause 0.3] She got them from you. So how do you know that they're right?
> see: behind the door at the top, heads round a table. Ines speaks, and her four numbers float over the table. One of them wobbles a little.
> made-up data
