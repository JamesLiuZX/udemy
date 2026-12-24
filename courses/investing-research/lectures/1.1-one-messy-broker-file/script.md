---
id: "1.1"
title: "This total is right. Don't sign it yet"
verified: false
duration_target: 5
fps: 30
look: marker
lane: money
checked: 2026-12-24
# The voice below is a stand-in for drafts. A money lecture is read by the instructor himself: docs/research-2026-12/15-policy-and-compliance.md, 4.2.
voice: { engine: kokoro, name: af_heart, speed: 0.96 }
allow: []
downloads: ["1-broker-export.csv", "1-ask-plain.txt", "1-ask-four-lines.txt", "1-app-list.txt"]
sources:
  T1: {what: "Our own test, 23 December 2026: this list with five other names in it, 120 runs, three sizes of Claude (Haiku, Sonnet, Opus), 20 runs each with a plain question and 20 with four extra lines. Total right in 120 of 120. The missing number C-40816 was mentioned in 5 of 60 with the plain question (all five from the middle size) and in 44 of 60 with the four lines (4 small, 20 middle, 20 large). No answer told the reader to buy, sell or hold. Run in Claude Code, not in the app. The question also asked for two more sums. Before the recording the test is run again on the file as it ships (course.yaml, tests_to_run T1), and the numbers here are changed if it says something else", where: "lab/portfolio-check/RESULTS.md and marks.json", accessed: 2026-12-24}
  T2: {what: "Our own sums on the same list. The Value column added up as it stands is 174,523.50; the right total is 126,066.21; so it is 48,457.29 too much. The double row is 10,140.00. Harrow Lane is 38,480 pence, 384.80 pounds, 661.86 Singapore dollars; read as pounds it would be 66,185.60, a difference of 65,523.74. Exchange rates: 1 USD 1.30, 1 GBP 1.72, 1 HKD 0.167 (made up, round)", where: "lab/portfolio-check/export.csv and truth.py; practice.md, answer sheet 1", accessed: 2026-12-24}
  T3: {what: "Claude's price page: the Free plan costs nothing, with limits every five hours and every week", where: "https://claude.com/pricing", accessed: 2026-12-24}
---

> THE MASTER PICTURE. One white board with three places. They never move.
> 1. THE SHEET, left, x 100 to 1200, from y 90. The broker's file as one sheet of paper: a header and eleven rows, 62 px each. It shows four of the eight columns, so that it can be read on a phone: Ref, Name, Value with its currency, Priced on (18 Dec, 30 Jun). Blue ink, about 38 px, because blue is the official record. The row we talk about grows to 54 px and shrinks back. What gets marked on the sheet stays there to the end. The jump from C-40815 to C-40817 is there from the first frame, because the voice says so. Nothing on the board gives it away before the scene "gap".
> 2. THE FORM, top right, x 1260 to 1840, y 90 to 400. Black ink: "What are your investments worth?", one box, and one line with "Signed" under it.
> 3. THE DESK, below the form, x 1260 to 1840, y 440 to 900. One thing lies there at a time: the chat, the squares, the slip with four lines, the phone, the task card.
> THE RED PEN, in a drawn hand, is the learner. Whatever is red, the learner did. Black is what the AI wrote. Yellow is the one line that matters now. It wants to sign from the first second, and it can't until the scene "count". That is the story of the lecture.
> ALWAYS THERE: bottom right, 29 px: "Education only. Made-up portfolio. Facts checked December 2026." Bottom left: the source of the scene. The names on the sheet are the made-up ones of practice.md, file 1. No mouse pointer. No logos.

## form {lead: 0.4, tail: 0.9}
There's one line left on the bank's form. What are your investments worth? And under it, [[sign]] a space for your name.

So you've asked Claude. [[right]] It says a hundred and twenty-six thousand and sixty-six. And that's right, to the dollar.

Don't sign it yet. [[hole]] There's a hole in the list behind that number, and it's on your screen now. We asked sixty times. Fifty-five answers never said a word about it.
> see: first frame: the board as described. The sheet is full, the form is empty, the desk is bare. On "worth" the empty box gets a yellow edge. On [sign] the hand with the red pen comes in from the right and stops over the line for the name.
> see: on [right] the number 126,066 lands in the box, black, 96 px, still. A small tick beside it. The pen is uncapped and goes down to the line.
> see: on "Don't" the pen stops a hair above the paper, and lifts. On [hole] the form and the desk go pale, and the whole sheet comes forward by a few pixels. Nothing points at anything, and nothing is ringed. On "fifty-five" a small label under the sheet: "55 of 60 answers: not a word".
> see: while the stand-in voice is used, "Computer voice" stands beside the source for the first ten seconds.
> sound: a kitchen, a clock. A pen cap. On "Don't" the clock stops for one beat.
> source: T1, T2

