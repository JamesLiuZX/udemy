#!/usr/bin/env node
// Everything a viewer hears, reads and could count, scene by scene, as plain text. For whoever checks the facts of a finished piece:
// a wrong digit is easy to miss in a moving picture and hard to miss on a page. (Film six drew 318 orange cards for 309. Nobody saw it; counting did.)
//   node studio/tools/transcript.mjs <episode or lecture folders...> [--step 1.5] [--out folder]
// Writes <folder>/build/transcript.md, or <out>/<name>.md. "drawn" lists groups of at least eight equal shapes with their colours: "60 = 44 #1d62c9 + 16 #dfe3ea".
import fs from 'node:fs'; import path from 'node:path';
import { serve, ROOT } from '../engine/server.mjs'; import { launch, openPage, episodeUrl, args } from '../engine/render.mjs';

const o = args(process.argv.slice(2)), step = +(o.step || 1.5);
if (!o._.length) { console.log('usage: node studio/tools/transcript.mjs <folders...> [--step 1.5] [--out folder]'); process.exit(1); }

const PROBE = `(() => {
  const st = document.getElementById('stage'), S = st.getBoundingClientRect(), text = new Set(), groups = {}, seen = new Map();
  const show = e => { if (e === st || !e) return 1; if (seen.has(e)) return seen.get(e); const c = getComputedStyle(e), v = c.visibility === 'hidden' || c.display === 'none' ? 0 : +c.opacity * show(e.parentElement); seen.set(e, v); return v; };
  const hex = s => { const m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) return s; const p = m[1].split(/[ ,\\/]+/).map(Number); return (p[3] ?? 1) < 0.1 ? null : '#' + p.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); };
  const inside = b => b.right > S.left && b.left < S.right && b.bottom > S.top && b.top < S.bottom;
  for (const root of st.querySelectorAll('.scene, #over')) { if (root.classList.contains('scene') && root.style.visibility === 'hidden') continue;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), blocks = new Map();
    for (let n; (n = tw.nextNode());) { if (!n.textContent.trim()) continue; const e = n.parentElement; if (!e || e.closest('style,script,.caret') || show(e) < 0.35) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || !inside(b)) continue; let q = e; while (q !== root && /^inline/.test(getComputedStyle(q).display) && !(q instanceof SVGElement)) q = q.parentElement; blocks.set(q, (blocks.get(q) || '') + n.textContent); }
    for (const t of blocks.values()) text.add(t.replace(/\\s+/g, ' ').trim());
    for (const e of root.querySelectorAll('div,span,i,b,rect,circle,path,image,img,use,g')) {
      if (e.childElementCount && !(e instanceof SVGElement)) continue; if (e.textContent.trim() && !/^\\d{1,3}$/.test(e.textContent.trim())) continue; const svg = e instanceof SVGElement && e.tagName !== 'svg'; if (e.tagName === 'g') continue;
      const b = e.getBoundingClientRect(); if (b.width < 3 || b.height < 3 || !inside(b) || show(e) < 0.35) continue; const c = getComputedStyle(e), paint = svg ? (hex(c.fill) || hex(c.stroke)) : e.tagName === 'IMG' ? (e.getAttribute('src') || '').split('/').pop() : hex(c.backgroundColor) || (c.backgroundImage !== 'none' ? 'picture' : null) || (parseFloat(c.borderTopWidth) > 0 ? 'outline' : null); if (!paint || paint === 'none') continue;
      const size = svg ? (e.getAttribute('r') || e.getAttribute('width') + 'x' + e.getAttribute('height')) + (e.tagName === 'path' ? (e.getAttribute('d') || '').length : '') : e.offsetWidth + 'x' + e.offsetHeight, k = e.tagName.toLowerCase() + ' ' + size; (groups[k] ||= {})[paint] = (groups[k][paint] || 0) + 1; } }
  return { text: [...text], groups: Object.entries(groups).map(([k, v]) => [k, Object.values(v).reduce((a, b) => a + b, 0), v]).filter(g => g[1] >= 8) }; })()`;

const { server, url } = await serve(), b = await launch(1);
for (const dir of o._) {
  const rel = path.relative(ROOT, path.resolve(dir)), p = await openPage(b, episodeUrl(url, rel, {}), 1920, 1080), info = await p.evaluate(() => ({ W: ep.W, H: ep.H, s: ep.scenes.map(s => ({ id: s.id, a: s.start, b: s.end })) })), T = JSON.parse(fs.readFileSync(path.join(dir, 'build/timing.json')));
  await p.setViewportSize({ width: info.W, height: info.H }); const out = [`# ${rel}`, ''], known = new Set();
  for (const s of info.s) {
    const said = T.scenes.find(x => x.id === s.id)?.words?.map(w => w.w).join(' ') || '(silence)', lines = new Map(), drawn = {};
    for (let t = s.a + 0.4; t < s.b - 0.03; t = t + step < s.b - 0.05 || t >= s.b - 0.06 ? t + step : s.b - 0.05) {
      await p.evaluate(async x => { await __prepare(x, x); await __seek(x); }, t); const R = await p.evaluate(PROBE), at = (t - s.a).toFixed(0);
      for (const x of R.text) if (!lines.has(x)) lines.set(x, at);
      for (const [k, n, v] of R.groups) { const line = `${n} = ${Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, m]) => `${m} ${c}`).join(' + ')}`, L = drawn[k] ||= []; if (L.at(-1)?.[1] !== line) L.push([at, line]); }
    }
    out.push(`## ${s.id} (${s.a.toFixed(1)} to ${s.b.toFixed(1)} s)`, `heard: ${said}`, 'read:'); for (const [x, at] of lines) { out.push(`- [${at}s] ${known.has(x) && x.length > 50 ? '(again) ' + x.slice(0, 36) + ' ...' : x.length > 420 ? x.slice(0, 420) + ' ...' : x}`); known.add(x); }
    const G = Object.entries(drawn).map(([k, L]) => `- ${k}: ${(L.length > 5 ? [L[0], ...L.slice(-4)] : L).map(([at, l]) => `[${at}s] ${l}`).join('; ')}`); if (G.length) out.push('drawn:', ...G.slice(0, 14)); out.push('');
  }
  await p.close(); const f = o.out ? path.join(o.out, path.basename(rel) + '.md') : path.join(dir, 'build/transcript.md'); if (o.out) fs.mkdirSync(o.out, { recursive: true }); fs.writeFileSync(f, out.join('\n')); console.log(f, `${(out.join('\n').length / 1000).toFixed(1)} KB`);
}
await b.close(); server.close();
