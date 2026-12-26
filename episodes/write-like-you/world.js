import { T, C, css, clamp, lerp, step, rnd, noise, hash, sheetOf, card, clouds, table, light, LIGHT, ready, castShadow } from './paper.js';
import * as P from './props.js';
import { Plant, Print } from './plants.js';
import { Leaf } from './plants.js';
import { Person } from './people.js';
import * as Q from './loose.js';
import { MyPage } from './page.js';
import { W, H, PAGE, EASE, Thing } from './thing.js';
export { C, T, W, H, PAGE, EASE, Thing, ready };
const M = () => new DOMMatrix();

class Page { constructor() { this.things = []; } }

export class Album {
  constructor(s, ep) { this.s = s; this.ep = ep; this.count = 0; this.pages = [new Page()]; this.cur = this.pages[0]; this.turns = []; this.cam = { x: PAGE.w / 2, y: PAGE.h / 2, z: .5, r: 0 }; this.shots = []; }
  /** A phrase that is spoken, '#cue', or seconds of the scene. */
  t(w) { return typeof w === 'number' ? w : this.s.at(w); }
  /** Where the camera stands at the start: the point of the page in the middle of the frame, and the zoom (.5 one page, 1 a quarter of it, 2 very near). */
  view(x, y, z = 1, r = 0) { this.cam = { x, y, z, r }; return this; }
  /** Move the camera: to { x, y, z, r }. */
  move(when, to, dur = 1.2, ease = 'push') { const t = this.t(when), at = this.shot(t), seg = { t, d: dur, e: EASE[ease] || ease, to: {} }; for (const p in to) seg.to[p] = [at[p], to[p]]; this.shots.push(seg); return this; }
  shot(t) { const c = { ...this.cam }; for (const g of this.shots) { if (t < g.t) continue; const q = g.e(clamp((t - g.t) / g.d)); for (const p in g.to) c[p] = p === 'z' ? Math.exp(lerp(Math.log(g.to[p][0]), Math.log(g.to[p][1]), q)) : lerp(g.to[p][0], g.to[p][1], q); } return c; }
  matrix(c) { return M().translate(W / 2, H / 2).scale(c.z).rotate(c.r).translate(-c.x, -c.y); }

  /** Into a photograph (made with into: true): the camera goes down until there is nothing but the picture, and what is near comes loose from what is far. Then move it a little with drift(). */
  enter(photo, when, { dur = 1.7, z = 1.02, dx = 0, dy = 0 } = {}) { const t = this.t(when), s = photo.state(t), R = photo.f.into.rect, w = photo.w - 2 * photo.b, h = photo.h - 2 * photo.b, u = -photo.w / 2 + photo.b + (R[0] + R[2]) / 2 * w, v = -photo.h / 2 + photo.b + (R[1] + R[3]) / 2 * h, p = photo.matrix(s).transformPoint({ x: u, y: v }), Z = W / ((R[2] - R[0]) * w * s.k); this.home = { x: p.x, y: p.y, z: Z }; return this.move(t, { x: p.x + dx / Z, y: p.y + dy / Z, z: Z * z, r: -s.r }, dur); }
  /** Inside a picture: a step to the side, in pixels, and nearer. */
  drift(when, { dx = 0, dy = 0, z = 1.05 } = {}, dur = 5) { const q = this.home; return this.move(when, { x: q.x + dx / q.z, y: q.y + dy / q.z, z: q.z * z }, dur, 'soft'); }

