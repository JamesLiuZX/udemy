// Who lives here: the tin caretaker, the Admiral, the vet, the nurse, the animals. Explained in world.js.
import { CAM, FPS, HK, PIECES, TIN, Track, board, clamp, clipRoom, floor, got, iron, mix, piece, sprite, tick } from './stage.js';

const rad = a => a * Math.PI / 180, turnBy = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const LEG = 234, tall = a => LEG * Math.cos(rad(a)) + (a > 0 ? 65 : -123) * Math.sin(rad(a)),            // a stiff leg with a flat shoe: he steps on the heel, rolls over the toe, and clacks down on the next heel
  STRIDE = 25, KEYS = ['post', 'book', 'till', 'files', 'phone', 'ward'];

// ------------------------------------------------------------------ the caretaker: printed tin, a spring in his back
/** One picture of him. (x, y): the floor between his feet. pose: { set: 'side' | 'front' | 'back', head, roll, dip, legF, legB, up, uF, lF, uB, lB, nod, key, flip }. Angles in degrees, forwards is positive. -> where his hands are */
export function puppet(g, x, y, size, pose = {}, light = 1) {
  const { set = 'side', head = 'a', roll = 0, dip = 0, lean = 0, legF = 0, legB = 0, liftF = 0, liftB = 0, uF = 6, lF = 10, uB = -4, lB = 8, nod = 0, key = 0, flip = false, wind = 0 } = pose, S = TIN[set], B = S.box, k = size / 950, foot = S.feet;
  g.save(); g.translate(x, y); g.scale(flip ? -k : k, k); g.translate(0, dip); g.rotate(rad(roll)); g.translate(-foot[0], -foot[1]);
  const spr = (n, piv, a = 0, to = piv, dy = 0) => { const b = B[n]; if (!b) return; g.save(); g.translate(to[0], to[1] + dy); if (a) g.rotate(rad(a)); sprite(g, 'tin', b, b[4] - piv[0], b[5] - piv[1], light); g.restore(); };
  const hip = [450, 885], T = p => turnBy(p, hip, rad(lean)), arm = q => { const sh = T(S['shoulder' + q]), u = q === 'F' ? uF : uB, l = q === 'F' ? lF : lB, a = lean - u, el = turnBy([S['elbow' + q][0] - S['shoulder' + q][0] + sh[0], S['elbow' + q][1] - S['shoulder' + q][1] + sh[1]], sh, rad(a)), h = turnBy([S['hand' + q][0] - S['elbow' + q][0] + el[0], S['hand' + q][1] - S['elbow' + q][1] + el[1]], el, rad(a - l)); return { sh, el, h, draw: () => { spr('up' + q, S['shoulder' + q], a, sh); spr('lo' + q, S['elbow' + q], a - l, el); }, a: a - l }; };
  const F = arm('F'), K = arm('B'), n = ((Math.round(key) % 6) + 6) % 6, keyAt = () => spr('key' + n, S.hub, lean, T(S.hub)), hd = 'head-' + (B['head-' + head] ? head : 'a'), left = flip && got('tin-left-dark') && TIN.left, face = (st, n) => { const b = left?.[st]?.[n] ?? TIN[st].box[n], to = T(S.neck); g.save(); g.translate(to[0], to[1]); if (lean + nod) g.rotate(rad(lean + nod)); sprite(g, left?.[st]?.[n] ? 'tin-left' : 'tin', b, b[4] - S.neck[0], b[5] - S.neck[1], light); g.restore(); };   // turned over, he wears the head whose letters were printed the wrong way round: AI stays AI
  if (set !== 'back') keyAt(); if (set === 'side') K.draw(); spr('legB', S.hipB, -legB, S.hipB, -liftB); spr('legF', S.hipF, -legF, S.hipF, -liftF); spr('body', hip, lean, hip); if (set === 'front') K.draw(); if (set === 'back') { K.draw(); }
  if (set === 'back' && head === 'over') face('side', 'head-away'); else face(set, hd); if (set === 'back') { F.draw(); keyAt(); } else F.draw(); const m = g.getTransform(); g.restore();
  const inv = g.getTransform().inverse(), out = (p, a) => { const q = inv.transformPoint(m.transformPoint(new DOMPoint(p[0], p[1]))); return { x: q.x, y: q.y, rot: (flip ? -1 : 1) * a + (flip ? -1 : 1) * roll }; };
  return { F: out(F.h, F.a), B: out(K.h, K.a), head: out(T([S.neck[0], S.neck[1] - 170]), nod), k };
}
/** The ring of keys, hanging from a hand. x, y: the hand. swing: degrees. pick: a room; its key stands out. only: ['till', 'files', 'post'] = these keys alone. */
export function ring(g, x, y, k = 1, { light = 0, swing = 0, pick, lift = 0, only = KEYS } = {}) {
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rad(swing)); const R = 128, all = only === KEYS, fan = all ? [50, 30, 10, -10, -30, -50] : only.map((_, i) => ((only.length - 1) / 2 - i) * Math.min(30, 100 / Math.max(1, only.length - 1))); const one = i => { const r = only[i]; if (!r || r === pick) return; const p = [-Math.sin(rad(fan[i] * .8)) * R, R + Math.cos(rad(fan[i] * .8)) * R]; iron(g, 'key-' + r, p[0], p[1], { light, k: 1.12, rot: fan[i] * .74 - swing * .55 }); };
  for (const i of all ? [0, 5, 2] : only.map((_, i) => i).filter(i => i % 2)) one(i); iron(g, 'ring', 0, R, { light }); for (const i of all ? [1, 4, 3] : only.map((_, i) => i).filter(i => i % 2 === 0)) one(i); if (pick) iron(g, 'key-' + pick, 0, R + R - 10 - lift, { light }); g.restore();
}

