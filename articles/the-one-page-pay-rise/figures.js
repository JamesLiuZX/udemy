// The two wide figures of the article, and the helpers that figures-tall.js shares.
// fig-pot: our own sum on a made-up team of ten. fig-move: the published figures, sources in article.md.
import { text, svg, col } from 'kit';
import { film, range } from 'kit/film.js';
import { papers, desk, camera, art, groundTile } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';

// One accent: the bigger rise. In fig-pot and fig-questions that is Robin, in fig-move the people who changed jobs. All the rest is white paper, grey and ink.
// The ground is the yellow of a writing pad: the other article in this look (can-your-boss-see-your-ai-chats) has the pale green desk.
export const RED = '#e5492b', GREY = '#92938f', INK = '#17191b', SOFT = '#46443a', GROUND = '#fff0ae';
/** A bare desk for a still picture: no rules, no lamp, so nothing on it is a gradient. */
export async function table(s) { await papers(s); camera(s); return desk(s, { ground: GROUND, rules: 0, lamp: 0 }); }
/** Headline in wood type, as large as the width allows. y is the top of the capitals. Word by word: the face is so narrow that its own spaces close up. gap: between two words, in em. */
export const head = (d, str, x, y, w, most, gap = 0.21) => {
  const all = str.split(' '), em = all.map(q => A.measure(q, { size: 100 }).w / 100), size = Math.min(most, Math.floor(w / (em.reduce((a, b) => a + b) + gap * (all.length - 1)))); let at = x;
  all.forEach((q, i) => { const p = A.press(q, { size, k: 2, wear: 0.02, edge: 0.35, mottle: 0.1, seed: 3 + i }); d.add(p, { x: at - 10, y: y - 10 - (p.asc - 0.688 * size), px: 0, py: 0, blend: 'multiply' }); at += (em[i] + gap) * size; });
};
const TOP = { Archivo: 0.147, 'Schibsted Grotesk': 0.156, Schola: 0.167 };      // from the top of a line box to the top of its capitals, in em
/** Words on the desk. x: the left edge, the right edge or the middle, as align says. y: the top of the capitals. */
export const words = (s, html, x, y, px, { align = 'left', face = 'Archivo', weight = 800, wide = 75, lead = 1, color = 'ink', style = '' } = {}) =>
  text(s, html, { x, y: y - px * (TOP[face] + (lead - 1) / 2), color, cls: '', align, style: `font:${weight} ${px}px/${lead} '${face}';${face === 'Archivo' ? `font-stretch:${wide}%;` : ''}white-space:nowrap;letter-spacing:0;transform:translateX(${{ left: 0, right: -100, center: -50 }[align]}%);${style}` });
/** The small print: whose data it is. */
export const small = (s, html, x, y, px, o) => words(s, html, x, y, px, { face: 'Schibsted Grotesk', weight: 500, lead: 1.3, color: SOFT, ...o });
/** A disc of paper. */
const disc = (r, c) => art(`disc|${r}|${c}`, 2 * r + 2, 2 * r + 2, g => { g.beginPath(); g.arc(r + 1, r + 1, r, 0, 7); g.fillStyle = g.createPattern(groundTile(c), 'repeat'); g.fill(); }, 2);

// ------------------------------------------------------------------ fig-pot
const PACKET = { w: 106, h: 92, step: 126, slip: 82, k: 0.108 };              // k: px for one unit of money, the same in both rows
const EVEN = 1260, ROBIN = 3000, EACH = (12600 - ROBIN) / 9;                   // the share each of the nine gives up, EVEN - EACH, is one slice on Robin's slip
/** An envelope with money in it. x: its left edge, y: its mouth, from which the money is measured. */
function packet(d, x, y, money, hot, i) {
  const { w, h, slip, k } = PACKET, m = money * k, c = hot ? { back: '#a53216', slip: RED, body: '#cf3d20', side: 'rgba(95,22,6,.20)', seam: '#8d2a12' } : { back: '#d8d5ca', slip: GREY, body: '#fefdf9', side: 'rgba(50,46,30,.08)', seam: '#bebbb0' }, at = { px: 0, py: 0 };
  d.add(A.sheet(`pot-back|${hot}`, w, h + 9, { stock: c.back, k: 2, curl: 0, seed: 3 }), { x, y: y - 9, ...at });
  d.add(A.sheet(`pot-slip|${money}|${i % 3}`, slip, m + 44, { stock: c.slip, k: 2, curl: 0, seed: 5 + i % 3 }, hot ? g => { g.fillStyle = '#8d2a12'; range(1, 10).forEach(n => g.fillRect(0, n * (EVEN - EACH) * k - 1.5, slip, 3)); } : undefined), { x: x + (w - slip) / 2, y: y - m, ...at, dark: 0.55 });
  d.add(A.sheet(`pot-body|${hot}|${i % 3}`, w, h, { stock: c.body, k: 2, curl: 0, seed: 8 + i % 3 }, g => {
    const fold = () => { g.beginPath(); g.moveTo(-2, h + 2); g.lineTo(w * 0.43, h * 0.37); g.quadraticCurveTo(w * 0.5, h * 0.27, w * 0.57, h * 0.37); g.lineTo(w + 2, h + 2); };
    g.fillStyle = c.side; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w + 2, h + 2); g.lineTo(w * 0.57, h * 0.37); g.quadraticCurveTo(w * 0.5, h * 0.27, w * 0.43, h * 0.37); g.lineTo(-2, h + 2); g.closePath(); g.fill();
    fold(); g.lineWidth = 2.6; g.strokeStyle = c.seam; g.stroke();
  }), { x, y, ...at });
}

