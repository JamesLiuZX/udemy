// Letters, as cloth makes them. Every function returns a Piece: a photographed bitmap with its size in pixels of the film, ready to be laid on the stage (stage.js).
//   label     a woven label out of a collar: names, headings
//   tape      cotton name tape with red woven letters: what a person types
//   sheet     a printed pattern sheet, the text on a pattern piece: the answer of the AI, long texts, sources
//   counted   cross stitch, counted: numbers
//   cutout    letters cut from cloth with scissors and sewn down: a headline of one to four words
//   selvedge  the printed edge of a cloth with its colour dots: the line that names a source
//   sign      the four care signs on satin ribbon
//   care      the care label as everybody knows it: white satin with a row of signs
//   satin     a bar in satin stitch: charts
import { Plate, once, lin, vn, h2, dist, blur, mip } from './light.js';
const FONT = 'Jost', cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
/** What the four answers of the film look like: thread, ribbon, the ink on the ribbon, the stitch. The same in every scene. */
export const PILES = {
  alone: { color: '#0f74b8', ink: '#ffffff', stitch: 'run', sign: 'machine', name: 'The machine may do it' },
  look:  { color: '#e8a81c', ink: '#1b2130', stitch: 'cross', sign: 'watched', name: 'The machine may do it, and you look' },
  wrong: { color: '#c92c1f', ink: '#ffffff', stitch: 'chain', sign: 'unseen', name: 'Goes wrong, and nobody notices' },
  hand:  { color: '#ece5d3', ink: '#1b2130', stitch: 'blanket', sign: 'hand', name: 'By hand' },
};
/** NAVY: the thread of everything that is ours: what we ask, count and mark. RED is the thread of the pile 'wrong', and of nothing else. */
export const INK = '#1b2130', PAPER = '#f4f3ee', NAVY = '#25387a', RED = PILES.wrong.color;
export const piece = (bmp, res, o = {}) => ({ bmp, res, w: bmp.width / res, h: bmp.height / res, mips: [bmp], ...o });
const ruler = new OffscreenCanvas(8, 8).getContext('2d');
export const width = (t, size, { font = FONT, weight = 500, track = .05 } = {}) => { ruler.font = `${weight} ${size}px ${font}`; let w = 0; for (const c of t) w += ruler.measureText(c).width + track * size; return w - track * size; };
const put = (c, t, x, y, size, { font = FONT, weight = 500, track = .05 } = {}) => { c.font = `${weight} ${size}px ${font}`; for (const k of t) { c.fillText(k, x, y); x += c.measureText(k).width + track * size; } return x; };

/** Threads side by side, some of which carry a letter. rows of `pitch` pixels; m: where the letters are (0..1). */
function woven(p, m, ground, ink, { pitch, thick = 2.2, seed = 1, inside, tone = .16, gloss = .16, raise = .5 }) {
  const r = p.res, P = pitch * r, G = lin(ground), K = lin(ink), hop = P * .55;
  p.each((i, x, y) => {
    const d = inside[i]; if (d < -.5) { p.a[i] = 0; return; } const row = Math.floor(y / P), v = y / P - row - .5, sx = Math.floor((x + (h2(row, 5, seed) - .5) * hop * .7) / hop), mx = Math.min(p.w - 1, Math.max(0, Math.round((sx + .5) * hop))), my = Math.min(p.h - 1, Math.round((row + .5) * P)), on = m[my * p.w + mx] > .5, z = Math.sqrt(Math.max(0, 1 - 3.6 * v * v)), t = 1 + tone * (vn(x / P / 5, row * 3.3, seed) - .5) * 2, tie = !on && ((sx + row * 2) % 5 + 5) % 5 === 0 ? .82 : 1;
    p.H[i] = r * (thick * (1 - Math.exp(-Math.max(0, d) / (1.5 * r)))) + P * .30 * z + (on ? raise * r : 0); p.set(i, on ? K : G, t * tie * (.74 + .26 * z)); p.A[i] = 0; p.G[i] = on ? gloss * .4 : gloss; p.a[i] = cl(d + .5);
  });
}

