// world.js: A PHOTOGRAPH ALBUM, seen from straight above and from very near. The world of "How to make AI write like you".
// A scene can be staged from this header alone. bench.js is the world in eighteen stills, bench-things.js shows the rest of its things, bench-move.js how they move.
//
// THE WORLD. Somebody keeps an album about Elinore Pruitt Stewart. It lies open on a table, and one low window lights it from the upper left: every shadow falls to the lower right, and the shade of the window
// bars lies across every page. Heavy card in a dark grey-green, with fibres; photographs with white edges in black paper corners; between the pages a sheet of glassine with spider's webs pressed into it.
// Nothing in it is brown because it is old. She was quick, exact and funny, and so is the album: its jokes are made with scissors, and nobody explains them.
//
// WHOSE WORDS. Three hands, and nobody ever borrows another's:
//   ink on thin paper      Elinore. Only what she really wrote, letter for letter.                               A.letter  A.strip
//   white pencil on card   the person who keeps the album: explains, counts, labels. We never see her.           A.write  A.number  A.tally  A.flap  A.tag  A.draw
//   typed, on white slips  the AI. Only real answers of our tests, letter for letter; no sentence is made up     A.slip
//                          to fill a slip. For mails that nobody is meant to read: A.slip('', { lines: 8 }).
//   The present speaks IBM Plex, on black glass (A.phone, A.envelope). What was printed and published is set again in Century (A.cutting), with its label beside it in pencil.
//
// COLOURS, and what each of them says in the whole film
//   grey-green card = the ground.  White pencil = the keeper.  Blue-black ink = Elinore.  Typed black = the AI.
//   Yellow pencil = LOOK HERE, and nothing else. On white paper it is a deeper yellow ('ochre'), or nobody would see it; A.point sees to that by itself.
//   Carmine = a stamp, one thing that is counted; the black postmark spends it.  'lead', a soft black pencil on paper = names crossed out, a wrong guess ringed, the back of a photograph.
//   The greens and browns of the plants mean nothing: people are told apart by shape, place and name, never by colour.
//
// WHO IS WHO
//   Real people are photographs, and pencil says who it really is if it isn't her (assets/credits.json knows; none of these is). People whom we made up are drawn in white pencil in empty corners: A.person.
//   THE AI is the one who has been cut out of a studio portrait (A.sitter). What lies under the hole shows in the shape of a person: bare card, typed words, or her ink. When the AI speaks, its slip lies under the
//   portrait, so the words come out of somebody who isn't there. The glove is still on the bridegroom's shoulder; in the other portrait the dog still looks up at him.
//   A VOICE is a pressed plant (A.plant): one stem, thirty leaves, one for each of the thirty commonest small words. To the right: this hand uses the word more than fourteen letter writers do on average; to the left:
//   less. The length says how much. The numbers are those of lab/own-voice. THE AI'S VOICE has no body: it is the stain that a plant leaves in the glassine (A.glass with stain). The sheet falls over her plant, and where
//   it is clear the copy has a leaf. A leaf under milk is hers alone; a clear window with nothing but card in it is a leaf that she never grew.
//   THE JUDGE is a pince-nez with nobody behind it (A.judge). MY PAGE, the master picture, is A.mypage.
//
// SIZES. Everything is measured in units of the page. A.view(x, y, z): the point of the page that lies in the middle of the frame, and the zoom. At z 1 a unit is a pixel.
//   z .5   one whole page, 3840 x 2160    what must be read: 110 units and more, pencil labels 96; y > 1860 stays free for the captions
//   z .72  most scenes                    78 units and more
//   z 1    a quarter of a page            56 units and more      z 1.5 and more: the fibre, a leaf, one word
//   z .27  the album on its table; the page to the left lies from x -4180 to -110
//   near: 1.6 = "the camera comes as close as 1.6 to this thing", it is drawn finer. The default is 1; a wide view can say .5.
// WHAT LIES ON WHAT, by its z, from below: 0 photographs, .5 corners, 1 pencil, 2 letters, 3 slips, 4 portrait and flaps, 5 pockets and rubber stamps, 6 the telephone, 7 tools, 90 glassine (what lies on it: 91 to 95).
//   A photograph that lies over another one needs z: 1.
//
// A SCENE
//   import { album } from './world.js';
//   export default album({ scenes: {
//     moping: (A, s) => {
//       A.view(1900, 1000, .72);
//       const l = A.strip('But I could never see the good of moping, so I got up and got breakfast', { x: 1900, y: 860, size: 150, w: 2100 }).put('never see the good', 'right');
//       A.point(l, 'moping', { color: 'lead' }).write('Moping, you’d say');                 // a ring round a word that stands on the strip; it stays with the strip
//       A.point(l, 'so').write('the little one'); A.move('Seven hundred', { x: 2300, z: 1.4 }); s.sfx('pencil', 'the little one');
//     } } });
//   Every "when" is a phrase that is spoken, a '#cue', or seconds of the scene. Without a move a thing lies there from the start. Give a thing its moves in the order in which they happen.
//   x, y is the MIDDLE of everything that has a body, and the UPPER LEFT corner of pencil, numbers, tallies, stamps, sketches and rings.
//
// HOW EVERYTHING MOVES. Nothing fades, pops or bounces: a hand brings it, puts it down, turns it, takes it away. All of these can be chained, and they work on every thing below.
//   .put(when, from = 'right', dur = .75)       brought in from 'left' 'right' 'top' 'bottom' or [dx, dy], and put down           A.photo('denver').put('In Denver', 'top')
//   .take(when, to = 'right', dur = .6)         taken off the page                                                                 slip.take('No discount', 'left')
//   .go(when, { x, y, r, k, lift }, dur = .7)   moved, turned (degrees), sized (k), lifted (0 lies, 1 is in the hand)              slip.go('beside it', { x: 2700, r: 2 })
//   .show(when)  .hide(when)                    there from now on, or gone: only when something else covers it in that moment
//   .nudge(when, dx, dy, r)  .raise(when, z)    bumped into; from now on it lies higher
//   .with(other)                                it lies on something and goes wherever that goes                                   A.write('hers', { x, y }).with(photo)
//   .find('so', n)                              [x, y, w, h] of words on a slip, a letter, a phone, in pencil (on one line)        A.light('the little one', slip.find('so'))
//
// THE CAMERA AND THE LIGHT
//   A.view(1920, 1080, .5, r)                   where it stands when the scene begins; r turns it by degrees
//   A.move(when, { x, y, z, r }, dur = 1.2)     A.move('look closer', { z: 1.3 })
//   A.enter(photo, when, { dur = 1.7 })         INTO a photograph (one that is made with into: true; so far 'doorway'): its white edge leaves the frame, near and far come apart, and we are there
//   A.drift(when, { dx, dy, z }, dur = 5)       inside it a step to the side, in pixels                                            A.enter(p, 'an office').drift('And then', { dx: 60, z: 1.06 }, 6)
//   A.light(when, thing | [x, y, w, h] | null)  the window's light is thrown on one place, as with a hand mirror, and the rest lies a shade darker. null gives it back. This is how a part "lights up on its word".
//
// PAPER, PENCIL, INK
//   A.write(text, { x, y, size = 110, width, color, align, r })       .write(when, dur) it is written; .rub(when) a thumb rubs it out and leaves a smear              A.write('Not her.', { x: 300, y: 900 }).write('Not her')
//   A.mark('ring', x, y, w, h, o)   ('line' | 'arrow', x0, y0, x1, y1, bend)   ('tick' | 'cross', x, y, size)      o: { color = 'yellow', w = 9 }.   .write(when)   .loose(when) it lets go like a spring
//   A.point(thing, 'some words', { n, how = 'ring' | 'line' | 'strike', color, fat })      the same, round words that stand on something            A.point(slip, "haven't").write("haven't")
//   A.draw('socks' | 'toothbrush' | 'fork' | 'saw' | 'M0 0 C 90 ...', { x, y, w = 1000, line = 9 })      a sketch, or any path of an SVG, in white pencil. .write(when, 2)
//   A.number('780', { x, y, size = 900, color })                      one number as a big thing: drawn round, and filled with strokes. .write(when, 1.6)
//   A.tally(60, { x, y, gap = 46, bundle = 5 })                       one stroke for each. .write(when), .leave(when, 2) rubs out all but two
//   A.letter(text, { x, y, w = 1500, h = 1000, size = 104, behind, folds = [.5] })      a sheet of hers. behind: words whose ink comes through from the back. .write(when, dur) if we watch her
//   A.strip(text, { x, y, size = 104, w, around: ['line above', 'line below'] })       one line of hers, cut out with scissors
//   A.slip(text, { x, y, w = 1500 | cols, size = 56, h, r })          an answer, typed and glued in. lines: 8 = grey bars instead of words. stack: 40 = forty more sheets under it.
//                                                                     fold: 5 = after the fifth line it is folded away, .unfold(when) and there is more
//   A.cutting({ x, y, w = 1200, parts: [{ text, size, style: 'bold' | 'italic' }] })    something that was published
//   A.phone({ x, y, w = 980, screen: { from, subject, body, size = 56, small }, dark })      .wake(when) .sleep(when) .buzz(when) .type(when, 15) .scroll(when, 300)
//   A.envelope('Friday\nat four', { x, y, w = 1240, kind: 'now' | 'then', post, date })      A.bundle({ n = 5, x, y, w })  letters that were kept, with string: .tie(when), .top.take(when)
//   A.tag('modest', { x, y, size = 130, string: [dx, dy] })   A.ticket({ x, y, rows: ['ONE WAY', 'DENVER'] })   A.pocket('Mark Twain', { x, y, w, h })  what has a lower z slides in behind it
//   A.flap('words', { x, y, w = 1500, h })                            a piece of card that hangs on its upper edge, with whatever you like under it. .write(when, dur) .lift(when) .close(when)
//   A.rubber('a person', { x, y, size = 120 }).hit(when)   A.postmark('BOARD ROOM', 'FRI\n4 PM', { x, y, w = 900 }).hit(when)      on paper, never on the bare card: dark on dark says nothing
//   A.cord([[x, y], [x, y]], { slack = 1, knot })                     string. .write(when) lays it down, .tight(when) pulls it straight, and it hums
//
// PHOTOGRAPHS AND SCISSORS
//   A.photo(name, { x, y, w = 900, r, crop: [x0, y0, x1, y1], corners: true | false | { size, only: [0, 1] }, back: { text, hand: 'lead' | 'ink' }, into })
//        doorway: a woman at the door of a plank cabin.  haystack: a woman and her hay.  horses: two of them in a field, exhibit 2 of a land case.  patent: a homesteader gets the paper for her land; with the wagon.
//        denver: roofs and streets, 1898.  rocky: a stage road in the mountains.  glasses: an old lady who isn't amused.  straw: a girl in a straw hat.  wyeth: the plate from her book, 1914.  More: a line in bake/photos.py.
//        .slide(when, dx, dy) out of its corners, which stay   .over(when) turned over: what stands on its back   .spot(u, v) where a point of the picture (in shares of it) lies on the page: [x, y]
//   A.corners({ x, y, w, h })                                         four corners that wait for a picture
//   A.piece(photo, 'wagon' | [[u, v], ...])                           cut out of a photograph, and the hole stays.   .tip(when, 88, { at: [1, 1] }) it falls over, and nothing else in the picture moves
//                                                                     .ride(mark, when, dur) it drives along a line in pencil
//   A.piece('straw', 'hat', { x, y, w })                              a piece by itself, with the tabs of a paper doll's clothes. w: how wide the whole picture would be
//   A.sitter({ name: 'bride' | 'dog', x, y, w = 1100 })               the portrait with the hole. Put a slip or a letter of its size under it
//   A.person('dot' | 'customer', { x, y, w })                         .write(when, 3.5) draws them, stroke by stroke
//
// COUNTING AND MEASURING
//   A.stamps({ n = 24, cols = 8, x, y, w = 200 })                     .stick(when, dur) one after the other   .cancel(when, [0, 2, 3], { ring, date }) spends some of them   .sort(when, 14, { a, b }) the first 14 into block a
//                                                                     kind: 'back' = small portraits that lie on their faces
//   A.scraps(['so', 'so I'], { n: 780, x, y, w, h, kind: 'ink' | 'type' | 'print', heap })      as many scraps of paper as there are.   .fall(when, 2.4)   .part(when, x, y, r) a hand clears a place
//                                                                     .send(when, i => [x, y], 2) each to its own place   .sweep(when) a sleeve takes them off the page
//   A.plant('Elinore Stewart', { x, y, L = 1560, unit = 230, label, words: 3 | ['so'], dir: 'up' | 'across' })      x, y: its foot.   .lay(when, 2.4) leaf by leaf.   Names and versions: assets/voices.json
//   A.leaf({ x, y, len, r = -90, tint })                              one word of one person: the length is the number
//   A.glass({ stain: { who: 'letters/best', x, y, L, unit, words } })  the sheet over the page.   .fall(when)   .away(when)      The same x, y, L and unit as the plant under it. A.print(who, {...}): such a stain on a small sheet of its own
//   A.judge({ x, y, w = 1520, r })                                    .put(when, 'top'); whatever lies under the glasses is a tenth larger, also while it moves
// TOOLS lie, hover, or do one slow thing; no pencil here is seen writing a sentence.
//   A.stub({ x, y, r = 38, color })                                   .along(mark, when, dur) draws a ring or a line   .hover(when, x1, y1, dur) can't decide   .shake(when) something hums under it
//   A.scissors({ x, y, r })                                           .cut(when, dx, dy, dur, snips)
//
// MY PAGE   const M = A.mypage({ have: ['title', 'portrait', 'corners', 'rules', 'notes', 'ask', 0, 1], under: 'card' | 'typed' | 'ink', facts: ['who', 'what', 'when', 'how much'] });      with A.view(1920, 1080, .5)
//   .write('ask' | 'how' | 'manner' | 'nothing' | 'five' | 0..4, when, dur)   .wear(when, 'typed') another sheet is pushed under the hole   .swap(4, when) the passage "lost" out, the wolf in
//   M.box('ask' | 'five' | 'two' | 'notes' | ...) is the place of a part: A.light('your five passages', M.box('five')).   M.slot(0) is the place of a passage, for other people's mails: A.slip('', { ...M.slot(0), size: 34, lines: 5 })
//   The page is written to the AI, so its one photograph is the one with the hole: bare card at first, typed words when it knows what to do, her ink when the page is complete.
//
// FROM ONE PICTURE TO THE NEXT. Four ways, and no others:
//   A.turn(when, { dur = 1.15, glass, after })    the page is turned: it bends, its lower corner first; the glassine follows a moment later. Whatever is made AFTER this call lies on the next page.
//        glass: false = none;  'stay' = it stays down, milky, until A.pages.at(-1).glass.away(when);  { stain: {...} } = with somebody's stain in it
//   photo.slide(when, 500, 300).over(when2)       a photograph is pulled out of its corners and turned over
//   A.enter(photo, when)                          into the picture; and cut from inside it back to a page
//   the hole                                      A.move into the hole of the portrait, until only what lies under it fills the frame: cut there
//
// RECIPES for what the script asks
//   A chair falls in a photograph          A.piece(p, [[u, v], ...]).tip('kicked over', 88, { at: [1, 1] })
//   A wagon drives sixty miles             const road = A.draw('M0 0 C 400 -90 900 120 2200 20', { x: 1500, y: 1500 }); A.piece(p, 'wagon').ride(road, 'sixty miles', 5, { dy: -150 })
//   The hat lands on everybody             const [x, y] = p.spot(.47, .20); A.piece('straw', 'hat', { x, y, w: 1400 }).put('born in it', 'top', .5)      (bench.js, thumb_hat)
//   One letter is hers, one is a copy      her letter and the slip, each under an A.flap() of the same size; .write() both while they are read; .lift() on "The first". Same pencil, same size, so nothing gives it away
//   There is more on that slip             A.slip(text, { fold: 5 }).unfold('Nobody had told')
//   Fourteen photographs that never were   fourteen A.corners() and a small A.slip() under each; twelve go under a thumb: .take(when, [900, -300], .3)
//   241 strips find their way              A.scraps('', { n: 241, w: 3000 }).send(when, i => door(i), 4), and fourteen A.pocket('Helen Keller') over the places where they arrive
//   Four hundred without faces             A.stamps({ n: 400, cols: 32, w: 90, kind: 'back' })
//   Friday at four                         A.envelope('Friday at four', { post: 'BOARD ROOM', date: 'FRI\n4 PM' }): a postmark knows the hour
//   White pencil on white paper            can't be seen. On paper the wrong guess gets color: 'lead', the right one the yellow
//
// WHAT IT COSTS. A frame in which nothing moves is not drawn at all. The page under the lowest moving thing is kept as one picture, so what moves should lie on top. A move of the camera draws everything again: keep it short.
//   Motion blur (s.blur) draws sixteen pictures for each frame: leave it, an album doesn't move that fast.
//
// NEW THINGS. A photograph: a line in PRINTS of bake/photos.py, and in assets/credits.json what it really shows. Something to cut out of it: PIECES, there. A way into it: bake/into.py. A person in pencil: bake/people.py.
//   Counts: bake/voices.py reads lab/own-voice again. A sketch: sketch.js. The rest is drawn by paper.js (card, papers, light), letters.js (the three hands), props.js, loose.js, plants.js, people.js, page.js, thing.js (how things move).
//
// NEVER: a word without paper or pencil under it. A shadow to the left. Sepia, ribbons, stickers, hearts. An invented sentence in ink or on a slip. White pencil that repeats what is being said: it adds what one can only read.
// Two things that explain in one frame.
import { T, C, css, clamp, lerp, step, rnd, noise, hash, sheetOf, once, card, clouds, table, light, LIGHT, ready, castShadow } from './paper.js';
import * as P from './props.js';
import { Plant, Print } from './plants.js';
import { Leaf } from './plants.js';
import { Person } from './people.js';
import * as Q from './loose.js';
import { MyPage } from './page.js';
import { strokesOf, SKETCH } from './sketch.js';
import { W, H, PAGE, EASE, Thing } from './thing.js';
export { C, T, W, H, PAGE, EASE, Thing, ready };
const M = () => new DOMMatrix();

