// What is printed in green: the parts of a form, and the form of this film, K.D.B. 7.
//
// A print function gets one Press and says what stands where, in units of its own sheet (0, 0 is the upper left corner):
//   print: P => { P.wall(0, 0, 1800, 900); P.field({ n: 7, label: 'Describe your main achievement this year.', x: 120, y: 200, w: 1560, h: 600, lines: 5, pitch: 118 }); }
// The Press makes the small faults by itself: rules that do not quite meet in the corner, a word that stands a hair too high, the pale second ink that sits a little off.
import { noise, clamp } from 'kit';

export const FACE = { text: "'Form Gothic'", wide: "'Form Wide'" };
export class Press {
  constructor(g, t, seed = 1) { this.g = g; this.t = t; this.seed = seed; this.n = 0; this.words = []; }
  r(k = 1) { return (noise(this.seed * 7 + this.n++ * 1.31, this.seed) - 0.5) * 2 * k; }
  /** Printed words. size in units; weight 400 to 700; wide: the broad face of the headings; stretch: 'condensed'; sp: extra space between letters; paper: true leaves them white in a solid. Returns the width. */
  text(str, x, y, { size = 40, weight = 500, wide, align = 'left', sp = 0, stretch = 'normal', paper, tint, rot = 0, keep, face, italic, fat = 0 } = {}) {
    const g = tint ? this.t : this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot * Math.PI / 180); g.font = wide ? `400 ${size}px ${FACE.wide}` : `${italic ? 'italic ' : ''}${weight} ${size}px ${face ?? FACE.text}`; g.fontStretch = wide ? 'normal' : stretch; g.letterSpacing = sp + 'px'; if (tint) g.globalAlpha = tint; if (paper) g.globalCompositeOperation = 'destination-out';
    const W = g.measureText(str).width; let u = align === 'center' ? -W / 2 : align === 'right' ? -W : 0; for (const w of str.split(/(\s+)/)) { const q = g.measureText(w).width; if (w.trim()) { const X = u + this.r(size * 0.004), Y = this.r(size * 0.008); g.fillText(w, X, Y); if (fat) { g.lineWidth = fat; g.lineJoin = 'round'; g.strokeText(w, X, Y); } } u += q; } g.restore(); if (!keep && !rot) this.words.push({ str, x: align === 'center' ? x - W / 2 : align === 'right' ? x - W : x, y, w: W, size, weight: wide ? 400 : weight, face: wide ? 'wide' : 'text', paper }); return W;
  }
  /** Words in lines of at most w units. Returns the y under the last line. */
  para(str, x, y, w, o = {}) { const g = this.g, size = o.size ?? 40, lead = (o.lead ?? 1.22) * size; g.save(); g.font = `${o.italic ? 'italic ' : ''}${o.weight ?? 500} ${size}px ${o.face ?? FACE.text}`; g.letterSpacing = (o.sp ?? 0) + 'px'; const out = []; let l = ''; for (const q of str.split(' ')) { if (l && g.measureText(l + ' ' + q).width > w) { out.push(l); l = q; } else l = l ? l + ' ' + q : q; } out.push(l); g.restore(); out.forEach((q, i) => this.text(q, x, y + i * lead, o)); return y + (out.length - 1) * lead; }
  /** A brass rule. Ends never sit exactly where they should. */
  rule(x0, y0, x1, y1, w = 4) { const g = this.g; g.save(); g.lineCap = 'butt'; g.lineWidth = w * (1 + this.r(0.07)); g.beginPath(); const h = y0 === y1; g.moveTo(x0 + (h ? this.r(3.4) : 0), y0 + (h ? this.r(0.6) : this.r(3.4))); g.lineTo(x1 + (h ? this.r(3.4) : this.r(0.9)), y1 + (h ? this.r(0.9) : this.r(3.4))); g.stroke(); g.restore(); }
  frame(x, y, w, h, l = 7) { const e = l / 2; this.rule(x - e, y, x + w + e, y, l); this.rule(x + w, y - e, x + w, y + h + e, l); this.rule(x + w + e, y + h, x - e, y + h, l); this.rule(x, y + h + e, x, y - e, l); }
  /** Dotted line to write on. */
  dots(x0, y, x1, r = 2.1, pitch = 13) { const g = this.g; for (let x = x0; x <= x1; x += pitch) { g.beginPath(); g.arc(x, y + this.r(0.3), r, 0, 7); g.fill(); } }
  /** The pale second ink. room() keeps a place white in it: that is where answers go. */
  wall(x, y, w, h, a = 0.17) { const t = this.t; t.save(); t.globalAlpha = a; t.fillRect(x, y, w, h); t.restore(); }
  room(x, y, w, h) { this.t.clearRect(x, y, w, h); }
  num(n, x, y, r = 34) { const g = this.g; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); this.text(String(n), x, y + r * 0.50, { size: r * (String(n).length > 1 ? 1.2 : 1.42), weight: 700, align: 'center', paper: true, keep: true }); }
  /** A box with its caption above: the number in its circle, the words, a smaller remark. lines: how many dotted lines to write on, pitch apart. */
  field({ n, label = '', note, x, y, w, h, l = 7, size = 44, lines = 0, pitch = 118, first, gap = 0.72 }) { this.room(x, y, w, h); this.frame(x, y, w, h, l); let u = x; const by = y - size * gap; if (n != null) { const r = size * 0.74; this.num(n, x + r - l / 2, by - size * 0.33, r); u = x + r * 2 + size * 0.5; } const W = label ? this.text(label, u, by, { size, weight: 700 }) : 0; if (note) this.text(note, u + W + size * 0.7, by, { size: size * 0.86, weight: 400 }); for (let i = 0; i < lines; i++) this.dots(x + 36, y + (first ?? pitch) + i * pitch, x + w - 36); }
  /** Heading of a section: white words in a solid bar. */
  bar(x, y, w, h, str, { size = h * 0.62, right } = {}) { this.g.fillRect(x, y, w, h); this.text(str, x + h * 0.42, y + h * 0.5 + size * 0.345, { size, wide: true, paper: true, sp: size * 0.01 }); if (right) this.text(right, x + w - h * 0.42, y + h * 0.5 + size * 0.30, { size: size * 0.8, weight: 500, paper: true, align: 'right' }); }
  tick(x, y, s, l = 5) { this.room(x, y, s, s); this.frame(x, y, s, s, l); }
  /** Rows of tick boxes. Returns the middle of every box: [[x, y], …]. every: a wider gap after so many. */
  boxes({ x, y, n = 24, cols = 24, size = 52, gap = 14, every = 0, room = 18, l = 5, row }) { const out = []; for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols), u = x + c * (size + gap) + (every ? Math.floor(c / every) * room : 0), v = y + r * (row ?? size + gap); this.tick(u, v, size, l); out.push([u + size / 2, v + size / 2]); } return out; }
  /** "For office use only": slanted lines. */
  hatch(x, y, w, h, { pitch = 26, l = 7, tint = 0 } = {}) { const g = tint ? this.t : this.g; g.save(); if (tint) g.globalAlpha = tint; g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = l; g.lineCap = 'butt'; for (let u = -h; u < w; u += pitch) { g.beginPath(); g.moveTo(x + u + this.r(0.7), y + h + 4); g.lineTo(x + u + h + this.r(0.7), y - 4); g.stroke(); } g.restore(); }
  /** A ruler: marks from a to b along w units, one every `step`, longer ones at every `mid`, the longest with its number at every `big` (all three in the units of the scale: 0 to 100 has 1, 5, 10; 1 to 7 has 0.1, 0.5, 1). down: the marks hang down from the line. Returns v => x. */
  scale({ x, y, w, a = 0, b = 100, step = 1, mid = 5, big = 10, h = 74, size = 44, l = 4, down = false, every = big, base = true }) { const X = v => x + (v - a) / (b - a) * w, s = down ? 1 : -1, n = Math.round((b - a) / step); for (let i = 0; i <= n; i++) { const v = +(a + i * step).toFixed(6), k = Math.abs(v / big - Math.round(v / big)) < 1e-6 ? 1 : Math.abs(v / mid - Math.round(v / mid)) < 1e-6 ? 0.70 : 0.42; this.rule(X(v), y, X(v), y + s * h * k, k === 1 ? l * 1.5 : l); if (k === 1 && Math.abs(v / every - Math.round(v / every)) < 1e-6) this.text(String(v), X(v), y + s * h + (down ? size * 0.92 : -size * 0.28), { size, weight: 700, align: 'center' }); } if (base) this.rule(x - 6, y, x + w + 6, y, l * 1.6); return X; }
  /** The printer's hand that points: at x, y is the tip of the finger. */
  fist(x, y, s = 100, flip = false) { const g = this.g; g.save(); g.translate(x, y); g.scale(flip ? -s / 100 : s / 100, s / 100); g.lineJoin = g.lineCap = 'round'; const P = (d, w, fill) => { const p = new Path2D(d); if (fill) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(p); g.restore(); } g.lineWidth = w; g.stroke(p); };
    g.fillRect(-196, -30, 34, 76); P('M-162 -22 h16 v58 h-16', 5); P('M-146 -14 C-128 -20 -116 -34 -96 -38 C-88 -40 -82 -34 -88 -26 L-100 -13 L-8 -13 C4 -13 4 5 -8 5 L-62 6 C-50 8 -48 22 -60 24 C-50 28 -52 40 -64 41 C-56 46 -60 56 -72 56 L-112 56 C-126 56 -134 46 -146 36', 5, true); P('M-62 6 L-84 6 M-60 24 L-82 24 M-64 41 L-82 41 M-96 -38 C-104 -30 -112 -22 -110 -12', 4); g.lineWidth = 2.4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-138 + i * 7, 30 - i * 2 + 6); g.lineTo(-130 + i * 7, 8 - i); g.stroke(); } g.restore(); }
  /** A curly bracket lying on its side, w wide, opening down (or up). It is also the bridge of the town. */
  brace(x, y, w, h = 50, l = 8, up = false) { const g = this.g, s = up ? 1 : -1; g.save(); g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 2, y + s * h * 0.62, x + h * 0.4, y + s * h * 0.5, x + h, y + s * h * 0.5); g.lineTo(x + w / 2 - h * 0.55, y + s * h * 0.5); g.quadraticCurveTo(x + w / 2 - 4, y + s * h * 0.5, x + w / 2, y + s * h * 1.08); g.quadraticCurveTo(x + w / 2 + 4, y + s * h * 0.5, x + w / 2 + h * 0.55, y + s * h * 0.5); g.lineTo(x + w - h, y + s * h * 0.5); g.bezierCurveTo(x + w - h * 0.4, y + s * h * 0.5, x + w - 2, y + s * h * 0.62, x + w, y); g.stroke(); g.restore(); }
  /** Text that is only there to be looked at: n lines of words as strokes, w wide. Newspapers, letters from outside, the small print. */
  greek(x, y, w, n, { lead = 30, l = 9, seed = 1, last = 0.6, tint = 0 } = {}) { const g = tint ? this.t : this.g; g.save(); if (tint) g.globalAlpha = tint; g.lineCap = 'butt'; for (let j = 0; j < n; j++) { const W = j === n - 1 ? w * last : w; let u = 0, i = 0; while (u < W - l) { const q = Math.min(W - u, l * (2.2 + 8.5 * noise(i * 1.7 + j * 31, seed) ** 1.4)); g.lineWidth = l * (0.82 + 0.2 * noise(i + j * 7, seed + 1)); g.beginPath(); g.moveTo(x + u, y + j * lead); g.lineTo(x + u + q, y + j * lead); g.stroke(); u += q + l * 1.1; i++; } } g.restore(); }
  /** Anything else drawn with the green ink: fn(g, t). */
  art(fn) { this.g.save(); this.t.save(); fn(this.g, this.t); this.g.restore(); this.t.restore(); }
}