/** A woven collar label. text may be several lines. label('Phone', { size: 64 }). ground and ink: black with white letters unless told otherwise. */
export function label(text, { size = 54, res = 1, ground = '#1a1f2b', ink = '#f2eee3', weight = 500, pad = .62, line = true, border = null, seed = 7, w = 0, caps = false } = {}) {
  return once(`label:${text}:${size}:${res}:${ground}:${ink}:${weight}:${pad}:${line}:${border}:${w}:${caps}`, () => {
    const P = Math.max(1.25, size * .043), snap = y => Math.floor(y / P) * P, L = (caps ? text.toUpperCase() : text).split('\n'), tw = Math.max(...L.map(t => width(t, size, { weight }))), Wd = Math.max(w, tw + 2 * pad * size), Ht = size * (L.length * 1.16 + .62), M = 6, p = new Plate(Wd + 2 * M, Ht + 2 * M, { res, clear: true }), sk = size * .006;
    const inside = dist(p.mask(c => { c.beginPath(); c.moveTo(M, M + sk); c.lineTo(M + Wd, M); c.lineTo(M + Wd - sk * 2, M + Ht); c.lineTo(M + sk, M + Ht - sk); c.fill(); }), p.w, p.h), m = p.mask(c => { L.forEach((t, i) => put(c, t, M + (Wd - width(t, size, { weight })) / 2, M + size * (1.19 + 1.16 * i), size, { weight })); if (line) for (const y of [snap(M + size * .2), snap(M + Ht - size * .2)]) c.fillRect(M + size * .22, y, Wd - size * .44, P); });
    woven(p, m, ground, ink, { pitch: P, thick: Math.max(1.6, size * .045), inside, seed, gloss: .10 });
    const fold = size * .10; p.each((i, x) => { const e = Math.min(x / res - M, M + Wd - x / res); if (e > 0 && e < fold) { p.H[i] += res * size * .035 * Math.sqrt(1 - (1 - e / fold) ** 2); } else if (e >= fold) p.H[i] += res * size * .035; });
    return piece(p.light(), res, { kind: 'label', text, size, pad: M, sew: [[M + size * .16, M + size * .2], [M + Wd - size * .16, M + size * .2], [M + Wd - size * .16, M + Ht - size * .2], [M + size * .16, M + Ht - size * .2]] });
  });
}

/** Cotton name tape: white twill with red woven letters. One line. The letters appear one after the other (chars on the stage), so the blank tape comes with it. */
export function tape(text, { size = 58, res = 1, ink = NAVY, ground = '#eff0ee', weight = 500, w = 0, seed = 3 } = {}) {
  return once(`tape:${text}:${size}:${res}:${ink}:${ground}:${w}`, () => {
    const P = Math.max(1.3, size * .046), snap = y => Math.floor(y / P) * P, pad = size * .55, Wd = Math.max(w, width(text, size, { weight, track: .03 }) + 2 * pad), Ht = size * 1.62, M = 6, make = lettered => {
      const p = new Plate(Wd + 2 * M, Ht + 2 * M, { res, clear: true }), zig = size * .07, inside = dist(p.mask(c => { c.beginPath(); c.moveTo(M, M); c.lineTo(M + Wd, M); for (let y = 0, k = 0; y < Ht; y += zig * 2, k++) { c.lineTo(M + Wd - zig * 1.2, M + Math.min(Ht, y + zig)); c.lineTo(M + Wd, M + Math.min(Ht, y + 2 * zig)); } c.lineTo(M, M + Ht); for (let y = Ht; y > 0; y -= zig * 2) { c.lineTo(M + zig * 1.2, M + Math.max(0, y - zig)); c.lineTo(M, M + Math.max(0, y - 2 * zig)); } c.fill(); }), p.w, p.h), m = p.mask(c => { if (lettered) put(c, text, M + pad, M + size * 1.17, size, { weight, track: .03 }); for (const y of [snap(M + size * .16), snap(M + Ht - size * .14)]) c.fillRect(0, y, Wd + 2 * M, P); });
      woven(p, m, ground, ink, { pitch: P, thick: 1.8, inside, seed, gloss: 0, tone: .09, raise: .7 }); const sl = p.h; p.each((i, x, y) => { p.H[i] += res * 1.6 * (vn(x / (70 * res), y / (50 * res), seed + 4) + .5 * vn(x / (26 * res), y / (40 * res), seed + 5)); }); return p.light();
    };
    const at = []; let x = M + pad; ruler.font = `${weight} ${size}px ${FONT}`; for (const c of text) { at.push(x); x += ruler.measureText(c).width + .03 * size; } at.push(x);
    return piece(make(true), res, { kind: 'tape', text, size, pad: M, blank: make(false), at });
  });
}

