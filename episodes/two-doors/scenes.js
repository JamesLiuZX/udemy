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
// the computer voice is named from the first frame, as an ink tab on the top edge, which reads on every field
export default { theme: 'swiss', transition: 'cut', voiceLabel: { at: -0.3, dur: 7.6 }, scenes: { ...a, ...b, ...c, ...d, ...e } };