  // ---- what lies on the page
  write(text, o) { return new P.Pencil(this, text, o); }
  mark(kind, ...a) { return new P.Mark(this, kind, ...a); }
  photo(name, o) { return new P.Photo(this, name, o); }
  corners(o) { return new P.Corners(this, o); }
  slip(text, o) { return new P.Slip(this, text, o); }
  letter(text, o) { return new P.Letter(this, text, o); }
  cutting(o) { return new P.Cutting(this, o); }
  phone(o) { return new P.Phone(this, o); }
  stamps(o) { return new P.Stamps(this, o); }
  sitter(o) { return new P.Sitter(this, o); }
  number(text, o) { return new P.Number(this, text, o); }
  plant(who, o) { return new Plant(this, who, o); }
  print(who, o) { return new Print(this, who, o); }
  leaf(o) { return new Leaf(this, o); }
  person(who, o) { return new Person(this, who, o); }
  strip(text, o) { return new Q.Strip(this, text, o); }
  flap(text, o) { return new Q.Flap(this, text, o); }
  pocket(text, o) { return new Q.Flap(this, text, { z: 5, hinge: false, ...o }); }
  tag(text, o) { return new Q.Tag(this, text, o); }
  envelope(text, o) { return new Q.Envelope(this, text, o); }
  ticket(o) { return new Q.Ticket(this, o); }
  tally(n, o) { return new Q.Tally(this, n, o); }
  rubber(text, o) { return new Q.Rubber(this, text, o); }
  scraps(words, o) { return new Q.Scraps(this, words, o); }
  scissors(o) { return new Q.Scissors(this, o); }
  stub(o) { return new Q.Stub(this, o); }
  judge(o) { return new Q.Judge(this, o); }
  mypage(o) { return new MyPage(this, o); }
  glass({ stain, ...o } = {}) { return new P.Glass(this, { ...o, stain: stain && this.stain(stain) }); }
  stain({ who, ...o }) { const q = new Print(this, who, { z: 91, ...o }), L = this.cur.things; L.splice(L.indexOf(q), 1); return q; }
  /** Turn the page. Whatever is made after this call lies on the next one. The glassine between them follows a moment later: glass false = there is none, 'stay' = it stays down. */
  turn(when, { dur = 1.15, glass = true, after = .55 } = {}) { const t = this.t(when), p = new Page(); this.pages.push(p); this.cur = p; this.turns.push({ t, d: dur }); if (glass) { const g = this.glass({ z: 90, ...(typeof glass === 'object' ? glass : {}) }); if (glass !== 'stay') g.away(t + dur * after, dur * 1.05); p.glass = g; } return this; }

