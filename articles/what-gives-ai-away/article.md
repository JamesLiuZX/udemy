---
title: "What gives AI writing away (it isn't the dash)"
titles:
  - "We hunted for long dashes and found people"
  - "144 letters by an AI, and not one long dash"
  - "An AI read its own copy and said: a person"
dek: "We looked for the famous signs in an AI's letters, and in old office mail by people. Then we asked the AI about its own copies. What that means if you suspect a text, and if you're about to send one."
lane: ai at work
shape: test
verified: false
cover: cover-net
covers: [cover-decoy, cover-bundle]
portrait: fig-signs
teaser: "144 office letters by an AI: not one long dash. 42,290 office mails by people, most from 2000 and 2001: a dash in about one in eight. In a few hours: what does give AI writing away, what an AI says about its own copies, and four questions to ask before you accuse anybody."
quotes:
  - {kind: proof, picture: fig-photos, text: "\"Of the Italians, one is a good soldier; the other snores, and wakes us every night.\" An AI wrote that. We asked three sizes of Claude who had. A person, said all of them. 70 of 84 such answers about AI copies were wrong. The smallest model was wrong every time, and 91% sure."}
  - {kind: idea, picture: fig-beside, text: "Five short passages were enough for an AI to make a copy that passes. With two more beside it, the real letter came first, 262 times in 264. That's what gave AI writing away in our test: something real to hold it against."}
  - {kind: news, picture: fig-versions, text: "On 16 September a marketing firm published the habits of nine AI models. Six days later the next version of one came out, with 99% fewer long dashes. If you keep a list of signs, look at its date."}
  - {kind: limit, text: "What our two tests can't tell you: what people notice. Every judge in them was an AI, and so was every forger. And where it found the real letter, there was one to find. On your desk there may be none."}
  - {kind: praise, text: "The clearest sentence we read about accusing somebody of using AI is by the office that hears students' complaints in England and Wales: \"The responsibility is on the provider to prove that the student has done what they are accused of doing, not on the student to disprove it.\""}
