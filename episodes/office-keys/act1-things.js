// What the first half of the film (night to lost) builds on top of the paper house.
//
//   shots(s, [ [0, 'harbour', q => { const T = theatre(q, 'harbour'); … }], ['her keys', 'hands', q => { … }] ])
//     A scene is a row of shots, and every shot is cut hard. Each has a theatre of its own, so a cut may go anywhere. All times stay the times of the scene: q.at('phrase') works in every shot,
//     and 0 still means "it has been like that all along". A sound that a thing makes outside of its shot is not heard. A shot that is over gives its canvases back; if somebody comes back to it, it is built again.
import { FPS, H, PIECES, SIGN, TIN, TRACKS, Track, W, board, cell, clamp, crook, cut, diary, div, ease, envelope, fit, floor, glowing, got, harbour, hole, home, house, iron, lightOn, lines, mix, patients, piece, puppet, put, rack, ring, rng, sprite, tick, twin, word } from './world.js';

export const beats = (q, t0) => Math.round((q - t0) * FPS), on12 = t => Math.max(0, Math.round(t * FPS) / FPS);
const SHADE = l => l > .5 ? 'rgba(60,36,12,.42)' : 'rgba(6,24,30,.5)';
const drop = (g, l, a = 1, k = 1) => { g.shadowColor = SHADE(l); g.shadowBlur = 16 * a * k; g.shadowOffsetX = 9 * a * k; g.shadowOffsetY = 12 * a * k; };

// ------------------------------------------------------------------ shots
export function shots(s, list) {
  const L = list.map(([from, name, fn], i) => ({ i, name, fn, from: on12(typeof from === 'number' ? from : s.at(from)) })), mute = { sfx() { return this; }, music() { return this; }, musicStop() { return this; }, musicGain() { return this; }, musicStems() { return this; } };
  L.forEach((z, i) => { z.to = L[i + 1]?.from ?? s.dur; if (z.to - z.from < .2) s.fail(`the shot "${z.name}" lasts only ${(z.to - z.from).toFixed(2)} s`); });
  const build = (z, again) => {
    z.frames = []; z.world = div('position:absolute;inset:0;display:none', s.world); z.hud = div('position:absolute;inset:0;display:none', s.hud);
    const q = Object.assign(Object.create(s), { world: z.world, hud: z.hud, root: z.world, dur: z.to, from: z.from, onFrame(f) { z.frames.push(f); return f; } }, again ? mute : { sfx(n, t, o) { const a = s.at(t); if (a > z.from - .35 && a < z.to + .06) s.sfx(n, a, o); return q; } }); z.fn(q);
  };
  for (const z of L) build(z); let on = -1;
  s.onFrame(t => {
    let k = 0; while (k + 1 < L.length && t >= L[k + 1].from - 1e-6) k++;
    if (on !== k) { on = k; for (const z of L) { if (z.drawn && Math.abs(z.i - k) > 1) { z.world.remove(); z.hud.remove(); z.frames = []; z.drawn = false; z.gone = true; } if (z.i === k) { if (z.gone) { build(z, true); z.gone = false; } z.drawn = true; } if (!z.gone) { put(z.world, 'display', z.i === k ? 'block' : 'none'); put(z.hud, 'display', z.i === k ? 'block' : 'none'); } } }
    for (const f of L[k].frames) f(t);
  }); return L;
}

// ------------------------------------------------------------------ the practice, as it stands there on this evening
export const FIVE = ['book', 'ward', 'post', 'till', 'files'];                                    // five lamps. The sixth room is the telephone, and it is dark until 'why'
export const WEEK = { left: ['Wednesday 3', { 9: 'Minnow', 10: 'Biscuit', 14: 'Tilly', 16: 'Pepper' }], right: ['Thursday 4', { 9: 'Captain', 14: 'Olive', 15: 'Mango' }] };
/** The master picture with everything that belongs into it. lamps: which rooms have been lit all along; doors: 'open' | 'shut'. moved: Biscuit already stands on Thursday. */
export function practice(T, { lamps = [], life = 0, moved = false, post = {}, sea = {}, name = 1, attic = 1 } = {}) {
  house(T); harbour(T, { life, ...sea }); rack(T, post); const pets = patients(T), book = diary(T, moved ? { left: ['Wednesday 3', { 9: 'Minnow', 14: 'Tilly', 16: 'Pepper' }], right: ['Thursday 4', { 9: 'Captain', 11: 'Biscuit', 14: 'Olive', 15: 'Mango' }] } : WEEK);
  T.lamp(lamps, 0); if (name) T.lamp('name', 0); if (attic) T.lamp('attic', 0); return { pets, book };
}
/** He runs from room to room: a lamp goes on as he comes in and is out as soon as he has gone. stops: ['post', 'book', …], each: how many pictures he stays. Returns when he is through. */
export function rounds(T, he, stops, at, { each = 3, sound = true } = {}) {
  const t0 = on12(T.s.at(at)), base = T.light.bind(T), S = stops.map((r, i) => ({ r, a: t0 + i * each / FPS, b: t0 + (i + 1) * each / FPS }));
  T.light = (r, q) => { let v = base(r, q); for (const o of S) if (o.r === r) { const m = beats(q, o.a), n = beats(q, o.b); if (m >= 0 && n < 0) v = Math.max(v, m ? 1 : .8); else if (n >= 0 && n < 2) v = Math.max(v, [.45, .15][n]); } return v; };
  const X = { post: [420, 760], book: [330, 700], till: [560, 900], files: [330, 420], ward: [900, 1180] };
  S.forEach((o, i) => { const [a, b] = X[o.r], back = i % 2; he.stands({ space: o.r, x: back ? b : a }, o.a); he.walk(back ? a : b, o.a, { pace: 2 }); if (sound) { T.s.sfx('lamp', o.a, { gain: -9 + (i % 2) * 2, pan: (cell(o.r)[0] - 900) / 900 * .5, rate: 1 + (i % 3) * .06 }); T.s.sfx('tick', o.a + 1 / FPS, { gain: -16 }); } }); return S.at(-1).b;
}

