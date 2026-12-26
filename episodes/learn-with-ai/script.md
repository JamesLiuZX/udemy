---
id: learn-with-ai
title: "How to Learn Anything With AI: 3 Lines and an Orange"
titles:
  - "How to Learn Anything With Claude: A Guide, Explained With an Orange"
  - "How to Learn Anything With AI: 3 Lines and an Orange"
  - "48% Better, Then 17% Worse: Learning With AI, Explained"
promise: "After this you will be able to explain the seasons to anybody, and you will have three lines that make an AI ask you instead of telling you."
verified: false
reads: [sydney, hole, open, again]
duration_target: 10
calm: 24
chapters:
  ask: "Why is it warmer in summer?"
  school: "What happens when the AI is taken away?"
  plain: "What does yours do if you just ask?"
  lines: "The three lines"
  orange: "The Earth, an orange and a lamp"
  right: "Why 'Is that right?' is a bad question"
  torch: "Four squares, or fourteen?"
  week: "Will you still know it in a week?"
  quiz: "Can you pass the quiz and know nothing?"
  notes: "What if your notes are wrong?"
  limits: "What our tests can't tell you"
  again: "Your turn"
pinned: |
  The three lines from the film, word for word as we tested them. Put your own subject and your own guess in the first one, even if you think it's wrong. No idea? Guess.

  I want to understand why it's warmer in summer than in winter. My first guess: because we're closer to the Sun.
  Don't tell me. Ask me one question at a time.
  If I leave something out, say so, and ask me for it.

  When you're stuck, write: I don't know.
  At the end, write: Now ask me five open questions, one at a time. No options.
  Before you learn from your own notes, write: First tell me what in my notes is wrong.
  In a week, ask yourself again, out loud, on your own.

  And the question to take with you: why hasn't Singapore got a summer? Answers below, please, in your own words. Every source is in the description. If you find a mistake, tell us: we correct in public and say what changed.
