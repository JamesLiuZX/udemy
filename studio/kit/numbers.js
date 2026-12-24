// Numbers you can feel: the worked sum, the scorecard, the gauge, true scale, where the money goes, small multiples, a crowd of dots.
//
// Anything here that moves more than once is a track: a number as a pure function of time. Moves may overlap, and jumping to
// any second in any order gives the same frame. Totals, verdicts and prices land exactly on their word (s.on), the rest
// settles as its word is heard (s.at). `format` is a function or a pattern: '$0', 'S$0.00', '0.0%' (0.015 reads 1.5%), '0 years'.
import * as d3 from 'd3';
import { svg, place, col, rgb, clamp, lerp, ease, noise, fmt } from './core.js';
import { icon } from './icons.js';
import { sankey } from 'sankey';

const css = document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./kit-numbers.css', import.meta.url).href }));
await new Promise(ok => { css.onload = css.onerror = ok; });

const div = (cls, html = '', parent) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const smooth = (a, b, x) => { const p = clamp((x - a) / (b - a)); return p * p * (3 - 2 * p); };
/** Write a style (or the text) only when it changed, so a still frame costs nothing. */
const put = (el, k, v) => { const c = (el.$ ||= {}); if (c[k] === v) return; c[k] = v; if (k === 'text') el.textContent = v; else el.style[k] = v; };

/** A number over time: const a = track(1); a.to(0.3, 2.5, 0.2, 'exit'); a(2.6). Every move starts from wherever the value is then. */
const track = (v0 = 0) => {
  const m = [], of = (q, t) => (t >= q.t + q.d ? q.b : q.a + (q.b - q.a) * q.e((t - q.t) / q.d)), last = t => { let r = null; for (const q of m) { if (q.t > t) break; r = q; } return r; };
  const f = t => { const q = last(t); return q ? of(q, t) : v0; };
  f.to = (b, t, d = 0.4, e = 'none') => { m.push({ t, d, b, e: ease(e) }); m.sort((p, q) => p.t - q.t); m.forEach((q, i) => { q.a = i ? of(m[i - 1], q.t) : v0; }); return f; };
  f.move = t => { const q = last(t); return q && t < q.t + q.d ? q : null; };
  return f;
};

/** Format function from a function or a pattern. A real minus sign, and never "-0". */
const F = f => {
  const sign = x => String(x).replace(/^-(?=[^1-9]*$)/, '').replace(/^-/, '\u2212');
  if (typeof f === 'function') return v => sign(f(v)); if (!f) return v => sign(v.toLocaleString('en-GB', { maximumFractionDigits: 2 }));
  const [, a, n, b] = /^(.*?)(0(?:\.0+)?)(.*)$/.exec(f), d = Math.max(0, n.length - 2), k = b.startsWith('%') ? 100 : 1; return v => { const n = fmt.dec(d)(Math.abs(v * k)); return sign((v * k < 0 ? '-' : '') + a + n + (n === '1' && /^\s?[a-z]{3,}s$/i.test(b) ? b.slice(0, -1) : b)); };
};
/** 21,458 stays as it is; 14532182000 reads "14.5 billion". A noun may be a currency sign. */
const big = (v, noun = '') => { const u = [[1e12, ' trillion'], [1e9, ' billion'], [1e6, ' million']].find(([n]) => Math.abs(v) >= n), n = u ? (+(v / u[0]).toFixed(v / u[0] >= 100 ? 0 : 1)).toLocaleString('en-GB') + u[1] : v.toLocaleString('en-GB', { maximumFractionDigits: 2 }); return /^\W+$/.test(noun) ? noun + n : noun ? `${n} ${v === 1 ? noun.replace(/s$/, '') : noun}` : n; };
/** While a number runs, show three figures of it: the rest is noise at 30 frames a second. */
const tidy = (v, m) => { const q = 10 ** (Math.floor(Math.log10(Math.max(Math.abs(m.a), Math.abs(m.b), 1e-9))) - 2); return Math.round(v / q) * q; };
/** Draw a path from its start. Once it is whole the dash pattern goes, so that it is a plain line from then on. */
const drawIn = (s, path, t, dur, e = 'move') => { t = Math.max(0, t); path.setAttribute('pathLength', 1); path.setAttribute('stroke-dasharray', '1 1'); s.tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease: e, autoRound: false }, t).set(path, { strokeDasharray: 'none' }, t + dur); };
const wipeIn = (s, el, t, dur = 0.42) => { t = Math.max(0, t); el.style.visibility = 'hidden'; s.tl.set(el, { visibility: 'visible' }, t).fromTo(el, { clipPath: 'inset(-12% 100% -12% -2%)' }, { clipPath: 'inset(-12% -4% -12% -2%)', duration: dur, ease: 'enter' }, t); };
/** Black or white on a colour, whichever reads better. */
const onto = (c, el) => { const l = v => { const k = d3.rgb(v), f = x => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; return 0.2126 * f(k.r) + 0.7152 * f(k.g) + 0.0722 * f(k.b) + 0.05; }, b = l(rgb(c, el)); return 1.05 / b >= b / l('#14161a') ? '#fff' : '#14161a'; };

// ------------------------------------------------------------------ the worked sum
const OP = { '+': '+', '-': '\u2212', x: '\u00d7', '/': '\u00f7', '=': '=' };

/** The worked sum: one line per spoken number, a rule, then the total alone. It does the arithmetic itself, top to bottom.
 *  const c = sum(s, { rows: [
 *    { id: 'pot', label: 'Your savings', value: 50000 },
 *    { id: 'fee', label: 'Yearly fee', value: 0.015, op: 'x', format: '0.0%', note: 'from the fund page' },
 *    { id: 'year', label: 'In one year', op: '=' },                      // '=' shows the result so far
 *    { id: 'n', label: 'Years', value: 30, op: 'x' },
 *    { id: 'all', label: 'What you pay', op: '=' }] });                  // the last '=' is the total; without one, "Total" is added
 *  c.row('pot', 'fifty thousand').row('fee', 'one and a half').row('year', 'seven hundred').row('n', 'thirty').total('twenty two');
 *  c.change('fee', 0.002, 'point two', { total: 'three thousand' }).gap('nineteen thousand', 'stays yours');   // what if? then the difference
 *  c.row(id, at, { label: 'charges' }) brings the words on their own phrase, before the amount. c.heads('side by side') brings the title and the column heads before the first row.
 *  op: '+', '-', 'x', '/' work on the result so far. value: a number, or (r, run) => number with the earlier rows in r by id. A row may carry its own `at` (and `say`, the
 *  phrase that brings its label) instead of c.row(). Two cases side by side: cases: ['Fund A', { label: 'Fund B', color: 'c2' }], value: [a, b] where they differ, and
 *  two phrases where two amounts are read: c.row('fee', ['one and a half', 'point two']).total(['twenty two', 'three thousand']).gap('nineteen thousand', 'apart').
 *  Options: x, y (centred above the caption zone), w 1300 (1440 for two), h 840 at most, title, format fmt.usd(), tone 'accent' or v => 'bad' (the total), alone true (the other
 *  rows step back after the total), dim 0.28, exact true (fails when rounded lines do not add up as shown), sfx true, parent, bar true (totals that are compared also get bars in
 *  true proportion; bar: 'pot' draws the total as a part of that row from the start; false: never). */
