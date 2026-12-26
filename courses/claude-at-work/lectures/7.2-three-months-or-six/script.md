---
id: "7.2"
title: "Page 6 says three months. Page 9 says six"
verified: false
duration_target: 5
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
allow: [Ines, Penhallow, Tolliver]
reads: [letter]
downloads: ["4-warehouse-lease.txt", "4-warehouse-lease-eight-pages.txt"]
sources:
  T1: {what: "Our own test, 23 December 2026: two sentences asking for every pair of clauses that disagree, above an invented lease, 60 runs on three Claude models (Haiku, Sonnet, Opus). All four pairs in 60 of 60. 44 of 60 also pointed at a loose end that we had not planted: at four percent, 72 a month. More than half also had pairs that are no clash, such as rent in full (4.5) against no rent after a fire or flood (8.5)", where: "lab/clash/RESULTS.md, lab/clash/runs.jsonl", accessed: 2026-12-23}
  T2: {what: "Our own test, 23 December 2026: the same lease without its last page, 140 runs. After a plain question (we may want to leave, what do I need to know?), all 60 answers gave the wrong date first. The two larger models named the missing page in 40 of 40, after the date, within about the first 50 words. The smallest named it in 14 of 20, mostly near the end. With one added sentence, tried on Sonnet only, 20 of 20 put the warning first", where: "lab/missing-page/RESULTS.md, lab/missing-page/runs.jsonl", accessed: 2026-12-23}
---

## letter {lead: 0.3, tail: 1.1}
Ines does everything right. On the twenty-seventh of September she signs a letter, on paper, and sends it by recorded post. Three months' notice, just as it says on page six.

A week later the landlord writes back. [pause 0.4] [[another]] "Thank you. We look forward to another year."
> see: a signed letter goes into a red post box. The calendar flips a week. An envelope comes back, and one line stands on the sheet. On the wall behind it, next year's calendar is hung up.
> sound: post box flap, then paper.
> made-up data

## why {lead: 0.3, tail: 0.9}
Page six isn't lying. It was true on the day they signed it, in 2019. [[changed]] Then, nearly five years later, both sides agreed on four changes.

And nobody types a whole contract again for four changes. They sign one more page, and it goes on at the back.

So the oldest words are in the front, and the newest are at the end. And everybody starts reading at the front.
> see: the contract from the side, a stack of eight pages with "2019" on the edge. One more page, "2024", is stapled underneath. An eye starts at the top and gets tired half way.
> source: T1

## wins {lead: 0.3, tail: 0.9}
Which one counts? None of this is legal advice, but in our invented lease, it's written down. Page eight, near the bottom, a line so dull that nobody has ever finished reading it.

[[line]] "Where a Schedule and a clause do not agree, the Schedule wins." [pause 0.3] A Schedule is just a page at the back. That's page nine, and it says six months' notice. So her letter was nearly three months late.
> see: page eight fills the frame, and one line near the bottom lights up. A set of scales, page six with a 3 on one side and page nine with a 6 on the other. Page nine drops. Then her letter on a time line: it hangs three months to the right of a red mark at 30 June. Small print: invented lease. General information, not legal advice.
> source: T1

## one {lead: 0.3, tail: 1.0}
You don't have to go looking for pairs like that. You ask. Two sentences, and the whole contract under them.

[[ask]] "Does anything in here disagree with anything else in here? List every pair, with both pages, and say which one wins and where it says so."
> see: the two sentences are typed. Then three things in them get a mark: every pair, both pages, who wins. The nine pages fan out under them.
> source: T1

## sixty {lead: 0.3, tail: 1.0}
There are four pairs in this lease. The rent. The parking. The insurance. And the notice, the one that cost Ines a year.

We asked that question sixty times, on three versions of Claude, one small and two larger. [[all]] It found all four, every time. [pause 0.3] We'd written down beforehand that the small one would miss some. It didn't.
> see: nine pages in a half circle. Four threads are pulled tight from page nine to pages two, three, five and six. A counter runs to 60 of 60. Our own prediction, on a small card, is crossed out. Small print: Claude Haiku, Sonnet and Opus.
> source: T1

## loose {lead: 0.4, tail: 1.1}
And then it did something to us. We wrote that lease. Every word. And most of the answers pointed at a hole we'd never seen.

