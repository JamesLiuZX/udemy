# Films, courses and articles, made with code

![Six frames: a printed face with a tape in its mouth, a card on a kitchen table, three drawings from the course and a recreated chat window](docs/pictures/studio-front.jpg)

A script goes in, a finished film comes out. Every frame is drawn by a program, and every movement waits for its spoken word. If a sentence changes, the
film times itself anew. Nothing here is published yet. The voice is a computer's, and it is a draft.

## What is here

| | | Where |
| --- | --- | --- |
| **Six films, and five more being drawn** | 8:33 to 13:14 minutes, each with a world of its own: fifty coins, the register of Apple's owners, a printed face with a tape in its mouth, one Monday, two doors, an orange on a skewer; now an office form with carbon copies, a photograph album of 1909, a paper house at night, a quilt and a naturalist's field guide | `episodes/` |
| **Nine vertical clips, two trailers** | 30 to 55 seconds | `episodes/short-*`, `episodes/trailer*` |
| **A new course, "Claude at Work"** | The first edition: 33 lectures, 109 minutes, with quizzes, exercises and downloads | `courses/claude-at-work/` |
| **Two more courses, planned** | Investing research, and digital money. The first lecture of each is finished | `courses/investing-research/`, `courses/digital-money/` |
| **Thirteen long articles, and four more being drawn** | With drawn figures, three covers each and a LinkedIn version | `articles/` |
| **Three PowerPoint sessions** | Charts and words that you can edit, and notes with a clock | `decks/` |
| **38 tests of our own** | 37 of them put questions to an AI: 10,637 answers, all marked, all kept | `lab/` |
| **Three older courses** | 259 lectures as slides with narration | `courses/ai-*`, [how they are made](pipeline/README.md) |
| **Seven books** | English and Chinese | `books/` |

What comes next, in which order and why: [the slate](docs/21-content-slate.md). What people want to know, who makes it well, and what is allowed:
[the research](docs/research-2026-12/).

## How a film is made

1. **A test first.** Before a script claims something, we try it, count it, and keep every answer in `lab/`.
2. **The script.** Spoken words, split into scenes. [How we write](docs/22-script-craft.md).
3. **The voice.** The program notes when each word begins and ends.
4. **The picture.** One function for each scene, hung on the words: `at('fifty coins')`. Drawings, charts from data, 3D, recreated apps, real screens, filmed pieces.
5. **The sound.** 128 sounds and thirteen pieces of music, five of them written for one film each. A check names every word that something covers.
6. **The gate.** Spelling, sources opened again, open slots, reading speed, empty frames. And one thing that no program may do: a person reads it and signs.

```bash
bash studio/setup.sh                               # once on a fresh machine, about two minutes
python3 studio/tools/make.py episodes/fifty-coins  # script to finished film. It repeats only what changed
```

With Claude Code it takes one line: `/make-film`, `/make-lecture`, `/make-clip`, `/make-article` or `/make-deck`.

## Where to read on

| | |
| --- | --- |
| [How to make a video here](docs/20-studio-v2.md) | The engine, the looks, simulated screens, 3D, sound, your own voice and face |
| [How the scripts are written](docs/22-script-craft.md) | With the numbers behind the rules |
| [`CLAUDE.md`](CLAUDE.md) | The rules for every session, the map of the repository, the state of things |

## What holds for everything

- **A person answers for it.** Every piece carries `verified: false` until somebody has read it and signs. No program sets that line.
- **Nothing is invented for that person.** What only they can know stands as an open slot, and an open slot stops the piece.
- **It says what it is.** The computer voice, the AI's part in the work, recreated screens and made-up companies are named where you see or hear them.
