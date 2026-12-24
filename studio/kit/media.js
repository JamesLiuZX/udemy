// Pictures: photographs with a slow move, cut-outs, sprites and turntables rendered in Blender.
import { place, px, box, phrase } from './core.js';
import { mark } from './marks.js';

/** A photograph or document in a frame, with a slow push. from/to: {z, x, y} in percent of the picture. */
export function picture(s, src, { x = 0, y = 0, w = 1920, h = 1080, fit = 'cover', from = { z: 1.04, x: 0, y: 0 }, to = { z: 1.14, x: 0, y: 0 }, cls = '', parent, pos = '50% 50%', radius = 0, dur, at = 0, z } = {}) {
  const el = document.createElement('div'); el.className = 'pic ' + cls; place(el, { x, y, w, h, z }); el.style.overflow = 'hidden'; el.style.borderRadius = px(radius); const im = s.img(src); im.style.cssText = `width:100%;height:100%;object-fit:${fit};object-position:${pos};display:block`; el.appendChild(im); (parent || s.world).appendChild(el);
  s.tl.fromTo(im, { scale: from.z, xPercent: from.x, yPercent: from.y }, { scale: to.z, xPercent: to.x, yPercent: to.y, duration: dur ?? s.dur + 1, ease: 'none' }, s.at(at)); el.im = im; return el;
}

/** A transparent object: sprite(s, 'coin', { x, y, w }) uses assets/sprites/coin.png. float adds a slow idle movement. */
export function sprite(s, name, { x = 0, y = 0, w = 400, h, rot = 0, parent, float = 0, seed = 0, z, cls = '' } = {}) {
  const el = document.createElement('div'); el.className = 'sprite ' + cls; place(el, { x, y, w, h, z }); const im = s.img(/[/.]/.test(name) ? name : `/studio/assets/sprites/${name}.png`); im.style.cssText = `width:100%;display:block;transform:rotate(${rot}deg)`; el.appendChild(im); (parent || s.world).appendChild(el); el.im = im;
  if (float) s.onFrame(t => { im.style.transform = `translateY(${(Math.sin(t * 1.15 + seed) * float).toFixed(2)}px) rotate(${(rot + Math.sin(t * 0.8 + seed * 2) * float * 0.09).toFixed(2)}deg)`; }); return el;
}

/** Frames of a turntable or a simulation, played by time. meta: { src, cols, rows, n, fw, fh }. */
export function flipbook(s, meta, { x = 0, y = 0, w, fps = 24, at = 0, loop = true, parent, z } = {}) {
  const k = (w || meta.fw) / meta.fw, el = document.createElement('div'); place(el, { x, y, w: meta.fw * k, h: meta.fh * k, z }); el.style.backgroundImage = `url(${meta.src})`; el.style.backgroundSize = `${meta.cols * meta.fw * k}px ${meta.rows * meta.fh * k}px`; s.img(meta.src); (parent || s.world).appendChild(el); const t0 = s.at(at);
  s.onFrame(t => { let i = Math.floor((t - t0) * fps); i = loop ? ((i % meta.n) + meta.n) % meta.n : Math.min(meta.n - 1, Math.max(0, i)); el.style.backgroundPosition = `${-(i % meta.cols) * meta.fw * k}px ${-Math.floor(i / meta.cols) * meta.fh * k}px`; }); return el;
}

/** Give layers different depths: they slide against each other as the camera moves. layers: [[el, depth]], depth 0 = fixed to the world, 1 = moves fully with the camera. */
export function parallax(s, layers) { s.onFrame(() => { const dx = s.cam.x + s.driftV.x - s.W / 2, dy = s.cam.y + s.driftV.y - s.H / 2; for (const [el, d] of layers) el.style.translate = `${(dx * d).toFixed(2)}px ${(dy * d).toFixed(2)}px`; }); }

/** A real document or web page, photographed with tools/shot.mjs, shown as a sheet the camera can read.
 *  const d = await evidence(s, '/episodes/x/assets/sec', { x: 260, y: 60, w: 1400 });
 *  d.zoom('beneficial owner', 'spoken phrase', { zoom: 2.2 });  d.mark('beneficial owner', 'spoken phrase');   */
