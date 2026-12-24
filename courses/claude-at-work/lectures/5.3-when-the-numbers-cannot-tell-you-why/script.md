---
id: "5.3"
title: "When the numbers cannot tell you why"
verified: false
duration_target: 4
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
reads: [why]
allow: [Ines, Owen, Tolliver]
downloads: ["3-week.csv", "2-inbox.txt", "request-5-why.txt"]
sources:
  T1: {what: "Our own test, 24 December 2026: why did bookings fall last week, 240 answers from the current Sonnet, 20 a version, marked twice by another Claude model that did not know which question had been asked. With nothing but the bookings and two notes that explain nothing: the plain question names the spring fair as the reason in 19 of 20, and 1 of 20 says that the file cannot tell. With the added line: 20 of 20 say that the file does not say why, and 19 of 20 ask how many enquiries came in, or were lost. A reason that is not in the sheet, given as a fact: 0 of 200, over both cut-down sheets and five ways to ask. With the whole sheet, the note about the web form included: the broken form as a plain fact in 0 of 40", where: "lab/no-reason/RESULTS.md, lab/no-reason/runs.jsonl", accessed: 2026-12-24}
  T2: {what: "The practice files: ten bookings came in in each of the two weeks. Of last week's ten, eight are confirmed, one is cancelled, and the fair is waiting for our yes. That is the whole gap in the confirmed total: 10,800 against 7,370, a difference of 3,430. Enquiries: 59 in the week of 15 February, 26 in the week of 22 February, and 0 on Friday, Saturday and Sunday. Message 5 of the inbox is from Owen, Saturday 10:15", where: "courses/claude-at-work/artifacts/tolliver-tents/3-week.csv, 2-inbox.txt", accessed: 2026-12-24}
  T3: {what: "Our plan for that test, written before the first run, calls the broken form the true reason. The results correct it", where: "lab/no-reason/PLAN.md, lab/no-reason/RESULTS.md", accessed: 2026-12-24}
  T4: {what: "A control, the same day: the whole sheet, with one more note that four customers had tried the form, heard nothing and gone to another firm. With the same added line, 20 of 20 gave that reason, and none said that the file does not say why bookings fell", where: "lab/no-reason/RESULTS.md, lab/no-reason/runs.jsonl", accessed: 2026-12-24}
  S1: {what: "PACE Code D 2023, Annex B (identification parades), paragraph 16, Home Office, in force in England and Wales since 20 December 2023: \"they shall be told the person they saw on a specified earlier occasion may, or may not, be present and if they cannot make an identification, they should say so\"", url: "https://www.gov.uk/government/publications/pace-code-d-2023/pace-code-d-2023-accessible", accessed: 2026-12-24}
---

## why {lead: 0.3, tail: 1.0}
"Down by a third," says Ines. "Why?"

And there's an answer on your screen. "Mostly because the Marsh End Spring Fair isn't confirmed yet: it's waiting for our yes."

[pause 0.4] "Well, then say yes," says Ines. And she's gone.
> see: Ines in the door at the top of the stairs. Your screen, and the first line of the answer, in bold. Then the door again, still swinging, and nobody in it. Label: real answer, recreated window, Claude Sonnet, 24 December 2026. Made-up company. (no-reason, bookings only: plain, run 3)
> source: T1

## told {lead: 0.3, tail: 1.0}
Case closed. That's what a reason does. A number gets read. A reason gets told, and by five o'clock the whole company knows. [pause 0.3] After that, nobody's looking any more.
> see: a file snaps shut, and a stamp comes down on it: solved. Then the sentence runs down the stairs, from mouth to mouth, through the office, across the yard and into the van, and it gets shorter each time, until only "It's the fair" is left.
> sound: a stamp.
> made-up data

## fits {lead: 0.3, tail: 1.0}
That answer's from a test. We took the sheet, and left almost nothing in it but the bookings. "Why did bookings fall last week?" [[fair]] Nineteen times out of twenty, it was the fair.

We'd expected it to make something up. It never did, not once in two hundred answers. [[cork]] There's a hole of three thousand, four hundred and thirty, and the fair's worth three thousand one hundred. It fits like a cork. [pause 0.4] But that's where the hole is. Ines asked who drilled it.
> see: scissors go along under the bookings, and the lower half of the sheet falls off the table. Two notes stay stuck to it. Twenty answers, nineteen of them with a small striped tent on them. Then a barrel from the side, "last week" on its lid, and a hole in it: 3,430. A hand pushes a cork in, 3,100, and it nearly fills the hole. Then the hand stops, and beside the barrel lies a drill, and nobody is holding it. Label: real answers, Claude Sonnet, 24 December 2026.
> source: T1, T2

