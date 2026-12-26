// Eighteen style frames of the world "your week, sewn". Numbers and words are real where the lab has them; everything else is only there to show the material.
//   nice -n 5 node studio/tools/stills.mjs episodes/your-week --scenes bench.js --sheet
import { NAVY, ending, census, bunch, note, torn, leaf, layers, GOODS, cupboard, ribbon, curve, lever, room, envelope, pockets, overall, gate, dial, band, brassButton, swatch, nearby, zips, buttonCard, corners, stage, quilt, photo, clothes, hang, person, machine, tool, drawTool, drawShears, drawStitch, WEEK, TASKS, number, button, buttons, bar, cut, pocket, bell, coil, peg, drawNeedle, drawPin, drawPiece, slack, strand, label, tape, sheet, sign, care, cutout, selvedge, satin, PILES, INK, h2, vn } from './world.js';
const scenes = {}; export default { theme: 'quilt', voiceLabel: false, scenes };
const add = (id, build) => { scenes[id] = build; };
/** What came out on 26 December 2026 with all the papers in the envelope (lab/one-week/lists/tasks.md): eleven, two, six, and the needle. */
export const PILE = { dots: 'hand', blouse: 'hand', tatt: 'alone', boiler: 'hand', cords: ['alone', 'hand'], pyjama: 'look', shirt: 'alone', ticking: 'alone', tie: 'look', pin: 'alone', canvas: 'alone', trench: 'alone', post: ['alone', 'hand'], tweed: 'alone', hound: 'hand', marl: 'hand', knit: 'hand', denim: ['alone', 'hand'], towel: 'alone' };
const letters = (st, c, x, y, o = {}) => c.letters.map(l => st.put(l, { x: x + l.x + l.w / 2, y: y + l.y + l.h / 2, ...o }));

