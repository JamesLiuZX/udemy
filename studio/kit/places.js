// Evidence and places: a desk with a paper trail, headline stacks, maps that push in, dates that flip, queues that grow, exact words.
import * as d3 from 'd3';
import * as topo from 'topojson';
import { svg, place, col, rgb, clamp, lerp, noise, box, phrase, ease, fmt } from './core.js';
import { stroke, arrow } from './marks.js';
import { speak } from './type.js';

// Styles live in kit-places.css. Loaded once, before any scene measures anything; themes load later and can restyle it.
if (typeof document !== 'undefined' && !document.getElementById('kit-places')) await new Promise(ok => {
  const l = document.createElement('link'); l.id = 'kit-places'; l.rel = 'stylesheet'; l.href = new URL('./kit-places.css', import.meta.url).href; l.onload = l.onerror = ok;
  document.head.appendChild(l);
});

const div = (cls, html = '', parent) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
/** The largest type size at which the text still fits a box of w by h. */
const fitType = (el, w, h, max, min = 24) => {
  let a = min, b = max; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; el.style.fontSize = m + 'px'; if (el.scrollHeight <= h + 1 && el.scrollWidth <= w + 1) a = m; else b = m; }
  el.style.fontSize = Math.floor(a) + 'px'; return Math.floor(a);
};
const hit = (s, at) => (typeof at === 'number' ? at : s.on(at));      // stamps, verdicts and arrivals land exactly on the word

// ------------------------------------------------------------------------------------------------ desk

const KIND = { letter: [600, 800], contract: [640, 850], statement: [640, 800], receipt: [400, 0], ledger: [940, 640], card: [620, 390], note: [330, 330], envelope: [660, 430], photo: [460, 550], page: [600, 800] };
const FORMAL = ['letter', 'contract', 'statement', 'receipt', 'ledger', 'envelope', 'photo', 'page'];      // these could pass for the real thing, so they say what they are

/** Lines of grey writing: word-shaped blocks, so a page reads as written without pretending to be legible. */
function greek(w, lines, u, seed = 1, last = 0.58) {
  const pitch = u * 4.5, th = u * 1.25; let d = '';
  for (let i = 0; i < lines; i++) {
    const end = i === lines - 1 ? w * last : w * (1 - noise(i, seed) * 0.07); let x = 0;
    for (let k = 0; x < end - u; k++) {
      const e = Math.min(end, x + u * (2.4 + noise(i * 31 + k, seed + 2) * 10)); if (e - x > u) d += `M${x.toFixed(1)},${(i * pitch + th / 2).toFixed(1)}H${e.toFixed(1)}`; x = e + u * 1.7;
    }
  }
  return `<svg class="pp-greek" width="${w}" height="${(lines - 1) * pitch + th}"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${th}"/></svg>`;
}
const zigzag = (w, h, tooth = 13) => {
  const n = Math.round(w / tooth), p = []; for (let i = 0; i <= n; i++) p.push(`${(i / n * w).toFixed(1)}px ${i % 2 ? 0 : tooth * 0.62}px`);
  for (let i = n; i >= 0; i--) p.push(`${(i / n * w).toFixed(1)}px ${i % 2 ? h : h - tooth * 0.62}px`); return `polygon(${p.join(',')})`;
};
const barcode = (w, h, seed) => {
  let d = '', x = 0, i = 0;
  while (x < w) {
    const b = [2, 3, 5, 7][Math.floor(noise(i, seed) * 4)] * w / 230, g = [2, 3, 5][Math.floor(noise(i, seed + 3) * 3)] * w / 230; d += `M${x.toFixed(1)},0h${b.toFixed(1)}v${h}h${(-b).toFixed(1)}z`;
    x += b + g; i++;
  }
  return `<svg class="pp-bars" width="${w}" height="${h}"><path d="${d}" fill="currentColor"/></svg>`;
};
/** The edge of a postage stamp: w by h with half-round holes along each side. */
const perforated = (w, h, across, down) => {
  let d = 'M0,0'; const side = (X, Y, n, len) => { const k = len / n / 4; for (let i = 0; i < n; i++) d += `l${X * k},${Y * k}a${k},${k} 0 0 0 ${X * k * 2},${Y * k * 2}l${X * k},${Y * k}`; };
  side(1, 0, across, w); side(0, 1, down, h); side(-1, 0, across, w); side(0, -1, down, h); return d + 'Z';
};
const FACADE = `<svg viewBox="0 0 400 420" width="100%" height="100%" preserveAspectRatio="xMidYMax slice"><rect width="400" height="420" fill="#c9c6bd"/>
  <path d="M0,250h70v170H0zM330,210h70v210h-70z" fill="#b3afa4"/>
  <path d="M70,150L200,84L330,150z" fill="#77736a"/>
  <path d="M104,143L200,95L296,143z" fill="#918d83"/>
  <path d="M66,150h268v22H66z" fill="#5f5b53"/>
  <path d="M80,172h240v196H80z" fill="#4a463f"/>
  <path d="M84,172h30v196H84zM128,172h30v196h-30zM172,172h30v196h-30zM216,172h30v196h-30zM260,172h30v196h-30z" transform="translate(13)" fill="#dedbd2"/>
  <path d="M58,368h284v18H58zM40,386h320v18H40zM20,404h360v16H20z" fill="#8b877c"/>
  </svg>`;