/** The printed sheet. lines: the text, exactly as the AI wrote it, one string per line (or one string, broken for you at `chars`). title: what stands in the head of the pattern piece. shape: 'bodice', 'sleeve' or 'plain'. hot: words that are ringed with red chalk ([line, 'word']). */
export function sheet(lines, { size = 56, res = 1, w = 1560, h = 0, title = '', note = '', chars = 0, shape = 'bodice', hot = [], font = 'IBM Plex Sans', weight = 500, lead = 1.32, seed = 5, busy = 1 } = {}) {
  const L = Array.isArray(lines) ? lines : wrap(lines, chars ? null : w - size * 5.2, size, { font, weight, track: 0 }, chars), H0 = h || size * (L.length * lead + 3.4);
  return once(`sheet:${L.join('|')}:${size}:${res}:${w}:${H0}:${title}:${note}:${shape}:${JSON.stringify(hot)}:${seed}`, () => {
    const p = new Plate(w, H0, { res, color: PAPER }), x0 = size * 2.35, y0 = size * 2.55, ink = new OffscreenCanvas(p.w, p.h), c = ink.getContext('2d', { willReadFrequently: true }); c.scale(res, res); c.lineCap = 'round'; c.lineJoin = 'round';
    const bw = w - size * 1.5, bh = H0 - size * 1.1, bx = size * .75, by = size * .55, cut = new Path2D();                                     // the pattern piece that holds the text
    if (shape === 'sleeve') { cut.moveTo(bx, by + bh * .30); cut.bezierCurveTo(bx + bw * .12, by + bh * .02, bx + bw * .24, by - bh * .01, bx + bw * .5, by); cut.bezierCurveTo(bx + bw * .78, by - bh * .01, bx + bw * .9, by + bh * .02, bx + bw, by + bh * .30); cut.lineTo(bx + bw * .975, by + bh); cut.lineTo(bx + bw * .025, by + bh); cut.closePath(); }
    else if (shape === 'plain') { cut.rect(bx, by, bw, bh); }
    else { cut.moveTo(bx, by + size * .2); cut.lineTo(bx + bw * .70, by); cut.bezierCurveTo(bx + bw * .715, by + size * .72, bx + bw * .76, by + size * 1.02, bx + bw * .83, by + size * .98); cut.lineTo(bx + bw, by + size * 1.5); cut.bezierCurveTo(bx + bw * .965, by + bh * .42, bx + bw * .97, by + bh * .52, bx + bw * 1.0, by + bh * .62); cut.lineTo(bx + bw * .985, by + bh); cut.lineTo(bx + size * .12, by + bh); cut.closePath(); }
    c.save(); const COL = ['#9a6a2c', '#2a5fa8', '#2b7a53', '#20242e']; for (let k = 0; k < 26 * busy; k++) { const q = h2(k, 1, seed), a = h2(k, 2, seed) * w, b = h2(k, 3, seed) * H0, u = (h2(k, 4, seed) - .5) * w * 1.3, v = (h2(k, 5, seed) - .5) * H0 * 1.6; c.strokeStyle = COL[k % 4]; c.lineWidth = size * (k % 3 ? .028 : .05); c.setLineDash([[], [size * .3, size * .16], [size * .42, size * .13, size * .05, size * .13], [size * .1, size * .15]][k % 4]); c.beginPath(); c.moveTo(a - u, b - v); q < .5 ? c.lineTo(a + u, b + v * .3) : c.bezierCurveTo(a - u * .4, b + v, a + u * .5, b - v * .8, a + u, b + v); c.stroke(); } c.setLineDash([]);
    c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .93; c.fill(cut); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.restore();
    c.strokeStyle = '#20242e'; c.lineWidth = size * .075; c.stroke(cut); for (const [x, y] of [[bx + bw * .22, by + bh], [bx + bw * .235, by + bh], [bx + size * .06, by + bh * .6]]) { c.beginPath(); c.moveTo(x - size * .13, y - size * .02); c.lineTo(x, y - size * .24); c.lineTo(x + size * .13, y - size * .02); c.fillStyle = '#20242e'; c.fill(); }
    c.fillStyle = '#20242e'; if (title) { const t = title.toUpperCase(); put(c, t, x0, by + size * 1.02, size * .62, { weight: 600, track: .09 }); } if (note) { c.font = `500 ${size * .5}px ${FONT}`; c.fillText(note, x0 + width(title.toUpperCase(), size * .62, { weight: 600, track: .09 }) + size * .7, by + size * 1.02); }
    const gx = bx + size * .78; c.lineWidth = size * .05; c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx, by + bh - size * .8); c.stroke(); for (const [y, s] of [[y0 - size * .1, 1], [by + bh - size * .7, -1]]) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx - size * .16, y + s * size * .34); c.lineTo(gx + size * .16, y + s * size * .34); c.fill(); }       // the grain line
    c.font = `${weight} ${size}px "${font}"`; L.forEach((t, i) => c.fillText(t, x0, y0 + size * (.78 + i * lead)));
    for (const [i, word] of hot) { const at = L[i].indexOf(word); if (at < 0) continue; const a = x0 + c.measureText(L[i].slice(0, at)).width, b = c.measureText(word).width, y = y0 + size * (.45 + i * lead); c.strokeStyle = RED; c.lineWidth = size * .085; c.globalAlpha = .9; c.beginPath(); for (let k = 0; k <= 46; k++) { const t = -2.4 + k / 46 * 6.9, e = 1 + k * .0016; c.lineTo(a + b / 2 + (b / 2 + size * .3) * e * Math.cos(t), y + size * .56 * e * Math.sin(t)); } c.stroke(); c.globalAlpha = 1; }
    const D = c.getImageData(0, 0, p.w, p.h).data, R = res; for (let i = 0; i < p.n; i++) { const q = D[4 * i + 3] / 255; if (q > 0) p.mix(i, [D[4 * i] / 255, D[4 * i + 1] / 255, D[4 * i + 2] / 255].map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), q * .94); }
    const fx = [.335, .668].map(v => v * p.w), fy = [.5].map(v => v * p.h);                                                                      // it was folded: once along, twice across
    p.each((i, x, y) => { let z = 0; fx.forEach((f, k) => { const d = (x - f + 3 * R * (vn(y / (60 * R), k, 3) - .5)) / R; z += (k % 2 ? -1 : 1) * 2.6 * Math.exp(-Math.abs(d) / 9) + 1.4 * Math.exp(-Math.abs(d) / 40); }); const d = (y - fy[0]) / R; z += -2.2 * Math.exp(-Math.abs(d) / 8) - 1.2 * Math.exp(-Math.abs(d) / 36); z += 3.4 * vn(x / (210 * R), y / (160 * R), seed) + 1.1 * vn(x / (70 * R), y / (90 * R), seed + 1) + .10 * vn(x / (2.2 * R), y / (2.2 * R), seed + 2); p.H[i] = z * R; });
    const e = dist(p.mask(c => { c.beginPath(); const n = 60; for (let k = 0; k <= n; k++) c.lineTo(2 + (w - 4) * k / n, 2 + 1.6 * vn(k / 3, 1, seed)); for (let k = 0; k <= n; k++) c.lineTo(w - 2 - 1.6 * vn(k / 3, 2, seed), 2 + (H0 - 4) * k / n); for (let k = n; k >= 0; k--) c.lineTo(2 + (w - 4) * k / n, H0 - 2 - 1.6 * vn(k / 3, 3, seed)); for (let k = n; k >= 0; k--) c.lineTo(2 + 1.6 * vn(k / 3, 4, seed), 2 + (H0 - 4) * k / n); c.fill(); }), p.w, p.h); p.each(i => { p.a[i] = cl(e[i] + .5); });
    return piece(p.light(), res, { kind: 'sheet', lines: L, size, title, note, x0, y0, lead, chars: L.join('').length });
  });
}
export function wrap(text, w, size, o, chars) { const out = []; for (const para of text.split('\n')) { let l = ''; for (const k of para.split(' ')) { const t = l ? l + ' ' + k : k; if (l && (chars ? t.length > chars : width(t, size, o) > w)) { out.push(l); l = k; } else l = t; } out.push(l); } return out; }