allow: [Graphite, Granta]
sources:
  S1: {what: "The Enron mails, Carnegie Mellon University: mail of about 150 people, mostly senior management, made public by the Federal Energy Regulatory Commission during its investigation", note: "Private mail of real people. Our program read the archive once and kept totals only", url: "https://www.cs.cmu.edu/~enron/", lines: ["It contains data from about 150 users, mostly senior management of Enron", "This data was originally made public, and posted to the web, by the Federal Energy Regulatory Commission during its investigation", "please be sensitive to the privacy of the people involved"], accessed: 2026-12-26}
  S2: {what: "Graphite, AI Tells, 16 September 2026: 10,000 web articles by people, from before ChatGPT, and 90,000 by nine AI models on the same subjects", note: "Graphite is a marketing firm. Long dashes compared with people (people = 1): GPT-4.1 2.28, GPT-5 2.21, GPT-5.6 Sol 0.10, GPT-6 Astra 0.12, Claude Opus 4 0.21, Opus 4.6 0.06, Opus 5 0.93, Gemini 2.5 Pro 0.46, Gemini 3.1 Pro 0.004. These stand in the data behind the page's chart; the text gives an eighth for Astra and about the human rate for Opus 5. The families are ChatGPT's models, Claude and Gemini", url: "https://graphite.io/research/ai-tells", lines: ["Between the two latest versions of each model family, 55% to 72% of tells are unique to one version", "Claude Opus 5 uses them at about the human rate", "GPT-6 Astra uses em dashes about one-eighth as often as human writers", "we do not recommend classifying authorship based on individual tells", "For this task, we recommend using an AI detector"], accessed: 2026-12-26}
  S3: {what: "Graphite, AI Tells: Opus 5.5 Update, 1 October 2026: the new Claude, released on 22 September, has 0.015 long dashes in 1,000 words, against 2.92 for the one before", note: "The same firm. It still finds 2,548 habits in the new version, 4% fewer than in the old one", url: "https://graphite.io/research/ai-tells-opus-5-5-update", lines: ["On September 22nd, Anthropic released Claude Opus 5.5", "Opus 5.5 uses 0.015 em dashes per 1,000 words, compared with 2.92 for Opus 5, a decrease of 99%", "AI tells change between models and versions, but do not go away"], accessed: 2026-12-26}
  S4: {what: "NPR, here at Georgia Public Broadcasting, 31 October 2026: a ghostwriter whose work sample was flagged by detection software", note: "The client confirmed the check to NPR, and said that experience and fit had decided. The writer was paid for the sample", url: "https://www.gpb.org/news/2026/10/31/your-writing-was-flagged-ai-what-does-actually-mean", lines: ["I'd written it all myself", "I miss my em dash", "more than 20 years as a professional nonfiction writer", "the results were not the determining factor", "believes the detector results cost her the opportunity"], accessed: 2026-12-26}
  S5: {what: "Kalashnikova and others, TURING: Evaluating Human Abilities to Identify AI-Generated Texts, LREC 2026: 214 people at the French firm Talan, which ran the study, 500 French texts in ten genres, about half of them by people, 7,943 judgements", note: "59.3% right. 43.6% of the AI's texts were taken for a person's, 37.3% of the people's texts for an AI's. The AI texts were made in the middle of 2024, by GPT-3.5, Claude 3, Gemini 1.5, Mistral Small and Copilot", url: "https://aclanthology.org/2026.lrec-1.355.pdf", lines: ["above chance but far from perfect (around 59%)", "37.3% of Human texts mislabeled as AI"], accessed: 2026-12-26}
  S6: {what: "Russell, Karpinska and Iyyer, People who frequently use ChatGPT for writing tasks are accurate and robust detectors of AI-generated text, ACL 2025: 300 English articles, half of them by people", note: "Five practised readers, majority vote: 1 of 300 wrong. Alone, one called 12% of the real articles an AI's, and another found only 59% of the AI's. Table 2 has the detectors as well: an earlier Pangram called 2% of the 150 real articles an AI's. Pangram and GPTZero gave the authors credits", url: "https://arxiv.org/html/2501.15654v2", lines: ["misclassifies only 1 of 300 articles", "individual annotator performance varies"], accessed: 2026-12-26}
  S7: {what: "Desai and others, Frontier models need only one text to unmask its human or AI author, preprint, 19 November 2026, here in its third version of 28 November (University of Maryland, Simon Fraser University and others): 36,427 texts, ten models", note: "Not yet reviewed. One author works for Pangram Labs, which sells a detector and gave credits. Prose judged right, table 9: Claude Opus 5.5 99.3% of the texts by people, 98.6% of those wholly by an AI, 82.4% of those with a person's ideas in an AI's words; Claude Haiku 5.5 96.9, 89.5 and 52.3. Table 8 lists 657 essays by English learners among the texts by people. For the count of false alarms 2,002 texts were taken out because a machine may have translated them, and what was left is English. That the 657 are among the 9,687 is our reading of the tables", url: "https://arxiv.org/html/2611.26216v3", lines: ["it simply asked Claude whether AI had written the story", "just a few months early", "The author was cleared of misconduct", "Based on 9,687 fully human documents, Pangram 4.1 flags none as AI on prose", "The average length for a document in our corpus is 751 words", "Pangram Labs for a credit award"], accessed: 2026-12-26}
  S8: {what: "Epoch AI, AI detectors rarely flag human writing, but sometimes miss AI text imitating real authors, 15 July 2026: 495 passages by 99 well-known writers, 297 by AI models on a plain request, 297 in imitation of a writer after five samples", note: "About 500 words each, detectors as they were in June. Pangram and GPTZero flagged none of the 495, Originality.ai 19. Missed on a plain request: 0.7% at most. Missed after five samples: 30, 32 and 53 of 297, about 13% on average", url: "https://epoch.ai/data-insights/ai-detectors-false-negatives", lines: ["an average of 38 of 297 (~13%) of the resulting passages went undetected", "at most 0.7% across detectors"], accessed: 2026-12-26}
  S9: {what: "Liang and others, GPT detectors are biased against non-native English writers, 2023: 91 essays from an English test and 88 by American eighth-graders, seven detectors", note: "Average false alarms 61.22% and 5.19%. 18 of the 91 were flagged by all seven", url: "https://arxiv.org/pdf/2304.02819", lines: ["average false positive rate: 61.22%"], accessed: 2026-12-26}
  S10: {what: "Gulf News, 26 July 2023: OpenAI shuts its AI text detector for its low rate of accuracy. By the firm's own numbers it recognised 26% of AI texts and called 9% of people's texts an AI's", note: "We couldn't open OpenAI's own page and rely on press reports. Times Higher Education has the 26% and the closing as well: https://www.timeshighereducation.com/news/openai-shelves-chatbot-text-detector-over-accuracy-concerns", url: "https://gulfnews.com/technology/media/openai-shuts-ai-text-detection-tool-over-low-rate-of-accuracy-1.1690365699838", lines: ["It only properly classified 26 per cent of AI-written content", "mislabeled human-written text as AI 9 per cent of the time", "first released by OpenAI in January 2023"], accessed: 2026-12-26}
  S11: {what: "Karr and others, Why AI Detection Fails for Academic Integrity, University of Notre Dame, version of 13 October 2026: summaries of research papers whose wording an AI had improved were flagged at 38 to 80%, by two detectors", note: "The AI was asked to improve the prose and to make it sound more human, with at least some changes. So it did more than correct the grammar. Unchanged summaries of 2013 to 2015: none flagged", url: "https://arxiv.org/pdf/2608.11256", lines: ["are flagged at 38 to 80%", "detector scores should not serve as standalone misconduct evidence"], accessed: 2026-12-26}
  S12: {what: "SiliconANGLE, 24 December 2026: Pangram 4.2, released the day before. By the firm's own tests its false alarms fell from about one in 7,000 to fewer than one in 10,000", note: "The article says that this number has been criticised as an internal one, and that the paper S6 measured 2% for a much earlier version", url: "https://siliconangle.com/2026/12/24/ai-generated-text-detector-pangram-releases-improved-system-to-catch-newest-frontier-models/", lines: ["fewer than one in 10,000", "an internal metric that does not reflect reality"], accessed: 2026-12-26}
  S13: {what: "Supreme Court of New York, Nassau County (a trial court), 28 January 2026, 2026 NY Slip Op 26021: a university's finding against a student is annulled, and the record has to be cleared", note: "The court didn't decide who had written the essay. The two other detectors had been run by the student's family. The page names the student. We don't", url: "https://www.nycourts.gov/reporter/3dseries/2026/2026_26021.htm", lines: ["without valid basis and devoid of reason", "undermines both the strength and substance of the plagiarism claims", "failed to even consider the Petitioner's evidence in the form of the two AI detections programs"], accessed: 2026-12-26}
  S14: {what: "Minnesota Lawyer, 13 February 2026: the Minnesota Court of Appeals upholds a doctoral student's expulsion, in an opinion filed on 2 February", note: "We read the report, not the opinion. The panel had credited the examiners' eye for AI texts, sources that didn't fit, missing citations and an account that kept changing. The student denies it, and other suits of his were open", url: "https://minnlawyer.com/2026/02/13/u-of-m-ai-cheating-expulsion-upheld-appeal/", lines: ["the panel did not rely on AI-detection evidence", "irrelevant sources that raised concerns about AI use", "repeated excuses, and inconsistent testimony"], accessed: 2026-12-26}
  S15: {what: "Office of the Independent Adjudicator for Higher Education, which hears students' complaints in England and Wales, casework note on AI, July 2025", note: "The provider is the university or college", url: "https://www.oiahe.org.uk/resources-and-publications/learning-from-our-casework/ai-and-academic-misconduct/casework-note-complaints-relating-to-ai-and-academic-misconduct/", lines: ["The responsibility is on the provider to prove that the student has done what they are accused of doing, not on the student to disprove it", "Providers may compare the work under scrutiny to other assessed work previously completed by the student", "It is important to be transparent about which pieces are being considered", "supply copies of any notes or drafts"], accessed: 2026-12-26}
  S16: {what: "The same office, case summary CS072501, July 2025: a student's complaint is upheld after software had flagged an essay and a panel had compared it with others", note: "The university then looked again and found no misconduct. The office names neither the student nor the university", url: "https://www.oiahe.org.uk/resources-and-publications/case-summaries/ai-and-academic-misconduct-cs072501/", lines: ["compared the essay to some other examples of the student", "some of the evidence the panel relied on had not been shared with them", "it decided that there had not been any academic misconduct"], accessed: 2026-12-26}
  S17: {what: "Elinore Pruitt Stewart, Letters of a Woman Homesteader, Boston, 1914, at Project Gutenberg: letters to a friend, from 1909 on", note: "Out of copyright. In our test: sixteen pieces from this book and her second one, Letters on an Elk Hunt, 1915", url: "https://www.gutenberg.org/cache/epub/16623/pg16623.txt", lines: ["The thing I have done is to marry Mr. Stewart"], accessed: 2026-12-26}
  S18: {what: "Russell A. Kelly, Kelly of the Foreign Legion, New York, 1917, at Project Gutenberg: letters home. The room in Lyon, 23 January 1915", note: "Out of copyright. An American who was missing after an attack in June 1915. His father had the letters printed. In our test: twelve pieces about daily life, without the dead and the wounded", url: "https://www.gutenberg.org/cache/epub/57453/pg57453.txt", lines: ["the other is guilty of an unpardonable sin, he snores"], accessed: 2026-12-26}
