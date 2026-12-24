// "One Monday": four office jobs, two hundred answers, three places where an answer lets you down.
// world.js: colours, places, props. desk.js: the master picture. lib.js: real answers and windows. parts/: the scenes, four or five to a file.
import { lesson } from 'kit/lesson.js';
import { endCard } from 'kit/receipt.js';
import { desk } from './desk.js';
import { landed } from './lib.js';
import * as p1 from './parts/1.js';
import * as p2 from './parts/2.js';
import * as p3 from './parts/3.js';
import * as p4 from './parts/4.js';
import * as p5 from './parts/5.js';
import * as p6 from './parts/6.js';
const parts = [p1, p2, p3, p4, p5, p6], scenes = Object.fromEntries(parts.flatMap(p => Object.entries(p.scenes)).map(([id, fn]) => [id, landed(fn)]));

/** The bars at the foot of the receipt: one bar for five answers, forty in all, as wide as the share of the things in it that should be in it. */
const bars = await (async () => {
  const marks = await (await fetch('/lab/office/marks.json')).json(), full = { notes: 8, inbox: 9, week: 8, lease: 8 }, by = {};
  for (const [k, two] of Object.entries(marks)) { const [job, , rep] = k.split('|'), sum = [].concat(two).map(m => Object.values(m).reduce((a, v) => a + (+v || 0), 0)); (by[job] ||= []).push({ rep: +rep, v: sum.reduce((a, b) => a + b, 0) / sum.length / full[job.split(':')[0]] }); }
  return Object.entries(by).flatMap(([job, l]) => { l.sort((a, b) => a.rep - b.rep); return Array.from({ length: Math.ceil(l.length / 5) }, (_, i) => { const p = l.slice(i * 5, i * 5 + 5); return { job, v: p.reduce((a, q) => a + q.v, 0) / p.length }; }); });
})();
const receipt = s => endCard(s, { title: 'Four jobs\non a Monday', rows: [['Answers', '200'], ['Marked', 'twice, blind'], ['Inbox, five words', '9 of 9'], ['Private line left in', '40 of 40']], right: 'No, twice\nThe longer request did worse', take: 'Scroll down\nto the end', bed: 'lofi',
  code: bars.map(b => b.v), hot: bars.flatMap((b, i) => b.job === 'notes: plain' || b.job === 'notes: brief' ? [i] : []), codeNote: '200 runs', foot: 'Our own test, 23 December 2026: made-up company, Claude Sonnet' });

export default lesson({ dots: 0, voiceLabel: { text: 'Computer voices' }, board(b, T, ep) { const H = desk(b, T); for (const p of parts) p.board(b, T, H, ep); }, scenes: { ...scenes, receipt } });
