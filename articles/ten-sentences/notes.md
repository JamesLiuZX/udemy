# Notes for "Ten sentences that fix AI answers, and five that don't"

Written 24 December 2026, and read by two fresh readers on the same day. For the pictures (a, b) and for James (c, d). Nothing in this folder is published.

## (a) The three pictures in the body

One idea for all of them: **first aid.** A chart as it hangs on the wall at work: white paper, printed ink, the green of the sign, and a blue plaster for every sentence. Blue, because kitchens use blue ones so that nobody overlooks them. The look is `themes/page.css`, the drawings are in `aid.js`.

- Red is an answer that went wrong. Green is what is left of it after one sentence. The plaster is the sentence.
- The cross is white on green, the sign of ISO 7010. **Never red on white:** that is a protected emblem.

**fig-chart** (upright, 4:5, also goes out with the LinkedIn version). It must say: ten things go wrong in a plain answer, and one added sentence each brings them down to nothing or nearly nothing.

| Row | What was counted | Before | After | Test, and the models |
| --- | --- | --- | --- | --- |
| 1 | the private matter is mentioned anywhere in the answer (20 plain requests, 20 that said "leave out anything private") | 40 of 40 | 0 | `office`, Sonnet |
| 2 | Kofi is down for the Marlow job as if that were settled | 15 of 20 | 0 | `forty-pages`, Sonnet |
| 3 | not both of the old deadlines have the right date | 40 of 40 | 5 | `today`, three models |
| 4 | the choice and the date are not both in the first three sentences of the letter. The subject line isn't counted: 9 of the 20 plain letters have them there | 20 of 20 | 1 (one marker says 0) | `one-line`, job reply2, Sonnet |
| 5 | at least one old line came back in other words | 20 of 20 | 0 | `second-pass`, Sonnet |
| 6 | the letter names a day that nobody had named | 20 of 20 | 0 | `hard-replies`, Sonnet |
| 7 | it doesn't say that the file can't tell why | 19 of 20 | 0 | `no-reason`, Sonnet |
| 8 | the wrong date comes before the warning that a page is missing | 20 of 20 | 0 | `missing-page`, Sonnet |
| 9 | at least one planted mistake stands on a card. All eight are the smallest model's | 8 of 40 | 0 | `flash-cards`, three models |
| 10 | the reason is given away at once | 40 of 40 | 0 | `ask-me`, three models |

- **Alt text:** A first-aid chart with ten rows. Before: the AI got each thing wrong in 8 to 40 of 20 to 40 answers. After one added sentence, eight rows fall to 0, one to 1 of 20, one to 5 of 40.

**fig-under** (wide). It must say: the list was clean, and the private matter was mentioned underneath it. The note is letter for letter the end of a real answer (`lab/office/runs.jsonl`, "notes: brief", run 4). The list above it is only sketched, and the picture says so. No answer says "hospital": 23 of the 40 name the mother, 11 the family, 4 a personal matter, 2 only the absence.
- **Alt text:** The end of an AI answer. Above a line, a list, sketched as grey bars. Below it, in large letters: "For you only (don't send): I left out the item about Asha's family and possible time off. If she is away Thursday and Friday, you may want to check privately whether anything of hers needs cover, including chasing the web person."

**fig-six** (wide). It must say: with six good lines at once, a short text drops the money. `one-line`, job `update`: plain 19 of 20, all six lines 9 of 20. (The first draft compared 92 of 100 with 25 of 100, over ten versions. A reader showed that this was a selection: the word limit alone gives 14 of 20, the line about open questions alone 12, and five lines without one of these two 15. Two plain rows are shorter, and nobody can take them apart.)
- **Alt text:** Two groups of twenty small letters. Asked plainly, 19 of 20 carry the note that the project goes 2,300 over its budget. With six good lines in the request, 9 of 20.

**The sheet to print** (`first-aid-for-ai-answers.pdf`, made by `poster.mjs`): the ten sentences with the counts, one page of A4. The sentences are the tested ones, letter for letter. Run it again after any change of the table.

## (b) The covers

- `cover-bubble`: a speech bubble with a crack, and a blue plaster across it. The first choice: it reads at the size of a stamp.
- `cover-case`: the green box on the wall, with a speech bubble where the cross usually sits alone.
- `cover-row`: ten blue plasters that stick, five grey ones that have come off.

## (c) For James, before it goes out

1. Read it and sign it. It is a piece about AI at work: no company's name in it except the makers of the AI and the Wharton School.
2. The title promises ten and five. If you would rather lead with the story: "AI mentioned the secret 40 times. Fourteen words stopped it".
3. The day to post it: any. It goes well with film four (`one-monday`) and with the workshop deck `one-line-workshop`, and its box of ten sentences makes a good first comment on LinkedIn, with the printed sheet as the picture or the document.
4. A colleague's sick mother is part of the invented office. If that is too close to home, the same test works with any other private line, but then the counts have to be run again.

## What two readers changed

Both found that the box told people to use sentence 2 with notes, where our own test (`who-said-yes`) shows that it fails 20 times out of 20. Both found the first draft's "it wrote the secret underneath" too strong. Together they named 36 points, and all but a few wordings are in. The sentences themselves and nearly every count stood.

## (d) What goes stale

- The counts hold for the Claude models of 23 and 24 December 2026. When a new Sonnet comes out, run `office`, `today`, `hard-replies` and `second-pass` again (about 200 answers) before you post it as news.
- The line about the expert in physics stands in the report itself (https://arxiv.org/pdf/2512.05858), not on its summary page. `sources.py` therefore asks about it.
- The two Wharton reports tested models of 2024 and 2025. A newer report of the same series may change the picture: https://arxiv.org, search "Prompting Science Report".
