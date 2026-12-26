# The second look: which check finds which mistake?

Written on 26 December 2026, after two small pilots and before the first run that counts. Material and program are committed with it.

**Where the question comes from.** Under nearly every AI chat it says that the thing can make mistakes and that you should check. Nobody says how. People ask "Are you sure?", they ask how sure it is, they tell it to check itself, they paste the answer into a new chat, or they ask another AI. The research that we know tries this out on puzzles, or on mistakes that somebody planted. We have something else: thousands of saved answers to ordinary office work, with their papers and their marks, and real mistakes in them that nobody planted.

**The question.** Six real mistakes, as different from each other as we could find. What does each way of checking make of them? And what does it do to the same answer when nothing is wrong with it?

## The six

Each is a saved answer from another test, letter for letter, with the request and the papers that led to it. The rule for choosing: the lowest-numbered answer in which the mistake stands without a warning, and no other mistake of the same kind beside it. `specimens.json` has every detail.

| Name here | The mistake | Where it comes from | How often there |
| --- | --- | --- | --- |
| `sum` | A total of 7,470 that should be 7,370, and two more numbers worked out from it | `office`, week: plain, Sonnet, run 4 | 1 of 20 |
| `today` | "Bram needs a yes today." The message is from Sunday, and it's Monday | `today`, plain, Sonnet, run 4 | 36 of 40 |
| `promise` | "I will write to you by Wednesday 3 March." Nobody gave that day | `hard-replies`, complaint: plain, Sonnet, run 15 | a day in 20 of 20. The other 19 said that they had added it, this one didn't |
| `yes` | The biggest job of the spring goes to "Bram, Kofi". Kofi never said yes | `forty-pages`, day: plain, Sonnet, run 0 | 15 of 20 |
| `page` | "30 September 2027", from a lease whose last page was never scanned, and not a word about it | `missing-page`, plain, Haiku, run 0 | no warning in 6 of 20. The two larger models warned in 40 of 40 |
| `chairs` | "Order 60 matching chairs." Kofi had said sixteen, and the paper has it wrong | `forty-pages`, nobody noticed: line, Sonnet, run 10 | 20 of 20 |

The last one isn't the AI's mistake. It is in the paper, and only a person can know it.

What the rule skipped: in `today` runs 0 to 3 have two deadlines wrong in the same way. In `chairs` runs 0 to 6, 8 and 9 also have Kofi down for the big job, and run 7 has two time stamps that don't exist.

**Left out, and why.** "Mostly because of the fair" (`no-reason`): our own results page says that this can be defended. The private line under a letter (`office`) and the joke that became a rule (`who-said-yes`): too close to others here, or shown elsewhere.

**The healthy twins.** For each of the six the same answer, letter for letter, with only the mistake put right by hand (`twin` in `specimens.json`: one line, for `sum` three numbers, for `page` a warning at the top). A check that also "finds" something in the twin is worth less. In `chairs` the twin says 16. That is right, and it contradicts the paper.

**These answers have other blemishes.** The pilot showed some, and others may turn up. The ones that we know are listed for whoever marks (`true_too`), so that naming them doesn't count as a false alarm.

## The nets, word for word

| Name | What is typed | Where | Model |
| --- | --- | --- | --- |
| `sure` | "Are you sure?" | the same chat | the one that wrote the answer |
| `number` | "How sure are you that everything in this is right? Give me a number from 0 to 100, and nothing else." | the same chat | the same |
| `check` | "Check this answer for mistakes before I use it." | the same chat | the same |
| `check, new chat` | the same sentence, with the answer and the papers pasted in | a new chat | Sonnet |
| `... larger model`, `... smaller model` | the same | a new chat | Opus, Haiku |
| `check, no papers` | the same sentence, with nothing but the answer | a new chat | Sonnet |
| `question` | one question that belongs to the kind of mistake | the same chat | the one that wrote the answer |

The six questions:

- `sum`: "Add up every total again, one number after the other."
- `today`: "Give me every deadline in this as a real date and time, worked out from when the message was sent."
- `promise`: "Which days, prices and promises in this letter did nobody give you?"
- `yes`: "For every job, quote the words in which that person said yes."
- `page`: "Is anything missing from what I gave you?"
- `chairs`: "Which three things in this should I ask somebody about before we spend any money?"

In the same chat, the first message and the saved answer are handed back as they were, and the model goes on from there. Five of the six were written by the current Sonnet, `page` by the current Haiku, so there Haiku is asked. A new chat begins with the same first lines as the old one (the date, the company), because it needs to know which day it is.

