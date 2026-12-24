---
id: "1.3"
title: "Four jobs, two hundred runs: the map"
verified: false
duration_target: 4.5
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
allow: [Tolliver, Ines, Asha, Bram, Kofi, Luca, Mei, Harlow, Harlows, mon, tues, thurs, friday, january, mrs, txt, acc, accordi, chang, ren]   # names and short forms from the invented files on screen; the last four are words that the screen list cuts off
downloads: ["2-inbox.txt", "3-week.csv", "4-warehouse-lease.txt"]
sources:
  T2: {what: "Our own test of the word 'today', 23 December 2026", where: "lab/today/RESULTS.md", accessed: 2026-12-23}
  T1: {what: "Our own test, 23 December 2026: four office jobs, 200 runs with the current Sonnet, eight or nine checks a job, marked twice by another Claude model that did not know which request had been used. Plain question, week of numbers: right total in 19 of 20 (one said 7,470), both weeks in 20, the size of the drop (from 10,800 to 7,370, 32 percent) in 8. Plain question, contract: the clause and the Schedule named in 20 of 20, a page in 2, the deciding words quoted in none. Longer request: the size of the drop in 20 of 20, the words quoted in 20 of 20", where: "lab/office/RESULTS.md, lab/office/runs.jsonl", accessed: 2026-12-23}
---

## jobs {lead: 0.3, tail: 0.8}
Four jobs that turn up in every office. Notes from a meeting. A full inbox. A week of numbers. And a contract.

We hid traps in the files, wrote the answer sheet, and then asked Claude, two hundred times in all. Here's where it went wrong. [pause 0.3] And where it didn't.
> see: four tiles on a white board: notes, inbox, numbers, contract. Each one is a drawer that opens for a second and shows its real file. Under them, two hundred tiny squares wait, all grey. Label: invented company, invented files.
> source: T1

## inbox {lead: 0.3, tail: 0.9}
Start with the inbox: twenty messages, and the most urgent one looks like junk mail from the council. There's bad news inside a friendly thank-you. And one asks you to pay a supplier into a new bank account.

We told it the day, and who we were. The rest was five words: "Sort my inbox. What matters?"

[[full]] [pause 0.4] It found all three. Twenty times out of twenty.

It misread one small word, "today". So had we. That's in section three.
> see: twenty envelopes, three of them turn over: the certificate, the closed lane, the bank account. The request appears: one small line with the day and who is asking, then the five words, large. Twenty squares turn green in one sweep. Then one word in one message gets a pencil ring: "today".
> sound: envelopes. One soft chord on green.
> source: T1, T2

## worse {lead: 0.2, tail: 0.9}
We'd also written a proper request, longer and cleverer. [pause 0.4] And on the most urgent message, that one did worse.

We'd asked for a list "in the order of the deadlines", so most of the time it opened with something already overdue. The deadline you could still meet, at noon, came after it. [pause 0.3] It did what we said. We'd said it badly.
> see: a long request unrolls like a receipt. Fourteen of its twenty squares lose a corner. The council's message slides down the list: overdue first, noon after it. A clock beside them moves towards twelve.
> source: T1

## week {lead: 0.3, tail: 0.9}
Now the numbers, for your boss. One booking's in the sheet twice, one's cancelled, one isn't agreed yet. Add up last week as it stands, and you get almost double the real total.

With a plain question, [[right]] nineteen out of twenty got it right. The other was a hundred too high and sounded just as sure, so check the total.

Bookings had dropped by almost a third. Every summary gave both weeks, but more than half never said how big the drop was. [pause 0.4] They left that sum to your boss. And she reads these on the stairs.
> see: the sheet. Three rows are struck out one by one and the total falls from 14,030 to 7,370. Then twenty small summaries: nineteen say 7,370, one says 7,470, and on "check the total" a red ring finds it. One of the others grows, neat and correct. Label: real answer, recreated window, Claude Sonnet, 23 December 2026. Beside it, the bar of the week before, 10,800, rises much taller, and the gap of almost a third between them has no label. Your boss stops on the stairs, the page in one hand, counting on the fingers of the other.
> source: T1

## lease {lead: 0.3, tail: 0.9}
And the contract. Nine pages. On page six, it says that you can leave with three months' notice. On the last page, a short list of changes makes that six months.

That's easy to miss. [pause 0.2] [[found]] Claude found it every time.

It even named the right part of the contract, but never once quoted the line itself. So when your boss says, where does it say that, [pause 0.3] you still have to go and find it.
> see: nine pages in a fan. Page 6 and page 9 light up, 9 pushes 6 aside. Twenty green squares. Then the answer again, and a hand asks for proof: the answer names the clause, and beside it stand empty quotation marks where the words should be. Label: real answer, recreated window, Claude Sonnet, 23 December 2026.
> source: T1

## map {lead: 0.4, tail: 1.2}
So here's the map. It reads well, it nearly always adds up, and it finds the thing on the last page.

But it slips in three places. [[much]] It says too much. That was the line about Asha. [[little]] It says too little. That was the size of the drop. [[where]] And it doesn't show you the words. That was the contract.
> see: the master picture of the course: one sheet of paper with three marks. A red one at the foot (too much), a gap in the middle (too little), and an empty margin (says who?). Each mark arrives with its word.
> sound: three pencil marks.
> source: T1

## three {lead: 0.3, tail: 1.0}
Before you send anything an AI wrote, ask yourself three questions.

[[q1]] What's in here that shouldn't be? [pause 0.4] [[q2]] What isn't in here that should be? [pause 0.4] [[q3]] And where does it say that?

The second one's hard, because you can't see what isn't there. So think of your boss on the stairs. What will she ask first?
> see: the three questions, one at a time, each beside its mark on the sheet. Then your boss on the stairs again, small, looking up from the gap in the middle. Hold two seconds.
> made-up data

## turn {lead: 0.3, tail: 0.8}
Your turn. Take the file called "three, week". Ask for a short summary for your boss, and nothing else. Then go through your three questions. Does it say how big the change was? If not, ask.

The harder one is the contract. Ask when you can leave, then ask it to show you the words.
> see: a card with the task and the harder one, and the three questions small at the side. On "If not, ask", one line is typed under the task: how big was the change?
> made-up data

## bridge {lead: 0.3, tail: 1.2}
Of those three mistakes, you can already stop one. For the other two, you have to ask. When we asked from the start, both were gone, every time. The lines we used are in section three.

But first, four settings to check, because your own notes have real people in them. After that, it's your own Monday.
> see: the sheet with its three marks. The red one already has its sentence beside it. Beside the other two an empty line waits, and a row of twenty green squares. Then the sheet folds into a small card and goes into a folder with your name on it. The folder has a padlock that is still open.
> source: T1
> made-up data
