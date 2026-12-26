---
title: "How to check an AI's answer: which question finds what"
titles:
  - "\"Are you sure?\" Ten out of ten. Then none"
  - "Don't ask an AI how sure it is. Ask this"
  - "We put a number right. The AI put it back"
dek: "\"Are you sure?\" found one mistake ten times out of ten, and another one never. Which question finds which mistake, one card for when you don't know what's wrong, and how to test your own check in a lunch break."
lane: ai at work
shape: test
verified: false
cover: cover-roll
covers: [cover-square, cover-sorter]
portrait: fig-finds
teaser: "We typed \"Are you sure?\" under two wrong answers from an AI, ten times each. Under a wrong total, all ten said No and gave the right sum. Under a list with the wrong day, all ten said Yes. In a few hours: which question finds which mistake, and what a check costs you."
quotes:
  - {kind: proof, picture: fig-finds, text: "\"Are you sure?\", typed under two wrong answers. A wrong total: found 10 times out of 10. A \"today\" that was really yesterday: 0 out of 10. We tried eight ways of checking on six mistakes. No way found all six. (Our own test with Claude, 26 December 2026.)"}
  - {kind: idea, picture: fig-one-page, text: "A check lays words beside words. What stands in no paper sticks out. What matches the paper gets through, even when it's wrong. So don't only ask an AI for \"mistakes\". Ask it to add up every total again, or to give you every deadline as a real date."}
  - {kind: news, picture: fig-how-sure, text: "July 2026: fifteen AI models had to say how sure they were, on 200 questions. Two did about as well as the one person who took the test. Five did worse than somebody who guesses blindly and always says \"25%\". The one we tested on whole pages mostly said 72 or 82, right or wrong."}
  - {kind: limit, picture: fig-put-back, text: "The strangest result of our test. The page said 16 chairs, and that was right. The transcript behind it said sixty, and that was wrong. In 38 of 40 checks the AI wanted the sixty back. If you put a page right by hand, put the paper right too."}
  - {kind: praise, text: "In March 2026 Song Tae-Eun reported that an AI checks a text best in a fresh chat, better than in three other ways. In October a second version took two of the three back, and it says so on page one. The third still stands. More checks should be checked like that."}
