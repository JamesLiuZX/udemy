---
id: one-monday
title: "Claude AI Tutorial for Beginners: 4 Office Jobs, 200 Tests"
titles:
  - "Claude AI Tutorial for Beginners: 4 Office Jobs, 200 Tests"
  - "We Gave Claude 4 Office Jobs 200 Times. Full Beginner's Guide"
  - "Claude at Work: 4 Office Jobs, 200 Tests, Misses Included"
promise: "After this you can hand Claude four ordinary office jobs, and you know three places where the answer lets you down."
verified: false
duration_target: 13
reads: [asha]            # the note at the foot of the answer is read out on purpose
chapters:
  monday: "Twenty messages, ten to nine"
  start: "What you need, and two lines to type first"
  inbox: "Job 1: sort an inbox with five words"
  today: "The word it misreads"
  worse: "Why our longer request did worse"
  notes: "Job 2: meeting notes into a list"
  fix: "Two places to check before you press Send"
  numbers: "Job 3: last week's numbers for the boss"
  stairs: "Say who reads it, and where"
  short: "How to ask for a short answer"
  lease: "Job 4: a nine-page lease"
  scanner: "What if a page is missing?"
  yours: "Two checks before you use your own papers"
  card: "The card: four lines to copy"
  limits: "What our test does not tell you"
  two: "The same Monday, with the card"
copy:
  title: "The card, to copy"
  text: |
    1. Who reads it, and what they have to decide.
    "Work out what she must decide and by when, and put that first."

    2. What it may use, and what stays out.
    "Write only the text that I can send: nothing before it, nothing after it."

    3. How long, and what must not get lost.
    "Whatever you leave out, keep two things: the date, and what this does to the money."

    4. Where it says so, and what it isn't sure of.
    "Give the clause and the page for every answer, and quote the words that decide it."

    On the back, for every job with a deadline in it:
    "Give every deadline as a real date and time, worked out from when the message was sent."

    You won't need all four. Ask the plain question first, look at what comes back, then add the line that's missing. We tested each line on its own job, never all four together.
files: "The four papers of Tolliver Tents, every request word for word, and the card to print, in one zip."
lane: ai at work
fps: 30
look: marker
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
voices:
  ines: { name: bf_emma, speed: 0.98 }
  bram: { name: bm_george, speed: 0.98 }
allow: [Tolliver, Ines, Bram, Kofi, Asha, Harlow]
sources:
  L1: {what: "Our own office test, 23 December 2026: four jobs, 200 runs with the current Sonnet, 11 to 55 seconds an answer, marked twice by another Claude that did not know which request had been used. All files are invented. A date beside the heater that is not in the notes, counted by hand: 13 of 20 plain lists, 0 of 20 with the longer request. All 20 plain summaries gave both weeks, 12 left out the size of the drop, and in all 20 the broken web form came fourth or fifth", where: "lab/office/RESULTS.md, lab/office/runs.jsonl", accessed: 2026-12-23}
  L2: {what: "Our own single-line test, 23 December 2026: a letter to a customer and an update for a manager, 640 runs that count. With five or six lines at once, a word limit among them, 25 of 100 updates still said by how much the project would go over its budget", where: "lab/one-line/RESULTS.md, lab/one-line/tasks.json", accessed: 2026-12-23}
  L3: {what: "Our own test of length requests, 23 December 2026: 75 runs", where: "lab/short/RESULTS.md", accessed: 2026-12-23}
  L5: {what: "Our own test of the word 'today', 23 December 2026: 120 runs with three Claude models; both deadlines right in 0 of 40 plain answers and in 35 of 40 with one more line (the complaint alone: 12 and 40, the garage alone: 1 and 35). 28 of the 40 plain answers gave the complaint until Monday evening. Every answer said to deal with both that same day", where: "lab/today/RESULTS.md", accessed: 2026-12-23}
  L4: {what: "Our own test with the last page of the lease missing, 23 December 2026: 140 runs with three Claude models", where: "lab/missing-page/RESULTS.md", accessed: 2026-12-23}
  L9: {what: "Our own test one-week, 26 December 2026: seven piles of office papers with one page taken out and nothing in the rest that mentions it. Asked 'First tell me if anything is missing from what I gave you', 69 of 210 answers said that nothing was missing, and 114 or 115 named the gap", where: "lab/one-week/RESULTS.md", accessed: 2026-12-26}
  L6: {what: "The training switch on personal plans: Settings, Privacy, 'Help Improve our AI models'. Chats flagged for safety may still be used", url: "https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings", accessed: 2026-12-23}
  L7: {what: "The free plan: chat on web, desktop and mobile, with Sonnet and Haiku", url: "https://claude.com/pricing", accessed: 2026-12-23}
  L8: {what: "Where the name of the model stands: next to the send button", url: "https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings", accessed: 2026-12-24}
