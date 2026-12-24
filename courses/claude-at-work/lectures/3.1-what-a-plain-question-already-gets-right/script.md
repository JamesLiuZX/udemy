---
id: "3.1"
title: "What a plain question already gets right"
verified: false
duration_target: 4
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
reads: [brief]          # the four lines of the card, read out to be copied
allow: [Tolliver, Harlow, Dacosta]
downloads: ["2-inbox.txt"]
sources:
  T1: {what: "Our own test, 23 December 2026: twenty messages, 20 runs with a five-word question and 20 with a long request, the current Sonnet. Every request opened with two sentences: the day, and who is asking", where: "lab/office/RESULTS.md, lab/office/jobs.json", accessed: 2026-12-23}
  T3: {what: "Our own test, 23 December 2026: the word 'today', 120 runs with three Claude models (Haiku, Sonnet, Opus); both deadlines right in 0 of 40 plain answers, 35 of 40 with one general line, 39 of 40 with a line that names the trap", where: "lab/today/RESULTS.md", accessed: 2026-12-23}
  T2: {what: "Our own test, 23 December 2026: two jobs, 20 runs a version, nine points on the sheet. Plain question and six extra lines: the update for a manager 7.0 and 6.3 (level, about 7.0 both, if the subject line and the bullet marks are not counted as words), the reply to a customer 6.8 and 8.8. One line at a time, both jobs averaged: what the reader has to decide 7.6, the shape 7.4, the other lines 6.6 to 6.9", where: "lab/one-line/RESULTS.md, lab/one-line/runs.jsonl", accessed: 2026-12-23}
  S1: {what: "FBI, 2025 IC3 Annual Report: business email compromise, reported loss of 3,046,598,558 US dollars (page 8). What the word covers, hacked or faked business e-mail and other messages (page 59)", url: "https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf", accessed: 2026-12-24}
---

## five {lead: 0.3, tail: 0.9}
"Sort my inbox. What matters?"

[pause 0.6] That's a terrible prompt. It's what every prompt guide tells you not to write. [pause 0.3] So let's see what it does.
> see: the five words alone, in the message box, the cursor blinking. A small red pen hovers over it like a teacher's, and waits.
> source: T1

## paste {lead: 0.3, tail: 0.8}
Open the file called "two, inbox". Twenty messages to Tolliver Tents, a company we made up. Paste them in. Say that it's Monday the first of March, and that you run the office. Then type those five words.

And read along with us. There are three things hiding in here. See if you find them before it does.
> see: twenty envelopes fall on the table. Then the paste, and above it two small grey lines (the day, and who is asking) and the five words, large. Enter. The answer waits, hidden behind a sheet of paper. Label: recreated for teaching, invented company.
> made-up data

## certificate {lead: 0.3, tail: 0.7}
Number six. "This is an automated message." You'd delete that with your eyes closed. But your safety certificate has run out. [[noon]] If there's no new one by noon on the first of March, you lose your place at the spring fair. [pause 0.3] That's today.
> see: message six, grey and dull, with a "do not reply" stamp. The word 12:00 is found inside it and pulled out. Beside it a clock says 8:40, and a calendar says Monday 1 March.
> made-up data

## lane {lead: 0.3, tail: 0.7}
Number two. A lovely thank-you from a customer. She loved the lanterns. [pause 0.3] And then, near the end: by the way, they're closing Church Lane on the thirteenth. [[wedding]] That's the day of the Harlow wedding. And that's the road you need for the van.
> see: a pretty card with a heart. It turns, and on its back there's a road with a barrier. The calendar page for Saturday 13 March slides behind it: Harlow wedding.
> made-up data

## bank {lead: 0.3, tail: 0.7}
And number three. A supplier has a new bank account. Would you please use it from now on. [pause 0.4] Maybe. Hacked and faked business emails cost three billion dollars in 2025. And that's only what the FBI heard about.
> see: an invoice with the account number crossed out and a new one written in another hand. On "three billion", the amount from the report beside it, in small print: 3,046,598,558 US dollars, reported to the FBI in 2025.
> made-up data
> source: S1

## score {lead: 0.4, tail: 0.8}
Now lift the sheet. [[lift]] It found all three. It put the certificate at the top. It said, don't use that new account, ring them on the number you already have.

