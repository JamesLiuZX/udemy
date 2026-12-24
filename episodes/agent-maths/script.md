---
id: agent-maths
title: "Ten good steps, forty wrong answers"
titles:
  - "Ten good steps, forty wrong answers"
  - "The reliability maths of multi-step agents"
  - "Right 95 times in 100, ten times in a row"
promise: "After this you can work out how often a chain of steps comes out right, and find the one place where a check helps most."
carried_from: "courses/ai-for-pms/lectures/6.3-the-reliability-math-of-multi-step-agents.md"
verified: false
duration_target: 6
fps: 30
look: page
voice: { engine: kokoro, name: af_heart, speed: 0.97 }
downloads: ["A08-agent-scoping-and-blast-radius-worksheet.md"]
sources:
  C1: {what: "Our own sum: 100 tickets, multiplied by the rate for one step, once for every step, and rounded to whole tickets. At 0.95: 95, 90, 86, 81, 77, 74, 70, 66, 63, 60. The first five as decimals: 0.95, 0.9025, 0.857, 0.815, 0.774. Ten steps at 0.90: 35, at 0.97: 74, at 0.99: 90. It assumes that every step fails on its own", where: "this script; the table is the one in lecture 6.3 of ai-for-pms", accessed: 2026-12-24}
  B1: {what: "The running case of the course, ticket 4471: a double charge on an annual plan on 3 March, a deadline of 1 April after which the account is overdrawn, an account email that differs from the billing email. What the agent does with it here is a worked example, made up for teaching", where: "courses/ai-for-pms/story-bible.yaml", accessed: 2026-12-24}
  A8: {what: "Agent scoping and blast-radius worksheet, section 3, chain length and reliability", where: "courses/ai-for-pms/artifacts/A08-agent-scoping-and-blast-radius-worksheet.md", accessed: 2026-12-24}
---

## closed {lead: 0.6, tail: 0.4}
Ticket {4471|forty-four seventy-one} is closed. The reply went out this morning, quick and polite. It says they've looked, and there's no second charge on the account.

[pause 0.5] There is, though. The customer was charged twice, on March the third, and it'll overdraw them on April the first. The agent looked very carefully. It looked at the wrong account.
> see: ticket 4471 lies in the middle of a white page and a stamp comes down: CLOSED. The ticket moves aside, the printed reply slides in beside it. One line is underlined, one is highlighted. On "there is, though" a cut to the customer's account: two lines, 3 March, 3 March, the second ringed in red, and under them a balance that falls below nought on 1 April. Then a magnifying glass, very busy, over another account with nothing on it, and the right account slides in beside it.
> sound: stamp, paper. Then one pencil ring.
> source: B1, made-up data for the reply

## steps {lead: 0.3, tail: 0.5}
The agent had ten things to do, one after another. Read the email, find the account, pull the orders. At step two it picked the wrong account, because the bill goes to a different email address.

Then it did eight more things, and did every one of them well. Nine steps out of ten were right. But nobody gets nine tenths of a reply. It's right, or it's wrong.
> see: the master picture. Ten doors in a row, drawn in ink. The camera goes close: the names of the first three steps, the ticket, and at door two it turns red. A cut to two envelopes in two handwritings. Then the whole row again: the red ticket runs through eight more doors, and each of those doors earns its tick. Nine ticks, one cross, one red ticket. Last, the reply in ten strips, one for every step. One strip is wrong, so the whole letter is.
> sound: one latch, at door two.
> source: B1, made-up data

## guess {lead: 0.3, tail: 0.5}
So how often does that happen? Take a hundred tickets, and an agent that gets each step right ninety-five times in a hundred. You'd sign that off without a second look.

Here they are, all closed. How many of the hundred got the right answer? Don't work it out. Say a number, and I'll turn them over.

[pause 3.0] Sixty. Forty people got a wrong answer, and from the outside it looks the same as a right one. That's not much better than tossing a coin.
> see: the red ticket shrinks into its place in a hundred square, as in a school book, made of a hundred closed envelopes. All the same. Somebody signs under "95 times in 100". A ruled line waits for the guess. Three seconds of silence, while a line is drawn once round the square. Then they turn over in a wave: sixty blue, forty red. Then back: from the outside there is nothing to see. At the end all hundred stand in one row, with a coin over fifty and this agent at sixty.
> sound: a pencil, one run of paper, a coin.
> source: C1

## doors {lead: 0.3, tail: 0.5}
Where did the forty come from? Think of every step as a door. The first door gets five of the hundred wrong. They don't stop. They walk on with the rest.

So ninety-five are still right. The second door gets its five in a hundred wrong too, and ninety are left. Then eighty-six. Eighty-one. Seventy-seven. And that's only half way.

Seventy-four. Seventy. Sixty-six. Sixty-three. Sixty. Not one of those doors was bad. There were just ten of them in a row.
> see: the ten doors again, close up. The hundred stand in one stack in front of door one, five to a row, and the sixty and forty wind back to all blue. Slowly through the first two doors. Then the whole row: at each door the red comes down a little further, like a blind, and the count stands over the door as it is spoken. At the end all ten stacks are inked at once, and one black line runs over them like a flight of stairs, from 95 down to 60.
> sound: a latch at the first door, a run of paper at the third.
> source: C1

## sum {lead: 0.4, tail: 0.5}
You can do this on your phone. It's one small sum, done again for every step. Write down {0.95|point nine five}. That's the first step.

Times {0.95|point nine five} is {0.9025|point nine oh two five}. Two steps in, and you're already under ninety-one in a hundred. Times {0.95|point nine five} again, and it's {0.857|point eight five seven}. And again: {0.815|point eight one five}.

