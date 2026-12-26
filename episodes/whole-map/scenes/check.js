// check: three places in an answer; the tent; the word "fine"; the museum, and the feelers.
import { clamp, lerp } from 'kit';
import { stage, bent, chain, put, back, LIGHT, moved, tick, EASE, smooth, FPS } from '../wire.js';
import { HEAD, sit, inspector, bust, turn } from '../people.js';
import { bus, street } from '../bus.js';
import { bead, paper, COL } from '../things.js';
import { strip } from '../ticket.js';
import { room, bite, round, word } from '../ride.js';
import { arc, at } from '../props.js';
import { blink, rock, sway, mouth, ss, ramp } from '../acting.js';
import { sounds, BED } from '../sound.js';
const { sin, cos, PI, max, min, floor } = Math;

/** An answer, as a sheet: a heading and three paragraphs of grey lines. pen: which lines it has (0 to 1). */
export const answer = (g, w = 900, { seed = 3, rows = 13, gap = 46, x = 80, y = 150, ink = 'rgba(29,35,51,.72)' } = {}) => { g.fillStyle = 'rgba(29,35,51,.92)'; g.fillRect(x, 66, w * 0.42, 24); g.fillStyle = ink; for (let i = 0; i < rows; i++) { const last = i === 3 || i === 8 || i === rows - 1, u = last ? 0.42 + 0.2 * Math.abs(sin(i * 7 + seed)) : 0.92 + 0.08 * sin(i * 5 + seed); g.fillRect(x, y + i * gap + (i > 3 ? 30 : 0) + (i > 8 ? 30 : 0), (w - 2 * x) * min(1, u), 13); } };
/** The two rolled feelers of the insect that sits on a capital I. */
export const feelerI = (x, y, h = 560, k = 1) => { const roll = (d) => { const o = [], b = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = PI / 2 + PI * 0.12 + u * PI * 3.1, r = lerp(150, 26, u) * k; o.push([x + d * (150 * k * 1.0 + 40 + r * cos(a) * -1 - 20), y - h - 190 * k + r * sin(a)]); b.push([x + d * (150 * k + 40 + (r + 9) * cos(a) * -1 - 20), y - h - 190 * k + (r + 9) * sin(a)]); } return [...o.map(p => at(p[0], p[1], '^30')), ...b.reverse().map(p => at(p[0], p[1], '^30'))]; }; const w = 74 * k, s = 150 * k; return chain(`${x - s},${y}!8 ${x - s},${y - 34}!8 ${x - w},${y - 44}!14 ${x - w},${y - h + 44}!14 ${x - s},${y - h + 34}!8 ${x - s},${y - h}!8 ${x - 34},${y - h}!10`, ...roll(-1), `${x - 14},${y - h - 4}!8 ${x + 14},${y - h - 4}!8`, ...roll(1), `${x + 34},${y - h}!10 ${x + s},${y - h}!8 ${x + s},${y - h + 34}!8 ${x + w},${y - h + 44}!14 ${x + w},${y - 44}!14 ${x + s},${y - 34}!8 ${x + s},${y}!8`); };