## promise {lead: 0.2, tail: 0.7}
Five minutes from now you'll have that number yourself. You'll have found the hole. And you'll know what has to be true before your name goes under it.

This is education, not advice. The portfolio you will see is made up. I will not tell you what to buy, and your chatbot should not either.
> see: the number drops off the form, and the box is empty again. We start from nothing. Three small red boxes to tick appear on the desk, one with each sentence: "the number", "the hole", "my name". They wait there, and are ticked in the scenes "three", "gap" and "count".
> see: on "education" the slip at the bottom right, which has been there all along, grows to 44 px for as long as this passage lasts, and shrinks back.
> james: this is the ready line from file 15, section 4.3, word for word. Read it as it stands, slowly, even if it sounds stiff beside the rest. Your line about what you own yourself (file 15, 4.8) stands on screen here, in the words you have approved, and you say it aloud in lecture 1.2.
> made-up data

## column {lead: 0.3, tail: 0.9}
The file's in your downloads, and it's called "one, broker export". We made it up, for somebody who lives in Singapore. Yours will be in your own money. The steps are the same.

Do what anybody would do first. Add up the value column. [[wrong]] A hundred and seventy-four thousand. That's nearly fifty thousand too much, and nothing on the page looks wrong.
> see: on "downloads" a folder opens on the desk, and one file in it turns yellow: 1-broker-export.csv. On "your own money" the words "Singapore dollars" on the form are crossed out and written in again as "your money", and back.
> see: on "Add up" the tip of the red pen runs down the Value column without touching it, first row to last, and a red number in the box counts up with it. On [wrong] it stops at 174,523.50. On "fifty thousand" the pen strikes it out and writes under it, small: 48,457 too much. The sheet itself stays clean.
> sound: ticks that get faster, like a till. On [wrong], one low note.
> source: T2

## paste {lead: 0.3, tail: 0.8}
So let the machine have a go. Copy everything, and paste it into Claude. The free plan will do. Don't tidy it up first.

Then ask what you'd ask anybody. [[ask]] "What is it all worth in Singapore dollars? Keep it short." The question's in the folder too, with three exchange rates, so that nobody has to guess them.
> see: on "Copy everything" a red frame runs round the whole sheet. On "paste" a pale copy of the sheet flies to the right, shrinks, and drops into the message box of an empty chat window on the desk, as one grey block: "11 rows". The sheet stays where it is.
> see: on [ask] the two sentences type themselves above the block, 44 px. On "three exchange rates" three short lines appear under them: 1 USD = 1.30, 1 GBP = 1.72, 1 HKD = 0.167, and beside them "made up, round". On "guess them" the send button goes down. Slip: "Recreated for teaching. Made-up data. Steps checked December 2026."
> sound: paper, soft typing, one key.
> source: T2, T3

## three {lead: 0.3, tail: 0.9}
[[total]] There's your number. And under it are three remarks, which are the better half of the answer.

One. This row's in the file twice: the same fund, the same amount, the same reference number. [[double]] So Claude counted it once. That's ten thousand dollars you never had.

Two. A mining share, for 38,480. [[pence]] But look at the currency: there's a small p. That's pence, so it's three hundred and eighty-five pounds. One little letter, sixty-five thousand dollars.

