// Simulated software, drawn at video size (about twice real scale) so it can be read on a phone.
// Everything is laid out once and then revealed by time, so any frame can be rendered alone and
// text can be marked, zoomed and pointed at like any other element.
//
//   const c = chat(s, { x: 240, y: 90, w: 1440, h: 900 });                  // looks like nobody's product; write "Claude" only over Claude's own words
//   c.type('What am I paying in fees?', 'ask it', { dur: 1.4 });            // typed into the box, then sent
//   c.tool({ app: 'Interactive Brokers', name: 'get_account_positions', result: '14 positions' }, 'it looks');
//   const a = c.say('<p>You pay <b id="fee">$412</b> a year.</p>', 'you pay', { until: 'a year' });
//   focus(s, '#fee', 'a year', { zoom: 2 }); mark(s, '#fee', 'a year', { kind: 'circle' });
//
// Re-created screens must be labelled as such on the frame: screens.label(s, 'teaching', '...') from kit/screen.js. sim(s) is the older, plain note.
import { place, px, col, clamp, noise, box, svg } from './core.js';
import { icon } from './icons.js';

const div = (cls, html = '', parent) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const upTo = (times, t) => { let a = 0, b = times.length; while (a < b) { const m = (a + b) >> 1; if (times[m] <= t) a = m + 1; else b = m; } return a; };

/** Times at which each character of a string is typed: quick inside words, slower at spaces and after punctuation. */
export function keystrokes(text, t0, dur, seed = 1) {
  const w = [...text].map((c, i) => (0.55 + noise(i, seed) * 0.9) * (c === ' ' ? 1.25 : 1) * (/[.,;:?!]/.test(text[i - 1] || '') ? 2.4 : 1) * (noise(i, seed + 5) > 0.93 ? 2.2 : 1)), sum = w.reduce((a, b) => a + b, 0) || 1;
  let acc = 0; return w.map(v => { const at = t0 + (acc / sum) * dur; acc += v; return at; });
}
export const typeDur = (text, cps = 17) => Math.max(0.35, text.length / cps);

/** Type text into an element. Returns the time it is finished. */
export function typeInto(s, el, text, at, { dur, cps = 17, caret = true, sfx = 'key', seed = 3, keepCaret = 0.6, before = '' } = {}) {
  const t0 = s.at(at), D = dur ?? typeDur(text, cps), ks = keystrokes(text, t0, D, seed), end = t0 + D; el = s.$(el);
  const span = document.createElement('span'), car = document.createElement('i'); car.className = 'caret'; el.append(span); if (caret) el.append(car); let last = -1;
  s.onFrame(t => { const n = upTo(ks, t); if (n !== last) { span.textContent = n ? text.slice(0, n) : before; last = n; } car.style.opacity = t >= t0 - 0.35 && t <= end + keepCaret && (t < end ? 1 : Math.floor((t - end) / 0.5) % 2 === 0) ? 1 : 0; });
  if (sfx) { let prev = -1; ks.forEach((k, i) => { if (k - prev > 0.06) { s.sfx(text[i] === ' ' ? 'key-space' : sfx, k, { gain: -6 + noise(i, 2) * 3, rate: 0.95 + noise(i, 4) * 0.1 }); prev = k; } }); }
  return end;
}

/** Small fixed label for re-created screens. */
export function sim(s, label = 'Re-created interface, made-up data', { side = 'right' } = {}) { const e = div('sim', label, s.hud); if (side === 'left') { e.style.right = 'auto'; e.style.left = '56px'; } return e; }

// ------------------------------------------------------------------ frames
/** A window. kind: 'app' (title bar), 'browser' (tab and address), 'bare'. Returns { el, body, bar }. */
export function win(s, { x = 200, y = 90, w = 1520, h = 900, title = '', kind = 'app', url = '', cls = '', parent, at, from = 'down', z = 5 } = {}) {
  const el = div('win ' + kind + ' ' + cls, '', parent || s.world); place(el, { x, y, w, h, z });
  const bar = kind === 'bare' ? null : div('win-bar', `<span class="dots"><i></i><i></i><i></i></span>` + (kind === 'browser' ? `<span class="url">${icon0('lock')}${url}</span>` : `<span class="win-title">${title}</span>`), el), body = div('win-body', '', el);
  if (at !== undefined) { const t = s.at(at), v = { down: { y: 90 }, up: { y: -90 }, left: { x: -160 }, right: { x: 160 }, none: {} }[from]; s.tl.from(el, { ...v, scale: 0.965, opacity: 0, duration: 0.75, ease: 'out' }, t); s.sfx('whoosh-soft', t + 0.12, { gain: -4 }); }
  return { el, body, bar };
}
const icon0 = n => n === 'lock' ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' : '';