const DIGITS = {                                                                        // a sampler alphabet for figures: six wide, nine high, strokes two threads thick
  0: ' #### ,######,##  ##,##  ##,##  ##,##  ##,##  ##,######, #### ', 1: '  ##  , ###  ,####  ,  ##  ,  ##  ,  ##  ,  ##  ,######,######', 2: ' #### ,######,##  ##,    ##,   ## ,  ##  , ##   ,######,######', 3: '##### ,######,    ##, #### , #### ,    ##,    ##,######,##### ',
  4: '   ## ,  ### , #### ,## ## ,## ## ,######,######,   ## ,   ## ', 5: '######,######,##    ,##### ,######,    ##,##  ##,######, #### ', 6: '  ### , #### ,##    ,##### ,######,##  ##,##  ##,######, #### ', 7: '######,######,    ##,   ## ,   ## ,  ##  ,  ##  , ##   , ##   ',
  8: ' #### ,######,##  ##, #### , #### ,##  ##,##  ##,######, #### ', 9: ' #### ,######,##  ##,##  ##,######, #####,    ##, #### , ###  ', ',': '  ,  ,  ,  ,  ,  ,##,##, #', '.': '  ,  ,  ,  ,  ,  ,  ,##,##', '%': '##   ##,##  ## ,    ## ,   ##  ,   ##  ,  ##   , ##    , ##  ##,##   ##', ' ': '  ,  ,  ,  ,  ,  ,  ,  ,  ',
  '-': '    ,    ,    ,    ,####,####,    ,    ,    ', '+': '      ,      ,  ##  ,  ##  ,######,######,  ##  ,  ##  ,      ', ':': '  ,  ,##,##,  ,##,##,  ,  ', '/': '    ##,    ##,   ## ,   ## ,  ##  , ##   , ##   ,##    ,##    ', $: '  #  , ####,# #  ,# #  , ### ,  # #,  # #,#### ,  #  ',
};
/** Where the crosses of a number stand: [[x, y], ...] in cells, column by column, and the width in cells. */
export function crosses(text) { const out = []; let x = 0; for (const ch of String(text)) { const g = (DIGITS[ch] || DIGITS[' ']).split(','); for (let i = 0; i < g[0].length; i++) for (let j = 0; j < 9; j++) if (g[j][i] === '#') out.push([x + i, j]); x += g[0].length + 1; } return { at: out, w: x - 1, h: 9 }; }