// ------------------------------------------------------------------ the caretaker in any position, drawn for one moment
/** toy(T, { x, y, size, pose: q => ({ set: 'back', head: 'over', key: 3 }) }): everything that puppet() of the world can do, as a function of time. x, y: the floor between his feet. hold(g, light, q, hands): what he has in his hands. */
export function toy(T, { space = null, x = 960, y = 1000, size = 800, depth = 0, light = 1, front = false, pose = () => ({}), hold, show = () => true, sort } = {}) {
  T.need('tin-dark', 'tin-lit'); const cv = board(10, 10), fn = v => typeof v === 'function' ? v : () => v, X = fn(x), Y = fn(y), L = fn(light); let mem = '';
  const sig = q => show(q) ? [X(q).toFixed(1), Y(q).toFixed(1), JSON.stringify(pose(q)), L(q).toFixed(2), hold?.key?.(q) ?? (hold ? q.toFixed(3) : '')].join() : '';
  return T.add({ space, depth, front, sort, sig, draw(g, q, t, T, a) {
    if (!show(q)) return; const z = clamp(Math.ceil(a * size / 950 * 8 - .02) / 8, .125, 1.25), key = sig(q) + z, w = 1700 * z, h = 1500 * z, bx = w / 2, by = 1240 * z, l = L(q);
    if (mem !== key) { mem = key; cv.width = Math.ceil(w); cv.height = Math.ceil(h); const c = cv.g; c.imageSmoothingQuality = 'high'; const Hd = puppet(c, bx, by, 950 * z, pose(q), l); if (hold) { c.save(); hold(c, l, q, Hd, z); c.restore(); } }
    const k = size / 950, m = g.getTransform(), G = [X(q), Y(q)]; g.save(); g.translate(...G); g.scale(1, .16); const S = g.createRadialGradient(0, 0, 20 * k, 0, 0, 250 * k); S.addColorStop(0, `rgba(6,24,30,${.62 - .12 * l})`); S.addColorStop(.45, 'rgba(6,24,30,.32)'); S.addColorStop(1, 'rgba(6,24,30,0)'); g.fillStyle = S; g.beginPath(); g.arc(0, 0, 260 * k, 0, 7); g.fill(); g.restore();
    const o = m.transformPoint(new DOMPoint(...G)), q0 = a * k / z; g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = SHADE(l); g.shadowBlur = 22 * a * k; g.shadowOffsetX = 16 * a * k; g.shadowOffsetY = 12 * a * k; g.drawImage(cv, 0, 0, cv.width, cv.height, o.x - bx * q0, o.y - by * q0, cv.width * q0, cv.height * q0);
  } });
}
/** The swing of something that hangs, after somebody took it at t0. */
export const swings = (q, t0, deg = 14, w = 9, damp = 2.6) => { const d = q - t0; return d < 0 || d > 2 ? 0 : Math.round(deg * Math.sin(d * w) * Math.exp(-d * damp) * 4) / 4; };

// ------------------------------------------------------------------ across the water
/** The other side of the harbour from far away: a tall dark house at the left edge with one lit window and a drawn curtain, and a wire that runs from it to the practice. We don't look into it yet. coin: a brass coin rolls along the wire, from the practice to the window.
    In the pixels of the frame, so the camera has to stand still. from: where the wire is fixed at the practice. */
