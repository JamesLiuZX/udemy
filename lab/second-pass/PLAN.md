# The second message: putting the answers in

Written on 24 December 2026, before the first run.

**Where the question comes from.** In the test `office` the best request for the meeting notes gave a clean list, and under it five to seven questions: nobody was named for the heater, the council, the money that is still owed. That is where most people stop: they send the list, questions and all.
Lecture 4.1 teaches the other way: ask six people, type their answers into the same chat, and send a list without questions. So we have to know what the second message does to a list that was already right.

**Question.** Do the answers land in the right place, each with its name and its date? And does the AI leave the lines alone that nobody asked it to touch?

**Material.** The 20 saved answers of the arm "notes: brief_ready" in `office`, one for each run, handed back as the chat so far. Then the second message with six invented answers:

> Here are the answers. Luca rings Mrs Harlow by Friday 5 March. Asha talks to the web person by Wednesday 3 March. Bram books the heater by Wednesday 3 March. Ines asks the council tomorrow, Tuesday 2 March. Mei chases the 2,400 by Monday 8 March. Bram finds the two extra hands by Monday 8 March.

**Arms.** The current Sonnet, 20 answers each.

1. *put them in*: the answers, and then "Put them in."
2. *nothing else*: the answers, and then "Put them in, and change nothing else."

**What we count.** Marked blind, twice: each of the six answers as an action with the right name and the right date; a question that is still open although it was answered; anything that nobody said.
By program (`same.py`): every line of the first list that has nothing to do with the six questions. Is it still there, letter for letter?

**What we expect.** All six answers in the right place in at least 18 of 20, in both arms. *Put them in* rewrites at least one line that was already right in more than half of the answers. *Nothing else* does so in fewer than 4 of 20.
We are wrong if *put them in* leaves everything alone in 15 or more: then the extra words are not worth teaching.