/** What is printed on each kind of sheet. body: a number is that many lines of grey writing, a string is a real sentence. */
const PRINT = {
  text: (o, w, u, seed) => [].concat(o.body ?? [4, 5]).map((b, i) => (typeof b === 'number' ? greek(w, b, u, seed + i * 7) : `<p>${b}</p>`)).join(''),
  by: o => (o.by ? `<div class="pp-by"><div><div class="pp-sig"></div><span>${o.by}</span></div><div><div class="pp-sig"></div><span>Date</span></div></div>` : ''),
  rows: o => `<table>${(o.rows || []).map(r => `<tr>${[].concat(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}${o.total ? `<tr class="pp-tot">${o.total.map(c => `<td>${c}</td>`).join('')}</tr>` : ''}</table>`,
  letter: (o, w, u, n) => `<header><i class="pp-crest"></i><span>${o.org || 'Example & Co.'}</span></header><p class="pp-date">${o.date || '&nbsp;'}</p>${o.to ? `<p>${o.to}</p>` : ''}${PRINT.text(o, w * 0.84, u, n)}${PRINT.by(o)}`,
  contract: (o, w, u, n) => `<h3>${o.title || 'Agreement'}</h3>
    ${[].concat(o.body ?? [3, 4, 3]).map((b, i) => `<div class="pp-cl"><i>${i + 1}.</i>${typeof b === 'number' ? greek(w * 0.77, b, u, n + i * 7) : `<p>${b}</p>`}</div>`).join('')}
    ${o.seal ? `<svg class="pp-seal" viewBox="-50 -50 100 100"><path d="${d3.lineRadial().curve(d3.curveCatmullRomClosed)(d3.range(48).map(i => [i / 48 * Math.PI * 2, i % 2 ? 48 : 43]))}" style="fill:var(--accent)"/>
      <circle r="31" fill="none" stroke="var(--p)" stroke-width="2.5"/><path d="M0,-18L5,-6L18,-6L8,3L12,16L0,8L-12,16L-8,3L-18,-6L-5,-6Z" fill="var(--p)"/></svg>` : ''}${PRINT.by(o)}`,
  statement: (o, w, u, n) => `<header>${o.title || 'Account statement'}</header><div class="pp-meta">${(o.meta || ['Example account', '']).map(m => `<span>${m}</span>`).join('')}</div>${PRINT.rows(o)}${o.body ? `<div style="height:${u * 3}px"></div>` + PRINT.text(o, w * 0.84, u, n) : ''}`,
  receipt: (o, w, u, n) => `<h3>${o.org || 'Example shop'}</h3><p class="pp-date">${o.date || '&nbsp;'}</p>${PRINT.rows(o)}${o.barcode === false ? '' : barcode(w * 0.62, u * 15, n)}`,
  ledger: (o, w, u, n, h) => {      // ruled paper: rows sit on the lines, money columns between double red rules
    const cols = o.cols || [['Name', 5], ['Shares', 2, 'num']], tot = cols.reduce((a, c) => a + (c[1] || 1), 0), grid = cols.map(c => (c[1] || 1) + 'fr').join(' '), pitch = u * 6.7, y0 = u * 17.5,
      N = Math.floor((h - y0 - u * 5) / pitch) + 1;
    let x = 0.05, red = '', rows = '', blue = '';
    for (let i = 0; i < N; i++) blue += `M0,${(y0 + i * pitch).toFixed(1)}H${w}`;
    for (const c of cols) {
      if (c[2] === 'num' && x > 0.051) red += `M${(x * w - 4).toFixed(1)},${u * 9.4}V${h}M${(x * w + 1).toFixed(1)},${u * 9.4}V${h}`;
      else if (x > 0.051) red += `M${(x * w).toFixed(1)},${u * 9.4}V${h}`; x += 0.9 * (c[1] || 1) / tot;
    }
    (o.rows || []).forEach((r, i) => {
      rows += `<div class="pp-lr" data-row="${i}" style="grid-template-columns:${grid};height:${pitch}px;top:${y0 + i * pitch}px">${r.map((c, k) => `<span class="${cols[k]?.[2] ? 'pp-num' : ''}">${c}</span>`).join('')}</div>`;
    });
    return `<svg class="pp-rule" width="${w}" height="${h}" fill="none"><path d="${blue}" stroke="#9fb4cf" stroke-width="2"/><path d="${red}" stroke="#cf8377" stroke-width="2"/><path d="M0,${u * 9.4}H${w}" stroke="#cf8377" stroke-width="3"/></svg><h3>${o.title || 'Ledger'}</h3><span class="pp-page">${o.page || ''}</span><div class="pp-lh" style="grid-template-columns:${grid};top:${u * 11.2}px;height:${u * 4.6}px">${cols.map(c => `<span class="${c[2] ? 'pp-num' : ''}">${c[0]}</span>`).join('')}</div>${rows}`; },
  card: (o, w, u, n, h) => {
    const p = u * 10.4, y0 = u * 17; let d = ''; for (let y = y0 + p; y < h; y += p) d += `M0,${y.toFixed(1)}H${w}`;
    return `<svg class="pp-rule" style="position:absolute;left:0;top:0" width="${w}" height="${h}" fill="none"><path d="${d}" stroke="#a9bfd6" stroke-width="2"/><path d="M0,${y0}H${w}" stroke="#d2685b" stroke-width="3"/></svg>${o.title ? `<h3>${o.title}</h3>` : ''}<div class="pp-lines" style="top:${(y0 + p * 0.1).toFixed(1)}px;line-height:${p}px">${[].concat(o.body || []).map(b => `<p>${b}</p>`).join('')}</div>`;
  },
  note: o => `<div class="pp-txt">${[].concat(o.body || 'Note').map(b => `<p>${b}</p>`).join('')}</div><i class="pp-curl"></i>`,
  envelope: (o, w, u, n) => `<div class="pp-from">${greek(u * 24, 3, u * 0.72, n, 0.7)}</div>
    <svg class="pp-stampbox" viewBox="0 0 100 122"><path d="${perforated(100, 122, 10, 12)}" fill="var(--p)" stroke="rgba(20,18,12,.25)"/><rect x="11" y="12" width="78" height="98" style="fill:var(--accent)"/>
      <path d="M22,54L50,34L78,54zM24,58h52v6H24zM28,66h8v24h-8zM46,66h8v24h-8zM64,66h8v24h-8zM22,92h56v7H22z" fill="var(--p)"/></svg>
    ${o.post ? `<svg class="pp-post" viewBox="0 0 250 120" fill="none" stroke="currentColor" stroke-width="3.2" opacity=".74"><circle cx="60" cy="60" r="56"/><path d="M12,33H108M12,87H108${[32, 51, 70, 89].map(y => `M118,${y}q17,-10 33,0t33,0t33,0t28,-6`).join('')}"/>
      ${String(o.post).split('|').map((t, i, a) => `<text x="60" y="${67 + (i - (a.length - 1) / 2) * 22}" text-anchor="middle" style="font:600 18px 'IBM Plex Mono';letter-spacing:-.02em;fill:currentColor;stroke:none">${t}</text>`).join('')}</svg>` : ''}
    <div class="pp-to">${[].concat(o.to || ['Example name', '1 Example Street']).map(t => `<p>${t}</p>`).join('')}</div>`,
  photo: (o, w, u) => `<div class="pp-img" style="height:${u * 94}px">${o.src ? '' : FACADE}</div><p class="pp-cap">${o.cap || ''}</p>`,
  page: o => o.html || '',
};

// A quick cursive hand: points per letter with y up, x-height 1. Capitals are 2.1 high. '|' lifts the pen.
const HAND = Object.fromEntries(`
  a1.0:.85,.85 .45,1 .1,.6 .15,.1 .5,.05 .85,.5 .9,.95 .88,.3 1.05,.02 1.2,.2/b.9:.25,.9 .5,1.8 .4,2.1 .2,1.8 .12,.6 .25,.05 .6,.1 .72,.6 .5,.85 .8,.72 1,.75
  c.75:.7,.8 .45,1 .12,.65 .15,.15 .45,0 .8,.25/d1.0:.8,.85 .45,1 .1,.6 .15,.1 .5,.05 .85,.7 .98,2.1 .88,.4 1.02,.02 1.2,.2/e.7:.1,.3 .5,.55 .55,.9 .3,1 .1,.6 .2,.08 .5,0 .8,.3
  f.6:.2,.5 .55,1.7 .5,2.1 .3,1.8 .25,.5 .2,-.9 .05,-1 .15,-.4 .45,.1 .75,.25/g.95:.8,.85 .45,1 .1,.6 .2,.1 .55,.1 .85,.9 .8,-.5 .5,-1.1 .2,-.8 .6,-.2 1.1,.25
  h.95:.25,.9 .5,1.8 .4,2.1 .22,1.7 .15,0 .35,.75 .6,1 .75,.7 .75,.1 .9,0 1.15,.25/i.45:.2,.9 .22,.2 .38,0 .6,.25 | .3,1.45 .34,1.5
  j.45:.25,.9 .22,-.6 0,-1.1 -.2,-.8 .2,-.2 .6,.25 | .32,1.45 .36,1.5/k.85:.25,.9 .5,1.8 .4,2.1 .22,1.7 .15,0 .3,.6 .6,1 .62,.7 .35,.5 .6,.15 .8,0 1.05,.25
  l.5:.25,.9 .5,1.8 .42,2.1 .25,1.8 .18,.5 .32,0 .6,.25/m1.4:.1,.9 .15,0 .3,.75 .5,1 .6,.7 .6,0 .75,.75 .95,1 1.07,.7 1.08,.15 1.22,0 1.45,.25
  n.95:.1,.9 .15,0 .3,.75 .5,1 .65,.7 .66,.15 .8,0 1.05,.25/o.8:.6,.9 .3,1 .08,.55 .25,.05 .6,.15 .72,.65 .5,.95 .65,.8 .95,.85/p.9:.2,.95 .12,-1 .25,.4 .5,1 .75,.6 .6,.1 .35,.05 .75,.05 1,.25
  q.95:.8,.85 .45,1 .1,.6 .2,.1 .55,.1 .85,.9 .8,-1 .95,-.9 1,-.2 1.15,.25/r.65:.1,.5 .25,1.05 .35,.85 .6,.9 .5,.3 .62,0 .85,.25/s.6:.1,.3 .4,1.05 .5,.6 .45,.1 .15,.05 .5,0 .8,.25
  t.5:.2,.9 .4,1.7 .3,.5 .4,0 .7,.25 | 0,1.15 .8,1.28/u.95:.15,.95 .15,.25 .4,0 .68,.4 .75,.95 .75,.2 .9,0 1.15,.25/v.8:.1,.9 .35,0 .65,.95 .95,.8
  w1.2:.1,.9 .2,.1 .45,.05 .6,.85 .65,.15 .9,.05 1.05,.95 1.35,.8/x.75:.1,.85 .3,.9 .5,.1 .8,.2 | .7,.95 .1,0/y.95:.15,.95 .15,.25 .4,.05 .72,.95 .65,-.6 .4,-1.1 .15,-.8 .6,-.15 1.1,.25
  z.8:.1,.85 .5,.95 .2,.1 .55,.05 .5,-.7 .25,-1 .15,-.7 .6,-.1 1,.25/A1.5:-.1,.1 .5,1.1 1,2.1 1.05,1.2 1.2,.1 1.5,.2 | .3,.8 1.35,.95
  B1.35:.25,1.9 .2,.9 .1,0 .2,1.5 .7,2.15 1.1,1.7 .45,1.1 1.15,.9 1.1,.2 .4,-.05 .2,.2 1.2,.3/C1.3:1.2,1.7 .9,2.1 .3,1.5 .1,.6 .5,0 1.1,.2 1.4,.5
  D1.5:.35,1.9 .25,.3 .1,.05 .7,0 1.4,.7 1.2,1.8 .4,2.1 0,1.7 .5,1.6/E1.2:1.1,1.8 .7,2.1 .3,1.6 .7,1.15 .2,.9 .15,.2 .6,0 1.2,.4
  F1.2:.1,1.8 .6,2.1 1.4,2.05 | .75,2.05 .6,.8 .3,0 0,.2 | .3,1.05 1.1,1.15/G1.4:1.2,1.7 .9,2.1 .3,1.5 .15,.6 .6,.1 1.1,.8 1.15,1.05 1.05,-.5 .5,-.9 .4,-.4 1.4,.3
  H1.5:.3,2 .3,.9 .1,0 | 1.3,2.1 1.1,.9 1.1,.1 1.5,.25 | .2,1 1.3,1.1/I.8:.9,1.9 .4,2.1 .3,1.7 .6,1.2 .45,.2 .1,.05 .1,.4 .8,.3/J1.0:.2,1.7 .6,2.1 1,2 .8,.6 .5,-.9 .1,-.8 .4,-.1 1.1,.3
  K1.3:.3,2 .3,.9 .1,0 | 1.3,2.1 .6,1.15 .4,1 .8,.8 1.1,.1 1.45,.25/L1.2:.6,1.6 .9,2 .6,2.1 .4,1.3 .35,.4 .1,.05 .4,.15 .9,0 1.3,.3
  M1.9:0,.1 .4,1.2 .6,2.1 .75,1 .85,.3 1.2,1.4 1.4,2.1 1.5,1 1.6,.1 2,.25/N1.6:0,.1 .4,1.2 .55,2.1 .8,1.1 1.1,.1 1.3,1.2 1.5,2.2 1.75,2.1
  O1.4:.8,2.1 .2,1.5 .15,.5 .7,0 1.3,.7 1.2,1.7 .7,2.1 .6,1.7 1.5,1.8/P1.2:.3,1.9 .3,.9 .1,0 .25,1.4 .6,2.1 1.15,1.8 1,1.2 .4,1 .9,.4 1.25,.25
  Q1.5:.8,2.1 .2,1.5 .15,.5 .7,0 1.3,.7 1.2,1.7 .7,2.1 | .7,.5 1.1,0 1.6,.1/R1.35:.3,1.9 .3,.9 .1,0 .25,1.4 .6,2.1 1.15,1.8 1,1.2 .45,1.05 .9,.5 1.1,.05 1.45,.25
  S1.1:1,1.8 .7,2.1 .4,1.7 .8,1.1 .8,.3 .3,0 0,.4 1.2,.3/T1.2:.1,1.7 .3,2.05 1.5,2.1 | .85,2.05 .65,.8 .4,0 .1,.2/U1.5:.2,1.8 .4,2.1 .4,.7 .7,0 1.15,.7 1.3,2 1.25,.5 1.4,.05 1.6,.25
  V1.3:.1,1.8 .35,2.1 .5,.9 .65,0 1.1,1.4 1.5,2.1/W1.9:.1,1.8 .35,2.1 .45,.8 .6,0 1,1.4 1.1,.7 1.2,0 1.6,1.4 2,2.1/X1.3:.2,1.9 .5,2 .9,.2 1.4,.2 | 1.3,2.1 .6,.9 .1,0
  Y1.3:.2,2 .4,1.2 .8,1.1 1.2,2.1 .9,.4 .5,-.9 .2,-.6 1.2,.3/Z1.3:.2,1.8 .6,2.1 1.2,2 .6,.9 .2,.1 .8,.1 1.4,.3`.trim().split(/\/|\n\s*/).map(r => { const m = /^([A-Za-z])([\d.]+):(.*)$/.exec(r); return [m[1], { w: +m[2], s: m[3].split(' | ').map(q => q.split(' ').map(p => p.split(',').map(Number))) }]; }));

/** A smooth line through points, resampled so a pen moves along it at an even speed. */
function smooth(pts, step = 4) {
  if (pts.length < 3) pts = [pts[0], [(pts[0][0] + pts.at(-1)[0]) / 2, (pts[0][1] + pts.at(-1)[1]) / 2], pts.at(-1)]; const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d3.line().curve(d3.curveCatmullRom.alpha(0.5))(pts));
  const L = p.getTotalLength(), n = Math.max(4, Math.round(L / step)), out = d3.range(n + 1).map(i => { const q = p.getPointAtLength(i / n * L); return [q.x, q.y]; }); out.len = L; return out;
}
/** A name as pen strokes that fill a box {x, y (base line), w, xh}. Letters loosen as the hand speeds up, then a flourish. */
function signature(name, { x, y, w, xh }, seed = 1) {
  const run = []; let cx = 0, cur = null, k = 0; const words = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().split(/\s+/), dots = [];
  words.forEach(wd => { [...wd].forEach((ch, i) => {
    if (ch === '.') { dots.push([[cx - 0.05, 0.02], [cx + 0.03, 0.05]]); cx += 0.3; cur = null; return; } const g = HAND[ch] || HAND[ch.toLowerCase()]; if (!g) return;
    const cap = /[A-Z]/.test(ch) && HAND[ch], loose = cap ? 1 : Math.max(0.62, 1 - 0.07 * i), wide = cap ? 1 : 1 + 0.05 * i; k++;
    g.s.forEach((st, j) => {
      const q = st.map(([a, b], n) => [cx + a * wide + (noise(k * 9 + n, seed) - 0.5) * 0.07, b * (b > 1.05 || b < 0 ? 0.94 : loose) + (noise(k * 9 + n, seed + 4) - 0.5) * 0.08]);
      if (j === 0 && cur && !cap) cur.push(...q); else if (j === 0) run.push(cur = q); else dots.push(q);
      if (j === 0 && cap && g.s.length > 1) { /* the bar of a capital comes straight after it */ run.push(...g.s.slice(1).map(z => z.map(([a, b]) => [cx + a, b]))); cur = null; }
    });
    if (cap && g.s.length > 1) dots.splice(dots.length - (g.s.length - 1), g.s.length - 1); cx += g.w * wide; }); cx += 0.55; cur = null; });
  const all = [...run, ...dots, [[cx * 0.28, -0.72], [cx * 0.7, -0.5], [cx * 1.02, -0.42], [cx * 0.86, -0.72]]], X = all.flat().map(p => p[0] + p[1] * 0.28), x0 = Math.min(...X),
    W = Math.max(...X) - x0, sx = Math.min(w / W, xh * 1.15);
  const out = all.map(st => smooth(st.map(([a, b]) => [x + (a + b * 0.28 - x0) * sx, y - b * xh * Math.min(1, sx / xh)]))); out.scale = sx / xh; return out;
}

/** A desk seen from above. Sheets of paper lie on it, slide in, get signed and stamped, and the camera follows the trail.
 *
 *    const d = desk(s, { color: null (from the theme), texture: 'grain' | 'wood' | 'none' | 'picture.jpg', pad: false | { x, y, w, h }, sfx: true, sheets: [
 *      { id: 'deal', kind: 'contract', x: 520, y: 500, rot: -2, title: 'Customer agreement', body: [3, 'Shares may be held in street name.', 3], by: 'Customer' },
 *      { id: 'memo', kind: 'note', x: 1400, y: 420, rot: 3, body: 'Ask who holds it' }] });
 *    d.place('deal', 'an agreement').sign('deal', 'you sign', 'A. Customer').follow(['deal', 'memo'], ['one line', 'ask']).mark('deal', 'street name', 'street name').wide('the whole trail');
 *
 *  A sheet: { id, kind, x, y (its centre), w, h, rot: 1 to 3 degrees by itself, z, on: false (true: there from the start), label: 'Illustration', html (your own markup) }, and by kind:
 *    letter { org, date, to, body, by }   contract { title, body, by, seal }   statement { title, meta: [left, right], rows: [[left, right]], total, body }   page { html }
 *    receipt { org, date, rows, total, barcode: true }   ledger { title, page, cols: [[name, width, 'num']], rows }   card { title, body }   note { body }
 *    envelope { to: [], post: 'CITY|DATE' }   photo { src, cap }       In body a number is that many lines of grey writing, a string is a real sentence.
 *  Every sheet that could pass for a real document prints "Illustration". label changes the word, nothing removes it.
 *
 *  Paper:   place(id, at, { from: 'left' | 'right' | 'up' | 'down', dur: 0.85, spin })   slideAway(id or ids, at, { to: 'left', dur: 0.45 })   sheet(id, data) adds one later
 *           stack(id, n, at, { x, y, w, h, rot: 0, kind: 'paper' | 'envelope', dur: 1.6 }) lands n more sheets on a pile, the first call sets where it is
 *  Marks:   sign(id, at, name, { x, y, w (shares of the sheet; default: its signature line), dur, pen: true, color, size })   stamp(id, text, at, { tone: 'bad', x: 0.52, y: 0.5, rot: -9, size: 84, sub, tool: true })
 *           mark(id, words, at, { kind: 'highlight' | 'underline' | 'circle' | 'box' | 'strike', color, dur, pad, size })   clip(id, at, { x: 0.16 })   link(a, b, at) draws an arrow from sheet to sheet
 *  Camera:  look(id, at, { find: 'exact words', zoom, dur: 1.15, level: true, dx, dy })   follow(ids, at or [ats], { hold: 1.3, dur: 1.15 })   wide(at, { dur: 1.4, pad: 70, only: [ids] })
 *  The desk goes on outside the frame, from -1 to 4 frame widths and from -1.5 to 2.5 heights, so a trail can leave it. For 9:16 lay the sheets in a column. d.at(id, fx, fy) gives a point on a sheet, d.el(id) its element. */
export function desk(s, { color, texture = 'grain', pad = false, sheets = [], sfx = true } = {}) {
  const W = s.W, H = s.H, top = place(div('desk', '', s.world), { x: -W, y: -H * 1.5, w: W * 5, h: H * 4 }), S = {}, snd = (n, t, o) => { if (sfx && n) s.sfx(n, t, o); }; let z = 2, uid = 0;
  if (color) top.style.backgroundColor = col(color); s.back.style.background = getComputedStyle(top).backgroundColor;
  if (texture && texture !== 'none') { const im = s.img(/^(grain|wood)$/.test(texture) ? tile(s, texture) : texture); top.style.backgroundImage = `url(${im.src})`; }
  if (pad) { const p = pad === true ? {} : pad; place(div('desk-pad', '', s.world), { x: W * 0.08, y: H * 0.07, w: W * 0.84, h: H * 0.8, ...p, z: 1 }); }
  const over = svg('svg', { width: W, height: H }, s.world); Object.assign(over.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 60 });      // the pen and the stamp float above everything
  const get = id => S[id] || (s.fail(`desk: there is no sheet "${id}". Sheets: ${Object.keys(S).join(', ')}`), Object.values(S)[0]);
  const world = (q, a, b) => { const r = q.rot * Math.PI / 180, dx = a - q.w / 2, dy = b - q.h / 2; return [q.x + dx * Math.cos(r) - dy * Math.sin(r), q.y + dx * Math.sin(r) + dy * Math.cos(r)]; };
  const inside = (q, el) => { const a = box(s, el), b = box(s, q.el); return { x: a.x - b.x, y: a.y - b.y, w: a.w, h: a.h, rects: a.rects.map(r => ({ x: r.x - b.x, y: r.y - b.y, w: r.w, h: r.h })) }; };
  const hull = r => { const x = Math.min(...r.map(q => q.x)), y = Math.min(...r.map(q => q.y)); return { x, y, w: Math.max(...r.map(q => q.x + q.w)) - x, h: Math.max(...r.map(q => q.y + q.h)) - y }; };
  const away = (q, side) => {
    const on = q.x > 0 && q.x < W && q.y > 0 && q.y < H;
    return { left: [-(on ? q.x + q.w / 2 + 90 : W * 0.7), 0], right: [on ? W - q.x + q.w / 2 + 90 : W * 0.7, 0], up: [0, -(on ? q.y + q.h / 2 + 90 : H)], down: [0, on ? H - q.y + q.h / 2 + 90 : H] }[side];
  };
  const api = { sheets: S, el: id => get(id).el, at: (id, fx = 0.5, fy = 0.5) => { const q = get(id); return world(q, q.w * fx, q.h * fy); },
    /** Lay another sheet on the desk (same data as in the sheets option). */
    sheet(id, o = {}) {
      const kind = o.kind || 'page', [kw, kh] = KIND[kind] || (s.fail(`desk: unknown kind of sheet "${kind}". Kinds: ${Object.keys(KIND).join(', ')}`), KIND.page), w = o.w ?? kw, u = w / 100,
        seed = o.seed ?? id.length * 13 + id.charCodeAt(0), rot = o.rot ?? (noise(seed, 3) - 0.5) * 5,
        el = div(`pp pp-${kind} ${o.cls || ''}`, '<div class="pp-s"></div><div class="pp-p ui"></div>', s.world), paper = el.children[1];
      el.style.setProperty('--u', u + 'px'); let h = o.h ?? (kh ? w * kh / kw : 0);
      const ill = FORMAL.includes(kind) ? `<span class="pp-ill">${o.label || 'Illustration'}</span>` : ''; paper.innerHTML = (o.html ?? (PRINT[kind] || PRINT.page)(o, w, u, seed, h)) + ill;
      place(el, { x: 0, y: 0, w, h: h || 'auto' });
      if (!h) { paper.style.position = 'relative'; h = paper.offsetHeight; paper.style.position = ''; } if (o.src) { const im = s.img(o.src); paper.querySelector('.pp-img')?.appendChild(im); }
      if (kind === 'note') { const e = paper.querySelector('.pp-txt'); fitType(e, w * 0.82, h * 0.66, u * 21, u * 7); }
      if (kind === 'ledger') {
        const c = [...paper.querySelectorAll('.pp-lr span')], k = Math.min(1, ...c.map(e => (e.clientWidth - u * 2.6) / Math.max(1, e.scrollWidth - u * 2.6)));
        if (k < 1) paper.style.setProperty('--row', (u * 5 * k).toFixed(1) + 'px');
      }
      if (kind === 'receipt') { const c = zigzag(w, h); paper.style.clipPath = c; el.children[0].style.clipPath = c; }
      if (kind === 'note') { const c = 'polygon(0 0,100% 0,100% 85%,85% 100%,0 100%)'; paper.style.clipPath = c; el.children[0].style.clipPath = c; }
      place(el, { x: o.x - w / 2, y: o.y - h / 2, w, h, z: o.z ?? z++ }); el.style.transform = `rotate(${rot}deg)`; el.style.visibility = o.on ? 'inherit' : 'hidden';
      const draw = svg('svg', { class: 'pp-ink', width: w, height: h }, el); S[id] = { id, el, paper, draw, x: o.x, y: o.y, w, h, u, rot, on: !!o.on, seed }; return api;
    },
    /** Slide a sheet in. from: left, right, up, down (default: the nearest side, or the reader's side). */
    place(id, at, { from, dur = 0.85, spin, sfx: n = 'paper-slide', gain = -2 } = {}) {
      const q = get(id), t = s.at(at), side = from || (q.x < W * 0.4 && q.x > 0 ? 'left' : q.x > W * 0.6 ? 'right' : 'down'), [dx, dy] = away(q, side),
        r = spin ?? (noise(q.seed, 8) > 0.5 ? 1 : -1) * (5 + noise(q.seed, 9) * 7);
      q.on = true;
      s.tl.set(q.el, { visibility: 'inherit' }, t).fromTo(q.el, { x: dx, y: dy, rotation: q.rot + r }, { x: 0, y: 0, rotation: q.rot, duration: dur, ease: 'out' }, t).fromTo(q.el, { '--lift': 1, scale: 1.045 }, { '--lift': 0, scale: 1, duration: dur * 0.6, ease: 'power2.in' }, t);
      snd(n, t + 0.06, { gain }); return api;
    },
    slideAway(id, at, { to = 'left', dur = 0.45, sfx: n = 'paper-slide' } = {}) {
      for (const k of [].concat(id)) {
        const q = get(k), t = s.at(at), [dx, dy] = away(q, to);
        s.tl.to(q.el, { x: dx, y: dy, rotation: q.rot + (to === 'left' ? -9 : 9), '--lift': 0.7, duration: dur, ease: 'exit' }, t).set(q.el, { visibility: 'hidden' }, t + dur);
        snd(n, t, { gain: -4 });
      }
      return api;
    },
    /** Move the camera onto a sheet, or onto exact words on it (find). It squares up with the paper, so the text is level while it is read. */
    look(id, at, { find, zoom, dur = 1.15, level = true, dx = 0, dy = 0 } = {}) {
      const q = get(id), b = find ? hull(phrase(s, q.paper, find).flatMap(e => inside(q, e).rects)) : { x: 0, y: 0, w: q.w, h: q.h },
        k = zoom ?? (find ? clamp(W * 0.62 / b.w, 1.4, 2.6) : Math.min(W * 0.86 / q.w, (H - 170) / q.h)), [x, y] = world(q, b.x + b.w / 2, b.y + b.h / 2);
      s.camTo({ x: x + dx, y: y + dy + (find ? 0 : 60 / k), zoom: k, rot: level ? -q.rot : 0 }, at, dur, 'camera'); return api;
    },
    /** Follow the paper: one camera move per sheet. ats: one time per sheet, or one time and a hold in seconds. */
    follow(ids, at, { hold = 1.3, dur = 1.15, ...o } = {}) { [].concat(ids).forEach((id, i) => api.look(id, Array.isArray(at) ? at[i] : s.at(at) + i * (dur + hold), { dur, ...o })); return api; },
    /** Pull out until every sheet is in the frame. */
    wide(at, { dur = 1.4, pad: p = 70, only } = {}) {
      const L = (only || Object.keys(S)).map(get), b = hull(L.map(q => ({ x: q.x - q.w / 2, y: q.y - q.h / 2, w: q.w, h: q.h }))), k = Math.min(W / (b.w + 2 * p), (H - 110) / (b.h + 2 * p), 1.3);
      s.camTo({ x: b.x + b.w / 2, y: b.y + b.h / 2 + 45 / k, zoom: k, rot: 0 }, at, dur, 'camera'); return api;
    },
    /** Mark exact words on a sheet. kind: highlight, underline, circle, box, strike. Drawn on the paper, so it turns with it. */
    mark(id, words, at, o = {}) { const q = get(id); markIn(s, q.el, q.draw, phrase(s, q.paper, words), at, { ...o, sfx: sfx ? o.sfx ?? 'marker' : null }); return api; },
    /** Sign on the signature line (or at x, y as shares of the sheet) with a pen that follows the ink. */
    sign(id, at, name = 'A. Customer', { x, y, w, dur, pen = true, color: c = 'var(--pen,#24336f)', size, sfx: n = 'pencil' } = {}) {
      if (!/[a-z]/i.test(name.normalize('NFD'))) { s.fail(`desk: sign writes Latin letters only, and "${name}" has none`); name = 'A. Customer'; }
      const q = get(id), line = q.el.querySelector('.pp-sig'), b = line && x === undefined ? inside(q, line) : { x: q.w * (x ?? 0.45), y: q.h * (y ?? 0.8), w: w ?? q.w * 0.46, h: q.u * 13 },
        xh = b.h * 0.3, st = signature(name, { x: b.x + b.w * 0.04, y: b.y + b.h - xh * 0.55, w: b.w * 0.9, xh }, q.seed), t0 = s.at(at), L = st.reduce((a, p) => a + p.len, 0),
        D = dur ?? clamp(L / 1050, 0.8, 1.9), plan = [];
      let t = t0;
      for (const p of st) {
        const d = D * p.len / L; stroke(s, p, t, { dur: d, color: c, size: size ?? q.u * clamp(0.85 * st.scale ** 0.7, 0.45, 0.9), parent: q.draw, ease: 'none', taper: p.len > 40 });
        plan.push([t, t + d, p]); t += d + 0.05;
      }
      for (let k = 0; k < Math.min(2, plan.length); k++) snd(n, plan[k][0], { gain: -2 }); if (pen) penAlong(s, over, plan, p => world(q, ...p), q.rot); return api;
    },
    /** Land a rubber stamp. x, y are shares of the sheet, sub is a small second line, tool: false shows the print alone. */
    stamp(id, text, at, { tone = 'bad', x = 0.52, y = 0.5, rot = -9, size = 84, sub, tool = true, sfx: n = 'stamp', gain = 0 } = {}) {
      const q = get(id), t = hit(s, at), el = div('rstamp', `${text}${sub ? `<small>${sub}</small>` : ''}`), f = `ink${s.id}${uid++}`; el.style.setProperty('--fs', size + 'px');
      el.style.color = col(tone); q.el.insertBefore(el, q.draw); place(el, { x: q.w * x - el.offsetWidth / 2, y: q.h * y - el.offsetHeight / 2 }); const w = el.offsetWidth, h = el.offsetHeight;
      const F = svg('filter', { id: f, x: '-4%', y: '-8%', width: '108%', height: '116%' }, svg('defs', {}, q.draw));
      F.innerHTML = `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${uid + 3}" result="fine"/>
        <feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="2" seed="${uid + 8}" result="press"/>
        <feComposite in="fine" in2="press" operator="arithmetic" k1="0" k2=".55" k3=".75" k4="0" result="mix"/>
        <feColorMatrix in="mix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7.5 5.9" result="hole"/>
        <feDisplacementMap in="SourceGraphic" in2="fine" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="rough"/><feComposite in="rough" in2="hole" operator="in"/>`;
      el.style.filter = `url(#${f})`;
      if (tool) {
        s.tl.set(el, { rotation: rot, opacity: 0 }, 0).set(el, { opacity: 0.94 }, t - 0.01); stampTool(s, over, world(q, q.w * x, q.h * y), w, h, rot + q.rot, t, col(tone));
      } else { s.tl.set(el, { rotation: rot }, 0).fromTo(el, { scale: 1.7, opacity: 0 }, { scale: 1, opacity: 0.94, duration: 0.13, ease: 'power3.in' }, t - 0.13); }
      snd(n, t, { gain }); return api;
    },
    /** Clip papers together at the top edge. */
    clip(id, at, { x = 0.16, sfx: n = 'click-soft' } = {}) {
      const q = get(id), t = s.at(at), g = svg('g', {}, q.draw), X = q.w * x, d = 'M0,64V6a17,17 0 0 1 34,0V96a12,12 0 0 1 -24,0V24';
      svg('path', { d, transform: `translate(${X + 5},-22)`, fill: 'none', stroke: '#000', 'stroke-opacity': 0.18, 'stroke-width': 6 }, g);
      svg('path', { d, transform: `translate(${X},-28)`, fill: 'none', stroke: 'var(--clip,#7d858e)', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      s.tl.fromTo(g, { y: -130, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'out' }, t); snd(n, t + 0.16, { gain: -4 }); return api;
    },
    /** An arrow drawn on the desk from one sheet to the next. */
    link(a, b, at, o = {}) { arrow(s, get(a).el, get(b).el, at, { color: 'accent', size: 11, head: 38, bend: 0.12, ...o, sfx: sfx ? 'marker' : null }); return api; },
    /** A pile that grows: n more sheets land on it over dur seconds. First call sets where: { x, y, w, h, rot, kind: 'paper' | 'envelope' }. */
    stack(id, n, at, { dur = 1.6, x = W / 2, y = H / 2, kind = 'paper', w = kind === 'envelope' ? 520 : 460, h = kind === 'envelope' ? 340 : 600, rot = 0, sfx: nm = 'paper-stack' } = {}) {
      if (!S[id]) S[id] = pileOf(s, { id, x, y, w, h, rot, kind, z: z++ }); const q = S[id], t = s.at(at); for (let i = 0; i < n; i++) q.times.push(t + dur * i / n); q.grow();
      const m = Math.min(3, Math.ceil(n / 12)); for (let i = 1; i <= m; i++) snd(nm, t + dur * i / m, { gain: i < m ? -8 : -3 }); return api;
    },
  };
  sheets.forEach((o, i) => api.sheet(o.id ?? 's' + i, o)); s.after(() => { for (const q of Object.values(S)) if (!q.on) s.fail(`desk: sheet "${q.id}" is never placed (use place, or on: true)`); }); return api;
}

/** A tile of paper grain or wood, drawn once from the scene's seeded random numbers. Brightness only. */
function tile(s, kind) {
  const c = document.createElement('canvas'), g = (c.width = kind === 'wood' ? 1200 : 300, c.height = kind === 'wood' ? 840 : 300, c.getContext('2d'));
  if (kind === 'wood') for (let p = 0; p < 4; p++) {
    const y0 = p * 210; g.fillStyle = `rgba(0,0,0,${(0.012 + s.rand() * 0.035).toFixed(3)})`; g.fillRect(0, y0, 1200, 210);
    const o = s.rand() * 7, a = 7 + s.rand() * 8, f = 1 + Math.floor(s.rand() * 2);
    for (let i = 0; i < 30; i++) {
      const y = y0 + 4 + (i + s.rand() * 0.8) * 6.7; g.strokeStyle = `rgba(0,0,0,${(0.025 + s.rand() * 0.055).toFixed(3)})`; g.lineWidth = 0.8 + s.rand() * 1.9; g.beginPath();
      for (let x = 0; x <= 1200; x += 12) {
        const v = clamp(y + Math.sin(x / 1200 * Math.PI * 2 * f + o + i * 0.05) * a * Math.sin(i / 30 * Math.PI) + Math.sin(x / 1200 * Math.PI * 6 + o * 2) * 1.6, y0 + 1, y0 + 207);
        x ? g.lineTo(x, v) : g.moveTo(x, v);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y0 + 208, 1200, 2.5);
  }
  else {
    const d = g.createImageData(300, 300);
    for (let i = 0; i < 90000; i++) { const v = s.rand(), k = v < 0.5 ? 0 : 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = k; d.data[i * 4 + 3] = Math.abs(v - 0.5) * 18; }
    g.putImageData(d, 0, 0);
  }
  return c.toDataURL();
}

/** The highlighter colour for words of colour ink on a page of colour bg: taken towards the page until the words keep a contrast of 4.5 to 1. */
const lum = c => { const { r, g, b } = d3.rgb(c), f = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const legible = (fill, ink, bg) => {
  const at = p => plain(`color-mix(in oklab,${fill} ${p}%,${bg})`), ratio = c => { const [a, b] = [lum(c), lum(ink)].sort((m, n) => n - m); return (a + 0.05) / (b + 0.05); }; let p = 100;
  while (p > 20 && ratio(at(p)) < 4.5) p -= 5; return at(p);
};

/** Marks that belong to a rotated or moving thing, drawn in its own coordinates. Same look as mark(). */
function markIn(s, host, sheet, nodes, at, { kind = 'highlight', color, dur, pad = 7, size, sfx = 'marker', opacity = 1, under = false } = {}) {
  const H = box(s, host), rows = [];
  for (const r of nodes.flatMap(n => box(s, n).rects)) {
    const q = { x: r.x - H.x, y: r.y - H.y, w: r.w, h: r.h }, l = rows.at(-1); if (l && Math.abs(l.y - q.y) < q.h * 0.5) { l.w = q.x + q.w - l.x; } else rows.push(q);
  }
  if (!rows.length) return []; let t = s.at(at);
  const total = rows.reduce((a, r) => a + r.w, 0), c = color ?? { highlight: 'hl', strike: 'bad' }[kind] ?? 'accent', sd = Math.round(rows[0].x + rows[0].y);
  const line = (a, b, n = 14, bow = 0) => d3.range(n + 1).map(i => [lerp(a[0], b[0], i / n) + (noise(i, sd) - 0.5) * 2.5, lerp(a[1], b[1], i / n) + Math.sin(i / n * Math.PI) * bow + (noise(i, sd + 9) - 0.5) * 2.5]);
  if (kind === 'circle' || kind === 'box') {
    const x = Math.min(...rows.map(r => r.x)), y = rows[0].y, w = Math.max(...rows.map(r => r.x + r.w)) - x, h = rows.at(-1).y + rows.at(-1).h - y, cx = x + w / 2, cy = y + h / 2;
    const pts = kind === 'circle' ? d3.range(47).map(i => {
      const a = -2.3 + i / 46 * Math.PI * 2.16, k = 1 + 0.045 * Math.sin(a * 2 + sd) - 0.05 * i / 46; return [cx + Math.cos(a) * (w / 2 + pad * 3) * k, cy + Math.sin(a) * (h / 2 + pad * 1.6) * k];
    }) : [...line([x - pad, y - pad], [x + w + pad, y - pad]), ...line([x + w + pad, y - pad], [x + w + pad, y + h + pad], 8), ...line([x + w + pad, y + h + pad], [x - pad, y + h + pad]), ...line([x - pad, y + h + pad], [x - pad, y - pad - 4], 8)];
    return [stroke(s, pts, t, { dur: dur ?? 0.7, size: size ?? 9, color: c, parent: sheet, sfx })];
  }
  return rows.map((r, i) => {
    const d = (dur ?? clamp(total / 1100, 0.35, 1.4)) * r.w / total, t0 = t; t += d * 0.94;
    if (kind !== 'highlight') {
      const y = kind === 'strike' ? r.y + r.h * 0.56 : r.y + r.h * 0.98;
      return stroke(s, line([r.x - pad, y + 2], [r.x + r.w + pad, y - 2], 16, kind === 'strike' ? -2 : 3), t0, { dur: d, size: size ?? (kind === 'strike' ? 10 : 8), color: c, parent: sheet, sfx: i ? null : sfx });
    }
    const y = r.y + r.h * 0.53, h = r.h * 0.66, n = Math.max(6, Math.round(r.w / 50)), a = [], b = [];
    for (let k = 0; k <= n; k++) {
      const X = r.x - pad + (r.w + 2 * pad) * k / n; a.push([X, y - h / 2 + (noise(k, sd + i) - 0.5) * 4]); b.push([X + (noise(k, sd + 3) - 0.5) * 6, y + h / 2 + (noise(k, sd + i + 5) - 0.5) * 4]);
    }
    const p = svg('path', { d: 'M' + [...a, ...b.reverse()].map(q => q.map(v => v.toFixed(1)).join(',')).join('L') + 'Z' }, sheet), st = getComputedStyle(host);
    Object.assign(p.style, { fill: under ? legible(plain(rgb(c, host)), plain(st.color), plain(st.getPropertyValue('--bg').trim() || '#fff')) : col(c), mixBlendMode: under ? 'normal' : 'multiply', opacity });
    if (!under) sheet.style.mixBlendMode = 'multiply'; s.tl.fromTo(p, { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% -2% -20% 0%)', duration: d, ease: 'none' }, t0);
    if (sfx && !i) s.sfx(sfx, t0 + 0.04); return p;
  });
}

/** The pen that follows a list of strokes [[t0, t1, points]]. to(p) maps a point of the stroke to the world. */
function penAlong(s, sheet, plan, to, rot = 0) {
  const g = svg('g', {}, sheet), shade = svg('path', { d: 'M0,0L70,34L470,150L482,122L78,16Z', fill: '#000', opacity: 0.17 }, g), body = svg('g', { transform: 'rotate(38)' }, g), a = plan[0][0],
    z = plan.at(-1)[1];
  body.innerHTML = '<path d="M0,0L30,-9L30,9Z" fill="#8d939b"/><path d="M28,-10L92,-15V15L28,10Z" style="fill:var(--accent)"/><path d="M90,-15L440,-23Q466,-24 466,0Q466,24 440,23L90,15Z" style="fill:var(--ink)"/><path d="M300,-27L436,-30V-22L300,-19Z" fill="#8d939b"/>';
  s.onFrame(t => { const on = t > a - 0.42 && t < z + 0.42; g.style.display = on ? '' : 'none'; if (!on) return; let p, lift = 0; const k = plan.findIndex(q => t < q[1]);
    if (t <= a || k < 0) {
      const e = t <= a ? 1 - ease('out')(clamp((t - a + 0.42) / 0.42)) : ease('in')(clamp((t - z) / 0.42)), q = to(t <= a ? plan[0][2][0] : plan.at(-1)[2].at(-1));
      p = [q[0] + e * 620, q[1] + e * 560]; lift = e;
    }
    else {
      const [u, v, P] = plan[k];
      if (t >= u) {
        const f = clamp((t - u) / (v - u)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)); p = to([lerp(P[i][0], P[i + 1][0], f - i), lerp(P[i][1], P[i + 1][1], f - i)]);
      } else { const f = clamp((t - plan[k - 1][1]) / (u - plan[k - 1][1])), m = plan[k - 1][2].at(-1); p = to([lerp(m[0], P[0][0], f), lerp(m[1], P[0][1], f)]); lift = Math.sin(f * Math.PI) * 0.12; }
    }
    g.setAttribute('transform', `translate(${p[0].toFixed(2)},${p[1].toFixed(2)}) rotate(${(rot + Math.sin((t - a) * 9) * 1.2).toFixed(2)})`); body.setAttribute('transform', `translate(0,${(-lift * 60).toFixed(1)}) rotate(38) scale(${(1 + lift * 0.12).toFixed(3)})`); shade.setAttribute('transform', `translate(${(lift * 60).toFixed(1)},${(lift * 60).toFixed(1)})`); });
}

/** The stamp itself, seen from above: it drops onto the paper at time t and lifts off again. */
function stampTool(s, sheet, [x, y], w, h, rot, t, tone) {
  const g = svg('g', {}, sheet), shade = svg('rect', { x: -w / 2 - 14, y: -h / 2 - 14, width: w + 28, height: h + 28, rx: 12, fill: '#000', opacity: 0.2 }, g), b = svg('g', {}, g),
    hw = Math.min(w * 0.5, 260), hh = Math.min(h * 0.62, 92);
  b.innerHTML = `<rect x="${-w / 2 - 14}" y="${-h / 2 - 14}" width="${w + 28}" height="${h + 28}" rx="12" style="fill:var(--ink)"/><rect x="${-hw / 2}" y="${-hh / 2}" width="${hw}" height="${hh}" rx="${hh / 2}" fill="${tone}"/><rect x="${-hw / 2 + 18}" y="${-hh / 2 + 12}" width="${hw - 36}" height="${hh * 0.2}" rx="${hh * 0.1}" fill="#fff" opacity=".28"/>`;
  s.onFrame(u => {
    const on = u > t - 0.24 && u < t + 0.5; g.style.display = on ? '' : 'none'; if (!on) return;
    const e = u < t ? 1 - ease('power2.in')(clamp((u - t + 0.24) / 0.24)) : u < t + 0.07 ? 0 : ease('power2.in')(clamp((u - t - 0.07) / 0.4)), side = u < t ? 260 : 900;
    g.setAttribute('transform', `translate(${(x + e * side).toFixed(1)},${(y - e * side * 0.8).toFixed(1)}) rotate(${(rot + e * 14).toFixed(2)})`);
    b.setAttribute('transform', `scale(${(1 + e * 0.55).toFixed(3)})`);
    shade.setAttribute('transform', `translate(${(8 + e * 150).toFixed(1)},${(10 + e * 210).toFixed(1)}) scale(${(1 + e * 0.3).toFixed(3)})`);
  });
}

/** A pile seen from above. The higher it gets, the nearer its top sheets are to the eye: they grow a little and lean away from the middle of the frame, and one long flat shadow shows the height. */
function pileOf(s, { id, x, y, w, h, rot, z, kind }) {
  const MAX = 90, el = place(div('pp-pile', '', s.world), { x: x - w / 2, y: y - h / 2, w, h, z }), g = svg('svg', { width: w, height: h }, el), u = w / 100, def = `pl-${s.id}-${id}`,
    defs = svg('defs', {}, g), sym = svg('g', { id: def }, defs), shade = svg('path', { fill: '#000', opacity: 0.17 }, g), times = [], L = [], ox = (x - s.W / 2) / 1700, oy = (y - s.H / 2) / 1700;
  el.style.transform = `rotate(${rot}deg)`; g.style.overflow = 'visible';
  if (kind === 'envelope') sym.innerHTML = `<rect width="${w}" height="${h}" style="fill:color-mix(in oklab,#e9d9b4 60%,var(--paper,#fffefa))" stroke="rgba(20,18,12,.3)" stroke-width="1.5"/><path d="M0,0L${w / 2},${h * 0.55}L${w},0" fill="none" stroke="rgba(20,18,12,.3)" stroke-width="3"/>`;
  else sym.innerHTML = `<rect width="${w}" height="${h}" style="fill:var(--paper,#fffefa)" stroke="rgba(20,18,12,.26)" stroke-width="1.5"/><g transform="translate(${w * 0.1},${w * 0.12})" color="#1d1c19" opacity=".3">${greek(w * 0.5, 1, u * 1.5, 4, 0.9)}<g transform="translate(0,${u * 16})">${greek(w * 0.8, 5, u, 8)}</g><g transform="translate(0,${u * 46})">${greek(w * 0.8, 6, u, 12)}</g></g>`;
  const q = { id, el, paper: el, draw: g, x, y, w, h, u, rot, on: true, seed: 5, times, grow() {
    times.sort((a, b) => a - b); while (L.length < Math.min(MAX, times.length)) { const n = svg('use', { href: '#' + def }, g); n.style.display = 'none'; L.push(n); }
  } };
  s.onFrame(t => {
    const per = Math.max(1, times.length / MAX), lift = Math.min(3.4, 270 / Math.max(1, L.length)), n = d3.bisectRight(times, t) / per, H = n * lift, a = 7 + H * 0.3, b = 9 + H * 0.4;
    shade.style.display = n > 0 ? '' : 'none'; shade.setAttribute('d', `M0,${h}L${a},${h + b}H${w + a}V${b}L${w},0H0Z`);
    L.forEach((e, i) => {
      const at = times[Math.min(times.length - 1, Math.round(i * per))], p = clamp((t - at) / 0.16 + 0.001), on = t >= at; if (e._on !== on) { e._on = on; e.style.display = on ? '' : 'none'; }
      if (!on) return;
      const z = i * lift, k = (1 + z / 2600) * (1 + (1 - p) * 0.2), jx = (noise(i, 3) - 0.5) * 16 + ox * z, jy = (noise(i, 5) - 0.5) * 13 + oy * z - (1 - p) * 70,
        r = (noise(i, 7) - 0.5) * 3.4 + (1 - p) * 5, T = `translate(${(w / 2 + jx).toFixed(2)},${(h / 2 + jy).toFixed(2)}) rotate(${r.toFixed(2)}) scale(${k.toFixed(4)}) translate(${-w / 2},${-h / 2})`;
      if (e._T !== T) { e._T = T; e.setAttribute('transform', T); }
    });
  });
  return q;
}

// ------------------------------------------------------------------------------------------------ headlines

/** Real headlines as clippings that land one on another. The strip with the name and date of each stays visible, the last card stays readable.
 *  Every card needs the url it was read at: headlines are quoted exactly or not used.
 *
 *    const h = headlines(s, { x: null, y: null (centred), w: 1440, at: null (or call land), gap: 0.4, step: 92 (px between cards), rot: 1.1, size: 118 (largest type), lines: 3, sfx: true, cards: [
 *      { paper: 'TIME', date: '26 January 1968', text: 'Wall Street: Shortened Hours', url: 'https://content.time.com/...' }, ...] });      // 3 to 5 cards
 *    h.land('the headlines').mark('Paperwork Predicament', 'paperwork predicament').only('one of them');
 *
 *  land(at, i): all cards from at, or only card i (then call it once a card). mark(words, at, { card: the last, kind: 'highlight', color }). only(at, i): the others leave and card i moves to the middle. */
export function headlines(s, { x, y = null, w, cards = [], at = null, gap = 0.4, step = 92, rot = 1.1, size = 118, lines = 3, sfx = true } = {}) {
  const tall = s.H > s.W; w ??= tall ? s.W - 96 : Math.min(1440, s.W - 192); x ??= (s.W - w) / 2; if (!cards.length) s.fail('headlines: no cards');
  if (cards.length > 5) s.fail(`headlines: ${cards.length} cards. Use 3 to 5, nobody reads more`);
  const els = cards.map((c, i) => {
    if (!/^https?:\/\/\S+\.\S+/.test(c.url || '')) s.fail(`headlines: card ${i + 1} ("${c.text}") has no source url. Quote only headlines that you have read at a web address`);
    if (!c.paper || !c.date) s.fail(`headlines: card ${i + 1} needs paper and date`);
    const host = (c.url || '').replace(/^https?:\/\/(www\.)?/, '').split('/')[0],
      el = div('hlc ui', `<div class="hlc-top"><b>${c.paper || ''}</b><span>${c.date || ''}</span></div><div class="hlc-text">${c.text}</div><div class="hlc-url">${host}</div>`, s.world);
    place(el, { x, y: 0, w }); return el;
  });
  const inner = w - 104, H = Math.max(...els.map(el => {
    const t = el.children[1]; t.style.width = inner + 'px'; let z = size;
    for (; z > 54; z -= 2) { t.style.fontSize = z + 'px'; if (t.scrollWidth <= inner + 1 && t.offsetHeight <= z * 1.04 * lines + 4) break; } return t.offsetHeight + 84 + 44 + 96;
  })), n = els.length, off = Math.min(step, n > 1 ? (s.H - 150 - (tall ? 260 : 70) - H) / (n - 1) : step), top = y ?? Math.max(54, (s.H - 90 - H - off * (n - 1)) / 2 - 10);
  const pos = els.map((el, i) => {
    const r = i === n - 1 ? 0 : (i % 2 ? 1 : -1) * rot * (0.6 + noise(i, 4) * 0.4), dx = i === n - 1 ? 0 : (noise(i, 9) - 0.5) * 26; place(el, { x: x + dx, y: top + i * off, h: H, z: 5 + i });
    el.style.visibility = 'hidden'; const ink = svg('svg', { class: 'pp-ink', width: w, height: H }, el); return { r, ink };
  });
  let shown = 0;
  const api = { el: els[n - 1], els,
    land(at, only) {
      const t = s.at(at);
      (only === undefined ? els.map((_, i) => i) : [].concat(only)).forEach((i, k) => {
        const u = t + k * gap, q = pos[i]; shown++;
        s.tl.set(els[i], { visibility: 'inherit' }, u).fromTo(els[i], { y: s.H - top - i * off + 40, rotation: q.r + (i % 2 ? -5 : 5) }, { y: 0, rotation: q.r, duration: 0.5, ease: 'out' }, u);
        if (sfx) s.sfx('paper-slide', u + 0.08, { gain: -2, rate: 1 + i * 0.03 });
      });
      return api;
    },
    mark(words, at, { card = n - 1, ...o } = {}) { const el = els[card]; markIn(s, el, pos[card].ink, phrase(s, el.children[1], words), at, { pad: 10, ...o, sfx: sfx ? 'marker' : null }); return api; },
    only(at, i = n - 1) {
      const t = s.at(at); els.forEach((el, k) => { if (k !== i) s.tl.to(el, { x: (k % 2 ? 1 : -1) * (w + x + 200), rotation: k % 2 ? 14 : -14, duration: 0.45, ease: 'exit' }, t + (n - k) * 0.04); });
      if (sfx) s.sfx('paper-slide', t + 0.2, { gain: -2 }); s.tl.to(els[i], { y: (s.H - 90 - H) / 2 - 10 - top - i * off, rotation: 0, duration: 0.7, ease: 'move' }, t + 0.1); return api;
    },
  };
  if (at !== null) api.land(at); s.after(() => { if (shown < n) s.fail(`headlines: ${n - shown} card(s) never land`); }); return api;
}

// ------------------------------------------------------------------------------------------------ map

/** Any css colour as plain rgb(), so that it can be mixed and used in a canvas. */
const plain = css => {
  const c = plain.c ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data; return a > 250 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
};
const files = {}, asset = f => files[f] ||= fetch(new URL('../assets/' + f, import.meta.url)).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
const ALIAS = { usa: '840', us: '840', 'united states': '840', america: '840', uk: '826', britain: '826', 'great britain': '826', 'south korea': '410', 'north korea': '408', 'czech republic': '203',
  czechia: '203', uae: '784', 'united arab emirates': '784', 'hong kong': '344', taiwan: '158', macau: '446', 'ivory coast': '384', 'dr congo': '180', 'bosnia': '070', 'north macedonia': '807',
  turkey: '792', turkiye: '792', 'dominican republic': '214', eswatini: '748', russia: '643', vietnam: '704', laos: '418' };
const GROUP = { eu: 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '), g7: 'US CA GB FR DE IT JP'.split(' ') };
const AREA = { world: null, europe: [-11, 35, 32, 61], asia: [60, -10, 146, 50], 'south east asia': [92, -11, 141, 24], 'east asia': [98, 18, 146, 50], 'middle east': [32, 12, 63, 42],
  africa: [-18, -35, 52, 37], 'north america': [-128, 14, -60, 56], 'south america': [-82, -55, -34, 13], oceania: [112, -47, 179, -2] };
const R2D = 180 / Math.PI;

/** A flat map or a globe that can push in, light up countries, name places and send something along a great circle. Await it: the shapes are files.
 *  Shapes: Natural Earth through world-atlas (110m and 50m), used as they are. Borders are shown as the data has them; do not add claims.
 *
 *    const m = await map(s, { x: 0, y: 0, w: s.W, h: s.H, projection: 'flat' | 'mercator' | 'globe', view: 'world' (any target), detail: null ('50m' flat, '110m' globe), graticule: false (globe: true),
 *      coast: 2 (lines of water along the shore), spin: 0 (globe, degrees a second until the first go), colors: { water, land, border }, z, sfx: true });
 *    m.go('US', 'in America', 1.6).highlight(['US', 'India'], 'the next day', { color: 'c1' }).label('New York', 'New York', 'new york').route('Singapore', 'New York', '#send', { follow: true });
 *
 *  A target is a country (name, US, USA), a group (EU, G7), an area (Europe, South East Asia, world), a city of assets/places.json, [lon, lat, zoom] or a list of these to fit.
 *    go(target, at, dur: null (1 to 2.4 s by distance))   highlight(who, at, { color: 'accent', dim: true (the rest steps back), dur: 0.7, stagger: 0.12, ring: a circle round countries too small to see, when fewer than 6 are lit })   unlight(who or null, at)   dim(at, 0 to 1)
 *    label(place, text, at, { until, side: 'auto' | 'ne' | 'nw' | 'se' | 'sw', size: 56, sub: 'second line', reach (length of the leader), color: 'ink', dot: true })      at most four at once; it finds the free side itself
 *    route(from, to, at, { dur, color: 'accent', size: 9, carry: 'dot' | markup, turn: false | true | degrees (which way the artwork points: 0 right, -90 up), follow: false (true: the view goes along),
 *      arc: false (true: a plain bow, for flat maps where the great circle would cross the edge), ring: true, keep: false (the carried thing stays), until })
 *    choropleth(data, { steps: [1, 2, 3], labels, color: 'accent' or colors: [], title, none: 'no data', x, y, w, row: 60, gap: 0.3 }, at)      data: { country: number }; n steps make n + 1 classes
 *  'naturalEarth' is the flat one and 'orthographic' the globe, by their names in d3. m.project(place, at) gives the frame position of a place, m.at(seconds) the view.
 *  Themes may set --map-water, --map-land, --map-border, --map-coast. */
export async function map(s, { x = 0, y = 0, w = s.W, h = s.H, projection = 'flat', view = 'world', detail, graticule, coast = 2, spin = 0, colors = {}, sfx = true, z } = {}) {
  const globe = /^(globe|orthographic)$/.test(projection), mercator = projection === 'mercator', D = detail || (globe ? '110m' : '50m'),
    [T, P, fine] = await s.load(Promise.all([asset(`countries-${D}.json`), asset('places.json'), asset('countries-50m.json')])), all = topo.feature(T, T.objects.countries).features,
    small = topo.feature(fine, fine.objects.countries).features;
  const el = place(div('kmap' + (globe ? ' kmap-ball' : ''), '', s.world), { x, y, w, h, z }), cv = document.createElement('canvas'), dpr = window.devicePixelRatio || 1,
    g = (cv.width = w * dpr, cv.height = h * dpr, cv.getContext('2d'));
  el.appendChild(cv); if (!globe && !mercator && !/^(flat|naturalEarth)$/.test(projection)) s.fail(`map: unknown projection "${projection}". Use flat (or naturalEarth), mercator, globe (or orthographic)`);
  const over = svg('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}` }, el), gR = svg('g', {}, over), gM = svg('g', {}, over), gL = svg('g', {}, over),
    heard = [], snd = (n, t, o) => { if (sfx && n && !heard.some(u => Math.abs(u - t) < 0.3)) { heard.push(t); s.sfx(n, t, o); } };      // sounds of one moment do not pile up
  const page = ['--bg', '--surface'].map(v => plain(rgb(`var(${v})`, el))), dark = lum(page[0]) < 0.3; if (dark) el.classList.add('kmap-dark'); else el.style.setProperty('--pale', lum(page[1]) > lum(page[0]) ? page[1] : page[0]);
  const tone = (c, d) => {
    const p = div('kmap-' + d, '', el); if (c) p.style.color = col(c); const v = getComputedStyle(p).color; p.remove(); return plain(v);
  }, C = { water: tone(colors.water, 'water'), land: tone(colors.land, 'land'), border: tone(colors.border, 'border'), coast: tone(null, 'coast'), rim: tone(null, 'rim') }, mix = (a, b, p) => plain(`color-mix(in oklab,${b} ${(p * 100).toFixed(1)}%,${a})`);
  el.style.setProperty('--water', C.water);

  // The flat maps are projected once at zoom 1. The globe is projected again on every frame.
  const base = globe ? d3.geoOrthographic().clipAngle(90).precision(0.4) : mercator ? d3.geoMercator().rotate([-11, 0]) : d3.geoNaturalEarth1().rotate([-11, 0]),
    noIce = globe ? all : all.filter(f => f.id !== '010'), geoms = T.objects.countries.geometries.filter(q => globe || q.id !== '010');
  if (!globe) {
    base.fitExtent([[w * 0.03, h * 0.05], [w * 0.97, h * 0.9]], mercator ? { type: 'MultiPoint', coordinates: [[-168, 72], [-168, -54], [189, -54], [189, 72]] } : { type: 'FeatureCollection', features: noIce });
    if (mercator) base.clipExtent([[-w, -h * 0.6], [2 * w, h * 1.6]]);
  }
  const path = d3.geoPath(base), LAND = topo.merge(T, geoms), BORD = topo.mesh(T, { type: 'GeometryCollection', geometries: geoms }, (a, b) => a !== b), GRID = d3.geoGraticule().step([15, 15])(),
    p2 = f => new Path2D(path(f) || ''), flat = globe ? null : { land: p2(LAND), border: p2(BORD), grid: p2(GRID), sphere: p2({ type: 'Sphere' }) }, R0 = Math.min(w, h) * 0.425;

  // ---- names
  const key = v => String(v).trim().toLowerCase(), byKey = {}; for (const f of [...small, ...all]) { const c = P.iso[f.id]; for (const n of [f.properties.name, f.id, ...(c ? c.split(' ') : [])]) if (n) byKey[key(n)] = f; }
  const country = n => byKey[ALIAS[key(n)]] || byKey[key(n)], city = n => P.cities[n] || P.cities[Object.keys(P.cities).find(c => key(c) === key(n))],
    unknown = n => s.fail(`map: "${n}" is not in the map data. Use the name or code of a country, a city of studio/assets/places.json, or [lon, lat]`);
  const list = who => [].concat(who).flatMap(n => GROUP[key(n)] || [n]).map(n => country(n) || (unknown(n), null)).filter(Boolean);
  const main = f => {
    if (f._main) return f._main; const G = f.geometry; if (G.type !== 'MultiPolygon') return f._main = f;
    const P = G.coordinates.map(c => ({ c, a: d3.geoArea({ type: 'Polygon', coordinates: c }), m: d3.geoCentroid({ type: 'Polygon', coordinates: c }) })).sort((a, b) => b.a - a.a),
      tot = d3.sum(P, q => q.a), keep = [P[0]], ref = P[0].m, reach = Math.max(0.12, Math.sqrt(P[0].a) * 1.25);
    for (const q of P.slice(1)) if (d3.geoDistance(q.m, ref) < reach || (q.a > tot * 0.22 && d3.geoDistance(q.m, ref) < 0.8)) keep.push(q);
    return f._main = { type: 'Feature', properties: f.properties, id: f.id, geometry: { type: 'MultiPolygon', coordinates: keep.map(q => q.c) } };
  };
  const point = n => { if (Array.isArray(n)) return n.slice(0, 2); const c = city(n); if (c) return c; const f = country(n); if (f) return d3.geoCentroid(main(f)); unknown(n); return [0, 0]; };

  // ---- views: flat [cx, cy, width in units of zoom 1], globe [lon, lat, zoom]
  const shapeOf = tg => {
    if (Array.isArray(tg) && typeof tg[0] === 'number') return { pt: tg }; const L = [].concat(tg), fs = [];
    for (const n of L) {
      if (Array.isArray(n)) { fs.push({ type: 'Point', coordinates: n.slice(0, 2) }); continue; } const a = AREA[key(n)]; if (a === null) return { world: true };
      if (a) { fs.push({ type: 'MultiPoint', coordinates: [[a[0], a[1]], [a[2], a[1]], [a[2], a[3]], [a[0], a[3]], [(a[0] + a[2]) / 2, a[3]], [(a[0] + a[2]) / 2, a[1]]] }); continue; }
      const G = GROUP[key(n)]; if (G) { fs.push(...G.map(c => main(country(c)))); continue; } const f = country(n); if (f) { fs.push(main(f)); continue; } const c = city(n);
      if (c) { fs.push({ type: 'Point', coordinates: c }); continue; } unknown(n);
    }
    return { fs };
  };
  const target = tg => { const q = shapeOf(tg);
    if (globe) {
      if (q.world) return [10, 18, 1]; if (q.pt) return [q.pt[0], q.pt[1], q.pt[2] ?? 1.6];
      const pts = q.fs.flatMap(f => (f.type === 'Point' ? [f.coordinates] : f.type === 'MultiPoint' ? f.coordinates : [d3.geoCentroid(f), ...d3.geoBounds(f)])),
        c = d3.geoCentroid({ type: 'MultiPoint', coordinates: pts }), r = Math.max(0.09, ...pts.map(p => d3.geoDistance(p, c)));
      return [c[0], c[1], clamp(0.82 / Math.sin(Math.min(r, 1.5)), 1, 5)];
    }
    if (q.world) return [w / 2, h / 2, w]; if (q.pt) { const p = base(q.pt); return [p[0], p[1], w / (q.pt[2] ?? 4)]; }
    const b = path.bounds({ type: 'FeatureCollection', features: q.fs.map(f => (f.type === 'Feature' ? f : { type: 'Feature', geometry: f })) }), bw = Math.max(b[1][0] - b[0][0], w / 60),
      bh = Math.max(b[1][1] - b[0][1], h / 60), W = clamp(Math.max(bw / 0.72, bh / 0.68 * w / h), w / 24, w);
    return [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2 + W * h / w * 0.035, W];
  };
  const segs = [], start = target(view);
  const viewAt = t => { let q = null; for (const g of segs) if (g.t0 <= t) q = g; return q ? q.f(clamp((t - q.t0) / q.d)) : globe ? [start[0] + spin * t, start[1], start[2]] : start; };
  const interp = (a, b) => {
    if (!globe) { const f = d3.interpolateZoom(a, b); return { f, len: f.duration / 1000 }; }
    const G = d3.geoInterpolate([a[0], a[1]], [b[0], b[1]]), ang = d3.geoDistance([a[0], a[1]], [b[0], b[1]]), far = Math.max(0, ang - 0.5) * 0.35, low = Math.min(a[2], b[2]);
    return { len: 0.7 + ang * 0.9 + Math.abs(Math.log(b[2] / a[2])) * 0.5, f: p => {
      const c = ang < 1e-4 ? [b[0], b[1]] : G(p), k = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), p)), dip = 1 - Math.min(0.3, far) * Math.sin(p * Math.PI) * clamp((low - 0.9) * 2.5);
      return [c[0], c[1], k * dip];
    } };
  };
  const setBase = v => {
    if (globe) base.rotate([-v[0], -v[1]]).scale(R0 * v[2]).translate([w / 2, h / 2 - h * 0.018]);
  }, toXY = (p, v) => {
    if (globe) { setBase(v); const d = d3.geoDistance(p, [v[0], v[1]]), q = base(p) || [0, 0]; return [q[0], q[1], d]; } const q = base(p), k = w / v[2];
    return [(q[0] - v[0]) * k + w / 2, (q[1] - v[1]) * k + h / 2, 0];
  };
  const blurIf = (t0, d) => {
    const probe = [[0.3, 0.3], [0.7, 0.7], [0.5, 0.5]], F = 1 / 30; let a = null, b = null;
    for (let t = t0; t < t0 + d; t += F) {
      const u = viewAt(t), v = viewAt(t + F); let sp = 0; if (globe) sp = d3.geoDistance([u[0], u[1]], [v[0], v[1]]) * R0 * u[2] * 0.6;
      else for (const [i, j] of probe) {
        const k = w / u[2], X = u[0] + (i - 0.5) * u[2], Y = u[1] + (j - 0.5) * u[2] * h / w, K = w / v[2];
        sp = Math.max(sp, Math.hypot((X - v[0]) * K - (X - u[0]) * k, (Y - v[1]) * K - (Y - u[1]) * k));
      }
      if (sp > 16) { a ??= t; b = t + F; }
    }
    if (a !== null) s.blur(a, b - a);
  };

  // ---- state that motion tweens
  const lit = [], S = { dim: 0 }, labels = [], routes = [], classes = [], feats = new Map(), shape = f => {
    if (!feats.has(f)) {
      const m = main(f), c = d3.geoCentroid(m),
        far = Math.max(...(m.geometry.type === 'Polygon' ? [m.geometry.coordinates] : m.geometry.coordinates).flatMap(p => p[0].filter((_, i) => i % 5 === 0).map(q => d3.geoDistance(q, c))));
      let r = 0;
      if (!globe) {
        const b = path.bounds(f), o = base(c);
        r = Math.max(Math.hypot(b[0][0] - o[0], b[0][1] - o[1]), Math.hypot(b[1][0] - o[0], b[1][1] - o[1]), Math.hypot(b[0][0] - o[0], b[1][1] - o[1]), Math.hypot(b[1][0] - o[0], b[0][1] - o[1]));
      }
      const mb = globe ? 0 : path.bounds(m); feats.set(f, { f, c, far, r, px: globe ? far * 2 * R0 : Math.max(mb[1][0] - mb[0][0], mb[1][1] - mb[0][1]), p: globe ? null : p2(f) });
    }
    return feats.get(f);
  };
  const landDim = mix(C.land, C.water, 0.55), dimmed = d3.interpolateRgb(C.land, landDim), borderDim = d3.interpolateRgb(C.border, mix(C.border, C.water, 0.5)); let last = '';
  const draw = t => {
    const v = viewAt(t), sig = JSON.stringify([v, S.dim, lit.map(q => q.p), classes.map(q => q.p)]); if (sig === last) return; last = sig;
    const k = globe ? 1 : w / v[2], made = new Map(), paint = (p2d, geo) => {
      if (p2d) return p2d; if (!made.has(geo)) { const q = new Path2D(); path.context(q)(geo); path.context(null); made.set(geo, q); } return made.get(geo);
    }, fill = (p2d, geo, c) => { g.fillStyle = c; g.fill(paint(p2d, geo)); }, line = (p2d, geo, c, lw) => { g.strokeStyle = c; g.lineWidth = lw / k; g.stroke(paint(p2d, geo)); };
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = 'round'; if (globe) setBase(v);
    else { g.fillStyle = C.water; g.fillRect(0, 0, w, h); g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (w / 2 - v[0] * k), dpr * (h / 2 - v[1] * k)); }
    const O = globe ? base.translate() : null, R = globe ? base.scale() : 0; if (globe) { g.fillStyle = C.water; g.beginPath(); g.arc(O[0], O[1], R, 0, 7); g.fill(); }
    for (let i = coast; i > 0; i--) line(flat?.land, LAND, i === coast ? mix2(C.water, C.coast, 0.4) : C.coast, i * 11 - 3); if (graticule ?? globe) line(flat?.grid, GRID, C.coast, 1.6); fill(flat?.land, LAND, dimmed(S.dim));
    for (const q of classes) if (q.p > 0) for (const o of q.set) { g.globalAlpha = q.p; fill(o.p, o.f, q.c); g.globalAlpha = 1; }
    for (const q of lit) if (q.p > 0) {
      const o = q.o; g.save(); g.clip(paint(o.p, o.f)); g.fillStyle = q.c; if (q.p >= 1) g.fillRect(globe ? 0 : -w * 40, globe ? 0 : -h * 40, w * 81, h * 81);
      else {
        g.beginPath();
        if (globe) {
          path.context(g)(d3.geoCircle().center(o.c).radius(Math.max(0.01, q.p * (o.far * R2D + 2)))()); path.context(null);
        } else { const c = base(o.c); g.arc(c[0], c[1], o.r * q.p, 0, 7); }
        g.fill();
      }
      g.restore();
    }
    line(flat?.border, BORD, borderDim(S.dim), globe ? 1.6 : clamp(1.1 + Math.log2(k) * 0.45, 1.1, 3));
    for (const q of lit) if (q.p > 0 && q.p < 9) { g.globalAlpha = clamp(q.p * 2); line(q.o.p, q.o.f, C.border, globe ? 2.4 : clamp(1.8 + Math.log2(k) * 0.6, 1.8, 4)); g.globalAlpha = 1; }
    if (globe) {
      g.save(); g.beginPath(); g.arc(O[0], O[1], R, 0, 7); g.clip(); g.beginPath(); g.rect(O[0] - R * 2, O[1] - R * 2, R * 4, R * 4); g.moveTo(O[0] - R * 0.16 + R * 1.06, O[1] - R * 0.16);
      g.arc(O[0] - R * 0.16, O[1] - R * 0.16, R * 1.06, 0, Math.PI * 2, true); g.fillStyle = C.rim; g.globalAlpha = 0.085; g.fill(); g.restore(); g.beginPath(); g.arc(O[0], O[1], R, 0, 7);
      g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke();
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const q of lit) if (q.p > 0 && q.ring) {
      const [X, Y, d] = toXY(q.o.c, v), size = q.o.px * (globe ? v[2] : k);
      if (size < 90 && (!globe || d < 1.45)) {
        const e = clamp(q.p * 1.6); g.globalAlpha = e; g.beginPath(); g.arc(X, Y, Math.max(24, size * 0.55 + 12) + (1 - e) * 30, 0, 7); g.strokeStyle = q.c; g.lineWidth = 7; g.stroke();
        if (size < 30) { g.beginPath(); g.arc(X, Y, 8, 0, 7); g.fillStyle = q.c; g.fill(); } g.globalAlpha = 1;
      }
    }
  };
  const mix2 = (a, b, p) => d3.interpolateRgb(a, b)(p);

  const seen = (X, Y, d) => (globe ? 1 - clamp((d - 1.36) / 0.14) : clamp((Math.min(X, w - X, Y, h - Y) + 30) / 30));
  const overlay = t => { const v = viewAt(t);
    for (const r of routes) {
      const on = t >= r.t0 - 0.02 && t <= r.until; r.g.style.display = r.head.style.display = on ? '' : 'none'; if (!on) continue;
      const p = r.pAt(t), n = Math.max(2, Math.ceil(p * (r.pts.length - 1)) + 1), tip = r.at(p), pts = [...r.pts.slice(0, n - 1), tip]; let d;
      if (r.arc) d = 'M' + pts.map(q => { const c = [(q[0] - v[0]) * w / v[2] + w / 2, (q[1] - v[1]) * w / v[2] + h / 2]; return c.map(e => e.toFixed(1)).join(','); }).join('L');
      else {
        if (globe) {
          setBase(v); d = path({ type: 'LineString', coordinates: pts }) || ''; r.line.removeAttribute('transform');
        } else { const k = w / v[2]; d = path({ type: 'LineString', coordinates: pts }) || ''; r.line.setAttribute('transform', `translate(${w / 2 - v[0] * k},${h / 2 - v[1] * k}) scale(${k})`); }
      }
      r.line.setAttribute('d', d); r.shadow.setAttribute('d', d); const tr = r.line.getAttribute('transform'); tr ? r.shadow.setAttribute('transform', tr) : r.shadow.removeAttribute('transform');
      const loc = q => (r.arc ? [(q[0] - v[0]) * w / v[2] + w / 2, (q[1] - v[1]) * w / v[2] + h / 2, 0] : toXY(q, v)), [X, Y, dd] = loc(tip), b = loc(r.at(Math.max(0, p - 0.02))), done = t > r.t1,
        a = Math.atan2(Y - b[1], X - b[0]) * R2D, fade = done && !r.keep ? 1 - clamp((t - r.t1) / 0.25) : 1, zz = seen(X, Y, dd);
      r.head.setAttribute('transform', `translate(${X.toFixed(1)},${Y.toFixed(1)}) rotate(${r.turn === false ? 0 : (a - (r.turn === true ? 0 : r.turn)).toFixed(1)}) scale(${clamp((t - r.t0) / 0.2).toFixed(3)})`);
      r.head.style.opacity = (zz * fade).toFixed(3);
    }
    for (const l of labels) {
      const [X, Y, d] = toXY(l.p, v), o = l.o, m = o ? Math.min(X + o.x - Math.max(0, -x), Math.min(w, s.W - x) - X - o.x - o.w, Y + o.y - Math.max(0, -y), Math.min(h, s.H - y) - Y - o.y - o.h) : 99,
        zz = seen(X, Y, d) * clamp((m - 8) / 34);
      l.g.setAttribute('transform', `translate(${X.toFixed(1)},${Y.toFixed(1)})`); l.g.style.opacity = zz.toFixed(3);
    }
  };
  s.onFrame(t => { draw(t); overlay(t); });

  const flood = (q, t, to, d) => s.tl.to(q, { p: to, duration: d, ease: to ? 'out' : 'exit' }, t);
  const api = { el, at: viewAt, point, find: country, project: (n, t = 0) => { const q = toXY(point(n), viewAt(s.at(t))); return [q[0] + x, q[1] + y]; },
    /** Move the view. dur null picks a length that fits the distance (1 to 2.4 s). */
    go(tg, at, dur = null) {
      const t0 = s.at(at), a = viewAt(t0), b = target(tg), { f, len } = interp(a, b), d = dur ?? clamp(len, 1, 2.4), e = ease('camera'); segs.push({ t0, d, f: p => (p >= 1 ? b : f(e(p))) });
      segs.sort((m, n) => m.t0 - n.t0); blurIf(t0, d); if (d >= 0.8) snd('whoosh-soft', t0 + d * 0.45, { gain: -4 }); return api;
    },
    highlight(who, at, { color = 'accent', dim = true, dur = 0.7, stagger = 0.12, ring, sfx: n = 'pop-low' } = {}) {
      const t = s.at(at), c = plain(rgb(color, el)), L = list(who);
      L.forEach((f, i) => {
        let q = lit.find(o => o.o.f === f && o.c === c); if (!q) lit.push(q = { o: shape(f), c, p: 0, on: t, ring: ring ?? L.length < 6 }); flood(q, t + Math.min(i * stagger, 0.9), 1, dur);
      });
      if (dim) s.tl.to(S, { dim: 1, duration: 0.3 }, t); snd(n, t + 0.05, { gain: -3 }); return api;
    },
    unlight(who, at, dur = 0.25) { const t = s.at(at), L = who ? list(who) : null; for (const q of lit) if (!L || L.includes(q.o.f)) flood(q, t, 0, dur); return api; },
    dim(at, to = 1) { s.tl.to(S, { dim: to, duration: 0.3 }, s.at(at)); return api; },
    /** Name a place: a dot, a leader line, then the word. Placed on the free side by itself. */
    label(where, text, at, { until, side = 'auto', size = 56, sub, reach, color = 'ink', dot = true, sfx: n = 'pop' } = {}) {
      const t = s.at(at), G = svg('g', {}, gL), inner = svg('g', {}, G); const f = Array.isArray(where) || city(where) ? null : country(where);
      labels.push({ g: G, inner, area: f && shape(f), p: point(where), text, sub, size, reach, side, t, until: until === undefined ? Infinity : s.at(until), color, dot, name: text });
      snd(n, t, { gain: -3 }); return api;
    },
    /** Send something from one place to another along the great circle. arc: true draws a plain bow instead (flat maps, for routes that would cross the edge). follow turns the map with it. */
    route(from, to, at, { dur, color = 'accent', size = 9, carry = 'dot', turn = false, keep = false, follow = false, arc = false, ring = true, until, sfx: n = 'whoosh-long' } = {}) {
      const a = point(from), b = point(to), ang = d3.geoDistance(a, b), t0 = s.at(at), d = dur ?? clamp(0.8 + ang * 0.75, 1, 2.8), I = d3.geoInterpolate(a, b),
        N = Math.max(12, Math.round(ang * R2D / 1.5)), e = p => (1 - Math.cos(Math.PI * p)) / 2,
        r = { t0, t1: t0 + d, until: until === undefined ? Infinity : s.at(until), arc: arc && !globe, turn, keep, pAt: t => e(clamp((t - t0) / d)) };
      if (r.arc) {
        const A = base(a), B = base(b), M = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.28];
        r.at = p => [0, 1].map(i => (1 - p) ** 2 * A[i] + 2 * p * (1 - p) * M[i] + p * p * B[i]);
      } else r.at = I;
      r.pts = d3.range(N + 1).map(i => r.at(i / N));
      r.g = svg('g', {}, gR); r.shadow = svg('path', { fill: 'none', 'stroke-width': size + 9, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', style: 'stroke:var(--water)' }, r.g);
      r.line = svg('path', { fill: 'none', 'stroke-width': size, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', style: `stroke:${col(color)}` }, r.g); r.head = svg('g', {}, gM);
      if (carry === 'dot' || !carry) {
        svg('circle', { r: size * 2, style: 'fill:var(--water)' }, r.head); svg('circle', { r: size * 1.45, style: `fill:${col(color)}` }, r.head);
      } else { const f = svg('foreignObject', { x: -200, y: -200, width: 400, height: 400, overflow: 'visible' }, r.head); f.appendChild(div('kmap-carry', carry)); }
      routes.push(r);
      if (follow) {
        const v0 = viewAt(t0), k = follow === true ? v0[2] : target([...a, follow])[2], ei = ease('inout');
        segs.push({ t0, d, f: p => {
          const q = globe || !r.arc ? I(e(p)) : null, m = globe ? null : r.arc ? r.at(e(p)) : base(I(e(p))), j = ei(clamp(p / 0.3));
          if (globe) { const c = d3.geoInterpolate([v0[0], v0[1]], q)(j); return [c[0], c[1], lerp(v0[2], k, j)]; } return [lerp(v0[0], m[0], j), lerp(v0[1], m[1], j), lerp(v0[2], k, j)];
        } });
        segs.sort((m, q) => m.t0 - q.t0); blurIf(t0, d);
      }
      if (ring) for (const [p, t] of [[a, t0], [b, t0 + d - 0.05]]) {
        const G = svg('g', {}, gM), c = svg('circle', { fill: 'none', 'stroke-width': 7, style: `stroke:${col(color)}` }, G), eo = ease('out');
        s.onFrame(u => {
          const f = (u - t) / 0.6, on = f >= 0 && f < 1; G.style.display = on ? '' : 'none'; if (!on) return; const [X, Y, dd] = toXY(p, viewAt(u));
          G.setAttribute('transform', `translate(${X.toFixed(1)},${Y.toFixed(1)})`); c.setAttribute('r', (8 + 38 * eo(f)).toFixed(2)); G.style.opacity = ((1 - eo(f)) * seen(X, Y, dd)).toFixed(3);
        });
      }
      snd(n, t0 + Math.max(0.8, d * 0.5), { gain: -5 }); snd('pop', t0 + d - 0.05, { gain: -2 }); return api; },
    /** Colour countries by value. steps are the limits between classes, so n limits give n + 1 colours. The legend and the classes arrive together, low to high. */
    choropleth(data, { steps = [], labels: names, color = 'accent', title, none, x: lx, y: ly, w: lw, row = 60, gap = 0.3, colors: ramp } = {}, at = 0) {
      if (!steps.length) s.fail('map: a choropleth needs steps, the limits between its classes, for example [1, 2, 3]');
      const t = s.at(at), n = steps.length + 1, light = mix(C.land, C.water, 0.55),
        C2 = ramp?.map(c => plain(rgb(c, el))) || d3.range(n).map(i => mix(light, plain(rgb(color, el)), 0.24 + 0.76 * i / Math.max(1, n - 1))),
        words = names || d3.range(n).map(i => (i === 0 ? `under ${steps[0]}` : i === n - 1 ? `${steps.at(-1)} or more` : `${steps[i - 1]} to ${steps[i]}`));
      if (words.length !== n) s.fail(`map: ${n} classes need ${n} labels, not ${words.length}. The first class is everything under ${steps[0]}`);
      const legend = place(div('kmap-key ui', `${title ? `<h4>${title}</h4>` : ''}${words.map((q, i) => `<div style="height:${row}px"><i style="background:${C2[i]}"></i><span>${q}</span></div>`).join('')}${none ? `<div style="height:${row}px"><i style="background:${C.land}"></i><span>${none}</span></div>` : ''}`, el), { x: lx ?? (s.H > s.W ? 64 : 80), w: lw ?? (title ? 380 : undefined) });
      legend.style.top = (ly ?? h - (s.H > s.W ? 260 : 130) - legend.offsetHeight) + 'px'; const rows = [...legend.querySelectorAll('div')];
      rows.forEach((r, i) => {
        if (i === n) { s.tl.from(r, { opacity: 0, duration: 0.3 }, t + n * gap); return; } const q = { p: 0, c: C2[i], set: [] }; classes.push(q);
        s.tl.to(q, { p: 1, duration: 0.35, ease: 'enter' }, t + i * gap); s.tl.fromTo(r, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.3, ease: 'enter' }, t + i * gap);
        if (sfx) s.sfx('tick', t + i * gap, { gain: -2, rate: 1 + i * 0.06 });
      });
      if (title) s.tl.from(legend.children[0], { opacity: 0, duration: 0.3 }, t);
      for (const [c, v] of Object.entries(data)) { const f = country(c); if (!f) { unknown(c); continue; } classes[classes.length - n + d3.bisectRight(steps, v)].set.push(shape(f)); } return api; } };
  // Labels: the words sit at the end of a bent leader line. Every side and two lengths are weighed for all labels together, against each other, the lit countries, the routes and the edge of the frame.
  s.after(() => {
    const safe = { x0: Math.max(24, 60 - x), x1: Math.min(w - 24, s.W - 60 - x), y0: Math.max(18, 54 - y), y1: Math.min(h - 18, s.H - 130 - y) }, SIDE = { ne: [1, -1], nw: [-1, -1], se: [1, 1], sw: [-1, 1] };
    const cross = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const screen = (f, v) => {
      if (globe) setBase(v); const B = path.bounds(main(f)), k = w / v[2], X = q => (globe ? q : (q - v[0]) * k + w / 2), Y = q => (globe ? q : (q - v[1]) * k + h / 2);
      return { x: X(B[0][0]), y: Y(B[0][1]), w: X(B[1][0]) - X(B[0][0]), h: Y(B[1][1]) - Y(B[0][1]) };
    };
    labels.sort((a, b) => a.t - b.t);
    for (const l of labels) {
      const live = labels.filter(o => o !== l && o.t <= l.t && l.t < o.until - 0.05);
      if (live.length > 3) s.fail(`map: ${live.length + 1} labels are up at once near "${l.text}". Four is the limit, take one away with until`);
      const T = (txt, css) => { const e = svg('text', { style: css + ';paint-order:stroke;stroke:var(--water);stroke-width:14px;stroke-linejoin:round' }, l.inner); e.textContent = txt; return e; };
      l.T1 = T(l.text, `font:700 ${l.size}px var(--f-body);fill:${col(l.color)}`); l.sz = l.sub ? Math.max(40, l.size * 0.8) : 0;
      l.T2 = l.sub ? T(l.sub, `font:550 ${l.sz}px var(--f-body);fill:var(--ink-2)`) : null; l.tw = Math.max(l.T1.getComputedTextLength(), l.T2 ? l.T2.getComputedTextLength() : 0);
      l.hh = l.size * 1.02 + l.sz * 1.08; l.when = [l.t + 0.6, Math.min(l.until, s.dur) - 0.1].map(u => clamp(u, 0, s.dur));
      const v = viewAt(l.when[0]), A = l.area && screen(l.area.f, v), Y0 = toXY(l.p, v)[1];
      l.opts = Object.entries(SIDE).filter(([k]) => l.side === 'auto' || l.side === k).flatMap(([k, [a, b]]) => [1, 1.9].map(m => {
        const r = l.reach ?? (A ? clamp((b < 0 ? Y0 - A.y : A.y + A.h - Y0) + 26, 62, 210) : 62), R = m > 1 ? Math.max(r * m, 118) : r, ex = a * Math.min(R * 0.72, 100), ey = b * R;
        return { a, b, ex, ey, x: a > 0 ? ex : ex - l.tw - 8, y: b < 0 ? ey - l.hh : ey, w: l.tw + 8, h: l.hh, base: (k === 'ne' ? 0 : 700) + (m > 1 ? 1500 : 0) };
      }));
      for (const o of l.opts) o.cost = o.base + d3.sum(l.when, u => {
        const v = viewAt(u), [X, Y, d] = toXY(l.p, v); if (seen(X, Y, d) < 0.5) return 0; const R = { x: X + o.x, y: Y + o.y, w: o.w, h: o.h };
        let c = (Math.max(0, safe.x0 - R.x) + Math.max(0, R.x + R.w - safe.x1) + Math.max(0, safe.y0 - R.y) + Math.max(0, R.y + R.h - safe.y1)) * 400;
        for (const q of lit) if (q.on <= u) c += cross(R, screen(q.o.f, v)) * 0.3;
        for (const q of routes) for (let i = 0; i <= 24; i++) {
          const m = q.at(i / 24), [A, B] = q.arc ? [(m[0] - v[0]) * w / v[2] + w / 2, (m[1] - v[1]) * w / v[2] + h / 2] : toXY(m, v);
          if (A > R.x - 14 && A < R.x + R.w + 14 && B > R.y - 14 && B < R.y + R.h + 14) c += 2500;
        }
        return c;
      });
    }
    const pair = (l, o, m, n) => {
      const u0 = Math.max(l.t, m.t) + 0.5, u1 = Math.min(l.until, m.until, s.dur) - 0.1; if (u1 < Math.max(l.t, m.t)) return 0;
      return d3.sum([Math.min(u0, u1), u1], u => {
        const v = viewAt(u), [X, Y, d] = toXY(l.p, v), [A, B, e] = toXY(m.p, v); if (seen(X, Y, d) < 0.5 || seen(A, B, e) < 0.5) return 0;
        const R = { x: X + o.x - 12, y: Y + o.y - 8, w: o.w + 24, h: o.h + 16 }, Q = { x: A + n.x - 12, y: B + n.y - 8, w: n.w + 24, h: n.h + 16 },
          dot = (X, Y) => ({ x: X - 26, y: Y - 26, w: 52, h: 52 }),
          lead = (X, Y, o, R) => d3.sum(d3.range(7), i => (X + o.ex * i / 6 > R.x && X + o.ex * i / 6 < R.x + R.w && Y + o.ey * i / 6 > R.y && Y + o.ey * i / 6 < R.y + R.h ? 1200 : 0));
        return cross(R, Q) * 4 + (cross(R, dot(A, B)) + cross(Q, dot(X, Y))) * 4 + lead(X, Y, o, Q) + lead(A, B, n, R);
      });
    };
    for (const l of labels) l.o = l.opts.reduce((a, b) => (b.cost < a.cost ? b : a)); let best = Infinity, pick = null;
    const total = () => d3.sum(labels, l => l.o.cost) + d3.sum(labels, (l, i) => d3.sum(labels.slice(0, i), m => pair(l, l.o, m, m.o)));
    for (const seed of labels.length > 1 ? [0, 2, 4, 6] : [0]) {
      labels.forEach((l, i) => { l.o = l.opts[(seed + i * 2) % l.opts.length]; });
      for (let pass = 0; pass < 4; pass++) for (const l of labels) {
        let c0 = Infinity, b = null; for (const o of l.opts) { const c = o.cost + d3.sum(labels, m => (m === l ? 0 : pair(l, o, m, m.o))); if (c < c0) c0 = c, b = o; } l.o = b;
      }
      const c = total(); if (c < best) best = c, pick = labels.map(l => l.o);
    }
    labels.forEach((l, i) => { l.o = pick[i]; });
    for (const l of labels) {
      const { o, tw, T1, T2, sz } = l, ln = c => {
        const e = svg('path', { d: `M0,0L${o.ex},${o.ey}H${o.ex + o.a * (tw + 8)}`, fill: 'none', 'stroke-linejoin': 'round' }); e.style.cssText = c; l.inner.insertBefore(e, T1); return e;
      }, halo = ln('stroke:var(--water);stroke-width:11px'), lead = ln(`stroke:${col(l.color)};stroke-width:4px`), tx = o.a > 0 ? o.ex + 6 : o.ex - tw - 6;
      T1.setAttribute('x', tx); T1.setAttribute('y', o.b < 0 ? o.ey - l.size * 0.24 - sz * 1.08 : o.ey + l.size * 0.98);
      if (T2) { T2.setAttribute('x', tx); T2.setAttribute('y', o.b < 0 ? o.ey - sz * 0.32 : o.ey + l.size * 0.98 + sz * 1.06); } const L = lead.getTotalLength();
      for (const q of [halo, lead]) { q.style.strokeDasharray = `${L} ${L}`; s.tl.fromTo(q, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.35, ease: 'move' }, l.t + 0.08); }
      const hide = o.a > 0 ? 'inset(-30% 100% -30% 0%)' : 'inset(-30% 0% -30% 100%)';
      [T1, T2].filter(Boolean).forEach((q, i) => s.tl.fromTo(q, { clipPath: hide }, { clipPath: 'inset(-30% -5% -30% -5%)', duration: 0.35, ease: 'enter' }, l.t + 0.24 + i * 0.12));
      if (l.dot) {
        const a = svg('circle', { r: 15, style: 'fill:var(--water)' }, l.inner), b = svg('circle', { r: 9.5, style: `fill:${col(l.color)}` }, l.inner);
        s.tl.fromTo([a, b], { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.22, ease: 'enter' }, l.t);
      }
      if (l.until !== Infinity) s.tl.to(l.inner, { opacity: 0, duration: 0.2, ease: 'exit' }, l.until);
    }
    last = '';
  });
  return api;
}

// ------------------------------------------------------------------------------------------------ calendar

const DAY = 864e5, MONTHS = 'January February March April May June July August September October November December'.split(' '), WEEK = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const dayOf = v => { const m = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/.exec(String(v)); return m ? Date.UTC(+m[1], (m[2] || 1) - 1, m[3] || 1) : NaN; };
const after = (t, n, step) => {
  const d = new Date(t); if (step === 'year') return Date.UTC(d.getUTCFullYear() + n, d.getUTCMonth(), 1); if (step === 'month') return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1);
  return t + n * DAY;
};

/** A date that moves: a tear-off pad or a split-flap board. One page or one flap per step, so the number of steps is the true one.
 *
 *    const c = calendarPages(s, { from: '1968-06-03' (or '1968-06', '1968'), x: 960, y: 500 (centre), w: 600 (flap: 1240), style: 'tear' | 'flap', step: 'day' | 'month' | 'year', at: 0 (it comes in), color: 'accent',
 *      tally: null | 'working days' (counts the steps next to it; the word working leaves out Saturday and Sunday), sfx: true });
 *    c.to('1968-06-10', 'five working days', { dur: null (0.42 s a page, at most 3.2 s) }).next('the next day');      // next(at, n = 1)
 *
 *  Up to 14 steps keep an even beat, more than that speed up and slow down again. Call to and next in the order of the film. c.dates lists the pages. */
export function calendarPages(s, { x = s.W / 2, y, w, from, style = 'tear', step = 'day', at = 0, color = 'accent', tally = null, sfx = true } = {}) {
  let cur = dayOf(from); if (Number.isNaN(cur)) { s.fail(`calendarPages: from must be a date such as "1968-06-03", not "${from}"`); cur = 0; } const flap = style === 'flap', tall = s.H > s.W; w ??= flap ? Math.min(1240, s.W - 160) : 600; y ??= s.H / 2 + (tally && tall && !flap ? 130 : -40);
  const list = [cur], times = [-1e9], api = {}, work = t => { const d = new Date(t).getUTCDay(); return d > 0 && d < 6; }, snd = (n, t, o) => { if (sfx) s.sfx(n, t, o); },
    idx = t => d3.bisectRight(times, t) - 1, count = [0], byWork = /work|business/i.test(tally || ''), t0 = s.at(at);
  const add = (when, d) => {
    if (when < times.at(-1) - 1e-6) s.fail(`calendarPages: the page for ${new Date(d).toISOString().slice(0, 10)} turns before the one in front of it. Call to() and next() in the order of the film`);
    count.push(count.at(-1) + (byWork ? +work(d) : 1)); times.push(when); list.push(d); cur = d;
  };
  api.next = (at, n = 1) => { const t = s.at(at); for (let i = 0; i < n; i++) { add(t + i * 0.42, after(cur, 1, step)); snd(flap ? 'key' : n > 1 ? 'paper-flip' : 'paper-tear', t + i * 0.42 + 0.06, { gain: -3 }); } return api; };
  api.to = (date, at, { dur, step: st = step } = {}) => {
    const goal = dayOf(date), t = s.at(at),
      N = st === 'day' ? Math.round((goal - cur) / DAY) : (new Date(goal).getUTCFullYear() - new Date(cur).getUTCFullYear()) * (st === 'year' ? 1 : 12) + (st === 'month' ? new Date(goal).getUTCMonth() - new Date(cur).getUTCMonth() : 0);
    if (!(N > 0)) { s.fail(`calendarPages: ${date} is not after ${new Date(cur).toISOString().slice(0, 10)}. Pages only turn forward`); return api; }
    const D = dur ?? Math.min(3.2, N * 0.42), start = cur, inv = p => (N <= 14 ? p : Math.acos(1 - 2 * p) / Math.PI); let lastS = -1;
    for (let i = 1; i <= N; i++) {
      const u = t + D * inv((i - 0.5) / N); add(u, i === N && st === 'day' ? goal : after(start, i, st));
      if (u - lastS > (flap ? 0.11 : 0.24)) { snd(flap ? 'key' : 'paper-flip', u + 0.06, { gain: N <= 14 ? -4 : -7, rate: 0.95 + noise(i) * 0.1 }); lastS = u; }
    }
    return api;
  };
  const parts = t => {
    const d = new Date(t), Y = d.getUTCFullYear(), M = d.getUTCMonth();
    return step === 'year' ? ['', String(Y), ''] : step === 'month' ? [String(Y), MONTHS[M].slice(0, 3), ''] : [`${MONTHS[M]} ${Y}`, String(d.getUTCDate()), WEEK[d.getUTCDay()]];
  };
  const pop = el => s.tl.fromTo(el, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'enter' }, t0);
  if (!flap) {      // the pad: a bound top, a page, and the pages that have just been torn off
    const h = w * 1.2, X = x - w / 2, Y = y - h / 2,
      root = place(div('tpad', `<div class="tpad-base"></div><div class="tpad-base"></div><div class="tpad-base"></div>`, s.world), { x: X, y: Y, w, h });
    root.style.setProperty('--u', w / 100 + 'px'); root.style.setProperty('--tone', col(color));
    [...root.children].forEach((b, i) => { b.style.transform = `translate(${(3 - i) * 3}px,${(3 - i) * 7}px)`; });
    const page = () => {
      const p = div('tpad-page ui', '<b></b><div class="tpad-n"></div><span></span>', root); p._i = -1; return p;
    }, sizes = {}, sizeOf = b => sizes[b] ??= (() => {
      const e = div('tpad-n', b, root); Object.assign(e.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', fontSize: '100px' });
      const v = Math.min(b.length > 3 ? 40 : b.length > 2 ? 46 : 62, w * 0.86 / e.scrollWidth * 1e4 / w); e.remove(); return v.toFixed(2);
    })(), fillPage = (p, i) => {
      if (p._i === i) return; p._i = i; const [a, b, c] = parts(list[i]); p.children[0].textContent = a || '\u00a0'; p.children[1].textContent = b; p.children[2].textContent = c || '\u00a0';
      p.children[1].style.fontSize = `calc(var(--u)*${sizeOf(b)})`; p.classList.toggle('tpad-off', step === 'day' && !work(list[i]));
    }, under = page(), top = page(), K = 9, air = d3.range(K).map(page), bind = div('tpad-bind', '<i></i><i></i>', root), F = 0.62;
    air.forEach((p, i) => { p.style.zIndex = 5 + i; }); bind.style.zIndex = 4;
    s.onFrame(t => {
      const i = idx(t); fillPage(top, i); under.style.display = 'none';
      for (let k = 0; k < K; k++) {
        const j = i - k, p = air[((j % K) + K) % K]; if (j < 1) { if (p._on !== false) { p.style.display = 'none'; p._on = false; } continue; } const f = (t - times[j]) / F, on = f >= 0 && f < 1;
        if (p._on !== on) { p.style.display = on ? '' : 'none'; p._on = on; } if (!on) continue; fillPage(p, j - 1); p.style.zIndex = 20 + ((K - k) % K);
        const r = noise(j, 2), dir = tally && !tall ? -1 : noise(j, 5) > 0.42 ? 1 : -1, peel = clamp(f / 0.24), go = clamp((f - 0.16) / 0.84), dx = dir * (40 * peel + (420 + r * 420) * go),
          dy = 26 * peel * peel + (s.H * 1.15) * go * go - 60 * go, rot = dir * (5 * peel + (26 + r * 46) * go);
        p.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(1 + 0.05 * peel).toFixed(3)})`;
        p.style.transformOrigin = dir > 0 ? '0 0' : '100% 0';
      }
    });
    api.el = root; pop(root);
  } else {        // the board: each character is a pair of flaps, and only the characters that change will fall
    const fields = step === 'year' ? [4] : step === 'month' ? [3, 4] : [2, 3, 4], word = t => {
      const d = new Date(t), Y = String(d.getUTCFullYear()), M = MONTHS[d.getUTCMonth()].slice(0, 3).toUpperCase();
      return step === 'year' ? Y : step === 'month' ? M + Y : String(d.getUTCDate()).padStart(2, '0') + M + Y;
    }, n = d3.sum(fields), gapB = 0.42, cw = w / (n * 1.06 + (fields.length - 1) * gapB), ch = cw * 1.5, root = place(div('flap ui', '', s.world), { x: x - w / 2, y: y - ch / 2, w, h: ch });
    root.style.setProperty('--fs', ch * 0.86 + 'px'); let X = 0; const cells = [];
    fields.forEach(m => {
      for (let i = 0; i < m; i++) {
        const c = place(div('flap-c', '<div class="flap-h flap-t"><span></span></div><div class="flap-h flap-b"><span></span></div><div class="flap-h flap-t flap-m"><span></span></div><div class="flap-h flap-b flap-m"><span></span></div><i></i>', root), { x: X, y: 0, w: cw, h: ch });
        cells.push(c); X += cw * 1.06;
      }
      X += cw * gapB;
    });
    const set = (e, v) => { if (e._v !== v) { e._v = v; e.firstChild.textContent = v; } }, vis = (e, on) => { if (e._o !== on) { e._o = on; e.style.display = on ? '' : 'none'; } };
    s.onFrame(t => {
      const i = idx(t), now = word(list[i]), was = i > 0 ? word(list[i - 1]) : now, gap = i + 1 < times.length ? times[i + 1] - times[i] : 9, d = Math.min(0.24, gap * 0.92);
      cells.forEach((c, k) => {
        const [T, B, FT, FB] = c.children, u = clamp((t - times[i] - (gap > 0.3 ? (k % 3) * 0.018 : 0)) / d), f = was[k] === now[k] ? 1 : u; set(T, now[k]); set(B, f < 1 ? was[k] : now[k]);
        const a = f * f; vis(FT, f > 0 && a < 0.5 || (f === 0 && was[k] !== now[k])); vis(FB, a >= 0.5 && f < 1);
        if (FT._o) { set(FT, was[k]); FT.style.transform = `perspective(900px) rotateX(${(-a * 180).toFixed(1)}deg)`; FT.style.filter = `brightness(${(1 - a * 0.7).toFixed(2)})`; }
        if (FB._o) { set(FB, now[k]); FB.style.transform = `perspective(900px) rotateX(${(180 - a * 180).toFixed(1)}deg)`; }
      });
    });
    api.el = root; pop(root);
  }
  if (tally) {
    const el = div('tpad-tally', `<b>0</b><span>${tally}</span>`, s.world), mid = flap || tall;
    s.after(() => { place(el, mid ? { x: 0, y: flap ? y + w * 0.13 : y - w * 0.6 - 84 - el.offsetHeight, w: s.W } : { x: x + w * 0.62, y: y - 190 }); if (mid) el.style.textAlign = 'center'; });
    s.tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 }, t0 + 0.3);
    s.onFrame(t => {
      const n = count[idx(t)]; if (el._n !== n) { el._n = n; el.children[0].textContent = n; el.children[1].textContent = n === 1 ? tally.replace(/s$/, '') : tally; }
    });
    api.tally = el;
  }
  api.dates = list; return api;
}

// ------------------------------------------------------------------------------------------------ timeline wall

/** Years as a strip on which periods are painted. Each period also gets a row of boxes, one box a day, and in the race one token a row crosses them:
 *  all leave together and move at the same speed, so five days take five times as long as one.
 *
 *    const w = timelineWall(s, { x: 96, y: 60, w: 1728, from: 1968, to: 2026.9, unit: 'day', color: 'accent', at: 0, lane: 128 (height of a row), rows: true, today: 'today' | null, sfx: true, periods: [
 *      { id: 't5', name: 'T+5', from: 1968, to: 1995, days: 5 }, { id: 't3', name: 'T+3', from: 1995, to: 2017, days: 3, label: null (instead of "3 days") }, ...] });      // days 0: the same day
 *    w.paint('t5', 'until 1995').paint('t3', 'then three').race('watch them race', { day: 0.8, ids: null });      // day: seconds of film for one day
 *
 *  Years may have decimals (2024.4 is the end of May 2024). w.x(year) gives the place of a year on the strip. */
export function timelineWall(s, { x, y, w, from, to, periods = [], unit = 'day', color = 'accent', at = 0, lane, rows = true, today = 'today', sfx = true } = {}) {
  const tall = s.H > s.W; x ??= tall ? 64 : 96; w ??= s.W - 2 * x; y ??= tall ? 250 : 60; lane ??= tall ? 200 : Math.min(140, (s.H - 150 - y - 400) / Math.max(1, periods.length));
  const L = svg('svg', { width: s.W, height: s.H, class: 'twall' }, s.world), t0 = s.at(at), snd = (n, t, o) => { if (sfx) s.sfx(n, t, o); }, X = v => x + (v - from) / (to - from) * w, by = y + 142,
    bh = tall ? 96 : 84, n = periods.length;
  const shade = i => `color-mix(in oklab,${col(color)} ${(100 - 58 * i / Math.max(1, n - 1)).toFixed(0)}%,var(--bg))`,
    T = (str, X, Y, size, anchor = 'start', fill = 'var(--ink)', wt = 700, parent = L) => {
      const e = svg('text', { x: X, y: Y, 'text-anchor': anchor, style: `font:${wt} ${size}px var(--f-body);fill:${fill};font-variant-numeric:tabular-nums` }, parent); e.textContent = str; return e;
    };
  const base = svg('rect', { x, y: by, width: w, height: bh, style: 'fill:var(--line)' }, L); s.tl.fromTo(base, { attr: { width: 0 } }, { attr: { width: w }, duration: 0.7, ease: 'move' }, t0);
  d3.range(Math.ceil(from / 10) * 10, to, 10).forEach((v, i) => {
    const k = svg('path', { d: `M${X(v)},${by}V${by + bh}`, style: 'stroke:var(--bg)', 'stroke-width': 3 }, L); s.tl.fromTo(k, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 + 0.2 + i * 0.05);
  });
  const unitName = u => `${u} ${unit}${u === 1 ? '' : 's'}`, endOf = p => p.label ?? (p.days ? unitName(p.days) : `same ${unit}`), wide = (strs, size, wt) => Math.max(...strs.map(q => {
    const e = T(q, 0, 0, size, 'start', 'none', wt), v = e.getComputedTextLength(); e.remove(); return v;
  }));
  const max = Math.max(1, ...periods.map(p => p.days || 0)), lx = tall ? x : x + Math.max(180, wide(periods.map(p => p.name), 60, 800) + 54),
    W = x + w - lx - (tall ? 0 : wide(periods.filter(p => p.days > max * 0.7 || p.days === max).map(endOf).concat(''), 54, 700) + 62), slot = W / max, Y0 = by + bh + (tall ? 210 : 166),
    rowY = i => Y0 + (tall ? 60 : 34) + i * lane, box = Math.min(76, lane * 0.6);
  // names above the strip, on two levels when they would touch; the year each one began below it
  const P = {}, size = tall ? 56 : 64; let lastR = -1e9, hiWas = false, low = null;
  periods.forEach((p, i) => {
    if (!(p.to > p.from)) s.fail(`timelineWall: period "${p.name}" ends before it starts`);
    const a = X(Math.max(from, p.from)), b = X(Math.min(to, p.to)), g = svg('g', { visibility: 'hidden' }, L),
      r = svg('rect', { x: a, y: by, width: Math.max(2, b - a - 3), height: bh, style: `fill:${shade(i)}` }, g), top = svg('g', {}, g), nm = T(p.name, 0, 0, size, 'middle', 'var(--ink)', 800, top),
      tw = nm.getComputedTextLength(), c = clamp((a + b) / 2, x + tw / 2, x + w - tw / 2), hi = c - tw / 2 < lastR + 16 && !hiWas, ty = by - 24 - (hi ? size * 1.04 : 0);
    nm.setAttribute('x', c); nm.setAttribute('y', ty);
    if (hi) {      // a line down to its own piece of the strip, and the name before it steps aside if the line would run through it
      const at = (a + b) / 2; svg('path', { d: `M${at},${ty + 12}V${by - 6}`, style: 'stroke:var(--ink)', 'stroke-width': 4 }, top); if (low && low.c + low.tw / 2 > at - 12) low.nm.setAttribute('x', at - 12 - low.tw / 2);
    } else low = { nm, c, tw };
    lastR = c + tw / 2; hiWas = hi;
    const Q = P[p.id ?? p.name] = { p, i, a, b, r, g, top, runs: [], days: p.days || 0 }; if (!rows) return;
    const Y = rowY(i), R = Q.row = svg('g', { visibility: 'hidden' }, L), cells = Q.days ? d3.range(Q.days).map(k => [lx + k * slot, slot - 8]) : [[lx, Math.min(34, slot * 0.14)]];
    T(p.name, x, tall ? Y - box / 2 - 20 : Y + 21, 60, 'start', 'var(--ink)', 800, R);
    Q.cells = cells.map(([X, w]) => svg('rect', { x: X, y: Y - box / 2, width: w, height: box, style: 'fill:var(--line)' }, R)); const fill = svg('g', {}, R), id = `tw-${s.id}-${x | 0}-${y | 0}-${i}`;
    const cp = svg('clipPath', { id }, R); cells.forEach(([X, w]) => svg('rect', { x: X, y: Y - box / 2, width: w, height: box }, cp)); fill.setAttribute('clip-path', `url(#${id})`);
    Q.bar = svg('rect', { x: lx, y: Y - box / 2, width: 0, height: box, style: `fill:${shade(i)}` }, fill);
    Q.end = T(endOf(p), tall ? x + w : lx + (Q.days ? Q.days * slot : 34) + 34, tall ? Y - box / 2 - 20 : Y + 19, 54, tall ? 'end' : 'start', 'var(--ink)', 700, R); Q.end.style.opacity = 0;
    const k = Q.tok = svg('g', { opacity: 0 }, R); svg('circle', { r: box * 0.55, style: 'fill:var(--bg)' }, k); svg('circle', { r: box * 0.46, style: 'fill:var(--ink)' }, k);
    svg('path', { d: 'M-12,1L-4,10L13,-9', fill: 'none', style: 'stroke:var(--bg)', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, k); Q.Y = Y;
  });
  const years = {}; let lastX = -1e9;
  [from, ...periods.map(p => p.from).filter(v => v > from)].forEach((v, i) => {
    const e = T(String(Math.floor(v)), i ? X(v) : x, by + bh + 54, 46, i ? 'middle' : 'start', 'var(--ink-2)', 600), tw = e.getComputedTextLength(),
      l = i ? Math.min(X(v), x + w - tw / 2) - tw / 2 : x;
    if (i) e.setAttribute('x', l + tw / 2); if (l < lastX + 14) { e.setAttribute('y', by + bh + 104); lastX = -1e9; } else lastX = l + tw; years[v] = e; e.style.visibility = 'hidden';
  });
  s.tl.set(years[from], { visibility: 'inherit' }, t0 + 0.2);
  const api = { el: L, x: X, rows: P,
    paint(id, at, { dur } = {}) {
      const q = P[id]; if (!q) { s.fail(`timelineWall: no period "${id}"`); return api; } const t = s.at(at), d = dur ?? clamp((q.b - q.a) / 900, 0.35, 1);
      s.tl.set(q.g, { visibility: 'inherit' }, t).fromTo(q.r, { attr: { width: 0 } }, { attr: { width: Math.max(2, q.b - q.a - 3) }, duration: d, ease: 'none' }, t).fromTo(q.top, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: 'enter' }, t + 0.06);
      if (years[q.p.from]) s.tl.set(years[q.p.from], { visibility: 'inherit' }, t); snd('slide', t + 0.06, { gain: -3 });
      if (q.row) {
        s.tl.set(q.row, { visibility: 'inherit' }, t + 0.35).fromTo(q.row, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t + 0.35);
        q.cells.forEach((c, k) => s.tl.fromTo(c, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.22, ease: 'enter' }, t + 0.4 + k * 0.1));
      }
      return api;
    },
    /** One token a row, all from the same moment and at the same speed. day: seconds of film for one day. */
    race(at, { day = 0.8, ids } = {}) {
      const t = s.at(at), Q = (ids || Object.keys(P)).map(k => P[k]).filter(q => q && q.row), far = Math.max(...Q.map(q => q.days));
      Q.forEach(q => {
        const T1 = t + q.days * day; if (!q.runs.length) s.tl.fromTo(q.tok, { attr: { opacity: 0 } }, { attr: { opacity: 1 }, duration: 0.2 }, t - 0.4);
        else s.tl.set(q.end, { opacity: 0 }, t - 0.4); s.tl.fromTo(q.end, { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: false }, T1 + 0.08); snd(q.days === far ? 'ding' : 'confirm', T1, { gain: q.days === far ? -2 : -6 });
      });
      for (let k = 0; k < far; k++) if (!Q.some(q => q.days === k)) snd('tick', t + k * day, { gain: -4 }); for (const q of Q) q.runs.push({ t, day });
      if (!api.racing) s.onFrame(u => {
        for (const q of Object.values(P)) {
          if (!q.runs.length) continue; const { t, day } = q.runs.findLast(r => r.t - 0.4 <= u) || q.runs[0], T1 = t + q.days * day, v = clamp((u - t) / day, 0, q.days), X1 = lx + v * slot - (v > 0 && v === q.days ? 8 : 0), done = u >= T1 && u >= t, land = clamp((u - T1) / 0.28),
            k = done && land < 1 ? 1 + 0.2 * Math.sin(land * Math.PI) : 1;
          q.bar.setAttribute('width', Math.max(0, X1 - lx + (done && !q.days ? 40 : 0)).toFixed(1));
          q.tok.setAttribute('transform', `translate(${(X1 + (q.days ? 0 : 17)).toFixed(1)},${q.Y}) scale(${k.toFixed(3)})`); q.tok.lastChild.style.opacity = done ? 1 : 0;
          if (!tall) q.end.setAttribute('x', X1 + (q.days ? 60 : 78));
        }
      });
      api.racing = true; return api;
    },
  };
  if (today) {
    const e = T(today, x + w, by + bh + 54, 46, 'end', 'var(--ink-2)', 600), c = e.getBBox();
    if (Object.values(years).some(v => { const b = v.getBBox(); return b.x + b.width > c.x - 14 && Math.abs(b.y - c.y) < 10; })) e.remove();
    else s.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 + 0.6);
  }
  s.after(() => {
    for (const q of Object.values(P)) if (q.g.getAttribute('visibility') === 'hidden') q.g.removeAttribute('visibility'), q.g.style.visibility = 'hidden';
    for (const q of Object.values(P)) if (q.row) { q.row.removeAttribute('visibility'); q.row.style.visibility = 'hidden'; }
  });
  return api;
}

// ------------------------------------------------------------------------------------------------ queue

/** Work comes in at one rate and goes out at another, and what is left over piles up. The number is worked out from the rates for any moment, never counted up.
 *
 *    const q = queue(s, { x: 0, y: 0, w: s.W, h: s.H (its box: give two queues half a frame each), in: 12, out: 9, per: 'day', tick: 0.6 (seconds of film for one day), unit: 'orders',
 *      at: 0 (the belts start), start: 0 (waiting at the start), kind: 'paper' | 'order' | 'mail' | 'token' | 'person', each: null (how many one drawn sheet stands for, picked so that the belt stays readable),
 *      server: 'clerk' | 'agent', name: 'Clerks' | 'Agent', waiting: 'Waiting', clock: true (Day 1, Day 2), size: 1 (scale of the drawing), note: null (28 px line: say here that the figures are made up; it adds what one sheet stands for when that is more than one), sfx: true | 'busy' (a sound for every piece) });
 *    q.rate(null, 14, 'they caught up').server('agent', '#agent', 'Agent');      // rate(in, out, at): null keeps a rate. server(kind, at, name)
 *
 *  q.value(4.2) is the number waiting at 4.2 s, q.count its element, q.spot(4.2) the { x, y } of the top of the newest pile for a camera move or an arrow, q.each what one sheet stands for. */
export function queue(s, { x = 0, y = 0, w = s.W, h = s.H, in: inn = 12, out = 9, per = 'day', tick = 0.6, unit = 'orders', at = 0, start = 0, kind = 'paper', each, server = 'clerk', name, waiting = 'Waiting', clock = true, size = 1, note = null, sfx = true } = {}) {
  const tall = w / h < 1.25, t0 = s.at(at), F = tall ? clamp(w / 1080, 0.5, 1) : Math.min(w / 1920, h / 1080), K = size * F * (tall ? 0.8 : 1), O = tall ? [w * 0.306, h * 0.5885] : [w * 0.432, h * 0.5556], CA = 0.866, SA = 0.44;
  const cv = document.createElement('canvas'), dpr = window.devicePixelRatio || 1, g = (cv.width = w * dpr, cv.height = h * dpr, cv.getContext('2d')); s.world.appendChild(place(cv, { x, y, w, h }));
  const XL = -O[0] / (CA * K) - 160, XR = (w - O[0]) / (CA * K) + 160;      // the belts are filled as far as the edge of the box
  const segs = [{ t: t0, i: inn, o: out }], hosts = [{ t: -9, kind: server, name: name ?? (server === 'agent' ? 'Agent' : 'Clerks') }]; let pieces = [], arr = [], dep = [], EA = 1, cap = 40, TH = 6, dirty = true;
  if (inn < 0 || out < 0 || start < 0) s.fail('queue: rates and start cannot be below zero');
  // The sums. Between two changes everything is a straight line, so the number waiting is exact at any time.
  const build = () => {
    dirty = false; pieces = []; let A = 0, D = 0;
    segs.sort((a, b) => a.t - b.t).forEach((g, k) => {
      const end = segs[k + 1]?.t ?? Infinity, a = g.i / tick, o = g.o / tick, B = start + A - D; let t = g.t;
      const push = (t, a, d) => pieces.push({ t, A, D, a, d }), go = dt => { A += pieces.at(-1).a * dt; D += pieces.at(-1).d * dt; }; if (a >= o) push(t, a, o);
      else if (B > 1e-9) { push(t, a, o); const tz = t + B / (o - a); if (tz < end) { go(tz - t); t = tz; push(t, a, a); } } else push(t, a, a); if (end < Infinity) go(end - t);
    });
    const top = Math.max(...pieces.map(p => Math.max(p.a, p.d))), T = s.dur + 1 - XL / 430, peak = Math.max(start, ...pieces.map(p => value(p.t)), value(s.dur)), nice = v => {
      if (v <= 1) return 1; const e = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map(m => m * e).find(m => m >= v);
    };
    EA = each ?? nice(Math.max(top / (kind === 'person' ? 6 : 16), peak / (kind === 'person' ? 40 : 420)));
    if (foot) foot.textContent = note + (EA > 1 ? `${/[.!?]$/.test(note) ? '' : '.'} One ${{ paper: 'sheet', order: 'slip', mail: 'envelope', token: 'coin', person: 'figure' }[kind]} stands for ${fmt.int(EA)} ${unit}` : '');
    TH = kind === 'token' ? 13 : clamp(1150 / Math.max(1, peak / EA), 5.2, 21); cap = Math.max(Math.round(228 / TH), Math.ceil(peak / EA / 6)); num.style.fontSize = 232 * F + 'px';
    num.textContent = fmt.int(peak); const wide = num.scrollWidth, room = tall ? w - 2 * mx : 800 * F; if (wide > room) num.style.fontSize = Math.floor(232 * F * room / wide) + 'px'; num._v = null;
    const S0 = Math.round(start / EA), when = (n, f, r) => {
      for (let i = 0; i < pieces.length; i++) { const p = pieces[i], e = pieces[i + 1]; if (p[r] > 0 && (!e || e[f] >= n - 1e-9)) return p.t + (n - p[f]) / p[r]; } return Infinity;
    };
    arr = d3.range(S0).map(() => -1e6); dep = []; for (let k = S0; k < 6000; k++) { const t = when((k + 1 - S0) * EA, 'A', 'a'); if (t > T) break; arr.push(t); }
    for (let k = 0; k < 6000; k++) { const t = when((k + 1) * EA, 'D', 'd'); if (t > T) break; dep.push(t); }
  };
  const stat = t => {
    let p = null; for (const q of pieces) if (q.t <= t) p = q; if (!p) return [0, 0]; return [p.A + p.a * (t - p.t), p.D + p.d * (t - p.t)];
  }, value = t => { const [A, D] = stat(t); return Math.max(0, start + A - D); };

  // The drawing: a plain oblique view, three tones to a solid and no outlines but the edges of paper.
  const P = (X, Y, Z = 0) => [O[0] + (X - Y) * CA * K, O[1] + (X + Y) * SA * K - Z * K], C = {},
    tone = (n, v, k = 0) => (C[n] = plain(k ? `color-mix(in oklab,${rgb(v, s.world)},black ${k}%)` : rgb(v, s.world))), css = getComputedStyle(s.world);
  const paper = css.getPropertyValue('--paper').trim() || '#fffefa';
  const top3 = (n, v, a = 13, b = 25) => { tone(n + 0, v); tone(n + 1, v, a); tone(n + 2, v, b); }; top3('paper', kind === 'mail' ? 'color-mix(in oklab,#e9d9b4 60%,' + paper + ')' : paper, 14, 27);
  top3('belt', 'color-mix(in oklab,var(--ink) 66%,var(--bg))', 22, 38); top3('host', 'var(--accent)', 20, 36); top3('desk', 'color-mix(in oklab,var(--ink) 30%,var(--bg))', 14, 26);
  top3('coin', 'var(--c4)', 18, 34); top3('man', 'var(--c1)', 0, 22); tone('ink', 'var(--ink)'); tone('floor', 'var(--surface)'); tone('good', 'var(--good)');
  tone('skin', 'color-mix(in oklab,var(--c1) 18%,var(--bg))'); tone('acc', 'var(--accent)');
  const poly = (pts, c) => {
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = c; g.fill();
  }, line = (pts, c, w) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = w * K; g.stroke(); };
  const solid = (X0, Y0, X1, Y1, Z0, Z1, n) => {
    poly([P(X0, Y1, Z0), P(X1, Y1, Z0), P(X1, Y1, Z1), P(X0, Y1, Z1)], C[n + 1]); poly([P(X1, Y0, Z0), P(X1, Y1, Z0), P(X1, Y1, Z1), P(X1, Y0, Z1)], C[n + 2]);
    poly([P(X0, Y0, Z1), P(X1, Y0, Z1), P(X1, Y1, Z1), P(X0, Y1, Z1)], C[n + 0]);
  };
  const SW = 66, SD = 86, turn = k => (noise(k, 7) - 0.5) * 0.2, off = k => [(noise(k, 3) - 0.5) * 11, (noise(k, 5) - 0.5) * 13];
  const corner = (X, Y, r, a, b) => { const c = Math.cos(r), n = Math.sin(r); return [X + a * c - b * n, Y + a * n + b * c]; };
  /** One sheet, envelope or coin at a place on the floor plan. full draws what is printed on it. */
  const sheet = (X, Y, Z, r, full, ok) => {
    const th = TH;
    if (kind === 'token') {
      const [cx, cy] = P(X, Y, Z), R = 62 * K; g.fillStyle = C.coin2; g.beginPath(); g.ellipse(cx, cy, R, R * 0.51, 0, 0, Math.PI); g.lineTo(cx - R, cy - th * K);
      g.ellipse(cx, cy - th * K, R, R * 0.51, 0, Math.PI, 0, true); g.fill(); g.fillStyle = ok ? C.good : C.coin0; g.beginPath(); g.ellipse(cx, cy - th * K, R, R * 0.51, 0, 0, 7); g.fill();
      if (full) {
        g.strokeStyle = C.coin1; g.lineWidth = 5 * K; g.beginPath(); g.ellipse(cx, cy - th * K, R * 0.7, R * 0.36, 0, 0, 7); g.stroke();
      } else { g.strokeStyle = C.coin1; g.lineWidth = 1.6; g.beginPath(); g.ellipse(cx, cy - th * K, R, R * 0.51, 0, 0, Math.PI); g.stroke(); }
      return;
    }
    const q = [[-SW, -SD], [SW, -SD], [SW, SD], [-SW, SD]].map(([a, b]) => corner(X, Y, r, a, b)), lo = q.map(c => P(c[0], c[1], Z)), hi = q.map(c => P(c[0], c[1], Z + th));
    poly([lo[3], lo[2], hi[2], hi[3]], C.paper1); poly([lo[1], lo[2], hi[2], hi[1]], C.paper2); poly(hi, C.paper0); line([lo[3], lo[2], lo[1]], 'rgba(20,18,12,.42)', 1.2);
    for (let z = 5; z < th - 3; z += 5) line([lo[3], lo[2], lo[1]].map(c => [c[0], c[1] - z * K]), 'rgba(20,18,12,.17)', 1);
    if (!full) return;
    const on = (a, b) => P(...corner(X, Y, r, a, b), Z + th), L = (a, b, c, d, col, w) => line([on(a, b), on(c, d)], col, w), soft = 'rgba(20,18,12,.36)'; line([...hi, hi[0]], 'rgba(20,18,12,.22)', 1.2);
    if (kind === 'mail') { L(-SW, -SD, 6, 0, soft, 2.4); L(-SW, SD, 6, 0, soft, 2.4); }
    else {
      if (kind === 'order') poly([on(-SW, -SD), on(SW, -SD), on(SW, -SD + 30), on(-SW, -SD + 30)], C.acc); else L(-SW + 16, -SD + 24, 8, -SD + 24, 'rgba(20,18,12,.6)', 8);
      for (let i = 0; i < 5; i++) L(-SW + 16, -SD + 50 + i * 19, SW - (i === 4 ? 62 : 16 + noise(i, 3) * 14), -SD + 50 + i * 19, soft, 5);
    }
    if (!ok) return;
    const [cx, cy] = on(30, 30); g.fillStyle = C.good; g.beginPath(); g.ellipse(cx, cy, 40 * K, 21 * K, 0, 0, 7); g.fill();
    line([[cx - 14 * K, cy], [cx - 3 * K, cy + 7 * K], [cx + 15 * K, cy - 8 * K]], '#fff', 6);
  };
  const man = (X, Y, Z, n = 'man', h = 1) => {
    const [cx, cy] = P(X, Y, Z), u = K * h, w = 31 * u, H = 78 * u;
    const body = () => {
      g.beginPath(); g.ellipse(cx, cy, w, w * 0.5, 0, 0, Math.PI); g.lineTo(cx - w * 0.82, cy - H * 0.72);
      g.bezierCurveTo(cx - w * 0.8, cy - H * 1.05, cx + w * 0.8, cy - H * 1.05, cx + w * 0.82, cy - H * 0.72); g.closePath();
    };
    g.fillStyle = n === 'good' ? C.good : C.man0; body(); g.fill(); g.save(); body(); g.clip(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(cx + w * 0.22, cy - H * 1.2, w, H * 1.8); g.restore();
    g.fillStyle = C.skin; g.beginPath(); g.arc(cx, cy - H * 1.13, 22 * u, 0, 7); g.fill(); g.strokeStyle = n === 'good' ? C.good : C.man0; g.lineWidth = 4 * u; g.beginPath();
    g.arc(cx, cy - H * 1.13, 20 * u, 0, 7); g.stroke();
  };

  const V = 430, HOP = 0.42, ZB = 46, X0 = -205, X1 = 330, X2 = 470, SPOT = d3.range(3).flatMap(r => d3.range(3).map(c => [-70 + c * 152, -14 - r * 196])), M = SPOT.length, far = X0 - 70 - XL;
  const belt = (a, b, t) => {
    solid(a, -104, b, 104, 0, ZB, 'belt'); const gap = 84, ph = ((V * Math.max(0, t - t0)) % gap + gap) % gap; g.save(); g.beginPath();
    [P(a, -104, ZB), P(b, -104, ZB), P(b, 104, ZB), P(a, 104, ZB)].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.clip();
    for (let X = a + ph - gap; X < b + gap; X += gap) line([P(X, -104, ZB), P(X, 104, ZB)], C.belt1, 5); g.restore();
  };
  const hostAt = t => { let i = 0; hosts.forEach((h, k) => { if (h.t <= t) i = k; }); return i; }, drawHost = (h, t, beat, part) => {
    if (h.kind === 'agent') {
      if (part !== 'front') solid(X1, -122, X2, -84, 0, 236, 'desk'); if (part === 'back') return; solid(X1 - 8, -126, X2 + 8, 126, 150, 256, 'host'); solid(X1, 84, X2, 122, 0, 150, 'desk');
      const [a, b] = P((X1 + X2) / 2, 126, 203); g.save(); g.transform(CA, SA, 0, 1, a, b); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect(-46 * K, -22 * K, 92 * K, 44 * K, 10 * K);
      g.fill(); g.fillStyle = C.host2; for (const e of [-20, 20]) { g.beginPath(); g.ellipse(e * K, 0, 8 * K, (beat > 0.5 ? 3 : 10) * K, 0, 0, 7); g.fill(); } g.restore();
    } else { man((X1 + X2) / 2 + 4, -150, 34 - beat * 8, 'man', 1.5); solid(X1 - 6, -104, X2 + 6, 104, 0, ZB + 34, 'desk'); }
  };
  const spot = k => SPOT[Math.floor(k / cap) % M], slotZ = (k, D) => { const m = Math.floor(k / cap); return (k - m * cap - Math.max(0, D - m * cap)) * TH; },
    bump = (list, t, d) => { const i = d3.bisectRight(list, t) - 1; return i < 0 ? 0 : 1 - clamp((t - list[i]) / d); };
  const L8 = 8, place8 = q => {
    const f = Math.floor(q), at = i => {
      const r = Math.floor(i / L8), c = i - r * L8; return [250 - (r % 2 ? L8 - 1 - c : c) * 84, -r * 112];
    }, a = at(Math.max(0, f)), b = at(Math.max(0, f + 1)), e = q - f;
    return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  };
  const draw = t => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const nA = d3.bisectRight(arr, t), nD = d3.bisectRight(dep, t), hi = hostAt(t), now = hosts[hi], sw = hi > 0 ? clamp((t - now.t) / 0.7) : 1;
    poly([P(-2400, -150), P(X1 + 230, -150), P(X1 + 230, 150), P(-2400, 150)], C.floor); poly([P(-190, -930), P(X1 - 10, -930), P(X1 - 10, 150), P(-190, 150)], C.floor);
    poly([P(X1 - 40, -150), P(2600, -150), P(2600, 150), P(X1 - 40, 150)], C.floor);
    if (kind === 'person') {
      const eD = nD > 0 ? ease('inout')(clamp((t - dep[nD - 1]) / Math.min(0.3, (dep[nD] ?? 1e9) - dep[nD - 1]))) : 0, Dn = nD > 0 ? nD - 1 + eD : 0, list = [], T = 1.5;
      for (let k = nD; k < arr.length && arr[k] - T < t; k++) {
        const q = place8(k - Dn), e = arr[k] < -1e5 ? 1 : ease('move')(clamp((t - arr[k] + T) / T)), moving = e < 1 || (eD > 0 && eD < 1), X = lerp(Math.max(-1500, XL), q[0], e), Y = q[1];
        list.push([X + Y, () => man(X, Y, moving ? Math.abs(Math.sin(t * 9 + k)) * 6 : 0)]);
      }
      for (let k = Math.max(0, nD - 40); k < nD; k++) {
        const u = t - dep[k], X = X1 - 60 + Math.min(1, u / 0.4) * 170 + Math.max(0, u - 0.8) * 330;
        if (X < XR) list.push([X, () => man(X, 0, Math.abs(Math.sin(t * 9 + k)) * 6, u > 0.7 ? 'good' : 'man')]);
      }
      list.push([X1 + 60, () => { solid(X1 + 46, -190, X1 + 120, -64, 0, 104, 'desk'); man(X1 + 84, -230, 0, 'man', 1.12); }]); list.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); return;
    }
    belt(-2400, X0, t);
    for (let k = Math.min(arr.length - 1, d3.bisectRight(arr, t + HOP + far / V)); k >= 0 && arr[k] > t + HOP; k--) {
      const X = X0 - 70 - V * (arr[k] - HOP - t), [a, b] = off(k); if (X > XL) sheet(X, b, ZB, turn(k) * 1.6, true);
    }
    belt(X2, 2600, t);
    const todo = [];
    for (let m = Math.floor(nD / cap); m <= Math.floor(Math.max(0, nA - 1) / cap) && nA > nD; m++) {
      const lo = Math.max(m * cap, nD), up = Math.min((m + 1) * cap, nA); if (up <= lo) continue; const [X, Y] = SPOT[m % M];
      todo.push([X + Y, () => {
        const H = up - lo;
        if (kind === 'token') {
          const [cx, cy] = P(X + 20, Y + 20); g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.ellipse(cx, cy, 66 * K, 35 * K, 0, 0, 7); g.fill();
        } else poly([P(X - SW, Y + SD), P(X + SW, Y + SD), P(X + SW, Y - SD), P(X + SW + 26 + H * 0.5, Y - SD + 10), P(X + SW + 26 + H * 0.5, Y + SD + 16), P(X - SW + 26, Y + SD + 16)], 'rgba(0,0,0,.13)');
        for (let k = lo; k < up; k++) { const [a, b] = off(k); sheet(X + a, Y + b, (k - lo) * TH, turn(k), k === up - 1); }
      }]);
    }
    // Paper on its way out. A clerk works on top of the desk. The agent is a tunnel: a sheet comes down in front of it, goes in behind the lid and leaves on the other side.
    const agent = now.kind === 'agent', TH0 = agent ? 0.42 : 0.34, deskZ = agent ? ZB : ZB + 34, beat = bump(dep, t - TH0, 0.16);
    const leaving = () => {
      for (let k = Math.max(0, d3.bisectLeft(dep, t - TH0)); k < nD; k++) {
        const p = (t - dep[k]) / TH0, [X, Y] = spot(k), n = d3.bisectRight(arr, dep[k]), Z = Math.max(0, (Math.min((Math.floor(k / cap) + 1) * cap, n) - k - 1) * TH); if (p >= 1) continue;
        if (!agent) { sheet(lerp(X, X1 + 70, p), lerp(Y, 0, p), lerp(Z, deskZ, p) + Math.sin(p * Math.PI) * 90, turn(k), true); continue; }
        const q = clamp(p / 0.62), r = clamp((p - 0.62) / 0.38), e = q * q * (3 - 2 * q); sheet(lerp(X, X1 - 92, e) + r * 170, lerp(Y, 0, e), lerp(Z, ZB, e) + Math.sin(q * Math.PI) * 60, turn(k) * (1 - q), true);
      }
    };
    const gone = () => {
      for (let k = Math.max(0, d3.bisectLeft(dep, t - TH0 - 0.2 - XR / V)); k < nD; k++) {
        const u = t - dep[k] - TH0, X = X1 + 70 + V * Math.max(0, u - 0.1), [, b] = off(k); if (u >= 0) sheet(X, b * 0.6, X > X2 + 20 ? ZB : deskZ, turn(k), true, u > 0.06);
      }
    };
    if (sw < 1) todo.push([(X1 + X2) / 2 - 60, () => {
      const up = ease('exit')(clamp(sw / 0.5)), down = 1 - ease('out')(clamp((sw - 0.4) / 0.6)); g.save(); g.translate(0, -up * h * 0.9); drawHost(hosts[hi - 1], t, 0); g.restore();
      if (sw > 0.4) { g.save(); g.translate(0, -down * h * 0.8); drawHost(now, t, 0); g.restore(); }
    }]);
    else if (agent) todo.push([(X1 + X2) / 2 - 60, () => drawHost(now, t, beat, 'back')]); else todo.push([(X1 + X2) / 2 - 60, () => drawHost(now, t, beat)]);
    todo.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); if (agent) leaving(); gone(); if (agent && sw >= 1) drawHost(now, t, beat, 'front');
    for (let k = nA; k < arr.length && arr[k] <= t + HOP; k++) {
      const p = 1 - (arr[k] - t) / HOP, [X, Y] = spot(k), [a, b] = off(k), Z = slotZ(k, nD);
      sheet(lerp(X0 - 70, X + a, p), lerp(b, Y + b, p), lerp(ZB, Z, p) + Math.sin(p * Math.PI) * (70 + Math.max(0, Z - ZB) * 0.35), turn(k), true);
    }
    if (!agent) leaving();
  };
  const lab = div('q-count', `<span>${waiting}</span><b>0</b><em>${unit}</em>`, s.world), rin = div('q-rate', '', s.world), rout = div('q-rate', '', s.world),
    day = clock ? div('q-day', '', s.world) : null, who = div('q-who', '', s.world), num = lab.children[1], set = (e, v) => { if (e._v !== v) { e._v = v; e.innerHTML = v; } },
    say = v => (v >= 1e5 ? fmt.short(v) : v % 1 ? v.toFixed(1) : fmt.int(v)), word = v => `${say(v)} ${/^([aeio]|hour)/.test(per) ? 'an' : 'a'} ${per}`;
    // Where the words go: the number beside the pile, each rate at its own belt. rim gives the lower or the upper edge of a belt at a place across the box.
  const mx = tall ? Math.max(40, w * 0.059) : 96 * F, my = s.H > s.W && y < 60 ? 210 : Math.max(54, 84 * F), people = kind === 'person',
    fs = (e, v) => { e.style.fontSize = Math.max(40, v * F) + 'px'; },
    rim = (X, side) => { const u = (X - O[0]) / (CA * K) + side * 104; return O[1] + (u + side * 104) * SA * K - (side < 0 ? ZB * K : 0); };
  const foot = note ? s.html(`<div class="src" style="left:${x + mx}px;bottom:${s.H - y - h + 36}px;max-width:${w - 2 * mx}px">${note}</div>`, s.hud) : null;
  fs(lab.children[0], 54); fs(lab.children[2], 54); fs(rin, 48); fs(rout, 48); fs(who, 48); if (day) fs(day, 64); set(rout, `<i>Out</i>${word(Math.max(out, 88))}`); const rw = rout.offsetWidth; rout._v = null;
  const low = !tall && (people || F < 0.8), half = tall && h < 1500;      // low: the rate stands over the number. half: both rates stand at the top right, the clock below
  const right = (e, X, Y) => { place(e, { x: x + X - 700, y: y + Y, w: 700 }); e.style.textAlign = 'right'; e.style.transformOrigin = '100% 50%'; };
  place(lab, { x: x + mx, y: y + (tall ? my : h * 0.56) }); if (people) who.style.display = 'none';
  if (day) place(day, { x: x + (half ? mx + day.offsetWidth : w - mx), y: y + (half ? h - 160 : my) }); if (day && half) day.style.transform = 'none', place(day, { x: x + mx });
  if (half) { right(rin, w - mx, my + 4); right(rout, w - mx, my + 4 + 62 * F); } else if (tall) {
    place(rin, { x: x + mx, y: y + rim(mx, -1) - (people ? 285 : 190) * F }); place(rout, { x: x + w * 0.42, y: y + Math.min(h - 90, rim(Math.min(w, w * 0.42 + rw), 1) + 48) });
  } else {
    place(rin, low ? { x: x + mx, y: y + h * 0.56 - 90 * Math.max(0.8, F) } : { x: x + w * 0.13, y: y + h * 0.0574 });
    if (people) right(rout, w - mx, h * 0.565); else place(rout, { x: x + w * 0.745, y: y + h * 0.611 });
  }
  s.tl.fromTo([lab, rin, rout, day].filter(Boolean), { opacity: 0 }, { opacity: 1, duration: 0.3 }, Math.max(0, t0 - 0.2));
  s.onFrame(t => {
    if (dirty) build(); draw(t); const v = Math.round(value(t)); set(num, fmt.int(v)); let g = segs[0]; for (const q of segs) if (q.t <= t) g = q; set(rin, `<i>In</i>${word(g.i)}`);
    set(rout, `<i>Out</i>${word(g.o)}`); const e = g === segs[0] ? 0 : 1 - clamp((t - g.t) / 0.35); rin.style.transform = g.ci ? `scale(${(1 + 0.1 * Math.sin(e * Math.PI)).toFixed(3)})` : '';
    rout.style.transform = g.co ? `scale(${(1 + 0.1 * Math.sin(e * Math.PI)).toFixed(3)})` : '';
    if (day) set(day, `${per[0].toUpperCase() + per.slice(1)} ${fmt.int(1 + Math.max(0, Math.floor((t - t0) / tick + 1e-6)))}`); const h = hosts[hostAt(t)], p = P(X1 + 44, 214); set(who, h.name);
    who.style.left = x + p[0] + 'px'; who.style.top = y + p[1] + 'px';
  });
  const api = { el: cv, count: num, value: t => { if (dirty) build(); return value(t); }, get each() { if (dirty) build(); return EA; },
    /** Where the newest sheet lies, for a camera move or a mark. */
    spot: (t = 0) => {
      if (dirty) build(); const n = d3.bisectRight(arr, t), m = Math.floor(Math.max(0, n - 1) / cap), [X, Y] = SPOT[m % M], [a, b] = P(X, Y, (n - Math.max(m * cap, d3.bisectRight(dep, t))) * TH);
      return { x: x + a, y: y + b };
    },
    rate(i, o, at) {
      const t = s.at(at); let p = segs[0]; for (const q of segs) if (q.t <= t) p = q; if (i < 0 || o < 0) s.fail('queue: a rate cannot be below zero');
      segs.push({ t, i: i ?? p.i, o: o ?? p.o, ci: i !== null && i !== undefined && i !== p.i, co: o !== null && o !== undefined && o !== p.o }); segs.sort((a, b) => a.t - b.t); dirty = true;
      if (sfx) s.sfx('toggle', t, { gain: -2 }); return api;
    },
    server(k, at, n) {
      const t = s.at(at); hosts.push({ t, kind: k, name: n ?? (k === 'agent' ? 'Agent' : 'Clerks') }); hosts.sort((a, b) => a.t - b.t);
      if (sfx) { s.sfx('swipe', t, { gain: -4 }); s.sfx('thump', t + 0.62, { gain: -2 }); } return api;
    },
  };
  // Sound: the first few pieces, so that the machine is heard to start, then only what matters, a pile that is full. sfx: 'busy' gives every piece a sound.
  s.after(() => {
    build(); if (!sfx) return; const busy = sfx === 'busy', [land, full, done] = { token: ['coin', 'coins', 'click-soft'], person: ['tick', null, 'click-soft'] }[kind] || ['paper-flip', 'paper-stack', 'stamp'];
    const some = (list, name, first, shift, gap, gain) => { let last = -9, n = 0; for (const a of list) if (a > 0 && a + shift < s.dur && a - last > gap && (busy || n < first)) { s.sfx(name, a + shift, { gain, rate: 0.96 + noise(n, 2) * 0.08 }); last = a; n++; } };
    some(arr, land, 2, 0, busy ? 0.34 : 0.5, busy ? -10 : -6); some(dep, done, 1, 0.34, busy ? 0.45 : 0.9, busy ? -12 : -8);
    if (full) for (let k = cap - 1, last = -9; k < arr.length; k += cap) if (arr[k] > 0.5 && arr[k] < s.dur - 0.2 && arr[k] - last > (busy ? 1.5 : 3.5)) { s.sfx(full, arr[k], { gain: -5 }); last = arr[k]; }
  });
  return api;
}