---

We had a program count the long dashes in 144 office letters by Claude, an AI like ChatGPT. There were none.

Then it went through 42,290 office mails by people, most of them from 2000 and 2001. About one mail in eight has a long dash.

In these two piles, whoever hunts for dashes finds people.

It would be a nice party trick, if nobody got hurt.

In October 2026 [a ghostwriter who has written for a living for more than twenty years](S4) told American public radio that software had flagged her work sample as an AI's. She says she wrote it all herself, and believes the software cost her the job. The client says that other things decided.

Now she writes differently. ["I miss my em dash"](S4), she said. That's the long one.

So what does give AI writing away? No single sign that we could find. In our own test, it was something real to hold the text against.

## A dash doesn't prove a person, either

We counted on 26 December 2026, and generously: the long stroke itself, or what people type for it, two hyphens or one with spaces around it. Claude's letters had none of the three.

They come from three of our tests. Most go to customers, and nobody had asked for a style. The mails are [from Enron](S1), an American firm whose private mail was made public in an investigation. We kept only totals.

![Every sign that we counted, per 1,000 words, in both piles. "I hope this finds you well"? Not once from Claude. Our own count, 26 December 2026.](fig-signs)

So don't turn it round. When Claude told old letters again for another test of ours, 6 of 12 answers had a dash. Our piles are also twenty-five years apart, and a customer gets another sort of letter than a colleague.

