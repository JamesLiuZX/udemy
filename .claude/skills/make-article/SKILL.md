---
name: make-article
description: Write a long X article (1,500 to 2,500 words) with drawn figures, three covers, a teaser, follow-up posts and a LinkedIn version. Use for "write an article", "turn this film into an article", X long-form, thought pieces or one-pagers on AI, work, money, crypto or tokenisation.
---

# Make one article

An article stands on its own. It shares a test or a story with a film, never the film's text.
The bar is `articles/fifty-coins/`. Read it before you write.

On a fresh machine: `bash studio/setup.sh pictures` first.

## 1. What makes people save it

The measure is saves per 1,000 views; five is good (`docs/research-2026-12/07-x-articles.md`, sections 6, 8, 9).

- Title of ten words or fewer, one promise, no income claim.
- In the first 60 words: something that was done or measured, with a number or a date.
- About ten headings that each claim something. Uneven sections. One thing to copy.
- A section on where this fails. A closing question that can be answered in one line.
- "We" is the studio and its tests. Never "I", never an invented client, feeling or credential.

## 2. Files

`articles/<slug>/` holds `article.md` (the format is explained at the top of `studio/tools/article.py`),
`linkedin.md` (a native rewrite, 150 to 230 words; the page adds the last lines: whose views, what the AI did, what he owns), `notes.md` (a brief for every picture, what James
has to decide, what goes stale), and `figures.js`, `figures-tall.js`, `covers.js`.

```bash
python3 studio/tools/article.py articles/<slug> --check       # the gate
python3 studio/tools/article.py articles/<slug> --pictures    # draws pictures/*.png, then the gate
python3 studio/tools/kit.py articles/<slug>                   # one folder and one zip for the day of release
python3 studio/tools/sources.py articles/<slug> --save        # opens every source and looks for every quotation
```

The interests line, the sign-off and the contact come from `studio/channel.yaml`. Do not write them into the text.

## 3. Written, checked, drawn, looked at: by four different pairs of eyes

The workflow `studio-articles` does all four steps; its arguments are explained at the top of
`.claude/workflows/studio-articles.js`. By hand, keep the steps apart:

1. Write, with every source opened in this session.
2. Check as a stranger who assumes mistakes: every number, date and quotation at its origin, then the
   text as a tired person on a phone, then the tells of a machine. Cut at least 5 percent.
   (The mistakes to hunt for: "The second reader" in `docs/22-script-craft.md`.)
3. Draw. The headline of a figure states the finding, every value stands beside its mark, one scale,
   bars start at zero. Text 72 px or more in the finished picture. A cover is one drawn object without words.
4. Look at the pictures at 340 px wide, which is a phone, and repair what fails. One figure is upright
   (`figures-tall.js`, 4:5): it goes out with the LinkedIn version. Name it in the front matter: `portrait: fig-<name>`.
   When the piece holds something to copy, a page to print is worth an hour: `sheet: <file>.pdf` in the front matter, made by a script in the folder (example: `articles/ten-sentences/poster.mjs`).

## 4. What must hold

- Every paragraph with a number has a link, or says "example", "made up", "simulated" or "our run".
- No tables in the body: X drops them. Draw them.
- Nothing that advises to buy, sell or hold. No legal advice. No referral links. No employer's name.
- Law and work: private people are named by their role only, with country, court and date.
- The look differs from the last two articles (see the table of looks in `docs/20-studio-v2.md`).

## 5. Close it

Update `docs/21-content-slate.md` (row, date, state) and, in the private HQ repository, `plans/2026-12-24-studio/decisions.md` (his doubts; `docs/23-decisions-for-james.md` says why),
add it to `studio/gallery/gallery.yaml`, commit the text, the sources of the pictures and `pictures/`,
and land on `main`. James reads, signs and posts it himself. On the day it goes out, run `sources.py` again: it says which
pages have changed since, and whether our lines still stand on them.
