#!/usr/bin/env node
// Render an episode to video, stills or a contact sheet.
//
//   node studio/engine/render.mjs episodes/<slug>                      full render to build/<slug>.mp4
//   node studio/engine/render.mjs episodes/<slug> --from 12 --to 30    a range (seconds), or --scene hook
//   node studio/engine/render.mjs episodes/<slug> --sheet [--step 3]   one contact sheet jpg: the cheap way to look
//   node studio/engine/render.mjs episodes/<slug> --frames 4.2,18      full-size stills
//   options: --fps 60  --scale 2 (4K)  --format 9:16  --theme name  --scenes file.js  --timing file.json
//            --out file  --workers 4  --crf 17  --audio build/mix.wav | none  --draft (15 fps, fast encode)
//            --blur 16 (moments per frame in fast moves; --blur 0 turns motion blur off)   --every (photograph every frame, even when nothing moved)
//            --fresh (forget the finished pieces of a render that was cut off; without it they are used again when nothing they were made from has changed)
//            --resume (use them again in any case)
//            --redo a,b (only these scenes are made again; the rest is cut out of the finished film, frame for frame, without a new encoding)
//            --nocanvas (average photographs in ffmpeg instead of moments in a canvas: slower, for an old browser)
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { createRequire } from 'node:module';
import { serve, mark, ROOT } from './server.mjs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'))); }

export function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) { const k = argv[i].slice(2), n = argv[i + 1]; if (n === undefined || n.startsWith('--')) o[k] = true; else { o[k] = n; i++; } } else o._.push(argv[i]);
  }
  return o;
}

export const CHROME = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--font-render-hinting=none', '--disable-lcd-text',
  '--force-color-profile=srgb', '--hide-scrollbars', '--disable-frame-rate-limit', '--disable-gpu-vsync', '--disable-background-timer-throttling', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc'];     // gc: see __seek in player.html

/** Start Chromium at a picture density. The density has to be a launch flag: pictures are taken through our own connection, which does not know the page's setting. */
export const launch = async (scale = 1) => { const b = await chromium.launch({ args: scale === 1 ? CHROME : [...CHROME, `--force-device-scale-factor=${scale}`] }); handOn(); return b; };

/** A browser opens a session of its own, so it loses the right of way that a queue has given to its shell ("echo -9 > /proc/self/autogroup"). Hand it on to everything we have started. Linux only; elsewhere nothing happens. */
function handOn() {
  try {
    const nice = +(fs.readFileSync('/proc/self/autogroup', 'utf8').match(/nice (-?\d+)/)?.[1] ?? 0), kids = {}; if (!nice) return;
    for (const p of fs.readdirSync('/proc').filter(x => /^\d+$/.test(x))) try { const s = fs.readFileSync(`/proc/${p}/stat`, 'utf8'); (kids[s.slice(s.lastIndexOf(')') + 2).split(' ')[1]] ??= []).push(p); } catch { /* it has just ended */ }
    for (const todo = [process.pid]; todo.length;) { const p = todo.pop(); todo.push(...kids[p] ?? []); try { fs.writeFileSync(`/proc/${p}/autogroup`, String(nice)); } catch { /* the same */ } }
  } catch { /* no such file on this system */ }
}

export async function openPage(browser, url, W, H, scale = 1) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  const noise = [];
  page.on('console', m => { if (m.type() === 'error' && !/GL Driver|favicon/.test(m.text())) noise.push(m.text()); });
  page.on('pageerror', e => noise.push(String(e.message)));
  await page.goto(url);
  await page.waitForFunction('window.__ready', null, { timeout: 120000 });
  const state = await page.evaluate(() => ({ ready: window.__ready, errors: window.__errors }));
  if (state.ready === 'failed') throw new Error('episode failed to load:\n' + [...state.errors, ...noise].join('\n'));
  page.noise = noise; page.cdp = await page.context().newCDPSession(page);
  return page;
}

