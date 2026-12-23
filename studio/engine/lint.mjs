#!/usr/bin/env node
// Checks an episode the way a tired viewer would, without anyone having to look at frames.
//
//   node studio/engine/lint.mjs episodes/<slug> [--step 0.5] [--scene id] [--format 9:16] [--json]
//
// ERROR  scene code failed, a spoken phrase or a target is missing, a sound is missing, an image is missing
// ERROR  text cut off by the frame or by its own box, text on top of other text, text under 22 px on screen
// WARN   text under 27 px, low contrast, nothing changes for more than 4 s, a frame that is nearly empty,
//        dashes in on-screen text, a scene that starts with an empty frame, unreadably short text
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { serve, ROOT } from './server.mjs'; import { args, openPage, episodeUrl, CHROME } from './render.mjs';
const require = createRequire(import.meta.url), { chromium } = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));

// Runs in the page: every visible piece of text with its on-screen box, size, opacity and the element it belongs to.
const PROBE = `(() => {
  const st = document.getElementById('stage'), S = st.getBoundingClientRect(), out = [], k = S.width / ep.W;
  const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const rgba = s => { const m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) return [0,0,0,1]; const p = m[1].split(/[ ,\\/]+/).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  for (const root of st.querySelectorAll('.scene, #over')) { if (root.classList.contains('scene') && root.style.visibility === 'hidden') continue;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const seen = new Map();
    for (let n; (n = tw.nextNode());) { const tx = n.textContent.trim(); if (!tx) continue; const e = n.parentElement; if (!e || e.closest('style,script,[data-lint=off],.caret')) continue;
      let o = 1, clip = null, block = null; for (let q = e; q && q !== st; q = q.parentElement) { const c = getComputedStyle(q); o *= +c.opacity; if (c.visibility === 'hidden' || c.display === 'none') { o = 0; break; } if (!block && c.display !== 'inline' && c.display !== 'inline-block' && !(q instanceof SVGElement)) block = q; if (/(hidden|clip)/.test(c.overflow + c.overflowX + c.overflowY) && q !== root) { const b = q.getBoundingClientRect(); clip = clip ? { l: Math.max(clip.l, b.left), t: Math.max(clip.t, b.top), r: Math.min(clip.r, b.right), b: Math.min(clip.b, b.bottom) } : { l: b.left, t: b.top, r: b.right, b: b.bottom }; if (q.closest('.win,.phone,.evidence,.docpage')) clip.ui = true; } if (c.clipPath !== 'none' && /inset\\((?!(-|0))/.test(c.clipPath)) o *= 0.5; }
      if (o < 0.35) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; let V = { l: b.left, t: b.top, r: b.right, b: b.bottom }; if (clip) { V = { l: Math.max(V.l, clip.l), t: Math.max(V.t, clip.t), r: Math.min(V.r, clip.r), b: Math.min(V.b, clip.b) }; if (V.r - V.l < 3 || V.b - V.t < b.height * 0.45) continue; } const cs = getComputedStyle(e), m = e instanceof SVGElement ? e.getScreenCTM().a : (() => { let z = 1; for (let q = e; q && q !== st.parentElement; q = q.parentElement) { const t = getComputedStyle(q).transform; if (t !== 'none') { const d = new DOMMatrix(t); z *= Math.hypot(d.a, d.b); } const sc = getComputedStyle(q).scale; if (sc !== 'none') z *= parseFloat(sc); } return z; })();
      let bg = null; for (let q = e; q; q = q.parentElement) { const v = rgba(getComputedStyle(q).backgroundColor); if (v[3] > .9) { bg = v; break; } if (getComputedStyle(q).backgroundImage !== 'none') break; }
      const fg = rgba(e instanceof SVGElement ? cs.fill : cs.color); let ct = null; if (bg) { const a = lum(fg) + .05, z = lum(bg) + .05; ct = a > z ? a / z : z / a; }
      const key = block || e, id = seen.get(key) ?? (seen.set(key, seen.size), seen.size - 1);
      out.push({ t: tx.slice(0, 90), x: (V.l - S.left) / k, y: (V.t - S.top) / k, w: (V.r - V.l) / k, h: (V.b - V.t) / k, fx: (b.left - S.left) / k, fw: b.width / k, px: parseFloat(cs.fontSize) * m / k, o, ct, g: (root.dataset.scene || 'over') + ':' + id, svg: e instanceof SVGElement, ui: !!e.closest('.win,.phone,.toast,.evidence,.docpage,.grid,.ui'), clip: clip && { l: (clip.l - S.left) / k, t: (clip.t - S.top) / k, r: (clip.r - S.left) / k, b: (clip.b - S.top) / k, ui: clip.ui }, hud: !!e.closest('.hud'), cls: (e.className.baseVal ?? e.className) + '' }); } }
  return out; })()`;

