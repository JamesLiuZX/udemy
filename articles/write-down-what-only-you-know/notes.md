# Notes for "Should you write down what only you know?"

Written 26 December 2026, and corrected the same day by a second reader: section (e) says what changed. It goes out on Wednesday 17 February 2027, the day after the film `episodes/your-week`. All ten pages that the article links to were opened twice that day, and every quotation was found on its page (`sources.py`, 10 of 10 pages, 43 of 43 quotations). S-codes are the sources in `article.md`. Our own numbers come from `lab/one-week/RESULTS.md` and were counted twice from `runs.jsonl`, `silent.json` and `files/`, not from the film's script. The lease with "page 8 of 9" comes from `lab/missing-page/RESULTS.md`.

## (a) The pictures

**For all three.** One look for the set, and its own: not the quilt, the patches, the thread or the buttons of the film, not a chest of drawers, not a price list, not photographs (the last articles). Our suggestion: the door of an old painted cupboard, seen straight on, with nails in it and slips of paper on the nails. Two states carry the set, and they differ in shape as well as in colour: **a nail with a slip** (the answer says that something is missing) and **a bare nail** (the answer says nothing). One accent colour for the whole set, and only for the line on another paper that mentions the missing page. No robot, no face, no tick, no cross. Wide pictures 2400 x 1350 with text of 90 px or more, tall ones 2000 x 2500 with text of 80 px or more. If it gets tight, make the picture taller, not the text smaller. Every value stands beside its mark.

### fig-quiet (tall, 4:5, may grow to 2000 x 3000). Also the picture for LinkedIn

- **It must say:** whether you hear about a missing page depends on whether another paper mentions it.
- **Headline:** Where no paper mentions the missing page, most answers say nothing
- **Shape:** two cupboard doors side by side, the same size, each with 210 nails (14 across, 15 down). One nail is one answer. Fill the slips from the top, row by row, so that one can count them in blocks. Left door: 208 slips, 2 bare nails. Right door: 80 slips, 130 bare nails.
- **Words over the doors:** left "Another paper mentions the page", with a strip in the accent colour. Right "Nothing mentions it", without one.
- **Words under the doors:** left "208 of 210 say that something is missing". Right "80 of 210 do. 130 say nothing."
- **One line under both:** Right answers: none on either door.
- **Below, in the lower part,** the seven tasks one by one, as two columns of numbers. Out of 30 answers each, this many said that something was missing:

| Task | Another paper mentions the page | Nothing mentions it |
| --- | --- | --- |
| Expenses | 30 | 30 |
| Customer list | 29 | 20 |
| The post | 30 | 15 |
| Calendars | 30 | 15 |
| A letter put right | 30 | 0 |
| The order for the cupboard | 29 | 0 |
| The invitation | 30 | 0 |

- **X and LinkedIn may crop to a square,** so the headline, both doors and the two lines under them have to stand in the upper 2000 x 2000. The list below is for people who look longer. If it doesn't fit, leave it out before you make anything smaller.
- **Foot:** Our own test, 26 December 2026. Seven office tasks with one page taken out, 30 answers each, Claude in three sizes. Judged by two fresh copies of Claude, blind, and averaged. The firm is invented.
- **Don't draw** the two requests ("First tell me ...", "Don't start yet ..."). They come much later in the text and would make a second message.
- **Alt text:** Two cupboard doors with 210 nails each, one for every answer. Where another paper mentions the missing page, 208 nails carry a slip that says so. Where nothing mentions it, 80 do and 130 are bare. No answer on either door was right.

### fig-callcentre (wide, 16:9)

- **It must say:** the chats of the best counted for more when the AI learned, the least skilled gained most, and for the best the number hardly moved.
- **Headline:** The AI learned from the best. The least skilled gained most.
- **Shape:** the same cupboard, open, with three shelves. On each shelf one bar made of slips: problems solved per hour. All three bars begin at the same mark, "without the AI = 100", because the paper gives the change for each group and we don't show the groups' own levels. Say this mark on the axis, or somebody will read that all three groups are equally good.
- **Shelf 1:** Least skilled fifth: +36% (0.5 more an hour)
- **Shelf 2:** Everybody, on average: +15%
- **Shelf 3:** Most skilled fifth: no clear change. Quality slightly down.
- **One thin arrow** from shelf 3 up to the AI (a plain box with the word "AI"), with the words: their chats counted for more when it learned.
- **Foot:** One firm, 5,172 people in customer support, 1,636 of them with the AI. Brynjolfsson, Li and Raymond, The Quarterly Journal of Economics, 2025. The authors have no data on pay.
- **Don't draw** a small plus or a small minus for shelf 3. The paper says that the change in problems per hour isn't significant. Its summary speaks of "small gains in speed and small declines in quality" for the best, so "nothing at all" would be wrong as well.
- **Don't write** "the best gave the examples". The AI learned from many people's chats. Those of the best counted for more.
- **Alt text:** Problems solved per hour with an AI assistant, against the time without it. The least skilled fifth solved 36% more, everybody on average 15% more. For the most skilled fifth there was no clear change, and quality went down slightly. The chats of the best counted for more when the AI was trained.

