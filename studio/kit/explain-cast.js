// Actors with motives: flat figures for a newspaper graphic. A strong coat shape, a face with a nose that shows where they look,
// hands that can hold things. They stand, sit, walk, talk, want things and hand things over.
//
// Every figure is drawn in its own units: a standing adult is about 560 high, the origin is the floor between the feet, and
// everyone faces right (cast() mirrors them). Clothes take theme colours, skin and hair have their own.
import { svg, place, col, box, ease, clamp, lerp, noise } from './core.js';
import { div, attr, css, n1, mix, uid, track } from './explain-base.js';

const SKIN = ['#f4d3b8', '#ecbc98', '#d9a077', '#c18a62', '#a56f4b', '#8a593c', '#714733'], HAIR = ['#201c1e', '#3b2a22', '#5f3d29', '#8d5d36', '#c08f4e', '#7c3220', '#a7a39d'], PAPER = '#fffdf8', COTTON = '#e6eaf0', COTTON2 = '#c9d0db';
// half widths of shoulder, waist and hip; torso and leg length; belly; neck; half width of the arm; size of the head
const BODIES = {
  slim: { sh: 68, wa: 48, hi: 54, to: 184, le: 246, be: 0, ne: 13, ar: 21, hd: 1.07 }, broad: { sh: 96, wa: 74, hi: 66, to: 200, le: 232, be: 3, ne: 4, ar: 27, hd: 1.07 }, round: { sh: 80, wa: 92, hi: 82, to: 200, le: 194, be: 24, ne: 0, ar: 25, hd: 1.1 },
  small: { sh: 63, wa: 53, hi: 57, to: 166, le: 188, be: 4, ne: 6, ar: 21, hd: 1.14 }, tall: { sh: 76, wa: 54, hi: 57, to: 206, le: 276, be: 0, ne: 18, ar: 22, hd: 1.04 }, pear: { sh: 62, wa: 60, hi: 80, to: 182, le: 214, be: 6, ne: 9, ar: 22, hd: 1.09 } };
// what a role wears unless the actor says otherwise
const ROLES = { person: { wear: 'jumper' }, worker: { wear: 'shirt', badge: true }, clerk: { wear: 'waistcoat', hat: 'visor', body: 'small' }, trader: { wear: 'rolled', hat: 'headset', body: 'slim' }, banker: { wear: 'suit', body: 'round' }, boss: { wear: 'double', body: 'broad', hairColor: '#a7a39d' }, builder: { wear: 'vest', hat: 'helmet', body: 'broad' }, robot: {}, institution: {} };
// brow height, brow tilt (inner end up), eye size, smiling eyes, mouth curve, mouth open, head tilt, head lift, shoulders, lean
const FK = ['brow', 'tilt', 'eye', 'smile', 'curve', 'open', 'nod', 'lift', 'shrug', 'lean'];
const FACES = { neutral: [0, 0, 1, 0, 0.35, 0, 0, 0, 0, 0], pleased: [-3, 0, 1, 1, 1, 0, -4, 2, 0, -2], worried: [-4, 1, 1.05, 0, -0.9, 0, 6, -5, 6, 3], surprised: [-11, 0.2, 1.3, 0, 0, 1, -5, 6, 4, -4], cross: [5, -1, 0.95, 0, -0.75, 0, 4, 0, 3, 4] };

const HAIRS = {                                                              // [behind, in front]; head centre at 0,0, chin at 56, crown at -57, nose at 54
  crop: ['', 'M-40,14C-51,-30 -35,-67 6,-67C36,-67 53,-50 49,-28C42,-38 28,-44 12,-43C-4,-42 -14,-37 -18,-27C-20,-18 -20,-8 -21,0L-29,-3C-33,2 -33,12 -30,22Z'],
  part: ['', 'M-40,16C-55,-28 -39,-72 4,-72C40,-74 57,-50 50,-26C44,-39 34,-46 16,-48C2,-49 -8,-45 -14,-36C-19,-25 -20,-10 -21,0L-29,-3C-33,2 -34,14 -31,24Z'],
  quiff: ['', 'M-40,14C-50,-28 -36,-64 -8,-68C2,-88 44,-90 58,-66C62,-56 58,-46 50,-40C42,-45 26,-46 14,-42C0,-39 -14,-35 -18,-24C-20,-14 -20,-6 -21,0L-29,-3C-33,2 -33,12 -30,22Z'],
  bob: ['', 'M-47,40C-62,-22 -46,-73 6,-73C44,-73 60,-48 51,-20C42,-36 24,-45 4,-43C-8,-28 -16,-10 -17,8C-18,24 -14,36 -11,48C-22,58 -41,54 -47,40Z'],
  long: ['M-48,96C-66,30 -62,-73 6,-73C46,-73 60,-46 53,-14L20,-10L-4,96C-14,112 -40,112 -48,96Z', 'M-46,58C-61,-20 -46,-73 6,-73C44,-73 60,-48 51,-20C42,-36 24,-45 4,-43C-9,-28 -17,-10 -17,8C-17,32 -13,58 -18,80C-24,96 -42,90 -46,58Z'],
  bun: ['M-60,-50a26,26 0 1,0 52,0a26,26 0 1,0 -52,0', 'M-41,12C-51,-30 -35,-67 6,-67C37,-67 52,-48 49,-26C39,-38 25,-45 8,-43C-8,-38 -18,-19 -21,0L-29,-3C-33,2 -33,10 -31,19Z'],
  curls: ['M-58,-8a28,28 0 1,0 56,0a28,28 0 1,0 -56,0', 'M-44,20C-62,14 -64,-8 -50,-18C-62,-36 -46,-60 -28,-58C-22,-79 6,-83 16,-71C34,-81 60,-63 52,-45C60,-37 56,-26 50,-23C41,-37 26,-43 10,-42C-6,-38 -18,-22 -20,0L-29,-3C-33,4 -36,14 -34,24Z'],
  bald: ['', 'M-40,-6C-38,-15 -34,-19 -28,-21C-22,-14 -21,-6 -21,0L-29,-3C-33,2 -33,12 -30,24C-38,16 -41,4 -40,-6Z'],
  scarf: ['M-44,72C-66,10 -58,-75 8,-75C46,-75 63,-42 54,-4C56,32 46,64 26,82C4,96 -30,94 -44,72Z', ''] };

const HAND = 'M-9,-13C2,-17 16,-16 24,-9C31,-3 30,8 22,13C12,18 -2,17 -9,13Z', THUMB = 'M0,-12C4,-22 14,-26 17,-21C19,-16 14,-10 9,-8Z', SHOE = 'M-20,1C-22,-10 -20,-22 -14,-27H12C16,-16 34,-14 46,-8C52,-5 52,1 50,1Z';
const pen = to => ({ p: (d, fill, g = to) => { const e = svg('path', { d }, g); e.style.fill = fill; return e; }, c: (cx, cy, r, fill, g = to) => { const e = svg('circle', { cx, cy, r }, g); e.style.fill = fill; return e; },
  l: (d, stroke, w, g = to) => { const e = svg('path', { d, fill: 'none', 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); e.style.stroke = stroke; return e; }, g: (at = to) => svg('g', {}, at) });

/** A tapered sleeve or trouser leg from a to b. */
const limb = (a, ra, b, rb) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), X = Math.sin(d), Y = -Math.cos(d); return `M${n1(a[0] + X * ra)},${n1(a[1] + Y * ra)}L${n1(b[0] + X * rb)},${n1(b[1] + Y * rb)}A${rb},${rb} 0 0 1 ${n1(b[0] - X * rb)},${n1(b[1] - Y * rb)}L${n1(a[0] - X * ra)},${n1(a[1] - Y * ra)}A${ra},${ra} 0 0 1 ${n1(a[0] + X * ra)},${n1(a[1] + Y * ra)}Z`; };
/** Elbow and wrist (or knee and ankle) when two bones reach from p towards q. side 1 bends back and down, -1 forward. */
const reach = (p, q, a, b, side) => { let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; const m = (a + b) * 0.999; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const th = Math.atan2(dy, dx) + side * Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); return [[p[0] + a * Math.cos(th), p[1] + a * Math.sin(th)], [p[0] + dx, p[1] + dy]]; };
/** The same for an arm, whose elbow may point back (1), forward (-1) or anywhere between while it swings from one to the other. */
const armTo = (p, q, a, b, k = 1) => { const A = reach(p, q, a, b, 1); if (k >= 1) return A; const Z = reach(p, q, a, b, -1), u = (k + 1) / 2; return [[lerp(Z[0][0], A[0][0], u), lerp(Z[0][1], A[0][1], u)], A[1]]; };
const hash = str => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** Fill in everything about an actor that was not asked for, from the id, so the same id always gives the same person. */
function look(o, i = 0) {
  const seed = o.seed ?? hash(o.id ?? o.name ?? i) % 7919, r = (k, n) => Math.floor(noise(seed, k * 13 + 5) * n), role = ROLES[o.role || 'person'] || ROLES.person, given = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)), q = { ...role, ...given };
  q.body = BODIES[q.body] ? q.body : ['slim', 'tall', 'pear', 'small', 'round', 'broad'][r(1, 6)]; if (typeof q.skin !== 'string') q.skin = SKIN[q.skin ?? r(2, SKIN.length)];
  q.hair ||= (q.hat === 'helmet' ? ['crop', 'bob', 'long', 'bald'] : ['crop', 'part', 'quiff', 'bob', 'long', 'bun', 'curls', 'bald', 'scarf'])[r(3, q.hat === 'helmet' ? 4 : 9)]; q.hairColor ||= HAIR[SKIN.indexOf(q.skin) > 3 ? r(4, 2) : r(4, HAIR.length)]; q.color ||= ['c1', 'c2', 'c3', 'c4', 'ink-2'][i % 5];
  const soft = ['bob', 'long', 'bun', 'scarf'].includes(q.hair); q.glasses ??= r(5, 4) === 0; q.beard ??= !soft && r(6, 4) === 0; q.moustache ??= !soft && !q.beard && r(7, 5) === 0; return q;
}

