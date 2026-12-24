// Bench for kit/places.js: one realistic scene per component.
import { text, desk, headlines, map, calendarPages, timelineWall, queue, quoteCard } from 'kit';

export default { theme: 'base', scenes: {
  desk(s) {
    // the trail runs to the right in a wide frame and downwards in a tall one
    const [a, b, c, e] = s.W > s.H ? [[480, 500], [1330, 520], [2330, 480], [3300, 520]] : [[520, 560], [570, 1420], [520, 2500], [560, 3500]], on = ([x, y]) => ({ x, y });
    const d = desk(s, { texture: 'grain', sheets: [
      { id: 'agreement', kind: 'contract', ...on(a), rot: -2.2, title: 'CUSTOMER AGREEMENT', body: [3, 'Securities may be held in street name.', 3], by: 'Customer' },
      { id: 'statement', kind: 'statement', ...on(b), rot: 2.4, title: 'Account statement', meta: ['A. Customer', 'June'], rows: [['Apple Inc.', '10 shares'], ['Cash', '$1,204']], total: ['Total', '$3,518'], body: [3] },
      { id: 'broker', kind: 'letter', ...on(c), rot: -3, org: 'Example Broker', date: '3 June', to: 'To the depository,', body: [3, 'Please hold these for us.', 3], by: 'For the broker' },
      { id: 'register', kind: 'ledger', ...on(e), rot: 1.6, title: 'Register of holders', page: 'Page 212', cols: [['Name', 5], ['Shares', 2.4, 'num']], rows: [['Nominee company', '9,204,118'], ['J. Morris', '40'], ['L. Tan', '12']] } ] });
    d.place('agreement', 0.1).sign('agreement', 'you sign', 'A. Customer', { dur: 1.1 });
    d.look('agreement', 'one line', { find: 'held in street name', zoom: 1.9 }).mark('agreement', 'street name', 'street name');
    d.place('statement', 'then a statement').wide('then a statement', { only: ['agreement', 'statement'] });
    d.mark('statement', '10 shares', 'ten shares', { kind: 'circle' }).stamp('statement', 'Not a title', 'not a title', { y: 0.63, size: 88 });
    d.place('broker', 'follow').place('register', 'to your broker');
    d.follow(['agreement', 'broker', 'register'], ['from you', 'to your broker', 'to a ledger']);
  },
  press(s) {
    const y = text(s, '1968', { x: 0, y: 330, w: s.W, cls: 't-mega t-num', align: 'center' }); s.tl.from(y, { y: 80, opacity: 0, duration: 0.4, ease: 'enter' }, 0.1).to(y, { opacity: 0, y: -60, duration: 0.25, ease: 'exit' }, '#cards');
    const h = headlines(s, { cards: [
      { paper: 'TIME', date: '26 January 1968', text: 'Wall Street: Shortened Hours', url: 'https://content.time.com/time/subscriber/article/0,33009,837766,00.html' },
      { paper: 'TIME', date: '15 March 1968', text: 'Wall Street: Speeding It Up', url: 'https://time.com/archive/6631900/wall-street-speeding-it-up' },
      { paper: 'TIME', date: '21 June 1968', text: 'Wall Street: The Paperwork Predicament', url: 'https://content.time.com/time/subscriber/article/0,33009,900228,00.html' } ] });
    h.land('#cards').mark('Paperwork Predicament', 'the paperwork predicament');
  },
  async globe(s) {
    const m = await map(s, { projection: 'globe', view: [60, 25, 1], spin: 6 });
    m.go([103.8, 12, 1.3], 'you sit').label('Singapore', 'Singapore', 'singapore').go([-74, 34, 1.3], 'the market').label('New York', 'New York', 'new york');
    m.go([103.8, 12, 1.3], 8.0, 0.9).route('Singapore', 'New York', '#send', { dur: 2.2, follow: true });
  },
  async cycles(s) {
    const m = await map(s, {});
    m.highlight('China', 'in china', { color: 'c3' }).label('China', 'China', 'in china', { sub: 'same day', until: 'in america' });
    m.highlight(['US', 'India'], 'in america', { color: 'c1' }).label('US', 'United States', 'in america', { sub: 'next day' }).label('India', 'India', 'and india', { sub: 'next day', until: 'in europe' });
    m.highlight(['EU', 'UK', 'Japan'], 'in europe', { color: 'c2', stagger: 0.03 }).label('Germany', 'Europe', 'in europe', { sub: 'two days' }).label('Japan', 'Japan', 'and japan', { sub: 'two days' });
  },
  days(s) {
    const c = calendarPages(s, { x: s.W > s.H ? 700 : s.W / 2, from: '1968-06-03', tally: 'working days' });
    c.to('1968-06-10', 'you waited', { dur: 3.4 });
  },
  wall(s) {
    const w = timelineWall(s, { from: 1968, to: 2026.98, periods: [{ id: 't5', name: 'T+5', from: 1968, to: 1995.4, days: 5 }, { id: 't3', name: 'T+3', from: 1995.4, to: 2017.7, days: 3 }, { id: 't2', name: 'T+2', from: 2017.7, to: 2024.4, days: 2 }, { id: 't1', name: 'T+1', from: 2024.4, to: 2026.98, days: 1 }] });
    w.paint('t5', 'five days').paint('t3', 'then three').paint('t2', 'in 2017').paint('t1', 'since may').race('watch them race', { day: 0.5 });
  },
  queue(s) {
    const q = queue(s, { in: 14, out: 9, per: 'day', tick: 0.5, unit: 'thousand trades', at: 0.4, note: 'Illustrative figures' });
    q.rate(6, null, '#slow');
  },
  inbox(s) {
    const q = queue(s, { in: 9, out: 6, per: 'hour', tick: 0.7, unit: 'emails', kind: 'mail', start: 24, name: 'You', note: 'Illustrative figures' });
    q.server('agent', '#agent').rate(null, 26, 'watch the pile');
  },
  quote(s) {
    const q = quoteCard(s, { text: 'Time is money. Time is risk.', name: 'Gary Gensler', role: 'Chair, US Securities and Exchange Commission', date: '20 June 2024', source: 'Source: remarks at the UK accelerated settlement conference, sec.gov' });
    q.say('time is money').mark('Time is risk.', 'time is risk', { kind: 'underline' });
  },
} };