// ------------------------------------------------------------------ K.D.B. 7
/** The places on the form of the film, in units of the sheet: aim the camera and the pens with them. */
export const KDB = {
  w: 3528, h: 2486, stub: 138,
  photo: { x: 2968, y: 214, w: 436, h: 560 }, name: { x: 124, y: 676, w: 1010, h: 148 }, office: { x: 1190, y: 676, w: 860, h: 148 }, district: { x: 2106, y: 676, w: 700, h: 148 },
  box: { x: 124, y: 1010, w: 1960, h: 860, first: 150, pitch: 152, lines: 5, size: 102, left: 58, year: [2330, 492], rows: [0, 1, 2, 3, 4].map(i => 1010 + 150 + i * 152) },
  margin: { x: 2096, y: 1870, w: 110, h: 860 },
  complaints: { x: 2290, y: 1010, w: 500, h: 170 }, complaints2: { x: 2906, y: 1010, w: 500, h: 170 }, time: { x: 2290, y: 1290, w: 500, h: 170 }, time2: { x: 2906, y: 1290, w: 500, h: 170 },
  others: { x: 2290, y: 1560, s: 84 }, signed: { x: 2290, y: 1716, w: 1116, h: 154 },
  official: { x: 124, y: 1986, w: 3280, h: 214 }, slots: [0, 1, 2, 3].map(i => ({ x: 660 + i * 690, y: 2008, w: 660, h: 170 })), scale: { x: 200, y: 2400, w: 3128 },
};
/** Vera's form. sheet: 1 white, 2 yellow, 3 pink. The three are the same but for one line in the heading. */
export function kdb7(P, { sheet = 1, bus } = {}) {
  const K = KDB, W = K.w; P.wall(0, 878, W, 1080, 0.17); P.wall(0, 0, W, 138, 0.17);
  P.text('K.D.B. 7', 124, 92, { size: 58, wide: true }); P.text('In triplicate. Press hard.', 470, 90, { size: 44, weight: 500 }); P.text('White: writer.  Yellow: head of office.  Pink: director.', W - 124, 90, { size: 44, weight: 500, align: 'right' });
  P.text('Kelderby District Buses', 124, 292, { size: 74, weight: 700 }); bus?.(P, 1010, 292, 1); P.text('Yearly Review 20', 112, 520, { size: 222, wide: true, sp: -4 }); P.dots(2290, 524, 2806, 4, 24); P.rule(124, 566, 2806, 566, 9); P.rule(124, 580, 2806, 580, 3);
  P.text(`Sheet ${sheet} of 3`, 2806, 232, { size: 50, weight: 700, align: 'right' }); P.field({ x: K.photo.x, y: K.photo.y, w: K.photo.w, h: K.photo.h, l: 5 }); P.text('Photograph', K.photo.x + K.photo.w / 2, K.photo.y + K.photo.h / 2, { size: 44, align: 'center', weight: 400 });
  P.field({ n: 1, label: 'Name', ...K.name, size: 38 }); P.field({ n: 2, label: 'Office', ...K.office, size: 38 }); P.field({ n: 3, label: 'District', ...K.district, size: 38 });
  P.field({ n: 7, label: 'Describe your main achievement this year.', note: 'Use the box only.', x: K.box.x, y: K.box.y, w: K.box.w, h: K.box.h, l: 10, size: 58, lines: 5, pitch: K.box.pitch, first: K.box.first + 14, gap: 0.62 });
  P.field({ n: 8, label: 'Complaints: before', ...K.complaints, size: 38 }); P.field({ label: 'and now', ...K.complaints2, size: 38 }); P.field({ n: 9, label: 'On time, in %: before', ...K.time, size: 38 }); P.field({ label: 'and now', ...K.time2, size: 38 });
  P.num(10, 2290 + 26, 1602, 28); P.text('Work of your own?', 2368, 1616, { size: 38, weight: 700 }); ['yes', 'no'].forEach((q, i) => { P.tick(2900 + i * 262, 1560, 84, 6); P.text(q, 2900 + i * 262 + 102, 1616, { size: 44, weight: 500 }); }); P.field({ label: '', ...K.signed }); P.text('Signed', K.signed.x + 20, K.signed.y + 40, { size: 34, weight: 700 });
  P.hatch(K.official.x, K.official.y, K.official.w, K.official.h, { pitch: 30, l: 8 }); P.frame(K.official.x, K.official.y, K.official.w, K.official.h, 7); P.art((g, t) => { g.clearRect(146, 2008, 490, 170); K.slots.forEach(q => g.clearRect(q.x, q.y, q.w, q.h)); }); P.text('For official', 168, 2080, { size: 62, wide: true }); P.text('use only', 168, 2148, { size: 62, wide: true });
  P.scale({ ...K.scale, a: 0, b: 100, h: 62, size: 46 }); P.text('Mark out of 100', 124, 2464, { size: 38, weight: 700 });
}