## A list of signs can be out of date in six days

The dash had earned its bad name. Graphite, a marketing firm, compared [90,000 web articles by nine AI models with 10,000 by people](S2). ChatGPT's GPT-5 used more than twice as many long dashes as the people, the later GPT-6 Astra about an eighth as many. Claude went up and down like a lift.

![Long dashes in web articles, version by version, compared with people. Counted by Graphite, a marketing firm.](fig-versions)

Graphite published that on 16 September 2026. Six days later the next Claude came out, and [its dashes were down by 99%](S3).

An AI's habits [don't go away, they change](S3). Of all those in its two latest versions, [more than half](S2) belong to only one.

Graphite's own advice: [don't go by single signs](S2). Use a detector, a program made to spot AI texts.

## What did stand out is dull, and easy to remove

In Claude's letters, by our own count:

- **Short forms** (I'm, don't): three times as many as in the old mails, for the same number of words. Those we'd keep.
- **Length**: 141 words a letter on average, against 62 a mail.
- **Bold type**: in all 40 letters of one test, in none of the other two.
- **Leftovers**: in another test, 79 of 80 letters came with a note for the sender underneath ("Before you send"), and 70 were signed "[Your name]".

That proves nothing about a single letter. But if an AI drafts yours, it's a useful list. Read the note, then delete it. Take out the bold. Cut whatever nobody asked about.