The fifth step: {0.774|point seven seven four}. Seventy-seven in a hundred. None of those sums hurt much. But the five of them cost you twenty-three tickets.
> see: an almost empty page and the calculator of a phone, which is pressed as the words are said. One line for every spoken number. Beside it a strip of a hundred thin tickets slides down from line to line and loses its red end each time. On "two steps in" the camera goes close: the strip ends just under 91. Then the answer alone, and the red ends gather into "23 gone".
> sound: none.
> source: C1

## demo {lead: 0.3, tail: 0.5}
That's why the demo went so well. A demo does the same two or three steps, a dozen times, until it looks polished. Three steps leave you eighty-six.

Then it goes live, with thousands of tickets, and five steps each, or eight, or ten. Nothing broke. It's the same agent, with more doors.
> see: a curtain is drawn over seven of the ten doors. A dozen quick runs go through the three that can be seen: ten ticks and two crosses, both of them early. The count over the third is 86. Then the curtain draws back, tickets pour through, and the counts at five, eight and ten light up: 77, 66, 60. Two brackets: the demo, real work.
> sound: the curtain.
> source: C1

## better {lead: 0.3, tail: 0.4}
So how do you change the number? You can make every step better. At ninety in a hundred, ten steps leave you thirty-five. At ninety-nine, they leave you ninety.

Compare that with ninety-five. It's four points better at every door, and thirty at the end. But those four points come slowly, and they cost the most.

So here's a choice for you. Ten steps at ninety-seven, or five steps at ninety-five. Which would you take?
> see: the row of doors shrinks and two more rows join it: 90, 95 and 99 at every step. The counts at steps 1, 3, 5, 7 and 10 write themselves over the doors, so the picture is also the table. Brackets: 4 points at the left, 30 points at the right. Then a stair from 95 to 99 whose treads get longer and longer. Then two rows alone: ten doors, five doors, no answer yet.
> source: C1

## shorter {lead: 2.4, tail: 0.5}
The long one leaves you seventy-four. The short one leaves you seventy-seven. And you didn't need a better model. You needed a shorter plan.

Sometimes the job really has ten steps. Then stop the line in the middle. After step five, before any money moves, put in one check.
> see: two and a half silent seconds on the choice. Then both rows open and the counts land, 74 and 77. The 97 is struck out. The ten lines of a plan pair up into five. Then all ten doors are back, a coin marks the door where money moves, the row parts in the middle, and an ochre gate drops into the gap.
> sound: the gate.
> source: C1

## check {lead: 0.3, tail: 0.5}
It doesn't have to be a person reading everything. It can be one plain question. Does this order exist, on this account? For {4471|forty-four seventy-one}, the answer's no, so it stops there.

The wrong ones come out, somebody puts them right, and they join the line again. So the next five doors start with a hundred. You end on seventy-seven, not sixty.
> see: a pile of a hundred sheets, crossed out. The question alone in large letters, and the gate. Ticket 4471 comes up to it and bumps into it. Then the whole row: twenty-three red tickets rise out of the fifth door, turn blue one after the other and step back in. The gate goes up. Doors six to ten run again from a full stack: 95, 90, 86, 81, 77. The old 60 is crossed out.
> sound: the gate.
> source: C1, B1

## cost {lead: 0.3, tail: 0.4}
It isn't free. Twenty-three tickets in every hundred land on somebody's desk, and that's if the check finds them all. Without it, those twenty-three were wrong too, and nobody knew.
> see: the twenty-three slips drop into a tray on a desk, counted. Then the same twenty-three are back in the crowd, turn over, and look like all the others.
> sound: paper on a desk.
> source: C1

## honest {lead: 0.4, tail: 0.5}
There's one thing this sum gets wrong. It treats every step as a separate roll of the dice, and real steps lean on each other.

Sometimes that helps. A later step sees that something's odd, and puts it right. Sometimes it hurts. One wrong account at step two, and everything after it goes down too.

So take the sum as a first guess, and check it against your own records. Either way, more steps with nobody checking means more risk.
> see: the sum, ringed in red. Ten dice, one over each door, roll and stop. Then the doors turn edge on and lean on each other like dominoes: one tips, a later one holds it and pushes it back up. Second time, door two tips and all the others go down with it. Then a handwritten 60 with an arrow to a sheet of ticks and crosses. Last: twenty doors, and the red comes lower and lower.
> sound: one knock.
> source: C1

## monday {lead: 0.4, tail: 0.8}
On Monday, take one agent that somebody wants to build. Open worksheet {A08|A eight}, section three. List its steps: every tool it calls, every place where it decides something.

Write down how often one step is right, a number you could defend. Start with a hundred, and multiply by it once for every step. Keep the answer, even if you don't like it.

Now find one place near the middle for a check, and do the sum again from there. Take both numbers to the next meeting about that agent.
> see: section three of the real worksheet, printed on the page. A pen fills it in, one line at a time: 10. 95 in 100, assumed. The third line counts down from 100 to 60 and is ringed. One question after step 5. 77 in 100, ringed. Then the two numbers side by side, each over its own row of ten doors.
> sound: a pencil, once.
> source: A8, C1, made-up data for the entries

## last {lead: 0.4, tail: 1.6}
And ticket {4471|forty-four seventy-one}? It stops in the middle. Somebody finds the right account, and the second charge is gone before the first of April.

[pause 0.5] One more thing to decide. When a step fails, and the agent knows it has failed, should it just try again? And how many times?
> see: the whole picture in one frame: ten doors with the gate in the middle. The ticket walks it once more, stops at the gate, is put right and comes out blue. The account again: the second line is struck out and a new stamp comes down, PUT RIGHT. Then one shut door alone, and a knock. And another knock. A tally that nobody stops. The space for the answer stays empty.
> sound: stamp. Two knocks.
> source: C1, B1
