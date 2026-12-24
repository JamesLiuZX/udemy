// A lecture of the three older courses as a page of a school book that moves with the voice. Written for studio/tools/lift.py, which puts
// slides.json (the slides as data) and script.md (the narration, unchanged) into one folder:
//
//   import { lifted } from 'kit/lift.js';
//   export default await lifted(import.meta.url);
//
// What happens without anybody directing it
//   1. The heading stands large while it is new, then its words walk up into the head of the page.
//   2. Every point, row, card or line of code waits until the voice comes to it. The point that is being talked about is large, the others
//      stand back. A blue bar in the margin shows where we are. Words that are bold in the source get the highlighter when they are said.
//   3. Between the points the page is left for a moment: numbers in the narration become countable pictures (2 out of 10 is ten slips, two of
//      them red), and short sentences that carry the argument stand alone on the page as they are spoken. At most a seventh of the words.
//
// What a person or a helper can add: courses/<course>/pictures/<id>.yaml, a list of
//   { at: 'words of the narration', until: 'words', kind: ..., when: ['words for part 1', 'words for part 2', ...] }
//     say     { text }                          one sentence, large. { hl: 'words to highlight' }
//     number  { value: '91%', text }            one number and what it counts
//     slips   { n: 10, k: 2, text, good }       n slips of paper, k of them wrong (good: true: right)
//     people  { n: 5, k: 1, labels: [..], text }
//     bars    { rows: [['Before', 50, '50 min'], ['After', 12, '12 min']], text }
//     versus  { left: ['Title', 'line', 'line'], right: ['Title', 'line'] }        a double page
//     swap    { from: 'Is it ready?', to: 'Which failure can this not show me?' }  a line is struck out, a better one is written under it
//     note    { title, lines: [..], mark: 'words', how: ring | under | hl | strike }   a sheet of paper: an email, a ticket, a report
//     chain   { steps: [..], hot: 2 }           boxes with arrows between them (arrows: false: only the boxes)
//     dates   { points: [['March', 'what happened'], ..] }
//     quote   { text, who }
//     stamp   { text }                          a rubber stamp on the page as it is
//     none    { }                               keep the page here: no automatic picture between at and until
import { SplitText } from 'gsap';
import { HUE, press, head, layer, paper, stamp, pen, slip, line, poly, hatch, prog, range } from './looks/page.js';
import { clamp, lerp, noise, svg, box } from './core.js';
import { text, speak } from './type.js';

const X0 = 96, X1 = 1824, W = X1 - X0, TOP = 118, BOTTOM = 930;

