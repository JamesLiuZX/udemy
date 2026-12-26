// The people of this film, each one line. Explained in the head of wire.js.
import { clamp, lerp } from 'kit';
import { K, put, chain, back } from './wire.js';
const { sin, cos, atan2, hypot, PI, max, min, abs, acos } = Math;
const at = (x, y, f = '') => `${x.toFixed(1)},${y.toFixed(1)}${f}`;
export const turn = (kn, deg, cx = 0, cy = 0) => put(put(kn, -cx, -cy), cx, cy, 1, { rot: deg });

/** An eye in profile: from the bridge of the nose over the top to the back, and along the bottom to the bridge again. lid: 0 shut, 1 open. */
export const eye = (x, y, lid = 1, w = 38, h = 15) => { const q = lerp(2.5, h, lid); return `${x},${y} ${x - w * 0.3},${y - q} ${x - w * 0.72},${y - q * 0.92} ${x - w},${y + (1 - lid) * 3} ${x - w * 0.72},${y + q * 0.95} ${x - w * 0.24},${y + q * 0.86} ${x + 3},${y + 5}`; };

// ------------------------------------------------------------------ the inspector: the butler of film four. Faces right. Origin: the root of his neck.
/** His head, from the nape to the throat. lid: how far the eye is open (0 to 1). smile: 0 to 1. cap: how far his cap has slipped forward (degrees). nose: 1, or longer. */
export function inspectorHead({ lid = 1, smile = 0.5, cap = 0, nose = 1 } = {}) {
  const c = turn(chain(
    `-116,-246!16 -156,-328 -132,-362!30 -30,-384 82,-378 158,-352!26 126,-264!12`,                                      // the crown of the cap, too large
    `62,-276 40,-276@15^14 -20,-280 -126,-276!10`,                                                                        // the band, with the badge
    `-120,-244!12 -56,-240!12 -64,-188 -50,-142 -20,-136 -4,-160 -16,-182 -38,-168 -34,-206 -4,-214 6,-238!12`,           // under the band hangs the ear
    `112,-236!10 172,-222 220,-196!12 168,-206 102,-212!10`), cap, 0, -240);                                               // the peak
  return chain(`-54,14 -60,-40 -88,-104 -112,-170`, c, `108,-186`, eye(110, -164, lid, 46, 17),
    `${116 + 34 * nose},-138 ${116 + 110 * nose},-112 ${116 + 128 * nose},-92!15 ${116 + 88 * nose},-80 138,-82 124,-80!8`,   // the nose
    `136,-64 130,-52!7 ${lerp(100, 82, smile)},${lerp(-48, -64, smile)}!5 120,-40 134,-32 120,-20!9 136,0 112,22 68,20 34,16`);
}
/** Collar and bow, from the throat to the shirt. */
export const bow = '26,26!8 58,14!7 40,48!8 -8,24 -22,52 -6,82 36,58^10 84,28 98,56 82,88 42,62^20';
/** Head and shoulders, for shots from near. */
export const bust = (o = {}) => { const h = inspectorHead(o), t = (o.tilt ?? 0); return chain(`-420,470 -330,240 -262,150 -160,96 -76,66 -54,24`, turn(h, t, 0, 0), turn(bow, t * 0.4), `36,96 26,150@9 30,230@9 36,320@9 40,470`); };