export async function evidence(s, path, { x = 260, y = 60, w = 1400, h, at = 0, enter = 'up', tilt = 0, cls = 'sheet-paper', parent, z = 4 } = {}) {
  const meta = await s.load(fetch(path + '.json').then(r => r.json())), k = w / meta.w, H = meta.h * k, el = document.createElement('div'); el.className = 'evidence ' + cls; place(el, { x, y, w, h: h ?? H, z }); el.style.overflow = 'hidden'; const im = s.img(path.replace(/[^/]*$/, '') + meta.src); im.style.cssText = `width:${w}px;display:block`; const inner = document.createElement('div'); inner.appendChild(im); el.appendChild(inner); (parent || s.world).appendChild(el); if (tilt) el.style.transform = `rotate(${tilt}deg)`;
  if (enter) { const t = s.at(at); s.tl.from(el, { y: enter === 'up' ? 240 : -240, rotation: tilt + 1.6, opacity: 0, duration: 0.85, ease: 'out' }, t); s.sfx('paper-slide', t + 0.15, { gain: -2 }); }
  const rects = p => { const r = meta.find[p]; if (!r) { s.fail(`evidence ${path}: phrase "${p}" was not recorded; re-run tools/shot.mjs with --find`); return [{ x, y, w: 100, h: 30 }]; } return r.map(q => ({ x: x + q.x * k, y: y + q.y * k, w: q.w * k, h: q.h * k })); };
  const hull = p => { const r = rects(p), X = Math.min(...r.map(q => q.x)), Y = Math.min(...r.map(q => q.y)); return { x: X, y: Y, w: Math.max(...r.map(q => q.x + q.w)) - X, h: Math.max(...r.map(q => q.y + q.h)) - Y }; };
  return { el, meta, H, rects, hull, mark: (p, t, o = {}) => { const kd = o.kind || 'highlight', r = rects(p); if (kd === 'highlight' || kd === 'underline') { const D = r.reduce((a, q) => a + q.w, 0); let u = s.at(t); return r.map((q, i) => { const d = (o.dur ?? Math.min(1.6, Math.max(0.4, D / 1500))) * q.w / D, m = mark(s, q, u, { pad: 5, ...o, kind: kd, dur: d, sfx: i ? null : 'marker' }); u += d * 0.95; return m; }); } return mark(s, hull(p), t, o); },
    zoom: (p, t, { zoom = 2.2, dur = 1.1, dx = 0, dy = 0 } = {}) => { const b = hull(p); s.camTo({ x: b.x + b.w / 2 + dx, y: b.y + b.h / 2 + dy, zoom }, t, dur); return b; }, scroll: (to, t, dur = 1.6) => s.tl.to(inner, { y: -to * k, duration: dur, ease: 'inout' }, s.at(t)) };
}

/** Quoted text set as a page, for sources that cannot be photographed. Say so in `note`.
 *  const d = doc(s, { org: 'U.S. Securities and Exchange Commission', title: '...', date: '28 January 2026', html: '<p>...</p>' }, 0.2);
 *  d.mark('beneficial owner', 'spoken phrase'); d.zoom('beneficial owner', 'spoken phrase', { zoom: 1.8 });  */
export function doc(s, { org = '', title = '', date = '', html = '', note = 'Typeset from the original text', x = 420, y = 70, w = 1080, h, size = 38, tilt = 0, cls = '', z = 4 } = {}, at = 0) {
  const el = document.createElement('article'); el.className = 'docpage ' + cls; place(el, { x, y, w, h, z }); el.style.fontSize = size + 'px'; el.innerHTML = `<header><span>${org}</span><span>${date}</span></header>${title ? `<h2>${title}</h2>` : ''}<div class="docbody">${html}</div><footer>${note}</footer>`; s.world.appendChild(el); if (tilt) el.style.transform = `rotate(${tilt}deg)`;
  const t0 = s.at(at); s.tl.from(el, { y: 260, rotation: tilt + 1.4, opacity: 0, duration: 0.85 }, t0); s.sfx('paper-slide', t0 + 0.15, { gain: -2 }); const spans = {}, get = p => (spans[p] ||= phrase(s, el, p)); const hull = p => { const r = get(p).flatMap(e => box(s, e).rects), X = Math.min(...r.map(q => q.x)), Y = Math.min(...r.map(q => q.y)); return { x: X, y: Y, w: Math.max(...r.map(q => q.x + q.w)) - X, h: Math.max(...r.map(q => q.y + q.h)) - Y }; };
  return { el, phrase: get, hull, mark: (p, t, o = {}) => { const e = get(p); let u = s.at(t); return e.map((n, i) => mark(s, n, u + i * 0.25, { kind: 'highlight', pad: 6, ...o, sfx: i ? null : 'marker' })); }, zoom: (p, t, { zoom = 1.8, dur = 1.1, dx = 0, dy = 0 } = {}) => { const b = hull(p); s.camTo({ x: b.x + b.w / 2 + dx, y: b.y + b.h / 2 + dy, zoom }, t, dur); return b; },
    dimOthers: (p, t, o = 0.25) => { const keep = get(p); const wrap = el.querySelectorAll('.docbody p,.docbody li'); wrap.forEach(q => { if (!keep.some(k => q.contains(k))) s.tl.to(q, { opacity: o, duration: 0.4, ease: 'none' }, s.at(t)); }); } };
}

/** Real software, recorded as states with tools/record.mjs and played back in time with the narration.
 *  const app = await recording(s, '/episodes/x/assets/rec/n8n', { x: 160, y: 70, w: 1600, kind: 'browser', title: 'localhost:5678' });
 *  app.play('new', 'click create');              // the pointer travels, presses on the words, and the next state appears
 *  app.play('title', 'give it a name', { dur: 1.4 });   app.zoom('title', 'give it a name', { zoom: 1.8 });   app.wide('now run it');  */
