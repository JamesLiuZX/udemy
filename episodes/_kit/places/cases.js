// Edge cases as stills: node studio/tools/stills.mjs episodes/_kit/places --scenes cases.js --sheet
import { text, desk, headlines, map, calendarPages, timelineWall, queue, quoteCard, icons, icon } from 'kit';
const DARK = '&{--bg:#101317;--surface:#1a1e24;--ink:#f2f1ec;--ink-2:#a9afb8;--ink-3:#747b85;--line:#2c323a;--accent:#ff7a59;--on-accent:#14161a;--hl:#c9a500;--c1:#7ea2ff;--c2:#ff8f6b;--c3:#4fc7ab;--c4:#d9a83c;--good:#4cc38a;--bad:#ff6b5e}';
const dark = f => s => { s.css(DARK); return f(s); };
const L = 'https://example.org/article', P = [['TIME', '26 January 1968', 'Wall Street: Shortened Hours', 'https://content.time.com/time/subscriber/article/0,33009,837766,00.html'], ['TIME', '15 March 1968', 'Wall Street: Speeding It Up', 'https://time.com/archive/6631900/wall-street-speeding-it-up'], ['TIME', '21 June 1968', 'Wall Street: The Paperwork Predicament', 'https://content.time.com/time/subscriber/article/0,33009,900228,00.html'], ['Finance Magnates', '19 March 2026', 'SEC Approves Nasdaq Pilot Allowing Investors to Trade Tokenized Stocks', 'https://financemagnates.com/cryptocurrency/sec-approves-nasdaq-pilot-allowing-investors-to-trade-tokenized-stocks']].map(([paper, date, text, url]) => ({ paper, date, text, url }));

// A drawn stand-in for a photograph, so that the picture slots are tested without a file.
const PIC = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="760" viewBox="0 0 600 760"><path fill="#8fb0c9" d="M0 0h600v760H0z"/><path fill="#d9c9a3" d="M0 530h600v230H0z"/><circle cx="130" cy="150" r="56" fill="#f3e2a0"/><path fill="#41544a" d="M0 530 170 300 340 530z"/><circle cx="430" cy="490" r="125" fill="#5c6f55"/></svg>');

