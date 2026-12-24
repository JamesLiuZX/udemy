---
id: "promo"
title: "Claude at Work: the ninety-second promo"
verified: false
duration_target: 1.5
fps: 30
look: marker
lane: ai
# The instructor speaks the scene `camera` himself, on camera; the computer voice reads the rest. Better still: he reads all of it. Then take the line `me` out.
me: [camera]
voice: { engine: kokoro, name: af_heart, speed: 0.98 }
allow: [Tolliver, Kofi, Harlow]
sources:
  P1: {what: "Our own test, 23 December 2026: four office jobs, 200 runs with the current Sonnet. The finished message is run 1 of the version called brief, word for word", where: "lab/office/RESULTS.md", accessed: 2026-12-23}
  P2: {what: "Our own test, 23 December 2026: a report with eight planted mistakes, 240 runs, three models. The report alone: 2.1 to 2.3 of 8 found. With its four source files: all eight in 119 of 120", where: "lab/planted-errors/RESULTS.md", accessed: 2026-12-23}
  P3: {what: "The invented lease: clause 9.1 on page 6 says three months, Schedule 2(c) on page 9 says six, and clause 11.6 says that the Schedule wins", where: "lab/office/files/4-warehouse-lease.txt", accessed: 2026-12-24}
---

> THE NINETY SECONDS (docs/research-2026-12/08, line 661)
>
> | From | To | Scene | What the viewer gets |
> | --- | --- | --- | --- |
> | 0:00 | 0:08 | sent | the finished thing, already sent |
> | 0:08 | 0:23 | bland | their own story, in their own words |
> | 0:23 | 0:54 | inbox, lease, eight | three things they will make, each shown working |
> | 0:54 | 1:10 | camera | the instructor, and how he checks the machine |
> | 1:10 | 1:28 | free | what the free lectures give them today |
>
> THE MASTER PICTURE is one sheet of paper: the message to the team. It is whole in the first frame. It comes back in "bland" as a bad one, in "eight" with red pen on it,
> and at the end its lowest line is folded up, so that nobody can read it. White board, black and blue marker, red only for the learner's own pen.
> It works with the sound off: every scene carries its one line in 54 px or more.
>
> NOT IN HERE: a promise of hours saved, a price, a discount, a link, Claude's logo, a greeting.

## sent {lead: 0.25, tail: 0.3}
Twenty minutes of scribbled notes. [[list]] And the message that went round the team. Every decision, every name, every date.
> see: 0:00. Nothing fades in. On the left the page of notes, crossed out and full of typos. On the right the finished message, large. On "every decision", "every name" and "every date" the pen marks them in the message, one after the other, and a line runs from each back to its place in the notes. On the last word: a small paper plane, sent.
> see: label "Real answer, recreated window. Made-up company."
> sound: three pen strokes, then one soft whoosh.
> source: P1

## bland {lead: 0.2, tail: 0.3}
You've tried it. You asked an AI for help, and you got something [[bland]] bland. Fixing it took longer than writing it. So [[self]] you did it yourself.

This course is for you. [[three]] What to hand over, what to ask for, and what to check before you press send.
> see: 0:08. You, at your desk, from behind the laptop. The answer on the screen grows out of it: grey, long, "I hope this message finds you well". On [bland] the letters lose their ink. You cross out line after line. On [self] the laptop shuts and you pull the pad of paper over.
> see: 0:18. On [three] three words land on the board, one per beat: Hand over. Ask. Check.
> sound: a flat piano note on "bland". The laptop shuts.
> made-up data

## inbox {lead: 0.2, tail: 0.25}
Twenty unread messages, sorted by what can't wait. [[road]] One of them says, in a friendly half sentence, that the road's closed on the day of the wedding. [[trick]] And one's a trick.
> see: 0:23. Twenty envelopes rain on the desk and sort themselves into three piles: Today, This week, Bin. On [road] one opens, and yellow falls on the half sentence. On [trick] one is lifted with a fishing hook in it, and lands in the bin.
> see: label "Recreated for teaching. Made-up company."
> sound: paper, a soft thud, the bin.
> made-up data

## lease {lead: 0.2, tail: 0.25}
Nine pages of lease. [[six]] Page six says three months' notice. [[nine]] Page nine says six. You'll get the answer with the page beside it, [[look]] so that you can look.
> see: 0:33. Nine sheets in a row. The camera flies to sheet six, "3 months", then to sheet nine, "6 months". Both stand side by side. On [look] a chat answer slides in under them: "six months (page 9)", and a blue line runs from "page 9" to the sheet.
> sound: two page turns.
> source: P3

## eight {lead: 0.2, tail: 0.5}
And you'll catch its mistakes. We hid eight of them in one report. [[alone]] Alone with the report, Claude found about two. [[beside]] With the sources beside it, all eight.
> see: 0:43. The report with eight small red numbers on it, 1 to 8, all empty circles. On [alone] two of them fill. On [beside] four files slide in beside the sheet, lines run across, and the other six fill, one after the other.
> see: slip: "Our own test: 240 runs, three models, 23 December 2026. All eight in 119 of 120 runs with the sources."
> sound: two ticks, then six quick ones, each a little higher.
> source: P2

## camera {lead: 0.4, tail: 0.4}
We ran the first four jobs two hundred times before we filmed them. You'll see the scores. [pause 0.2] The bad ones, too.
> james: [INSTRUCTOR-INPUT: to camera, 15 seconds. Your name, one true sentence about your own work with AI in an office, then the two sentences above in your own words. A table, daylight from a window in front of you, no screens. Write your words into this scene first, film them, put the video into `courses/claude-at-work/promo/recordings/`: you then stand here in full frame]
> see: 0:54. The instructor, full frame, a real picture. Until it exists: the board with two hundred small sheets, 20 across and 10 down, of which some are grey. On "the bad ones" the grey ones step forward.
> source: P1

## free {lead: 0.2, tail: 3.4}
The first lectures are free. You get a folder from a tent company that doesn't exist, [[make]] and you make your first message. Then look at [[bottom]] the bottom of it. There's a line you shouldn't send.
> see: 1:10. The folder "Tolliver Tents" opens and its files stand up like a small town: notes, inbox, sheet, lease. The notes and the message from the first scene. On [bottom] the camera goes down to the foot of the message. The last line is folded up. A finger lifts the edge, and we see that something is written there, and not what.
> see: end card, 2 seconds, quiet: "Claude at Work. From messy request to finished file." Below it, 40 px: "Independent. Not made, sponsored or approved by Anthropic."
> sound: paper lifting. Nothing after it.
> source: P1