/** Put the stage inside a canvas (HTML in canvas, Chrome 157 and later) and add __blur(times): one finished picture, the average of many moments.
 *  That is a real camera shutter for the price of one photograph. Returns false in an older browser; the renderer then averages photographs in ffmpeg. */
const intoCanvas = (page, density) => page.evaluate(k => {
  const stage = document.getElementById('stage'), cv = document.createElement('canvas'); cv.setAttribute('content', 'drawable');
  const cx = cv.getContext('2d'); if (!cx.drawElementImage || !cv.requestPaint) return false;
  cv.width = Math.round(ep.W * k); cv.height = Math.round(ep.H * k); cv.style.cssText = `display:block;width:${ep.W}px;height:${ep.H}px`; stage.replaceWith(cv); stage.setAttribute('drawable', ''); cv.append(stage);
  const painted = () => new Promise(ok => { cv.addEventListener('paint', ok, { once: true }); cv.requestPaint(); });
  window.__blur = async times => {
    let moved = false;
    for (let i = 0; i < times.length; i++) {
      moved = await window.__seek(times[i]) || moved; if (!moved && times.length === 1) return false;
      for (const c of stage.querySelectorAll('canvas:not([content])')) c.setAttribute('content', 'drawable');     // a canvas on the page stays empty without it
      await painted(); cx.globalAlpha = 1 / (i + 1); cx.drawElementImage(stage, 0, 0);                              // running average
    }
    cx.globalAlpha = 1; return moved;
  };
  return true;
}, density);

export function episodeUrl(base, dir, o) {
  const q = new URLSearchParams({ ep: dir });
  for (const k of ['format', 'theme', 'scenes', 'timing', 'still']) if (o[k] && o[k] !== true) q.set(k, o[k]);
  return `${base}/studio/engine/player.html?${q}`;
}

