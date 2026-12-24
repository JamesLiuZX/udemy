---
id: "5.2"
title: "Numbers first, words second"
verified: false
duration_target: 4
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
allow: [Ines, Bram, Luca, Mei, Hollis, Tolliver]
downloads: ["3-week.csv", "request-5-numbers.txt", "request-5-words.txt"]
sources:
  T1: {what: "Our own test, 24 December 2026: the numbers of a weekly report asked for as a table first, the current Sonnet, marked twice by another Claude model that did not know which request had been used. The table: right totals, the eight bookings that count (32 times with their amounts, 8 times by booking number), and all three rows that stayed out, each with the right reason, in 40 of 40. One sentence for the boss, asked for the total: right in 100 of 100. The report for the stairs, written after the table: 20 texts, none with a number that is not in the table. The empty Sunday is a remark under 40 of 40 tables, and in 0 of the 20 reports for the stairs. After a yes to the fair: 10,470 in 20 of 20", where: "lab/numbers-first/RESULTS.md, lab/numbers-first/runs.jsonl", accessed: 2026-12-24}
  T2: {what: "Our own test, 24 December 2026: 100 single sentences from the same bookings that say why bookings fell. The total in them is wrong in 11, and 10 of those say 7,270 instead of 7,370", where: "lab/no-reason/RESULTS.md, lab/no-reason/runs.jsonl", accessed: 2026-12-24}
---

## three {lead: 0.3, tail: 1.0}
Three people add up the same sheet. Luca, from sales: "Thirty per cent up!" Bram, who drives the van: "About the same." And Mei, who does the accounts: "Down by a third."

[pause 0.5] And all three of them can add.
> see: one sheet in the middle of a table, last week's bookings, eleven rows. Three hands put three calculators round it: 14,030 beside Luca, 10,470 beside Bram, 7,370 beside Mei. Under them, for all three, the week before: 10,800. Label: made-up company, made-up sheet.
> made-up data

## rows {lead: 0.3, tail: 1.0}
They've just counted different rows. [[luca]] Luca took the whole column, with the wedding that was cancelled, and the booking that's in there twice. [[bram]] Bram threw those out. But he's counting the spring fair, and that isn't agreed yet. [[mei]] Mei only takes what's agreed.

So a total can be added up perfectly, and still be wrong.
> see: the eleven rows, three times side by side, and in each of them the rows that count are filled in: eleven for Luca, nine for Bram, eight for Mei. The three that make the difference blink: Hollis, Lindqvist, the fair.
> made-up data

## first {lead: 0.3, tail: 1.0}
Which rows did the AI take? In a finished report, you'd have to hunt for that. So ask before there is one. "Don't write the report yet. First give me the numbers that you would use, as a table: each number, how you worked it out, and which rows are in it. Then list every row that you left out, and why."

Think of a tent. Everybody looks at the canvas. [pause 0.3] But it's the pegs that hold it down.
> see: the request types itself. Then the master picture of this lecture: a meadow, and a tent that's only an outline, a dotted line in the air. Round it, eight pegs go into the ground, one tap each, each with an amount on a small tag. Three more lie in the grass, and their tags say: twice, cancelled, not agreed yet.
> sound: eight taps of a mallet.
> source: T1

## forty {lead: 0.3, tail: 0.9}
We asked for that table forty times. [[same]] Forty times, it counted like Mei. And every time, you could see how: the eight bookings that went in, and the three rows that stayed out, each with its reason.
> see: a real table from the test, its first row large: 8 bookings, 7,370, and the eight amounts behind it. The amounts slide out of the table, one after the other, and each one lands on a peg. Under them the three rows that stayed out go to the three pegs in the grass. Mei looks over the shoulder and nods. Label: real answer, recreated window, Claude Sonnet, 24 December 2026. (numbers-first, table: numbers, run 15)
> source: T1

## slip {lead: 0.3, tail: 1.0}
So why check it at all? We asked for one sentence, two hundred times. A hundred times, we wanted the total, and it was always right. [[why]] A hundred times, we wanted to know why bookings fell, and the same total just came along for the ride. There, it was wrong in eleven. Mostly a hundred too low. And it sounded just as calm.

It looks as if a number that you ask for gets worked out, and a passenger sometimes doesn't. So ask for all of them. And then check two.
> see: two rows of a hundred small speech bubbles, one sentence each. The upper row is green all the way. In the lower one eleven turn red, scattered, and all of them have the same calm face. Under them, 7,270 beside 7,370. Small print: two tests, the same bookings, one sentence each, Claude Sonnet, 24 December 2026.
> source: T1, T2

## pull {lead: 0.3, tail: 1.0}
Pull at two of the pegs. [[one]] One that you choose, because everything hangs on it. The total. Eight amounts, on your phone. [pause 1.6] Seven thousand, three hundred and seventy. It holds.

[[two]] And one that you don't choose. Shut your eyes, and put your finger on the table. Enquiries, twenty-six. [pause 0.4] Eight, seven, nine, two, and then nothing. It holds. [pause 0.3] If you always pick it yourself, you'll always pick an easy one.
> see: a hand pulls at one peg, and it doesn't move. A phone calculator runs through the eight amounts. Then a hand over two closed eyes, and a finger that circles over the table and comes down on row 9. Under it the seven small numbers: 8, 7, 9, 2, 0, 0, 0.
> source: T1

## words {lead: 0.3, tail: 0.9}
And now the canvas goes up. "Now write it for Ines, the owner." And further down: "Use only numbers from the table, and no more than four of them." [[only]] Twenty reports, and not one number that wasn't in the table.

[pause 0.3] Now let's say she rings. Bram can have his two extra hands, so it's yes to the fair. You don't start again. One peg goes from the grass into the ground. [[ten]] Ten thousand, four hundred and seventy. Down by three per cent. [pause 0.2] One row, and it's a different week.
> see: the canvas rises over the eight pegs, and the dotted line turns into a tent. The words of the report stand on it. Then a phone rings, a hand takes the peg with the tag "not agreed yet", pulls off the tag and knocks it in. The number on the canvas changes from 7,370 to 10,470.
> sound: a phone. One tap of the mallet.
> source: T1

## price {lead: 0.3, tail: 0.9}
It costs you one more message. And something gets lost on the way. Under the table, all forty times, it had brought up Sunday. "Web form: was it working again on Sunday?" [pause 0.4] In the twenty reports for Ines, that was gone.

So read the table, down to the last line. You're the only one who ever will.
> see: the lower end of the table, below the rows, where three questions stand. One of them is ringed. Then the tent, finished and pretty, and behind it, in the grass, a small flag that nobody can see from the front. Label: real answer, recreated window, Claude Sonnet, 24 December 2026. (numbers-first, table: numbers, run 15. The line goes on.)
> source: T1

## turn {lead: 0.3, tail: 0.8}
Your turn. Open the file called "three, week", and paste it under the words from "request five, numbers". Check two, one that you choose and one that you don't. Only then comes "request five, words".

The harder one: the next time somebody shows you a total at work, ask which rows are in it. [pause 0.2] Watch how long the answer takes.
> see: a card with the task and the harder one. Beside it a meeting table, somebody points at a big number on the wall, and a small hand goes up.
> made-up data

## bridge {lead: 0.3, tail: 1.1}
So the tent stands, and you can show Ines every row. Then she asks you one word, and no table's going to help. [pause 0.4] "Why?"
> see: Ines leans on one of the poles, looks at the number on the canvas, and then at you.
> made-up data