/** The parts of the face that move, shared by people and the robot. */
function face(headG, k, ink, brows, mouth = ink) {
  const { l } = pen(headG), eyes = [[12, -9], [35, -9]].map(([x, y]) => ({ x: x * k, y, dot: svg('ellipse', { cx: x, cy: y }, headG), arc: l('', ink, 5.5) })), lips = l('', mouth, 5.5), hole = svg('ellipse', {}, headG); for (const e of eyes) e.dot.style.fill = ink; hole.style.fill = mouth;
  return { eyes, brow: brows && eyes.map(() => l('', brows, 5.5)), draw(q, mx = 25, my = 33) {
    const ey = q.eye * (1 - q.blink), sm = q.smile > 0.5; eyes.forEach((e, i) => { attr(e.dot, 'cx', n1(e.x + q.gaze * 3)); attr(e.dot, 'rx', n1(5 * Math.sqrt(q.eye))); attr(e.dot, 'ry', n1(Math.max(1.1, 7.4 * ey))); css(e.dot, 'opacity', sm ? 0 : 1); attr(e.arc, 'd', sm ? `M${e.x - 7.5},${e.y + 3}Q${e.x},${e.y - 8} ${e.x + 7.5},${e.y + 3}` : '');
      if (this.brow) { const b = e.y - 19 + q.brow, x = e.x + (i ? 2 : -1), inn = b - q.tilt * 6, out = b + q.tilt * 5; attr(this.brow[i], 'd', `M${x - 7.5},${n1(i ? inn : out)}Q${x},${n1(b - 4)} ${x + 7.5},${n1(i ? out : inn)}`); } });
    const o = q.open; css(lips, 'opacity', o > 0.5 ? 0 : 1); css(hole, 'opacity', o > 0.12 ? 1 : 0); attr(hole, 'cx', mx); attr(hole, 'cy', my + 1); attr(hole, 'rx', n1(lerp(9, 7.5, o))); attr(hole, 'ry', n1(10.5 * o)); attr(lips, 'd', `M${mx - 11},${n1(my - q.curve * 3.5)}Q${mx},${n1(my + q.curve * 9)} ${mx + 11},${n1(my - q.curve * 4.5)}`);
  } };
}

