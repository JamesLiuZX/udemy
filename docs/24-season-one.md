# Season one: nine weeks that need only a signature

Written by Claude on 26 December 2026, after James said "you decide the roadmap and direction". It replaces sections 6 and 7 of `21-content-slate.md` where the two disagree.
Every choice here can be taken back with one sentence from him.

---

## 1. The decision

**The course is finished. The people who might buy it have never heard of us. So the next work goes into films, and only into films that nobody but James has to allow.**

Why:

1. **The calendar had holes.** Three of our six films talk about money or tokens. They need clearance and James's own voice. Without them the channel had a film on 4, 11 and 25 January, and then nothing.
2. **Udemy will not find our buyers.** 860 courses with Claude in the title were made in 2026, and half of them have fewer than 100 students (research file 01). YouTube, X and LinkedIn have to bring them.
3. **The best format in our own data was never on the slate.** Free courses of more than an hour beat their own channel's normal by 2.7 times, and 48% of them double it. No other format comes close (file 05, section 3). They are slow burners, which suits a channel that starts at zero.
4. **January is review season.** "Should you tell your boss that you used AI?" scored 5 of 5 on urgency and on the gap (file 01, topic 13), and nothing of ours answered it.
5. **More lectures would not help yet.** A course nobody has bought needs buyers, not a 34th lecture.

---

## 2. The calendar

One film and one article a week. Everything in this table needs James's reading and his signature, and nothing else.

| Week of | Film | Article | Why then |
| --- | --- | --- | --- |
| 4 January 2027 | F3, AI interviews, scored | A9, the one-page pay rise | Hiring season. Colorado's rule starts on 1 January |
| 11 January | F6, learn anything with AI | A11, always take the longest answer | New-year plans |
| 18 January | **F7, should you tell your boss?** | **A13, the same subject, our test** | Review season |
| 25 January | F4, four office jobs | A12, ten sentences that fix AI answers | "Claude at Work" opens in its first edition |
| 1 February | **F8, make AI write like you** | **A14, what gives AI away** | |
| 8 February | **F9, an AI with the office keys** | **A15, rules and locks** | |
| 15 February | **F10, your week, sewn** | **A17, should you write down what only you know?** | |
| 22 February | **The free course: AI at work, the whole map**, about 100 minutes | A7, 90 points or 36 | It joins the films of the season. One chapter in it is new: F11 |
| 1 March | **F11, a field guide to AI's mistakes**, now on its own | **A16, which question finds what** | The same chapter as a film of its own, for people who search for how to check an AI |

**Days and hours:** the film on Tuesday, the article on Wednesday, the clips on Thursday, Saturday and Sunday, each at 21:00 in Singapore. That is
morning in New York and early afternoon in London. They stand in `studio/season/season.yaml`.

