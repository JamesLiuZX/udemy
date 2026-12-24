// "Same Person, Same Job, 90 or 36: AI Interviews Explained". The film, scene by scene. Its look is kit/looks/riso.js, its people and machines are world.js, the things of the story are props.js.
// Every score, count and note comes from data.json (made by data.py from our own runs); real answers and notes are copied with lab/pick.py into assets/.
import { film } from 'kit/looks/riso.js';
import { PEOPLE } from './world.js';
import act1 from './act1.js';
import act2 from './act2.js';
import act3 from './act3.js';
import act4 from './act4.js';
import { endCard } from 'kit/receipt.js';

/** The bars at the foot of the receipt: the average score of every answer from every marker that saw it, 25 numbers. The polished answer stands in colour. */
const AVERAGE = Object.entries(await fetch(new URL('./data.json', import.meta.url)).then(r => r.json()).then(d => d.average)).flatMap(([id, by]) => Object.values(by).map(v => ({ id, v })));
const receipt = (s, p) => { p.shot(0, s.dur + 1, 'y', () => {}); endCard(s, {
  title: 'Same person,\n90 or 36', rows: [['Answers', '11'], ['Times marked', '360'], ['Facts, in order', '90'], ['Polished', '36']], right: 'Half\nOrder was worth more than numbers',
  take: 'Find the number,\nsay it in order', bed: 'curious', field: '#2c62d6', hotColor: '#d93c27', code: AVERAGE.map(a => a.v), hot: AVERAGE.flatMap((a, i) => a.id === 'polished' ? [i] : []), codeNote: '25 scores', foot: 'Our own test, 23 December 2026, with invented answers',
}); };

export default film({ bleed: 8, voiceLabel: { text: PEOPLE, at: -0.3, dur: 10.19 /* it goes with the cut at 9.6 s */ }, scenes: { ...act1, ...act2, ...act3, ...act4, receipt } });
