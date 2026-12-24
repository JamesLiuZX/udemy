// Moving pictures that were filmed and not drawn: a finished film, a screen recording, James in front of his phone.
// studio/tools/footage.py turns a video into numbered pictures first, so every frame of the film gets exactly its own frame of the
// video: no player, no drift, the same result on every machine.
//
//   footage.yaml   coin: { src: ../fifty-coins/build/fifty-coins.mp4, from: 0, to: 6.4 }         (from and to: seconds in the video)
//   scenes.js      const c = await footage(s, 'coin', { x: 0, y: 0, w: 1920, h: 1080, at: 0 });    then move c.el like any other element
//
//   recordings/    James's own video of himself reading the script. The voice comes out of it (studio/audio/recorded.py), and
//   scenes.js      const me = await presenter(s, { x: 1130, y: 90, w: 700, h: 875 });             shows his face in sync with his words.
//                  While there is no video, presenter() returns null: draw what the film shows without him.
import { place } from './core.js';

/** Pictures on demand: at most a dozen are in memory, so a clip can be as long as it wants. */
function reel(s, name) {
  const have = new Map();
  const get = f => { if (!have.has(f)) have.set(f, fetch(f).then(r => r.ok ? r.blob() : Promise.reject(new Error(`${r.status}`))).then(b => createImageBitmap(b)).catch(e => { s.fail(`footage "${name}": ${f} is missing (${e.message}). Run python3 studio/tools/footage.py`); return null; })); return have.get(f); };
  const drop = keep => { for (const [f, p] of have) if (!keep.includes(f)) { have.delete(f); p.then(b => b?.close()); } };
  return { get, drop };
}

/** Where the picture is cut when the frame has another shape. pos: 0 to 1, the point of the video that stays in the middle; zoom: 1 is the whole height or width. */
function crop(sw, sh, w, h, pos, zoom) {
  const k = Math.max(w / sw, h / sh) * zoom, cw = w / k, ch = h / k;
  return [Math.min(sw - cw, Math.max(0, pos[0] * sw - cw / 2)), Math.min(sh - ch, Math.max(0, pos[1] * sh - ch / 2)), cw, ch];
}

/** One window that shows picture pick(t) of a reel. pick returns the address of a picture, or null for "nothing here". */
function screen(s, name, size, pick, next, { x = 0, y = 0, w = 1920, h = 1080, pos = [0.5, 0.5], zoom = 1, radius = 0, mirror = false, parent, z, cls = '' }) {
  const el = document.createElement('div'); el.className = 'footage ' + cls; place(el, { x, y, w, h, z }); el.style.overflow = 'hidden'; el.style.borderRadius = radius + 'px'; el.style.background = '#1d2024';
  const k = Math.max(1, Math.min(2, size.w / w)), cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.cssText = `width:100%;height:100%;display:block${mirror ? ';transform:scaleX(-1)' : ''}`; el.appendChild(cv); (parent || s.world).appendChild(el);
  const g = cv.getContext('2d', { alpha: false }), film = reel(s, name); g.imageSmoothingQuality = 'high'; let shown = null;
  s.before(async (t, T) => {
    const f = pick(t, T); if (!f || f === shown) return; const ahead = next(t, T); for (const a of ahead) film.get(a);
    const b = await film.get(f); if (!b) return; g.drawImage(b, ...crop(b.width, b.height, w, h, pos, zoom), 0, 0, cv.width, cv.height); shown = f; film.drop([f, ...ahead]);
  });
  return { el, canvas: cv };
}

const no = i => String(i + 1).padStart(5, '0') + '.jpg';

/** A clip that footage.py has prepared. at: when it starts to play (seconds or a spoken phrase). Before that it is not there (hidden: false shows its first picture), after its end the last picture stands.
 *  from: seconds into the clip. speed: 0.5 is slow motion. loop: start again at the end. until: when the clip leaves the picture.
 *  sound: a clip from one of our own films brings its sound effects along (never its voice or music); a number is a change in dB, false leaves them out. */
export async function footage(s, name, { at = 0, from = 0, speed = 1, loop = false, until, sound = 0, ...o } = {}) {
  const dir = name.startsWith('/') ? name : `/${s.ep.slug}/build/footage/${name}`, m = await s.load(fetch(`${dir}/meta.json`).then(r => r.json()).catch(() => null));
  if (!m) { s.fail(`footage "${name}" has not been prepared. Run python3 studio/tools/footage.py ${s.ep.slug}`); return screen(s, name, { w: 1, h: 1 }, () => null, () => [], o); }
  const t0 = s.at(at), idx = t => { const i = Math.round((from + Math.max(0, t - t0) * speed) * m.fps); return loop ? i % m.n : Math.min(m.n - 1, i); }, f = t => `${dir}/${no(idx(t))}`;
  const end = t0 + (m.n / m.fps - from) / speed, t1 = until === undefined ? Infinity : s.at(until), me = screen(s, name, m, t => t < t1 ? f(t) : null, t => [1, 2, 3].map(q => f(t + q / s.ep.fps)), o);
  if (t1 < Infinity) s.tl.set(me.el, { autoAlpha: 0 }, t1); if (t0 > 0 && o.hidden !== false) s.tl.set(me.el, { autoAlpha: 0 }, 0).set(me.el, { autoAlpha: 1 }, t0);      // a shot: it is there from its first word to the next shot
  if (sound !== false) for (const e of m.sounds || []) { const u = t0 + (e.t - from) / speed; if (e.t >= from - 0.02 && u < Math.min(t1, s.dur)) s.sfx(e.name, Math.max(0, u), { gain: e.gain + sound, pan: e.pan, rate: e.rate }); }
  return { ...me, meta: m, start: t0, end };
}

/** The person who reads the script, in sync with the narration, cut exactly where the voice was cut. Between two passages the
 *  picture runs on for as long as the person stayed silent, then it stands. Returns null without a video of him.
 *  pos: where the face is in the video, 0 to 1. A phone held upright: pos [0.5, 0.35]. */
export async function presenter(s, { pos = [0.5, 0.4], ...o } = {}) {
  const takes = (s.ep.timing.takes || []).filter(q => q.pictures); if (!takes.length) return null;
  const last = s.start + s.dur, mine = takes.filter(q => q.end > s.start - 0.1 && q.at < last + 0.1); if (!mine.length) return null;
  const m = await s.load(fetch(`/${s.ep.slug}/build/footage/me/${takes[0].pictures}/meta.json`).then(r => r.json()).catch(() => null));
  if (!m) { s.fail(`the pictures of the recording are missing. Run python3 studio/tools/footage.py ${s.ep.slug}`); return null; }
  const pick = (t, T) => {                                                      // T: seconds in the film
    let q = takes[0]; for (const c of takes) if (c.at - 0.12 <= T) q = c;       // the picture cuts a moment before the voice does: a mouth opens before it is heard
    const i = Math.round((q.from + (T - q.at) - q.first) * q.fps); return `/${s.ep.slug}/build/footage/me/${q.pictures}/${no(Math.min(q.n - 1, Math.max(0, i)))}`;
  };
  return screen(s, 'presenter', m, pick, (t, T) => [1, 2, 3].map(k => pick(t, T + k / s.ep.fps)), { ...o, pos });
}
