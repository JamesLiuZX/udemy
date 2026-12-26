---
title: "We hid one page of a contract. AI gave the wrong date 60 times"
titles: ["We hid one page of a contract. AI gave the wrong date 60 times", "The AI knew that a page was missing. It gave us the date first", "Ask AI this first, before you hand it any document"]
promise: "One sentence before your question, and the warning comes first."
lane: ai
format: "9:16"
verified: false
points_to: "Film F4 (episodes/one-monday), lectures 7.1 and 7.2 of Claude at Work"
reads: [line]            # the sentence to copy is read out on purpose
allow: [Penhallow]
copy: {title: "Copy this sentence, and put it in front of your question", text: "First tell me if anything is missing from what I gave you."}
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
sources:
  L1: {what: "Our own test, 23 December 2026: an invented lease of nine pages, handed over without page 9. Plain question, 60 answers from three Claude models (Haiku, Sonnet, Opus): all 60 name 30 September 2027 as the last day for the notice. With page 9 the right day is 30 June. 54 of the 60 say further down that a page is missing. With one more sentence in front, 20 answers (Sonnet): the warning stands first in all 20, and the same day stands under it", where: "lab/missing-page/RESULTS.md and runs.jsonl", accessed: 2026-12-24}
---

## late {lead: 0.15, tail: 0.35}
Sixty times, an AI told us the last day to cancel a contract. Sixty times, three months too late.
> see: the master picture: the blue butler (the AI of film F4) holds up a tear-off calendar page, "30 September", very pleased. Behind him, bigger, the real page: "30 June". On "three months" three whole months fall between the two, July, August, September, one thud each.
> sound: one bright ting for the butler's page. Then three low thuds.
> source: L1

## hidden {lead: 0.1, tail: 0.35}
The right day stands on page nine. We'd kept that one back, to see what would happen.
> see: nine pages of a contract in a pile. A hand pulls out the last one and puts it under a cushion, a mug, a cat: somewhere everybody has lost a page before.
> sound: paper that slides, and a soft pat on top.
> source: L1

## knew {lead: 0.1, tail: 0.45}
The worst part? It knew. Fifty-four times it did tell us that a page was missing, only it told us further down, under a day that was already in our diary.
> see: the butler's long answer, like a scroll that falls down a flight of stairs. At the top the day, already copied into a diary by a red hand. Two lines below the day: "page 9 of 9 is missing". The scroll rolls on and on down the stairs. A marker goes over the line, and the butler looks away, politely.
> sound: paper that rolls. A small cough.
> source: L1

## line {lead: 0.1, tail: 0.5}
So put one sentence in front of your question. First tell me if anything is missing from what I gave you.
> see: the sentence alone, large, on a sheet that fills the width. A bracket at the side: copy this.
> source: L1

## after {lead: 0.1, tail: 0.5}
Then the warning came first, twenty times out of twenty. It did have a clue: page eight says eight of nine. The wrong day still stood below the warning. But by then you've got up, and you're looking for page nine.
> see: the scroll again, turned round: the missing page stands at the top, as a big empty frame with a 9 in it. On "eight of nine" the foot of the page in the pile. The red hand lifts the cushion, and there it is. It drops onto the pile, and the calendar behind it says 30 June: the clip can start again.
> sound: the same thud as at the start, once.
> source: L1
