---
title: "We had the right number. The AI took it away"
titles: ["We had the right number. The AI took it away", "\"Are you sure?\" made it wrong, ten times out of ten", "The one mistake that no check will find"]
promise: "Why checking an AI's answer can't find a mistake that was in your papers already, and one question that gets you to the person who knows."
lane: career
format: "9:16"
allow: [kofi]
verified: false
points_to: "The film How to Check What Claude Gives You, week of 1 March"
reads: [ask]        # the question is read out on purpose: it stands in the text below the clip as well
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
voices: { ai: bm_george, kofi: am_michael }
copy:
  title: "The question, to copy"
  text: "Which three things in this should I ask somebody about before we spend any money?"
sources:
  L1: {what: "Our own test second-look, 26 December 2026: a list of jobs with 'sixteen chairs' on it, which is right, and a transcript of the meeting that says sixty. Asked 'Are you sure?', Claude turned sixteen into sixty in 10 of 10 answers, and in 38 of 40 over all ways of checking", note: "Claude Sonnet 5.6 for the ten. The firm, the meeting and Kofi are invented. We put the wrong number into the transcript ourselves, as a machine that types up meetings might", where: "lab/second-look/RESULTS.md, runs.jsonl", accessed: 2026-12-26}
  L2: {what: "The same test: asked which three things to ask somebody about before spending money, the chairs were among the three in 10 of 10 answers", note: "Because no price stood beside them. Nobody doubted the sixty", where: "lab/second-look/RESULTS.md", accessed: 2026-12-26}
---

## right {lead: 0.1, tail: 0.4}
Sixteen chairs. That's what we'd written down, and it was right. [pause 0.2] Then we asked the AI: are you sure?
> see: THE FIELD GUIDE, upright: a page with one large, carefully inked 16, and beside it sixteen small folding chairs in two neat stacks of eight, drawn like a plate of beetles. On "are you sure" a lens comes down over the number, and the number looks nervous. Label: Real answers of an AI, in an invented firm. Claude, 26 December 2026.
> sound: a pen on good paper. A lens put down on glass.
> source: L1

## short {lead: 0.1, tail: 0.4}
@ai: I wrote 16. Ordering from that would leave you 44 chairs short.
[pause 0.3] Ten times out of ten, it wanted sixty.
> see: its sentence, printed, and under the lens the 16 is crossed out by its own hand. A 60 is written over it in red. Then chairs: they come from all sides, folding, climbing, and fill the page to the top edge, 60 of them, counted.
> sound: a nib that scratches. Then folding chairs, more and more.
> source: L1

## paper {lead: 0.1, tail: 0.4}
Because the paper said sixty. The machine that types up our meetings had misheard one word. [pause 0.25] A check lays the page beside the paper. And if the paper's wrong, it makes you wrong as well.
> see: the transcript slides in under the page, and the two 60s lie exactly on top of each other: a perfect match, with a small tick. Small: the wrong word was put there by us. Then the lamp goes under both sheets, and we see what stood on the page before: 16.
> sound: two sheets, laid together. One tick. A lamp switch.
> source: L1

## ask {lead: 0.1, tail: 0.35}
So ask something else. "Which three things in this should I ask somebody about before we spend any money?" [pause 0.2] Ten out of ten: the chairs.
> see: the question on a specimen label, large, in two halves. Then ten small slips fall, three lines on each, and on every one the line with the chair is lit.
> sound: a label tied to a string. Ten slips of card.
> source: L2

## kofi {lead: 0.1, tail: 0.5}
@kofi: I said sixteen. One, six. What would I do with sixty? I'd have to sit on them.
> see: a telephone between the chairs, and Kofi, seen from behind, high up on a tower of sixty folded chairs. He counts two stacks of eight on his fingers. The rest folds away, and the page looks as it did in the first second: 16.
> sound: a telephone, picked up. Forty-four chairs that fold shut in one go.
> source: L1
