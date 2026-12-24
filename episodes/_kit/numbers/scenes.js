// Bench for studio/kit/numbers.js: one scene per component, timed to a real script. The numbers are made up unless a source line says otherwise.
import { sum, scorecard, gauge, trueScale, moneyFlow, multiples, dots, source, icons, fmt, noise } from 'kit';
const demo = (s, at = 0.4) => source(s, 'Made-up numbers, to test the kit', at);

export default { transition: 'cut', scenes: {
  fee(s) {
    const c = sum(s, { rows: [
      { id: 'pot', label: 'Your savings', value: 50000 },
      { id: 'fee', label: 'Yearly fee', value: 0.015, op: 'x', format: '0.0%' },
      { id: 'year', label: 'In one year', op: '=' },
      { id: 'n', label: 'Years', value: 30, op: 'x' },
      { id: 'all', label: 'What you pay', op: '=' }] });
    c.row('pot', '$50,000').row('fee', '1.5%', { label: 'charges' }).row('year', '$750').row('n', '30').total('$22,500');
    c.change('fee', 0.002, '0.2%', { total: '$3,000' }).gap(s.on('$3,000') + 0.8, 'stays yours'); demo(s);
  },
  versus(s) {
    const c = sum(s, { cases: ['Fund A', 'Fund B'], rows: [
      { id: 'pot', label: 'Your savings', value: 50000 },
      { id: 'n', label: 'Years', value: 30, op: 'x' },
      { id: 'fee', label: 'Yearly fee', value: [0.015, 0.002], op: 'x', format: '0.0%' },
      { id: 'all', label: 'What you pay', op: '=' }] });
    c.heads('side by side').row('pot', 'savings').row('n', '30').row('fee', ['1.5%', '0.2%'], { label: 'the fee' }).total(['$22,500', '$3,000']).gap('$19,500', 'apart'); demo(s);
  },
  claims(s) {
    const c = scorecard(s, { title: 'What the adviser promises', claims: [
      { id: 'read', text: 'It reads your statements', source: 'Our test: 38 of 40 statements read correctly' },
      { id: 'tax', text: 'It knows your tax rules', source: 'Our test: 11 of 20 questions right' },
      { id: 'beat', text: 'It beats the market', source: 'Its own record: 3.1% behind an index fund' },
      { id: 'time', text: 'It saves you time', source: 'No study found, December 2026' }] });
    c.row('read', 'it reads').verdict('read', 'yes', 'yes').row('tax', 'it knows').verdict('tax', 'partly', 'partly').row('beat', 'it beats').verdict('beat', 'no', 'no').row('time', 'it saves').verdict('time', 'unproven', 'nobody'); demo(s);
  },
  async fund(s) {
    await icons(s, ['house', 'fork-knife', 'lightning'], 'bold');
    const tall = s.H > s.W, g = gauge(s, { x: tall ? 560 : 760, y: tall ? 330 : 170, w: tall ? 300 : 340, h: 620, max: 6, value: 6, format: '0 months', label: 'Emergency fund', marks: 6, feeds: [{ label: 'Rent', icon: 'house' }, { label: 'Food', icon: 'fork-knife' }, { label: 'Power', icon: 'lightning' }] });
    g.level(4, 'down to four', { note: 'Boiler' }).level(0, 'job goes', { dur: 1.5, note: 'No pay' });
    const pay = gauge(s, { x: tall ? 90 : 150, y: tall ? 330 : 250, w: tall ? 170 : 230, h: 280, max: 4, value: 4, label: 'Your pay', read: false, at: 'so refill' });
    g.refill(3, 'first', { from: pay, dur: 1.8, steps: 3 }); demo(s);
  },
  shares(s) {
    const c = trueScale(s, { each: 1e-4, items: [
      { id: 'one', value: 1, label: 'name on the register', object: 'coin' },
      { id: 'names', value: 21458, label: 'names on the register', noun: 'names', object: 'door', color: 'c1' },
      { id: 'shares', value: 14532182000, label: 'shares', noun: 'shares', object: 'tower', color: 'c2' }] });
    c.show('one', 'every name').zoomTo('names', 'and all', { land: s.on('21,458') + 1.3 }).zoomTo('shares', 'now the shares', { land: '14.5 billion' }).cover('shares', 'pitch', s.at('would cover', { n: 2 }), { label: 'about 200 football pitches' });
    source(s, 'Apple Form 10-K: shares and holders of record, 23 October 2026', 0.4);
  },
  split(s) {
    const c = moneyFlow(s, { source: { label: 'What you pay', value: 1000 }, at: 'you pay', ends: [{ id: 'firm', label: 'The firm', value: 520 }, { id: 'platform', label: 'The platform', value: 240 }, { id: 'funds', label: 'Fund managers', value: 170 }, { id: 'tax', label: 'Tax', value: 70 }] });
    c.flow('firm', '$520').flow('platform', '$240').flow('funds', '$170').flow('tax', '$70').group(['platform', 'funds', 'tax'], 'never reaches the firm', 'half your fee'); demo(s);
  },
  twelve(s) {
    // twelve made-up funds: monthly steps from a fixed seed, one shared fall in 2022, and one that never comes back
    const fund = (k, drift, fall) => { let v = 100; return Array.from({ length: 97 }, (_, i) => { const yr = 2018 + i / 12; if (i) v *= 1 + (yr > 2022 && yr <= 2023 ? -fall / 12 : drift / 12) + (noise(i, k * 7) - 0.5) * 0.045; return [yr, v]; }); };
    const c = multiples(s, { title: 'Twelve funds since 2018', sub: 'One scale for all: 100 is where each one began', base: 100, end: 'change', items: 'ABCDEFGHIJKL'.split('').map((l, i) => ({ id: l, label: 'Fund ' + l, data: l === 'G' ? fund(4, 0.005, 0.52) : fund(i + 1, 0.055 + 0.05 * noise(i, 2), 0.16 + 0.12 * noise(i, 5)) })) });
    c.draw('on one scale').span(2022, 2023, 'in 2022', { label: '2022' }).dim('ABCDEFHIJKL'.split(''), 'most came').dim('G', 'this one').zoomTo('G', 'never did'); demo(s);
  },
  traders(s) {
    const c = dots(s, { n: 1000, hit: 870, label: 'day traders', at: 'take' });
    c.colour('after a year', { land: '870', label: 'lost money' }).gather('put them').left('this is who', { label: 'did not' }); demo(s);
  },
} };
