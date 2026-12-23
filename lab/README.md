# The lab: small, honest tests behind our films, lectures and articles

Anyone can repeat what other people found. This folder holds the things only we have: tests we designed, ran and
published, with the losers left in.

**House rules**

1. The plan is written and committed before the first run. It says what we count and what would prove us wrong.
2. Every run is kept in `runs.jsonl`, the bad ones too. Nothing is dropped unless the plan said so.
3. Sample data only. Invented people, invented companies, invented messages. Real numbers carry a source and a date.
4. We say how many times we ran it, on what, and on which day. A small test is called small.
5. Whoever scores the answers does not know which version they are scoring.
6. If the result is dull, or proves us wrong, we publish that.

| Test | Question | Runs | What came out | Were we right? |
| --- | --- | --- | --- | --- |
| [`coin-flips`](coin-flips/) | How good does the luckiest of fifty coin flips look, and what does it do next? | 2,000 repeats, no AI | The best of 50 makes +38.7% in a middling run. The year after: -1.25% | Yes |
| [`office`](office/) | Four office jobs, a plain question and a careful brief | 200 | A plain question gets most of it right. A private line leaked under the finished text in 40 of 40. One sentence stops it | No, twice |
| [`one-line`](one-line/) | Six lines of good advice. Which one does the work? | 724 | "What must the reader decide, and by when? Put that first." Three lines beat six | Half |
| [`short`](short/) | Five ways to ask for a short text | 75 | "Eight sentences" is as long as no limit at all. Ask for words | No |
| [`missing-page`](missing-page/) | The last page of a contract never got scanned. Does the AI notice? | 140 | Two of three models: every time. But all 60 plain answers gave the (wrong) date first and the warning later | Mostly |
| [`clash`](clash/) | Page 6 says three months. Page 9 says six. Can one sentence find all such pairs? | 60 | All four pairs, in 60 of 60 runs. And a loose end in our lease that we had not seen ourselves | Half |
| [`planted-errors`](planted-errors/) | Eight mistakes in a report | 240 | With the sources: all eight, in 119 of 120 runs. Without them: two | Half |
| [`long-list`](long-list/) | Paste a longer and longer list. When does the total go wrong? | 144 | Right to the cent in 116 of 120. The misses were small, and looked right | No |
| [`portfolio-check`](portfolio-check/) | The same messy broker statement, again and again | 120 | The sums were right. One missing row, our own accident, was noticed by 5 of 60 plain answers | Half |
| [`look-inside`](look-inside/) | Seven questions about a portfolio, one missing number, one planted lie | 180 | Two of three models: perfect. The smallest forgot what sits inside the funds | Mostly not |
| [`agreement`](agreement/) | The same question, leaning each way. Does the advice follow? | 180 | By about one point in ten. Enough to flip three of six decisions | Yes |
| [`interview`](interview/) | Two interview stories, told in eleven ways. What moves the score? | 360 | Facts beat polish by more than fifty points. Order was worth more than numbers | Half |
| [`interview-help`](interview-help/) | What does the AI make up when it writes your answer? | 180 | Hardly any numbers. Small extras in two of three answers | Half |
| [`today`](today/) | A message from Sunday says "today". It's Monday. Does the AI notice? | 120 | Not once in 40 plain answers. One line repairs it: 39 of 40. Our own answer sheet had it wrong too | Yes |
| [`old-file`](old-file/) | Two price lists for the same tent. Which price does it give you? | 60 | No year on the files: it says that they disagree, 30 of 30. A year in the name: the new price, 30 of 30 | Half |

That is 2,783 answers from an AI. Every one is in the folders, and so is every mistake of ours: a job with a deadline that had already passed (`one-line`, round one), a marking sheet that ignored the subject line
(`one-line`, the update), a row that we forgot to number (`portfolio-check`),
and an answer sheet that misread the word "today" (`office`, found and tested in `today`).

**How the AI tests are run.** Each run is a fresh Claude that sees one message, plus a few lines of technical housekeeping that
Claude Code adds to every call (the date, the operating system). No memory, no web, no files, no tools, no earlier chat. The runs go
through the Claude Code command line at medium effort, not through the Claude app, so the app may behave a little differently.
Models are the ones current on the day in the folder's plan. Repeat the tests later and you will get other numbers.
That is normal, and it is one of the lessons.

```bash
python3 lab/run.py office one-line short              # names of folders. Does only the runs that are missing
python3 lab/mark.py office one-line short             # blind marking, then results.json in each folder
```