export default s => {
  const w = stage(s, 'check'), fx = sounds(s), T = (p, o) => s.at(p, o), on = ['bride'];
  // ---- he is there at once
  { const a = w.shot(0, "There's an answer", { cam: { x: 1120, y: 470, zoom: 1.13 } }); room(a, { from: 0, to: 2, on, outside: ['tent', 'bush', 'tent', 'tent', 'post', 'tent'], at0: 130, pose: { bride: t => ({ swing: t * 2.2, nod: t > 2 ? -4 : 0 }) } });
    const hello = T('Here he is'); a.wire({ color: 'blue', z: 50 }).is(0, t => { const e = clamp((t - hello) / 0.25) * (1 - clamp((t - hello - 0.75) / 0.25)); return chain('2300,890^0', back(inspector(1660, 890, 1.2, { flip: true, lid: blink(t, 9), tilt: t < hello ? 6 : 0, lean: t < hello ? 5 : 0, smile: mouth(s, t) ? 1 : 0.4, shape: e > 0.5 ? 'fist' : 'open', wrist: e > 0.5 ? 0 : -14, hand: [lerp(172, 86, e), lerp(-24, -122, e)], cap: e > 0.9 ? -4 : 0 })), '1400,890^0'); }); fx.stop(0, 'So now you know'); }
  // ---- an answer that looks finished: with a bow
  { const a = w.shot("There's an answer", 'In which three', {}), t0 = a.a, bow = T('looks finished') - 0.05; a.sunlight({ x: 200, y: -420, w: 1500, h: 1050, cols: 2 }); paper(a, 860, 800, t => { const e = clamp((t - t0) / 0.3); return { x: 520, y: 80 + 900 * (1 - EASE.out(e)), rot: -1.5, z: 14 }; }, { print: g => answer(g, 860) });
    const F = '490,890!16 480,70!16 1410,46!16 1420,880!16 484,900!10 500,900', tied = '-60,900^0 480,900 484,520!10^20 900,512^24 760,420!40^36 660,470!40^40 900,512^44 1040,380!40^40 1130,470!40^40 930,512@14^50 1080,640!16^44 1030,650!16^44 920,524^40 800,660!16^40 860,672!16^36 960,530^24 1416,506!10^20 1420,900 1960,900^0';
    a.wire({ front: true }).is(0, chain('-60,900^0', F, '1430,904 1960,900^0')).to(bow, tied, 0.5, { how: 'middle', lift: 40 }); fx.play('card', t0, { gain: -8 }); fx.bend(bow, 5, 0.5, -5); }
  // ---- his head comes in from the side
  { const a = w.shot('In which three', 'before you send it', { cam: { x: 960, y: 540, zoom: 1 } }), t0 = a.a; a.sunlight({ x: -260, y: -560, w: 1500, h: 1150, cols: 2 }); a.wire({ color: 'blue', z: 60 }).is(0, t => { const e = EASE.out(clamp((t - t0) / 0.5)), q = ss(clamp((t - T('three places') + 0.1) / 0.5)); return back(put(bust({ lid: blink(t, 4), smile: mouth(s, t) ? 0.9 : 0.4, tilt: -13 * q }), 1290 + 500 * (1 - e), 800, 2.05, { flip: true })); }); fx.play('rub', t0, { gain: -14 }); }
  // ---- and waits. Only the bus rocks
  { const a = w.shot('before you send it', 'The very first', { cam: { x: 960, y: 540, zoom: 1 } }), q = T('before you send it'); room(a, { from: 0, to: 2, on, outside: ['tent', 'bush', 'tent', 'tent', 'post', 'tent'], at0: 130, hang: t => 5 * sin(t * 1.9) * Math.exp(-0.12 * (t - q)), pose: { bride: t => ({ swing: t * 1.9, lean: 7, nod: 5 + 2 * sin(t * 1.9) }) } });
    paper(a, 860, 800, { x: 966, y: 470, rot: 3, k: 0.42, z: 30 }, { print: g => answer(g, 860) }); a.wire({ z: 34 }).is(0, '952,474!12 1330,494!12 1314,834!12 940,812!12 950,466');
    a.wire({ color: 'blue', z: 50 }).is(0, t => chain('2300,890^0', back(inspector(1640, 890, 1.16, { flip: true, lid: blink(t, 9), tilt: -9, smile: 0.5, shape: 'hold', hand: [152, 34] })), '1400,890^0')); }
  // ---- the three places
  { const a = w.shot('The very first', s.on('#punch') + 0.68, {}), t0 = a.a, mid_ = T('The middle'), low = T('And underneath'), dark = (g, t, c) => { g.fillStyle = t >= c - 0.02 ? 'rgba(29,35,51,.95)' : 'rgba(29,35,51,.30)'; }; a.sunlight({ x: 700, y: -500, w: 1500, h: 1300, cols: 2 });
    paper(a, 1080, 330, t => { const e = EASE.move(clamp((t - low + 0.3) / 0.5)); return { x: 220, y: 430 + 370 * e, z: 8, rot: 0.6, show: t > low - 0.35 }; }, { print(g, t) { dark(g, t, low + 0.3); for (let i = 0; i < 4; i++) g.fillRect(70, 70 + i * 54, [860, 900, 780, 420][i], 22); }, sig: t => +(t >= low + 0.28) });
    paper(a, 1300, 790, { x: 120, y: -20, z: 14 }, { print(g, t) { for (let i = 0; i < 11; i++) { dark(g, t, i === 0 ? T('The very first') : i === 5 || i === 6 ? mid_ : 1e9); g.fillRect(80, 92 + i * 62 + (i > 3 ? 14 : 0) + (i > 7 ? 14 : 0), [1040, 1120, 1080, 620, 1100, 1140, 1090, 540, 1120, 1060, 700][i], 22); } }, sig: t => +(t >= T('The very first') - 0.02) + +(t >= mid_ - 0.02) });
    a.glide({ x: 960, y: 760, zoom: 1 }, low - 0.2, 0.55); strip(a, 'The very first line', { cue: 'The very first', x: 2040, y: 24, h: 186, size: 128, rot: 1, tail: 180 }); strip(a, 'The middle', { cue: 'The middle', x: 2040, y: 368, h: 186, size: 128, rot: -1, tail: 330 }); const last = strip(a, 'Underneath', { cue: 'underneath', x: 2040, y: 800, h: 210, size: 136, rot: 1.2, tail: 290 }); bite(a, fx, last, 'ask', c => c.full - 330, 24, 164, { from: 66 }); a.wire().is(0, '-60,-60^0 100,-40!16 110,790!16 1430,790!16 1430,-60^0');
    fx.strip('The very first', 4); fx.strip('The middle', 2); fx.strip('underneath', 2); fx.play('card', low - 0.1, { gain: -10 }); }
  round(w, s, fx, 'ask', null, 'Most people', { sun: { x: 300, y: -500, w: 1700, h: 1250, cols: 2 }, heads: 2 }); s.music(BED, T('But what for') - 0.1, { gain: -14, fade: 0.2, hit: ['A', 'Next stop'] });
  // ---- "seems fine"
  { const a = w.shot('Most people', 'Next stop', {}), t0 = a.a, say = T('fine'); a.sunlight({ x: 560, y: -520, w: 1500, h: 1150, cols: 2 }); const me = (t, m = 0) => put(HEAD.you({ lid: t > T('think') ? 0.32 : 0.75 + 0.25 * blink(t, 2) }), 470, 900, 4.2);
    a.wire().is(0, t => chain('-60,900^0 260,900', me(t), '620,900 1200,904 1960,900^0')).to(say, t => chain('-60,900^0 260,900', me(t), '600,896 700,880', word('fine', 830, 760, 2.45), '1840,760 1960,756^0'), 0.55, { how: 'left', spread: 0.6 }); fx.bend(say, 5, 0.55); }
  // ---- the museum: along the wire, up the steps, past the cases
  { const a = w.shot('Next stop', 'Mind the glass', { cam: { x: 960, y: 540, zoom: 1 } }), t0 = a.a; a.sunlight({ x: -100, y: -620, w: 2300, h: 1200, cols: 4, bar: 60, rows: 1 }); a.wire().is(0, t => chain('-900,884^0', bus(lerp(-560, 300, EASE.out(clamp((t - t0) / 1.4))), 884, 1.15, { heads: 2, rock: rock(t, 0.7), turnW: t * 9 }).slice(0, -1), '700,884', put('0,0 0,-14!4 24,-14!4 24,-28!4 48,-28!4 48,-150!5 24,-150!5 24,-164!5 190,-236!8 356,-164!5 356,-150!5 332,-150!5 332,-28!4 300,-28!4 300,-150!4 268,-150!4 268,-28!4 206,-28!4 206,-150!4 174,-150!4 174,-28!4 112,-28!4 112,-150!4 80,-150!4 80,-28!4 356,-24!4 356,-12!4 380,-12!4 380,0!5', 760, 884, 2.9), '1960,884^0 2400,884^0')); fx.play('bend', t0 + 1.2, { gain: -9 }); }
  { const a = w.shot('Mind the glass', null, { cam: { x: 900, y: 540, zoom: 1 } }), t0 = a.a, empty = T('Some of them'), end = T('empty') + 0.1; a.sunlight({ x: 60, y: -700, w: 4200, h: 1500, cols: 7, bar: 150, rows: 1 });
    const box = (x, h = 420) => `${x},900!12 ${x + 40},620!12 ${x - 40},620!10 ${x - 40},${620 - h}!14 ${x + 420},${620 - h}!14 ${x + 420},620!10 ${x - 30},626!10 ${x + 340},632!12 ${x + 380},900!12`, pins = '80,-40!7 40,-96!7 110,-60 130,-104!7 170,-62 210,-104!7 230,-60 300,-96!7 262,-40 320,-20 356,-50 352,-74@8';
    const hall = f => chain('-400,900^0', box(700), box(1500), '2300,900', f, '3600,900^0'); a.wire().is(0, hall('2500,900 2900,900')).to(end - 0.55, hall(feelerI(2700, 900, 420, 0.95)), 0.62, { how: 'left', spread: 0.6 });
    a.wire({ z: 20 }).is(0, chain('760,560 800,520', put('0,40 40,-10!6 70,-40!6 90,10 110,40!6 140,-30!6 160,8 190,44!6 220,-36!6 230,4 280,-10 316,-60 300,-90@8', 740, 470, 1.05))); bead(a, 'check', { x: 875, y: 430, R: 60, p: 0, z: 26 });
    paper(a, 200, 70, { x: 775, y: 536, z: 6, k: 0.8 }, { print(g) { g.fillStyle = 'rgba(29,35,51,.75)'; g.fillRect(24, 20, 130, 9); g.fillRect(24, 42, 90, 9); } }); paper(a, 200, 70, { x: 1590, y: 536, z: 6, k: 0.8 }, { print(g) { g.fillStyle = 'rgba(29,35,51,.75)'; g.fillRect(24, 20, 150, 9); g.fillRect(24, 42, 70, 9); } });
    a.glide({ x: 1710, y: 540, zoom: 1.12 }, empty - 0.35, 0.9); a.glide({ x: 2700, y: 540, zoom: 1 }, end - 0.75, 0.75); fx.play('glass', T('glass cases'), { gain: -13 }); fx.bend(end - 0.5, 5, 0.6); s.musicStop(s.dur - 0.5, { fade: 0.4 }); }
};
