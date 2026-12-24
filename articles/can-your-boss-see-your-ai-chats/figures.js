// The wide pictures for "Can your boss see your AI chats?" (16:9). Each scene is one picture. Final size: 2400 x 1350 (stills.mjs --scale 1.25).
// Everything lies on a tidy desk, seen from above. Colours mean the same in every picture of this article: red is your chat, blue is the company.
// Every word comes from notes.md, part (a), or from article.md.
import { text } from 'kit';
import { papers, camera, desk, art, groundTile } from 'kit/looks/ledger.js';
import { sheet, clip } from 'kit/looks/ledger-art.js';

const RED = '#cf3a1d', RED_LIGHT = '#dd5434', RED_DARK = '#8d2410', BLUE = '#1c5c8c', INK = '#17191b';

const title = (s, html, px = 124) => text(s, html, { x: 100, y: 40, cls: 't-h1', style: `font-size:${px}px;line-height:1;white-space:nowrap` });
const foot = (s, html, px = 36, y = 1008) => text(s, html, { x: 102, y, cls: 't-small', style: `font-size:${px}px;line-height:1.2;white-space:nowrap`, color: 'ink-2' });
const bold = (s, html, x, y, px, o = {}) => text(s, html, { x, y, cls: 't-h3', style: `font-size:${px}px;font-weight:${o.w8 ?? 750}${o.width ? `;font-stretch:${o.width}%` : ''};line-height:${o.lead ?? 1};white-space:nowrap${o.mid ? ';transform:translateX(-50%);text-align:center' : ''}`, ...o });
const paper = (g, name) => g.createPattern(groundTile(name), 'repeat');

