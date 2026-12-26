// The people, put together from their parts (bake/people.py) at the joints. They are cut from felt, so they turn a little and stiffly, in steps of a twelfth of a second.
import { piece } from './letters.js';
import { once } from './light.js';
import { pic, drawPiece, shade, ease, HERE, cl, mix } from './stage.js';
import { cut } from './props.js';
let DATA = null; const data = () => DATA ||= fetch(HERE + 'assets/people.json').then(r => r.json());
/** Who there is, and what can be turned: operator (head, arm = on the lever, arm2), desk (head, phone, arm = writes, arm2 = hands something over; she ends at the counter), visitor (from behind: head, arm = with the hat, arm2 = with the umbrella), beginner (head, stack, arms), colleague (head, arm = points to the left, arm2, tie: it swings). */
export const PEOPLE = { operator: { h: 862 }, desk: { h: 560 }, visitor: { h: 876 }, beginner: { h: 872 }, colleague: { h: 876 } };
const SKIN = { operator: '#6a3f28', desk: '#e8b892', visitor: '#d59b78', beginner: '#e2b28c', colleague: '#c58a5e' };
/** A piece of clothing for somebody to wear: the red lining is cut out where the shirt has to be seen. */
const worn = b => { const o = new OffscreenCanvas(b.width, b.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const D = x.getImageData(0, 0, o.width, o.height), d = D.data, X0 = o.width * .40, X1 = o.width * .60, Y1 = o.height * .46; for (let y = 0; y < Y1; y++) for (let q = X0 | 0; q < X1; q++) { const i = 4 * (y * o.width + q), r = d[i], m = cl((r - 1.35 * Math.max(d[i + 1], d[i + 2]) - 6) / 16); d[i + 3] *= 1 - m; } x.putImageData(D, 0, 0); return o; };
/** Put a person on the table. x, y: the middle of the feet (for desk: of the lower edge). k: size, 1 = 860 high. pose: degrees for each part.
 *  hide: parts to leave away. coat: { arms: 'R' } puts the pinstripe jacket on somebody, with one sleeve, the other or both.
 *  me.turn('head', -8, at, dur) turns a part to an angle; me.nod(at), me.shake(at), me.bob(from, to) are small habits; me.lean(deg, at) tilts the whole figure. */
export function person(st, name, { x = 960, y = 940, k = 1, pose = {}, z = 0, on = -1, off = 1e9, shadow = 1, rot = 0, hide = [], coat = null } = {}) {
  const acts = [], P = {}, parts = []; let J = null, W = null;
  if (coat) st.s.load(fetch(HERE + 'assets/clothes.json').then(r => r.json()).then(async d => { const j = d.jacket, get = m => pic(`clothes/jacket-${m}.avif`), b = await get('body'), o = { j, body: piece(once('worn:jacket', () => worn(b)), b.width / j.body.w) }; for (const a of ['L', 'R']) { const q = await get('sleeve' + a); o[a] = piece(q, q.width / j['sleeve' + a].w); } W = o; }));
  st.s.load(data().then(d => { J = d[name]; return Promise.all(Object.keys(J).map(async n => { const b = await pic(`people/${name}-${n}.avif`); P[n] = piece(b, b.width / J[n].w); if (!hide.includes(n)) parts.push(n); })); }).then(() => parts.sort((a, b) => rank(a) - rank(b))));
  const rank = n => J[n].under ? -J[n].under : n === 'body' ? .5 : 1 + (J[n].z || 0), step = t => Math.floor(t * 12 + 1e-6) / 12;
  const angle = (n, t) => { let a = pose[n] || 0; const T = step(t); for (const q of acts) if (q.n === n && T >= q.at) { const p = cl((T - q.at) / q.dur); a = q.f ? a + q.f(p, T) : mix(a, q.to, ease.back(p)); } return a; };
  const me = st.add({ kind: 'person', draw(c, n, t) {
    if (!J) return; const b = J.body, foot = PEOPLE[name].h, lean = angle('all', t); c.rotate(lean * Math.PI / 180); c.translate(-b.w / 2, -foot); const up = angle('up', t); c.translate(0, -up);
    for (const m of parts) { const q = J[m], a = m === 'body' ? 0 : angle(m, t); c.save(); if (q.on) { c.translate(q.on[0], q.on[1]); c.rotate(a * Math.PI / 180); c.translate(-q.at[0], -q.at[1]); } drawPiece(c, P[m], { lift: q.under ? 1 : m === 'body' ? 5 : 2.5, shadow: shadow * (q.under === 2 ? .5 : .8), _rot: (a + lean + n.rot) * Math.PI / 180 }); c.restore();
      if (m === 'body' && W) { const f = coat.k || .53, on = coat.at || [b.w / 2, 186], put = (q, ox, oy, r = 0, at = [0, 0]) => { c.save(); c.translate(ox, oy); c.rotate(r); c.translate(-at[0], -at[1]); drawPiece(c, q, { lift: 6, _rot: r + n.rot * Math.PI / 180 }); c.restore(); }; c.save(); c.translate(on[0] - 380 * f, on[1] - 100 * f); c.scale(f, f); for (const a of ['L', 'R']) if ((coat.arms || '').includes(a)) { const q = W.j['sleeve' + a], r = angle('coat' + a, t) * Math.PI / 180, h = cut('coathand:' + name, 96, 128, g => { g.beginPath(); g.moveTo(22, 0); g.lineTo(76, 0); g.bezierCurveTo(98, 40, 92, 98, 66, 118); g.bezierCurveTo(48, 128, 26, 120, 18, 92); g.bezierCurveTo(4, 88, -2, 52, 12, 42); g.fill(); }, { color: SKIN[name], thick: 12, res: 1.2 }); c.save(); c.translate(q.on[0], q.on[1]); c.rotate(r); c.translate(-q.at[0], -q.at[1]); c.save(); c.translate(a === 'R' ? 108 : 26, 548); drawPiece(c, h, { lift: 6 }); c.restore(); drawPiece(c, W[a], { lift: 6 }); c.restore(); } drawPiece(c, W.body, { lift: 7 }); c.restore(); } }
  }, key: t => J ? (W ? 'w' : '') + ['all', 'up', 'coatL', 'coatR', ...parts].map(m => angle(m, t).toFixed(2)).join() : '-' }, { x, y, k, z, on, off, rot });
  me.turn = (n, to, at, dur = .42) => { acts.push({ n, to, at, dur }); return me; };
  /** A part follows a function of time (degrees), on top of everything else: for somebody who is pulled, leans or trembles. */
  me.follow = (n, f) => { acts.push({ n, at: -1, dur: 1, f: (p, T) => f(T) }); return me; };
  /** Where the joint of a part is on the table at a time: a tie, a hand, something that hangs on somebody. */
  me.point = (n, t, dx = 0, dy = 0) => { if (!J) return [x, y]; const q = J[n], b = J.body, a = (angle('all', t) + rot) * Math.PI / 180, X = (q.on[0] + dx - b.w / 2) * k, Y = (q.on[1] + dy - PEOPLE[name].h - angle('up', t)) * k; return [me.x + X * Math.cos(a) - Y * Math.sin(a), me.y + X * Math.sin(a) + Y * Math.cos(a)]; };
  me.nod = (at, deg = 6, times = 1) => { acts.push({ n: 'head', at, dur: .45 * times, f: p => deg * Math.sin(Math.PI * p * times) ** 2 }); return me; };
  me.shake = (at, deg = 5) => { acts.push({ n: 'head', at, dur: .8, f: p => deg * Math.sin(Math.PI * 4 * p) * (1 - p) }); return me; };
  me.bob = (from, to, n = 'head', deg = 2, per = .8) => { acts.push({ n, at: from, dur: to - from, f: p => p >= 1 ? 0 : deg * Math.sin(p * (to - from) / per * Math.PI) }); return me; };
  me.hop = (at, h = 14) => { acts.push({ n: 'up', at, dur: .3, f: p => h * Math.sin(Math.PI * p) }); return me; };
  me.lean = (to, at, dur = .5) => me.turn('all', to, at, dur); return me;
}
