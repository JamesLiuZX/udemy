// The tall picture for "Can your boss see your AI chats?" (4:5). One scene, one picture. Final size: 2000 x 2500 (stills.mjs --width 2000).
// It is a key board on the wall of a tidy office: six hooks, five keys, and one place where only the outline of a key is painted.
// Colours mean the same in every picture of this article: blue is the company, brass is a key, red is your chat.
// Every word comes from notes.md, part (a), or from article.md.
import { text } from 'kit';
import { papers, camera, desk, art } from 'kit/looks/ledger.js';
import { sheet } from 'kit/looks/ledger-art.js';

const BLUE = '#1c5c8c', PALE = '#f1f5ef', BRASS = '#d2982f', BRASS_LOW = '#a06f18', BRASS_HIGH = '#f3d68c', EDGE = '#4a3208';

/** An old key that hangs by its bow, 96 x 164. ghost: only its outline is there, with a question mark in the bow. */
const key = ghost => art('key' + ghost, 96, 164, g => {
  g.translate(42, 6);
  const parts = q => {
    q.beginPath(); q.arc(0, 34, 33, 0, 7); q.fill(); q.fillRect(-15, 65, 30, 10); q.fillRect(-10, 80, 20, 7); q.fillRect(-6.5, 64, 13, 78); q.beginPath(); q.arc(0, 141, 6.5, 0, 7); q.fill();
    q.beginPath(); [[5, 101], [39, 101], [39, 113], [28, 113], [28, 121], [39, 121], [39, 135], [5, 135]].forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); q.closePath(); q.fill();
  };
  // the silhouette, grown by a few units: once as the dark edge of the brass, once as the painted outline
  const grown = (w, c) => { for (let a = 0; a < 6.28; a += 0.2) { g.save(); g.translate(Math.cos(a) * w, Math.sin(a) * w); g.fillStyle = c; parts(g); g.restore(); } };
  if (ghost) { grown(4.6, PALE); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; parts(g); g.globalCompositeOperation = 'source-over'; return; }
  grown(3, EDGE); g.fillStyle = BRASS; parts(g);
  g.save(); g.beginPath(); g.rect(-60, 60, 120, 100); g.clip(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = BRASS_LOW; g.fillRect(2, 60, 4.5, 90); g.fillRect(6, 131, 34, 5); g.fillRect(6, 109, 34, 4); g.fillRect(-15, 72, 30, 3); g.fillStyle = BRASS_HIGH; g.fillRect(-5, 66, 3, 74); g.fillRect(9, 102.5, 29, 2.6); g.restore();
  g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = BRASS_LOW; g.beginPath(); g.arc(0, 34, 29.5, -0.5, 1.9); g.stroke(); g.strokeStyle = BRASS_HIGH; g.beginPath(); g.arc(0, 34, 29.5, 2.7, 4.6); g.stroke();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 34, 15.5, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.lineWidth = 3; g.strokeStyle = EDGE; g.beginPath(); g.arc(0, 34, 16.5, 0, 7); g.stroke();
}, 3);

/** A steel peg, seen from the front. */
const peg = () => art('peg', 28, 28, g => { g.fillStyle = '#23282b'; g.beginPath(); g.arc(14, 14, 11, 0, 7); g.fill(); g.fillStyle = '#c3cbcd'; g.beginPath(); g.arc(14, 14, 8.4, 0, 7); g.fill(); g.fillStyle = '#f6f9f9'; g.beginPath(); g.arc(11.4, 11.2, 3.4, 0, 7); g.fill(); }, 3);

const ROWS = [
  ['ChatGPT Enterprise, Edu', 'Whoever an owner gives access to', 'Through a compliance tool'],
  ['ChatGPT Business', 'Nobody by default. An owner, perhaps', 'By export. The maker’s pages disagree', true],
  ['Claude Enterprise', 'The Primary Owner, or a privacy role', 'By export, or a compliance tool'],
  ['Claude Team', 'The Primary Owner', 'By export'],
  ['Microsoft Copilot, work account', 'Compliance staff with the right role', 'By searching a hidden mailbox folder'],
  ['Gemini, work account', 'Administrators and legal staff', 'By search, if the company has Vault'],
];