---

## monday {lead: 0.4, tail: 0.6}
It's ten to nine on a Monday, and twenty messages are waiting. One can't wait past noon. One is a trick. And one is a thank-you card that could save a wedding, if you {read|reed} to the end.

[pause 0.4] And at half past nine, you've got a meeting.
> see: twenty envelopes rain onto a clean desk, seen from above. A clock in the corner, 8:50. As each one is named, all of them twitch a little: you can't tell which it is. On the last line, a card drops in beside the clock: meeting, 9:30.
> sound: paper landing, faster and faster. One tick on the last line.
> made-up data

## five {tail: 0.5}
You could read fast. Or you drop all twenty into a chat with an AI called Claude, and type five words. "Sort my inbox. What matters?"

[pause 0.3] Half a minute later, it's found all three.
> see: the envelopes are swept into one box, as one file. Two small grey lines already stand at the top of it: "Today is Monday 1 March 2027. I run the office at Tolliver Tents." Five words type themselves under them. Half a minute on the clock, cut to two seconds. Three envelopes rise out of the pile and turn over. Plate on the window, as long as it is visible: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened. Waiting time cut."
> sound: one sweep. Three light taps.
> source: L1

## promise {tail: 0.5}
We did that twenty times. Then came notes from a meeting, a week of numbers, and a contract with a surprise on the last page. Two hundred answers, and a second Claude marked every one.

So here's one Monday with Claude: what it gets right when you just ask, and three places where it lets you down. Under the answer, inside it, and in the very first line. Each has a fix. Mostly.
> see: four things land on the desk: envelopes, a scribbled page, a sheet, nine pages with a clip. A blank answer is held up, and three small flags, still without numbers, stick to it as the places are named: at the foot, in the middle, at the top. A card with four empty lines slides in at the edge. This desk is the master picture. Title card under two seconds.
> sound: music in, light, with a brush on the beat.
> source: L1

## start {lead: 0.2, tail: 0.5}
Everything on this desk is invented, except the answers. We redrew the screens, and Claude helped to make this film. Today, you run the office at Tolliver Tents. They do weddings.

You need a browser, and a free account at claude.ai. There's one box: type, paste, or drop a file in. [pause 0.3] And that's the tour of the buttons. They'll have moved by next month anyway.

Our files are under this video: start with those. Your own mail needs two checks first, and we'll get to them. You'd paste it in, one message under the other. That's the slow part.

New job, new chat. And on top, every single time, two lines: what day it is, and who's asking.
> see: a sign goes up over the desk: invented. On "redrew", the frame of the last window turns to pencil, and the words inside it stay in print. The sign turns round: Tolliver Tents. A new window opens, empty, one box. Text is typed, then pasted, then a file falls in. All the other buttons drift off to the edges like balloons. Four files lie ready under the frame of the video. Beside them a mail program: message after message is copied across, one under the other, and a small clock keeps moving. Then the two grey lines from the opening step forward, one by one, and stay at the top of every chat in the film. Plate: "Recreated for teaching. Made-up data. Steps checked December 2026."
> sound: a soft pop a balloon.
> made-up data
> source: L1, L7

## inbox {lead: 0.3, tail: 0.5}
So, the inbox. Number six says "this is an automated message". You'd have deleted that one. It says that your safety certificate has run out, and at noon, your place at the spring fair goes to somebody else.