  // ---- drawing
  /** The bare card; and, where the camera sees that far, the gutter, the edges, the cover and the table. */
  ground(c, V, z) {
    const mip = z < .72 ? .5 : z > 1.32 ? 2 : 1, t = card(mip), p = c.createPattern(t, 'repeat'); p.setTransform(V.scale(1 / mip)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = p; c.fillRect(0, 0, W, H); c.setTransform(V); c.imageSmoothingQuality = 'high'; c.drawImage(clouds(), -1000, -1000, 6000, 3400);
    const { gutter: G, edge: e, head: h, foot: f } = PAGE, l = 2 * G - e, I = V.inverse(), K = [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => I.transformPoint({ x, y })), X0 = Math.min(...K.map(p => p.x)), X1 = Math.max(...K.map(p => p.x)), Y0 = Math.min(...K.map(p => p.y)), Y1 = Math.max(...K.map(p => p.y)); if (X0 > G + 300 && Y0 > h + 6 && X1 < e - 6 && Y1 < f - 6) return;
    if (X0 < G + 300) c.drawImage(clouds(), 2 * G + 1000 - 6000, -1000, 6000, 3400);
    const box = (x, y, w, h, r = 0) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; }, out = new Path2D(); out.rect(-16000, -12000, 32000, 24000); out.rect(l, h, e - l, f - h); c.save(); c.clip(out, 'evenodd');                      // everything that is not one of the two pages
    const T_ = c.createPattern(table(), 'repeat'); T_.setTransform(new DOMMatrix().translate(-5400, -2900).rotate(3).scale(3.3)); c.fillStyle = T_; c.fillRect(-16000, -12000, 32000, 24000); const k = 62, B = box(l - k, h - k, e - l + 2 * k, f - h + 2 * k, 22);
    c.shadowColor = 'rgba(8,10,9,.62)'; for (const [d, r] of [[86, 130], [20, 26]]) { c.shadowOffsetX = d * z; c.shadowOffsetY = d * .9 * z; c.shadowBlur = r * z; c.fillStyle = '#1b2220'; c.fill(B); } c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(176,190,180,.30)'; c.lineWidth = 5; c.stroke(box(l - k + 4, h - k + 4, e - l + 2 * k - 8, f - h + 2 * k - 8, 20));
    for (const [i, g] of [[3, .30], [2, .46], [1, .66]]) { const o = i * 13; c.fillStyle = `rgb(${66 * g + 14},${75 * g + 16},${69 * g + 15})`; c.fillRect(l - o, h, e - l + 2 * o, f - h + o * .9); c.strokeStyle = `rgba(178,192,180,${.20 + .10 * i})`; c.lineWidth = 2.4; c.strokeRect(l - o, h, e - l + 2 * o, f - h + o * .9); }                                                          // the pages under it
    c.restore(); c.strokeStyle = 'rgba(196,208,196,.42)'; c.lineWidth = 2.6; c.strokeRect(l, h, e - l, f - h);
    const dip = (x0, x1, a0, a1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(5,9,7,${a0})`); g.addColorStop(.30, `rgba(5,9,7,${lerp(a1, a0, .34)})`); g.addColorStop(1, `rgba(5,9,7,${a1})`); c.fillStyle = g; c.fillRect(Math.min(x0, x1), h, Math.abs(x1 - x0), f - h); }; dip(G, G + 420, .78, 0); dip(G, G - 300, .62, 0); const s = c.createLinearGradient(G - 520, 0, G - 60, 0); s.addColorStop(0, 'rgba(232,240,230,0)'); s.addColorStop(.62, 'rgba(232,240,230,.10)'); s.addColorStop(1, 'rgba(232,240,230,0)'); c.fillStyle = s; c.fillRect(G - 520, h, 460, f - h); c.fillStyle = 'rgba(3,6,5,.9)'; c.fillRect(G - 5, h, 10, f - h);     // both pages dip into the binding
    c.lineCap = 'round'; for (const y of [560, 1580]) { for (const [d, w, q] of [[6, 26, 'rgba(3,6,5,.55)'], [0, 22, 'rgb(38,42,40)'], [-4, 6, 'rgba(150,160,150,.35)']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(G - 104, y + d); c.quadraticCurveTo(G, y + 26 + d, G + 104, y + d); c.stroke(); } }                      // the cord that holds them
  }
  /** One page with everything on it, painted on c (or, without c, on a sheet that is returned). The part under the first thing that moves is kept as one picture. */
  sheet(c, page, V, z, t, slot, vk) {
    const L = page.things.filter(o => o.on(t)).map(o => [o, o.zAt(t)]).sort((a, b) => a[1] - b[1] || a[0].n - b[0].n).map(o => o[0]), keys = L.map(o => o.n + ':' + o.key(t)), S = (this.kept ||= {})[slot] ||= { cv: sheetOf(W, H), key: '' }; let still = 0; while (still < L.length && L[still].key(t - .034) === keys[still] && L[still].key(t + .034) === keys[still] && !L[still].live) still++;
    const v2 = this.matrixKey(t - .034) === vk && this.matrixKey(t + .034) === vk; if (!v2) still = 0; const base = vk + '|' + keys.slice(0, still).join(';'); const one = (g, o) => { const s = o.state(t); g.setTransform(V); o.paint(g, s, t, V, z); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    this.below = ''; if (still > 1) { if (S.key !== base) { this.ground(S.cv.ctx, V, z); for (const o of L.slice(0, still)) one(S.cv.ctx, o); S.key = base; } if (still === L.length && !c) return S.cv; }
    const g = c || (slot ? this.b ||= sheetOf(W, H) : this.a ||= sheetOf(W, H)).ctx; if (still > 1) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(S.cv, 0, 0); g.globalCompositeOperation = 'source-over'; L.slice(still).forEach((o, i) => { this.below = i ? '' : base; one(g, o); }); this.below = ''; } else { this.ground(g, V, z); for (const o of L) one(g, o); } return g.canvas;
  }
  matrixKey(t) { const c = this.shot(t); return `${c.x.toFixed(2)},${c.y.toFixed(2)},${c.z.toFixed(4)},${c.r.toFixed(3)}`; }
  frame(t) {
    let i = 0; for (const u of this.turns) if (t >= u.t + u.d) i++; const turn = this.turns[i], going = turn && t >= turn.t, vk = this.matrixKey(t), pk = p => p.things.filter(o => o.on(t)).map(o => o.n + ':' + o.key(t)).join(';');
    const key = vk + '|' + i + '|' + (going ? ((t - turn.t) / turn.d).toFixed(4) + '|' + pk(this.pages[i + 1]) : '') + '|' + pk(this.pages[i]); if (key === this.last) return; this.last = key;
    const c = this.c, cam = this.shot(t), V = this.matrix(cam); let edge;
    if (going) { const a = this.sheet(null, this.pages[i], V, cam.z, t, 0, vk), b = this.sheet(null, this.pages[i + 1], V, cam.z, t, 1, vk); edge = P.turnPage(c, a, b, (t - turn.t) / turn.d, V, cam.z); }
    else this.sheet(c, this.pages[i], V, cam.z, t, 0, vk);
    this.shine(c, V, t, this.pages[i], cam.z, going && { page: this.pages[i + 1], edge, p: (t - turn.t) / turn.d });
    this.over?.(c, t); this.twins(t, V, going ? i + 1 : i);
  }
  /** The window's light over everything; a lit screen has light of its own, and a little of it falls on what lies beside it. */
  shine(c, V, t, page, z, turn) {
    const lamps = p => p.things.filter(o => o.glow && o.on(t) && (o.state(t).lit ?? 1) > 0), lit = [...lamps(page).map(o => [o, turn ? clamp(1 - turn.p * 6) : 1]), ...(turn ? lamps(turn.page).map(o => [o, 1, turn.edge]) : [])], deep = Math.max(0, ...page.things.map(o => o.deep && o.F && o.on(t) ? o.deep(z, o.state(t)) : 0)), L = (this.l ||= sheetOf(W, H)), g = L.ctx, k_ = [V.a, V.b, V.e, V.f, deep, ...lit.map(([o, k, e]) => o.n + ':' + o.key(t) + k + (e || ''))].join();
    if (this.lk !== k_) { this.lk = k_; g.globalCompositeOperation = 'copy'; g.setTransform(V); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(light(), LIGHT.x, LIGHT.y, LIGHT.w, LIGHT.h); g.globalCompositeOperation = 'source-over'; if (deep) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${.86 * deep})`; g.fillRect(0, 0, W, H); }
      for (const [o, k, e] of lit) { g.save(); if (e) { g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.moveTo(e[0], 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(e[1], H); g.clip(); } g.setTransform(V); o.glow(g, o.state(t), z, k); g.restore(); } }                         // on the next page only what the turning sheet has uncovered
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; c.drawImage(L, 0, 0); c.globalCompositeOperation = 'source-over';
  }
  /** Every word on the canvas has an invisible twin in the page, so that the checker (lint.mjs) can measure and read it. */
  twins(t, V, page) {
    this.pages.forEach((p, i) => { for (const o of p.things) for (const w of o.words) { let e = w.el; const on = i === page && o.on(t) && (o.legible?.(t) ?? true); if (!e) { if (!on) continue; e = w.el = document.createElement('div'); e.className = 'al-twin' + (w.quote ? ' ui' : ''); e.textContent = w.str; e.style.cssText = `font:400 ${w.size}px/${w.line}px "${w.face}";color:${css(w.color)};background-color:${css(w.bg)}`; this.s.world.appendChild(e); }
      const d = on ? '' : 'none'; if (w.d !== d) e.style.display = w.d = d; if (on) { const m = V.multiply(o.matrix(o.state(t))).translate(w.x, w.y), k = `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => v.toFixed(3))})`; if (w.m !== k) e.style.transform = w.m = k; } } });
  }
  async done() {
    const s = this.s, D = window.devicePixelRatio || 1, cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; s.back.appendChild(cv); this.c = cv.getContext('2d', { willReadFrequently: true, alpha: false }); this.c.imageSmoothingQuality = 'medium';
    const all = this.pages.flatMap(p => p.things); await Promise.all(all.map(o => o.load())); for (const o of all) await o.build(); s.onFrame(t => this.frame(t)); this.frame(0); return this;
  }
}