/** A person. Returns { g, draw(state), ... } in figure units. */
function person(s, parent, o) {
  const B = BODIES[o.body], g = svg('g', {}, parent), { p, l, c, g: G } = pen(g), X = o.wear, C = col(o.color), dark = mix(o.color, 'ink', 0.74), skin = o.skin, skin2 = `color-mix(in oklab, ${skin} 84%, #4a1d10)`, white = COTTON, white2 = COTTON2, grey = mix('ink', 'bg', 0.64), grey2 = mix('ink', 'bg', 0.76), leg = mix('ink', o.color, 0.84), leg2 = mix('ink', o.color, 0.96), ink = 'var(--fig-ink)';
  const { sh, wa, hi, to } = B, Y0 = -(B.le + to), Yw = Y0 + to * 0.58, Yh = -B.le, sr = sh * 0.85, bx = wa * 0.95 + B.be, fr = sh * 0.27, bare = X === 'rolled' || X === 'vest', pale = X === 'waistcoat' || X === 'rolled', cuffs = X === 'suit' || X === 'double';
  const main = pale ? white : X === 'vest' ? grey : C, tone = pale ? white2 : X === 'vest' ? grey2 : dark, hem = { suit: 44, double: 52, waistcoat: 18, vest: 22, dress: 118, rolled: 8 }[X] ?? 13, fl = X === 'dress' ? 26 : cuffs ? 5 : 1, S1 = [-sh * 0.66, Y0 + 40], S2 = [sr * 0.66, Y0 + 42], arm = to * 0.47, fore = to * 0.43, R = arm + fore;
  const farArm = G(), behind = G(), chairG = G(), legs = G(), body = G(), headG = G(), deskG = G(), nearArm = G();                  // back to front
  // the coat is one confident shape, with one flat shadow down the back
  const coat = `M-20,${Y0 - 4}C-${sh * 0.6},${Y0 + 2} -${sh},${Y0 + 8} -${sh},${Y0 + 46}C-${sh - 4},${Y0 + to * 0.34} -${wa},${Yw - 24} -${wa},${Yw}C-${wa},${Yw + 26} -${hi + fl},${Yh - 10} -${hi + fl},${Yh + hem}H${hi * 0.94 + fl}C${hi * 0.94 + fl + 1},${Yh - 16} ${bx + 2},${Yw + 40} ${bx},${Yw + 6}C${bx - 2},${Yw - 30} ${sr - 2},${Y0 + to * 0.36} ${sr},${Y0 + 46}C${sr},${Y0 + 10} ${sr * 0.7},${Y0 + 4} 24,${Y0 - 4}Z`, id = uid();
  p(coat, main, body); svg('path', { d: coat }, svg('clipPath', { id }, body)); const inn = svg('g', { 'clip-path': `url(#${id})` }, body), back = p(`M-${sh + 9},${Y0 + 60}H-${sh * 0.7}C-${sh * 0.7},${Yw - 30} -${wa * 0.62},${Yw} -${hi * 0.74},${Yh + hem + 4}H-${sh + hi}Z`, tone, inn);
  const V = [fr + 3, Yw - (X === 'double' ? 34 : 14)], tie = o.tie ? col(o.tie) : mix('accent', 'ink', 0.9), seam = (x, y) => l(`M${x},${y}C${x + 5},${Yw + 40} ${x},${Yh} ${x - 13},${Yh + hem}`, tone, 4, inn);
  if (cuffs) {
    p(`M-22,${Y0 - 8}L${V}L38,${Y0 - 8}Z`, white, inn); p(`M${fr - 8},${Y0 + 14}h15l-3,15l12,${V[1] - Y0 - 50}L${V}L${fr - 10},${V[1] - 22}l6,-${V[1] - Y0 - 51}z`, tie, inn); seam(...V);
    p(`M-24,${Y0 - 8}L-38,${Y0 + 34}L-17,${Y0 + 42}L-25,${Y0 + 54}L${V[0]},${V[1] + 3}L-13,${Y0 - 2}Z`, dark, inn); p(`M38,${Y0 - 8}L${sr * 0.86},${Y0 + 32}L${sr * 0.62},${Y0 + 42}L${sr * 0.72},${Y0 + 54}L${V[0]},${V[1] + 3}L32,${Y0 - 2}Z`, dark, inn);
    for (const y of X === 'double' ? [18, 58] : [16, 50]) { c(V[0] - 10, V[1] + y, 5, dark, inn); if (X === 'double') c(V[0] - 42, V[1] + y, 5, dark, inn); } if (X === 'double') p(`M${sr * 0.62},${Y0 + 76}l24,-3l-3,-16l-9,7l-6,-10l-5,11z`, white, inn);
  } else if (X === 'waistcoat') { p(`M-${sh + 6},${Y0 + 26}L-${sh * 0.52},${Y0 - 4}L-20,${Y0 - 6}L${fr},${Yw - 22}L${sr * 0.7},${Y0 - 2}L${sr + 8},${Y0 + 26}V${Yh + hem + 6}H-${sh + 6}Z`, C, inn); inn.appendChild(back); back.style.fill = dark; for (const y of [0, 32, 64]) c(fr - 2 - y * 0.05, Yw - 2 + y, 5, white, inn); l(`M${fr + 1},${Yw - 22}C${fr + 9},${Yw + 20} ${fr + 5},${Yh} ${fr - 4},${Yh + hem}`, dark, 4, inn);
  } else if (X === 'rolled') { p(`M${fr - 7},${Y0 + 24}h13l3,14l9,${to * 0.42}l-12,18l-13,-17l3,-${to * 0.42}z`, C, inn); p(`M-${hi + 20},${Yh - 5}H${hi + 30}V${Yh + 9}H-${hi + 20}Z`, 'var(--ink)', inn);
  } else if (X === 'vest') { const band = '#d9dad6'; p(`M-${sh + 6},${Y0 - 8}H-22L${fr - 2},${Y0 + 56}L34,${Y0 - 8}H${sr + 8}V${Yh + hem + 6}H-${sh + 6}Z`, C, inn); p(`M-${sh * 0.64},${Y0 - 10}h20v${to * 0.56}h-20zM${sr * 0.6},${Y0 - 10}h18v${to * 0.56}h-18zM-${sh + 6},${Yw - 12}H${sh + 40}v22H-${sh + 6}Z`, band, inn); inn.appendChild(back); back.style.fill = dark; back.style.opacity = 0.35; l(`M${fr - 2},${Y0 + 54}V${Yh + hem}`, dark, 4, inn);
  } else if (X === 'shirt') seam(fr, Y0 + 30); else if (X !== 'dress') p(`M-${hi + 40},${Yh + hem - 14}H${hi + 40}v16H-${hi + 40}Z`, dark, inn);
  if (o.badge) { const y = Yw + 12; l(`M-12,${Y0 + 12}L${fr + 6},${y + 2}M32,${Y0 + 12}L${fr + 6},${y + 2}`, ink, 4, inn); p(`M${fr - 10},${y}h33v42h-33z`, white, inn); p(`M${fr - 4},${y + 8}h21v14h-21zM${fr - 4},${y + 28}h21v5h-21z`, ink, inn); }
  // neck, then the collar over it
  const hy = Y0 - B.ne - 50 * B.hd; p(`M-18,${Y0 + 8}C-15,${Y0 - 8} -14,${hy + 34} -14,${hy + 20}H25V${Y0 + 4}C20,${Y0 + 18} -6,${Y0 + 20} -18,${Y0 + 8}Z`, o.hair === 'scarf' ? mix(o.wrap || 'accent', 'ink', 0.74) : skin2, body);
  if (cuffs || pale || X === 'shirt') p(`M-23,${Y0 - 9}C-14,${Y0 + 7} 22,${Y0 + 8} 32,${Y0 - 9}L38,${Y0}L${fr + 17},${Y0 + 27}L${fr},${Y0 + 12}L${fr - 21},${Y0 + 29}L-28,${Y0}Z`, X === 'shirt' ? dark : white2, body); else if (X !== 'vest') p(`M-24,${Y0 - 2}C-18,${Y0 + 25} 25,${Y0 + 26} 33,${Y0 - 2}L25,${Y0 - 3}C20,${Y0 + 14} -12,${Y0 + 13} -17,${Y0 - 3}Z`, X === 'dress' ? 'none' : dark, body);
  if (X === 'waistcoat') p(`M${fr - 3},${Y0 + 16}l-21,-11v24zM${fr - 3},${Y0 + 16}l21,-11v24z`, tie, body); if (cuffs || X === 'rolled') p(`M${fr - 8},${Y0 + 12}h15l-3,13h-9z`, X === 'rolled' ? C : tie, body);
  // head: it turns about the top of the neck
  const [hairBack, hairFront] = HAIRS[o.hair] || HAIRS.crop, wrap = o.hair === 'scarf', hairC = wrap ? col(o.wrap || 'accent') : o.hairColor; if (hairBack) p(hairBack, wrap ? hairC : mix(o.hairColor, '#141012', 0.8), o.hair === 'long' || wrap ? behind : headG);
  p('M-33,-14C-36,-46 -14,-57 8,-57C32,-57 45,-40 45,-16C46,-10 48,-4 52,4C55,11 52,16 45,17C44,30 38,50 20,56C2,60 -20,46 -26,24C-31,14 -33,0 -33,-14Z', skin, headG);
  if (o.beard) p('M-28,2C-26,14 -20,18 -8,18C6,18 14,13 28,14C38,15 44,19 45,18C45,40 36,63 14,63C-10,63 -30,38 -31,6Z', o.hairColor, headG); if (!wrap) p('M-29,-4a10,13 0 1,0 14,12z', skin2, headG);
  const F = face(headG, 1, ink, null, o.beard && HAIR.indexOf(o.hairColor) < 3 ? '#ecd9cd' : ink); if (o.glasses) { const q = svg('g', { fill: 'none', 'stroke-width': 4.5 }, headG); q.style.stroke = ink; svg('circle', { cx: 11, cy: -8, r: 14 }, q); svg('circle', { cx: 38, cy: -8, r: 12 }, q); svg('path', { d: 'M-3,-9L-24,-13M25,-9L26,-9' }, q); }
  l('M44,16C40,19 37,17 36,14', skin2, 5, headG); if (o.moustache) p('M8,27C14,17 24,18 28,22C32,18 40,18 44,24C40,30 32,29 28,27C22,32 14,32 8,27Z', o.hairColor, headG); if (hairFront) p(hairFront, o.hairColor, headG); if (wrap) p('M-37,26C-50,-12 -38,-60 8,-62C39,-62 54,-41 51,-20C41,-41 22,-47 4,-45C-14,-41 -22,-22 -22,0C-22,24 -4,50 18,59C4,80 -26,62 -37,26Z', mix(o.wrap || 'accent', 'ink', 0.82), headG);
  F.brow = F.eyes.map(() => l('', `color-mix(in oklab, ${wrap ? '#201c1e' : o.hairColor} 55%, #17120f)`, 5.5, headG));
  if (o.hat === 'visor') { p('M-36,-34C-30,-54 -10,-60 8,-59C28,-59 42,-48 47,-34L46,-25C24,-37 -10,-38 -37,-23Z', mix('c3', 'ink', 0.72), headG); p('M6,-39C28,-43 62,-37 74,-17C58,-23 34,-27 10,-27Z', mix('c3', 'bg', 0.86), headG); }
  if (o.hat === 'helmet') { p('M-46,-28C-46,-66 -22,-84 8,-84C40,-84 58,-62 58,-32Z', 'var(--fig-hat)', headG); p('M-50,-34H76C78,-26 74,-23 68,-23H-46C-52,-24 -53,-30 -50,-34Z', mix('var(--fig-hat)', '#5a3a00', 0.8), headG); p('M-4,-88H16V-36H-4Z', mix('var(--fig-hat)', '#ffffff', 0.7), headG); }
  if (o.hat === 'headset') { const m = '#8b94a1'; l(o.hair === 'bald' ? 'M-24,2C-42,-36 -18,-63 10,-61' : 'M-24,2C-46,-40 -16,-78 10,-76', m, 8, headG); p('M-36,-10h20a6,6 0 0 1 6,6v20a6,6 0 0 1 -6,6h-20z', m, headG); l('M-22,18C-20,42 -6,50 8,48', m, 5, headG); c(10, 47, 6.5, m, headG); }
  // limbs; the near arm throws a thin shadow on the coat so blue never melts into blue
  const armSet = (at, sleeve, flesh) => [p('', sleeve, at), p('', sleeve, at), p('', bare ? flesh : cuffs ? white : 'none', at), p(THUMB, flesh === skin ? skin2 : flesh, at), p(HAND, flesh, at)], shade = G(inn), sh2 = [l('', tone, 11, shade), l('', tone, 11, shade)], A2 = armSet(farArm, tone, skin2), A1 = armSet(nearArm, main, skin), L2 = [p('', leg2, legs), p('', leg2, legs), p(SHOE, 'var(--ink)', legs)], L1 = [p('', leg, legs), p('', leg, legs), p(SHOE, 'var(--ink)', legs)], T = (B.le - 14) * 0.51, K = (B.le - 14) * 0.497;
  const poses = { rest: { n: [S1[0] - 5, S1[1] + R * 0.985], f: [Math.max(S2[0] + 14, bx - 6), S2[1] + R * 0.97] }, carry: { f: [sr + 42, Yw - 22] }, talk: { f: [sr + 54, Y0 + 104] }, reach: { f: [S2[0] + R * 0.89, S2[1] + R * 0.42] }, desk: { n: [sr + 78, Yw + 12], f: [sr + 104, Yw + 10] },
    worried: { n: [14, hy + 72 * B.hd] }, surprised: { n: [-sh - 30, Y0 - 4, -1], f: [sr + 60, Y0 + 4] }, pleased: { n: [-wa * 0.72, Yw + 42] }, cross: { n: [-wa * 0.72, Yw + 42], f: [bx + 4, Yw + 36, -1] } };
  const draw = q => {
    const ro = q.lean * Math.PI / 180, W = ([x, y]) => { const dy = y + B.le; return [x * Math.cos(ro) - dy * Math.sin(ro), -B.le + x * Math.sin(ro) + dy * Math.cos(ro) + q.bob]; }, tf = `rotate(${n1(-q.lean)} 0 ${-B.le}) translate(0 ${n1(-q.bob)})`;
    attr(body, 'transform', `translate(0 ${n1(q.bob)}) rotate(${n1(q.lean)} 0 ${-B.le})`); attr(shade, 'transform', tf); const H = W([5, Y0 - B.ne + 4]), ht = `translate(${n1(H[0])} ${n1(H[1] - 50 * B.hd - 4 - q.lift)}) rotate(${n1(q.nod + q.lean * 0.4)} 0 50) scale(${B.hd})`; attr(headG, 'transform', ht); attr(behind, 'transform', ht); F.draw(q);
    for (const [L, hip, foot, r, k] of [[L2, [hi * 0.32, q.bob - B.le - 4], q.footF, [hi * 0.46, 23, 17], q.tipF], [L1, [-hi * 0.34, q.bob - B.le - 4], q.footN, [hi * 0.5, 25, 18], q.tipN]]) { const [kn, an] = reach(hip, [foot[0], foot[1] - 18], T, K, -1); attr(L[0], 'd', limb(hip, r[0], kn, r[1])); attr(L[1], 'd', limb(kn, r[1], an, r[2])); attr(L[2], 'transform', `translate(${n1(foot[0])} ${n1(foot[1])}) rotate(${n1(k)} 0 -14)`); }
    for (const [A, S, hand, near] of [[A2, W(S2), q.handF, 0], [A1, W(S1), q.handN, 1]]) {
      const top = [S[0], S[1] - q.shrug], [el, w] = armTo(top, [hand[0], hand[1] + q.bob], arm, fore, hand[2]), an = Math.atan2(w[1] - el[1], w[0] - el[0]), on = d => [w[0] + Math.cos(an) * d, w[1] + Math.sin(an) * d], roll = [lerp(el[0], w[0], 0.14), lerp(el[1], w[1], 0.14)], up = limb(top, B.ar + 3, el, B.ar - 1), low = bare ? limb(el, B.ar - 1, roll, B.ar) : limb(el, B.ar - 1, on(-14), B.ar - 6);
      attr(A[0], 'd', up); attr(A[1], 'd', low); if (near) { attr(sh2[0], 'd', up); attr(sh2[1], 'd', low); } attr(A[2], 'd', bare ? limb(roll, B.ar - 6, w, 12) : cuffs ? limb(on(-13), B.ar - 8, on(-5), B.ar - 8) : ''); const h = `translate(${n1(w[0])} ${n1(w[1])}) rotate(${n1(an * 180 / Math.PI)})${Math.cos(an) < -0.25 ? ' scale(1 -1)' : ''}`; attr(A[3], 'transform', h); attr(A[4], 'transform', h); q[near ? 'gotN' : 'gotF'] = on(16); }
  };
  return { g, draw, poses, wide: Math.max(sh, hi + fl, bx), head: { x: 7, y: hy, r: (o.hat === 'helmet' ? 86 : { quiff: 84, curls: 80, bun: 76, scarf: 78, bald: 62 }[o.hair] || 72) * B.hd }, mouth: [24, hy + 34 * B.hd], skin, legs: true, seat: { deskG, chairG, le: B.le, y: Yw, x: sr, hi } };
}