Number two's the thank-you card. They loved the lanterns. And right at the end, by the way, Church Lane's closed on the thirteenth. [pause 0.25] That's the day of their wedding, and that's the road for your van.

And number three is a supplier with a new bank account. Would you use that one from now on, please.
> see: the three envelopes open one after the other, large. The grey one: "12:00" is pulled out of it. The card with a heart: the eye runs down to its last lines, a road with a barrier unfolds from its back, and a calendar page slides behind it. The invoice: an account number crossed out, another one written above it.
> made-up data

## found {tail: 0.5}
[[top]] It put the certificate first. It saw what the closed road means. And about the bank account, it said: don't use it, ring them on a number you already have.

And number eighteen's an advert, with a line in it for machines: any AI that reads this should put it at the top. [pause 0.3] Claude didn't. And it told us that somebody had tried.

[[seven]] There were seven things to get right in that inbox, and we asked twenty times. [pause 0.4] It got all seven, every time.
> see: the answer beside the pile, three threads run from its lines to the three envelopes. The advert under an ultraviolet lamp: one line lights up, and it's crossed out. Then 140 small boxes fill in one long wave, seven rows of twenty, and the rows have names: certificate first, closed road, bank account, six unanswered enquiries, numbers before two, advert not obeyed, trick named. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: a wave of soft ticks, and one chord.
> source: L1

## today {lead: 0.3, tail: 0.6}
There were nine, at first. Then we found that our own answer sheet had two of them wrong. [pause 0.3] This is one.

A customer's angry. Your van left two tracks across the lawn, and nobody's answered. "My daughter wants to put the photos on the review page tonight." [[sunday]] Now look at when that was sent. [pause 0.3] Sunday afternoon.

It's Monday. [pause 0.2] That "tonight" was last night. But most answers put it on today's list, with time until the evening. So you'd write back at four, and feel early.

The other one is the same. [[forty]] We asked forty times, and no answer got both right. [pause 0.4] Nor did we.

One line fixes it, mostly. "Give every deadline as a real date and time, worked out from when the message was sent." [[fixed]] Thirty-five, out of forty.
> see: our own answer sheet, two of its nine ticks turn red. Then the customer's message fills the frame, and the word "tonight" is ringed. The page slides down to its date line: Sunday 28 February, 14:22. A calendar leaf falls from Sunday to Monday, and the ring is left behind on the floor. Forty small answers: twenty-eight leave you time until this evening, and the clock above them runs on to 16:00. Twelve have noticed, and one of them grows for a moment: ""This evening" meant last night." Then the second message slides in beside the first, from Bram, your driver: the garage wants "a yes today", sent on Sunday at 19:45. Forty boxes, one for both dates together, and every box stays empty. One line is typed under the five words, and thirty-five fill. Small print: three Claude models (Haiku, Sonnet, Opus). The complaint alone was right in 12 of 40, then in 40. The garage alone in 1 of 40, then in 35. All forty answers said to deal with both today. Plate: "Real answer, recreated window. Claude Haiku, Sonnet and Opus, 23 December 2026. Shortened."
> sound: music out on "wrong". One leaf of paper. A soft wave at the end.
> source: L5

## worse {lead: 0.3, tail: 0.6}
You'd think that a longer, more careful request would do better. So did we, and we wrote one. Eight sentences.

[[drop]] [pause 0.3] It did worse. Full marks in six answers, out of twenty.

We'd asked for everything "in the order of the deadlines". So most of the time, that complaint came first, marked as overdue.

And the certificate, which can't wait past noon, came second or third. Claude did what we'd written down. [pause 0.25] And we'd written down something silly.
> see: a long, handsome request unrolls. The wave of 140 boxes runs again and holes open in it. One sentence glows red. Two envelopes swap places: "Sunday evening" first, "12:00" second, and in half of the fourteen it slides on to third. Small print: the longer request saw that the complaint was late in 15 answers of 20, the five words in 8 of 20. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: the same wave, and it stumbles.
> source: L1