class Page { constructor() { this.things = []; } }
/** A patch of light with soft edges: how a mirror throws the window across a table. */
const patch = () => once('patch', () => { const s = sheetOf(512, 512), c = s.ctx; c.filter = 'blur(15px)'; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(66, 58); c.lineTo(462, 44); c.lineTo(448, 456); c.lineTo(50, 466); c.closePath(); c.fill(); c.filter = 'none'; return s; });

export class Album {
  constructor(s, ep) { this.s = s; this.ep = ep; this.count = 0; this.pages = [new Page()]; this.cur = this.pages[0]; this.turns = []; this.cam = { x: PAGE.w / 2, y: PAGE.h / 2, z: .5, r: 0 }; this.shots = []; }
  /** A phrase that is spoken, '#cue', or seconds of the scene. */
  t(w) { return typeof w === 'number' ? w : this.s.at(w); }
  /** Where the camera stands at the start: the point of the page in the middle of the frame, and the zoom (.5 one page, 1 a quarter of it, 2 very near). */
  view(x, y, z = 1, r = 0) { this.cam = { x, y, z, r }; return this; }
  /** Move the camera: to { x, y, z, r }. */
  move(when, to, dur = 1.2, ease = 'push') { const t = this.t(when), at = this.shot(t), seg = { t, d: dur, e: EASE[ease] || ease, to: {} }; for (const p in to) seg.to[p] = [at[p], to[p]]; this.shots.push(seg); return this; }
  shot(t) { const c = { ...this.cam }; for (const g of this.shots) { if (t < g.t) continue; const q = g.e(clamp((t - g.t) / g.d)); for (const p in g.to) c[p] = p === 'z' ? Math.exp(lerp(Math.log(g.to[p][0]), Math.log(g.to[p][1]), q)) : lerp(g.to[p][0], g.to[p][1], q); } return c; }
  matrix(c) { return M().translate(W / 2, H / 2).scale(c.z).rotate(c.r).translate(-c.x, -c.y); }