export function sum(s, { rows: list, cases, title, x, y, w, h, format = fmt.usd(), tone = 'accent', alone = true, dim = 0.28, exact = true, bar = true, sfx = true, parent } = {}) {
  const rows = list.map((q, i) => ({ id: i, ...q })); if (rows.at(-1).op !== '=') rows.push({ id: 'total', label: 'Total', op: '=' });
  const T = rows.length - 1, K = (cases || ['']).map((c, k) => ({ color: 'c' + (k + 1), ...(typeof c === 'string' ? { label: c } : c) })), two = K.length > 1, over = rows.map(() => ({}));
  w ??= Math.min(two ? 1440 : 1300, s.W - 128); h ??= s.H - 240; for (const q of rows) q.f = F(q.format ?? (/[x/]/.test(q.op || '') ? null : format));
  const ix = i => { const n = typeof i === 'number' ? (i < 0 ? rows.length + i : i) : rows.findIndex(q => q.id === i); if (!rows[n]) { s.fail(`sum: no row "${i}". Rows: ${rows.map(q => q.id).join(', ')}`); return 0; } return n; };
  const hit = (name, t, gain = -4) => sfx && s.sfx(name, Math.max(0, t), { gain }), paint = v => col(typeof tone === 'function' ? tone(v) : tone);

  // The arithmetic. A total typed by hand must match it, and so must what a viewer with a pencil would add up from the rounded lines.
  const solve = k => { const by = {}, out = []; let run = 0; rows.forEach((q, i) => {
    let v = over[i][k] ?? (Array.isArray(q.value) ? q.value[k] : q.value); const typed = typeof v === 'number'; if (typeof v === 'function') v = v(by, run);
    if (q.op === '=' && (v === undefined || typed)) { if (typed && q.f(v) !== q.f(run)) s.fail(`sum: "${q.label}" is given as ${q.f(v)}, but the lines above make ${q.f(run)}`); v = run; }
    run = { '+': run + v, '-': run - v, x: run * v, '/': run / v }[q.op] ?? v; out.push(v); by[q.id] = by[i] = v; }); return out; };
  const read = str => (/\d\s?(k|m|bn|tn)\b/i.test(str) ? NaN : (str.startsWith('\u2212') ? -1 : 1) * parseFloat(str.replace(/[^\d.]/g, '')));
  const check = v => { let a = 0; rows.forEach((q, i) => { const n = read(q.f(v[i])); if (/[x/]/.test(q.op || '') || (q.op === '=' && typeof q.value === 'function')) a = NaN; if (q.op !== '=') { a += q.op === '-' ? -n : n; return; }
    if (Math.abs(a - n) > 1e-6) s.fail(`sum: as shown, the lines add up to ${+a.toFixed(4)}, but "${q.label}" says ${q.f(v[i])}. Show more decimals, or round the inputs`); a = n; }); };
  const work = () => { const v = K.map((_, k) => solve(k)); if (exact) v.forEach(check); return v; }; let now = work(); const first = now, same = i => K.every((_, k) => rows[i].f(now[k][i]) === rows[i].f(now[0][i]));

  // The page
  const el = place(div('nm-sum' + (two ? ' two' : ''), '', parent || s.world), { x: x ?? (s.W - w) / 2, w }), head = title && div('nm-title t-h3', title, el), rule = div('nm-sum-rule', '', el), probe = div('nm-sum-ruler', '<span class="nm-sum-n"></span>', el).firstChild;
  const heads = two ? K.map(c => { const e = div('nm-sum-head', `<span>${c.label}</span><i></i>`, el); e.lastChild.style.background = col(c.color); return e; }) : [];
  const R = rows.map((q, i) => {
    const r = div('nm-sum-row' + (i === T ? ' nm-sum-total' : q.op === '=' ? ' nm-sum-sub' : ''), `<div class="nm-sum-l"><span>${q.label}</span>${q.note ? `<small>${q.note}</small>` : ''}</div><div class="nm-sum-op">${i === T ? '' : OP[q.op] || ''}</div>`, el), hair = i < T - 1 && div('nm-sum-hair', '', r);
    const cells = K.map((c, k) => { const e = div('nm-sum-v', '<span class="nm-sum-m"><span class="nm-sum-n"></span></span>', r); return { e, n: e.querySelector('.nm-sum-n'), text: q.f(now[k][i]), v: track(i === T ? 0 : now[k][i]), y: track(i === T ? 0 : -1.2), a: track(i === T ? 0 : 1) }; });
    return { q, r, l: r.children[0], op: r.children[1], hair, cells, o: track(1) };
  });
  const wide = (str, size, big) => { Object.assign(probe.style, { fontSize: size + 'px', fontWeight: big ? 800 : 700, letterSpacing: big ? '-.035em' : '-.02em' }); probe.textContent = str; const v = probe.offsetWidth; probe.textContent = ''; return v; };

  // Bars in true proportion, under the total: the live part runs with the counter over a pale whole.
  let bars, max = 0; const barAt = t => { if (bars || !bar || [...first, ...now].some(v => v[T] <= 0)) return; bars = K.map((c, k) => { const b = div('nm-sum-bar', '<i></i><i></i>', el), [whole, live] = b.children; live.style.background = two ? col(c.color) : paint(now[k][T]); s.tl.fromTo(b, { clipPath: two ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: two ? 'inset(0 0 0 0%)' : 'inset(0 0% 0 0)', duration: 0.4, ease: 'move' }, Math.max(0, t + 0.1 * k)); return { b, whole, live }; }); };
  const scale = () => { max = Math.max(max, ...now.map(v => v[T]), ...(typeof bar === 'string' ? [now[0][ix(bar)]] : [])); };

  // Fit: type as large as the lines and the longest amount allow
  let sizes, gapE, gapF; const WAS = i => (i === T ? 0.42 : 0.62), room = (i, k, size) => { const c = R[i].cells[k], v = wide(c.text, size, i === T); return c.old ? Math.max(v, i === T ? wide(c.old.str, size, true) : 0) + wide(c.old.str, size * WAS(i), i === T) + (i === T ? 60 : 40) : v; };
  const tallF = s.H > s.W, fit = () => {
    const top = (head ? head.offsetHeight + 40 : 0) + (two ? 112 : 0), bh = bars ? (two ? 40 : 64) : 0, foot = (bars ? bh + 26 : 0) + (gapE && (two || !bars) ? 136 : 0); let fv = two ? 84 : 98, ft = two ? 118 : 188, P, op, cw, total;
    for (let go = 0; go < 40; go++) {
      P = clamp((h - top - foot - ft * 1.1 - 34) / T, 84, 134); fv = two ? Math.min(84, P * 0.76, ft * 0.84) : Math.min(fv, P * 0.76); op = fv * (two && tallF ? 0.8 : 0.98); cw = K.map(() => Math.max(...rows.flatMap((_, i) => K.map((_, k) => (i === T && !two ? 0 : room(i, k, i === T ? ft : fv)))))).map((v, k) => v + (k ? 76 : 0)); total = d3.sum(K, (_, k) => room(T, k, ft));
      if (w - op - d3.sum(cw) < Math.min(420, w * 0.27)) { fv *= 0.96; if (two) ft *= 0.96; } else if (!two && total > w * 0.96) ft *= 0.96; else break;
    }
    const L = R.slice(0, T), Z = R[T]; let fl = clamp(P * 0.44, 44, 58), fz = two ? 58 : 66;
    L.forEach((r, i) => { Object.assign(r.r.style, { height: P + 'px', top: top + i * P + 'px' }); Object.assign(r.op.style, { width: op + 'px', fontSize: fv * 0.8 + 'px' }); r.cells.forEach((c, k) => { c.e.style.width = cw[k] + 'px'; c.n.style.fontSize = fv + 'px'; }); });
    const tall = () => L.find(r => r.l.offsetHeight > P - 6), set = () => L.forEach(r => { r.l.style.fontSize = fl + 'px'; }); set(); while (tall() && fl > 40) { fl -= 1; set(); } if (tall()) s.fail(`sum: the label "${tall().q.label}" is too long for its line. Shorten it, write the amounts shorter (fmt.usdShort), or give the sum more width`);
    // The total and its label share a line if they can: first the number gives a little, then the label, and only then does the label go on top
    Z.r.classList.remove('stack'); Z.op.style.width = two ? op + 'px' : '48px'; const total1 = () => { Z.l.style.fontSize = fz + 'px'; Z.cells.forEach((c, k) => { c.n.style.fontSize = ft + 'px'; c.e.style.width = (two ? cw[k] : room(T, k, ft)) + 'px'; }); }, long = () => Z.l.scrollWidth > Z.l.offsetWidth + 1 || Z.l.firstChild.offsetHeight > fz * 2.3, full = ft; total1();
    while (!two && long() && ft > full * 0.8) { ft *= 0.97; total1(); } while (long() && fz > 50) { fz -= 2; total1(); } if (long()) { ft = full; fz = 58; Z.r.classList.add('stack'); total1(); }
    const yr = top + T * P, yz = yr + 34 + Z.r.offsetHeight, H = yz + foot; rule.style.top = yr + 'px'; Z.r.style.top = yr + 34 + 'px'; let right = w; for (let k = K.length - 1; k >= 0 && two; k--) { const g = k ? 76 : 0; place(heads[k], { x: right - cw[k] + g, y: top - 112, w: cw[k] - g }); if (bars) place(bars[k].b, { x: right - cw[k] + g, y: yz + 22, w: cw[k] - g, h: bh }); right -= cw[k]; }
    if (bars && !two) place(bars[0].b, { x: 0, y: yz + 26, w, h: bh }); if (gapE && (two || !bars)) Object.assign(gapE.style, { top: yz + (bars ? bh + 22 : 0) + 26 + 'px', right: 0 }); if (gapE && bars && !two) Object.assign(gapE.style, { top: yz + 26 + 'px', left: Math.min(now[0][T], first[0][T]) / max * w + 30 + 'px', height: bh + 'px', lineHeight: bh + 'px' });
    el.style.height = H + 'px'; el.style.top = (y ?? Math.max(40, (s.H - 74 - H) / 2)) + 'px'; sizes = { P, fv, ft, H, cw, op };
  };
  const label = () => R.forEach(r => r.cells.forEach(c => { c.n.textContent = c.text; }));

  s.onFrame(t => {
    for (const [i, r] of R.entries()) { put(r.r, 'opacity', r.o(t)); for (const [k, c] of r.cells.entries()) {
      const m = c.v.move(t), v = c.v(t), o = c.old; put(c.n, 'text', r.q.f(m && m.d ? tidy(v, m) : v)); if (i === T && !two) put(c.n, 'color', paint(m ? m.b : v)); put(c.n, 'transform', `translateY(${(c.y(t) * 100).toFixed(2)}%)`); put(c.n, 'opacity', c.a(t));
      if (o) { const p = o.p(t); put(o.e, 'opacity', o.a(t)); put(o.e, 'transform', `translateX(${(-o.dx * p).toFixed(1)}px) scale(${lerp(1, WAS(i), p).toFixed(4)})`); put(o.bar, 'transform', `rotate(-2deg) scaleX(${o.k(t).toFixed(3)})`); put(o.bar, 'background', i !== T || p >= 1 ? 'var(--bad)' : `color-mix(in srgb, var(--bad) ${(p * 100).toFixed(1)}%, var(--ink))`); put(o.e, 'color', p <= 0 ? o.from : p >= 1 ? 'var(--ink-2)' : `color-mix(in srgb, var(--ink-2) ${(p * 100).toFixed(1)}%, ${o.from})`); }
      if (i === T && gapE && !k) { const a = m || r.cells[1]?.v.move(t), d = Math.abs(two ? v - r.cells[1].v(t) : first[0][T] - v); put(gapE.firstChild, 'text', gapF(a && a.d ? tidy(d, { a: d, b: d }) : d)); if (two || !bars) put(gapE.firstChild, 'color', paint(d)); }
      if (i === T && bars) { const b = bars[k]; put(b.live, 'width', `${(clamp(v / max) * 100).toFixed(3)}%`); }
    } }
  });

  /** The old amount is struck, then moves aside to make room for the new one. */
  const aside = (i, t) => { const c = R[i].cells[0]; if (c.old) return; const e = div('nm-sum-was', `${c.text}<i></i>`, c.e); if (i === T) { Object.assign(e.style, { fontWeight: 800, letterSpacing: '-.035em', transformOrigin: '100% 79%' }); c.a.to(0, t, 0).to(1, t + 0.52, 0); }
    c.old = { e, bar: e.lastChild, str: c.text, from: i === T ? paint(c.v(t)) : 'var(--ink)', a: track(0).to(1, t, 0), k: track(0).to(1, t, 0.16, 'move'), p: track(0).to(1, t + 0.18, 0.32, 'move'), dx: 0 }; };
  let opened = false; const open = t => { if (opened) return; opened = true; heads.forEach((e, k) => { wipeIn(s, e.firstChild, t - 0.5 + k * 0.12); s.tl.fromTo(e.lastChild, { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'move' }, Math.max(0, t - 0.5 + k * 0.12)); }); if (head) wipeIn(s, head, t - 0.5, 0.6); };
  scale(); label(); fit();

  const api = { el, rows: R, values: () => now, cell: (i, k = 0) => R[ix(i)].cells[k].n,
    /** The title and the column heads, before the first row. Without it they come with that row. */
    heads(at) { open(s.at(at) + 0.5); return api; },
    row(i, at, { label: say, dur = 0.34 } = {}) {
      i = ix(i); if (i === T) return api.total(at); const r = R[i], ts = [].concat(at).map(a => s.at(a)), t = ts[0], tl = Math.max(0, say === undefined ? t - 0.3 : s.at(say)); let end = t; r.done = true; open(tl);
      wipeIn(s, r.l, tl); if (r.hair) s.tl.fromTo(r.hair, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'move' }, tl); s.tl.from(r.op, { opacity: 0, duration: 0.14, ease: 'none' }, Math.max(0, t - 0.04));
      r.cells.forEach((c, k) => { end = ts[k] ?? t + 0.16 * k; c.y.to(0, end, dur, 'enter'); hit('tick', end + 0.08, k ? -7 : -3); }); if (!two) return api;
      if (same(i)) r.cells.forEach(c => Object.assign(c.n.style, { fontWeight: 500, color: 'var(--ink-2)' }));
      else r.cells.forEach((c, k) => { const b = div('nm-sum-tint', '', c.e); c.e.prepend(b); b.style.background = `color-mix(in srgb, ${col(K[k].color)} 17%, var(--bg))`; b.style.width = wide(c.text, sizes.fv) + 32 + 'px'; s.tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: 'move' }, end + 0.35); }); return api; },
    total(at, { dur = 0.6 } = {}) {
      const r = R[T], ts = [].concat(at).map(a => s.on(a)), t0 = Math.max(0, ts[0] - dur); let end = 0; r.done = true; open(t0);
      if (two || typeof bar === 'string') { barAt(t0 - 0.4); fit(); } s.tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'move' }, Math.max(0, t0 - 0.42)); hit('pencil', t0 - 0.4, -6); wipeIn(s, r.l, t0 - 0.22);
      r.cells.forEach((c, k) => { const e = ts[k] ?? ts[0] + 0.7 * k; c.a.to(1, Math.max(0, e - dur), 0); c.v.to(now[k][T], Math.max(0, e - dur), dur, 'none'); hit('count', e - dur, -6); hit('thump', e, -5); end = Math.max(end, e); });
      if (alone) R.forEach((q, i) => i < T && q.o.to(two && !same(i) ? 1 : dim, end + 0.3, 0.25)); return api; },
    /** Bring one row (or several) forward; null brings everything back. */
    focus(ids, at, d = 0.25) { const keep = ids === null ? null : [].concat(ids).map(ix), t = s.at(at); R.forEach((r, i) => r.o.to(!keep || keep.includes(i) ? 1 : dim, t, d)); return api; },
    /** What if? The new amount lands at `at`; dependent rows follow in order, the total last, or on the phrases in { total, then: { id: phrase } }. side: 0 or 1 changes one case only. */
    change(i, value, at, { total, then = {}, side } = {}) {
      i = ix(i); const t = s.at(at), old = now; K.forEach((_, k) => { if (side === undefined || side === k) over[i][k] = Array.isArray(value) ? value[k] : value; }); now = work(); scale(); const moved = rows.map((_, j) => j).filter(j => j !== i && K.some((_, k) => old[k][j] !== now[k][j]));
      const go = (j, land, fresh) => { const r = R[j]; r.o.to(1, Math.max(0, land - 0.6), 0.15); r.cells.forEach((c, k) => { if (old[k][j] === now[k][j]) return;
        if (fresh && !two) { const a = land - 0.52; aside(j, a); hit('pencil', a, -4); c.y.to(-1.2, a, 0).to(0, land, 0.34, 'enter'); c.v.to(now[k][j], land, 0); hit('tick', land + 0.08, -3); }
        else { if (j === T && !two) { aside(j, land - 1.12); barAt(land - 1.12); } c.v.to(now[k][j], land - 0.6, 0.6, 'none'); hit('count', land - 0.6, j === T ? -6 : -10); } if (j === T) hit('thump', land, -5); c.text = r.q.f(now[k][j]); }); };
      go(i, t, true); let u = t + 0.3; for (const j of moved) if (j !== T) { u = rows[j].id in then ? s.at(then[rows[j].id]) : u + 0.62; go(j, u); } if (moved.includes(T)) { u = total !== undefined ? s.on(total) : u + 0.9; go(T, u); }
      label(); fit(); R.forEach((r, j) => r.cells.forEach(c => { if (!c.old) return; const big = j === T, fs = big ? sizes.ft : sizes.fv; c.old.e.style.fontSize = fs + 'px'; c.old.dx = big ? Math.max(wide(c.text, fs, true), wide(c.old.str, fs, true)) + 48 : wide(c.text, fs) + 34; })); if (alone) R.forEach((r, j) => r.o.to(j === i || j === T ? 1 : dim, u + 0.35, 0.25)); return api; },
    /** The difference, in words you choose: between two cases, or between the first total and the changed one. */
    gap(at, words = 'difference', { format: f } = {}) {
      const d = Math.abs(two ? now[0][T] - now[1][T] : first[0][T] - now[0][T]), t = s.on(at); gapF = f ? F(f) : rows[T].f; const str = gapF(d); gapE = div('nm-sum-gap' + (bars && !two ? ' in' : ''), `<b>${str}</b><span>${words}</span>`, el); fit();
      if (bars && !two && gapE.offsetWidth + 40 > (Math.abs(first[0][T] - now[0][T]) / max) * w) s.fail(`sum: "${str} ${words}" does not fit on its part of the bar; use fewer words`); s.tl.from(gapE.firstChild, { yPercent: 50, opacity: 0, duration: 0.34, ease: 'enter' }, t); wipeIn(s, gapE.lastChild, t + 0.1); hit('thump', t, -5); return api; } };
  rows.forEach((q, i) => { if (q.at !== undefined) api.row(i, q.at, { label: q.say }); });
  s.after(() => { const miss = R.filter(r => !r.done); if (miss.length) s.fail(`sum: never shown: ${miss.map(r => `"${r.q.label}"`).join(', ')}. Give the row an "at", or call c.row(id, at)`); }); return api;
}

// ------------------------------------------------------------------ the scorecard
const GLYPH = { yes: '<path d="M22 51 41 70 76 29"/>', no: '<path d="M27 27 71 71M71 27 27 71"/>', unproven: '<path d="M32 38c0-12 8-19 18-19s18 7 18 17c0 13-18 13-18 27"/><circle cx="50" cy="80" r="8.6" fill="currentColor" stroke="none"/>', partly: '<circle cx="49" cy="49" r="27" stroke-width="10"/><path d="M49 22a27 27 0 0 0 0 54z" fill="currentColor" stroke="none"/>' };
let INK; /** A rubber stamp never prints evenly: a mask with a few bare specks, the same in every frame. */
const inkMask = () => INK ||= (() => { const c = document.createElement('canvas'), W = c.width = 560, H = c.height = 220, g = c.getContext('2d'), im = g.createImageData(W, H), blot = (x, y, k) => { const i = Math.floor(x / k), j = Math.floor(y / k), u = smooth(0, 1, x / k - i), v = smooth(0, 1, y / k - j); return lerp(lerp(noise(i, j), noise(i + 1, j), u), lerp(noise(i, j + 1), noise(i + 1, j + 1), u), v); };
  for (let y = 0, p = 3; y < H; y++) for (let x = 0; x < W; x++, p += 4) im.data[p] = 255 * (1 - 0.72 * smooth(0.64, 0.88, 0.5 * blot(x, y, 34) + 0.22 * blot(x, y, 7) + 0.34 * noise(x, y))); g.putImageData(im, 0, 0); return `url(${c.toDataURL()})`; })();

/** The honest scorecard: 3 to 6 claims, each judged with a stamp and sourced. Tick, cross, half circle and question mark, so it reads without colour.
 *  const c = scorecard(s, { claims: [{ id: 'read', text: 'It reads your statements', source: 'Our test, 40 statements, 2 Dec 2026' }, { id: 'beat', text: 'It beats the market', source: '...' }] });
 *  c.row('read', 'it reads your').verdict('read', 'yes', 'yes it does').row('beat', 'it beats').verdict('beat', 'no', 'no');       // 'yes', 'no', 'partly', 'unproven'
 *  c.focus('beat', 'one of these'); c.focus(null, 'together');
 *  A claim may carry its own at, verdict and seen (the phrase of the stamp) instead. Options: x, y (centred), w 1560, h 820 at most, title, dim 0.28, sfx true, parent,
 *  words { yes: 'Yes', no: 'No', partly: 'Partly', unproven: 'Not shown' } (words: false leaves the marks alone). */
