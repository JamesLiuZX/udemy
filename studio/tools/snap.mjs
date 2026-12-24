#!/usr/bin/env node
// asciicast -> one picture of the screen per event, as text: the film can then ask "what was on the screen at second t?"
//   node studio/tools/snap.mjs session.cast session.json [--allow "words that look private but are not"]
// It refuses a session that shows something private: a key, a token, a home folder, an e-mail address.
import pkg from '@xterm/headless'; import ser from '@xterm/addon-serialize'; import fs from 'node:fs';
const { Terminal } = pkg, { SerializeAddon } = ser, [src, dst] = process.argv.slice(2), allow = process.argv.includes('--allow') ? process.argv[process.argv.indexOf('--allow') + 1] : null;
if (!src || !dst) { console.log('usage: node studio/tools/snap.mjs <in.cast> <out.json>'); process.exit(1); }
const [head, ...ev] = fs.readFileSync(src, 'utf8').trim().split('\n').map(q => JSON.parse(q));
const t = new Terminal({ cols: head.width, rows: head.height, allowProposedApi: true, convertEol: false, scrollback: 2000 }), s = new SerializeAddon(); t.loadAddon(s);
const out = [], found = new Set();
for (const [at, kind, data] of ev) {
  if (kind !== 'o') continue; await new Promise(r => t.write(data, r));
  for (let i = 0; i < head.height; i++) { const l = t.buffer.active.getLine(t.buffer.active.viewportY + i)?.translateToString(true) || ''; for (const m of l.match(/sk-[\w-]{6,}|token\S*\s*[=:]\s*\S+|\/(?:Users|home)\/\S+|\S+@\S+\.\S+/gi) || []) if (!allow || !m.includes(allow)) found.add(m); }
  out.push({ t: at, x: t.buffer.active.cursorX, y: t.buffer.active.cursorY, html: s.serializeAsHTML({ includeGlobalBackground: false, scrollback: 0 }) });
}
if (found.size) { console.log('NOT WRITTEN. This looks private:\n  ' + [...found].slice(0, 8).join('\n  ')); process.exit(2); }
fs.writeFileSync(dst, JSON.stringify(out)); console.log(out.length, 'screens ->', dst);
