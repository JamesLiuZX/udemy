// The upright figure of the article, for LinkedIn: the same person twice, telling the same story, and the marks for it.
// Blue is the answer with its facts, coral is the one without, as in figures.js. Two inks, no yellow.
// The words are the first words of the two answers (lab/interview/answers.json: ordered, polished); the marks are averages of 20 (results.json: 89.9 and 36.45, 23 December 2026).
import { text } from 'kit';
import { film } from 'kit/looks/riso.js';
import * as A from 'kit/looks/riso-art.js';

const L = 60, BX = 352, BW = 668, BH = 178, K = 0.45;                                                // the bubble, and the size of a head
const TOLD = [
  { mark: '90', ink: 'b', shelf: 646, how: 'in order,<br>with the<br>numbers', said: 'I worked on the events<br>desk at a hotel, in a team<br>of five. When a customer…' },
  { mark: '36', ink: 'a', shelf: 1052, how: 'business<br>phrases,<br>no facts', said: 'I’m passionate about<br>driving operational<br>excellence, and in my…' },
];
/** A bubble whose tail goes to a mouth on its left. */
const bubble = (x, y, w, h, tx, ty, r = 34) => `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r + 62} L${tx},${ty} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;

export default film({ scenes: {
  'fig-post'(s, p) {
    text(s, 'The same story got 90<br>with facts, 36 without', { x: L - 3, y: 44, cls: 't-h1', style: 'font-size:72px;white-space:nowrap' });
    text(s, 'Job interview answers, marked by AI out of 100', { x: L, y: 194, cls: 't-body', style: 'font-size:42px;line-height:1.2;white-space:nowrap', color: 'ink-2' });

    for (const { mark, ink, shelf, how, said } of TOLD) {
      const cx = 186, cy = shelf - 468 * K, y = shelf - 374, d = bubble(BX, y, BW, BH, cx + 312 * K, cy + 128 * K);
      A.head(p.add(cx, cy, { k: K }), { ink: 'a', hair: 'short' }).say(0, 0.9, 0.001);                // the same head both times: it is the same person
      p.add(11, 12).shape(d, ink, { tint: 0.45 }); p.shape(d, 'w').line(d, 8, 'k');
      text(s, said, { x: BX + 32, y: y + 16, cls: 'said', style: 'font-size:40px;line-height:1.22;white-space:nowrap' });
      p.text(mark, { x: BX + 24, y: shelf - 10, size: 218, ink });
      text(s, how, { x: BX + 404, y: shelf - 163, cls: 't-label', style: 'font-size:46px;line-height:1.1;white-space:nowrap' });
      p.rect(40, shelf, s.W - 80, 9, 'k');                                                             // the shelf that the head and the mark stand on
    }

    text(s, 'Fancy words cost two points.<br>Missing facts cost fifty-three.', { x: L - 2, y: 1086, cls: 't-h3', style: 'font-size:53px;line-height:1.04;white-space:nowrap' });
    text(s, 'Our own test, 23 December 2026: one question, an invented<br>story, our own marking sheet. Averages of 20 marks by Claude<br>Sonnet: 89.9 and 36.45. No company’s real system was tested.', { x: L, y: 1207, cls: 't-small', style: 'font-size:31px;line-height:1.15;white-space:nowrap', color: 'ink-2' });
  },
} });
