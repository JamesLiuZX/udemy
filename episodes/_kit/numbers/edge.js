// Edge cases for studio/kit/numbers.js: long and short labels, 0, negative and very large values, two on one screen, a dark look. Same script, run with --scenes edge.js.
import { sum, scorecard, gauge, trueScale, moneyFlow, multiples, dots, source, icons, fmt, noise } from 'kit';
const demo = s => source(s, 'Made-up numbers, to test the kit', 0.4);
const dark = s => { for (const [k, v] of Object.entries({ bg: '#101418', surface: '#1c2229', ink: '#f2f0ea', 'ink-2': '#b4b9bf', 'ink-3': '#7f868e', line: '#363d45', accent: '#ff7a5c', c1: '#7fa2ff', c2: '#ff9d5c', c3: '#4fd0b5', c4: '#f0c14b', good: '#4cc38a', bad: '#ff6b5e', hl: '#5b4d00' })) s.root.style.setProperty('--' + k, v); s.root.style.background = 'var(--bg)'; s.root.style.color = 'var(--ink)'; };

export default { transition: 'cut', scenes: {
  // two sums at once: long labels, a loss, and values far below one
  fee(s) {
    const short = v => fmt.usdShort(v);
    const a = sum(s, { x: 70, w: 860, h: 760, tone: v => (v < 0 ? 'bad' : 'good'), exact: false, rows: [
      { id: 'in', label: 'Sales to every customer', value: 12.4e6, format: short }, { id: 'cost', label: 'Making and delivering it', value: 9.95e6, op: '-', format: short },
      { id: 'pay', label: 'Pay', value: 4e6, op: '-', format: short, note: 'all 41 staff' }, { id: 'net', label: 'Left over', op: '=', format: short }] });
    a.row('in', 1).row('cost', 2.5).row('pay', 4).total(6).change('pay', 1.2e6, 9, { total: 10.6 }).gap(12, 'less');
    const b = sum(s, { x: 1010, w: 820, h: 760, format: '0.000', rows: [{ id: 'a', label: 'One', value: 0.004 }, { id: 'b', label: 'Two', value: 0, op: '+' }, { id: 'c', label: 'Three', value: 0.128, op: '+' }] });
    b.row('a', 1.6).row('b', 3).row('c', 4.6).total(7); demo(s);
  },
  // two cases with long names, a change in one of them, a title, on a dark look
  versus(s) {
    dark(s);
    const c = sum(s, { title: 'What a $300,000 loan costs', cases: ['Fixed for ten years', { label: 'Tracker', color: 'c3' }], rows: [
      { id: 'loan', label: 'Loan', value: 300000 }, { id: 'rate', label: 'Rate, first year', value: [0.049, 0.041], op: 'x', format: '0.0%' }, { id: 'int', label: 'Interest', op: '=' }, { id: 'fee', label: 'Fee', value: [999, 0], op: '+' }, { id: 'all', label: 'First year', op: '=' }] });
    c.row('loan', 1).row('rate', [2.4, 3.2]).row('int', 4.6).row('fee', 6).total([7.6, 8.8]).gap(10, 'apart').change('rate', 0.055, 12, { side: 1, total: 14 }); demo(s);
  },
  claims(s) {
    const c = scorecard(s, { title: 'Six things the advert says', claims: [
      { id: 'a', text: 'Ready in under five minutes, first time', source: 'Our test: 4 minutes 40, first attempt, 12 December 2026' }, { id: 'b', text: 'Free', source: 'Price page, read 12 December 2026' }, { id: 'c', text: 'Works in 40 languages', source: 'Tested in 6 of them' },
      { id: 'd', text: 'Never forgets', source: 'It forgot after 3 days in our test' }, { id: 'e', text: 'Safe with client data', source: 'No audit published' }, { id: 'f', text: 'Cancel any time', source: 'Terms, section 9: 30 days of notice' }] });
    'abcdef'.split('').forEach((k, i) => c.row(k, 0.6 + i * 1.3).verdict(k, ['yes', 'no', 'partly', 'no', 'unproven', 'partly'][i], 1.4 + i * 1.3)); c.focus(['b', 'd'], 10.5).focus(null, 13); demo(s);
  },
  // a context window in named layers (horizontal), and a level against a limit (vertical), on one screen
  fund(s) {
    const g = gauge(s, { dir: 'h', x: 120, y: 300, w: 1050, h: 150, max: 200, format: v => fmt.int(v) + 'k', label: 'What it can hold at once', marks: [[0, '0'], [100, '100k'], [200, '200k']], parts: [{ id: 'rules', label: 'Rules', value: 12, color: 'c4' }, { id: 'chat', label: 'Your chat', value: 70 }, { id: 'files', label: 'Files', value: 96, color: 'c3' }] });
    g.add('rules', 1).add('chat', 2).add('files', 3.4).limit(150, 'It starts to slip here', 5).drop('files', 8);
    const v = gauge(s, { x: 1500, y: 180, w: 170, h: 560, max: 100, value: 82, low: 20, format: v => Math.round(v) + '%', label: 'Cash', marks: [0, 50, 100], at: 0.6 }); v.level(12, 6, { dur: 1.4 }).limit(20, 'Floor', 8).level(140, 11, { dur: 1 }).level(0, 13); demo(s);
  },
  // cubes of money beside a person
  shares(s) {
    dark(s);
    const c = trueScale(s, { shape: 'cube', each: 1.14e-8, noun: '$', items: [{ id: 'm', value: 1e6, label: 'in $100 notes', object: 'phone' }, { id: 'b', value: 1e9, label: 'in $100 notes', object: 'person' }, { id: 't', value: 3.4e12, label: 'one company', object: 'bus' }] });
    c.show('m', 1).zoomTo('b', 4).zoomTo('t', 8).zoomTo('m', 13, { dur: 1.6 }); demo(s);
  },
  split(s) {
    const c = moneyFlow(s, { source: { label: 'Collected in one year', value: 48.2e9 }, format: fmt.usdShort, color: 'c3', rest: 'Everything else', ends: [{ id: 'a', label: 'Schools', value: 21.4e9 }, { id: 'b', label: 'Hospitals and clinics', value: 17.9e9 }, { id: 'c', label: 'Roads', value: 6.1e9, color: 'c2' }, { id: 'd', label: 'The arts', value: 0.03e9 }, { id: 'e', label: 'Space', value: 0 }] });
    ['a', 'b', 'c', 'd', 'e', 'rest'].forEach((k, i) => c.flow(k, 2 + i * 1.5)); c.focus('d', 11.5).group(['c', 'd', 'e', 'rest'], 'left for all of this', 13.5); demo(s);
  },
  twelve(s) {
    const c = multiples(s, { kind: 'bar', xs: [2019, 2026], format: '0%', items: ['Northern Rail', 'Post', 'A long company name', 'Water', 'Gas', 'Trams'].map((label, i) => ({ id: i, label, data: d3range(8).map(j => 0.24 * (noise(i, j) - 0.35) * (i === 3 ? 0 : 1)) })), title: 'Yearly profit, as a share of sales' });
    c.draw(0.8).span(2021, 2021, 3, { label: '2021' }).zoomTo(2, 5.5).wide(8.5); demo(s);
  },
  traders(s) {
    dots(s, { n: 100, hit: 3, label: 'homes', x: 110, y: 150, h: 420 }).colour(1.4, { label: 'burgled', land: 2.4 }).gather(4).left(6, { label: 'were not' });
    dots(s, { n: 100, share: 0.62, label: 'homes', x: 1010, y: 150, h: 420, color: 'c1', seed: 5 }).colour(1.4, { label: 'insured', land: 2.4 }).gather(4).left(6, { label: 'are not' }); demo(s);
  },
} };
function d3range(n) { return Array.from({ length: n }, (_, i) => i); }