// ------------------------------------------------------------------ arms and hands
/** Hands, wrist at 0,0, fingers to the right, palm down. Each starts on the thumb's side. */
export const HAND = {
  mitt: '0,-11 14,-22 34,-18 48,-4 40,14 18,18 0,11',
  fist: '0,-13 14,-24 32,-24 46,-14 48,2 44,16 26,20 10,18 0,13',
  point: '0,-13 12,-24 30,-28 40,-20!7 30,-14!6 96,-12!7 98,-1!7 46,2!6 54,12 42,22 18,22 0,13',
  open: '0,-13 8,-36 24,-46!8 26,-20!7 84,-26!7 86,-15!7 48,-10!6 94,-8!7 94,3!7 50,2!6 88,11!7 84,21!7 40,16 14,20 0,13',
  hold: '0,-13 16,-28 44,-24 66,-8!8 40,-6 34,0!6 62,8!8 50,18 26,24 0,13',
};
/** An arm as a sleeve: out along its upper side, the hand, and back. ax, ay: the shoulder; hx, hy: the wrist; U, F: upper arm and forearm; side: to which side the elbow goes. */
export function arm(ax, ay, hx, hy, { U = 130, F = 120, side = 1, w0 = 24, w1 = 14, hand = 'fist', k = 1, wrist = 0, z = 26 } = {}) {
  let dx = hx - ax, dy = hy - ay, d = hypot(dx, dy), m = min(d, U + F - 2), a = atan2(dy, dx), b = acos(clamp((U * U + m * m - F * F) / (2 * U * m || 1), -1, 1)) * side, ex = ax + cos(a + b) * U, ey = ay + sin(a + b) * U; const wx = ax + cos(a) * m, wy = ay + sin(a) * m, f = atan2(wy - ey, wx - ex), u = atan2(ey - ay, ex - ax), nx = (q, w) => [sin(q) * w, -cos(q) * w], [ux, uy] = nx(u, w0), [fx, fy] = nx(f, w1), mid = atan2(sin(u) + sin(f), cos(u) + cos(f)), [mx, my] = nx(mid, (w0 + w1) / 2 * 1.08);
  const h = put(HAND[hand], wx, wy, k, { rot: f * 180 / PI + wrist, z }); return chain(at(ax + ux, ay + uy, '^' + z), at(ex + mx, ey + my, '^' + z), at(wx + fx, wy + fy, '^' + z), h.slice(1, -1), at(wx - fx, wy - fy, '^' + z), at(ex - mx, ey - my, '^' + z), at(ax - ux, ay - uy, '^' + z));
}