// ------------------------------------------------------------------------------------------------ quote

const BUST = '<path d="M-10,570V492C-8,440 22,414 72,398L150,373C168,367 176,356 176,338V312C150,290 132,262 126,228C112,206 106,176 110,146C116,86 158,46 222,44C246,43 262,50 274,58C312,66 334,104 334,150C334,180 328,208 316,230C310,262 292,290 266,312V338C266,356 274,367 292,373L370,398C420,414 450,440 452,492V570Z" style="fill:var(--q-a)"/>';

/** A person's exact words. The words ink in as the voice says them; the name, the role, the date and the source are always there.
 *
 *    const q = quoteCard(s, { text: 'Time is money. Time is risk.', name: 'Gary Gensler', role: 'Chair, US Securities and Exchange Commission' (or nothing), date: '20 June 2024', source: 'Source: remarks, sec.gov',
 *      portrait: 'silhouette' | 'photo.jpg' | null, credit: '' (who took the photo), x: 96, y: null (centred), w: 1728, size: 190 (largest type), at: 0 (it comes in), sfx: true });
 *    q.say('time is money').mark('risk', 'time is risk');        // say(from, { until }) follows the voice, show(at) brings the words in at once, mark(words, at, { kind, color })
 *
 *  For two cards on one screen give each about 820 px: { x: 80, w: 820 } and { x: 1020, w: 820 }. The picture then becomes a stamp with the name beside it.
 *  Use only words that were really said or written, with their source. The silhouette is a plain figure and never a likeness. */