/** A phone. Returns { el, body }: put things in body (its width is w - 36). */
export function phone(s, { x = 1200, y = 60, w = 460, h = 960, at, cls = '', parent, z = 6, time = '9:41' } = {}) {
  const el = div('phone ' + cls, `<div class="phone-top"><b>${time}</b><i></i><span></span></div>`, parent || s.world); place(el, { x, y, w, h, z }); const body = div('phone-body', '', el);
  if (at !== undefined) { s.tl.from(el, { y: 140, rotation: 3, opacity: 0, duration: 0.8 }, s.at(at)); s.sfx('whoosh-soft', s.at(at) + 0.15, { gain: -4 }); } return { el, body };
}

/** A notification that slides in and, if hold is given, leaves. */
export function toast(s, { title, body = '', app = '', ic = '', x = 1330, y = 70, w = 530, tone = '' }, at, { hold, sfx = 'notify', parent } = {}) {
  const el = div('toast ' + tone, `${ic ? `<div class="toast-i">${ic}</div>` : ''}<div><small>${app}</small><b>${title}</b><p>${body}</p></div>`, parent || s.hud); place(el, { x, y, w, z: 60 }); const t = s.at(at); s.tl.from(el, { x: 120, opacity: 0, duration: 0.55, ease: 'snap' }, t); if (sfx) s.sfx(sfx, t + 0.08); if (hold) s.tl.to(el, { x: 80, opacity: 0, duration: 0.3, ease: 'in' }, t + s.at(hold)); return el;
}

// ------------------------------------------------------------------ pointer and camera
const ARROW = '<svg viewBox="0 0 28 34" width="56" height="68"><path d="M3 2v24.6l6.2-5.8 4.1 9.6 4.9-2.1-4.1-9.4h8.6z" fill="#16171a" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const HAND = '<svg viewBox="0 0 32 36" width="62" height="70"><path d="M11.5 17V6.2a2.4 2.4 0 0 1 4.8 0V15l.2-1.6a2.2 2.2 0 0 1 4.3.4v1.5a2.1 2.1 0 0 1 4 .9v1.1a2 2 0 0 1 3.6 1.2V25c0 5.4-3.4 8.6-8.6 8.6-4.4 0-6.7-1.7-8.8-5.1l-5-8.1a2.3 2.3 0 0 1 3.8-2.6z" fill="#fff" stroke="#16171a" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const BEAM = '<svg viewBox="0 0 20 34" width="40" height="68"><path d="M5 3q5 0 5 4v20q0 4-5 4M15 3q-5 0-5 4v20q0 4 5 4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M5 3q5 0 5 4v20q0 4-5 4M15 3q-5 0-5 4v20q0 4 5 4" fill="none" stroke="#16171a" stroke-width="2.4" stroke-linecap="round"/></svg>';

/** A mouse pointer. to() moves along a slightly bent path with a hand-like speed curve; click() presses with a ripple. */
export function cursor(s, { x = 1500, y = 900, size = 1, at = 0, idle = 2 } = {}) {
  const el = div('cursor', '', s.world); el.style.zIndex = 80; const skins = { arrow: ARROW, hand: HAND, beam: BEAM }, off = { arrow: [-6, -4], hand: [-26, -8], beam: [-20, -34] }, moves = [], clicks = [], skin = [[-1, 'arrow']]; let P = [x, y], show = s.at(at), gone = Infinity, now = '';
  const e = p => { const q = p * p * p * (10 - 15 * p + 6 * p * p); return 0.82 * q + 0.18 * (1 - (1 - p) ** 3); };
  s.onFrame(t => {
    let a = [x, y]; for (const m of moves) { if (t < m.t) break; const p = clamp((t - m.t) / m.d), q = e(p), nx = -(m.b[1] - m.a[1]), ny = m.b[0] - m.a[0], k = Math.sin(Math.PI * q) * m.bow; a = [m.a[0] + (m.b[0] - m.a[0]) * q + nx * k, m.a[1] + (m.b[1] - m.a[1]) * q + ny * k]; }
    const sk = skin.filter(([v]) => v <= t).at(-1)[1]; if (sk !== now) { el.innerHTML = skins[sk]; now = sk; } let press = 0; for (const c of clicks) { const d = t - c; if (d > -0.13 && d < 0.13) press = 1 - Math.abs(d) / 0.13; }
    // still for `idle` seconds: fade out, and come back a quarter second before the next move
    let last = show, next = Infinity; for (const m of moves) { if (m.t + m.d <= t) last = Math.max(last, m.t + m.d); else { next = Math.min(next, m.t); if (m.t <= t) last = t; } } for (const c of clicks) { if (c <= t) last = Math.max(last, c); else next = Math.min(next, c); }
    const rest = idle ? Math.max(1 - clamp((t - last - idle) / 0.4), clamp((t - next + 0.25) / 0.25)) : 1; el.style.opacity = t >= show && t < gone ? rest : 0; const z = 1 / (s.cam.zoom ** 0.55); el.style.transform = `translate(${a[0] + off[sk][0] * size * z}px,${a[1] + off[sk][1] * size * z}px) scale(${size * z * (1 - 0.2 * press)})`;
  });
  const c = { el, moves,
    to: (target, t, { dur, dx = 0, dy = 0, skin: sk, fx = 0.5, fy = 0.5 } = {}) => { const b = Array.isArray(target) ? { x: target[0], y: target[1], w: 0, h: 0 } : box(s, target), Q = [b.x + b.w * fx + dx, b.y + b.h * fy + dy], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), d = dur ?? 0.18 + 0.016 * Math.sqrt(L), end = s.at(t); moves.push({ t: end - d, d, a: P, b: Q, bow: L < 80 ? 0 : (noise(moves.length, 7) - 0.5) * 0.16 }); P = Q; if (sk) { if (!['arrow', sk].includes(skin.at(-1)[1])) skin.push([end - d * 0.85, 'arrow']); skin.push([end - 0.05, sk]); } else if (skin.at(-1)[1] !== 'arrow') skin.push([end - d + 0.05, 'arrow']); return c; },   // `t` is when it arrives
    click: (t, { sfx = 'click', ring = true } = {}) => { const k = s.at(t), at2 = [...P]; clicks.push(k); if (sfx) s.sfx(sfx, k); if (ring) { const r = div('ring', '', s.world); r.style.cssText = `left:${at2[0]}px;top:${at2[1]}px;z-index:79`; const v = { p: 0 }; s.tl.to(v, { p: 1, duration: 0.5, ease: 'out' }, k); s.onFrame(() => { r.style.opacity = v.p > 0 && v.p < 1 ? 0.75 * (1 - v.p) : 0; r.style.transform = `scale(${0.2 + 0.8 * v.p})`; }); } return c; },
    press: (target, t, o = {}) => c.to(target, s.at(t) - 0.2, { skin: 'hand', ...o }).click(t, o), hide: t => { gone = s.at(t); return c; } };
  return c;
}