// ------------------------------------------------------------------ fig-move
const MOVE = [['Atlanta Fed, US household survey', 3.4, 4.6, '1.2 points'], ['ADP payrolls, base pay', 3.0, 4.8, '1.8 points'], ['ADP payrolls, gross pay: with bonuses and other extras', 4.4, 7.7, '3.3 points']];

export default film({ theme: 'ledger', scenes: {
  async 'fig-pot'(s) {
    const d = await table(s), L = 96, { w, h, step, k } = PACKET, R = L + 9 * step + w, top = 402, low = 860;
    head(d, 'One bigger rise makes nine smaller ones', L, 46, 1728, 122);
    range(0, 10).forEach(i => packet(d, L + i * step, top, EVEN, false, i));
    words(s, 'Everybody gets 3.5%', L, 192, 72, { weight: 600 }); words(s, '1,260 each', R, 192, 72, { align: 'right' });
    range(0, 10).forEach(i => packet(d, L + i * step, low, i ? EACH : ROBIN, !i, i));
    words(s, 'Robin gets <span style="font-weight:800">3,000</span>', L + step, low - ROBIN * k + 2, 72, { weight: 600 }); words(s, '1,067 each', R, low - EVEN * k - 72, 72, { align: 'right' });
    const g = svg('svg', {}, s.world), a = top - EVEN * k, b = low + h, m = (a + b) / 2, x = R + 26; Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' });
    svg('path', { d: `M${x},${a} h26 V${b} h-26 M${x + 26},${m} h26`, fill: 'none', stroke: col('ink'), 'stroke-width': 8, 'stroke-linejoin': 'miter' }, g);
    // an empty red outline on each of the nine: the slice that went to Robin
    for (const i of range(1, 10)) svg('rect', { x: L + i * step + (w - PACKET.slip) / 2 + 2, y: low - EVEN * k + 2, width: PACKET.slip - 4, height: (EVEN - EACH) * k - 4, fill: 'none', stroke: RED, 'stroke-width': 4 }, g);
    words(s, 'The same pot:', x + 74, m - 88, 72, { weight: 600 }); words(s, '12,600', x + 72, m - 12, 144);
    small(s, 'A made-up team of ten, 36,000 a year each. The pot is 3.5% of pay.', L, 1002, 38);
  },
  async 'fig-move'(s) {
    const d = await table(s), L = 96, X = p => 130 + p * 145, H = 116, mid = 47, gap = 1540, at = i => 250 + i * 226;
    head(d, 'People who moved got more, on all three counts', L, 46, 1728, 110);
    MOVE.forEach(([name, a, b, diff], i) => {
      const y = at(i), c = y + mid, cap = c - 0.35 * 76;
      d.add(A.sheet(`tape|${i}`, 1404, H, { torn: { r: 18 }, seed: 21 + i, k: 2, curl: 0 }, g => {
        g.fillStyle = '#6b6552'; range(0, 9).forEach(p => { const t = p % 2 ? 13 : 22; g.fillRect(X(p) - L - 2, H - t, 4, t); }); g.fillRect(X(a) - L, mid - 4, (b - a) * 145, 8);
      }), { x: L, y, px: 0, py: 0 });
      d.add(disc(29, INK), { x: X(a), y: c, dark: 0.6 }); d.add(disc(29, RED), { x: X(b), y: c, dark: 0.6 });
      words(s, name, L, y - 68, 72, { weight: 600, wide: 71, style: 'word-spacing:.05em;' });
      const lead = i ? ['', ''] : ['<span style="font-weight:600">stayed</span> ', ' <span style="font-weight:600">changed jobs</span>'];
      words(s, lead[0] + a.toFixed(1) + '%', X(a) - 46, cap, 76, { align: 'right' }); words(s, b.toFixed(1) + '%' + lead[1], X(b) + 46, cap, 76);
      words(s, diff, gap, cap, 76);
    });
    words(s, 'Gap', gap, at(0) - 68, 72, { weight: 600 });
    for (const p of [0, 2, 4, 6, 8]) words(s, p + '%', X(p), at(2) + H + 16, 58, { align: 'center', weight: 600, color: SOFT });
    small(s, 'United States, November 2026, pay against a year earlier. The Atlanta Fed figure is a three-month average,<br>and it also counts a new occupation, a new industry or new duties as a change of job.', L, 936, 34);
  },
} });