export function scorecard(s, { claims, title, x, y, w, h, words, dim = 0.28, sfx = true, parent } = {}) {
  const n = claims.length; if (n < 2 || n > 6) s.fail(`scorecard: ${n} claims. It reads well with 3 to 6`); w ??= Math.min(1560, s.W - 128); h ??= s.H - 260; const W = words === false ? null : { yes: 'Yes', no: 'No', partly: 'Partly', unproven: 'Not shown', ...words };
  const el = place(div('nm-score', '', parent || s.world), { x: x ?? (s.W - w) / 2, w }), head = title && div('nm-title t-h3', title, el), top = head ? head.offsetHeight + 34 : 0, P = clamp((h - top) / n, 118, n < 4 ? 220 : 190), tall = w < 1200 && (h - top) / n > 300 && W, B = Math.min(104, P * 0.64), side = tall ? 0 : W ? B + 330 : B + 40, pitch = tall ? Math.min(340, (h - top) / n) : P;
  const ix = i => { const k = typeof i === 'number' ? i : claims.findIndex((q, j) => (q.id ?? j) === i); if (!claims[k]) { s.fail(`scorecard: no claim "${i}"`); return 0; } return k; };
  let size = P >= 150 ? 60 : 54; const R = claims.map((q, i) => {
    const r = place(div('nm-score-row' + (tall ? ' tall' : ''), `<div class="nm-score-c"><span>${q.text}</span>${q.source ? `<small class="src-line">${q.source}</small>` : ''}</div><div class="nm-score-v"><i class="nm-score-slot"></i></div>${i < n - 1 ? '<i class="nm-score-hair"></i>' : ''}`, el), { x: 0, y: top + i * pitch, w, h: pitch }), v = r.children[1]; r.children[0].style.paddingRight = tall ? 0 : '48px'; v.style.width = tall ? '' : side + 'px'; v.style.height = B + 'px'; Object.assign(v.firstChild.style, { width: B + 'px', height: B + 'px' });
    if (!q.source) s.fail(`scorecard: "${q.text}" has no source line`); return { q, r, c: r.children[0], v, o: track(1), y: track(0) }; });
  const set = () => R.forEach(r => { r.c.firstChild.style.fontSize = size + 'px'; }), over = () => R.find(r => r.c.offsetHeight > pitch - (tall ? B + 34 : 14)); set(); while (over() && size > 46) { size -= 1; set(); } if (over()) s.fail(`scorecard: "${over().q.text}" is too long for its row`);
  const H = top + n * pitch; el.style.height = H + 'px'; el.style.top = (y ?? Math.max(40, (s.H - 80 - H) / 2)) + 'px'; if (head) wipeIn(s, head, 0.2, 0.6);
  s.onFrame(t => { for (const r of R) { put(r.r, 'opacity', r.o(t)); put(r.r, 'transform', `translateY(${r.y(t).toFixed(2)}px)`); } });
  const api = { el, rows: R,
    row(i, at) { const r = R[ix(i)], t = s.at(at); r.done = true; wipeIn(s, r.c.firstChild, t, 0.5); if (r.q.source) s.tl.from(r.c.lastChild, { opacity: 0, duration: 0.3, ease: 'none' }, t + 0.3); s.tl.from(r.v.firstChild, { opacity: 0, duration: 0.2, ease: 'none' }, t + 0.12); if (r.r.children[2]) s.tl.fromTo(r.r.children[2], { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'move' }, t); if (sfx) s.sfx('tick', t + 0.05, { gain: -6 }); return api; },
    /** Lands on the word itself, never before it. */
    verdict(i, kind, at) { i = ix(i); const r = R[i], t = s.on(at) + 0.1, tilt = (noise(i, 3) > 0.5 ? 1 : -1) * (1.6 + 2 * noise(i, 9)); if (!GLYPH[kind]) { s.fail(`scorecard: verdict "${kind}" is not one of ${Object.keys(GLYPH).join(', ')}`); return api; }
      const e = div('nm-score-s ' + kind, `<svg viewBox="0 0 98 98" width="${B}" height="${B}" fill="none" stroke="currentColor" stroke-width="15">${GLYPH[kind]}</svg>${W ? `<b style="font-size:${Math.max(40, Math.round(B * 0.47))}px">${W[kind]}</b>` : ''}`, r.v); e.style.height = B + 'px'; e.style.webkitMaskImage = e.style.maskImage = inkMask(); e.style.maskPosition = `${-Math.round(noise(i, 5) * 90)}px ${-Math.round(noise(i, 6) * 90)}px`;
      s.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.05, ease: 'none' }, t - 0.1).fromTo(e, { scale: 1.42, rotation: tilt - 5 }, { scale: 1, rotation: tilt, duration: 0.1, ease: 'power2.in' }, t - 0.1).to(r.v.firstChild, { opacity: 0, duration: 0.03, ease: 'none' }, t); r.y.to(4, t, 0.03).to(0, t + 0.03, 0.16, 'enter'); if (sfx) s.sfx('stamp', t, { gain: -2 }); r.verdict = kind; return api; },
    focus(ids, at, d = 0.25) { const keep = ids === null ? null : [].concat(ids).map(ix), t = s.at(at); R.forEach((r, i) => r.o.to(!keep || keep.includes(i) ? 1 : dim, t, d)); return api; } };
  claims.forEach((q, i) => { if (q.at !== undefined) api.row(i, q.at); if (q.verdict && q.seen !== undefined) api.verdict(i, q.verdict, q.seen); }); return api;
}

// ------------------------------------------------------------------ the gauge
/** Split a formatted value into its number and its unit: '4 months' is a big 4 and a small "months". */
const split = str => { const m = /^([^\d]*[\d.,]+\s?(?:(?:%|k|m|bn|tn)(?![a-z]))?)(.*)$/.exec(str) || [0, str, '']; return [m[1].trim(), m[2].trim()]; };
/** An orthogonal route through points, with rounded corners. */
const pipe = (pts, r = 28) => { let d = `M${pts[0]}`; for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, q = Math.min(r, u / 2, v / 2); d += `L${b[0] + (a[0] - b[0]) / u * q},${b[1] + (a[1] - b[1]) / u * q}Q${b[0]},${b[1]} ${b[0] + (c[0] - b[0]) / v * q},${b[1] + (c[1] - b[1]) / v * q}`; } return d + `L${pts.at(-1)}`; };

/** A level in a container: reserves, an emergency fund, a context window, a daily limit.
 *  const g = gauge(s, { x: 560, y: 230, w: 340, h: 600, max: 6, value: 6, format: '0 months', label: 'Emergency fund', marks: 6, feeds: [{ label: 'Rent', icon: 'house' }] });   // await icons(s, ['house']) first
 *  g.level(4, 'down to four', { note: 'Boiler' }).level(0, 'the job goes', { dur: 1.6 });          // what drains leaves a pale block with the note in it; at zero the feeds turn grey
 *  g.limit(3, 'Safe minimum', 'never go below');  const pay = gauge(s, { ... });  g.refill(4, 'refill it', { from: pay, dur: 2, steps: 4 });    // from another gauge, in pulses (rate: what it loses per unit gained, 1)
 *  dir: 'v' (340 x 600) or 'h' (1400 x 150). parts: [{ id, label, value, color }] fills it in named layers instead of value: g.add('files', 'your files').drop('files', 'forgets them').
 *  Options: max 100, value 0, format, label, marks (a count, or values, or [[value, 'text']]), color 'c1', low (at or under this the level turns to `lowColor`, 'bad'), feeds, read true (the number rides beside the level; 'top' keeps it above the container, for several in a row; false: none),
 *  at (when it draws itself, 0.2), sfx true, parent. x, y, w, h are the container itself; labels sit outside it: number left, marks and limits right ('h': above and below). */