const scenes = {
  // Two sheets, the same size and the same weight. Neither is marked right or wrong.
  async 'fig-two-pages'(s) {
    await papers(s); camera(s); const d = desk(s, { rules: 0, lamp: 0.55 }), W = 850, H = 690, Y = 634;
    title(s, 'One maker, one plan, two answers'); text(s, 'ChatGPT Business: can an admin see your chats?', { x: 102, y: 168, cls: 't-body', style: 'font-size:72px;line-height:1.1;white-space:nowrap', color: 'ink-2' });
    [[515, -0.7, '8 January 2026', 'Privacy page', ['“can view,', 'access, export,', 'and delete”']], [1405, 0.7, '22 December 2026', 'Help page', ['“do not', 'automatically', 'gain access”']]].forEach(([x, r, date, page, words], i) => {
      d.add(sheet('page' + i, W, H, { stock: 'white', k: 2, seed: 4 + i * 5, curl: 0.8, folds: [{ y: H / 3 + 4 }, { y: 2 * H / 3 + 2 }] }), { x, y: Y, r, thick: 3, h: 5 }); d.add(clip(3), { x: x + 380, y: Y - H / 2 + 54 + r * 6, r: r * 3, k: 0.84, z: 3, flat: true });
      const on = s.html(`<div style="position:absolute;left:${x - W / 2}px;top:${Y - H / 2}px;width:${W}px;height:${H}px;transform:rotate(${r}deg)"></div>`), IN = 72, put = (html, y, cls, style, color) => text(s, html, { parent: on, x: IN, y, cls, style: style + ';white-space:nowrap', color });
      put(date, 50, 't-hand', 'font-size:68px;line-height:1'); put(page, 124, 't-h3', 'font-size:76px;font-weight:800;line-height:1'); on.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${IN}px;top:220px;width:${W - 2 * IN}px;height:5px;background:${INK}"></div>`);
      put(`<span style="margin-left:-.43em">${words[0]}</span><br>${words.slice(1).join('<br>')}`, 254, 'quote',      // the opening mark hangs in the margin, so the words stand in line
        'font-size:112px;line-height:1.16;letter-spacing:-.01em');
    });
    foot(s, 'Two OpenAI pages. Both live on 23 December 2026.'); fits(s);
  },

  // One ruler of days, two strips of paper on it. One is cut off at day 10. The other runs to day 30 and ends in the shredder.
  async 'fig-delete'(s) {
    await papers(s); camera(s); const d = desk(s, { rules: 0, lamp: 0.55 }), X = day => 96 + (day - 1) * 47.5, yA = 288, hA = 112, yB = 536, hB = 130, yR = 734, hR = 118, R0 = 46, R1 = 1890, mid = yA + hA / 2;
    const name = (html, x, y, o = {}) => bold(s, html, x, y, 72, { ...o, width: 65 }), event = (html, x, y) => text(s, html, { x, y, cls: 't-body', style: 'font-size:72px;line-height:1.15;white-space:nowrap' });
    title(s, 'You deleted it. The copy ran on', 128);
    // three thin lines carry day 1, day 10 and day 30 from the ruler up to what ends there; words hang to the right of a line, never on it
    d.draw(g => { g.fillStyle = INK; for (const [day, y] of [[1, yA], [10, yA], [30, mid - 70]]) g.fillRect(X(day) - 2, y, 4, yR - y + 10); }, { z: 0, sign: () => 'lines' });
    d.add(sheet('ruler', R1 - R0, hR, { stock: 'white', k: 2, curl: 0.3, seed: 9 }, (g, w, h) => { g.fillStyle = INK; for (let day = 1; day <= 38; day++) { const x = X(day) - R0, big = [1, 10, 30].includes(day); g.fillRect(x - (big ? 3 : 1.5), 0, big ? 6 : 3, big ? h : 24); } }), { x: (R0 + R1) / 2, y: yR + hR / 2, z: 2, thick: 4, h: 4 });
    for (const day of [1, 10, 30]) bold(s, 'Day ' + day, X(day) + 22, yR + 31, 78, { w8: 800 });
    // your screen: solid from day 1 to day 10, then nothing
    d.add(sheet('screen', X(10) - X(1), hA, { stock: RED, k: 2, curl: 0, seed: 2 }), { x: (X(1) + X(10)) / 2, y: mid, z: 3, thick: 3, h: 4 });
    name('Your screen', X(1) - 2, yA - 80); event('You delete it', X(10) + 22, mid - 42);
    // the company's copy: solid from day 1 to day 30, then ribbons that end between day 32 and day 38
    const ends = [34.1, 36.3, 32.6, 37.4, 33.4, 38, 35.2, 32.2, 36.8, 33.9, 35.7], n = ends.length, up = 20, x30 = X(30) - X(1);
    d.add(art('copy', X(38) - X(1) + 6, hB + 2 * up + 34, g => {
      g.fillStyle = paper(g, BLUE); g.fillRect(0, up, x30, hB); const p = hB / n;
      ends.forEach((e, i) => {
        const L = X(e) - X(30), y = up + i * p + 1, h = p - 3.2, drop = 7 + 6 * (i % 4) + i * 1.5, f = t => drop * t * t + 5 * Math.sin(t * 5.2 + i * 1.9) * t, T = Array.from({ length: 25 }, (_, j) => j / 24);
        g.beginPath(); T.forEach((t, j) => (j ? g.lineTo(x30 + L * t, y + f(t)) : g.moveTo(x30 - 1, y))); [...T].reverse().forEach(t => g.lineTo(x30 + L * t - 4 * t, y + h + f(t))); g.closePath(); g.fill();
      });
    }, 2), { x: X(1), y: yB - up, px: 0, py: 0, z: 3, thick: 3, h: 4 });
    name('The company’s copy, still searchable', X(10) + 22, yB - 82); name('destroyed<br>within days', X(30) + 22, mid - 74, { lead: 1.04 });
    event('You send a prompt', X(1) + 22, yR + hR + 20);
    foot(s, 'Microsoft’s own example, for a company that keeps Copilot chats for 30 days.', 38); fits(s);
  },

  // A desk tray with three places. Blue is how far the company reaches: all of the top, stripes at the left, nothing at the right.
  async 'fig-grid'(s) {
    await papers(s); camera(s); const d = desk(s, { rules: 0, lamp: 0.55 }), X0 = 446, X1 = 1840, Y0 = 270, Y1 = 940, w = 20, xm = (X0 + X1) / 2, ym = (Y0 + Y1) / 2;
    title(s, 'Whose account? Then, whose computer?', 118);
    const cells = [[X0 + w, Y0 + w, X1 - w, ym - w / 2, 'all'], [X0 + w, ym + w / 2, xm - w / 2, Y1 - w, 'some'], [xm + w / 2, ym + w / 2, X1 - w, Y1 - w, 'none']];
    d.add(art('tray', X1 - X0, Y1 - Y0, (g, W, H) => {
      g.fillStyle = paper(g, 'manila'); g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, W, 3); g.fillRect(0, 0, 3, H); g.fillStyle = 'rgba(74,50,8,.4)'; g.fillRect(0, H - 3, W, 3); g.fillRect(W - 3, 0, 3, H); g.translate(-X0, -Y0);
      for (const [a, b, c, e, how] of cells) {
        g.save(); g.beginPath(); g.rect(a, b, c - a, e - b); g.clip(); g.fillStyle = paper(g, how === 'all' ? BLUE : 'white'); g.fillRect(a, b, c - a, e - b);
        if (how === 'some') { g.strokeStyle = paper(g, BLUE); g.lineWidth = 17; g.beginPath(); for (let x = a - (e - b); x < c + 40; x += 43) { g.moveTo(x, e + 10); g.lineTo(x + (e - b) + 20, b - 10); } g.stroke(); }
        g.fillStyle = 'rgba(27,43,35,.3)'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, b); g.lineTo(c, b + 15); g.lineTo(a + 11, b + 15); g.lineTo(a + 11, e); g.lineTo(a, e); g.closePath(); g.fill();      // the wall of the tray throws a shadow on its floor
        g.restore(); g.strokeStyle = 'rgba(74,50,8,.55)'; g.lineWidth = 2.5; g.strokeRect(a, b, c - a, e - b);
      }
    }, 2), { x: xm, y: ym, thick: 7, h: 8 });
    const mid = q => [(cells[q][0] + cells[q][2]) / 2, (cells[q][1] + cells[q][3]) / 2 + 4], note = (key, x0, x1, y, H, r, html, px, mx) => { d.add(sheet(key, x1 - x0, H, { stock: 'white', k: 2, curl: 0.4, seed: key.length }), { x: (x0 + x1) / 2, y, r, z: 2, thick: 2, h: 4 }); const e = bold(s, html, mx, y + (mx - (x0 + x1) / 2) * r * Math.PI / 180, px, { lead: 1 }); e.style.transform = `translate(-50%,-50%) rotate(${r}deg)`; e.style.textAlign = 'center'; };
    // the same envelope in all four places, whole, on the edge of the slip that answers it. The words stand in the middle of what is left of the slip.
    const [, ty] = mid(0), [, ly] = mid(1), [, ry] = mid(2), IN = 124, HALF = 102, lap = 30, end = 17, left = cells[1][0], right = cells[2][0], stop = cells[2][2] - cells[2][0] - end;
    for (const [x, y] of [[left + IN, ty], [X1 - w - IN, ty], [left + IN, ly], [right + IN, ry]]) d.add(envelope(), { x, y, r: -6, z: 3, thick: 2, h: 5 });
    note('slip-all', left + IN + lap, X1 - w - IN - lap, ty, 238, 0, 'Somebody at work<br>usually can', 100, xm);
    note('slip-some', left + IN + lap, left + stop, ly, 250, -0.6, 'Depends<br>on what was<br>switched on', 72, left + (IN + HALF + stop) / 2); note('slip-none', right + IN + lap, right + stop, ry, 250, 0.6, 'No way in<br>that we found', 72, right + (IN + HALF + stop) / 2);
    bold(s, 'Company’s computer', (X0 + xm) / 2, Y0 - 82, 72, { mid: true }); bold(s, 'Your own', (xm + X1) / 2, Y0 - 82, 72, { mid: true });
    bold(s, 'Company’s<br>account', 102, ty - 76, 72, { lead: 1.05 }); bold(s, 'Your<br>account', 102, ly - 76, 72, { lead: 1.05 });
    foot(s, 'The same angry email, typed in four places. We read the makers’ own pages on 23 December 2026.<br>“Your own” means your own device and your own connection.', 35, 966); fits(s);
  },
};