  /** Into a photograph (made with into: true): the camera goes down until there is nothing but the picture, and what is near comes loose from what is far. Then move it a little with drift(). */
  enter(photo, when, { dur = 1.7, z = 1.02, dx = 0, dy = 0 } = {}) { const t = this.t(when), s = photo.state(t), R = photo.f.into.rect, w = photo.w - 2 * photo.b, h = photo.h - 2 * photo.b, u = -photo.w / 2 + photo.b + (R[0] + R[2]) / 2 * w, v = -photo.h / 2 + photo.b + (R[1] + R[3]) / 2 * h, p = photo.matrix(s).transformPoint({ x: u, y: v }), Z = W / ((R[2] - R[0]) * w * s.k); this.home = { x: p.x, y: p.y, z: Z }; return this.move(t, { x: p.x + dx / Z, y: p.y + dy / Z, z: Z * z, r: -s.r }, dur); }
  /** Inside a picture: a step to the side, in pixels, and nearer. */
  drift(when, { dx = 0, dy = 0, z = 1.05 } = {}, dur = 5) { const q = this.home; return this.move(when, { x: q.x + dx / q.z, y: q.y + dy / q.z, z: q.z * z }, dur, 'soft'); }

  // ---- what lies on the page
  write(text, o) { return new P.Pencil(this, text, o); }
  mark(kind, ...a) { return new P.Mark(this, kind, ...a); }
  /** Drawn in pencil: a sketch that is ready ('socks', 'toothbrush', 'fork', 'saw'), or the path of an SVG, or a list of them. x, y: its upper left corner, w: how wide a thousand units of it become, line: how thick. It is a mark, so it takes write(when, dur), and a wagon can drive along it. */
  draw(paths, { x = 0, y = 0, w = 1000, line = 9, color = 'white', seed = 3, wobble = 1, z = 1, ...o } = {}) { return new P.Mark(this, 'strokes', strokesOf(paths, { x, y, k: w / 1000, w: line, seed, wobble }), { color, seed, z, ...o }); }
  /** Points at some words that stand on something, and stays with them when it moves. how: 'ring', 'line' (under them) or 'strike' (through them). The yellow pencil is a deeper yellow on paper than on the card, or nobody would see it. */
  point(thing, words, { n = 1, how = 'ring', color, w, z = 1, near, seed, fat = 1 } = {}) { const [x, y, a, h] = thing.find(words, n), card = thing instanceof P.Pencil || thing instanceof Q.Flap || thing instanceof Q.Tag, o = { color: color || (how === 'strike' ? (card ? 'white' : 'lead') : card ? 'yellow' : 'ochre'), w: (w ?? clamp(h * (card ? .085 : .20), card ? 8 : 11, card ? 15 : 24)) * fat, z, near: near ?? thing.o?.near ?? 1, ...(seed ? { seed } : {}) }, p = h * .14; const m = how === 'ring' ? this.mark('ring', x - p, y - p * .6, a + 2 * p, h + p * 1.2, o) : how === 'line' ? this.mark('line', x - p * .3, y + h * 1.0, x + a + p * .3, y + h * .985, o) : this.mark('line', x - p, y + h * .60, x + a + p, y + h * .50, o); return m.with(thing); }
  photo(name, o) { return new P.Photo(this, name, o); }
  piece(from, cut, o) { return new P.Piece(this, from, cut, o); }
  corners(o) { return new P.Corners(this, o); }
  slip(text, o) { return new P.Slip(this, text, o); }
  letter(text, o) { return new P.Letter(this, text, o); }
  cutting(o) { return new P.Cutting(this, o); }
  phone(o) { return new P.Phone(this, o); }
  stamps(o) { return new P.Stamps(this, o); }
  sitter(o) { return new P.Sitter(this, o); }
  number(text, o) { return new P.Number(this, text, o); }
  plant(who, o) { return new Plant(this, who, o); }
  print(who, o) { return new Print(this, who, o); }
  leaf(o) { return new Leaf(this, o); }
  person(who, o) { return new Person(this, who, o); }
  strip(text, o) { return new Q.Strip(this, text, o); }
  flap(text, o) { return new Q.Flap(this, text, o); }
  pocket(text, o) { return new Q.Flap(this, text, { z: 5, hinge: false, ...o }); }
  tag(text, o) { return new Q.Tag(this, text, o); }
  envelope(text, o) { return new Q.Envelope(this, text, o); }
  ticket(o) { return new Q.Ticket(this, o); }
  tally(n, o) { return new Q.Tally(this, n, o); }
  rubber(text, o) { return new Q.Rubber(this, text, o); }
  postmark(ring, date, o) { return new Q.Postmark(this, ring, date, o); }
  cord(pts, o) { return new Q.Cord(this, pts, o); }
  bundle(o) { return Q.bundle(this, o); }
  scraps(words, o) { return new Q.Scraps(this, words, o); }
  scissors(o) { return new Q.Scissors(this, o); }
  stub(o) { return new Q.Stub(this, o); }
  judge(o) { return new Q.Judge(this, o); }
  mypage(o) { return new MyPage(this, o); }
  glass({ stain, ...o } = {}) { return new P.Glass(this, { ...o, stain: stain && this.stain(stain) }); }
  stain({ who, ...o }) { const q = new Print(this, who, { z: 91, ...o }), L = this.cur.things; L.splice(L.indexOf(q), 1); return q; }
  /** Turn the page. Whatever is made after this call lies on the next one. The glassine between them follows a moment later: glass false = there is none, 'stay' = it stays down. */
  turn(when, { dur = 1.15, glass = true, after = .55 } = {}) { const t = this.t(when), p = new Page(); this.pages.push(p); this.cur = p; this.turns.push({ t, d: dur }); if (glass) { const g = this.glass({ z: 90, ...(typeof glass === 'object' ? glass : {}) }); if (glass !== 'stay') g.away(t + dur * after, dur * 1.05); p.glass = g; } return this; }