/** The caretaker in a scene. space: a room, or nothing: he walks on the quay or the gallery of the house. size: his height in the pixels of that space.
    const he = caretaker(T, { space: 'till', x: 300 }); he.walk(900, 'walks').read('reads', 1).does('reach', 'opens'); he.t is the moment at which he is done. */
export function caretaker(T, { space = T.home, x = 400, y, depth, size, keys = false, light, facing = 1, front = false } = {}) {
  const s = T.s, he = { walks: [], places: [{ at: -1, space, depth: depth ?? (space ? 2.2 : -1), size: size ?? (space ? 470 : 115), x, y }], face: new Track(facing), head: new Track('a'), set: new Track('side'), nod: new Track(0), lean: new Track(0), arm: { uF: new Track(null), lF: new Track(null), uB: new Track(null), lB: new Track(null) }, held: [], ring: new Track(+keys), pick: new Track(null), dead: new Track(0), y: new Track(0), show: new Track(1), t: 0, steps: [] };
  const when = at => at === undefined ? he.t : Math.ceil(Math.max(0, s.at(at)) * FPS - 1e-4) / FPS, place = q => { let p = he.places[0]; for (const o of he.places) if (o.at <= q + 1e-6) p = o; return p; };
  const xAt = q => { let v = place(q).x; const from = place(q).at; for (const w of he.walks) { if (w.t0 < from - 1e-6 || q < w.t0 - 1e-6) continue; v = q >= w.t1 - 1e-6 ? w.x1 : stepAt(w, q).x; } return v; };
  const stepAt = (w, q) => { let i = (q - w.t0) * FPS + 1e-3, j = 0; while (j < w.steps.length - 1 && i >= w.steps[j].n) i -= w.steps[j++].n; const S = w.steps[j], p = clamp(i / S.n), A = Math.asin(clamp(w.D / (2 * LEG * w.k), 0, .7)) / Math.PI * 180, first = j === 0, last = j === w.steps.length - 1, st = first ? mix(0, -A, p) : last ? mix(A, 0, p) : mix(A, -A, p), sw = first ? mix(0, A, p) : last ? mix(-A, 0, p) : mix(-A, A, p); return { x: w.x0 + w.dir * (S.from + S.d * p), st, sw, foot: S.foot, p, j, pic: Math.round((q - w.t0) * FPS) }; };

  /** Walks to x (in the pixels of the space he is in). pace: 1 is his ordinary, slightly hurried walk. */
  he.walk = (x1, at, { pace = 1 } = {}) => { const t0 = when(at), p = place(t0), k = p.size / 950, x0 = xAt(t0), d = Math.abs(x1 - x0), dir = Math.sign(x1 - x0) || 1, D0 = 2 * LEG * k * Math.sin(rad(STRIDE)), n = Math.max(1, Math.round(d / D0)), D = d / n, a = Math.max(2, Math.round(4 / pace)), b = Math.max(2, Math.round(3 / pace)), steps = []; let from = 0, N = 0;
    for (let j = 0; j <= n; j++) { const half = j === 0 || j === n, foot = j % 2 ? 'B' : 'F', c = half ? 2 : foot === 'F' ? a : b, len = half ? D / 2 : D; steps.push({ n: c, d: len, from, foot }); from += len; N += c; }
    const w = { t0, t1: t0 + N / FPS, x0, x1, dir, D, k, steps }; he.walks.push(w); he.walks.sort((p, q) => p.t0 - q.t0); if (he.face.at(t0) !== dir) he.face.to(dir, t0); let i = 0; for (const S of steps) { i += S.n; he.steps.push({ t: t0 + i / FPS, foot: S.foot, x: w.x0 + dir * (S.from + S.d) }); } he.t = w.t1; return he; };
  /** He stands somewhere else from now on: another room, the quay, the gallery. */
  he.stands = (o, at) => { const t = when(at), p = place(t); he.places.push({ ...p, y: undefined, ...o, depth: o.depth ?? (o.space === undefined ? p.depth : o.space ? 2.2 : -1), size: o.size ?? (o.space === undefined ? p.size : o.space ? 470 : 115), x: o.x ?? xAt(t), at: t }); he.places.sort((a, b) => a.at - b.at); return he; };
  /** Turns: 1 to the right, -1 to the left. */
  he.turn = (dir, at) => { he.face.to(dir, when(at)); return he; };
  /** Which side of him we see: 'side', 'front' (he looks at us), 'back' (the key in his back). */
  he.shows = (set, at) => { he.set.to(set, when(at)); return he; };
  /** Where he looks: 'a' straight ahead, 'front' at us, 'away', 'left', 'right' (with shows('front')), 'over' (his shoulder, with shows('back')). nod: degrees, down is positive. */
  he.looks = (head, at, nod) => { const t = when(at); if (head) he.head.to(head, t); if (nod !== undefined) he.nod.to(nod, t, .2, 'out'); return he; };
  /** Any position of the arms: he.arms({ uF: 60, lF: 40 }, at, seconds). uF: the near upper arm, lF: the bend of its elbow; uB, lB the far one; null lets it swing again. */
  he.arms = (o, at, dur = .25, e = 'out') => { const t = when(at); for (const [k, v] of Object.entries(o)) { const tr = he.arm[k], was = tr.at(t); if (v === null || was === null) { if (v !== null) tr.to({ uF: 6, lF: 10, uB: -4, lB: 8 }[k], t); else { tr.to({ uF: 6, lF: 10, uB: -4, lB: 8 }[k], t, dur, e); tr.to(null, t + dur + .01); continue; } } tr.to(v, t, dur, e); } he.t = Math.max(he.t, t + dur); return he; };
  const act = { carry: { uF: 26, lF: 66, uB: 22, lB: 72 }, read: { uF: 34, lF: 82, uB: 30, lB: 86 }, reach: { uF: 72, lF: 14 }, hold: { uF: 30, lF: 74 }, show: { uF: 62, lF: 62 }, salute: { uF: 126, lF: 22 }, shrug: { uF: 34, lF: 46, uB: 40, lB: 30 }, down: { uF: null, lF: null, uB: null, lB: null } };
  const FRONT = { salute: { uF: -120, lF: -95 }, shrug: { uF: -18, lF: -84, uB: 18, lB: 84 }, hold: { uF: -22, lF: -112 }, show: { uF: -44, lF: -58 } };             // seen from the front, his arms go to the sides
  /** 'shrug' | 'carry' | 'read' | 'reach' | 'hold' (something up in one hand) | 'show' | 'salute' | 'down' (lets them swing). */
  he.does = (what, at, dur) => { const t = when(at); if (!act[what]) throw new Error(`the caretaker can't "${what}". He can: ${Object.keys(act).join(', ')}`); he.arms((he.set.at(t) === 'front' && FRONT[what]) || act[what], t, dur); if (what === 'read') he.nod.to(9, t, .25, 'out'); if (what === 'down') he.nod.to(0, t, .25, 'out'); return he; };
  /** He holds up what he has in his hand and reads it: he.read('he reads', 1). */
  he.read = (at, dur = 1) => { const t = when(at); he.does('read', t); he.t = t + dur; return he; };
  /** Salutes: up in three pictures, holds, down. */
  he.salute = (at, hold = .8) => { const t = when(at); he.does('salute', t, .25); he.lean.to(-3, t, .17, 'out').to(0, t + .3, .17, 'out'); he.does('down', t + .25 + hold, .25); return he; };
  /** He bows, from the hip, and comes up again: he.bows('says please', { deg: 16, hold: .4 }).bows(undefined, { deg: 30 }), the second time deeper. */
  he.bows = (at, { deg = 16, hold = .4 } = {}) => { const t = when(at); he.lean.to(deg, t, .25, 'out').to(0, t + .25 + hold, .25, 'out'); he.nod.to(deg * .5, t, .25, 'out').to(0, t + .25 + hold, .25, 'out'); he.t = t + .5 + hold; return he; };
  /** Writes on the slip that he holds: the hand goes to and fro. */
  he.writes = (at, dur = 1) => { const t = when(at); he.does('read', t, .2); he.arm.lF.to(70, t + .2); for (let i = 0; i < dur * FPS - 4; i++) he.arm.lF.to(70 + [0, 7, 3, 10, 5, 12][i % 6], t + .25 + i / FPS); he.t = t + dur; return he; };
  /** He carries a thing: draw(g, light, q) with the hand at (0, 0). hand: 'F' or 'B'. until: when he puts it down. */
  he.holds = (draw, at, until, { hand = 'F', behind = false } = {}) => { he.held.push({ draw, at: when(at), until: until === undefined ? 1e9 : when(until), hand, behind }); return he; };
  /** The ring of keys in his hand; pick: one key stands out. */
  he.takesKeys = (at, on = 1) => { he.ring.to(+on, when(at)); return he; };
  he.picks = (room, at) => { he.pick.to(room, when(at)); return he; };
  /** His spring runs down: slower, slower, stop, in the middle of whatever he does. wound() starts him again. */
  he.runsDown = (at, dur = 1.2) => { const t = when(at); he.dead.to(1, t, dur, 'out'); he.lean.to(9, t + dur * .4, dur * .6, 'in'); he.nod.to(16, t + dur * .5, dur * .5, 'in'); he.t = t + dur; return he; };
  he.wound = at => { const t = when(at); he.dead.to(0, t); he.lean.to(-4, t, .17, 'out').to(0, t + .17, .17, 'out'); he.nod.to(0, t, .17, 'out'); return he; };
  /** Up a ladder or down: h pixels above the floor. */
  he.climbs = (h, at, dur = .13) => { const t = when(at); he.y.to(-h, t, dur, 'power2.in'); he.t = t + dur; return he; };
  /** On the ladder beside the chest: hops to the height of a drawer and pulls it out. he.pulls(c, 'CLIENTS', at).pulls(c, 'PAYMENTS').passes(c, 'PHONE LOG').pulls(c, 'CARDS'). c: a chest(); he stands at x: 350 and looks to the right. One drawer takes five pictures. */
  he.pulls = (c, name, at, pull = true) => { const t = when(at), p = place(t), y = c.at(name)[1], fl = p.y ?? floor(p.depth), z = p.size / 470, feet = clamp(y + 261 * z, Math.min(fl, 108 + p.size), fl), u = Math.acos(clamp((y - feet + 288 * z) / (148 * z), -.95, .95)) * 180 / Math.PI - 7; he.y.to(feet - fl, t, 1.5 / FPS, 'power2.in'); he.t = t + 2 / FPS; if (!pull) { he.t = t + 4 / FPS; return he; } he.arms({ uF: u, lF: 14 }, t + 1 / FPS, 1 / FPS); he.arms({ uF: u - 38, lF: 74 }, t + 2 / FPS, 2 / FPS); c.opens(name, t + 2 / FPS, 2 / FPS); he.t = t + 5 / FPS; return he; };
  he.passes = (c, name, at) => he.pulls(c, name, at, false);
  he.hides = (at, on = false) => { he.show.to(+on, when(at)); return he; };

  const poseAt = q => {
    const w = he.walks.find(w => q >= w.t0 - 1e-6 && q < w.t1 - 1e-6), dead = he.dead.at(q), P = { set: he.set.at(q), head: he.head.at(q), nod: he.nod.at(q), lean: he.lean.at(q), flip: he.face.at(q) < 0 }, free = { uF: 6, lF: 10, uB: -4, lB: 8 }; let turns = 0; for (const v of he.walks) turns += clamp((q - v.t0) * FPS, 0, (v.t1 - v.t0) * FPS); P.key = Math.floor(turns + 1e-3);
    if (w) { const S = stepAt(w, q), near = S.foot === 'F', up = Math.sin(Math.PI * S.p); P.legF = near ? S.st : S.sw; P.legB = near ? S.sw : S.st; P[near ? 'liftB' : 'liftF'] = Math.max(0, tall(S.sw) - tall(S.st)) + 13 * up; P.dip = LEG - tall(S.st) + (near ? 0 : 9 * up); P.roll = (near ? 1.9 : -2.9) * up; P.lean += 2.2; P.nod -= P.roll * .7; free.uF = 6 - P.legF * .85; free.uB = -4 - P.legB * .85; free.lF = 16; free.lB = 16; P.walk = S; }
    else { const l = he.walks.filter(v => v.t1 <= q + 1e-6).at(-1), n = l ? Math.round((q - l.t1) * FPS) : 99; if (n < 4) P.lean += [3.4, -1.8, .8, 0][n]; const t = he.face.keys.filter(k => k.at <= q + 1e-6 && k.at > 0).at(-1); if (t && Math.round((q - t.at) * FPS) < 1 && P.set === 'side') P.set = 'front'; }
    if (he.ring.at(q)) free.uF = w ? 20 - P.legF * .22 : 18, free.lF = 58;                                            // the ring is too large to hang beside a leg: he carries it in front of him
    for (const k of ['uF', 'lF', 'uB', 'lB']) P[k] = he.arm[k].at(q) ?? free[k]; if (dead) P.key = Math.floor(P.key * (1 - .001)); return P;
  };
  he.poseAt = poseAt; he.xAt = xAt; he.placeAt = place;
  const swing = q => { let a = 0; for (const w of he.walks) { if (q >= w.t0 - 1e-6 && q < w.t1 - 1e-6) { const S = stepAt(w, q); a += -w.dir * 5 + 7 * Math.sin((S.j + S.p) * Math.PI); } else if (q >= w.t1) { const d = q - w.t1; if (d < 1.6) a += w.dir * 13 * Math.sin(d * 9) * Math.exp(-d * 2.6); } } for (const k of he.ring.keys) { const d = q - k.at; if (d > 0 && d < 1.4) a += 15 * Math.sin(d * 9.5) * Math.exp(-d * 2.8); } return Math.round(a * 4) / 4; };
  const cv = board(10, 10), done = board(10, 10); let mem = '';
  const item = { get space() { return place(T.q ?? 0).space; }, get depth() { return place(T.q ?? 0).depth; }, front: false,
    sig: q => { const p = place(q); return he.show.at(q) ? [xAt(q).toFixed(2), he.y.at(q).toFixed(1), p.space, JSON.stringify(poseAt(q)), T.light(p.space, q).toFixed(2), he.ring.at(q), he.pick.at(q), swing(q), he.held.map(h => q >= h.at - 1e-6 && q < h.until - 1e-6 ? 1 : 0).join('')].join() : ''; },
    draw(g, q, t, T, a) {
      if (!he.show.at(q)) return; const p = place(q), X = xAt(q), Y = (p.y ?? (p.space ? floor(p.depth) : 850)) + he.y.at(q), P = poseAt(q), l = light ?? (p.space ? mix(.0, 1, T.light(p.space, q)) : .3 * Math.max(...Object.keys(T.doors).map(r => T.light(r, q)))), z = clamp(Math.ceil(a * p.size / 950 * 8 - .02) / 8, .125, 1.125), key = item.sig(q) + z.toFixed(3); if (p.space && p.depth > -.5 && !front) { if (T.swing(p.space, q) > .995) return; clipRoom(g, T, p.space); }
      const w = 1500 * z, h = 1400 * z; if (mem !== key) { mem = key; cv.width = Math.ceil(w); cv.height = Math.ceil(h); const c = cv.g; c.imageSmoothingQuality = 'high'; const bx = w / 2, by = 1180 * z, behind = he.held.filter(o => q >= o.at - 1e-6 && q < o.until - 1e-6); let H = puppet(c, bx, by, 950 * z, P, l); const things = f => { for (const o of behind) if (o.behind === f) { const u = H[o.hand]; c.save(); c.translate(u.x, u.y); c.scale(z, z); o.draw(c, l, q, u); c.restore(); } if (!f && he.ring.at(q)) ring(c, H.F.x, H.F.y - 14 * z, .54 * z, { light: l, swing: swing(q), pick: he.pick.at(q) }); };
        if (behind.some(o => o.behind)) { cv.width = cv.width; c.imageSmoothingQuality = 'high'; things(true); H = puppet(c, bx, by, 950 * z, P, l); } things(false); done.width = cv.width; done.height = cv.height; const D = done.g; D.shadowColor = l > .5 ? 'rgba(52,34,14,.42)' : 'rgba(6,24,30,.5)'; D.shadowBlur = 22 * z; D.shadowOffsetX = 16 * z; D.shadowOffsetY = 12 * z; D.drawImage(cv, 0, 0); }
      const k = p.size / 950, m = g.getTransform(); g.save(); g.translate(X, Y); g.scale(1, .16); const S = g.createRadialGradient(0, 0, 20 * k, 0, 0, 250 * k); S.addColorStop(0, `rgba(6,24,30,${.62 - .12 * l})`); S.addColorStop(.45, 'rgba(6,24,30,.32)'); S.addColorStop(1, 'rgba(6,24,30,0)'); g.fillStyle = S; g.beginPath(); g.arc(0, 0, 260 * k, 0, 7); g.fill(); g.restore();
      const o = m.transformPoint(new DOMPoint(X, Y)); g.setTransform(1, 0, 0, 1, 0, 0); const q0 = a * p.size / 950 / z; g.drawImage(done, 0, 0, cv.width, cv.height, o.x - w / 2 * q0, o.y - 1180 * z * q0, cv.width * q0, cv.height * q0);
    } };
  T.need('tin-dark', 'tin-lit'); T.add(item); if (front) item.front = true; return he;
}

