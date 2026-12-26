// page.js: the master picture. "My page": one page of the album in white pencil, five places for five passages, two sentences on two ruled lines, a place for the notes, and the portrait of the one it is written to: the AI, cut out of its picture.
// It is what the viewer makes at home in ten minutes, so its words are the words that were tested, letter for letter (lab/own-voice, version "page").
import { C, clamp, lerp } from './paper.js';

export const SAY = {
  title: 'My page',
  ask: 'Write this message for me. The facts are below. I sign with E.\nWrite only the finished text, ready to send.',
  how: 'Write it so that it sounds like me.\nHere are five passages that I have written.',
  manner: 'Borrow my manner, but none of my lines.',
  nothing: 'Say nothing that is not in my notes: no event, no feeling, no promise.',
  notes: 'My notes:',
};
/** The five passages of the test (lab/own-voice/passages.json, "best"), and the sixth that was put in for "lost". All of them: Elinore Pruitt Stewart, 1909 to 1914, out of copyright. */
export const FIVE = [
  { title: 'the office', text: 'After two more such days I "arrived." When I went up to the office where I was to file, the door was open and the most taciturn old man sat before a desk. I hesitated at the door, but he never let on. I coughed, yet no sign but a deeper scowl. I stepped in and modestly kicked over a chair. He whirled around like I had shot him. "Well?" he interrogated.' },
  { title: 'the snowstorm', text: 'Such a snowstorm I never saw! The snow had pressed the branches down lower, hence my bumped head. Our fire was burning merrily and the heat kept the snow from in front. I scrambled out and poked up the fire; then, as it was only five o\'clock, I went back to bed. And then I began to think how many kinds of idiot I was. But I could never see the good of moping, so I got up' },
  { title: 'the moon', text: 'It was too beautiful a night to sleep, so I put my head out to look and to think. I saw the moon come up and hang for a while over the mountain as if it were discouraged with the prospect, and the big white stars flirted shamelessly with the hills. I saw a coyote come trotting along and I felt sorry for him, having to hunt food in so barren a place' },
  { title: 'no pie', text: 'We drove on through the fresh beauty of the morning, and when the sun was straight overhead we came to the last good water we could expect before we reached Mrs. Louderer\'s; so we stopped for lunch. There were no ants in the pie, but that is accounted for by there being no pie. Our road had crossed the creek, and we were resting in the shade of a quaking-asp grove' },
  { title: 'lost', text: 'Are you thinking I am lost, like the Babes in the Wood? Well, I am not and I\'m sure the robins would have the time of their lives getting leaves to cover me out here. I am \'way up close to the Forest Reserve of Utah, within half a mile of the line, sixty miles from the railroad. I was twenty-four hours on the train and two days on the stage, and oh, those two days!' },
];
export const WOLF = { title: 'the wolf', text: 'After driving all day over what seemed a level desert of sand, we came about sundown to a beautiful canon, down which we had to drive for a couple of miles before we could cross. Suddenly a great wolf started from somewhere and galloped along the edge of the canon, outlined black and clear by the setting sun. His curiosity overcame him at last, so he sat down and waited' };

const X = 150, FW = 500, FH = 330, GAP = 48, FY = 1040, SLOT = i => ({ x: X + FW / 2 + i * (FW + GAP), y: FY });
/** Lay the page out. have: what stands on it from the start; everything else waits for write(part, when). under: what lies under the cut-out portrait ('card' nothing, 'typed' the AI's own words, 'ink' hers), or change it with wear(when, 'ink').
 *  parts: title, ask, how, manner, nothing, notes, five (all the strips) or 0..4 (one of them), rules, portrait. */
