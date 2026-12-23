import { text, reveal, speak, counter, odometer, swap, source, mark, arrow, callout, lineChart, barChart, units, splitBar, timeline, flow, icons, fmt } from 'kit';
export default { transition: 'cut', transitions: { bars: 'push', split: 'wipe', flow: 'zoom', time: 'blocks' }, scenes: {
  type(s) {
    text(s, 'Who actually owns<br>your Apple shares?', { x: 120, y: 160, cls: 't-display' }); speak(s, '.t-display');
    text(s, 'and why does the register say something else', { x: 124, y: 620, w: 1300, cls: 't-h3 muted' }); speak(s, '.t-h3', 'and why', { mode: 'ink' }); source(s, 'Example source, 12 Jan 2026'); s.drift();
  },
  marks(s) {
    text(s, 'Highlight this line of text', { x: 140, y: 150, cls: 't-h1' }); text(s, 'the number is <span id=n>4,471</span>', { x: 140, y: 380, cls: 't-h1' }); text(s, 'and strike <span id=o>the old one</span>', { x: 140, y: 610, cls: 't-h1' });
    mark(s, '.t-h1', 'highlight', { kind: 'highlight' }); mark(s, '#n', 'circle', { kind: 'circle' }); mark(s, '#o', 'strike', { kind: 'strike' }); arrow(s, [1500, 300], '#n', 'the number', {}); callout(s, '#o', 'A leader line with a note', 'old one', { side: 'right' });
  },
  line(s) {
    const d = (f) => Array.from({ length: 60 }, (_, i) => [`${2011 + Math.floor(i / 4)}-${String((i % 4) * 3 + 1).padStart(2, '0')}-01`, f(i)]);
    const c = lineChart(s, { x: 120, y: 90, w: 1680, h: 880, title: 'A title that says the finding', sub: 'Illustrative data, index', series: [{ id: 'A', label: 'Fund', data: d(i => 100 + i * 3 + Math.sin(i) * 12), area: true }, { id: 'B', label: 'Cash', data: d(i => 100 + i * 0.8), color: 'c2' }], x: { domain: ['2011', '2018'] }, y: { domain: [0, 200] } });
    c.draw('A', 'prices', 1.6).draw('B', 'rose', 1.4).domain({ x: ['2011', '2026'], y: [0, 320] }, 'zoom', 1.2).focus('A', 'to see').point('A', '2016-01-01', 'Peak|a note', 'whole', { dy: -140 });
  },
  bars(s) { const c = barChart(s, { x: 120, y: 120, w: 1680, h: 820, title: 'Ranked bars', data: [{ id: 'a', label: 'Banks', value: 420, note: 'per cent of total' }, { id: 'b', label: 'Brokers', value: 260 }, { id: 'c', label: 'Funds', value: 180 }, { id: 'd', label: 'People', value: 45 }] }); c.grow('banks').focus('d', 'focus'); },
  units(s) { const u = units(s, { n: 100, cols: 20, size: 60, x: 200, y: 330 }); text(s, '<span class="t-num" id=k>0</span> in 100', { x: 200, y: 130, cls: 't-h1' }); counter(s, '#k', { to: 12, at: 'twelve', dur: 0.8 }); u.fill(12, 'twelve'); },
  split(s) { text(s, 'Where a 1% fee goes', { x: 160, y: 160, cls: 't-h1' }); const b = splitBar(s, { parts: [{ id: 'x', label: 'Adviser', value: 60 }, { id: 'y', label: 'Platform', value: 25 }, { id: 'z', label: 'Fund', value: 15 }], at: 'split' }); b.focus('x', 'the first'); b.lift('x', 'part matters'); },
  async flow(s) { await icons(s, ['user', 'bank', 'vault']); const f = flow(s, { nodes: [{ id: 'you', label: 'You', icon: 'user', x: 320, y: 540 }, { id: 'br', label: 'Broker', sub: 'member firm', icon: 'bank', x: 960, y: 300 }, { id: 'ch', label: 'Clearing house', icon: 'vault', x: 1600, y: 540 }], links: [['you', 'br', { label: 'order' }], ['br', 'ch', { label: 'trade' }]] }); f.node('you', 'you').node('br', 'the broker').node('ch', 'clearing').link('you', 'br', 'send').link('br', 'ch', 'sends it').send('you', 'br', 'an order', { n: 3 }).tone('ch', 'hot', 'house'); },
  time(s) { const t = timeline(s, { from: '1965', to: '1976', events: [{ t: '1968-06-12', label: 'Exchange closes|on Wednesdays', note: 'June 1968' }, { t: '1973-05-11', label: 'Depository opens' }] }); t.go('1968-07-01', '1968').go('1974', 'by 1973'); },
  odo(s) { odometer(s, '$2,314', { x: 300, y: 380, at: 'two point' }); text(s, '<span id=w>paper</span>', { x: 300, y: 200, cls: 't-h1' }); swap(s, '#w', 'tokens', 'trillion'); },
} };