// ------------------------------------------------------------------ people and animals of paper
/** Any puppet of cut paper, with joints that turn over time. */
function cutout(T, plate, { space = T.home, x = 960, y, depth, k = 1, light, flip = false, order }) {
  const s = T.s, box = PIECES[plate].box, me = { X: new Track(x), Y: new Track(y ?? (space ? floor(depth ?? 2.2) : 850)), K: new Track(k), rot: {}, on: {}, flip: new Track(flip) }; T.need(`cut-${plate}-dark`, `cut-${plate}-lit`); for (const n in box) me.rot[n] = new Track(0), me.on[n] = new Track(1);
  me.to = (p, at, dur = .5, e = 'inout') => { const t = s.at(at); for (const [q, v] of [[me.X, p.x], [me.Y, p.y], [me.K, p.k]]) if (v !== undefined) t <= 0 && !dur ? q.v0 = v : q.to(v, t, dur, e); return me; };
  me.turns = (part, deg, at = 0, dur = .25, e = 'out') => { const t = s.at(at); t <= 0 ? me.rot[part].v0 = deg : me.rot[part].to(deg, t, dur, e); return me; };
  me.has = (part, on, at = 0) => { const t = s.at(at); t <= 0 ? me.on[part].v0 = +on : me.on[part].to(+on, t); return me; };
  me.held = []; me.holds = (draw, at = 0, until) => { me.held.push({ draw, at: s.at(at), until: until === undefined ? 1e9 : s.at(until) }); return me; };
  const c = board(10, 10); let mem = ''; const lit = q => +(light ?? (space ? T.light(space, q) : .3)).toFixed(2);
  me.item = T.add({ space, depth: depth ?? 2.2, sig: q => [me.X.at(q).toFixed(1), me.Y.at(q).toFixed(1), me.K.at(q).toFixed(3), me.flip.at(q), lit(q), ...Object.keys(box).map(n => me.rot[n].at(q).toFixed(1) + me.on[n].at(q)), me.held.map(h => +(q >= h.at - 1e-6 && q < h.until - 1e-6)).join(''), me.extra?.(q) ?? ''].join(), draw(g, q, t, T, a) {
    if (space) { if (T.swing(space, q) > .995) return; clipRoom(g, T, space); } const l = lit(q), k = me.K.at(q); g.translate(me.X.at(q), me.Y.at(q)); g.scale(me.flip.at(q) ? -k : k, k); const z = Math.min(1, a * k), key = me.item.sig(q) + z.toFixed(2), w = 2100, h = 1900; if (key !== mem) { mem = key; c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); c.g.imageSmoothingQuality = 'high'; c.g.setTransform(z, 0, 0, z, w / 2 * z, 1300 * z); order(c.g, q, l, me); c.g.setTransform(1, 0, 0, 1, 0, 0); }
    g.shadowColor = l > .5 ? 'rgba(60,36,12,.42)' : 'rgba(6,24,30,.5)'; g.shadowBlur = 16 * a; g.shadowOffsetX = 9 * a; g.shadowOffsetY = 11 * a; g.drawImage(c, -w / 2, -1300, w, h);
  } }); return me;
}
/** What somebody holds in the hand of his free arm: me.holds(draw(g, light, q), at, until), the hand is at (0, 0). */
const inHand = (g, me, q, l, piv, d, r) => { for (const h of me.held ?? []) if (q >= h.at - 1e-6 && q < h.until - 1e-6) { const [x, y] = turnBy([piv[0] + d[0], piv[1] + d[1]], piv, rad(me.rot.arm.at(q))); g.save(); g.translate(x - r[0], y - r[1]); h.draw(g, l, q); g.restore(); } };
const joint = (g, plate, n, root, me, q, l, at, to) => { const A = PIECES[plate].at, p = at ?? A[n] ?? root, o = to ?? p; if (me.on[n].at(q)) piece(g, plate, n, o[0] - root[0], o[1] - root[1], { at: p, rot: me.rot[n].at(q), light: l }); };