export function gauge(s, { dir = 'v', x, y, w, h, max = 100, value = 0, format, label, marks, color = 'c1', low, lowColor = 'bad', parts, feeds = [], read = true, at = 0.2, sfx = true, parent } = {}) {
  const V = dir === 'v', f = F(format), t0 = s.at(at); if (typeof format === 'string' && /%/.test(format) && max > 5) s.fail(`gauge: the pattern '${format}' reads 0.82 as 82%. With max: ${max}, write format: v => Math.round(v) + '%'`); w ??= V ? 340 : Math.min(1400, s.W - 200); h ??= V ? 600 : 150; x ??= (s.W - w) / 2; y ??= (s.H - h) / 2 - (V ? 10 : 30);
  const wall = 9, g = 10, i0 = wall + g, len = V ? h - i0 - 22 : w - 2 * i0, on = u => { const v = clamp(u, 0, max * (V ? 1.09 : 1)); return V ? h - i0 - len * v / max : i0 + len * v / max; }, hit = (n, t, gain) => sfx && s.sfx(n, Math.max(0, t), { gain });
  const el = place(div('nm-gauge ' + dir, '', parent || s.world), { x, y, w, h }), root = svg('svg', { width: w, height: h }, el), id = `ga${Math.round(x)}-${Math.round(y)}-${el.parentNode.children.length}`, r = 24;
  const cp = svg('clipPath', { id }, svg('defs', {}, root)); svg('rect', { x: i0, y: V ? -400 : i0, width: V ? w - 2 * i0 : len, height: V ? h - i0 + 400 : h - 2 * i0, rx: V ? r - 12 : 8 }, cp);
  const pipes = svg('g', { fill: 'none', 'stroke-width': 12 }, root), body = svg('g', { 'clip-path': `url(#${id})` }, root), over = svg('g', {}, root), lines = svg('g', {}, root);
  const P = (parts || [{ id: 'level', value, on: true }]).map((q, i) => { const e = svg('rect', {}, body), ghost = svg('rect', {}, body); body.prepend(ghost); e.style.fill = col(q.color || (parts ? 'c' + (i % 4 + 1) : color)); ghost.style.fill = `color-mix(in srgb, ${col(q.color || color)} 20%, var(--bg))`; const l = q.label && parts && div('nm-ga-part', q.label, el); if (l) Object.assign(l.style, { color: onto(q.color || 'c' + (i % 4 + 1), el), background: col(q.color || 'c' + (i % 4 + 1)) }); return { ...q, e, ghost, l, v: q.on ? track(0).to(q.value, t0 + 0.3, 0.6, 'move') : track(0), was: track(0), g: track(0) }; });
  const total = t => P.reduce((a, q) => a + q.v(t), 0), rect = (e, a, b) => { const p = Math.min(on(a), on(b)), d = Math.abs(on(b) - on(a)); for (const [k, v] of Object.entries(V ? { x: i0, y: p, width: w - 2 * i0, height: d } : { x: p, y: i0, width: d, height: h - 2 * i0 })) e.setAttribute(k, v.toFixed(2)); };
  const shell = svg('path', { d: V ? `M-14,${wall / 2}H${wall / 2}V${h - r}a${r - wall / 2},${r - wall / 2} 0 0 0 ${r - wall / 2},${r - wall / 2}H${w - r}a${r - wall / 2},${r - wall / 2} 0 0 0 ${r - wall / 2},${-(r - wall / 2)}V${wall / 2}H${w + 14}` : `M${r},${wall / 2}H${w - r}a${r - wall / 2},${r - wall / 2} 0 0 1 ${r - wall / 2},${r - wall / 2}V${h - r}a${r - wall / 2},${r - wall / 2} 0 0 1 ${-(r - wall / 2)},${r - wall / 2}H${r}a${r - wall / 2},${r - wall / 2} 0 0 1 ${-(r - wall / 2)},${-(r - wall / 2)}V${r}a${r - wall / 2},${r - wall / 2} 0 0 1 ${r - wall / 2},${-(r - wall / 2)}Z`, fill: 'none', 'stroke-width': wall }, root); shell.style.stroke = 'var(--ink)';
  drawIn(s, shell, t0, 0.7); hit('pencil', t0, -8);
  // marks: a tick and a value outside, and a gap across the fill, so the level can be counted
  const M = (Array.isArray(marks) ? marks.map(m => [].concat(m)) : marks ? d3.range(0, marks + 1).map(i => [max * i / marks]) : []).map(([v, tx], i) => { const p = on(v), tick = svg('line', V ? { x1: w + 14, x2: w + 34, y1: p, y2: p } : { x1: p, x2: p, y1: h + 14, y2: h + 34 }, lines), e = div('nm-ga-mark', tx ?? split(f(v))[0], el); tick.setAttribute('stroke-width', 3); tick.style.stroke = 'var(--ink-3)';
    if (V) place(e, { x: w + 48, y: p - 24 }); else { place(e, { x: p, y: h + 40 }); e.style.transform = 'translateX(-50%)'; } const c = v > 0 && v < max && svg('line', V ? { x1: i0, x2: w - i0, y1: p, y2: p } : { x1: p, x2: p, y1: i0, y2: h - i0 }, over); if (c) { c.setAttribute('stroke-width', 5); c.style.stroke = 'var(--bg)'; } s.tl.from([tick, e], { opacity: 0, duration: 0.25, ease: 'none' }, t0 + 0.35 + i * 0.03); return { v, e, tick, c }; });
  const name = label && div('nm-ga-name', label, el); if (name) { place(name, V ? { x: w / 2, y: h + 26 } : { x: 0, y: read ? -232 : -84 }); wipeIn(s, name, t0 + 0.1); }
  const above = V && read === 'top', num = read && div('nm-ga-num' + (above ? ' top' : ''), '<b></b><span></span>', el), tip = read && svg('path', { d: V ? 'M-44,-15L-20,0L-44,15Z' : 'M-15,-40L0,-16L15,-40Z' }, lines); if (read) { tip.style.fill = 'var(--ink)'; if (above) tip.style.display = 'none'; s.tl.from([num, tip], { opacity: 0, duration: 0.3, ease: 'none' }, t0 + 0.3); }
  // what depends on it
  const fh = 108, below = !V || (parent ? false : x + w + 660 > s.W), m = feeds.length, wide = V && below ? s.W - 144 : w, ox = V && below ? 72 - x : 0, fw = below ? (wide - (m - 1) * 28) / Math.max(1, m) : 380, fx = i => (below ? ox + i * (fw + 28) : w + 260), fy = i => (below ? h + (V ? 200 : marks ? 190 : 120) + fh / 2 : h / 2 + (i - (m - 1) / 2) * (fh + 28));
  const D = feeds.map((q, i) => { const e = place(div('nm-ga-feed', `${q.icon ? icon(q.icon, 60) : ''}<span>${q.label}</span>`, el), { x: fx(i), y: fy(i) - fh / 2, w: fw, h: fh }), d = V && below ? pipe([[w + 4, h - 56], [w + 110, h - 56], [w + 110, h + 130], [fx(i) + fw / 2, h + 130], [fx(i) + fw / 2, fy(i) - fh / 2 - 6]]) : V ? pipe([[w + 4, h - 56], [w + 150, h - 56], [w + 150, fy(i)], [fx(i) - 8, fy(i)]]) : pipe([[fx(i) + fw / 2, h + 4], [fx(i) + fw / 2, fy(i) - fh / 2 - 6]]), base = svg('path', { d }, pipes), flow = svg('path', { d, pathLength: 1 }, pipes); base.style.stroke = 'var(--line)'; flow.style.stroke = col(color); const tq = t0 + 0.5 + i * 0.12, p = track(0).to(1, tq, 0.5, 'move'); if (e.scrollWidth > e.clientWidth + 1) s.fail(`gauge: the feed "${q.label}" is wider than its box (${Math.round(fw)} px). Use a shorter word, or fewer feeds`); s.tl.from(e, { opacity: 0, duration: 0.25, ease: 'none' }, tq + 0.3); return { e, base, flow, p }; });
  const lim = [], alarm = `color-mix(in srgb, ${col(lowColor)} 86%, var(--ink))`;
  s.onFrame(t => {
    const now = total(t), alive = smooth(0, max * 0.04, now), tone = low !== undefined && now <= low + max * 1e-6; let a = 0;
    for (const q of P) { const v = q.v(t), b = a + v; rect(q.e, a, b); if (!parts) put(q.e, 'fill', col(tone ? lowColor : color)); const gv = q.g(t); rect(q.ghost, b, Math.max(b, a + q.was(t))); put(q.ghost, 'opacity', gv); if (q.note) for (const n of q.note) { const u = on(n.a), z = on(n.b); put(n.e, 'opacity', clamp((n.a - b) / (n.a - n.b) * 2 - 1) * n.o(t)); }
      if (q.l) { const room = Math.abs(on(b) - on(a)), need = V ? 62 : q.l.offsetWidth + 36, m = (on(a) + on(b)) / 2; put(q.l, 'opacity', smooth(need * 0.96, need * 1.02, room)); put(q.l, 'transform', V ? `translate(-50%,-50%) translate(${w / 2}px,${m.toFixed(1)}px)` : `translate(-50%,-50%) translate(${m.toFixed(1)}px,${h / 2}px)`); } a = b; }
    const p = clamp(on(now), V ? on(max * 1.1) : 0, V ? h : w); if (read) { const mv = P.map(q => q.v.move(t)).find(Boolean), [b, u] = split(f(mv && mv.d ? tidy(now, mv) : now)); put(num.children[0], 'text', b); put(num.children[1], 'text', u); const bad = tone || now <= 0 || now > max * 1.0001; put(num, 'color', bad ? alarm : 'var(--ink)'); put(tip, 'fill', bad ? alarm : 'var(--ink)'); tip.setAttribute('transform', V ? `translate(0,${p.toFixed(2)})` : `translate(${p.toFixed(2)},0)`);
      put(num, 'transform', above ? `translate(-50%,-100%) translate(${w / 2}px,-46px)` : V ? `translate(-100%,-50%) translate(-62px,${clamp(p, 14, h - 40).toFixed(2)}px)` : `translate(-50%,-100%) translate(${clamp(p, num.offsetWidth / 2, w - num.offsetWidth / 2).toFixed(2)}px,-44px)`); }
    for (const m of M) { if (m.c) put(m.c, 'opacity', now > m.v ? 1 : 0); put(m.e, 'visibility', lim.some(l => l.o(t) > 0.1 && Math.abs(on(l.v) - on(m.v)) < (V ? 46 : 0)) ? 'hidden' : 'visible'); }
    for (const l of lim) { const o = l.o(t); put(l.e, 'opacity', smooth(0.4, 1, o)); l.l.setAttribute(V ? 'x2' : 'y2', (l.p0 + (l.p1 - l.p0) * o).toFixed(1)); }
    for (const q of D) { const o = q.p(t); q.base.style.opacity = o > 0 ? 1 : 0; const z = o * alive; put(q.flow, 'strokeDasharray', z < 1 ? '1 1' : 'none'); put(q.flow, 'strokeDashoffset', (1 - z).toFixed(4)); put(q.flow, 'opacity', z > 0.002 ? 1 : 0); put(q.e, 'color', alive > 0.5 ? 'var(--ink)' : 'color-mix(in srgb, var(--ink-2) 86%, var(--bg))'); q.e.classList.toggle('off', alive <= 0.5); }
  });
  const find = k => P.find(q => q.id === k) || (s.fail(`gauge: no part "${k}"`), P[0]); let cur = Object.fromEntries(P.map(q => [q.id, q.on ? q.value : 0]));
  const api = { el, x, y, w, h, max, V, on, color, value: () => d3.sum(Object.values(cur)),
    /** Move the level, in `dur` seconds: level(4, 'down to four', 1.2), or { dur, note, part }. note: a few words on what took it, left in the space it leaves. */
    level(v, at, o = {}) { const { dur = 0.9, note, ease: ez = 'none', part = P[0].id } = typeof o === 'number' ? { dur: o } : o, q = find(part), t = s.at(at), from = cur[part]; cur[part] = v; q.was.to(from, t, 0); q.g.to(0, Math.max(0, t - 0.15), 0.15); if (v < from) q.g.to(1, t, 0); q.v.to(v, t, dur, ez); for (const n of q.note || []) n.o.to(0, Math.max(0, t - 0.15), 0.15);
      if (note && v < from) { const e = div('nm-ga-note', note, el), m = (on(v) + on(from)) / 2; e.style.transform = V ? `translate(-50%,-50%) translate(${w / 2}px,${m}px)` : `translate(-50%,-50%) translate(${m}px,${h / 2}px)`; e.style.maxWidth = (V ? w - 2 * i0 - 20 : Math.abs(on(v) - on(from)) - 20) + 'px'; (q.note ||= []).push({ e, a: from, b: v, o: track(0).to(1, t, 0) }); }
      hit(v < from ? 'slide' : 'count', t, -8); if (v <= 0 && from > 0) hit('thump-deep', t + dur, -4); return api; },
    /** Named layers, one on top of the other. */
    add(k, at, { dur = 0.7 } = {}) { const q = find(k); cur[k] = q.value; q.v.to(q.value, s.at(at), dur, 'none'); hit('slide', s.at(at), -8); return api; },
    drop(k, at, { dur = 0.6 } = {}) { const q = find(k); cur[k] = 0; q.v.to(0, s.at(at), dur, 'move'); hit('swipe', s.at(at), -8); return api; },
    /** A line across the container that the level is judged against. */
    limit(v, words, at) { const t = s.at(at), p = on(v), l = svg('line', V ? { x1: 0, x2: 0, y1: p, y2: p } : { x1: p, x2: p, y1: 0, y2: 0 }, lines), e = div('nm-ga-lim', words, el); l.setAttribute('stroke-width', 7); l.style.stroke = 'var(--ink)'; if (V) place(e, { x: w + 74, y: p - 28 }); else { place(e, { x: p, y: h + (M.length ? 118 : 60) }); e.style.transform = `translateX(${v / max > 0.7 ? -100 : v / max < 0.3 ? 0 : -50}%)`; e.style.marginLeft = v / max > 0.7 ? '-18px' : 0; if (v / max > 0.7) e.style.top = h + (M.length ? 92 : 40) + 'px'; }
      lim.push({ v, l, e, p0: V ? 0 : -16, p1: V ? w + 58 : h + (M.length ? 148 : 90), o: track(0).to(1, t, 0.45, 'move') }); hit('pencil', t, -5); return api; },
    /** Fill it from another gauge (from) through a pipe, at once or in steps. Without `from` the level simply rises. */
    refill(v, at, { from, dur = 1.2, steps = 1, rate = 1 } = {}) { const t = s.at(at), a = cur[P[0].id]; if (!from) return api.level(v, at, { dur }); cur[P[0].id] = v; const q = P[0], S = [from.x - x, from.y - y], side = from.x > x, top = -56, out = from.V ? [[S[0] + (side ? 0 : from.w), S[1] + from.h - 46], [S[0] + (side ? -60 : from.w + 60), S[1] + from.h - 46]] : [[S[0] + from.w / 2, S[1] + from.h], [S[0] + from.w / 2, S[1] + from.h + 40]];
      const pts = V ? [...out, [out[1][0], top], [w / 2, top], [w / 2, 36]] : [...out, [w / 2, out[1][1]], [w / 2, 0]], d = pipe(pts, 34), base = svg('path', { d }, pipes), n = steps, gapT = dur / n, run = 0.34, fl = d3.range(n).map(() => { const e = svg('path', { d, pathLength: 1 }, pipes); e.style.stroke = col(from.color); return e; }), L = track(0).to(1, Math.max(0, t - 0.7), 0.5, 'move'); base.setAttribute('pathLength', 1); base.style.stroke = 'var(--line)'; q.g.to(0, Math.max(0, t - 0.15), 0.15); for (const z of q.note || []) z.o.to(0, Math.max(0, t - 0.15), 0.15);
      s.onFrame(k => { put(base, 'strokeDasharray', `${L(k).toFixed(4)} 1`); fl.forEach((e, i) => { const u = t + i * gapT, hd = clamp((k - u) / run), tl = clamp((k - u - (n > 1 ? run * 0.6 : gapT)) / run); put(e, 'strokeDasharray', `0 ${tl.toFixed(4)} ${Math.max(0, hd - tl).toFixed(4)} 2`); put(e, 'opacity', hd > tl ? 1 : 0); }); });
      for (let i = 0; i < n; i++) { const u = t + i * gapT, step = n > 1 ? run * 0.6 : gapT; from.take?.((v - a) / n * rate, u, step); q.v.to(a + (v - a) * (i + 1) / n, u + run, step, 'none'); hit(n > 1 ? 'blip' : 'slide', u + run, -6); } return api; },
    take(v, t, d) { const k = P[0].id; cur[k] -= v; P[0].v.to(cur[k], t, d, 'none'); } };
  return api;
}

// ------------------------------------------------------------------ true scale
/** Familiar things in metres, standing on y = 0: [width, height, words, shapes]. Class b is cut out in the background colour, l is a thin line in it. */
const THING = {
  coin: [0.024, 0.024, 'a coin', '<circle cx=".012" cy="-.012" r=".012"/><circle class="l" cx=".012" cy="-.012" r=".0094"/><path class="l" d="M.0104-.0148L.0126-.0172V-.0068M.0098-.0068H.0154"/>'],
  phone: [0.072, 0.147, 'a phone', '<rect y="-.147" width=".072" height=".147" rx=".0105"/><rect class="b" x=".0035" y="-.1435" width=".065" height=".14" rx=".0075"/><rect x=".026" y="-.1395" width=".02" height=".0055" rx=".00275"/>'],
  sheet: [0.21, 0.297, 'an A4 sheet', '<rect y="-.297" width=".21" height=".297"/><rect class="b" x=".004" y="-.293" width=".202" height=".289"/><path d="M.025-.26h.09v.012h-.09zM.025-.225h.16v.007h-.16zM.025-.2h.16v.007h-.16zM.025-.175h.16v.007h-.16zM.025-.15h.16v.007h-.16zM.025-.125h.1v.007h-.1z"/>'],
  person: [0.52, 1.7, 'a person', '<circle cx=".26" cy="-1.585" r=".115"/><path d="M.13-1.44H.39Q.52-1.44 .52-1.31V-.84Q.52-.785 .47-.785T.42-.84V-1.24H.4V-.06Q.4 0 .335 0T.27-.06V-.74H.25V-.06Q.25 0 .185 0T.12-.06V-1.24H.1V-.84Q.1-.785 .05-.785T0-.84V-1.31Q0-1.44 .13-1.44z"/>'],
  door: [0.86, 2.04, 'a door', '<rect y="-2.04" width=".86" height="2.04"/><rect class="l" x=".14" y="-1.88" width=".58" height=".78"/><rect class="l" x=".14" y="-.92" width=".58" height=".74"/><circle class="b" cx=".775" cy="-1.01" r=".034"/>'],
  car: [4.3, 1.46, 'a car', '<path d="M.06-.3L.1-.72Q.14-.86 .4-.9L1.02-.98 1.55-1.38Q1.66-1.46 1.86-1.46H2.7Q2.92-1.46 3.06-1.36L3.62-.96Q4.18-.9 4.24-.66L4.3-.3z"/><path class="b" d="M1.28-.97L1.72-1.3H2.18V-.97zM2.28-.97V-1.3H2.72Q2.86-1.3 2.94-1.24L3.3-.97z"/><circle class="b" cx=".92" cy="-.33" r=".42"/><circle class="b" cx="3.42" cy="-.33" r=".42"/><circle cx=".92" cy="-.33" r=".33"/><circle cx="3.42" cy="-.33" r=".33"/><circle class="b" cx=".92" cy="-.33" r=".14"/><circle class="b" cx="3.42" cy="-.33" r=".14"/>'],
  bus: [11, 4.4, 'a bus', '<path d="M.5-4.4H10.4Q11-4.4 11-3.8V-.4H0V-3.9Q0-4.4 .5-4.4z"/><path class="b" d="M.5-3.85H2.6V-2.95H.5zM2.85-3.85H4.95V-2.95H2.85zM5.2-3.85H7.3V-2.95H5.2zM7.55-3.85H10.4V-2.95H7.55zM.5-2.15H2.6V-1.25H.5zM2.85-2.15H4.95V-1.25H2.85zM5.2-2.15H7.3V-1.25H5.2zM8.9-2.15H9.55V-.7H8.9zM9.7-2.15H10.4V-.7H9.7z"/><circle class="b" cx="2" cy="-.5" r=".66"/><circle class="b" cx="7.6" cy="-.5" r=".66"/><circle cx="2" cy="-.5" r=".5"/><circle cx="7.6" cy="-.5" r=".5"/>'],
  house: [8, 8.6, 'a house', '<path d="M5.6-8.3H6.5V-6H5.6zM4-8.6L8-5.1H7.4V0H.6V-5.1H0z"/><path class="b" d="M1.5-4.6H2.9V-3.2H1.5zM5.1-4.6H6.5V-3.2H5.1zM1.5-2.2H2.9V-.8H1.5zM5.1-2.2H6.5V-.8H5.1zM3.5-2.2H4.5V0H3.5z"/>'],
  pitch: [105, 68, 'a football pitch', '<rect y="-68" width="105" height="68"/><path class="l" d="M4-4H101V-64H4zM52.5-4V-64M43.35-34a9.15 9.15 0 0 0 18.3 0a9.15 9.15 0 0 0 -18.3 0M4-14H20V-54H4M101-14H85V-54H101"/>'],
  tower: [125, 330, 'the Eiffel Tower', '<path d="M0 0Q25-40 30-57T45-115Q55-175 58-276L61.5-296 62-330H63L63.5-296 67-276Q70-175 80-115T95-57Q100-40 125 0H100Q92-44 62.5-44T25 0z"/><path class="b" d="M45-64H80Q74-85 71-108H54Q51-85 45-64z"/><path d="M25-62H100V-54H25zM41-120H84V-113H41zM55-281H70V-275H55z"/>'],
};
const thing = o => { const [name, words] = [].concat(o), q = typeof name === 'object' ? name : THING[name]; return q && (Array.isArray(q) ? { w: q[0], h: q[1], words: words ?? q[2], art: q[3], tile: name } : q); };