[[two]] Page two says that the rent goes up every January. [[nine]] Page nine sets a new rent, eighteen hundred, and it starts in January, too. [pause 0.4] So is that year's rise already in the eighteen hundred? Or does it come on top?

Nobody wrote it down. The difference is at least seventy-two a month. No AI can tell you the answer. The landlord can. So you ask, in writing, while you're still friends.
> see: a fifth thread, thin and in a different colour, appears by itself between page two and page nine. It has a question mark where the others have a knot. Under it one step of the rent, 1,800 to 1,872, drawn in dots. Then the question moves onto a sheet of its own, addressed to Penhallow Yards.
> source: T1

## fuss {lead: 0.3, tail: 0.9}
That has a price, though. More than half of the answers also had pairs that aren't a fight. A rule, say, and its exception: rent in full, but not after a flood.

So read it as two lists. [[facts]] Where it names both pages and says who wins, look it up, and then it's a fact.

[[questions]] Everything else is a question. So ask what each one could cost you. If the answer's nothing, cross it out.
> see: the answer splits into two sheets. Left: every line has two page numbers, and it gets its tick only when both pages have been opened. Right: lines with question marks, and a price tag beside each. The ones with a zero are crossed out. One is circled: 72 a month.
> source: T1

## eight {lead: 0.4, tail: 1.0}
Now the other way to lose a year. [pause 0.3] The scanner jams on the last sheet, and you never notice. You paste eight pages. You may want to leave, so you ask what you need to know.

[[wrong]] The thirtieth of September. Three months' notice. It sounds as sure as ever. We did that sixty times too, and every single answer gave that date first.
> see: a scanner pulls in sheet after sheet, and the ninth stays in the slot, folded. On the screen the date appears, big and calm. Behind it, the real one, 30 June, goes grey. Label: real answer, recreated window, 23 December 2026. Invented lease.
> sound: scanner, then a soft click.
> source: T2

## late {lead: 0.3, tail: 0.9}
In fairness, the two larger versions did say that a page was missing. Every time. [[below]] But after the date. The small one mostly said it near the end, or not at all.

So ask for that first. "First tell me if anything is missing from what I gave you." [pause 0.3] We tried that on one of the larger ones. The warning was at the top, twenty times out of twenty.
> see: two answers as long strips, the same big date at the top of both. With the larger one, the warning stands right under it, in the next line, but the eye has already stopped. With the small one it stands far down, and a hand is closing the page. Then the sentence is added, and the warning rises above the date and stays there. Label: real answers, recreated windows, Claude Haiku and Sonnet, 23 December 2026.
> source: T2

## count {lead: 0.3, tail: 0.9}
And you can check that without any AI, in ten seconds. Look at the foot of the last page. "Page eight of nine." [pause 0.2] That was its clue, too.

No page numbers? Then don't count on that sentence. Look for things it talks about, and you haven't got. [[plan]] This lease mentions a plan, with a blue edge. [[photos]] And it mentions photographs. Nobody gave us either. That's two more things to ask for.
> see: a thumb at the foot of the sheet: page 8 of 9. Then two words light up on two pages, "plan" and "photographs", and beside each an empty frame.
> source: T2

## turn {lead: 0.3, tail: 0.8}
Your turn. Take the lease with eight pages. Say that you may want to leave, and ask what you need to know. Then again in a new chat, with the new sentence.

The harder one: two papers of your own that ought to agree, like a quote and its invoice. Ask if they do, and open both at the lines it gives you.

If they're from work, your company has to say yes first. And the names and account numbers come out, either way.
> see: a card with the task and the harder one. Beside it two sheets of different sizes, and a thread between them. A company stamp lands on both, and black bars go over the names and the account numbers.
> made-up data

## bridge {lead: 0.3, tail: 1.2}
So now you know what it says. All of it, front and back. [pause 0.3] But there's a question that no page number answers. Is it a good deal?
> edition: 7.7 comes next in the first edition, so the question is about the deal. Once lecture 7.3 (what is usual in a lease?) exists, the old words fit better: "Is any of this normal?"
> see: the contract, whole, nine pages in a row, all threads tied. One clause stands out: whatever condition it was really in.
> made-up data