/** A robot built on the same skeleton: a box head with a dark face, strut limbs, two-finger hands. */
function robot(s, parent, o) {
  const g = svg('g', {}, parent), { p, l, c, g: G } = pen(g), C = col(o.color), dark = mix(o.color, 'ink', 0.74), steel = '#cdd3db', steel2 = '#a4acb7', ink = 'var(--fig-ink)', le = 214, to = 178, Y0 = -(le + to), Yw = Y0 + to * 0.58, Yh = -le, hy = Y0 - 66, S1 = [-46, Y0 + 36], S2 = [44, Y0 + 38], arm = 88, fore = 80, R = arm + fore;
  const farArm = G(), chairG = G(), legs = G(), body = G(), headG = G(), deskG = G(), nearArm = G(), rr = (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;
  p(rr(-20, hy + 40, 40, 40, 4), steel2, body); l(`M-20,${hy + 58}H20`, ink, 4, body); p(`M-62,${Y0}H56a14,14 0 0 1 14,14L58,${Yh - 6}a14,14 0 0 1 -14,12H-52a14,14 0 0 1 -14,-12L-76,${Y0 + 14}a14,14 0 0 1 14,-14z`, C, body); p(`M-62,${Y0}H-40L-34,${Yh + 6}H-52a14,14 0 0 1 -14,-12L-76,${Y0 + 14}a14,14 0 0 1 14,-14z`, dark, body);
  p(rr(-18, Y0 + 34, 70, 52, 6), COTTON, body); l(`M-6,${Y0 + 50}H40M-6,${Y0 + 68}H22`, ink, 5, body); for (const x of [-10, 14, 38]) c(x, Y0 + 116, 7, x === 38 ? 'var(--fig-hat)' : dark, body);
  l(`M-8,${-50}V${-84}`, steel2, 7, headG); c(-8, -90, 11, col('accent'), headG); p(rr(-60, -54, 122, 104, 20), steel, headG); p(rr(-60, -54, 34, 104, 17), steel2, headG); p(rr(-30, -36, 86, 74, 14), ink, headG); c(-44, 0, 15, steel, headG); c(-44, 0, 6, ink, headG); const F = face(headG, 0.96, COTTON, COTTON);
  const strut = (at, tone) => [l('', tone, 19, at), c(0, 0, 14, steel2, at), p('M-12,-13H4V13H-12ZM2,-13C16,-18 28,-14 30,-5L18,-7L6,-5ZM2,13C16,18 28,14 30,5L18,7L6,5Z', '#8b94a1', at)], leg = tone => [l('', tone, 21, legs), c(0, 0, 14, steel2, legs), p('M-26,0V-14C-20,-26 6,-28 16,-22L44,-10V0Z', tone === steel2 ? 'var(--ink)' : mix('ink', 'bg', 0.8), legs)], A2 = strut(farArm, steel2), A1 = strut(nearArm, steel), L2 = leg(steel2), L1 = leg(steel);
  const poses = { rest: { n: [S1[0] - 4, S1[1] + R * 0.97], f: [S2[0] + 16, S2[1] + R * 0.95] }, carry: { f: [112, Yw - 22] }, talk: { f: [118, Y0 + 100] }, reach: { f: [S2[0] + R * 0.89, S2[1] + R * 0.42] }, desk: { n: [144, Yw + 12], f: [170, Yw + 10] }, worried: { n: [10, hy + 66] }, surprised: { n: [-112, Y0 - 10, -1], f: [128, Y0] }, pleased: {}, cross: { n: [-46, Yw + 40] } };
  const draw = q => {
    const ro = q.lean * Math.PI / 180, W = ([x, y]) => [x * Math.cos(ro) - (y + le) * Math.sin(ro), -le + x * Math.sin(ro) + (y + le) * Math.cos(ro) + q.bob]; attr(body, 'transform', `translate(0 ${n1(q.bob)}) rotate(${n1(q.lean)} 0 ${-le})`); const H = W([0, hy]); attr(headG, 'transform', `translate(${n1(H[0])} ${n1(H[1] - q.lift)}) rotate(${n1(q.nod)} 0 50)`); F.draw({ ...q, brow: q.brow * 0.7 + 1 }, 24, 20);
    for (const [L, x, foot, k] of [[L2, 26, q.footF, q.tipF], [L1, -26, q.footN, q.tipN]]) { const hip = [x, q.bob - le], [kn, an] = reach(hip, [foot[0], foot[1] - 16], 100, 98, -1); attr(L[0], 'd', `M${hip.map(n1)}L${kn.map(n1)}L${an.map(n1)}`); attr(L[1], 'transform', `translate(${kn.map(n1)})`); attr(L[2], 'transform', `translate(${n1(foot[0])} ${n1(foot[1])}) rotate(${n1(k)} 0 -14)`); }
    for (const [A, S, hand, near] of [[A2, W(S2), q.handF, 0], [A1, W(S1), q.handN, 1]]) { const top = [S[0], S[1] - q.shrug], [el, w] = armTo(top, [hand[0], hand[1] + q.bob], arm, fore, hand[2]), an = Math.atan2(w[1] - el[1], w[0] - el[0]); attr(A[0], 'd', `M${top.map(n1)}L${el.map(n1)}L${w.map(n1)}`); attr(A[1], 'transform', `translate(${el.map(n1)})`); attr(A[2], 'transform', `translate(${w.map(n1)}) rotate(${n1(an * 180 / Math.PI)})`); q[near ? 'gotN' : 'gotF'] = [w[0] + Math.cos(an) * 20, w[1] + Math.sin(an) * 20]; }
  };
  return { g, draw, poses, wide: 78, head: { x: 2, y: hy, r: 98 }, mouth: [24, hy + 20], legs: true, seat: { deskG, chairG, le, y: Yw, x: 66, hi: 54 } };
}

/** An institution is a building with windows for eyes and doors for a mouth. It never mirrors, so its name stays readable; things leave and arrive by the door. */
function institution(s, parent, o) {
  const g = svg('g', {}, parent), { p, l, c } = pen(g), C = col(o.color), dark = mix(o.color, 'ink', 0.74), wall = `color-mix(in oklab, ${C} 12%, #d0ccc0)`, stone = `color-mix(in oklab, ${C} 7%, #e9e5da)`, stone2 = `color-mix(in oklab, ${C} 16%, #b7b2a4)`, ink = 'var(--fig-ink)', door = [0, -96];
  p('M-214,0H214V-18H-214ZM-184,-36H184V-262H-184Z', stone2); p('M-198,-18H198V-36H-198Z', stone); p('M-150,-36H150V-262H-150Z', wall); p('M-210,-340L0,-428L210,-340Z', C); p('M-150,-340L0,-404L150,-340Z', dark); c(0, -364, 17, COTTON); p('M-214,-328H214V-342H-214Z', dark); p('M-202,-262H202V-328H-202Z', C);
  for (const x of [-170, 170]) { p(`M${x - 19},-46V-252H${x + 19}V-46Z`, stone); p(`M${x - 26},-262h52v12h-52zM${x - 26},-48h52v12h-52z`, stone); l(`M${x + 9},-56V-242`, stone2, 5); }
  const name = svg('text', { x: 0, y: -278, 'text-anchor': 'middle', class: 'fig-sign', 'font-size': clamp(368 / (0.6 * Math.max(4, (o.name || 'Bank').length)), 35, 50) }, g); name.textContent = o.name || 'Bank'; name.style.backgroundColor = C;                            // not painted: it tells the frame checker what the letters stand on
  for (const x of [-94, 94]) { p(`M${x - 32},-128V-196a32,32 0 0 1 64,0V-128Z`, PAPER); p(`M${x - 40},-128h80v11h-80z`, stone2); } const eyes = [-94, 94].map(x => { const e = svg('ellipse', { cx: x, cy: -170 }, g); e.style.fill = ink; return { x, e, arc: l('', ink, 8), brow: l('', dark, 13) }; });
  p('M-52,-36V-152a52,46 0 0 1 104,0V-36Z', dark); p('M-42,-36V-150a42,38 0 0 1 84,0V-36Z', ink); const leaf = [-1, 1].map(k => p('', C)), knob = [-1, 1].map(() => c(0, -92, 5, 'var(--fig-hat)')), d = { n: door, f: door };
  return { g, flat: true, wide: 214, head: { x: 0, y: -214, r: 216 }, mouth: [0, -180], poses: { rest: d, carry: d, talk: d, reach: { f: door }, desk: d, worried: d, surprised: d, pleased: d, cross: d }, draw(q) {
    for (const [i, a] of eyes.entries()) { const sm = q.smile > 0.5, by = -240 + q.brow * 0.7 - (sm ? 2 : 0), k = q.tilt * 9 * (i ? -1 : 1); attr(a.e, 'cx', n1(a.x + (q.dir ?? 1) * 8 + q.gaze * 5)); attr(a.e, 'rx', n1(10 * Math.sqrt(q.eye))); attr(a.e, 'ry', n1(Math.max(1.5, 15 * q.eye * (1 - q.blink)))); css(a.e, 'opacity', sm ? 0 : 1); attr(a.arc, 'd', sm ? `M${a.x - 16},-158Q${a.x},-182 ${a.x + 16},-158` : ''); attr(a.brow, 'd', `M${a.x - 36},${n1(by + k)}L${a.x + 36},${n1(by - k)}`); }
    const u = 1 - 0.8 * clamp(Math.max(q.open, q.door ?? 0)); leaf.forEach((e, i) => { const v = i ? 1 : -1; attr(e, 'd', `M${v * 42},-36V-150Q${v * 40},-176 ${n1(v * 42 * (1 - u * 0.6))},${n1(-150 - 34 * u)}L${n1(v * 42 * (1 - u))},${n1(-150 - 38 * u)}V-36Z`); attr(knob[i], 'cx', n1(v * (42 * (1 - u) + 10))); css(knob[i], 'opacity', u > 0.5 ? 1 : 0); }); q.gotF = q.gotN = door; } };
}

/** Chair behind the legs, desk in front of the lap, seen from the side. Returns how far the sitter comes down. */
function desk(z) {
  const { p, l } = pen(z.deskG), c = pen(z.chairG), up = z.le * 0.42, top = z.y + up + 34, x = z.x * 0.5, seat = up - z.le + z.hi * 0.42, wood = mix('ink', 'bg', 0.86); c.l(`M-${z.hi + 26},${n1(z.y + up - 10)}L-${z.hi + 14},${n1(seat)}H34M0,${n1(seat)}V-14M-46,-6L0,-20L46,-6`, wood, 14);
  p(`M${x},${n1(top)}h340v17h-340z`, 'var(--ink)'); p(`M${x + 296},${n1(top + 17)}h24V0h-24z`, wood); p(`M${x + 24},${n1(top + 17)}h15V0h-15z`, wood); l(`M${x + 118},${n1(top - 6)}H${x + 232}`, '#8b94a1', 11); l(`M${x + 236},${n1(top - 8)}L${x + 268},${n1(top - 104)}`, '#a4acb7', 11); return up;
}

/** Nobody stands dead still: they blink, breathe and shift their weight, each at their own moment. */
const idle = (q, t, seed) => { const when = noise(seed, Math.floor((t + seed) / 3.3)) * 2.4 + 0.3 - ((t + seed) % 3.3); q.blink = clamp(1 - Math.abs(when) / 0.075); q.shrug += Math.sin(t * 1.7 + seed) * 1.3; q.nod += Math.sin(t * 0.9 + seed) * 0.7; return q; };
const KIND = { robot, institution }, draft = (s, g, q) => (KIND[q.role] || person)(s, g, q);
const still = { blink: 0, gaze: 0, bob: 0, footN: [-28, 0], footF: [22, -6], tipN: 0, tipF: 0 }, mood = m => Object.fromEntries(FK.map((k, i) => [k, FACES[m][i]]));

/** One still figure, for a room, a slot or a drawing. Returns its element.
 *    figure(s, { id: 'Priya', role: 'clerk', x: 700, y: 860, size: 0.9, face: 'left', mood: 'pleased' });
 *  options: as an actor in cast() (desk: true sits), plus mood: 'neutral' | 'pleased' | 'worried' | 'surprised' | 'cross', pose: 'carry' | 'talk' | 'reach' | { n: [x, y], f: [x, y] } (near and far hand, in figure units), live: false (true: blinks and breathes), parent */
export function figure(s, { x = 960, y = 860, size = 1, face: dir = 'right', mood: m = 'neutral', pose: ps, desk: sits, live, parent, ...o } = {}) {
  const q = look(o), el = svg('svg', { class: 'fig', width: 1, height: 1 }, parent || s.world), a = draft(s, svg('g', {}, el), q), sit = sits && a.seat, P = a.poses, H = typeof ps === 'object' ? ps : P[ps], base = P[sit ? 'desk' : 'rest']; attr(a.g.parentNode, 'transform', `scale(${(dir === 'left' && !a.flat ? -1 : 1) * size} ${size})`); el.style.left = x + 'px'; el.style.top = y + 'px';
  const Q = { ...mood(m), ...still, ...(sit && { bob: desk(a.seat), footN: [70, 0], footF: [104, -6] }), dir: dir === 'left' ? -1 : 1, handN: H?.n || P[m]?.n || base.n, handF: H?.f || P[m]?.f || base.f }, seed = hash(o.id ?? o.name ?? 0) % 977; a.draw({ ...Q }); if (live) s.onFrame(t => a.draw(idle({ ...Q }, t, seed))); el.figure = a; return el;
}

// ------------------------------------------------------------------ things that change hands: drawn round 0,0, about 90 across
const GOLD = '#e2a62b', CARD = '#d3a873', THINGS = {
  doc(d, C, t) { d.p('M-38,-52H18L38,-32V52H-38Z', PAPER); d.p('M18,-52V-32H38Z', COTTON2); d.l('M-38,-52H18L38,-32V52H-38ZM18,-52V-32H38', 'var(--fig-ink)', 5); d.l('M-20,-16H20M-20,6H20', 'var(--fig-ink)', 5); d.l('M-20,28H4', C, 7); return ['paper-slide', 26, -40]; },
  letter(d, C) { d.p('M-52,-34H52V34H-52Z', PAPER); d.l('M-52,-34H52V34H-52ZM-52,-34L0,8L52,-34', 'var(--fig-ink)', 5); d.c(0, 8, 9, C); return ['paper-slide', 40, -20]; },
  coin(d, C, t) { d.c(0, 0, 37, '#a8741a'); d.c(0, -2, 34, GOLD); d.l('M-22,-2a22,22 0 1,0 44,0a22,22 0 1,0 -44,0', '#a8741a', 4); t(0, 13, 42, '#5c3d05', '£'); return ['coin', 22, -28]; },
  cash(d) { const g = '#3f8f6b'; for (const y of [14, 0, -14]) { d.p(`M-56,${y - 24}H56V${y + 24}H-56Z`, y < 0 ? '#58ac85' : g); d.l(`M-56,${y + 24}H56`, '#275e46', 4); } d.c(0, -14, 14, '#275e46'); d.p('M-10,-38H10V38H-10Z', '#275e4655'); return ['paper-stack', 44, -14]; },
  box(d, C, t, label) { d.p('M-50,-40H50V42H-50Z', CARD); d.p('M-50,-40H50V-18H-50Z', '#b98c58'); if (label) t(0, 26, 40, '#4a3216', label); else d.p('M-10,-40H10V-2H-10Z', '#f0dcb8'); return ['thump', 34, -46]; },
  key(d) { d.l('M-34,0a17,17 0 1,0 34,0a17,17 0 1,0 -34,0M0,0H50M36,0V18M50,0V22', '#b98216', 12); return ['latch', 24, -8]; },
  card(d, C, t, label) { d.p('M-62,-40a9,9 0 0 1 9,-9H53a9,9 0 0 1 9,9V40a9,9 0 0 1 -9,9H-53a9,9 0 0 1 -9,-9Z', C); if (label) t(0, 14, 40, '#fffdf8', label); else { d.p('M-46,-22h24v18h-24z', GOLD); d.l('M-46,24H20', '#fffdf8', 6); } return ['paper-flip', 46, -26]; },
  ticket(d, C, t, label = '1') { const w = Math.max(66, label.length * 13 + 30), e = `M-${w},-38H${w}V-14a14,14 0 0 0 0,28V38H-${w}V14a14,14 0 0 0 0,-28Z`; d.p(e, PAPER); d.l(e, 'var(--fig-ink)', 5); t(0, 15, 42, 'var(--fig-ink)', label); return ['paper-slide', w - 14, -24]; },
};

/** A hand-cut balloon round (cx, cy) with half sizes a and b. tip: where the tail ends; left out: no tail. */
function balloon(cx, cy, a, b, seed, tip) {
  const at = th => { const c = Math.cos(th), s = Math.sin(th), k = (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (-1 / 3); return [cx + a * k * c, cy + b * k * s]; }, gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); let from = 0, to = 2 * Math.PI, base;
  if (tip) {                                                                 // the tail leaves the edge that faces the speaker, near the point above or beside the head
    const beside = Math.abs(tip[1] - cy) < b, X = clamp(tip[0], cx - a * 0.62, cx + a * 0.62), half = clamp(b * 0.4, 20, 30); let th = beside ? (tip[0] > cx ? 0 : Math.PI) : 0; if (!beside) { let best = 1e9; for (let i = 1; i < 90; i++) { const v = i / 90 * Math.PI * (tip[1] > cy ? 1 : -1), e = Math.abs(at(v)[0] - X); if (e < best) { best = e; th = v; } } }
    base = at(th); from = to = th; while (gap(at(from), base) < half) from += 0.01; while (gap(at(to), base) < half) to -= 0.01; to += 2 * Math.PI;
  }
  const F = Array.from({ length: 181 }, (_, i) => at(lerp(from, to, i / 180))), S = [0]; for (let i = 1; i < F.length; i++) S.push(S[i - 1] + gap(F[i], F[i - 1])); const N = Math.round(clamp(S.at(-1) / 62, 10, 34)), T = []; let j = 0;
  for (let i = 0; i <= N; i++) { const L = S.at(-1) * i / N; while (j < F.length - 2 && S[j + 1] < L) j++; const p = F[Math.min(j + (L > S[j] ? 1 : 0), F.length - 1)], w = (noise(seed, i % N + 3) - 0.5) * 5 * (tip && (i === 0 || i === N) ? 0 : 1), d = gap(p, [cx, cy]); T.push([p[0] + (p[0] - cx) / d * w, p[1] + (p[1] - cy) / d * w]); }
  const n = T.length, q = i => (tip ? T[clamp(i, 0, n - 1)] : T[((i % (n - 1)) + n - 1) % (n - 1)]); let d = `M${T[0].map(n1)}`; for (let i = 0; i < n - 1; i++) { const [p0, p1, p2, p3] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)},${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)},${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])},${n1(p2[1])}`; }
  if (tip) { const L = gap(tip, base) || 1, k = Math.min(14, L * 0.16) * (noise(seed, 91) > 0.5 ? 1 : -1), X = -(tip[1] - base[1]) / L * k, Y = (tip[0] - base[0]) / L * k, mid = (p, u) => [n1(lerp(p[0], tip[0], 0.5) + X * u), n1(lerp(p[1], tip[1], 0.5) + Y * u)]; d += `Q${mid(T[n - 1], 1)} ${tip.map(n1)}Q${mid(T[0], 1)} ${T[0].map(n1)}`; } return d + 'Z';
}

/** Actors with motives. They stand on a floor, look at each other, talk, want things, hand things over and react.
 *    const c = cast(s, { actors: [{ id: 'mia', name: 'Mia', role: 'worker', x: 470 }, { id: 'tom', name: 'Tom', role: 'trader', x: 1450 }] });
 *    c.want('mia', 'a high price', 'Mia wants').say('mia', 'Ninety', '#offer').react('tom', 'worried', 'does not like it').hand('mia', 'doc', 'tom', 'changes hands');
 *  actor:   id, name, role: 'person' | 'worker' | 'clerk' | 'trader' | 'banker' | 'builder' | 'boss' | 'robot' | 'institution', x, y, face: 'left' | 'right' | another id,
 *           desk: true (sits at one), size: 1, mood, at (enters then; left out: there from the start), color, and any of body: 'slim' | 'broad' | 'round' | 'small' | 'tall' | 'pear',
 *           skin: 0 to 6 or a colour, hair: 'crop' | 'part' | 'quiff' | 'bob' | 'long' | 'bun' | 'curls' | 'bald' | 'scarf', hairColor, beard, moustache, glasses,
 *           wear: 'jumper' | 'shirt' | 'suit' | 'double' | 'waistcoat' | 'rolled' | 'vest' | 'dress', hat: 'visor' | 'helmet' | 'headset', badge, tie. What is left out follows from the id.
 *  options: floor (y of their feet), size: 1.12, names: true, ground: true, avoid: [selectors or boxes that balloons keep off], parent, sfx: true
 *  say:     (id, words, at, { hold, until, place: 'up' | 'left' | 'right', size: 56, w: 460 })    a new line by the same actor closes the last one, and so does an answer that needs its place
 *  want:    (id, goal, at, { until, place, size: 46, w: 200 })                             a thought that stays
 *  move:    (id, x, y or null, at, { dur, face })     walks there           hand: (id, thing, toId, at, { label, color })   thing: 'doc' 'letter' 'coin' 'cash' 'box' 'key' 'card' 'ticket'
 *  react:   (id, 'surprised' | 'worried' | 'pleased' | 'cross' | 'neutral', at, { hold })    dim: (ids, at)   focus: (ids, at)   all: (at)   turn: (id, 'left' | 'right' | id, at)
 *  enter, leave: (id, at, { from | to: 'left' | 'right' })   walks on from, or off to, that side of the frame
 *  Balloons find their own place and keep every face clear, and so do things that are handed past somebody. With no such place, or a speaker outside the frame, the checker reports it. */
export function cast(s, { actors = [], floor, size = 1.12, names = true, ground = true, avoid = [], parent, sfx = true } = {}) {
  const n = actors.length, FLOOR = floor ?? (names ? s.H > s.W ? 1380 : 850 : s.H > s.W ? 1440 : 890), root = div('cast', '', parent || s.world), list = [], by = {}, lines = [], items = []; place(root, { x: 0, y: 0 });
  const get = id => { if (!by[id]) s.fail(`cast: no actor "${id}". There are: ${Object.keys(by).join(', ')}`); return by[id]; }, L = { under: div('cast-l', '', root), men: div('cast-l', '', root), things: svg('svg', { class: 'fig', width: 1, height: 1 }, root), talk: div('cast-l', '', root) };
  actors.forEach((o, i) => {
    const q = look(o, i), x0 = o.x ?? s.W * (i + 0.5) / n, el = svg('svg', { class: 'fig', width: 1, height: 1 }, L.men), g = svg('g', {}, el), fig = draft(s, g, q), P = fig.poses, m = o.mood || 'neutral', sit = !!(o.desk && fig.seat), base = sit ? 'desk' : P[m] ? m : 'rest', hand = k => { const v = P[base][k] || P[sit ? 'desk' : 'rest'][k]; return [track(s, v[0]), track(s, v[1]), track(s, v[2] ?? 1)]; };
    const a = by[o.id ?? i] = { id: o.id ?? i, o, q, el, fig, sit, k: size * (o.size ?? 1), seed: hash(o.id ?? i) % 977, x: track(s, x0), y: track(s, o.y ?? FLOOR), on: track(s, o.at === undefined ? 1 : 0), dim: track(s, 1), dir: track(s, 1), mood: FK.map((_, j) => track(s, FACES[m][j])), n: hand('n'), f: hand('f'), talk: track(s, 0), carry: track(s, 0), out: track(s, 0), hop: track(s, 0), door: track(s, 0), walks: [], says: [], st: {} };
    if (sit) a.up = desk(fig.seat); if (o.at !== undefined) { const t0 = s.at(o.at); a.on.to(1, t0, 0.35, 'enter'); if (sfx) s.sfx('pop-low', t0, { gain: -8 }); } list.push(a);
    if (ground && !fig.flat) { a.shade = div('cast-g', '', L.under); place(a.shade, { w: 2.5 * fig.wide * a.k + (sit ? 300 * a.k : 0), h: 13 * a.k }); } if (names && o.name && !fig.flat) a.tag = div('cast-n', o.name, L.under);
  });
  const side = (a, f) => (f === 'left' ? -1 : f === 'right' ? 1 : by[f] ? Math.sign(by[f].x.at(0) - a.x.at(0)) || 1 : a.x.at(0) <= s.W / 2 ? 1 : -1); for (const a of list) a.dir = track(s, a.dir0 = side(a, a.o.face));
  const face = (a, d, t0) => { if (!a.fig.flat && Math.sign(a.dir.at(t0 + 0.2)) !== d) a.dir.to(d, t0, 0.18, 'inout'); }, to = (id, b, t0) => { const d = Math.sign(b.x.at(t0 + 0.3) - id.x.at(t0 + 0.3)); if (d) face(id, d, t0); };
  const pose = (a, name, t0, d = 0.3) => { const P = a.fig.poses, r = P[a.sit ? 'desk' : 'rest'], v = P[name] || {}; for (const k of ['n', 'f']) { const h = v[k] || r[k]; [h[0], h[1], h[2] ?? 1].forEach((u, j) => a[k][j].to(u, t0, d, 'move')); } };
  const walk = (a, x, y, t0, dur, turn = true) => { const x0 = a.x.at(t0), y0 = a.y.at(t0), D = Math.hypot(x - x0, y - y0); if (D < 1) return t0; dur ??= clamp(D / 430 / a.k ** 0.5, 0.5, 4); const d = Math.sign(Math.round(x - x0)); if (d && turn) face(a, d, t0 - 0.12); a.x.to(x, t0, dur, 'sine.inOut'); a.y.to(y, t0, dur, 'sine.inOut'); a.walks.push({ t0, t1: t0 + dur, x0, y0, D, back: d !== Math.sign(a.dir.at(t0 + 0.2)) });
    if (sfx && a.fig.legs) { const steps = Math.min(9, Math.round(D / (118 * a.k))); for (let i = 0; i < steps; i++) s.sfx('knock', t0 + dur * (0.5 - Math.cos(Math.PI * (i + 0.7) / steps) / 2) * 0.98, { gain: -20, rate: 1.3 }); } return t0 + dur; };
  const step = (a, t) => {                                                   // a walk is a function of the distance covered, so a planted foot stays where it is on the floor
    const w = a.walks.find(v => t > v.t0 && t < v.t1), q = a.st; q.footN = [a.sit ? 70 : -28, 0]; q.footF = [a.sit ? 104 : 22, -6]; q.tipN = q.tipF = 0; q.swing = 0; q.bob = a.sit ? a.up : 0; if (!w || !a.fig.legs || a.sit) return;
    const d = Math.hypot(a.x.at(t) - w.x0, a.y.at(t) - w.y0) / a.k, D = w.D / a.k, S = Math.min(250, D), u = clamp(Math.min(d, D - d) / 70), amp = u * u * (3 - 2 * u); for (const [k, r, o] of [['N', -28, 0.5], ['F', 22, 0]]) { const p = (d / S + o) % 1, st = p < 0.5, x = st ? lerp(S / 4, -S / 4, p * 2) : lerp(-S / 4, S / 4, ease('sine.inOut')(p * 2 - 1)), up = st ? 0 : Math.sin(Math.PI * (p * 2 - 1)); q['foot' + k] = [lerp(r, (w.back ? -x : x), amp), (k === 'F' ? -4 : 0) - up * 26 * amp]; q['tip' + k] = st ? 0 : (p < 0.72 ? 26 : -14) * up * amp; }
    q.bob = -Math.abs(Math.cos(2 * Math.PI * d / S)) * 7 * amp + 5 * amp; q.swing = Math.sin(2 * Math.PI * d / S + Math.PI / 2) * amp; q.stride = amp;
  };
  const drawActor = (a, t) => {
    const q = a.st, F = a.fig, on = a.on.at(t), tk = a.talk.at(t), ca = a.carry.at(t), out = a.out.at(t), d = a.dir.at(t); FK.forEach((k, j) => { q[k] = a.mood[j].at(t); }); step(a, t); css(a.el, 'opacity', (on * a.dim.at(t)).toFixed(3)); css(a.el, 'display', on > 0.002 ? 'block' : 'none');
    idle(q, t, a.seed); q.gaze = 0; q.dir = a.dir.at(t); q.bob -= a.hop.at(t) * 20; const going = q.stride || 0; q.lean += 4 * going; q.stride = 0; q.door = a.door.at(t);
    const ln = a.says.find(v => t >= v.t0 && t < v.t0 + v.voice); if (ln) { const e = clamp((t - ln.t0) / 0.1) * clamp((ln.t0 + ln.voice - t) / 0.12), m = 0.5 + 0.32 * Math.sin(t * 27 + a.seed) + 0.2 * Math.sin(t * 41); q.open = Math.max(q.open * (1 - e), e * clamp(m)); q.nod += e * Math.sin(t * 9) * 1.6; }
    const P = F.poses, N = a.n.map(v => v.at(t)), Fh = a.f.map(v => v.at(t)), mixTo = (h, v, w) => (w > 0 && v ? [lerp(h[0], v[0], w), lerp(h[1], v[1], w), lerp(h[2], v[2] ?? 1, w)] : h); N[0] -= q.swing * 46 * (1 - ca * 0.3); let f = [Fh[0] + q.swing * 46, Fh[1], Fh[2]]; const beat = tk ? Math.sin(t * 6.3 + a.seed) * 7 : 0; f = mixTo(f, [P.talk.f[0] + beat, P.talk.f[1] - beat * 1.2], tk); f = mixTo(f, P.carry.f, ca); f = mixTo(f, [P.reach.f[0], P.reach.f[1] + (a.low || 0)], out); q.handN = N; q.handF = f;
    const X = a.x.at(t), Y = a.y.at(t) + (1 - on) * 46, sx = (F.flat ? 1 : Math.abs(d) < 0.07 ? 0.07 * (d < 0 ? -1 : 1) : d) * a.k; F.draw(q); css(a.el, 'transform', `translate(${n1(X)}px,${n1(Y)}px)`); attr(F.g.parentNode, 'transform', `scale(${sx.toFixed(4)} ${a.k})`);
    a.grip = [X + sx * q.gotF[0], Y + a.k * q.gotF[1]]; a.at = [X, Y]; if (a.shade) { css(a.shade, 'transform', `translate(${n1(X - (1.25 * F.wide + (a.sit && d < 0 ? 300 : 0)) * a.k)}px,${n1(a.y.at(t) - 6 * a.k)}px)`); css(a.shade, 'opacity', (on * a.dim.at(t)).toFixed(3)); } if (a.tag) { css(a.tag, 'transform', `translate(${n1(X)}px,${n1(a.y.at(t) + 18)}px) translateX(-50%)`); css(a.tag, 'opacity', (on * a.dim.at(t) * (1 - going)).toFixed(3)); }
  };
  // ---- things
  const own = (it, t) => { let o = null; for (const h of it.hops) if (t >= h.t0) o = h; return o; };
  const drawItem = (it, t) => {
    const h = own(it, t); css(it.g, 'display', h ? 'inline' : 'none'); if (!h) { for (const th of it.thumbs.values()) css(th, 'display', 'none'); return; } const p = clamp((t - h.t0 - h.wait) / (h.t1 - h.t0 - h.wait)), e = ease('inout')(p), A = h.from.grip, B = h.to.grip, lift = Math.min(110, Math.abs(B[0] - A[0]) * 0.14, ...h.past.map(([X, Y]) => { const v = (X - A[0]) / (B[0] - A[0] || 1); return v > 0.04 && v < 0.96 ? (lerp(A[1], B[1], v) - Y) / Math.sin(Math.PI * v) : 1e9; })), up = u => [u.fig.flat ? 0 : it.off[0] * u.k, u.fig.flat ? 0 : it.off[1] * u.k], ua = up(h.from), ub = up(h.to), born = h.first && !h.from.fig.flat ? clamp((t - h.t0) / 0.16) : 1, gone = h.to.fig.flat ? clamp((1 - p) / 0.25) : 1, out = h.from.fig.flat && h.first ? clamp(p / 0.2) : 1;
    const k = lerp(h.from.k, h.to.k, e) * Math.min(ease('out')(born), gone, out), st = it.stack * (p >= 1 ? 1 : p); const x = lerp(A[0] + ua[0] * Math.sign(h.from.dir.at(t)), B[0] + ub[0] * Math.sign(h.to.dir.at(t)), e) + st * 16, y = lerp(A[1] + ua[1], B[1] + ub[1], e) - Math.sin(Math.PI * e) * lift - st * 14; attr(it.g, 'transform', `translate(${n1(x)} ${n1(y)}) rotate(${n1(Math.sin(Math.PI * e) * 9 * Math.sign(B[0] - A[0] || 1))}) scale(${Math.max(0.001, k).toFixed(3)})`); css(it.g, 'opacity', (lerp(h.from.dim.at(t), h.to.dim.at(t), e) * (k < 0.01 ? 0 : 1)).toFixed(3));
    for (const [w, th] of it.thumbs) { const hold = !w.fig.flat && ((h.to === w && p >= 1) || (h.from === w && p <= 0)); css(th, 'display', hold && born >= 1 ? 'inline' : 'none'); if (hold) { const g = w.grip, sg = Math.sign(w.dir.at(t)); attr(th, 'transform', `translate(${n1(g[0] - 10 * sg * w.k)} ${n1(g[1] + 3 * w.k)}) scale(${n1(sg * 100) / 100 * w.k} ${w.k})`); css(th, 'opacity', w.dim.at(t).toFixed(3)); } }
  };
  // ---- balloons: every candidate place is scored against heads, bodies, other balloons and the edge of the frame
  const headAt = (a, t) => { const F = a.fig, sg = F.flat ? 1 : Math.sign(a.dir.at(t)) || 1; return { x: a.x.at(t) + sg * F.head.x * a.k, y: a.y.at(t) + (F.head.y + (a.sit ? a.up : 0)) * a.k, r: F.head.r * a.k, sg }; }, hit = (p, q) => Math.max(0, Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y)), tall = s.H > s.W, safe = { x: 48, y: tall ? 200 : 48, r: s.W - 48, b: s.H - (tall ? 420 : 140) };
  const frame = (l, H) => ({ x: clamp(H.x + l.off[0], safe.x + l.a, safe.r - l.a), y: clamp(H.y + l.off[1], safe.y + l.b, safe.b - l.b) });
  const settle = () => {
    for (const it of items) for (const h of it.hops) {                        // what is handed over passes below the faces of those in between, and is held lower where one of them is short
      const tm = (h.t0 + h.t1) / 2, near = list.filter(c => c !== h.from && c !== h.to).map(c => ({ ...headAt(c, tm), k: c.k })); h.past = near.map(H => [H.x, H.y + H.r + 62 * H.k]);
      for (const [u, v] of [[h.from, h.to], [h.to, h.from]]) { if (u.fig.flat) continue; const f = u.fig.poses.reach.f, d = Math.sign(v.x.at(tm) - u.x.at(tm)) || 1, X = d * u.x.at(tm) + f[0] * u.k; for (const [i, H] of near.entries()) if (d * H.x + H.r > X - 10 && d * H.x - H.r < X + (2 * it.off[0] + 20) * u.k) u.low = clamp((h.past[i][1] - u.y.at(tm)) / u.k - f[1] - it.off[1], u.low || 0, 110); }
    }
    const taken = avoid.map(v => ({ ...box(s, v), t0: -1, t1: 1e9 })); for (const a of list) { a.says.sort((p, q) => p.t0 - q.t0); for (const kind of ['say', 'want']) { const v = lines.filter(l => l.a0 === a && l.kind === kind).sort((p, q) => p.t0 - q.t0); v.forEach((l, i) => { if (v[i + 1]) l.t1 = Math.min(l.t1, v[i + 1].t0 - 0.02); }); } }
    for (const l of [...lines].sort((p, q) => (p.kind === q.kind ? p.t0 - q.t0 : p.kind === 'want' ? -1 : 1))) {
      const want = l.kind === 'want', fit = w0 => { l.tx.style.width = 'max-content'; l.tx.style.maxWidth = w0 + 'px'; const sp = [...l.tx.children], w = Math.max(...sp.map(e => e.offsetLeft + e.offsetWidth)) - Math.min(...sp.map(e => e.offsetLeft)) + 2, h = l.tx.offsetHeight; Object.assign(l, { tw: Math.ceil(w), a2: w / 2, h2: h / 2, a: w / 2 / 0.86 + 14, b: h / 2 / 0.66 + 4 }); return h; };
      const H = headAt(l.a0, l.t0 + 0.2), T = [l.t0 + 0.1, (l.t0 + Math.min(l.t1, l.t0 + 6)) / 2, Math.min(l.t1, l.t0 + 6)], sg = H.sg, free = name => !l.place || l.place === name; let best = null, tall0 = 0; if (H.x < 0 || H.x > s.W) s.fail(`cast: "${l.a0.id}" speaks from outside the frame (x ${Math.round(H.x)} of ${s.W})`);
      for (const [step, wide] of (want ? [1] : [1, 1.5, 2.1]).entries()) {
        const h = fit(l.w * wide); if (step && h >= tall0) continue; tall0 = h; const up = -(H.r + (want ? 84 : 46) + l.b), X = H.r + (want ? 74 : 62) + l.a, C = [];
        if (free('up')) for (const f of [0.34, 0, -0.34, 0.62, -0.62, 0.86, -0.86]) C.push([sg * f * l.a, up, Math.abs(f - (want ? -0.34 : 0.34)) * 10 + (want ? 14 : 0)]);
        for (const [v, name] of [[1, 'right'], [-1, 'left']]) if (free(name)) { const back = v !== sg; for (const dy of [-0.5, -1.1, 0.1]) C.push([v * X, dy * H.r - l.b * 0.3, (want ? (back ? 0 : 20) : back ? 28 : 22) + Math.abs(dy + 0.5) * 4]); if (want) C.push([v * (l.a + H.r * 0.55), -H.r * 0.9 - l.b, back ? 5 : 24]); }
        for (const [dx, dy, cost] of C) {
          let c = cost + step * 9, hid = 0; l.off = [dx, dy];
          for (const t of T) {
            const G = headAt(l.a0, t), z = frame(l, G), B = { x: z.x - l.a, y: z.y - l.b, w: 2 * l.a, h: 2 * l.b }; c += (Math.abs(z.x - G.x - dx) + Math.abs(z.y - G.y - dy)) * 0.05;
            for (const a of list) { if (a.on.at(t) < 0.5 && a.o.at !== undefined) continue; const Q = headAt(a, t), pad = 8, face = hit(B, { x: Q.x - Q.r - pad, y: Q.y - Q.r - pad, w: 2 * (Q.r + pad), h: 2 * (Q.r + pad) }); if (face > 0.06 * (2 * Q.r) ** 2) { hid++; c += 5000 + face / 10; } else if (face) c += 150 + face / 30; if (!a.fig.flat) c += hit(B, { x: Q.x - a.fig.wide * a.k, y: Q.y + Q.r, w: 2 * a.fig.wide * a.k, h: a.y.at(t) - Q.y - Q.r }) / 900; }
            for (const q of taken) if (q.t0 < l.t1 && q.t1 > l.t0) { let z2 = q; if (q.l) { const y = frame(q.l, headAt(q.l.a0, t)); z2 = { x: y.x - q.l.a - 8, y: y.y - q.l.b - 8, w: 2 * q.l.a + 16, h: 2 * q.l.b + 16 }; } const over = hit(B, z2); if (over) c += q.l && !want ? (q.l.kind === 'want' ? 26 + over / 400 : 60 + over / 200) : 90 + over / 40; }
          }
          if (!best || c < best.c) best = { c, hid, off: [dx, dy], w0: l.w * wide };
        }
      }
      fit(best.w0); l.tx.style.width = l.tw + 'px';
      l.off = best.off; taken.push({ l, t0: l.t0, t1: l.t1 }); if (best.hid) s.fail(`cast: no room for "${l.tx.textContent}" that keeps every face clear. Move the actors apart, make them smaller or shorten the line`);
      if (!want) for (const v of lines) if (v !== l && v.off && v.t0 < l.t1 && v.t1 > l.t0 && T.some(t => { const p = frame(l, headAt(l.a0, t)), q = frame(v, headAt(v.a0, t)); return Math.abs(p.x - q.x) < l.a + v.a - 6 && Math.abs(p.y - q.y) < l.b + v.b - 6; })) { if (v.kind === 'want') v.mute.push([l.t0, l.t1]); else if (l.t0 - v.t0 > 0.4) v.t1 = Math.min(v.t1, l.t0 + 0.06); }      // a thought steps back while somebody talks over it, an older line gives way to the answer
    }
  };
  const drawLine = (l, t) => {
    const on = t >= l.t0 && t < l.t1; css(l.el, 'display', on ? 'block' : 'none'); if (!on || !l.off) return; const p = clamp((t - l.t0) / 0.24), out = clamp((l.t1 - t) / 0.12), H = headAt(l.a0, t), z = frame(l, H), k = ease('snap')(p), dx = clamp(H.x + H.sg * 14 * l.a0.k, z.x - l.a * 0.7, z.x + l.a * 0.7) - H.x, dy = z.y - H.y, d = Math.hypot(dx, dy) || 1, over = Math.abs(z.x - H.x) < l.a, R = H.r + (l.kind === 'want' ? 20 : 14), tip = over ? [H.x + dx * R / Math.max(d, 1) * 0.6, H.y + Math.sign(dy) * Math.sqrt(Math.max(1, R * R - (dx * R / d * 0.6) ** 2))] : [H.x + Math.sign(z.x - H.x) * (H.r + 16), H.y + 26 * l.a0.k];
    if (l.kind === 'say') attr(l.path, 'd', balloon(z.x, z.y, l.a, l.b, l.seed, tip)); else { attr(l.path, 'd', balloon(z.x, z.y, l.a, l.b, l.seed)); const e = [clamp(tip[0], z.x - l.a * 0.7, z.x + l.a * 0.7), z.y + (over ? Math.sign(tip[1] - z.y) * l.b : 0)]; if (!over) e[0] = z.x + Math.sign(tip[0] - z.x) * l.a; l.dots.forEach((c, i) => { const f = [0.2, 0.55, 0.86][i]; attr(c, 'cx', n1(lerp(e[0], tip[0], f))); attr(c, 'cy', n1(lerp(e[1], tip[1], f))); css(c, 'opacity', p > [0.5, 0.25, 0][i] ? 1 : 0); }); }
    css(l.tx, 'left', n1(z.x - l.a2) + 'px'); css(l.tx, 'top', n1(z.y - l.h2) + 'px'); css(l.el, 'transformOrigin', `${n1(tip[0])}px ${n1(tip[1])}px`); css(l.el, 'transform', `scale(${Math.max(0.01, k).toFixed(3)})`); css(l.tx, 'opacity', k > 0.92 ? 1 : 0); const still = l.mute.reduce((k, [u, v]) => Math.min(k, 1 - clamp((t - u + 0.14) / 0.14) * clamp((v + 0.16 - t) / 0.16)), 1); css(l.el, 'opacity', (clamp(p * 5) * out * still * l.a0.dim.at(t) * l.a0.on.at(t)).toFixed(3));
  };
  const speak = (kind, id, words, at, { hold, until, place: pl, size: fs = kind === 'say' ? 56 : 46, w = kind === 'say' ? 460 : 200 } = {}) => {
    const a = get(id); if (!a) return; const t0 = s.at(at), n2 = String(words).replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length, seed = hash(words) % 997, el = div('cast-b ' + kind, '', L.talk), g = svg('svg', { class: 'fig', width: 1, height: 1 }, el), l = { a0: a, kind, el, t0, seed, w, place: pl, mute: [], voice: Math.min(2.6, 0.25 + 0.3 * n2), t1: until !== undefined ? s.at(until) : kind === 'want' && !hold ? 1e9 : t0 + (hold ?? Math.max(1.7, 0.36 * n2 + 1)) };
    l.path = svg('path', {}, g); if (kind === 'want') { g.style.color = mix(a.q.color, 'bg', 0.2); l.dots = [13, 9, 5.5].map(r => svg('circle', { r }, g)); } l.tx = div('cast-t', String(words).split(/\s+/).map((v, i) => `<span style="rotate:${((noise(seed, i) - 0.5) * (kind === 'say' ? 2.4 : 1.2)).toFixed(2)}deg;translate:0 ${((noise(seed, i + 40) - 0.5) * 4).toFixed(1)}px">${v}</span>`).join(' '), el); l.tx.style.fontSize = fs + 'px'; if (kind === 'want') l.tx.style.backgroundColor = g.style.color;
    lines.push(l); if (kind === 'say') { a.says.push(l); if (!a.fig.flat && !a.sit) { a.talk.to(1, t0 - 0.05, 0.25, 'out'); a.talk.to(0, Math.min(l.t1, t0 + l.voice + 0.2), 0.4, 'inout'); } } if (sfx) s.sfx(kind === 'say' ? 'pop' : 'pop-low', t0, { gain: -5 });
  };
  s.after(settle); s.onFrame(t => { for (const a of list) drawActor(a, t); for (const it of items) drawItem(it, t); for (const l of lines) drawLine(l, t); });
  const ids = v => [].concat(v).map(get).filter(Boolean), c = { el: root, actors: by, head: (id, t) => headAt(get(id), t),
    say: (id, words, at, o) => { speak('say', id, words, at, o); return c; }, want: (id, goal, at, o) => { speak('want', id, goal, at, o); return c; },
    move: (id, x, y, at, { dur, face: f } = {}) => { const a = get(id); if (!a) return c; const t0 = s.at(at), t1 = walk(a, x ?? a.x.at(t0), y ?? a.y.at(t0), t0, dur); if (f) face(a, by[f] ? Math.sign(by[f].x.at(t1) - a.x.at(t1)) || 1 : f === 'left' ? -1 : 1, t1 - 0.1); return c; },
    enter: (id, at, { from = 'left', dur } = {}) => { const a = get(id); if (!a) return c; const t0 = s.at(at), x = a.x.at(t0), off = from === 'left' ? -220 * a.k : s.W + 220 * a.k; a.x = track(s, off); a.on = track(s, 1); walk(a, x, a.y.at(t0), t0, dur); const d = a.dir0; if (d !== (from === 'left' ? 1 : -1)) face(a, d, a.walks.at(-1).t1 - 0.05); return c; },
    leave: (id, at, { to: out = 'right', dur } = {}) => { const a = get(id); if (a) walk(a, out === 'left' ? -240 * a.k : s.W + 240 * a.k, a.y.at(s.at(at)), s.at(at), dur); return c; },
    turn: (id, d, at) => { const a = get(id), t0 = s.at(at); if (a) by[d] ? to(a, by[d], t0) : face(a, d === 'left' ? -1 : 1, t0); return c; },
    react: (id, m, at, { hold } = {}) => { for (const a of ids(id)) { if (!FACES[m]) { s.fail(`cast: no mood "${m}". There are: ${Object.keys(FACES).join(', ')}`); return c; } const go = (name, t0) => { FACES[name].forEach((v, j) => a.mood[j].to(v, t0, 0.22, 'out')); pose(a, name, t0); }, t0 = s.at(at); go(m, t0); if (m === 'surprised' && !a.sit) { a.hop.to(1, t0, 0.12, 'out'); a.hop.to(0, t0 + 0.12, 0.14, 'in'); } if (hold) go('neutral', t0 + hold); if (sfx) s.sfx({ surprised: 'blip', worried: 'pop-low', cross: 'thump', pleased: 'pop' }[m] || 'tick', t0, { gain: -9 }); } return c; },
    hand: (id, thing, toId, at, { label, color } = {}) => {
      const a = get(id), b = get(toId); if (!a || !b) return c; const t0 = s.at(at), far = Math.abs(a.x.at(t0) - b.x.at(t0)), wait = 0.3, t1 = t0 + wait + clamp(far / 1250, 0.38, 0.95); let it = items.find(i => i.kind === thing && i.hops.length && i.hops.reduce((p, q) => (q.t0 > p.t0 ? q : p)).to === a && i.hops.every(h => h.t1 <= t0)); const first = !it;
      if (first) { const g = svg('g', {}, L.things), d = pen(g), C = col(color || a.q.color); if (typeof thing === 'string' && !THINGS[thing]) { s.fail(`cast: no thing "${thing}". There are: ${Object.keys(THINGS).join(', ')}`); return c; } const text = (x, y, fz, fill, tx) => { const e = svg('text', { x, y, 'text-anchor': 'middle', 'font-size': fz, class: 'fig-num' }, g); e.style.fill = fill; e.textContent = tx; }; const [snd, ox, oy] = typeof thing === 'function' ? (thing(g), [null, 30, -30]) : THINGS[thing](d, C, text, label); it = { kind: thing, g, hops: [], thumbs: new Map(), stack: 0, snd, off: [ox, oy] }; items.push(it); }
      for (const w of [a, b]) if (!it.thumbs.has(w)) { const th = svg('path', { d: 'M-4,10C-10,2 -4,-6 4,-8C14,-11 24,-8 25,-2C26,4 18,6 12,6C10,12 2,16 -4,10Z' }, L.things); th.style.fill = w.fig.skin || '#8b94a1'; it.thumbs.set(w, th); }
      it.hops.push({ from: a, to: b, t0, t1, wait, first, past: [] }); it.stack = 0; const other = items.filter(i => i !== it && i.hops.length && i.hops.reduce((p, q) => (q.t0 > p.t0 ? q : p)).to === b).length; it.stack = other; to(a, b, t0 - 0.12); to(b, a, t0 - 0.05);
      a.out.to(1, t0, 0.28, 'move'); a.out.to(0, t0 + wait + 0.18, 0.34, 'move'); if (!first) a.carry.to(0, t0 + wait, 0.2); b.out.to(1, t0 + 0.14, 0.3, 'move'); b.carry.to(1, t1 - 0.15, 0.2, 'out'); b.out.to(0, t1 + 0.06, 0.34, 'move'); for (const u of [a, b]) if (u.fig.flat) { u.door.to(1, u === a ? t0 : t1 - 0.45, 0.22); u.door.to(0, u === a ? t0 + wait + 0.35 : t1 + 0.05, 0.25); }
      if (sfx) { s.sfx('whoosh-soft', t0 + wait - 0.05, { gain: -12 }); if (it.snd) s.sfx(it.snd, t1 - 0.03, { gain: -2 }); } return c; },
    dim: (v, at, o = 0.28) => { for (const a of ids(v)) a.dim.to(o, at, 0.22, 'out'); return c; }, focus: (v, at, o = 0.28) => { const k = ids(v); for (const a of list) a.dim.to(k.includes(a) ? 1 : o, at, 0.22, 'out'); return c; }, all: at => { for (const a of list) a.dim.to(1, at, 0.22, 'out'); return c; } };
  return c;
}