/** Things in true proportion, and a camera that travels between them. Every one of them is the same small square (or cube), so 21,458 and 14.5 billion can be felt side by side.
 *  const c = trueScale(s, { each: 1e-4, items: [                              // each: the size of ONE, in square metres (cubic metres for cubes). 1e-4 is a square centimetre
 *    { id: 'names', value: 21458, label: 'names on the register', noun: 'names', object: 'door' },
 *    { id: 'shares', value: 14532182000, label: 'shares', noun: 'shares', object: 'tower', color: 'c2' }] });
 *  c.show('names', 'every name').zoomTo('shares', 'now the shares', { land: '14.5 billion' }).cover('shares', 'pitch', 'football pitches', { label: 'about 200 football pitches' });
 *  The grid regroups by itself as the camera pulls back, and the key under the floor always says what one of its cells stands for.
 *  zoomTo(id | [ids], at, { dur 2.4, land }): land is the phrase on which the camera arrives and the label is read. Objects: coin, phone, sheet, person, door, car, bus, house, pitch, tower, or
 *  { w, h, words, art } in metres; ['door', 'your front door'] renames one. An object too small or too big to compare with fails, and says which would do. shape 'cube' draws cubes: for money, { each: 1.14e-8, noun: '$' } is $1 as a share of a stack of $100 notes.
 *  Items: id, value, label, noun, color, object, text (the big words, "14.5 billion" by default). Options: noun, base (the floor's y), size (height of what is framed), start (first id), at 0.3, sfx true, parent. */
