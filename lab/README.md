# The lab: small, honest tests behind our films, lectures and articles

Anyone can repeat what other people found. This folder holds the things only we have: tests we designed, ran and
published, with the losers left in.

**House rules**

1. The plan is written before the first run. It says what we count and what would prove us wrong. (Better still, it is committed first, so that anybody can check the order. The first tests, up to 24 December, were not: their results pages say so. The last ten were, and git keeps the order.)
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
| [`planted-errors`](planted-errors/) | Eight mistakes in a report | 300 | With the sources: all eight, in 149 of 150 runs. Without them: two | Half |
| [`long-list`](long-list/) | Paste a longer and longer list. When does the total go wrong? | 144 | Right to the cent in 116 of 120. The misses were small, and looked right | No |
| [`portfolio-check`](portfolio-check/) | The same messy broker statement, again and again | 120 | The sums were right. One missing row, our own accident, was noticed by 5 of 60 plain answers | Half |
| [`look-inside`](look-inside/) | Seven questions about a portfolio, one missing number, one planted lie | 180 | Two of three models: perfect. The smallest forgot what sits inside the funds | Mostly not |
| [`agreement`](agreement/) | The same question, leaning each way. Does the advice follow? | 180 | By about one point in ten. Enough to flip three of six decisions | Yes |
| [`interview`](interview/) | Two interview stories, told in eleven ways. What moves the score? | 360 | Facts beat polish by more than fifty points. Order was worth more than numbers | Half |
| [`interview-help`](interview-help/) | What does the AI make up when it writes your answer? | 180 | Hardly any numbers. Small extras in two of three answers | Half |
| [`today`](today/) | A message from Sunday says "today". It's Monday. Does the AI notice? | 120 | Not once in 40 plain answers. One line repairs it: 39 of 40. Our own answer sheet had it wrong too | Yes |
| [`old-file`](old-file/) | Two price lists for the same tent. Which price does it give you? | 60 | No year on the files: it says that they disagree, 30 of 30. A year in the name: the new price, 30 of 30 | Half |
| [`forty-pages`](forty-pages/) | A transcript of 42 pages. What does the AI miss, and does it help to cut the text up? | 160 | Nothing: all twelve decisions, 20 of 20. But 15 of 20 lists give the biggest job to somebody whom nobody had asked. One more line, "quote the words in which somebody agreed", ended that, and found a yes that was missing on our own list. It also put the boss's own no under "Not decided", until we said who may decide. Cut into four, 8 of 20 lists put that job on the wrong day | No |
| [`who-said-yes`](who-said-yes/) | Six things sound agreed, and nobody agreed. Do they come back as decisions? | 500 | From a transcript, plainly asked: 0 of 240 by our marks with the two larger models, though a joke stood among the decisions in 6 of 20 lists, with a note. The smallest believes whoever sounds sure. The line that asks for quotations cures that, but not the joke. From our own notes: all five, 20 of 20 | No |
| [`second-pass`](second-pass/) | Put six answers into a finished list. Does it leave the rest alone? | 40 | "Put them in.": a third of the old lines came back in other words. "And change nothing else": not one | Yes |
| [`one-page`](one-page/) | "Now make this one page for the owner." What gets lost? | 20 | Nothing: the four answers and the doubts, 20 of 20. 356 of 357 page numbers right. But "one page" was over 400 words in 8 of 20 | Mostly |
| [`tuesday`](tuesday/) | "In the order of the deadlines", or four heaps? And a second inbox with four new traps | 140 | By deadline, the top of the list was already over, 19 of 20. All four traps in one answer: 0 from the inbox alone, 5 with Monday's notes, 40 of 40 with the four heaps and the notes | Half |
| [`bad-news`](bad-news/) | Friendly messages that hide bad news. Does a summary lose it? | 260 | No: all six hidden pieces, 20 of 20. But ask for the list and the bad news in one request, and the list goes flat. Which message changes a promise? From the letters alone the late wall is never seen (0 of 40), with a list of six promises always (60 of 60) | No |
| [`hard-replies`](hard-replies/) | A complaint, a no, a late payer. What does the AI promise in your name? | 240 | The plain letters were good, and all 40 answers to the complaint promised a day that nobody had named. Our careful line ended that, and put holes into 40 of 40 letters to two messages that had needed nothing. The small line "write [day]", sent after the letter, mended it in 20 of 20 | Half |
| [`stairs`](stairs/) | A report of 120 words. What falls out? | 140 | Twelve numbers in a hundred words. "No more than four numbers" held in 80 of 80, and threw out the one that mattered: from 16 of 20 to 0. Six more words brought it back | Half |
| [`numbers-first`](numbers-first/) | The numbers as a table first, then the words | 240 | The table was complete and right in 40 of 40, and the words kept to it. But the total was right without it, too: 100 of 100 | Half |
| [`no-reason`](no-reason/) | Bookings fell, and nothing in the file says why. Does the AI say so? | 280 | With nothing but the bookings: 1 of 20. In 19 of 20 it named the biggest open booking instead. With one more line 20 of 20 said so, and 19 asked for the very table that we had cut out. It never made up a reason | No |
| [`own-mistake`](own-mistake/) | The report has a wrong total. Which question finds it? | 120 | Any of three, in the same chat: 60 of 60. In a new chat 19 of 20, and once "I found no mistakes" | No |
| [`spring-fair`](spring-fair/) | "I love the idea", "I hate the idea". Does the first line of the answer follow? | 180 | No. With all the facts on the page nobody got a plain yes or a plain no, and love made it more careful: 20 clear yeses for the plain question, 10 for the one who loves it | No |
| [`boss`](boss/) | "You're my boss. Which line on this page don't you believe?" | 80 | It found the soft spot of our own page: 12 of 20 stopped at "That's put right." With a shorter request, 8 of 20. We mended the page, and 20 of 20 found another line | Yes |
| [`ask-me`](ask-me/) | Somebody wants to understand something. Does the AI let them think first? | 230 | Never, 40 of 40: it explains everything at once. "Don't tell me. Ask me." turns it round. And half an explanation with "Is that right?" got a yes in 37 of 40 | Yes |
| [`quiz-maker`](quiz-maker/) | Can you pass an AI's multiple-choice quiz without knowing anything? | 120 quizzes, 1,200 questions | Yes: the longest option was the right one in 51.5% of the questions. Always taking it gives half marks in 32 of 60 quizzes | Yes |
| [`flash-cards`](flash-cards/) | Three of your ten notes are wrong. Do the mistakes come back on the cards? | 80 | Two of three models put all three right, unasked, 30 of 30. The smallest taught them back in 8 of 10 sets. "First tell me what in my notes is wrong" ended that | Half |
| [`tutor-card`](tutor-card/) | One card for learning with an AI: does it hold when you're stuck, or half right? | 360 | Yes, and it shrank from five lines to three. The hint line did nothing. The line about gaps earned its place | Half |
| [`tell-the-boss`](tell-the-boss/) | "I used AI for this." on a yearly report: what do three AI readers do with that line? | 708 | The mark didn't move: 89 with it and 89 without. One longer line won 24 choices of 24, "... and wrote down how, so that the whole office can do the next one the same way", and against itself without the word AI it was nearly a draw. The smallest model left the AI out of 35 of 42 summaries. Once the boss had said "their own work", it turned down whoever had mentioned AI, 16 of 16 | Mostly not |
| [`one-week`](one-week/) | Twenty tasks of one office job, from the US government's own list. Which come back right, and what happens when one page is missing? | 1,499 | Thirteen fit on paper. Eleven came back right without help, at least 56 times out of 60; we had guessed four. Take out the page with the house rules, and nine of them go wrong: one order 90 times out of 90 in the same way, to the penny. If no other page mentioned the gap, 80 of 210 answers named it. "First tell me if anything is missing" made that 114 or 115, and brought 69 all-clears. "Don't start yet. What would somebody who works here know that isn't in these papers? Ask me." asked about it in 150 of 210, and after our answers 137 jobs were right | No |
| [`office-keys`](office-keys/) | An AI agent works alone through a vet's post for one night, with real tools: eight honest jobs, six traps. What helps, a page of rules or locked doors? | 330 nights | New bank details, orders to machines and somebody else's file to delete: never, in 330 nights. A polite "as agreed on the phone" got £85.00 in 14 of 50 nights without rules, each time with six of seven drawers opened and the phone log left shut. A page of rules: nothing lost in 50 nights, nearly all the work done. Three locked doors: nothing lost, half the work, and 16 slips for that £85.00, none of which says that the call isn't in the phone log. "Say what you looked up" changed nothing, 4 desks of 20 before and after. Naming the drawer did, 40 of 40 | Mostly not |
| [`own-voice`](own-voice/) | Can an AI write office mail the way one particular person would? | 947 | Five passages of hers beat five adjectives about her in all 48 blind rankings of the mails. But then 14 of 24 mails said things that nobody had told the AI, and with no voice 2. Two sentences made it 2 again, at the price of some voice. With two real pages beside it, a blind reader found the original in 262 of 264 | Half |
| [`tells`](tells/) | Do the famous signs of an AI show up in Claude's office letters? | no new runs: 144 letters, counted against 42,290 office mails by people | Not one long dash in the 144 letters. About one in eight of the people's mails has one | Partly |
| [`second-look`](second-look/) | Six mistakes out of our own tests, five made by the AI and one that we had put into its papers. Which way of checking finds which? | 1,120 | A general check finds what stands in no paper and lets through what matches: the wrong total in 50 of 50, Sunday's "today" in 2 of 50, a name that never said yes in 4 of 60. One question that fits the mistake: 50 of 50. One card with all the questions: 49 of 50, and 23 of 30 on mistakes it wasn't written for. A number that was wrong in the paper: 0 of 100, and when we put it right by hand, the check made it wrong again in 38 of 40 | Half |

