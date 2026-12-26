// Eighteen seconds without a word: one stitch becomes a week, the machine sews what lies under its needle, and the same week lies there in another pattern.
//   nice -n 5 node studio/engine/render.mjs episodes/your-week --scenes bench-move.js --timing build/bench-timing.json --sheet --step 0.25 --cols 8 --tile 480 --out bench/move
import { stage, quilt, WEEK, AFTER, room, machine, band, person, cut, ribbon, curve, mix, cl, ease } from './world.js';
import { PILE } from './bench.js';
const scenes = {}; export default { theme: 'quilt', voiceLabel: false, scenes, transitions: { tie: { type: 'seam', x: .4755 }, pattern: 'shears' } };

// The great move: from one stitch out to the blanket. The last patch arrives. Then a machine and a hand do the same work beside each other: it has gone round two patches, she has gone round one half of one
scenes.stitch = s => {
  const st = stage(s, { ground: 'linen' }), q = quilt(st, { show: Object.keys(PILE).filter(n => n !== 'uniform'), close: ['denim', 'dots', 'shirt', 'ticking', 'canvas', 'cords', 'uniform'] });
  st.look(q.near()); st.dolly({ x: 960, y: 540, zoom: 1 }, .6, 2.6); q.lay('uniform', 2.7, { from: [700, 420, 34] }); st.dolly({ x: 440, y: 222, zoom: 2.35 }, 3.75, 1.05);
  q.sew('dots', 'hand', 4.35, { dur: 6.2 }); q.sew('shirt', 'alone', 4.7, { dur: 1.35 }); q.sew('ticking', 'alone', 6.2, { dur: 1.1 });
};
// It sews whatever lies under the needle
scenes.tie = s => {
  const st = stage(s); st.cloth('drape', { color: '#a9b0a6', z: -4 }); const X = 1610, Y = 1236, K = 1.16, who = person(st, 'colleague', { x: X, y: Y, k: K, z: -2, hide: ['tie'], pose: { head: -8, arm: -30 } });
  room(st, { wall: '#a9b0a6', floor: ['#5f6b74', 'plain'], at: 700, z: -1, bare: true }); const m = machine(st, { x: 1130, y: 706, k: 1.32, feed: band(st, ['tie', 'towel', 'cords', 'dots', 'tweed', 'hound', 'pyjama', 'trench']) });
  m.go(.9, 2.15, 6); m.go(2.5, 3.9, 6); const pull = t => 21 * ease.sine(cl((t - 1.1) / 1.05)) * .5 + 21 * ease.sine(cl((t - 2.7) / 1.2)) * .5;
  who.follow('all', t => -pull(t)); who.follow('head', t => 5 * Math.sin(cl((t - 1.2) / .3) * Math.PI) + 6 * Math.sin(cl((t - 2.8) / .3) * Math.PI)); who.shake(4.15, 4);
  const cloth = cut('longtie', 620, 58, c => { c.beginPath(); c.moveTo(0, 18); c.lineTo(620, 2); c.lineTo(620, 56); c.lineTo(0, 40); c.fill(); }, { color: '#74233a', kind: 'twill', stripe: ['#b8933f', 26, 3], thick: 6, res: 1.6, pitch: 2.2 });
  st.draw((c, t) => { const [a, b] = who.point('tie', t), n = [1126, 704], d = Math.hypot(a - n[0], b - n[1]), sag = Math.max(8, 150 - pull(t) * 7.5); ribbon(c, cloth, curve([[a, b], [a - 40, b + 90 + sag * .4], [mix(a, n[0], .55), mix(b, n[1], .55) + sag], [n[0] + 70, n[1] - 6], [n[0] - 4, n[1] + 4]], 9), { w: 56, lift: 10, from: Math.max(0, 470 - d) * .4 }); }, { z: 6, key: t => who.point('tie', t).map(v => v.toFixed(1)).join() + pull(t).toFixed(3) });
};
// The same week in another pattern
scenes.pattern = s => {
  const st = stage(s, { ground: 'linen' }), q = quilt(st, { piles: PILE }); q.arrange(AFTER, 1.5, { step: .13, dur: 1.15 });
};