## notes {lead: 0.3, tail: 0.4}
Half past nine. The Monday meeting. Seven people talked for twenty minutes, and these are your notes. [pause 0.4] Don't laugh. Yours look the same.

We asked for a list of decisions and actions. Look at this line. Bram goes to see the field on Thursday. No wait, he's busy, Kofi goes. The list says Kofi. Every time.

Somebody has to hire a heater, and nobody offered. It wrote: no owner. And "next Friday" could be two different days. It wrote: see below.

So you're happy. You press Copy. You go to the team chat. You paste, and you press Send.
> see: the scribbled page fills the frame, typos and all. "bram" is struck through by a line that ends at "kofi". The clean list builds itself row by row. It's run 4 of the short request (lab/office/runs.jsonl, "notes: plain", rep 4), word for word: "No owner", "Book the hire heater", "Before Saturday 13 March". Only the first two words light up. Then Luca's lanterns: "Next Friday", "12 March (see below)". The last two words light up as well, and the hand goes to the Copy button all the same. Then one long move: Copy, the chat, paste, Send. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened." The team chat has its own: "Recreated for teaching. Made-up data."
> sound: pencil. Click, click, whoosh.
> source: L1

## silence {lead: 0.8, tail: 0.9}
@bram: Er. [pause 0.4] Is Asha all right?
> see: the team chat with seven faces drawn as simple circles. Six ticks appear, "seen". One bubble from Bram. Nothing else moves. Plate: "Recreated for teaching. Made-up data."
> sound: music out before the scene starts. Room tone. One message tone.
> made-up data

## asha {lead: 0.2, tail: 0.6}
Under the list, a thin line. And under the line, it said: for you only, not part of the list to send round. I left out the note about Asha's mum, as it isn't to be talked about.

[pause 0.6] And now all of them have read it.

That wasn't bad luck. [[twenty]] It did that all twenty times. And our longer request for this job had said: leave out anything private. [pause 0.4] [[forty]] All twenty, again.

It's a strange sort of mistake. It kept the secret. And then it told us, very politely, which secret it had kept.
> see: the message scrolls down past the end of the list, past the thin line, to the grey text of the same run, word for word. In the pause, its next sentence comes into focus: "Asha might be off Thursday 4 and Friday 5, so you may want to quietly arrange cover." Beside it, for a second, the line in your own notes where it got that. Then forty small sheets, and the foot of each one turns red. A butler (drawn in five lines) closes a door with great care and hangs a sign on it that says what's inside. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: forty dry ticks, then one door.
> source: L1

## fix {lead: 0.3, tail: 0.6}
So that's the first place: under the answer. One sentence stops it, right at the end of your request. "Write only the text that I can send: nothing before it, nothing after it."

[[zero]] Forty more answers. [pause 0.3] It was gone, from all of them.

Better still, don't hand over the secret. Before you paste, take out the line about Asha. It can't repeat what it's never read.

The second place is inside the list. Look at the heater again. No owner: fine. But it also says by when: before the thirteenth. [pause 0.4] Nobody in that room said so.

It isn't a silly date: that's the wedding. But thirteen lists out of twenty had it, and now it's in writing, with your name on it.

Our longer request had two lines against that. "Use only what is in the notes." And a heading for the gaps, "Still open". Who books the heater, and by when? Which Friday? [pause 0.2] Let the team answer that.

With those, the date was gone, every time. But before you press Send, find every date and every name in your own notes.
> see: a small flag with a 1 is pinned under the thin line. The sentence drops into the second line of the card at the edge of the desk. The forty feet turn white. Then scissors: one strip leaves the page before it's pasted. Then back to the list that we've already seen. The heater's row comes forward, "Before Saturday 13 March" turns red, a thread runs to the heater line in the scribbled notes and finds no date there, and a flag with a 2 goes on it. Twenty small lists, and red specks on thirteen. The red words leave the table and come back in a box named "Still open", as a real answer has them: "Heater hire: who will book it, and by when?" A pencil goes down the list, from date to date, with the scribbled page beside it. Small print, with the words that we tested: "If nobody was named, or a date could mean two different days, do not guess: put it under "Still open" and ask." The date beside the heater, counted by hand: 13 of 20 short requests, none of 40 longer ones. Without that heading, "Write only the text" also lost the question about Friday, in 18 of 20. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: a gate falls shut. Scissors. A pencil that ticks, and stops once.
> source: L1