export class MyPage {
  constructor(A, { have = ['title', 'portrait', 'corners', 'rules', 'notes'], under = 'card', near = 1, facts = [] } = {}) {
    this.A = A; this.parts = {}; const S = 108, P = this.parts, line = (k, x, y, size = S) => P[k] = [A.write(SAY[k], { x, y: y - size, size, near, line: 1.2 })];
    line('title', X - 6, 224, 184); line('ask', X, 420); line('how', X, 706); line('manner', X, 1452); line('nothing', X, 1592); line('notes', X, 1752); P.rules = [[X, 1480, X + 3160], [X + 40, 1622, X + 3190]].map(([a, y, b], i) => A.mark('line', a, y, b, y + 4 - 8 * i, { color: 'white', w: 6, near, press: .56, z: .9, seed: i * 2 + 4 }));
    P.corners = FIVE.map((_, i) => A.corners({ ...SLOT(i), w: FW, h: FH, size: 62, z: 3.1 })); this.strips = FIVE.map((f, i) => this.passage(f, i)); FIVE.forEach((_, i) => { P[i] = [this.strips[i].sheet, this.strips[i].name]; }); P.five = this.strips.flatMap(s => [s.sheet, s.name]);
    if (facts.length) P.facts = facts.map((f, i) => A.write(f, { x: X + 560 + i * 660, y: 1752 - 84, size: 84, near })); P.under = { typed: this.lining('typed'), ink: this.lining('ink') }; this.now = under; this.port = A.sitter({ x: 3398, y: 624, w: 640, r: 1.4, near }); P.portrait = [this.port];
    for (const k in P.under) { if (k !== under) P.under[k].hide(-1); } const all = ['title', 'ask', 'how', 'manner', 'nothing', 'notes', 'rules', 'corners', 'five', 'facts', 'portrait'], on = have === 'all' ? all : have; for (const k of all) if (!on.includes(k) && P[k]) for (const o of P[k]) { if (k === 'five' && on.includes(this.strips.findIndex(s => s.sheet === o || s.name === o))) continue; o.show(1e9); }
  }
  passage(f, i) { const A = this.A, p = SLOT(i), j = [[4, 2, .7], [-3, 4, -.9], [2, -3, .4], [-4, 1, -.5], [3, 3, 1.1]][i]; return { sheet: A.letter(f.text, { x: p.x + j[0], y: p.y + j[1], w: FW - 6, h: FH - 6, size: 37, pad: [26, 20], line: 1.02, r: j[2], near: Math.max(1, 1), folds: [], curl: .8, z: 2.8 }), name: A.write(f.title, { x: p.x, y: FY + FH / 2 + 18, size: 88, align: 'center' }) }; }
  lining(kind) { const A = this.A, o = { x: 3496, y: 650, r: 1 }; return kind === 'ink' ? A.letter(FIVE[1].text, { ...o, w: 430, h: 790, size: 58, pad: [16, 24], line: 1.04, z: 3.4, folds: [], curl: .6 }) : A.slip('Dear Mr. Finch,\nI am writing to let you know that your order of 40 oak boards, originally promised for Tuesday 19 January 2027, will now be delivered on Thursday 21 January, between 8:00 and 12:00.\nThe delay is due to a broken saw. It has now been repaired.', { ...o, w: 430, h: 790, size: 35, pad: [22, 36], z: 3.4 }); }
  /** A part arrives: sentences are written, strips are put into their corners. */
  write(part, when, dur) { const t = this.A.t(when), one = (o, i) => { o.from = -Infinity; o.to = Infinity; if (o.write) o.write(t + i * .1, dur); else o.show(t); }; if (part === 'five') this.strips.forEach((_, i) => this.write(i, t + i * (dur || .34))); else if (typeof part === 'number') { const s = this.strips[part]; s.sheet.from = -Infinity; s.sheet.put(t, 'bottom', .7); s.name.from = -Infinity; s.name.write(t + .55, .3); } else this.parts[part].forEach(one); return this; }
  /** The AI is given another coat: what lies under the hole in its portrait is drawn away, and the next sheet pushed in. */
  wear(when, kind) { const t = this.A.t(when), a = this.parts.under[this.now], b = this.parts.under[kind]; if (a) { a.go(t, { y: a.base.y + 1500 }, .55, 'in'); a.hide(t + .55); } if (b) { b.to = Infinity; const y = b.base.y; b.base.y = y - 1400; b.show(t + .2); b.go(t + .2, { y }, .7, 'set'); } this.now = kind; return this; }
  /** One passage out of its corners, another one in. */
  swap(i, when, f = WOLF) { const t = this.A.t(when), s = this.strips[i]; s.sheet.raise(t, 3.3); s.sheet.go(t, { y: s.sheet.base.y + 1500, r: 9 }, .6, 'in'); s.sheet.hide(t + .6); s.name.rub(t + .1, .35); s.name.hide(t + .85); const n = this.passage(f, i); n.sheet.put(t + .55, 'right', .75); n.name.write(t + 1.0, .3); this.strips[i] = n; return this; }
}