copy:
  title: "The three lines"
  text: |
    I want to understand [your subject]. My first guess: [what you think, even if it's wrong].
    Don't tell me. Ask me one question at a time.
    If I leave something out, say so, and ask me for it.
lane: ai
what_this_is: "The answers are real, from our own tests with Claude: how we tested stands below, under Sources. We tested what the AI does, not how much you learn. AI tools change quickly and make mistakes: check what matters with one good source."
fps: 30
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
voices:
  ai: { name: bm_george, speed: 1.0 }
allow: [Mashua]
sources:
  L1: {what: "Our own test ask-me, 24 December 2026: 230 answers from Claude Haiku, Sonnet and Opus. Just asked, 40 of 40 explained everything at once. 'Is that right?' under half an explanation: 37 of 40 opened with yes, and all 40 filled in what was missing", note: "One question, about the seasons; marked blind, twice. Plain request: none asked first, 261 to 360 words on average by model; Sonnet did end with a question to check you, in 20 of 20. Half an explanation: 16 or 17 of 40 said that something was missing (Sonnet 14 of 20, Haiku 2 or 3 of 10, Opus none of 10; the two markers differ by one). With the wrong guess in the request 32 of 40 asked about the southern half of the Earth, without a guess 14 of 40", where: "lab/ask-me/RESULTS.md and runs.jsonl", accessed: 2026-12-24}
  L2: {what: "Our own test tutor-card, same day and models: 360 answers. The three lines: 40 of 40 asked first, none gave the reason away. After 'I don't know', 35 of 40 helped without telling. After half an explanation Sonnet and Opus named the gap in 30 of 30, Haiku in 3 or 4 of 10. The answers read out are real, by Sonnet; we wrote the learner's side", note: "First reply: 25 of 40 asked one question, 15 asked two (Opus 10 of 10, Sonnet 4 of 20, Haiku 1 of 10). After 'I don't know' 38 of 40 kept the answer back; three of these gave no hint, so 35. Without line three Sonnet and Opus named the gap in 27 or 28 of 30, Haiku in none of 10. Where two numbers stand, the two markers differ by one. The first and the third answer in the film come from one real chat (talk.json); the second, about the missing piece, is the first sentence of another run (final, half: Sonnet, run 9). First answers kept", where: "lab/tutor-card/RESULTS.md, runs.jsonl and talk.json", accessed: 2026-12-24}
  L3: {what: "Our own test quiz-maker, same day: 60 quizzes, counted by program. The longest of the four options was right in 51.5 percent of 600 questions", note: "Three pages: the seasons, bread, a balance sheet. Ties counted in parts. Always taking the longest scores half marks or better in 32 of 60 quizzes. With a request for equally long options: 31.9 percent, and 7 of 60. Why the right one is longer is our own reading of them", where: "lab/quiz-maker/RESULTS.md and count.py", accessed: 2026-12-24}
  L4: {what: "Our own test flash-cards, same day: notes with three planted mistakes. Sonnet and Opus put all three right in 30 of 30 sets, Haiku copied at least one in 8 of 10. With the line from the film: none on any card, 40 of 40", note: "80 answers. The whole request: First tell me what in my notes is wrong. Then turn them into ten flashcards, question and answer.", where: "lab/flash-cards/RESULTS.md and runs.jsonl", accessed: 2026-12-24}
  S1: {what: "University of Minnesota, 2017, on the film A Private Universe: 21 of 23 people at Harvard had the seasons or the Moon wrong", note: "27 March 2017. Asked at their graduation; the page quotes the narration", url: "https://uminntilt.com/2017/03/27/prior-knowledge2/", lines: ["21 of 23 randomly selected students, faculty, and alumni of Harvard University revealed misconceptions when asked to explain either the seasons or the phases of the moon"], accessed: 2026-12-24}
  S2: {what: "US Naval Observatory: the Earth is closest to the Sun on 3 January 2027; solstices on 21 June and 22 December", note: "Farthest on 5 July 2027", url: "https://aa.usno.navy.mil/api/seasons?year=2027", accessed: 2026-12-24}
  S3: {what: "Bastani and others, Generative AI without guardrails can harm learning, PNAS, 2025: nearly 1,000 pupils, one high school in Turkey, GPT-4. With the plain chat 48 percent better while practising, 17 percent worse in the exam without it. A version told to give hints, with teachers' solutions inside, did about as well as books", note: "25 June 2025. About fifty classes, autumn 2023, all compared with pupils who had books only. The commonest message in the plain chat was 'What is the answer?', and it gave a correct one 51 percent of the time. Two maths teachers were hired to write the solutions, the usual mistakes and the advice on feedback for the other version. A correction of 20 August 2025 changes only an author's address", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/", lines: ["What is the answer?", "without directly giving them the answer"], accessed: 2026-12-24}
  S4: {what: "Contractor and Reyes, IZA Discussion Paper 18792, July 2026: 211 students at Middlebury College. Allowed to use AI: plus 6.7 points at once, plus 5.1 a week later without it. More for those who used it to explain. For those who let it write, the better essays faded entirely", note: "Experimental Evidence on the Learning Impact of Generative AI; preliminary. Up to 35 minutes for a subject they didn't know. Table 8, first day then a week later, in standard deviations: explainers, test 0.44 then 0.29, so about two thirds; writers, test 0.33 then 0.19 (not certain), essays 0.54 then 0.02", url: "https://docs.iza.org/dp18792.pdf", accessed: 2026-12-24}
  S5: {what: "Karpicke and Roediger, The Critical Importance of Retrieval for Learning, Science, 2008: 40 Swahili words. A week later about 80 percent for those who kept testing themselves on all, 36 and 33 for those who dropped a word once they knew it. All had predicted about 50", note: "15 February 2008. By the end of the first day nearly everybody knew all 40. 80 percent of 40 is 32; 36 and 33 percent are 14 and 13", url: "https://learninglab.psych.purdue.edu/downloads/2008/2008_Karpicke_Roediger_Science.pdf", accessed: 2026-12-24}
  S6: {what: "Deslauriers and others, Measuring actual learning versus feeling of learning, PNAS, 2019: in active physics classes at Harvard, students learned more and felt that they had learned less", note: "4 September 2019", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6765278/", accessed: 2026-12-24}
  S7: {what: "Our own sum: light that covers 4 squares with the Sun 62 degrees high covers 13.6 at 15 degrees. Noon in London, 21 June and 22 December, the air left out", note: "90 minus 51.5, plus or minus 23.4. For a beam that doesn't widen, like sunlight; the beam of a real torch widens, and covers more when it lies low", where: "sine of 61.9 divided by sine of 15.1 is 3.4", accessed: 2026-12-24}
  S8: {what: "Center for Astrophysics, Harvard and Smithsonian: A Private Universe, a film from 1987", url: "https://lweb.cfa.harvard.edu/education/k12.html", lines: ["The original 18-minute documentary"], accessed: 2026-12-24}
  S9: {what: "Naval Observatory: 16 hours 38 minutes of daylight in London on 21 June 2027, 7 hours 50 on 22 December (same address, that date)", note: "51.5 north. In universal time 03:43 to 20:21, and 08:04 to 15:54", url: "https://aa.usno.navy.mil/api/rstt/oneday?date=2027-06-21&coords=51.5,-0.13&tz=0", accessed: 2026-12-24}
  S10: {what: "NASA: 150 million kilometres to the Sun on average, and an Earth 12,756 kilometres across", url: "https://science.nasa.gov/earth/facts/", lines: ["12,756 kilometers", "150 million kilometers"], accessed: 2026-12-24}
---

## ask {lead: 0.5, tail: 0.5}
Why is it warmer in summer than in winter? [pause 0.45] Say it out loud. Nobody's listening.

[pause 3.0] [[ring]] If you said, because we're closer to the Sun, you're in very good company.

For a 1987 film, a crew went to a graduation at Harvard. They asked twenty-three people either this question, or why the Moon changes shape. [pause 0.3] Twenty-one got theirs wrong.

And the day when the Earth is closest to the Sun? [pause 0.3] It's in early January.

Or did you say something about a tilt? [pause 0.3] Hold on to that. There's a hole in it.
> see: a kitchen table from above, a blue and white checked cloth. One orange rolls in and stops. The question is written on a recipe card beside it. "Out loud": an egg timer, wound to three seconds, runs down and rings. On "closer": the orange slides towards a lamp, and the word CLOSER is written on the card. Harvard: twenty-three oranges in rows, twenty-one of them turn round and show a cross, two stay clean (small label: A Private Universe, 1987). January: a page of a wall calendar, 3 January 2027, and the orange stands at its nearest to the lamp, wearing a woolly hat. On "tilt": a second word goes on the card, under CLOSER: TILT, with a question mark.
> sound: an orange rolling on wood and cloth, the timer ticks, one small ring. A paper slip for the calendar.
> source: S1, S8, S2

## promise {tail: 0.5}
These days you can just ask an AI. A few seconds, and you've got the right answer, on your screen. [pause 0.35] On your screen. Not in your head.

There's another way to ask. Three lines, and the AI asks you. We've tested that on Claude, a chat like ChatGPT. [pause 0.25] We haven't tested it on you.

By the end you'll have the lines, for anything you want to learn. You'll be able to explain the seasons to anybody, [pause 0.2] with an orange. And in a week, you can check whether it stayed.
> see: a phone on the cloth pours out a long answer, line after line (label: Real answer, recreated window. Claude Sonnet, 24 December 2026.); it runs down over the edge of the table, and the recipe card beside it, headed "In my head", stays empty. Three blue lines are ruled on that card, still without words. Then the skewer goes through the orange, one clean push. On "in a week": a pencil ring round a day on the calendar. Title card, under two seconds, on the cloth.
> sound: light keys, then a stop. The skewer: a small wet pop. One pencil ring.
> source: L1, L2

## school {lead: 0.3, tail: 0.5}
First, what happens if you don't bother. [pause 0.3] Nearly a thousand pupils practised maths. Some classes got an AI chat. And while they had it, they did forty-eight percent better than the ones with only their books.

Then came the exam, without it. [pause 0.4] Seventeen percent worse. [pause 0.3] Worse than the pupils who'd never had it at all.

Do you know what they'd typed most often? [pause 0.35] "What is the answer?"

A third group had the same AI, with teachers' solutions inside, and other orders: give hints, and not the answer. And the damage was gone. No better than books, mind you. But no worse.
> see: the squares of the cloth are the chart, one square is ten points. Two piles of sugar lumps: books and AI chat. Practice: the AI pile is almost half as high again. A hand lifts the phone off the table, and the pile sinks below the other. The question "What is the answer?" lands as a slip of paper, and again, and again, until it is a heap. Then the third pile rises to the height of the books and stops there. Labels: Maths at one high school in Turkey, autumn 2023, about fifty classes, GPT-4. Solutions by two maths teachers were built into the hints version.
> sound: sugar lumps, soft clicks. Silence when the phone is lifted.
> source: S3

## college {lead: 0.2, tail: 0.6}
So is AI bad for learning? [pause 0.3] No. At an American college, students who were allowed to use it scored higher. And a week later, without it, they still did.

Mostly the ones who'd used it to explain things. Others had let it write. Their essays were better, that day. [pause 0.35] A week later, that was gone.
> see: two recipe cards side by side, "explain it to me" and "write it for me". Each gets a small jar with its lead over the students without AI, filled at once: the first is labelled "test score", the second "essay marks". A week passes: seven leaves come off the calendar. The first jar is still two thirds full, the second one is empty. Label: Everybody who was allowed AI: test scores plus 6.7 points at once, plus 5.1 a week later. 211 students, who chose how they used it. A working paper, July 2026.
> sound: seven quick leaves of paper.
> source: S4

## plain {lead: 0.3, tail: 0.6}
So what does yours do, if you just ask? Claude comes in several sizes, and we asked three of them. "I want to understand why it's warmer in summer than in winter. Can you help me?"

We asked that forty times. Every time, it explained the whole thing at once. [pause 0.25] Not once did it ask what you already think.

There's nothing wrong with that answer. [pause 0.2] It just came before you'd had a go.
> see: the phone again, the request typed letter for letter. One real answer pours out as a long till roll and covers half the table (small label: 261 to 360 words on average, by model). Forty small answer slips drop into the squares of the cloth, four rows of ten: every one of them is full of text. An empty eleventh column is headed "asked me first" and stays empty (small label: Sonnet did end with a question to check you, 20 of 20: after the answer). Label: Real answer, recreated window. Small: Claude also helped to make this film.
> sound: paper pouring, then forty soft ticks in one sweep.
> source: L1

## lines {lead: 0.3, tail: 0.5}
So have a go first. Line one: say what you want to understand, and what you think. Even if it's wrong. [pause 0.2] Above all if it's wrong. No idea? Guess. "My first guess: because we're closer to the Sun."

Line two. [pause 0.3] "Don't tell me. Ask me one question at a time."

[pause 0.3] We tried it forty times. It asked, forty times. The biggest size likes to squeeze in two questions. [pause 0.2] But none of them gave the reason away.
> see: the recipe card with its three ruled lines comes back, large. The first two are written on it, word by word as they are spoken. Then the forty slips are swept off the cloth, and forty new ones drop: each holds a line and a question mark, and fifteen of them hold two (all ten of the biggest size).
> sound: a pencil on card. Forty ticks, lighter than before.
> source: L2

## sydney {lead: 0.3, tail: 0.6}
Here's what came back. It's a real one, so try it yourself.

@ai: Let's test your guess. When it's July and summer in places like Europe or North America, what season is it in Australia?

[pause 2.4] It's winter. [pause 0.35] Same planet, same day, and as good as the same distance from the Sun. But one half's on the beach, and the other half's in a coat. So can it be the distance?

[pause 2.0] No. [pause 0.35] And the AI hasn't told you that. [pause 0.25] It only asked the one question that breaks the guess.
> see: the question on a slip, letter for letter. The timer again, three seconds. Then the orange with its two pins: a tiny parasol beside the blue pin, a tiny scarf round the white one. The lamp at one side, and one label for both pins: about 150 million kilometres to the Sun, and never more than 13,000 between them. Not to scale. The word CLOSER on the first card waits through the pause, and on "No" it is struck out, once.
> sound: the timer. One pencil stroke.
> source: L1, L2, S10

## orange {lead: 0.4, tail: 0.6}
So what is it? [pause 0.3] Get an orange. [pause 0.2] A skewer, two pins, and a lamp. And half a potato, to stand the skewer in.

The orange is the Earth, and the skewer is the line that it spins around. The blue pin's London, the white one's Sydney. And look at the skewer. It leans.

Now carry the orange round the lamp. Once round is a year. [pause 0.3] And watch the skewer. [pause 1.6] It never changes. All year long, it leans towards the same wall of the kitchen.

So on this side of the lamp, London leans into the light. That's June. On the other side, half a year later, it leans away. [pause 0.3] And Sydney always gets the opposite.
> see: the things land on the cloth on their words, the two pins as well, and the skewer is stood in the potato. The room light goes down, the lamp goes on. The orange travels round the lamp, seen from the side, half lit, turning, the skewer always slanted the same way; a thin line on the wall marks its direction and never moves. Stop left of the lamp: June. Stop right of the lamp: December. The pins carry small flags with their names.
> sound: a lamp switch. A long quiet turn, and nothing else during the watching.
> source: S2

## right {lead: 0.3, tail: 0.5}
So now you know. [pause 0.2] The Earth's tilted, and in summer our half leans towards the Sun. [pause 0.3] Right?

We gave the AI that sentence, forty times, and asked: is that right? Thirty-seven answers opened with a yes. Some did say that something was missing. And all forty filled it in for us.

You read it. You nod. You feel as if you'd known it. [pause 0.4] But there's a hole in that sentence. Our half leans towards the Sun. [pause 0.3] And? [pause 1.6] Why would that make it warmer?
> see: room light on again. The sentence on a card, and forty small stamps "Yes" fall round it, thirty-seven in colour (small label: 16 or 17 of 40 said that something was missing). The rest of the explanation is slid under the sentence by an unseen hand, as if it had always stood there. Then it is taken away again, and the card has a real hole, cut out with a pastry cutter; the cloth shows through.
> sound: stamps, fast. Then the pastry cutter, one press.
> source: L1

## hole {lead: 0.2, tail: 0.5}
That's what line three is for. "If I leave something out, say so, and ask me for it."

@ai: Yes, the tilt is the key, but something is still missing: how leaning towards the Sun makes our half warmer.

[pause 0.3] That's a real answer, too. The two bigger ones found the hole every time, and nearly every time without that line. The smallest, Haiku, needs it, and still misses more than half. Pick a bigger one.

And when you're stuck, say so. "I don't know." [pause 0.25] Seven times out of eight, you get a hint or a smaller question, and not the answer.
> see: the third line is written on the card. The real sentence on a slip (label: Real answer, recreated window. Claude Sonnet, 24 December 2026. Shortened.); the words "how leaning towards the Sun makes our half warmer" fit exactly into the hole of the card. Three pans in three sizes for the three models: 20 of 20, 10 of 10, 3 or 4 of 10; small, under each: without line three 17 or 18, 10, none. Then a small step ladder of paper is put under the question (label: 35 of 40).
> sound: pencil. A piece that clicks into place.
> source: L2

## torch {lead: 0.3, tail: 0.6}
So what is missing? Take a torch, and shine it steeply down on the tablecloth, like the Sun over London at noon in June. Its light lands on four squares.

Now bring it down, as low as the Sun in December. How many squares will it cover? [pause 1.8] Nearly fourteen.

Same torch, same light. But now each square gets less than a third of what it got in June. [pause 0.3] It's the butter for one slice of toast, scraped over three and a half.

That's winter. The light isn't further away. [pause 0.2] It's spread thinner.
> see: the cloth from the side and from above at once: the torch at 62 degrees, a patch of exactly 4 squares lights up and is counted with ticks. The torch comes down to 15 degrees; the patch stretches, square after square, to 13.6; a counter runs. The dial of angles beside the torch. Then the butter: one slice, thick; the same butter pulled over three and a half slices. Label: Noon, London, 21 June and 22 December. Drawn with a beam that doesn't widen, like sunlight. The air left out.
> sound: a torch click, four ticks, then nine and a half more, faster. A knife on toast.
> source: S7

## days {lead: 0.2, tail: 0.5}
And there's one more thing. On its longest day, London gets more than sixteen hours of daylight. On its shortest, less than eight. [pause 0.3] Why? We'll come back to that.

Steeper light, and more hours of it. [pause 0.35] That's summer. [pause 0.3] It was never the distance.
> see: two rows of squares along the edge of the cloth, one square an hour: 16.6 in the light, 7.8 in the light. A question mark stays beside them. Then the whole card, complete: it leans, steeper, longer. The struck-out CLOSER beside it, and TILT without its question mark.
> sound: quick ticks, a short row and a long one.
> source: S9

## week {lead: 0.4, tail: 0.6}
Now you know it. [pause 0.3] Or it feels that way. And in a week?

In one experiment, students learned forty words of Swahili. {Mashua|[Mashua](/mɑʃˈuɑ/)}: boat. Some kept testing themselves on every word. Others dropped a word from the tests as soon as they knew it. That day, nearly everybody had all forty.

A week later, the first lot still knew about thirty-two. [pause 0.3] The others, about fourteen. And what had both of them expected? The same: about half. [pause 0.3] They couldn't feel the difference.

So don't stop testing yourself once you know it. And in a week, ask yourself again, out loud, [pause 0.2] on your own. That's the part the AI can't do for you.
> see: forty word cards in a grid, one turned over: mashua, a small paper boat. Two jars with forty word cards each: both are given the same label by hand, "about half". Seven leaves off the calendar. The jars are emptied on the cloth, one square a word: 32 and 14 of the forty (small label: 80 percent; 36 and 33 percent). Then the calendar again, a ring round a day.
> sound: cards, seven leaves, one pencil ring.
> source: S5

## quiz {lead: 0.4, tail: 0.6}
Couldn't the AI just test you? Ten questions, four answers each. We had sixty of those made, about the seasons, bread and balance sheets.

Here's one, and we've covered up the question. [pause 0.3] Take the longest answer. [pause 1.4] Right. And this one? [pause 1.2] Right again.

If you know nothing at all, and always take the longest, you get half of them right. By pure luck, it'd be a quarter. [pause 0.3] Our guess: the right answer has to be true, and that takes more words.
> see: a real quiz card with a tea towel over the question, four real options below, of very different lengths. A finger takes the longest; the towel is pulled away: "Why does slowly risen dough taste better?" A second card, a third. Then 600 small options as bars, the longest of each four coloured, and half of these get a tick. Label: Our own count, 24 December 2026, 60 quizzes, 600 questions: 51.5 percent.
> sound: a towel pulled off, twice. Ticks.
> source: L3

## open {lead: 0.3, tail: 0.6}
Better: "Now ask me five open questions, one at a time. No options." [pause 0.3] The first one we got is the one we still owe you.

@ai: Picture the Earth spinning once a day, with one half lit by the Sun. Why does leaning towards the Sun give a town more than twelve hours of daylight?

[pause 2.2] Look at the blue pin. [pause 1.8] It spends most of its turn in the light. Now put the orange on the December side. [pause 1.6] Most of its turn in the dark.

Reading that takes two seconds. [pause 0.25] This took longer, but you've watched it happen.
> see: the question on a slip. Lamp on, room dark: the orange in June, turning once, slowly; the path of the blue pin is drawn as a ring, the lit part bright, the dark part thin, and an hour counter runs with it: 16.6. Then December, the same turn: 7.8. The white pin does the opposite, unremarked.
> sound: one tick an hour, twenty-four in all, a different note in the light.
> source: L2, S9

## notes {lead: 0.3, tail: 0.5}
One more trap: your own notes. We planted three mistakes in ours, and asked for flashcards. The two bigger ones put them right. [pause 0.3] The smallest copied at least one onto the cards, eight times out of ten.

So begin like this. "First tell me what in my notes is wrong." [pause 0.25] After that, not one mistake got through.
> see: a stained page of notes with three weevils sitting on three words. Flashcards are cut from it. On the cards of the small model the weevils have come along. Then the line is written on top of the page, the weevils are picked off one by one, and forty small stacks of cards stand clean.
> sound: scissors. A tiny tick for each beetle.
> source: L4

## limits {lead: 0.3, tail: 0.5}
And what can't our tests tell you? Whether you learn more this way. The other experiments did look at learning, but none of them used these three lines.

We tried them on one maker's AI, with one question about the sky, on one day. And an AI can get things wrong. Before you pass anything on, check it with one good source.
> see: the three-line card on a very large empty table. Four small things are put around it with names, in this order: "not tested: you", "one maker", "one question", "one day". Then a good old book is put beside the phone.
> source: L1, L2

## cost {lead: 0.3, tail: 0.5}
All of this has a price. It's slower, and it feels worse. In physics classes at Harvard, the students who had to work things out themselves learned more, [pause 0.2] and felt that they'd learned less.

So if you only want to know when the shop shuts, just ask. Keep the three lines for what you still want to know next year. How your pension works, say.
> see: two kitchen scales. On one, "learned", the needle goes up; on the other, "felt like", it goes down, at the same moment. Then a shop door with its opening hours, a quick glance, done. On "pension": the recipe card, line one filled in for once with something else: I want to understand how my pension works. My first guess: a pot with my name on it.
> sound: two spring scales.
> source: S6
> james: room for a line of your own, if you like: one thing you asked an AI to explain this year and could not explain a week later. The film is complete without it, and the page "Season one" asks for it (key orange in studio/season/season.yaml).

## again {lead: 0.5, tail: 0.7}
So. One more time. Out loud. [pause 0.5] Why is it warmer in summer than in winter?

[pause 4.6] It leans. The light comes down steeper. And the days are longer. [pause 0.5] If you had those three, that's enough for today. [pause 0.3] Ask yourself again in a week.
> see: the table as in the first shot, the same question on the card, the timer wound to five. While it runs, three silent helpers lie on the cloth: the slanted skewer, four lit squares, the ring of the blue pin. They light up one after another, a little before the words.
> sound: the timer, longer this time. The small ring from the start.

## take {lead: 0.4, tail: 1.6}
Here's one to take with you. Singapore hasn't got a summer. [pause 0.4] Why not?

[pause 0.7] The three lines are in the comment at the top. Put Singapore in line one, and answer what the AI asks.

[pause 0.6] And then you can eat the evidence.
> see: a third pin, red, on the equator line of the orange. The three lines on their card, whole, held long enough to photograph; line one now asks about Singapore, and the place after "My first guess:" is empty. Then the skewer comes out, and the orange is peeled; the last picture is the peel in one long curl on the checked cloth, with the pins stuck in a cork beside it, and one piece missing.
> sound: peel. Then room tone.

## receipt {dur: 13}
> see: the end card, the same till receipt in every film (kit/receipt.js). The bars at its foot are the 60 quizzes: how many of ten the longest answer got right. Beside it a frame and a circle stay free for YouTube's next video and its subscribe button.
> sound: a small printer, a tear, then eight quiet seconds of music.
> source: L1, L2, L3, L4
