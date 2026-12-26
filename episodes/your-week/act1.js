// The first half of the film: one, promise, clash, list, envelope, office, back, page, silent.
import { stage, quilt, census, heap, trim, sample, swatch, number, label, tape, selvedge, sheet, ring, seam, tool, drawTool, drawShears, drawPin, drawNeedle, strand, slack, curve, cut, photo, care, person, machine, NAVY, PILES, WIDE, SLOT, PH, ease, cl, mix, h2 } from './world.js';
import { shot, glide, group, loose, kraft, src, letters, hear, mute, tick12, held, finds, count, half } from './act1-things.js';
const scenes = {}; export default scenes;

// ================================================================ one: a list of 271 jobs, one hole in it; and a heap
const CREAM = '#e9e4d4', LAW = ['US census, the 271 occupations of 1950, looked up again in 2010. Others went too, for other reasons:', 'the telegraph operator, the boarding-house keeper. James Bessen, 2016.'], CUTS = ['Job cuts announced by employers in the US, January to November 2026,', 'with AI given as the reason. Challenger, Gray & Christmas.'];
scenes.one = s => {
  const one = s.on('One.');
  // The camera begins on one patch, which says 1950, and comes out until all of them are there
  {
    const st = shot(s, 0, 'Sixty years later', { bg: '#26304c' }), all = census(st, { K: 15 }), q = all.cells[128], X = (q.x + q.w / 2) * 15, Y = (q.y + 30) * 15, a = all.at('all'), at = s.at('two hundred and seventy-one');
    st.cloth('linen', { x: a.x, y: a.y, w: 1920 * 1.14 / a.zoom, color: '#7b868e', z: -9 });
    st.put(swatch((q.w - 2) * 15, 870, { color: CREAM, pitch: 5, seed: 4 }), { x: X, y: Y, lift: 2 }); const n = number(st, '1950', { x: X, y: Y - 4.5 * 42, cell: 42, center: true, thick: .16 }); n.p = .84; st.move(n, { p: 1 }, .05, .5, p => p);
    st.look({ x: X, y: Y, zoom: 1.12 }); glide(st, { x: a.x, y: a.y, zoom: a.zoom * .97 }, 1.05, 2.75);
    const sw = st.put(swatch(660, 340, { color: CREAM, pitch: 4.4, seed: 6 }), { x: 1480, y: 690, rot: -2.4, hud: true, z: 5, lift: 7 }); st.land(sw, at + .12, { from: [520, 300, 18], flop: .5 }); const m = number(st, '271', { x: 1480, y: 690 - 4.5 * 27, cell: 27, center: true, thick: .16 }); Object.assign(m, { hud: true, z: 6, p: 0 }); st.move(m, { p: 1 }, at + .25, 1.15, p => p);
    hear(s, 'stitch', .1, { gain: -4 }); hear(s, 'thread', .35); s.sfx('whoosh-long', 1.3, { gain: -9 }); hear(s, 'cloth-flap', at, { gain: -6 }); for (let i = 0; i < 4; i++) hear(s, 'stitch', at + .32 + i * .27, { gain: -9 - i });
  }
  // Somebody looks for the ones that a machine has ended: the ripper wanders from patch to patch, and stops
  {
    const st = shot(s, 'Sixty years later', one, { bg: '#26304c' }), all = census(st, { K: 15 }), u = all.at('uniform'), P = [[4700, 2360], [3350, 1500], [1560, 1130], [260, 250]]; st.look({ x: u.x + 4300, y: u.y + 2100, zoom: .205 });
    st.dolly({ x: u.x + 500, y: u.y + 520 }, s.at('Sixty years later') + .15, 4.7, { go: p => p * p * (3 - 2 * p) });
    const r = held(st, 'ripper', { x: u.x + 9400, y: u.y + 3300, ang: 3.62, size: 6.4, up: 60 }), T = ['how many', 'mostly', 'machine did'].map(w => s.at(w)); st.move(r, { x: u.x + P[0][0], y: u.y + P[0][1] }, 5.95, .75); P.slice(0, 3).forEach(([x, y], i) => { if (i) st.move(r, { x: u.x + x, y: u.y + y }, T[i] - .62, .55); st.move(r, { up: 6, ang: 3.50 }, T[i], .12); st.move(r, { up: 60, ang: 3.62 }, T[i] + .3, .2); hear(s, 'click-soft', T[i] + .08, { gain: -2 }); });
    st.move(r, { x: u.x + P[3][0], y: u.y + P[3][1] }, s.at('work', { edge: 'end' }) + .05, .5); src(st, LAW);
  }
  // One. The thread gives, the patch comes out, and the wadding shows
  {
    const st = shot(s, one, 'And in 2026', { bg: '#26304c' }), all = census(st, { K: 15 }), u = all.at('uniform'), lift = s.at('This one'), z = .345; st.look({ x: u.x, y: u.y, zoom: u.zoom * .985 }); all.unpick(one - .02, { dur: .95 });
    mute(st.s, () => all.out(lift + .05, [u.x + 2380, u.y - 70, 6], { dur: .85, k: 4.7 })); glide(st, { x: u.x + 1180, y: u.y + 210, zoom: z }, lift - .02, 1.0);
    const l = st.put(label('Lift operator', { size: 82 }), { x: u.x + 2400, y: u.y + 770, k: 1 / z, rot: 4, z: 6 }); st.land(l, s.at('lift operator') + .02, { from: [500 / z, 200 / z, 30], lift: 60 }); src(st, LAW);
    [0, .19, .36, .52, .70, .85].forEach((d, i) => hear(s, ['stitch', 'click-soft'], one + d, { gain: -3 - i, rate: 1.1 })); hear(s, 'thread', lift - .05, { gain: 5 }); hear(s, ['cloth-flap', 'towel'], lift + .62, { gain: -7 }); hear(s, 'button', s.at('lift operator') + .02, { gain: -8 });
  }
  // The other number: shears go through a cloth, and what they cut off lies on a heap
  {
    const a = s.at('And in 2026'), b = s.at('American firms announced'), st = shot(s, 'And in 2026', 'American firms announced', { ground: 'linen', color: '#8a7f74' }), d = trim(st, sample(st, 'shirt', 1150, 640, { zoom: 3.6, res: 2, at: [34, 30] }), { x: 960, y: 420, k: 1.9 });
    mute(st.s, () => d.cut('b', 262, a - .25, { dur: b - a - .15 })); for (const q of [.05, .62, 1.2, 1.78]) hear(s, 'cloth-cut', a + q, { gain: -2 });
  }
  {
    const a = s.at('American firms announced'), num = s.at('hundred and forty-two'), st = shot(s, 'American firms announced', 'Both of those', { ground: 'linen', color: '#8a7f74' });
    heap(st, { n: 330, x: 960, y: 1010, w: 1900, h: 560, at: a - .5, dur: 3.6, k: 1.25, z: 2 }); const c = count(st, '142,393', { x: 960, y: 236, cell: 27, z: 4, p: 0 }); st.move(c.n, { p: 1 }, a, num + .35 - a, p => p);
    const l = st.put(label('Reason: AI', { size: 96 }), { x: 1330, y: 640, rot: -7, z: 5, lift: 5 }); st.land(l, s.at('AI as the reason'), { from: [300, -500, 30] }); src(st, CUTS);
    hear(s, ['cloth-flap', 'towel'], a + .35, { gain: -5 }); hear(s, 'towel', a + 1.4, { gain: -9 }); hear(s, 'stitch', num - .5, { gain: -7 }); hear(s, 'stitch', num, { gain: -9 }); hear(s, 'pins', s.at('AI as the reason') + .02, { gain: -5 });
  }
  // Both are true: the hole and the heap, side by side
  {
    const st = shot(s, 'Both of those', undefined, {}); finds(st, { n: 300, heapAt: [1440, 940, 960, 560] }); count(st, '1', { x: 700, y: 700, cell: 27, w: 270 }); count(st, '142,393', { x: 1430, y: 196, cell: 20, z: 5 }); s.sfx('thump', s.at('Both of those') + .1, { gain: -7 });
  }
};