/** Move the camera to an element. Give zoom, or fill = the share of the frame the element should take. The view stays inside the world unless free. */
export function focus(s, target, at, { zoom, fill = 0.72, dur = 1.0, dx = 0, dy = 0, free = false, ease = 'inout', max = 3.2, sfx } = {}) {
  const b = box(s, target), z = zoom ?? clamp(Math.min(s.W * fill / b.w, s.H * fill / b.h), 1, max), hw = s.W / 2 / z, hh = s.H / 2 / z; let x = b.cx + dx, y = b.cy + dy; if (!free) { x = clamp(x, Math.min(hw, s.W / 2), Math.max(s.W - hw, s.W / 2)); y = clamp(y, Math.min(hh, s.H / 2), Math.max(s.H - hh, s.H / 2)); } s.camTo({ x, y, zoom: z }, at, dur, ease); if (sfx) s.sfx(sfx, s.at(at) + dur * 0.45); return { x, y, zoom: z };
}
export const wide = (s, at, { dur = 1.0, ease = 'inout' } = {}) => s.camTo({ x: s.W / 2, y: s.H / 2, zoom: 1, rot: 0 }, at, dur, ease);

/** Dim everything except one element. Returns the layer. */
export function spotlight(s, target, at, { until, pad = 18, radius = 18, opacity = 0.62, color = '#101114' } = {}) {
  const b = box(s, target), e = div('spot', '', s.world); e.style.cssText = `position:absolute;left:${b.x - pad}px;top:${b.y - pad}px;width:${b.w + pad * 2}px;height:${b.h + pad * 2}px;border-radius:${radius}px;box-shadow:0 0 0 4000px ${color};opacity:0;z-index:30;pointer-events:none`; s.tl.to(e, { opacity, duration: 0.45, ease: 'none' }, s.at(at)); if (until !== undefined) s.tl.to(e, { opacity: 0, duration: 0.35, ease: 'none' }, s.at(until)); return e;
}