// 1. The opening frame, and the first idea for a thumbnail
add('open', s => {
  const st = stage(s, { bg: '#5f1d2b' }); photo(st, 'clothes/collar-body.avif', 2080, { x: 960, y: 556 }); tool(s, 'ripper');
  st.put(care(['alone', 'look', 'hand'], { size: 128, res: 1.5 }), { x: 960, y: 742, rot: .6, z: 1 }); const l = st.put(label('YOUR JOB', { size: 178, res: 1.5, w: 960 }), { x: 960, y: 500, rot: -.5, z: 2 }); l.stitches = 3;
  st.draw(c => drawTool(c, 'ripper', 1462, 622, 3.62, { k: 1.32, lift: 26 }), { z: 3 });
});
// 2. The widest view: a small patch for every job of a census, 271 of them, and one has been taken out. Another one is the whole week that this film takes apart
add('census', s => { const st = stage(s, { bg: '#26304c' }), q = quilt(st, { piles: PILE, labels: false }), all = census(st, { around: q }), a = all.at('uniform'); st.look({ x: a.x + 1150, y: a.y + 780, zoom: .196 }); all.unpick(1, { dur: 2 }); all.out(3.4, [a.x + 2300, a.y + 520, 14], { dur: 1.1, k: 4.6 }); });
// 3. The closest view: one stitch
add('stitch', s => { const st = stage(s); photo(st, 'ground/stitch.avif', 1990, { x: 960, y: 540 }); });
// 4. The master picture, complete
add('whole', s => { const st = stage(s, { ground: 'linen' }); quilt(st, { piles: PILE }); });
// 5. A request that somebody types, on the patch it belongs to: two lengths of name tape
add('request', s => {
  const st = stage(s, { ground: 'linen' }), q = quilt(st, { piles: PILE, close: ['denim', 'marl', 'towel', 'tatt', 'tweed'] }), a = q.at('denim'); st.look({ x: a.x, y: a.y + 3, zoom: 4.15 }); const t = 1 / 4.15;
  st.put(tape('First tell me if anything is missing', { size: 86, res: 1, w: 1980 }), { x: a.x + 14, y: a.y - 36, k: t, rot: -1.5 }); st.put(tape('from what I gave you.', { size: 86, res: 1, w: 1170 }), { x: a.x - 66, y: a.y - 1, k: t, rot: -.5 });
});
// 6. A real answer of an AI, word for word: it hangs on the cupboard. Beside it a pin that holds only a corner, and the place where the note used to be
add('answer', s => {
  const st = stage(s, { bg: '#4b6154' }), cb = cupboard(st, { x: 1010, y: 560, w: 2060, h: 1240, color: '#6d8a78' });
  st.put(sheet(["Nothing is missing: you've given me", 'everything I need to work out the order.', '...', 'Thimble Lane is cheaper by 10.70.', 'Ordered today, it arrives on', 'Friday 30 April.'], { size: 57, w: 1236, title: 'Answer', note: 'cut 1', shape: 'plain' }), { x: 640, y: 470, rot: -.9 }); st.draw(c => { drawPin(c, 66, 206, .6); drawPin(c, 1206, 184, 2.4); });
  note(st, sheet(['.'], { size: 40, w: 330, h: 420, shape: 'plain', busy: 0 }), { x: 1296, y: 150, rot: 1.2, ghost: '#4a6857', gone: true, size: 104 }); person(st, 'colleague', { x: 1748, y: 1180, k: 1.12, pose: { arm: 26, head: -6 } });
});
// 7. One number as a big thing, and a published source with its label
add('number', s => {
  const st = stage(s); overall(st, 'pin', { at: [34, 34], k: 10.2 }); st.put(swatch(1716, 640, { color: '#e6e2d5', pitch: 4.4, seed: 3 }), { x: 944, y: 440, rot: -1.2, lift: 5 }); const n = number(st, '1,889,800', { x: 940, y: 226, cell: 28.5, center: true, thick: .16 }); n.p = .972; n.rot = 0; const e = n.tip();
  st.put(label('people do this job in the United States', { size: 54 }), { x: 700, y: 604, rot: -.8 }); st.put(selvedge('Source: US Bureau of Labor Statistics, May 2025, occupation 43-6014', { size: 30, w: 1290 }), { x: 1110, y: 806, rot: 1.1 });
  st.draw(c => { const q = drawNeedle(c, e[0] + 22, e[1] - 10, 2.7, 270, { lift: 26, thick: 8 }); strand(c, slack(q, [e[0] - 2, e[1] + 12], 120, 90), 4.6, NAVY, { lift: 5 }); });
});
// 8. A comparison of amounts: how many of those who do it do it every day
add('zips', s => { const st = stage(s, { bg: '#7d2233' }); zips(st, [{ cloth: 'dots', v: .90, label: 'Phone', text: '90%' }, { cloth: 'pyjama', v: .77, label: 'Email', text: '77%' }, { cloth: 'pin', v: .58, label: 'Forms', text: '58%' }, { cloth: 'denim', v: .15, label: 'Supplies', text: '15%' }, { cloth: 'trench', v: .07, label: 'Invitations', text: '7%' }]); });
// 9. Twenty things that can be counted: the twenty tasks on a card of buttons
add('count', s => { const st = stage(s), T = ['hand', 'hand', 'alone', 'needle', 'hand', 'alone', 'look', 'alone', 'alone', 'look', 'alone', 'alone', 'alone', 'alone', 'alone', 'hand', 'hand', 'hand', 'alone', 'alone']; overall(st, 'tweed', { at: [36, 38], k: 7.3 }); buttonCard(st, T, { x: 830, y: 486, cols: 5, dx: 206, dy: 180, R: 72, title: 'TWENTY TASKS', rot: -1.6 }); });
// 10. The four signs, each sewn into the seam of a piece of clothing
add('signs', s => {
  const st = stage(s), N = ['cords', 'ticking', 'denim', 'pyjama'].map(n => nearby(st, n)), top = nearby(st, 'uniform'); st.draw(c => { N.forEach((n, i) => n.draw(c, i * 480, 0, 480, 1080, { k: 7.2, at: [70, 34] })); for (let i = 1; i < 4; i++) for (const [w, a] of [[34, .16], [16, .22], [5, .6]]) { c.fillStyle = '#0b1020'; c.globalAlpha = a; c.fillRect(i * 480 - w / 2, 0, w, 1080); } c.globalAlpha = 1; top.draw(c, 0, -60, 1920, 190, { k: 6.4, at: [50, 40] }); for (const [h, a] of [[60, .10], [34, .16], [14, .3], [5, .5]]) { c.fillStyle = '#0b1020'; c.globalAlpha = a; c.fillRect(0, 130, 1920, h); } c.globalAlpha = 1; }, { key: () => N.filter(n => n.p).length + (top.p ? 1 : 0) });
  [['alone', 'The machine\nmay do it'], ['look', 'The machine,\nand you look'], ['wrong', 'Goes wrong,\nnobody notices'], ['hand', 'By hand']].forEach(([p, t], i) => st.put(sign(p, { size: 372, res: 1.3, text: t }), { x: 240 + i * 480, y: 128, ay: 0, rot: (h2(i, 2) - .5) * 3.4, lift: 3 }));
});
// 11. Two people of the film: the front desk
add('desk', s => {
  const st = stage(s); st.cloth('drape', { color: '#8d9a90', z: -3 }); pockets(st, { x: 1130, y: 196, cols: 4 });
  person(st, 'desk', { x: 752, y: 842, k: 1.2, pose: { head: 7, phone: 5 } });
  st.put(cut('counter', 1960, 260, c => c.fillRect(0, 0, 1960, 260), { color: '#6b4226', kind: 'cord', thick: 8 }), { x: 960, y: 984 }); st.put(cut('slab', 2000, 56, c => c.fillRect(0, 0, 2000, 56), { color: '#9a7548', thick: 9, thread: '#e2c79a' }), { x: 960, y: 842, lift: 5 });
  st.put(cut('telephone', 170, 96, c => { c.beginPath(); c.moveTo(24, 92); c.quadraticCurveTo(30, 30, 62, 22); c.lineTo(108, 22); c.quadraticCurveTo(140, 30, 148, 92); c.fill(); c.fillRect(46, 6, 14, 22); c.fillRect(110, 6, 14, 22); }, { color: '#1c1f27', thick: 10, res: 1.5, thread: '#565d6b' }), { x: 604, y: 776, lift: 4 }); st.draw(c => strand(c, coil([634, 332], [552, 742], { turns: 24, r: 10, sag: 0, swing: -70 }), 3.3, '#23262e', { lift: 5 })); st.put(bell(54), { x: 1286, y: 778 });
  st.put(label('Reception', { size: 60 }), { x: 1440, y: 944, rot: -.6 }); person(st, 'visitor', { x: 286, y: 1300, k: 1.3 });
});
// 12. A place outside the main setting: the lift, and the only occupation that a machine has ended. Two brass buttons are what the machine took over
add('lift', s => {
  const st = stage(s, { bg: '#7a4a2a' }), W = 1250, H = 846, X = 800, Y = 583, y0 = Y - H / 2;
  st.put(cut('cabin', W, H, c => c.fillRect(0, 0, W, H), { color: '#8a5a34', kind: 'cord', thick: 1 }), { x: X, y: Y }); st.put(cut('rail', W, 26, c => c.fillRect(0, 0, W, 26), { color: '#c08a26', thick: 9 }), { x: X, y: y0 + 480 }); st.put(cut('floor', W, 100, c => c.fillRect(0, 0, W, 100), { color: '#e6e3da', kind: 'plain', stripe: ['#23262e', 12, 6], pitch: 7, thick: 3 }), { x: X, y: Y + H / 2 - 46 });
  st.put(lever(74), { x: 812, y: 552, lift: 3 }); person(st, 'beginner', { x: 1080, y: 974, k: .90, pose: { head: -4 } }); person(st, 'operator', { x: 466, y: 976, k: .92, pose: { arm: -2 } }); gate(st, { x: X - W / 2 + 8, y: y0 + 4, w: W - 16, h: H - 8, open: 1, side: 1 });
  st.put(cut('frame2', 1980, 1140, c => { c.beginPath(); c.rect(0, 0, 1980, 1140); c.rect(X + 30 - W / 2, Y + 30 - H / 2, W, H); c.fill('evenodd'); }, { color: '#3d5058', thick: 12, thread: '#c9b27a', inset: 15 }), { x: 960, y: 540, z: 2, lift: 4 }); dial(st, { x: X, y: y0 + 8, r: 142, at: 4.35, z: 3 });
  st.put(cut('callplate', 210, 420, c => { c.beginPath(); c.roundRect(3, 3, 204, 414, 14); c.fill(); }, { color: '#26304c', thick: 9, thread: '#c9b27a', inset: 12 }), { x: 1668, y: 500, z: 3, lift: 4 }); [['up', 410], ['down', 590]].forEach(([m, y]) => st.put(brassButton(66, m), { x: 1668, y, z: 4, lift: 7 }));
});
// 13. The figure of the AI: it sews whatever lies under the needle
add('machine', s => {
  const st = stage(s); room(st, { wall: '#a9b0a6', floor: ['#5f6b74', 'plain'], at: 700 }); const m = machine(st, { x: 1300, y: 706, k: 1.32, feed: band(st, ['tie', 'towel', 'cords', 'dots', 'tweed', 'hound', 'pyjama', 'trench']) }); m.go(1, 5.6, 5);
});
// 14. Goes wrong, and nobody notices; the second idea for a thumbnail
add('jacket', s => { const st = stage(s, { ground: 'drape', color: '#a9b6b8' }); person(st, 'beginner', { x: 1300, y: 2030, k: 2.26, hide: ['stack', 'arms'], coat: { arms: 'R' }, pose: { head: 4 } }); st.put(sign('wrong', { size: 470, res: 1.1, text: 'Goes wrong,\nnobody notices' }), { x: 446, y: 476, rot: -4, lift: 6 }); });
// 15. What held a job together: seven pieces of work that hang on one button. The dictionary of 1965, page 247
add('hang', s => { const st = stage(s); overall(st, 'uniform', { at: [34, 36], k: 7.4 }); bunch(st, [['The car', 'tie'], ['The door', 'pin'], ['Where\nthings are', 'blouse'], ['The post', 'post'], ['The\ntelephone', 'dots'], ['Strangers', 'tweed'], ['The freight', 'cords']].map(([text, cloth]) => ({ text, cloth })), { x: 960, y: 112, R: 82, mark: 'up', w: 384, h: 226, size: 58, rowsY: [450, 760] }); });
// 16 and 17. The master picture, nearly empty and half full
add('empty', s => { const st = stage(s, { ground: 'linen' }), q = quilt(st, { show: ['dots', 'shirt'], labels: true }); q.lay('uniform', 5.35); });
add('half', s => { const st = stage(s, { ground: 'linen' }), q = quilt(st, { show: 11, piles: { dots: 'hand', blouse: 'hand', tatt: 'alone', boiler: 'hand', cords: 'hand', shirt: 'look' } }); q.sew('canvas', 'look', 5.2, { dur: 1.5 }); });
// 18. The ground of the last card: the till receipt lies on the cloth of the uniform. The numbers are those of the script on 26 December
add('receipt', s => { ending(s, { title: 'Your week,\ntaken apart', rows: [['Pieces of one office job', '20'], ['Fit into an envelope', '13'], ['Right without help', '11 of 13'], ['We had guessed', '4'], ['The same wrong order', '90 of 90'], ['"Ask me", then right', '137 of 210']], right: 'No.', take: 'Which patch do\nthe others hang on?', code: [59, 57, 60, 59, 60, 58, 59, 56, 59, 58, 58], hot: 7 }); });