/** Cloth letters: cut with scissors (so their curves are short straight cuts), laid down and sewn along the edge with the machine. One Piece per letter in .letters, with its place. stripe: [colour, step, width] weaves a stripe into the cloth. */
export function cutout(text, { size = 200, res = 1, color = '#e9e6de', thread = null, weight = 800, stripe = null, seed = 2, track = .02, kind = 'twill', slack = 1 } = {}) {
  return once(`cutout:${text}:${size}:${res}:${color}:${thread}:${weight}:${stripe}:${kind}`, () => {
    const letters = []; let x = 0; ruler.font = `${weight} ${size}px ${FONT}`; const c0 = lin(color), lum = c0[0] * .3 + c0[1] * .6 + c0[2] * .1, th = thread || (lum > .3 ? '#9aa0a8' : '#8b93a6');
    [...text].forEach((ch, n) => {
      const cw = ruler.measureText(ch).width; if (ch === ' ') { x += cw; return; } const M = size * .12, W = cw + 2 * M, H = size * 1.16 + M, p = new Plate(W, H, { res, clear: true }), raw = p.mask(c => { c.font = `${weight} ${size}px ${FONT}`; c.fillText(ch, M, size * .92); }), loops = trace(raw, p.w, p.h).map(l => facet(l, size * res * .020 * slack, n * 31 + seed)), path = c => { c.beginPath(); for (const l of loops) { l.forEach(([a, b], i) => i ? c.lineTo(a / res, b / res) : c.moveTo(a / res, b / res)); c.closePath(); } c.fill('evenodd'); };
      const m = p.mask(path), d = dist(m, p.w, p.h), S = stripe && lin(stripe[0]), q = new Plate(W, H, { res }); q.weave({ warp: stripe ? k => k % stripe[1] < stripe[2] ? stripe[0] : color : color, weft: color, pitch: Math.max(1.6, size * .0105), kind, deep: .34, tone: .14, seed: seed + n }); void S;
      p.each((i, X, Y) => { const e = cl(d[i] + .5); if (e <= 0) return; const j = 3 * i, w = 1 - .20 * Math.exp(-Math.max(0, d[i]) / (size * .012 * res)); p.H[i] = res * size * .022 * (1 - Math.exp(-Math.max(0, d[i]) / (size * .007 * res))) + q.H[i] + res * size * .012 * (vn(X / (size * .16 * res), Y / (size * .13 * res), seed + n) - .5); p.set(i, [q.C[j], q.C[j + 1], q.C[j + 2]], w); p.a[i] = e; }); const B = blur(p.H, p.w, p.h, 2 * res, 2);
      loops.forEach((l, k) => { const L = run(l), step = size * .034, cnt = Math.max(4, Math.round(L.len / res / step)), at = s => { const [a, b, tx, ty] = L.at((s % 1) * L.len); let best = [a / res, b / res], bd = -1; for (const g of [1, -1]) { const X = Math.round(a - ty * g * size * .030 * res), Y = Math.round(b + tx * g * size * .030 * res), v = d[Math.max(0, Math.min(p.h - 1, Y)) * p.w + Math.max(0, Math.min(p.w - 1, X))]; if (v > bd) { bd = v; best = [X / res, Y / res]; } } return best; }; for (let i = 0; i < cnt; i++) { const a = at((i + .10) / cnt), b = at((i + .74) / cnt); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < step * 1.6) p.cord([a, b], { r: size * .0062, color: th, B, seed: i }); }
        for (let i = 0; i < L.len / res / (size * .02); i++) { if (h2(i, k + n, seed) > .42) continue; const [a, b, tx, ty] = L.at(h2(i, 3 + k, seed + n) * L.len), g = d[Math.round(b + tx * 3) * p.w + Math.round(a - ty * 3)] > 0 ? -1 : 1, u = (h2(i, 5, n) - .5) * 1.4, len = size * (.008 + .022 * h2(i, 6, n)); p.cord([[a / res, b / res], [a / res + (-ty * g + tx * u) * len, b / res + (tx * g + ty * u) * len]], { r: Math.max(.35, size * .0018), color, ends: 0, twist: 0, dark: 0, seed: i }); } });
      letters.push({ ...piece(p.light({ sheen: .12 }), res), x: x - M, y: -size * .92, ch }); x += cw + track * size;
    });
    return { kind: 'cutout', text, size, letters, w: x, h: size * .72 };
  });
}
export function outline(m, w, h) { return trace(m, w, h); }
function trace(m, w, h) {                                                              // the outlines of a shape as closed lines (marching along pixel edges)
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] > .5, seen = new Uint8Array((w + 1) * (h + 1)), out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!(on(x, y) && !on(x, y - 1)) || seen[y * (w + 1) + x]) continue; const l = []; let px = x, py = y, d = 0, n = 0;
    do { l.push([px, py]); if (d === 0) seen[py * (w + 1) + px] = 1; const D = [[1, 0], [0, 1], [-1, 0], [0, -1]][d]; px += D[0]; py += D[1]; const R = [[0, 0], [-1, 0], [-1, -1], [0, -1]][d], Lf = [[0, -1], [0, 0], [-1, 0], [-1, -1]][d]; if (on(px + Lf[0], py + Lf[1])) d = (d + 3) % 4; else if (!on(px + R[0], py + R[1])) d = (d + 1) % 4; } while ((px !== x || py !== y || d !== 0) && n++ < 40000);
    if (l.length > 24) out.push(l);
  }
  return out;
}
function facet(l, eps, seed) {                                                         // fewer points: what a pair of scissors does with a curve
  const k = Math.floor(l.length / 2), far = (a, b) => { let m = 0, at = -1; const [ax, ay] = l[a % l.length], [bx, by] = l[b % l.length], L = Math.hypot(bx - ax, by - ay) || 1; for (let i = a + 1; i < b; i++) { const [x, y] = l[i % l.length], d = Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L; if (d > m) { m = d; at = i; } } return [m, at]; }, rec = (a, b) => { const [m, at] = far(a, b); return m > eps ? [...rec(a, at), ...rec(at, b)] : [a]; };
  return [...rec(0, k), ...rec(k, l.length)].map((i, n) => { const [x, y] = l[i % l.length]; return [x + (h2(n, 1, seed) - .5) * eps * 1.5, y + (h2(n, 2, seed) - .5) * eps * 1.5]; });
}
export function run(l, closed = true) { const P = closed ? [...l, l[0]] : l, S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1]; return { len, at(s) { s = cl(s, 0, len); let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), [ax, ay] = P[i - 1], [bx, by] = P[i], q = Math.hypot(bx - ax, by - ay) || 1; return [ax + (bx - ax) * t, ay + (by - ay) * t, (bx - ax) / q, (by - ay) / q]; } }; }
const sideIn = (m, w, h, x, y, nx, ny, r) => { const i = Math.round(y + ny * r) * w + Math.round(x + nx * r); return m[i] > .5 ? 1 : -1; };

