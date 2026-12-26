// keys: two questions for your boss, out loud; the box with a tick; the dark, and one lamp; somebody goes home; the harbour.
import { clamp, lerp } from 'kit';
import { stage, chain, put, back, tick, lampAt, pushing, EASE, FPS } from '../wire.js';
import { HEAD, inspector, turn, walker } from '../people.js';
import { THINGS } from '../bus.js';
import { bead, paper, CARD, PRINT } from '../things.js';
import { slip } from '../ticket.js';
import { room, bite, round, mid } from '../ride.js';
import { arc, at, reach, AI, pen, bubble, bunch } from '../props.js';
import { form } from './tell.js';
import { orange } from './marked.js';
import { blink, sway, mouth, ss, ramp } from '../acting.js';
import { sounds, BED } from '../sound.js';
const { sin, cos, PI, max, min, floor, abs } = Math;
/** The office at night: the AI has the keys. swing: degrees. */
export const keeper = (x, y, h, swing) => chain(AI(x, y, h)), hook = h => [110 * h / 330, 0.345 * h];
/** The harbour at night: teal, and one window that has light. */
export const HARBOUR = { cast: [0.5, 0.7], soft: 0.08, lit: [255, 214, 120], dim: [24, 70, 86], sun: [-0.35, -0.5, 0.79], deep: 0.95, relief: 0.8 };

