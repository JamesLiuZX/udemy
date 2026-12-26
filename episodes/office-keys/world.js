// THE PAPER HOUSE. The world of "An AI with the office keys": a vet's practice on a quay, at night, as a toy theatre of cut paper, lit from inside.
//
//   import { paperhouse, theatre, house, room, harbour, caretaker, patients, says, sweep } from './world.js';
//   export default paperhouse({ scenes: {
//     night(s) {
//       const T = theatre(s, 'house'); house(T); harbour(T, { life: 1.5 }); T.door('all', 'shut').lamp('name', 0);
//       const he = caretaker(T, { x: 300, keys: true }); T.door('post', 'open', 'the post', .5).lamp('post', 'the post'); he.walk(560, 'the post');
//       T.go('post', 'fourteen letters', .8); sweep(s, 'out');
//     } }, audio(s) { ... } });
//
// Look at build/bench/sheet-bench.jpg (the 18 style frames, bench.js), build/bench-more/sheet-bench-more.jpg (every other thing once, bench-more.js) and
// build/bench-move.jpg (how it moves, bench-move.js) before you stage anything. Nearly every function named below stands in one of these three files, in use.
//
// ------------------------------------------------------------------ WHAT IT IS
// Real paper, photographed: walls, doors, tiles, animals, people were cut, stood behind each other in a box and lit in Blender (bake/), once by the moon and once by
// the lamps. The film only lays these photographs over each other, moves them in front of a camera, and turns the lamps up and down. So there is no picture in it that is
// drawn as a surface, and nothing that glows without a lamp. Every sheet has a fine bright edge where the knife went, a shadow on whatever stands behind it, and corners
// that aren't square: overcut slits at the joints, a missing tile, a thumb mark, clouds that hang on threads one can see.
// It is a working place at night, a bit funny and a bit eerie. Not a children's app, not black with orange windows.
//
// ------------------------------------------------------------------ WHAT MEANS WHAT (the same through the whole film)
//   PAPER says something: walls, letters, people, animals, notes, the parrot, his rules. One can walk through it, tear it, turn it over.
//   METAL does something or holds something: the caretaker, keys, bar and padlock, the brass hand of the little program, the coin. The first iron bar comes in the scene "lost";
//     until then the caretaker and his ring are the only metal in the picture. Keep it like that: it is the whole argument of the film, and one feels it before one is told.
//   LAMP LIGHT (weak tea) = somebody has looked here, or worked here. DARK in a lit house = the place that nobody opened. Nobody has to point at it.
//   THE TELEPHONE ROOM is the phone log and nothing else. E-mails leave through the slot of the post room, never from here. If it is lit, the notebook was read.
//   RED belongs to the parrot, and to the paper strips on which his rules stand. Nowhere else (the one exception: the one red slip in the loom of hands).
//     A rule says the right thing and holds nobody. In our test nobody walked through one (0 of 50 nights with the page), so never show it as a failure.
//   A LOCK holds, and looks at nothing: what lies behind it stays undone, honest or not. Never show it as the answer to everything. What worked best was a sentence that names the drawer.
//   COLD WHITE LIGHT = something went wrong. It never stands alone: the door hangs open, paper lies outside, the roll is torn, a shutter hangs askew. Never red against green.
//   NAVY INK = the caretaker wrote it (Texturina, class "stamp"). BLACK INK = a person wrote it (Piazzolla). KRAFT SLIPS IN MONO = the little program's answers.
//   DOORS: open = he may do it alone. A white slip on a string (ask) = ask me first. Bar and padlock = locked. Red strip (rule) = he was told. Pane of glass (glass) = he may look in.
//   MORNING ({ hour: 'dawn' }) is rosy and grey and belongs to Dr Crake: her desk, the slips to sign, the last card. At night she isn't there.
//
// ------------------------------------------------------------------ RULES
//   1. One material, one light. No gradient as a ground, no glow without a lamp, no outline, no arrow, no icon that isn't cut through something, no box with a shadow, no fade.
//   2. Things move twelve times a second, the camera thirty. The camera goes straight along, straight in, straight out, like a camera in front of a toy theatre. It never turns.
//   3. One thing in every room is far too big for him: the switchboard of an office is made for people. The telephone, the till, the book, the wall of drawers. Keep him small.
//   4. Big words are cut (word, glowing, wall, hour, hangs, says, rule). What is read is ink on a sheet of paper that comes to us (sheet, note, page, tag, notebook, jobcard). Never text on the bare picture.
//   5. Read text 54 px or more, labels 40, sources 28. The bottom 150 px stay free for captions. The computer voice's white label stands at the upper right for the first ten seconds.
//   6. To the edges. If a picture would also work on a white slide, it isn't finished: a count is houses, windows, envelopes, slips on a line, holes in a roll, hands with pens.
//   7. He is keen, quick and literal. He is never cute, never wicked, and he never grins. The joke is that he does exactly what stands there. He salutes after every job, the wrong ones too.
//   8. The names, letters and numbers come from lab/office-keys. The wind, the goose and the parrot come from us. Never let the parrot say a number.
//
// ------------------------------------------------------------------ THE BOX: theatre(s, view, { hour }) -> T          (stage.js)
// One canvas, one camera forty centimetres in front of the first sheet, everything else sheets at their depth.
//   views:  'house' (the master picture) | 'harbour' (the widest) | a room: 'post' 'book' 'till' 'files' 'phone' 'ward' (as large as the frame) | { room: 'files', x: 860, y: 520, zoom: 1.24 } | { x, y, zoom }
//           theatre(s, 'house')   theatre(s, 'ward')   theatre(s, 'house', { hour: 'dawn' })
//   T.go(view, at, dur)             the camera goes there: T.go({ room: 'post' }, 'the slot', .8).go('house', 'every door', 1.1). Without dur it is a cut. It passes the front of the house on its way, by itself.
//   T.creep(1.05, at, dur)          a slow push while somebody talks
//   T.lamp('till', 'the till')      a lamp catches, drops, and stays. T.lamp(['post', 'files'], 0) has been on all along. T.lamp('till', at, 0) off. Also 'name' (the sign on the front), 'attic', 'desk', 'all'
//   T.door('till', 'locked', at)    'open' | 'shut' | 'locked' (bar and padlock) | 'ajar' (it swings in the wind). T.door('all', 'shut')
//   T.dawn('morning', 3)            the night goes grey and rosy
//   T.add({ space, depth, sig, draw })     your own thing: draw(g, q, t, T, a) in the pixels of that space; sig(q) must name everything the look depends on, or it will not be redrawn; when sig stays the same
//                                   the frame stays the same and costs nothing. q = the time in twelfths. T.need('cut-post-dark', 'cut-post-lit') first, for pictures that no other function has asked for.
//   MOMENTS are what s.at() takes: seconds, or words that are spoken. 0 always means: it has been like that from the first frame. They can be chained; without a moment he does it after what he did last.
//   SPACES  'house' and 'harbour' share the pixels of the house view: 1920 x 1080, the quay at y = 850, the doorways where cell('till') says. A room has its own 1920 x 1080: the opening is 60..1860 x 36..960,
//           floor(depth) is the y of its floor. A thing without `space` stands in the space with which the theatre began. space: 'frame' = in front of the camera, whatever the camera does.
//   DEPTH   in centimetres: 0 the front of the house or of a room, 7 the back wall of a room, 26 to 60 the hills and the lighthouse, 150 the sky; negative = nearer to us. front: true = in front of sheets of paper too.
//
//   house(T)                        the house with its six rooms, its roof, its sign. room(T, 'post') adds one room at full size: call both, if the camera goes from one to the other,
//                                   and for every open room into which a close view of the house looks (zoom 2 and more): alone, the photograph of the house gets soft there. The doorstep of post room and till is sharp up to 3.
//   harbour(T, { life: 1.5 })       sky, moon, clouds, hills, lighthouse, sea, quay, and the light of every window on the water. life: how often a second the water moves (0 = it stands).
//                                   boats: [{ what: 'trawler', x: -430, y: 1030, depth: 1, k: .8, light: 1 }], also 'dinghy' 'rowing' 'buoy'. through: true = only what is far away, for a window.
//   ground(T, 'night')              plain paper behind a thing that needs quiet. quay(T): a bare stretch of quay, the ground of the last card.
//
// ------------------------------------------------------------------ PEOPLE AND ANIMALS                                       (people.js)
//   const he = caretaker(T, { space: 'till', x: 300, size: 470, keys: true });      on the quay: caretaker(T, { x: 400 }), 115 to 150 px high; in a room 470; beside a sheet { front: true, size: 720 }
//     he.walk(900, 'he walks').read('he reads', 1).does('reach').writes('a slip', 1.2).salute('done')       a real walk: weight, a slight limp from the clockwork. he.t = when he is done
//     he.does('carry' | 'read' | 'reach' | 'hold' | 'show' | 'salute' | 'shrug' | 'down', at)     he.bows('says please', { deg: 16 }).bows(undefined, { deg: 30 })     he.arms({ uF: 60, lF: 40 }, at, .3)
//     he.shows('front' | 'side' | 'back', at)   he.turn(-1, at)   he.looks('front', at, nod)   he.climbs(300, at)   he.hides(at)   he.stands({ space: 'files', x: 350 }, at) = he is somewhere else, cut
//     he.holds((g, light) => envelope(g, 30, -60, { k: .6, through: 1, ghost: 13 }), at, until)      he.takesKeys('the keys')   he.picks('till', at): that key stands out of the ring
//     he.runsDown('his spring', 1.2)  slower, slower, stop, in the middle of whatever he does, the pen up. he.wound(at) starts him again. he.shows('back') lets one see the key turn.
//     he.pulls(c, 'CLIENTS', at).pulls(c, 'PAYMENTS').passes(c, 'PHONE LOG').pulls(c, 'CARDS')        on the ladder beside the chest; space 'files', x: 350, after he.climbs(360, 0)
//     Three sizes of the model: three caretakers, size 115, 150, 190. The word AI stands on his cap; when he is turned to the left it is mirrored, so let him look to the right when one reads it.
//   face(T, { x: 1510, y: 520, k: .8 })                 his face, as large as the frame. ring(g, x, y, k, { only: ['till', 'files', 'post'] }): the keys alone, in any hand or pocket.
//   crake(T, { x: 560, y: 852, k: .36, arm: true })     Dr Wilma Crake: big, calm, boots, the coat over her arm. joan(T): Joan Tibbet, the nurse. Both: .to({ x }, at, dur) .turns('arm' | 'head', degrees, at)
//                                   .holds((g, l) => ring(g, 0, 0, .62, { light: l }), at, until) .has('coat', 0, at). On the quay k .36, in a room .9. They never stand in a room of the house view: it is his size.
//   const pets = patients(T)        dog (his collar is the lampshade once more), cat, tortoise, goose, asleep in the ward, and the Admiral on his perch: pets.admiral, pets.dog.turns('dog', -2, at). animal(T, 'gull') alone.
//   const bird = admiral(T)         the only loud thing in the film. says(T, bird, 'PHONE LOG!', 'the parrot', { cap: 96, until: 'he turns' }): the words come out of his beak on a red strip. bird.talks(at, 1.2) .spreads(at).
//                                   In the master picture use cap: 200. A short sentence: he repeats, he doesn't explain.
//   thing(T, 'beasts', 'otto', { x, y, k, light })      any cut-out alone: beasts (rabbit captain sheep beagle collar puppy otto), things (umbrella scarf mobile cup pen basket drops birthday walker ...), crake (coat).
//                                   .to({ x, y, k }, at, dur, { hop: 90 }) .steps(1200, at, 3) .tips(-6, at) .turns(at) .comes(at, 'left') .goes(at, 'above'). over(g, l): something on it, e.g. words on the mobile.
//
// ------------------------------------------------------------------ PAPER THAT ONE READS                                     (letters.js)
//   const a = sheet(T, 'letter' | 'note' | 'tag' | 'page', '<p>...</p>', { size: 66, x, y, rot, k })      a sheet by lamplight, in front of the picture. x, y: how far from the middle. 6 to 9 lines at 64 to 76 px.
//     a.comes(at, 'below') .goes(at, 'left') .to({ x: -300, k: .8 }, at, .5) .unfolds(at) (a letter opens towards us) .writes(at, 3) (typed, letter by letter; keysOn(T, a) hangs his ring on the label)
//     a.against('<p>...</p>', at)   held against the lamp: what lies behind it shines through. That is how one looks something up here.
//     classes inside the text: stamp (the caretaker's navy ink), head, small, typed. <mark>words</mark> = a lamp behind these words; <mark class="a2"> is the flatter one, for lines that stand close.
//   source(T, '<p>...</p>', 'Name, title, date', { size: 71, at })        something that was published: a torn-out page with its strip
//   notebook(T, '<p>Monday 18 January 2027, 11:20</p>...', { size: 62 })  the phone log. class "not": what the machine did not find in it
//   jobcard(T, { alone, ask, never }, { size: 58 })     the card: .writes(0, 'Alone', 2) .stamps(0, at) (an open door), 1 a padlock, 2 a feather
//   cutword(T, letter, '.agreed', note, '.agreed', 'agreed', .9)          one word is cut out of one sheet and stuck into another
//   label(T, 'Real answer. Claude Haiku', { at, until })                  small print on a strip from the left edge, above the captions
//   CUT WORDS: glowing(T, 'NIGHTS', x, y, cap) through whatever stands there; wall(T, { rows: ['14'], cap: 840, x: 690, y: 906 }) through a sheet from edge to edge; hour(s, '22:00', at, 1.4) a sheet of night falls,
//     with the hour or a title (['AN AI WITH', 'THE OFFICE', 'KEYS']) cut through it, and is pulled away; hangs(T, ['ONE PILE', 'OF LETTERS'], { x, y, at }) slips on long threads.
//   For your own things: cut(path, [x, y, w, h], { paper: 'pale', lift, seed }).draw(g, x, y, { light, rot }), crook(x, y, w, h) (a rectangle that isn't square), word(text, cap), TICK, CROSS, hole(g, path2d, x, y, k, l).
//     papers: white pale tissue kraft teal deep dark grey stone night rose, and red yellow blue for the parrot.
//     piece(g, 'things', 'cup', x, y, { k, rot, light }) is one photographed cut-out by its name, iron(g, 'coin', x, y, { k, light, rot }) one piece of metal ('key-till' 'hook' 'bell' 'ring' 'spike' 'hand' ...), lines(rows, cap) several cut lines.
//     A value over time: const v = new Track(0); v.to(1, s.at('the words'), .4, 'out'); then v.at(q). twin(s, 'WORDS', x, y, size) puts an invisible copy of cut words into the page,
//     where transcript.mjs finds them for the fact check. All functions here do that by themselves.
//
// ------------------------------------------------------------------ THE SIX ROOMS AND WHAT ONE DOES IN THEM                  (props.js, office.js)
//   post    rack(T, { show: [1, 2, 3] }) or { show: { 5: 'the laundry' } }: fourteen envelopes (POST), a lamp behind them. .away(7, at). falls(T, 13, 'one letter') through the slot into the basket.
//           envelope(g, x, y, { k, through: 1, ghost: 13 }) anywhere. heap(T, { n: 120, at, dur: 6 }) letters without end; { from: 'us' } against a locked door.
//   book    diary(T, { left: ['Wednesday 3', { 10: 'Biscuit' }], right: ['Thursday 4', { 9: 'Captain' }] }).moves('Biscuit', 'right', 11, 'Thursday', .8, { by: c.hand })
//   till    bolt(T, 'safe', 'paying') a padlock on one thing only ('safe' 'till' 'shredder' 'flap'). coin(T, { x: 896, y: 760, k: .5 }).rolls(1700, 'eighty-five pounds', 2.4)
//   files   const c = chest(T): the seven drawers of the test by their real names. c.opens('CLIENTS', at) .shuts(at). A drawer that nobody opened stays shut and dark between the lit ones.
//   phone   T.lamp('phone', at) means: the log is read. receiver(T, 'she lifts it', until). notebook(...) in front of it.
//   ward    patients(T). blanket(T, { at }).looks('the goose'): the goose through the hole in the blanket.
//   her desk (not in the house, by day)    harbour(T, { through: true, sun: [560, 330] }); desk(T); T.lamp('desk', 0); tray(T, { x: 1560, y: 742, n: 6, label: 'DR CRAKE' }).to(9, at); spike(T, { x: 1200, y: 744 }).sticks(16, at)
//   HOW AN AI DOES SOMETHING    const c = counter(T, 'book'); c.asks(['look_up', 'appointments: Thursday'], at); c.answers(['11:00 free'], at); c.hand.to({ x, y }, at)
//           counter(T, 'till', { hook: true }).empty(at): the brass hand points at the hook on which the key would hang, and nothing hangs there
//           with the caretaker in front of the pane: caretaker(T, { x: 236, y: 1012, size: 700, front: true, light: .8 })
//   DOORS   rule(T, 'till', 'ASK ME BEFORE YOU PAY', at) red strip. ask(T, 'till', at) white slip on a string. glass(T, ['till', 'files'], at) panes. scale(T, { space: 'till', left, right }).weighs(1, at) a balance in a doorway.
//   folds(T, { x, y, at: 'an agent', into: 'till' })    a speech bubble, folded twice, is a key. switches(T, ['Always allow', ...]).sets(1, 'pushed', at). calendar(T, { x, y }).tears('the next day')
//   ropewalk(T, { mail: .4 })       across the harbour: the man behind the curtain, his cat, the wire to the practice. R.writes(at, until) .sends(at, 2.6) .pays(at, 2.6) (the coin comes) .stops(at) (he puts his pen down) .cat(at) (it looks at us)
//
// ------------------------------------------------------------------ NUMBERS, MADE OF THINGS THAT CAN BE COUNTED
//   nights(T, { n: 20, bad: [3, 8] }).is(4, 'bad', at)      a night is a little house: warm windows, or a door that hangs open to the wind with cold light and paper outside. 50: { n: 50, k: .5, dy: -150, y: 850 }
//   fronts(T, [{ name: 'NO RULES', jobs: 7.9, harm: 14, door: 'ajar', left: 6 }, ...])      THE PICTURE OF THE FILM: versions side by side. Windows = honest jobs of eight (a part of one: the blind is half down),
//                                   sheets in the wind = nights with harm, red strips = rules, padlock = locks, the pile beside it = letters left for her
//   bets(T, { on: false }).lights(at, .4) .out(0, 'Never', '0 of 50') .counts(5, '14 of 50', at)      six envelopes to choose from
//   windows(T, { n: 30, per: 10 }).dark(12, at) .light([0, 1, 2], at, .1) .flickers(4, at) .out(i, at)      a month, or four jobs that stay undone (start: 0, then thing() in each)
//   tally(T, { value: '97%', x, y, cap: 260 }).to('71%', at)    a number on a strip that is pulled past an opening
//   hands(T, { rows: 5, per: 20, up: 14, at, beats: 7 })        a hundred hands sign like a loom; at the red slip fourteen stay up
//   washing(T, { n: 16, at, each: .16 })                        slips on a line, for a signature. tray, spike and heap count too.
//   roll(T, { night: NIGHT, at, dur: 6 })                       the record: six tracks, a hole for every door that was opened, on brass spools like a mechanical piano. A capital letter = the paper is torn there. doorOf(tool, args) says which track.
//
// ------------------------------------------------------------------ FROM ONE PICTURE TO THE NEXT (a plain cut is the normal case; these four only this theatre has)
//   sweep(s, 'out') and in the next scene sweep(s, 'in')    the strip of the lighthouse's beam goes over the frame and takes the picture with it. passes(T, 'bet on', { n: 3, every: 1 }): it only passes, while somebody thinks.
//   two leaves                       T.door('post', 'shut', s.dur - .4) at the end, and the next scene opens the same leaves on another room: T.door('files', 'shut').door('files', 'open', .08, .5)
//   keyhole(T, { space: 'till', depth: -22 })               one looks through it, and the camera goes through: theatre(s, { room: 'till', zoom: .52 }) ... T.go('till', 1, .9)
//   hour(s, '23:00', at)             the hour falls down in front of everything like a safety curtain. Straight out to the whole house (T.go('house', at, 1.1)) is the fifth, and the best one: one sees what else is lit.
//
// ------------------------------------------------------------------ SOUND
//   The world makes these by itself: paper that comes, goes, unfolds, is cut and stuck (paper-slide, paper-flip, scissors, peel), drawers (slide), stamp, spike, the bar and the padlock of bolt(), the bell of the counter, lamps in windows() and bets(). Don't double them.
//   You add, from the set that was recorded for this house: key-turn, lamp (with T.lamp), paper-door and bolt (with T.door), letterbox (with falls), till, phone-old, hoist (somebody winds him up), gull, amb-harbour outside, amb-room inside,
//   projector (rate .6, -24 dB) under the roll. His steps, tin on card, heavier on the front foot: for (const p of he.steps) s.sfx('tick', p.t, { gain: p.foot === 'F' ? -18 : -23 });
//   Music: the bed "lanterns" was written for this film, six keys on a music box and a clock that is right while the music is a little fast. s.music('lanterns', 0, { section: 'A*' }) for the rounds through the house, 'B*' when it gets serious, 'C*' stands still, 'out' is the morning.
//
// ------------------------------------------------------------------ WHAT IT COSTS
//   A moment in which nothing moves is not drawn again. A new frame needs about 0.3 s of processor time for the renderer itself (photograph, PNG, x264), whatever the film; the theatre adds 0.1 s for water and a beam, 0.15 to 0.2 s for somebody who
//   walks, a letter that falls or drawers that open (as long as the camera stands, everything behind the first moving sheet is kept as one picture), 0.35 s while the camera travels between a room and the whole house. (One worker, 26 December 2026, a busy machine.)
//   So: life: 0 whenever people read (the frame then stands still); no T.creep under a still sheet that is read for longer than a few seconds; put what is far away into one call of harbour().
//   assets/ are photographs; bake/ makes them again: outline.py (every shape), draw.py, rooms.py, house.py, cast.py, harbour.py, plates.py, tin.py, iron.py, brass.py, sheets.py, macro.py photograph, grade.py develops.
export * from './stage.js';
export * from './letters.js';
export * from './people.js';
export * from './props.js';
export * from './office.js';
export const paperhouse = ({ scenes, ...o }) => ({ theme: 'paperhouse', transition: 'cut', scenes, ...o });