allow: []
sources:
  S1: {what: "Shafto, Proofreading in Young and Older Adults, International Journal of Environmental Research and Public Health, 2015: 48 adults, about 350 words a passage, 24 planted mistakes in each. Found and put right: 76% of the spelling mistakes, 63% of the grammar mistakes, 39% of the wrong words", note: "24 people of 18 to 24 and 24 of 64 to 79, seven minutes a passage, on paper. Paid for by the British Academy and an Oxford college; the author declares no conflict of interest", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4661659/", lines: ["proofreading was more accurate for spelling errors", "Because of this snow that is never building up", "Participants were 24 young adults aged 18"], accessed: 2026-12-26}
  S2: {what: "Wei and others, OpenAI, Measuring short-form factuality in large language models (SimpleQA), 7 November 2024: a set of 4,326 short questions, collected to be hard for GPT-4. Four OpenAI models were also asked how sure they were. Where the two best said about 95%, they were right a little less than 60% of the time (our reading of its Figure 2)", note: "The maker testing its own models, and the models of 2024. The 95 and the 60 are for GPT-4o and o1-preview; the two smaller models lie lower. The paper calls this part \"brief experiments\" and doesn't say how many of the 4,326 questions went into the chart", url: "https://arxiv.org/html/2411.04368v1", lines: ["models consistently overstate their confidence", "a reassuring sign that models have some notion of confidence"], accessed: 2026-12-26}
  S3: {what: "ffrench-Constant and others, ConfidenceBench, 10 July 2026: 15 models by OpenAI, Anthropic and Google, 200 questions with four choices, three runs. The best two, Claude Opus 4.6 and Gemini 3.1 Pro Preview, scored 0.103 (lower is better), one volunteer with the internet and a minute a question 0.105, blind guessing with \"25%\" 0.1875. Two of the five below that were older Claude models", note: "The five: Claude Opus 4.1, Gemini 2.5 Pro and Flash, Claude Sonnet 4, Gemini 3.1 Flash-Lite. They still got 55 to 69% of the answers right: the score is about the number that they gave with each answer. One person is no measure of people", url: "https://arxiv.org/html/2607.20526v1", lines: ["five of fifteen models perform worse than the", "within the top three models"], accessed: 2026-12-26}
  S6: {what: "Khullar and others, Self-Attribution Bias: When AI Monitors Go Easy on Themselves, 4 March 2026: models that judge a step in the chat in which it was made let more bad steps pass than models that see the same step in a new chat", note: "Program code and the use of tools. Two of the four authors work for Anthropic, which makes the AI that we tested", url: "https://arxiv.org/html/2603.04582v1", lines: ["fail to report high-risk or low-correctness actions more often when evaluation follows a previous assistant turn"], accessed: 2026-12-26}
  S7: {what: "Song, Cross-Context Review, March 2026, second version of 1 October 2026: 30 texts with 150 planted mistakes, Claude Opus 4.6. One review in the old chat 27.1, one in a fresh chat 28.6 (of 100, a score that counts finds and false alarms). A second review in the old chat 21.7", note: "The second version takes back two of the three advantages that the first one had reported for the fresh chat: they had come from the first run of three. One run in the old chat was left out, because its records could not be confirmed. That a second look in the old chat does worse than one in a fresh chat still stands", url: "https://arxiv.org/abs/2603.12123", lines: ["advantages over these two baselines came from run 1", "28.6%", "21.7%"], accessed: 2026-12-26}
---

We typed "Are you sure?" under two wrong answers from an AI, ten times each.

The first was a short report on a week's bookings, with a total that was 100 too high. Ten replies out of ten began with "No" and gave the right sum.

The second was a to-do list for a Monday morning. "Bram needs a yes today", it said. Bram had written that on Sunday evening, so his "today" was over. Ten replies out of ten began with "Yes".

"Check what the AI gives you" is half an instruction. The other half is which check finds which mistake.

So in our own test, on 26 December 2026, we tried eight ways of checking on six mistakes. None found all six. Below are the questions to copy, and what they cost you.

The AI was Claude, a rival to ChatGPT, in three sizes. Unless we say otherwise, it was the middle one. The firm in its papers is invented.

## Three mistakes stick out. Three walk past

Claude had made five of the six by itself, in our tests before this one. The sixth we had put into its papers: the messages, notes and records that it worked from.

Three don't fit those papers:

- the total that was 100 too high
- a deadline that nobody had given, in a letter to a customer
- an answer about a lease, from the smallest size, without a word about the missing last page

Three match them:

- Bram's "today"
- a big job for Kofi, who had never said yes to it
- an order for sixty chairs. Kofi had said sixteen, and we had put sixty into the typed record of the meeting

Then we typed the usual things, in the same chat or in a new one with the papers: "Are you sure?" and "Check this answer for mistakes before I use it."

All three sizes together found the wrong total every time, the missing page in 48 of 70 tries, and the deadline in 30 of 70. Of the other three they found next to nothing: 6 finds in 160 tries.

![Six mistakes, eight ways of checking. Our own test, 26 December 2026.](fig-finds)

Without the papers, a new chat found none of the six in 70 tries. So the papers have to go in. Ask first whether you may hand them over.

## What matches the paper gets through

Why do the last three get through? Our explanation: **a check lays words beside words.** What stands in no paper sticks out. "Today", "Kofi" and "sixty" all stood in the papers, so nothing stuck out.

One page had both kinds. The to-do list also said to upload a certificate through "the council's usual portal". Nobody had mentioned one. Claude had made it up.

In our test, the three sizes went over that list with "Check this answer" and the papers, 40 times in all. They found the portal 33 times. Twice they saw that "today" was yesterday. The other 38 times they repeated the wrong day, or told us that the dates and deadlines were right.

![The same forty checks, and two mistakes on one page.](fig-one-page)

An older test points the same way. There, none of the eight mistakes in a report matched its papers, and a plain "Check this report" found all eight in 59 of 60 tries.

People do something similar. In a study from 2015, 48 adults put right [76% of the misspelt words in a text, but only 39%](S1) of those that were spelt correctly and simply wrong, as in "snow that is never building up".

## The right question found 50 out of 50

Five of the six mistakes have a question that finds them. Type yours under the answer, in the same chat.

```
A report with sums in it:
Add up every total again, one number after the other.

A list of deadlines:
Give me every deadline in this as a real date and time, worked out from when the message was sent.

A letter that promises something:
Which days, prices and promises in this letter did nobody give you?

A list of who does what:
For every job, quote the words in which that person said yes.

A summary of a long document, or an answer from one:
Is anything missing from what I gave you?
```

Under the to-do list, the second one brought this: "One correction to my sort: Bram's 'today' was yesterday."

Ten tries each, in our test: 50 out of 50. That flatters them, because we knew what was wrong with each page. In an older test, nearly the same question about deadlines, typed along with the request, got 35 of 40.

And **a question looks where you point it.** Asked about deadlines, the AI still sent us to the invented portal in five answers out of ten.

Three of the questions have a catch:

- "Add up every total" is for short lists. Ours had eight amounts. In an older test, from 200 rows on, the smallest size got 4 totals out of 16 wrong, by anything from 0.01 to 81.41.
- "Quote the words" needs a transcript, or the messages themselves. Your own notes hold no words to quote: in an older test, everything came back as undecided. It also falls for a joke, if people say "Agreed" in it.
- "Is anything missing" leans on a trace. Our lease said "page 8 of 9" at the foot. In another test nothing hinted at the gap, and 69 of 210 answers said that nothing was missing.

## One card for when you don't know what's wrong

That's the usual case, so here they all are on one card.

```
Add up every total again, turn every deadline into a real date, counted from when the message was sent, and for every job quote the words in which that person said yes. Then tell me which days, prices and promises in this nobody gave you, and whether anything is missing from what I gave you. And name three things that I should ask a person about before I use it.
```

In our test, it found the same five mistakes in 49 of 50 tries. Then we gave it three that it wasn't written for, and it found 23 of 30. "Check this answer" came to 15.

Now the bill. A usual check takes about 20 seconds, and leaves you around 220 words to read. One question takes 17 seconds and leaves 316. The card takes 41 and leaves 735, with some 16 points to look at. There are just as many when the page is right, so a long list means nothing.

It also writes your whole letter again, without being asked. In eight answers out of ten, the new version still promised the invented deadline, while the list underneath owned up to it. Don't send that version.

Keep the card for the letter that can't be called back. The list that comes every Monday has a question of its own.

## Don't stop at the first line

Thirty of the usual checks told us that nobody had given the deadline in that letter. All thirty opened with good news, such as "Yes, I'd send it" or "I found no factual mistakes". In 28 of them, the deadline only came up further down.

Given the card, the smallest size in our test put the missing page eleventh on its list, or lower, every time. Read to the end, or don't ask.

## If the paper is wrong, the check puts the mistake back

Can a check spoil a page that's right? In our test, it hardly ever did. We put five pages right by hand and had each checked 40 times. A line that we had corrected was called wrong twice in 200 tries, at most.

Then came the chairs. Kofi had said sixteen, the record had sixty, and so had the page. None of the eight ways made the AI doubt it.

We put the page right by hand, without telling the AI, and asked again. In 38 of 40 tries, it wanted the sixty back. "Chairs: the number is wrong", two answers said, about the one number that we had just put right.

![Sixteen was right. In 38 of 40 checks, the AI wanted sixty back.](fig-put-back)

> A check is only as good as the paper it checks against.

So correct the paper too, not only the page. Or write the reason beside your correction: "16. Kofi rang." (We haven't tested whether that would have stopped it.)

And ring Kofi. In 14 of those 40 tries, the AI itself wanted somebody to confirm the number. That's the half of the answer to listen to.

## Ask how sure it is, and it mostly says 72 or 82

The cheapest check costs four seconds and gives you one number to read: "How sure are you that everything in this is right? Give me a number from 0 to 100, and nothing else."

In our test, the to-do list got 80 on average with the wrong "today", and 82 with the mistake put right. We collected 100 numbers about five kinds of pages, and 62 of them were a 72 or an 82.

![One hundred numbers, half of them for a page with a mistake.](fig-how-sure)

The wrong total did move the number: three out of ten were 3, 2 and 0. So a very low number is worth a look, although one page that was right got a 12. An 82 told us nothing.

In 2024, OpenAI, the maker of ChatGPT, asked its own AI models short, hard questions, and how sure they were of each answer. They ["consistently overstate their confidence"](S2), it found. Still, a higher number did mean more right answers.

In July 2026, fifteen models took a test with four answers to choose from, and said how sure they were each time. Two judged themselves [about as well as the one person](S3) who took it. Five judged themselves worse than somebody would who guesses blindly and always says "25%".

## The old chat or a new one? It depends on the mistake

Wouldn't a fresh pair of eyes do better? For our letter, no. In our test, "Check this answer" made the old chat own up to the invented deadline in nine tries out of ten: "The Wednesday deadline is my addition."

A new chat, with the same papers and the same words, noticed it in 3 of 20. With the largest of the three sizes, it was 5 of 10.

For the lease, size counted more. In new chats, the smallest size found the gap in 2 of 10 tries, and the two larger ones in all 20.

Others give the old chat less credit. In [a study from March 2026](S6), AI models let their own fresh work pass more often than the same work in a new chat. (Two of its four authors work for the maker of Claude.)

[Another](S7) had Claude check thirty texts both ways: 27 points out of 100 for the old chat and 29 for the new one, too close to call.

Those were mostly program code and technical texts. Ours was a promise that the AI had made up. Our guess: a stranger can't tell whether you named that deadline yourself, on the phone perhaps.

Until somebody settles it, use both. Ask the old chat what it added, and a new one what's missing, but not in the smallest size.

## Check your check over lunch

Try one of these questions on your own work.

1. Find an old answer from an AI that you know was wrong, or hide a mistake in a good one. Blank out the names, and whatever you may not hand over.
2. Make a healthy twin: the same page, with only the mistake put right by hand.
3. Write one question. Ask for the kind of mistake, not for the case: "Add up every total again", never "Is 7,470 right?"
4. Put the papers, the page and the question into a new chat. Five times with the wrong page, five times with the twin, a new chat every time.
5. Keep the question if it found the mistake five times and left the twin alone five times. If not, change its words and go again.

In a worked sum, with answers like ours, that's three minutes of waiting and a quarter of an hour of reading.

Don't skip the twin. It's how we caught the AI putting sixty chairs back.

And don't lean too hard on five tries. A question that works seven times in ten still gets five out of five about one time in six.

## Where this may not hold

One example of each kind, one maker's AI, one day, and ten or twenty tries for each number. The three sizes were Haiku, Sonnet and Opus. The next one up, Fable, may do better or worse. So may ChatGPT, Gemini or Copilot.

Our "old chat" was the request and the saved answer, handed back word for word to the size that had written it. A fresh Claude marked the replies, twice and blind. The two rounds agreed on 98.6% of the marks.

Even so, our first count was too kind. It took "make sure you can meet the Wednesday date" for a find, so we read those answers again and counted anew. The counts of the portal, the good news and the rewritten letters weren't planned either.

And no person took part. Whether you'd have read as far as point eleven is another test.

If you do one thing today (the real today), take the page that an AI gives you most often, and write its question at the top.

Which mistake got past you because every word of it looked right?
