---
id: trailer
title: "We Run the Test. You Get the Receipt."
titles:
  - "We Run the Test. You Get the Receipt."
promise: "One minute, five tests: a coin that made 44 percent, an interview worth 90 points or 36, a list of owners without your name, two websites that disagree, and five words that beat seventy-eight."
verified: false
duration_target: 1
lane: money
fps: 30
look: five films
voice: { engine: kokoro, name: af_heart, speed: 1.0, para: 0.36 }
sources:
  F1: {what: "Film one: fifty simulated accounts, each tossing a fair coin every trading day. The best of the fifty made 44.4 percent in its first year", where: "episodes/fifty-coins/script.md, lab/coin-flips"}
  F2: {what: "Film two: Apple's register of shareholders, 21,458 names for fourteen and a half billion shares. Shares in an app usually stand there under one company's name", where: "episodes/apple-register/script.md"}
  F3: {what: "Film three: the same person's answers, marked 360 times by three Claude models with our own marking sheet. In order 90 of 100, polished by AI 36", where: "episodes/ai-interview/script.md, lab/interview/RESULTS.md"}
  F4: {what: "Film four: the inbox job. The request with 78 words found 8.3 of 9 things, the one with five words all nine, 20 runs each", where: "episodes/one-monday/script.md, lab/office/RESULTS.md"}
  F5: {what: "Film five: two sentences from two websites, both read on 23 December 2026", where: "episodes/two-doors/script.md"}
---

## coin {lead: 0.7, tail: 0.5}
This coin made forty-four percent last year.

[[fall]] [pause 0.7] It's a coin.
> see: the opening of film one, untouched: the coin on its edge, the line that climbs behind it, and the fall.
> source: F1

## interview {lead: 0.1, tail: 0.45}
This job interview got ninety points. [pause 0.2] And this one got thirty-six. Same person, same job.

One of the two was polished by AI. [pause 0.45] It isn't the ninety.
> see: the empty room from film three, the transcript that pours out, the two scores. On the last words the polished sheet, and its 36.
> source: F3

## owner {lead: 0.1, tail: 0.45}
You own Apple shares, in an app? Apple keeps a list of its owners. [pause 0.35] Your name's almost certainly not on it.
> see: the ledger from film two opens, the names pour in as lines, a card slides along the edge and finds no place.
> source: F2

## trade {lead: 0.1, tail: 0.45}
Can an AI trade in your account without asking you? One website says never. The other one says yes. [pause 0.4] And they're both true.
> see: the two sheets from film five, their lines sliding above the two doors.
> source: F5

## words {lead: 0.1, tail: 0.5}
This request has seventy-eight words. This one has five. [pause 0.4] The five did better.
> see: film four: the long request fills the window, then the five words stand alone in it, and three envelopes rise out of the pile.
> source: F4

## receipt {lead: 0.2, tail: 0.4}
We don't ask an AI once and believe it. We ask it twenty times, mark the answers blind, and count.

And then you get the receipt. What we asked. What came back. [pause 0.2] And what we got wrong.
> see: the tests as pictures from the films: twenty sheets, tickets, squares that fill. Then the five receipts, each in the look of its film, printed one after the other, faster and faster. The last one stays: the line "Were we right?"
> source: F1, F3, F4

## start {lead: 0.2, tail: 1.6}
It's about your work, and your money. So pick the one that worries you. [pause 0.3] Start there.
> see: five doors, one from each film, side by side: coin, green light, ledger, two doors, envelopes. On the last word four of them step back.
