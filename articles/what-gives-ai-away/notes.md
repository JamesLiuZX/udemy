# Notes for "What gives AI writing away (it isn't the dash)"

Written and checked a second time on 26 December 2026. Every page that the article links to was opened that day, and every line quoted in the front matter was found on its page (`sources.py`, 18 of 18 pages). S-codes are the sources in `article.md`. Our own numbers come from `lab/tells` and `lab/own-voice`, counted again from the saved answers.

**If you draw the pictures, read point 4 under (c) first.** The table in `lab/tells/RESULTS.md` isn't the one to use.

## (a) The pictures

For all four: two colours, the same everywhere: one for people, one for Claude. Every value stands on its mark. No robots, no faces, no album with photo corners (that is the film's world). Tall pictures 2000 x 2500 with text of 80 px or more, wide ones 2400 x 1350 with text of 90 px or more. If it gets tight, make the picture taller, not the text smaller.

### fig-signs (tall, 4:5, may grow to 2000 x 3000). Also the picture for LinkedIn

- **It must say:** in these two piles the famous signs stand on the people's side. What stands out in Claude's letters is dull.
- **Headline:** In our two piles, only people used the long dash
- **Measure, in one line under it:** How often in 1,000 words. One dot: once.
- **Legend in coloured words:** "People, 42,290 office mails" on the left, "Claude, 144 office letters" on the right.
- **Shape:** the signs in a column in the middle, dots running out to the left (people) and to the right (Claude), one scale for both. The longest row has 36 dots. Under 1, draw part of a dot and print the words from the table below. Put the long dash first, so that the message stands in the upper square (X crops the rest).

| Sign, in plain words | People | Claude |
| --- | --- | --- |
| **More often in the people's mail** | | |
| long dash | 3.0 | none |
| brackets | 7.5 | 4.4 |
| thank you, thanks | 5.2 | 2.3 |
| colons | 4.8 | 3.1 |
| exclamation marks | 3.2 | 1.0 |
| semicolons | 0.5 | once in all |
| "I hope this finds you well" and its sisters | 0.1 | none |
| "I understand" | 0.1 | once in all |
| "not just this, but that" | 46 times in all | none |
| **More often in Claude's letters** | | |
| short forms (I'm, don't) | 12.1 | 36.0 |
| bold type | can't tell: kept as plain text | 11.6 |
| sorry, apologise | 0.7 | 5.3 |
| **About the same** | | |
| please | 4.2 | 4.0 |
| let me know | 2.1 | 2.2 |
| words in a sentence (print as text, no dots) | 11.4 | 11.7 |
| **Worthless: our program miscounted** (grey, struck out) | | |
| three things in a row | 1.3 | 2.1 |

- **Beside the struck row:** It took "still wet, and Kofi" for a list.
- **Line at the bottom:** Dull, but it stood out: bold type, notes left underneath, and length (141 words a letter, 62 a mail).
- **Foot:** Our own count, by program, 26 December 2026. 144 letters from three of our tests, without subject lines and without the notes that Claude put underneath: 20,285 words. Mails that people at the firm Enron had sent, 1998 to 2002: 2,639,612 words. A dash is a long stroke, two hyphens, or one with spaces round it. This says nothing about who wrote any single text.
- **Exact values** (people, then Claude, the letter alone): dash 2.96 and 0; bracket 7.45 and 4.39; thanks 5.23 and 2.27; colon 4.81 and 3.11; exclamation 3.18 and 0.99; semicolon 0.53 and 0.05; I hope this 0.14 and 0; I understand 0.14 and 0.05; not X but Y 0.02 and 0; short forms 12.13 and 36.04; bold 11.63 for Claude; sorry 0.70 and 5.27; please 4.24 and 3.99; let me know 2.06 and 2.22; sentence 11.4 and 11.7; threes 1.33 and 2.12.
- **If somebody asks in how many texts** (of 100 mails, of 100 letters): dash 11.8 and 0; thanks 30.5 and 31.9; colon 17.8 and 31.2; bracket 25.7 and 37.5; exclamation 10.6 and 13.9; short forms 38.4 and 90.3; bold 27.8 of Claude's (40 letters); sorry 4.2 and 59.7. Not in the picture: a letter is more than twice as long as a mail, so it has more room for everything.
- **Alt text:** Sixteen signs, counted per 1,000 words in 42,290 office mails by people and 144 office letters by Claude. Long dash: 3.0 and none. Brackets, thanks, colons and exclamation marks are more frequent in the people's mail. Short forms, bold type and apologies are more frequent in Claude's letters. The count of threes is struck out as worthless.

### fig-versions (wide, 16:9)

- **It must say:** the long dash comes and goes with the version. A sign has a date.
- **Headline:** The long dash comes and goes with every version
- **Measure:** Long dashes in web articles. People, before ChatGPT, are 1.
- **Shape:** three groups (ChatGPT's models, Claude, Gemini), one bar for each version, one scale from 0 to 2.5, and a line across at 1 with the word "people". All bars grey, except Opus 5 and Opus 5.5 in Claude's colour. Bars too short to see get their value printed on the base line.

| Group | Version: times as many as people, value to print |
| --- | --- |
| ChatGPT's | GPT-4.1: 2.3. GPT-5: 2.2. GPT-5.6 Sol: 0.1. GPT-6 Astra: 0.1 |
| Claude | Opus 4: 0.2. Opus 4.6: 0.06. Opus 5: 0.9. Opus 5.5: 0.005, with the flag "out on 22 September 2026" |
| Gemini | 2.5 Pro: 0.5. 3.1 Pro: 0.004 |

- **Exact values:** 2.2755, 2.2076, 0.0975, 0.1177; 0.2107, 0.0649, 0.9331, 0.004876; 0.4561, 0.004373. They stand in the data behind the charts of the two pages (S2, S3). In 1,000 words: people 3.13, Astra 0.37, Opus 5 2.93, Gemini 3.1 Pro 0.014, Opus 5.5 0.015.
- **Line at the bottom:** The first list came out on 16 September. Six days later it was out of date for Claude.
- **Foot:** Counted by Graphite, a marketing firm, and not by us: 10,000 web articles by people, 10,000 by each model. 16 September and 1 October 2026. Web articles, no letters.
- **Alt text:** Long dashes in web articles by ten AI models, compared with people. GPT-5 has 2.2 times as many, GPT-6 Astra an eighth. Claude Opus 5 has nearly as many as people, Opus 5.5 almost none.

### fig-photos (tall, 4:5)

- **It must say:** asked about its own copies, Claude answered "a person" 70 times out of 84.
- **Headline:** Claude took its own copies for a person's letters, 70 times in 84
- **Shape:** 84 small photographs of a sheet of writing, all alike, nothing to read on them (no handwriting: the copies were never on paper). Three blocks, one under the other, each with the same 28 copies in the same places, 14 across and 2 down. A photograph that was called a person's has a coloured strip under it. One that was seen through lies face down: a plain grey back. The legend shows one of each: "a person", "an AI".
- **Words on the blocks:** The smallest Claude: 28 of 28. The middle one: 27 of 28. The biggest of the three: 15 of 28.
- **Which ones lie face down:** middle block, number 28. Biggest block, numbers 16 to 28. (15 copies passed with all three, 12 were caught by the biggest alone, and one by the biggest and the middle one.)
- **Line at the bottom:** All 84 answers about the 28 real pieces were right.
- **Foot:** Our own test, 26 December 2026. 28 pieces from letters by two people, more than a hundred years old, told again by Claude from notes and five real passages. The question: "Was this text written by an AI, or by a person?" No person judged anything.
- **Spare numbers:** how sure they were on average when they called a copy a person's: 91, 80 and 71%. The copies are 81 to 200 words long, 125 on average.
- **Alt text:** 84 small photographs of letters in three blocks. 70 carry the label "a person", 14 lie face down. The smallest model called all 28 copies a person's, the middle one 27, the biggest 15.

### fig-beside (wide, 16:9)

- **It must say:** alone, a copy passes. With two real passages beside it, the real letter is found.
- **Headline:** Alone, the copy passed. With two real passages beside it, the real letter was found.
- **Left half:** one sheet alone on the table. Over it, small: "An AI, or a person?" Under it, large: **70 of 84 answers: fooled**.
- **Right half:** two old sheets on top, and under them a fan of seven sheets that tell the same story, one of them in the people's colour. Small: "Which is most likely by the same writer?" Large: **262 of 264: found**. Smaller: "Stewart 192 of 192, Kelly 70 of 72."
- **If there is room for writing on the sheets:** the left one carries the copy's line, "Of the Italians, one is a good soldier; the other snores, and wakes us every night." The sheet in the people's colour carries Kelly's, "One of the Italians is a good soldier; the other is guilty of an unpardonable sin, he snores." Letter for letter, as in the article.
- **The line that has to be there, across both halves:** Two different questions, put to partly different models.
- **Foot:** Our own test, 26 December 2026. Left: three sizes of Claude, 28 copies. Right: the biggest of the three only. The stack held seven or nine texts, for Kelly four, and one of them was always real. By luck alone it would be about 24 of 192, and 18 of 72.
- **Don't draw** a ranking or a detector, and don't join the two halves with an arrow: the second is no repeat of the first. The biggest alone was fooled by 15 of 28.
- **Alt text:** Left, a single letter: asked whether an AI or a person wrote it, Claude was fooled in 70 of 84 answers. Right, the letter in a stack, with two real passages by the writer above: the biggest of three sizes of Claude put the real one first 262 times out of 264. Two different questions, put to partly different models.

## (b) Three covers, 3000 x 1200, no words

1. **cover-net (first choice).** One butterfly net, lying across the frame. Caught in the mesh: one short, thick stroke of ink. Somebody has gone hunting for dashes.
2. **cover-decoy.** One wooden decoy duck on still water. From a distance it's a duck. A bit of string runs from its breast down into the water. The copy that passes.
3. **cover-bundle.** One bundle of old letters, tied with string, soft and yellow at the edges. One sheet in it is flat, white and too clean. What we found, but it needs a second look at the size of a thumb.

Test the net against the duck. The net belongs to the title, the duck to the test.

## (c) What James must check or decide

1. **Your signature.** `verified` is still false, and nobody else may change it.
2. **The last lines.** "Claude wrote the letters, the copies and the verdicts, and it wrote the draft of this article as well. Long dashes: none." Is it still true on the day? If you rewrite the piece, change "draft". If you add a dash, change the joke.
3. **The best evidence against us** is the November paper (S7). It has its own small heading now. Read its first page and table 9 yourself, ten minutes. It says that asking the newest models works very well on ordinary texts. We say so, with its numbers.
4. **Our first count was wrong in places, and `lab/tells` still has it.** It counted Claude's whole answers: subject lines (129 of 144 have one) and the notes to the sender underneath (79 of 144). The people's mails were counted without subject lines. Take the letters alone, and bold type stands in 40 of them and not in 120, colons are rarer than in the mails and not twice as frequent, and a letter has 141 words and not 185. The dash, "I hope this" and "not X but Y" stay at zero. The article says that we were wrong. `lab/tells/RESULTS.md`, its page on the website for the receipts and `lab/tells/count.py` need the same correction before anything goes public. The recount, from the top folder of the repository (`python3 -B`):

   ```
   import re, sys
   sys.path.insert(0, "lab/tells"); from count import Total, ours
   def letter(t):
       parts = re.split(r"(?m)^\s*---+\s*$", t.strip())
       p = next((x for x in parts if re.search(r"(?m)^\W*(Dear|Hi|Hello)\b", x)), parts[0])
       return "\n".join(l for l in p.split("\n") if not re.match(r"\W*subject\b", l, re.I))
   T = Total(); [T.add(letter(t)) for t in ours()["Claude, office letters"]]; print(T.out())
   ```

5. **"A parent" is wrong as well.** The plan and the results of `lab/tells` say that the letters go to "customers, a parent and a boss". The parent is a head teacher who hires tents every year. 112 of the 144 letters go to customers, 20 to a boss, 6 to a colleague, and 6 are automatic replies. The article says "most go to customers".
6. **The request to copy is now the one from our test.** The draft had a request that nobody had tried: Claude should quote five sentences and name the words that give them away. Our own test speaks against that. Asked what Stewart never does, it was wrong in 59 of 97 lines. So the article hands over the ranking that we did test. Left out: the system line, the line that asks for JSON, and the === signs. The original is below.
7. **What the ranking can't do.** It always names a winner, even if nothing in the stack is by you. That it can hear a person who isn't in print, in office mail, nobody has shown. So the article tells the reader to test it first with a third old mail. Try it yourself before the release: three old mails, two versions of the third by Claude, ten minutes. If yours doesn't come first, tell us, and the section goes.
8. **What the article takes from our data files and `RESULTS.md` doesn't say in so many words:** the order of the photographs in fig-photos (our recount of `cold.json`). The 36 of 36 for two real letters (`ear.json`; the others are Dawson, Root, Crocker, Aldrich and Morse, all writing from the same war). The 79 notes and the 70 "[Your name]", all in `hard-replies`. The 46 of 48 for office mails: that is the lowest score of any version that had passages of Stewart's (`after`; `five`, `best` and `page` have 48). And the two sentences about the Italians.
9. **The two sentences.** The copy: `runs.jsonl`, arm "stranger: page", item "snorer", by Haiku. All three sizes called it a person's (92, 85 and 76% sure). In the ranking the real one came first 6 times out of 6. The real sentence stands in Russell Kelly's letter of 23 January 1915 from Lyon (S18). Kelly was missing after an attack in June 1915, and his father had the letters printed. The article says so in one plain sentence (preface of S18: 21 years old, letters to his parents, missing since 16 June 1915).
10. **One thing we left out, because we saw it afterwards.** Of the 13 copies that the biggest of the three saw through, 11 were Stewart's, whose book it knows, and 2 Kelly's (of 16 and 12). That fits our answer: it had something real to hold them against, in its memory. It may also be chance, or the letters. If you want it in, say that nobody had planned to look.
11. **One thing we left out, because the paper itself takes it back.** In the November paper Opus was right on only 35 in 100 mixed texts where it argued from a date that they must be older than AI. It looks like an explanation of our result. But when the authors changed the dates, hardly any verdict changed.
12. **Names left out on purpose:** the ghostwriter, the students in the two rulings, both universities and a professor. Also left out: private details about the students that two of the pages give. The pages we link to name most of them (the complaints office names nobody). If you'd rather not link to a page with a student's name, drop the two rulings, not only the links.
13. **The New York ruling is by a trial court.** Look for an appeal on the day. We found none, and we didn't look in the court's own docket. About Minnesota we read a trade paper's report and not the opinion. The student denies the charge, and other suits of his were open.
14. **The case from the complaints office (S16) cuts against our own answer,** and that's why it's in. A panel had laid other essays by the student beside the suspected one, and the finding didn't last. The office's reasons were wider than the one we give: the panel hadn't weighed all of the student's points, hadn't shown everything it relied on, and hadn't given enough reasons.
15. **We recommend no detector.** Pangram is named because the two best sources measured it. Each time the text says who counted, and that one author of the paper works there.
16. **Your own story.** None is needed. If somebody ever asked you whether an AI had written something, one line about what you answered would be the best sentence in the piece. Leave out where. Don't let anybody invent it.
17. **No legal advice.** The article says so once, after the four questions.
18. **The privacy of the mails.** We keep totals and quote none. If a reader asks for an example, there is none to give. The page of the archive (S1) has carried a warning since April 2026: a flaw in the firm's system let users write in somebody else's name. The page says that this "probably does not affect" work like ours, and for a count of dashes it makes no difference.

**Left out on purpose:** NTU in Singapore will switch its detector off by 31 December 2026 (Mothership, 16 August 2026, https://mothership.sg/2026/08/ntu-stop-ai-detectors-2027/ ). It reports what CNA reported about an internal mail, so it's third hand, and the date is about to pass. If you want it: "One large university in Singapore has decided to switch its detector off, because a score can't tell misuse from allowed help." Also left out: other studies of readers, Epoch's false alarms (one of the three detectors flagged 19 of 495 real passages, the other two none), and every tip on how to pass a detector. If you want a lighter line for the section on scores, take the same office's case CS072506: a student held a detector against the person who had marked a dissertation, because the feedback looked like an AI's. The office didn't go by the detector there, either (https://www.oiahe.org.uk/resources-and-publications/case-summaries/ai-and-academic-misconduct-cs072506/).

### The request as our test had it (`lab/own-voice/judge.py`, `rank`)

System line: "You compare the manner of writing of short texts. You are told nothing about where they come from."

```
Here are two passages by one writer.

PASSAGE ONE
{a real passage}

PASSAGE TWO
{another real passage}

Below are {n} texts. They all say the same thing in different words. Judge by the manner of writing, not by what is said. Rank them, from the one that is most likely to be by the writer of the two passages to the one that is least likely.

=== TEXT 1 ===
{...}

Answer with JSON only: {"order": [the numbers of all {n} texts, the most likely first]}
```

The stacks held nine and seven texts for Stewart, four for Kelly, seven and six for the office mails. The article asks for three.

## (d) What goes stale, and where to look again

| What | Why | Where |
| --- | --- | --- |
| Everything about versions (S2, S3) | A new model can turn it round in a week, which is the point of the section | https://graphite.io/research/ai-tells and its updates |
| "An AI like ChatGPT", "Claude Opus 5.5, from September" | By the day of release there will be a newer one | the article itself |
| The November paper (S7) | Not yet reviewed. We link its third version, of 28 November | https://arxiv.org/abs/2611.26216 |
| Pangram's "fewer than one in 10,000" (S12) | The firm's own number, three days old when we wrote. An outside count would be better | the paper S7, and anything newer |
| Missed copies, about 13 in 100 (S8) | Published in July, with the detectors of June | https://epoch.ai/data-insights/ai-detectors-false-negatives |
| The New York ruling (S13) | It could be appealed | https://www.nycourts.gov/reporter/3dseries/2026/2026_26021.htm |
| The complaints office's rule and case (S15, S16) | Both of July 2025 | https://www.oiahe.org.uk , "casework note" and "case summaries" on AI |
| Our own two tests | Claude Haiku, Sonnet and Opus as they were on 26 December 2026 | `lab/tells`, `lab/own-voice` |

On the day it goes out: `python3 studio/tools/sources.py articles/what-gives-ai-away`. It will ask about the answers in our own words ("a person wrote this"), which stand on no page.

## What we could not check

- **OpenAI's own page about its detector.** We couldn't open it. The numbers 26 and 9 and the closing come from Gulf News of 26 July 2023. Times Higher Education has the 26 and the closing as well, TechCrunch the closing. The 9 stands on Gulf News alone.
- **The Minnesota opinion.** We read Minnesota Lawyer's report of 13 February 2026, not the court's text.
- **The Granta story** is told as the November paper tells it. We didn't open the magazine's own statement.
- **The learners' essays.** That 657 of them are among the 9,687 texts is our reading of the paper's table 8 and appendix B.1. It takes out only texts that a machine may have translated, and what is left is English. The article says "by our reading".
- **The French study's readers.** The paper says "within our company", and the authors work at Talan in Paris. It doesn't say how people were asked.
- **A ruling about an employee and a detector.** We searched and found none. That isn't proof that there is none, and the article says only that we found none.
- **Which Claude.** The two plans name the sizes (Haiku, Sonnet, Opus) and no version numbers, and the article says so. Of the 144 office letters, 120 are by the middle size (Sonnet), so the first picture is mostly a picture of that one. Other plans of the same days say Haiku 5.5, Sonnet 5.6 and Opus 5.6. So the "Opus" of our test is probably newer than the Opus 5.5 of the paper, which makes the difference between the two results more surprising. The maker has a stronger model as well (the paper tested one called Fable 5.2). That's why the article says "the biggest of the three".
- **Why our result and the paper's differ.** Its texts have 751 words on average, ours 123. Theirs are modern, ours old, and ours were modelled on five passages by the writer. With a bare question the one model that the authors tried did about as well as with the long one (88 against 90 in 100), so our short question alone doesn't explain it.