/** The email: a red envelope, seen from the back. */
const envelope = () => art('envelope', 190, 130, (g, W, H) => {
  g.fillStyle = paper(g, RED); g.fillRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = RED_DARK; g.lineWidth = 3.4; g.beginPath(); g.moveTo(3, H - 3); g.lineTo(W * 0.4, H * 0.47); g.moveTo(W - 3, H - 3); g.lineTo(W * 0.6, H * 0.47); g.stroke();
  const flap = new Path2D(`M2,2 L${W - 2},2 L${W / 2 + 11},${H * 0.6 - 5} Q${W / 2},${H * 0.6 + 5} ${W / 2 - 11},${H * 0.6 - 5} Z`); g.save(); g.translate(0, 5); g.fillStyle = 'rgba(70,14,4,.4)'; g.fill(flap); g.restore(); g.fillStyle = paper(g, RED_LIGHT); g.fill(flap); g.stroke(flap);
}, 3);

/** Words that leave the frame, are too small for a phone or run into each other are a problem of the scene, so the tool prints them. */
function fits(s, { min = 58, edge = 60 } = {}) {
  s.after(() => { const o = s.root.getBoundingClientRect(), T = [...s.world.querySelectorAll('[class^=t-],.quote')].filter(e => e.textContent).map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { t: e.textContent, x0: b.left - o.left, y0: b.top - o.top, x1: b.right - o.left, y1: b.bottom - o.top, px: parseFloat(getComputedStyle(e).fontSize), small: e.className === 't-small' }; });
    for (const q of T) { if (q.px < (q.small ? 34 : min)) s.fail(`${s.id}: ${q.px}px is too small: ${q.t}`); if (q.x0 < edge || q.x1 > s.W - edge || q.y0 < 20 || q.y1 > s.H - 20) s.fail(`${s.id}: out of the frame ${[q.x0, q.y0, q.x1, q.y1].map(Math.round)}: ${q.t}`); }
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j], c = 0.12 * Math.min(a.px, b.px); if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 + c < b.y1 - c && b.y0 + c < a.y1 - c) s.fail(`${s.id}: "${a.t}" runs into "${b.t}"`); } });
}

export default { theme: 'ledger', scenes };
