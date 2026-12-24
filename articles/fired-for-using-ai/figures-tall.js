// fired-for-using-ai: the tall pictures (4:5, made for a phone).
//   node studio/tools/stills.mjs articles/fired-for-using-ai --scenes figures-tall.js --format 4:5 --width 2000 --png     -> 2000 x 2500
// Nothing on them is smaller than 44 px of 1080, which is 81 px in the result.
import { film } from 'kit/film.js';
import { BLUE, DARK, PALE, PAPER, INK, sheet, field, line, squeeze, headline } from './figures.js';

const L = 54, W = 972, MID = 540;                           // the measure, and the line where two columns part

/** One verdict: a field of colour, its heading, and four cases of two lines each. */
function verdict(g, y, h, color, head, cases, { bold, plain }) {
  field(g, 0, y, 1080, h, color); line(g, head, L - 2, y + 69, 60, { wt: 800, S: 104, fill: PAPER });
  cases.forEach(([a, b], i) => { const base = y + 131 + i * 106; line(g, a, L, base, 46, { wt: 780, S: bold, fill: PAPER }); line(g, b, L, base + 47, 44, { wt: 480, S: plain, fill: PAPER }); });
}

export default film({ theme: 'swiss', ground: { 'fig-cases': PAPER, 'fig-twins': PALE }, scenes: {
  // ---------------------------------------------------------------- eight cases, two verdicts
  'fig-cases'(s) {
    const g = sheet(s), won = [
      ['Beijing*: a table from work', 'No clear ban. Managers had recommended AI.'],
      ['Curaçao: documents, an email to parents', 'No proper warning had been shown.'],
      ['Leeuwarden: company papers, at a demo', 'The rule on email had not been clear enough.'],
      ['Tilburg: questions about his own case', 'Seven reasons had to hold. One fell.'],
    ], lost = [
      ['Moscow: reports from a protected system', 'She had signed a list. Two more leaks.'],
      ['Amsterdam: his whole computer (blocked)', 'Forbidden in clear words in his contract.'],
      ['Haarlem: restaurant receipts', 'False travel claims, and changed totals.'],
      ['Sydney*: at least 17 emails to managers', 'He kept refusing to accept the findings.'],
    ], all = [...won, ...lost], S = { bold: squeeze(all.map(q => q[0]), W, 46, { wt: 780 }), plain: squeeze(all.map(q => q[1]), W, 44, { wt: 480 }) };

    headline(s, 'Eight fired after using AI.', L, 36, W, 52); headline(s, 'What decided it?', L, 118, undefined, 84, { S: 109 });
    verdict(g, 230, 520, BLUE, 'The worker won', won, S); verdict(g, 750, 520, DARK, 'The employer won', lost, S);
    { const f = '* From news reports. Found later: seven more, one won.'; line(g, f, L, 1325, 44, { S: squeeze([f], W, 44) }); }
  },

  // ---------------------------------------------------------------- one road that forks: right under the first question that has two answers.
  // Up to there a question stands once, for both. After the fork every road carries its own.
  'fig-twins'(s) {
    const g = sheet(s), R = MID + 40, COL = 1080 - L - R, Y0 = 142, FORK = 738, END = 1266;
    const rows = [
      ['Signed secrecy papers?', 'yes', 'yes'], ['Work data in an outside AI?', 'yes', 'yes'], ['A rule that named AI?', 'none known', 'none known'],
      ['Managers had recommended it?', 'yes', 'not mentioned'], ['Shown to be secret?', 'no', 'yes, a signed list'], ['Other leaks?', 'none mentioned', 'two'],
    ], S = squeeze(rows.flatMap(r => r.slice(1)), COL, 62, { wt: 800 });

    field(g, 0, 0, 1080, Y0, PAPER); field(g, 0, FORK, MID, END - FORK, BLUE); field(g, MID, FORK, 1080 - MID, END - FORK, DARK); field(g, 0, END, 1080, 1350 - END, PAPER);
    headline(s, 'Two uploads, two endings', L, 46, W, 62);
    for (const [x, name] of [[L, 'Beijing'], [R, 'Moscow']]) line(g, name, x - 4, Y0 + 88, 76, { wt: 800, S: 104 });
    rows.forEach(([q, a, b], i) => {
      const ask = i < 3 ? Y0 + 162 + i * 134 : i === 3 ? FORK - 26 : FORK + 146 + (i - 4) * 132, say = i === 3 ? FORK + 73 : ask + 59, on = [i > 3 ? PAPER : INK, i > 2 ? PAPER : INK];
      for (const x of i > 3 ? [L, R] : [L]) line(g, q, x, ask, 46, { wt: 500, S: 100, fill: on[0] });
      line(g, a, L, say, 62, { wt: 800, S, fill: on[1] }); line(g, b, R, say, 62, { wt: 800, S, fill: on[1] });
    });
    for (const [x, end] of [[L, 'Job back'], [R, 'Still fired']]) headline(s, end, x, 1126, COL, 96, { color: PAPER });
    const f = 'Beijing from a news report, Moscow from the ruling.'; line(g, f, L, 1322, 44, { wt: 500, S: squeeze([f], W, 44) });
  },
} });