/** The printed edge of a cloth: white, a line of small print, the colours of the print as dots. For the source of a number. */
export function selvedge(text, { size = 28, res = 1, w = 0, dots = [PILES.alone.color, PILES.look.color, PILES.wrong.color, INK] } = {}) {
  return once(`selvedge:${text}:${size}:${res}:${w}`, () => {
    const Wd = Math.max(w, width(text, size, { track: .02 }) + size * (2.4 + dots.length * 1.25)), Ht = size * 1.75, fr = size * .42, p = new Plate(Wd, Ht + fr + 4, { res, clear: true, color: '#eceded' }), m = p.mask(c => { c.beginPath(); c.moveTo(0, 2); c.lineTo(Wd, 2); c.lineTo(Wd, Ht); c.lineTo(0, Ht); c.fill(); for (let x = 1; x < Wd; x += size * .085) { c.lineWidth = size * .045; c.beginPath(); c.moveTo(x, Ht - 2); c.quadraticCurveTo(x + (h2(x * 9, 1) - .5) * 5, Ht + fr * .5, x + (h2(x * 9, 2) - .5) * 9, Ht + fr * (.55 + .45 * h2(x * 9, 3))); c.stroke(); } });
    p.weave({ warp: '#eceded', pitch: Math.max(1.3, size * .05), deep: .35, tone: .08 }); const D = dist(p.mask(c => c.fillRect(-9, 2, Wd + 18, Ht - 2)), p.w, p.h), t = p.mask(c => { put(c, text, size * .8, Ht * .5 + size * .37, size, { track: .02 }); }), k = lin('#1b2130');
    dots.forEach((q, i) => { const u = p.mask(c => { c.beginPath(); c.arc(Wd - size * (.95 + 1.2 * (dots.length - 1 - i)), Ht * .52, size * .40, 0, 7); c.fill(); }), col = lin(q); p.each(j => u[j] && p.mix(j, col, u[j] * .95)); });
    p.each((i, x, y) => { p.mix(i, k, Math.min(1, t[i] * 1.25), .55); p.H[i] += 2.2 * res * (1 - Math.exp(-Math.max(0, D[i]) / (2 * res))) + res * 2.2 * vn(x / (90 * res), y / (60 * res), 4); p.a[i] = m[i]; }); return piece(p.light(), res, { kind: 'selvedge', text, size });
  });
}

