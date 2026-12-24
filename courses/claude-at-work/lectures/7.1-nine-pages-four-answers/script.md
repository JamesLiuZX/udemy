---
id: "7.1"
title: "Workflow 7: nine pages, four answers, every page number"
verified: false
duration_target: 5
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
allow: [Ines, Penhallow, Tolliver]
downloads: ["4-warehouse-lease.txt", "request-7.txt"]
sources:
  T1: {what: "Our own test, 23 December 2026: an invented lease of nine pages, the current Sonnet, 20 runs a version, eight checks. Plain question 6.95 of 8, with the longer request 7.95 of 8. In all 40 answers the last day stood in the first sentence, and the day, the letter, the rent and the sum of the leaving fee were right. All 40 also named the price of staying on after the end. Every page number given and right: none of 20 after the plain question (counted by hand; the markers had credited one), 19 of 20 after the longer one. An answer took 31 seconds on average after the plain question and 44 after the longer one, through the command line and not in the app. Average length 515 and 911 words. The fifth question, about what else could cost money, was not part of the test", where: "lab/office/RESULTS.md, lab/office/runs.jsonl", accessed: 2026-12-23}
  T2: {what: "Our own test, 24 December 2026: the second request of this lecture, word for word, after each of the 20 long answers about the lease, the current Sonnet. All 20 pages keep the four answers and the doubts (one of the two markers did not accept the amount of the leaving fee in one of them). 859 words became 391 on average. 357 page numbers stand beside a clause number, 356 of them are right: run 3 puts clause 3.5 on page 1, it is on page 2", where: "lab/one-page/RESULTS.md", accessed: 2026-12-24}
  C1: {what: "Our sums from the invented lease, at the smallest rise of 4 percent each January: 1,800 in 2025, 1,872 in 2026, 1,946.88 in 2027. Two months are 3,893.76. Twelve months in 2028 are 24,297. One and a half months, for staying on after 31 December 2027, are 2,920.32", where: "lab/office/files/4-warehouse-lease.txt, clauses 3.5, 4.2 and 9.2, Schedule 2", accessed: 2026-12-24}
  S1: {what: "Claude's help page on uploading files: in a PDF of 100 pages or fewer it analyses the text and the pictures, in longer ones only the text. A scan is nothing but pictures of pages. For page numbers, it says to use those of the PDF viewer, not those printed on the paper", url: "https://support.claude.com/en/articles/8241126-upload-files-to-claude", accessed: 2026-12-24}
---

## answer {lead: 0.3, tail: 0.9}
"Can we get out of the warehouse at the end of the year?" [pause 0.4] Ines asks you that at ten past nine. Before lunch, you put one sheet of paper on her desk.

[[four]] The last day to say so. How to say it. What it costs. And what to do before you hand back the keys. With a page number beside every line.
> see: the finished sheet, four short blocks, a page number at the end of each line. It lands on a desk beside a cup.
> sound: paper on wood.
> source: T1

## first {lead: 0.3, tail: 0.9}
And this is how you get there. Before you open the contract, before you open Claude, write down your questions.

Because a contract talks about everything. How big your sign may be. When you may wash a tent. With your four questions on paper, you'll see if one has no answer.
> see: a notepad with four lines written on it, and an empty box for a page number beside each. Beside it nine pages, and out of them small facts from the lease fly up like flies: a sign two metres wide, a wet tent in November, a van with its engine off. A glass is put over the four that matter.
> made-up data

## paste {lead: 0.3, tail: 0.9}
Now the request, in four parts. It's in the file "request seven", next to the lease, which we invented.

[[questions]] Your four questions, in your own words. [[place]] "Give the clause and the page for every answer, and quote the words that decide it." That's your proof.

[[clash]] Then, "if two parts disagree, say which one wins and why." [[unsure]] And, "tell me what you're not sure of."

[[more]] And add a fifth, for what you didn't think of. "What else in here could cost us money? One line each, with the page."

Under that goes the whole contract. The last page most of all, because that's where the changes are. If yours is on paper, scan every page.
> see: the request builds itself in four parts. On the small brief card in the corner, line four lights up twice: for the page, and for what it isn't sure of. The fifth part is added by hand, in pencil (small print: not part of our test). Then the nine pages drop in, and page nine hangs back for a moment and is pushed in by hand. Last, a sheet of paper goes through a scanner and lands behind the others. Small print: in a PDF of up to 100 pages, Claude reads the pictures, too.
> source: T1, S1

## wait {lead: 0.3, tail: 0.7}
Ours took about forty-five seconds. Leave it alone. It's still writing.
> see: the nine pages flick past in a blink. Then a sheet fills up line by line, much more slowly, with a small clock beside it. Cut to three seconds. Small print: 44 seconds on average, Claude Sonnet, through the command line.
> source: T1