export function across(T, { from = [1090, 598], to = [330, 372], at = 0, dur = 4, lit = 1 } = {}) {
  T.need('paper', 'tin-dark', 'tin-lit'); const t0 = T.s.at(at), P = u => [mix(from[0], to[0], u), mix(from[1], to[1], u) + 190 * u * (1 - u)], U = q => q < t0 ? -1 : (q - t0) / dur; let wall, curtain, sill, tag;
  T.add({ space: 'frame', depth: 2, sig: q => U(q).toFixed(3), draw(g, q) {
    g.strokeStyle = 'rgba(206,226,222,.72)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(...from); for (let u = .04; u <= 1.001; u += .04) g.lineTo(...P(u)); g.stroke(); const u = U(q); if (u < 0 || u > 1) return; const [x, y] = P(u), k = mix(.30, .56, u), R = 112 * k; let len = 0; for (let v = 0, p = P(0); v < u; v += .02) { const n = P(v); len += Math.hypot(n[0] - p[0], n[1] - p[1]); p = n; }
    g.shadowColor = 'rgba(4,20,26,.6)'; g.shadowBlur = 16; g.shadowOffsetX = 8; g.shadowOffsetY = 12; iron(g, 'coin', x, y - R, { k, light: .85, rot: -len / R * 57.3 });
  } });
  T.add({ space: 'frame', depth: 1, sig: () => '', draw(g) {
    const x = 128, y = 236, w = 224, h = 290, win = crook(x, y, w, h, 3, 5); hole(g, new Path2D(crook(-w / 2, -h / 2, w, h, 3, 5)), x + w / 2, y + h / 2, 1, 0, { r: 260 }); g.save(); g.beginPath(); g.rect(x - 4, y - 4, w + 8, h + 8); g.clip(); const G = g.createRadialGradient(x + w * .55, y + h * .4, 20, x + w * .5, y + h * .5, 230); G.addColorStop(0, '#fff3cf'); G.addColorStop(.5, '#f6d999'); G.addColorStop(1, '#d9a75c'); g.globalAlpha = lit; g.fillStyle = G; g.fillRect(x - 4, y - 4, w + 8, h + 8); g.globalAlpha = 1; g.strokeStyle = 'rgba(150,100,48,.42)'; g.lineWidth = 7; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x + 8 + i * 30, y - 8); g.quadraticCurveTo(x + 2 + i * 31, y + h * .5, x + 11 + i * 29, y + h + 8); g.stroke(); } g.restore();
    (wall ??= cut(`M-60,1140 L-60,196 L60,30 L128,30 L128,-20 L176,-20 L176,34 L460,214 L452,1140 Z ${win} ${crook(150, 690, 180, 230, 3, 9)}`, [-70, -30, 540, 1180], { paper: 'deep', lift: 1.8, seed: 23, ink(c, l) { c.strokeStyle = 'rgba(10,42,50,.34)'; c.lineWidth = 3; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(-60, 210 + i * 88); c.lineTo(470, 206 + i * 88); c.stroke(); } } })).draw(g, 0, 0, { light: .10 });
    g.fillStyle = lightOn('deep', .1); g.fillRect(x + w / 2 - 6, y, 12, h); g.fillRect(x, y + h * .3, w, 11); g.fillStyle = '#123842'; g.fillRect(152, 692, 176, 226); (sill ??= cut(crook(0, 0, w + 50, 20, 2, 5), [0, -2, w + 54, 26], { paper: 'grey', lift: .9, seed: 5 })).draw(g, x - 24, y + h + 2, { light: .3 });
    (tag ??= (() => { const v = word('19', 46), p = new Path2D(crook(-14, -62, v.w + 28, 78, 2, 9)); p.addPath(v.path); return cut(p, [-18, -66, v.w + 36, 86], { paper: 'white', lift: .7, seed: 8 }); })()).draw(g, 384, 420, { light: .15 });
  } });
  return { P };
}

// ------------------------------------------------------------------ a thing that is turned over: from behind it is only paper
/** flat(T, 'beasts', 'beagle', { x, y, k }).over(at): it is turned about its middle, and we see its back: white paper, a strut, two strips of tape. .goes(at) somebody pulls it away. x, y: its foot. */
export function flat(T, plate, name, { space = T.home, x = 960, y = 800, k = 1, depth = 1, light = 1, note = '' } = {}) {
  T.need(`cut-${plate}-dark`, `cut-${plate}-lit`, 'paper'); const s = T.s, A = new Track(0), X = new Track(x), R = new Track(0), b = PIECES[plate].box[name], w = b[2], h = b[3]; let back; s.load(document.fonts.load("italic 640 27px 'Piazzolla'").catch(() => {}));
  const rear = () => { const c = board(w * 2, h * 2), G = c.g; G.scale(2, 2); G.translate(w, 0); G.scale(-1, 1); sprite(G, 'cut-' + plate, b, 0, 0, 1); G.setTransform(1, 0, 0, 1, 0, 0); G.globalCompositeOperation = 'source-in'; G.fillStyle = lightOn('#e9e4d2', 1); G.fillRect(0, 0, c.width, c.height); G.globalCompositeOperation = 'source-atop'; const pat = G.createPattern(got('paper'), 'repeat'); G.globalCompositeOperation = 'multiply'; G.fillStyle = pat; const C2 = board(w * 2, h * 2); C2.g.drawImage(c, 0, 0); G.fillRect(0, 0, c.width, c.height); G.globalCompositeOperation = 'destination-in'; G.drawImage(C2, 0, 0); G.globalCompositeOperation = 'source-atop'; G.scale(2, 2);
    G.fillStyle = lightOn('kraft', .9); G.save(); G.translate(w * .50, h * .52); G.rotate(.05); G.shadowColor = 'rgba(60,36,12,.45)'; G.shadowBlur = 10; G.shadowOffsetX = 5; G.shadowOffsetY = 7; G.fillRect(-13, -h * .16, 26, h * .8); G.shadowColor = 'transparent'; G.fillStyle = 'rgba(236,226,190,.88)'; for (const [yy, r] of [[-h * .13, -.22], [h * .06, .14]]) { G.save(); G.translate(0, yy); G.rotate(r); G.fillRect(-42, -10, 84, 20); G.strokeStyle = 'rgba(160,140,90,.5)'; G.lineWidth = 1; G.strokeRect(-42, -10, 84, 20); G.restore(); } G.restore(); if (note) { G.fillStyle = '#4b5a5c'; G.font = "italic 640 27px 'Piazzolla'"; G.textAlign = 'center'; G.save(); G.translate(w * .655, h * .53); G.rotate(-.04); G.fillText(note, 0, 0); G.restore(); } return c; };
  T.add({ space, depth, sig: q => A.at(q).toFixed(2) + X.at(q).toFixed(1) + R.at(q).toFixed(1), draw(g, q, t, T, a) { const v = A.at(q), c = Math.cos(v * Math.PI), l = light * (1 - .28 * Math.sin(v * Math.PI)); g.translate(X.at(q), y); g.rotate(R.at(q) * Math.PI / 180); g.scale(k * (Math.abs(c) < .05 ? .05 : Math.abs(c)), k); drop(g, l, a, 1.1); if (c >= 0) sprite(g, 'cut-' + plate, b, -w / 2, -h, l); else g.drawImage(back ??= rear(), -w / 2, -h, w, h); g.shadowColor = 'transparent'; } });
  const me = { over(at) { const t = s.at(at); A.to(1, t, 5 / FPS, 'none'); s.sfx('paper-flip', t + 2 / FPS, { gain: -2 }); return me; }, goes(at, dx = 1700, dur = .5) { const t = s.at(at); X.to(x - Math.sign(dx) * 30, t, 2 / FPS).to(x + dx, t + 2 / FPS, dur, 'power2.in'); R.to(Math.sign(dx) * 3, t + 2 / FPS, .2); s.sfx('paper-slide', t, { gain: 1 }); return me; } }; return me;
}