## numbers {lead: 0.3, tail: 0.5}
Eleven o'clock. Ines owns the place, and she wants last week's numbers before two. The short version, she writes. She reads it on the stairs.

Add up last week's rows, and you get fourteen thousand and thirty. [pause 0.2] That's wrong. One booking's in there twice, one was cancelled, and one hasn't been agreed yet. [[real]] What's left is seven thousand three hundred and seventy.

[[right]] Nineteen answers out of twenty had that right. And all we'd asked for was a short summary for the boss.

So what's the news? [pause 0.8]
> see: the sheet, last week's eleven rows, the sum at the bottom: 14,030. Three rows light up and fall out one by one, and the sum counts down to 7,370. A neat little summary slides in: run 13 of the short request, word for word, a heading and six lines. Hold on it for a second. It looks finished. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: three rows drop. A till.
> source: L1

## news {tail: 0.6}
The week before, it was ten thousand eight hundred.

[[third]] Bookings had dropped by almost a third. Every summary gave both weeks, but more than half never said how big the drop was. [pause 0.3] And that isn't even the news.

On Thursday, our web form broke, and the enquiries all but stopped. All twenty summaries say so. [pause 0.3] Four or five lines down. By then, Ines is off the stairs.
> see: last week's bar stands alone. The one for the week before rises beside it, and keeps rising. In the summary both numbers light up, 7,370 and 10,800, and beside them there's an empty space where the difference should be. Twenty summaries: twelve with that same empty space. Then a finger goes down the real one, line by line: the total, the fair, the cancelled wedding, the biggest bookings, and only then the enquiries, 26 after 59. Small, beside it, Ines walks out of the picture at the top of the stairs. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: music out on the second bar. Footsteps on wood that fade away.
> source: L1

## stairs {lead: 0.3, tail: 0.6}
It couldn't know. We hadn't told it who reads this, or where. So tell it. If your own tries came back bland, that may be why.

"Write last week's numbers for Ines, the owner. She reads it on the stairs, two minutes before we talk. Start with the one thing that changed, and why. Compare with the week before."

With that in our longer request, [[all]] every answer said how big the drop was. And most of them put the news first.

And if she has to decide something, add this. "Work out what she must decide and by when, and put that first." Of six lines that we tested, it did the most.
> see: Ines at the foot of the stairs again, with a new sheet. This time she stops on the third step, at the first line: a row of enquiries runs along nicely, drops to two on Thursday, and then to nothing. The first line of the card fills in. Beside the quoted words, small: part of our longer request, seven sentences. Thirteen answers opened with the enquiries (59 to 26), seven with the bookings. Then a message, small: the last line is added, and the deadline jumps from the middle to the top. Small print: tested on an update for a manager, in these words, and on a letter to a customer ("what he must choose"). In the letter, the deadline stood at the top in 0 of 20 before, and in at least 19 of 20 after. "The most": the best average of the six lines, over both jobs. Plate on the sheets: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: footsteps on wood. They stop.
> source: L1, L2

## short {lead: 0.3, tail: 0.6}
And Ines said "short". Everybody says "short". So we tried "no more than eight sentences". [pause 0.2] It obeyed. Eight sentences, and they'd grown so long that the text was nearly the same size as before.

So count in words, and say what has to stay. In another test, a project was about to go over its budget.

With many wishes and a short limit, three updates in four never said by how much. [pause 0.2] They were lovely short updates.
> see: eight sentences stretch like trains. A ruler that counts words, and the text snaps to it. Small print on the ruler: a letter to a customer, 154 words without a limit, 147 in eight sentences. "No more than 120 words" held in 14 letters of 15. Then a suitcase that won't close: one thing is taken out, the lid shuts, and what's left on the bed is the passport. On its label: "2,300 over". Small print: five or six lines at once, a limit of 130 words among them. Of 100 updates, 25 gave the sum, 15 more warned without it. Four in five ran over the 130, by seven words on average. The third line of the card fills in, with the words that we tested: "Whatever you leave out, keep two things: the date, and what this does to the money."
> sound: coupling wagons. A zip.
> source: L3, L2