Three. This price is from June, and all the others are from December. [[june]] It can't put that right for you. But now you know which one to look up.
> see: on [total] the answer writes itself in the chat, black: "Your holdings are worth about S$126,066." A thread carries the number up into the box on the form. The first of the three small boxes, "the number", gets its red tick. Under the number three lines stand folded, two words each: "Duplicate row", "Pence", "Last priced". Slip: "Real answer, recreated window. Claude Sonnet, 23 December 2026. Shortened." It is one answer (plain question, middle size, run 0), and the four sentences shown here are its own words.
> see: the first remark unfolds in the chat: "Asia Income Fund (C-40817) appears twice with the same reference, so I counted it once." A black thread runs from it to the sheet. Both rows with C-40817 turn yellow, one near the middle, one at the very bottom. On [double] the pen strikes out the bottom one. On "ten thousand" a small red 10,140 stands beside the struck-out row.
> see: the second remark unfolds: "Harrow Lane is priced in GBp, so its 38,480 is £384.80 (about S$662), not £38,480." A second thread. The row grows to 54 px. On [pence] everything in it fades except GBp, and the small p gets a red ring. On "pounds" the pen writes £384.80 beside it. On "sixty-five thousand" two bars stand on the desk for one second, in Singapore dollars: 66,186 as tall as the desk, and 662, so low that it is only a line.
> see: the third remark unfolds: "Property Income Trust was last priced on 30 June (S$3,920), so check its current value." A third thread. Down the last column, ten dates say 18 Dec. On [june] the one that says 30 Jun turns yellow, and the pen puts a question mark beside it. The three red marks stay on the sheet from now on.
> sound: a pen stroke. A pen going round. A calendar page.
> source: T1, T2

## find {lead: 0.4, tail: 0.4}
So every sum is right. Your hand's already on its way to the pen. [[look]] But is it the whole list?

One thing on this page is odd, and no sum will ever show it to you. Have a look. I'll wait.

[pause 6] It isn't in the money.

[pause 3]
> see: the chat folds away, and the form goes pale with the number still in its box. Only the sheet is left, large and evenly lit, with its three red marks. On "pen" the pen shoots in from the right, and stops at [look].
> see: on "I'll wait" a thin red line at the foot of the board begins to shrink from both ends, and it takes nine seconds to vanish. Nothing else moves. On "in the money" the Value column goes pale, and that is the only hint.
> sound: the kitchen clock, nine ticks, nothing else.
> made-up data

## gap {lead: 0.3, tail: 1.4}
Put your finger on the left edge, and read the numbers down with me. Eight one three. Eight one four. Eight one five. [[gap]] Eight one seven.

[pause 1.2] There's no eight one six. [[slot]] If a row fell out there, your total's wrong, and every sum in it is still right. You'd have signed that.
> see: a drawn finger on the left edge of the sheet, on the reference numbers. The names beside them go pale. With each number spoken, its last three digits grow and turn yellow: 813, 814, 815.
> see: on [gap] the finger moves on to 817 and stops. A quarter of a second later the sheet opens between 815 and 817: everything below slides down by one row, and an empty slot with a dashed edge stands there, as wide as the sheet. The second small box, "the hole", gets its tick. Then nothing moves until the voice comes back.
> see: on [slot] the pen writes C-40816 and a question mark into the slot. On "your total's wrong" the number on the form gets a red question mark too. On "every sum" small black ticks run down the right edge of the sheet, one a row. The slot gets none.
> sound: the clock stops on [gap].
> source: T2

## sixty {lead: 0.3, tail: 0.9}
The mistake's ours, by the way. We skipped a number when we made the list, and saw it too late. Then we went back through sixty answers to the plain question. [[five]] Five had seen it. The other fifty-five gave a perfect total, and left it there.

So we put four lines in front of the question. They're in your folder. The first one begins: [[line]] "Read every row first and tell me what looks odd." Not one of the four mentions a missing row. [[fortyfour]] And still, forty-four answers out of sixty pointed at the hole.

Ask for a number, and you get a number. [[look]] Ask it to look, and it looks.
> see: on "skipped a number" a second hand, black, counts on its fingers and leaves one out. On "sixty answers" sixty hollow squares stand on the desk, 20 across and 3 down, one row for each size of Claude. On [five] five of them, all in the middle row, get a black dot. Label: "plain question: 5 of 60 saw it". One of the five opens for two seconds and shows its line, word for word: "Possible missing row: the references skip C-40816. Ask your broker whether a holding was left out."
> see: on "four lines" a slip of paper lands above the squares, with four numbered lines, small and grey: 1 Read every row. 2 One line per holding. 3 Add it up twice. 4 Say what you could not see. On [line] the first one turns yellow and grows to 54 px, in the words that are spoken. On "missing row" the finger runs down the four lines and finds nothing.
> see: on [fortyfour] sixty more squares roll in under the first sixty and take their dots: four in the first row, twenty in the second, twenty in the third. Label: "with the four lines: 44 of 60". The five dots still stand above them, for comparison. On [look] a small eye opens on the slip, beside line 1.
> see: slip at the bottom left, for the whole scene: "Our own test, 23 December 2026. One page, rates given, in Claude Code, not in the app. Two more sums were asked for, the four lines stood last, and five names were others."
> source: T1

