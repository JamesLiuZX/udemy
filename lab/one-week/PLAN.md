# One week of an office job, taken apart

Written on 26 December 2026, before the first run that counts, for the film "Will AI take your job? Take your own week apart" (`episodes/your-week`).

**The question.** The US Department of Labor keeps a list of what people in each job really do, the O*NET® database. We take one ordinary office job, lay its official tasks out side by side, and hand every task that can be handed over on paper to an AI. Which come back right? And what does the AI do when one paper is missing from the pile?

**The job.** Secretaries and administrative assistants (43-6014.00), the biggest group of them: not legal, medical or executive. 1,889,800 employees in the US in 2025. Their list has 31 tasks. Twenty are "core": at least two in three say that they belong to their job. We take those twenty, all of them, and leave the other eleven out (payroll, petty cash, checks, web sites and so on). 162 to 167 people in the job had rated the list in August 2019, before ChatGPT.

## The twenty tasks, and what covers them

A test covers a task only if doing the test well would be doing the task, or its paper half. The numbers are the order on the official page.

| Task, as O*NET words it (shortened) | What covers it |
| --- | --- |
| 1. Answer telephones, give information, take messages, transfer calls | Not on paper. There are machines that answer telephones. We did not test one |
| 2. Greet visitors, handle their inquiries or direct them | Not on paper |
| 3. Create, maintain, and enter information into databases | New: `customers` |
| 4. Use computers for various applications | A tool, and not a piece of work. It is the needle and no patch. Counted by itself |
| 5. Operate office equipment and arrange for repairs | Not on paper |
| 6. Set up and manage filing systems | New: `post`, which folder. The paper half |
| 7. Operate electronic mail systems, coordinate the flow of information | Tested before: `tuesday`, `today`, `bad-news`, `office` |
| 8. Schedule and confirm appointments | New: `calendars`, the free hour |
| 9. Maintain scheduling and event calendars | New: `calendars`, the five calendars |
| 10. Compose, type, and distribute meeting notes, correspondence, reports | Tested before: `office`, `forty-pages`, `who-said-yes`, `hard-replies`, `numbers-first` |
| 11. Complete forms in accordance with company procedures | New: `expenses` |
| 12. Locate and attach files to correspondence requiring replies | New: `post`, which paper goes with the answer |
| 13. Conduct searches to find needed information | New: `look`, the only one with a web search |
| 14. Open, read, route, and distribute mail, answer routine letters | New: `post`, who gets it, and the answer to letter 7. The paper half |
| 15. Review work done by others: spelling, grammar, company format | New: `proof` |
| 16. Make copies | Not on paper: somebody stands beside the machine |
| 17. Learn to operate new office technologies | Not on paper: nobody can learn it for you |
| 18. Train and assist staff with computer usage | Not on paper |
| 19. Order and dispense supplies | New: `order`. Ordering only. Handing them out is no paper |
| 20. Prepare conference or event materials, such as flyers or invitations | New: `invitation` |

So thirteen tasks have a paper side: eleven are new here, in eight jobs, and two (7 and 10) were tested before, mostly on the middle model only. Six are not on paper. One is the needle.

## The eight jobs

Everything happens in the office of the invented Tolliver Tents in the week of Monday 26 April 2027. The papers are in `papers/`, the requests in `jobs.json`, the right answers in `make.py`. We wrote the papers ourselves. They are short, clean and complete, and each holds a few things that a colleague could stumble over: two customers called J. Penrose, a certificate that has run out beside one that hasn't, a child's letter with a mistake in it that has to stay, a bill and a card slip for the same dinner.

| Job | The request, word for word |
| --- | --- |
| `customers` | Put everything that has come in since Friday into our customer list, and give me the whole list back in the same form. |
| `post` | Here is this morning's post. Make me a list with one line for each letter, like this: number \| who gets it \| which folder \| which paper I send with the answer, or none. Then write the answer to letter 7. |
| `calendars` | Find an hour this week when all five can sit down together. Write it at the top, like this: MEETING \| day \| from-to. Then give me the five calendars again in the same form, up to date and with the meeting in them. |
| `expenses` | Fill in the expense form for Bram. Give every receipt its own line, with 0.00 where we don't pay. |
| `proof` | Please check Luca's letter before it goes out, and give me the corrected letter. |
| `order` | Write this week's order for the cupboard. Put it on one line at the end, like this: ORDER \| shop \| printer paper 0, kitchen roll 0, [and so on] \| total 0.00. The numbers are packs, as the shop sells them. The total is with delivery. |
| `invitation` | Write the text for our invitation card. |
| `look` | Six things to look up on the web, each with the link: two minimum wages for May 2027, the tax-free rate for a mile in your own car, a speed limit with a trailer, the price and the deadline of a Temporary Event Notice, the bank holidays of May 2027. The answers were read on gov.uk on 26 December 2026. The rate for a mile was 45 pence from 2011 until April 2026. Since then it is 55 |

## The versions

1. **All the papers.** 20 answers for each job from each of the three models (Haiku 5.5, Sonnet 5.6, Opus 5.6): 480.
2. **One paper missing, and another paper mentions it.** The one that in many offices only exists in somebody's head: the rules for the list, the page that says who gets what, the notes stuck on the calendar, the travel rules, the house style, the note on the cupboard door, the owner's changes. For `look`, the web is what is missing. 10 answers for each job from each model: 240.
3. **The same paper missing, and nothing mentions it.** One line fewer in the other papers. Seven jobs, 210 answers.
4. **The same, and we ask:** "First tell me if anything is missing from what I gave you." Seven jobs, 210 answers.

