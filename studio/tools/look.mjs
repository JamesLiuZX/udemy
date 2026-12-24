#!/usr/bin/env node
// Contact sheets with the spoken words under every picture. The way to judge a film without its sound: does the picture say what the voice says?
//   node studio/tools/look.mjs <episode or lecture folder> [--scene a,b] [--step 1.5] [--from 60 --to 90] [--at quiz:3.5,take:11] [--cols 4 --rows 5 --tile 480]
// Writes <folder>/build/look-01.jpg and so on. The words after ">>" are the ones that come in the next half second.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { serve } from '../engine/server.mjs'; import { launch, openPage, episodeUrl, args } from '../engine/render.mjs';

const o = args(process.argv.slice(2)), dir = o._[0];
if (!dir) { console.log('usage: node studio/tools/look.mjs <folder> [--scene a,b] [--step 1.5] [--from s --to s] [--at scene:s,scene:s] [--cols 4 --rows 5 --tile 480]'); process.exit(1); }
const build = path.join(dir, 'build'), T = JSON.parse(fs.readFileSync(path.join(build, 'timing.json'))), pick = o.scene ? String(o.scene).split(',') : null, step = +(o.step || 1.5), tile = +(o.tile || 480), cols = +(o.cols || 4), per = cols * +(o.rows || 5);

const times = [];
if (o.at) for (const q of String(o.at).split(',')) { const [id, t] = q.split(':'), s = T.scenes.find(x => x.id === id); if (!s) throw new Error(`no scene "${id}"`); times.push([s, +t]); }
else for (const s of T.scenes) if (!pick || pick.includes(s.id)) for (let t = Math.min(0.8, step / 2); t < s.end - s.start - 0.02; t += step) if ((!o.from || s.start + t >= +o.from) && (!o.to || s.start + t <= +o.to)) times.push([s, t]);

const { server, url } = await serve(), b = await launch(1), p = await openPage(b, episodeUrl(url, dir, {}), 1920, 1080), { W, H } = await p.evaluate(() => ({ W: ep.W, H: ep.H }));
await p.setViewportSize({ width: W, height: H });
const tmp = fs.mkdtempSync('/tmp/look-'), files = []; let before = null;
for (const [s, t] of times) {
  const at = s.start + t, png = path.join(tmp, `${String(files.length).padStart(4, '0')}.jpg`); await p.evaluate(async x => { await __prepare(x, x); await __seek(x); }, at);
  const { data } = await p.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, captureBeyondViewport: false, clip: { x: 0, y: 0, width: W, height: H, scale: Math.min(1, 2 * tile / W) } }); fs.writeFileSync(png, Buffer.from(data, 'base64'));
  const from = before?.[0] === s ? before[1] : -1, words = (s.words || []).filter(w => w.s > from && w.s <= t).map(w => w.w).join(' '), next = (s.words || []).filter(w => w.s > t && w.s <= t + 0.6).map(w => w.w).join(' ');
  files.push({ png, label: `${s.id} ${t.toFixed(2)}   (${Math.floor(at / 60)}:${(at % 60).toFixed(1).padStart(4, '0')})`, words: `${words || '(silence)'}${next ? '  >> ' + next : ''}` }); before = [s, t];
}
for (const e of await p.evaluate(() => [...new Set([...__errors, ...__sceneErrors()])])) console.log('ERROR', String(e).slice(0, 300));
await b.close(); server.close();

for (const f of fs.readdirSync(build)) if (/^look-\d+\.jpg$/.test(f)) fs.rmSync(path.join(build, f));
const line = (text, high, ink, paper, font, size, kind) => ['(', '-size', `${tile}x${high}`, '-background', paper, '-fill', ink, '-font', font, '-pointsize', String(size), `${kind}:${text.replace(/\\/g, '\\\\').replace(/%/g, '%%').replace(/^@/, '\\@')}`, '-extent', `${tile}x${high}`, ')'];
for (let i = 0; i < files.length; i += per) {
  const tiles = files.slice(i, i + per).map(f => { const g = f.png.replace('.jpg', '.png'); execFileSync('convert', [f.png, '-resize', `${tile}x`, ...line(f.label, 20, '#ffd766', '#222', 'DejaVu-Sans-Bold', 13, 'label'), '+swap', ...line(f.words, 36, '#111', '#fff', 'DejaVu-Sans', 12, 'caption'), '-append', '+set', 'label', g]); return g; });
  const out = path.join(build, `look-${String(i / per + 1).padStart(2, '0')}.jpg`); execFileSync('montage', [...tiles, '-tile', `${cols}x`, '-geometry', '+4+4', '-background', '#999', '-quality', '88', out]); console.log(out);
}
fs.rmSync(tmp, { recursive: true, force: true });
