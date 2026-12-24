#!/usr/bin/env node
// What a lifted lecture shows and when, without drawing it: node studio/tools/liftplan.mjs build/lift/<course>/lectures/<name> [scene]
// One block per slide: its points, the pictures put between them, and every stretch in which nothing new comes for more than 9 seconds, with the words spoken there.
// Use it to decide where a picture of your own belongs (courses/<course>/pictures/<id>.yaml), see "An old lecture as a moving page" in docs/20-studio-v2.md.
import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { serve, ROOT } from '../engine/server.mjs'; import { openPage, episodeUrl, CHROME } from '../engine/render.mjs';
const { chromium } = createRequire(import.meta.url)(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
const dir = path.relative(ROOT, path.resolve(process.argv[2] || '.')).split(path.sep).join('/'), only = process.argv[3], { server, url } = await serve(), b = await chromium.launch({ args: CHROME });
try {
  const pg = await openPage(b, episodeUrl(url, dir, {}), 1920, 1080), all = await pg.evaluate(async only => { const out = []; for (const s of ep.scenes) { if (only && s.id !== only) continue; await ep.seek(s.start + 0.5); out.push({ ...s.plan, id: s.id, dur: s.dur, words: s.words.map(w => [w.w, w.s]) }); } return out; }, only);
  let worst = 0; for (const p of all) {
    console.log(`\n${p.id}  ${p.layout || ''}  ${p.dur.toFixed(1)} s   points ${(p.points || []).map(t => t.toFixed(1)).join(' ')}`); for (const x of p.pictures || []) console.log('   ' + x);
    const T = [0, ...(p.points || []), ...(p.pictures || []).flatMap(x => x.match(/^([\d.]+)-([\d.]+)/).slice(1).map(Number)), p.dur].sort((a, b) => a - b);
    T.forEach((t, i) => { const d = i ? t - T[i - 1] : 0; worst = Math.max(worst, d); if (d > 9) console.log(`   ${d.toFixed(0)} s still from ${T[i - 1].toFixed(1)}: ${p.words.filter(w => w[1] >= T[i - 1] && w[1] < t).map(w => w[0]).join(' ')}`); });
  }
  console.log(`\nlongest still stretch: ${worst.toFixed(1)} s`);
} finally { await b.close(); server.close(); }