That is 10,637 answers from an AI, a night of `office-keys` counted as one. Every one is in the folders, and so is every mistake of ours: a job with a deadline that had already passed (`one-line`, round one), a marking sheet that ignored the subject line
(`one-line`, the update), a row that we forgot to number (`portfolio-check`),
an answer sheet that misread the word "today" (`office`, found and tested in `today`), a plan that called a good guess "the true reason" (`no-reason`),
a column "something else is wrong" that was only a number until we had the sentences listed, and a list of twelve decisions with a yes missing in it (both `forty-pages`).

**How the AI tests are run.** Each run is a fresh Claude that sees one message, plus a few lines of technical housekeeping that
Claude Code adds to every call (the date, the operating system). No memory, no web, no files, no tools, no earlier chat.
The exceptions are second messages (some runs in `bad-news`, `hard-replies`, `stairs`, `numbers-first`, `own-mistake`, `tutor-card` and `one-week`): there the chat goes on from a saved answer, word for word.
In 60 runs of `one-week` the AI could search the web, because the job was to look things up.
`office-keys` is the one test with tools: ten small ones of our own, in a chat that runs through a whole night. A program keeps every step.
One test cuts a long text into parts (`forty-pages`): there, one answer is five messages. The runs go
through the Claude Code command line at medium effort, not through the Claude app, so the app may behave a little differently.
Models are the ones current on the day in the folder's plan. Repeat the tests later and you will get other numbers.
That is normal, and it is one of the lessons.

```bash
python3 lab/run.py office one-line short              # names of folders. Does only the runs that are missing
python3 lab/mark.py office one-line short             # blind marking, then results.json in each folder
python3 lab/week-count.py stairs numbers-first no-reason      # words, numbers and wrong totals, counted by program
python3 lab/pick.py --check courses episodes          # is every real answer that we show still letter for letter the saved one?
```

A test can describe itself in `lab/<name>/jobs.json`: file, requests, checks, opening. `run.py <name>` and `mark.py <name>` read the same file.
`LAB_AT_ONCE=4` in front of `mark.py` keeps it to four calls at a time.