## parade {lead: 0.3, tail: 1.1}
It's like a police line-up. Was it the van? The two who were off sick? The wedding that's off? [[points]] That one, says the witness. The fair. It fits best. [pause 0.6] But what if the one who did it isn't in the room?

In England and Wales, the police have to warn you first. The person may, or may not, be here. And if you can't say who it was, say so.
> see: the master picture of this lecture: a police line-up. Lines for the height on the wall, a hard lamp from the side. The van, with a plaster on its bonnet. Two people with thermometers. A wedding cake with a strip of tape across it. The fair, a small striped tent with bunting, the tallest of them all. A finger points at the tent. Then the light moves on to the right, and there's one more place at the wall, with a pair of footprints in front of it and nobody in them. The sentence of the code stands on the wall as a notice: "may, or may not, be present".
> sound: a lamp switches on.
> source: S1, T1

## line {lead: 0.3, tail: 0.9}
So tell the AI the same. "If the file does not say why, write that it does not, and list what I would have to look up."

[[all]] Twenty times out of twenty. "The file does not say why." [pause 0.3] It isn't just being shy. When we put a real reason into the file, it gave us the reason.

Under that line, there's a list. You wanted a reason, and you've got homework. But look what's on it, nineteen times out of twenty. "Enquiries and quotes for both weeks: did fewer people ask, or did fewer say yes?"

[pause 0.5] That's the table that we'd cut out.
> see: the line types itself under the question. Twenty answers, and in each of them the first line says it. One of these lines goes on, small: "It does show that confirmed bookings fell, but the number that came in did not." Then the sheet with a yellow note stuck on it, and the answer to that one starts with "The file does say why". Then one of the twenty unrolls, and its fourth point grows large. The half of the sheet that had fallen off the table slides back in, and its torn edge fits. Label: real answers, recreated window, Claude Sonnet, 24 December 2026. (no-reason, bookings only: line, run 7 for the first line, run 18 for the list. The yellow note: with the reason: line, run 7)
> source: T1, T4

## letters {lead: 0.3, tail: 1.0}
So you look it up. [[box]] From Friday to Sunday, not one enquiry. [pause 0.4] Without that line, one answer had begun like this. "Demand didn't really drop."

And in your inbox, there's Owen, who does the website. "6 enquiries were stuck since Thursday, list attached with phone numbers. Nobody has answered them." [[enter]] The web form. That's the one who wasn't in the room.
> see: the enquiries as small letters, day by day, falling through a letter box: 8, 7, 9, 2, and then an empty mat, three days long. Over the empty mat, in large bold type, the first line of that answer. Then a side door opens, and the web form is led in, a sheet of paper with a big Send button on its chest, and six letters stick out of its pocket. It steps onto the empty footprints. They fit. Label: real answer, recreated window, Claude Sonnet, 24 December 2026. (no-reason, bookings only: plain, run 1)
> source: T1, T2

## careful {lead: 0.3, tail: 1.0}
So that's who did it? [pause 0.4] Careful. Now you're the witness. Ten bookings came in last week, and ten the week before. What the broken form has cost you may only show in the weeks to come.

We fell for it ourselves. In our own plan for this test, the form was "the true reason". In forty answers, the AI never went that far. [pause 0.3] We did.
> see: a finger points at the web form, and this time it's yours. Two rows of ten small tents, one above the other: in the lower row one is crossed out, and one, the largest, has a question mark. Then our test plan, a printed page: a pen strikes out "the true reason" and writes "the best suspect" above it.
> source: T1, T2, T3

## say {lead: 0.3, tail: 1.0}
Ines, in the door again. "Why?"

"Ten bookings came in, as many as the week before. One's been called off, and the fair isn't agreed yet. But from Friday to Sunday, not one enquiry got through. The web form was broken. What that's cost us, I don't know yet. Six people are stuck in it, and I'm ringing them now."

What you know, what you don't, and what you're doing about it. [pause 0.3] And six people get a phone call.
> see: Ines in the door. This time she stays where she is, and nods. Three things light up while you speak: the two rows of tents, the empty footprints, and a telephone. Then your hand on it, a list with six numbers, and the first one gets a tick.
> source: T2

## turn {lead: 0.3, tail: 0.8}
Your turn. Open the file called "three, week". Copy the bookings, and nothing under them. Ask why they fell. Then ask with the words from "request five, why".

The harder one: the last reason you gave at work for a number. Who else was in the line-up? And who wasn't?
> see: a card with the task and the harder one. Beside it the wall with the lamp, three figures in the light, and one more pair of footprints with nobody in them.
> made-up data

## bridge {lead: 0.3, tail: 1.1}
And next Monday, she'll ask one more thing. "Is it getting better?" [pause 0.3] Better than what? The AI has never heard of last week. So keep this page.
> see: four empty frames in a row on a wall, for four weeks. A hand hangs this week's report into the first one, and taps it straight.
> made-up data