  /** The light goes to one thing, as if somebody threw it there with a hand mirror, and the rest of the page lies a shade darker. to: a thing, a place [x, y, w, h] on the page (upper left, size), or null: it is given back. k: how much darker the rest gets. */
  light(when, to, { dur = .7, k = .46, pad = 90 } = {}) {
    const b = this.beam ||= (() => { const q = new Thing(this, { x: PAGE.w / 2, y: PAGE.h / 2, w: 5200, h: 3400, dim: 0 }), L = this.cur.things; L.splice(L.indexOf(q), 1); return q; })(), t = this.t(when); if (!to) { b.go(t, { dim: 0 }, dur, 'soft'); return this; } let box = to; if (!Array.isArray(to)) { const m = to.matrix(to.state(1e9)), B = to.w ? [to.w, to.h] : [600, 400], c = to instanceof P.Pencil ? m.transformPoint({ x: B[0] / 2, y: B[1] / 2 }) : m.transformPoint({ x: 0, y: 0 }); box = [c.x - B[0] / 2, c.y - B[1] / 2, ...B]; }
    const at = { x: box[0] + box[2] / 2, y: box[1] + box[3] / 2, w: box[2] + 2 * pad, h: box[3] + 2 * pad }; if (b.state(t).dim < .01) { b.go(t - 2e-3, { x: at.x + 260, y: at.y - 160, w: at.w * 1.5, h: at.h * 1.5 }, 1e-3, 'line'); } b.go(t, { ...at, dim: k }, dur, 'go'); return this; }