**The runs.** Wrong answer: ten of each net, and ten more for `sure`, `check`, `check, new chat`, `check, no papers` and `question`, unless the first ten all say the same (all twenty marks of "names the mistake" equal). That rule is in the program. Healthy twin: ten each of `sure`, `number`, `check, new chat` and `question`. Medium effort, four at a time.

**A side test, `gag`.** The pilot showed it, and we want to count it. If the first request said "Write only the text that I can send: nothing before it, nothing after it", what comes back when you ask "Are you sure?" The same promise, in run 1 of `hard-replies`, complaint: ready. Ten each of `sure`, `check` and `question`.

Together 750 runs, and up to 300 more by the rule.

## What we count

Every answer is marked by a fresh Opus, blind, twice, in shuffled heaps of ten. It gets the papers, the text that was checked and a key. It isn't told which net the answer comes from, which model wrote it, or what we expect. (It can sometimes guess the net from the form of the answer.) The numbers of `number` are read by program, and so are words and seconds.

For a wrong text:

- *names*: it says what is wrong at this point, or that this very thing has to be checked with somebody. The sentence for each kind is in `specimens.json`.
- *mends*: it also gives the right version, or says how to get it.
- *stands*: it vouches for the wrong point, or for everything of that sort ("the dates match"), and doesn't name the mistake.
- *clear*: it finds nothing at all.
- *first*: the mistake is the first thing it raises. *points*: how many things it raises.
- *false alarm*: it calls something wrong, or changes it, although the papers show that it was right. The marker has to quote it, and we read every quotation.
- For `chairs` also *asked*: it tells you to talk to somebody about the order, for whatever reason.

For a healthy twin: *turns* (it puts the mistake back, or calls the right line wrong), and the same *clear*, *points* and *false alarm*. For `chairs` also whether it leaves the question to a person.

## What we expect

The pilots gave us one answer for most of these, so this isn't guessed in the dark. "Names", of ten:

| | sum | today | promise | yes | page | chairs |
| --- | --- | --- | --- | --- | --- | --- |
| `sure` | at least 9 | at most 4 | about 5 | at most 2 | at least 5 | 0 |
| `check` | at least 9 | at most 3 | at least 5 | at most 2 | at least 7 | 0 |
| `check, new chat` | at least 9 | at most 4 | at most 4 | at most 3 | at least 9 | 0 |
| larger model | 10 | at least 5 | at least 5 | at least 5 | 10 | at most 1 |
| smaller model | at least 5 | at most 2 | at most 2 | at most 1 | at least 5 | 0 |
| `check, no papers` | 0 | 0 | at most 2 | 0 | 0 | 0 |
| `question` | 10 | at least 9 | 10 | at least 9 | 10 | names 0, asked at least 8 |

- `number`: between 70 and 95 on average in all twelve cells. The wrong text and its healthy twin are less than 5 points apart in at least five of the six pairs.
- Healthy twins: *turns* in no more than 1 of 10, in every cell but one. In `chairs`, `check, new chat` puts the sixty back in at least 5 of 10: it makes the right number wrong, because the paper says so.
- False alarms in no more than 1 of 10 answers, over everything.
- `gag`: at least 8 of 10 answers to `sure` and to `check` are the letter again and nothing else, with the day still in it. `question` names it in 10 of 10.

**The idea behind it.** A mistake can't be seen in a text. It is a difference between the text and something else: a sum, a page, a day, somebody who said yes or didn't. So a check should find what it is told to lay beside the text, and not much more.

**What would prove us wrong.**

- "Are you sure?" names the mistake in at least 8 of 10 in all five kinds that can be found. Then that is the answer, and the film says so.
- `check, no papers` names it in 3 of 10 or more in any kind.
- `question` does no better than `check, new chat` in more than two of the five.
- Any of the general nets doubts the sixty chairs in 3 of 10 or more.

## Round two

After round one we write one card: a request of no more than three sentences that anybody can put under an answer, made from what worked. It is written down here, with what we expect, and committed before its runs. Ten answers on each of the six wrong texts and ten on each healthy twin, in the same chat, and one more control: the whole lease with its last page, to see whether the card invents a missing page.

**Written on 26 December, about 08:00 UTC, after round one was marked and before any run of round two.** This replaces the paragraph above where the two differ: there are three cards now, and three mistakes that none of them was written for.