// ------------------------------------------------------------------ passengers, sitting, facing right. Origin: where they sit. Heads: from the nape to the throat, origin at the neck.
/** A paper lantern on its hook: once round, and a belt in the middle. */
export const lantern = (x, y, k = 1, sway = 0) => put(put('0,0 0,22!6 -34,40 -48,78 -44,108 -26,136!10 26,136!10 44,108 48,84!6 -46,82!6^10 -46,74!6^10 48,72!6 34,40 6,22!6 6,2', 0, 0, 1, { rot: sway }), x, y, k);
/** Everybody's head by name: o.lid 0 to 1 (eye), o.nod degrees. */
export const HEAD = {
  bride: o => chain('-16,0 -40,-40@7 -34,-70 -62,-92 -84,-124 -60,-150 -34,-132 -46,-106 -66,-116 -40,-150 4,-166 44,-150 58,-122 58,-104', eye(58, -92, o.lid, 28, 9), '66,-78 88,-74!7 68,-62!6 74,-54 60,-49!5 72,-42 62,-28 46,-14 16,-8'),
  ruth: o => chain('-18,0 -36,-44 -44,-88 -60,-112!7 -106,-104 -118,-116!7 -40,-126 -42,-160 -10,-182 34,-178 50,-150 52,-134!7 118,-122 112,-110!7 58,-112', eye(60, -94, o.lid, 28, 9), '78,-74 98,-50!7 72,-48!6 74,-38!5 54,-38!4 74,-30 66,-16 44,-6 16,-2'),
  photographer: o => chain('-18,2 -42,-40 -50,-86 -44,-112 -76,-122 -92,-146 -50,-168 0,-162 -4,-178@6 10,-164 58,-146 72,-124 56,-114 58,-104', eye(62, -88, 1, 38, 19), '76,-78 100,-70 104,-52 84,-44 70,-50!6 76,-40 104,-34 116,-46 106,-58 98,-46!4 88,-32 62,-34!5 76,-22 66,-6 44,2 16,2'),
  robin: o => chain('-16,0 -32,-40 -44,-86 -40,-128 -6,-152 22,-148 10,-128!6 40,-150 58,-126 56,-108', eye(58, -92, o.lid, 28, 10), '74,-70 82,-62!6 64,-56!6 70,-48 48,-46!4 68,-40 62,-20 42,-6 16,-2'),
  vera: o => chain('-18,2 -40,-38 -48,-84 -72,-104 -96,-122 -84,-150 -54,-150 -48,-124 -70,-118 -30,-150 16,-158 50,-138 60,-110 60,-98', eye(66, -80, o.lid, 30, 8), '92,-62 98,-52!7 76,-48!6 80,-40 60,-36!5 78,-30 68,-12 44,-2 16,0'),
  lift: o => chain('-18,0 -34,-40 -46,-90 -52,-114!7 -54,-160!8 46,-172!8 52,-126!7 -48,-112!6 -34,-96 -18,-50 18,-20!9 34,-60 56,-104', eye(60, -92, o.lid, 28, 10), '78,-86 100,-78 96,-64!7 74,-62!6 80,-52 58,-46!4 78,-40 70,-20 44,-4 16,-2'),
  goose: o => chain('-30,60 -34,10 -22,-50 -26,-96 -8,-126 26,-128 40,-116', '34,-112@6 48,-104 92,-94!5 50,-86 34,-76 20,-44 24,6 34,60'),
  boss: o => chain('-34,10 -56,-24 -62,-76 -58,-118 -34,-148 -26,-152@7 14,-158 50,-142 64,-116 76,-112!6 60,-104', eye(68, -88, o.lid, 28, 9), '88,-84 114,-72 114,-54 94,-46 76,-50!7 90,-46 112,-32!7 72,-34!6 82,-27!6 64,-23!5 84,-14 90,6 66,20 40,20 30,12 36,34 20,40'),
  orator: o => chain('-16,0 -32,-28 -52,-42 -42,-62 -60,-78 -44,-94 -54,-116 -32,-126 -28,-146 -4,-142 12,-158 28,-142 48,-142 52,-122 64,-110', eye(62, -94, o.lid, 28, 9), `96,-60!10 86,-53!7 68,-52!6 ${76 - 4 * (o.talk ?? 0)},-44 60,-40!5 ${76 - 5 * (o.talk ?? 0)},${-32 + 9 * (o.talk ?? 0)} 72,-12 46,-2 16,-2`),
  you: o => chain('-16,0 -34,-36 -48,-84 -42,-126 -10,-150 24,-148@11 52,-126 60,-100', eye(58, -90, o.lid, 26, 9), '72,-74 78,-62!8 62,-58!6 68,-50 54,-46!4 66,-38 58,-18 40,-6 14,-2'),
};

// ------------------------------------------------------------------ sitting on a seat of the bus
/** What each of them holds, from the wrist (0,0) and back to it. */
const HOLD = {
  bride: o => chain('0,-10 16,-24 40,-22 84,-34!5', lantern(86, -34, 0.86, 7 * sin(o.swing ?? 0)), '100,-38 214,-74!5', lantern(218, -76, 0.86, 7 * sin((o.swing ?? 0) + 0.8)), '226,-86!6 120,-56 46,-34 44,2 16,14 0,10'),
  ruth: () => '0,-10 6,-30 22,-52 44,-44 40,-20!8 34,30 14,70 22,226!5 40,70 50,24 46,-6!8 26,12 0,12',
  photographer: () => '0,-9 18,-14 20,-52!6 74,-52!6 74,-40!5 84,-52!4 92,-36!4 100,-52!4 108,-36!4 116,-56!5 128,-56!5 128,-30 150,-26 150,6 128,2 128,24!5 116,24!5 108,6!4 100,22!4 92,6!4 84,22!4 74,10!5 74,22!6 20,22!6 18,8 0,9',
  robin: () => '0,-9 14,-14 18,-86!6 60,-92!6 66,-78!6 148,-82!6 150,20!6 20,22!6 16,8 0,10',
  vera: () => '0,-9 16,-16 40,-20 92,-34 100,-20 96,-6 42,10 34,-4@5 12,12 0,10',
  lift: () => '0,-9 10,-22 6,-60 -6,-78 6,-96 26,-96 36,-78 24,-60 24,-20 30,60!5 14,60!5 18,14 0,10',
  you: () => '0,-9 12,-16 22,-34!5 52,-40!6 62,2!6 34,8!6 26,-14 14,6 0,9',
  empty: () => '0,-9 16,-16 34,-8 30,8 14,12 0,9',
};
const REACH = { bride: [92, -158], ruth: [96, -76], photographer: [66, -66], robin: [54, -74], vera: [74, -92], you: [84, -104], lift: [112, -92], empty: [80, -60] };
/** Somebody on a seat. who: a name from HEAD, or 'nobody' for the seat alone. o: lid, nod (degrees), lean (degrees), swing (phase of what hangs from the hand), feet (0 to 1: a foot that taps), arm: [x, y] another place for the hand, hand, prop: false.
 *  The line comes along the floor from the left and leaves along the floor to the right. The floor is 150 below the seat. */