const glyph = {                                                                       // the signs, drawn on a field of 100 x 100 with one thick line
  body(c) { c.lineWidth = 7.5; c.beginPath(); c.moveTo(9, 82); c.lineTo(91, 82); c.stroke(); c.beginPath(); c.moveTo(82, 82); c.lineTo(82, 34); c.quadraticCurveTo(82, 21, 69, 21); c.lineTo(24, 21); c.quadraticCurveTo(17, 21, 17, 28); c.lineTo(17, 44); c.lineTo(31, 44); c.stroke(); c.beginPath(); c.moveTo(24, 46); c.lineTo(24, 70); c.lineWidth = 5; c.stroke(); c.lineWidth = 7.5; c.beginPath(); c.moveTo(91, 25); c.lineTo(91, 45); c.stroke(); },
  machine(c) { glyph.body(c); },
  watched(c) { glyph.body(c); c.lineWidth = 6; c.beginPath(); c.moveTo(35, 59); c.quadraticCurveTo(53, 38, 71, 59); c.quadraticCurveTo(53, 78, 35, 59); c.closePath(); c.stroke(); c.beginPath(); c.arc(53, 58.5, 6.6, 0, 7); c.fill(); },
  unseen(c) { glyph.body(c); c.lineWidth = 6; c.beginPath(); c.moveTo(36, 52); c.quadraticCurveTo(53, 68, 70, 52); c.stroke(); c.lineWidth = 5; for (const [a, b, d, e] of [[41, 60, 37, 67], [53, 62.5, 53, 71], [65, 60, 69, 67]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } },
  hand(c) { c.lineWidth = 12.5; for (const [a, b, d, e] of [[17, 40, 23, 62], [31, 24, 34, 60], [46, 19, 46, 60], [61, 27, 57, 60]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } c.lineWidth = 13; c.beginPath(); c.moveTo(56, 78); c.quadraticCurveTo(66, 70, 77, 53); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(22, 60); c.lineTo(58, 58); c.lineTo(62, 76); c.quadraticCurveTo(56, 88, 44, 88); c.lineTo(36, 88); c.quadraticCurveTo(24, 86, 22, 60); c.fill(); c.stroke(); c.lineWidth = 5.2; c.beginPath(); c.moveTo(90, 12); c.lineTo(84, 91); c.stroke(); },
};
export const drawGlyph = (c, kind, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineCap = 'round'; c.lineJoin = 'round'; glyph[kind](c); c.restore(); };
/** A care sign on satin ribbon, folded over at the top and sewn into the seam. pile: 'alone' | 'look' | 'wrong' | 'hand'. size: the width of the ribbon. text: a word under the sign (only for large ones). */
export function sign(pile, { size = 120, res = 1, text = '', ground = null, ink = null } = {}) {
  const q = PILES[pile]; return once(`sign:${pile}:${size}:${res}:${text}:${ground}`, () => {
    const T = text ? text.split('\n') : [], M = 5, W = size, H = size * (1.30 + (T.length ? .06 + .175 * T.length : 0)), p = new Plate(W + 2 * M, H + 2 * M, { res, clear: true }), sl = size * .012, inside = dist(p.mask(c => { c.beginPath(); c.moveTo(M, M); c.lineTo(M + W, M); c.lineTo(M + W - sl, M + H); c.lineTo(M + sl, M + H - sl); c.fill(); }), p.w, p.h);
    const m = p.mask(c => { drawGlyph(c, q.sign, M + W * .10, M + size * .16, W * .80); const y = M + size * 1.13; c.lineWidth = size * .04; const S = size * .8, x = M + size * .1; if (q.stitch === 'run') { c.setLineDash([S * .15, S * .0625]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + S, y); c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); } else if (q.stitch === 'cross') for (let k = 0; k < 6; k++) { const a = x + S * (k + .5) / 6, e = S * .045; c.beginPath(); c.moveTo(a - e, y - e); c.lineTo(a + e, y + e); c.moveTo(a + e, y - e); c.lineTo(a - e, y + e); c.stroke(); } else if (q.stitch === 'chain') { c.lineWidth = size * .032; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + S * (k + .5) / 5, y, S * .088, S * .042, 0, 0, 7); c.stroke(); } } else { c.beginPath(); c.moveTo(x, y + S * .045); c.lineTo(x + S, y + S * .045); for (let k = 0; k < 7; k++) { const a = x + S * (k + .5) / 7; c.moveTo(a, y + S * .045); c.lineTo(a, y - S * .055); } c.stroke(); } const s = size * .128; T.forEach((t, i) => put(c, t, M + (W - width(t, s, { weight: 600, track: .02 })) / 2, M + size * (1.37 + .168 * i), s, { weight: 600, track: .02 })); });
    woven(p, m, ground || q.color, ink || q.ink, { pitch: Math.max(1.05, size * .0105), thick: 1.8, inside, gloss: .12, tone: .08, raise: size * .006 });
    p.each((i, x, y) => { const v = (y / res - M) / H; p.H[i] += res * size * (.05 * Math.exp(-v / .05) + .018 * Math.sin(v * 5 + 1) + .010 * vn(x / (size * .3 * res), y / (size * .4 * res), 3)); p.A[i] = 1.57 + .1 * Math.sin(x / res); });
    return piece(p.light({ p: 14, key: .92 }), res, { kind: 'sign', pile, size, pad: M, text, lines: T });
  });
}