// ------------------------------------------------------------------ chat assistant
/** An AI assistant window. Items appear in order; the thread scrolls by itself. */
export function chat(s, { x = 240, y = 80, w = 1440, h = 920, app = 'Assistant', title = '', kind = 'app', at, col: cw, place: ph = 'Ask anything', cls = '', greeting, model = '', from } = {}) {
  const W = win(s, { x, y, w, h, title: title || app, kind, at, cls: 'chat ' + cls, from }), view = div('chat-view', '', W.body), th = div('chat-thread', '', view), comp = div('composer', `<div class="ph">${ph}</div><div class="cbox"></div><div class="crow"><span class="plus">+</span><span class="model">${model}</span><span class="send">${'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>'}</span></div>`, W.body);
  const inner = cw || Math.min(1120, w - 150); th.style.width = comp.style.width = inner + 'px'; const phE = comp.querySelector('.ph'), cb = comp.querySelector('.cbox'), send = comp.querySelector('.send'), keys = [], drafts = []; let hero;
  if (greeting) { hero = div('chat-hero', greeting, W.body); }
  const show = (el, t, y0 = 22) => s.tl.from(el, { opacity: 0, y: y0, duration: 0.4 }, t), push = (t, el, part) => keys.push([t, el, part]);
  // scroll position: bottom of the newest visible thing, smoothed over 0.6 s without memory
  let table; const build = () => { const vh = view.clientHeight - 24, top = th.getBoundingClientRect().top, k = s.root.getBoundingClientRect().width / s.W || 1; void k; table = [[-1, 0]]; let m = 0; for (const [t, el, part] of [...keys].sort((a, b) => a[0] - b[0])) { let b = 0; for (let n = part || el; n && n !== th; n = n.offsetParent) b += n.offsetTop; b += (part || el).offsetHeight + (part ? 26 : 26); m = Math.max(m, b - vh); table.push([t, Math.max(0, m)]); } void top; };
  const target = t => { let v = 0; for (const [a, b] of table) { if (a > t) break; v = b; } return v; };
  s.onFrame(t => { if (!table) build(); let q = 0, n = 0; for (let i = 0; i <= 14; i++) { const wgt = Math.sin(((i + 0.5) / 15) * Math.PI); q += target(t - i * 0.042) * wgt; n += wgt; } th.style.transform = `translateY(${-(q / n)}px)`;
    const d = drafts.find(z => t >= z.t0 && t < z.sent); phE.style.opacity = d ? 0 : 1; for (const z of drafts) z.el.style.display = z === d ? '' : 'none'; send.classList.toggle('on', !!d); });
  const c = { ...W, view, thread: th, composer: comp, send,
    /** Type into the box, then send. Returns the time it was sent. */
    type: (text, t, { dur, cps = 19, pause = 0.28, sfx } = {}) => { const el = div('draft', '', cb), t0 = s.at(t), end = typeInto(s, el, text, t0, { dur, cps, sfx }), sent = end + pause; drafts.push({ t0, sent, el }); const u = c.user(text, sent); s.sfx('send', sent); if (hero) s.tl.to(hero, { opacity: 0, y: -30, duration: 0.3, ease: 'in' }, sent - 0.05); u.sent = sent; return u; },
    user: (html, t) => { const el = div('msg user', html, th), t0 = s.at(t); show(el, t0, 40); push(t0, el); return el; },
    /** A thinking line that settles into "Thought for 4s". */
    think: (t, dur = 1, { label = 'Thinking', done = '' } = {}) => { const el = div('msg think', `<span class="orb"></span><span class="th-l">${label}</span>`, th), t0 = s.at(t), l = el.querySelector('.th-l'), o = el.querySelector('.orb'); show(el, t0, 10); push(t0, el); s.onFrame(q => { const on = q < t0 + dur; o.style.transform = `rotate(${((q - t0) * 160) % 360}deg) scale(${on ? 1 + 0.12 * Math.sin(q * 7) : 0.8})`; o.style.opacity = on ? 1 : 0.5; const tx = on || !done ? label : done; if (l.textContent !== tx) l.textContent = tx; }); return el; },
    /** A tool call: spinner while it runs, then the result line. */
    tool: ({ app: a = '', name = '', args = '', result = '', ic = '' }, t, { dur = 0.9, sfx = 'tick' } = {}) => { const el = div('msg tool', `<div class="tool-h"><span class="tool-i">${ic || '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3"/></svg>'}</span><span class="tool-a">${a}</span><span class="tool-n">${name}</span><span class="tool-s"><i class="spin"></i><svg class="ok" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19.5 7"/></svg></span></div>${args ? `<div class="tool-args">${args}</div>` : ''}${result ? `<div class="tool-r">${result}</div>` : ''}`, th), t0 = s.at(t), sp = el.querySelector('.spin'), ok = el.querySelector('.ok'), r = el.querySelector('.tool-r'); show(el, t0, 16); push(t0, el, el.querySelector('.tool-h')); push(t0 + dur, el); s.onFrame(q => { const on = q < t0 + dur; sp.style.opacity = on ? 1 : 0; sp.style.transform = `rotate(${(q - t0) * 540}deg)`; ok.style.opacity = on ? 0 : 1; }); s.tl.from(ok, { scale: 0.3, transformOrigin: 'center', duration: 0.35, ease: 'snap' }, t0 + dur); if (r) s.tl.from(r, { opacity: 0, y: 10, duration: 0.35 }, t0 + dur + 0.05); if (sfx) s.sfx(sfx, t0 + dur); el.done = t0 + dur; return el; },
    /** A permission card. press = when Allow is pressed (add a cursor for the hand). */
    ask: ({ who = app, app: a = '', name = '', text = '', buttons = ['Allow once', 'Always allow', 'Deny'] }, t, { press, pick = 0 } = {}) => { const el = div('msg ask', `<div class="ask-t"><b>${who}</b> wants to use <b>${name}</b>${a ? ' from ' + a : ''}</div>${text ? `<div class="ask-x">${text}</div>` : ''}<div class="ask-b">${buttons.map((b, i) => `<span class="btn${i === pick ? ' pri' : ''}">${b}</span>`).join('')}</div>`, th), t0 = s.at(t); show(el, t0, 24); push(t0, el); s.sfx('pop', t0 + 0.05, { gain: -4 }); el.btn = el.querySelectorAll('.btn')[pick]; if (press !== undefined) s.tl.to(el.btn, { scale: 0.94, duration: 0.07, ease: 'none' }, s.at(press)).to(el.btn, { scale: 1, duration: 0.2 }, s.at(press) + 0.08); return el; },
    /** The reply streams in word by word. until: phrase at which it is complete; otherwise dur or a reading speed. Tables and lists stream too. */
    say: (html, t, { until, dur, wps = 9 } = {}) => {
      const el = div('msg reply', html, th), t0 = s.at(t), words = []; const walk = n => { if (n.nodeType === 3) { if (!n.textContent.trim()) return; const f = document.createDocumentFragment(); for (const p of n.textContent.split(/(\s+)/)) { if (!p) continue; if (/^\s+$/.test(p)) f.append(p); else { const q = document.createElement('span'); q.className = 'w'; q.textContent = p; f.append(q); words.push(q); } } n.replaceWith(f); } else if (n.nodeType === 1 && !n.matches('svg')) [...n.childNodes].forEach(walk); }; walk(el);
      const end = until !== undefined ? s.at(until, { edge: 'end' }) : t0 + (dur ?? words.length / wps), ts = words.map((_, i) => t0 + ((end - t0) * i) / Math.max(1, words.length)); let last = -1; for (const r of el.querySelectorAll('tr,li,hr')) r.dataset.g = words.findIndex(q => r.contains(q)); const boxes = [...el.querySelectorAll('tr,li,hr')];
      s.onFrame(q => { const n = upTo(ts, q); if (n === last) return; words.forEach((z, i) => { z.style.opacity = i < n - 3 ? 1 : i < n ? [0.4, 0.7, 0.9][n - 1 - i] ?? 1 : 0; }); boxes.forEach(b => { b.style.opacity = +b.dataset.g < n ? 1 : 0; }); last = n; }); el.style.opacity = 1; words.forEach((z, i) => { if (i % 4 === 0 || i === words.length - 1) push(ts[i], el, z); }); el.words = words; el.end = end; el.timeOf = i => ts[i]; return el; },
    /** Put any element in the thread, for example a small chart. */
    card: (html, t, { pop = true, cls: k = '' } = {}) => { const el = div('msg card ' + k, html, th), t0 = s.at(t); if (pop) show(el, t0, 30); push(t0, el); return el; } };
  return c;
}

