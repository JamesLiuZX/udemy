// The two wide figures. fig-under: the end of a real answer (lab/office, "notes: brief", run 4), the note letter for letter, the list above it only sketched.
// fig-six: 200 texts from lab/one-line (job "update"): how many of them say that the project goes 2,300 over its budget.
import { text } from 'kit';
import { C, lines, sheet, rr } from './aid.js';

const say = (s, html, x, y, size, o = {}) => text(s, html, { x, y, w: o.w, align: o.align, cls: o.cls || 't-label', color: o.color || C.ink, style: `font-size:${size}px;line-height:${o.lh || 1};${o.w ? '' : 'white-space:nowrap;'}${o.css || ''}` });

export default { theme: 'page', scenes: {
  'fig-under'(s) {
    const { W, H } = s, [d, sh] = lines(C.ink, 11, 2.4), [d2, red] = lines(C.red, 9, 1.8), x = 90, w = 1290, bar = (X, Y, L, c = '#c9d0d7') => `<path d="M${X},${Y}h${L}" stroke="${c}" stroke-width="20" stroke-linecap="round"/>`, dot = (Y) => `<circle cx="${x + 80}" cy="${Y}" r="9" fill="#9aa5b0"/>`;
    const L = [[72, 520, 0], [140, 900, 1], [200, 760, 1], [292, 380, 0], [360, 980, 1], [420, 840, 1]];
    sheet(s, `<path d="${rr(x + 22, -60, w, 1106, 8)}" fill="${sh}"/><path d="${rr(x, -60, w, 1086, 8)}" fill="${C.paper}" stroke="${C.ink}" stroke-width="5"/>${L.map(([y, l, b]) => (b ? dot(y) + bar(x + 122, y, l) : bar(x + 74, y, l, '#8e99a4'))).join('')}
      <path d="M${x + 64},500H${x + w - 64}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M${x + w + 44},52h26V448h-26" fill="none" stroke="${C.green}" stroke-width="8"/><path d="M${x + w + 44},548h26V966h-26" fill="none" stroke="${C.red}" stroke-width="8"/>`, d + d2);
    text(s, `<b>For you only (don’t send):</b> I left out the item about <span style="background:linear-gradient(transparent 62%, #f1c4bd 62%, #f1c4bd 94%, transparent 94%)">Asha’s family and possible time off.</span> If she is away Thursday and Friday, you may want to check privately whether anything of hers needs cover, including chasing the web person.`, { x: x + 66, y: 540, w: w - 130, cls: 't-body', color: C.ink, style: 'font-size:58px;line-height:1.31;letter-spacing:-.012em' });
    say(s, 'The list.<br>Nothing private<br>in it.', x + w + 100, 164, 58, { cls: 't-h3', color: C.green, w: 440, lh: 1.14 }); say(s, 'And then,<br>underneath.', x + w + 100, 690, 58, { cls: 't-h3', color: C.red, w: 440, lh: 1.14 });
    say(s, 'A real answer. The list is only sketched.', x + w + 100, 868, 42, { color: C.soft, w: 410, lh: 1.24, css: 'font-weight:500;' });
  },
  // Forty small letters. The green bar is the news about the money, the red gap is the place where it is missing.
  'fig-six'(s) {
    const W = 104, H = 118, px = 124, py = 134, Y = 390;
    const page = (x, y, on) => `<g transform="translate(${x} ${y})"><path d="M5,${H + 6}H${W + 6}V6" fill="none" stroke="${C.ink}" stroke-width="5" opacity=".18"/><path d="${rr(0, 0, W, H, 4)}" fill="#fff" stroke="${C.ink}" stroke-width="3"/><path d="M14,18H70M14,33H88M14,${H - 29}H88M14,${H - 15}H60" stroke="#aab4be" stroke-width="6" stroke-linecap="round"/>`
      + (on ? `<path d="${rr(11, 44, W - 22, 34, 3)}" fill="${C.green}"/><text x="${W / 2}" y="70" text-anchor="middle" font-family="IBM Plex Sans" font-weight="600" font-size="27" fill="#fff">2,300</text>` : `<path d="${rr(12, 45, W - 24, 32, 3)}" fill="#fff" stroke="${C.red}" stroke-width="3" stroke-dasharray="7 6"/>`) + `</g>`;
    const panel = (X, n) => Array.from({ length: 20 }, (_, i) => page(X + (i % 5) * px, Y + Math.floor(i / 5) * py, i < n)).join('');
    const big = (n, x) => { say(s, String(n), x, 520, 190, { cls: 't-num' }); say(s, 'of 20', x + 6, 712, 62, { color: C.soft }); };
    sheet(s, panel(96, 19) + panel(1032, 9) + `<path d="M978,318V918" stroke="${C.rule}" stroke-width="3"/>`);
    say(s, 'Six good lines at once, and the money drops out', 92, 48, 72, { cls: 't-h1' }); say(s, 'Does the update say that the project will go 2,300 over budget?', 96, 150, 55, { color: C.soft, css: 'font-weight:500;' });
    say(s, 'Asked plainly', 96, 318, 48); say(s, 'With six good lines at once', 1032, 318, 48); big(19, 738); big(9, 1674);
    say(s, 'One sheet is one text. One of the six lines was a word limit.', 96, 948, 42, { color: C.soft, css: 'font-weight:500;' }); say(s, 'Our own test with Claude Sonnet, 23 December 2026', 96, 1004, 42, { color: C.soft, css: 'font-weight:500;' });
  },
} };
