// The hard, shiny things, photographed once in Blender (bake/tools.py): the foot of the machine, the ripper, the shears, the thimble, and the machine itself. Everything soft is work, everything of metal is a tool.
import { piece, PILES } from './letters.js';
import { pic, drawPiece, ease, cl, mix, HERE } from './stage.js';
const T = {}; let SPEC = null; const spec = () => SPEC ||= fetch(HERE + 'assets/tools.json').then(r => r.json());
/** For what is drawn outside a scene, a transition for instance: wait until these pictures are there. */
export const ready = (...names) => spec().then(J => Promise.all(names.flatMap(n => n === 'shears' ? ['shearsA', 'shearsB'] : [n]).map(n => pic(`tool/${n}.avif`).then(b => { T[n] ||= piece(b, 2, J[n]); }))));
/** Load a tool for a scene: tool(s, 'ripper'). foot, ripper, shears (both halves), thimble, machine (all its parts). The blanket's own acts do it by themselves. */
export function tool(s, name) { const names = name === 'shears' ? ['shearsA', 'shearsB'] : name === 'machine' ? ['machine', 'bar', 'spool', 'crank'] : [name]; s.load(spec().then(J => Promise.all(names.map(n => pic(`tool/${n}.avif`).then(b => { T[n] ||= piece(b, 2, J[n]); }))))); }
/** Draw a tool with its working point at x, y, turned by ang (0 = pointing to the right). w: the width of its picture in pixels of the film. lift: how high it is held. */
export function drawTool(c, name, x, y, ang = 0, { w = 0, k = 1, lift = 0 } = {}) { const p = T[name]; if (!p) return; const q = w ? w / p.w : k; c.save(); c.translate(x, y); c.rotate(ang); c.scale(q, q); c.translate(-p.at[0], -p.at[1]); drawPiece(c, p, { lift: Math.max(3, lift) / q, _rot: ang, shadow: .95 }); c.restore(); }
/** The shears with the screw at x, y; open: the angle between the blades in radians. part: 'A' (above), 'B' (below) or both, so that a cloth can lie between the blades. */
export function drawShears(c, x, y, ang, open, { k = 1.6, lift = 14, part = 'AB' } = {}) { if (part.includes('B')) drawTool(c, 'shearsB', x, y, ang + open / 2, { k, lift }); if (part.includes('A')) drawTool(c, 'shearsA', x, y, ang - open / 2, { k, lift }); }

/** The figure of the AI. It stands on the table and is seen from behind, so that what it has sewn comes towards us.
 *  x, y: the needle plate. k: size (1 = 800 wide). feed: what runs through it: { band: a piece (see band), speed: pixels of the band in a second, w: its width at the lower edge }. m.go(from, to, turns) lets it run: crank, needle bar and band move together; before and after it stands still, needle up. thread: the colour of the reel. */
