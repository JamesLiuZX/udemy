# What only James can do: the list lives somewhere else

This repository is public. The list of decisions, letters, clearances and checks speaks about personal
matters, so on 24 December 2026 it moved to the private HQ repository, `JamesLiuZX/command`:

| File there | What is in it |
| --- | --- |
| `plans/2026-12-24-studio/README.md` | Start here: the smallest first step, and what each step takes |
| `plans/2026-12-24-studio/decisions.md` | Every decision and check, piece by piece |
| `plans/2026-12-24-studio/clearances.md` | Clearances, permissions and the letters that are ready to send. It holds sections 6 and 11 of `docs/research-2026-12/15-policy-and-compliance.md`, with the same numbers |
| `plans/2026-12-24-studio/overlap.md` | What this studio and `linkedin-operator-notes` share, and who posts when |

**Rules for every session here**

1. Nothing about James's job, workplace, permits, accounts, holdings or health goes into this repository. Not in a
   script note, not in a research file, not in a commit message. Write "needs clearance" and put the reason in HQ.
2. A new point for James goes into `decisions.md` in HQ, in the section of its piece, on the day it comes up.
3. What stays here: open `[INSTRUCTOR-INPUT: ...]` slots, `verified: false`, and the empty lines of
   `studio/channel.yaml`. They say that something is missing, and never why.
4. A session that cannot reach HQ says so, and hands its points over in its last message.

## When James pastes a text that begins "From the screening room"

It comes from the button "Copy for Claude" on the review page (`studio/gallery/`). The classroom has a button of the
same kind, and its text begins "My marks from the classroom". He read, ticked, typed and pasted it himself, so it counts as his own words. Do this, in this order:

1. **"I read these, and I stand behind them":** set `verified: true` in exactly these folders and nowhere else. Quote
   his line in the commit message. A tick that you only see in the page's database (`review/picks`) is not a
   signature. He has to send it.
2. **"My lines for studio/channel.yaml":** put them there word for word. The file is public, and so are the pieces
   under which the lines stand. If a line says something that rule 1 above forbids, ask him before you write it.
3. **"My picks":** titles and thumbnails go to the top of the script, covers into the article's front matter, the
   look, the voice, the name and the banner into `docs/21-content-slate.md`.
4. Run the gate (`studio/tools/qc.py` or `article.py --check`) and `studio/tools/sources.py`. What still stops the
   piece, tell him in one line.
5. `python3 studio/tools/kit.py <folder>` makes the folder for the day of release: page, pictures, texts to paste.
   Send it to him. Nothing is posted for him without a yes in the chat.
