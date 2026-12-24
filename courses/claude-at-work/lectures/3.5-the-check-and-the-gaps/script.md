---
id: "3.5"
title: "Line four: the check, and the gaps"
verified: false
duration_target: 4
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
reads: [card]          # the four lines of the card, read out to be copied
allow: [Ines, Penhallow]
downloads: ["4-warehouse-lease.txt", "the-brief.pdf"]
sources:
  T1: {what: "Our own test, 23 December 2026: a lease of nine pages, 20 runs a version. With the plain question all 20 name the clause and the schedule, 18 give no page number, two give a single one (page 6, never page 9), and none quotes the deciding words. With the longer request every page was right in 19 of 20, and the words were quoted in all 20. Average length 515 and 911 words", where: "lab/office/RESULTS.md, lab/office/runs.jsonl", accessed: 2026-12-23}
  T2: {what: "Our own test, 23 December 2026: a list with a missing number in it, three Claude models (Haiku, Sonnet, Opus), 120 runs. Noticed by 5 of 60 plain answers, and by 44 of 60 with four more lines in the request. The first of the four: Read every row first and tell me what looks odd: a row that repeats, an old price, a price quoted in pence or cents", where: "lab/portfolio-check/RESULTS.md, lab/portfolio-check/prompts.json", accessed: 2026-12-23}
---

## sure {lead: 0.3, tail: 0.9}
You tell Ines, your boss, that the lease needs six months' notice. She puts down her cup. "I remember three. [pause 0.3] Where does it say six?"

[pause 0.8] You've got a clause number, and nine pages, and no idea which one.
> see: a kitchen table, a cup, nine pages in a pile. Ines leans back. The pages fan out, and they all look the same.
> sound: a cup on a saucer. A clock.
> made-up data

## one {lead: 0.3, tail: 0.8}
The AI knew. It had the right answer, in all twenty runs. It even named the clause. What it left out was the page. [[pages]] Eighteen of the twenty gave no page number, and not one quoted the words.

It's a good answer. But without the page, all you can tell Ines is that the computer said so.
> see: the answer, neat and correct, floats above the nine pages. A thread starts at its clause number, looks for a page, and hangs in the air. Beside it stand empty quotation marks. Label: real answer, recreated window, Claude Sonnet, 23 December 2026.
> source: T1

## line {lead: 0.4, tail: 1.0}
So line four has two halves. The first: "Give the clause and the page for every answer, and quote the words that decide it."

[[nineteen]] [pause 0.3] Every page right, nineteen times out of twenty.

Now look at what you can do. You turn page nine round, and put your finger on it. "For three months, {read|reed} six months." So Ines remembered right. It was three, until they changed it at the back.
> see: threads run from each line of the answer to its place on a page. Page nine slides out of the pile, turns round on the table, and one line is lit. Ines bends over it. Label: real answer, recreated window, Claude Sonnet, 23 December 2026. Invented lease.
> source: T1

## costs {lead: 0.3, tail: 0.8}
It isn't free. The answer got almost twice as long. Five hundred words became nine hundred. So don't ask for it when nobody's going to check. Ask for it when there's money in it, or a date, or somebody across the table who remembers it differently.
> see: two stacks of paper, one nearly twice as high. A small switch between them, with three labels: money, a date, a second opinion.
> source: T1

## gaps {lead: 0.3, tail: 0.9}
The second half is shorter. "Tell me what you're not sure of."

[pause 0.3] Without that line, it'll often tell you some of it anyway. With it, you get a list. For the lease, it said that public holidays near the end of June could move the posting date. And that it had put the first rent rise in 2026. "Check your January 2027 invoice."

Those are the sentences you want. They're the ones that you can do something about.
> see: the end of the answer, headed "What I'm not sure of". Three sentences step out of the page and turn into three small jobs with a tick box each: look up the holidays, find the invoices, ring the landlord. The same label as before.
> source: T1

## accident {lead: 0.4, tail: 1.1}
And sometimes it sees what you didn't. This one happened to us. We'd made a list for another test. Numbered rows: eleven, twelve, thirteen, fourteen, fifteen, [pause 0.25] seventeen, eighteen.

[pause 0.7] We'd skipped sixteen. That was our mistake, and we didn't notice.

We gave that list to three versions of Claude. With a plain question, five answers in sixty noticed. [[forty]] With four more lines, forty-four did. The first one began: "Read every row first, and tell me what looks odd."

So when you hand over a list, start with that line.
> see: the rows count up, one by one, and there's a hole between fifteen and seventeen. The viewer has a second to see it. Then sixty small replies with five lit, and sixty with forty-four lit. Then the line types itself at the top of a new request, above another list. Small print: Claude Haiku, Sonnet and Opus. The line named three other things to look for, and a missing number wasn't one of them.
> sound: a soft tick a row. One tick is missing.
> source: T2

## card {lead: 0.4, tail: 1.2}
So here's the whole card. [[one]] Who reads it, and what they have to decide. [[two]] What it may use, and what stays out. [[three]] How long, and what must not get lost. [[four]] Where it says so, and what it isn't sure of.

You'll hardly ever need all four. The plain question first. Then the line that's missing.

It's one page, and it's in your downloads, with six examples on the back.
> see: the brief card, complete for the first time. Each line lights up with its small picture from its own lecture: the staircase, the three piles, the suitcase, the thread to page nine. Then the printed page, and it turns over: six examples, filled in.
> source: T1

## check {lead: 0.3, tail: 0.8}
One check for the check. A page number can be wrong too. It hardly ever was, in our test. But it takes ten seconds, so open two of them. The one that surprised you, and the one that costs the most.
> see: ten threads run from the answer to the pages. Two of them are pulled tight, and both hold.
> source: T1

## turn {lead: 0.3, tail: 0.8}
Your turn, with the lease. Ask when you can leave, and what it'll cost. Then add line four, and go and find page nine yourself.

The harder one: ask it what it isn't sure of, and pick one thing on that list that you could settle with a single phone call. That's what the list is for.
> see: a card with the task and the harder one.
> made-up data

## bridge {lead: 0.3, tail: 1.2}
That's the brief. From here on it's work, one job after another. [pause 0.3] We'll start with the notes from your last meeting.
> see: the card goes into a shirt pocket. Behind it, a page of scribbled notes.
> made-up data