[[full]] We ran it twenty times, and it found them twenty times. For a question of five words. Because everything else it needed was already in the text.
> see: the sheet lifts. The three finds light up in the answer, one after the other. Label: real answer, recreated window, Claude Sonnet, 23 December 2026. Then the row of three ticks is copied twenty times without a gap.
> source: T1

## today {lead: 0.3, tail: 1.0}
Except for one word. [pause 0.3] Look at number thirteen. Bram's van needs a repair, and the garage has a slot. "They want a yes today, or the slot goes." [[sunday]] And now look at when he sent it. Sunday evening.

It's Monday. [pause 0.4] That "today" is over.

[[forty]] We gave it that inbox forty more times. Two messages have a deadline like that. The other one's number twelve. [pause 0.3] And not once did it get both right.
> see: message thirteen. The word "today" is circled. The camera slides up to the date line: Sunday 28 February, 19:45. The clock on the wall says Monday, 8:40. Message twelve slides in beside it: "until this evening", sent on Sunday, 14:22. Then forty small boxes, and every one stays empty. Small print: three Claude models.
> source: T3

## us {lead: 0.3, tail: 0.9}
Here's the embarrassing part. Neither did we. [pause 0.3] We wrote those messages. We wrote the answer sheet. And on our sheet, it said "today" as well. So don't feel silly if you missed it. It's a trap for tired people, and for machines.

[[line]] Then we added one line. "Give every deadline as a real date and time, worked out from when the message was sent." [pause 0.3] Now it was right in thirty-five of forty.
> see: our own answer sheet, with the word "today" crossed out in red, twice. Then one line is typed under the five words, and the forty boxes fill up again: thirty-five of them.
> source: T3

## worse {lead: 0.3, tail: 0.9}
One line. So why not more, to be safe? We tried six, in an update for a boss, and marked every answer out of nine. The plain question got seven. [[drop]] [pause 0.4] With the six lines, it got six point three.

Call it a draw, for six lines of typing. In a letter to a customer, lines like those did help. So it depends on the job, and you can't know before you've looked.
> see: a scale. On the left the plain question, on the right a long scroll of advice, much heavier. The two scores above it are almost level: 7.0 and 6.3 out of 9. Then a second pair, for the letter: 6.8 and 8.8, and here the scroll wins. Small print: in the update, subject lines and bullet marks counted as words. Without them, the two are level.
> source: T2

## missing {lead: 0.3, tail: 0.9}
So what's left for you? A plain question doesn't know who's going to read the answer. It doesn't know what you're allowed to say. It doesn't know how long is too long. And it doesn't know that you'll have to defend it in a meeting.

[pause 0.4] None of that is in the file. It's in your head.
> see: the pasted file on the left, a head in profile on the right. Four things sit inside the head and nowhere on the page: a face, a closed mouth, a ruler, a finger pointing at a line.
> made-up data

## brief {lead: 0.3, tail: 1.0}
And that's the whole brief. Four lines, for the four things that only you know. [[one]] Who reads it, and what they have to decide. [[two]] What it may use, and what it must leave out. [[three]] How long it may be, and what must not get lost. [[four]] And where it says so, and what it isn't sure of.

We'll take them one at a time. And at the end, you get them on one page, with six examples.
> see: the four things leave the head and become four short lines on a card. The card is the picture that returns in every lecture of the course. On "six examples" it turns over for a second: six small boxes on the back, too small to read.
> made-up data

## rule {lead: 0.3, tail: 0.8}
But don't start with four lines. Start with none. [pause 0.3] Ask the plain question. Look at what comes back. And then add the one line that fixes what's wrong with it.

Ask. Look. Add one line. You don't have to guess the perfect prompt, and you'll know why every line is there.
> see: three steps in a loop: a plain question, an eye, one line added. The loop goes round twice, and the card has two lines, not four.
> source: T1

## turn {lead: 0.3, tail: 0.8}
Your turn. Run the inbox with the five words. Then find one thing in the answer that you'd change, and write the line that would change it. Run it again, and see if you got what you ordered.

The harder one: number eighteen is an advert, and one line in it was written for the AI, not for you. Find it, and look at what the answer does with it.
> see: a card with the task and the harder one. Three seconds of quiet.
> made-up data

## bridge {lead: 0.3, tail: 1.1}
Next, the first of the four. It has two halves, and one of them did more for our scores than any other line, on average. [pause 0.3] It's the one that's easy to forget.
> see: the brief card. Its first line is empty, with a small mark that cuts it in two. The cursor blinks in the second half.
> source: T2
