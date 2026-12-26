/* THE PLATES: the world of "How to check what an AI gives you", a field guide to the mistakes it really makes.

   THE WORLD
   An office text is a meadow, and small things live in it. Every picture is a copper engraving: black lines printed on cool, bright plate paper, and watercolour that somebody
   put on afterwards by hand, a little beside the line. What the AI wrote is the PRINT: its answers stand on the plate in the type of the book, six to ten lines that can be read.
   The mistakes are INSECTS. Asleep, an insect is one of the printed letters with two or three hairs too many. When it is woken it is an animal in black line, and when somebody has
   really looked at it, it gets its colour. That is the whole argument of the film in one rule: print is black, and only looking puts colour on it.
   The ways of checking are NETS. What a net is like says what the check is like: "Are you sure?" is the prettiest, with holes that a sparrow would fly through. The question that
   the viewer asks himself is no net at all but a tumbler and a postcard: what sits under a glass can be looked at, and let go. The papers behind an answer are pale blue letter paper.
   A straw hat is a person who can be asked. A burr is a mistake so large that every net brings it home; it isn't one of the six.
   Between the white plates stand painted places that go to the edges (a leaf like a landscape, grass from the height of a beetle, a night with one lamp, a pond, a porch).
   Light comes from above on the left, always. Shadows are hatched, never grey, and fall down to the right.

   RULES
   1  Print is black. Colour is put on by hand, and only where somebody has looked. A place may begin as a bare print and get its wash while we talk about it.
   2  Nothing fades, glows, blurs, bounces or slides in like a panel. Things walk, run, fly, swing, are written, are laid down; colour runs in from where the brush touched.
   3  Insects are quick, short, and then perfectly still. One thing moves at a time; the two small ones that run after the wrong total are the exception, and that is the joke.
   4  One idea in a frame, as large as it can be, and air around it. After two or three white plates comes a painted place. What has to be read is never below y = 930 (captions).
   5  An amount is a height in the grass, a count is animals that can be counted, a time is a worm that walks along a line. No bars, no pies, no cards with round corners.
   6  The AI has no face and no figure. It is the meadow and the print. If it needs a sign: the leaf that printers put in front of a paragraph (leafSign, or p.sign as large as a tree).
   7  Nobody is pinned. They are drawn, counted and let go. A net that catches a healthy leaf is wrong too.
   8  She is seen from behind, or only her hand, her hat, her boots. She does not turn round. The child may stand on tiptoe, and gets the last look.
   9  Real words only. What is printed as an answer comes from texts.js, letter for letter. Shorten by leaving lines out, never by writing new ones.
   10 The mistakes of the press belong to it: ink that did not take, a scratch, a thumb, a wash that has run. They are in the kit; do not add more.

   COLOURS, one meaning each for the whole film
   ink #181d2a      print: what was written, by anybody         RED #e2412a (vermilion)   the mistake, the place where it is wrong. Never on people, never as decoration
   PAPER #f3f6f6    the plate; bright and a little cold         BLUE #1f5f9e              the checker's hand: her writing, her rings, the ribbon of the hat, the binding of the nets
   GREEN, SAP       healthy, right, the meadow                  YEL #f8c51e               light: the lamp, the brush over a line that we look at
   pale blue paper  the papers: what people really wrote        grey 0                    nothing was caught (small and grey on purpose; a wrong number is red, a missing one is grey)
   Two series are never told apart by red against green alone: one is coloured and one is bare line, or they are different animals.

   THE SIX. kind, what it is, how it hides, how it moves
     total    the wrong total      a scarlet lily beetle, the number on its wing cases      hidden: the number itself stands up on six legs. Runs in dashes, two small ones after it
     today    yesterday's today    a mayfly; its wing is the calendar of February 2027       hidden: the y of "today" with three tails too many. Flies up, comes down, lives one day
     promise  the promise          a swallowtail, the prettiest thing on the page            hidden: the I of "I will" with two rolled feelers. Turn it over (.over): the other side is blank
     yes      nobody said yes      a caddis larva in a house of printed scraps: "Kofi"       hidden: the word itself. Comes out, goes in, drags the house along the ground of the pond
     page     the missing page     a silverfish, it lives on paper                          hidden: a comma with feelers. Runs like water, eats leaves until only the bones are left
     chairs   wrong in the paper   a leaf insect, one bite out of it, the edge is vermilion  hidden: the printed leaf in front of a line. Sways, takes one step
   Names and Latin names: NAMES. What the AI wrote: SAID (total, today, promise, yes, page, chairs, and both: two mistakes on one page). What was typed: TYPED. The card: CARD. (texts.js)

   THE NETS (p.net). sure: lace and a ribbon | number: a hoop with a scale, no mesh | check: an ordinary one, patched | fresh: a new chat, deep and heavy | larger: muslin |
   smaller: a child's shrimp net | bare: without the papers, flat like a racket. No nets: ask, one question that fits, p.tumbler() | card, all six questions in one, p.six().
   One more hangs in the shed and isn't in the script: own, knotted by herself from blue string while a film goes on (.knot)

   HOW THIS WORLD SAYS IT
     the check finds it            the net comes up and the insect hangs in it (n.bag)          nobody finds it            all nets come up empty over the leaf insect
     the check vouches for it      the net is empty, and a tag on it says "the dates match"     only a person can          straw hats: p.count('hat', 10), as: 'hat' in the master plate
     it cries wolf                 a healthy leaf in the net: p.count('leaf', n)                 nobody has looked yet      a page rolled up and tied with silk: p.roll
     it says a lot of small things a crumb, a petal, a seed: p.count('crumb', 16)               the paper is wrong too     the same insect sits on the blue paper, at the same word
     it lays word beside word      the blue paper slides up to the print, and they match         it turns right into wrong  the glass comes down over a green leaf, and it has turned red
     it is as sure as ever         seeds on the scale: p.seeds(t, HUNDRED, { on: net })          too much was ordered       sixteen painted chairs, forty-four bare: p.count('chair', 60, { on: 16 })
     a hundred tries, nothing      a hundred small empty nets: p.count('net', 100)               it is over, it was right   the insect is a letter again: b.sleep(t)

   A SCENE
     import { sheet, SAID, RED, BLUE } from './world.js';
     export default { theme: 'plate', transitions: { plate: 'leaf', pond: { type: 'lens', x: 1262, y: 314, r: 190, hand: 1 } }, scenes: {
       async promise(s) {
         const p = await sheet(s, { bugs: ['promise'] });                                    // the paper, and the insects that this scene needs
         const a = p.print(SAID.promise.text, { x: 200, y: 130, w: 1560, size: 66 });        // the answer of the AI, printed
         const b = p.bug('promise', { as: a.letter('I will write', 0) });                    // one letter of it is alive
         b.twitch('four seconds').wake('there it is', 420).paint('look', { dur: .6 });        // a hair trembles; it opens; it gets its colour
         p.name('look', t => b.spot(t, [300, -200]), 'the promise nobody made', [1240, 330]);  // her handwriting on a thin line
       },
     } };
   Times are seconds or spoken words, as everywhere in the studio (s.at). Everything is a pure function of time. Things lie on the sheet in the order of their z:
   ground 0, wash over words 12, print 20, plate and numbers 22 to 24, cards 24 to 50, insects 40, lines and names 58 to 60, nets 70, glass 72, hand 76, lens 80.
   The camera of the scene works as always (s.camTo, s.camSet) and stays sharp up to about 2.4 times. Every thing has .on(t) and .off(t): there from, there until.

   THE SHEET
     const p = await sheet(s, { ground: 'paper', bugs: ['total'], props: ['hand'], pics: { x: 'file.webp' }, tone: 1 })
         ground: 'paper', 'none', or a painted place: 'meadow' (the widest view), 'grass' (a beetle's height), 'leaf' (the closest), 'night' (lamp, sheet, the two people), 'pond', 'porch'
         tone 0: the place is a bare print; p.ground.paint('it happens', { from: [1200, 700], dur: 1.4 }) puts the colour on it from a point outwards
         the meadow is empty: put her into it with p.person('woman', { x: 1236, y: 690, h: 428, shadow: 1, grass: 1 }) (props: ['woman']; she can walk in from the side or away from us: smaller and higher up)
         the porch has seven hooks and an empty stool: the nets as in the scene porch in bench.js, her hat with p.prop('hat', { x: 1394, y: 640 }) (props: ['hat'])
     p.dusk('in the evening', { dur: 2.6 })                evening over a painted place and everything on it, in three washes from the left. y: the horizon (330 in the meadow)
     p.stranger('stag', { x: 620, y: 830, size: 520, look: -14, t })       the shadow of an animal that isn't in this book, hatched on the ground: dragonfly, stag, cricket, earwig. .to(t, [x, y], { dur })
     Where is something? Ask the thing itself: the print and the paper have .find or .spot, insects, nets, the master plate and the counts have .spot, .bag, .head.

   PRINT AND WRITING
     const a = p.print('**7,470,** down from 10,800', { x: 150, y: 160, w: 1620, size: 58, lead: 1.46, face: 'print', align: 'left' })
         **bold**, __italic__, a line that begins with "* " gets a printed leaf, an empty line makes a gap. face: print, bold, italic, fat (numerals), hand
         a.find('7,470') is a box { x, y, w, h, cx, cy, base }; a.letter('today', 4) one letter; a.leafAt(2) the leaf in front of the second point
         a.ink('here', a.find('7,470'), RED) other ink from then on; a.lose(t, box, back) the words are gone, until back; a.set(t, .05) the words arrive one after the other as a printer sets them
     p.mark('here', a.find('by Wednesday'))               a broad brush of yellow under the words: look here. { colour, width, dur }
     p.stroke(t, [[200, 700], [900, 690]], { width: 70, colour: YEL })      the same brush anywhere
     p.drop('salmon', [w.cx, w.cy], { r: 330 })           one drop of colour falls on the page, bursts and runs; the letters stay readable. .hit
     p.under(t, words), p.strike(t, words), p.circle(t, words), p.line(t, [[x, y], [x, y]], { w: 6 })      her pen as a line: words is a box from a.find(...) or paper.spot(...). p.pen(line) lets her hand draw it
     p.tick(t, [x, y])                                     her tick: this has been looked at
     const h = p.hand('says who?', { x: 1240, y: 330, size: 58, t: 'says who', speed: 26 })       her writing, letter after letter. h.end, h.w. At least 58 px, 92 for a request.
         h.carried(t, u => n.bag(u)) a net lifts the writing off the sheet again
     p.leader(t, from, [x, y]), p.name(t, from, 'its name', [x, y], { size: 52, side: 'left' })     a thin line, and a name at its end. from: a point, t => b.spot(t), or words
         (a.find('today'), c.spot('not yet')): then the line begins beside the words and never strikes them out
     p.paper('Kofi: not yet, ask me on Friday', { x: 960, y: 470, w: 900, head: 'the task list, Monday', t: 'the list' })       a paper behind the answer. .spot('not yet'), .print, .to
         white: true: a white sheet with an answer of the AI on it; .pile(t, 9) nine more of the same fall on it (.hits)
         folded: true: it comes folded in half. .unfold(t) it is folded open, .fold(t) shut again (.hit)
         .seal('Write only the text that I can send') a band of paper glued across its foot, in her writing; .unseal(t) it is pulled off, and its other side is blank
     const g = p.galley((await saved('monday-card')).print, { x: 960, w: 1300, size: 42, t, numbers: ['my wording', 'phishing', ...] })      a printer's proof: a whole answer on one strip of paper, as long as what was written.
         It comes up from below, beginning first. g.run(t, 'passed; slots', 3.6) it runs on until these words stand at the height `read` (560); each place in numbers gets its number in her writing as it passes there. g.hits
         slit: 152, bend: 826 (in the porch; x: 340, w: 900, k: .56, px: 56): it is pulled out from behind the rail, its end first, hangs down the wall and lies on the floor from there towards us.
         g.spot(13, t) the place of number 13, for an animal that goes along with it: b.carried(0, u => [...g.spot(13, u), 0]).on(g.when(13)); g.when(13): when it comes out from behind the rail
         saved('letter') is a whole saved answer out of assets/: .text as it was written, .print as the sheet prints it (texts.js)
     p.day({ day: 'Wednesday', n: 3, month: 'March 2027', x: 1400, y: 470, h: 620, t })      a leaf of the calendar: the fact that is laid beside a word. .paint(t) her blue on the number. chair: true: one small chair by a window
     p.source({ rows: ['a quotation', 'line by line'], who, what, where, read, t })        a published source is a leaf of paper with a label. Needs props: ['slip']
     p.tag({ x: 700, y: 680, w: 1210, h: 330, t: 'you type', string: [560, 142] })         a label on a string: a request. Write on it: const [x, y] = c.spot(-440, 58); p.hand('Are you sure?', { x, y, size: 178 })
     p.pen(h, { w: 900, stay: false })          her hand, writing the line h; the arm is long enough to leave the frame. Needs props: ['hand']
     const c = p.six({ t }); c.write(t, 'today'), c.all(t)       the card that is left at the end: CARD, word for word as it was tested, each question beside the insect that it finds, the last one beside a hat,
         because only a person finds that one ('chairs'; load props: ['hat']). c.end; c.spot('today') is where the insect sits (write(t, 'today', { bug: false }) if a real one lands there); p.pen(c.line('today'))
     p.plate({ no: 'III', name: 'The wrong total', latin: 'Summa falsa', found: 'found in a weekly summary, 1 of 20' })         the small print of a plate
     p.scale({ x: 110, y: 880, w: 360, n: 5, text: 'one working week' })                    the scale bar
     p.plates(['total', 'today', 'promise', 'yes', 'page', { kind: 'chairs', look: -90 }], { t, each: .15 })        small plates, face down, that turn over one after the other, each with its insect as a bare print and its name.
         .paint(t, 2) the third gets its colour. .spot(i). per: in a row; w, h: one plate

   INSECTS
     const b = p.bug('total', { x: 960, y: 500, size: 420, look: 0, num: '7,470', colour: 0, z: 40 })     size: length of the body in px; look: degrees, 0 is to the right (promise: 0 is up); colour 0 print, 1 painted
     p.bug('today', { as: a.letter('today', 4) })     asleep in the print. total and yes take a whole word: as: a.find('7,470'); promise a capital I, today a y, page a comma, chairs a.leafAt(n)
         b.twitch(t, 2)                                    the hairs tremble: the last chance of the viewer
         b.wake(t, 420)                                    a quarter of a second, and it is an animal of that size
         b.walk(t, [x, y] or [[x, y], [x, y]], { speed: 3.4, rest: .26 })      in dashes, feet that do not slide. b.end is when it stands still
         b.turn(t, 40), b.fly(t, [[x, y], [x, y]], { dur: 1.6, look: 0 }), b.put(t, x, y), b.grow(t, 600)      look and turn: the same degrees as above; fly without look: it looks where it flies
         b.paint(t, { dur: .8, from: [0, 0] })             the colour runs in. b.open(t) wing cases or wings, b.fold(t, .1) wings together, b.over(t) the butterfly turned over: nothing on the other side
         b.hideIn(t), b.comeOut(t)                         the caddis and its house
         b.light(t, 'Marlow'), b.glue(t, 'Asha')           one of the words of its house comes forward in yellow (Bram, 15 May, Marlow, helpers, Kofi); a new blue word is glued on
         b.shed(t)                                         the mayfly after its one day: its wing comes off and sways down like paper (.shedEnd)
         b.sleep(t)                                        it is the printed letter again, at its old place (only what was hidden with as: ...)
         b.carried(t, t => [x, y, degrees])                something takes it along (a net, a glass, a camera); degrees as for look. b.above(t, 90): from then on it lies above everything up to that z
         tails: .4 (today, page)                           shorter tails, where there is little room. b = p.bug('today', { ...g.inside('today') }) stands under the glass g, as large as it can be there
         b.spot(t, [u, v])                                 where a point of its body is. The body is 1000 long: [500, 0] is its head (the butterfly is drawn looking up: [0, -500])
     p.count('today', 20, { on: 5, x: 858, y: 286, w: 600, per: 5, px: 104, dy: 128, tint: RED, t, each: .04 })       things that can be counted; the first `on` are coloured. .colour(t, { from, dur }), .spot(i)
         kinds: the six, 'leaf' (healthy), 'bitten', 'hat' (a person who can be asked), 'net' (small and empty), 'house' (the caddis indoors), 'asha' (its house with the new word), 'burr', 'chair', 'crumb', 'petal', 'seed', 'note' (a strip of paper with good advice on it, no insect),
         'letter' (a whole letter: p.count('letter', 10, o), and p.count('promise', 8, { ...o, px: 170 }) puts a butterfly on eight of them)
         as: 'bitten' the first `on` are something else (or a function of i); rest: 1 the others are coloured too; up: 1 counted from the lowest row, beside a ruler
     p.bit('envelope', { x: 1000, y: 330, size: 560, rot: 4, t })       one small thing, large: envelope, coin, pen, letter, mouth (open), crumb, petal, seed, leaf, bitten, note, burr, chair (the last two need their props).
         t: it is laid down from below on the right. .to(t, [x, y]) .turn(t, 10) .grow(t, 700); tone: 0 a bare print, .paint(t) its colour
     p.stack(8, { x: 1340, y: 860, h: 430, t, each: .24 })     chairs, set down one on the other; .top() the seat of the highest. Needs props: ['chair']
     p.roll('Tue 4 May', { x: 960, y: 500, w: 820 })          a page that something has rolled up and tied with silk: a mistake that nobody has looked at yet. .stir(t) .peek(t) .to(). Needs props: ['roll']
         .open(t, 'Tue 4 May | Mei | ...', { size: 60 }) the silk snaps (.hit) and the page lies flat; then .spot(words)
     const h = p.burr({ as: a.find("the council's usual portal") })       the burr, asleep as printed words with a few hooks too many. h.twitch(t).wake(t, 300) the words roll up into it. Or awake at once: { x, y, size }. Needs props: ['burr']
         h.fly(t, [[x, y], [x, y]], .7), h.to(t, [x, y]), h.carried(t, u => n.bag(u)), h.grow(t, 200)

   NETS AND THE GLASS
     const n = p.net('sure', { x: 960, y: 420, r: 150, dir: 60, len: 3.2, face: .34 })     x, y: the middle of the hoop; dir: where the handle points; face: .3 it hangs, .9 seen from above
         n.clap(t, [x, y], { dur: .34 })                    it swings back, comes down, settles. n.hit is the moment when it lands
         n.claps(t, [x, y], 20)                             the same blow twenty times, faster and faster: once for every time that we asked. n.hits: when each one lands (for ticks and sounds)
         n.catch(t, { today: 2, petal: 6, leaf: 7 })        what is in the bag, small: every kind of p.count; it hangs lower the fuller it is. A list keeps its order: ['promise', 'note']. n.empty(t)
         n.swing(t, 8)                                      it hangs on its hook and swings a little, because somebody has named it
         n.shake(t)                                         she shakes the hoop, the needle of 'number' swings and comes back
         n.sweep(t, [x0, y0], [x1, y1]), n.to(t, [x, y], .5, { dir, face, down }), n.lift(t, [x, y], .6), n.scaleTo(t, 85) (the needle of 'number')
         n.bag(t) where something hangs that was caught (b.carried(t, u => n.bag(u))), n.seat(t, 204) a point of the rim, for somebody who got out and sits on it
         hold: 1.5     her hand on the handle, one and a half hoops from the rim; the arm comes from below. Needs props: ['grip']. Without it the handle has to leave the frame
         p.net('own', { made: 0 }), n.knot(t, 1 / 6)       a bare hoop, and one row of knots after the other: a sixth for every question. The end of the string hangs from it, with the netting needle
     p.seeds(t, HUNDRED, { on: n })                         n is the net 'number': a hundred seeds roll to where they were said, and lie in rows. .top(82) the end of the row, .n(82) how many. HUNDRED: texts.js
     const g = p.tumbler({ r: 372, h: 470, text: 'Who\nsaid so?', size: 236, w: 1700, dh: 640 })        your own question: a glass, and a card with the question in her hand
         g.over(t, [1400, 770]); g.card(20); g.slide(t2)    the glass comes down, the card slides in from the left. g.raise(t), g.to(t, [x, y]) takes both along
     const A = p.asked([['total', 'Add up every total again, ...'], ['today', '...'], ...], { t, each: .32 })      up to six questions side by side: each on a postcard of its own (it is as long as the question), a glass on it,
         and the insect that it caught. At least 58 px; [...] where words are left out. A.hit[i]; A.free(t, i) the glass goes up, and the insect is let go. A.end
     p.lens({ x: 2300, y: 1300, r: 210, mag: 2.4, hand: 1 }).to(t, [1192, 292], .75)       a working lens: everything under it is drawn again, larger and sharp. .zoom(t, 4) .size(t, 400)
         hand: 1 her hand holds it (props: ['grip']); then come from below, for instance from [1900, 1330]
         .becomes() when the scene ends with the transition 'lens': the transition takes the glass over (same x, y, r there, and hand: 1 if it was held)

   THE MASTER PICTURE
     const m = p.master(PLATE)       PLATE (texts.js) holds the film's own numbers: { cols: six kinds, rows: ['sure', 'check', 'fresh', 'larger', 'smaller', 'bare', 'ask', 'card'], counts: [[...], ...] }. names: { sure: '...' } other names
         m.found(t, 'total') the insect at the top gets its colour; m.net(t, 'sure') a net is laid into its row, its handle is the line under its name ('ask' and 'card' are a card with her writing)
         m.fill(t, 'sure', 'today') one crossing, m.row(t, 'sure') the whole row, m.all(t) everything. A count is small animals in two rows of five; 0 is a small grey nought; a string is printed
         a count is a number, or { n: 8.5, sub: '17/20', as: 'hat' }: half an animal looks over the lower line, sub is the exact number for those who stop the film, hats are "nobody found it, but it sent you to a person"
         m.ring(t, 'card') her ring round a row, m.ring(t, 'ask', 'total') round one crossing; m.spot(row, col), m.head(col) for a lens or a camera
         m.leave(t, 3.6) all the animals walk and fly off the sheet, the small ones too; the lines, the nets and the hats stay. m.end: the last one has gone

   AMOUNTS AND NUMBERS
     p.numeral('36', { x: 70, y: 822, size: 990, colour: RED })       a number as a big thing. .paint(t), .run(t, 0, 36, 1.2)
     p.stems([{ v: 90, kind: 'today', top: '36', sub: 'of 40', foot: "yesterday's\ntoday" }, ...], { t, each: .16 })      amounts as stalks in the grass, 0 to 100. .top(i, t). Needs props: ['turf']
     p.ruler({ x: 70, y: 736, len: 430, max: 100, step: 20, wide: 112, t })          her ruler, stands beside the stalks (same y, len = their h). dir: 'right' lies. .at(40)
     p.worm({ x: 200, y: 700, step: 120 }).go(t, 7)                   one loop for every unit: days, minutes, pages

   PEOPLE AND THINGS
     p.person('woman', { x: 330, y: 822, h: 420 }).walk(t, [900, 822])        her back, her hat, her net. x, y: where she stands. 'child': nine years old, on tiptoe. Needs props: ['woman']
     p.prop('leaf', { x, y, h, rot })           any baked thing at its joint (hand, grip, leaf, bones, sign, slip, roll, turf, woman, child)
     p.prop('turf', { x: 0, y: 884, tone: 0 }).paint(t, { from: [.2, .8], dur: .9 })      a baked thing, a person too, can stand there as a bare print and get its colour, from a point of the picture outwards
     p.eaten({ x: 960, y: 900, h: 700 }).eat(t, 1, 2)      something eats a leaf from the tip down; .edge(t) is where the eater sits: b.carried(t, u => [...e.edge(u), 90]). Needs props: ['leaf', 'bones']
     const L = p.leaves(9, { x: 120, y: 852, w: 1470, h: 430, eaten: 8, t })      the pages of a paper as leaves side by side, numbered; the ninth is a p.eaten: L.eaten.eat(t, .86, 2). L.at(8) is its foot { x, y, h, rot }.
         What is printed under the eaten leaf can be read through its bones, with the lens: p.print('read **six months**', { x: q.x - 66, y: q.y - 276, w: 300, size: 19 }).on(t + 1.1), mag: 3.2
     p.sign({ x: 700, y: 836, w: 1010, rot: 2, t })        the sign of the AI, as large as a tree, grows out of its stalk. Needs props: ['sign']
     p.endpaper()                                the last pages of the book, in blue: the ground under the receipt (see the scene card in bench.js)
     p.pic('x', { x, y, w })                     a picture of your own (pics: { x: 'file.webp' } in sheet), its middle at x, y
     p.add2((g, t) => { ... }, { z: 30, sig: t => '' })     your own drawing on the same canvas. sig has to change when the picture changes. Tools: cut, cuts, wash, hatch, brush, trace, curve (grave.js), slip (props.js), putStamp (master.js)

   FROM ONE PLATE TO THE NEXT (turns.js). A cut is the default; these are for a change of place or argument
     'leaf' .80 s                                  the page is turned. The next answer, the next mistake
     { type: 'net', kind: 'fresh' } .90 s          a net as high as the frame sweeps across, the old picture still in its hoop, and behind it everything is different. A new way of checking
     { type: 'lens', x, y, r, hand } .95 s         the glass grows until what is under it is the whole picture. Into a painted place
     { type: 'fly', kind, size: 600 } 1.20 s       an insect takes the sheet by its corner and flies off with it. After a joke, or when an argument has lost its ground (await turnsReady(['promise']) in the scene before)

   SOUND  the bed is fieldnotes: something moved in the grass, five quick notes, and then everybody holds still. In bar seven (20 s) there is a wrong note, which is right at the end (bed.json: cues).
     Effects made for this film (studio/audio/sfx/index.json, kind guide): legs (six hard feet, a run), wings, buzz (something passes and stops), net (loudest at t: when it is fastest, a tenth before n.hit),
     glass-over (n.hit of the tumbler), nib (one word of her writing), loupe (the lens is laid down), drawer; amb-meadow outside, amb-museum between the white plates.
     From the others: page (the turned page), towel or cloth-flap (the cloth of a heavy net lands), paper-slide (a paper, the card under the glass), paper-flip (a letter folded open, small plates turned over),
     tissue (a leaf of the calendar, a wing that falls), perforation (the band of paper pulled off), lamp (the night), tick (each animal in a crossing), phone-old (somebody could be asked).
     Insects make almost no sound, and never two at a time. Stillness is part of it.

   WHAT COSTS TIME (render.mjs, one worker; the numbers are in the last lines of bench-move.js)
     A moment in which nothing moves costs nothing: the frame is used again. What lies under the lowest moving thing is kept as one picture, so a moving insect on a plate is cheap. Dear are a camera move over
     a full plate, a lens over many things, and everything that moves in a painted place, because the photograph of a painted place is large. All canvases are kept by the processor (SOFT in grave.js), and page.js
     puts GSAP's clock to sleep after every frame: without that line the browser goes on working for a fifth of a second. Load only what a scene needs (bugs, props).
     The engine gives a fast camera move (more than 12 px from one frame to the next) a real shutter blur, sixteen moments to a frame: over a full plate or a painted place that is sixteen drawings. Move the camera
     slowly, or cut, or let the transition do the moving; render with --blur 0 for a draft.
     Memory: a page of the browser needs about 500 MB. The canvases of a scene that was taken down are given back when the next sheet is opened (Page.empty).

   FILES  grave.js the engraving tools | page.js sheet, places, print | bugs.js the insects, put together from their parts | life.js insects as actors, lens, writing | nets.js | master.js the plate at the end,
     numerals, counts | props.js things and people | small.js one kind of small thing after the other (drop, calendar, burr, seeds, dusk, her pen's lines) | bits.js the smallest pictures (leaf, crumb, petal, chair, coin) |
     texts.js real words and numbers (SAID, NAMES, TYPED, CARD, NEW, HUNDRED, PLATE, saved) | turns.js transitions | bench.js style frames | bench-move.js the moving piece | examples.js every tool of this list at work, one scene each | bake/ the Python that engraved everything in assets/
     assets/*.json are the saved answers that the script quotes, copied from the lab; the lines in texts.js are cut out of them
   Baking again: python3 bake/insects.py, places.py meadow, props.py hand (or woman, child, hat, ...), digits.py, paper.py (numpy, scipy, pillow, fonttools, brotli). A place takes one to three minutes. */
export * from './grave.js'; export * from './page.js'; export * from './bugs.js'; export * from './life.js';
export * from './texts.js';
export * from './nets.js';
export * from './master.js';
export * from './props.js';
export * from './bits.js';
import './small.js';
export * from './turns.js';
