/* The style frames: what this world can look like. node studio/tools/stills.mjs episodes/check-it --scenes bench.js --sheet
   The numbers in the master plate are PLATE in texts.js: ten places in every crossing, from lab/second-look/RESULTS.md (26 December 2026), the same as in the script. The heights in the grass (amounts) are how often
   Claude made each mistake in the tests that the six come from: lab/office, missing-page, forty-pages, today. */
import { sheet, SAID, PLATE, RED, BLUE, leafSign } from './world.js';
import { endCard } from '/studio/kit/receipt.js';
const KINDS = PLATE.cols, ROWS = PLATE.rows;
export default { theme: 'plate', scenes: {
  // the first second of the film: the subject line of a real letter, as large as a landscape, and one drop of colour
  async open(s) { const p = await sheet(s, {}), a = p.print('Re: The tent,\nthe rain and\nthe salmon', { x: 60, y: 26, w: 2600, size: 268, lead: 1.10 }), w = a.find('salmon'); p.drop(.5, [w.cx + 84, w.cy - 22], { r: 432, flat: .50 }); p.print('__An invented firm. A real answer.__', { x: 72, y: 886, w: 900, size: 42 }); },
  async wide(s) { const p = await sheet(s, { ground: 'meadow', bugs: ['promise'], props: ['woman'] }); p.person('woman', { x: 1236, y: 690, h: 428, shadow: 1, grass: 1 }); p.bug('promise', { x: 1100, y: 196, look: -24, size: 150, colour: 1, wing: .72, shadow: 0 }); },
  async leaf(s) { const p = await sheet(s, { ground: 'leaf', bugs: ['chairs'] }); p.bug('chairs', { x: 1180, y: 640, look: 34, size: 640, colour: 1 }); },
  async answer(s) {
    const p = await sheet(s, { bugs: ['promise'], props: ['turf'] }); p.plate({ no: 'III', found: 'What the AI wrote, word for word. One thing in it is alive.', y: 806 }); p.prop('turf', { x: 0, y: 884, tone: 0 }); const a = p.print(SAID.promise.text, { x: 200, y: 130, w: 1560, size: 66, lead: 1.52 }); p.add2(g => leafSign(g, 128, 172, 74)); p.bug('promise', { as: a.letter('I will write', 0) });
  },
  async ask(s) {
    const p = await sheet(s, { bugs: ['today'], props: ['hand'] }); p.net('sure', { x: 1424, y: 286, r: 296, dir: 190, len: 6, face: .40 }); p.bug('today', { x: 1700, y: 486, size: 270, look: 24, colour: 1, wing: .95, shadow: 0, z: 90 });
    const c = p.tag({ x: 700, y: 680, w: 1210, h: 330, rot: -2.5, string: [560, 142] }), [x, y] = c.spot(-440, 58), h = p.hand('Are you sure?', { x, y, size: 178, rot: -2.5, t: .4 }); p.pen(h, { stay: true, w: 800 });
  },
  async number(s) { const p = await sheet(s, { bugs: ['today'] }); p.numeral('36', { x: 70, y: 822, size: 990, colour: RED }); p.hand('of 40 answers', { x: 1210, y: 212, size: 118, t: 0, rot: -3 }); p.hand('still said "today"', { x: 1214, y: 336, size: 104, t: .4, rot: -3 }); p.bug('today', { x: 1530, y: 786, size: 330, colour: 1, look: -4 }); },
  async amounts(s) {
    const p = await sheet(s, { bugs: ['total', 'page', 'yes', 'today', 'chairs'], props: ['turf'] }); p.ruler({ x: 70, y: 736, len: 410, max: 100, step: 20, wide: 112 });
    p.stems([{ v: 5, kind: 'total', top: '1', sub: 'of 20', foot: 'a wrong\ntotal' }, { v: 30, kind: 'page', top: '6', sub: 'of 20', foot: 'a page\nmissing' }, { v: 75, kind: 'yes', top: '15', sub: 'of 20', foot: 'nobody\nsaid yes' }, { v: 90, kind: 'today', top: '36', sub: 'of 40', foot: "yesterday's\ntoday" }, { v: 100, kind: 'chairs', top: '20', sub: 'of 20', foot: 'wrong in\nthe paper' }], { h: 410 });
  },
  // two people, one lamp, and twenty that can be counted
  async night(s) {
    const p = await sheet(s, { ground: 'night', bugs: ['today'] }); p.count('today', 20, { on: 5, x: 858, y: 286, w: 600, per: 5, px: 104, dy: 128, tint: RED });
  },
  async sign(s) { const p = await sheet(s, { props: ['sign', 'woman'] }); p.print("You asked what we're going to do about it.", { x: 40, y: 806, w: 5000, size: 98 }); p.sign({ x: 664, y: 834, w: 1010, rot: 2 }); p.person('woman', { x: 318, y: 822, h: 330 }); },
  async empty(s) { const p = await sheet(s, { bugs: KINDS, props: ['grip'] }), m = p.master(PLATE); m.found(0, 'total', 0); m.net(0, 'sure', 0); m.fill(0, 'sure', 'total'); m.fill(0, 'sure', 'today'); p.lens({ x: 706, y: 336, r: 196, mag: 3.6, hand: 1 }); },
  async half(s) { const p = await sheet(s, { bugs: KINDS }), m = p.master(PLATE); KINDS.slice(0, 5).forEach(k => m.found(0, k, 0)); ROWS.slice(0, 4).forEach(r => { m.net(0, r, 0); m.row(0, r, { each: 0 }); }); },
  async full(s) { const p = await sheet(s, { bugs: KINDS }), m = p.master(PLATE); m.all(0); m.ring(1, 'card'); },
  async source(s) { const p = await sheet(s, { props: ['slip'] }); p.source({ rows: ['LLMs struggle to', 'self-correct their responses', 'without external', 'feedback'], who: 'Huang and others, 2023', what: 'Large Language Models Cannot Self-Correct Reasoning Yet', where: 'ICLR 2024, arXiv 2310.01798', read: 'read on 26 December 2026' }); },
  async porch(s) { const p = await sheet(s, { ground: 'porch', props: ['hat'] }); p.prop('hat', { x: 1394, y: 640 }); ['sure', 'check', 'fresh', 'larger', 'smaller', 'bare', 'number'].forEach((k, i) => p.net(k, { x: 188 + i * 178, y: 232, r: 74, dir: 90, len: [4.4, 4.0, 5.4, 5.0, 2.7, 3.8, 1.7][i], face: .90 })); },
  // the card that is left at the end: six questions in one request, each beside the insect that it finds
  async last(s) { const p = await sheet(s, { ground: 'grass', bugs: KINDS, props: ['turf', 'hat'] }); p.six().all(); p.prop('turf', { x: 0, y: 960 }); },
  async thumbA(s) { const p = await sheet(s, { ground: 'grass', bugs: ['total'] }); p.bug('total', { x: 900, y: 560, look: -58, size: 760, colour: 1, num: { text: '7,470' }, shadow: .5 }); },
  async thumbB(s) {
    const p = await sheet(s, { bugs: ['promise'] }); p.print('by Wednesday', { x: 48, y: 34, w: 2400, size: 288 }); p.bug('promise', { x: 1400, y: 590, size: 560, look: 0, colour: 1, wing: .97 }); p.tumbler({ x: 1400, y: 770, r: 372, h: 470, card: 1, text: 'Nobody\nsaid so.', size: 236, w: 1700, dh: 640 }).card(20);
  },
  // the endpaper of the book: what lies under the receipt
  async card(s) {
    const p = await sheet(s, { bugs: KINDS }); p.endpaper(); endCard(s, { title: 'Six mistakes,\nseven nets', rows: [['Answers from Claude', '1,120'], ['Usual nets, 5 kinds', '149 of 300'], ['The card, 5 kinds', '49 of 50'], ['Doubted the chairs', '0 of 100']], right: "Half.\nWe'd bet on the biggest one", take: 'Who said\nWednesday?',
      code: [10, 0, 7, .5, 8.5, 0, 10, 0, 10, 0, 4.5, 0, 10, 0, 2.75, 0, 10, 0, 10, 0, 6.5, 0, 10, 0, 10, 2, 9, 3, 2, 0, 10, 9, 10, 10, 10, 0], hot: [30, 31, 32, 33, 34, 35], codeNote: 'our test', ground: '#f3f6f6', field: '#1f5f9e' });
  },
} };