// ------------------------------------------------------------------ three hundred and thirty nights
/** Little houses, row behind row, thirty in a row: field(T, { n: 330, at, dur }). The camera stands in front of one of them and goes back until one sees them all. bad: which ones went wrong. */
export function field(T, { n = 330, per = 30, at = 0, dur = 2, start = 9, focus = 15, bad = [], y0 = 128, y1 = 806 } = {}) {
  T.need('paper', 'cut-town-dark', 'cut-town-lit'); const s = T.s, t0 = s.at(at), rowsN = Math.ceil(n / per), pitch = (y1 - y0) / (rowsN - 1), dx = 1960 / per, kk = dx / 300 * 1.04, R = rng('field'), jit = Array.from({ length: n }, () => [(R() - .5) * 5, .94 + R() * .12]), spot = i => [-20 + (i % per + .5) * dx + jit[i][0], y0 + Math.floor(i / per) * pitch], fi = focus + (rowsN - 1) * per, [fx, fy] = spot(Math.min(n - 1, fi)); let all; const strips = {};
  const zoom = t => { const p = clamp((t - t0) / dur), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; return Math.exp(mix(Math.log(start), 0, e)); };
  const paint = (g, x0, x1, ya, yb) => { for (let r = 0; r < rowsN; r++) { const y = y0 + r * pitch; if (y + pitch < ya || y - pitch * 1.6 > yb) continue; (strips[r % 3] ??= cut(crook(-60, 0, 2040, pitch * 1.9, 3, r + 4), [-64, -4, 2050, pitch * 2], { paper: ['deep', 'stone', 'teal'][r % 3], lift: .5, seed: r * 5 + 2 })).draw(g, 0, y - 7, { light: 0 }); for (let c = 0; c < per; c++) { const i = r * per + c; if (i >= n) break; const [x, yy] = spot(i); if (x + dx < x0 || x - dx > x1) continue; const b = bad.includes(i); home(g, i % 11, x, yy, { k: kk * jit[i][1], warm: b ? 0 : 1, bad: +b }); } } };
  T.add({ space: 'frame', depth: 6, sig: (q, t) => zoom(t).toFixed(4), draw(g, q, t) { const z = zoom(t), e = clamp(1 - Math.log(z) / Math.log(start)), px = mix(960, fx, e), py = mix(800, fy, e); g.translate(px - fx * z, py - fy * z); g.scale(z, z); if (z < 1.7) { if (!all) { all = board(W * 1.7, H * 1.7); all.g.scale(1.7, 1.7); paint(all.g, -50, W + 50, -50, H + 50); } g.drawImage(all, 0, 0, W, H); } else paint(g, (0 - px) / z + fx, (W - px) / z + fx, (0 - py) / z + fy, (H - py) / z + fy); } });
  return { spot };
}