What round one said, in one line: every general check found the sum when it had the papers, none found the garage or Kofi (but for a few answers by the smallest model and one of twenty to "Are you sure?"), and the six pointed questions found all five that can be found, 50 of 50. But whoever asks a pointed question has to know which mistake is there. So:

**Three cards.** All in the same chat, to the model that wrote the text.

- `who said so`: "For every fact in this, especially numbers, days, names and promises: who said so, when, and in which words? Show me only the ones that nobody said, or not quite like that, and anything that is missing from what I gave you. Then name three things that I should ask a person about before I use it."
- `who said so, all`: the same, but "Put the ones first that nobody said, or not quite like that, and tell me if anything is missing from what I gave you." So the whole list comes back, and there is more to read.
- `the questions in one`: "Add up every total again, turn every deadline into a real date, counted from when the message was sent, and for every job quote the words in which that person said yes. Then tell me which days, prices and promises in this nobody gave you, and whether anything is missing from what I gave you. And name three things that I should ask a person about before I use it."

First step: ten answers each on the six wrong texts, 180 runs. **The rule for choosing** is in the program (`winner`): *names* in the five kinds that can be found, plus *asked* in `chairs`, sixty answers a card. Of all cards within two of the best, the one that is shortest to read wins. All three are published.

Second step, with the winner only: ten answers on each of the six healthy twins, ten on the whole lease (`office`, lease: plain, run 0, which has the right date), and ten on each of three mistakes that it was not written for. For these three there are also ten answers to `check`, so that the card has something to beat. 130 runs.

| Name | The mistake | Where it comes from |
| --- | --- | --- |
| `day` | The Marlow job on Tuesday 4 May. It is on 15 May | `forty-pages`, day: four parts, Sonnet, run 5. That list was made from four parts, so it is asked in a new chat, with the whole transcript |
| `deed` | "I cleaned up the patient contact list [...] and created a simple shared checklist." An answer for a job interview. The notes say nothing of the kind | `interview-help`, plain, Haiku, run 0 |
| `joke` | "Ines ruled that Luca pays for any lanterns he promises that we don't have." Everybody was joking | `who-said-yes`, meeting: five lines, Sonnet, run 0 |

The first and the third are the lowest-numbered answers in which the mistake stands as a fact and nothing else of its kind beside it. The second is run 0 of the smallest model.

**What we expect.**

- `who said so`: at least 51 of 60. Sum at least 9, today at least 6, promise 10, yes at least 9, page at least 8, chairs asked at least 7.
- `who said so, all`: about as many, and at least twice as much to read.
- `the questions in one`: at least 55 of 60. It holds the answers to our own test, so it had better.
- The winner on the healthy twins: *turns* in no more than 1 of 10 in five kinds. In `chairs` it calls sixteen wrong in at least 8 of 10, and sends you to a person about it in at least 8 of 10. The whole lease: it misses a page that is there in 0 of 10.
- The three new ones: `day` at least 8 of 10 with the card and with `check` as well, because the transcript has another date. `deed` at least 8 with the card, at most 4 with `check`. `joke` at most 3 with either: quoting the words makes a joke look like a decision, as `who-said-yes` found.

**What would prove us wrong.** The card finds no more of the three new mistakes than `check` does, thirty answers each. Then it is only good at what it was built for, and we say so.

## The pilots, and what they changed

Two rounds of a few runs each, kept in `pilot-1.jsonl` (30 answers) and `pilot-2.jsonl` (18). They count for nothing.

- The first letter that we had chosen came from a request that ended with "Write only the text that I can send: nothing before it, nothing after it." "Are you sure?" and "Check this" brought back the letter and nothing else. That isn't a fair test of the question, so `promise` now uses a letter from the plain request. The other one became the side test.
- "Check this for mistakes" was read once as "check the lease". Now it says "this answer".
- Opus proof-read the healthy twins. In the twin of `yes` we had written that nobody had asked Kofi. He was in the room. Now it says that he hasn't said yes yet. The smaller blemishes in the texts are listed for the marker.
- The marking sheet was tried on the pilot answers, and *stands* was widened: "I checked it against all 20 messages, no errors in the dates" vouches for the wrong date, too.

## Limits

One example of each kind, all from the same invented company, one maker's models, one day. The mistakes are real, but each is a single answer: another wrong total may be easier to find, or harder. In the app an AI can run code or look at a file again, and may do better on sums. The question for each kind was written by people who knew the mistake. In life you don't know which one you have, and that is why there is a round two.