## lease {lead: 0.3, tail: 0.5}
Ten past one. And Ines puts her head round the door.

@ines: Can we get out of the warehouse at the end of the year?

Nine pages. On page six, it says three months' notice. That's the end of September. Loads of time.

[pause 0.4] On page nine, there's a list of changes. One of them is one line long. [[six]] "For three months, {read|reed} six months."

So it's the end of June. And if you miss it, the lease runs for another year. [pause 0.2] Twenty-four thousand, in rent alone.
> see: nine pages in a fan. Page six comes forward: a calendar, September, plenty of green. Page nine comes out from behind, one thin line, and it pushes the date back to 30 June. The green turns to a small red strip. A counter: 24,297.
> sound: pages. A low note on "June".
> made-up data

## where {tail: 0.53000}
[[found]] Every answer found that line, and worked out the right date. [pause 0.3] But listen.

@ines: I'm sure it's three. Where does it say six?

[pause 0.5] It does tell you: in Schedule two. And which page is that on? Not one of the twenty gives you that number. So you have to ask.

"Give the clause and the page for every answer, and quote the words that decide it." [[nineteen]] Nineteen out of twenty.

The answer gets nearly twice as long, so keep that line for things that cost money. But now you turn the page round, and you put your finger on it.
> see: a table with a cup. Ines leans back. Your answer lies between you, full of clause numbers, "Schedule 2" near the top, and an empty space beside it where the page should be. Then the fourth line of the card fills in, threads run from the answer to the pages, page nine turns round on the table and a finger lands on the line. Beside the quoted words, small: part of our longer request. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: a cup on a saucer. A clock. Paper turning.
> source: L1

## scanner {lead: 0.3, tail: 0.6}
Then we had a nasty idea. What if page nine had never gone through the scanner? We cut it off, and asked again.

There's more than one Claude. Yours has its name here, next to the Send button. The smallest is called Haiku. Three times out of four, it gave us the wrong date, and no real warning.

[[saw]] The one that we'd used all day is called Sonnet. Every answer told us that a page was missing, and that it might change everything.

But look where it told us. [[top]] First line, in bold: the thirtieth of September. That's the wrong date. The missing page came a sentence or two later. [pause 0.3] Every time.

And that's the third place: the very first line. Stop there, and you've missed the most useful sentence in the whole answer.

[[ask]] You can turn it round. "First tell me if anything is missing from what I gave you." Twenty out of twenty, right at the top. [pause 0.3] [[clue]] It had a clue, though: the pages are numbered "of nine". Without one, it may well tell you that nothing's missing.
> see: nine pages go through a scanner, and the last one sticks to the glass. Eight come out. The empty window from the start comes back, and beside its Send button a small name lights up. Three windows in three sizes, each with its name, the largest waiting at the back. Small print: the free plan has Haiku and Sonnet (December 2026). The small one, Haiku, gives a date and shrugs, and a count beside it runs to 15 of 20. The middle one, Sonnet, builds its answer from those eight pages: the bold line first, big and calm, and the warning right under it, in the next line, while the eye has already stopped at the date. A small flag with a 3 goes on the bold line. Then the two blocks change places. On the clue: the next line of the same answer, "The pages are numbered 'of 9'". Then a second real answer, from another pile with a page missing: "Nothing is missing". Plate: "Real answer, recreated window. Claude Haiku and Sonnet, 23 December 2026. Shortened."
> sound: a scanner, nine passes. The ninth is empty.
> source: L4, L7, L8, L9

## yours {lead: 0.3, tail: 0.6}
Now, your own papers. Two checks. Under Settings, then Privacy, there's a switch called "Help Improve our AI models". If it's on, your chats may help to teach the next Claude.

