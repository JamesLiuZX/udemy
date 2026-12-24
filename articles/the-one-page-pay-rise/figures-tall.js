// The tall figure of the article: five versions of the request, one reply from each, and the average mark.
// The quotations are word for word from our own test (test/runs.jsonl, 23 December 2026). The marks are the averages of that test.
import { film, range } from 'kit/film.js';
import * as A from 'kit/looks/ledger-art.js';
import { RED, GREY, SOFT, table, head, words } from './figures.js';

const ROWS = [
  ['The email: “6 hours a week”', 2.0, GREY, ['“the job now takes less time.', 'You want me to pay <i>more</i> for that?”']],
  ['One page, first draft', 6.0, GREY, ['“The page puts the two things next to each', 'other and hopes I’ll join them up.”'], '(the new steps, and the contract that ended)'],
  ['Kit “will confirm why”', 6.8, GREY, ['“a promise of an answer, not the answer”']],
  ['Kit says why', 7.9, GREY, ['“wasn’t that just your job?”']],
  ['What the job was before', 8.0, RED, ['“I was looking for a reason,', 'and the best one I’ve got is my own budget.”']],
];

export default film({ theme: 'ledger', scenes: {
  async 'fig-questions'(s) {
    const d = await table(s), L = 56, W = 968, U = W / 10, H = 62, Q = 46, LEAD = 52;
    head(d, 'Every repair brought a new question', L, 48, W, 81);
    words(s, 'One reply from each version, with its average mark out of 10', L, 134, 44, { weight: 600, color: SOFT });
    const tall = r => H + 8 + r[3].length * LEAD + (r[4] ? 50 : 0), gap = (1122 - 198 - ROWS.reduce((a, r) => a + tall(r), 0)) / (ROWS.length - 1); let y = 198;
    ROWS.forEach((r, i) => {
      const [name, mark, colour, quote, gloss] = r, w = mark * U, cap = y + H / 2 - 0.35 * 46;
      // the whole scale, 0 to 10: a white tape. On it a strip of paper as long as the mark, which is printed at its end.
      d.add(A.sheet(`scale|${i}`, W, H, { stock: '#fdfcf6', seed: 31 + i, k: 2, curl: 0 }), { x: L, y, px: 0, py: 0, dark: 0.5 });
      d.add(A.sheet(`strip|${i}`, w, H, { stock: colour, seed: 41 + i, k: 2, curl: 0 }), { x: L, y, px: 0, py: 0, dark: 0.8 });
      words(s, mark.toFixed(1), L + w + 16, y + H / 2 - 0.35 * 74, 74);
      words(s, name, i ? L + 18 : L + w + 128, cap, 46);
      // The opening quotation mark hangs in the margin, so that the words line up with the bar.
      words(s, quote.map((q, j) => (j ? q : `<span style="margin-left:-.44em">${q}</span>`)).join('<br>'), L, y + H + 8 + 0.232 * Q, Q, { face: 'Schola', weight: 400, lead: LEAD / Q });
      if (gloss) words(s, gloss, L, y + H + 8 + quote.length * LEAD + 11, 44, { weight: 500, wide: 80, color: SOFT });
      y += tall(r) + gap;
    });
    words(s, 'Our test, 23 December 2026. A machine (Claude Sonnet)<br>playing a tired finance director. Averages of 10 replies,<br>6 for the first draft. Robin and Kit are invented.', L, 1160, 44, { weight: 500, wide: 80, lead: 50 / 44, color: SOFT });
  },
} });