export async function recording(s, path, { x = 195, y = 72, w = 1530, kind = 'browser', title, parent, z = 3, pointer = true, start } = {}) {
  const { win, cursor } = await import('./ui.js'), { cam, out } = await import('./screen.js'), meta = await s.load(fetch(path + '/states.json').then(r => r.json())), names = Object.fromEntries(meta.steps.map((q, i) => [q.name, i])), bar = kind === 'bare' ? 0 : 66, k = w / meta.w, frame = win(s, { x, y, w, h: meta.h * k + bar, kind, title: title ?? meta.title, url: title ?? meta.url, z, parent }), body = frame.body, imgs = {}, plan = [];
  body.style.position ||= 'relative'; body.style.overflow = 'hidden'; const need = new Set(meta.steps.flatMap(q => [q.before, ...q.frames]).filter(Boolean)); for (const f of need) { const im = s.img(`${path}/${f}`); im.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${meta.h * k}px;visibility:hidden`; imgs[f] = im; body.appendChild(im); }
  const first = meta.steps[start ? names[start] : 0], show = (f, t) => plan.push({ f, t }); show(first.before || first.frames[0], -1e9); const P = (px, py) => ({ x: x + px * k, y: y + bar + py * k }), step = n => { if (!(n in names)) s.fail(`recording ${path}: no step "${n}". Steps: ${Object.keys(names).join(', ')}`); return meta.steps[names[n] ?? 0]; }, R = n => { const q = step(n).rect || { x: 0, y: 0, w: meta.w, h: meta.h }, p = P(q.x, q.y); return { x: p.x, y: p.y, w: q.w * k, h: q.h * k }; };
  const pt = q => [q.x, q.y], cur = pointer ? cursor(s, P(first.x, first.y)) : null, seen = { cur: null };
  const bar$ = frame.el.querySelector(kind === 'browser' ? '.url' : '.win-title'), urls = Object.fromEntries(meta.steps.flatMap(q => (q.url ? q.frames.map(f => [f, q.url]) : [])));      // the address follows the page
  s.onFrame(t => { let f = plan[0].f; for (const q of plan) if (t >= q.t) f = q.f; if (bar$ && kind === 'browser' && urls[f] && seen.url !== urls[f]) { bar$.lastChild.textContent = seen.url = urls[f]; } if (seen.cur !== f) { if (seen.cur) imgs[seen.cur].style.visibility = 'hidden'; imgs[f].style.visibility = 'visible'; seen.cur = f; } });
  const api = { frame, el: frame.el, meta, rect: R, cursor: cur, point: (n, dx = 0.5, dy = 0.5) => { const q = R(n); return { x: q.x + q.w * dx, y: q.y + q.h * dy }; },
    play(name, at, { dur, travel, sfx = true } = {}) { const q = step(name), t = s.at(at), p = P(q.x, q.y); if (cur && !['wait', 'key', 'mark', 'snap'].includes(q.kind)) cur.to(pt(q.from ? P(...q.from) : p), t - 0.2, travel ? { dur: Math.min(travel, Math.max(0.05, t - 0.22)) } : {});
      if (q.kind === 'click') { if (q.before) show(q.before, t - 0.1); if (cur) cur.click(t, { sfx: sfx && 'click' }); else if (sfx) s.sfx('click', t); show(q.frames[0], t + 0.09); }
      else if (q.kind === 'type') { const d = dur ?? Math.min(2.2, Math.max(0.6, q.text.length / 18)); q.frames.forEach((f, i) => show(f, t + d * i / Math.max(1, q.frames.length - 1))); if (sfx) for (let u = 0; u < d; u += 0.085) s.sfx('key', t + u, { gain: -4 }); return t + d; }
      else if (['scroll', 'drag'].includes(q.kind)) { const d = dur ?? 0.9; q.frames.forEach((f, i) => show(f, t + d * i / q.frames.length)); if (q.path && cur) cur.to(pt(P(q.x, q.y)), t + d, { dur: d }); if (sfx) s.sfx('scroll', t, { gain: -6 }); return t + d; }
      else { q.frames.forEach((f, i) => show(f, t + i * 0.05)); if (sfx && q.kind === 'key') s.sfx('key-enter', t); } plan.sort((a, b) => a.t - b.t); return t + 0.1; },
    /** Camera on a step's rectangle, and back. The view never leaves the window. */
    zoom(name, at, { zoom = 1.8, t90 = 0.45, dx = 0, dy = 0 } = {}) { const q = R(name); cam(s, api, { x: q.x + dx, y: q.y + dy, w: q.w, h: q.h }, at, { zoom, t90 }); return q; }, wide(at) { out(s, at); } };
  return api;
}
