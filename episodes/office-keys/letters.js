// Everything that is cut or written: letters made with a knife, pieces of paper made while the film runs, and the big sheets that one reads from. Explained in world.js.
import { W, H, GLYPHS, HERE, Track, board, clamp, div, got, hole, mix, pic, put, rng, tick, FPS } from './stage.js';

// ------------------------------------------------------------------ paper, in two lights
const lin = c => { const h = c.replace('#', ''), v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return v.map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); }, srgb = v => '#' + v.map(x => { x = clamp(x); x = x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055; return Math.round(clamp(x) * 255).toString(16).padStart(2, '0'); }).join('');
/** The sorts of paper in this house. Red belongs to the parrot and his rules, to nothing else. */
export const PAPER = { white: '#e9e8dc', pale: '#dcd9c4', tissue: '#dcd5bc', kraft: '#a39272', teal: '#5f959d', deep: '#2f6069', dark: '#2a525c', grey: '#8aa5a1', red: '#d8301f', yellow: '#efb321', blue: '#2a5fc9', stone: '#7396a0', night: '#205260', rose: '#cfbaa8' };
/** A colour by moonlight (l = 0), by lamplight (l = 1), or between them. */
export const lightOn = (c, l = 0) => { const a = lin(PAPER[c] ?? c), D = [.46, .60, .61], L = [1.02, .84, .60]; return srgb(a.map((v, i) => v * mix(D[i], L[i], l))); };

const pen = (g, p, fill, stroke, w) => { if (fill) { g.fillStyle = fill; g.fill(p, 'evenodd'); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(p); } };
/** Cut a piece of paper: cut(path, [x, y, w, h], { paper: 'white', lift, k, seed }) -> .draw(g, x, y, { light, rot, k, alpha }).
    path: a Path2D or path data, holes included. box: what it needs. k: how large it will be drawn (its resolution). lift: how far it stands off whatever is behind it, 1 = a finger. */
export function cut(path, box, { paper = 'white', lift = 1, k = 1, seed = 1, edge, ink, tint } = {}) {
  const p = typeof path === 'string' ? new Path2D(path) : path, [x, y, w, h] = box, m = 34 * lift + 8, made = {};
  const make = l => { const c = board((w + 2 * m) * k, (h + 2 * m) * k), g = c.g, col = lightOn(tint ?? paper, l); g.scale(k, k); g.translate(m - x, m - y); g.lineJoin = 'round';
    g.save(); g.shadowColor = l > .5 ? 'rgba(66,40,14,.50)' : 'rgba(6,26,33,.58)'; g.shadowBlur = 15 * lift * k; g.shadowOffsetX = 6 * lift * k; g.shadowOffsetY = 10 * lift * k; pen(g, p, col); g.restore();
    const f = board(c.width, c.height), G = f.g; G.scale(k, k); G.translate(m - x, m - y); pen(G, p, col); G.globalCompositeOperation = 'source-atop'; const tile = got('paper'); if (tile) { const pat = G.createPattern(tile, 'repeat'); G.globalCompositeOperation = 'multiply'; G.fillStyle = pat; G.translate((seed * 173) % 700, (seed * 311) % 700); G.fillRect(-2000, -2000, 6000, 6000); G.translate(-(seed * 173) % 700, -(seed * 311) % 700); G.globalCompositeOperation = 'destination-in'; pen(G, p, '#000'); G.globalCompositeOperation = 'source-atop'; }
    if (ink) ink(G, l); G.lineJoin = 'round'; pen(G, p, null, edge ? lightOn(edge, l) : l > .5 ? 'rgba(255,248,226,.95)' : 'rgba(214,232,226,.85)', 3.4); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(f, 0, 0); return c; };
  return { path: p, box, draw(g, X = 0, Y = 0, { light = 0, rot = 0, k: z = 1, kx = z, alpha = 1 } = {}) { const o = g.globalAlpha; g.save(); g.translate(X, Y); if (rot) g.rotate(rot * Math.PI / 180); g.scale(kx, z); g.globalAlpha = o * alpha; if (light < .995) g.drawImage(made[0] ??= make(0), x - m, y - m, w + 2 * m, h + 2 * m); if (light > .005) { g.globalAlpha = o * alpha * light; g.drawImage(made[1] ??= make(1), x - m, y - m, w + 2 * m, h + 2 * m); } g.restore(); } };
}
/** A crooked rectangle: no corner is square here. */
export const crook = (x, y, w, h, j = 3, seed = 1) => { const r = rng(seed), q = () => (r() - .5) * 2 * j; return `M${x + q()},${y + q()} L${x + w + q()},${y + q()} L${x + w + q()},${y + h + q()} L${x + q()},${y + h + q()} Z`; };