export function trueScale(s, { items, each = 1, shape = 'square', noun = '', base, size, start, at = 0.3, sfx = true, parent } = {}) {
  const cube = shape === 'cube', { W, H } = s, flat = W >= H, EDGE = flat ? 96 : 60, Y = base ?? Math.round(H * (flat ? 0.745 : 0.62)), S = size ?? Math.min(H * 0.5, W * 0.54), u = cube ? Math.cbrt(each) : Math.sqrt(each), LO = cube ? 8 : 12, KB = LO * 10, C = Math.cos(Math.PI / 6), t0 = s.at(at), hit = (n, t, g) => sfx && s.sfx(n, Math.max(0, t), { gain: g });
  const el = place(div('nm-ts', '', parent || s.world), { x: 0, y: 0, w: W, h: H }), root = svg('svg', { width: W, height: H }, el), body = svg('g', {}, root), things = svg('g', { class: 'nm-ts-things' }, root), over = svg('g', {}, root), floor = !cube && svg('line', { x1: 0, x2: W, y1: Y + 2, y2: Y + 2, 'stroke-width': 4 }, root);
  if (floor) { floor.style.stroke = 'var(--ink)'; s.tl.from(floor, { attr: { x2: 0 }, duration: 0.6, ease: 'move' }, t0); }
  // The ground plan in metres: thing, item, thing, item. Gaps belong to the bigger neighbour, so whatever comes next starts far outside the frame.
  let cur = 0; const I = items.map((q, i) => {
    const a = (cube ? Math.cbrt : Math.sqrt)(Math.max(0, q.value) * each), bw = cube ? 2 * C * a : a, th = q.object && thing(q.object), g = 0.1 * Math.max(bw, (th?.h || 0) * 0.6), n = q.noun ?? noun, it = { id: i, color: 'c' + (i % 4 + 1), ...q, a, bw, th, n };
    if (q.object && !th) s.fail(`trueScale: no object called "${q.object}". There are: ${Object.keys(THING).join(', ')}`); if (!(q.value > 0)) s.fail(`trueScale: "${q.label}" is ${q.value}. An area needs a value above 0`);
    cur += i || th ? g : 0; if (th) { it.ox = cur; cur += th.w + g; } it.x = cur; cur += bw;
    const G = it.g = svg('g', {}, body); it.fill = d3.range(cube ? 3 : 1).map(k => { const e = svg(cube ? 'polygon' : 'rect', {}, G), c = col(it.color); e.style.fill = cube ? [c, `color-mix(in srgb, ${c} 74%, #000)`, `color-mix(in srgb, ${c} 66%, #fff)`][k] : c; return e; }); it.grid = d3.range(14).map(() => { const e = svg('path', { fill: 'none' }, G); e.style.stroke = 'var(--bg)'; e.style.display = 'none'; return e; }); it.cover = svg('g', {}, G);
    if (th) { it.obj = svg('g', {}, things); it.obj.innerHTML = th.art; it.tag = div('nm-ts-tag', th.words, el); it.tw = it.tag.offsetWidth; }
    it.lab = div('nm-ts-lab', `<b>${q.text ?? big(q.value, /^\W+$/.test(n) ? n : '')}</b><span>${q.label ?? ''}</span>`, el); it.lw = it.lab.offsetWidth; it.lh = it.lab.offsetHeight; it.line = svg('line', { 'stroke-width': 3 }, over); it.line.style.stroke = 'var(--ink-2)'; it.rise = track(0); it.says = track(0); it.seen = track(0); return it; });
  const find = id => I.find((q, i) => q.id === id || i === id) || (s.fail(`trueScale: no item "${id}"`), I[0]);
  const key = div('nm-ts-key', '', el), sw = [0, 1].map(() => { const g = svg('g', {}, over); return { g, f: d3.range(cube ? 3 : 1).map(k => { const e = svg('polygon', {}, g); return e; }) }; }), KY = Y + (flat ? 24 : 92), keyO = track(0); let kw = 0;

  // The camera: a scale and a place. Between two views it zooms about one fixed point, so nothing drifts sideways.
  const view = ids => { const L = [].concat(ids).map(find), A = L[0], x0 = A.th ? A.ox : A.x, x1 = Math.max(...L.map(q => q.x + q.bw)), up = Math.max(...L.map(q => Math.max(cube ? 1.5 * q.a : q.a, q.th ? q.th.h : 0))), down = cube ? Math.max(...L.map(q => q.a / 2)) : 0, prev = I[I.indexOf(A) - 1], room = prev && flat ? prev.lw + 56 : 0, w = x1 - x0;
    const k = Math.min(S / (up + down), (W - 2 * EDGE - room) / w), F = L.at(-1); let left = Math.max(EDGE + room, (W - w * k + room) / 2); if (!cube) left = Math.max(EDGE, left - Math.max(0, left + (F.x - x0) * k + F.lw - W + EDGE)); let c = u * k * 10 ** Math.max(0, Math.ceil(Math.log10(LO / (u * k)))); return { k, x: x0 + (W / 2 - left) / k, y: Y - down * k, key: left + (F.x - x0) * k - KB + Math.min(KB, c), focus: F, only: F.a / u < 1.01, last: Math.max(...L.map(q => I.indexOf(q))) }; };
  // An object is there to be compared with: both it and its item must be big enough to see together
  for (const q of I) if (q.th) { const k = view(q.id).k, o = q.th.h * k, a = q.a * k; if (o < 28 || a < 8) s.fail(`trueScale: beside "${q.label}", ${q.th.words} is ${o < 28 ? `only ${Math.round(o)} px high` : 'so big that the item disappears'}. Better: ${Object.keys(THING).filter(n => { const r = THING[n][1] / q.a; return r > 0.12 && r < 6; }).join(', ') || 'an object of your own, { w, h, words, art }'}`); }
  const half = (X, Z, w, h, k) => { const r = 9.15 * k; return `M${(X + w / 2).toFixed(1)},${Z.toFixed(1)}v${(-h).toFixed(1)}M${(X + w / 2 - r).toFixed(1)},${(Z - h / 2).toFixed(1)}a${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${(2 * r).toFixed(1)},0a${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${(-2 * r).toFixed(1)},0`; }, inner = svg('path', { fill: 'none', 'stroke-width': 2 }, over);
  const cams = [{ t: -1, d: 0, b: view(start ?? I[0].id) }], E = ease('inout'), mix = (a, b, p) => { const r = Math.log(b.k / a.k), k = a.k * Math.exp(r * p), q = Math.abs(r) < 0.15 ? p : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k); return { k, x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, p), key: lerp(a.key, b.key, p), focus: p < 0.5 ? a.focus : b.focus, next: b.focus, only: p < 0.5 ? a.only : b.only, last: lerp(a.last, b.last, p), go: clamp(5 * Math.min(p, 1 - p)) }; };
  const cam = t => { let q = cams[0]; for (const m of cams) if (m.t <= t) q = m; return q.d && t < q.t + q.d ? mix(q.a, q.b, E((t - q.t) / q.d)) : q.b; };
  const iso = (x, y, a) => { const h = a * C; return { L: [[x, y + a / 2], [x - h, y], [x - h, y - a], [x, y - a / 2]], R: [[x, y + a / 2], [x + h, y], [x + h, y - a], [x, y - a / 2]], T: [[x, y - a / 2], [x - h, y - a], [x, y - 1.5 * a], [x + h, y - a]] }; }, pts = p => p.map(q => q.map(v => v.toFixed(2)).join()).join(' ');

  const cell = k => { const n = Math.max(0, Math.ceil(Math.log10(LO / (u * k)) - 1e-9)); return [n, u * k * 10 ** n]; }, next = c => { const [n, p] = cell(c.k); return n ? (1 - smooth(KB, KB * 1.4, p * 10)) * (c.go || 0) : 0; }, swatch = (t, c) => (keyO(t) && !c.only ? c.focus.key?.(t, c.k)?.w ?? Math.min(KB * 1.4, lerp(1, 10, smooth(0, 0.35, next(c))) * cell(c.k)[1]) * (cube ? 2 * C : 1) : 0);
  s.onFrame(t => {
    const c = cam(t), k = c.k, sx = m => (m - c.x) * k + W / 2, lim = v => clamp(v, -80, W + 80);
    for (const [i, q] of I.entries()) { const l = sx(q.x), a = q.a * k, here = clamp((c.last - i + 1) * 5), r = q.rise(t), on = r > 0 && here > 0 && l < W + 40 && l + q.bw * k > -40; put(q.g, 'display', on ? '' : 'none');
      if (on) { const x0 = lim(l), x1 = lim(l + q.bw * k), top = Math.max(-80, c.y - a * r);
        put(q.g, 'opacity', (cube ? r * here : here).toFixed(3)); if (cube) { const f = iso(l + a * C, c.y, a); q.fill.forEach((e, i) => e.setAttribute('points', pts([f.L, f.R, f.T][i]))); }
        else for (const [n, v] of [['x', x0], ['y', top], ['width', Math.max(0.6, x1 - x0)], ['height', Math.max(0.6, c.y - top)]]) q.fill[0].setAttribute(n, v.toFixed(2));
        const used = new Set();
        for (let n = 0; n < 14; n++) { const p = u * k * 10 ** n; if (p < 9 || (cube && a / p > 60)) continue; if (p >= a * 0.999) break; const e = q.grid[n]; used.add(e); put(e, 'display', ''); put(e, 'opacity', smooth(9, 24, p).toFixed(3)); e.setAttribute('stroke-width', lerp(1, 5, clamp((p - 12) / 170)).toFixed(2)); let d = '';
          if (cube) { const X = l + a * C, B = c.y + a / 2, h = a * C; for (let j = 1; j * p < a; j++) { const g = j * p, dx = g * C, dy = g / 2; d += `M${X - dx},${B - dy}v${-a}l${h},${-a / 2}M${X + dx},${B - dy}v${-a}l${-h},${-a / 2}M${X - h},${B - a / 2 - g}L${X},${B - g}l${h},${-a / 2}`; } }
          else { const slip = Math.min(8, p * 0.12); for (let j = Math.max(1, Math.ceil((x0 - l) / p)); l + j * p < Math.min(x1, l + a - slip); j++) d += `M${(l + j * p).toFixed(2)},${c.y}V${top.toFixed(2)}`; for (let j = 1; c.y - j * p > Math.max(top, c.y - a + slip); j++) d += `M${x0.toFixed(2)},${(c.y - j * p).toFixed(2)}H${x1.toFixed(2)}`; } e.setAttribute('d', d); }
        for (const e of q.grid) if (!used.has(e)) put(e, 'display', 'none');
        q.tiles?.(t, l, a, k, c.y); }
      if (q.obj) { const o = sx(q.ox), hp = q.th.h * k, vis = q.seen(t) > 0 && here > 0 && o < W + 40 && o + q.th.w * k > 0 && hp > 0.5; put(q.obj, 'display', vis ? '' : 'none'); if (vis) put(q.obj, 'opacity', here.toFixed(3)), q.obj.setAttribute('transform', `translate(${o.toFixed(2)},${c.y.toFixed(2)}) scale(${k.toPrecision(7)},${(k * q.seen(t)).toPrecision(7)})`);
        const w = q.th.w * k, cx = flat ? Math.min(o + w / 2, c.key + KB - swatch(t, c) - 40 - q.tw / 2) : o + w / 2; put(q.tag, 'opacity', (vis ? here * smooth(12, 24, hp) * (c.focus === q ? 1 : smooth(60, 90, hp)) * smooth(W, W - 200, o) * smooth(150, 40, o + w / 2 - cx - q.tw / 2) * smooth(0.7, 1, q.seen(t)) : 0).toFixed(3)); put(q.tag, 'transform', `translate(${clamp(cx - q.tw / 2, EDGE, W - EDGE - q.tw).toFixed(1)}px,${Y + 24}px)`); } }
    // Labels, from the right: each one gives way to what stands to its right
    const placed = []; for (let i = I.length - 1; i >= 0; i--) { const q = I[i], l = sx(q.x), wd = q.bw * k, a = q.a * k, top = c.y - (cube ? 1.5 : 1) * a, nx = I[i + 1], tiny = smooth(150, 40, a), up = lerp(24, flat || !nx ? 128 : S + nx.lh + 90, tiny); let y = (flat ? top : Math.min(top, c.y - (q.th ? q.th.h * k : 0))) - up - q.lh, x = cube ? l + wd / 2 - q.lw / 2 : l; if (!flat) x = Math.min(x, W - EDGE - q.lw);
      for (const b of placed) { const v = Math.min(y + q.lh + 16, b.y1) - Math.max(y - 16, b.y0), f = smooth(0, 50, v); if (f && x + q.lw + 44 > b.x) x = lerp(x, b.x - 44 - q.lw, f); }
      const old = nx ? smooth(90, 40, nx.a * k) * (I[i + 2] ? 1 : 0) * smooth(0, 0.3, nx.says(t)) : 0, o = q.says(t) > 0 ? smooth(0, 70, y) * smooth(W - 60, W - 260, l) * smooth(-40, 20, l + wd) * (1 - old) : 0; x = Math.max(EDGE, x);
      put(q.lab, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`); put(q.lab, 'opacity', o.toFixed(3)); put(q.lab, 'clipPath', `inset(-10% ${((1 - q.says(t)) * 102).toFixed(1)}% -10% -2%)`);
      const lx = clamp(l + wd / 2, x + 4, x + q.lw); q.line.setAttribute('x1', lx); q.line.setAttribute('x2', lx); q.line.setAttribute('y1', y + q.lh + 8); q.line.setAttribute('y2', Math.max(y + q.lh + 8, top - 6)); put(q.line, 'opacity', (o * tiny * q.says(t)).toFixed(3));
      if (q.rise(t) > 0 && l < W) placed.push({ x: q.th && q.seen(t) ? sx(q.ox) : l, y0: top, y1: Y + 200 }); if (q.th && q.seen(t) && sx(q.ox) < W) placed.push({ x: sx(q.ox), y0: c.y - q.th.h * k, y1: Y + 200 }); if (o > 0.02) placed.push({ x, y0: y, y1: y + q.lh }); }
    // The key: one cell at its true size
    const [n, p] = cell(k), cov = c.focus.key?.(t, k), ko = keyO(t) * (c.only ? 0 : 1) * (n || p < KB * 1.6 ? 1 : 0), many = (cube ? 1000 : 100) ** n, q = c.next && many > c.focus.value ? c.next : c.focus;
    const says = cov ? cov.words : `= ${big(many, q.n)}`; if (key.$?.text !== says) { put(key, 'text', says); kw = key.offsetWidth; } const kx = Math.min(c.key + KB, W - EDGE - kw - 22);
    sw.forEach((e, i) => { const z = i ? p * 10 : p, o = i ? next(c) : 1, w = cov ? cov.w : cube ? 2 * C * z : z, h = cov ? cov.h : z, X = kx, zy = KY + Math.max(h / 2 * (cube && !cov ? 2 : 1), 24); put(e.g, 'opacity', ((cov ? (i ? 0 : 1) : o) * ko).toFixed(3)); if (cube && !cov) { const g = iso(X - z * C, zy + z / 2, z); e.f.forEach((m, j) => { m.setAttribute('points', pts([g.L, g.R, g.T][j])); m.style.fill = q.fill[j].style.fill; }); } else e.f.forEach((m, j) => { m.setAttribute('points', j ? '' : pts([[X - w, zy - h / 2], [X, zy - h / 2], [X, zy + h / 2], [X - w, zy + h / 2]])); m.style.fill = col(q.color); }); });
    put(inner, 'opacity', cov?.line ? ko : 0); if (cov?.line) inner.setAttribute('d', cov.line(kx - cov.w, KY + Math.max(cov.h / 2, 24) + cov.h / 2));
    put(key, 'transform', `translate(${(kx + 22).toFixed(1)}px,${KY + (cube && !cov ? Math.max(24, p) : 24)}px) translateY(-50%)`); put(key, 'opacity', ko.toFixed(3)); key.dataset.lint = c.go ? 'off' : 'on';
  });
  let shown = false;
  const api = { el, items: I, cam,
    /** The item is laid on the floor, row by row, and named. */
    show(id, at, { dur = 0.8, label } = {}) { const q = find(id), t = s.at(at); shown = true; q.rise.to(1, t, cube ? 0.2 : dur, cube ? 'none' : 'move'); q.says.to(1, label !== undefined ? s.at(label) : t + dur - 0.1, 0.4, 'enter'); keyO.to(1, t + dur, 0.3); hit('slide', t, -7); return api; },
    zoomTo(ids, at, { dur = 2.4, land } = {}) { const t = s.at(at), d = land !== undefined ? Math.max(0.6, s.on(land) - t) : dur, b = view(ids), a = cam(t), L = [].concat(ids).map(find), ratio = Math.max(b.k / a.k, a.k / b.k); shown = true; cams.push({ t, d, a, b });
      for (const q of L) { const seen = (q.x - a.x) * a.k + W / 2 < W; q.seen.to(1, Math.max(0, t), seen ? 0.4 : 0, 'move'); q.rise.to(1, t, seen ? 0.6 : 0, 'move'); q.says.to(1, t + d - 0.12, 0.4, 'enter'); } if (ratio > 6) s.blur(t + d * 0.12, d * 0.72); hit(ratio > 6 ? 'whoosh-long' : 'whoosh-soft', t, -4); hit('thump', t + d, -8);
      let o = null; for (let i = 0; i <= 60; i++) { const v = u * cam(t + d * i / 60).k, n = Math.ceil(Math.log10(LO / v)); if (o !== null && n !== o && n >= 0) hit('tick', t + d * i / 60, -9); o = n; } return api; },
    /** Lay a familiar thing over the item until it is covered, true to size: 14.5 billion square centimetres is 203 football pitches. */
    cover(id, name, at, { dur = 1, label } = {}) { const q = find(id), th = thing(name), t = s.at(at), p = track(0).to(1, t, dur, 'none'); if (!th) { s.fail(`trueScale: no object called "${name}"`); return api; } const n = q.a * q.a / (th.w * th.h), cid = `tsc${I.indexOf(q)}-${Math.round(t * 100)}`; if (n > 1500 || cube) { s.fail(`trueScale: ${Math.round(n)} x ${name} is too many to draw. Choose something bigger`); return api; }
      const cp = svg('rect', {}, svg('clipPath', { id: cid }, q.cover)), g = svg('g', { 'clip-path': `url(#${cid})` }, q.cover), bg = svg('rect', {}, g), [e, thin] = [0, 1].map(() => { const m = svg('path', { fill: 'none' }, g); m.style.stroke = 'var(--bg)'; return m; }); bg.style.fill = col(q.color); thin.style.opacity = 0.72; inner.style.stroke = 'var(--bg)';
      q.tiles = (now, l, a, k, y) => { const v = p(now); put(q.cover, 'display', v > 0 ? '' : 'none'); if (!v) return; const w = th.w * k, h = th.h * k, top = y - a * v; for (const m of [cp, bg]) for (const [o, z] of [['x', l], ['y', top], ['width', a], ['height', a * v]]) m.setAttribute(o, z.toFixed(2)); let d = '', z = ''; e.setAttribute('stroke-width', clamp(h / 9, 2, 6).toFixed(2)); thin.setAttribute('stroke-width', clamp(h / 26, 1.1, 3).toFixed(2));
        for (let j = 0; j * h < a * v; j++) for (let i = 0; i * w < a; i++) { const X = l + i * w, Z = y - j * h; d += `M${X.toFixed(1)},${Z.toFixed(1)}h${w.toFixed(1)}v${(-h).toFixed(1)}`; if (th.tile === 'pitch') z += half(X, Z, w, h, k); } e.setAttribute('d', d); thin.setAttribute('d', z); };
      q.key = (now, k) => (p(now) > 0.35 ? { w: th.w * k, h: th.h * k, words: label ?? `= ${th.words}`, line: th.tile === 'pitch' ? (X, Z) => half(X, Z, th.w * k, th.h * k, k) : null } : null); hit('count', t, -6); hit('thump', t + dur, -8); return api; } };
  const A = [].concat(start ?? I[0].id).map(find); for (const q of A) q.seen.to(1, t0 + 0.25, 0.4, 'move'); s.after(() => { for (const q of A) if (!shown || !q.rise(1e9)) api.show(q.id, t0 + 0.5); }); return api;
}

// ------------------------------------------------------------------ where the money goes
/** Where the money goes: one source, up to six ends, and one band at a time from one to the other. The ends must add up to the source, or it fails.
 *  const c = moneyFlow(s, { source: { label: 'What you pay', value: 1000 }, ends: [{ id: 'firm', label: 'The firm', value: 520 }, { id: 'tax', label: 'Tax', value: 480 }], at: 'you pay' });
 *  c.flow('firm', 'five hundred').flow('tax', 'the rest');       // `at` is the amount as it is read: the band leaves a moment earlier and arrives on it
 *  c.focus('firm', 'the firm').group(['platform', 'tax'], 'never reach your adviser', 'half your fee');   // focus(null, at) lets go; group brackets neighbours and adds them up
 *  The band being told is solid, the ones already told rest pale. flow(id, at, { dur 0.75 }), group(ids, words, at, { color }). Options: x, y, w, h (the whole picture), format fmt.usd(), color 'c1' (an end may have its own), tone 'accent' (a group), share true,
 *  rest 'Everything else' (adds the missing end by itself), at 0.3 (when the source stands up), sfx true, parent. */
export function moneyFlow(s, { source: src, ends: list, rest, x, y, w, h, format = fmt.usd(), color = 'c1', tone = 'accent', share = true, at = 0.3, sfx = true, parent } = {}) {
  const tall = s.H > s.W; x ??= tall ? 72 : 130; w ??= s.W - 2 * x; h ??= tall ? 1000 : list.length + !!rest > 4 ? 800 : 740; y ??= (s.H - (tall ? 160 : 90) - h) / 2; const f = F(format), V = src.value, t0 = s.at(at), hit = (n, t, g) => sfx && s.sfx(n, Math.max(0, t), { gain: g });
  const told = d3.sum(list, q => q.value), ends = [...list, ...(rest && V - told > V * 1e-9 ? [{ id: 'rest', label: rest, value: V - told }] : [])].map((q, i) => ({ id: i, color, ...q })), all = d3.sum(ends, q => q.value);
  if (Math.abs(all - V) > Math.abs(V) * 1e-9) s.fail(`moneyFlow: the ends add up to ${f(all)}, but ${f(V)} goes in. ${all < V ? `${f(V - all)} is missing: name it, or give rest: 'Everything else'` : `That is ${f(all - V)} too much`}`);
  if (ends.length > 6) s.fail(`moneyFlow: ${ends.length} ends. Six is the most that can be read: put the small ones together`); if (ends.some(q => q.value < 0)) s.fail('moneyFlow: a flow cannot be negative');
  const el = place(div('nm-mf', '', parent || s.world), { x, y, w, h }), root = svg('svg', { width: w, height: h }, el), defs = svg('defs', {}, root), C = c => d3.color(rgb(c, el)), bg = C('bg'), inkC = C('ink');

  // Layout: sankey for the widths; every end gets at least the height of its label
  const N = ends.length, BAR = 40, CAP = 16, FS = N < 5 ? 70 : N < 6 ? 62 : 56, LH = FS + (N < 6 ? 48 : 40), GAP = N > 1 ? clamp((h - N * LH) / (N - 1) * 0.5, 10, 44) : 0, need = k => d3.sum(ends, q => Math.max(k * q.value, LH)) + (N - 1) * GAP; let lo = 0, hi = h / V; for (let i = 0; i < 40; i++) { const k = (lo + hi) / 2; need(k) < h ? lo = k : hi = k; } if (need(0) > h) s.fail(`moneyFlow: ${N} ends need ${Math.round(need(0))} px of height`);
  const labs = ends.map(q => { const e = div('nm-mf-lab', `<div><b>${f(q.value)}</b>${share ? `<i>${pct(q.value / V)}</i>` : ''}</div><span>${q.label}</span>`, el); e.style.setProperty('--fs', FS + 'px'); e.style.setProperty('--fn', (N < 6 ? 46 : 42) + 'px'); if (tall) e.style.maxWidth = w * 0.46 + 'px'; return e; }), lw = Math.max(...labs.map(e => e.offsetWidth)); const wide = groupRoom => w - lw - 34 - CAP - groupRoom, X1 = Math.max(w * 0.42, wide(tall ? 0 : 400));
  const top = Math.min(150, h * 0.2), kv = Math.min(lo * V, h - top), y0 = Math.max(top, (h - kv) / 2), lay = sankey().nodeId(d => d.id).nodeWidth(BAR).nodePadding(0).nodeSort(null).linkSort(null).extent([[0, y0], [X1 + BAR, y0 + kv]]), g = lay({ nodes: [{ id: '\u0000' }, ...ends.map(q => ({ id: q.id }))], links: ends.map(q => ({ source: '\u0000', target: q.id, value: Math.max(q.value, 1e-9) })) });
  let cy = (h - need(kv / V)) / 2; ends.forEach((q, i) => { const n = g.nodes[i + 1], b = kv / V * q.value, slot = Math.max(b, LH); n.y0 = cy + (slot - b) / 2; n.y1 = n.y0 + b; q.mid = cy + slot / 2; q.y0 = cy; q.y1 = cy + slot; cy += slot + GAP; }); lay.update(g);
  const base = svg('path', {}, root), up = track(0).to(1, t0, 0.6, 'move'), sl = div('nm-mf-src', `<b>${f(V)}</b><span>${src.label}</span>`, el); base.style.fill = 'var(--ink)'; Object.assign(sl.style, { left: 0, top: y0 - 22 + 'px' }); hit('coins', t0 + 0.5, -6); wipeIn(s, sl, t0 + 0.4);
  const X0 = Math.min(X1 * 0.5, Math.max(BAR, sl.offsetWidth + 10)), xm = (X0 + X1) / 2, B = ends.map((q, i) => { const L = g.links[i], b = Math.max(L.width, q.value ? 4 : 0), a = L.y0 - b / 2, c = L.y1 - b / 2, id = `mf${Math.round(x)}-${Math.round(y)}-${i}-${el.parentNode.children.length}`, clip = svg('rect', { x: 0, y: -40, width: 0, height: h + 80 }, svg('clipPath', { id }, defs)), gr = svg('g', { 'clip-path': `url(#${id})` }, root);
    const band = svg('path', { d: `M0,${a}H${X0}C${xm},${a} ${xm},${c} ${X1},${c}V${c + b}C${xm},${c + b} ${xm},${a + b} ${X0},${a + b}H0z` }, gr), cap = svg('rect', { x: X1 - 1, y: c, width: CAP + 1, height: b }, gr); Object.assign(labs[i].style, { left: X1 + CAP + 28 + 'px', top: q.mid + 'px' }); const own = C(q.color); return { q, clip, band, cap, a, b, lab: labs[i], num: labs[i].firstChild, name: labs[i].lastChild, own, pale: d3.interpolateRgb(bg, own)(0.26), p: track(0), heat: track(0), hue: track(0), o: track(1) }; });
  const T = C(tone); s.onFrame(t => { for (const b of B) { const p = b.p(t), own = d3.interpolateRgb(b.own, T)(b.hue(t)), pale = d3.interpolateRgb(bg, own)(0.26); b.clip.setAttribute('width', (p * (X1 + CAP + 2)).toFixed(1)); put(b.band, 'fill', d3.interpolateRgb(pale, own)(b.heat(t))); put(b.cap, 'fill', String(own)); put(b.lab, 'opacity', b.o(t)); }
    const u = up(t), foot = y0 + kv; let d = '', from = null, end = 0; for (const b of B) { const left = b.p(t) * X1 < BAR; if (left) { from ??= b.a; end = b.a + b.b; } if ((!left || b === B.at(-1)) && from !== null) { const a = Math.max(from, foot - kv * u); if (end > a) d += `M0,${a.toFixed(2)}H${BAR}V${end.toFixed(2)}H0z`; from = null; } } base.setAttribute('d', d || 'M0,0'); });
  const ix = id => { const i = ends.findIndex((q, j) => q.id === id || j === id); if (i < 0) s.fail(`moneyFlow: no end "${id}". There are: ${ends.map(q => q.id).join(', ')}`); return Math.max(0, i); }; let gone = [];
  const api = { el, ends,
    flow(id, at, { dur = 0.75 } = {}) { const i = ix(id), b = B[i], t = s.on(at), a = Math.max(0, t - dur); b.p.to(1, a, dur, 'move'); b.heat.to(1, 0, 0); for (const j of gone) if (B[j].heat(a)) B[j].heat.to(0, a, 0.3); wipeIn(s, b.name, a + dur * 0.55, 0.35); s.tl.from(b.num, { yPercent: 40, opacity: 0, duration: 0.3, ease: 'enter' }, Math.max(0, t - 0.1)); hit('slide', a, -9); hit('coin', t, -4); gone.push(i); return api; },
    focus(ids, at, d = 0.3) { const keep = ids === null ? null : [].concat(ids).map(ix), t = s.at(at); B.forEach((b, i) => { const on = !keep || keep.includes(i); b.heat.to(keep && on ? 1 : 0, t, d); b.o.to(on ? 1 : 0.3, t, d); }); return api; },
    /** A bracket over neighbouring ends with their sum. */
    group(ids, words, at, { color: tn } = {}) { const L = ids.map(ix).sort((a, b) => a - b), t = s.at(at), a = ends[L[0]], z = ends[L.at(-1)], v = d3.sum(L, i => ends[i].value); if (L.some((i, j) => j && i !== L[j - 1] + 1)) s.fail('moneyFlow: group needs ends that stand next to each other'); api.focus(ids, at); for (const i of L) B[i].hue.to(1, t, 0.3);
      const bx = X1 + CAP + 28 + lw + 34, e = div('nm-mf-sum' + (tall ? ' tall' : ''), `<b>${f(v)}</b><span>${words}</span>`, el); if (tall) Object.assign(e.style, { left: 0, top: h + 40 + 'px', width: w + 'px' }); else { const p = svg('path', { d: `M${bx - 16},${a.y0 + 8}h16V${z.y1 - 8}h-16`, fill: 'none', 'stroke-width': 6 }, root); p.style.stroke = col(tn || tone); drawIn(s, p, t, 0.5); Object.assign(e.style, { left: bx + 34 + 'px', top: (a.y0 + z.y1) / 2 + 'px', width: w - bx - 34 + 'px' }); }
      e.firstChild.style.color = col(tn || tone); s.tl.from(e.firstChild, { yPercent: 40, opacity: 0, duration: 0.34, ease: 'enter' }, t + 0.3); wipeIn(s, e.lastChild, t + 0.4); hit('pencil', t, -6); hit('thump', t + 0.4, -6); return api; } };
  ends.forEach((q, i) => { if (q.at !== undefined) api.flow(i, q.at); }); s.after(() => { const miss = B.filter((b, i) => !gone.includes(i)); if (miss.length) s.fail(`moneyFlow: never drawn: ${miss.map(b => `"${b.q.label}"`).join(', ')}`); }); return api;
}
/** A share in words a person would say: 52%, 0.4%, under 0.1%. */
const pct = v => (v > 0 && v < 0.001 ? '<0.1%' : v > 0 && v < 0.0095 ? fmt.pct(1)(v * 100) : v < 1 && v > 0.995 ? fmt.pct(1)(Math.min(99.9, v * 100)) : fmt.pct()(v * 100));

// ------------------------------------------------------------------ small multiples
/** Points of a line between two x values, with both ends worked out exactly. */
const cut = (d, a, b) => { const v = x => { const i = clamp(d3.bisector(q => q[0]).right(d, x), 1, d.length - 1), [p, q] = [d[i - 1], d[i]]; return lerp(p[1], q[1], q[0] === p[0] ? 0 : (x - p[0]) / (q[0] - p[0])); }; a = Math.max(a, d[0][0]); b = Math.min(b, d.at(-1)[0]); return b < a ? [] : [[a, v(a)], ...d.filter(q => q[0] > a && q[0] < b), [b, v(b)]]; };

/** Small multiples: the same little chart many times on ONE scale, all drawn on one clock, then one of them comes forward.
 *  const c = multiples(s, { items: [{ id: 'a', label: 'Fund A', data: [100, 104, 91, 120] }, ...], xs: [2018, 2026], base: 100, end: 'change', title: 'Twelve funds since 2018' });
 *  c.draw('twelve funds').span(2021, 2022, 'in 2022', { label: '2022' }).dim('g', 'this one').zoomTo('g', 'never did').wide('back to all');
 *  Zooming lays the other lines into the big frame as a pale crowd (they share the scale, so the comparison stays): zoomTo(id, at, { crowd: false }) pushes them out of the picture instead.
 *  data: numbers spread evenly over xs, or [x, y] pairs. kind 'line' or 'bar' (negative bars hang from the base). span(a, b, at, { label, color 'bad', dur 0.5 }) colours the same stretch in every chart. dim(ids, at, { to 0.2 }); dim(null, at) lets go.
 *  c.point('g', 2022) is where a value sits in the picture by then, for callout, arrow or mark. Options: x, y, w, h (all of it, title included), cols, domain [low, high], base (the line they are judged
 *  against: 0 for bars), format, end 'last' | 'change' | d => text | false (the figure beside each name), tick x => text, title, sub (says the scale by itself; false for none), color 'c1', tone (the colour of the chosen one, the same),
 *  at (draws by itself), sfx true, parent. */
export function multiples(s, { items, kind = 'line', xs = [0, 1], domain, base, format, end = 'last', tick = v => String(Math.round(v)), title, sub, cols, x, y, w, h, color = 'c1', tone = color, at, sfx = true, parent } = {}) {
  const tall = s.H > s.W, n = items.length, bar = kind === 'bar', hit = (a, t, g) => sfx && s.sfx(a, Math.max(0, t), { gain: g }); x ??= tall ? 72 : 120; w ??= s.W - 2 * x; y ??= tall ? 210 : 64; h ??= tall ? 1240 : 850;
  const D = items.map((q, i) => ({ id: i, ...q, d: q.data.map((v, j) => (Array.isArray(v) ? v : [lerp(xs[0], xs[1], q.data.length > 1 ? j / (q.data.length - 1) : 0), v])) })), all = D.flatMap(q => q.d), [A, Z] = d3.extent(all, q => q[0]), ex = d3.extent([...all.map(q => q[1]), ...(base === undefined ? (bar ? [0] : []) : [base])]), pad = (ex[1] - ex[0] || 1) * 0.04, [lo, hi] = domain ?? [ex[0] - (bar && ex[0] === 0 ? 0 : pad), ex[1] + pad], f = F(format ?? (pad > 0.8 ? '0' : null)), zero = base ?? (bar ? 0 : null);
  if (n < 2) s.fail('multiples: one chart is not a comparison. Use chart()'); if (domain && (ex[0] < domain[0] || ex[1] > domain[1])) s.fail(`multiples: the data run from ${f(ex[0])} to ${f(ex[1])}, outside the domain ${domain}`);
  const el = place(div('nm-mult', '', parent || s.world), { x, y, w, h }), words = sub === false ? '' : sub ?? `All on one scale: ${f(d3.min(all, q => q[1]))} to ${f(d3.max(all, q => q[1]))}`, head = div('nm-mult-h', `${title ? `<div class="t-h3">${title}</div>` : ''}${words ? `<p>${words}</p>` : ''}`, el), root = svg('svg', { width: w, height: h }, el);
  cols ??= tall ? (n > 8 ? 3 : 2) : n <= 3 ? n : n <= 4 ? 2 : n <= 9 ? 3 : n <= 12 ? 4 : 5; const rows = Math.ceil(n / cols), top = head.offsetHeight + (head.offsetHeight ? 34 : 0), gx = 56, gy = rows > 3 ? 26 : 36, LAB = 54, cw = (w - (cols - 1) * gx) / cols, ch = (h - top - (rows - 1) * gy) / rows; if (ch < 130 || cw < 190) s.fail(`multiples: ${n} charts leave ${Math.round(cw)} x ${Math.round(ch)} px each. Show fewer`);
  const G = D.map((q, i) => ({ x: (i % cols) * (cw + gx), y: top + Math.floor(i / cols) * (ch + gy) + LAB, w: cw, h: ch - LAB })), B = { x: tall ? 110 : 150, y: top + 100, h: h - top - 100 - 76 };
  const fig = q => (typeof end === 'function' ? end(q.d) : end === 'change' ? (v => (v > 0 ? '+' : '') + F('0%')(v))(q.d.at(-1)[1] / q.d[0][1] - 1) : end ? f(q.d.at(-1)[1]) : ''), axes = svg('g', {}, root), txt = (cls, str, par, size) => { const e = svg('text', { class: cls }, par); e.textContent = str; if (size) e.style.fontSize = size + 'px'; return e; };
  const L = D.map((q, i) => { const g = svg('g', {}, root), line = svg('path', { fill: 'none' }, g), fill = svg('path', {}, g), run = svg('path', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g), dot = svg('circle', {}, g), name = txt('nm-mult-n', q.label, g, 40), val = txt('nm-mult-v', fig(q), g, 40); line.style.stroke = 'var(--ink-3)'; line.setAttribute('stroke-width', 2);
    for (const z of [40, 38, 36]) { name.style.fontSize = val.style.fontSize = z + 'px'; if (name.getComputedTextLength() + val.getComputedTextLength() + 18 <= cw) break; if (z === 36) s.fail(`multiples: "${q.label} ${val.textContent}" is wider than its chart (${Math.round(cw)} px)`); }
    if (!name._w) name._w = parseFloat(name.style.fontSize); return { q, g, line, fill, run, dot, name, val, spans: [], o: track(1), hue: track(0), big: txt('nm-mult-b', fig(q), root) }; });
  B.w = w - B.x - 44 - Math.max(0, ...L.map(c => c.big.getComputedTextLength()));
  const p = track(0), say = track(0), spans = [], zooms = [{ t: -1, d: 0, i: 0, a: 0, b: 0 }], E = ease('inout'), zoom = t => { let z = zooms[0]; for (const q of zooms) if (q.t <= t) z = q; return { i: z.i, crowd: z.crowd, e: z.d ? lerp(z.a, z.b, E(clamp((t - z.t) / z.d))) : z.b }; };
  const ys = d3.scaleLinear([lo, hi], [1, 0]).ticks(4).filter(v => v !== zero), big = [...(zero === null ? [] : [zero]), ...ys].map(v => ({ v, l: svg('line', { 'stroke-width': 2 }, axes), e: txt('nm-mult-t', f(v), axes) })), xt = [A, Z].map((v, i) => { const e = txt('nm-mult-t', tick(v), axes); e.setAttribute('text-anchor', i ? 'end' : 'start'); return { v, e }; }); for (const b of big) { b.l.style.stroke = b.v === zero ? 'var(--ink-2)' : 'var(--line)'; b.e.setAttribute('text-anchor', 'end'); }
  /** Where every chart sits at zoom e. As a crowd they all travel into the big frame; otherwise the chosen one pushes its neighbours out, as a camera would. */
  const frame = (i, { i: c, e, crowd }) => { const g = G[c]; if (crowd) return { x: lerp(G[i].x, B.x, e), y: lerp(G[i].y, B.y, e), w: lerp(G[i].w, B.w, e), h: lerp(G[i].h, B.h, e) }; const axis = (a0, s0, a1, s1) => { const k1 = s1 / s0, k = k1 ** e, X = Math.abs(k1 - 1) < 1e-3 ? 0 : (a0 * k1 - a1) / (k1 - 1); return [Math.abs(k1 - 1) < 1e-3 ? lerp(a0, a1, e) : X + (a0 - X) * k, k]; }, [cx, kx] = axis(g.x, g.w, B.x, B.w), [cy, ky] = axis(g.y, g.h, B.y, B.h); return { x: cx + (G[i].x - g.x) * kx, y: cy + (G[i].y - g.y) * ky, w: G[i].w * kx, h: G[i].h * ky }; };
  const own = col(color), hot = col(tone), mix = (a, b, v) => (v <= 0 ? a : v >= 1 ? b : `color-mix(in srgb, ${b} ${(v * 100).toFixed(1)}%, ${a})`);
  let front = -1; s.onFrame(t => { const z = zoom(t), pr = p(t), upto = lerp(A, Z, pr), lab = say(t), e = z.e, near = smooth(0.72, 1, e), leave = 1 - smooth(0, 0.12, e); if (front !== z.i) { L.forEach((c, i) => { if (i !== z.i) root.appendChild(c.g); }); root.appendChild(L[z.i].g); L.forEach(c => root.appendChild(c.big)); front = z.i; }
    L.forEach((c, i) => { const mine = i === z.i, o = mine ? c.o(t) : z.crowd ? lerp(c.o(t), 0.5, e) : c.o(t) * (1 - smooth(0, 0.45, e)), quiet = mine ? 1 : leave; put(c.g, 'display', o < 0.01 ? 'none' : ''); put(c.big, 'opacity', i === z.i ? near : 0); if (o < 0.01) return; put(c.g, 'opacity', o.toFixed(3)); const r = frame(i, z), X = v => r.x + (v - A) / (Z - A || 1) * r.w, Y = v => r.y + (1 - (v - lo) / (hi - lo)) * r.h, P = d => d.map((q, j) => `${j ? 'L' : 'M'}${X(q[0]).toFixed(2)},${Y(q[1]).toFixed(2)}`).join(''), ink = mix(mix(own, hot, c.hue(t)), 'var(--ink-3)', mine ? 0 : e), y0 = Y(zero ?? lo), me = mine ? e : 0;
      c.line.setAttribute('d', `M${r.x},${y0}h${r.w * clamp(lab * 1.2)}`); for (const v of [c.line, c.fill, c.dot]) put(v, 'opacity', quiet); const spanAt = v => spans.find(q => v >= q.a - 1e-9 && v <= q.b + 1e-9 && q.p(t) > 0);
      if (bar) { const m = c.q.d.length, bw = r.w / m; let d = ''; c.bars ||= c.q.d.map(() => svg('rect', {}, c.g)); c.q.d.forEach((q, j) => { const g = ease('out')(clamp((pr - j / m * 0.55) / 0.45)), yv = Y(lerp(zero, q[1], g)), sp = spanAt(q[0]); for (const [k, v] of [['x', r.x + bw * (j + 0.14)], ['y', Math.min(y0, yv)], ['width', bw * 0.72], ['height', Math.abs(yv - y0)]]) c.bars[j].setAttribute(k, v.toFixed(2)); put(c.bars[j], 'fill', sp ? mix(ink, col(sp.color), sp.p(t)) : ink); }); }
      else if (pr > 0) { const d = cut(c.q.d, A, upto), last = d.at(-1); c.run.setAttribute('d', P(d)); put(c.run, 'stroke', ink); c.run.setAttribute('stroke-width', (mine ? lerp(5, 9, e) : lerp(5, 3.5, e)).toFixed(2)); c.fill.setAttribute('d', zero === null ? 'M0,0' : `${P(d)}L${X(last[0]).toFixed(2)},${y0}L${X(d[0][0]).toFixed(2)},${y0}z`); put(c.fill, 'fill', `color-mix(in srgb, ${ink} 16%, var(--bg))`); c.dot.setAttribute('cx', X(last[0])); c.dot.setAttribute('cy', Y(last[1])); c.dot.setAttribute('r', lerp(8, 14, me)); put(c.dot, 'fill', ink);
        spans.forEach((q, j) => { const v = q.p(t), m = c.spans[j] ||= c.g.insertBefore(svg('path', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), c.dot); put(m, 'opacity', v > 0 ? quiet : 0); if (v > 0) { m.setAttribute('d', P(cut(c.q.d, q.a, lerp(q.a, q.b, v)))); m.setAttribute('stroke-width', lerp(8, 12, me).toFixed(2)); m.style.stroke = col(q.color); } }); }
      const ly = r.y - lerp(14, 34, me); c.name.setAttribute('x', me ? lerp(r.x, r.x - B.x, me) : r.x); c.name.setAttribute('y', ly); put(c.name, 'fontSize', lerp(c.name._w, 72, me).toFixed(2) + 'px'); put(c.name, 'opacity', (lab * quiet).toFixed(3)); c.val.setAttribute('x', r.x + r.w); c.val.setAttribute('y', ly); put(c.val, 'opacity', (smooth(0.9, 1, pr) * leave).toFixed(3));
      if (i === z.i && e > 0) { const last = c.q.d.at(-1); c.big.setAttribute('x', X(last[0]) + 30); c.big.setAttribute('y', Y(last[1]) + 30); put(c.big, 'fill', ink); for (const b of big) { const v = Y(b.v); b.l.setAttribute('x1', r.x); b.l.setAttribute('x2', r.x + r.w); b.l.setAttribute('y1', v); b.l.setAttribute('y2', v); b.e.setAttribute('x', r.x - 22); b.e.setAttribute('y', v + 13); } xt.forEach((q, j) => { q.e.setAttribute('x', r.x + j * r.w); q.e.setAttribute('y', r.y + r.h + 56); }); } });
    put(axes, 'opacity', near); put(axes, 'display', e > 0 ? '' : 'none'); });
  const ix = id => { const i = D.findIndex((q, j) => q.id === id || j === id); if (i < 0) s.fail(`multiples: no chart "${id}"`); return Math.max(0, i); }; let drawn = false; if (words || title) wipeIn(s, head, 0.2, 0.6);
  const go = (i, b, at, dur, crowd) => { const t = s.at(at), a = zoom(t); zooms.push({ t, d: dur, i, a: a.i === i ? a.e : 0, b, crowd: crowd ?? a.crowd }); return t; };
  const api = { el, items: D,
    draw(at, { dur = 1.4 } = {}) { const t = s.at(at); drawn = true; say.to(1, Math.max(0, t - 0.35), 0.3); p.to(1, t, dur, 'none'); hit('data', t, -7); return api; },
    span(a, b, at, { label, color: c = 'bad', dur = 0.5 } = {}) { const t = s.at(at), q = { a, b, color: c, p: track(0).to(1, t, dur, bar ? 'none' : 'move') }; spans.push(q); if (label) { const e = div('nm-mult-k', `<i></i>${label}`, el); e.firstChild.style.background = col(c); Object.assign(e.style, { right: 0, top: head.offsetHeight - 52 + 'px' }); wipeIn(s, e, t); } hit('tick', t, -5); return api; },
    dim(ids, at, { to = 0.2, dur = 0.3 } = {}) { const keep = ids === null ? null : [].concat(ids).map(ix), t = s.at(at); L.forEach((c, i) => { const on = !keep || keep.includes(i); c.o.to(on ? 1 : to, t, dur); c.hue.to(keep && on ? 1 : 0, t, dur); }); return api; },
    zoomTo(id, at, { dur = 1, crowd = !bar } = {}) { const i = ix(id), t = go(i, 1, at, dur, crowd); if (!L[i].hue(t)) api.dim(id, t); s.blur(t + dur * 0.15, dur * 0.6); hit('whoosh-soft', t, -5); return api; },
    wide(at, { dur = 0.9 } = {}) { const t = s.at(at), z = zoom(t); go(z.i, 0, t, dur); api.dim(null, t + dur * 0.6); hit('whoosh-soft', t, -7); return api; },
    point(id, xv) { const i = ix(id), z = zooms.at(-1), r = frame(i, { i: z.i, e: z.b, crowd: z.crowd }), v = cut(D[i].d, xv, xv)[0]?.[1] ?? D[i].d.at(-1)[1]; return { x: x + r.x + (xv - A) / (Z - A || 1) * r.w, y: y + r.y + (1 - (v - lo) / (hi - lo)) * r.h, w: 0, h: 0, value: v }; } };
  if (at !== undefined) api.draw(at); s.after(() => { if (!drawn) api.draw(0.5); }); return api;
}

// ------------------------------------------------------------------ a crowd of dots
/** People, not money: 100 or 1,000 dots, a share of them coloured one by one in no order, then slid into one block so that the share can be read.
 *  const c = dots(s, { n: 1000, hit: 870, label: 'day traders' });
 *  c.colour('after a year', { land: '870', label: 'lost money' }).gather('put them together').left('who is left', { label: 'did not' });
 *  colour: land is the phrase on which the count stops (else dur 1.2). left: the coloured ones go pale and the rest is counted. Options: n 1000 (100 gives big dots), hit or share (whole dots only), label,
 *  x, y, h (of the block of dots), color 'accent', rest 'ink', seed 1, at 0.3 (when the crowd arrives), sfx true, parent. Never for money: use trueScale or moneyFlow. */
export function dots(s, { n = 1000, hit: k, share, label = '', x, y, h, color = 'accent', rest = 'ink', seed = 1, at = 0.3, sfx = true, parent } = {}) {
  k ??= share * n; if (Math.abs(k - Math.round(k)) > 1e-6) { s.fail(`dots: ${share} of ${n} is ${+k.toFixed(3)} dots. Use n: 1000, or a share that gives whole dots`); } k = clamp(Math.round(k), 0, n); if (/[$\u00a3\u20ac]/.test(label)) s.fail('dots: people and things only, never money. Use trueScale or moneyFlow'); if (n > 2500) s.fail(`dots: ${n} dots cannot be seen one by one`);
  const tall = s.H > s.W, R = n === 1000 ? (tall ? 40 : 25) : Math.max(1, Math.round(Math.sqrt(n * (tall ? 1 : n > 200 ? 0.62 : 1)))), C = Math.ceil(n / R), GAPC = n > 200 ? 1.6 : 0.7, wideC = Math.ceil(k / R) + Math.ceil((n - k) / R) + (k && k < n ? GAPC : 0), side = tall ? 0 : 560; h ??= tall ? Math.min(980, (s.W - 150) / wideC * R) : 700; const P = h / R, w = Math.max(wideC, C) * P; x ??= tall ? (s.W - w) / 2 : Math.max(96, (s.W - w - side) / 2); y ??= tall ? 180 : (s.H - 80 - h) / 2;
  const el = place(div('nm-dots' + (tall ? ' tall' : ''), '', parent || s.world), { x, y, w, h }), K = devicePixelRatio || 1, cv = el.appendChild(Object.assign(document.createElement('canvas'), { width: Math.ceil((w + 40) * K), height: Math.ceil((h + 40) * K) })), g = cv.getContext('2d', { willReadFrequently: true }), t0 = s.at(at), pop = (a, t, v) => sfx && s.sfx(a, Math.max(0, t), { gain: v }), f = fmt.int; Object.assign(cv.style, { position: 'absolute', left: '-20px', top: '-20px', width: w + 40 + 'px', height: h + 40 + 'px' });
  const RGB = c => d3.rgb(rgb(c, el)), bg = RGB('bg'), idle = d3.interpolateRgb(bg, RGB('ink'))(0.42), hot = RGB(color), pale = d3.interpolateRgb(bg, hot)(0.26), solid = RGB(rest);
  // Who is affected: a seeded shuffle. Where they end up: the same reading order, packed column by column, so no two paths cross far.
  const order = d3.range(n).sort((a, b) => noise(a, seed) - noise(b, seed) || a - b), rank = []; order.forEach((d, i) => { rank[d] = i; }); const dotsOf = d3.range(n).map(i => ({ i, c: Math.floor(i / R), r: i % R, rank: rank[i], on: rank[i] < k })), first = Math.ceil(k / R) + (k ? GAPC : 0); let a = 0, b = 0; for (const d of dotsOf) { const j = d.on ? a++ : b++; d.c1 = Math.floor(j / R) + (d.on ? 0 : first); d.r1 = j % R; }
  const nums = (words, v, c) => { const e = div('nm-dots-n', `<b>${v}</b><span>${words}</span>`, el); e.firstChild.style.color = col(c); return e; }; let slot = 0; const put3 = (e, t) => { if (tall) Object.assign(e.style, { left: slot * (s.W - 144) / 3 - x + 72 + 'px', top: h + 64 + 'px', width: (s.W - 144) / 3 - 24 + 'px' }); else Object.assign(e.style, { left: w + 90 + 'px', top: slot * Math.max(h / 3, 206) + 4 + 'px', width: 'max-content', maxWidth: Math.max(260, s.W - x - w - 90 - 56) + 'px' }); slot++; return e; };
  let tc = Infinity, dc = 1, tg = Infinity, dg = 1.1, count = null; const E = ease('inout'), O = ease('out'), gone = track(0), fadeRest = track(0);
  s.onFrame(t => { g.setTransform(K, 0, 0, K, 20 * K, 20 * K); g.clearRect(-20, -20, w + 40, h + 40); const m = Math.floor(clamp((t - tc) / dc) * k + 1e-6), v = gone(t), u = fadeRest(t), cOn = v ? d3.interpolateRgb(hot, pale)(v) : hot, cOff = u ? d3.interpolateRgb(idle, solid)(u) : idle;
    const paths = [new Path2D(), new Path2D()]; for (const d of dotsOf) { const z = O(clamp((t - t0 - (d.c / C) * 0.55 - noise(d.i, 7) * 0.12) / 0.3)); if (z <= 0) continue; const e = t < tg ? 0 : E(clamp((t - tg - 0.25 * (d.c1 / (C + 3))) / dg)), on = d.rank < m, age = (t - tc - d.rank / Math.max(1, k) * dc) / 0.24, big = on && age < 1 ? 1 + 0.42 * Math.sin(Math.PI * clamp(age)) : 1; const r = P * 0.36 * z * Math.min(big, 1.36), X = (lerp(d.c, d.c1, e) + 0.5) * P, Y = (lerp(d.r, d.r1, e) + 0.5) * P, q = paths[+on]; q.moveTo(X + r, Y); q.arc(X, Y, r, 0, 2 * Math.PI); } [cOff, cOn].forEach((c, i) => { g.fillStyle = c; g.fill(paths[i]); });
    if (count) put(count.firstChild, 'text', f(m)); });
  const enter = (e, t) => { s.tl.from(e.firstChild, { yPercent: 45, opacity: 0, duration: 0.34, ease: 'enter' }, Math.max(0, t)); wipeIn(s, e.lastChild, t + 0.1); };
  enter(put3(nums(label, f(n), 'ink')), t0 + 0.2); pop('data', t0, -8);
  const api = { el, n, hit: k,
    colour(at, { land, dur = 1.2, label: words = '' } = {}) { tc = s.at(at); dc = land !== undefined ? Math.max(0.3, s.on(land) - tc) : dur; const e = put3(nums(words, f(k), color)); count = e; s.tl.from(e.firstChild, { opacity: 0, duration: 0.12, ease: 'none' }, tc); wipeIn(s, e.lastChild, tc + dc + 0.05); pop('count', tc, -6); pop('thump', tc + dc, -7); return api; },
    gather(at, { dur = 1.1 } = {}) { tg = s.at(at); dg = dur; pop('slide', tg, -4); return api; },
    left(at, { label: words = '' } = {}) { const t = s.on(at); gone.to(1, t, 0.35); fadeRest.to(1, t, 0.35); enter(put3(nums(words, f(n - k), rest)), t); pop('thump', t, -6); return api; } };
  return api;
}
