#!/usr/bin/env node
// Draw it twice: a frame may depend on time only. Draws one frame for every five seconds (16 at least) and the first frame of every scene, forwards, then backwards, and compares them.
// The first frames are there because of 24 December 2026: what a scene set "at 0" was not yet set in them, and nobody had looked.
//   node studio/tools/twice.mjs <episode folder> [--scenes file.js] [--timing file.json] [--n 120] [--keep folder]
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { serve } from '../engine/server.mjs'; import { openPage, episodeUrl, CHROME, args } from '../engine/render.mjs';
const { chromium } = createRequire(import.meta.url)(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
const o = args(process.argv.slice(2)), dir = o._[0]; if (!dir) { console.log('usage: node studio/tools/twice.mjs <episode folder> [--scenes file.js]'); process.exit(1); }
const { server, url } = await serve(), b = await chromium.launch({ args: [...CHROME, '--disable-partial-raster'] }), p = await openPage(b, episodeUrl(url, dir, o), 1920, 1080), info = await p.evaluate(() => ({ W: ep.W, H: ep.H, end: ep.duration, first: ep.scenes.map(s => s.start) })), k = +(o.n || Math.max(16, Math.round(info.end / 5))), seen = {};
await p.setViewportSize({ width: info.W, height: info.H });
const times = [...new Set([...Array.from({ length: k }, (_, i) => Math.round((i + 0.5) / k * info.end * 30)), ...info.first.map(t => Math.ceil(t * 30 - 1e-6))])].sort((a, b) => a - b).map(f => f / 30), n = times.length, tmp = fs.mkdtempSync('/tmp/twice-'); let bad = 0, soft = 0;
for (const list of [times, [...times].reverse()]) for (const t of list) {
  await p.evaluate(async t => { await __prepare(t, t); await __seek(t); }, t);
  const { data } = await p.cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }), h = createHash('md5').update(data).digest('hex');
  if (!seen[t]) { seen[t] = { h, data }; continue; } if (seen[t].h === h) continue;
  // how different? A pixel that moves by a shade or two is the browser's rounding. Anything more is a picture that remembers something
  const A = path.join(tmp, 'a.png'), B = path.join(tmp, 'b.png'); fs.writeFileSync(A, Buffer.from(seen[t].data, 'base64')); fs.writeFileSync(B, Buffer.from(data, 'base64'));
  const [peak, share] = execFileSync('convert', [A, B, '-compose', 'difference', '-composite', '-colorspace', 'Gray', '-format', '%[fx:maxima*255] ', '-write', 'info:', '-threshold', '3%', '-format', '%[fx:mean*100]', 'info:']).toString().trim().split(/\s+/).map(Number);
  if (peak > 8 && share > 0.002) { bad++; console.log(`  different at ${t.toFixed(2)} s: ${share.toFixed(3)}% of the picture, up to ${Math.round(peak)} of 255`); if (o.keep) { fs.copyFileSync(A, path.join(o.keep, `${t.toFixed(2)}-forward.png`)); fs.copyFileSync(B, path.join(o.keep, `${t.toFixed(2)}-back.png`)); } } else soft++;
}
console.log(bad ? `${bad} of ${n} frames remember something` : `${n} of ${n} frames are the same both ways${soft ? ` (${soft} with a rounding difference that nobody can see)` : ''}`); await b.close(); server.close(); process.exit(bad ? 1 : 0);
