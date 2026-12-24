#!/usr/bin/env node
// Record real software as a set of states instead of a video. A script drives the real page; every action is
// photographed at 3x before and after, with the pointer position and the rectangle it touched. The scene
// component recording() then plays the states back in time with the narration, with its own pointer and camera.
// So a real app is always sharp, never waits for a loading spinner, and re-times itself when the voice changes.
//
//   node studio/tools/record.mjs episodes/<slug>/recordings/n8n.mjs --out episodes/<slug>/assets/rec/n8n
//
//   export default { url: 'http://localhost:5678', css: '.ad{display:none}',          // 1120 x 580 at 3x unless you say viewport: [w, h], scale
//     patience: 120000, async stage(page) { ... },                     // close tours, fold panels, load data: runs before the first picture
//     async run(r, page) {
//       await r.snap('start');                                   // a picture of what is there now
//       await r.click('text=Create workflow', 'new');            // hover, press, wait until it settles, picture
//       await r.type('input[name=title]', 'Invoice chaser', 'title');   // one picture every couple of characters
//       await r.key('Enter', 'saved');  await r.wait('text=Success', 'ran');
//       await r.scroll(700, 'bottom');  await r.mark('.total', 'total');          // remember a rectangle for a zoom
//     } }
//
// Only record software and pages you are allowed to show. Use made-up data and never a signed-in personal account.
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { args } from '../engine/render.mjs';
const require = createRequire(import.meta.url), { chromium } = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
const o = args(process.argv.slice(2)), def = (await import(pathToFileURL(path.resolve(o._[0])))).default, out = path.resolve(o.out || o._[0].replace(/\.mjs$/, '')); fs.mkdirSync(out, { recursive: true });
const [W, H] = def.viewport || [1120, 580], scale = +(o.scale || def.scale || 3), b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale, locale: 'en-GB', ...(def.context || {}) }), page = await ctx.newPage(), steps = [], seen = new Map(); let n = 0, at = [W / 2, H * 0.6];
const settle = async (max = 4000) => { let last = ''; for (let t = 0; t < max; t += 180) { await page.waitForTimeout(180); const h = crypto.createHash('md5').update(await page.screenshot({ type: 'jpeg', quality: 40, animations: 'disabled', caret: 'hide' })).digest('hex'); if (h === last) return; last = h; } };
const shoot = async () => { const buf = await page.screenshot({ animations: 'disabled', caret: 'initial' }), h = crypto.createHash('md5').update(buf).digest('hex'); if (seen.has(h)) return seen.get(h); const f = String(n++).padStart(3, '0') + '.webp', tmp = path.join(out, '.t.png'); fs.writeFileSync(tmp, buf); execFileSync('convert', [tmp, '-quality', '90', path.join(out, f)]); fs.unlinkSync(tmp); seen.set(h, f); return f; };
const rectOf = async sel => { const l = typeof sel === 'string' ? page.locator(sel).first() : sel; await l.scrollIntoViewIfNeeded().catch(() => {}); const q = await l.boundingBox(); if (!q) throw new Error('not on the page: ' + sel); return { x: q.x, y: q.y, w: q.width, h: q.height }; };
const add = s => { s.url = page.url(); steps.push(s); console.log(`  ${String(steps.length).padStart(2)} ${s.kind.padEnd(6)} ${s.name || ''}  ${s.frames.length} picture${s.frames.length > 1 ? 's' : ''}`); return s; };
const r = {
  page, settle,
  async snap(name) { await settle(); return add({ name, kind: 'snap', x: at[0], y: at[1], frames: [await shoot()] }); },
  async click(sel, name, { dx = 0.5, dy = 0.5, hover = true, max = 6000 } = {}) { const q = await rectOf(sel); at = [q.x + q.w * dx, q.y + q.h * dy]; await page.mouse.move(...at); await page.waitForTimeout(150); const before = hover ? await shoot() : null; await page.mouse.down(); await page.waitForTimeout(40); await page.mouse.up(); await settle(max); return add({ name, kind: 'click', x: at[0], y: at[1], rect: q, before, frames: [await shoot()] }); },
  async hover(sel, name) { const q = await rectOf(sel); at = [q.x + q.w / 2, q.y + q.h / 2]; await page.mouse.move(...at); await settle(1200); return add({ name, kind: 'hover', x: at[0], y: at[1], rect: q, frames: [await shoot()] }); },
  async type(sel, text, name, { every = 2, clear = false } = {}) { const q = await rectOf(sel); at = [q.x + Math.min(q.w * 0.5, 160), q.y + Math.min(q.h / 2, 40)]; await page.mouse.click(...at); if (clear) { await page.keyboard.press('Control+A'); await page.keyboard.press('Delete'); } const frames = [await shoot()]; for (let i = 0; i < text.length; i += every) { await page.keyboard.type(text.slice(i, i + every)); await page.waitForTimeout(25); frames.push(await shoot()); } return add({ name, kind: 'type', x: at[0], y: at[1], rect: q, text, frames }); },
  async key(k, name, { max = 6000 } = {}) { await page.keyboard.press(k); await settle(max); return add({ name, kind: 'key', key: k, x: at[0], y: at[1], frames: [await shoot()] }); },
  async wait(sel, name, { timeout = 60000 } = {}) { await page.locator(sel).first().waitFor({ timeout }); await settle(); return add({ name, kind: 'wait', x: at[0], y: at[1], rect: await rectOf(sel).catch(() => null), frames: [await shoot()] }); },
  async scroll(dy, name, { frames: k = 14, over } = {}) { if (over) { const q = await rectOf(over); at = [q.x + q.w / 2, q.y + q.h / 2]; await page.mouse.move(...at); } const f = []; let done = 0; for (let i = 1; i <= k; i++) { const p = i / k, e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; await page.mouse.wheel(0, dy * e - done); done = dy * e; await page.waitForTimeout(90); f.push(await shoot()); } return add({ name, kind: 'scroll', x: at[0], y: at[1], frames: f }); },
  async drag(from, to, name, { frames: k = 14 } = {}) { const a = await rectOf(from), z = Array.isArray(to) ? { x: to[0], y: to[1], w: 0, h: 0 } : await rectOf(to), p0 = [a.x + a.w / 2, a.y + a.h / 2], p1 = [z.x + z.w / 2, z.y + z.h / 2], f = [], pathp = []; await page.mouse.move(...p0); await page.mouse.down(); for (let i = 1; i <= k; i++) { const e = i / k, q = [p0[0] + (p1[0] - p0[0]) * e, p0[1] + (p1[1] - p0[1]) * e]; await page.mouse.move(...q); await page.waitForTimeout(30); f.push(await shoot()); pathp.push(q); } await page.mouse.up(); await settle(); f.push(await shoot()); at = p1; return add({ name, kind: 'drag', x: p1[0], y: p1[1], from: p0, path: pathp, rect: a, frames: f }); },
  /** Remember where something is, for a zoom or a highlight, without touching it. */
  async mark(sel, name) { const q = await rectOf(sel); return add({ name, kind: 'mark', x: at[0], y: at[1], rect: q, frames: [await shoot()] }); },
};
if (def.url) { await page.goto(def.url, { waitUntil: 'domcontentloaded', timeout: 60000 }); if (def.css) await page.addStyleTag({ content: def.css }); await settle(8000); }
if (def.patience) page.setDefaultTimeout(def.patience);
if (def.stage) { await def.stage(page); await settle(8000); }
try { await def.run(r, page); } catch (e) { console.log('STOPPED: ' + e.message.split('\n')[0]); await page.screenshot({ path: path.join(out, 'stopped.png') }); process.exitCode = 1; }
fs.writeFileSync(path.join(out, 'states.json'), JSON.stringify({ url: def.url, title: def.title || await page.title(), taken: new Date().toISOString().slice(0, 10), w: W, h: H, scale, steps }, null, 1)); await b.close(); console.log(`${out}  ${steps.length} steps, ${n} pictures`);