async function main() {
  const o = args(process.argv.slice(2)), dir = path.relative(ROOT, path.resolve(o._[0])).split(path.sep).join('/'), { server, url } = await serve(), b = await chromium.launch({ args: CHROME }), issues = new Map();
  const add = (lvl, sc, t, msg) => { const k = lvl + '|' + sc + '|' + msg; const v = issues.get(k); if (v) { v.n++; v.last = t; } else issues.set(k, { lvl, sc, t, last: t, msg, n: 1 }); };
  const pg = await openPage(b, episodeUrl(url, dir, o), 1920, 1080), info = await pg.evaluate(() => ({ W: ep.W, H: ep.H, D: ep.duration, s: ep.scenes.map(s => ({ id: s.id, a: s.start, b: s.end })) })); await pg.setViewportSize({ width: info.W, height: info.H });
  const ev = await pg.evaluate(() => __events()); for (const e of ev.errors) add('ERROR', '', 0, e);
  const sfxDir = path.join(ROOT, 'studio/audio/sfx'), idx = fs.existsSync(path.join(sfxDir, 'index.json')) ? JSON.parse(fs.readFileSync(path.join(sfxDir, 'index.json'))) : null; if (idx) for (const n of new Set(ev.sfx.map(e => e.name))) if (!idx[n]) add('ERROR', '', 0, `sound "${n}" does not exist`); if (fs.existsSync(path.join(ROOT, 'studio/audio/music'))) for (const m of new Set(ev.music.filter(e => e.op === 'play').map(e => e.bed))) if (!fs.existsSync(path.join(ROOT, 'studio/audio/music', m))) add('ERROR', '', 0, `music bed "${m}" does not exist`);
  const pick = o.scene ? String(o.scene).split(',') : null, step = +(o.step || 0.5); let prev = null, still = 0, stillFrom = 0; const shown = {};
  for (const s of info.s) { if (pick && !pick.includes(s.id)) continue; let blank = 0; still = 0; prev = null; const life = new Map();
    for (let t = s.a + 0.25; t < s.b - 0.05; t += step) {
      await pg.evaluate(async x => { await __prepare(x, x); await __seek(x); }, t); const T = await pg.evaluate(PROBE), at = +(t - s.a).toFixed(2);
      for (const x of T) {
        if (x.t.length > 1 && x.px < 22) add('ERROR', s.id, at, `text ${x.px.toFixed(0)}px on screen is unreadable on a phone: "${x.t}"`); else if (x.t.length > 2 && !x.ui && x.px < 26.5 && !/^(src|sim)/.test(x.cls)) add('WARN', s.id, at, `small text ${x.px.toFixed(0)}px: "${x.t}"`);
        const inside = x.x > -4 && x.y > -4 && x.x + x.w < info.W + 4 && x.y + x.h < info.H + 4, off = x.x > info.W || x.y > info.H || x.x + x.w < 0 || x.y + x.h < 0; if (!inside && !off && !x.ui && x.o > 0.9) add('EDGE', s.id, at, `text cut by the frame edge: "${x.t}"`);
        if (x.clip && !x.clip.ui && x.o > .9 && (x.fx + x.fw > x.clip.r + 6 || x.fx < x.clip.l - 6)) add('EDGE', s.id, at, `text cut by its box: "${x.t}"`);
        if (x.ct !== null && x.ct < 2.6 && x.o > .9 && x.px < 60 && !/^\d{0,2}$/.test(x.t) && !(x.ui && /^\d+:\d+$/.test(x.t))) add('WARN', s.id, at, `low contrast ${x.ct.toFixed(1)}: "${x.t}"`); if (/[\u2013\u2014]/.test(x.t)) add('WARN', s.id, at, `dash in on-screen text: "${x.t}"`); const l = life.get(x.t) || { a: t, b: t, px: x.px }; l.b = t; life.set(x.t, l);
      }
      const V = T.filter(x => x.o > .85 && x.w > 4 && !x.hud); for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const p = V[i], q = V[j]; if (p.g === q.g || p.g.split(':')[0] !== q.g.split(':')[0] || (p.ui && q.ui) || (p.cls.includes('packet') || q.cls.includes('packet'))) continue; const w = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), h = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y); if (w > 8 && h > Math.min(p.h, q.h) * 0.34) add('OVER', s.id, at, `text over text: "${p.t.slice(0, 34)}" and "${q.t.slice(0, 34)}"`); }
      const shot = Buffer.from((await pg.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 60, captureBeyondViewport: false, clip: { x: 0, y: 0, width: info.W, height: info.H, scale: 160 / info.W } })).data, 'base64'), raw = execFileSync('convert', ['jpg:-', '-colorspace', 'gray', '-depth', '8', 'gray:-'], { input: shot }); const mean = raw.reduce((a, v) => a + v, 0) / raw.length, sd = Math.sqrt(raw.reduce((a, v) => a + (v - mean) ** 2, 0) / raw.length); if (sd < 3.2) blank += step; else blank = 0; if (blank > 0.9) add('WARN', s.id, at, 'frame is almost empty');
      if (prev) { let d = 0; for (let i = 0; i < raw.length; i++) d += Math.abs(raw[i] - prev[i]) > 9 ? 1 : 0; if (d / raw.length < 0.0012) { if (!still) stillFrom = at - step; still += step; if (still > 4) add('WARN', s.id, +stillFrom.toFixed(1), `nothing changes for more than 4 s (from ${stillFrom.toFixed(1)} s)`); } else still = 0; } prev = raw;
    }
    shown[s.id] = [...life.keys()].filter(x => x.length > 1);
    for (const [tx, l] of life) { const words = tx.split(/\s+/).length; if (words > 5 && l.b - l.a + step < words * 0.16 && l.b < s.b - 0.3) add('WARN', s.id, +(l.a - s.a).toFixed(1), `${words} words on screen for only ${(l.b - l.a + step).toFixed(1)} s: "${tx}"`); }
  }
  for (const e of await pg.evaluate(() => [...new Set([...__errors, ...__sceneErrors()])])) add('ERROR', '', 0, e); for (const n of pg.noise) if (!n.startsWith('[studio]')) add('ERROR', '', 0, 'console: ' + n.slice(0, 200));
  if (!pick && !o.scenes) { const f = path.join(ROOT, dir, 'build/screen.json'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(shown, null, 1)); }      // read by tools/qc.py: spelling, dashes, narration on screen
  await b.close(); server.close(); const list = [...issues.values()].filter(v => (v.lvl === 'EDGE' ? v.n * step >= 1.4 : v.lvl === 'OVER' ? v.n * step >= 0.9 : true)).map(v => ({ ...v, lvl: v.lvl === 'EDGE' || v.lvl === 'OVER' ? 'ERROR' : v.lvl })); const order = { ERROR: 0, WARN: 1 }; list.sort((p, q) => order[p.lvl] - order[q.lvl]);
  if (o.json) console.log(JSON.stringify(list, null, 1)); else { for (const v of list) console.log(`${v.lvl.padEnd(5)} ${v.sc ? `${v.sc} @${v.t}s` : ''}  ${v.msg}${v.n > 1 && v.sc ? `  (x${v.n})` : ''}`); const e = list.filter(v => v.lvl === 'ERROR').length; console.log(`${dir}: ${e} errors, ${list.length - e} warnings, ${ev.sfx.length} sounds, ${ev.music.length} music cues`); } process.exit(list.some(v => v.lvl === 'ERROR') ? 1 : 0);
}
main().catch(e => { console.error(e.stack || e); process.exit(1); });
