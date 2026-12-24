// First aid, printed: what the pictures of this article share. White paper, ink, the green of the sign on the wall, and a blue plaster for every sentence.
// (The cross is white on green, the sign of ISO 7010. A red cross on white is a protected emblem and stays out.)
// Nothing is imported here: the drawings are strings, so that the page to print (poster.mjs) can use them too.

export const C = { ink: '#14181d', soft: '#45505e', faint: '#65717f', rule: '#cfd7df', paper: '#ffffff', green: '#1c6b4c', leaf: '#cfe4d8', blue: '#2e6db4', deep: '#153c6b', pad: '#4b86ca', red: '#a63229', grey: '#b9c1ca', greyD: '#6d7884' };
let ID = 0;
/** Shade made of lines. Returns [definition, fill]. */
export const lines = (c = C.ink, gap = 9, lw = 2.6, deg = 45) => { const id = `h${++ID}`; return [`<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${deg})"><rect width="${lw}" height="${gap}" fill="${c}"/></pattern>`, `url(#${id})`]; };
export const sheet = (s, body, defs = '', parent = s.world) => s.html(`<svg width="${s.W}" height="${s.H}" viewBox="0 0 ${s.W} ${s.H}" style="position:absolute;left:0;top:0;overflow:visible"><defs>${defs}</defs>${body}</svg>`, parent);
export const rr = (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}z`;
export const cross = (x, y, a, fill = '#fff', k = 0.34) => { const t = a * k / 2, h = a / 2; return `<path d="M${x - t},${y - h}h${2 * t}v${h - t}h${h - t}v${2 * t}h${-(h - t)}v${h - t}h${-2 * t}v${-(h - t)}h${-(h - t)}v${-2 * t}h${h - t}z" fill="${fill}"/>`; };

/** A sticking plaster, centred on (x, y), L long and H high. tone 'blue' or 'grey'. shade: a fill for its shadow. lift: how far the right end has come off. */
export function plaster(x, y, L, H, { rot = 0, tone = 'blue', shade, d = H * 0.09, lift = 0 } = {}) {
  const [body, edge, pad] = tone === 'blue' ? [C.blue, C.deep, C.pad] : [C.grey, C.greyD, '#d3d9df'], r = H * 0.46, x0 = -L / 2, y0 = -H / 2, w = Math.max(1.6, H * 0.034), p = H * 1.02, g = H / 6.4, dots = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i * g < L; i++) { const X = x0 + H * 0.24 + i * g + (j % 2 ? g / 2 : 0), Y = (j - 2) * g; if (Math.abs(X) < p / 2 + g * 0.42 || X > L / 2 - H * 0.2 || (Math.abs(X) > L / 2 - r && Math.hypot(Math.abs(X) - (L / 2 - r), Y) > r - g * 0.6)) continue; dots.push(`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(H * 0.03).toFixed(2)}"/>`); }
  const shape = rr(x0, y0, L, H, r), q = H * 0.8;
  return `<g transform="translate(${x},${y}) rotate(${rot})">${shade ? `<path d="${shape}" transform="translate(${d},${d})" fill="${shade}"/>` : ''}<path d="${shape}" fill="${body}" stroke="${edge}" stroke-width="${w}"/>`
    + `<path d="M${x0 + r},${y0 + H * 0.095}H${L / 2 - r}" stroke="#fff" stroke-opacity=".5" stroke-width="${w * 1.1}" stroke-linecap="round"/><g fill="${edge}">${dots.join('')}</g>`
    + `<path d="${rr(-p / 2, -q / 2, p, q, H * 0.07)}" fill="${pad}" stroke="${edge}" stroke-width="${w * 0.8}"/>`
    + [0, 1, 2, 3, 4].map(i => `<path d="M${p / 2 - H * (0.09 + i * 0.075)},${q / 2 - H * 0.05}L${p / 2 - H * 0.05},${q / 2 - H * (0.09 + i * 0.075)}" stroke="${edge}" stroke-width="${w * 0.55}"/>`).join('') + '</g>';
}
/** One plaster that has come off: its right half is folded back over the left, with the sticky side up. */
export function peeling(x, y, L, H, { rot = 0, shade } = {}) {
  const w = Math.max(1.6, H * 0.034), r = H * 0.46, x0 = -L / 2, h = H / 2, k = L * 0.17, p = H * 1.02, q = H * 0.8, edge = C.greyD, g = H / 6.4, dots = [], up = H * 0.34, f = L * 0.36;
  for (let j = 0; j < 5; j++) for (let i = 0; i * g < L; i++) { const X = x0 + H * 0.24 + i * g + (j % 2 ? g / 2 : 0), Y = (j - 2) * g; if (X > -p / 2 - g * 0.42 || Math.hypot(Math.min(0, X - (x0 + r)), Y) > r - g * 0.6) continue; dots.push(`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(H * 0.03).toFixed(2)}"/>`); }
  const flat = `M${x0 + r},${-h}H${k}V${h}H${x0 + r}A${r},${r} 0 0 1 ${x0},${h - r}V${-h + r}A${r},${r} 0 0 1 ${x0 + r},${-h}Z`, a = [k - f + r, -h - up * (f - r) / f], b = [k - f + r, h - up * (f - r) / f];
  const flap = `M${k},${-h}L${a}C${k - f - H * 0.08},${-h - up * 1.04} ${k - f - H * 0.08},${h - up * 1.04} ${b}L${k},${h}C${k + H * 0.2},${h - H * 0.12} ${k + H * 0.2},${-h + H * 0.12} ${k},${-h}Z`;
  return `<g transform="translate(${x},${y}) rotate(${rot})">${shade ? `<path d="${flat}" transform="translate(${H * 0.09},${H * 0.09})" fill="${shade}"/>` : ''}<path d="${flat}" fill="${C.grey}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/><g fill="${edge}">${dots.join('')}</g><path d="${rr(-p / 2, -q / 2, p, q, H * 0.07)}" fill="#d3d9df" stroke="${edge}" stroke-width="${w * 0.8}"/>`
    + `${shade ? `<path d="${flap}" transform="translate(${H * 0.07},${H * 0.1})" fill="${shade}" opacity=".8"/>` : ''}<path d="${flap}" fill="#f3f5f7" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/><path d="M${k + H * 0.04},${-h + H * 0.1}C${k + H * 0.13},${-h + H * 0.2} ${k + H * 0.13},${h - H * 0.2} ${k + H * 0.04},${h - H * 0.1}" fill="none" stroke="${edge}" stroke-width="${w * 0.7}"/></g>`;
}
/** A speech bubble: its outline as a path. tail: where on the lower edge it hangs (0 to 1), tx, ty: how far the tip goes. */
export const bubble = (x, y, w, h, r, { tail = 0.2, tx = -90, ty = 110, tw = 110 } = {}) => { const a = x + w * tail; return `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${a + tw}L${a + tx},${y + h + ty}L${a},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`; };
/** A crack that comes in from the edge: a zigzag, wide at the mouth, nothing at the end. pts: [[x, y, half width], ...] */
export const crack = (pts, fill) => { const side = s => pts.map(([x, y, w], i) => { const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - s * w * (b[1] - a[1]) / L, y + s * w * (b[0] - a[0]) / L]; }); return `<path d="M${[...side(1), ...side(-1).reverse()].map(q => q.map(v => v.toFixed(1)).join(',')).join('L')}Z" fill="${fill}"/>`; };
