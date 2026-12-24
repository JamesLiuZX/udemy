#!/usr/bin/env node
// Pictures from scenes: thumbnails, article covers and figures, social cards. Each scene in the file is one picture, taken at its end.
//
//   node studio/tools/stills.mjs episodes/<slug> --scenes thumbs.js                    -> build/thumbs/<scene>.jpg (1280x720, under 2 MB)
//   node studio/tools/stills.mjs articles/<slug> --scenes figures.js --scale 1.5 --png -> build/figures/<scene>.png
//   PNGs are reduced to 256 colours where that can't be seen (--raw keeps them whole).
//   options: --format 5:2 | 16:9 | 9:16 | 4:5 | 1:1 | 3:2 | og   --only a,b   --width 1280 (final width)   --out dir   --sheet (all in one: sheet-<file>.jpg, thumbnails also at phone size)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { serve, ROOT } from '../engine/server.mjs'; import { args, openPage, episodeUrl, launch } from '../engine/render.mjs';

const o = args(process.argv.slice(2)), dir = path.relative(ROOT, path.resolve(o._[0])).split(path.sep).join('/'), file = o.scenes || 'thumbs.js', name = path.basename(file, '.js');
const { server, url } = await serve(); let b = await launch(1);
let pg = await openPage(b, episodeUrl(url, dir, { ...o, scenes: file, still: '1' }), 1920, 1080, 1);
const info = await pg.evaluate(() => ({ W: ep.W, H: ep.H, s: ep.scenes.map(s => ({ id: s.id, end: s.end })) })), thumbs = name.startsWith('thumb'), width = +(o.width || (thumbs ? 1280 : info.W * +(o.scale || 1))), k = Math.max(1, Math.ceil(width / info.W));
if (k > 1) { await b.close(); b = await launch(k); pg = await openPage(b, episodeUrl(url, dir, { ...o, scenes: file, still: '1' }), info.W, info.H, k); } else await pg.setViewportSize({ width: info.W, height: info.H });
const out = path.resolve(o.out && o.out !== true ? o.out : path.join(ROOT, dir, 'build', name)); fs.mkdirSync(out, { recursive: true }); const pick = o.only ? String(o.only).split(',') : null, made = [];
for (const s of info.s) { if (pick && !pick.includes(s.id)) continue; const t = s.end - 0.04; await pg.evaluate(async x => { await __prepare(x, x); await __seek(x); }, t); const tmp = path.join(out, `.${s.id}.png`), f = path.join(out, `${s.id}.${o.png ? 'png' : 'jpg'}`);
  fs.writeFileSync(tmp, Buffer.from((await pg.cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data, 'base64')); execFileSync('convert', [tmp, '-resize', `${width}x`, ...(o.png ? ['-define', 'png:compression-level=9'] : ['-sampling-factor', '4:4:4', '-quality', '90']), f]); fs.unlinkSync(tmp); if (o.png && !o.raw) try { execFileSync('pngquant', ['--force', '--skip-if-larger', '--strip', '--quality', '88-100', '--output', f, f]); } catch { /* not installed, or it would look worse: keep the full file */ } made.push(f); }
const errs = await pg.evaluate(() => [...new Set([...__errors, ...__sceneErrors()])]); if (errs.length) console.log('PROBLEMS\n  ' + errs.join('\n  '));
if (o.sheet) { const sh = path.join(out, `sheet-${name}.jpg`), phone = path.join(out, '.phone.jpg'); execFileSync('montage', [...made.flatMap(f => ['-label', path.basename(f), f]), '-tile', o.cols ? `${o.cols}x` : '3x', '-geometry', '620x+8+8', '-background', '#e4e4e4', '-font', 'DejaVu-Sans', '-pointsize', '16', sh]); if (thumbs) { execFileSync('montage', [...made, '-tile', '6x', '-geometry', '196x+8+8', '-background', '#ffffff', phone]); execFileSync('convert', [sh, phone, '-background', '#ffffff', '-gravity', 'west', '-append', sh]); fs.unlinkSync(phone); } made.push(sh); }
console.log(made.map(f => `${path.relative(ROOT, f)}  ${(fs.statSync(f).size / 1024).toFixed(0)} KB`).join('\n')); await b.close(); server.close();