export default s => {
  const w = stage(s, 'dusk'), fx = sounds(s), T = (p, o) => s.at(p, o), on = ['bride', 'ruth', 'photographer', 'orange', 'robin', 'vera'], M = mid(6);
  // ---- something green has stuck to his heel
  { const a = w.shot(0, 'Before you write', { cam: { x: 4400, y: 505, zoom: 1.13 } }); room(a, { from: 4, to: 9, on, outside: ['depot', 'tree', 'house', 'lamp', 'depot', 'house', 'tree', 'house'], at0: 260, hang: t => 5 * sin(t * 2) });
    const X = t => 4760 + 150 * (1 - ss(tick(t) / 0.6)), st = t => t < 0.6 ? tick(t) / 0.6 : 0; paper(a, 1900, 84, t => ({ x: X(t) + 96, y: 846, rot: 1.0, z: 12 }), { col: [206, 228, 208], print(g) { g.strokeStyle = 'rgba(16,88,66,.85)'; g.lineWidth = 5; g.setLineDash([9, 8]); for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(40 + i * 160, 0); g.lineTo(40 + i * 160, 84); g.stroke(); } g.setLineDash([]); g.fillStyle = 'rgba(16,88,66,.75)'; for (let i = 0; i < 12; i++) { g.fillRect(66 + i * 160, 22, 70, 12); g.fillRect(66 + i * 160, 50, 44, 12); } } });
    a.wire({ color: 'blue', z: 50 }).is(0, t => chain('6200,890^0', back(inspector(X(t), 890, 1.14, { flip: true, lid: blink(t + 0.7, 9), step: st(t), tilt: 4 + (mouth(s, t) ? 2 : 0), smile: mouth(s, t) ? 1 : 0.5, shape: 'open', wrist: -8, hand: [160, -6] })), '4500,890^0')); fx.stop(0, "It's got dark"); fx.play('perforation', 0.12, { gain: -14 }); }
  // ---- before you write it in the box: the pen goes away again
  { const a = w.shot('Before you write', 'you ask your boss', { cam: { x: 940, y: 800, zoom: 2.05 } }), t0 = a.a, off = T('in the box') + 0.12; form(a, { x: 520, y: 34, rot: -2, z: 14 }); a.wire({ z: 60, front: true }).is(0, t => { const e = EASE.in(clamp((t - off) / 0.45)), j = 5 * sin(t * 13) + 3 * sin(t * 21); return e >= 1 ? null : pen(760 + j + 420 * e, 838 + 0.5 * j - 760 * e, 0.9, 6 * e, 0); }); fx.play('rub', off, { gain: -16 }); }
  // ---- you ask your boss two things
  const which = s.words.at(s.words.findIndex((x, i) => /which/i.test(x.w) && /two/i.test(s.words[i + 1]?.w)) + 1).e + 0.35, bossAt = [1560, 940, 3.3], meAt = [360, 940, 3.3];
  const pair = (t, o = {}) => chain('-60,950^0 200,948', turn(put(HEAD.you({ lid: blink(t, 5) }), ...meAt), o.me ?? 0, meAt[0], meAt[1]), '560,952 960,956 1360,952', turn(put(back(HEAD.boss({ lid: o.lid ?? blink(t, 8) })), ...bossAt, { flip: true }), o.boss ?? 0, bossAt[0], bossAt[1]), '1760,948 1960,950^0');
  const B1 = [600, 770, 650, 90, 430, 270], B2 = [612, 778, 850, 420, 430, 270], bubbles = chain(bubble(...B1), bubble(...B2));
  { const a = w.shot('you ask your boss', which, {}), t0 = a.a, two = T('two things') - 0.05, out = T('Out loud'); a.sunlight({ x: 420, y: -200, w: 1300, h: 1050, cols: 2, slope: -0.12 }); a.wire().is(0, t => pair(t, { me: 2 * sin(t * 5) * (mouth(s, t) ? 1 : 0) }));
    a.wire({ z: 16 }).is(0, pushing(bubbles, [[two, 0.5], [two + 0.42, 1]], { dur: 0.42, tip: 90 })).shake(out, { size: 12, waves: 6, speed: 7, calm: 3 }); fx.bend(two, 3, 0.4); fx.bend(two + 0.42, 3, 0.4); fx.play('rub', out, { gain: -11, rate: 1.4 }); }
  // ---- and there they hang, empty. A street lamp goes on
  { const a = w.shot(which, 'Do you use', { cam: { x: 4150, y: 440, zoom: 1.9 } }), g = which + 1.15; room(a, { from: 5, to: 7, on, outside: '2000,566 3990,566 4270,566 4270,300 4286,262 4326,262 4334,300!5 4290,300!5 4330,316!5 4350,296 4340,244 4280,240 4256,300 4258,566!6 5200,566', hang: t => 4 * sin(t * 1.8), pose: { vera: t => ({ nod: -5 * ramp(t, g + 0.3, 0.4), lid: t > g && t < g + 0.2 ? 0.3 : blink(t, 7) }) } });
    a.paint('under', (g2, t) => { const n = floor((t - g) * FPS + 1e-3); if (n < 0 || n === 1 || n === 3) return; g2.save(); g2.beginPath(); g2.rect(3840, 176, 540, 420); g2.clip(); g2.fillStyle = 'rgba(255,226,150,.95)'; g2.beginPath(); g2.arc(4310, 316, 74, 0, 7); g2.fill(); g2.fillStyle = 'rgba(255,240,190,.95)'; g2.beginPath(); g2.arc(4310, 316, 40, 0, 7); g2.fill(); g2.restore(); }); fx.tick(g, -14, 1.5); }
  // ---- the two questions
  { const a = w.shot('Do you use', s.on('#punch') + 0.62, {}); a.sunlight({ x: 420, y: -220, w: 1500, h: 1150, cols: 2, slope: -0.12 }); a.wire().is(0, t => chain('-60,1000^0 60,998', turn(put(HEAD.you({ lid: blink(t, 5) }), 215, 985, 3.9), 3 * (mouth(s, t) ? 1 : 0), 215, 985), '400,1002 1960,1006^0')); a.wire({ z: 12 }).is(0, '500,790^10 560,640 640,470 700,330 720,240'); a.wire({ z: 12 }).is(0, '506,800^10 590,760 680,720 760,690');
    slip(a, 'Do you use AI|yourself?', { cue: 'Do you use', x: 620, y: 64, w: 1200, h: 350, size: 164, rot: -1.4, z: 30, pad: 56, from: 'right' }); const last = slip(a, 'And when I do,|shall I tell you?', { cue: 'And when I do', x: 700, y: 462, w: 1200, h: 340, size: 150, rot: 1, z: 40, pad: 56, from: 'right' }); bite(a, fx, last, 'tell', 1004, 150, 150, { from: 62 }); fx.play('card', T('Do you use') - 0.32, { gain: -7 }); fx.play('card', T('And when I do') - 0.32, { gain: -7 }); }
  // ---- it's got dark
  { const dark = s.on('dark') - 0.02, a = round(w, s, fx, 'tell', s.on('#punch') + 0.62, 'Up to now', { heads: 7, hold: 0.5, back: 0.6 }); w.light(dark, lampAt([620, 660, 250], 1250)); fx.play('lamp', dark, { gain: -5 }); }
  // ---- up to now you were always there
  { const a = w.shot('Up to now', 'you asked', { light: lampAt([330, 760, 215], 1250) }), up = T('always there') - 0.05; a.wire({ z: 34 }).is(0, t => chain('-60,930^0 500,934', turn(put(HEAD.you({ lid: lerp(0.35, 1, ramp(t, up, 0.2)) }), 800, 920, 3.7), lerp(9, -2, ramp(t, up, 0.25)), 800, 920), '1000,934 1960,930^0')); }
  // ---- you asked, you looked, and you pressed Send: one wire
  { const a = w.shot('you asked', 'So what if', { light: lampAt([470, 720, 230], 1200) }), look = T('you looked') - 0.05, one = T('the one who') - 0.25, press = s.on('Send') - 0.02; const Q = '-60,930^0 500,926 760,922 800,880 762,846 722,884 762,922 806,890 790,760^30 780,650 860,560 980,460 1000,320 900,200 740,180 620,270 600,380@10^50', E = `-60,930^0 200,900 360,700 440,520!10 660,330 920,270 1180,330 1400,520!10 1180,700 920,760 660,700 450,528!10 640,520 ${arc(920, 512, 172, 180, 540, { step: 18, f: '^40' })} ${arc(920, 512, 66, 180, 520, { step: 26, f: '^50' })}`, H = q => put(chain('-1300,-70 -240,-44 -60,-22', '0,-13 12,-24 30,-28 40,-20!7 30,-14!6 96,-12!7 98,-1!7 46,2!6 54,12 42,22 18,22 0,13', '-60,24 -240,48 -1300,80'), 830, 470 + 30 * q, 3.3, { rot: 26, z: 40 });
    const dn = t => t < press - 0.17 ? 0 : t < press - 0.08 ? -0.5 : t < press + 0.25 ? 1 : 0.3; a.wire({ z: 6 }).is(0, Q).to(look, E, 0.5, { how: 'right', spread: 0.8 }).to(one, t => H(dn(t)), 0.55, { how: 'all' }); fx.bend(a.a, 2, 0.2, -8); fx.bend(look, 5, 0.5, -7); fx.bend(one, 5, 0.5, -8);
    const key = paper(a, 520, 270, t => { const e = EASE.out(clamp((t - one - 0.1) / 0.35)); return e <= 0 ? { show: false } : { x: 1000, y: 640 + 700 * (1 - e) + 26 * max(0, dn(t)), rot: -1, z: 64 - 48 * max(0, dn(t)) }; }, { r: 34 }); key.text('Send', "left:0;top:56px;width:520px;text-align:center;font:800 156px/1 'Archivo';font-stretch:80%"); fx.play('key-enter', press, { gain: -3 }); }
  // ---- and if you go home, and leave it the keys?
  { const a = w.shot('So what if', 'Next stop', { light: lampAt([980, 520, 250], 1300) }), t0 = a.a, go = T('you go home') - 0.15, thr = T('leave it') - 0.02, land = thr + 0.42, X = t => 830 - 1000 * clamp((t - go) / 2.0) ** 1.25, A = [1180, 900, 470], hk = [A[0] + 110 * 470 / 330, 900 - 0.36 * 470]; a.wire({ z: 26 }).is(0, t => chain('-900,900^0', back(walker(X(t), 900, 1.28, { flip: true, step: (tick(t) - go) * 1.7, nod: 0 })), '1120,900', AI(...A), '1960,900^0').sort(() => 0));
    a.wire({ z: 60, front: true }).is(0, t => { if (t < thr) { const x = X(t); return bunch(x - 48, 640, 0.62, 10 * sin(t * 9)); } const e = clamp((tick(t) - thr) / 0.42), x0 = X(thr) - 48; return e < 1 ? bunch(lerp(x0, hk[0], e), lerp(640, hk[1], e) - 470 * sin(e * PI) * 0.9, lerp(0.62, 1.0, e), 0) .map(p => p) : bunch(hk[0], hk[1], 1.0, sway(t, land, 26)); }); fx.play('key-turn', land, { gain: -6 }); fx.play('steps', go, { gain: -12 }); }
  s.music(BED, T('Next stop') - 0.1, { gain: -15, fade: 0.3, section: 'B' });
  // ---- the harbour
  const night = (a, rect) => { a.shade([rect], { deep: 1, soft: 3 }); };
  { const a = w.shot('Next stop', "One window's", { light: HARBOUR }), t0 = a.a; night(a, [[1258, 470], [1330, 470], [1330, 562], [1258, 562]]); a.wire({ color: 'pale', z: 4 }).is(0, chain('-60,800^0', put(THINGS.house, 60, 800, 1.7), put(THINGS.depot, 380, 800, 1.35), put(THINGS.house, 900, 800, 1.5), '1130,800', put('0,0 0,-420!8 130,-520!8 260,-420!8 260,0!6 200,0!6 200,-108!6 150,-108!6 150,0!6', 1170, 800), put(THINGS.church, 1500, 800, 1.5), '1960,800^0'));
    a.wire({ color: 'pale', z: 4 }).is(0, '1258,470!5 1330,470!5 1330,562!5 1258,562!5 1258,474!5 1294,472!3 1294,560'); a.wire({ color: 'pale', z: 16 }).is(0, t => chain('-60,930^0 200,926 420,932', put(THINGS.boat, 560, 930 + 5 * sin(t * 1.9), 1.7, { rot: 2.2 * sin(t * 1.5) }), '900,936 1040,930', put(THINGS.boat, 1180, 934 + 5 * sin(t * 1.9 + 2), 1.35, { rot: 2.4 * sin(t * 1.5 + 2) }), '1500,934 1620,930', '1640,930!6 1640,720!6 1700,720!6 1700,930!6', '1960,932^0'));
    a.wire({ color: 'pale', z: 26 }).is(0, t => { const b = 3 * sin(t * 2.2); return `1650,718 1664,690!4 1660,718 1600,700 1570,660 1586,${622 - b} 1640,${598 - b} 1700,${606 - b} 1744,${628 - b} 1772,${600 - b}!6 1748,${648 - b} 1716,${686 - b * 0.5} 1684,700 1682,718`; }); a.wire({ color: 'pale', z: 4 }).is(0, arc(300, 190, 66, 0, 366, { step: 18 })); fx.play('gull', t0 + 0.15, { gain: -12 }); fx.play('amb-harbour', t0, { gain: -14 }); }
  // ---- one window's still lit
  { const a = w.shot("One window's", null, { light: HARBOUR, cam: { x: 960, y: 560, zoom: 0.66 } }), t0 = a.a, r = [[460, 305], [1420, 305], [1420, 777], [460, 777]]; night(a, r); a.wire({ color: 'pale', z: 8 }).is(0, chain('-900,1190^0 -200,1190', '-190,1186!10 -190,-60!14 940,-420!16 2070,-60!14 2070,1186!10', '2400,1190^0 3200,1190')); a.wire({ color: 'pale', z: 10 }).is(0, '-900,300^0 -200,298 440,300!10 440,297!12 1428,297!12 1428,786!12 452,786!12 452,302!10 940,300!6 940,782!6 1428,790 2070,800 3200,810^0'); a.wire({ color: 'pale', z: 6 }).is(0, arc(180, 100, 74, 0, 368, { step: 18 }));
    a.glide({ x: 960, y: 540, zoom: 1 }, t0 + 0.25, 1.0); s.musicStop(s.dur - 0.45, { fade: 0.35 }); }
};
