// Burned-in captions for vertical clips and silent autoplay. Words come from the narration timing, two to four at a time,
// with the word being said picked out. Long films use the .srt instead.
//
//   export default { theme: 'swiss', format: '9:16', overlay: ep => captions(ep, { y: 1330 }), scenes: {...} }
import { clamp } from './core.js';

export function captions(ep, { y = ep.H * 0.7, x = 80, w = ep.W - 160, size = 92, max = 4, chars = 22, gap = 0.45, style = 'box', skip = [], cls = '' } = {}) {
  const groups = []; let g = null;
  for (const s of ep.scenes) { if (skip.includes(s.id)) { g = null; continue; } g = null;
    for (const wd of s.words) { const a = s.start + wd.s, b = s.start + wd.e, last = g?.words.at(-1);
      if (!g || g.words.length >= max || g.words.reduce((n, q) => n + q.w.length + 1, 0) + wd.w.length > chars || a - last.b > gap || /[.,;:?!]["')\u2019\u201d]?$/.test(last.w)) groups.push(g = { a, words: [] });
      g.words.push({ w: wd.w, a, b }); g.b = b; } }
  // a caption comes 0.04 s before its first word, so the one before it has to be gone by then: two at once push each other aside for one frame
  groups.forEach((q, i) => { const n = groups[i + 1]; q.end = n ? Math.min(n.a - 0.04, q.b + 0.7) : q.b + 0.7; });
  const el = document.createElement('div'); el.className = `caps caps-${style} ${cls}`; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;font-size:${size}px`; ep.over.appendChild(el);
  const nodes = groups.map(q => { const d = document.createElement('div'); d.className = 'caps-g'; d.innerHTML = q.words.map(v => `<span>${v.w.replace(/&/g, '&amp;')}</span>`).join(' '); d.style.display = 'none'; el.appendChild(d); return d; });
  const prev = ep.overlayFrame; ep.overlayFrame = t => { if (prev) prev(t); groups.forEach((q, i) => { const on = t >= q.a - 0.04 && t < q.end, d = nodes[i]; d.style.display = on ? '' : 'none'; if (!on) return; const p = clamp((t - q.a + 0.04) / 0.14); d.style.transform = `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})`; d.style.opacity = 0.2 + 0.8 * p; [...d.children].forEach((e, j) => { const v = q.words[j], nx = q.words[j + 1]; e.className = t >= v.a - 0.03 && t < (nx ? nx.a - 0.03 : q.end) ? 'now' : t >= v.a ? 'cap-said' : ''; }); }); };
  return { el, groups };
}