const S = {
  kinds1(s) { desk(s, { texture: 'grain', sheets: [
    { id: 'l', kind: 'letter', x: 330, y: 470, rot: -1.5, on: true, org: 'Harbour Example Bank', date: '3 June 1968', to: 'Dear Mr Example,', body: [3, 'Your certificate will follow by post.', 4], by: 'For the bank' },
    { id: 'c', kind: 'contract', x: 975, y: 470, rot: 1, on: true, title: 'CUSTOMER AGREEMENT', body: [3, 'Securities may be held in street name.', 3], by: 'Customer', seal: true },
    { id: 't', kind: 'statement', x: 1620, y: 470, rot: -1, on: true, meta: ['A. Customer', 'June 1968'], rows: [['Apple Inc.', '10 shares'], ['Cash', '$1,204'], ['Fees', '-$12']], total: ['Total', '$3,518'], body: [3] }] }); },
  kinds2(s) { desk(s, { texture: 'wood', sheets: [
    { id: 'g', kind: 'ledger', x: 560, y: 380, rot: -1, on: true, title: 'Register of holders', page: 'Page 212', cols: [['Date', 1.6], ['Name', 4], ['Shares', 2, 'num'], ['Balance', 2, 'num']], rows: [['3 June', 'J. Morris', '40', '40'], ['4 June', 'Nominee company', '9,204,118', '9,204,158'], ['5 June', 'L. Tan', '12', '9,204,170']] },
    { id: 'r', kind: 'receipt', x: 1330, y: 430, rot: 2, on: true, org: 'EXAMPLE CAFE', date: '23 Dec 2026', rows: [['Flat white', '4.20'], ['Toast', '6.50']], total: ['TOTAL', '10.70'] },
    { id: 'n', kind: 'note', x: 1720, y: 330, rot: 4, on: true, body: 'Who holds the shares?' },
    { id: 'i', kind: 'card', x: 350, y: 880, rot: 1.4, on: true, title: 'Cede', body: ['Nominee of the depository', 'See also: street name'] },
    { id: 'p', kind: 'photo', x: 1690, y: 820, rot: -3, on: true, w: 380, cap: 'The exchange' },
    { id: 'e', kind: 'envelope', x: 940, y: 900, rot: -2, on: true, to: ['Mr A. Example', '12 Sample Street', 'New York'], post: 'NEW YORK|JUN 3' }] }); },
  piles(s) { const d = desk(s, { texture: 'grain', pad: true, sheets: [{ id: 'l', kind: 'letter', x: 1290, y: 520, rot: 3, on: true, org: 'Example Transfer Agent with a Long Name', date: '3 June', body: [4, 4], by: 'Transfer agent' }] });
    d.stack('a', 9, 0.2, { x: 330, y: 470, w: 420, h: 560, rot: -2 }).stack('b', 140, 0.2, { x: 830, y: 480, w: 420, h: 560, rot: 1.5 }).clip('l', 1).sign('l', 3, "Quentin Zhang-O'Brien").stamp('l', 'Approved', 5, { tone: 'good', sub: '3 June 1968', y: 0.5, size: 78 }); },
  pen(s) { const d = desk(s, { color: 'accent-2', texture: 'none', sheets: [{ id: 'l', kind: 'contract', x: 960, y: 480, rot: -2, on: true, title: 'Loan agreement between two parties', body: [2, 'The borrower repays the whole sum on demand.', 2], by: 'Borrower' }] }); d.sign('l', 5.0, 'Bob Kay', { dur: 1.4 }).mark('l', 'the whole sum', 1).mark('l', 'on demand', 2, { kind: 'underline' }).mark('l', 'borrower', 2.4, { kind: 'strike' }); },
  press4: s => headlines(s, { cards: P, at: 0.3 }).mark('Tokenized Stocks', 2),
  press1: s => headlines(s, { cards: [P[3]], at: 0.3 }),
  async europe(s) { const m = await map(s, { view: 'europe' }); m.highlight(['Germany', 'France', 'Luxembourg', 'UK'], 0.4).label('Frankfurt', 'Frankfurt', 0.6).label('Paris', 'Paris', 0.8).label('Luxembourg', 'Luxembourg', 1).label('London', 'London', 1.2, { sub: 'closes 16:30' }); },
  async harbour(s) { const m = await map(s, { view: 'east asia', projection: 'mercator' }); m.highlight(['Singapore', 'Hong Kong', 'Japan'], 0.4, { color: 'c1' }).go(['Singapore', 'Hong Kong', 'Tokyo'], 0.6).label('Singapore', 'Singapore', 2).label('Hong Kong', 'Hong Kong', 2.2).label('Tokyo', 'Tokyo', 2.4).route('Singapore', 'Tokyo', 3, { color: 'c2', keep: true }); },
  async rates(s) { const m = await map(s, {}); m.choropleth({ US: 1, India: 1, China: 0, Canada: 1, Mexico: 1, UK: 2, France: 2, Germany: 2, Japan: 2, Brazil: 2, Australia: 2, 'South Africa': 3 }, { steps: [1, 2, 3], labels: ['same day', '1 day', '2 days', '3 days'], title: 'Days until a share is yours', color: 'c1', none: 'not shown' }, 0.4); },
  async bow(s) { await icons(s, ['airplane'], 'fill'); const m = await map(s, { view: 'world' }); m.route('Singapore', 'New York', 1, { arc: true, dur: 6, carry: icon('airplane', 96, 'fill'), turn: -90 }).label('Singapore', 'Singapore', 0.5).label('New York', 'New York', 0.7); },
  async ball(s) { const m = await map(s, { projection: 'globe', view: 'Brazil' }); m.highlight(['Brazil', 'Nigeria'], 0.4, { color: 'c2' }).label('Brazil', 'Brazil', 0.6).label('Lagos', 'Lagos', 0.8); },
  flap: s => calendarPages(s, { from: '1968-06-03', style: 'flap', tally: 'days' }).to('1968-06-10', 0.5).to('1968-07-01', 5.7, { dur: 1 }),
  flapy: s => calendarPages(s, { from: '1968', style: 'flap', step: 'year', x: 960, w: 900 }).to('2024', 0.5, { dur: 6 }),
  tearm: s => calendarPages(s, { from: '1968-06', step: 'month' }).to('1995-06', 1, { dur: 7.5 }),
  same: s => timelineWall(s, { from: 1990, to: 2026, color: 'c1', periods: [{ id: 'a', name: 'T+30', from: 1990, to: 2019, days: 30 }, { id: 'b', name: 'T+0', from: 2019, to: 2026, days: 0 }] }).paint('a', 0.2).paint('b', 0.6).race(1.5, { day: 0.1 }),
  qpaper(s) { queue(s, { in: 40, out: 12, tick: 0.5, start: 60, unit: 'thousand trades', note: 'Illustrative figures' }); },
  qorder(s) { queue(s, { in: 1200000, out: 900000, per: 'day', tick: 0.5, unit: 'orders', kind: 'order', start: 0, server: 'agent' }); },
  qtoken(s) { queue(s, { in: 6, out: 3, per: 'second', tick: 0.5, unit: 'tokens', kind: 'token', start: 40, server: 'agent', name: 'Validator' }); },
  qperson(s) { queue(s, { in: 3, out: 1.5, per: 'minute', tick: 1, unit: 'people', kind: 'person', start: 14, waiting: 'In line' }); },
  qzero(s) { queue(s, { in: 0, out: 4, tick: 0.5, start: 9, unit: 'letters', kind: 'mail', clock: false, name: 'Post room' }); },
  two(s) { queue(s, { w: 960, in: 9, out: 6, per: 'hour', tick: 0.5, start: 24, unit: 'emails', kind: 'mail', name: 'You', clock: false }); queue(s, { x: 960, w: 960, in: 9, out: 26, per: 'hour', tick: 0.5, start: 24, unit: 'emails', kind: 'mail', server: 'agent', clock: false }); },
  rows2(s) { queue(s, { h: 540, in: 40, out: 12, tick: 0.5, start: 60, unit: 'trades', name: '1968' }); queue(s, { y: 540, h: 540, in: 4, out: 3, per: 'second', tick: 0.5, unit: 'tokens', kind: 'token', server: 'agent' }); },
  longq: s => quoteCard(s, { text: 'We first shortened the cycle to T+3 in 1995, followed by shortening it to T+2 in 2017.', name: 'Gary Gensler', role: 'Chair, US Securities and Exchange Commission', date: '20 June 2024', source: 'Source: remarks, sec.gov' }).show(0.4).mark('T+3 in 1995', 1),
  duel(s) { const src = 'Source: remarks, sec.gov', g = { name: 'Gary Gensler', role: 'Chair, US Securities and Exchange Commission', date: '20 June 2024', source: src };
    quoteCard(s, { ...g, x: 80, w: 820, text: 'Time is money. Time is risk.' }).show(0.3); quoteCard(s, { ...g, x: 1020, w: 820, text: 'We first shortened the cycle to T+3 in 1995, followed by shortening it to T+2 in 2017.' }).show(0.6).mark('T+2 in 2017', 1); },
  async twomaps(s) { const a = await map(s, { x: 64, y: 60, w: 880, h: 820, view: 'europe' }), b = await map(s, { x: 976, y: 60, w: 880, h: 820, projection: 'globe', view: 'India' }); a.highlight('UK', 0.4).label('UK', 'United Kingdom', 0.5); b.highlight('India', 0.6, { color: 'c1' }).label('India', 'India', 0.7, { sub: 'next day' }); },
  walls: s => timelineWall(s, { from: 1968, to: 2026.9, periods: [{ id: 'a', name: 'Paper and couriers', from: 1968, to: 1995, days: 5 }, { id: 'b', name: 'Screens', from: 1995, to: 2026.9, days: 1, label: 'one night' }] }).paint('a', 0.2).paint('b', 0.6).race(1.5, { day: 0.3 }),
  twowalls(s) { const p = [{ id: 'a', name: 'Before', from: 1968, to: 2017, days: 5 }, { id: 'b', name: 'After', from: 2017, to: 2026.98, days: 2 }];
    timelineWall(s, { x: 64, w: 840, from: 1968, to: 2026.98, periods: p }).paint('a', 0.1).paint('b', 0.3).race(1, { day: 0.3 }); timelineWall(s, { x: 1016, w: 840, from: 1968, to: 2026.98, color: 'c1', periods: [{ ...p[0], days: 1 }, { ...p[1], days: 0 }] }).paint('a', 0.2).paint('b', 0.4).race(1, { day: 0.3 }); },
  mail(s) { desk(s, { texture: 'none' }).stack('a', 30, 0.2, { kind: 'envelope', x: 600, y: 420, rot: -4 }).stack('b', 90, 0.4, { kind: 'envelope', x: 1300, y: 470, rot: 3 }); },
  prints(s) { desk(s, { texture: PIC, sheets: [{ id: 'a', kind: 'photo', x: 480, y: 480, rot: -3, on: true, src: PIC, cap: 'A picture file' }, { id: 'b', kind: 'photo', x: 1000, y: 500, rot: 2, on: true, cap: 'No picture given' },
    { id: 'c', kind: 'page', x: 1520, y: 480, rot: -1.4, on: true, html: '<h3 style="font:700 48px/1.1 var(--f-body)">Your own markup</h3><p style="margin-top:24px">A plain page takes any HTML that you give it.</p>' }] }); },
  twohead(s) { headlines(s, { cards: P.slice(0, 2), x: 60, w: 860, size: 84, at: 0.2 }).mark('Speeding It Up', 1.2); headlines(s, { cards: P.slice(1, 3), x: 1000, w: 860, size: 84, at: 0.8 }); },
  twocal(s) { calendarPages(s, { from: '2026-12-22', x: 440, w: 520, tally: 'days' }).to('2026-12-25', 0.4); calendarPages(s, { from: '2026-12', x: 1420, w: 700, style: 'flap', step: 'month' }).to('2027-03', 0.4); },
  again: s => timelineWall(s, { from: 1968, to: 2026.98, periods: [{ id: 'a', name: 'T+5', from: 1968, to: 1995, days: 5 }, { id: 'b', name: 'T+1', from: 2024.4, to: 2026.98, days: 1 }, { id: 'c', name: 'T+0', from: 2025.6, to: 2026.98, days: 0 }] }).paint('a', 0.1).paint('b', 0.3).paint('c', 0.5).race(1.2, { day: 0.1, ids: ['a', 'b'] }).race(2, { day: 0.25 }),
  async plane(s) { await icons(s, ['airplane'], 'fill'); const m = await map(s, { projection: 'globe', view: 'Europe' }); m.highlight(['Switzerland', 'Luxembourg', 'Singapore'], 0.1).label('Zurich', 'Zurich', 0.4).route('Zurich', 'Hong Kong', 1, { dur: 4, follow: true, carry: icon('airplane', 110, 'fill'), turn: -90 }); },
  photo: s => quoteCard(s, { text: 'These are placeholder words, not a real quote.', name: 'Example Person', role: 'Placeholder', date: '1 January 2026', source: 'Source: none, this is a layout test', portrait: PIC, credit: 'example' }).show(0.4),
  plainq: s => quoteCard(s, { text: 'Time is money. Time is risk.', name: 'Gary Gensler', date: '20 June 2024', source: 'Source: remarks, sec.gov', portrait: null }).show(0.4),
};
for (const k of ['kinds1', 'press4', 'europe', 'ball', 'tearm', 'same', 'qpaper', 'longq', 'two']) S['d_' + k] = dark(S[k]);
export default { theme: 'base', scenes: S };
