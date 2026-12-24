#!/usr/bin/env node
// Screenshots that a person took by hand (01.png, 02.png ...) become a recording that recording() plays, with our own pointer and camera.
// This is the way to show Claude, ChatGPT, Excel or a broker's page: their owners do not want a script to click in them, so a person does.
//
//   node studio/tools/hand.mjs <folder with shots.json and the PNG files> <out folder>
//
// How to take them: a separate Chrome profile, English, light mode, no bookmarks. F12, then Ctrl+Shift+M (Mac: Cmd+Shift+M), size 1120 x 580,
// "Add device pixel ratio" 3, device type Desktop. Do the step, wait until nothing moves, then "Capture screenshot" in the same menu.
// A click needs two pictures: before (pointer on the button) and after. Positions are in the app's own pixels, not in picture pixels.
//
//   { "title": "Claude, Pro plan, Singapore", "url": "claude.ai", "taken": "2026-12-23", "w": 1120, "h": 580, "hide": [[8, 540, 180, 36]],
//     "steps": [ { "name": "start", "shot": "01" },
//                { "name": "connectors", "click": [741, 429], "rect": [690, 411, 103, 36], "before": "01", "after": "02" },
//                { "name": "question", "type": "What did I decide?", "rect": [200, 400, 700, 60], "frames": ["03", "04", "05"] },
//                { "name": "result", "shot": "06", "rect": [293, 96, 420, 60] } ] }
//
// "hide" paints flat boxes over names, addresses and chat titles. Never a blur: a blur can sometimes be undone, and it draws the eye.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync as run } from 'node:child_process';
const [dir, out] = process.argv.slice(2); if (!dir || !out) { console.log('usage: node studio/tools/hand.mjs <folder with shots.json> <out folder>'); process.exit(1); }
const d = JSON.parse(fs.readFileSync(path.join(dir, 'shots.json'), 'utf8')), done = new Map(); fs.mkdirSync(out, { recursive: true });
const size = f => run('identify', ['-format', '%w %h', f]).toString().trim().split(' ').map(Number);
const file = id => {
  if (done.has(id)) return done.get(id); const src = path.join(dir, id + '.png'), [w, h] = size(src), k = w / d.w;
  if (Math.abs(h / k - d.h) > 1) throw Error(`${id}.png is ${w} x ${h}: not a ${d.w} x ${d.h} window. Take it again.`); if (k < 2) console.log(`${id}.png is only ${k}x. It will be soft when we zoom in.`);
  const boxes = (d.hide || []).flatMap(([x, y, bw, bh, c = '#e9eaec']) => ['-fill', c, '-draw', `rectangle ${x * k},${y * k} ${(x + bw) * k},${(y + bh) * k}`]), name = id + '.webp';
  run('convert', [src, ...boxes, '-strip', '-quality', '90', path.join(out, name)]); done.set(id, name); d.scale = k; return name;
};
let at = [d.w / 2, d.h * 0.6];
const steps = d.steps.map(q => {
  const rect = q.rect && { x: q.rect[0], y: q.rect[1], w: q.rect[2], h: q.rect[3] }, s = { name: q.name, ...(q.url ? { url: q.url } : {}) };
  if (q.click) { at = q.click; return { ...s, kind: 'click', x: at[0], y: at[1], rect, before: file(q.before), frames: [file(q.after)] }; }
  if (q.type) return { ...s, kind: 'type', text: q.type, x: at[0], y: at[1], rect, frames: q.frames.map(file) };
  if (q.key) return { ...s, kind: 'key', key: q.key, x: at[0], y: at[1], rect, frames: [file(q.after)] };
  return { ...s, kind: rect ? 'mark' : 'snap', x: at[0], y: at[1], rect, frames: [file(q.shot)] };
});
fs.writeFileSync(path.join(out, 'states.json'), JSON.stringify({ url: d.url || '', title: d.title, taken: d.taken, by: 'hand', w: d.w, h: d.h, scale: d.scale, steps }, null, 1));
console.log(out, steps.length, 'steps,', done.size, 'pictures at', d.scale + 'x');
