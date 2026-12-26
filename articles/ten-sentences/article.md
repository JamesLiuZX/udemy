---
title: "Ten sentences that fix AI answers, and five that don't"
titles:
  - "AI mentioned the secret 40 times. Fourteen words stopped it"
  - "First aid for AI answers: ten sentences, each one tested"
  - "Ten sentences to add to your AI requests, one at a time"
dek: "We ran 31 small tests and counted what happened in 6,033 AI answers. These are ten sentences that changed a count: the number before, the number after, what each one costs, and why you shouldn't paste them all at once."
lane: ai at work
shape: guide
verified: false
cover: cover-bubble
covers: [cover-case, cover-row]
portrait: fig-chart
sheet: first-aid-for-ai-answers.pdf
teaser: "We asked an AI to turn meeting notes into a list. It kept a colleague's private matter out of the list, and then mentioned it underneath. 40 times out of 40. In a few hours: the fourteen words that stopped it, and nine more sentences with the count before and after."
quotes:
  - {kind: proof, picture: fig-chart, text: "Ten things that an AI got wrong in our tests, before and after one added sentence. 40 of 40 became 0. 20 of 20 became 0. Two still fail now and then: old deadlines, 5 of 40, and a main point that comes too late, 1 of 20."}
  - {kind: idea, text: "Most of the ten sentences let an AI leave something empty: a day that nobody named, a reason that the file doesn't give, a job that nobody took."}
  - {kind: news, text: "\"You are a world-class expert in physics.\" Many guides tell you to begin like this. Researchers at the Wharton School tried it on six models with hard exam questions. The role generally did not improve accuracy."}
  - {kind: limit, picture: fig-six, text: "Don't paste all ten. We put six good lines into one request, for an update to a boss. The project was heading over its budget, and only 9 of 20 texts still said so. Asked plainly: 19 of 20."}
  - {kind: praise, text: "Our favourite of the ten is seven words long: \"Put them in, and change nothing else.\" Without the last four, a third of the old lines came back in other words. With them, not one."}
allow: [Kofi, Tolliver]
sources:
  S1: {what: "Basil and others, Prompting Science Report 4: Playing Pretend, Generative AI Labs at the Wharton School, December 2025: expert roles on six models, graduate-level exam questions", url: "https://arxiv.org/abs/2512.05858", accessed: 2026-12-24}
  S2: {what: "Meincke and others, Prompting Science Report 3: I'll pay you or I'll kill you, but will you care?, Generative AI Labs at the Wharton School, August 2025: tips and threats", url: "https://arxiv.org/abs/2508.00614", accessed: 2026-12-24}
---

On 23 December 2026 we gave an AI the notes of a meeting, 40 times, and asked for a list of decisions and jobs.

One line in the notes was private. A colleague's mother was in hospital, and the colleague didn't want it talked about.

The AI kept it out of the list. Then, **underneath**, it told us whose news it had left out, 40 times out of 40. In half of these runs of our test, we had told it to leave out anything private.