// ------------------------------------------------------------------ words, numbers and what belongs to what
const STOP = new Set('a an the and or but if of to in on at for with by from as is are was were be been it its this that these those you your we our they their he she his her i not no so than then there here what which who when where how why do does did has have had will would can could should may might must just only very more most much many any all each every about into over out up down off again also too even still own same other another because while until before after'.split(' '));
const flat = w => w.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/^[^a-z0-9$£€]+|[^a-z0-9%]+$/g, '');
const stem = w => { let x = flat(w).replace(/'s$/, '').replace(/[^a-z0-9%.]/g, ''); if (x.length > 5) x = x.replace(/(ing|ed|es|ly)$/, ''); return x.replace(/([^s])s$/, '$1').replace(/([a-z]{3})e$/, '$1'); };
const pieces = q => (q.match(/[\w%'’.]+/g) || []);
const SMALL = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, dozen: 12 }, BIG = { hundred: 100, thousand: 1e3, million: 1e6, billion: 1e9 };

/** Where the voice comes to each item. Items stand in their order; what the voice never names is spread between its neighbours. */
function meet(s, items, { first = 2.1, by = 1e9, last = s.dur - 2.6 } = {}) {
  const T = s.words.map(w => stem(w.w)), n = items.length, m = T.length, df = new Map();
  const keys = items.map(it => {
    const k = new Map(); pieces(it.text).forEach((x, i) => { const q = stem(x); if (q.length > 1 && !STOP.has(flat(x))) k.set(q, Math.max(k.get(q) || 0, i < 2 ? 1.35 : 1)); });
    for (const b of it.bold || []) for (const x of pieces(b)) if (!STOP.has(flat(x))) k.set(stem(x), 2.1); for (const x of it.also || []) k.set(stem(x), 1.5); return k;
  });
  for (const k of keys) for (const q of k.keys()) df.set(q, (df.get(q) || 0) + 1);
  const at = (i, p) => { const v = keys[i].get(T[p]); return v ? v / df.get(T[p]) ** 1.4 : 0; };
  const worth = (i, p) => { if (!at(i, p)) return -9; const seen = new Set(); let q = 0; for (let j = p; j < Math.min(m, p + 18); j++) { const v = at(i, j); if (v && !seen.has(T[j])) { seen.add(T[j]); q += v * (1 - (j - p) / 46); } } return q; };
  // the best way to give every item a place in the narration, places in order, at least five words apart
  const best = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)), from = Array.from({ length: n + 1 }, () => new Int32Array(m + 1).fill(-1));
  for (let i = 1; i <= n; i++) for (let p = 0; p <= m; p++) {
    let v = best[i - 1][p], f = -1;                                                              // this item is never named
    if (p > 0 && best[i][p - 1] > v) { v = best[i][p - 1]; f = -2; }
    if (p > 0) { const w = worth(i - 1, p - 1); if (w > 0.85) { const q = best[i - 1][Math.max(0, p - 5)] + w; if (q > v + 1e-9) { v = q; f = p - 1; } } }
    best[i][p] = v; from[i][p] = f;
  }
  const hit = new Array(n).fill(null); for (let i = n, p = m; i > 0;) { const f = from[i][p]; if (f === -2) { p--; continue; } if (f >= 0) { hit[i - 1] = f; p = Math.max(0, f - 4); } i--; }
  const begins = j => { let k = j; while (k > 0 && !/[.!?…:]["'”’)]*$/.test(s.words[k - 1].w)) k--; return k; };
  const t = hit.map(j => { if (j === null) return null; const k = begins(j); return s.words[j].s - s.words[k].s < 2.1 ? s.words[k].s - 0.12 : s.words[j].s - 0.15; });
  first = Math.min(first, s.dur * 0.3); if (t[0] !== null && t[0] > by) t[0] = by; const known = t.map((v, i) => [v, i]).filter(q => q[0] !== null);
  for (let i = 0; i < n; i++) if (t[i] === null) {
    const a = known.filter(q => q[1] < i).at(-1), b = known.find(q => q[1] > i);
    t[i] = a && b ? lerp(a[0], b[0], (i - a[1]) / (b[1] - a[1])) : b ? lerp(first, b[0], (i + 0.3) / (b[1] + 0.3)) : a ? lerp(a[0], Math.max(a[0] + 1.2, last), (i - a[1]) / (n - a[1])) : lerp(Math.max(first, s.dur * 0.1), s.dur * 0.8, i / n);
  }
  t[0] = Math.min(t[0], by); for (let i = 0; i < n; i++) t[i] = clamp(Math.max(t[i], i ? t[i - 1] + 0.7 : first), first, Math.max(first, s.dur - 1.2));
  return t.map((v, i) => ({ t: v, named: hit[i] !== null }));
}

/** The numbers that are said: { i, j } first and last word, v the value, pct. */
function numbers(words) {
  const out = [], t = words.map(w => flat(w.w)), ends = i => /[.,;:!?]["'”’)]*$/.test(words[i].w);
  for (let i = 0; i < t.length;) {
    let j = i, v = null;
    const digits = /^([$£€]?)([\d,]+(?:\.\d+)?)(%?)$/.exec(t[i]);
    if (digits) { v = +digits[2].replace(/,/g, ''); if (digits[3]) { out.push({ i, j: i, v, pct: true }); i++; continue; } if (digits[1]) { out.push({ i, j: i, v, cur: digits[1] }); i++; continue; } j = i + 1; }
    else {
      let cur = 0, total = 0, any = false; const eat = w => { if (w in SMALL) { cur += SMALL[w]; any = true; return true; } if (w in BIG && (any || (j > i && t[j - 1] === 'a'))) { if (w === 'hundred') cur = (cur || 1) * 100; else { total += (cur || 1) * BIG[w]; cur = 0; } any = true; return true; } return false; };
      if (t[i] === 'a' && t[i + 1] in BIG && t[i + 1] !== 'billion') j++;
      while (j < t.length) { const bits = t[j].split('-'); if (bits.length <= 2 && bits.every(b => b in SMALL || b in BIG) && bits.every(eat)) { j++; if (ends(j - 1)) break; continue; } if (t[j] === 'and' && any && j > i && t[j - 1] in BIG && t[j + 1]?.split('-').every(b => b in SMALL)) { j++; continue; } break; }
      if (any) v = total + cur;
    }
    if (v === null || j === i) { i++; continue; }
    const pct = !ends(j - 1) && /^percent$/.test(t[j] || ''); out.push({ i, j: pct ? j : j - 1, v, pct }); i = Math.max(i + 1, pct ? j + 1 : j);
  }
  return out;
}
const PEOPLE = /^(people|person|users?|customers?|reviewers?|engineers?|managers?|teammates?|colleagues?|strangers?|testers?|founders?|clients?|candidates?|creators?|viewers?)$/, REFER = /^(section|lecture|ticket|chapter|step|version|part|module|slide|figure|table|option|question|rule|phase|number|order|day|week|line|tab|column|row|item|invoice|level|tier|stage|month|year|video|course|page|of)$/;
const TIME = /^(seconds?|minutes?|hours?|days?|weeks?|months?|years?)$/, PLURAL = /[^s]s$/;
/** The words that a number counts: 'fifty cases', 'twenty minutes a release', but not 'fifty cases saw one'. */
const HALT = /^(and|or|that|which|who|whom|when|because|but|so|from|on|at|by|for|to|with|before|after|is|are|was|were|if|than|until|while|as|it|you|we|they|he|she|then|into|every|not|did|do|does|has|have|had|will|would|can|could|should|gets?|goes)$/;

/** What an unattended camera would pick out of the narration: countable numbers first, then the short sentences that carry the argument. */
function finds(s, q, busy, shown) {
  const w = s.words, t = w.map(x => flat(x.w)), end = i => /[.!?…]["'”’)]*$/.test(w[i].w), stop = i => /[.,;:!?…]["'”’)]*$/.test(w[i].w), out = [], sent = [];
  for (let i = 0, a = 0; i < w.length; i++) if (end(i) || i === w.length - 1) { sent.push([a, i]); a = i + 1; }
  const of = i => sent.find(([a, b]) => i >= a && i <= b), show = (a, b) => w.slice(a, b + 1).map(x => x.w).join(' '), N = numbers(w);
  const digits = (a, b) => { const r = []; for (let i = a; i <= b;) { const n = N.find(z => z.i === i && z.j <= b); if (n) { r.push((n.cur || '') + n.v.toLocaleString('en-GB') + (n.pct ? '%' : '') + (/[,;:]$/.test(w[n.j].w) ? w[n.j].w.slice(-1) : '')); i = n.j + 1; } else r.push(w[i++].w); } return r.join(' ').replace(/[.,;:!?…]+$/, ''); };
  const put = (o, a, b, hold = 2.6) => { const e = of(b)[1]; o.t0 = w[a].s - 0.12; o.t1 = Math.min(s.dur, Math.max(o.t0 + hold, Math.min(w[e].e + 0.35, o.t0 + 5.2))); o.a = a; o.b = b; out.push(o); };
  for (let k = 0; k < N.length; k++) {
    const n = N[k], prev = t[n.i - 1] || '', nx = N[k + 1]; if (REFER.test(prev) || (n.v >= 1900 && n.v < 2100) || /^(am|pm|o'clock)$/.test(t[n.j + 1] || '')) continue;
    const gap = nx ? t.slice(n.j + 1, nx.i) : [];
    if (nx && !n.pct && !nx.pct && nx.v > n.v && nx.v <= 100 && nx.v > 1 && gap.length <= 4 && !(n.v === 1 && gap[0] === 'of') && (gap.join(' ') === 'in' || /(^| )(out of|of|of the|of your|of those|of these|of every)$/.test(gap.join(' '))) && !range(n.j, nx.i).some(stop)) {
      let b = nx.j; while (b + 1 < w.length && !stop(b) && b - nx.j < 3 && !HALT.test(t[b + 1])) { b++; if (PLURAL.test(t[b]) || PEOPLE.test(t[b])) break; } const [sa, sb] = of(n.i), bad = t.slice(sa, sb + 1).some(x => /^(fail|wrong|miss|bad|error|broke|broken|hallucinat|reject|lost|drop|collaps|invent|refus|complain)/.test(x)); put({ kind: 'slips', n: nx.v, k: n.v, good: !bad, text: digits(n.i, b), rank: 5 }, n.i, b, 3.2); k++; continue;
    }
    if (n.pct) { let b = n.j; while (b + 1 < w.length && !stop(b) && b - n.j < 6 && !HALT.test(t[b + 1])) b++; const [a] = of(n.i); let c = n.i; while (c > a && !stop(c - 1)) c--; const after = b > n.j ? digits(n.j + 1, b) : '', before = n.i - c <= 9 && n.i > c ? digits(c, n.i - 1) : ''; put({ kind: 'percent', v: n.v, text: after || before.replace(/^(and|but|so|or) /i, ''), rank: 4 }, n.i, b, 3); continue; }
    let b = n.j, real = false; while (b + 1 < w.length && !stop(b) && b - n.j < 4 && !HALT.test(t[b + 1])) { b++; if (PLURAL.test(t[b]) || PEOPLE.test(t[b])) { real = true; if (!stop(b) && /^(a|per|an)$/.test(t[b + 1] || '') && w[b + 2]) b += 2; break; } } if (!real || (n.v < 5 && !n.cur)) continue;
    const noun = digits(n.j + 1, b); put({ kind: PEOPLE.test(t[b]) && n.v <= 12 ? 'people' : 'number', n: n.v, value: (n.cur || '') + n.v.toLocaleString('en-GB'), text: PEOPLE.test(t[b]) && n.v <= 12 ? `${n.v} ${noun}` : noun, time: TIME.test(t[n.j + 1]), rank: n.v > 20 || n.cur ? 3 : 2.4 }, n.i, b);
  }
  const page = new Set(pieces(shown).map(stem).filter(x => x.length > 2 && !STOP.has(x)));
  for (const [a, e0] of sent) {
   const b = e0, cut = [a]; if (b - a + 1 > 10) for (let i = a + 1; i <= b; i++) if (/[:;,]$/.test(w[i - 1].w) || (/^(but|because|unless|until|instead|and|or)$/.test(t[i]) && i - cut.at(-1) > 3)) cut.push(i);
   for (let z = 0; z < cut.length; z++) { const c = cut[z], b = z + 1 < cut.length ? cut[z + 1] - 1 : e0;
    const len = b - c + 1; if (len < 3 || len > 15 || (c > a && len < 4)) continue; const S = t.slice(c, b + 1), own = S.filter(x => !STOP.has(x) && x.length > 2); if (!own.length) continue;
    const old = own.filter(x => page.has(stem(x))).length / own.length, gap = b + 1 < w.length ? w[b + 1].s - w[b].e : 1;
    const rank = 1 + (S.some(x => /^(not|never|nobody|nothing|none|always|only|every|no)$|n't$/.test(x)) ? 0.9 : 0) + (gap > 0.45 ? 0.5 : 0) + (/\?["'”’)]*$/.test(w[b].w) ? 0.4 : 0) + (len <= 6 ? 0.4 : 0) - (b < e0 ? 0.9 : c > a ? 0.5 : 0) - (own.length < 2 ? 0.6 : 0) - (old > 0.5 ? 1.4 : 0) - (/^(it|they|he|she)$/.test(S[0]) && len < 5 ? 0.6 : 0) - (/^(next|and|you'll|by)$/.test(S[0]) ? 0.3 : 0);
    const say = show(c, b).replace(/[.,;:]+(["'”’)]*)$/, (m, z) => (/\.$/.test(m.slice(0, 1)) ? '.' : '') + z); put({ kind: 'say', text: say[0].toUpperCase() + say.slice(1), rank: rank - (len > 10 ? 0.5 : 0), spoken: true, long: len > 10 }, c, b, 1.9); }
  }
  // choose: strongest first, never while a point arrives or has just arrived, never two in quick succession, and not too many words
  const quiet = ['statement', 'section', 'title', 'quote', 'math'].includes(q.layout), room = Math.max(9, w.length * (quiet ? 0.26 : 0.14)), pace = quiet ? 4.8 : 6.5, kept = []; let used = 0;
  for (const o of out.sort((a, b) => b.rank - a.rank)) {
    const words = o.spoken ? o.b - o.a + 1 : 0; if (o.long || o.rank < (quiet ? 0.3 : 0.8) || used + words > room || o.t0 < (quiet ? 2.4 : 2.8)) continue;
    const hitBy = busy.filter(b => b.t > o.t0 - 2.3 && b.t < o.t1 + 0.1).sort((a, b) => a.t - b.t)[0];
    if (hitBy) { if (hitBy.t <= o.t0 + (o.spoken ? 1.7 : 2.4)) continue; o.t1 = hitBy.t - 0.05; }
    if (s.dur - o.t1 < 1.4) { if (s.dur - o.t0 < 3) continue; o.t1 = s.dur; }
    if (kept.some(k => Math.abs(k.t0 - o.t0) < pace || (o.t0 < k.t1 + 1.2 && k.t0 < o.t1 + 1.2))) continue;
    kept.push(o); used += words;
  }
  // and nothing stands still for long: a stretch of more than twelve quiet seconds gets the best line that is left, near its middle
  for (;;) {
    const times = [0, ...busy.map(b => b.t), ...kept.flatMap(k => [k.t0, k.t1]), s.dur].sort((a, b) => a - b); let best = null;
    for (let i = 1; i < times.length; i++) { const a = times[i - 1], b = times[i]; if (b - a > 12) for (const o of out) { if (o.t0 < a + 3.4 || o.t1 > b - 1.4) continue; const v = o.rank - Math.abs((o.t0 + o.t1) / 2 - (a + b) / 2) / (b - a) * 1.8; if (!best || v > best.v) best = { o, v }; } }
    if (!best) break; kept.push(best.o);
  }
  return kept.sort((a, b) => a.t0 - b.t0);
}

// ------------------------------------------------------------------ the pictures between the points
const fitted = (el, h, from, to, step = 4) => { let f = from; for (; f > to; f -= step) { el.style.fontSize = f + 'px'; if (el.scrollHeight <= h && el.scrollWidth <= el.clientWidth + 2) break; } el.style.fontSize = f + 'px'; return f; };
const big = (s, L, html, { x = X0, w = W, h = 700, cy = 520, from = 156, to = 64, style = '' } = {}) => { const el = text(s, html, { x, y: 0, w, cls: 't-h1', parent: L, style: 'line-height:1.06;' + style }); fitted(el, h, from, to); el.style.top = Math.max(TOP + 16, cy - el.offsetHeight / 2) + 'px'; return el; };
const rise = (s, el, t, { type = 'words', st = 0.035, d = 0.55, sfx } = {}) => { const sp = new SplitText(el, type === 'lines' ? { type: 'lines', mask: 'lines', linesClass: 'split-line' } : { type: 'words', mask: 'words', wordsClass: 'split-word' }), L = type === 'lines' ? sp.lines : sp.words; s.tl.from(L, { yPercent: 135, duration: d, stagger: st, ease: 'out' }, Math.max(0, t)); if (sfx) s.sfx(sfx, t, { gain: -10 }); return sp; };
const sweep = (s, list, t, d = 0.34) => { for (const b of list) { Object.assign(b.style, { backgroundImage: 'linear-gradient(var(--hl),var(--hl))', backgroundRepeat: 'no-repeat', backgroundPosition: '0 82%', padding: '0 .06em', margin: '0 -.06em' }); s.tl.fromTo(b, { backgroundSize: '0% 44%' }, { backgroundSize: '100% 44%', duration: d, ease: 'none' }, Math.max(0, t)); t += d * 0.85; } if (list.length) s.sfx('marker', Math.max(0, t - d), { gain: -9 }); };
const under = (s, L, t, html, y, o = {}) => { if (!html) return; const el = text(s, html, { x: X0, y, w: W, cls: 't-h2', parent: L, style: 'font-weight:400;font-style:italic;color:var(--ink-2)', ...o }); fitted(el, 230, 78, 48); rise(s, el, t); return el; };
const when = (s, p, n, t0, t1, step = 0.55) => range(0, n).map(i => (p.when?.[i] !== undefined ? s.at(p.when[i]) : p.when ? t0 + 0.2 : t0 + 0.2 + i * Math.min(step, Math.max(0.25, (t1 - t0 - 1.4) / n))));
/** A small sheet of paper with three lines on it: whatever is being counted. */
const sheetlet = (g, x, y, w, h) => { g.fillStyle = HUE.paper; g.fillRect(x, y, w, h); g.lineWidth = Math.max(2, w * 0.022); g.strokeStyle = HUE.ink; g.strokeRect(x, y, w, h); for (let i = 0; i < 3; i++) line(g, x + w * 0.18, y + h * (0.28 + i * 0.2), x + w * (i === 2 ? 0.56 : 0.82), y + h * (0.28 + i * 0.2), Math.max(2, w * 0.03), HUE.firm); };
const person = (g, x, y, h, c, fill, p = 1) => { const r = h * 0.2; if (p <= 0) return; g.save(); g.translate(x, y + h * (1 - p) * 0.5); g.scale(1, p); g.lineWidth = Math.max(3, h * 0.022); g.strokeStyle = c; g.fillStyle = fill; g.beginPath(); g.arc(0, -h + r, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-h * 0.32, 0); g.bezierCurveTo(-h * 0.32, -h * 0.36, -h * 0.2, -h * 0.54, 0, -h * 0.54); g.bezierCurveTo(h * 0.2, -h * 0.54, h * 0.32, -h * 0.36, h * 0.32, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); };

const PICTURE = {
  say(s, L, art, p) {
    const way = p.way ?? (/\?["'”’)]*$/.test(p.text) ? 'ask' : p.index % 3 === 1 ? 'blue' : 'plain'), t = p.t0;               // a question in italics beside a rule, every third sentence white on ink blue
    if (way === 'blue') art(p.t0, p.t1, g => { g.fillStyle = HUE.blue; g.fillRect(0, 84, 1920, 996); });
    const el = big(s, L, p.text, { from: p.text.split(' ').length <= 4 ? 196 : 156, ...(way === 'ask' ? { x: X0 + 70, w: W - 70 } : {}), style: way === 'blue' ? 'color:#fff;' : way === 'ask' ? 'font-style:italic;font-weight:400;' : '' });
    if (way === 'ask') { const y = parseFloat(el.style.top), h = el.offsetHeight; art(p.t0, p.t1, (g, u) => { g.fillStyle = HUE.blue; g.fillRect(X0, y + 6, 10, h * prog(u, t, 0.4, 'out')); }); }
    if (p.spoken) speak(s, el, s.words[p.a].s - 0.001, { until: s.words[p.b].s + 0.01 }); else rise(s, el, t + 0.05);
    if (p.hl) { const m = p.text.toLowerCase().indexOf(p.hl.toLowerCase()); if (m >= 0) pen(s, L, [...el.querySelectorAll('.split-word')].find(q => p.hl.toLowerCase().startsWith(flat(q.textContent))) || el, p.t1 - 1.4 > t ? t + 0.9 : t + 0.5, { kind: 'underline', color: 'bad', size: 14 }); }
    s.sfx('paper-flip', t, { gain: -12 });
  },
  number(s, L, art, p) {
    const v = String(p.value), num = parseFloat(v.replace(/[^\d.]/g, '')), el = text(s, v, { x: X0 - 8, y: 230, w: W, cls: 't-mega t-num', parent: L, style: 'white-space:nowrap;color:var(--accent)' }); fitted(el, 420, 380, 180, 10); const y = 250 + el.offsetHeight + 34, end = { v: num * 0.3 };
    if (isFinite(num) && num >= 5) { const pre = v.match(/^[^\d]*/)[0], post = v.match(/[^\d]*$/)[0], dec = (v.split('.')[1] || '').replace(/\D/g, '').length; s.tl.fromTo(end, { v: num * 0.25 }, { v: num, duration: 0.65, ease: 'out' }, p.t0); s.onFrame(() => { const z = pre + (dec ? end.v.toFixed(dec) : Math.round(end.v).toLocaleString('en-GB')) + post; if (el.textContent !== z) el.textContent = z; }); }
    under(s, L, p.t0 + 0.35, p.text, y, p.time || num > 60 || num < 3 ? {} : { w: 880 }); s.sfx('pop-low', p.t0 + 0.1, { gain: -4 });
    if (p.time === false || (!p.time && num >= 3 && num <= 60 && !/[%$£€]/.test(v))) {                                          // sheets that can be counted
      const c = num <= 5 ? num : num <= 12 ? 4 : num <= 30 ? 6 : 10, r = Math.ceil(num / c), sw = Math.min(190, 800 / c - 16), sh = Math.min(sw * 1.28, 640 / r - 16), wide = Math.min(sw, sh / 1.1), gx = X1 - c * (wide + 16), gy = 500 - r * (sh + 16) / 2;
      el.style.width = '900px'; art(p.t0, p.t1, (g, t) => { for (let i = 0; i < num; i++) { const q = prog(t, p.t0 + 0.1 + i * 0.55 / num, 0.18, 'out'); if (q > 0) sheetlet(g, gx + (i % c) * (wide + 16), gy + Math.floor(i / c) * (sh + 16) - (1 - q) * 50, wide, sh); } }); s.sfx('paper-stack', p.t0 + 0.2, { gain: -9 });
    } else if (p.time && num >= 5 && num <= 60) { const u = Math.min(26, W / num - 6), Y = 850; art(p.t0, p.t1, (g, t) => { for (let i = 0; i < num; i++) { const q = prog(t, p.t0 + 0.15 + i * 0.5 / num, 0.14, 'out'); if (q > 0) line(g, X0 + 6 + i * (W - 40) / Math.max(1, num - 1), Y, X0 + 6 + i * (W - 40) / Math.max(1, num - 1), Y - (i % 5 === 4 ? 1.5 : 1) * 46 * q, Math.min(8, u * 0.4), HUE.ink); } line(g, X0, Y, X0 + W * prog(t, p.t0 + 0.05, 0.5, 'out'), Y, 3, HUE.ink); }); }
  },
  percent(s, L, art, p) {
    const el = text(s, '0%', { x: X0 - 6, y: 330, w: 900, cls: 't-mega t-num', parent: L, style: 'white-space:nowrap;color:var(--accent);font-size:300px' }), o = { v: 0 }; s.tl.fromTo(o, { v: 0 }, { v: p.v, duration: 0.9, ease: 'out' }, p.t0 + 0.05); const dec = p.v % 1 ? 1 : 0; s.onFrame(() => { const z = o.v.toFixed(dec) + '%'; if (el.textContent !== z) el.textContent = z; });
    under(s, L, p.t0 + 0.4, p.text, 640, { w: 900 }); const c = 62, gx = X1 - 10 * c, gy = 190, k = Math.round(p.v), wrong = p.bad; s.sfx('pop-low', p.t0 + 0.1, { gain: -4 }); s.sfx('count', p.t0 + 0.15, { gain: -10 });
    art(p.t0, p.t1, (g, t) => { const seen = Math.round(100 * prog(t, p.t0, 0.35, 'none')), full = Math.min(k, Math.round(o.v)); for (let i = 0; i < 100; i++) { const x = gx + (i % 10) * c, y = gy + Math.floor(i / 10) * c; if (i >= seen && i >= full) continue; g.lineWidth = 2.4; g.strokeStyle = HUE.ink; if (i < full) { g.fillStyle = wrong ? HUE.red : HUE.blue; g.fillRect(x + 4, y + 4, c - 10, c - 10); } g.strokeRect(x + 2, y + 2, c - 10, c - 10); } });
  },
  slips(s, L, art, p) {
    const n = p.n, k = p.k ?? 0, cols = n <= 6 ? n : n <= 12 ? Math.ceil(n / 2) : n <= 30 ? 10 : n <= 60 ? 12 : 20, rows = Math.ceil(n / cols), w = Math.min(250, (W - 20) / cols - 16), h = Math.min(w * 0.68, 480 / rows - 16), gx = X0 + 6, gy = 150 + (rows === 1 ? 90 : 20), turn = p.t0 + Math.min(1.2, 0.5 + n * 0.02), order = range(0, n).sort((a, b) => noise(a, 5) - noise(b, 5)), kind = p.good ? 'right' : 'wrong';
    art(p.t0, p.t1, (g, t) => { for (let i = 0; i < n; i++) { const q = prog(t, p.t0 + i * Math.min(0.05, 0.6 / n), 0.18, 'out'); if (q <= 0) continue; const r = order.indexOf(i), hit = r < k, x = gx + (i % cols) * (w + 16) + w / 2, y = gy + Math.floor(i / cols) * (h + 16) + h / 2 - (1 - q) * 40; slip(g, x, y, w, h, hit ? kind : 'shut', { from: 'shut', turn: hit ? prog(t, turn + r * Math.min(0.1, 0.8 / Math.max(1, k)), 0.32, 'inout') : 0, rot: (noise(i, 3) - 0.5) * 0.03 }); } });
    under(s, L, p.t0 + 0.15, p.text, gy + rows * (h + 16) + 50, { style: 'font-weight:700;color:var(--ink)' }); s.sfx('paper-slide', p.t0 + 0.05, { gain: -8 }); if (k) s.sfx(p.good ? 'tick' : 'thump', turn + 0.12, { gain: -7 });
  },
  people(s, L, art, p) {
    const n = Math.min(12, p.n), k = p.k ?? 0, h = Math.min(330, (W / n) * 0.92), step = Math.min(W / n, 340), gx = X0 + step / 2 - 8, y = 640, tt = when(s, { when: p.when }, n, p.t0, p.t1, 0.12), lab = (p.labels || []).map((v, i) => text(s, String(v), { x: gx + i * step - 150, y: y + 26, w: 300, cls: 't-h1 t-num', align: 'center', parent: L, style: `font-size:${String(v).length > 4 ? 44 : 104}px;line-height:1.05` }));
    art(p.t0, p.t1, (g, t) => { for (let i = 0; i < n; i++) person(g, gx + i * step, y, h, HUE.ink, i < k ? HUE.blue : HUE.paper, prog(t, tt[i] - 0.12, 0.3, 'snap')); }); lab.forEach((el, i) => s.tl.from(el, { yPercent: 60, opacity: 0, duration: 0.3 }, tt[i] + 0.12)); s.sfx('pop', p.t0 + 0.1, { gain: -8 });
    under(s, L, p.t0 + 0.4, p.text, p.labels ? 800 : 720, { style: 'font-weight:700;color:var(--ink)' });
  },
  bars(s, L, art, p) {
    const R = p.rows, n = R.length, max = p.max || Math.max(...R.map(r => r[1])), tt = when(s, p, n, p.t0, p.t1, 0.7), H = Math.min(150, 560 / n - 20), y0 = 200 + (560 - n * (H + 34)) / 2 + (p.text ? 0 : 60), LX = X0 + 480, BW = W - 480 - 300;
    R.forEach((r, i) => { const y = y0 + i * (H + 34), a = text(s, r[0], { x: X0, y: 0, w: 450, cls: 't-label', parent: L, style: 'font-size:48px' }); a.style.top = y + H / 2 - a.offsetHeight / 2 + 'px'; rise(s, a, tt[i] - 0.05); const v = text(s, r[2] ?? String(r[1]), { x: 0, y: y + H / 2 - 44, cls: 't-h2 t-num', parent: L, style: 'white-space:nowrap;line-height:88px' }); v.style.left = LX + BW * r[1] / max + 30 + 'px'; s.tl.from(v, { opacity: 0, x: -BW * r[1] / max, duration: 0.7, ease: 'out' }, tt[i]); s.sfx('slide', tt[i] + 0.05, { gain: -10 }); });
    art(p.t0, p.t1, (g, t) => { line(g, LX, y0 - 16, LX, y0 + n * (H + 34) - 18, 4, HUE.ink); R.forEach((r, i) => { const q = prog(t, tt[i], 0.7, 'out'), w = BW * r[1] / max * q, y = y0 + i * (H + 34), hot = p.hot === undefined ? i === n - 1 : p.hot === i + 1; if (w > 1) { g.fillStyle = hot ? HUE.blue : HUE.paper; g.fillRect(LX, y, w, H); if (!hot) hatch(g, LX, y, w, H, { gap: 11 }); g.strokeStyle = HUE.ink; g.lineWidth = 3; g.strokeRect(LX, y, w, H); } }); }); under(s, L, tt[n - 1] + 0.5, p.text, 800);
  },
  versus(s, L, art, p) {
    const parts = [[p.left, X0, 'bad'], [p.right, 1010, 'good']], count = parts.map(q => q[0].length), tt = when(s, p, count[0] + count[1], p.t0, p.t1, 0.45); let k = 0; const split = count[0];
    art(p.t0, p.t1, (g, t) => { const q = prog(t, p.t0, 0.5, 'out'); line(g, 953, 150, 953, 150 + 760 * q, 3, HUE.ink); hatch(g, 957, 150, 12, 760 * q, { gap: 6, lw: 1.4 }); });
    for (const [rows, x, tone] of parts) { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x}px;top:0;width:800px;font-size:78px`; d.innerHTML = rows.map((r, i) => `<div class="${i ? 't-body' : 't-h2'}" style="font-size:${i ? 1 : 1.16}em;line-height:1.14;margin-bottom:${i ? 0.42 : 0.6}em;${i ? '' : `color:var(--${p.plain ? 'ink' : tone})`}">${r}</div>`).join(''); L.appendChild(d); fitted(d, 720, 82, 46, 2); d.style.top = Math.max(150, 500 - d.offsetHeight * 0.56) + 'px'; [...d.children].forEach(el => rise(s, el, tt[k++], { type: 'lines', st: 0.06 })); }
    s.sfx('paper-flip', p.t0, { gain: -8 }); s.sfx('paper-slide', tt[split], { gain: -11 });
  },
  swap(s, L, art, p) {
    const mid = p.when?.[0] !== undefined ? s.at(p.when[0]) : lerp(p.t0, p.t1, 0.45), a = big(s, L, p.from, { cy: 350, h: 300, from: 144 }), b = big(s, L, p.to, { cy: 700, h: 380, from: 144, style: 'color:var(--accent);' }); rise(s, a, p.t0 + 0.05); const r = a.getClientRects().length ? box(s, a) : null;
    const rows = Math.max(1, Math.round(a.offsetHeight / (parseFloat(a.style.fontSize) * 1.06))), lh = a.offsetHeight / rows, wide = document.createRange(); wide.selectNodeContents(a); if (r) for (let i = 0; i < rows; i++) pen(s, L, { x: r.x, y: r.y + i * lh, w: i === rows - 1 && rows > 1 ? r.w * 0.6 : Math.min(r.w, wide.getBoundingClientRect().width || r.w), h: lh }, mid - 0.45 + i * 0.16, { kind: 'strike', color: 'bad', size: 13, sfx: i ? null : 'marker' }); rise(s, b, mid);
  },
  note(s, L, art, p) {
    const n = p.lines.length, tt = when(s, p, n + 1, p.t0, p.t1, 0.35), w = 1480, el = paper(s, `<div class="t-h2" style="font-size:1.14em;margin-bottom:.55em">${p.title || ''}</div>` + p.lines.map(q => `<div class="lf-line">${q}</div>`).join(''), { x: (1920 - w) / 2, y: 150, w, h: 720, parent: L, pad: '54px 66px' }), sheet = el.querySelector('.pg-sheet'); let f; const inner = document.createElement('div'); inner.append(...sheet.childNodes); sheet.append(inner); f = 74; inner.style.fontSize = f + 'px'; while ((inner.offsetHeight > 620 || inner.scrollWidth > w - 140) && f > 34) inner.style.fontSize = --f + 'px'; const H = inner.offsetHeight + 112; el.style.height = sheet.parentNode.style.height = H + 'px'; el.style.top = Math.max(130, 520 - H / 2) + 'px'; el.querySelector('svg').setAttribute('height', H); el.querySelector('svg').style.overflow = 'hidden';
    s.tl.from(el, { x: 1500, rotation: 5, duration: 0.6, ease: 'out' }, p.t0); s.sfx('paper-slide', p.t0 + 0.05, { gain: -6 }); [...inner.querySelectorAll('.lf-line')].forEach((q, i) => { if (p.when) rise(s, q, tt[i + 1], { type: 'lines' }); });
    if (p.mark) { const holder = [...inner.children].find(q => q.textContent.toLowerCase().includes(p.mark.toLowerCase())); if (holder) { const at = holder.textContent.toLowerCase().indexOf(p.mark.toLowerCase()), whole = holder.textContent; if (!holder.querySelector('.split-line')) { holder.innerHTML = whole.slice(0, at) + '<span class="mk">' + whole.slice(at, at + p.mark.length) + '</span>' + whole.slice(at + p.mark.length); const T = p.mark_at !== undefined ? s.at(p.mark_at) : Math.min(p.t1 - 1, p.t0 + 1.3); p.how === 'hl' || !p.how ? sweep(s, [holder.querySelector('.mk')], T) : pen(s, L, holder.querySelector('.mk'), T, { kind: { ring: 'circle', under: 'underline', strike: 'strike' }[p.how], color: 'bad' }); } } else s.fail(`note: no line holds "${p.mark}"`); }
  },
  chain(s, L, art, p) {
    const n = p.steps.length, tt = when(s, p, n, p.t0, p.t1, 0.6), gap = 74, w = (W - gap * (n - 1)) / n, els = p.steps.map((q, i) => { const el = text(s, q, { x: X0 + i * (w + gap) + 18, y: 0, w: w - 36, cls: 't-label', align: 'center', parent: L, style: 'line-height:1.12;' + (p.hot === i + 1 ? 'color:#fff;' : '') }); return el; }), F = Math.min(...els.map(e => fitted(e, 420, n <= 3 ? 76 : 62, 34, 2))), H = (els.forEach(e => { e.style.fontSize = F + 'px'; }), Math.max(300, ...els.map(e => e.offsetHeight + 120))), y = 500 - H / 2; els.forEach((el, i) => { el.style.top = 500 - el.offsetHeight / 2 + 'px'; rise(s, el, tt[i] + 0.1); s.sfx('pencil', tt[i], { gain: -9 }); });
    art(p.t0, p.t1, (g, t) => { for (let i = 0; i < n; i++) { const x = X0 + i * (w + gap), q = prog(t, tt[i] - 0.05, 0.35, 'out'); if (q > 0) { if (p.hot === i + 1) { g.fillStyle = HUE.blue; g.fillRect(x, y, w, H * q); } poly(g, [[x, y], [x + w, y], [x + w, y + H], [x, y + H]], { close: true, p: q, lw: 4 }); } if (i < n - 1 && p.arrows !== false) { const a = prog(t, tt[i + 1] - 0.3, 0.25, 'out'); if (a > 0) { const ax = x + w + 8, bx = lerp(ax, x + w + gap - 10, a); line(g, ax, 500, bx, 500, 5); if (a > 0.8) poly(g, [[bx - 18, 486], [bx, 500], [bx - 18, 514]], { lw: 5 }); } } } }); under(s, L, tt[n - 1] + 0.4, p.text, 770);
  },
  dates(s, L, art, p) {
    const n = p.points.length, tt = when(s, p, n, p.t0, p.t1, 0.7), y = 470, step = W / n; p.points.forEach((q, i) => { const x = X0 + step * (i + 0.5), a = text(s, q[0], { x: x - step / 2 + 10, y: y - 130, w: step - 20, cls: 't-h3', align: 'center', parent: L }), b = text(s, q[1], { x: x - step / 2 + 14, y: y + 64, w: step - 28, cls: 't-label', align: 'center', parent: L, style: 'line-height:1.14;font-weight:500' }); a.style.fontSize = (n <= 3 ? 92 : 68) + 'px'; a.style.top = y - (n <= 3 ? 170 : 140) + 'px'; fitted(b, 340, n <= 3 ? 64 : 52, 34, 2); rise(s, a, tt[i]); rise(s, b, tt[i] + 0.12); s.sfx('tick', tt[i], { gain: -4 }); });
    art(p.t0, p.t1, (g, t) => { line(g, X0, y, lerp(X0, X1, prog(t, p.t0, Math.max(0.6, tt[n - 1] - p.t0 + 0.4), 'none')), y, 5); for (let i = 0; i < n; i++) { const q = prog(t, tt[i], 0.25, 'snap'), x = X0 + step * (i + 0.5); if (q > 0) { g.beginPath(); g.arc(x, y, 17 * q, 0, 7); g.fillStyle = i === n - 1 ? HUE.blue : HUE.paper; g.fill(); g.lineWidth = 4; g.strokeStyle = HUE.ink; g.stroke(); } } });
  },
  quote(s, L, art, p) { const el = document.createElement('div'); el.className = 'pg-quote'; el.style.cssText = `left:${X0}px;width:${W - 60}px`; el.innerHTML = p.text; L.appendChild(el); fitted(el, 560, 104, 56); el.style.top = Math.max(150, 480 - el.offsetHeight / 2) + 'px'; rise(s, el, p.t0 + 0.05); if (p.who) under(s, L, p.t0 + 0.8, p.who, Math.max(150, 480 - el.offsetHeight / 2) + el.offsetHeight + 40, { x: X0 + 60, style: 'font:500 44px/1.2 "IBM Plex Sans";color:var(--ink-2)' }); s.sfx('paper-flip', p.t0, { gain: -11 }); },
};

// ------------------------------------------------------------------ the page itself
const CSS = `
.lf{font:400 1em/1.27 'IBM Plex Sans';letter-spacing:-.004em}.lf strong,.lf b{font-weight:600}.lf em{font-style:italic;color:var(--accent)}.lf .hl{font-weight:600}
.lf code,.lf-line code{font:500 .9em/1.2 'IBM Plex Mono';background:var(--surface);box-shadow:inset 0 0 0 2px var(--line);padding:.02em .22em}
.lf ul,.lf ol{list-style:none;margin:0;padding:0}.lf p{margin:0}.lf h3,.lf h2,.lf h1{font:700 1.2em/1.12 'Page Schola';letter-spacing:-.01em;margin:0}
.lf-num{position:absolute;left:0;top:0;font:700 1.12em/1.13 'Page Schola';color:var(--accent)}.lf-dot{position:absolute;left:.12em;top:.44em;width:.3em;height:.3em;background:var(--accent)}
.lf-flow{display:flex;flex-direction:column;gap:.8em}.lf-flow li{position:relative;padding-left:1.15em;margin-bottom:.46em}.lf-flow li:last-child{margin-bottom:0}
.lf-box{position:relative;border:3px solid var(--tone);padding:1.02em 1.1em .86em;font-size:1.06em}.lf-box>i{position:absolute;left:.95em;top:-.72em;padding:0 .45em;background:var(--bg);font:600 .8em/1.3 'IBM Plex Mono';color:var(--tone);white-space:nowrap}
.lf-gloss{border-left:4px solid var(--firm);padding:.1em 0 .1em .7em;color:var(--ink-2)}.lf-gloss>.label{display:block;font:italic 700 1.14em/1.15 'Page Schola';color:var(--accent);margin-bottom:.35em}
.lf-cols{display:grid;gap:0 3.2em}.lf-card>h3{display:flex;align-items:baseline;gap:.35em;margin-bottom:.62em}.lf-card>p{margin-bottom:.5em}.lf-card .tk{position:relative;width:.8em;height:.8em;align-self:center;flex:none}
table.lf-t{border-collapse:separate;border-spacing:0;width:100%;font-variant-numeric:tabular-nums lining-nums}.lf-t th{text-align:left;font:600 .84em/1.2 'IBM Plex Sans';color:var(--ink-2);padding:0 .7em .42em 0;border-bottom:4px solid var(--ink);vertical-align:bottom}.lf-t td{padding:.5em .7em .5em 0;border-bottom:2px solid var(--line);vertical-align:top}.lf-t td:first-child{font-weight:600}
.lf-code{font:500 1em/1.42 'IBM Plex Mono';letter-spacing:-.01em;white-space:pre-wrap;border:3px solid var(--ink);padding:.9em 1.1em}.lf-code .c{color:var(--ink-3)}.lf-code .k{color:var(--accent);font-weight:600}.lf-code .s{color:var(--good)}.lf-code .n{color:var(--warn)}.lf-code .f{color:var(--ink)}.lf-code div{min-height:1.42em;padding-left:1.4em;text-indent:-1.4em}
.lf-line{font:400 1em/1.36 'IBM Plex Sans';margin-bottom:.4em}
.lf-mer svg{display:block;max-width:none!important;overflow:visible}.lf-mer .nodeLabel,.lf-mer .edgeLabel{font-family:'IBM Plex Sans'!important;font-weight:500;line-height:1.2!important;color:var(--ink)!important}.lf-mer .edgeLabel,.lf-mer .edgeLabel p,.lf-mer .labelBkg{background:var(--bg)!important}.lf-mer foreignObject{overflow:visible}.lf-mer .edgeLabel p{padding:0 .3em;font-weight:600;color:var(--accent)!important}
.lf-mer .node rect,.lf-mer .node polygon,.lf-mer .node circle,.lf-mer .node path{fill:#fff!important;stroke:var(--ink)!important;stroke-width:3px!important;vector-effect:non-scaling-stroke;rx:0;ry:0}.lf-mer .flowchart-link{stroke:var(--ink)!important;stroke-width:3.4px!important;fill:none!important}`;

/** The heading: large while it is new, then every word walks to its place at the top of the page. y: where the page begins. go(t): it walks at t, go(null): it stays. */
function heading(s, B, html, lead, room = W) {
  if (!html) return { y: TOP + 22, go() {} };
  const n = html.replace(/<[^>]+>/g, '').split(/\s+/).length, small = text(s, html, { x: X0, y: TOP, w: W, cls: 't-h3', parent: B, style: 'line-height:1.12' }); fitted(small, 140, 60, 46, 2); const y1 = TOP + small.offsetHeight + 44;
  const large = text(s, html, { x: X0, y: 0, w: room, cls: 't-h1', parent: B, style: 'line-height:1.05;visibility:hidden' }); fitted(large, lead ? 470 : 620, n <= 6 ? 168 : 136, 76); let le = null; if (lead) { le = text(s, lead, { x: X0, y: 0, w: Math.min(W - 160, room), cls: 't-lead', parent: B, style: 'font-size:62px' }); fitted(le, 230, 62, 46, 2); }
  const top = Math.max(150, 500 - (large.offsetHeight + (le ? 54 + le.offsetHeight : 0)) / 2); large.style.top = top + 'px'; if (le) le.style.top = top + large.offsetHeight + 54 + 'px';
  const a = new SplitText(large, { type: 'words', wordsClass: 'split-word' }), b = new SplitText(small, { type: 'words', mask: 'words', wordsClass: 'split-word' }), from = a.words.map(w => box(s, w)), to = b.words.map(w => box(s, w)), k = parseFloat(large.style.fontSize) / parseFloat(small.style.fontSize);
  b.words.forEach((w, i) => { const m = w.parentNode; m.style.transformOrigin = '0 0'; s.tl.set(m, { x: from[i].x - to[i].x, y: from[i].y - to[i].y, scale: k }, 0).from(w, { yPercent: 135, duration: 0.55, ease: 'out' }, 0.08 + i * 0.04); });
  large.remove(); if (le) rise(s, le, 0.3 + b.words.length * 0.04);
  return { y: y1, go(dock) {
    if (dock !== null) { b.words.forEach((w, i) => s.tl.to(w.parentNode, { x: 0, y: 0, scale: 1, duration: 0.55, ease: 'inout' }, dock + i * Math.min(0.012, 0.1 / b.words.length))); if (le) s.tl.to(le, { autoAlpha: 0, y: -30, duration: 0.2, ease: 'in' }, dock); }
    const strong = [...small.querySelectorAll('strong,.hl')], t = 1.1 + n * 0.045; if (strong.length) sweep(s, strong, dock === null ? Math.min(s.dur - 1, t) : t < dock - 0.5 ? t : dock + 0.8);
  } };
}

const plain = el => (el.textContent || '').replace(/\s+/g, ' ').trim(), bolds = el => [...el.querySelectorAll('strong,b,.hl,h3')].map(plain);
/** The blue bar in the margin: it stands beside whatever is being talked about. */
function pointer(s, B, at) { const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;width:8px;height:1px;background:var(--accent);transform-origin:0 0'; B.appendChild(el); let was = ''; s.onFrame(t => { const q = at(t), z = q ? `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) scale(1,${Math.max(0, q[2]).toFixed(1)})` : 'scale(0,0)'; if (z !== was) { was = z; el.style.transform = z; } }); return el; }
const mine = (s, t, next, el) => { const list = [...el.querySelectorAll('strong,.hl')]; if (!list.length) return; const want = pieces(plain(list[0])).map(stem)[0], hit = s.words.find(w => w.s >= t - 0.1 && w.s < next && stem(w.w) === want); sweep(s, list, hit ? Math.max(hit.s, t + 0.35) : t + 0.6); };

/** A list whose spoken point is large while the others stand back. */
function points(s, B, list, y0, { x = X0, w = W, numbered = false, extra = [] } = {}) {
  const n = list.length, H = BOTTOM - y0, gap = 26; let F, k, hs;
  const els = list.map((html, i) => { const o = document.createElement('div'); o.className = 'lf'; o.style.cssText = `position:absolute;left:${x}px;top:${y0}px;width:${w}px;transform-origin:0 0`; o.innerHTML = (numbered ? `<span class="lf-num">${i + 1}</span>` : '<span class="lf-dot"></span>') + `<div class="q" style="position:absolute;left:1.5em;right:0;top:0">${html}</div>`; B.appendChild(o); return o; });
  for (F = n <= 3 ? 84 : 72; F > 40; F -= 2) { k = Math.max(0.64, 38 / F); for (const e of els) e.style.fontSize = F + 'px'; hs = els.map(e => e.querySelector('.q').offsetHeight); const sum = hs.reduce((a, b) => a + b, 0); if (Math.max(...hs.map(h => h + k * (sum - h))) + gap * (n - 1) <= H) break; }
  if (F <= 40) { F = 44; k = 1; do { F--; for (const e of els) e.style.fontSize = F + 'px'; hs = els.map(e => e.querySelector('.q').offsetHeight); } while (hs.reduce((a, b) => a + b, 0) + gap * (n - 1) > H && F > 30); }
  const parts = els.map((e, i) => ({ text: plain(e.querySelector('.q')), bold: bolds(e), also: [['first', 'one'], ['second', 'two'], ['third', 'three'], ['fourth', 'four'], ['fifth', 'five']][i] || [] })), tt = meet(s, [...parts, ...extra], { by: Math.max(5, Math.min(9, s.dur * 0.24)) }), T = tt.map(q => q.t), done = T[n - 1] + 4.5 < s.dur - 3.4 ? Math.max(T[n - 1] + 4.5, s.dur - 7) : 1e9;
  els.forEach((e, i) => { rise(s, e.querySelector('.q'), T[i] + 0.05, { type: 'lines', st: 0.08, d: 0.6 }); s.tl.from(e.firstChild, { scale: 0, duration: 0.32, ease: 'snap' }, T[i]); mine(s, T[i], T[i + 1] ?? s.dur, e.querySelector('.q')); s.sfx('pencil', T[i], { gain: -9 }); });
  const sum = hs.reduce((a, b) => a + b, 0), full = Math.max(...hs.map(h => h + k * (sum - h))) + gap * (n - 1), kr = clamp((H - gap * (n - 1)) / sum, k, 1); y0 += Math.max(0, H - Math.max(full, kr * sum + gap * (n - 1))) * 0.3; els.forEach(e => { e.style.top = y0 + 'px'; });
  const live = i => t => prog(t, T[i] - 0.1, 0.5) * (1 - prog(t, (i < n - 1 ? T[i + 1] : done) - 0.12, 0.5)), act = range(0, n).map(live), size = (i, t) => lerp(lerp(k, 1, i === 0 && t < T[0] ? 1 : act[i](t)), kr, prog(t, done - 0.12, 0.6)); let was = '';
  const geo = t => { let y = y0; return range(0, n).map(i => { const z = size(i, t), r = { y, z, h: hs[i] * z }; y += (r.h + gap) * (i === 0 ? 1 : prog(t, T[i] - 0.12, 0.45)); return r; }); };
  s.onFrame(t => { const G = geo(t), sig = G.map((q, i) => q.y.toFixed(1) + q.z.toFixed(3) + (t >= T[i] - 0.12)).join(); if (sig === was) return; was = sig; els.forEach((e, i) => { e.style.transform = `translate(0px,${(G[i].y - y0).toFixed(2)}px) scale(${G[i].z.toFixed(4)})`; e.style.visibility = t >= T[i] - 0.12 ? 'inherit' : 'hidden'; }); });
  pointer(s, B, t => { if (t < T[0] - 0.1 || t > done + 0.3) return null; const G = geo(t); let i = 0; while (i < n - 1 && t >= T[i + 1] - 0.1) i++; const p = i ? prog(t, T[i] - 0.1, 0.45) : 1, a = G[Math.max(0, i - 1)], b = G[i]; return [x - 38, lerp(a.y, b.y, p), lerp(a.h, b.h, p) * (i ? 1 : prog(t, T[0] - 0.1, 0.4)) * (1 - prog(t, done - 0.1, 0.3))]; });
  return { T, all: tt };
}

/** Everything else: blocks one under the other, each part when the voice comes to it. */
function flow(s, B, src, y0) {
  const D = document.createElement('div'); D.className = 'lf lf-flow'; D.style.cssText = `position:absolute;left:${X0}px;top:${y0}px;width:${W}px`; B.appendChild(D); const P = [];                       // P: the parts, in the order of the page
  const part = (el, o = {}) => { P.push({ el, text: plain(o.words || el), bold: o.bold || bolds(el), also: o.also || [], ...o }); return el; };
  const list = (ul, into, numbered) => { const u = document.createElement('ul'); [...ul.children].forEach((li, i) => { const e = document.createElement('li'); if (numbered) e.style.paddingLeft = '1.3em'; e.innerHTML = (numbered ? `<span class="lf-num">${i + 1}</span>` : '<span class="lf-dot"></span>') + `<div class="q">${li.innerHTML}</div>`; u.append(e); part(e, { run: 'li' }); }); into.append(u); };
  const block = (e, into) => {
    if (e.matches('ul,ol')) return list(e, into, e.matches('ol'));
    if (e.matches('table')) { const t = e; t.className = 'lf-t'; into.append(t); const h = t.querySelector('thead tr'); if (h && plain(h)) P.push({ el: h, text: '', bold: [], also: [], run: 'head' }); const rows = [...t.querySelectorAll('tbody tr')]; rows.forEach((r, i) => part(r, { run: 'row', bold: [plain(r.children[0])], also: i === 0 ? ['top', 'first'] : i === rows.length - 1 ? ['bottom', 'last'] : [] })); return; }
    if (e.matches('.callout,.definition,.example')) { const d = document.createElement('div'), lab = e.querySelector('.label'), kind = e.classList[0]; d.className = 'lf-box'; d.style.setProperty('--tone', `var(--${{ callout: 'warn', definition: 'accent', example: 'ink-2' }[kind]})`); d.innerHTML = `<i>${lab ? lab.innerHTML : ''}</i>`; const inner = document.createElement('div'); lab?.remove(); inner.className = 'lf-flow'; inner.innerHTML = e.innerHTML.replace(/<ol class="steps">|<ul>/g, '<ul>').replace(/<\/ol>/g, '</ul>').replace(/<li>/g, '<li><span class="lf-dot"></span>'); d.append(inner); into.append(d); part(d, { run: 'box', bold: [lab ? plain(lab) : ''] }); return; }
    if (e.matches('.metrics')) { const g = document.createElement('div'); g.style.cssText = `display:grid;grid-template-columns:repeat(${Math.min(4, e.children.length)},minmax(0,1fr));gap:1.2em 1.4em`; [...e.children].forEach(m => { const c = document.createElement('div'), v = m.querySelector('.val'); c.innerHTML = `<div class="t-num" style="font-size:2.9em;line-height:1;color:var(--${v.classList[1] || 'accent'})">${v.innerHTML}</div><div style="margin-top:.4em">${m.querySelector('.cap').innerHTML}</div>`; g.append(c); part(c, { run: 'li' }); }); into.append(g); return; }
    if (e.matches('pre')) { const d = document.createElement('div'); d.className = 'lf-code'; d.innerHTML = e.querySelector('code').innerHTML.split('\n').map(l => `<div>${l || ' '}</div>`).join(''); into.append(d); const L = [...d.children], size = Math.max(1, Math.ceil(L.length / 7)); P.push({ el: d, text: '', bold: [], also: [], run: 'frame' }); let bag = []; const flush = () => { if (bag.length) { P.push({ el: bag[0], more: bag, text: bag.map(plain).join(' '), bold: [], also: [], run: 'code' }); bag = []; } }; L.forEach(l => { if (!plain(l)) { flush(); return; } bag.push(l); if (bag.length >= size) flush(); }); flush(); return; }
    if (e.matches('blockquote')) { const d = document.createElement('div'); d.style.cssText = "border-left:7px solid var(--accent);padding-left:.8em;font:italic 400 1.5em/1.2 'Page Schola'"; d.innerHTML = e.innerHTML; into.append(d); part(d, { run: 'text' }); return; }
    if (e.matches('.cols')) { const g = document.createElement('div'), n = e.children.length; g.className = 'lf-cols'; g.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`; g.dataset.cols = n; [...e.children].forEach((c, i) => { const d = document.createElement('div'); d.className = 'lf-card'; const tone = c.classList.contains('good') ? 'good' : c.classList.contains('bad') ? 'bad' : ''; g.append(d); [...c.children].forEach(x => { if (x.matches('h1,h2,h3')) { d.append(x); if (tone) { x.style.color = `var(--${tone})`; x.innerHTML = `<span class="tk"></span><span>${x.innerHTML}</span>`; } part(x, { run: 'title', tone, also: n === 2 ? [i ? 'right' : 'left'] : [] }); } else block(x, d); }); }); into.append(g); return; }
    if (e.matches('.body-cols')) { const g = document.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) 27%;gap:0 2.4em;align-items:start'; const a = document.createElement('div'), b = e.querySelector('.sidenote'); a.className = 'lf-flow'; [...e.querySelector('.main').children].forEach(x => block(x, a)); g.append(a); if (b) { b.className = 'lf-gloss'; b.style.fontSize = '.86em'; g.append(b); part(b, { run: 'text' }); } into.append(g); return; }
    if (e.matches('.figure,.diagram')) return;
    const d = document.createElement(e.matches('h1,h2,h3') ? 'h3' : 'p'); d.innerHTML = e.innerHTML; into.append(d); part(d, { run: 'text' });
  };
  [...src.children].forEach(e => block(e, D)); if (!P.length) { D.remove(); return { T: [], all: [] }; }
  const size = plain(D).split(' ').length; let f = D.querySelector('table,.lf-code') ? 56 : size <= 28 ? 88 : size <= 64 ? 66 : 56; const H = BOTTOM - y0, low = 28; for (; f > low; f--) { D.style.fontSize = f + 'px'; if (D.offsetHeight <= H && D.scrollWidth <= W + 2) break; } for (const t of D.querySelectorAll('table')) { const c = [...t.querySelectorAll('tr:first-child > *')].slice(0, t.rows[0].cells.length), w = c.map(e => e.offsetWidth); t.style.tableLayout = 'fixed'; c.forEach((e, i) => { e.style.width = w[i] + 'px'; }); for (const r of t.rows) for (const e of r.cells) { const d = document.createElement('div'); d.append(...e.childNodes); e.append(d); } }
  if (D.offsetHeight < H * 0.72) D.style.top = y0 + (H - D.offsetHeight) * 0.28 + 'px';
  const spoken = P.filter(p => p.text), M = meet(s, spoken, { by: spoken.length <= 2 ? Math.max(4, Math.min(6, s.dur * 0.14)) : Math.max(5, Math.min(8, s.dur * 0.2)) }), T = new Map(spoken.map((p, i) => [p, M[i].t])); for (let i = P.length - 1; i >= 0; i--) if (!T.has(P[i])) T.set(P[i], Math.max(1.6, (T.get(P[i + 1]) ?? 2.1) - 0.5));
  const boxes = P.map(p => { const b = box(s, p.el); if (p.more) { const e = box(s, p.more.at(-1)); b.h = e.y + e.h - b.y; } return b; }), rows = P.some(p => p.run === 'row'), order = spoken.map(p => P.indexOf(p));
  if (rows) { const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;background:var(--blue-tint);box-shadow:inset 0 0 0 3px var(--accent);transform-origin:0 0;z-index:0'; B.insertBefore(el, D); D.style.zIndex = 1; let was = ''; s.onFrame(t => { let i = -1; while (i < order.length - 1 && t >= T.get(P[order[i + 1]]) - 0.1) i++; const z = i < 0 || P[order[i]].run !== 'row' ? '' : (() => { const b = boxes[order[i]], a = i && P[order[i - 1]].run === 'row' ? boxes[order[i - 1]] : { ...b, h: 0 }, p = prog(t, T.get(P[order[i]]) - 0.1, 0.42); return [b.x - 20, lerp(a.y, b.y, p), b.w + 40, lerp(a.h, b.h, p)].map(v => v.toFixed(1)).join(); })(); if (z === was) return; was = z; const [x, y, w, h] = z.split(','); Object.assign(el.style, z ? { visibility: 'inherit', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' } : { visibility: 'hidden' }); }); }
  else if (order.length > 1) pointer(s, B, t => { let i = -1; while (i < order.length - 1 && t >= T.get(P[order[i + 1]]) - 0.1) i++; if (i < 0) return null; const b = boxes[order[i]], a = i ? boxes[order[i - 1]] : { ...b, h: 0 }, p = prog(t, T.get(P[order[i]]) - 0.1, 0.42); return Math.abs(a.x - b.x) > 200 ? [b.x - 36, b.y, b.h * p] : [lerp(a.x, b.x, p) - 36, lerp(a.y, b.y, p), lerp(a.h, b.h, p)]; });
  P.forEach((p, i) => { const t = T.get(p), next = i + 1 < P.length ? T.get(P[i + 1]) : s.dur, show = el => s.tl.set(el, { visibility: 'hidden' }, 0).set(el, { visibility: 'inherit' }, Math.max(0.001, t - 0.02));
    if (p.run === 'row' || p.run === 'head') { show(p.el); [...p.el.children].forEach((c, j) => { const d = c.firstElementChild; if (plain(d)) rise(s, d, t + j * 0.06, { type: 'lines', st: 0.06 }); }); if (p.run === 'row') { mine(s, t, next, p.el); s.sfx('pencil', t, { gain: -10 }); } return; }
    if (p.run === 'box') { show(p.el); s.tl.fromTo(p.el, { clipPath: 'inset(-40px 100% 100% -4px)' }, { clipPath: 'inset(-40px -4px -4px -4px)', duration: 0.55, ease: 'inout' }, t); s.sfx('paper-slide', t, { gain: -8 }); const inner = p.el.querySelector('.lf-flow'); [...inner.querySelectorAll('p,li')].forEach((c, j) => rise(s, c.matches('li') ? c : c, t + 0.3 + j * 0.25, { type: 'lines', st: 0.07 })); mine(s, t + 0.6, next, inner); return; }
    if (p.run === 'frame') { s.tl.fromTo(p.el, { clipPath: 'inset(0px 0px 100% 0px)' }, { clipPath: 'inset(-6px -6px -6px -6px)', duration: 0.6, ease: 'inout' }, t); s.sfx('paper-slide', t, { gain: -8 }); return; }
    if (p.run === 'code') { p.more.forEach((c, j) => { show(c); s.tl.fromTo(c, { clipPath: 'inset(0px 100% 0px 0px)' }, { clipPath: 'inset(-4px -8px -4px 0px)', duration: 0.42, ease: 'none' }, t + j * 0.16); }); s.sfx('key', t + 0.05, { gain: -10 }); return; }
    if (p.run === 'title') { rise(s, p.tone ? p.el.lastElementChild : p.el, t); if (p.tone) { const m = p.el.querySelector('.tk'), v = svg('svg', { viewBox: '0 0 40 40' }, m); v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible'; const d = svg('path', { d: p.tone === 'good' ? 'M4 22 L15 34 L37 5' : 'M6 6 L34 34 M34 6 L6 34', fill: 'none', 'stroke-width': 6, pathLength: 1, 'stroke-dasharray': 1 }, v); d.style.stroke = `var(--${p.tone})`; s.tl.fromTo(d, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'none', autoRound: false }, t + 0.15); } s.sfx('pencil', t, { gain: -7 }); return; }
    const inner = p.el.querySelector(':scope > .q') || p.el; if (inner !== p.el) s.tl.from(p.el.firstChild, { scale: 0, duration: 0.3, ease: 'snap' }, t); rise(s, inner, t + 0.03, { type: 'lines', st: 0.07 }); mine(s, t, next, inner); s.sfx('pencil', t, { gain: -10 });
  });
  return { T: spoken.map(p => T.get(p)), all: M, from: Math.min(...T.values()) };
}

/** The charts of the old courses, drawn again from their numbers. */
function chart(s, B, art, d, y0, q) {
  const f = d, lab = (h, x, y, o = {}) => text(s, h, { x, y, cls: 't-label', parent: B, ...o }), G = { x: X0 + 40, w: W - 80, y: y0 + 20, b: BOTTOM - 130 };
  if (f.kind === 'grid') { const t = document.createElement('div'); t.innerHTML = `<table><thead><tr><th>${f.row_label || ''}</th>${f.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${f.rows.map(r => `<tr><td>${r.label}</td>${r.values.map((v, i) => `<td${r.highlight || (r.highlight_cols || []).includes(i) ? ' style="color:var(--bad);font-weight:600"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>${f.note ? `<p>${f.note}</p>` : ''}`; return flow(s, B, t, y0); }
  if (f.kind === 'histogram') {
    const n = f.bins.length, max = Math.max(...f.bins.map(b => b.value)), M = meet(s, f.bins.map(b => ({ text: b.label })), { by: 4 }), good = M.filter(m => m.named).length >= n / 2, T = good ? M.map(m => m.t) : range(0, n).map(i => 2.4 + i * 0.35), step = G.w / n, bw = Math.min(220, step * 0.62), H = G.b - G.y - 90, X = i => G.x + step * (i + 0.5);
    f.bins.forEach((b, i) => { const a = lab(b.label.replace(/^(\d+) · /, '<b>$1</b> '), X(i) - step / 2 + 8, G.b + 18, { w: step - 16, align: 'center', style: 'font-size:38px;font-weight:500' }), v = lab(String(b.value), X(i) - 100, G.b - H * b.value / max - 84, { w: 200, align: 'center', cls: 't-h2 t-num', style: 'line-height:72px' }); s.tl.from(a, { opacity: 0, duration: 0.2 }, T[0] - 0.15); s.tl.from(v, { y: H * b.value / max, opacity: 0, duration: 0.6, ease: 'out' }, T[i]); s.sfx('pop-low', T[i] + 0.1, { gain: -9 }); });
    const th = f.threshold; art(0, null, (g, t) => { line(g, G.x, G.b, G.x + G.w * prog(t, T[0] - 0.4, 0.5, 'out'), G.b, 4); f.bins.forEach((b, i) => { const h = H * b.value / max * prog(t, T[i], 0.6, 'out'), pass = !th || i + 1 >= th || n <= 3; if (h < 1) return; g.fillStyle = pass ? HUE.blue : HUE.paper; g.fillRect(X(i) - bw / 2, G.b - h, bw, h); if (!pass) hatch(g, X(i) - bw / 2, G.b - h, bw, h, { gap: 11 }); g.lineWidth = 3; g.strokeStyle = HUE.ink; g.strokeRect(X(i) - bw / 2, G.b - h, bw, h); }); });
    if (th && f.threshold_label && n > 3) { const x = X(th - 1) - step / 2, t = T[n - 1] + 0.9; art(t, null, (g, u) => line(g, x, G.y + 10, x, lerp(G.y + 10, G.b, prog(u, t, 0.5, 'out')), 5, HUE.red)); const a = lab(f.threshold_label, x - 520, G.y, { w: 500, align: 'right', color: 'bad' }); rise(s, a, t); }
    return { T, all: M };
  }
  if (f.kind === 'sampling') {
    const mid = 960, cw = W / 2 - 70, M = meet(s, [{ text: 'your whole career same input same output every time', also: ['software', 'button', 'deterministic'] }, { text: 'AI feature range different outputs again', also: ['model', 'distribution', 'draw'] }], { by: 3 }), [a, b] = M.map(m => m.t), by = G.y + 150, bh = 130, t2 = Math.min(b + 3.2, s.dur - 2), vals = [3, 7, 4, 9, 5, 8, 2];
    [[X0, 'What you have shipped your whole career', 'One output', 'Every single time', a], [mid + 50, 'What an AI feature actually is', 'A range of outputs', 'You are seeing one draw', b]].forEach(([x, h, one, two, t], i) => {
      rise(s, lab(h, x, G.y, { w: cw + 20, cls: 't-h3', style: 'font-size:44px;line-height:1.12' }), t); const box = lab('Same input', x, by + 34, { w: 320, align: 'center', style: 'font-size:44px' }); s.tl.from(box, { opacity: 0, duration: 0.15 }, t + 0.3);
      rise(s, lab(one, x, G.b - 30, { w: cw, style: 'font-size:46px;font-weight:600' }), t + 1.2); rise(s, lab(two, x, G.b + 34, { w: cw, style: `font-size:42px;font-weight:500;color:var(--${i ? 'accent' : 'ink-2'})` }), i ? t2 : t + 1.6); s.sfx('slide', t + 0.4, { gain: -9 });
    });
    art(a - 0.3, null, (g, t) => line(g, mid, G.y, mid, lerp(G.y, G.b + 80, prog(t, a - 0.3, 0.6)), 3, HUE.soft));
    const card = (g, x, y, w, h, p, on) => { if (p <= 0) return; g.fillStyle = on ? HUE.blue : HUE.paper; g.fillRect(x, y - h * p, w, h * p); g.lineWidth = 3; g.strokeStyle = HUE.ink; g.strokeRect(x, y - h * p, w, h * p); }, base = G.b - 60;
    [[X0, a], [mid + 50, b]].forEach(([x, t0], i) => art(t0, null, (g, t) => {
      const p = prog(t, t0 + 0.25, 0.3); g.lineWidth = 4; g.strokeStyle = HUE.ink; g.strokeRect(x, by, 320 * p, bh); if (p < 1) return; const X = i ? range(0, 7).map(k => x + 20 + k * (cw - 90) / 6.4) : [x + 115], top = by + bh;
      X.forEach((q, k) => { const u = prog(t, t0 + 0.6 + k * 0.12, 0.3, 'none'), hgt = i ? 20 + vals[k] * 10 : 100, cx = q + (i ? 32 : 45); if (u > 0) line(g, x + 160, top, lerp(x + 160, cx, u), lerp(top, base - hgt - 8, u), 3, HUE.firm); card(g, q, base, i ? 64 : 90, hgt, prog(t, t0 + 0.85 + k * 0.12, 0.35, 'out'), i ? k === 3 && t >= t2 : true); });
    }));
    return { T: [a, b, t2], all: M };
  }
  if (f.kind === 'dotplot') {
    const R = f.series, n = R.length, lo = f.lo, hi = f.hi, LX = G.x + 380, wx = G.w - 420, X = v => LX + wx * (v - lo) / (hi - lo), M = meet(s, R.map((r, i) => ({ text: `${r.label} ${r.note || ''}`, bold: [r.label], also: n === 2 ? (i ? ['bottom', 'second', 'below'] : ['top', 'first', 'above']) : [] })), { by: 4 }), T = M.map(m => m.t), h = (G.b - G.y - 20) / n, most = Math.max(...R.map(r => Math.max(...range(lo, hi + 1).map(v => r.values.filter(z => z === v).length)))), rad = Math.min(30, h / (most * 2.3 + 1.2), 34);
    R.forEach((r, i) => { const y = G.y + h * (i + 1) - 30, a = text(s, `<b>${r.label}</b>${r.note ? `<br><span style="font:500 34px/1.2 'IBM Plex Sans';color:var(--ink-2)">${r.note}</span>` : ''}`, { x: X0, y: y - 96, w: 380, cls: 't-label', parent: B, style: 'font-size:42px' }); rise(s, a, T[i], { type: 'lines' }); r.values.forEach((v, j) => s.sfx('tick', T[i] + 0.45 + j * 0.09, { gain: -8 })); });
    range(lo, hi + 1).forEach(v => { const a = lab(String(v), X(v) - 60, G.b + 6, { w: 120, align: 'center', style: 'font-size:40px' }); s.tl.from(a, { opacity: 0, duration: 0.2 }, T[0] - 0.2 + (v - lo) * 0.05); }); if (f.axis_label) { const a = lab(f.axis_label, LX - 40, G.b + 62, { w: wx + 80, align: 'center', style: 'font-size:36px;font-weight:500;color:var(--ink-2)' }); s.tl.from(a, { opacity: 0, duration: 0.2 }, T[0]); }
    art(0, null, (g, t) => R.forEach((r, i) => { const y = G.y + h * (i + 1) - 30, q = prog(t, T[0] - 0.4 + i * 0.15, 0.5, 'out'), seen = {}; line(g, LX - 40, y, lerp(LX - 40, X(hi) + 40, q), y, 3, HUE.firm); r.values.forEach((v, j) => { const k = seen[v] = (seen[v] || 0) + 1, p = prog(t, T[i] + 0.4 + j * 0.09, 0.3, 'out'); if (p <= 0) return; const Y = y - rad * 1.2 - (k - 1) * rad * 2.2; g.beginPath(); g.arc(X(v), lerp(G.y - 60, Y, p), rad, 0, 7); g.fillStyle = i === n - 1 && n > 1 ? '#c1741a' : HUE.blue; g.fill(); g.lineWidth = 3; g.strokeStyle = HUE.ink; g.stroke(); }); })); return { T, all: M };
  }
  if (f.kind === 'trend') {
    const S = f.series, xs = f.x_labels, n = xs.length, all = S.flatMap(r => r.values), top = Math.max(...all), bot = Math.min(0, ...all), LX = G.x + 60, wx = G.w - 520, X = i => LX + wx * i / Math.max(1, n - 1), Y = v => G.b - (G.b - G.y - 40) * (v - bot) / (top - bot), M = meet(s, S.map(r => ({ text: r.label, bold: [r.label] })), { by: 4 }), T = M.map(m => m.t), unit = f.unit ?? '%', tone = r => (r.tone === 'warn' ? '#c1741a' : r.tone === 'muted' ? HUE.faint : HUE.blue);
    xs.forEach((x, i) => { const a = lab(String(x), X(i) - 90, G.b + 16, { w: 180, align: 'center', style: 'font-size:38px' }); s.tl.from(a, { opacity: 0, duration: 0.2 }, T[0] - 0.2); }); const ends = S.map((r, i) => ({ i, y: Y(r.values.at(-1)) })).sort((a, b) => a.y - b.y);
    ends.forEach(q => { const r = S[q.i], a = q.a = lab(`${r.label} <b class="t-num">${r.values.at(-1)}${unit}</b>`, X(n - 1) + 34, 0, { w: 430, style: `font-size:36px;${r.tone === 'muted' ? 'font-weight:500;color:var(--ink-2)' : ''}` }); q.h = a.offsetHeight; q.y -= q.h / 2; });
    for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + ends[i - 1].h + 8); const over = Math.max(0, ends.at(-1).y + ends.at(-1).h - G.b + 4); if (over) for (let i = ends.length - 1, lim = G.b - 4; i >= 0; i--) { ends[i].y = Math.min(ends[i].y, lim - ends[i].h); lim = ends[i].y - 8; }
    ends.forEach(({ i, a, y }) => { a.style.top = y + 'px'; rise(s, a, T[i] + 0.7); s.sfx('slide', T[i], { gain: -9 }); });
    art(0, null, (g, t) => { line(g, LX, G.b, lerp(LX, X(n - 1), prog(t, T[0] - 0.4, 0.5, 'out')), G.b, 4); S.forEach((r, i) => { const p = prog(t, T[i], 0.9, 'inout'); if (p > 0) { poly(g, r.values.map((v, j) => [X(j), Y(v)]), { p, lw: r.tone === 'muted' ? 5 : 9, stroke: tone(r) }); r.values.forEach((v, j) => { if (p >= j / Math.max(1, n - 1) - 0.01) { g.beginPath(); g.arc(X(j), Y(v), r.tone === 'muted' ? 8 : 13, 0, 7); g.fillStyle = tone(r); g.fill(); } }); } }); });
    if (S.length === 1) S[0].values.forEach((v, j) => { if (j < n - 1) { const a = lab(v + unit, X(j) - 80, Y(v) - 74, { w: 160, align: 'center', cls: 't-h3 t-num' }); s.tl.from(a, { opacity: 0, duration: 0.2 }, T[0] + 0.9 * j / (n - 1)); } }); return { T, all: M };
  }
  return null;                                                                                         // sampling and composition keep their old drawing
}

let MER = null;
/** A flow chart, laid out by the library that the old slides used and drawn in our ink: a box when it is named, an arrow just before it. */
/** Who sends what to whom: the people stand at the top, the messages come one by one, and the paper moves up when it is full. */
function sequence(s, B, code, y0) {
  const L = code.split('\n').map(x => x.trim()).filter(Boolean), who = new Map(), sent = []; const known = id => { if (!who.has(id)) who.set(id, id); return id; };
  for (const x of L) { const a = x.match(/^(?:participant|actor)\s+(\S+)(?:\s+as\s+(.+))?$/), b = x.match(/^(\S+?)\s*(-{1,2})(?:>>|>|x|\))[+-]?\s*(\S+?)\s*:\s*(.+)$/); if (a) who.set(a[1], a[2] || a[1]); else if (b) sent.push({ a: known(b[1]), b: known(b[3]), back: b[2] === '--', text: b[4].replace(/<br\s*\/?>/g, ' ') }); }
  if (who.size < 2 || !sent.length) return null; const ids = [...who.keys()], step = W / ids.length, X = i => X0 + step * (i + 0.5), headH = 92, top = y0 + headH + 10, M = meet(s, sent, { first: 3, by: 4.4 }), t0 = Math.max(1.5, M[0].t - 0.9), room = BOTTOM - top;
  const port = document.createElement('div'); port.style.cssText = `position:absolute;left:0;top:${top}px;width:1920px;height:${room + 60}px;overflow:hidden`; const H = document.createElement('div'); H.style.cssText = 'position:absolute;inset:0'; port.appendChild(H); B.appendChild(port);
  ids.forEach((id, i) => { const el = text(s, who.get(id), { x: X(i) - step / 2 + 14, y: y0, w: step - 28, cls: 't-h3', align: 'center', parent: B, style: `font-size:40px;line-height:${headH - 6}px;border:3px solid var(--ink);background:var(--panel);white-space:nowrap` }); s.tl.from(el, { yPercent: -30, opacity: 0, duration: 0.3 }, t0 + i * 0.12); });
  const g = svg('svg', { width: 1920, height: 4000, style: 'position:absolute;left:0;top:0;overflow:visible' }, H); ids.forEach((id, i) => { const r = svg('line', { x1: X(i), x2: X(i), y1: 0, y2: 4000, stroke: HUE.firm, 'stroke-width': 3 }, g); s.tl.from(r, { opacity: 0, duration: 0.3 }, t0 + 0.3); });
  let y = 14; const rows = sent.map((q, i) => {
    const a = X(ids.indexOf(q.a)), b = X(ids.indexOf(q.b)), d = Math.sign(b - a) || 1, w = Math.max(Math.abs(b - a) - 40, step - 60), t = M[i].t, el = text(s, q.text, { x: (a + b) / 2 - w / 2, y, w, cls: 't-label', align: 'center', parent: H, style: 'font-size:40px;font-weight:600;line-height:1.18' }); el.style.background = 'var(--bg)';
    const ly = y + el.offsetHeight + 14, len = Math.abs(b - a) - 8, ln = svg('path', { d: `M${a},${ly}L${b - d * 8},${ly}`, stroke: HUE.blue, 'stroke-width': 6, fill: 'none' }, g), tip = svg('path', { d: `M${b - d * 2},${ly}l${-d * 26},-15v30Z`, fill: HUE.blue }, g);
    if (q.back) { ln.style.strokeDasharray = '16 12'; s.tl.from(ln, { opacity: 0, duration: 0.2 }, t); } else { ln.style.strokeDasharray = `${len} ${len}`; s.tl.fromTo(ln, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.4, ease: 'none' }, t); }
    s.tl.from(tip, { opacity: 0, duration: 0.05 }, t + 0.36).from(el, { opacity: 0, duration: 0.2 }, t); s.sfx('slide', t, { gain: -9 }); const r = { top: y, bottom: ly + 20 }; y = ly + 38; return r;
  });
  let was = 0; rows.forEach((r, i) => { const over = r.bottom - room, go = over > 0 ? (rows.find(q => q.top >= over) || r).top - 14 : 0; if (go > was) { s.tl.to(H, { y: -go, duration: 0.5, ease: 'inout' }, M[i].t - 0.3); was = go; } });
  return { T: M.map(m => m.t), from: t0 + 0.3, all: M };
}
function diagram(s, B, art, code, y0) {
  if (/^\s*sequenceDiagram/.test(code)) { const q = sequence(s, B, code, y0); if (q) return q; }
  const H = document.createElement('div'); H.className = 'lf-mer'; H.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0'; const frame = document.createElement('div'); frame.style.cssText = `position:absolute;left:0;top:${y0 - 16}px;width:1920px;height:${BOTTOM - y0 + 76}px;overflow:hidden`; frame.appendChild(H); B.appendChild(frame); const slot = { T: [] };
  s.load((async () => {
    MER ||= new Promise((ok, no) => { const j = document.createElement('script'); j.src = '/theme/vendor/mermaid/mermaid.min.js'; j.onload = () => { window.mermaid.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'loose', flowchart: { curve: 'linear', nodeSpacing: 46, rankSpacing: 66, padding: 20, useMaxWidth: false, wrappingWidth: 260 }, themeVariables: { fontFamily: 'IBM Plex Sans', fontSize: '30px', primaryColor: '#ffffff', primaryBorderColor: '#14181d', primaryTextColor: '#14181d', lineColor: '#14181d', edgeLabelBackground: '#ffffff', actorBkg: '#ffffff', actorBorder: '#14181d', signalColor: '#14181d', signalTextColor: '#14181d' } }); ok(window.mermaid); }; j.onerror = () => no(new Error('mermaid did not load')); document.head.append(j); });
    const m = await MER, { svg: out } = await m.render(`m${s.id}${Math.round(s.start * 100)}`, code); H.innerHTML = out;
  })().catch(e => s.fail('diagram: ' + e.message)));
  s.after(() => {
    const v = H.querySelector('svg'); if (!v) return; const vb = v.viewBox.baseVal, h = BOTTOM - y0, k = Math.min(W / vb.width, h / vb.height, 1.7); v.setAttribute('width', vb.width); v.setAttribute('height', vb.height); const ox = X0 + (W - vb.width * k) / 2, oy = 16 + (h - vb.height * k) * 0.42, place = (x, y, z) => { H.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(4)})`; }; place(ox, oy, k); H.style.width = vb.width + 'px';
    const nodes = [...v.querySelectorAll('g.node')], where = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    if (!nodes.length) return;
    const down = /flowchart\s+(TD|TB)|graph\s+(TD|TB)/.test(code), P = nodes.map(e => ({ e, id: (e.id.match(/flowchart-(.+?)-\d+$/) || [])[1], c: where(e), text: plain(e) })).sort((a, b) => (down ? a.c[1] - b.c[1] || a.c[0] - b.c[0] : Math.round((a.c[0] - b.c[0]) / 30) || a.c[1] - b.c[1])), M = meet(s, P, { first: 2.4, by: 2.4 }), T = new Map(P.map((p, i) => [p.id, M[i].t]));
    P.forEach((p, i) => { s.tl.from(p.e.querySelectorAll('rect,polygon,circle,path'), { opacity: 0, duration: 0.12, ease: 'none' }, M[i].t).from(p.e.querySelectorAll('.label, foreignObject'), { opacity: 0, duration: 0.2, ease: 'none' }, M[i].t + 0.1); s.sfx('pencil', M[i].t, { gain: -8 }); });
    const labels = [...v.querySelectorAll('g.edgeLabels > g.edgeLabel, g.edgeLabels > .edgeLabel')]; [...v.querySelectorAll('path.flowchart-link')].forEach((e, i) => { const id = e.dataset.id || e.id, m = id.match(/^L[-_](.+?)[-_](.+?)[-_]\d+$/), a = m ? T.get(m[1]) ?? 2.4 : 2.4, b = m ? T.get(m[2]) ?? 2.6 : 2.6, t = Math.max(a + 0.3, b - 0.32), len = e.getTotalLength(), z = e.getPointAtLength(len), y = e.getPointAtLength(Math.max(0, len - 9)), ang = Math.atan2(z.y - y.y, z.x - y.x), dotted = e.classList.contains('edge-pattern-dotted'); e.removeAttribute('marker-end'); e.style.markerEnd = 'none';
      if (dotted) s.tl.from(e, { opacity: 0, duration: 0.2 }, t); else { e.style.strokeDasharray = `${len} ${len}`; s.tl.fromTo(e, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.32, ease: 'none' }, t); } const q = 11, tip = svg('path', { d: `M${z.x + Math.cos(ang) * 6},${z.y + Math.sin(ang) * 6}L${z.x - Math.cos(ang - 0.5) * q * 1.4},${z.y - Math.sin(ang - 0.5) * q * 1.4}L${z.x - Math.cos(ang + 0.5) * q * 1.4},${z.y - Math.sin(ang + 0.5) * q * 1.4}Z`, fill: HUE.ink }, e.parentNode); s.tl.from(tip, { opacity: 0, duration: 0.05 }, t + 0.28); if (labels[i]) s.tl.from(labels[i], { opacity: 0, duration: 0.15 }, t + 0.2); });
    slot.T.push(...M.map(q => q.t));
    // a large plan is read the way a finger reads it: close up, box after box, and whole at the end
    const near = clamp(48 / (30 * k), 1, 5); if (near < 1.15 || P.length < 4) return; H.dataset.lint = 'off';      // close up, letters are 48 px; the whole plan at the end shows its shape
    const O = P.map((p, i) => { const b = p.e.getBBox(), c = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(p.e.getCTM()); return { t: M[i].t, x: c.x, y: c.y }; }).sort((a, b) => a.t - b.t), FW = 1920, FH = BOTTOM - y0 + 60, whole = Math.max(O.at(-1).t + 2.6, s.dur - 6);
    const at = i => { const a = O[Math.max(0, i - 1)], b = O[i], z = k * near, cx = lerp(a.x, b.x, 0.62), cy = lerp(a.y, b.y, 0.62), fit = (c, full, size, pad) => full * z <= size - 2 * pad ? (size - full * z) / 2 : clamp(size / 2 - c * z, size - pad - full * z, pad); return [fit(cx, vb.width, FW, X0), fit(cy, vb.height, FH, 16), z]; }, stops = [...O.map((q, i) => ({ t: q.t - 0.25, v: at(i) })), { t: whole, v: [ox, oy, k] }]; let was = '';
    s.onFrame(t => { let v = stops[0].v; for (const q of stops) { const p = prog(t, q.t, 0.7, 'inout'); if (p <= 0) break; v = v.map((a, i) => lerp(a, q.v[i], p)); } const sig = v.map(a => a.toFixed(2)).join(); if (sig !== was) { was = sig; place(...v); } });
  });
  // the boxes are only known after loading; until then the planner keeps the page free of other pictures in the first two thirds
  return { T: range(0, Math.max(3, Math.round(s.dur * 0.6 / 6))).map(i => 2.4 + i * 6), all: [], slot };
}

// ------------------------------------------------------------------ one slide, one scene
function build(s, q) {
  s.css(CSS); const art = press(s), B = document.createElement('div'); B.style.cssText = 'position:absolute;inset:0'; s.world.appendChild(B); s.sfx('paper-flip', 0.02, { gain: -9 });
  const src = document.createElement('div'); src.innerHTML = q.html; const alone = [...src.children].filter(e => !e.matches('.figure,.diagram')), one = alone.length === 1 ? alone[0] : null, items = q.figure || q.mermaid || alone.length;
  const cuts = [], pageArt = (a, b, d) => art(a, b, (g, t) => { if (!cuts.some(c => t >= c.t0 && t < c.t1)) d(g, t); });
  const title = q.heading || (q.kicker && !['statement'].includes(q.layout) ? q.kicker.replace(/^Section \d+ · /, '') : ''); let made = { T: [] }, room = W;
  if (q.layout === 'section') { const n = text(s, String(+q.num || q.num || ''), { x: 0, y: 150, cls: 't-mega t-num', parent: B, style: 'font-size:560px;line-height:.8;color:var(--bg);-webkit-text-stroke:5px var(--accent)' }); n.style.left = X1 - n.offsetWidth + 'px'; room = W - n.offsetWidth - 70; s.tl.fromTo(n, { clipPath: 'inset(100% -5% 0% -5%)' }, { clipPath: 'inset(-5% -5% -5% -5%)', duration: 0.7, ease: 'out' }, 0.05); }
  const top = heading(s, B, title, q.lead, room), y0 = top.y;
  if (q.figure) { made = chart(s, B, pageArt, q.figure, y0, q) || old(s, B, src, y0); if (q.figcap) { const c = text(s, q.figcap, { x: X0, y: 0, w: W, cls: 't-small', parent: B, style: 'font-size:30px' }); c.style.top = BOTTOM + 14 + 'px'; s.tl.from(c, { opacity: 0, duration: 0.3 }, 3); } }
  else if (q.mermaid) made = diagram(s, B, pageArt, q.mermaid, y0);
  else if (one && one.matches('ul,ol') && one.children.length <= 8) made = points(s, B, [...one.children].map(e => e.innerHTML), y0, { numbered: one.matches('ol') });
  else if (one && one.matches('.body-cols') && one.querySelector('.main').children.length === 1 && one.querySelector('.main > ul, .main > ol')) {
    const l = one.querySelector('.main > ul, .main > ol'), a = one.querySelector('.sidenote'); a.className = 'lf lf-gloss'; a.style.cssText = `position:absolute;left:1286px;top:${y0 + 6}px;width:538px;font-size:42px`; B.appendChild(a); while (a.offsetHeight > BOTTOM - y0 && parseFloat(a.style.fontSize) > 30) a.style.fontSize = parseFloat(a.style.fontSize) - 1 + 'px';
    made = points(s, B, [...l.children].map(e => e.innerHTML), y0, { numbered: l.matches('ol'), w: 1110, extra: [{ text: plain(a), bold: bolds(a) }] }); const t = made.T.at(-1); rise(s, a, t, { type: 'lines', st: 0.06 }); s.sfx('pencil', t, { gain: -10 });
  } else if (items) made = flow(s, B, src, y0);
  const start = made.from ?? made.T[0], dock = items && title && start !== undefined ? Math.max(0.9, start - 0.66) : null; top.go(items ? dock ?? 1.2 : null);
  // pictures: the ones somebody wrote down, and between them the ones we find ourselves
  const own = (q.pictures || []).map(p => { const t0 = s.at(p.at, { n: p.n_at || 1 }), after = s.words.find((w, i) => i && w.s > t0 + 1.6 && /[.!?…]["'”’)]*$/.test(s.words[i - 1].w)); return { ...p, t0, t1: p.until ? s.at(p.until) : Math.min(s.dur, Math.max(t0 + 2.6, (after?.s ?? s.dur) - 0.05)) }; });
  const busy = [...made.T.map(t => ({ t })), ...(dock ? [{ t: dock + 0.5 }] : []), ...own.flatMap(p => range(0, Math.max(1, Math.ceil((p.t1 - p.t0) / 1.5))).map(i => ({ t: p.t0 + i * 1.5 })))];
  const found = q.auto === false ? [] : finds(s, q, busy, `${title} ${q.lead} ${src.textContent}`), pics = [...own.filter(p => p.kind !== 'none'), ...found].sort((a, b) => a.t0 - b.t0); let says = q.index; for (const p of pics) if (p.kind === 'say') p.index = says++;
  for (const p of pics) { if (p.kind === 'stamp') { const L = layer(s, p.t0, p.t1); stamp(s, p.text, { x: 1120, y: 640, size: 118, parent: L, at: p.t0 }); continue; } cuts.push(p); PICTURE[p.kind](s, layer(s, p.t0, p.t1), art, p); }
  let on = null; s.onFrame(t => { const v = !cuts.some(c => t >= c.t0 - 1e-4 && t < c.t1 - 1e-4); if (v !== on) { on = v; B.style.visibility = v ? 'visible' : 'hidden'; } });
  s.plan = { id: q.id, layout: q.layout, dur: +s.dur.toFixed(1), points: made.T.map(t => +t.toFixed(1)), pictures: pics.map(p => `${p.t0.toFixed(1)}-${p.t1.toFixed(1)} ${p.kind}: ${p.text || p.title || p.value || ''}`) };
}
/** A drawing of the old slides that has no version of its own here. */
function old(s, B, src, y0) { const f = src.querySelector('.figure'); if (!f) return { T: [] }; f.style.cssText = `position:absolute;left:${X0}px;top:${y0}px;width:${W}px;font-family:'IBM Plex Sans'`; B.appendChild(f); const v = f.querySelector('svg'), vb = v.viewBox.baseVal, k = Math.min(W / vb.width, (BOTTOM - y0) / vb.height); v.setAttribute('width', vb.width * k); v.setAttribute('height', vb.height * k); const list = [...v.children], T = Math.min(s.dur * 0.5, 14); s.tl.from(list, { opacity: 0, duration: 0.25, stagger: T / list.length }, 2.2); return { T: [2.2, 2.2 + T] }; }

/** The whole lecture: export default await lifted(import.meta.url). */
export async function lifted(url) {
  const d = await (await fetch(new URL('slides.json', url))).json(), scenes = {}; d.slides.forEach((q, i) => { q.index = i; scenes[q.id] = s => build(s, q); });
  return { theme: 'page', transition: 'cut', overlay: head({ no: d.no, title: d.title }), scenes };
}