export function sit(who, x, y, k = 1, o = {}) {
  o = { lid: 1, nod: 0, lean: 0, feet: 0, ...o }; const seat = `-190,150 60,152!18 66,24!12 40,10 -74,12!16 -100,-96 -112,-196 -98,-222 -82,-204 -78,-100 -66,-8!10`; let p;
  if (who === 'nobody') p = chain(seat.replace(' -66,-8!10', ' -58,-14!12'), '40,-12 84,-6!12 92,60 88,152!14 190,150');
  else if (who === 'goose') { const h = turn(put(HEAD.goose(o), 16, -190), o.nod, 10, -130); p = chain(seat, '-86,-60 -62,-116 -30,-128', h, '58,-122 96,-70 108,-18!8 84,-2 60,-14 40,2 18,-14 -4,2 -26,-14 -40,0^20', '20,20^10 70,20 80,60 74,148 116,140 126,152 190,150'); }
  else {
    const h = turn(put(HEAD[who](o), 0, -222), o.nod, 0, -214), [hx, hy] = o.arm ?? REACH[who] ?? REACH.empty, pr = o.prop === false ? null : HOLD[who]?.(o), hand = o.hand ?? 'mitt', a = arm(6, -172, hx, hy, { U: 92, F: 86, w0: 16, w1: 10, k: 0.62, hand, side: o.elbow ?? 1, z: 22, wrist: o.wrist ?? 0 }), i = 3, arms = pr ? chain(a.slice(0, 2), put(pr, hx, hy, 1, { z: 26 }), a.slice(-2)) : a;
    const spine = who === 'bride' ? '-104,-44@8 -122,-104@8 -112,-164@8 -78,-214@8' : who === 'robin' ? '-62,-110 -46,-196' : '-80,-104 -58,-190'; const neck = who === 'vera' ? '34,-226 52,-206 30,-190 -34,-196 -44,-212 -10,-216 40,-196 48,-150!6 34,-108!5 22,-150!6 22,-184' : who === 'robin' ? '18,-222 30,-206!6 24,-192!6 34,-120!5 14,-132!5 16,-196!6' : who === 'lift' ? '30,-214!6 34,-196 28,-176@6 36,-140@6' : '24,-204';
    const lap = who === 'bride' ? '56,-120 44,-60 90,-62 168,-30 196,50 214,138!10 196,146 178,132 160,148 142,134 124,150!8' : `${who === 'photographer' ? '78,-130 84,-70' : '54,-130 46,-60'} 90,-52 152,-38!26 156,40 ${146 + 10 * o.feet},${128 - 8 * o.feet} ${196 + 6 * o.feet},${132 - 26 * o.feet} ${208 + 4 * o.feet},${150 - 24 * o.feet}!8 150,152!10`;
    p = chain(seat, turn(chain(spine, h, neck, arms), o.lean, 0, 0), lap, '190,150');
  }
  return put(p, x, y, k, { flip: o.flip });
}