// ------------------------------------------------------------------ terminal, code, sheet, table
/** A terminal. cmd() types, out() prints. Colour spans: <g> green, <r> red, <y> amber, <b> bold, <m> muted. */
export function terminal(s, { x = 260, y = 140, w = 1400, h = 800, title = 'Terminal', prompt = '$', at, cls = '', size = 34 } = {}) {
  const W = win(s, { x, y, w, h, title, at, cls: 'term ' + cls }), th = div('term-in', '', W.body); th.style.fontSize = size + 'px'; const keys = []; let table;
  s.onFrame(t => { if (!table) { const vh = W.body.clientHeight - 60; let m = 0; table = keys.sort((a, b) => a[0] - b[0]).map(([a, e]) => [a, (m = Math.max(m, e.offsetTop + e.offsetHeight - vh))]); } let q = 0, n = 0; for (let i = 0; i <= 8; i++) { let v = 0; for (const [a, b] of table) { if (a > t - i * 0.03) break; v = Math.max(0, b); } q += v; n++; } th.style.transform = `translateY(${-q / n}px)`; });
  const c = { ...W, cmd: (text, t, { dur, cps = 20, p = prompt } = {}) => { const el = div('tl', `<span class="pr">${p}</span> `, th), t0 = s.at(t); s.tl.from(el, { opacity: 0, duration: 0.01 }, Math.max(0, t0 - 0.4)); keys.push([t0 - 0.4, el]); const e = typeInto(s, el, text, t0, { dur, cps }); s.sfx('key-enter', e + 0.12); el.end = e + 0.15; return el; },
    out: (html, t, { every = 0.09, sfx } = {}) => { let i = 0; const t0 = s.at(t), els = String(html).split('\n').map(l => { const el = div('tl', l || '&nbsp;', th), k = t0 + every * i++; s.tl.from(el, { opacity: 0, duration: 0.01 }, k); keys.push([k, el]); if (sfx) s.sfx(sfx, k, { gain: -8 }); return el; }); els.end = t0 + every * i; return els; } };
  return c;
}