// ------------------------------------------------------------------ letters made with a knife
/** A word, cut: { path, w, cap }. Its foot stands on y = 0 and begins at x = 0. cap: the height of a capital in px. */
export function word(text, cap = 100, { track = .02 } = {}) {
  const k = cap / GLYPHS.cap, path = new Path2D(); let x = 0;
  for (const ch of String(text)) { if (ch === ' ') { x += 250 * k; continue; } const g = GLYPHS.glyphs[ch]; if (!g) throw new Error(`the knife has no letter "${ch}"`); path.addPath(new Path2D(g.d), new DOMMatrix([k, 0, 0, k, x, 0])); x += (g.w + track * 1000) * k; }
  return { path, w: x - track * 1000 * k, cap };
}
/** Several words under each other, each as a line: { path, w, h }. The first capital begins at y = 0. align: 0 left, .5 middle, 1 right. */
export function lines(rows, cap = 100, { lead = 1.42, track, align = 0 } = {}) { const L = rows.map(r => word(r, cap, { track })), w = Math.max(...L.map(l => l.w)), path = new Path2D(); L.forEach((l, i) => path.addPath(l.path, new DOMMatrix([1, 0, 0, 1, (w - l.w) * align, cap + i * cap * lead]))); return { path, w, h: cap + (rows.length - 1) * cap * lead }; }
/** A tick and a cross, cut with a knife, 100 px high: cut(TICK, [0, 0, 120, 110], { paper: 'deep' }), or hole(g, new Path2D(TICK), x, y, k). The words 'done' and 'wrong' are never told by colour alone. */
export const TICK = 'M4,56 L26,42 L46,68 L96,2 L118,18 L48,108 Z', CROSS = 'M10,22 L28,6 L58,38 L92,2 L108,20 L74,54 L106,90 L88,106 L56,72 L22,106 L6,88 L40,54 Z';
/** The size at which a word is as wide as you want. */
export const fit = (text, w, max = 1e4, o) => Math.min(max, 100 * w / word(text, 100, o).w);
/** What stands in a cut or painted picture has to be found by the eyes of the machine too: an invisible twin of the words. */
export const twin = (s, text, x, y, size) => { const e = div(`position:absolute;left:${x}px;top:${y}px;font:900 ${size}px/1 Texturina;white-space:nowrap;clip-path:polygon(0 0,0 0,0 0)`, s.world, 'cut-twin', text); e.dataset.lint = 'off'; return e; };

/** Letters cut through a sheet that covers everything from edge to edge, with the light (or whatever stands) behind it. T.add() does the rest.
    wall(T, { rows: ['14'], cap: 620, x: 960, y: 760, depth: 0, paper: 'deep', light: 1, behind(g, q) {...} }) */