async function main() {
  const o = args(process.argv.slice(2));
  const dir = path.relative(ROOT, path.resolve(o._[0] || '')).split(path.sep).join('/');
  const abs = path.join(ROOT, dir), build = path.join(abs, 'build'); fs.mkdirSync(build, { recursive: true });
  const slug = path.basename(dir);
  const timing = JSON.parse(fs.readFileSync(path.join(abs, o.timing && o.timing !== true ? o.timing : 'build/timing.json')));
  const { server, seen, url: base } = await serve();
  const url = episodeUrl(base, dir, o);
  // A browser with its encoder needs about a gigabyte. When other work has taken the memory, fewer of them start: a killed browser costs more than a missing one.
  const free = () => { try { return +/MemAvailable:\s+(\d+)/.exec(fs.readFileSync('/proc/meminfo', 'utf8'))[1] / 1048576; } catch { return 16; } };
  const scale = +(o.scale || 1), workers = +(o.workers || Math.max(1, Math.min(4, os.cpus().length, Math.floor(free() - 0.8))));
  const probe = await launch(scale);
  const pg = await openPage(probe, url, 1920, 1080, scale);
  const info = await pg.evaluate(() => ({ W: ep.W, H: ep.H, duration: ep.duration, fps: ep.fps, scenes: ep.scenes.map(s => ({ id: s.id, start: s.start, end: s.end, tr: s.trans.dur })) }));
  const soft = info.scenes.filter(x => x.tr > 0).map(x => [x.start - x.tr / 2, x.start + x.tr / 2]);      // moving transitions; everywhere else a blurred frame stays inside its own scene
  const { W, H } = info, fps = +(o.fps || (o.draft ? 15 : info.fps));
  let t0 = +(o.from || 0), t1 = +(o.to || info.duration);
  if (o.scene) { const pick = String(o.scene).split(','), s = info.scenes.filter(x => pick.includes(x.id)); if (!s.length) throw new Error('no such scene: ' + o.scene); t0 = s[0].start; t1 = s.at(-1).end; }

  let reused = 0;
  const shot = async (page, t, opt) => {                                       // a frame in which nothing moved is the last frame again
    const key = JSON.stringify(opt), changed = await page.evaluate(x => __seek(x), t);
    if (!changed && page.last?.key === key && !o.every) { reused++; return page.last.buf; }
    const buf = Buffer.from((await page.cdp.send('Page.captureScreenshot', { captureBeyondViewport: false, ...opt })).data, 'base64');
    page.last = { key, buf }; return buf;
  };

  // ---- stills and contact sheet
  if (o.frames || o.sheet) {
    await pg.setViewportSize({ width: W, height: H });
    const out = [];
    if (o.frames) {
      for (const t of String(o.frames).split(',').map(Number)) { await pg.evaluate(x => __prepare(x, x), t); const f = path.join(build, `${o.out && o.out !== true ? o.out : 'still'}-${t.toFixed(2)}.png`); fs.writeFileSync(f, await shot(pg, t, { format: 'png' })); out.push(f); }
    } else {
      const step = +(o.step || Math.max(1.5, (t1 - t0) / 48)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')), files = [];
      const times = []; for (let t = t0 + Math.min(0.8, step / 2); t < t1; t += step) times.push(t);
      for (const t of times) {
        await pg.evaluate(x => __prepare(x, x), t);
        const s = info.scenes.find(x => t >= x.start && t < x.end) || info.scenes.at(-1);
        const f = path.join(tmp, `${String(files.length).padStart(4, '0')}.jpg`);
        fs.writeFileSync(f, await shot(pg, t, { format: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: W, height: H, scale: (+(o.tile || 480)) / W / scale } }));
        files.push('-label', `${s.id}  ${t.toFixed(1)}s`, f);
      }
      const cols = +(o.cols || (W > H ? 5 : 8)), file = path.join(build, `${o.out && o.out !== true ? o.out : 'sheet'}.jpg`);
      execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', '+6+6', '-background', '#d9d9d9', '-font', 'DejaVu-Sans', '-pointsize', '15', '-quality', '86', file]);
      fs.rmSync(tmp, { recursive: true }); out.push(file);
    }
    const errs = await pg.evaluate(() => [...new Set([...__errors, ...__sceneErrors()])]);
    if (errs.length) console.log('PROBLEMS\n  ' + errs.join('\n  '));
    console.log(out.join('\n')); await probe.close(); server.close(); return;
  }

  // ---- sound events for the mixer
  const N = o.draft || o.events ? 0 : +(o.blur ?? 16), ev = await pg.evaluate(m => __events(m), N > 1);
  fs.writeFileSync(path.join(build, 'events.json'), JSON.stringify({ sfx: ev.sfx, music: ev.music }, null, 1));
  if (ev.errors.length) { console.log('PROBLEMS\n  ' + ev.errors.join('\n  ')); if (!o.force) { console.log('fix these or pass --force'); await probe.close(); server.close(); process.exit(2); } }
  await probe.close();
  if (o.events) { console.log(`${ev.sfx.length} sound effects, ${ev.music.length} music cues -> build/events.json`); server.close(); return; }

  // ---- video: chunks on scene edges, taken from a queue by N browsers
  const f0 = Math.round(t0 * fps), f1 = Math.round(t1 * fps), cuts = [f0], max = Math.max(60, Math.min(+(o.chunk || 150), Math.ceil((f1 - f0) / workers)));
  for (const s of info.scenes) { const e = Math.round(s.end * fps); if (e > cuts.at(-1) && e < f1) { while (e - cuts.at(-1) > max * 1.4) cuts.push(cuts.at(-1) + max); cuts.push(e); } }
  while (f1 - cuts.at(-1) > max * 1.4) cuts.push(cuts.at(-1) + max); cuts.push(f1);
  // Stretches with motion blur become chunks of their own: N moments per frame, spread over half the frame time (a 180 degree shutter).
  // A canvas on the page averages them and is photographed once. Moments inside a live 3D scene cost a whole 3D frame each, so there N is 6 at most.
  const fast = []; if (N > 1) for (const [a, b] of ev.blur.map(([a, b]) => [Math.max(f0, Math.floor(a * fps)), Math.min(f1, Math.ceil(b * fps))]).filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0])) { const l = fast.at(-1); if (l && a <= l[1] + 3) l[1] = Math.max(l[1], b); else fast.push([a, b]); }
  const edges = [...new Set([...cuts, ...fast.flat()])].sort((p, q) => p - q);
  const heavy = f => { const s = info.scenes.find(x => f / fps < x.end); return !!s && ev.live3d.includes(s.id); };
  const jobs = edges.slice(0, -1).map((a, i) => ({ i, a, b: edges[i + 1], n: fast.some(([p, q]) => a >= p && a < q) ? (heavy(a) ? Math.min(N, 6) : N) : 1 })).filter(j => j.b > j.a);
  const clampTo = (t, f) => { const s = info.scenes.find(x => f / fps >= x.start && f / fps < x.end); if (!s || soft.some(([a, b]) => f / fps >= a - 0.02 && f / fps <= b + 0.02)) return Math.max(0, t); return Math.min(s.end - 1e-4, Math.max(s.start, t)); };
  const tag = o.out && o.out !== true ? path.basename(o.out, '.mp4') : slug + (o.draft ? '-draft' : '');
  const tmp = path.join(build, `chunks-${tag}`), made = path.join(tmp, 'made.json');
  // A render that was cut off goes on where it stopped: a finished piece counts when it has all its frames and every file that it was made from is still the same.
  const deal = JSON.stringify([W, H, fps, scale, N, o.crf || 0, o.draft || 0, o.preset || 0, o.nocanvas || 0, jobs]), from = () => { try { return JSON.parse(fs.readFileSync(made)); } catch { return null; } }, old = from();
  const same = !o.fresh && (o.resume || !!old && old.deal === deal && Object.entries(old.files).every(([p, m]) => { try { return mark(fs.readFileSync(p)) === m; } catch { return false; } }));
  const piece = job => path.join(tmp, `${String(job.i).padStart(4, '0')}.mp4`), frames = f => { try { return +execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().replace(/,$/, ''); } catch { return 0; } };
  const packets = f => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', f], { maxBuffer: 1 << 28 }).toString().split('\n').filter(l => /^-?\d/.test(l)).map(l => ({ t: parseFloat(l), key: l.includes('K') }));
  /** How many frames are missing, too many, or not at their time. */
  const wrong = (list, n) => { const c = list.map(p => p.t).sort((p, q) => p - q); return Math.abs(c.length - n) + c.filter((t, i) => Math.abs(t - c[0] - i / fps) > 0.002).length; };
  const redo = typeof o.redo === 'string' && o.redo.split(',').filter(x => x !== 'none'), film = path.join(build, tag + '.mp4');
  if (redo) for (const id of redo) if (!info.scenes.some(s => s.id === id)) throw new Error('--redo: there is no scene ' + id);
  if (redo ? !fs.existsSync(tmp) : !same) fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  // Pieces that stay are taken out of the finished film packet by packet, neighbours in one go as long as the old clock is right. Every piece began with a key frame when it was made, so
  // the place of a key frame in the file is its place in the film, whatever the clock in the file says. A piece that doesn't begin on one key frame and
  // end before another (its edges move when a cue moves), or in which a frame isn't at its time, is simply drawn again. --redo none draws nothing and only joins the film once more.
  const kept = new Map(), there = j => fs.existsSync(piece(j)) && frames(piece(j)) === j.b - j.a;
  if (redo) {
    const was = packets(film), key = i => i === was.length || !!was[i]?.key, again = [], runs = [];
    for (const j of jobs) {
      if (redo.includes(info.scenes.find(s => (j.a + 0.5) / fps < s.end)?.id)) { if (!o.resume) fs.rmSync(piece(j), { force: true }); continue; } if (there(j)) continue;
      if (!(j.a - f0 < was.length && key(j.a - f0) && key(j.b - f0))) { again.push(j); continue; }
      const r = runs.at(-1); if (r?.b === j.a && Math.abs(was[j.a - f0].t - was[r.a - f0].t - (j.a - r.a) / fps) < 0.002) { r.b = j.b; r.of.push(j.i); } else runs.push({ a: j.a, b: j.b, of: [j.i], file: path.join(tmp, `old-${j.i}.mp4`) });
    }
    for (let r; (r = runs.shift());) {
      const out = `(${r.a - f0 - 0.5}-n)*(${r.b - f0 - 0.5}-n)`;                                 // above 0 outside of the run: that packet is dropped. By number, not by time: a seek misses when two pieces overlap
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', film, '-map', '0:v', '-c:v', 'copy', '-bsf:v', `noise=drop=abs(${out})+${out}`, '-video_track_timescale', '90000', '-output_ts_offset', (-was[r.a - f0].t).toFixed(6), r.file], { stdio: 'inherit' });
      if (wrong(packets(r.file), r.b - r.a)) {                                                   // a frame is missing, or not at its time: halve the run until the bad piece is alone, and draw that one again
        const of = jobs.filter(j => r.of.includes(j.i)), k = of.length >> 1; if (!k) { again.push(of[0]); continue; }
        runs.unshift(...[of.slice(0, k), of.slice(k)].map(l => ({ a: l[0].a, b: l.at(-1).b, of: l.map(j => j.i), file: path.join(tmp, `old-${l[0].i}.mp4`) }))); continue;
      }
      for (const i of r.of) kept.set(i, r);
    }
    if (again.length) console.log(`  ${again.length} pieces (${again.reduce((n, j) => n + j.b - j.a, 0)} frames, the first at ${(again[0].a / fps).toFixed(1)} s) cannot be cut out of the old film and are drawn again`);
  }
  const next = jobs.filter(j => !kept.has(j.i) && !((same || redo) && there(j)));
  const total = next.reduce((a, j) => a + j.b - j.a, 0), began = Date.now(), problems = new Set(); let done = 0, alive = Math.min(workers, next.length);
  if (next.length < jobs.length) console.log(`  ${jobs.length - next.length} of ${jobs.length} pieces were finished before: ${total} frames to go`);
  const nap = ms => new Promise(ok => setTimeout(ok, ms)), dead = /crash|closed|disconnect|timeout|timed out|ffmpeg exit null|ECONNRESET|Failed to launch/i;
  await Promise.all(Array.from({ length: alive }, async () => {
    let browser, page, canvas; const fmt = { format: 'png', optimizeForSpeed: true };
    const open = async () => { browser = await launch(scale); page = await openPage(browser, url, W, H, scale); canvas = !o.nocanvas && await intoCanvas(page, scale); };
    const shut = () => Promise.race([Promise.resolve(browser?.close()).catch(() => {}), nap(5000)]);
    const picture = async times => {                                            // one finished frame through the canvas
      if (!await page.evaluate(x => __blur(x), times) && page.last?.key === 'cv' && !o.every) { reused++; return page.last.buf; }
      const buf = Buffer.from((await page.cdp.send('Page.captureScreenshot', { captureBeyondViewport: false, ...fmt })).data, 'base64'); page.last = { key: 'cv', buf }; return buf;
    };
    const make = async job => {
      const file = piece(job), many = canvas ? 1 : job.n; let mine = 0;
      await page.evaluate(([a, b]) => __prepare(a, b), [job.a / fps, job.b / fps]);
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps * many), '-i', '-', '-an',
        '-vf', (many > 1 ? `format=gbrp,tmix=frames=${many},select='eq(mod(n\\,${many})\\,${many - 1})',setpts=N/(${fps}*TB),` : '') + 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-r', String(fps),
        '-c:v', 'libx264', '-preset', o.draft ? 'veryfast' : (o.preset || 'medium'), '-crf', String(o.crf || (o.draft ? 24 : 17)), '-tune', 'animation', '-threads', '2',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-g', String(fps * 2), '-video_track_timescale', '90000', file], { stdio: ['pipe', 'inherit', 'inherit'] });
      const closed = new Promise((ok, no) => ff.on('close', c => c === 0 ? ok() : no(new Error('ffmpeg exit ' + c)))); closed.catch(() => {}); ff.stdin.on('error', () => {});
      try {
        for (let f = job.a; f < job.b; f++) {
          const times = job.n === 1 ? [f / fps] : Array.from({ length: job.n }, (_, k) => clampTo((f + ((k + 0.5) / job.n - 0.5) * 0.5) / fps, f));
          for (const one of canvas ? [times] : times.map(x => [x])) { const buf = canvas ? await picture(one) : await shot(page, one[0], fmt); if (!ff.stdin.write(buf)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), closed]); }
          mine++; if (++done % 300 === 0) console.log(`  ${done}/${total} frames  ${(done / ((Date.now() - began) / 1000)).toFixed(1)} fps`);
        }
        ff.stdin.end(); await closed;
        for (const e of await page.evaluate(() => [...new Set([...__errors, ...__sceneErrors()])])) problems.add(e);
      } catch (e) { done -= mine; ff.kill('SIGKILL'); throw e; }
      fs.writeFileSync(made, JSON.stringify({ deal, files: Object.fromEntries(seen) }));
    };
    await open(); let count = 0;
    for (let job; (job = next.shift());) {
      if (count && count % 12 === 0) { await shut(); await open(); } count++;                    // a fresh browser now and then: 3D scenes leave memory behind
      for (let go = 1; ; go++) {
        try { await make(job); break; } catch (e) {                                              // a browser that dies (no memory left, for example) is replaced, and only its piece is made again
          if (!dead.test(e.message)) throw e; await shut(); console.log(`  a browser was lost at piece ${job.i} (${e.message.split('\n')[0].slice(0, 80)}), attempt ${go}`);
          if (go >= 4) { if (alive > 1) { alive--; next.unshift(job); return; } throw e; } await nap(4000 * go); try { await open(); } catch (x) { if (!dead.test(x.message)) throw x; await nap(8000); await open(); }
        }
      }
    }
    await shut();
  }));
  server.close();
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, jobs.map(j => { const r = kept.get(j.i); return r && r.of[0] !== j.i ? '' : `file '${r ? r.file : piece(j)}'\nduration ${((r || j).b / fps - (r || j).a / fps).toFixed(6)}`; }).filter(Boolean).join('\n'));
  const out = o.out && o.out !== true ? path.resolve(o.out) : path.join(build, tag + '.mp4');
  const wav = ['mix.wav', 'narration.wav'].map(f => path.join(build, f)).find(f => fs.existsSync(f));
  const audio = o.audio === 'none' ? null : o.audio && o.audio !== true ? path.resolve(abs, o.audio) : wav;
  const cmd = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list];
  if (audio) cmd.push('-ss', String(t0), '-t', String((f1 - f0) / fps), '-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '384k', '-ar', '48000', '-ac', '2');
  const fresh = out.replace(/\.mp4$/, '') + '.new.mp4'; cmd.push('-c:v', 'copy', '-movflags', '+faststart', fresh);
  execFileSync('ffmpeg', cmd, { stdio: 'inherit' });
  // every frame in its place: a piece whose clock is off would push all later pictures away from their words
  const off = wrong(packets(fresh), f1 - f0); if (off) throw new Error(`${fresh}: ${off} frames are missing or not at their time. The pieces are kept in ${tmp}, and the film that was there before is untouched`);
  fs.renameSync(fresh, out);
  if (!o.keep) fs.rmSync(tmp, { recursive: true, force: true });
  if (problems.size) console.log('PROBLEMS\n  ' + [...problems].join('\n  '));
  console.log(`${out}  ${((f1 - f0) / fps).toFixed(1)}s at ${fps} fps, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB, rendered in ${((Date.now() - began) / 1000).toFixed(0)}s${reused ? `, ${reused} still frames reused` : ''}${fast.length ? `, motion blur on ${fast.reduce((a, [p, q]) => a + q - p, 0)} frames` : ''}`);
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url).pathname)) main().catch(e => { console.error(e.stack || e); process.exit(1); });