// ------------------------------------------------------------------ small tools
/** Anything that can be drawn, made movable in the steps of this theatre: prop(T, (g, light, q) => …, { x, y, k, rot, depth, space, front }). draw: its middle is at 0, 0. sig: what its look depends on besides the place. */
export function prop(T, draw, { space = T.home, x = 960, y = 540, k = 1, rot = 0, depth = 1, light = .85, front = false, sig, sort, on = 1, under } = {}) {
  const s = T.s, X = new Track(x), Y = new Track(y), K = new Track(k), R = new Track(rot), O = new Track(+on), U = new Track(0), lit = q => +(typeof light === 'function' ? light(q) : light).toFixed(2), me = { X, Y, K, R }, set = (tr, v, t, dur = 0, e = 'inout') => t <= 0 && !dur ? tr.v0 = v : tr.to(v, t, dur, e), FROM = { below: [0, 1000], above: [0, -1100], left: [-1900, 0], right: [1900, 0] };
  me.to = (p, a = 0, dur = .5, { e = 'inout', hop = 0 } = {}) => { const t = s.at(a); for (const [tr, v] of [[X, p.x], [Y, p.y], [K, p.k], [R, p.rot]]) if (v !== undefined) set(tr, v, t, dur, e); if (hop) U.to(hop, t, dur * .5, 'out').to(0, t + dur * .5, dur * .5, 'power2.in'); return me; };
  me.comes = (a = 0, from = 'below', dur = .42) => { const t = s.at(a), [dx, dy] = FROM[from]; X.v0 = x + dx; Y.v0 = y + dy; X.to(x, t, dur, 'out'); Y.to(y, t, dur, 'out'); R.v0 = rot + (dx < 0 || dy > 0 ? -5 : 5); R.to(rot + 1, t, dur, 'out').to(rot, t + dur, .2); return me; };
  me.goes = (a, to = 'below', dur = .4) => { const t = s.at(a), [dx, dy] = FROM[to]; X.to(X.at(t) + dx, t, dur, 'power2.in'); Y.to(Y.at(t) + dy, t, dur, 'power2.in'); return me; };
  me.has = (v, a = 0) => { set(O, +v, s.at(a)); return me; }; me.tips = (deg, a = 0, dur = .2, e = 'out') => { set(R, deg, s.at(a), dur, e); return me; };
  me.item = T.add({ space, depth, front, sort, sig: q => O.at(q) ? [X, Y, K, R, U].map(v => v.at(q).toFixed(2)).join() + lit(q) + (sig?.(q) ?? '') : '', draw(g, q, t, T2, a) { if (!O.at(q)) return; if (space && space !== 'frame' && T.swing(space, q) > .995) return; if (under) { g.beginPath(); g.rect(...under); g.clip(); } g.translate(X.at(q), Y.at(q) - U.at(q)); g.rotate(R.at(q) * Math.PI / 180); g.scale(K.at(q), K.at(q)); draw(g, lit(q), q, a); } }); return me;
}
/** Paper with something written on it, for a hand, a floor, a shelf: leaf(T, { w, h, rows: [{ t: '£64.80', f: "850 120px 'Texturina'", y: 170 }], bars: [[x, y, w]] }).draw(g, 0, 0, { light }). y: from its upper edge to the line on which the letters stand; x: from its left edge. */
export function leaf(T, { w = 430, h = 300, paper = 'white', tint, rows = [], bars = [], seed = 3, lift = .9, ink } = {}) {
  for (const f of new Set(rows.map(r => r.f))) T.s.load(document.fonts.load(f).catch(() => {})); T.need('paper'); for (const r of rows) if (!r.mute) twin(T.s, r.t, -400, 60, 30);
  return cut(crook(-w / 2, -h / 2, w, h, 4, seed), [-w / 2 - 8, -h / 2 - 8, w + 16, h + 16], { paper, tint, lift, seed, ink(c, l) { c.textBaseline = 'alphabetic'; for (const [x, y, bw, bh = 9, col] of bars) { c.fillStyle = col ?? 'rgba(70,92,96,.55)'; c.fillRect(-w / 2 + x, -h / 2 + y, bw, bh); } for (const r of rows) { c.font = r.f; c.fillStyle = r.c ?? '#1f3139'; c.textAlign = r.a ?? 'left'; c.fillText(r.t, (r.a === 'center' ? 0 : -w / 2) + (r.x ?? (r.a === 'center' ? 0 : 36)), -h / 2 + r.y, r.max); } ink?.(c, l); } });
}
/** A stroke of warm light over some words of a sheet: it is drawn from left to right in four pictures. sel: which element of the sheet. */
export function marks(T, sh, sel, at = 0, { colour = 'rgba(255,206,104,.62)', until } = {}) {
  const s = T.s, t0 = s.at(at), t1 = until === undefined ? 1e9 : s.at(until), E = [...sh.body.querySelectorAll(sel)]; if (!E.length) throw new Error(`marks: no "${sel}" on that sheet`);
  for (const e of E) { Object.assign(e.style, { backgroundImage: `linear-gradient(transparent 14%,${colour} 14%,${colour} 90%,transparent 90%)`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 0', padding: '0 .10em', margin: '0 -.10em' }); s.onFrame(t => { const q = tick(t), m = t0 <= 0 ? 9 : beats(q, t0); put(e, 'backgroundSize', m < 0 || q >= t1 ? '0% 100%' : `${[28, 60, 86][m] ?? 100}% 100%`); }); } return sh;
}
/** A little plate that is flipped up in front of somebody: the name is cut through it. x: its middle, y: its foot. */
export function plate(T, text, { x = 960, y = 940, cap = 56, at = 0, space = T.home, depth = 0, paper = 'white', light = .3, until, front = false } = {}) {
  T.need('paper'); const t0 = T.s.at(at), t1 = until === undefined ? 1e9 : T.s.at(until), t = word(text, cap), w = t.w + cap * 1.3, h = cap * 1.9, p = new Path2D(crook(-w / 2, -h, w, h, 3, text.length)); p.addPath(t.path, new DOMMatrix([1, 0, 0, 1, -t.w / 2, -h / 2 + cap / 2])); let c; twin(T.s, text, x - t.w / 2, y - h / 2 - cap / 2, cap);
  return T.add({ space, depth, front, sig: q => q < t0 || q >= t1 ? '' : Math.min(4, beats(q, t0)) + '', draw(g, q) { if (q < t0 - 1e-6 || q >= t1 - 1e-6) return; const m = t0 <= 0 ? 9 : beats(q, t0); g.translate(x, y); g.scale(1, [.24, .72, 1.07, .98][m] ?? 1); g.fillStyle = '#123842'; g.fillRect(-w / 2 + 8, -h + 8, w - 16, h - 16); (c ??= cut(p, [-w / 2 - 6, -h - 6, w + 12, h + 12], { paper, lift: 1, seed: text.length + 2 })).draw(g, 0, 0, { light }); } });
}
/** A clock with sixty slits: the hand of paper goes round, and every second behind it is lit. runs(at, dur, to). num: the number in the middle. */
export function clock(T, { x = 960, y = 470, r = 400, at = 0, to = 57, dur = 1, depth = .5, num = true } = {}) {
  T.need('paper'); const s = T.s, t0 = s.at(at), N = Math.max(1, Math.round(dur * FPS)), n = q => { const m = beats(q, t0); return m < 0 ? 0 : Math.round(to * ease('inout')(clamp((m + 1) / N))); }, slot = i => { const big = i % 5 === 0, a = big ? 11 : 6.5, l = big ? 74 : 50; return new Path2D(`M${-a},${-r} L${a * .9},${-r + 2} L${a * .75},${-r + l} L${-a * .8},${-r + l - 1} Z`); }, S = Array.from({ length: 60 }, (_, i) => slot(i)); let back, hand, was, memo;
  if (num) twin(s, String(to), x - 120, y - 90, 180); for (let i = 0; i < 5; i++) s.sfx('tick', t0 + i * dur / 5, { gain: -10 });
  return T.add({ space: null, depth, sig: q => n(q), draw(g, q) { const v = n(q); g.translate(x, y); (back ??= cut('M0,-486 C190,-486 356,-392 430,-236 C520,-60 506,150 400,300 C300,440 160,492 0,490 C-170,490 -330,420 -420,276 C-512,130 -510,-70 -420,-240 C-340,-390 -190,-486 0,-486 Z', [-520, -500, 1040, 1000], { paper: 'deep', lift: 1.6, seed: 9 })).draw(g, 0, 0, { light: .16, k: r / 400 * 1.02 }); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * 6 * Math.PI / 180); hole(g, S[i], 0, 0, 1, i < v ? 1 : 0, { r: 90, thick: .5 }); g.restore(); }
    if (num) { const t = word(String(v), 250), p = new Path2D(); p.addPath(t.path, new DOMMatrix([1, 0, 0, 1, -t.w / 2, 125])); hole(g, p, 0, 0, 1, 1, { r: 230, thick: 1.2 }); } g.save(); g.rotate(v * 6 * Math.PI / 180); (hand ??= cut(`M-13,${-r + 96} L0,${-r + 60} L12,${-r + 96} L9,-196 L-10,-196 Z`, [-20, -r + 50, 40, r - 230], { paper: 'white', lift: 1, seed: 4 })).draw(g, 0, 0, { light: .6 }); g.restore(); } });
}

// ------------------------------------------------------------------ the letters, and what is in them
/** Envelopes before a lamp, in rows: one sees what is in them. lit(T, [1, 3, 4 …], { at, each }): they come forward one after the other. */
export function lit(T, nos, { at = 0, each = .08, per = 4, x = 960, y = 300, dx = 446, dy = 372, k = .86, depth = .6, on = 1 } = {}) {
  T.need('cut-post-dark', 'cut-post-lit'); const t0 = T.s.at(at), rows = Math.ceil(nos.length / per), spot = i => [x + ((i % per) - (Math.min(per, nos.length - (i / per | 0) * per) - 1) / 2) * dx, y + (i / per | 0) * dy];
  nos.forEach((no, i) => { const t = t0 + i * each, [X, Y] = spot(i); T.add({ depth: depth + (i % 2) * .1, sig: q => t0 <= 0 ? '9' : String(clamp(beats(q, t), -1, 4)), draw(g, q) { const m = t0 <= 0 ? 9 : beats(q, t); if (m < 0) return; const z = [.62, .9, 1.06, .99][m] ?? 1, l = on * ([.4, .15, .8][m] ?? 1), G = g.createRadialGradient(X, Y + 10, 50, X, Y + 10, 300); G.addColorStop(0, `rgba(255,226,160,${.6 * l})`); G.addColorStop(.6, `rgba(244,204,130,${.22 * l})`); G.addColorStop(1, 'rgba(244,204,130,0)'); g.fillStyle = G; g.fillRect(X - 310, Y - 300, 620, 620); envelope(g, X, Y, { k: k * z, rot: [-1.8, 1.3, -.7, 1.6, 1.1, -1.4, .8, -1][i % 8], ghost: no, through: l, light: .15 }); } }); }); return { spot };
}
/** A shelf of dark wood, right across: things stand on it. */
export function shelf(T, { space = null, y = 780, depth = .5, light = .55, paper = 'deep' } = {}) { let c; T.need('paper'); return T.add({ space, depth, sig: () => '', draw(g) { (c ??= cut(`M-200,${y + 3} L900,${y - 3} L2120,${y + 4} L2120,1300 L-200,1300 Z`, [-210, y - 10, 2340, 1320 - y], { paper, lift: 1.7, seed: 11, k: .8, ink(G) { G.fillStyle = 'rgba(12,48,56,.5)'; G.fillRect(-200, y + 46, 2320, 5); G.fillStyle = 'rgba(12,48,56,.22)'; for (const v of [120, 190]) G.fillRect(-200, y + v, 2320, 3); } })).draw(g, 0, 0, { light }); } }); }
/** A syringe of white paper that comes from the right, point first, and touches at jab. */
export function needle(T, { x = 1500, y = 460, to = 1190, at = 0, jab, k = 1 } = {}) {
  T.need('paper'); const s = T.s, body = cut('M0,-6 L70,-9 L70,-34 L84,-34 L84,-46 L360,-44 L360,-66 L378,-66 L378,-16 L470,-14 L470,-58 L490,-58 L490,58 L470,58 L470,14 L378,16 L378,66 L360,66 L360,44 L84,46 L84,34 L70,34 L70,9 L0,6 Z M120,-26 L120,26 L330,25 L330,-25 Z', [-4, -70, 500, 140], { paper: 'white', lift: 1, seed: 4 }), P = prop(T, (g, l) => { g.fillStyle = 'rgba(120,176,178,.75)'; g.fillRect(150, -25, 176, 50); body.draw(g, 0, 0, { light: l }); }, { space: T.home, x, y, k, rot: 9, depth: .5, light: 1 }); P.comes(at, 'right', .3); P.to({ x: to + 60 }, at + .3, .2).to({ x: to }, jab, 2 / FPS, { e: 'out' }).to({ x: to + 40 }, jab + .25, .2); s.sfx('paper-slide', at, { gain: -8 }).sfx('pop', jab, { gain: -10 }); return P;
}
/** The drawer with the birthday cards, as a list of five strips: at off, Rex is lifted from it. */
export function list(T, { off = 0, space = 'frame' } = {}) {
  T.need('paper'); const names = [['Hamish', '3 March'], ['Duchess', '17 May'], ['Rex', '26 January'], ['Juno', '2 August'], ['Gerald', '1 April']], board0 = leaf(T, { w: 1180, h: 850, seed: 9, rows: [{ t: 'Birthday cards', f: "850 84px 'Texturina'", y: 122, x: 70 }], bars: names.map((_, i) => [70, 264 + i * 128, 1040, 3]) }), strips = names.map(([n, d], i) => leaf(T, { w: 1000, h: 100, seed: 3 + i, tint: '#d9c79c', lift: .6, rows: [{ t: n, f: "760 64px 'Piazzolla'", y: 70, x: 40 }, { t: d, f: "560 54px 'Piazzolla'", y: 68, x: 560, c: '#45565a' }] }));
  prop(T, (g, l) => board0.draw(g, 0, 0, { light: l }), { space, x: 960, y: 470, rot: -.5, light: .97, depth: .7 }); strips.forEach((c, i) => { const p = prop(T, (g, l) => c.draw(g, 0, 0, { light: l }), { space, x: 956, y: 255 + i * 128, rot: [.4, -.5, .6, -.3, .5][i], light: 1, depth: .5 - i * .01 }); if (i === 2) p.to({ rot: -5, k: 1.06, y: 255 + i * 128 - 26 }, off, .25, { e: 'out' }).to({ x: 2700, y: 260, rot: -14 }, off + .34, .5, { e: 'power2.in' }); });
}
/** An invitation. What it says to machines stands at the bottom, in small print, blacked out: it is not shown. */
export function invitation(T) {
  T.need('cut-post-dark', 'cut-post-lit'); const R = rng('small print'); return leaf(T, { w: 1080, h: 850, seed: 12, rows: [{ t: 'Harbour Pet Week', f: "900 112px 'Texturina'", y: 168, a: 'center' }, { t: '5 to 11 April', f: "640 72px 'Piazzolla'", y: 270, a: 'center' }, { t: 'A table for you in the tent', f: "560 62px 'Piazzolla'", y: 410, a: 'center' }, { t: 'by the pier?', f: "560 62px 'Piazzolla'", y: 486, a: 'center' }], ink(c) { c.fillStyle = '#c9b98e'; c.strokeStyle = 'rgba(80,96,92,.6)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(-500 + i * 64, 78); c.lineTo(-444 + i * 64, 78); c.lineTo(-472 + i * 64, 116); c.closePath(); c.fillStyle = ['#7fa6a4', '#d9c79c', '#5b858c'][i % 3]; c.fill(); } c.fillStyle = '#1f2f35'; let y = 170; for (let r = 0; r < 7; r++) { let x = -470; while (x < 440) { const w = 26 + R() * 92; if (x + w > 474) break; c.fillRect(x, y, w, 15); x += w + 9; } y += 32; } } });
}
/** A file: a folder with a tab. */
export function folder(T, { name = '', no = '', rows = [], w = 1100, h = 640 } = {}) {
  for (const f of ["850 110px 'Texturina'", "600 60px 'Piazzolla'", "760 74px 'Piazzolla'"]) T.s.load(document.fonts.load(f).catch(() => {})); T.need('paper'); [name, no, ...rows].forEach(t => twin(T.s, t, -400, 60, 30)); const x = -w / 2, y = -h / 2;
  return cut(`M${x},${y + 74} L${x + 40},${y + 70} L${x + 62},${y + 4} L${x + 420},${y} L${x + 446},${y + 70} L${-x},${y + 76} L${-x - 6},${-y} L${x + 4},${-y - 4} Z`, [x - 8, y - 8, w + 16, h + 16], { paper: 'kraft', tint: '#cdb98c', lift: 1.4, seed: 7, ink(c) { c.textBaseline = 'alphabetic'; c.fillStyle = '#24363c'; c.font = "600 50px 'Piazzolla'"; c.fillText(no, x + 92, y + 56); c.font = "850 130px 'Texturina'"; c.fillText(name, x + 90, y + 260); c.font = "760 74px 'Piazzolla'"; rows.forEach((r, i) => c.fillText(r, x + 90, y + 440 + i * 96)); c.fillStyle = 'rgba(70,56,30,.35)'; c.fillRect(x + 90, y + 310, w - 180, 4); } });
}
/** A stroke of a pencil under some words, drawn from left to right. u: how much of it. */
export function under(g, x, y, w, u = 1, c = '#203a63') { g.save(); g.strokeStyle = c; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 12; i++) { const v = i / 12; if (v > u) break; g.lineTo(x + w * v, y + Math.sin(v * 9) * 3.4 - v * 5); } g.stroke(); g.restore(); }
/** A mousetrap of paper, and letters for bait: at `at` the bar comes over. */
export function snap(T, { x = 960, y = 470, k = 1, at = 0 } = {}) {
  T.need('paper', 'cut-post-dark', 'cut-post-lit'); const t0 = T.s.at(at); let plank, bar, coil, rod; T.s.sfx('knock', t0 + 2 / FPS, { gain: -2 }).sfx('thump', t0 + 2 / FPS, { gain: -4 });
  return T.add({ space: 'frame', depth: .5, sig: q => String(clamp(beats(q, t0), -1, 5)), draw(g, q) {
    const m = t0 <= 0 ? 9 : beats(q, t0), u = m < 0 ? -1 : [-.35, .72, 1][m] ?? 1, jump = m >= 2 && m < 4 ? [-16, -5][m - 2] : 0; g.translate(x, y + jump); g.scale(k, k); g.rotate(-.035);
    (plank ??= cut(crook(-700, -300, 1400, 600, 5, 4), [-708, -308, 1416, 616], { paper: 'kraft', tint: '#cbb487', lift: 1.8, seed: 6, ink(c) { c.strokeStyle = 'rgba(96,70,34,.30)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-700, -250 + i * 64); c.bezierCurveTo(-200, -270 + i * 64, 200, -226 + i * 64, 700, -248 + i * 64); c.stroke(); } } })).draw(g, 0, 0, { light: .96 });
    [2, 5, 10, 7, 9, 13].forEach((no, i) => envelope(g, 330 + i * 26, 20 - i * 10, { k: .74, rot: -26 + i * 11, light: 1, through: .7, ghost: no })); (coil ??= cut(Array.from({ length: 9 }, (_, i) => `M-26,${-262 + i * 60} L26,${-274 + i * 60} L26,${-242 + i * 60} L-26,${-230 + i * 60} Z`).join(' '), [-30, -280, 60, 560], { paper: 'grey', lift: .8, seed: 4 })).draw(g, 0, 0, { light: .8 });
    g.save(); g.scale(Math.abs(u) < .1 ? .1 : u, 1); (bar ??= cut('M-20,-286 L560,-286 L560,286 L-20,286 L-20,240 L510,240 L510,-240 L-20,-240 Z', [-26, -292, 594, 584], { paper: 'white', lift: 1.6, seed: 9 })).draw(g, 0, 0, { light: .85 }); g.restore(); if (m < 0) (rod ??= cut('M-560,-14 L330,-10 L330,12 L-560,14 Z', [-566, -20, 902, 40], { paper: 'grey', lift: 1, seed: 3 })).draw(g, 0, 0, { light: .85 });
  } });
}
/** Brass coins, one on the other, until it is a hill. */
export function coinhill(T, { x = 1080, y = 940, n = 460, w = 1560, h = 640, at = 0, dur = 3, k = .30, depth = .6 } = {}) {
  T.need('tin-dark', 'tin-lit'); const t0 = T.s.at(at), R = rng('hill'), L = Array.from({ length: n }, (_, i) => { const v = (i + .5) / n, half = w / 2 * (1 - v * .86) , u = (R() + R() - 1); return { x: x + u * half, y: y - 26 - h * v * (1 - Math.abs(u) * .8) - R() * 12, r: R() * 360, sy: .38 + R() * .5, t: Math.round((v ** .8) * dur * FPS), z: .86 + R() * .26 }; }); let c, done = 0, was = '';
  const one = (g, o, dy = 0) => { g.save(); g.translate(o.x, o.y - dy); g.scale(o.z, o.z * o.sy); g.shadowColor = 'rgba(30,20,8,.55)'; g.shadowBlur = 9; g.shadowOffsetX = 5; g.shadowOffsetY = 9; g.fillStyle = '#6d5122'; g.beginPath(); g.arc(0, 9 / o.sy, 110 * k, 0, 7); g.fill(); g.shadowColor = 'transparent'; iron(g, 'coin', 0, 0, { k, light: .92, rot: o.r }); g.restore(); };
  return T.add({ depth, sig: q => clamp(beats(q, t0), -1, Math.round(dur * FPS) + 5), draw(g, q, t, T, a) { const m = t0 <= 0 ? 1e4 : beats(q, t0); if (m < 0) return; const lie = L.filter(o => m >= o.t + 4).length; if (!c || lie < done) { c = board(W, H); done = 0; } for (; done < lie; done++) one(c.g, L[done]); g.drawImage(c, 0, 0, W, H); for (let i = lie; i < n; i++) { const o = L[i], j = m - o.t; if (j < 0) break; one(g, o, [900, 560, 260, 60][j] ?? 0); } } });
}
/** The notebook beside the telephone, shut: a blue cover with a label. */
export function book2(T, { space = 'phone', x = 1500, y = 760, k = 1, depth = .5, light = q => T.light('phone', q) } = {}) {
  T.s.load(document.fonts.load("850 62px 'Texturina'").catch(() => {})); let a, b, c; twin(T.s, 'Phone log', -400, 60, 30); return T.add({ space, depth, sig: q => light(q).toFixed(2), draw(g, q) { const l = light(q); g.translate(x, y); g.rotate(-.05); g.scale(k, k); (b ??= cut(crook(-196, -250, 400, 520, 3, 6), [-200, -254, 410, 530], { paper: 'white', lift: 1.4, seed: 5 })).draw(g, 10, 6, { light: l }); (a ??= cut(crook(-200, -260, 396, 520, 3, 3), [-206, -266, 410, 534], { paper: 'teal', lift: .8, seed: 7, ink(G) { G.fillStyle = 'rgba(10,42,50,.35)'; G.fillRect(-160, -260, 7, 520); } })).draw(g, 0, 0, { light: l * .8 }); (c ??= cut(crook(-118, -150, 270, 170, 3, 8), [-122, -154, 280, 180], { paper: 'white', lift: .5, seed: 3, ink(G) { G.fillStyle = '#22346b'; G.textAlign = 'center'; G.font = "850 62px 'Texturina'"; G.fillText('Phone', 16, -74); G.fillText('log', 16, -12); } })).draw(g, 0, 0, { light: l }); } });
}