const KW = /\b(import|from|export|default|const|let|var|function|return|async|await|if|else|for|of|in|while|class|new|def|with|as|try|except|raise|None|True|False|true|false|null|print|lambda|yield|SELECT|FROM|WHERE|GROUP|BY|ORDER)\b/g;
const paint = l => l.replace(/&/g, '&amp;').replace(/</g, '&lt;').split(/(#.*$|\/\/.*$|"[^"]*"|'[^']*'|`[^`]*`)/).map(p => /^(#|\/\/)/.test(p) ? `<i class="cm">${p}</i>` : /^["'`]/.test(p) ? `<i class="st">${p}</i>` : p.replace(KW, '<i class="kw">$1</i>').replace(/\b(\d[\d_.]*)\b/g, '<i class="nm">$1</i>')).join('');
/** Code that appears line by line, with lines that can be lit. lines(a, b, t) lights a to b and dims the rest. */
export function code(s, src, { x = 260, y = 140, w = 1400, h, title = '', at, size = 34, frame = true, mode = 'lines', dur, numbers = true } = {}) {
  const rows = src.replace(/^\n|\n\s*$/g, '').split('\n'), H = h ?? rows.length * size * 1.55 + (frame ? 130 : 40), W = win(s, { x, y, w, h: H, title, kind: frame ? 'app' : 'bare', cls: 'code' }), pre = div('code-in', '', W.body); pre.style.fontSize = size + 'px'; const els = rows.map((r, i) => div('cl', `${numbers ? `<b>${i + 1}</b>` : ''}<span>${paint(r) || '&nbsp;'}</span>`, pre)), t0 = s.at(at ?? 0.2);
  s.tl.from(W.el, { y: 60, opacity: 0, duration: 0.6 }, t0); if (mode === 'lines') s.tl.from(els, { opacity: 0, x: -14, duration: 0.3, stagger: (dur ?? rows.length * 0.07) / rows.length }, t0 + 0.25);
  return { ...W, lines: els, light: (a, b, t) => { els.forEach((e, i) => { const on = i + 1 >= a && i + 1 <= b; s.tl.to(e, { opacity: on ? 1 : 0.28, backgroundColor: on ? 'rgba(255,214,64,.28)' : 'rgba(255,214,64,0)', duration: 0.3, ease: 'none' }, s.at(t)); }); }, all: t => s.tl.to(els, { opacity: 1, backgroundColor: 'rgba(255,214,64,0)', duration: 0.3, ease: 'none' }, s.at(t)) };
}

/** A data table with rows that arrive, cells that change, and rows that can be lit. cols: [{ k, label, w, align }], rows: [{ id, k: v }] */
export function table(s, { cols, rows, x = 160, y = 220, w = 1600, at = 0.3, rowH = 92, head = true, size = 38, cls = '', parent, stagger = 0.07, sfx = 'tick' } = {}) {
  const el = div('dtable ' + cls, '', parent || s.world); place(el, { x, y, w }); el.style.fontSize = size + 'px'; const tw = cols.reduce((a, c) => a + (c.w || 1), 0), grid = cols.map(c => ((c.w || 1) / tw) * 100 + '%').join(' '), cell = (v, c, tag = 'span') => `<${tag} data-k="${c.k}" style="text-align:${c.align || (/^[-+$€£]?[\d.,]+%?$/.test(String(v).trim()) ? 'right' : 'left')}">${v ?? ''}</${tag}>`; const hd = head && div('dr dh', cols.map(c => cell(c.label ?? '', { ...c, align: c.align || 'left' })).join(''), el), R = {};
  if (hd) hd.style.gridTemplateColumns = grid; const list = rows.map((r, i) => { const d = div('dr ' + (r.cls || ''), cols.map(c => cell(r[c.k], c)).join(''), el); d.style.gridTemplateColumns = grid; d.style.height = rowH + 'px'; R[r.id ?? i] = d; return d; }), t0 = s.at(at); if (hd) s.tl.from(hd, { opacity: 0, duration: 0.4, ease: 'none' }, t0); s.tl.from(list, { opacity: 0, y: 26, duration: 0.45, stagger }, t0 + 0.12); if (sfx) list.forEach((_, i) => i < 10 && s.sfx(sfx, t0 + 0.12 + i * stagger, { gain: -8 }));
  return { el, rows: R, list, cell: (id, k) => R[id].querySelector(`[data-k="${k}"]`), light: (ids, t, { dim = 0.25, tone } = {}) => { const keep = [].concat(ids).map(String); for (const [k, d] of Object.entries(R)) { const on = keep.includes(k); s.tl.to(d, { opacity: on ? 1 : dim, backgroundColor: on ? col(tone || 'row-hot') : 'rgba(0,0,0,0)', duration: 0.35, ease: 'none' }, s.at(t)); } }, all: t => s.tl.to(list, { opacity: 1, backgroundColor: 'rgba(0,0,0,0)', duration: 0.35, ease: 'none' }, s.at(t)) };
}

/** A spreadsheet. data: { B2: 'text', ... }. type() enters a formula or a value, select() moves the selection box, fill() runs values down a column. */
export function sheet(s, { x = 160, y = 110, w = 1600, h = 860, cols = 7, rows = 12, colW, rowH = 62, data = {}, title = 'Workbook', at, size = 30, first = 'A', cls = '' } = {}) {
  const W = win(s, { x, y, w, h, title, at, cls: 'sheet ' + cls }), fx = div('fx', '<b></b><span></span>', W.body), g = div('grid', '', W.body), widths = colW || Array(cols).fill((w - 90) / cols), A = first.charCodeAt(0), L = i => String.fromCharCode(A + i), cells = {}; g.style.gridTemplateColumns = `90px ${widths.map(px).join(' ')}`; g.style.gridAutoRows = rowH + 'px'; g.style.fontSize = size + 'px'; div('gh', '', g); for (let c = 0; c < cols; c++) div('gh', L(c), g); for (let r = 1; r <= rows; r++) { div('gh', r, g); for (let c = 0; c < cols; c++) { const k = L(c) + r, e = div('gc', data[k] ?? '', g); if (/^[-+$€£]?[\d.,]+%?$/.test(String(data[k] ?? '').trim())) e.classList.add('num'); cells[k] = e; } }
  const selE = div('sel', '', g), sel = { x: 0, y: 0, w: 0, h: 0, o: 0 }; s.onFrame(() => { selE.style.cssText = `position:absolute;left:${sel.x}px;top:${sel.y}px;width:${sel.w}px;height:${sel.h}px;opacity:${sel.o}`; }); const at0 = r => { const [a, b = a] = r.split(':'), p = cells[a], q = cells[b]; return { x: p.offsetLeft - 1, y: p.offsetTop - 1, w: q.offsetLeft + q.offsetWidth - p.offsetLeft + 1, h: q.offsetTop + q.offsetHeight - p.offsetTop + 1 }; }; const names = []; s.onFrame(t => { const n = names.filter(z => z[0] <= t).at(-1); fx.children[0].textContent = n ? n[1] : ''; const v = n && (typeof n[2] === 'function' ? n[2](t) : n[2]); fx.children[1].textContent = v ?? ''; });
  const c = { ...W, cells, select: (r, t, { dur = 0.35, text } = {}) => { const t0 = s.at(t); names.push([t0, r.split(':')[0], text ?? (cells[r.split(':')[0]].textContent || '')]); names.sort((a, b) => a[0] - b[0]); s.tl.to(sel, { ...at0(r), o: 1, duration: dur, ease: 'std' }, t0); return c; },
    type: (k, text, t, { dur, show, cps = 16 } = {}) => { const e = cells[k], t0 = s.at(t), D = dur ?? typeDur(text, cps), ks = keystrokes(text, t0, D), end = t0 + D; c.select(k, t0 - 0.35, { text: q => text.slice(0, upTo(ks, q)) }); const v = show ?? text; let last; s.onFrame(q => { const x2 = q < t0 ? '' : q < end + 0.12 ? text.slice(0, upTo(ks, q)) : v; if (x2 !== last) { e.textContent = x2; last = x2; e.classList.toggle('num', q >= end + 0.12 && /^[-+$€£]?[\d.,]+%?$/.test(String(v).trim())); } }); ks.forEach((q, i) => i % 2 || s.sfx('key', q, { gain: -7 })); s.sfx('key-enter', end + 0.1, { gain: -4 }); return end + 0.12; },
    fill: (map, t, { every = 0.08, sfx = 'data' } = {}) => { let i = 0; for (const [k, v] of Object.entries(map)) { const e = cells[k], q = s.at(t) + every * i++; e.textContent = v; if (/^[-+$€£]?[\d.,]+%?$/.test(String(v).trim())) e.classList.add('num'); const vEl = document.createElement('span'); vEl.textContent = v; e.replaceChildren(vEl); s.tl.from(vEl, { opacity: 0, duration: 0.12, ease: 'none' }, q); if (sfx && i < 18) s.sfx(sfx, q, { gain: -4 }); } return c; },
    tone: (list, cl, t) => { const L2 = [].concat(list).flatMap(r => { if (!r.includes(':')) return [r]; const [a, b] = r.split(':'), o = []; for (let i = a.charCodeAt(0); i <= b.charCodeAt(0); i++) for (let j = +a.slice(1); j <= +b.slice(1); j++) o.push(String.fromCharCode(i) + j); return o; }); const v = { on: 0 }; s.tl.to(v, { on: 1, duration: 0.01 }, s.at(t)); let was; s.onFrame(() => { const on = v.on > 0.5; if (on === was) return; was = on; L2.forEach(k => cells[k].classList.toggle(cl, on)); }); return c; }, cell: k => cells[k] };
  return c;
}

// ------------------------------------------------------------------ mail, calendar
/** An inbox. mails: [{ from, subject, text, time, unread }]. label(i, 'Reply today', t, 'good'), archive([..], t), open(i, t). */
export function inbox(s, { mails, x = 200, y = 90, w = 1520, h = 900, title = 'Inbox', at, rowH = 118, cls = '' } = {}) {
  const W = win(s, { x, y, w, h, title, at, cls: 'mail ' + cls }), rows = mails.map((m, i) => { const e = div('mr' + (m.unread === false ? '' : ' un'), `<span class="av" style="background:${['#cfd8e6', '#e6d5c8', '#cfe3d6', '#e3d2e2', '#e8e0c2'][i % 5]}">${(m.from || '?')[0]}</span><span class="mf">${m.from}</span><span class="ms"><b>${m.subject}</b><i>${m.text || ''}</i></span><span class="mt">${m.time || ''}</span>`, W.body); e.style.height = rowH + 'px'; e.style.top = i * rowH + 'px'; return e; });
  const st = rows.map((_, i) => ({ y: 0, o: 1, i })); const c = { ...W, rows, arrive: (i, t) => { const t0 = s.at(t); s.tl.from(rows[i], { opacity: 0, y: -rowH * 0.6, duration: 0.45 }, t0); s.sfx('receive', t0, { gain: -6 }); return c; }, label: (i, text, t, tone = '') => { for (const [j, k] of [].concat(i).entries()) { const e = div('chip ' + tone, text, rows[k]); s.tl.from(e, { scale: 0.6, opacity: 0, duration: 0.35, ease: 'snap' }, s.at(t) + j * 0.12); s.sfx('pop', s.at(t) + j * 0.12, { gain: -7 }); } return c; },
    archive: (list, t, { dur = 0.45, every = 0.09 } = {}) => { const L = [].concat(list), t0 = s.at(t); L.forEach((k, j) => { s.tl.to(rows[k], { xPercent: 104, opacity: 0, duration: dur, ease: 'in' }, t0 + j * every); s.sfx('swipe', t0 + j * every + 0.2, { gain: -8 }); }); const left = st.filter(z => !L.includes(z.i) && z.o); L.forEach(k => { st[k].o = 0; }); left.forEach((z, n) => s.tl.to(rows[z.i], { top: n * rowH, duration: 0.6, ease: 'inout' }, t0 + L.length * every + 0.25)); return c; }, light: (list, t, dim = 0.3) => { const k = [].concat(list); rows.forEach((r, i) => s.tl.to(r, { opacity: k.includes(i) ? 1 : dim, duration: 0.35, ease: 'none' }, s.at(t))); return c; } };
  return c;
}

/** A week view. events: [{ id, d: 0..4, from: 9, to: 10.5, title, tone }]. add(id, t), move(id, {d, from}, t), drop(id, t). */
export function calendar(s, { events = [], x = 180, y = 90, w = 1560, h = 900, title = 'Week', days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], start = 9, end = 18, at, cls = '' } = {}) {
  const W = win(s, { x, y, w, h, title, at, cls: 'cal ' + cls }), H = h - 64 - 70, cw = (w - 110) / days.length, hh = H / (end - start), g = W.body; days.forEach((d, i) => { const e = div('cd', d, g); place(e, { x: 110 + i * cw, y: 0, w: cw, h: 70 }); }); for (let k = start; k < end; k++) { const l = div('ch', `<span>${k}:00</span>`, g); place(l, { x: 0, y: 70 + (k - start) * hh, w, h: hh }); }
  const E = {}; for (const v of events) { const e = div('ce ' + (v.tone || ''), `<b>${v.title}</b>`, g); place(e, { x: 110 + v.d * cw + 6, y: 70 + (v.from - start) * hh + 3, w: cw - 12, h: (v.to - v.from) * hh - 6 }); E[v.id] = { e, ...v }; }
  const c = { ...W, events: E, add: (id, t) => { [].concat(id).forEach((k, i) => { s.tl.from(E[k].e, { scale: 0.86, opacity: 0, duration: 0.4, ease: 'snap' }, s.at(t) + i * 0.09); s.sfx('pop', s.at(t) + i * 0.09, { gain: -7 }); }); return c; }, move: (id, to, t, d = 0.8) => { const v = E[id], n = { ...v, ...to }; s.tl.to(v.e, { left: 110 + n.d * cw + 6, top: 70 + (n.from - start) * hh + 3, duration: d, ease: 'inout' }, s.at(t)); Object.assign(v, to); return c; }, drop: (id, t) => { [].concat(id).forEach((k, i) => s.tl.to(E[k].e, { opacity: 0, scale: 0.9, duration: 0.3, ease: 'in' }, s.at(t) + i * 0.08)); return c; } }; return c;
}
