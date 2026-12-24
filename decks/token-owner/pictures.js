// The pictures of the deck "You bought a token. What do you own?": an old share register, engraved. Each scene is one picture.
//   node decks/token-owner/build.mjs --pictures                      draws them all into decks/token-owner/build/pictures/
//   node decks/token-owner/build.mjs --pictures --only drawer1,front2
//   node studio/tools/stills.mjs decks/token-owner --scenes pictures.js --only drawer1       one of them on the desk of the film, to look at
// The register, the phone, the certificate and the slips come from the film (episodes/apple-register). The drawers are drawn here.
// build.mjs takes the canvases themselves, with their real transparency, so every picture stands on any ground. spots: rectangles that stay
// clean, in the units of the picture, for words that are real text in PowerPoint.
import { art, papers, desk } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';
import * as W from '../../episodes/apple-register/world.js';
import * as M from '../../episodes/apple-register/master.js';
import { dollarToken, finder } from '../../episodes/apple-register/world5.js';

const INK = '#16231b', DARK = '#0f3322', M0 = 26;                             // M0: the margin round a piece, for its shadow
const box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }, disc = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; };
const shade = (g, k, { b = 12, x = 3, y = 8, o = 0.34 } = {}) => { g.shadowColor = `rgba(22,35,27,${o})`; g.shadowBlur = b * k; g.shadowOffsetX = x * k; g.shadowOffsetY = y * k; };
/** A piece of the film with a soft shadow of its own and a margin for it. */
const lift = (name, a, k = 1.2, o) => Object.assign(art(`lift|${name}`, a.w + 2 * M0, a.h + 2 * M0, g => { shade(g, k, o); g.imageSmoothingQuality = 'high'; g.drawImage(a.c, M0, M0, a.w, a.h); }, k), { inner: { x: M0, y: M0, w: a.w, h: a.h } });
const brass = (g, x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#fbe9b8'); q.addColorStop(0.42, '#d2a044'); q.addColorStop(1, '#7c5410'); return q; };

// ------------------------------------------------------------------ the cabinet
/** The face of a drawer: a green panel with an engraved grain, a brass frame with its number, a brass pull. */
function face(g, x, y, w, h, no, k) {
  const P = box(x, y, w, h, 12), f = 24, F = box(x + f, y + f, w - 2 * f, h - 2 * f, 6), cx = x + w / 2;
  g.save(); shade(g, k, { b: 10, y: 7, o: 0.4 }); g.fillStyle = '#2f7f55'; g.fill(P); g.restore();
  g.fillStyle = W.stock(g, '#2f7f55', no); g.fill(P); W.hatch(g, P, [x, y, x + w, y + h], { gap: 5, a: 90, lw: 1.5, color: DARK, alpha: 0.36 });
  g.fillStyle = W.stock(g, '#4a9a70', no + 3); g.fill(F); W.hatch(g, F, [x, y, x + w, y + h], { gap: 5.4, a: 0, lw: 1.5, color: DARK, alpha: 0.3 });
  let q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(255,255,255,.26)'); q.addColorStop(0.45, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(10,34,22,.3)'); g.fillStyle = q; g.fill(P);
  g.lineWidth = 3; g.strokeStyle = 'rgba(12,40,26,.85)'; g.stroke(P); g.stroke(F); g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(x + f + 6, y + h - f - 1); g.lineTo(x + w - f - 1, y + h - f - 1); g.lineTo(x + w - f - 1, y + f + 6); g.stroke(); g.beginPath(); g.moveTo(x + 12, y + 3); g.lineTo(x + w - 12, y + 3); g.stroke();
  // the number, on a card in a brass frame
  const cw = 172, ch = 112, cy = y + 104, B = box(cx - cw / 2 - 15, cy - ch / 2 - 15, cw + 30, ch + 30, 9); g.save(); shade(g, k, { b: 5, x: 2, y: 4, o: 0.5 }); g.fillStyle = '#c9983c'; g.fill(B); g.restore(); g.fillStyle = brass(g, cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2 + 20); g.fill(B); g.lineWidth = 2; g.strokeStyle = 'rgba(60,38,4,.8)'; g.stroke(B);
  const C = box(cx - cw / 2, cy - ch / 2, cw, ch, 3); g.fillStyle = W.stock(g, 'white', no + 5); g.fill(C); g.stroke(C); W.font(g, { size: 116, stretch: 'condensed' }); g.textAlign = 'center'; g.fillStyle = INK; g.fillText(String(no), cx, cy + 41); g.textAlign = 'left';
  // the pull: a brass cup, open towards the hand
  const py = y + h - 104, pw = 92, p = new Path2D(); p.moveTo(cx - pw, py); p.lineTo(cx + pw, py); p.bezierCurveTo(cx + pw, py + 50, cx + pw * 0.66, py + 74, cx, py + 74); p.bezierCurveTo(cx - pw * 0.66, py + 74, cx - pw, py + 50, cx - pw, py); p.closePath();
  const top = box(cx - pw - 14, py - 12, 2 * pw + 28, 22, 6); g.save(); shade(g, k, { b: 6, x: 3, y: 7, o: 0.55 }); g.fillStyle = '#a9761a'; g.fill(p); g.restore(); q = g.createLinearGradient(0, py, 0, py + 74); q.addColorStop(0, '#8a5f14'); q.addColorStop(0.3, '#d9a94a'); q.addColorStop(0.62, '#fbe9b8'); q.addColorStop(1, '#a9761a'); g.fillStyle = q; g.fill(p); g.stroke(p); g.fillStyle = brass(g, cx - pw, py - 12, cx + pw, py + 14); g.fill(top); g.stroke(top);
  for (const s of [-1, 1]) { g.fillStyle = '#7c5410'; g.fill(disc(cx + s * (pw + 1), py - 1, 4.6)); }
}
export const FACE = { w: 880, h: 292 }, TRAY = { w: 880, h: 880, face: 588, floor: { x: 66, y: 40, w: 748, h: 540 } };
/** A closed drawer. */
export const front = no => Object.assign(art(`front|${no}`, FACE.w + 2 * M0, FACE.h + 2 * M0, g => { g.translate(M0, M0); face(g, 0, 0, FACE.w, FACE.h, no, 1); }, 1), { inner: { x: M0, y: M0, w: FACE.w, h: FACE.h } });
/** A drawer pulled out, from above: walls, a floor of white paper, and its face. What lies in it is laid there in PowerPoint. */
export const drawer = no => Object.assign(art(`drawer|${no}`, TRAY.w + 2 * M0, TRAY.h + 2 * M0, g => {
  g.translate(M0, M0); const T = box(28, 4, TRAY.w - 56, TRAY.face + 40, 10), R = TRAY.floor, I = box(R.x, R.y, R.w, R.h + 40, 4);
  g.save(); shade(g, 1.2, { b: 14, y: 9 }); g.fillStyle = '#86b39b'; g.fill(T); g.restore(); g.fillStyle = W.stock(g, '#86b39b', no + 1); g.fill(T); W.hatch(g, T, [0, 0, TRAY.w, TRAY.h], { gap: 5, a: 45, lw: 1.3, color: DARK, alpha: 0.3 }); g.lineWidth = 3; g.strokeStyle = 'rgba(12,40,26,.85)'; g.stroke(T);
  g.fillStyle = W.stock(g, '#fbfdf9', no); g.fill(I); g.save(); g.clip(I); const sh = (x0, y0, x1, y1, r, al) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(20,44,34,${al})`); q.addColorStop(1, 'rgba(20,44,34,0)'); g.fillStyle = q; g.fillRect(...r); };
  sh(0, R.y, 0, R.y + 58, [R.x, R.y, R.w, 58], 0.5); sh(R.x, 0, R.x + 46, 0, [R.x, R.y, 46, R.h + 40], 0.42); sh(R.x + R.w, 0, R.x + R.w - 22, 0, [R.x + R.w - 22, R.y, 22, R.h + 40], 0.2); g.restore(); g.strokeStyle = 'rgba(12,40,26,.75)'; g.stroke(I); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(38, 8); g.lineTo(TRAY.w - 38, 8); g.stroke();
  face(g, 0, TRAY.face, TRAY.w, FACE.h, no, 1.2);
}, 1.2), { inner: { x: M0, y: M0, w: TRAY.w, h: TRAY.h }, spots: { floor: { x: M0 + TRAY.floor.x, y: M0 + TRAY.floor.y, w: TRAY.floor.w, h: TRAY.floor.h } } });

// ------------------------------------------------------------------ slide 1: two phones, one price
/** The row of the second app: the same name, and a blue token in place of the green one. */
const tokenRow = (g, x, y) => { const t = W.token({ k: 1.6 }); g.fillStyle = '#e0ebf0'; g.fill(box(x, y, 784, 262, 34)); g.drawImage(t.c, x + 30, y + 40, 182, 182); const w = (q, X, Y, z, wt, c) => { g.font = `${wt} ${z}px "Schibsted Grotesk"`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; g.fillStyle = c; g.fillText(q, X, Y); }; w('Apple', x + 246, y + 122, 96, 750, INK); w('1 token', x + 248, y + 200, 62, 520, W.GREY); };
export const phones = () => art('phones', 1700, 1420, g => {
  const f = 0.9, P = W.PHONE, a = W.phone({ k: 1.3, head: 'Your shares', buttons: false }), b = W.phone({ k: 1.3, head: 'Your tokens', empty: true, buttons: false }); g.imageSmoothingQuality = 'high';
  [[a, 34, 128, -1.6], [b, 852, 60, 1.4]].forEach(([p, x, y, r], i) => { g.save(); g.translate(x + P.w * f / 2, y + P.h * f / 2); g.rotate(r * Math.PI / 180); g.scale(f, f); g.translate(-P.w / 2, -P.h / 2); g.save(); shade(g, 1.2, { b: 22, x: 4, y: 12, o: 0.36 }); g.drawImage(p.c, 0, 0, P.w, P.h); g.restore(); if (i) tokenRow(g, P.row.x, P.row.y); g.restore(); });
  const T = W.priceTag('SAME PRICE', { k: 2.4, size: 58 }), z = 1.7; g.save(); g.translate(850, 930); g.rotate(-2.4 * Math.PI / 180); shade(g, 1.2, { b: 16, x: 4, y: 10, o: 0.42 }); g.drawImage(T.c, -T.w * z / 2, -T.h * z / 2, T.w * z, T.h * z); g.restore();
}, 1.2);

// ------------------------------------------------------------------ slide 2: the last page of the list
const LAST = [453, 454, 455, 456, 457, 458], STRIP = 2;
export const register = () => { const p = W.regPage('deck', { rows: LAST.map((n, i) => ({ no: `21,${n}`, ...(i === STRIP ? {} : { seed: 4 + i * 7 }) })), k: 1.2, seed: 3, top: 74, bottom: 84 }), a = lift('register', p, 1.2, { b: 18, y: 10 }), y = p.line(STRIP) - W.REG.row; return Object.assign(a, { spots: { line: { x: M0 + W.REG.no + 56, y: M0 + y + 8, w: W.REG.right - W.REG.no - 68, h: W.REG.row - 16 } } }); };
export const nametag = () => lift('nametag', W.nameCard('YOUR NAME', { size: 92, k: 1.6 }), 1.2);

// ------------------------------------------------------------------ slide 10: a tag without a word on it, as on the price tag of slide 1
const hangtag = () => { const w = 640, h = 132, P = new Path2D(); P.moveTo(40, 3); P.lineTo(w - 4, 4); P.lineTo(w - 3, h - 4); P.lineTo(40, h - 3); P.lineTo(4, h - 38); P.lineTo(4, 38); P.closePath(); return Object.assign(lift('hangtag', art('hangtag', w, h, g => { g.fillStyle = W.stock(g, 'manila', 2); g.fill(P); g.lineWidth = 3; g.strokeStyle = 'rgba(28,48,40,.45)'; g.stroke(P); g.fillStyle = '#b98524'; g.fill(disc(48, h / 2, 20)); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(disc(48, h / 2, 9)); g.restore(); }, 1.6), 1.6), { spots: { eye: { x: M0 + 48, y: M0 + h / 2, w: 0, h: 0 } } }); };

// ------------------------------------------------------------------ slide 15: a year of interest, as a strip of paper
/** An engraved strip. PowerPoint cuts it to scale: each piece is this picture, cropped. So the pattern runs on and on, and no number is drawn. */
const couponStrip = () => { const w = 2420, h = 286; return art('coupon', w, h, g => {
  g.fillStyle = W.stock(g, '#e6f0e4', 3); g.fillRect(0, 0, w, h); W.hatch(g, box(0, 0, w, h), [0, 0, w, h], { gap: 7, a: 45, lw: 1, color: '#2f7f55', alpha: 0.13 });
  for (const y of [32, h - 32]) { g.fillStyle = 'rgba(47,127,85,.2)'; g.fillRect(0, y - 24, w, 48); g.strokeStyle = '#2f7f55'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); for (let x = 0; x <= w; x += 3) { const v = y + 19 * Math.sin(x / 44 * Math.PI / 1.6 + i * Math.PI / 3); if (x) g.lineTo(x, v); else g.moveTo(x, v); } g.stroke(); } }
  g.strokeStyle = '#1c5a40'; for (const [y, l] of [[3, 6], [h - 3, 6], [60, 3], [h - 60, 3]]) { g.lineWidth = l; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
}, 1); };

const ALL = {
  phones: [phones, 1500], register: [register, 1500], nametag: [nametag, 620], certificate: [() => lift('certificate', A.certificate({ k: 1.6 }), 1.4), 900], claim: [() => lift('claim', M.claim({ k: 2 }), 2), 620], product: [() => lift('product', M.product({ k: 2 }), 2), 520], bet: [() => lift('bet', W.betSlip({ k: 2 }), 2), 520], dollar: [() => lift('dollar', dollarToken({ k: 2.4 }), 2), 460],
  hangtag: [hangtag, 700], coupon: [couponStrip, 1980], finder: [() => lift('finder', finder(1120, { k: 1.6 }), 1.4), 900],
  ...Object.fromEntries([1, 2, 3, 4].flatMap(n => [[`drawer${n}`, [() => drawer(n), 1000]], [`front${n}`, [() => front(n), 680]]])),
};
/** build.mjs fetches the canvases here: name -> [picture, how many pixels wide it is kept]. */
window.__pictures = ALL;
const scene = n => async s => { await papers(s); const d = desk(s, { rules: 0 }), a = ALL[n][0](), k = Math.min(1700 / a.w, 960 / a.h); d.add(a, { x: 960, y: 540, k, flat: true }); };
export default { theme: 'ledger', transition: 'cut', scenes: Object.fromEntries(Object.keys(ALL).map(n => [n, scene(n)])) };