export function machine(st, { x = 1180, y = 560, k = 1.35, thread = PILES.alone.color, feed = null, name = 'Artificial & Co.', z = 5, floor = 1080, on = -1, off = 1e9 } = {}) {
  const runs = [], s = st.s; tool(s, 'machine'); let dyed = null;
  /** How many stitches it has made at a time. */
  const count = t => { let n = 0; for (const r of runs) { const q = cl(t, r.a, r.b) - r.a, d = r.b - r.a, up = Math.min(.5, d / 3); n += r.v * (q < up ? q * q / 2 / up : q > d - up ? d - up - (d - q) ** 2 / 2 / up : q - up / 2); } return n; };
  const me = st.add({ kind: 'machine', draw(c, n, t) {
    const m = T.machine; if (!m) return; const N = count(t), q = m.points, go = N % 1, dive = N === 0 ? 0 : .5 - .5 * Math.cos(go * Math.PI * 2); c.scale(k, k);
    c.save(); c.translate(-m.at[0], -m.at[1]); drawPiece(c, m, { shadow: 0 }); const S = T.spool, B = T.bar, C = T.crank; if (!dyed) { const o = new OffscreenCanvas(S.bmp.width, S.bmp.height), x = o.getContext('2d'); x.drawImage(S.bmp, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = thread; x.fillRect(0, S.bmp.height * .185, o.width, S.bmp.height * .60); x.globalCompositeOperation = 'destination-in'; x.drawImage(S.bmp, 0, 0); dyed = piece(o, 2); }
    if (name) { c.save(); c.translate(m.w * .515, m.h * .352); c.rotate(.062); c.transform(1, 0, -.06, 1, 0, 0); c.font = `${m.w * .066}px Sacramento`; c.textAlign = 'center'; c.fillStyle = '#5b3a0c'; c.fillText(name, 1, 1.4); c.fillStyle = '#d8a63c'; c.fillText(name, 0, 0); c.restore(); }          // the maker's name, in gold
    c.save(); c.translate(S.on[0], S.on[1] + (Math.floor(N * 2) % 2) * .5); drawPiece(c, dyed, { shadow: 0 }); c.restore();
    c.save(); c.beginPath(); c.rect(q.up[0] - 60, q.up[1] - 3, 120, 260); c.clip(); c.translate(B.on[0], B.on[1] + dive * 24 - 10); drawPiece(c, B, { shadow: 0 }); c.restore();
    { const f = Math.floor((N % 1) * 8 + 1e-6) % 8, w = C.bmp.width / 8; c.drawImage(C.bmp, f * w, 0, w, C.bmp.height, C.on[0], C.on[1], w / 2, C.bmp.height / 2); }
    if (feed && feed.bmp) {                                                            // the finished seam comes towards us, over the edge of the bed and off the picture
      const P = [[q.plate[0] - 1, q.plate[1] + 7, .105], [q.front[0], q.front[1], .148], [q.front[0] - 3, q.front[1] + 26, .152], [q.front[0] - 22, m.h * 1.5, .36]], W = m.w * 1.02, run_ = N * 40 / 560; let v = 0, prev = null; c.imageSmoothingQuality = 'medium';
      for (let i = 0; i < 3; i++) { const [ax, ay, aw] = P[i], [bx, by, bw] = P[i + 1], n = Math.ceil((by - ay) * k / 2.2); for (let j = 0; j < n; j++) { const u = j / n, w = (aw + (bw - aw) * u) * W, x = ax + (bx - ax) * u, y = ay + (by - ay) * u, dy = (by - ay) / n, dv = dy / w * (i === 1 ? .55 : 2.1); let V = (v - run_) * 560; V = ((V % feed.h) + feed.h) % feed.h; const sv = Math.min(dv * 560, feed.h - V); c.drawImage(feed.bmp, 0, V, feed.w, Math.max(1, sv), x - w / 2, y, w, dy + .6); if (i !== 2 || u < .12) { c.globalAlpha = i === 0 ? .10 : i === 1 ? .34 : .34 * (1 - u / .12); c.fillStyle = '#0b1020'; c.fillRect(x - w / 2, y, w, dy + .4); c.globalAlpha = 1; } v += dv; } }
      prev = null; }
    c.strokeStyle = thread; c.lineWidth = 1.7; c.lineCap = 'round'; const P = [[S.on[0] + S.w * .80, S.on[1] + S.h * .42], [q.hook[0], q.hook[1]], [q.up[0] + 9, q.up[1] - 26], [q.needle[0] + 1, q.needle[1] + dive * 24 + 4]]; c.beginPath(); c.moveTo(...P[0]); c.quadraticCurveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2 + 9 * (1 - dive), ...P[1]); c.stroke(); c.beginPath(); c.moveTo(P[1][0] + 4, P[1][1] + 2); c.lineTo(P[1][0] + 13, P[1][1] + 34); c.stroke(); c.beginPath(); c.moveTo(q.up[0] + 1, q.up[1]); c.lineTo(...P[3]); c.stroke(); c.restore();
  }, key: t => (feed?.bmp ? 1 : 0) + count(t).toFixed(3) }, { x, y, z, on, off });
  /** It sews from `from` to `to` (seconds), v stitches a second. */
  me.go = (from, to, v = 6) => { runs.push({ a: from, b: to, v }); return me; }; me.count = count; me.k = k; return me;
}