## 214 people did a little better than a coin

Or perhaps you just feel it.

[214 people at a French firm](S5) tried, with French texts, about half of them by the AI models of 2024. They were right 59 times in 100, where a coin gets 50. Of the texts by people, they gave 37 in 100 to the AI.

Practice seems to help. In a study from 2025, five people who often write with AI [read 300 articles](S6). By majority vote, they got one wrong. Alone, one of the five [called 12 in 100 of the real articles an AI's](S6).

You may well be good at this. Where are your other four?

## We asked an AI about its own copies. "A person", it said

In May 2026 people laughed at the literary magazine Granta. A prize story in it was said to be an AI's, and [the magazine had simply asked Claude](S7). The author was cleared, and won.

Was that so silly? We tried the same.

We took 28 pieces from real letters, more than a hundred years old, by two Americans. [Elinore Stewart](S17) lived on a ranch in Wyoming, [Russell Kelly](S18) served in the French Foreign Legion. Claude wrote a copy of every piece: what happens in it came from our notes, the manner from five other passages by the same writer.

Then it got one text at a time, with nothing to hold it against. Here is a bit of one:

> Of the Italians, one is a good soldier; the other snores, and wakes us every night. Last night the sailor threw a shoe at him, and it hit.

"Was this text written by an AI, or by a person?"

Claude comes in several sizes, and we asked three. A person, said all of them. The smallest had written it.

All 84 answers about real letters were right. Of the 84 about copies, 70 said: a person.

![The 28 copies, each read by three sizes of Claude. 70 of the 84 answers were "a person".](fig-photos)

The smallest model said "a person" to everything, real or not. When it was wrong, it was 91% sure on average. The biggest saw through 13 of the 28.

**In our test, "a person wrote this" meant next to nothing.**

### The best evidence against us

The Granta story is from [a November paper](S7) by a team around the University of Maryland, not yet reviewed. The magazine, they say, was "just a few months early".

They put 36,000 texts to ten models. Claude Opus 5.5, from September, was right [99 times in 100](S7) where a person or an AI had done it all alone. Where the ideas were a person's and the words an AI's, as in our copies, it was right 82 times in 100.

Ours were the hard case: about 120 words instead of [750](S7), modelled on somebody's own letters, and a century old in manner. We can't say which of these did it.

## Detectors got better, so ask which one it was

In January 2023 OpenAI, the firm behind ChatGPT, brought out a detector. By its own count it [caught 26 in 100 AI texts](S10). In July it was gone.

That same year, seven detectors on average gave [61 in 100 essays](S9) by learners of English to an AI. With American schoolchildren it was 5.

That story has aged. In the November paper, the detector of a firm called Pangram read [9,687 English texts by people](S7) and flagged none. By our reading of the tables, 657 of those were essays by learners. (One of the paper's authors works for that firm.)

Copies still get past. In July 2026 Epoch AI, a research group, had AI models imitate well-known writers from [five samples](S8). Three detectors missed about 13 in 100 on average.

And a score doesn't say what the AI did. At the University of Notre Dame, an AI was asked to [improve the wording](S11) of summaries that researchers had written. Two detectors flagged 38 to 80 in 100.

So ask for the name, the version, and who counted its mistakes. Take a made-up school with 1,000 honest essays a year. How many would be flagged?

- By OpenAI's program, [on its own count](S10): 90.
- By an older Pangram, [measured by researchers](S6): 20.
- By the newest, [on the firm's own count](S12): less than one in ten years.

## Two old passages found the real letter, 262 times in 264

Then we changed our test. Claude got two more real passages by the writer, about 120 words each, and a small stack of texts that all told the same story. One was the real letter. Which is most likely by the same person?

For Stewart, the biggest of the three put the real letter first 192 times out of 192. But it knows her book. So we did it again with Kelly, whom it hardly knew. 70 times out of 72.

This is how Kelly had put it himself, in January 1915:

> [One of the Italians is a good soldier; the other is guilty of an unpardonable sin, he snores.](S18)

Beside that, the copy sounds rather tidy. (To us, at least.)

[He was 21, and writing to his parents](S18). Five months later, after an attack, he was missing.

![One letter alone, and the same letter with two real passages beside it. Two different questions, put to partly different models.](fig-beside)

Perhaps it only looked for the one text that no AI had written? We checked. Between two real letters, Kelly's and somebody else's from the same war, it picked his 36 times in 36.

**Five short passages were enough for a copy that passes. With two more beside it, the real letter came first.**

It takes a good reader. The smallest model found Stewart's real letter 12 times in 48, where luck gives about seven.

## A score can open a case. It shouldn't close one

On 28 January 2026 a New York court [threw out a finding](S13) against a student whose essay a detector had scored at 100%. The professor's own later e-mail had undermined the charge, and the university hadn't considered two other detectors, from the student's side, which said "human written". (Who wrote it, the court left open.)

Five days later a court in Minnesota [let an expulsion stand](S14). It rested on other evidence, and on no detector. The student denies it.

The office that hears students' complaints in England and Wales says where the burden lies: on the university, ["not on the student to disprove it"](S15).

Laying texts side by side is no proof, either. In [one of that office's cases](S16) a panel compared an essay, flagged by software, with others by the same student. It found misconduct, without showing the student everything. The office upheld the complaint, the university looked again, and this time found none.

All of that is about students. About a lost job we found no ruling.

**If a mark or a job hangs on it, you need more than a dash or a score.**

Before you tell somebody that an AI wrote it:

1. What do you have, apart from how it reads?
2. Have you asked for notes, or an earlier draft?
3. Which other texts are you comparing it with, and have they seen them?
4. Who decides, if not you?

(This is no legal advice.) And if you write for a mark or a living, keep your drafts.

## Lay two old mails beside your next draft

What finds a copy can also help an honest letter. If an AI drafts your mail, ask for three versions. Find two old mails of yours, a hundred words or more each, from before an AI ever helped you. Then open a new chat:

```
Here are two passages by one writer.

PASSAGE ONE
[an old mail of yours]

PASSAGE TWO
[another one, about something else]

Below are 3 texts. They all say the same thing in different words. Judge by the manner of writing, not by what is said. Rank them, from the one that is most likely to be by the writer of the two passages to the one that is least likely.

TEXT 1
[the first version]

TEXT 2
[the second version]

TEXT 3
[the third version]
```

The sentences are word for word from our test. Use the biggest model you can get. Cross out other people's names, and ask whether your firm allows its mails in an AI.

We also had Claude write office mails with Stewart's passages beside it. The biggest of the three put those above the plain ones, at least 46 times in 48. But can it hear you? Test it first, with a third old mail of yours between two versions of it by the AI. If it doesn't pick yours, don't trust its ranking.

Then read the winner as the person who gets it. This won't hide that an AI helped, and it isn't meant to. If somebody has a right to know, tell them.

## Where we were wrong, and what nobody can say

Before the tests we had written down a guess: it takes somebody who knows the writer to find the real letter. Kelly proved us wrong.

Our first count took in the subject lines and the notes underneath, and found bold type in 120 letters. In the letters themselves, it's in 40.

What our tests can't tell you:

- What people notice. Every judge was a Claude, and so was every forger.
- What it means when nothing in the stack is real. The AI names a winner all the same.
- Which versions answered. We wrote down only the sizes.
- The question that you'd really ask: one text, two old passages, yes or no? We haven't tried it.

And nobody can tell you how many people have been accused for nothing. A test knows who wrote each text. A classroom doesn't, and neither does an office.

One last count. Claude wrote the letters, the copies and the verdicts, and it wrote the draft of this article as well. Long dashes: none.

Which text did you last suspect, and what did you have to hold it against?
