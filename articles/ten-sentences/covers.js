// Three covers, 5 to 2, without words. An answer with a plaster on it. The box on the wall. Ten that stick, and five that don't.
import { C, lines, sheet, cross, plaster, peeling, bubble, crack, rr } from './aid.js';

export default { theme: 'page', format: '5:2', scenes: {
  // the answer had a crack, and one sentence holds it together
  'cover-bubble'(s) {
    const { W, H } = s, [d1, dark] = lines('#0f3f2c', 13, 4.4), [d2, soft] = lines(C.deep, 11, 3.4), x = 300, y = 74, w = 1400, h = 540, b = bubble(x, y, w, h, 118, { tail: 0.16, tx: -120, ty: 128, tw: 150 }), id = 'bub';
    const bar = (X, Y, L, o = 1) => `<path d="M${X},${Y}h${L}" stroke="${C.ink}" stroke-width="30" stroke-linecap="round" opacity="${o}"/>`;
    sheet(s, `<rect width="${W}" height="${H}" fill="${C.green}"/><path d="${b}" transform="translate(26,26)" fill="${dark}"/><path d="${b}" fill="${C.paper}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
      <g clip-path="url(#${id})">${bar(470, 222, 520, 0.2)}${bar(1180, 222, 330, 0.2)}${bar(470, 344, 1000, 0.2)}${bar(470, 466, 720, 0.2)}${crack([[1130, y - 8, 46], [1062, 176, 31], [1156, 268, 28], [1050, 374, 20], [1112, 450, 12], [1064, 528, 0]], C.ink)}${crack([[1130, y - 20, 35], [1062, 176, 20], [1156, 268, 17], [1050, 374, 9], [1112, 450, 2], [1100, 470, 0]], C.green)}</g>
      ${plaster(1092, 330, 740, 206, { rot: -15, shade: soft, d: 16 })}`, `${d1}${d2}<clipPath id="${id}"><path d="${b}"/></clipPath>`);
  },
  // the box on the wall, for things that people say
  'cover-case'(s) {
    const { W, H } = s, [d1, sh] = lines(C.ink, 12, 3.2), [d2, gr] = lines('#0f3f2c', 12, 4), w = 1060, h = 520, x = (W - w) / 2, y = 196, m = W / 2;
    const b = bubble(m - 230, y + 92, 460, 300, 74, { tail: 0.17, tx: -58, ty: 78, tw: 84 });
    sheet(s, `<rect width="${W}" height="${H}" fill="${C.leaf}"/><rect y="${H - 84}" width="${W}" height="84" fill="${C.paper}"/><path d="M0,${H - 84}H${W}" stroke="${C.ink}" stroke-width="6"/>
      <path d="${rr(x + 34, y + 34, w, h - 6, 62)}" fill="${sh}"/><path d="M${m - 190},${y + 6}V${y - 78}Q${m - 190},${y - 128} ${m - 140},${y - 128}H${m + 140}Q${m + 190},${y - 128} ${m + 190},${y - 78}V${y + 6}" fill="none" stroke="${C.ink}" stroke-width="58" stroke-linejoin="round"/><path d="M${m - 190},${y + 6}V${y - 78}Q${m - 190},${y - 128} ${m - 140},${y - 128}H${m + 140}Q${m + 190},${y - 128} ${m + 190},${y - 78}V${y + 6}" fill="none" stroke="${C.paper}" stroke-width="38"/>
      <path d="${rr(x, y, w, h, 62)}" fill="${C.green}" stroke="${C.ink}" stroke-width="10"/><path d="M${x + 5},${y + h - 62}V${y + h - 62}Q${x + 5},${y + h - 5} ${x + 62},${y + h - 5}H${x + w - 62}Q${x + w - 5},${y + h - 5} ${x + w - 5},${y + h - 62}V${y + 62}h-46V${y + h - 100}Q${x + w - 51},${y + h - 51} ${x + w - 100},${y + h - 51}H${x + 5}Z" fill="${gr}"/>
      <path d="M${x + 24},${y + 66}Q${x + 24},${y + 24} ${x + 66},${y + 24}H${x + w - 120}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/>
      ${[-1, 1].map(k => `<g transform="translate(${m + k * 372},${y})"><path d="${rr(-48, -26, 96, 122, 16)}" fill="${C.paper}" stroke="${C.ink}" stroke-width="8"/><path d="M-22,62H22" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/></g>`).join('')}
      <path d="${b}" transform="translate(14,14)" fill="${gr}"/><path d="${b}" fill="${C.paper}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>${cross(m, y + 242, 216, C.green)}`, d1 + d2);
  },
  // ten that hold, five that come off
  'cover-row'(s) {
    const { W, H } = s, [d, sh] = lines(C.ink, 11, 2.6), L = 330, h = 112, px = 380, x0 = W / 2 - 2 * px, ys = [150, 356, 636];
    const tilt = [-4, 3, -2, 5, -3, 2, -5, 3, -2, 4, 6, -11, 4, 13, -6];
    sheet(s, `<rect width="${W}" height="${H}" fill="${C.paper}"/>` + ys.map((y, j) => [0, 1, 2, 3, 4].map(i => (j < 2 ? plaster : peeling)(x0 + i * px + (j < 2 ? 0 : 46), y, L, h, { rot: tilt[j * 5 + i], shade: sh })).join('')).join(''), d);
  },
} };