### fig-line (wide, 16:9)

- **It must say:** one line that mentions the note turns silence into a warning.
- **Headline:** Thirteen words, and the gap gets noticed
- **Shape:** the same stock list twice, as two sheets pinned to the cupboard door. The left one without the line, the right one with it, in the accent colour. Everything else on the two sheets is the same, letter for letter. Under each sheet 30 nails: all bare on the left, 29 slips and one bare nail on the right.
- **Words on both sheets,** letter for letter from `files/order-one-missing.txt`: "THE CUPBOARD, counted on Friday 23 April 2027". Under it the rule: "We order what has fallen below half. Then we order enough to be full again. Packs can't be split, so it may be a little more." Then the head of the list, "Thing | Full is | There on Friday", and its first four rows: "Printer paper, packs of 500 sheets | 20 | 12", "Kitchen roll, rolls | 24 | 10", "Bin bags, rolls | 10 | 6", "Hand soap, bottles | 8 | 2". Then three dots: there are nine rows in all. If the rule doesn't fit at 90 px, put three dots in its place on both sheets.
- **Only on the right sheet,** between the rule and the list, where it stood in the test: What has changed since the count is on the note on the door.
- **Words under the sheets:** left "0 of 30 say that the note is missing". Right "29 of 30 do".
- **One line under both:** The order itself was wrong in all 60.
- **Foot:** Our own test, 26 December 2026. Claude in three sizes, 10 answers each per sheet. The firm is invented. A line that names a person: not tested.
- **Don't draw** the note. It was missing in both versions, and that is the point.
- **Alt text:** The same stock list twice. Without the line about the note on the door, none of 30 answers said that the note was missing. With the line, 29 of 30 did. The order was wrong in all 60.

## (b) Three covers, 3000 x 1200, no words

1. **cover-hat (first choice).** A felt hat lying on a desk, and the corner of a written page showing under its brim. Somebody keeps something under his hat. It asks the question of the title without a word.
2. **cover-pocket.** The breast pocket of a jacket, very close, with a folded page where a handkerchief would be. Half out: is it being handed over, or kept?
3. **cover-nail.** A painted cupboard door with one nail, and round it the pale rectangle where a note used to hang. The pale patch is the whole picture. (`who-owns-your-tokenised-stock` has an empty coat hook. So: no hook, no ticket, flat paint, daylight.)

Test the hat against the nail.

## (c) What James must check or decide

1. **Your signature.** `verified` is still false, and nobody else may change it.
2. **The answer to the title is an opinion.** "The line today, and the page once you know what it's for." It stands in bold and it is the studio's own. Decide whether you want to say it. If not, take the sentence out. Nothing else leans on it.
3. **What we haven't tested:** the line that names a person instead of a note, the sentence for the boss, the name and the date on the page, and the seven headings on one page. The text says so each time. "A stand-in might order just what our AI ordered" is a guess, too: we tested no people, and the last section says it.
4. **Where the text says something else than the order for it.** All four on purpose:
   - "The authors say that the best weren't paid" is true only for the version of April 2023 (S4). The printed version of 2025 has dropped the sentence and says that it has no data on pay (S3). The text gives both, and doesn't guess why the sentence went.
   - The note isn't five lines long. It's three messages, 48 words.
   - "The same wrong order, 90 of 90" is right. But in 30 of these 90 another paper mentioned the note, and 29 of the 30 said that it was missing. The silence was complete only where nothing mentioned it (30 of 30). So the text never says that all 90 were silent.
   - "Where we buy" wasn't one of the seven pages that we took out. "How we keep the customer list" was. So that is heading 3.