export function wall(T, { rows, cap = 300, x = 960, y = 540, align = .5, lead = 1.3, depth = 0, space = T.home, paper = 'deep', light = 1, glow = true, track, behind, seed = 3, edgeLight = 0 } = {}) {
  T.need('paper'); const t = lines(rows, cap, { lead, track, align }), X = x - t.w * align, Y = y - t.h, p = new Path2D(), pad = 420; p.addPath(new Path2D(`M${-pad},${-pad} H${W + pad} V${H + pad} H${-pad} Z`)); p.addPath(t.path, new DOMMatrix([1, 0, 0, 1, X, Y])); let c; const L = typeof light === 'function' ? light : () => light;
  if (glow) T.add({ space, depth: depth + 1.2, sig: q => L(q).toFixed(2), draw(g, q) { const l = L(q); g.save(); g.fillStyle = lightOn('tissue', 0); g.fillRect(X - 200, Y - 200, t.w + 400, t.h + 400); if (l > .004) { const G = g.createRadialGradient(x, Y + t.h * .45, t.h * .1, x, Y + t.h * .5, Math.max(t.w, t.h) * .72); G.addColorStop(0, '#fff3d2'); G.addColorStop(.5, '#f5dca3'); G.addColorStop(1, '#dcae62'); g.globalAlpha = l; g.fillStyle = G; g.fillRect(X - 200, Y - 200, t.w + 400, t.h + 400); } g.restore(); if (behind) behind(g, q, T); } });
  T.add({ space, depth, sig: () => '', draw(g) { (c ??= cut(p, [-pad, -pad, W + 2 * pad, H + 2 * pad], { paper, lift: 1.5, seed })).draw(g, 0, 0, { light: edgeLight }); } });
  rows.forEach((r, i) => twin(T.s, r, X, Y + i * cap * lead, cap)); return { x: X, y: Y, w: t.w, h: t.h };
}

// ------------------------------------------------------------------ sheets that one reads from: photographs of real folded paper, with ink on them
const SHEET = { letter: [190, 44, 1540, 926], note: [330, 66, 1260, 884], tag: [210, 96, 1500, 800], page: [380, 40, 1160, 930] };
/** A sheet with text, in front of everything, with the lamp on it.
    kind: 'letter' (two folds), 'note' (the caretaker's slip, torn from his block), 'tag' (a luggage label), 'page' (something printed, torn out).
    html: the text, in the classes of the theme: p, .head, .small, .stamp (what the caretaker writes), <mark> (a lamp behind the words). size: how large the text is, 57 px if you say nothing; six short lines look right at 72.
    Things with front: true (the caretaker, a ring of keys) stand in front of the sheet, everything else behind it.
    -> { el, body, comes, goes, to, unfolds, writes, against }. They all take a moment and can be chained. */