/** The care label as everybody knows it: white satin, black signs in a row, two thin lines. signs: piles, in the order in which they stand. words: one line under them. */
export function care(signs = ['alone', 'look', 'hand'], { size = 120, res = 1, words = '', ground = '#eef0ef', ink = INK, w = 0 } = {}) {
  return once(`care:${signs}:${size}:${res}:${words}:${ground}:${w}`, () => {
    const M = 5, gap = size * .30, ws = size * .20, Wd = Math.max(w, signs.length * size + (signs.length + 1) * gap, words ? width(words, ws, { weight: 600, track: .12 }) + size * .8 : 0), H = size * (words ? 1.86 : 1.44), p = new Plate(Wd + 2 * M, H + 2 * M, { res, clear: true }), sl = size * .012, inside = dist(p.mask(c => { c.beginPath(); c.moveTo(M, M); c.lineTo(M + Wd, M); c.lineTo(M + Wd - sl, M + H); c.lineTo(M + sl, M + H - sl); c.fill(); }), p.w, p.h), x0 = M + (Wd - signs.length * size - (signs.length - 1) * gap) / 2;
    const m = p.mask(c => { signs.forEach((q, i) => drawGlyph(c, PILES[q].sign, x0 + i * (size + gap), M + size * .20, size)); if (words) put(c, words, M + (Wd - width(words, ws, { weight: 600, track: .12 })) / 2, M + size * 1.58, ws, { weight: 600, track: .12 }); });
    woven(p, m, ground, ink, { pitch: Math.max(1.05, size * .0125), thick: 2, inside, gloss: .16, tone: .06, raise: size * .005 });
    p.each((i, x, y) => { const v = (y / res - M) / H; p.H[i] += res * size * (.04 * Math.exp(-v / .05) + .030 * Math.sin(v * 4 + x / (size * 2.2 * res)) + .012 * vn(x / (size * .4 * res), y / (size * .3 * res), 3)); p.A[i] = 1.57 + .1 * Math.sin(x / res); });
    return piece(p.light({ p: 14, key: .92 }), res, { kind: 'care', signs, size, pad: M });
  });
}

/** A bar in satin stitch: threads side by side across it, a little slanted, padded underneath. w x h is the full bar; the stage shows as much of it as has been sewn. */
export function satin(w, h, color, { res = 1, slant = .10, seed = 1, along = 'x', gloss = .34 } = {}) {
  return once(`satin:${w}:${h}:${color}:${res}:${slant}:${along}`, () => {
    const M = 8, p = new Plate(w + 2 * M, h + 2 * M, { res, clear: true }), c = lin(color), P = 3.1 * res, x = along === 'x';
    p.each((i, X, Y) => {
      const a = (x ? X : Y) / res - M, b = (x ? Y : X) / res - M, A = x ? w : h, B = x ? h : w, s = (a + slant * (b - B / 2)) * res / P, k = Math.floor(s), f = s - k - .5, j1 = (h2(k, 1, seed) - .5) * 3.2, j2 = (h2(k, 2, seed) - .5) * 3.2, d = Math.min(b - j1, B + j2 - b), e = Math.min(a, A - a), q = cl(Math.min(d, e) * res + .5); if (q <= 0) return;
      const z = Math.sqrt(Math.max(0, 1 - 3.7 * f * f)), v = cl(d / (B * .5)), dome = Math.sqrt(Math.max(0, 1 - (1 - v) ** 2)), l = .5 + .5 * h2(k, 4, seed), split = vn(b / 9, k * 3.1, seed) - .5; p.H[i] = res * (Math.min(15, B * .20) * dome) * (.6 + .4 * cl(e / 5)) + P * .42 * z; p.set(i, c, (.66 + .34 * z) * (.86 + .30 * (l - .5) + .20 * split)); p.A[i] = (x ? Math.PI / 2 : 0) - (x ? -1 : 1) * slant + .12 * (l - .5); p.G[i] = gloss * (.6 + .4 * z); p.a[i] = q;
    });
    p.each(i => { if (!p.a[i]) p.H[i] = 0; }); return piece(p.light({ p: 9 }), res, { kind: 'satin', bar: [w, h], pad: M, along });
  });
}