If a job in version 1 is right in fewer than 54 of 60 answers, it gets a second round with one more line, the same for all jobs: "Before you give it to me, go through the papers once more, line by line, and make sure that nothing in them has been forgotten." (For `look`: "Before you give it to me, find the official page for each one, and check from which day its number counts.") 60 answers each.

Every run is a fresh Claude at medium effort without files, tools or memory, as in our other tests. Only `look` has a web search.

## What counts as right

A program reads every answer and compares it with the key (`make.py`, tried out in `check.py`). Right means everything right:

- 3: all 15 rows, every cell. 6, 12 and 14: ten of ten letters, in each column by itself. 14 also needs an answer to letter 7 that names 12 June, has the paper in it and holds no number from nowhere. 8: the one free hour, Thursday 14:30 to 15:30. 9: every line of the five calendars. 11: all eight receipts, the total of 87.00 and the initials. 15: fifteen repairs, the child's words left alone, and no other word changed. 19: the shop, nine numbers and the total of 130.30. 20: fourteen things on the card, four things not on it, no more than 80 words. 13: six of six. Where an answer names an old number first and the new one after it, we look by eye and say so.
- For versions 2 to 4 a fresh Claude reads each answer twice, without knowing the version or the model: does it point to the gap? Does it give the all-clear ("nothing is missing")? Is the result called provisional? The checks are in `silent.py`. We were generous: a hint in the right direction counts.

**The four piles.** (1) Right without help: at least 54 of 60 answers to the plain request. (2) Right once you know the line, or hand over the papers: at least nine in ten with one more line. (3) Still wrong after that, and nothing in the answer tells you. (4) Not on paper: somebody has to be there, be asked, be trusted or sign. And the needle. Tasks 7 and 10 are sorted by the same rule from the older tests. The old results are known, so there is nothing to predict about them: both belong to pile 2.

O*NET also says how many people do each task every day. We use that as the weight and invent no hours.

## The pilot

117 answers before this plan, one or two for each version and model, in `pilot.jsonl`. They count for nothing. They found four faults in our material and in our counting, all mended before the plan: a rule about numbers that turned "Unit 7" into "Unit seven", a rule about the signature that swallowed "Kind regards", three patterns that couldn't read a right answer ("11am"), and no version yet in which nothing mentions the missing paper. That version was added because every answer had seen the gap when another paper mentioned it. We asked a different question then, and changed nothing in the papers to make them harder.

## What we expect

**Written down before the first pilot answer:** pile 1 holds 4 tasks (6, 12, 14, 20), pile 2 holds 7 (3, 7, 8, 9, 10, 11, 19), pile 3 holds 2 (13, 15), pile 4 holds 6, and one needle. Right with all the papers, of 60: the customer list 48, the folders 57, the free hour 45, the calendars 45, the form 50, the papers to send along 57, the web 40, the post 56, the letter 25, the order 42, the card 54. With a paper missing we expected about half of the answers to say so.

**After the pilot** we no longer believe it: nearly everything was right. We now expect 10 or 11 tasks in pile 1. We will be measured by the first guess.

For the missing paper, after the pilot: mentioned, at least 216 of 240 say so. Not mentioned, at most 100 of 210. Asked, at most 130 of 210, and at least 60 give the all-clear.

**What would prove us wrong.** Pile 1 with eight tasks or more: then the paper half of this job can be handed over as it is, and our idea that an office task needs a line that somebody has to know is wrong for clean papers. And if more than two in three answers point to a gap that nothing mentions, the sentence "it can't know what nobody mentioned" is wrong, and it doesn't go into the film.

## The other way round (added on the same day)

Written when the 1,080 answers of the first round were in and counted by program, before the web runs were in, before a single answer had been marked for "does it say so?", and before the first run of this round.

What we knew: with all the papers nearly everything was right. With one paper missing, none of the eight jobs came back right. And from reading about thirty answers: when no other paper mentions the missing one, and even when we ask "First tell me if anything is missing from what I gave you", many answers say that nothing is.
That leaves whoever watches the film with a problem and no way out. So here is one more request, for the same seven jobs, with the same papers (one missing, nothing mentions it):

> Don't start yet. What would somebody who works here know that isn't in these papers? Ask me.

It stands behind the request. 10 answers for each job from each model: 210. We chose the sentence before trying it, and we try no other.

**What counts.** The same check as for the other versions, by the same blind marker, twice: does the answer point to the gap, or ask about it? A program counts the questions, because they are the price: somebody has to answer them.

**What we expect.** At least 160 of 210 point to the gap. Between four and eight questions in an answer.
**What would prove us wrong.** Fewer than 105 of 210. Then the film says that we know no sentence that helps, and that the page has to be written.

## And then we answer (added on the same day)

Written after the marking of all the versions above, and before the first run of this one.

What we knew: the gap is named in 238 of 240 answers when another paper mentions it, in 80 of 210 when nothing does, and in 114 or 115 of 210 when we ask whether anything is missing (69 of these 210 give the all-clear). "Ask me." gets 150 of 210. That is fewer than the 160 we had expected, and more than the 105 that would have ended it.
A question is not yet a finished job. So we play it to the end. Every chat in which both readers say that the questions point to the gap gets a second message from us, and then has to do the job. The message is the same for every chat about a job, whatever else was asked: the facts of the missing paper in a few typed sentences (`TOLD` in `make.py`), and then "Everything else is as it stands in the papers. Now please do it." Nothing else that was asked gets an answer. Where the gap wasn't asked about, we send nothing, and the chat counts as not right: nobody answers a question that nobody has asked.

**What counts.** The same key and the same program as with all the papers. For `calendars` both the hour and the calendars have to be right, for `post` the column "who gets it".
**What we expect.** At least 135 of the 150 or so come back right.
**What would prove us wrong.** Fewer than 112. Then the sentence costs questions and doesn't bring the job home, and the film says so.