/** The Admiral, 41 years old, with a sprained foot: the only loud thing in the film. He knows the rules by heart. k = 1: 1000 px high. */
export function admiral(T, o = {}) {
  const A = PIECES.admiral.at, r = A.root, me = cutout(T, 'admiral', { space: 'ward', x: 1560, y: 456, depth: 3.6, k: .40, ...o, order(g, q, l, me) { const wide = me.wide.at(q), w = me.rot.wing.at(q), sx = A.wing[0] - r[0], sy = A.wing[1] - r[1]; if (wide) piece(g, 'admiral', 'spread', sx - 96, sy + 70, { at: A.spread, rot: -74 + w * .6, light: l, k: .96 }); joint(g, 'admiral', 'body', r, me, q, l, r); joint(g, 'admiral', 'foot', r, me, q, l, [380, 735]); if (!wide) joint(g, 'admiral', 'wing', r, me, q, l); else piece(g, 'admiral', 'spread', sx + 4, sy + 66, { at: A.spread, rot: 66 - w * .6, light: l, flip: true });
    const h = me.rot.head.at(q), b = turnBy(A.beak, A.head, rad(h)); piece(g, 'admiral', 'beak', b[0] - r[0], b[1] - r[1], { at: A.beak, rot: h + me.rot.beak.at(q), light: l }); joint(g, 'admiral', 'head', r, me, q, l); } });
  me.wide = new Track(0); me.extra = q => me.wide.at(q);
  /** His beak goes while he speaks. */
  me.talks = (at, dur = 1.2) => { const t = T.s.at(at); for (let i = 0; i < dur * FPS; i++) me.rot.beak.to([0, -16, -7, -19, -3, -13, 0, -17][i % 8], t + i / FPS); me.rot.beak.to(0, t + dur); return me; };
  /** Opens his wings, and shuts them. */
  me.spreads = (at, on = 1) => { const t = T.s.at(at); t <= 0 ? me.wide.v0 = +on : me.wide.to(+on, t); if (on && t > 0) me.rot.wing.to(-22, t).to(6, t + .09, .2, 'out').to(0, t + .3, .2, 'out'); return me; };
  return me;
}
/** Dr Wilma Crake: big, calm, boots, a coat over her arm. Only in the evening and in the morning. k = 1: 990 px high. */
export function crake(T, o = {}) { const A = PIECES.crake.at, r = A.root, me = cutout(T, 'crake', { x: 700, k: .9, ...o, order(g, q, l, me) { joint(g, 'crake', 'body', r, me, q, l, r); joint(g, 'crake', 'head', r, me, q, l); joint(g, 'crake', 'arm', r, me, q, l, A.arm, A.armat); inHand(g, me, q, l, A.armat, [-226, 322], r); } }); if (!o.arm) me.on.arm.v0 = 0; return me; }
/** Joan Tibbet, the nurse: thin, on her bicycle by half past seven. */
export function joan(T, o = {}) { const A = PIECES.joan.at, r = A.root, me = cutout(T, 'joan', { x: 1200, k: .9, ...o, order(g, q, l, me) { joint(g, 'joan', 'body', r, me, q, l, r); joint(g, 'joan', 'head', r, me, q, l); joint(g, 'joan', 'arm', r, me, q, l, A.arm, A.armat); inHand(g, me, q, l, A.armat, [96, 60], r); } }); return me; }
/** The patients: 'dog' (with his collar like a lampshade), 'cat', 'tortoise', 'goose', 'gull'. They sleep where they belong; o moves them. */
export function animal(T, who, o = {}) {
  const B = PIECES.ward.box, home = { dog: { x: 486, y: 804, k: .86 }, cat: { x: 1096, y: 880, k: .86 }, tortoise: { x: 1066, y: 500, k: .72 }, goose: { x: 1424, y: 926, k: .62 }, gull: { x: 1200, y: 430, k: .7 } }[who], foot = { dog: [320, 460], cat: [947, 462], tortoise: [1397, 352], goose: [346, 1038], gull: [1120, 834] }[who]; if (!home) throw new Error(`no animal "${who}"`);
  return cutout(T, 'ward', { space: 'ward', depth: who === 'goose' ? 2.8 : 4.3, ...home, ...o, order(g, q, l, me) { const at = (n, p = foot, rot = me.rot[n].at(q), to = p) => me.on[n].at(q) && piece(g, 'ward', n, to[0] - foot[0], to[1] - foot[1], { at: p, rot, light: l }); if (who === 'goose') { at('goose'); at('gooseneck', PIECES.ward.at.gooseneck, me.rot.gooseneck.at(q), PIECES.ward.at.gooseneckat); } else { at(who); if (who === 'dog') at('cone', [420, 340], me.rot.cone.at(q)); } } });
}
/** All patients of tonight, asleep in the ward, and the Admiral on his perch. */
export const patients = (T, who = ['dog', 'cat', 'tortoise', 'goose'], { parrot = true } = {}) => ({ ...Object.fromEntries(who.map(w => [w, animal(T, w)])), ...(parrot ? { admiral: admiral(T) } : {}) });
/** The caretaker's face from very near, as large as the frame: face(T, { x, y, k, light }). x, y: the tip of his nose. */
export function face(T, { x = 960, y = 560, k = 1, depth = 1, light = 1, space = T.home } = {}) { T.need('macro-face-dark', 'macro-face-lit'); const M = TIN.macro.face; return T.add({ space, depth, sig: q => (typeof light === 'function' ? light(q) : light), draw(g, q) { g.translate(x, y); g.scale(k, k); g.shadowColor = 'rgba(40,24,8,.45)'; g.shadowBlur = 40; g.shadowOffsetX = 18; g.shadowOffsetY = 20; sprite(g, 'macro-face', M.box, -M.at[0], -M.at[1], typeof light === 'function' ? light(q) : light); } }); }