// ------------------------------------------------------------------ the inspector, standing. Origin: the floor between his feet. About 640 high at k 1, like the butler of film four.
/** o: everything of inspectorHead, and tilt (head, degrees), lean (bow, degrees), hand: [x, y] where his front hand is (from the shoulder), shape: which HAND, back: false if the other arm is not behind him, prop: knots from the wrist, step: 0 to 1, walking. */
export function inspector(x, y, k = 1, o = {}) {
  o = { tilt: 0, lean: 0, hand: [92, 60], shape: 'fist', step: 0, kh: 0.62, ...o }; const h = turn(put(inspectorHead(o), 6, -470, o.kh), o.tilt, 0, -470), b = turn(put(bow, 6, -470, o.kh), o.tilt * 0.4, 0, -470), [hx, hy] = o.hand, st = 34 * sin(o.step * PI * 2);
  const a = o.arms === false ? [] : arm(14, -420, 14 + hx, -420 + hy, { U: 104, F: 96, w0: 19, w1: 12, k: 0.86, hand: o.shape, side: o.elbow ?? 1, wrist: o.wrist ?? 0, z: 34 }), arms = o.prop ? chain(a.slice(0, 3), put(o.prop, 14 + hx, -420 + hy, 1, { z: 34 }), a.slice(-3)) : a;
  const far = o.back === false ? '-66,-330' : '-72,-400 -112,-352^30 -104,-300^40 -52,-292^44 -30,-306!8^44 -56,-318^40 -84,-316^36 -80,-352^30 -58,-392^20';
  const upper = turn(chain('-34,-250!12', `-62,-300 ${far}`, '-54,-432 -36,-462', h, b, '16,-428', arms, '44,-396 54,-330 44,-262!10'), o.lean, 0, -262);
  return put(chain(`${-120 + st},0`, `${-30 + st},-2!10 ${-86 + st},-6!8 ${-46 + st},-28 ${-34 + st * 0.6},-120 -18,-244!10`, '-60,-150 -104,-92!8 -52,-112', upper, `${40 - st * 0.6},-120 ${46 - st},-30 ${84 - st},-10!8 ${40 - st},-2!10 ${170},0`), x, y, k, { flip: o.flip });
}

// ------------------------------------------------------------------ two more who stand. Origin: the floor under them
/** You, in a coat, on your way. About 470 high. step: 0 to 1, one stride. */
export function walker(x, y, k = 1, { step = 0, flip = false, lid = 1, nod = 0 } = {}) { const st = 30 * sin(step * PI * 2); return put(chain(`${-130 + st},0`, `${-24 + st},-2!8 ${-64 + st},-6!8 ${-36 + st},-22 ${-26 + st * 0.5},-116`, '-84,-118!10 -62,-220 -48,-300 -30,-322', turn(put(HEAD.you({ lid }), 0, -326, 0.94), nod, 0, -326), '26,-318 48,-290 56,-230 74,-118!10 -10,-114!8 6,-122!6 14,-240^16 26,-262^20 40,-220^24 44,-150^24 30,-142!8^24 20,-160^20 22,-118!6', `${28 - st * 0.5},-112 ${32 - st},-22 ${68 - st},-8!8 ${28 - st},-2!8 130,0`), x, y, k, { flip }); }
/** Somebody who speaks to a crowd, two thousand years ago: a toga with two folds, one arm raised. About 640 high. talk: 0 or 1; up: how high the arm is, 0 to 1. */
export function orator(x, y, k = 1, { talk = 0, up = 1, lid = 1, flip = false } = {}) { const hx = lerp(190, 214, up), hy = lerp(-360, -600, up); return put(chain('-170,0 -44,-2!10 -96,-8!8 -62,-24 -58,-58!6 -112,-66!10 -96,-240 -88,-390 -46,-476', put(HEAD.orator({ talk, lid }), 0, -482, 1.02), '30,-478 58,-470^20', arm(56, -450, hx, hy, { U: 128, F: 118, w0: 26, w1: 13, k: 0.9, hand: 'open', side: 1, wrist: -20, z: 34 }).slice(1, -1), '74,-404^24 40,-300^24 -30,-250^20 -84,-262!10^16 -20,-226^16 60,-240 104,-160 112,-64!10 60,-60!6 34,-190!8 26,-62!6 -8,-62!6 -30,-180!8 -40,-60!6 36,-56!6 40,-24 84,-8!8 40,-2!10 190,0'), x, y, k, { flip }); }
