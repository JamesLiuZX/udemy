// open: ten to nine, twenty messages, and a bus. The way is laid out once, whole; every stop shows its colour for a moment; the ticket; the inspector.
import { clamp, lerp } from 'kit';
import { stage, bent, chain, put, back, LIGHT, moved, tick, EASE, smooth, K, FPS } from '../wire.js';
import { HEAD, sit, inspector, bust, turn } from '../people.js';
import { bus, street, panes, frames, rail } from '../bus.js';
import { ring, STOP } from '../ring.js';
import { bead, paper, STOPS, COL, CARD, PRINT, tint } from '../things.js';
import { ticket, punch, timetable } from '../ticket.js';
import { clockEnd, clock, envelope, AI, smug, BIG, arc, at } from '../props.js';
import { blink, rock, mouth, sway, idle } from '../acting.js';
import { sounds, BED } from '../sound.js';
const { sin, cos, PI, max, min, floor } = Math;
export default s => {
  const w = stage(s, 'open'), fx = sounds(s), T = (p, o) => s.at(p, o);
  // ---- the wire comes in, and becomes a clock
  { const a = w.shot(0, 'Twenty', { cam: { x: 330, y: 890, zoom: 4.4 } }), c = clockEnd(960, 930, 410, 330); a.sunlight({ x: 250, y: -330, w: 1500, h: 1190 }); a.wire().push(0, c, 1.95, { from: 420, tip: 150, ease: p => p < 0.2 ? p * 0.7 : 0.14 + 0.86 * EASE.move((p - 0.2) / 0.8) }).shake(1.95, { size: 7, from: 4300, waves: 1, speed: 6, calm: 5 });
    a.glide({ x: 960, y: 540, zoom: 1 }, 0.42, 0.85); fx.play('rub', 0, { gain: -12, rate: 0.9 }); fx.bend(0.45, 4, 1.1); fx.tick(1.74, -4, 1.3); fx.tick(1.92, -2, 0.9); fx.play('street', 0, { gain: -20 }); }
  // ---- twenty of them, waiting in line
  { const a = w.shot('Twenty', 'and somebody', { cam: { x: 860, y: 560, zoom: 1.12 } }), t0 = a.a, n = 20, r = a.wire(), pop = i => t0 + 0.04 + 1.12 * (i / (n - 1)) ** 0.85; a.sunlight({ x: 60, y: -260, w: 2500, h: 1030, cols: 4, bar: 34 });
    r.is(0, t => { const up = i => { const q = (t - pop(i)) * FPS; return q < 0 ? 0 : q < 1 ? 0.72 : q < 2 ? 1.14 : 1; }; return chain('-500,860^0', clock(150, 860, 420, 104), sit('you', 480, 710, 1, { lid: blink(t, 3), nod: 8 }), ...Array.from({ length: n }, (_, i) => up(i) ? envelope(740 + i * 108, 860, 94, 64, up(i)) : []), '3000,860 3200,860^0'); });
    a.glide({ x: 1395, y: 585, zoom: 0.67 }, t0 + 0.1, 1.2); for (let i = 0; i < n; i += 1) fx.tick(pop(i), -11 - (i % 3), 1 + i * 0.03); }
  // ---- somebody knows better
  { const a = w.shot('and somebody', 'So get on', {}), t0 = a.a; a.sunlight({ x: 700, y: -420, w: 1500, h: 1080, cols: 2, rows: 2 }); const you = (t, o) => sit('you', 330, 736, 1, { lid: blink(t, 3), nod: 0, ...o }), gone = T("didn't say how") , face = t => back(put(smug({ talk: t > T('told you') && t < gone - 0.2 ? floor(t * 6) % 2 : 0, lid: t > gone - 0.2 ? 0.8 : 0.1 }), 1480, 812, 4.1, { flip: true }));
    const flat = t => chain('-60,886^0', you(t, { nod: t > T('how') + 0.4 ? 10 : 0 }), '640,886 1960,886^0'), who = t => chain('-60,886^0', you(t), '640,886 1100,890 1330,880', face(t), '1760,886 1960,886^0'), it = t => chain('-60,886^0', you(t, { lid: 1 }), AI(620, 886, 440), '1100,886 1330,880', face(t), '1760,886 1960,886^0'), left = (t, up = 1) => chain('-60,886^0', you(t, { lid: 1 }), AI(620, 886, 440, up), '1100,886 1960,886^0');
    const r = a.wire(); r.is(0, flat).to(t0 + 0.05, who, 0.62, { how: 'left' }).to('an AI', it, 0.45, { how: 'left', spread: 0.6 }).to(T("didn't") - 0.1, left, 0.5, { how: 'right' }).to(T('how') + 0.02, flat, 0.42, { how: 'right', spread: 0.5 });
    fx.bend(t0 + 0.05, 5, 0.6); fx.bend('an AI', 4, 0.45); fx.bend(T("didn't") - 0.1, 3, 0.5, -8); fx.play('snap', T('how') + 0.36, { gain: -5 }); }
  // ---- so get on
  { const a = w.shot('So get on', 'once round the town', {}), t0 = a.a; a.sunlight({ x: -260, y: -420, w: 1900, h: 1060, cols: 3 }); const on = T('get on') + 0.15, go = T('This bus') + 0.1, x = t => t < go ? lerp(-900, 560, EASE.out(clamp((t - t0 + 0.35) / 0.95))) : 560 + 900 * (t - go) ** 2;
    a.wire().is(0, t => { const e = t - t0 - 0.6, lean = e > 0 && t < go ? 3.2 * Math.exp(-4 * e) * cos(e * 13) : t >= go ? -1.6 : 1.2, up = clamp(1 - (t - on) / 0.25), X = x(t); return chain(`-1400,860^0 ${min(-1000, X - 600)},860`, bus(X, 860, 1.3, { heads: t > on + 0.3 ? 1 : 0, rock: lean, turnW: X / 55 }), up > 0 ? chain(clock(1300, 860, 380, 104), sit('you', 1640, 710, 1, { lid: 1, prop: up === 1 ? undefined : false }).map(p => ({ ...p, y: lerp(860, p.y, up) }))) : clock(1300, 860, 380, 104), `${max(2000, X + 600)},860 ${max(2100, X + 800)},860^0`); });
    fx.play('bell', t0 + 0.02, { gain: -4 }); fx.play('door', t0 + 0.62, { gain: -5 }); fx.bend(on, 3, 0.3, -8); s.music(BED, go, { gain: -14, fade: 0.3, section: 'short' }); }
  // ---- once round the town
  { const a = w.shot('once round the town', 'and it stops', { cam: { x: 960, y: 540, zoom: 1 } }), t0 = a.a, far = bent(street(['house', 'tree', 'church', 'house', 'lamp', 'tree', 'tent', 'tent', 'bush', 'house', 'lamp', 'house', 'tree', 'house'], 0, 70).line);
    a.wire().is(0, t => moved(far, { x: -300 - 420 * (t - t0), y: 400 })); a.sunlight({ x: 340, y: -300, w: 2100, h: 1010, cols: 3 }); a.wire({ z: 24 }).is(0, t => bent(chain('-900,910^0', bus(900, 910, 1.42, { heads: 1, rock: rock(t, 1.2), bounce: 2 * sin(t * 11), turnW: t * 12 }), '2800,910^0'))); }
  // ---- eight times: the whole way, once, from above
  { const a = w.shot('and it stops', 'How to ask', { cam: { x: 1180, y: 700, zoom: 2.3 } }), t0 = a.a; a.sunlight({ x: -80, y: -330, w: 1720, h: 1050, cols: 2 }); const go = T('At every stop'), end = T('How to ask'), run = t => t < go ? 0.05 : lerp(0.05, 0.965, clamp((t - go) / (end - go - 0.1))), hop = (t, i) => { const e = (run(t) - (i + 1) / 9) * 40; return e > 0 && e < 3 ? 1 + 0.28 * sin(e / 3 * PI) : 1; };
    ring(a, t => ({ cy: 490, rx: 780, ry: 330, turn: 0, gap: 0.05, tails: 1, done: 0, at: run(t), heads: 1, R: 38, pulse: i => hop(t, i) })); a.glide({ x: 960, y: 540, zoom: 1 }, 'stops eight times', 1.15); fx.play('whoosh-soft', T('stops eight'), { gain: -8 }); for (let i = 0; i < 8; i++) fx.tick(go + (end - go - 0.1) * ((i + 1) / 9 - 0.05) / 0.915, -7, 1.2); }
  // ---- eight things, one wire; the wall takes the colour of each stop
  { const a = w.shot('How to ask', 'Once round takes', {}), r = a.wire(), X = [['ask', 'How to ask'], ['check', 'How to check'], ['write', 'How to let'], ['learn', 'How to learn'], ['marked', 'What happens'], ['tell', 'What to tell'], ['keys', 'What you can'], ['home', 'And what stays']], at0 = X.map(([k, p]) => a.snap(p)), D = 0.42;
    const me = t => BIG.pen(clamp((t - T('and still sound')) / 0.7)), study = t => chain('-60,866^0 300,862 560,860', put(HEAD.you({ lid: blink(t, 5) }), 900, 852, 4.7), '1300,864 1960,864^0'), chair = t => chain('-60,866^0', sit('robin', 860, 700, 1.1, { lid: blink(t, 8), feet: 0.5 + 0.5 * sin(t * 14) }), '1240,866 1400,820 1430,500 1400,170 1300,96 1180,92!30 1120,150!8^30 1040,196!10^30 1200,196!10^30 1128,150!8^30 1200,70 1380,60 1470,200 1490,600 1560,846 1960,864^0');
    const S = [BIG.tent(), BIG.beetle(), me, study, chair, BIG.form(), BIG.key(), BIG.pocket()]; r.is(0, '-60,866^0 500,862 1200,868 1960,864^0'); S.forEach((k, i) => r.to(i ? at0[i] : a.a + 0.02, k, D, { how: 'left', spread: 0.6 }));
    X.forEach(([k], i) => { s.at(0); w.light(i ? at0[i] : T('How to ask') + 0.0, tint(k)); fx.bend(i ? at0[i] : a.a, 4, D, -7); });
    const B = [{ x: 960, y: 176, R: 74 }, { x: 890, y: 520, R: 86 }, { x: 1040, y: 632, R: 58, a: -0.8 }, { x: 880, y: 330, R: 130 }, { x: 1120, y: 240, R: 58 }, { x: 740, y: 600, R: 78 }, { x: 560, y: 480, R: 152 }, { x: 960, y: 560, R: 94 }];
    X.forEach(([k], i) => bead(a, k, t => { const e = (t - at0[i] - 0.12) * FPS, off = t >= (at0[i + 1] ?? 1e9) - 1e-3; if (e < 0 || off) return { show: false }; const g = e < 1 ? 0.7 : e < 2 ? 1.12 : 1; return { ...B[i], R: B[i].R * g, p: 0, z: 30 }; })); w.light('Once round takes', 'open'); }
  // ---- a hundred minutes: the light goes once round
  { const a = w.shot('Once round takes', 'Get off when', {}), t0 = a.a, u = t => clamp((t - t0 - 0.1) / 3.1), off = T('in one go'), O = t => ({ cy: 480, rx: 740, ry: 300, turn: 0.42, tails: 1, done: 0, at: lerp(0.02, 0.46, EASE.move(clamp((t - t0) / 4))), heads: t > off ? 0 : 1, R: 34 }); ring(a, O);
    [['learn', 0.1, 0.9], ['tell', 1.0, 0.9], ['blue', 1.9, 0.6], ['open', 2.55, 0.65]].forEach(([l, d, n]) => w.light(t0 + d, l, n));
    a.wire({ front: true }).is(0, t => { const e = t - off; if (e < 0) return null; const p = clamp(e / 0.5), x = lerp(1010, 800, p), y = lerp(690, 762, p) - 130 * sin(p * PI); return put('-60,0^0 -20,-2 -6,-40 -14,-70 -30,-60@4 -14,-78 -14,-100 -26,-122 -8,-142 12,-126 4,-102 10,-80 34,-96@4 12,-70 6,-40 24,0!6 60,0^0', x, y, 0.9, { z: 60 }); });
    fx.play('whoosh-long', t0 + 0.1, { gain: -12 }); fx.tick(off + 0.45, -6, 0.9); }
  // ---- the time table: all the stops
  { const a = w.shot('Get off when', 'And this is', {}), t0 = a.a, down = T('under the video'), wr = timetable(a, { at: t0 }); for (let i = 0; i < 8; i++) fx.tick(t0 + 0.12 + i * 0.0834, -9, 1 + 0.08 * i); fx.bend(t0, 3, 0.9, -9); wr.shake(down, { size: 9, from: 6200, waves: 1, speed: 4 }); fx.play('snap', down, { gain: -9 }); s.musicStop('And this is', { fade: 0.5 }); }
  // ---- the ticket. It is empty
  { const a = w.shot('And this is', 'After every stop', {}), t0 = a.a, land = T('your ticket') + 0.02; ticket(a, t => { const e = clamp((t - t0 - 0.05) / (land - t0 - 0.05)), q = e * e, z = lerp(520, 16, q); return e <= 0 ? { show: false } : { x: 960 - 700 * lerp(1.5, 1.12, q), y: lerp(-300, 520 - 320 * 1.12, q), rot: lerp(-16, -3, q), k: lerp(1.5, 1.12, q), z: e < 1 ? z : 16 }; }); a.wire().is(0, '-60,700^0 600,706 1300,698 1960,702^0'); fx.play('card', land - 0.12, { gain: -3 }); fx.play('thump', land + 0.02, { gain: -10 }); a.glide({ x: 1130, y: 560, zoom: 1.75 }, T("It's empty") - 0.25, 0.7); }
  // ---- somebody gets on
  { const a = w.shot('After every stop', 'He used to be', {}), P = { x: 60, n: 3 }, win = panes(P), t0 = a.a, st = bent(street(['house', 'tree', 'lamp', 'house', 'church', 'tree', 'house', 'lamp', 'bush'], 0, 60).line); a.shade(win); a.wire({ clip: win }).is(0, moved(st, { x: 60, y: 566 })); a.wire().is(0, frames(P)); a.wire({ z: 20 }).is(0, t => rail(96, [330, 960, 1590], sway(t, t0, 7)));
    a.wire({ z: 24 }).is(0, t => chain('-60,884^0', sit('you', 520, 718, 1.1, { prop: false, arm: [70, -66], lid: blink(t, 3), nod: t > T('gets on') ? -6 : 0 }), '1100,884 1960,884^0'));
    const say = T('and he asks'), man = t => back(inspector(1085, 890, 1.12, { flip: true, lid: blink(t, 9), tilt: t > say ? 7 : 0, lean: t > say ? 4 : 0, cap: 0, shape: t > say ? 'point' : 'fist', wrist: t > say ? -78 : 0, hand: t > say ? [168, 66 + 5 * sin(t * 9)] : [80, 70], smile: t > say ? floor(t * 5) % 2 : 0.5 })); a.wire({ color: 'blue', z: 46 }).push('an inspector', t => chain('2000,888^0', man(t), '880,888^0'), 0.95, { tip: 150 }); fx.play('door', T('an inspector') - 0.1, { gain: -8 }); fx.bend('an inspector', 6, 0.9, -6); }
  // ---- very polite
  { const a = w.shot('He used to be', null, { cam: { x: 960, y: 560, zoom: 1 } }), bow = T('very polite'), env = T('about it') + 0.22;
    a.wire({ color: 'blue', z: 30 }).is(0, t => { if (t > env + 0.5) return null; const e = clamp((t - bow) / 0.4), u = clamp((t - bow - 1.15) / 0.3), b = EASE.move(e) * (1 - EASE.move(u)), slip = t > bow + 0.36 ? (1 - u) * (13 + 3 * sin((t - bow) * 20) * Math.exp(-5 * (t - bow - 0.36))) : 0, h = put(bust({ lid: b > 0.5 ? 0 : blink(t, 9), smile: 0.4 + 0.6 * b, tilt: 7 * b, cap: slip }), 900, 700, 1.42); return turn(h, 27 * b, 640, 1250); }).to(env, '2300,1500 3200,1500', 0.42, { how: 'right' });
    a.wire().is(0, '-60,1010^0 700,1014 1400,1008 1960,1012^0').to(env, chain('-60,1010^0 420,1008 560,930!14', put('-420,250!14 -420,-250!14 420,-250!14 420,250!14 -410,240!14^10 -404,-236!12^30 0,40!24^44 404,-236!12^30 424,246!14', 960, 500, 1, { rot: -38 }).slice(0), '1500,980 1960,1012^0'), 0.62, { how: 'left', spread: 0.6 }); fx.bend(env, 5, 0.6); fx.tick(bow + 0.42, -6, 0.8); }
};
