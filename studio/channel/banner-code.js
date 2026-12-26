// The channel's banner, first idea: a barcode in which every bar is one of our tests. Black: we were right. Red: we were wrong. Both: partly.
//   node studio/tools/stills.mjs studio/channel --scenes banner-code.js --width 2560 --png --out studio/channel/pictures
import { svg } from 'kit';
import { record, count, SAFE } from './record.js';

const INK = '#17191d', RED = '#e4502a', PAPER = '#fdfdfa';
/** The bars run over the whole width and leave out the middle, like the quiet zone of a real barcode. */
function bars(s, all) {
  const g = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080', style: 'position:absolute;left:0;top:0' }, s.world), side = [[-6, SAFE.x - 34], [SAFE.x + SAFE.w + 34, 1926]], half = Math.ceil(all.length / 2);
  const thick = x => (x.answers < 100 ? 1 : x.answers < 200 ? 2 : x.answers < 400 ? 3 : 4);
  side.forEach(([a, b], i) => {
    const part = i ? all.slice(half) : all.slice(0, half), units = part.reduce((n, x) => n + thick(x), 0) + (part.length - 1) * 0.9, u = (b - a) / units; let x = a;
    for (const t of part) { const w = thick(t) * u; if (t.verdict !== 'wrong') svg('rect', { x, y: 0, width: w, height: t.verdict === 'partly' ? 540 : 1080, fill: INK }, g); if (t.verdict !== 'right') svg('rect', { x, y: t.verdict === 'partly' ? 540 : 0, width: w, height: 1080, fill: RED }, g); x += w + 0.9 * u; }
  });
}
const banner = (name, size, line = 'We run the test. You get the receipt.') => s => s.load(record().then(all => {
  s.css(`.root{} .bg{position:absolute;inset:0;background:${PAPER}} .plate{position:absolute;left:${SAFE.x}px;top:${SAFE.y}px;width:${SAFE.w}px;height:${SAFE.h}px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:${INK};text-align:center;white-space:nowrap}
    .nm{font:800 ${size}px/.95 Archivo;letter-spacing:-.035em} .ln{font:560 47px/1 Archivo;letter-spacing:-.012em;margin-top:24px} .no{font:500 31px/1 'IBM Plex Mono';letter-spacing:.02em;margin-top:32px;display:flex;gap:34px} .no i{display:inline-block;width:22px;height:22px;margin-right:12px;vertical-align:-2px}
    .tv{position:absolute;left:566px;width:1000px;font:500 21px/26px 'IBM Plex Mono';color:#5b5f66;white-space:pre} .tv b{font-weight:600;color:${INK}} .tv em{font-style:normal;font-weight:600;color:#b93a17}`);
  s.html('<div class="bg"></div>'); bars(s, all); const n = v => count(all, v);
  const row = x => { const l = x.name.replace(/-/g, ' '), v = { right: 'we were right', partly: 'partly', wrong: 'we were wrong' }[x.verdict], m = x.answers.toLocaleString('en-GB'); return `<b>${l}</b> ${'.'.repeat(44 - l.length - m.length)} ${m}   ${x.verdict === 'wrong' ? `<em>${v}</em>` : v}`; };       // only a television shows these lines
  s.html(`<div class="tv" style="top:22px">${all.slice(0, 12).map(row).join('\n')}</div><div class="tv" style="top:${SAFE.y + SAFE.h + 22}px">${[...all.slice(12, 24).map(row), ...(all.length > 24 ? [`... and ${all.length - 24} more`] : [])].join('\n')}</div>`);
  s.html(`<div class="plate"><div class="nm">${name}</div><div class="ln">${line}</div><div class="no"><span>${all.length} tests so far</span><span><i style="background:${INK}"></i>right ${n('right')}</span><span><i style="background:linear-gradient(${INK} 50%,${RED} 50%)"></i>partly ${n('partly')}</span><span><i style="background:${RED}"></i>wrong ${n('wrong')}</span></div></div>`);
}));

export default { theme: 'swiss', format: '16:9', voiceLabel: false, scenes: { 'code-tuesday': banner('Tested on a Tuesday', 122), 'code-twice': banner('Marked Twice', 158), 'code-own-name': banner('Your Own Name', 146) } };