export function sheet(T, kind, html, { x = 0, y = 0, rot = 0, k = 1, size, light = 1, cls = '', parent } = {}) {
  if (!SHEET[kind]) throw new Error(`no sheet "${kind}". There are: ${Object.keys(SHEET).join(', ')}`); const [bx, by, w, h] = SHEET[kind], s = T.s, src = l => `url(${HERE}sheet-${kind}-${l}.webp)`; T.need(`sheet-${kind}-lit`, `sheet-${kind}-dark`);
  const el = div(`left:0;top:0;position:absolute;width:${w}px;height:${h}px;transform-origin:50% 50%`, parent ?? T.dom, `ph-sheet ph-${kind} ${cls}`), bg = 'position:absolute;inset:-40px;background-size:100% 100%;', shade = div('position:absolute;inset:16px;box-shadow:20px 30px 58px rgba(4,18,24,.62),4px 7px 10px rgba(4,18,24,.35)', el);
  const flat = div('position:absolute;inset:0', el), dark = div(`${bg}background-image:${src('dark')}`, flat), lit = div(`${bg}background-image:${src('lit')};opacity:${typeof light === 'number' ? light : 1}`, flat), body = div('position:absolute;inset:0', flat, 'ph-text', html); if (size) el.style.setProperty('--ph', size + 'px'); const o = moves(s, el, { x: bx + x, y: by + y, rot, k }); Object.assign(o, { el, body, w, h });
  if (typeof light === 'function') s.onFrame(t => put(lit, 'opacity', light(tick(t)).toFixed(2)));
  /** It comes folded in three and opens towards us: the upper part first, then the lower. */
  o.unfolds = (at = 0) => {
    const t0 = Math.ceil(s.at(at) * FPS - 1e-3) / FPS, fold = div('position:absolute;inset:0;perspective:2400px;visibility:hidden', el), c = [0, h / 3 + 6, 2 * h / 3 - 4, h], P = [0, 1, 2].map(i => { const a = c[i] - (i ? 0 : 40), b = c[i + 1] + (i === 2 ? 40 : 0), f = div(`position:absolute;left:-40px;right:-40px;top:${a}px;height:${b - a}px;transform-origin:50% ${i === 0 ? '100%' : '0%'};transform-style:preserve-3d`, fold), side = back => { const e = div(`position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;${back ? 'transform:rotateX(180deg)' : ''}`, f), n = div(`position:absolute;left:40px;top:${-a}px;width:${w}px;height:${h}px${back ? ';transform:scaleX(-1)' : ''}`, e); div(`${bg}background-image:${src('lit')}`, n); if (!back) { const T2 = div('position:absolute;inset:0', n, 'ph-text', html); T2.setAttribute('aria-hidden', 'true'); } const sh = div('position:absolute;inset:0;background:#20323a;opacity:0', e); return sh; }; return { f, sh: [side(false), side(true)] }; });
    P[1].f.style.zIndex = 1; P[0].f.style.zIndex = 3; P[2].f.style.zIndex = 2; const up = [-176, -176, -134, -72, -26, 4, 0], lo = [177, 177, 177, 177, 136, 78, 30, -5, 0], A = (L, n) => L[clamp(n, 0, L.length - 1)];
    s.onFrame(t => { const n = Math.round((tick(t) - t0) * FPS), on = n < lo.length - 1, a = A(up, n), b = A(lo, n); put(fold, 'visibility', on ? 'visible' : 'hidden'); put(flat, 'visibility', on ? 'hidden' : 'visible'); put(shade, 'inset', on ? `${n > 3 ? 16 : h / 3 + 10}px 16px ${n > 5 ? 16 : h / 3 + 10}px 16px` : '16px'); if (!on) return; put(P[0].f, 'transform', `rotateX(${a}deg)`); put(P[2].f, 'transform', `rotateX(${b}deg)`); for (const [p, v] of [[P[0], a], [P[2], b]]) for (const e of p.sh) put(e, 'opacity', (.42 * Math.abs(Math.sin(v * Math.PI / 180))).toFixed(2)); }); s.sfx?.('paper-flip', t0 + 2 / FPS, { gain: -4 }); s.sfx?.('paper-flip', t0 + 4 / FPS, { gain: -6 }); return o;
  };
  /** The words come one after the other, as somebody writes or types them. sound: 'pencil' | 'key'. part: only this piece of the sheet, as a selector ('.first'). */
  o.writes = (at = 0, dur = 3, { sound, caret = true, part } = {}) => {
    const t0 = s.at(at), words = []; const walk = n => { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const m of c.textContent.split(/(\s+)/)) { if (!m) continue; if (/^\s+$/.test(m)) { f.appendChild(document.createTextNode(m)); continue; } const e = document.createElement('span'); e.textContent = m; f.appendChild(e); words.push({ e, m }); } n.replaceChild(f, c); } else if (c.nodeType === 1) walk(c); } }; for (const e of part ? body.querySelectorAll(part) : [body]) walk(e); if (!words.length) throw new Error(`nothing to write: the sheet has no "${part ?? 'text'}"`); const total = words.reduce((a, v) => a + v.m.length + 1, 0); let from = 0; for (const v of words) { v.from = from; from += v.m.length + 1; }
    const bar = caret && document.createElement('u'); if (bar) bar.style.cssText = 'display:inline-block;width:0;overflow:visible;text-decoration:none', bar.innerHTML = '<i style="display:inline-block;width:.09em;height:.86em;margin-left:.07em;background:currentColor;transform:translateY(.1em) rotate(1.5deg)"></i>'; let last;
    s.onFrame(t => { const q = tick(t), c = clamp((q - t0) / dur) * total; if (bar) { let w = null; for (const v of words) if (Math.floor(c - v.from) > 0) w = v; const on = q >= t0 && q < t0 + dur + .4 && w; if (on ? last !== w : last) { on ? w.e.after(bar) : bar.remove(); last = on ? w : null; } } for (const v of words) { const n = Math.floor(c - v.from), st = n <= 0 ? 0 : n >= v.m.length ? 2 : n; if (v.st === st + (st === 2 ? '' : 'x' + n)) continue; v.st = st + (st === 2 ? '' : 'x' + n); if (st === 2) { v.e.style.visibility = ''; v.e.textContent = v.m; } else if (n <= 0) { v.e.textContent = v.m; v.e.style.visibility = 'hidden'; } else { v.e.style.visibility = ''; v.e.innerHTML = ''; v.e.append(v.m.slice(0, n)); const r = document.createElement('i'); r.style.visibility = 'hidden'; r.textContent = v.m.slice(n); v.e.append(r); } } });
    if (sound) for (let i = 0; i < dur * (sound === 'key' ? 8 : 2); i++) s.sfx?.(sound, t0 + i / (sound === 'key' ? 8 : 2) + (i * 37 % 7) * .008, { gain: -9 }); return o;
  };
  /** To look something up is to hold it against the light: the lamp goes on behind the sheet, and what lies behind it shows through. under: html, in the same places as on the sheet. */
  o.against = (under, at = 0) => { T.need(`sheet-${kind}-behind`); const t0 = s.at(at), glow = div(`${bg}background-image:${src('behind')};opacity:0`, flat), ghost = div('position:absolute;inset:0;opacity:0', flat, 'ph-text ph-ghost', under); flat.insertBefore(glow, body); flat.insertBefore(ghost, body); s.onFrame(t => { const n = Math.round((tick(t) - t0) * FPS), v = n < 0 ? 0 : t0 <= 0 ? 1 : [.55, .2, .8][n] ?? 1; put(glow, 'opacity', v); put(ghost, 'opacity', v); }); return o; };
  return o;
}
/** How a sheet moves: from below, falling, away over the edge; always in steps. */
function moves(s, el, { x, y, rot, k }) {
  const X = new Track(x), Y = new Track(y), R = new Track(rot), K = new Track(k), o = { x, y, rot,
    /** Where it lies at q: { x, y, rot, k }, x and y of its upper left corner before it is turned. */
    now: q => ({ x: X.at(q), y: Y.at(q), rot: R.at(q), k: K.at(q) }),
    /** It comes: from 'below' | 'above' | 'left' | 'right'. */
    comes(at = 0, from = 'below', dur = .5) { const t = s.at(at), [dx, dy, r] = { below: [30, 1150, 7], above: [-40, -1150, -8], left: [-1900, 60, -9], right: [1900, 60, 9] }[from]; X.v0 = x + dx; Y.v0 = y + dy; R.v0 = rot + r; X.to(x, t, dur, 'out'); Y.to(y, t, dur, 'out'); R.to(rot - r * .12, t, dur, 'out').to(rot, t + dur, .25, 'out'); s.sfx?.('paper-slide', t, { gain: -5 }); return o; },
    /** It goes: over the same edges. */
    goes(at, to = 'below', dur = .42) { const t = s.at(at), [dx, dy, r] = { below: [-20, 1150, -8], above: [60, -1150, 9], left: [-1900, 40, -10], right: [1900, 40, 10] }[to]; X.to(X.at(t) + dx, t, dur, 'power2.in'); Y.to(Y.at(t) + dy, t, dur, 'power2.in'); R.to(R.at(t) + r, t, dur, 'power2.in'); return o; },
    /** Moves to another place, another size: to({ x, y, rot, k }, at, dur). x, y: how far from its place in the middle. */
    to(p, at, dur = .5) { const t = s.at(at); for (const [q, v] of [[X, p.x === undefined ? undefined : x + p.x], [Y, p.y === undefined ? undefined : y + p.y], [R, p.rot], [K, p.k]]) if (v !== undefined) t <= 0 && !dur ? q.v0 = v : q.to(v, t, dur, 'inout'); return o; } };
  s.onFrame(t => { const q = tick(t); put(el, 'transform', `translate(${X.at(q).toFixed(1)}px,${Y.at(q).toFixed(1)}px) rotate(${R.at(q).toFixed(2)}deg) scale(${K.at(q).toFixed(4)})`); }); return o;
}
export { hole };
/** Plain paper behind everything, for a thing that needs quiet: ground(T, 'stone'). Never a bare colour: two sheets, and the upper one ends crooked at y = seam. */
export function ground(T, paper = 'night', { depth = 9, light = .05, seam = 724, space = null } = {}) {
  T.need('paper'); let a, b; return T.add({ space, depth, sig: () => '', draw(g) { (a ??= cut('M-500,-500 H2420 V1580 H-500 Z', [-500, -500, 2920, 2080], { paper, lift: 0, seed: 5, k: .6 })).draw(g, 0, 0, { light }); (b ??= cut(`M-500,${seam + 14} L640,${seam - 3} L2420,${seam + 9} V1580 H-500 Z`, [-500, seam - 10, 2920, 1580 - seam], { paper, lift: 1, seed: 12, k: .75 })).draw(g, 0, 0, { light: light + .06 }); } });
}
/** A word is cut out of one sheet and stuck onto another: where it was there is a hole, and where it lands it stands as if it had always been there.
    cutword(T, letter, '.agreed', note, '.agreed', 'my word', .9). from, to: an element inside the text of each sheet, for example <span class="agreed">agreed</span>. */