const scenes = {
  // Six work plans. Whole keys on five hooks, the outline of a key on the second place.
  async 'fig-table'(s) {
    await papers(s); camera(s); const d = desk(s, { rules: 0, lamp: 0.55 }), X0 = 56, X1 = 1024, Y0 = 204, H = 1056, row = H / 6, bw = 168, cx = X0 + bw / 2;
    text(s, 'Five of six work plans have a key', { x: X0 - 1, y: 38, cls: 't-h1', style: 'font-size:82px;line-height:1;word-spacing:.065em;white-space:nowrap' });
    // seen alone, the picture has to say what the key opens
    text(s, 'Who can open your chats, by the makers’ own pages', { x: X0, y: 131, cls: 't-h3', style: 'font-size:48px;font-weight:500;font-stretch:82%;line-height:1.04;letter-spacing:0;white-space:nowrap', color: 'ink-2' });
    d.add(sheet('register', X1 - X0, H, { stock: 'white', k: 2, curl: 0.5, seed: 3 }, (g, w) => { g.fillStyle = '#8db1a8'; for (let i = 1; i < 6; i++) g.fillRect(bw, i * row - 1.5, w - bw, 3); }), { x: (X0 + X1) / 2, y: Y0 + H / 2, thick: 3 });
    d.add(sheet('board', bw, H + 20, { stock: BLUE, k: 2, curl: 0, seed: 5 }), { x: cx, y: Y0 + H / 2, z: 1, thick: 5, h: 4 });
    ROWS.forEach(([plan, who, how, ghost], i) => {
      const y = Y0 + i * row, line = (t, dy, px, w, color) => text(s, t, { x: X0 + bw + 32, y: y + dy, cls: 't-h3', style: `font-size:${px}px;font-weight:${w};font-stretch:${w > 700 ? 75 : 84}%;line-height:1.04;letter-spacing:0;white-space:nowrap`, color });
      // the key hangs from the peg, so it turns about the peg; the outline is painted straight on the board
      if (ghost) { d.add(key(true), { x: cx, y: y + 9, px: 42 / 96, py: 0, z: 3, flat: true }); text(s, '?', { x: cx - 30, y: y + 18, w: 60, cls: 't-h3', style: 'font-size:58px;font-weight:800;line-height:62px;text-align:center', color: PALE }); }
      else { d.add(key(false), { x: cx, y: y + 9 + 35.5, px: 42 / 96, py: 35.5 / 164, r: [1.6, 0, -1.4, 1.1, -0.9, 1.8][i], z: 3, h: 9 }); d.add(peg(), { x: cx, y: y + 9 + 35.5, z: 4 }); }
      line(plan, 10, 56, 800); line(who, 70, 48, 600); line(how, 119, 48, 500, 'ink-2');
    });
    text(s, 'What the makers say their tools allow. Read on 23 December 2026.', { x: X0, y: 1283, cls: 't-h3', style: 'font-size:44px;font-weight:500;font-stretch:66%;line-height:1.05;letter-spacing:0;word-spacing:.04em;white-space:nowrap', color: 'ink-2' });
    fits(s);
  },
};

/** Words that leave the frame, are too small for a phone or run into each other are a problem of the scene, so the tool prints them. */
function fits(s, { min = 44, edge = 36 } = {}) {
  s.after(() => { const T = [...s.world.children].filter(e => e.textContent && getComputedStyle(e).position === 'absolute').map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), o = s.root.getBoundingClientRect(); return { t: e.textContent, x0: b.left - o.left, y0: b.top - o.top, x1: b.right - o.left, y1: b.bottom - o.top, px: parseFloat(getComputedStyle(e).fontSize) }; });
    for (const q of T) { if (q.px < min) s.fail(`${s.id}: ${q.px}px is too small: ${q.t}`); if (q.x0 < edge || q.x1 > s.W - edge || q.y0 < 16 || q.y1 > s.H - 14) s.fail(`${s.id}: out of the frame ${[q.x0, q.y0, q.x1, q.y1].map(Math.round)}: ${q.t}`); }
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j], c = 0.16 * Math.min(a.px, b.px); if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 + c < b.y1 - c && b.y0 + c < a.y1 - c) s.fail(`${s.id}: "${a.t}" runs into "${b.t}"`); } });
}

export default { theme: 'ledger', scenes };
