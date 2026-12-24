# Notes for "The one-page case for your next pay rise"

Written 23 December 2026. S-codes are the sources in `article.md`. Nothing in this file is published.

## (a) The three pictures in the body

**They are drawn (24 December 2026). What follows was the order for them. Where it differs from `figures.js` and `figures-tall.js`, the picture counts:** in fig-pot red outlines show what the nine others give up.

Rules for all three:

- Every value is printed next to its mark. No legend to decode, no currency sign (the sums have no country).
- Each picture has to make sense when somebody screenshots it alone, so the headline states the finding and the small print says whose data it is.
- One accent colour, used for Robin only. Everything else is ink or grey. No red alarms, no piles of coins, no handshakes.
- Text of 90 px or more on a wide picture, 80 px or more on a tall one. British spelling, no long dashes, no logos.

### fig-pot (wide, 16:9)

- **It must say:** a bigger rise for one person comes out of nine other people's.
- **Headline:** One bigger rise makes nine smaller ones
- **Shape:** two rows of ten envelopes. What sticks out of each envelope is drawn to scale (3,000 : 1,260 : 1,067).
- **Top row, label "Everybody gets 3.5%":** ten equal envelopes. Label once: "1,260 each".
- **Bottom row, label "Robin gets 3,000":** one full envelope in the accent colour, labelled "3,000". Nine thinner ones, labelled once: "1,067 each".
- **At the right edge, one bracket across both rows:** "The same pot: 12,600"
- **Small print:** A made-up team of ten, 36,000 a year each. The pot is 3.5% of pay.
- **The sums:** 10 x 36,000 x 3.5% = 12,600. 12,600 / 10 = 1,260. (12,600 - 3,000) / 9 = 1,066.67.
- **Alt text:** Two rows of ten envelopes. In the first, everybody gets 1,260. In the second, one person gets 3,000 and the other nine get 1,067 each. The pot is 12,600 both times.

### fig-questions (tall, 4:5)

- **It must say:** each repair to the page changed the question, until the best reason left was the reader's own budget.
- **Headline:** Every repair brought a new question
- **Line under it:** One reply from each version, and its mark out of 10
- **Shape:** five rows from top to bottom. In each: the label in bold, a bar from zero on a scale that ends at 10, the mark at the end of the bar, and the quotation under the bar.
- **Colour:** row 1 pale grey, rows 2 to 4 grey, row 5 in the accent colour.

| Row | Label | Mark | Quotation, word for word |
| --- | --- | --- | --- |
| 1 | The email: "6 hours a week" | 2.0 | "the job now takes less time. You want me to pay more for that?" |
| 2 | One page, first draft | 6.0 | "The page puts the two things next to each other and hopes I'll join them up." |
| 3 | Kit "will confirm why" | 6.8 | "a promise of an answer, not the answer" |
| 4 | Kit says why | 7.9 | "wasn't that just your job?" |
| 5 | What the job was before | 8.0 | "I was looking for a reason, and the best one I've got is my own budget." |

- Row 2 needs a gloss outside the quotation marks, small: (the new steps, and the contract that ended).
- The quotations are exact. In row 1 the original has "more" in italics. Do not shorten or re-spell them.
- **Small print:** Our test, 23 December 2026. A machine (Claude Sonnet) playing a tired finance director. Averages of 10 replies, 6 for the first draft. Robin and Kit are invented.
- **Alt text:** Five versions of one pay request and their average marks: the email 2.0, a first page 6.0, a page that names a colleague 6.8, a page that quotes the colleague 7.9, and a page that also says what the job was before 8.0. Under each is one question that it met.

### fig-move (wide, 16:9)

- **It must say:** people who changed jobs got more on every count, and the size of the gap depends on who counts.
- **Headline:** People who moved got more, on all three counts
- **Shape:** three rows on one scale from 0% to 8%. In each row two dots, "stayed" in ink and "changed jobs" in the accent colour, joined by a thin line. (This is the one picture where the accent is not Robin.) Print both numbers at the dots and the gap at the right.