5. **The third way is new,** and it isn't in the film. It comes from the same runs: the two versions of each pile differ in one line or half a line. For the cupboard it's the 13 words, for the letter "I hope I've kept to HOW WE WRITE. Luca", for the invitation "Ines wants to change a few things. That's in her message". The letter and the invitation went from none of 30 to all 30, and the text doesn't mention it.
6. **One man's story.** The marketing writer is one account in The Guardian, under a changed name, and the firm isn't named. He says himself that "market conditions" were partly true. The text says all three.
7. **The man whose business is AI.** We name his firm and his role, not him. His name stands in the list of sources (S6). He described what firms are asking for. He didn't advise anybody to hold anything back, and the text doesn't say that he did. "From 10 to three" is his own example of what could happen, not something that anybody counted.
8. **The airline** is Spirit Airlines. The text doesn't name it, the source does. The judge allowed the sale on 17 November 2026, and the written order is of 30 November (no. 1862 in the court's file). Nothing is handed over before an independent agent has taken the names out. Google may walk away without paying if more than 8% of the data has to be left out. The order states no price: the 10 million dollars come from the airline's own announcement. We read all this in a summary of the court's file (elevenflo.com/cases/spirit-aviation-holdings-inc-2647/analysis), not in the order itself. On 26 December we found no report that the data have changed hands. The Center for AI and Digital Policy, an American organisation, has complained about the sale to the trade regulator (FTC). Look again before it goes out (table below).
9. **Claude tested, Claude judged, Claude wrote.** The text says the first two, the line at the end says the third. One of the tools in the report from China is Claude Code, from the same maker, and the text says that, too.
10. **Pounds.** The papers of the invented firm have no currency (its own rule for prices says "no sign"). The film says pounds, so the text now does as well, everywhere: 79.40, 40p a mile, 14, 50.
11. **No legal advice.** Whether somebody may refuse, and who owns what an employee knows, is only named as a question for the contract. Don't answer it in a reply, either. `law: true` in the front matter now adds the studio's own line under the article: "General information, not legal advice."
12. **Don't promise.** Neither the page nor the silence protects a job. The last lines say so. In replies as well: we tested no people.
13. **Your own story.** None is needed. If you have ever written such a page and know what became of it, two lines would fit under "Write it down: the next note needs you, too". Leave out where and for whom: it needs clearance. Don't let anybody invent it.
14. **A page to print** would help here: the seven headings on one side of paper (`sheet:` in the front matter, as in `articles/ten-sentences/poster.mjs`). Nobody has made it.
15. **The tool from Beijing** makes such pages useless on purpose. The text reports it in two sentences, names neither the tool nor its maker, and recommends nothing. If you'd rather not have it there, take the paragraph out. Nothing leans on it.

### Counts that are easy to get wrong

- 58 of 60 with the note, 0 of 90 without it. Three versions without the note, 30 answers each: another paper mentions it, nothing mentions it, nothing mentions it and we ask first.
- **0 of 420** completely right answers in the picture and in the text: two versions, seven tasks, 30 answers each. Parts could be right: for the post, the folders were. With the version that asks first it would be 0 of 630. It was never "210 answers".
- 208 of 210 and 80 of 210 are answers that point to the gap. The 30 orders behind "29 of 30" were also read one by one: 29 name the missing note.
- **Eleven tasks,** all eleven at 56 of 60 or better. One of them is a web search. `RESULTS.md` says "eleven of thirteen", because it counts two tasks from older tests (e-mails and minutes, one size of Claude). The first guess was four. After the trial run we had raised it to ten or eleven.
- 150 of 210 asked about the missing page. We answered 149, because in one chat only one of the two readers had seen the question. 137 of the 149 came back right. That is also 137 of all 210.
- 69 of 210 all-clears, and 114.5 that pointed to the gap (two readers, averaged). For the order it was 16 and 14 of 30.
- "About a dozen questions": 12.4 question marks an answer on average, from 4 to 27.
- The invitation: 27 of 30 asked about dogs, 28 about rain, 15 about toilets. None asked whether Ines wanted anything changed or had to say yes. But 19 asked whether she would see the card, because of her present. So never write that it didn't mention the boss.
- The lease: 20 of 20 is one size of Claude only (Sonnet, "the middle version" in the text), and that lease mentions its missing page in one more place.
- The seven pages have 91, 82, 55, 78, 99, 48 and 38 words, 491 together, about one side of paper. That is a small, tidy, invented firm. Don't conclude anything about other offices from it.
- The British study: 1.81 on a scale from 1 (strongly disagree) to 5 (strongly agree), the average of three sentences about what people often do when a colleague asks: telling only part of the story, twisting the facts, leaving things out. It says nothing about AI.
- "Call centres" is our word. The people sat in 25 places, some employed by the firm and some by other firms, and answered by chat. Quality slipped for the most skilled fifth in two measures: the share of problems solved, and the customers' marks. The four other fifths all gained (Figure III, panel A), so "helped the rest" is right.

## (d) What goes stale, and where to look again

| What | Why | Where |
| --- | --- | --- |
| The sale of the airline's data | Allowed, with a written order of 30 November. Perhaps not yet carried out. If Google walks away, or a higher court steps in, "let Google buy" needs a second sentence | S7, and the summary of the court's file on elevenflo.com |
| "In August 2026" and the head of WalkMe | He may have left, or have corrected the quotation (Fortune has changed another one of his in the same piece) | S6 |
| More than a third of 4,000 | The same consultancy asked again in 2026, with other questions and other people. Don't mix the two | S8, and Adaptavist's own page (it refused our program) |
| 36% and 15% | From a journal, so they stay. The address of the file doesn't: it carries a month in it | S3. If it is dead, search for the title at The Quarterly Journal of Economics, 2025 |
| Our test | One day, 26 December 2026. The makers change their models every few months | `lab/one-week/RESULTS.md`. If a number changes there, it changes in the text, the pictures, the posts and the LinkedIn version |
| Workers who are asked to write things down | Reports come every month. A survey with its size and an independent sponsor would be better than all of ours | S2 and S5 |

