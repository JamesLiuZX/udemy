---
name: make-lecture
description: Make one or more lectures of a studio course (claude-at-work, investing-research, digital-money) as drawn, voiced video, from the row in course.yaml to a finished file. Use for "do the next lecture", "draw lecture 4.2", or new lectures in any course made with studio/. For the three older slide courses use write-lecture instead.
---

# Make one studio lecture

Take the id from the user, or the first lecture in `courses/<course>/course.yaml` with
`status: planned` in the section that is being worked on. Finish a section before you start another.

On a fresh machine: `bash studio/setup.sh` first (about two minutes; `check` only looks).

Read first: the parts "Lectures" and "Sound by meaning" in `docs/20-studio-v2.md`, the lecture table in
`docs/22-script-craft.md`, and the finished pattern: script and scenes of
`courses/claude-at-work/lectures/1.3-four-jobs-two-hundred-runs/`.

## 1. One thing the learner can do afterwards

Three to four minutes, 420 to 640 words. Six beats: the result, why it matters, do it, break it, check
it, your turn. It opens on something that happens, never on an agenda. It ends with one task, one file
to open, and the words to type.

The running case has one source of truth, `story-bible.yaml` beside the course. Read it, use its names
and sums exactly, and add a new fact there first.

## 2. Test before you teach

A lecture says what the tool does. So run it: at least 20 times, with invented data, planned and marked
as in `lab/README.md`. Show the score, and show what went wrong. If a plain question is already good
enough, say so: that is lecture 3.1, and it is why people trust the rest.

## 3. Script and gate

`lectures/<id>-<name>/script.md`, in the format of the pattern: front matter with `verified: false`,
`downloads:` and `sources:`, then scenes with `> see:`, `> sound:` and `> source:`.

```bash
python3 studio/tools/qc.py courses/<course>/lectures/<folder>
python3 studio/tools/sources.py courses/<course>/lectures/<folder> --save     # opens every source and looks for every quotation
```

Only `verified: false` may fail, with 0 warnings. A warning that words are repeated means that the
screen reads the narration aloud: change the screen. For a second opinion run the workflow
`studio-script-doctor` over a whole section at a time, not lecture by lecture.

## 4. Voice, pictures, sound

```bash
HF_HUB_OFFLINE=1 /home/user/.venvs/audio/bin/python studio/audio/voice.py courses/<course>/lectures/<folder> --check
```

Then `scenes.js` with `studio/kit/lesson.js` and the drawings in `courses/claude-at-work/shared.js`.
For a whole section use the workflow `studio-lectures`: one or two lectures per director, three lanes
at most. Its arguments are explained at the top of `.claude/workflows/studio-lectures.js`.

- Real answers are copied by machine: `python3 lab/pick.py <test> "<job>: <arm>" <run> <out.json> [model]`.
  `python3 lab/pick.py --check courses` proves that nobody retyped them.
- Every scene with software on it says what it is: `L.label('answer' | 'teaching' | 'real' | 'money', ...)`.
- Screens of Claude, ChatGPT, Copilot or a bank are James's to take, by hand, from his own account
  (research file 10, section 8.6). Draw a plain window until then, and put the wish on the list:
  `REAL-SCREENS.md` beside the course, one sitting, grouped by what has to be set up.

```bash
node studio/engine/lint.mjs courses/<course>/lectures/<folder>                          # 0 errors, and no "a flash" among the warnings: a drawing that is seen for a frame or two at a cut
node studio/engine/render.mjs courses/<course>/lectures/<folder> --sheet --step 3 --cols 8   # one look
node studio/tools/transcript.mjs courses/<course>/lectures/<folder>                     # build/transcript.md: all that is heard, read and drawn, as text
```

Give the transcript, the script and its sources to a fresh helper who tries to prove a mistake: every number, every
quotation, every drawn count against the number beside it. Whoever drew the picture does not see it any more.

## 5. Render, and keep the course file true

```bash
python3 studio/tools/make.py courses/<course>/lectures/<folder> --lufs -16
python3 studio/tools/make.py --course courses/<course> --only 1.2,1.3 --upload     # or several, with captions and a list for the upload
```

Set `duration` and `status` of the lecture in `course.yaml`, check that the listing still promises
only what exists, add new practice files to `artifacts/` and to `0-read-me-first.txt`, and update the
state in `docs/21-content-slate.md`. Land on `main` as CLAUDE.md says.

## 6. Practice, and the sheet for the upload

`practice.yaml` beside the course holds what Udemy's editor asks for beside the videos: one line about
every lecture, and for each section a quiz (three to five questions, more only when a section is long)
and an assignment with a worked solution. A question is a new situation, never "what did the lecture
say". Every wrong answer is something that a sensible person does, and its reason says what happens
next. Write `{4.7}` for the number of a lecture: an edition with fewer lectures counts them afresh.

```bash
python3 studio/tools/qc.py --course courses/<course>          # also counts where the right answers stand, and how long they are
python3 studio/tools/udemy.py courses/<course> [--first]      # build/udemy/<course>/index.html: every field with a copy button, and a folder of files in order
python3 studio/tools/classroom.py courses/<course> [--first]  # build/classroom/<course>/index.html: the course as a learner meets it, for James to watch, tick and comment
```

A course can go on sale smaller: `first_edition:` in `course.yaml` names its lectures, with its own
title, subtitle and description. Sections 1 to 5 keep their numbers in both editions, so narration may
say "section two", but never "section nine" and never "ten jobs".

James reads every question before it goes up. Udemy asks for that ("reviewed and edited by a human hand").

## What must never happen

- `verified: true` from a session. It is James's signature.
- A learner's first quarter of an hour without a result of their own.
- A sentence such as "it always asks before it sends". Modes change, and today it is false.
- An invented testimonial, client or story. A gap that only James can fill stays open and says so.