## order {lead: 0.3, tail: 1.0}
Start with the date. It's right at the top. [[date]] The thirtieth of June.

Then ask: what happens if I miss it? [[renews]] The lease runs on for another year. That's twenty-four thousand in rent, for one late letter.

So that date goes into the calendar today, three weeks early. Somebody has to write that letter, on paper, and sign it, and post it. And it only counts on the second working day after that.
> see: the answer, and the eye stops at its first line: the date. A calendar for June 2027: the 30th in red, and a hand puts the pin on the 9th. An envelope travels two squares to the right. Label: real answer, recreated window, Claude Sonnet, 23 December 2026. Invented lease.
> source: T1, C1

## money {lead: 0.3, tail: 0.9}
Next, the money. Two months' rent as a leaving fee. [[which]] But which rent? Page two says fifteen hundred. The real one is higher, because it was changed later, and it goes up every January.

It got that right, too, and it did the sum: three thousand eight hundred and ninety-four, at the very least.

[[keys]] Last, the keys. That answer's a list of jobs. The racking comes out, the walls get painted white. Two coats. Each job gets its own date in the calendar.

And the fifth, the one you didn't think of? Page two. Stay a day too long, and that day costs a month and a half's rent. It was in every answer we got.
> see: two rent figures on two pages. The older one is pushed aside. The rent climbs one step each January, and every step is marked "4% or more": 1,800, 1,872, 1,946.88. Times two. The result is underlined, with its two page numbers. On [keys] a paint roller, a spanner and a key each get a pin on the calendar, all of them before 31 December. Then the leaf turns to January. One square is coloured, and a bill lies on it: 1.5 months, page 2. Small print: in 40 of 40 answers, without the fifth part.
> source: T1, C1

## open {lead: 0.4, tail: 0.9}
And now the part that nobody does. Open the contract, and look up two of the pages. The one with the date, because it costs the most. And the one that surprised you.

[pause 0.3] It's right there. Same words. And when Ines asks if you're sure, you can say that you've seen it yourself.
> see: the real page 9 beside the quoted sentence. The two texts slide over each other and match, letter for letter. A stamp: seen it myself.
> source: T1

## goes {lead: 0.3, tail: 0.9}
Where does it go wrong? Not where you'd look for it. The facts were right every time, even with a plain question. Only the page numbers were missing.

What goes wrong is what you do next. The answer's two pages long, you're in a hurry, and you forward all of it to Ines.

She needs one page. So ask once more: "Now make this one page for the owner. Keep the four answers, the page numbers, and what you're not sure of. Nothing else."

Here's what came back. The four answers, with their pages. And at the bottom, what it isn't sure of.

We asked for it twenty times. The four answers were there every time, and so were the doubts. [pause 0.3] We looked up three hundred and fifty-seven page numbers. One was wrong.
> see: twenty small answers to the plain question. The four facts are ticked in every one, and the boxes for the page numbers are empty. Then a long answer rolls out of the frame. A hand folds it, and folds it again, and the four blocks from the start of the lecture are left. Then the real short page, rolled from its title to its last block. Twenty of them, with four ticks and a question mark each. And 357 small squares, one of them red.
> source: T1, T2

## lawyer {lead: 0.3, tail: 0.8}
And none of this is legal advice. You're not asking it if you should sign, or leave. You're asking where it says what.

That's reading, and it's very good at reading. When there's a fight, or a lot of money, take your sheet to a lawyer. You'll both know which page to open.
> see: the one-page sheet goes into a folder, and the folder goes under an arm and through a door with a brass plate. Inside, two heads bend over the same page, and one finger lies on one line. Small print: general information, not legal advice.
> made-up data

## turn {lead: 0.3, tail: 0.8}
Your turn. The lease, and the four questions. Find the thirtieth of June, and the two lines it's worked out from.

The harder one: write your own four questions for a contract you've really signed. A phone, a flat, a gym.

Can you paste it? If it's yours to share, yes, once the names and account numbers are out. If it says "confidential", no. The lecture on what never to paste has the whole list.
> see: a card with the task and the harder one. Below it a phone contract: black bars go over the name and the account number, and then it may pass. A second paper says "confidential", and it's turned back.
> made-up data

## bridge {lead: 0.3, tail: 1.2}
Page six of that lease asks for three months' notice. It says so quite clearly. [pause 0.3] So why is the right answer six months? And what if you'd never seen page nine?
> see: page six, one line in focus: "three months". Behind it, out of focus, page nine slides off the table.
> made-up data