  // ---- drawing
  /** The bare card; and, where the camera sees that far, the gutter, the edges, the cover and the table. */
  ground(c, V, z) {
    const mip = z < .72 ? .5 : z > 1.32 ? 2 : 1, t = card(mip), p = c.createPattern(t, 'repeat'); p.setTransform(V.scale(1 / mip)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = p; c.fillRect(0, 0, W, H); c.setTransform(V); c.imageSmoothingQuality = 'high'; c.drawImage(clouds(), -1000, -1000, 6000, 3400);
    const { gutter: G, edge: e, head: h, foot: f } = PAGE, l = 2 * G - e, I = V.inverse(), K = [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => I.transformPoint({ x, y })), X0 = Math.min(...K.map(p => p.x)), X1 = Math.max(...K.map(p => p.x)), Y0 = Math.min(...K.map(p => p.y)), Y1 = Math.max(...K.map(p => p.y)); if (X0 > G + 300 && Y0 > h + 6 && X1 < e - 6 && Y1 < f - 6) return;
    if (X0 < G + 300) c.drawImage(clouds(), 2 * G + 1000 - 6000, -1000, 6000, 3400);
    const box = (x, y, w, h, r = 0) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; }, out = new Path2D(); out.rect(-16000, -12000, 32000, 24000); out.rect(l, h, e - l, f - h); c.save(); c.clip(out, 'evenodd');                      // everything that is not one of the two pages
    const T_ = c.createPattern(table(), 'repeat'); T_.setTransform(new DOMMatrix().translate(-5400, -2900).rotate(3).scale(3.3)); c.fillStyle = T_; c.fillRect(-16000, -12000, 32000, 24000); const k = 62, B = box(l - k, h - k, e - l + 2 * k, f - h + 2 * k, 22);
    c.shadowColor = 'rgba(8,10,9,.62)'; for (const [d, r] of [[86, 130], [20, 26]]) { c.shadowOffsetX = d * z; c.shadowOffsetY = d * .9 * z; c.shadowBlur = r * z; c.fillStyle = '#1b2220'; c.fill(B); } c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(176,190,180,.30)'; c.lineWidth = 5; c.stroke(box(l - k + 4, h - k + 4, e - l + 2 * k - 8, f - h + 2 * k - 8, 20));
    for (const [i, g] of [[3, .30], [2, .46], [1, .66]]) { const o = i * 13; c.fillStyle = `rgb(${66 * g + 14},${75 * g + 16},${69 * g + 15})`; c.fillRect(l - o, h, e - l + 2 * o, f - h + o * .9); c.strokeStyle = `rgba(178,192,180,${.20 + .10 * i})`; c.lineWidth = 2.4; c.strokeRect(l - o, h, e - l + 2 * o, f - h + o * .9); }                                                          // the pages under it
    c.restore(); c.strokeStyle = 'rgba(196,208,196,.42)'; c.lineWidth = 2.6; c.strokeRect(l, h, e - l, f - h);
    const dip = (x0, x1, a0, a1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(5,9,7,${a0})`); g.addColorStop(.30, `rgba(5,9,7,${lerp(a1, a0, .34)})`); g.addColorStop(1, `rgba(5,9,7,${a1})`); c.fillStyle = g; c.fillRect(Math.min(x0, x1), h, Math.abs(x1 - x0), f - h); }; dip(G, G + 420, .78, 0); dip(G, G - 300, .62, 0); const s = c.createLinearGradient(G - 520, 0, G - 60, 0); s.addColorStop(0, 'rgba(232,240,230,0)'); s.addColorStop(.62, 'rgba(232,240,230,.10)'); s.addColorStop(1, 'rgba(232,240,230,0)'); c.fillStyle = s; c.fillRect(G - 520, h, 460, f - h); c.fillStyle = 'rgba(3,6,5,.9)'; c.fillRect(G - 5, h, 10, f - h);     // both pages dip into the binding
    c.lineCap = 'round'; for (const y of [560, 1580]) { for (const [d, w, q] of [[6, 26, 'rgba(3,6,5,.55)'], [0, 22, 'rgb(38,42,40)'], [-4, 6, 'rgba(150,160,150,.35)']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(G - 104, y + d); c.quadraticCurveTo(G, y + 26 + d, G + 104, y + d); c.stroke(); } }                      // the cord that holds them
  }
  /** One page with everything on it, painted on c (or, without c, on a sheet that is returned). The part under the first thing that moves is kept as one picture. */
  sheet(c, page, V, z, t, slot, vk) {
    const L = page.things.filter(o => o.on(t)).map(o => [o, o.zAt(t)]).sort((a, b) => a[1] - b[1] || a[0].n - b[0].n).map(o => o[0]), keys = L.map(o => o.n + ':' + o.key(t)), S = (this.kept ||= {})[slot] ||= { cv: sheetOf(W, H), key: '' }; let still = 0; while (still < L.length && L[still].key(t - .034) === keys[still] && L[still].key(t + .034) === keys[still] && !L[still].live) still++;
    const v2 = this.matrixKey(t - .034) === vk && this.matrixKey(t + .034) === vk; if (!v2) still = 0; const base = vk + '|' + keys.slice(0, still).join(';'); const one = (g, o) => { const s = o.state(t), U = o.host ? V.multiply(o.carry(t)) : V; g.setTransform(U); o.paint(g, s, t, U, z); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    this.below = ''; if (still > 1) { if (S.key !== base) { this.ground(S.cv.ctx, V, z); for (const o of L.slice(0, still)) one(S.cv.ctx, o); S.key = base; } if (still === L.length && !c) return S.cv; }
    const g = c || (slot ? this.b ||= sheetOf(W, H) : this.a ||= sheetOf(W, H)).ctx; if (still > 1) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(S.cv, 0, 0); g.globalCompositeOperation = 'source-over'; L.slice(still).forEach((o, i) => { this.below = i ? '' : base; one(g, o); }); this.below = ''; } else { this.ground(g, V, z); for (const o of L) one(g, o); } return g.canvas;
  }
  matrixKey(t) { const c = this.shot(t); return `${c.x.toFixed(2)},${c.y.toFixed(2)},${c.z.toFixed(4)},${c.r.toFixed(3)}`; }
  frame(t) {
    let i = 0; for (const u of this.turns) if (t >= u.t + u.d) i++; const turn = this.turns[i], going = turn && t >= turn.t, vk = this.matrixKey(t), pk = p => p.things.filter(o => o.on(t)).map(o => o.n + ':' + o.key(t)).join(';');
    const key = vk + '|' + i + '|' + (going ? ((t - turn.t) / turn.d).toFixed(4) + '|' + pk(this.pages[i + 1]) : '') + '|' + pk(this.pages[i]) + (this.beam ? '|' + this.beam.key(t) : ''); if (key === this.last) return; this.last = key;
    const c = this.c, cam = this.shot(t), V = this.matrix(cam); let edge;
    if (going) { const a = this.sheet(null, this.pages[i], V, cam.z, t, 0, vk), b = this.sheet(null, this.pages[i + 1], V, cam.z, t, 1, vk); edge = P.turnPage(c, a, b, (t - turn.t) / turn.d, V, cam.z); }
    else this.sheet(c, this.pages[i], V, cam.z, t, 0, vk);
    this.shine(c, V, t, this.pages[i], cam.z, going && { page: this.pages[i + 1], edge, p: (t - turn.t) / turn.d });
    this.over?.(c, t); this.twins(t, V, going ? i + 1 : i);
  }
  /** The window's light over everything; a lit screen has light of its own, and a little of it falls on what lies beside it. */
  shine(c, V, t, page, z, turn) {
    const lamps = p => p.things.filter(o => o.glow && o.on(t) && (o.state(t).lit ?? 1) > 0), lit = [...lamps(page).map(o => [o, turn ? clamp(1 - turn.p * 6) : 1]), ...(turn ? lamps(turn.page).map(o => [o, 1, turn.edge]) : [])], deep = Math.max(0, ...page.things.map(o => o.deep && o.F && o.on(t) ? o.deep(z, o.state(t)) : 0)), L = (this.l ||= sheetOf(W, H)), g = L.ctx, k_ = [V.a, V.b, V.e, V.f, deep, ...lit.map(([o, k, e]) => o.n + ':' + o.key(t) + k + (e || ''))].join();
    if (this.lk !== k_) { this.lk = k_; g.globalCompositeOperation = 'copy'; g.setTransform(V); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(light(), LIGHT.x, LIGHT.y, LIGHT.w, LIGHT.h); g.globalCompositeOperation = 'source-over'; if (deep) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${.86 * deep})`; g.fillRect(0, 0, W, H); }
      for (const [o, k, e] of lit) { g.save(); if (e) { g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.moveTo(e[0], 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(e[1], H); g.clip(); } g.setTransform(V); o.glow(g, o.state(t), z, k); g.restore(); } }                         // on the next page only what the turning sheet has uncovered
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; c.drawImage(L, 0, 0); c.globalCompositeOperation = 'source-over'; const b = this.beam?.state(t); if (b?.dim > .002) this.shade(c, V, b);
  }
  /** All but one place is a shade darker (light). A quarter of the size is enough for something that has no edges. */
  shade(c, V, b) { const M_ = (this.dark ||= sheetOf(W / 4, H / 4)), g = M_.ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.fillStyle = `rgba(6,11,9,${b.dim})`; g.fillRect(0, 0, W / 4, H / 4); g.globalCompositeOperation = 'destination-out'; const U = M().scale(.25).multiply(V).translate(b.x, b.y).rotate(-2.4); g.setTransform(U); g.imageSmoothingQuality = 'medium'; const e = 150; g.drawImage(patch(), -b.w / 2 - e, -b.h / 2 - e, b.w + 2 * e, b.h + 2 * e); c.imageSmoothingQuality = 'medium'; c.drawImage(M_, 0, 0, W, H); }
  /** Every word on the canvas has an invisible twin in the page, so that the checker (lint.mjs) can measure and read it. */
  twins(t, V, page) {
    this.pages.forEach((p, i) => { for (const o of p.things) for (const w of o.words) { let e = w.el; const on = i === page && o.on(t) && (o.legible?.(t) ?? true); if (!e) { if (!on) continue; e = w.el = document.createElement('div'); e.className = 'al-twin' + (w.quote ? ' ui' : ''); e.textContent = w.str; e.style.cssText = `font:400 ${w.size}px/${w.line}px "${w.face}";color:${css(w.color)};background-color:${css(w.bg)}`; this.s.world.appendChild(e); }
      const d = on ? '' : 'none'; if (w.d !== d) e.style.display = w.d = d; if (on) { const m = (o.host ? V.multiply(o.carry(t)) : V).multiply(o.matrix(o.state(t))).translate(w.x, w.y), k = `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => v.toFixed(3))})`; if (w.m !== k) e.style.transform = w.m = k; } } });
  }
  async done() {
    const s = this.s, D = window.devicePixelRatio || 1, cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; s.back.appendChild(cv); this.c = cv.getContext('2d', { willReadFrequently: true, alpha: false }); this.c.imageSmoothingQuality = 'medium';
    const all = this.pages.flatMap(p => p.things); await Promise.all(all.map(o => o.load())); for (const o of all) await o.build(); s.onFrame(t => this.frame(t)); this.frame(0); return this;
  }
}