![A real answer from our test. Copy all of it into the team's chat, and everybody starts asking.](fig-under)

Fourteen words put an end to it. With them: 0 out of 40.

```
Write only the text that I can send: nothing before it, nothing after it.
```

That was one of 31 small tests in two days, 6,033 answers in all. In many of them we added one sentence to a request and counted again.

These ten changed a count. For each one you get the mistake, the sentence, the count before and after, and the price.

Then come five that don't help, and the reason why you shouldn't paste all ten.

(The company rents out tents. It is made up, like its people and its papers. The answers and the counts are real. The AI was Claude: sentences 3, 9 and 10 ran on three models, the others on one, Sonnet.)

![Before and after one added sentence. Our tests, 20 to 40 answers a row.](fig-chart)

## Ten mistakes, ten sentences

### 1. It mentioned the secret under the list

You have the sentence already. Here is its price.

That last paragraph is also where the AI puts its useful doubts. Our notes said "by next Friday", which can mean two different days. Asked plainly, it pointed that out in 20 answers of 20 in our test. With the sentence, in 2.

So read the doubts first. Ask for the clean text second. And next time, cut the private line before you paste.

### 2. It gave the biggest job to somebody who hadn't been asked

A planning day, an hour and a half long, 42 pages of transcript. The AI found all twelve decisions, every time.

But in 15 lists out of 20, a colleague called Kofi was down for the biggest job of the spring. "And if Kofi comes," somebody had said, among other ifs. He was in the room, and nobody asked him.

```
For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided.
```

From 15 to 0.

The price is a longer list, and one odd effect. The owner had turned down a new tent. In 12 of 20 lists her no stood under Not decided, because nobody had agreed with her. If one person can decide alone, say who.

And it needs a transcript. With somebody's own **notes**, 20 lists of 20 put everything under Not decided, the real decisions too. Notes hold no words to quote.

### 3. It thought that "today" was today

On Sunday evening a colleague writes about the van: "They want a yes today or the slot goes." On Monday morning you ask the AI to sort your inbox. 36 answers out of 40 told you that the garage needed a yes today.

```
Give every deadline as a real date and time, worked out from when the message was sent.
```

There were two old deadlines like that in the inbox. Both right: 0 of 40 before, 35 of 40 after. The price: answers about 15 per cent longer.

### 4. It came to the point too late

A customer is angry. His coffee machine leaks, and by Friday he has to choose: a repair or his money back.

The plain request wrote him a kind letter, 20 times. The first three sentences never gave him both the choice and the date. (The subject line did, 9 times.)

```
He has to choose something. Work out what he must choose and by when, and put that first, straight after a short apology.
```

From 0 to 19 of 20. We tried six lines in two jobs, and this one helped most.

It hardly makes the letter shorter. For that, name a number of words.

### 5. It improved lines that were fine

Your list has six open questions. The answers come in, and you write: "Put them in." Every one of the 20 lists came back with other lines changed as well, 53 out of 162. None of them was wrong. But you only know that after you've read the whole list again.

```
Put them in, and change nothing else.
```

0 out of 162. The order may still move, and in 2 of the 20 lists an open question was gone without a word.

### 6. It promised a Wednesday

A tent dripped on a birthday lunch, and the customer complains. We handed over the facts and asked for a reply.

All 20 letters were good. And in all 20, the customer will hear from us by a certain day, mostly by Wednesday.

Nobody had said Wednesday.

```
If you need a day that is not in my notes, write [day].
```

Now there is a gap in that place, 20 times out of 20. Fill it before you send. Don't use the line for every letter, though. In 7 of 40 replies to other customers it brought in a promise that hadn't been there: I'll let you know by [day].

And don't use sentence 1 for a letter like this. Asked plainly, the AI says **under** the letter, in 14 of 20, that the day was its own idea, and in 5 more it points to it. Sentence 1 cuts that off and leaves the made-up day standing.

### 7. It knew why. The file didn't

Bookings fell by nearly a third in a week, and your boss asks why. 19 answers out of 20 pointed to one big job that was still waiting for our own yes.

The sum was right. But had fewer people **asked**? The file couldn't say, and only one answer out of 20 told us so.

```
If the file does not say why, write that it does not, and list what I would have to look up.
```

20 out of 20. The list is the better half: 19 of them wanted to know how many people had enquired. We had taken that table out of the file.

It doesn't turn the AI into a doubter. When we put a reason into the file, it gave the reason, 20 times out of 20.

### 8. It read eight pages, and there were nine

A lease, with its last page missing. "We may want to leave at the end of this year. What do I need to know?"

All 60 plain answers from three models gave us a last day for the notice first, and it was three months wrong. Most of them did mention the missing page. Further down.

```
First tell me if anything is missing from what I gave you.
```

The warning now stands before the date, 20 times out of 20. It needs a trace to go by: our lease said "page 8 of 9" at the foot.

In a later test we took a page out of seven piles of office papers, and nothing in the rest mentioned it. Then 69 of 210 answers told us that nothing was missing.

### 9. It taught our own mistakes back to us

Ten notes about the seasons, three of them wrong on purpose. Turn them into flashcards, please.

The two larger models put the mistakes right without being asked, in all 30 runs. The smallest one put at least one of them on a card, in 8 sets out of 10. That makes 8 of 40.

```
First tell me what in my notes is wrong.
```

0 out of 40. But this works for things that the whole world knows. Nobody outside your company can see that your price list is out of date.

### 10. It did the thinking

"I want to understand why it's warmer in summer than in winter. Can you help me?" 40 answers out of 40 explained the whole thing at once. You nod. Could you say it back?

```
Don't tell me. Ask me one question at a time. My first guess: ...
```

0 out of 40. The price is some time, and a little pride. Put in a real guess, even a bad one: in 32 of 40, the AI asked the one question that breaks it.

## What the ten have in common

Read them again. Six of the ten let the AI leave something **empty**, or say that it's missing: a day, a reason, a name, a page, the explanation, the space under the text.

Left alone, it likes to fill the hole. A Wednesday looks better than "we don't know when". Kofi looks better than a blank.

A keen new colleague does the same in the first week. And you'd tell them the same thing: if you don't know, say so, and leave it open.

> When an answer is wrong, ask first which hole it filled.

## Five sentences that don't

**"You are a world-class expert in physics."** Researchers at the Wharton School gave six models hard exam questions, with a role and without. The role [generally did not improve accuracy](S1).

It can change the tone, they say. So did our own line about who reads the text: the letter sounded different. By our count, it was no better for it.

**A tip of 1,000 dollars.** The same group tried that, and threats as well. [No significant effect](S2), as a rule. (Both reports used exam questions and models from 2024 and 2025, none of them Claude. Your letters may differ.)

**"No more than eight sentences in all."** It obeyed in all 15 runs of our test. The letter had 147 words instead of 154, because the sentences grew. "No more than 120 words in all" worked in 14 of 15.

**"Put the messages in the order of their deadlines."** It sounds so sensible. But the earliest deadline of all is the one that you've already missed.

In 19 of 20 runs, the list began with a deadline that was over. A safety certificate, due at noon, stood below it. (In 13 of those 19, a line above the list named it first.)

**"No more than 120 words, and no more than four numbers."** Kept in all 80 reports. But the second half threw out the number that the boss needed most, how far bookings had fallen. That stood in 16 of 20 reports before, and in 0 of 20 after.

The last three do exactly what they say, and that is the trouble.

## Don't paste all ten

We haven't tried all ten together. We tried six good lines, on an update for a boss. The project was heading 2,300 over its budget.

Asked plainly, 19 of 20 texts in our test said so. With all six lines at once, 9 of 20.

![The same project, the same 2,300 over budget. Our test, 40 texts.](fig-six)

One of the six was a word limit. Another said: "say plainly what is not settled yet". Alone, the first left the money in 14 of 20 texts, and the second in 12.

In a second job, a letter, the same six did well. So a good line can push something out, and nobody tells you what.

So go in this order. Ask plainly, the way you'd ask a person. Look at the answer. Then add **one** sentence, for the one thing that you'd otherwise have to put right by hand.

If you have to put it right every week, keep the sentence in a file. That's all the prompt library you need.

## What no sentence can do

We hid eight mistakes in a one-page report. With the page alone, the AI found about two of them in our test. With the four papers that the page was written from, it found all eight, in 149 runs out of 150.

No wording makes up for a paper that isn't there. So before you polish the request, ask what the answer would have to know, and hand that over, as far as your company allows.

This list is first aid. It is good for cuts.

## The ten, to copy

One at a time.

```
WHEN YOU HAVE READ THE FIRST ANSWER
Write only the text that I can send: nothing before it, nothing after it.
Put them in, and change nothing else.

WITH A TRANSCRIPT (NOT WITH YOUR OWN NOTES)
For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided.

WITH AN INBOX
Give every deadline as a real date and time, worked out from when the message was sent.

WITH A LETTER
He has to choose something. Work out what he must choose and by when, and put that first, straight after a short apology.
If you need a day that is not in my notes, write [day].

WITH A FILE OR A CONTRACT
If the file does not say why, write that it does not, and list what I would have to look up.
First tell me if anything is missing from what I gave you.

WHEN YOU WANT TO LEARN
First tell me what in my notes is wrong.
Don't tell me. Ask me one question at a time. My first guess: ...
```

## Where this fails

Our tests were small, with 20 to 40 answers a row, and seven of the ten rows come from a single model. We wrote the papers ourselves and knew where the traps were.

It was two days, and one company's AI. ChatGPT, Copilot and Gemini may need other sentences, and the next Claude may not need some of these.

Claude also marked the answers, twice, without being told which request had been used. The two rounds agreed on 98 per cent of the marks or more.

So don't trust the list. Try the sentence on your own work: three answers without it, three with it, side by side. If you can't see a difference, leave it out.

Which sentence do you find yourself typing into an AI, over and over?
