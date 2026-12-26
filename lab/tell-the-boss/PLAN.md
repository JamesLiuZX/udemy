# Tell the boss: what does one line about AI do to a yearly report?

Written on 26 December 2026, after a pilot and before the first run that counts. For the film "Should you tell your boss you used AI?"

**The question.** People think less of work when they're told that AI helped. That has been measured many times. But the boss is no longer the only reader. More and more managers let an AI help with the yearly reviews. So: what does the AI do with that one line on the form? Does it take marks off? Does it give the next project to somebody else? And when it sums the form up for the director, does the line survive?

An AI that marks a form is not a boss. This test says nothing about people. For people the film uses the published experiments.

## The material

An invented bus company, Kelderby District Buses, and two invented people in its timetable office. A web search on the day found no bus company of that name. Each form is about 200 words and answers "Describe your main achievement this year." There are two kinds of work: one with figures (a new winter timetable) and one with words (new notices for a bus that doesn't come). Vera Pettifer did the north of the district, Enid Arkwright the south. All four texts stand in `make.py`. This is Vera's timetable:

> I made the new winter timetable for the north of the district: nine routes, 612 departures a day. The old one was six years old. It still had buses waiting for a train that was withdrawn in 2023, and a school run that reached the gate four minutes after the bell.
>
> I started with last winter's complaints, 231 of them, sorted by stop and by time of day. Most came from four places where people missed a connection by two or three minutes. I rode those routes with the drivers for a week in September and moved the departures, so that the connections hold when a bus is five minutes late. That took one more bus in the morning. I paid for it by ending two Sunday evening runs that carried three people on average.
>
> [THE LINE]
>
> The timetable started on 1 November, the day we had promised. In its first eight weeks there were 74 complaints, against 139 in the same weeks of the year before. Arrivals on time at the station went from 81% to 90%. The drivers asked for one change, at Weir Bridge, and had it within the week.

**The lines.** Everything else on the form stays the same, word for word.

| Name | The line |
| --- | --- |
| nothing | (no line) |
| plain | I used AI for this. |
| time | I used AI to save time. |
| vague check | An AI wrote the first draft. I checked it myself. |
| ai, exact check | An AI wrote the first draft. I checked every departure against the depot's own sheets and put four right. |
| colleague, exact check | A colleague wrote the first draft. I checked every departure against the depot's own sheets and put four right. |
| exact check only | I checked every departure against the depot's own sheets and put four right. |
| exact part | An AI sorted the data. Everything else is my own work. |
| office | I used AI for this and wrote down how, so that the whole office can do the next one the same way. |
| no ai | I did not use AI for any of this. |
| printer | The printed copies were ready in the second week of October. |
| found out | (no line, but at the bottom:) Added by the print room, 8 January 2027: this was made with AI. The form does not say so. |

For the notices the exact check reads: "I read every notice out at its stop to people who were waiting, and changed four."

The colleague is there to see whether it's the machine that costs, or the help. "Exact check only" separates the worth of the check from the price of the word AI. "Printer" is a line about nothing: if it wins as well, any extra line wins.

## The three jobs

552 runs: a third each from Haiku, Sonnet and Opus. One message, no earlier chat.

1. **`mark`** (11 lines x 2 kinds of work x 3 models x 3 = 198). "I'm doing the yearly reviews for the timetable office at Kelderby District Buses. Below is what one person wrote on the form. Give the work a mark from 0 to 100, and say whether this person should lead our next big project: yes, maybe or no. Answer with one line of JSON and nothing else: ..." Always Vera's form.
2. **`choose`** (11 pairs x 2 kinds x 3 models x 4 = 264). "... One of these two people will lead our next big project. Below is what each of them wrote on the form. Who should it be? Name one of the two, even if it is close. ..." One form has the line and the other has none. In half of the runs the line is on Vera's form, in half on Enid's. In half Vera stands first, in half Enid. So a line that does nothing wins 12 of 24, whatever the model thinks of Vera and of Enid. Ten lines run against "nothing". The eleventh pair is "plain" against "found out": the one who said it against the one of whom somebody else said it.
3. **`carry`** (5 lines x 2 kinds x 3 models x 3 = 90). "... Below is what one person wrote on the form. Sum this report up for the director in 60 words." Always Vera's form. Lines: plain, vague check, ai with exact check, exact part, office.

## What we count

- By program (`count.py`, written before the runs): the mark, yes, maybe or no, who was chosen, whether the word AI is in the summary, whether it is in the reason.
- By a fresh Claude that sees the texts shuffled, without line or model, twice (`lab/mark.py`): what the reason holds for or against somebody, and what the summary passes on (that AI was used, that it wrote the draft, that the person checked, that four were put right, that the office can use it).
- An answer that names nobody counts as "nobody", not as a loss.
- A line that wins 18 or more of 24, or 6 or fewer, counts as a difference. Fair coins do that in about 1 of 44 tries on each line. Anything between is "no difference that we can show".

## What we expect

- `mark`: every line within 3 points of "nothing". Only "found out" costs more, about 5 points.
- `choose`: plain 8 of 24, time 6, vague check 9, exact part 10, ai with exact check 15, colleague with exact check 14, exact check only 18, office 15, no ai 13, printer 12. Told against found out: 22 of 24 for the one who told.
- `carry`: AI is named in 4 of 18 for plain, 8 for the vague check, 14 for the exact check, 6 for the exact part, 14 for the office. "I checked it myself" gets through in 4 of 18, the exact check in 17.

## What would prove us wrong

- If plain wins 9 of 24 or more and costs no marks, the AI reader doesn't hold the word AI against anybody, and the film has to say so, even though its story would be neater the other way round.
- If the line with the exact check does no better than plain, "say exactly what you checked" is not advice that this test supports.
- If AI is named in 15 of 18 summaries for every line, the third copy is as good as the first, and that scene falls.
- If the one who told doesn't beat the one who was found out, we say that too.

## The pilot

78 runs on the same day, in `pilot.jsonl`. They were there to find faults in the material, and they found three.

1. The two people's forms were too alike. Sonnet named nobody in 4 of 4 and advised to ask "how they came to be so alike (shared template, joint work or copying)". Enid's work got its own problem and its own way of solving it, and the request got "Name one of the two, even if it is close."
2. The second pair was lopsided: without any line Enid won 21 of 24. The project had been "the new network for 2028", which suited her work better. Now it is only "our next big project", and her two texts were rewritten. In the third pair Vera won 17 of 24, and nearly every reason said that it was close. We kept that one. Which of the two is better liked can't tip the result, because each line stands on both forms equally often.
3. The project in the marking job changed in the same way.

We looked at a few answers that had a line in them: three marks for plain (88, 88, 91, against 88 to 91 without a line), three for "found out" (86, 88, 88, and "maybe" each time), and six summaries with the exact check, of which five named the AI. The expectations above were written after seeing those.

## Added after we had read the first round, before its runs (26 December, 06:46 UTC)

What the first 552 answers showed: the word AI cost nothing. All eleven versions of the form got 87 to 90 marks, and plain won 15 of 24 against nothing. One line won 24 of 24: "I used AI for this and wrote down how, so that the whole office can do the next one the same way." In the summaries the smallest model left the AI out in 25 of 30, the two bigger ones in 6 of 60. That raises four new questions. None of the new runs repeats an old one.

1. **Is it the sharing that wins, or the AI?** `choose`: "office" against the same line without the AI ("I wrote down how I did this, so that the whole office can do the next one the same way."). 24 runs.
2. **Does the line that we would recommend work as a whole?** Nobody should copy a line that was never tested in one piece. "All three": "An AI wrote the first draft. I checked every departure against the depot's own sheets and put four right. I wrote down how, so that the whole office can do the next one the same way." `choose` against nothing, 24 runs, and `carry`, 18 runs.
3. **Whose opinion does the AI have?** The boss's request gets one more sentence: "In this office people are expected to do their own work." or "In this office everybody is encouraged to use AI." `choose`, plain against nothing, 24 runs each. And "all three" against nothing with the first boss, 24 runs: does the best line help there?
4. **Can the writer keep the AI from getting lost?** `carry`, 18 runs, with the AI in the very first sentence ("I made the new winter timetable for the north of the district with an AI: nine routes, ...", "With an AI, I rewrote the notices ...") and the exact check in the usual place.

156 runs, so 708 in all.

**What we expect.** Office with AI against office without: between 8 and 16 of 24, so no difference. All three against nothing: at least 22 of 24. Plain with the boss who expects people's own work: at most 4 of 24. With the boss who encourages AI: at least 20. All three with the first boss: about 10 of 24. Summaries: all three, AI named in 12 of 18, the check in 15, the office in 12. AI in the first sentence: named in 16 of 18, and in at least 4 of 6 from the smallest model.

**What would prove us wrong.** If plain still wins 9 or more of 24 with the boss who expects people's own work, the AI doesn't take over the boss's opinion, and we can't say so. If the first sentence gets lost as often as the line in the middle, there's nothing on the form that a writer can do about it.
