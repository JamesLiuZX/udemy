// Static file server for the repo root. Also runnable: node engine/server.mjs [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
/** The mark by which a file is recognised as unchanged. */
export const mark = d => createHash('sha1').update(d).digest('hex');
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', wav: 'audio/wav', mp3: 'audio/mpeg', mp4: 'video/mp4', glb: 'model/gltf-binary', hdr: 'application/octet-stream', csv: 'text/csv', txt: 'text/plain' };
/** seen: every file that was handed out, with its mark. A file that changed in between is marked 'changed'. */
export function serve(port = 0) {
  const seen = new Map();
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      const p = path.normalize(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])));
      if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
      fs.readFile(p, (e, d) => {
        if (e) { r.writeHead(404); return r.end('not found: ' + p); }
        const now = mark(d), was = seen.get(p); seen.set(p, was && was !== now ? 'changed' : now);
        const h = { 'content-type': TYPES[path.extname(p).slice(1).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
        const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
        if (m) { const a = +m[1], b = m[2] ? +m[2] : d.length - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${d.length}` }); return r.end(d.subarray(a, b + 1)); }
        r.writeHead(200, h); r.end(d);
      });
    });
    s.listen(port, '127.0.0.1', () => ok({ server: s, seen, port: s.address().port, url: `http://127.0.0.1:${s.address().port}` }));
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(+process.argv[2] || 8400).then(x => console.log(`${x.url}/studio/engine/player.html?ep=episodes/<slug>`));