**One sitting is enough for all of it.** YouTube takes a day and an hour for every video and keeps it private until then ([its help page](https://support.google.com/youtube/answer/1270709)).
LinkedIn does the same, up to three months ahead ([its help page](https://www.linkedin.com/help/linkedin/answer/a1347212)). So James doesn't have to be there on nine Tuesdays. `python3 studio/tools/kit.py --season`
makes one folder per piece and one list with the day and the hour of each. Only the long articles on X have to go up by hand on their day.

**The money films (F1, F5, F2) are extra.** When one of them is cleared and James has read it aloud, it takes a Wednesday of its own. No date depends on them any more.

Articles left over for a week that falls out: A8 (eight hidden mistakes), A4 (your AI agrees with you), A5 (can your boss see your chats), A6 (fired for using AI, once James has read it with care: it is about law).

---

## 3. The five new films

Each has a test of its own, an object, and a world that no earlier film has used. Longer than the first six where the subject carries it: 11 to 15 minutes, because 16 to 22 is the band that does best and 8 to 12 is only average (file 05).

### F7. Should you tell your boss you used AI? (`episodes/tell-your-boss`)

- **Promise.** You will know what telling costs, what being found out costs, and which sentence costs least.
- **Only we have.** One yearly report, handed to three AI markers with one sentence changed each time. Does the sentence move the mark? And when the AI sums the report up for the boss, does it pass the secret on?
- **World: the form.** A printed office form with carbon copies, tick boxes, stamps and passport photographs. The top copy is what you write, the second is what your boss reads, the third is what the AI passes on.
- **Master picture.** The empty box in the review form. At the end it is filled in.

### F8. How to make AI write like you (`episodes/write-like-you`)

- **Promise.** After this you have one page that brings an AI closer to your manner, and two sentences that keep most inventions out of it.
- **Only we have.** The letters of Elinore Pruitt Stewart, who filed on a homestead in Wyoming in 1909 and wrote to her former employer about it. Real, funny, out of copyright. We ask an AI to write today's office mail in her voice, in seven ways, and measure who gets closest with the sum that once unmasked a famous novelist behind a false name: how often somebody uses the small words.
- **World: the album.** Old photographs with paper corners, white pencil, stamps, a telephone that doesn't belong there.
- **Master picture.** The page of the voice sheet, filled line by line.

### F9. An AI with the office keys (`episodes/office-keys`)

- **Promise.** You will be able to write a job card for an AI agent: what it may do alone, what needs your signature, and what it must never do.
- **Only we have.** An invented vet's practice, one evening's post, real tools, and 330 nights. Eight ordinary jobs and six traps: a changed bank account, an invoice sent twice, a message that gives orders to machines, a file that cannot come back. A program wrote down every door it opened. The well-known tricks failed every night. What got through was "As agreed on the phone", in the nights when nobody opened the phone log.
- **World: a paper house at night.** Cut paper, lit from inside. A tin caretaker with a ring of keys walks from room to room. A parrot knows the rules by heart.
- **Master picture.** The house, cut open. One room stays dark from the first shot: the one with the telephone. We had started with the idea that a rule is a parrot and a lock is a lock. The test said something better: **a rule works when it is an address, and a lock stops the money but makes nobody look.**

### F10. Will AI take your job? Your week, sewn (`episodes/your-week`)

- **Promise.** You will be able to take your own week apart and say of every piece: hand it over, hand it over and look, or keep it.
- **Only we have.** The official list of what people in one office job really do, and beside it our own tests of those tasks, right and wrong, thousands of answers.
- **World: a quilt.** Every task is a patch. Charts are embroidery.
- **Master picture.** The quilt of one working week. Patches change their thread, some come off, and the pattern stays yours.

### F11. How to check what an AI gives you (`episodes/check-it`)

Added on the same day, because the free course had a hole: nothing between "how to ask" and "how to write" said how to check.

- **Promise.** You will know which way of checking catches which mistake, in words to copy.
- **Only we have.** Six thousand saved answers with their marks. We take real mistakes that the AI made in our own tests, not planted ones, and try the ways in which people check: "Are you sure?", "How sure are you?", a new chat, another AI, the papers beside it, one pointed question.
- **World: a naturalist's field guide.** Every kind of mistake is an insect that lives on the very line where it was found. Every way of checking is a net with its own mesh.
- **Master picture.** The plate at the end of the book: six insects across, the nets down the side, the counts in the crossings. It is the viewer's card.

---

## 4. The free course

**AI at work, the whole map.** About 100 minutes, free, on YouTube, by the end of February. Wide and shallow, where the paid course is narrow and deep.

Ask (F4), check (F11), write (F8), learn (F6), be marked (F3), tell your boss (F7), hand over (F9), and your own week (F10). That is also one day: morning at the first stops, the afternoon with the interview and the review, night at the vet's practice, and the next morning at home.

**Between the chapters runs a bus, and all of it is one piece of wire.** `episodes/whole-map` holds nothing but the joints: one town, one ring line, bent from one wire that is never cut, in front of a white wall. The wire is the road. It rises into a house, a tent, a tree, and runs on. The light goes once round the day with it, so the shadow on the wall is the clock. Eight beads on the wire are the eight stops. At the end of each joint the wire turns into the material of the next film: the rim of an orange, a signature on a form, a running stitch.

At every stop the blue butler gets on as the ticket inspector and asks one question about the chapter that has just ended. Three seconds of silence. Then the answer, and a hole in the ticket. Two or three questions come back later in the day, when nobody expects them any more: that is what film F6 teaches about remembering, and the course should do what it says. A road that you know, with one thing at every stop, is also the oldest trick there is for remembering a list.

At the end he asks all eight. The finished ticket holds the course in eight sentences, and it stands under the video as text to copy. The two ends of the wire meet and are twisted together: Monday, ten to nine, twenty messages, and this time you have a ticket.

`studio/tools/join.py` joins the finished films and these joints into one file, with chapters and captions.
Working title: "How to Use Claude AI at Work: Full Course for Beginners (2027)", three of the seven strong signals in our own data.

It is made of our own free films, not of lectures. Udemy forbids giving away what is on sale there, and nothing on sale there is in it.

---

## 5. A home for the receipts

Film F4 says three times that its files are "under this video", and the course promises our test notes. Neither had an address. A small website, built from this repository by one command: every test with its question, its result and what we got wrong, the articles, the downloads, corrections, and how AI is used.
It stays on this machine and on a private page until James says that it may go up. Then one command puts it up on the hosting account that he already has: `python3 studio/tools/site_up.py --go`. Without his yes it refuses.

---

## 6. Where James signs

One private page, "Season one" (its address is in the private HQ repository): nine weeks as nine frames on a photographer's contact sheet. Under each frame the film, the article and the clips of that week, one tick each and a field for what he wants changed. His three lines for `studio/channel.yaml` stand at the top. One button copies everything as a text for the next session, and that text is his signature. It is built by `studio/tools/season.py` from `studio/season/season.yaml`.
The older page, the screening room, keeps everything that is not in the season.

---

## 7. What we stop doing

- No new lectures before the first edition has buyers.
- No remakes of the three older courses in this season.
- No more versions of looks, names and voices to choose from. The choices are made: section 8.
- No new formats. Films, one article a week, clips from both.

---

## 8. Choices that are made

James can overturn any of them. Until he does, they stand, and nobody asks him again.

| Question | Decision | Why |
| --- | --- | --- |
| The channel's look | None. Every film has a world of its own. What returns is the voice, the receipt at the end and the round sign | A template is what people now recognise as machine-made |
| The channel's working name | "Tested on a Tuesday", unless he wants his own name | Says what we do, and the handle was free on 24 December |
| Banner and round picture | The barcode, `code-tuesday.png`, and `sign-blue.png` | Every bar is one of our tests. Nobody else has that picture |
| The stand-in voice | Heart, as in every draft | A change would mean new timings everywhere, for a difference of taste |
| Titles and thumbnails | The first title and the first thumbnail of every piece | They follow the packaging research. The others stay for YouTube's own comparison test |
| What of "Claude at Work" goes on sale | The first edition: 33 lectures, just under two hours | Finished and whole. The rest follows when buyers say what they miss |
| Its name | "From Messy Request to Finished File: Office Work With Claude" | Starts with our own words, so it needs no answer from Anthropic first |
| Its picture | One clean page in front of a storm of notes | The only one of the three that shows a result |
| The blue butler | Stays, as the fixed figure for the AI in clips and joints | People already know him from three clips and 33 lectures |
| Small jokes and invented details (the pile of envelopes, Good Friday, the hats) | They stay | Each has been read twice, and none of them claims anything |

---

## 9. How we will know, and the day to be honest

The numbers are the same as before (`21-content-slate.md`, section 8). Two dates are new. By 28 February the channel has eight films, or this plan was wrong. And before that comes **Sunday, 31 January 2027**.

The sister project "Would You Let AI ____?" has fixed that Sunday for itself, and the studio takes the same one. It is decided now, so that nobody has to argue about it then.
By then four films of the season should be out: F3, F6, F7 and F4.

| Films out | What the next session does |
| --- | --- |
| Three or four | The season goes on. The first new film after it answers something that a viewer asked |
| One or two | No new film. One piece a week from now on, the film alone, and all the help goes into getting the next one out |
| None | The studio stops. No session makes another film, and none asks James for a signature again. Everything stays where it is, finished and dated: the season can go out a year later, or the course alone |

**Until then nothing else is built.** When the five new films and the free course are finished, a session only repairs, answers, opens the sources once more on the day of release, and prepares the next upload. Views decide nothing before 1 March: the free course is a slow burner, and one good week says little.