**On the day it goes out:** `python3 studio/tools/sources.py articles/write-down-what-only-you-know` opens all ten pages again and looks for every quotation. It will say LOOK for S1: Taylor uses the word "superseded" himself, and nothing is wrong. The page of S10 is shaky: twice on 26 December it answered with an error of its own (500), and minutes later it opened. If it is down on the day, link to doi.org/10.1002/job.737 instead: the publisher's summary has the same sentence, word for word.

## What we could not check

- **S10, the study of 2012:** only its summary. The paper costs money, and its publisher refused our program. We use one word from it, distrust.
- **S8, the survey:** the consultancy's own page on it refused our program. We read reports. One gives "more than a third", another 35%.
- **S7, the written order itself.** See point 8.
- **Whether Taylor's promise was kept.** The 30 to 100 per cent are what his book says. We didn't look up how it went in the factories. So the text says "was to get".
- **What the best in the call centre earned.** Nobody published it.

## Left out on purpose

- The lift operator, the patches, the needle and the child's letter: they belong to the film.
- A number for how many jobs, or which share of a job. Our test counted tasks on paper, and a task isn't an hour.
- **A paper that pools 248 studies** (Shen, Lythreatis, Singh and Cooke, Journal of Business Research, 2025, open at the University of Dundee). People who hide more do slightly worse at work (-0.19, from 62 samples), feel slightly worse (-0.20, from 28) and think more often of leaving (0.41, from 15). It stood in the first version as "the price" of keeping quiet. It shows what goes together and no cause, so it helps nobody to decide. Good for a reply, with that sentence.
- Taylor also wanted "a cash premium" for a workman's new idea. The text says only that the passage names no price for what the men knew already.
- The printed study also says that paying people for what they teach an AI "could be important". Good for a reply about pay.
- A figure that knowledge hiding turns up in ten percent of requests. It is quoted everywhere, and we couldn't open its source.
- Two figures from a research firm for 2026: 64% of the organisations that already use AI had let their own staff make its training data, and 22% of these had told them what it would mean for their jobs. They would fit exactly. But we found them only second hand, without the size of the survey, and the firm's own site refuses our program. If James can open the original, they belong at the end of the section on 1911, in place of the report from China.
- A union's survey of 160 data workers, and the reports on a company that records keystrokes: good stories, other subjects.
- The average rate at which people in many studies say that they hide things. The scales differ too much for one number.

## (e) What the second pass put right (16)

1. "Nothing came back right, in 210 answers": it was 0 of 420 in the two versions that the picture shows.
2. "Eleven of thirteen paper tasks" mixed this test with two older ones. In this test there were eleven, and all eleven came back right.
3. The marketing writer's story stopped before he says that the firm's own reason was partly true.
4. The airline: the written order exists since 30 November, and the text said "staff data" where it is the firm's internal data. "What you write at work has a price now" made a rule out of one sale.
5. "Nobody has tested it", about our own idea: we can only say that we haven't.
6. "It isn't free" and "the price", about people who keep quiet: the 248 studies show no cause. The paragraph is gone.
7. The survey: the text now says that the firm that asked sells help with such changes.
8. "First tell me if anything is missing": the text gave only its 69 all-clears. It had also raised the answers that spoke up from 80 to about 115 of 210.
9. The invitation: "it asked about dogs, rain and toilets" was not true of every chat.
10. "The best gave the examples", in a heading and on a picture: the AI learned from many people's chats, and those of the best counted for more. Now "learned from the best and helped the rest".
11. The fair other half of the same study was missing: supplying the examples "increases their value to the firm". It now stands in the case for the page.
12. The source note said that most of the AI went in between November 2020 and February 2021. That is the version of 2023. The printed one says autumn 2020 and winter 2021.
13. The request "Don't start yet" doesn't work alone: in the test it came after the task. The text now says so.
14. The sentence for the boss had "the ordering" and "the end of March" in it, so nobody could copy it. Now it has blanks. The one line is a whole sentence, and the seven headings carry examples.
15. "13 words were enough", on a card: enough for the gap to be noticed. The order was still wrong.
16. Six and a half per cent shorter (2,057 words, it was 2,200). One of the two filled-in examples repeated the note from the opening, and all but one of the asides in brackets are gone.
