// THE WORLD OF "YOUR WEEK": A QUILT MADE OF WORKING CLOTHES
//
// A job isn't one thing. It is a blanket, sewn from pieces, and every piece was cut from what somebody wore at work: shirt stripes, pinstripe, tweed, denim, a glass cloth, a boiler suit,
// corduroy, ticking, a tie, a strip that has to be seen, and the dark blue uniform of a lift operator with two brass buttons. Everything on the screen is cloth, thread, felt, paper that is
// pinned to cloth, and the metal of the tools. The camera's great move is in and out: from one stitch that fills the frame to the whole blanket, and on to 271 patches.
//
// What it looks like, before you read on:   build/bench/sheet-bench.jpg   18 frames          (bench.js)
//                                           build/bench/acts.jpg          20 wishes of the script, moving, a picture every half second   (bench-more.js: copy from there)
//                                           build/bench/move.jpg          18 seconds, a picture every quarter of a second                (bench-move.js)
//
// ===================================================================================================================== HOW IT IS MADE
// Nothing here is a photograph and nothing is drawn flat. Every thing is a relief, with a colour and a direction of thread, lit once by ONE lamp: low, from the left, a little from above
// (light.js: AZ, EL). The big things (cloths, patches, people, clothes) were worked out by bake/*.py and lie in assets/. The small ones (labels, tape, sheets, felt, buttons) are lit by the
// same lamp in the browser when a scene is mounted, and kept (once). Shadows are separate, so a thing that is lifted moves away from its shadow. That is why it looks like one table under one lamp.
//
// ===================================================================================================================== THE RULES
//  1. One lamp, low, from the left. Every shadow falls to the right and a little down. Nothing glows: only the lift's button, once, in the last scene.
//  2. No flat colour, ever. The ground is a cloth: the washed table linen, the same linen hung up (behind people), calm cotton (charts), or one patch from so near that its weave fills the
//     frame (overall). Another chapter, another cloth. Four scenes in a row on grey linen are three too many.
//  3. Cloth is work. Paper is what can be handed over. Metal is a tool. Felt is people, and what happens outside. The brass button is what a job is for.
//  4. Cloth may have any colour. THREAD MAY NOT. Four threads mean the four answers of the film (see COLOURS), navy is ours, and red is kept for one thing. Nothing in this film has a red thread
//     before the first patch goes wrong, except the reel that rolls out of the basket.
//  5. Words are always made of something: woven, printed on paper, sewn, cut from cloth, written by hand. No type lies bare on a cloth.
//  6. Nothing fades in, pops up or slides in like a card. Things are laid down, sewn, pinned, unrolled, pulled out by a needle, cut, dropped. They leave by being unpicked, torn off, pulled away.
//  7. The machine is even, quick and never tired. A hand is slow, crooked, and leaves a tail. Whoever sews can be told from the stitches alone: that is the film in one picture.
//  8. Cloth, tools and thread move smoothly. People are felt dolls: they move in steps of a twelfth of a second, and little. Nobody grins. The machine has no face.
//  9. The mistakes stay in: no patch lies straight, a seam pulls the cloth, there is a stain on the boiler suit, a pocket is gone from the denim, one button hangs loose.
// 10. One idea in a frame, to the edges, big. The lowest 150 px stay free for captions (y > 930): a ground may be there, words may not.
// Never: hearts, samplers with sayings, pastel, sepia, gradients, rounded cards, everything in the middle, a hand with five fingers in close-up (use the needle, the ripper, the shears, the thimble).
//
// ===================================================================================================================== COLOURS, AND WHAT THEY MEAN
//   name in the code   thread   stitch           care sign                  meaning, in the words of the film
//   'alone'            blue     running stitch   a machine                  the machine may do it
//   'look'             yellow   cross stitch     a machine with an eye      the machine may do it, and you look (or: write the missing page first)
//   'wrong'            red      chain stitch     a machine, the eye shut    it goes wrong, and nobody notices
//   'hand'             white    blanket stitch   a hand with a needle       by hand
// They differ in stitch and in sign too, so nobody has to tell red from blue. PILES has them: PILES.alone.color, .ink (letters on that ribbon), .stitch, .sign, .name. A task of which only half is
// paper has two: ['alone', 'hand'].
//   navy   (NAVY)  what is ours: what we ask (name tape), what we count (cross stitch), what we mark (chalk), the thread of the needle "use computers"
//   brass          purpose: the lift operator's button, and later the button on the patch on which all the others hang
//   black labels   names of things and tasks.   Undyed white cloth (#d3d5d3 running stitch round a patch): nobody has decided yet.
// The table is slate (#7b868e). Other good grounds: '#26304c' night blue, '#8a7f74' brown, '#a9b6b8' pale blue, '#8d9a90' grey green, '#4b6154' and '#6d8a78' the green of the cupboard, '#6a9cc0' sky.
//
// ===================================================================================================================== LETTERS: WHICH FOR WHAT
//   label('Phone')                  black woven collar label, folded ends, four stitches: names, headings, short facts. 54 px and more
//   tape('Ask me.')                 white name tape with navy letters: what a person types or says, one line for each strip. 80 px and more
//   sheet([...lines])               a dressmaker's pattern sheet: a real answer of the AI, word for word, up to eight lines of 56 px. Also long texts, the official list, a licence
//   number(st, '1,889,800', ...)    cross stitch: the numbers that we counted. In the thread of the pile, if it counts one:  { color: PILES.alone.color }
//   cutout('TWENTY')                letters cut from cloth and sewn on: a title, one or two words, 200 px and more
//   sign('look', { size, text })    one care sign on its ribbon        care(['alone', 'look', 'hand'])   the white care label with signs in a row
//   selvedge('Source: ...')         the printed edge of a cloth, with the printer's colour dots: every source. 28 to 32 px
//   bill, jot, crayon, bookpage     what the till prints, five handwritings, a child's letter, a page of an old book printed on cloth
//
// ===================================================================================================================== THE FIRST SCENE
//   import { stage, quilt, label, tape, sheet, number, person, machine, ... } from './world.js';
//   const scenes = {
//     back(s) {
//       const st = stage(s, { ground: 'linen' });                                             // one canvas, one table, 1920 x 1080 at zoom 1; x and y are always places on the table
//       const q = quilt(st, { piles: { tie: 'look' }, close: ['denim'] });                    // the week, twenty patches; the letters already have their thread
//       q.sew('denim', 'alone', 'blue', { dur: 1.1 });                                        // on the word "blue" the machine sews round Supplies, then the sign folds out of the seam
//       st.dolly({ ...q.at('denim') }, 'closer', 2);                                          // and the camera goes there
//     } };
//   export default { theme: 'quilt', voiceLabel: false, transition: 'cut', transitions: { lift: 'seam' }, scenes };
// Times are seconds from the start of the scene or the words of the script, as everywhere in the studio (s.at). Everything is a function of time: a scene may be opened anywhere.
//
// ===================================================================================================================== THE TABLE (stage.js)
//   const st = stage(s, { ground: 'linen', color: '#7b868e' })       ground: 'linen' (table) | 'drape' (hung up) | 'cotton' (calm, creases of its folding), in any colour; or none, then lay something:
//       st.cloth('drape', { color: '#8d9a90', z: -3 })               a second cloth, a wall
//       overall(st, 'uniform', { at: [36, 36], k: 7.4 })             one patch, so near that it fills the frame. at: which corner of it (0..WIDE, 0..225), k: how near (5 to 10)
//       swatch(1700, 640, { color: '#e6e2d5' })                      a piece of plain cloth with frayed edges, to put a number or a chart on
//   const n = st.put(label('Phone', { size: 64 }), { x: 960, y: 400, rot: -1.5, lift: 4, z: 1, on: 2, off: 5 })
//       lays any piece on the table by its middle (ax, ay: another point of it, 0..1). n.x, n.y, n.rot, n.k (size), n.lift (height above the table: the shadow moves away) may all be tweened:
//       s.tl.from(n, { y: 1300, duration: .5, ease: 'power3.out' }, 2)          on, off: seconds between which it is there. hud: true: it stays on the screen while the camera moves
//   st.draw((c, t) => { drawNeedle(c, 900, 400, 2.6, 200); }, { z: 3, key: t => t.toFixed(3) })     your own drawing. key names what it depends on; without a key it is drawn once
//   st.look({ x, y, zoom })                where the camera stands at the beginning
//   st.dolly({ x, y, zoom }, at, dur)      the way in or out, evenly: for every large move (s.camTo rushes at one end; s.camSet jumps). Two to three seconds; from the stitch to the blanket 2.6 to 3.4
//   strand(c, pts, r, color, { lift })     a loose thread with its shadow      curve(pts) a soft line through points      slack([x, y], [x, y], sag, swing) a thread that hangs between two points
//   pieces that bend: n.bend = { f: u => slope, axis: 'x' }                     ease.io, .out, .in, .back, .sine for st.draw; h2(i, j, seed) and vn(x, y, seed) instead of a random number
//
// ===================================================================================================================== THE MASTER PICTURE (quilt.js)
//   const q = quilt(st, { rows: WEEK, show: 11, piles: PILE, labels: true, tags: true, close: ['denim'], needle: true })
//       TASKS says which cloth is which task: dots Phone, blouse Visitors, tatt Records, boiler Repairs, cords Filing, pyjama Email, shirt Appointments, ticking Calendars, tie Letters, pin Forms,
//       canvas Attachments, trench Searches, post Post, tweed Proofreading, hound Copies, marl Learning, knit Helping, denim Supplies, towel Invitations, uniform Lift operator. Task 4 is the needle.
//       show: a number (the first n in reading order) or names; the rest is white wadding.   labels: false, a list of names, or { dots: 'other words' }.   tags: false: no care signs
//       close: patches that the camera goes near to (their full picture is loaded; the others get soft above zoom 1.5).   dyed: { hound: ['multiply', '#d9b48f'] }: another cloth, for a patch that is new
//   q.lay('dots', at, { from: [600, -200, 30], dur: .8 })       it is laid down from there and flattens
//   q.sew('dots', 'hand', at, { dur })                          round it goes the needle (hand) or the machine's foot (the others); by: 'hand' | 'machine' says it otherwise. Then the care sign
//   q.rip('dots', at)     q.change('dots', 'wrong', at)         the thread is taken out; taken out and replaced
//   q.raise('dots', at, { by: 34, until: 6 })                   a finger's width up, to say its name
//   q.score('dots', '59', at)                                   a strip of tape with its number
//   q.paper('dots', at, { tear: 5 })                            its page is pinned on (at: -1: it hangs there), and torn off: the corner stays under the pin. That is the sign for "a page is missing"
//   q.go('dots', at, [1500, 860, 12], { gone: false })          lifted and laid somewhere else       q.off('dots', at) pulled off the table
//   q.arrange(AFTER, at)                                        the same pieces in another pattern (white to the upper left, blue to the lower right)
//   q.turn(at, { undo: 6 })                                     the whole blanket is turned over: every stitch from behind, every knot, every loose end
//   q.at('dots') -> { x, y, zoom }                              the middle of a patch, and the zoom at which it fills the frame
//   st.look(q.near()); st.dolly({ x: 960, y: 540, zoom: 1 }, .6, 2.6)       from one stitch of the denim patch to the whole blanket (or the other way round). The opening of the film
//                                                               it is made for the sixth stitch of Supplies; near('tweed', 9) works for any other, but the way in between is soft there
//   const all = census(st, { around: q })                       271 small patches, one for each job of the census, and the week is one of them. all.at('all' | 'uniform' | 'week'), all.unpick(at),
//                                                               all.out(at, [x, y, degrees], { k }) lifts the lift operator out. Alone and small: census(st, { x: 60, y: 150, K: .62 }).
//                                                               other: 9 gives a blanket that differs in nine patches: two of them laid over each other for "before and now"
//
// ===================================================================================================================== AMOUNTS, COUNTS, CHARTS (props.js, sew.js)
//   const n = number(st, '142,393', { x: 960, y: 200, cell: 28, center: true }); s.tl.fromTo(n, { p: 0 }, { p: 1, duration: 2, ease: 'none' }, 1)     sewn cross by cross. n.tip(): where the needle is
//   const b = bar(st, { x: 300, y: 300, w: 900, h: 90, color: PILES.alone.color, along: 'x' | 'y' })                    satin stitch; tween b.p from 0 to 1. On a swatch, with a label beside it
//   zips(st, [{ cloth: 'dots', v: .9, label: 'Phone', text: '90%' }, ...], { value: (i, t) => ... })                     shares as zips that are closed up to their value: four to six
//   buttons(st, { n: 20, cols: 10, x, y, dx, dy, R, color: i => ..., state: (i, t) => 'on' | 'off' | 'loose' | 'flag' | 'none', at, step })         a count: every one can be counted. 20 with R 50, 210 with R 23
//   buttonCard(st, ['hand', 'alone', 'needle', ...], { title: 'TWENTY TASKS', cols: 5 })                                 the same, sewn on a card as in the shop
//   seam(st, [[300, 480], [1600, 480]], { pile: 'alone', at, dur: 1.2, k: 3 })                                           a seam anywhere, with the machine's foot; by: 'hand', crooked: 1: a beginner's
//   heap(st, { n: 260, x, y, w, h, at, dur })   snippets that fall       measure(st, { x, y, w, max, step })  a tape measure (tween me.p)       trim(st, sample(...), { x, y }).cut('l', 260, at)  cut smaller
//
// ===================================================================================================================== PAPERS (letters.js, papers.js, props.js)
//   st.put(sheet(['Nothing is missing: ...', ...], { size: 57, w: 1236, title: 'Answer', note: 'cut 1', shape: 'plain' }), { x, y })           shape: 'bodice' or 'sleeve' for a wilder outline
//   note(st, piece, { x, y, ghost: '#4a6857' })                 a page held by one pin. me.pin(at) it arrives, me.drop(at) the pin is pulled and it slides down, me.tear(at) torn off, gone: true long gone.
//                                                               ghost: the darker field that the sun has not bleached, where it used to hang
//   written(st, jot(['Took 4 packs. Luca'], { who: 'luca' }), { x, y, at: 1, cps: 22, pen: true })                       written line by line. who: luca, mei, kofi, ines, me. [['luca', '...'], ['mei', '...']] mixes hands
//   bill({ head: 'The Old Ferry', rows: [['Soup', '5.50']], total: ['Total', '20.00'] })    crayon(['Dear tent people,', ...])    bookpage('SECRETARY', [...], { page: '635' })    paper(...) for a sheet of your own
//   const r = spot(node, 'the words'); ring(st, r, { at: 3 }); strike(st, r, { at }); tick(st, x, y, { at })             marks in navy chalk, on any words. color: PILES.wrong.color only where something is wrong
//   const p = plan(st); p.write(0, 'Answer\nthe phone', 1); p.strike(1, 2); p.sew(0, 'hand', 3); p.cross(6, 5); p.button(0, 6)            the viewer's own sheet with twenty squares
//   unroll(st, piece, { x, y }) (tween me.p)                    pull(st, tape('Ask me.', { size: 170 }), { x, y, at, dur: 2.6 })  a needle pulls the words out of the cloth, first word first
//
// ===================================================================================================================== THINGS
//   drawTool(c, 'ripper' | 'foot' | 'thimble', x, y, angle, { k, lift }), drawShears(c, x, y, angle, open, { k })        call tool(s, name) in the scene first. drawNeedle, drawPin: no loading
//   bunch(st, [{ text: 'The car', cloth: 'tie' }, ...], { mark: 'up', rowsY: [450, 740] })                               WHICH PATCH DO THE OTHERS HANG ON: cloths on threads from one brass button.
//       b.take(0, at) the machine has learned it, b.button(at) the button goes and the others fall whole, b.raise(at, 160) somebody lifts the button and everything comes along, b.drop(i, at, [x, y, deg])
//   sample(st, 'dots', 900, 600, { zoom: 2 })   a piece of any of the twenty cloths        cut(key, w, h, draw, { color, kind, thread })   anything of felt, twill or corduroy, from a path
//   layers(key, w, h, [[color, draw, { thick, thread }], ...])   felt in layers: the quick way to a thing of your own (bell, pocket, envelope, cabin and dog are made like that)
//   cupboard(st, { rows: [[['paper', 3], ['roll', 4]], [['soap', (i, t) => t < 3 ? 2 : 1], ['tea', 2]]] })   three shelves of things that can be counted: paper, roll, bags, soap, pens, envelopes, batteries, tea, labels
//       me.open = [0, 1] opens its doors (tween them: s.tl.to(me.open, { 1: 1 }, 2)), me.door(1) says where a note may hang        drawer(st, { name: 'mine' })   me.open       pockets(st) pigeonholes       clothes(st, 'jacket', { arms: 'R' })
//   hang(st, 'shirt', { x, y }) on the washing line      gate, dial, lever, brassButton(R, 'up'), doors (me.shut), flap (a door buttoned from the inside, me.open), finger (me.push(at), me.leave(at); once in the film, on the lit button), shine (me.on_)
//   parcel (me.wet), rain, castle (me.air), FELT.dog(), .cloud(), .cabin(), .bag()        cushion (me.n pins), reel(color), roll(st, color, { from, to, at })       relief(st, 'lap', lap, { z: 1 }) the blanket over somebody's knees
//
// ===================================================================================================================== PEOPLE, AND THE FIGURE OF THE AI
//   const m = person(st, 'desk', { x: 752, y: 842, k: 1.2, pose: { head: 7, phone: 5 } }); m.turn('head', -8, 2); m.nod(3); m.shake(4); m.hop(5); m.lean(-4, 6)          x, y: the feet
//       'desk'       the woman at the front desk: knitted jacket, dotted bow, bun, a telephone at her ear (parts: head, phone, arm, arm2). She ends at the counter
//       'operator'   the lift operator, 1950: uniform, cap, white gloves, upright (head, arm: on the lever, arm2)
//       'beginner'   first day: red curls, freckles, sleeves too short, odd socks, a stack of files (head, stack, arms)
//       'colleague'  she would have retired long ago, he hasn't: corduroy waistcoat, glasses on the forehead, he points at what counts (head, arm: points to the left, arm2, tie)
//       'visitor'    from behind: trench coat, hat in the hand (head, arm, arm2)          coat: { arms: 'R' } puts the pinstripe jacket on somebody, with one sleeve
//   const M = machine(st, { x: 1180, y: 560, k: 1.35, feed: band(st, ['pyjama', 'trench', 'tie']) }); M.go(1, 4, 7)
//       THE AI IS A SEWING MACHINE: old, black, one gold line, "Artificial & Co.". It is never angry and never proud. It sews whatever lies under the needle, evenly, also the wrong thing, also
//       somebody's tie. We see it from behind, so what it has sewn comes towards us. In a picture from above only its foot is seen (seam, q.sew). It stops with the needle up when it asks something.
//
// ===================================================================================================================== FROM ONE PICTURE TO THE NEXT (moves.js)
//   A cut is the rule. Three or four times in the film, at a turn of the argument:     transitions: { lift: { type: 'seam', x: .4755 }, page: { type: 'corner', from: 'br' }, limits: { type: 'shears', y: .58 } }
//   seam     the ripper runs up a seam, the picture falls open to both sides and the next one lies underneath. x: where, as a part of the width; put it on a real seam (1.7 s)
//   corner   a corner is taken and the picture is turned over like a blanket (1.4 s)
//   shears   a chalk line, the shears cut along it, the lower half falls, the upper one is pulled away (2 s)
//   and the fourth is no transition but the camera: st.dolly from the thread to the blanket.
//
// ===================================================================================================================== SIZES, SPEED, SOUND
//   Words that must be read: 54 px and more, a thing's name 40, sources 28 to 32 (always times k and times zoom). Look at 400 px width. What is written on a piece also stands as text behind the canvas, so
//   the studio's checks can read it; your own st.draw with letters does not: use a piece.
//   A frame in which nothing moves costs nothing (the canvas is painted only when something has changed: so give st.draw a key that stands still when the picture does). Moving frames: see bench-move.js.
//   The first frame of a scene waits for its pictures and for the lamp: half a second to two seconds, once.
//   Weight: cloth lands with 'towel', a pin with 'cork', paper with 'paper-slide' and 'paper-tear', a button with 'click', the shears with 'scissors'; q.lay, q.go, q.turn, q.paper, note and finger bring theirs.
//   The machine is a quick even row of 'tick'; a hand has no rhythm. Five cloths that fall: five times 'towel', with room between them, and no music.
//   Music: 'fiveday' is written for this film (five beats, a treadle, a needle, scissors: studio/audio/worlds.py). Its moment 'snip' cuts the thread: a good place for the word "job".
export * from './light.js'; export * from './letters.js'; export * from './stage.js'; export * from './quilt.js'; export * from './props.js'; export * from './tools.js'; export * from './people.js';
export * from './papers.js'; export * from './felt.js'; export * from './census.js'; export * from './sew.js'; import './moves.js';