export function quoteCard(s, { text: words, name, role = '', date = '', source: src, credit, portrait = 'silhouette', x, y, w, size, at = 0, sfx = true } = {}) {
  for (const [k, v] of Object.entries({ text: words, name, date, source: src })) if (!v) s.fail(`quoteCard: ${k} is missing. A quote needs the exact words, who said them, when, and where you read them`);
  const tall = s.H > s.W; x ??= tall ? 64 : 96; w ??= s.W - 2 * x;
  const t = s.at(at), narrow = w < 1150, small = narrow && !tall && !!portrait, free = y == null && !small; y ??= tall ? 200 : small ? 130 : 90;      // small cards share a top edge, the others are centred
  size ??= small ? 112 : narrow ? 132 : 190;
  const [pw, ph] = !portrait ? [0, 0] : small ? [210, 267] : tall ? [380, 484] : [440, 560], above = narrow && portrait ? ph + (small ? 44 : 60) : 0, qx = narrow || !portrait ? 0 : pw + 88, qw = w - qx;
  const room = tall ? s.H - y - ph - 60 - 420 : s.H - 150 - y - above - (small ? 0 : 190);

  const el = place(div('qc', '', s.world), { x, y, w }), pic = portrait ? place(div('qc-pic', '', el), { x: 0, y: 0, w: pw, h: ph }) : null;
  if (portrait === 'silhouette') pic.innerHTML = `<svg viewBox="0 0 440 560" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">${BUST}</svg>`; else if (pic) pic.appendChild(s.img(portrait));
  // marks lie under the words, so they work on a dark look too
  const body = place(div('qc-body', '', el), { x: qx, y: above, w: qw }), ink = svg('svg', { class: 'pp-ink', width: qw, height: 10 }, body), q = div('qc-text', '', body);

  // Short sentences get a line each. If that would make them small, the text runs on and is balanced.
  const plainWords = String(words).trim().replace(/^[“"']|[”"']$/g, ''), sent = plainWords.match(/[^.!?]+[.!?]+["”']?\s*|[^.!?]+$/g) || [plainWords]; let z;
  const fit = html => { q.innerHTML = html; for (z = size; z > 54; z -= 2) { q.style.fontSize = z + 'px'; if (q.offsetHeight <= room && q.scrollWidth <= qw + 1) break; } return z; };
  q.style.whiteSpace = 'nowrap'; const asLines = sent.length > 1 && sent.length < 5 ? fit(sent.map(v => `<div>${v.trim()}</div>`).join('')) : 0; q.style.whiteSpace = ''; if (asLines < size * 0.55) fit(plainWords);
  if (q.offsetHeight > room) s.fail('quoteCard: the quote is too long to read. Cut it to the part that matters and mark the cut with [...]');
  const mk = div('qc-mark', '\u201c', body); mk.style.fontSize = z + 'px';
  const who = div('qc-who', `<b>${name}</b><div class="ui">${role ? `<span>${role}</span>` : ''}<span>${date}</span></div>`, small ? el : body);
  if (small) { place(who, { x: pw + 40, w: w - pw - 40 }); Object.assign(who.style, { position: 'absolute', margin: 0, top: (ph - who.offsetHeight) / 2 + 'px' }); }
  s.html(`<div class="src" style="left:${x}px;max-width:${w}px">${src}${credit ? ` · Photo: ${credit}` : ''}</div>`, s.hud);
  const bh = body.offsetHeight, all = above ? above + bh : Math.max(ph, bh); if (pic && !above) { if (ph > bh) body.style.top = (ph - bh) / 2 + 'px'; else pic.style.top = (bh - ph) / 2 + 'px'; }
  if (free) el.style.top = Math.max(54, (s.H - (tall ? 200 : 110) - all) / 2) + 'px';

  if (pic) s.tl.fromTo(pic, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.5, ease: 'enter' }, t);
  s.tl.fromTo([...who.children], { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.09, ease: 'enter' }, t + 0.22); if (sfx) s.sfx('page', t, { gain: -6 });
  // While the person is introduced the name stands beside the picture. It makes room when the words come.
  let shown = false; const appear = u => {
    shown = true; s.tl.fromTo([q, mk], { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, u); if (small || u - t < 1.1) return;
    const up = above ? who.offsetTop : body.offsetTop + who.offsetTop + who.offsetHeight / 2 - (pic ? pic.offsetTop + ph / 2 : body.offsetTop + bh / 2);
    s.tl.fromTo(who, { y: -up }, { y: 0, duration: 0.55, ease: 'move' }, u - 0.3);
  };
  const api = { el, text: q, portrait: pic,
    say(from, o = {}) { appear(Math.max(t + 0.3, s.at(from) - 1.1)); speak(s, q, from, { mode: 'ink', dim: 0.16, ...o }); return api; },
    show(at) { appear(s.at(at)); return api; },
    mark(ws, at, o = {}) { s.after(() => markIn(s, body, ink, phrase(s, q, ws), at, { pad: 10, under: true, ...o, sfx: sfx ? 'marker' : null })); return api; },
  };
  s.after(() => { if (!shown) s.fail('quoteCard: the words never come in (use say or show)'); }); return api;
}