export function cutword(T, A, from, B, to, at = 0, dur = .9, { lift = 90, tint = '#efe9d8' } = {}) {
  const s = T.s, a = A.body.querySelector(from), b = B.body.querySelector(to); if (!a || !b) throw new Error(`cutword: no ${!a ? from : to} on that sheet`); const t0 = s.at(at), n = Math.round(dur * FPS), cs = 'position:absolute;left:0;top:0;transform-origin:0 0;white-space:nowrap;z-index:9;padding:.02em .16em .06em;margin:0;visibility:hidden;box-shadow:0 0 0 2px #fffdf0,10px 16px 22px rgba(6,24,30,.45)', strip = div(cs + `;background:${tint}`, T.dom, 'ph-text', a.innerHTML); T.dom.appendChild(strip); a.style.position = b.style.position = 'relative';
  const place = (o, e, q) => { let x = 0, y = 0, n2 = e; while (n2 && n2 !== o.el) { x += n2.offsetLeft; y += n2.offsetTop; n2 = n2.offsetParent; } const v = o.now(q), r = v.rot * Math.PI / 180, u = (x - o.w / 2) * v.k, w = (y - o.h / 2) * v.k; return { x: v.x + o.w / 2 + u * Math.cos(r) - w * Math.sin(r), y: v.y + o.h / 2 + u * Math.sin(r) + w * Math.cos(r), k: v.k, r: v.rot, size: parseFloat(getComputedStyle(e).fontSize) }; };
  s.sfx?.('scissors', t0 - .1, { gain: -8 }); s.sfx?.('paper-flip', t0 + dur, { gain: -6 });
  s.onFrame(t => { const q = tick(t), m = t0 <= 0 ? n : Math.round((q - t0) * FPS), done = m >= n, on = m >= 0 && !done; put(strip, 'visibility', on ? 'visible' : 'hidden'); put(a, 'color', m >= 0 ? 'transparent' : ''); put(a, 'background', m >= 0 ? '#1d4650' : ''); put(a, 'boxShadow', m >= 0 ? 'inset 4px 6px 7px rgba(4,18,24,.75),0 0 0 1.6px rgba(255,253,240,.95)' : ''); put(b, 'visibility', done ? 'visible' : 'hidden'); if (!on) return;
    const P = place(A, a, q), Q = place(B, b, q), u = (m + 1) / n, e = u * u * (3 - 2 * u), size = mix(P.size, Q.size, e); put(strip, 'fontSize', size.toFixed(1) + 'px'); put(strip, 'transform', `translate(${(mix(P.x, Q.x, e) - size * .16).toFixed(1)}px,${(mix(P.y, Q.y, e) - lift * Math.sin(u * Math.PI)).toFixed(1)}px) rotate(${(mix(P.r, Q.r, e) + 7 * Math.sin(u * Math.PI)).toFixed(2)}deg) scale(${(mix(P.k, Q.k, e) * (1 + .16 * Math.sin(u * Math.PI))).toFixed(3)})`); });
  return strip;
}
