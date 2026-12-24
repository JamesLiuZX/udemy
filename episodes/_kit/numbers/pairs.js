// Two on one screen, for the components that edge.js shows alone. Same script, run with --scenes pairs.js.
import { sum, scorecard, gauge, trueScale, moneyFlow, multiples, source, icons, fmt, noise } from 'kit';
const demo = s => source(s, 'Made-up numbers, to test the kit', 0.4), run = (n, f) => Array.from({ length: n }, (_, i) => f(i));

export default { transition: 'cut', scenes: {
  // a small sum beside a gauge it feeds
  fee(s) {
    const c = sum(s, { x: 96, w: 960, h: 700, bar: 'pay', rows: [{ id: 'pay', label: 'Pay', value: 3200 }, { id: 'rent', label: 'Rent', value: 1450, op: '-' }, { id: 'food', label: 'Food and power', value: 690, op: '-' }, { id: 'left', label: 'Left', op: '=' }] });
    c.row('pay', 1).row('rent', 2.4).row('food', 3.8).total(6);
    const g = gauge(s, { x: 1400, y: 190, w: 260, h: 560, max: 6, value: 1, format: '0 months', label: 'Safety net', marks: 6, at: 0.4 }); g.level(1.3, 7.5, 0.6).level(1.6, 9, 0.6).level(1.9, 10.5, 0.6).limit(3, 'Safe', 12); demo(s);
  },
  // two scorecards
  versus(s) {
    ['The advert', 'The contract'].forEach((title, k) => { const c = scorecard(s, { title, x: 96 + k * 900, w: 828, claims: [{ id: 0, text: 'No fees', source: 'Page 2' }, { id: 1, text: 'Your money back any time', source: 'Page 9, clause 4' }, { id: 2, text: 'Backed by gold', source: 'Page 31' }] });
      [0, 1, 2].forEach(i => c.row(i, 0.6 + i * 2 + k * 0.8).verdict(i, [['yes', 'yes', 'yes'], ['no', 'partly', 'unproven']][k][i], 1 + i * 2 + k * 0.8)); }); demo(s);
  },
  // two flows of the same money
  claims(s) {
    [['Bank', 1000, [520, 480]], ['Broker', 1000, [90, 910]]].forEach(([label, value, v], k) => { const c = moneyFlow(s, { x: 96 + k * 900, y: 200, w: 828, h: 560, source: { label, value }, at: 0.3 + k * 0.4, color: k ? 'c3' : 'c1', ends: [{ id: 'f', label: 'Fees', value: v[0], color: 'c2' }, { id: 'y', label: 'You', value: v[1] }] }); c.flow('f', 2 + k * 1.2).flow('y', 5 + k * 1.2); }); demo(s);
  },
  // an upright gauge at each extreme
  fund(s) {
    [0, 0.02, 1, 1.6].forEach((v, i) => gauge(s, { x: 260 + i * 440, y: 240, w: 150, h: 460, max: 1, value: 0, format: '0%', low: 0.02, read: 'top', label: ['None', 'Two', 'Full', 'Too much'][i], marks: i ? 0 : 4, at: 0.3 + i * 0.3 }).level(v, 2 + i, 1)); demo(s);
  },
  // near neighbours, a factor of 2, then something a thousand times larger, and back
  shares(s) {
    const c = trueScale(s, { each: 1, noun: 'm\u00b2', items: [{ id: 'a', value: 38, label: 'a studio flat', object: 'person' }, { id: 'b', value: 76, label: 'a family flat' }, { id: 'c', value: 74000, label: 'one data centre', object: 'pitch', color: 'c3' }] });
    c.show('a', 0.8).zoomTo(['a', 'b'], 3, { dur: 1 }).zoomTo('c', 6).zoomTo(['a', 'b'], 11); demo(s);
  },
  // two sets of charts side by side, and one end that takes everything
  split(s) {
    [['line', 'Prices'], ['bar', 'Profit']].forEach(([kind, title], k) => multiples(s, { kind, title, sub: false, x: 96 + k * 900, w: 828, h: 780, cols: 2, xs: [2020, 2026], color: k ? 'c3' : 'c1', format: k ? '0%' : '0', items: run(4, i => ({ id: i, label: 'Shop ' + (i + 1), data: run(k ? 7 : 40, j => (k ? 0.2 * (noise(i, j) - 0.4) : 100 + j * (i - 1.4) + 12 * noise(i, j, 3))) })) }).draw(0.8 + k * 2).dim(2, 6)); demo(s);
  },
  twelve(s) { const c = moneyFlow(s, { source: { label: 'What it raised', value: 7 }, format: '$0 million', ends: [{ id: 'a', label: 'One company', value: 6.999 }, { id: 'b', label: 'Everyone else', value: 0.001 }] }); c.flow('a', 2).flow('b', 4).focus('b', 6); demo(s); },
  // a sum with one row and a very large number, and a long label
  traders(s) { sum(s, { format: fmt.usd(), rows: [{ id: 'a', label: 'All listed companies', value: 126.7e12, format: fmt.usdShort, note: 'at the end of the year' }, { id: 'b', label: 'Everyone alive', value: 8.2e9, op: '/', format: fmt.short }, { id: 'c', label: 'Each', op: '=' }], exact: false }).row('a', 1).row('b', 3).total(5); demo(s); },
} };