| Row, in this order | Stayed | Changed jobs | Gap |
| --- | --- | --- | --- |
| Atlanta Fed, US household survey (S9) | 3.4% | 4.6% | 1.2 points |
| ADP payrolls, base pay (S10) | 3.0% | 4.8% | 1.8 points |
| ADP payrolls, gross pay: with bonuses and other extras (S10) | 4.4% | 7.7% | 3.3 points |

- **Small print:** United States, November 2026, pay against a year earlier. The Atlanta Fed figure is a three-month average, and it also counts a new occupation, a new industry or new duties as a change of job.
- **The caption's sum:** 36,000 x 1.2% = 432, and 36,000 x 3.3% = 1,188. The caption says "between 430 and 1,190 a year".
- **Alt text:** Pay growth in the United States in November 2026. Atlanta Fed: 3.4% for people who stayed, 4.6% for people who changed jobs. ADP base pay: 3.0% and 4.8%. ADP gross pay: 4.4% and 7.7%.

## (b) Three covers, 3000 x 1200, no words

1. **cover-door (first choice).** A single sheet of paper, half way under a closed door. We see the bottom of the door, the floor and a line of warm light. The half that is through is lit, the half on our side is not. It says: the page gets in, you do not.
2. **cover-envelopes.** Ten plain envelopes standing in a row like books. One is fat, and the nine beside it lean away. Only the fat one has a colour.
3. **cover-clip.** One sheet with a small second slip held on by a paper clip. The sheet is grey and the slip is the only thing in colour. It says: the line that somebody else wrote.

If the door is hard to read at the size of a phone card, use the envelopes: they also match fig-pot.

## (c) What James must check or decide

1. **Read it and sign it.** `verified` is false.
2. **Are you happy to open on a machine playing a finance director?** The first mention says "an AI playing", and the last section says how small the test was and that Claude helped with the draft. If you want a softer opening, start at "Your case travels without you".
3. **The invented firm.** A web search on 23 December 2026 found no firm called Quill Lane Lamps. A company register was not searched. A new name means changing two lines in `article.md`. Leave the files in `test/` as they are: they record what was tested.
4. **"We looked for a proper test of a page against a plain talk about pay, and found none."** Three web searches on 23 December 2026. That is a look, not a review of the literature. The advice to hand the page over in person rests on a study of small favours (proofreading half a page), not of pay, and the article says so. We read the university's summary of that study, not the paper.
5. **People at work may read this as being about you.** Decide whether that is comfortable, and when. The piece names no employer except GitLab, Mimecast and the makers of the figures.
6. **When to post.** At GitLab managers propose before anybody else reviews, and the new pay starts on 1 May. A page is most use before proposals go in, so January or February beats March.
7. **A first-hand line would help in one place,** the end of "A no comes in three kinds": one sentence on what somebody who approves pay asks first. Only if it is true and names no firm. The piece works without it.
8. **The weak email.** We wrote it, so readers may say that it is a straw man. The last section admits this. You could put the whole email in the first comment. It is the version called `usual` in `test/versions.json`.
9. **Try the prompt once in the app you would recommend.** We tested it on one model only (Claude Sonnet 5.6, medium effort, no tools, a fresh chat each time).
10. **Two sister pieces fit under this one:** "Your AI agrees with you too much" (why the prompt has to order the machine to say no) and "Can your boss see your AI chats?" (why the article says to use your own account). There are no links to them in the text yet.
11. **The `test/` folder.** Decide whether it moves to `lab/`, and whether the pages and the 96 replies are published. The article does not promise that.
12. **The line we printed is the line that was attacked most.** "The other 1,740 is for work we used to buy for 13,200 a year" was hit first in 7 of the last 10 replies. We left it in, because the page must be the one we tested, and the article turns it into a lesson. If you would rather print a page without it, the last round has to be run again.

Left out on purpose: LendingTree's "82% of people who asked for a raise got one" (a lender's online poll from 2024, not a random sample; in the same poll 66% got one whether they asked or not), Singapore's figures on firms that plan to raise wages (true, but one more number in a section that had too many), the claim that asking in person is "34 times" as effective as email (it goes round the web, and summaries of that study disagree about the email figure), Atlassian's survey on telling people that you used AI, HR Dive, the US Bureau of Labor Statistics and the OECD (all four refused automated reading), and surveys by firms that sell AI or hiring services, where a better source said the same.