/** A film in this world: export default album({ scenes: { id: (A, s, ep) => { ... } } }). */
export const album = ({ scenes, ...rest }) => ({ theme: 'album', ...rest, scenes: Object.fromEntries(Object.entries(scenes).map(([id, fn]) => [id, async (s, ep) => { if (fn.raw) return fn(s, ep); await ready(); const A = new Album(s, ep); await fn(A, s, ep); await A.done(); }])) });
/** Only the page, as one still picture behind a scene of another kind (the last card). corners: [[x, y, w, h], ...] in pixels of the frame: black paper corners over whatever is laid there, on s.hud. */
export const bare = async (s, { x = 1920, y = 1080, z = .5, r = 0, corners = [] } = {}) => {
  await ready(); const V = M().translate(W / 2, H / 2).scale(z).rotate(r).translate(-x, -y), sheet = to => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; to.appendChild(cv); return cv.getContext('2d'); }, c = sheet(s.back); Album.prototype.ground(c, V, z); c.setTransform(V); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'high'; c.drawImage(light(), LIGHT.x, LIGHT.y, LIGHT.w, LIGHT.h);
  if (corners.length) { const g = sheet(s.hud), A = { count: 0, cur: { things: [] } }; for (const [a, b, w, h] of corners) { const K = new P.Corners(A, { x: a + w / 2, y: b + h / 2, w, h, size: 84 }); K.build(); K.paint(g, K.state(0)); } } return s; };
/** A scene that does not want the album under it (the last card). */
export const raw = fn => Object.assign(fn, { raw: true });