## count {lead: 0.3, tail: 1.2}
Mostly. Sixteen of those sixty still missed it. And no answer can tell you what was in that row, because it isn't there. So the last check is yours.

[[count]] Count. Without the double, this list has ten lines. Now open your broker's app, and count there.

[[eleven]] Eleven? Then you've found what no sum could have shown you, and all it took was counting to eleven. [[ten]] Ten? Then look up that June price. If it still holds, sign.

Behind our gap there was nothing. We just can't count. Behind yours, it might be the fund you'd forgotten about. And if your broker doesn't number its rows, the count is all you have.
> see: on "sixteen" the sixteen empty squares in the first row of the lower block turn yellow. On "it isn't there" the light goes to the empty slot on the sheet. On "yours" the desk is cleared, and the red pen is back.
> see: on [count] the pen numbers the rows in the left margin, 1 to 10, and jumps over the struck-out double. On "app" a phone is drawn on the desk: a list of short blue lines without names, and above it a figure that counts them. Slip: "Made-up account. Recreated for teaching. Not a result, not advice."
> see: on [eleven] the phone counts 11. The eleventh line turns yellow, leaves the phone, flies across the board and lands in the empty slot, where it fits exactly. Hold. On [ten] it flies back out, and the phone counts 10. On "June" the question mark beside 30 Jun turns into a tick. On "sign" the pen comes down on the line, at last, and signs: a scrawl that nobody could read. The question mark on the number goes, and the third small box, "my name", gets its tick.
> see: on "we just can't count" the black hand from before counts its fingers once more, and gives up. On "forgotten" a dusty envelope looks out of the slot. On "all you have" the blue reference numbers fade from the sheet, and the red 1 to 10 in the margin stay.
> sound: ten light ticks. One soft click when the line lands in the slot. The pen on paper. The clock starts again.
> source: T1, T2

## page {lead: 0.3, tail: 0.9}
Now write two things down. [[box1]] What I own: 126,066, ten lines. [[box5]] And what the AI left out: number {816|eight one six}. That's two boxes on a page with five. The other three are the rest of this course.
> see: the form slides up and out, signed. In its place, and over the desk, stands one page, x 1260 to 1840, y 90 to 900, with five boxes, one under the other, each with its name in black: What I own. What it costs. What overlaps. What I said I'd do. What the AI got wrong. This page is the picture of the whole course: from here on, every section fills a box.
> see: on [box1] the pen writes in the first box: 126,066 / 10 lines / 18 Dec 2026, and smaller: one price from June. On [box5] it writes in the last one: not a word about C-40816. On "other three" the three boxes in between fill with grey pencil lines for a second, and are empty again.
> source: T2

## turn {lead: 0.3, tail: 3.0}
Your turn, with our file, please, and not your own yet. Ask the plain question first. Does yours mention the hole? Then start a new chat, put the four lines in front, and see what changes.

The harder one: take out a row yourself, and ask again. [[mid]] Number {818|eight one eight} leaves a gap behind. [[last]] Number {821|eight two one} doesn't. The numbers just end sooner. So what would have told you?
> see: a card is pinned over the three empty boxes, 44 px. "1. The plain question. Does it mention the hole? 2. New chat, four lines first. What changed? Harder: take out 818. Then 821 instead." Small, under it: "Your own file comes in section 2, after four settings."
> see: on [mid] the row with 818 lifts off the sheet, and its place stays open, dashed, like the one above it. On [last] it drops back, the row with 821 lifts off, and the sheet closes up: no slot, no mark, nothing to see. On "told you" the red 1 to 10 in the margin blink once. The card stays for three seconds of quiet.
> source: T2

## bridge {lead: 0.3, tail: 1.3}
First, a quick hello. And then there's a number in your broker's app that's right, and still fools you.
> see: the card comes off. The sheet folds once, folds again, and slides into the first box on the page. The page moves to the middle of the empty board, big, alone. In the third box, What overlaps, something is written in pencil: 12%, and a question mark. It grows a little, and the light goes down on it.
> made-up data