## (d) What goes stale, and where to look again

| What | When | Where |
| --- | --- | --- |
| ADP, stayers and changers | Early every month (December's figures come out in early January 2027). S10 is a fixed page with all four November figures, so the article stays true. ADP's own page always shows the newest month | S10 |
| Atlanta Fed, stayers and switchers | Monthly, usually by the second Friday. The figures are inside the chart: choose "Stayer/Switcher" and "3-Month" | S9 |
| UK pay awards (Brightmine) and prices (ONS) | Monthly, about the middle of the month. Prices and awards must be from the same month | S12 |
| GitLab's budget of 3.5% | Its next financial year. The page says "FY27" | S1 |
| UK civil service ceiling | When guidance for 2027 to 2028 comes out | S2 |
| Mercer | 87% of the 2027 budgets were still preliminary in July 2026. Look for a newer edition | S3 |
| Danish study | Records stop at December 2024. A later round could change the finding | S5 |
| The test itself | When the model changes. Round four takes a few minutes to run again: copy `test/` without `runs.jsonl`, then `python3 -B run.py four` | below |

If the article goes out after January, change fig-move, its caption and the paragraph above it together.

## (e) The test, so that every number can be checked

`test/run.py` holds the plan (each round was planned before it ran), the prompt and the pages. `test/versions.json` holds the seven versions of round two. `test/runs.jsonl` holds all 96 replies. None was thrown away or repeated.

| Round | Version | Replies | Average mark | Lowest and highest |
| --- | --- | --- | --- | --- |
| One | First draft | 6 | 6.0 | 6, 6 |
| Two | The usual email | 10 | 2.0 | 2, 2 |
| Two | The mended page (Kit "will confirm why") | 10 | 6.8 | 6, 7 |
| Two | Same, value told as 6 hours a week | 10 | 5.9 | 5, 7 |
| Two | Same, nobody named who can confirm | 10 | 5.9 | 5, 7 |
| Two | Same, no adverts | 10 | 6.5 | 6, 7 |
| Two | Same, no "what happens next" | 10 | 7.0 | 7, 7 |
| Two | Same facts, opens with the AI | 10 | 6.8 | 6, 7 |
| Three | Kit's own sentence, and the normal rise shown | 10 | 7.9 | 7, 8 |
| Four | The page as printed | 10 | 8.0 | 8, 8 |

Counts used in the article, all made by reading the replies:

- The email: 10 of 10 quoted the "6 hours a week" line first, and 10 of 10 said that the job had shrunk or that Robin had time to spare. The page told in hours was a version of the round-two page, not of the printed one: 10 of 10 used the hours against "the job is bigger".
- First draft: 6 of 6 said that the page does not show that the contract ended because of Robin. 6 of 6 objected to January against November.
- After Kit's sentence: 20 of 20 accepted that the contract ended because of Robin (rounds three and four).
- 75 of the 76 replies to pages without the sum worked out 3.5% of 36,000, or the part of the ask above it.
- Round four: 7 of 10 quoted "The other 1,740 is for work we used to buy for 13,200 a year." as the first line to attack (replies 0, 1, 3, 6, 7, 8, 9). The other three went for "I check every photo and amount before money moves." (2, 4) and "Since July I do both, every week." (5). 6 of 10 asked how much of the week or of the old firm's job the new work is (replies 0, 1, 3, 7, 8, 9). 3 of 10 asked who checks Robin (2, 4, 5). 4 of 10 wanted to know whether the 1,740 can come from outside the pot, and said that this was not Robin's to answer (1, 6, 8, 9).

What we expected and did not get:

- That opening with the AI would cost marks. It cost none (6.8 and 6.8).
- That Kit's sentence would move the attack away from the contract. The contract line was still quoted first in 10 of 10. The new question was whether this was already Robin's job when the pay was set (the one missing fact in 7 of 10). That is why the printed page starts with what the job was.
- "What happens next" earned nothing in marks (7.0 without it, 6.8 with it). It stays for the manager's sake, and because three of the last ten replies said that its closing question made a plain no harder.

What the test cannot show: whether a person would say yes, whether another model would ask the same things, or how much a mark is worth. The prompt asks for dates and witnesses, so pages that have them were always going to do better.