/** A film in this world: export default album({ scenes: { id: (A, s, ep) => { ... } } }). */
export const album = ({ scenes, ...rest }) => ({ theme: 'album', ...rest, scenes: Object.fromEntries(Object.entries(scenes).map(([id, fn]) => [id, async (s, ep) => { if (fn.raw) return fn(s, ep); await ready(); const A = new Album(s, ep); await fn(A, s, ep); await A.done(); }])) });
/** Only the page, as one still picture behind a scene of another kind (the last card). corners: [[x, y, w, h], ...] in pixels of the frame: black paper corners over whatever is laid there, on s.hud. */
export const bare = async (s, { x = 1920, y = 1080, z = .5, r = 0, corners = [] } = {}) => {
  await ready(); const V = M().translate(W / 2, H / 2).scale(z).rotate(r).translate(-x, -y), sheet = to => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; to.appendChild(cv); return cv.getContext('2d'); }, c = sheet(s.back); Album.prototype.ground(c, V, z); c.setTransform(V); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'high'; c.drawImage(light(), LIGHT.x, LIGHT.y, LIGHT.w, LIGHT.h);
  if (corners.length) { const g = sheet(s.hud), A = { count: 0, cur: { things: [] } }; for (const [a, b, w, h] of corners) { const K = new P.Corners(A, { x: a + w / 2, y: b + h / 2, w, h, size: 84 }); K.build(); K.paint(g, K.state(0)); } } return s; };
/** A scene that does not want the album under it (the last card). */
export const raw = fn => Object.assign(fn, { raw: true });
