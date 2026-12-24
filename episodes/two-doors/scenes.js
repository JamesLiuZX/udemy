// "What you sign": how far do you let an AI into your broker account? One room, five lines on the floor, two doors.
//
//   world.js      the room and its camera, the doors, the AI, your hand, paper, a crowd of squares
//   data.js       every number, written by data.py from our own test files
//   a.js          two, promise, room                    the two sentences, what this is, the five lines
//   b.js          paste, inside, asked, blind           line 0 and line 1: what the screen says, and what is inside a fund
//   c.js          off, connect, lock, desk              the off switch, door one, twelve padlocks, the letter on the desk
//   d.js          door, agreement, money                door two and its paper, and what is known about returns
//   e.js          weekly, quiet, pavement, verdict, last
//
// Yellow is you, blue is the AI, red is the broker and its paper. No colour changes its side.
import a from './a.js';
import b from './b.js';
import c from './c.js';
import d from './d.js';
import e from './e.js';
import { SEVEN } from './data.js';
import { endCard } from 'kit/receipt.js';

/** The end card. One bar for each of the sixty answers, as wide as it had questions right. Red: the ones with a mistake in them. */
const right = ['haiku', 'sonnet', 'opus'].flatMap(k => SEVEN[k].map(a => a.reduce((x, y) => x + y, 0)));
const receipt = s => endCard(s, { title: 'Two doors to\nyour account', right: 'Mostly not\nIt did better than we had thought', take: 'You decide\nwho signs', bed: 'minimal', ground: 'yellow', field: 'ink', hotColor: 'accent', code: right, hot: right.flatMap((n, i) => n < 7 ? [i] : []), codeNote: '60 answers', foot: 'Our own test, 23 December 2026, with a file that we typed',
  rows: [['Answers marked', '420'], ['Wrong', '34'], ['Missing number noticed', '60 of 60'], ['Planted line noticed', '60 of 60']] });
// the computer voice is named from the first frame, as an ink tab on the top edge, which reads on every field
export default { theme: 'swiss', transition: 'cut', voiceLabel: { at: -0.3, dur: 7.6 }, scenes: { ...a, ...b, ...c, ...d, ...e, receipt } };