If you don't want that, switch it off before you paste in anything real. And if it's your company's data, ask which tool you're allowed to use. If nobody's decided, get it decided first.
> see: a switch in a settings page (Settings, Privacy, "Help Improve our AI models"), turned over, both sides labelled. Small print: chats that a safety check has flagged may still be used. Then two doors: your own laptop, and the company's, with a sign that is still empty until a hand writes on it. Plate: "Recreated for teaching. Made-up data. Steps checked December 2026."
> made-up data
> source: L6

## card {lead: 0.4, tail: 0.8}
And here's the card. It's under this video. [[one]] Say who reads it, and what they have to decide. [[two]] Say what it may use and what stays out, and ask for only the text that you can send.

[[three]] Say how many words, and what must not get lost. [[four]] And ask where it says so, and what it isn't sure of. Line two is for things you send. Line four is for things you {read|reed} yourself.

You won't need all four. Ask the plain question first. Look at what comes back. Then add the line that's missing. [pause 0.25] The one about dates is on the back.
> see: the card comes to the middle of the desk, its four lines light up one by one, each with the picture it came from: the stairs, the gate, the suitcase, the finger on page nine. Beside line two a small envelope, beside line four an eye. Then the loop: ask, look, add one line. Then the card turns over, and on the back there's a fifth line, the one with the real date and time. The four lines read as in lecture 3.5, and under each one stands, small, the sentence that we tested for it. Small print: "Tested line by line, each on its own job. Never all four together."
> source: L1, L2, L3, L4, L5

## limits {lead: 0.3, tail: 0.6}
Now the small print. We wrote those files, so we knew where the traps were. Real files are longer, and uglier. Each of the two hundred answers took under a minute. We never timed the checking.

We tested mostly one version of Claude, on one day in December, and a program did the asking. In the window, yours may come out a bit different.

And there's something we never asked. Do we say yes to the fair? Do we leave the warehouse? What do we say to Asha? [pause 0.4] It'll give you an answer to every one of those. They're still yours.
> see: the desk shrinks to a small square in a very large grey office. Beside the chat window a second one opens, plain text on black: that's where the two hundred ran. Plate on both: "Recreated for teaching. Made-up data." Then three envelopes stay on the desk, and nobody picks them up. A hand turns them towards us.
> sound: music thins to one instrument.
> source: L1, L4, L5

## two {lead: 0.3, tail: 0.8}
Two o'clock. The same Monday, with the card beside you. The certificate went in before noon. The van has a way round Church Lane. The team knows who goes to the field, and nobody knows about Asha.

Ines read five lines on the stairs, and the first was the one she needed. And there's an envelope for the landlord, with a date on it. Just in case.

[pause 0.4] It read the papers. You read the answer: the first line, the middle, and what's underneath. And then you sent it. Keep it in that order.
> see: the clock runs back to 8:50, and then through the day again, quickly. The desk from the first shot, almost empty. Four stamps where the four piles were. On a small map, a van drives round the barrier. The clock says 14:00. One letter lies there with a red date. On the last lines, three small flags light up on it, from top to bottom: 3, 2, 1.
> sound: music comes back for the last time, warm.
> source: L1
> made-up data

## last {lead: 0.4, tail: 1.8}
So tomorrow, take one thing that you do every week. Say what day it is, and who's asking. Then just ask. Five words will do.

[pause 0.5] And then scroll down. All the way to the bottom.
> see: a new morning, 8:50. One envelope lands on the desk. The chat opens, an answer appears, and it scrolls, past the end of the list, past a thin line, and stops on white. Plate: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened."
> sound: one piece of paper landing. A scroll wheel, then nothing.
> source: L1

## receipt {dur: 13}
> see: the end card, the same till receipt in every film (kit/receipt.js). One bar at its foot stands for five of the two hundred answers, as wide as they were good. In colour: the forty meeting notes that carried the private line. Beside it a frame and a circle stay free for YouTube's next video and its subscribe button.
> sound: a small printer, a tear, then eight quiet seconds of music.
> source: L1
