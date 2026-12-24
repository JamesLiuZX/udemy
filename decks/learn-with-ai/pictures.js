// The pictures of the deck "Learn anything with AI: three lines and an orange": the kitchen table of the film, cut out, with real transparency.
//   node decks/learn-with-ai/build.mjs --pictures                        draws them all into decks/learn-with-ai/build/pictures/
//   node decks/learn-with-ai/build.mjs --pictures --only june,lamp
//   node studio/tools/stills.mjs decks/learn-with-ai --scenes pictures.js --only june        one of them on the cloth of the film, to look at
// Nothing is drawn anew here. The orange, the lamp, the jars and the rest are the film's own props (episodes/learn-with-ai/assets). This file puts them together, gives them a
// shadow and cuts off what is empty. spots: places in the units of the picture, for what PowerPoint writes or draws itself: the middle of an orange, the head of a pin, the paper on a jar.
// Things that stand (orange, lamp, jars) are seen from the side; things that lie (plate, towel, timer, torch, toast) from above. The shadow falls to the lower right, as in the film.
import { kitchen, shot, div, onOrange, PROPS, ORANGE, HERE, TALL } from '../../episodes/learn-with-ai/world.js';

const props = ['hat', 'jar-full', 'jar-empty', 'book', 'pencil-top', 'plate', 'towel', 'timer-body', 'timer-dial', 'toast-thick', 'toast-thin', 'orange-peeled', 'segment', 'peel', 'cutter', 'orange-roll', 'orange-shadow'], stands = ['hero', 'hero-plain', 'stand-june', 'stand-december', 'june', 'december', 'lamp-on', 'torch'];
const IM = Object.fromEntries(await Promise.all([...props.map(n => [n, `props/${n}.webp`]), ...stands.map(n => [n, `orange/${n}.webp`]), ['side', 'cloth/side.webp']].map(async ([n, f]) => { const i = new Image(); i.src = HERE + f; await i.decode(); return [n, i]; })));

// ------------------------------------------------------------------ tools
/** A picture: draw(g) paints on a sheet of w x h px and may give back spots. What stays empty round it is cut off, or, with a frame { x, y, w, h }, what lies outside the frame. Drawn once, then kept. */
const piece = (w, h, draw, frame) => { let made; return () => {
  if (made) return made; const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  const spots = draw(g) || {}, d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (frame) { const f = frame(spots), out = [f.x - x0, x1 - f.x - f.w + 1, f.y - y0, y1 - f.y - f.h + 1]; if (Math.max(...out) > 0) throw new Error(`The frame cuts something off: ${out.map(Math.round)}`); x0 = f.x; y0 = f.y; x1 = f.x + f.w - 1; y1 = f.y + f.h - 1; }
  const W = x1 - x0 + 1, H = y1 - y0 + 1, o = Object.assign(document.createElement('canvas'), { width: W, height: H }), q = o.getContext('2d'); q.drawImage(c, -x0, -y0);
  const im = q.getImageData(0, 0, W, H); for (let i = 3; i < im.data.length; i += 4) im.data[i] = Math.max(0, im.data[i] - 9) * 255 / 246; q.putImageData(im, 0, 0); /* a soft shadow runs out to nothing before its picture ends: otherwise its edge can be seen on a pale ground */ return made = { c: o, w: W, h: H, spots: Object.fromEntries(Object.entries(spots).map(([k, q]) => [k, { ...q, x: q.x - x0, y: q.y - y0 }])) };
}; };
/** A soft shadow on the table: x, y is its middle, w and h its size, dark how dark it is there. */
const shadow = (g, x, y, w, h, dark, core = 0.5) => { g.save(); g.translate(x, y); g.scale(1, h / w); const q = g.createRadialGradient(0, 0, 0, 0, 0, w / 2); q.addColorStop(0, `rgba(26,40,74,${dark})`); q.addColorStop(core, `rgba(26,40,74,${dark * 0.58})`); q.addColorStop(1, 'rgba(26,40,74,0)'); g.fillStyle = q; g.fillRect(-w / 2, -w / 2, w, w); g.restore(); };
/** A prop as it is, with the four corners of a slot given back as one box. */
const alone = (n, slot, k = 1) => { const d = PROPS[n]; return piece(Math.ceil(d.fw * k), Math.ceil(d.fh * k), g => { g.drawImage(IM[n], 0, 0, d.fw * k, d.fh * k); if (!slot) return; const q = d.slots[slot], X = q.map(p => p[0] * k), Y = q.map(p => p[1] * k), x = Math.min(...X), y = Math.min(...Y); return { [slot]: { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y } }; }); };

// ------------------------------------------------------------------ things that stand on the table
/** The table from the side, as wide as a slide: 24 squares. Without a gap it can run from edge to edge. high: how much of it, in px. */
const table = high => piece(2667, high, g => { const k = 2667 / (IM.side.width * 2); for (const i of [0, 1]) g.drawImage(IM.side, i * IM.side.width * k, 0, IM.side.width * k + 1, IM.side.height * k); g.fillStyle = 'rgba(60,84,136,.30)'; g.fillRect(0, 0, 2667, 4); });
/** An orange, and an orange in winter. */
const orange = hat => piece(1500, 1300, g => { const r = ORANGE['hero-plain'].R, x = 560, foot = 1120, y = foot - r * TALL, H = ORANGE['hero-plain'], h = PROPS.hat, k = r / h.R; shadow(g, x + 0.32 * r, foot, 2.46 * r, 0.56 * r, 0.42); shadow(g, x + 0.05 * r, foot, 1.3 * r, 0.3 * r, 0.6, 0.55); g.drawImage(IM['hero-plain'], x - H.centre[0], y - H.centre[1]); if (hat) g.drawImage(IM.hat, x - h.anchor[0] * k, y - h.anchor[1] * k, h.fw * k, h.fh * k); return { foot: { x, y: foot }, middle: { x, y, r } }; });
/** The orange on its skewer in half a potato, in room light. */
const skewer = piece(1500, 1700, g => { const d = ORANGE.hero; shadow(g, d.foot[0] + 110, d.foot[1] + 24, 1060, 210, 0.44); g.drawImage(IM.hero, 0, 0); return { foot: { x: d.foot[0], y: d.foot[1] }, middle: { x: d.centre[0], y: d.centre[1], r: d.R } }; });
/** The same in lamp light. which: 'june' (the lamp stands on the right) or 'december' (on the left). turn: how far the orange has turned, in degrees; who: the pin that has to be found again. The skewer leans the same way in both: that is the whole point of the slide. Both have the same frame round the middle of the orange, so that Morph moves one orange and not two. */
const lit = (which, turn, who) => piece(1300, 1300, g => {
  const d = ORANGE['stand-' + which], t = ORANGE[which], M = 200, f = Math.round(turn / 360 * t.n) % t.n, away = -d.light[0], [lat, lon] = ORANGE.places[who], q = onOrange(lat, lon, f / t.n * 360, d.R, d.light); if (!q.near || !q.lit) throw new Error(`${which}: at ${turn} degrees ${who} cannot be seen, or lies in the dark`);
  shadow(g, M + d.foot[0] + away * (which === 'june' ? 50 : 90), d.foot[1] + 14, which === 'june' ? 500 : 620, 140, 0.46); g.drawImage(IM['stand-' + which], M, 0); g.drawImage(IM[which], f % t.cols * t.fw, Math.floor(f / t.cols) * t.fh, t.fw, t.fh, M + d.centre[0] - t.cx, d.centre[1] - t.cy, t.fw, t.fh);
  return { foot: { x: M + d.foot[0], y: d.foot[1] }, middle: { x: M + d.centre[0], y: d.centre[1], r: d.R }, pin: { x: M + d.centre[0] + q.x * 1.2, y: d.centre[1] + q.y * 1.2 } };
}, q => ({ x: Math.round(q.middle.x - 512), y: Math.round(q.middle.y - 345), w: 787, h: 957 }));
/** The lamp, on. It is as large as the oranges in lamp light: foot and bulb stand as high as foot and orange. */
const lamp = piece(900, 1000, g => { const d = ORANGE['lamp-on'], X = 246, Y = 120, x = X + d.bulb[0], y = Y + d.bulb[1], q = g.createRadialGradient(x, y, 60, x, y, 300); q.addColorStop(0, 'rgba(255,214,120,.95)'); q.addColorStop(0.45, 'rgba(255,214,120,.42)'); q.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = q; g.fillRect(x - 300, y - 300, 600, 600); shadow(g, x, Y + d.foot[1] + 14, 470, 100, 0.44); g.drawImage(IM['lamp-on'], X, Y); return { foot: { x, y: Y + d.foot[1] }, middle: { x, y, r: 88 } }; });
/** A jar. The film's picture has a long shadow for a table seen from above. Here the table is seen from the side, so the shadow is cut away along the glass and a flat one takes its place.
 *  The light comes from the left: the left outline of the glass is clean, and the right one is its mirror image. */
const jar = n => { const d = PROPS['jar-' + n], L = 170, W = 900, H = 900; return piece(W, H, g => {
  const q = d.slots.label, X = q.map(p => p[0] - L), Y = q.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y), cx = d.origin[0] - L, foot = 775; g.drawImage(IM['jar-' + n], -L, 0);
  const a = g.getImageData(0, 0, W, H).data, edge = []; for (let v = 0; v < H; v++) { let u = 0; while (u < cx && a[(v * W + u) * 4 + 3] < 70) u++; edge.push(u < cx - 40 ? u : null); }
  const top = edge.findIndex(u => u !== null), low = edge.findLastIndex(u => u !== null), rows = []; for (let v = top; v <= low; v++) { const near = edge.slice(Math.max(top, v - 4), v + 5).filter(u => u !== null).sort((p, q) => p - q); if (near.length) rows.push([near[near.length >> 1] - 2, v]); }
  const mask = Object.assign(document.createElement('canvas'), { width: W, height: H }), m = mask.getContext('2d'); m.filter = 'blur(1.5px)'; m.beginPath(); rows.forEach(([u, v]) => m.lineTo(u, v)); [...rows].reverse().forEach(([u, v]) => m.lineTo(2 * cx - u, v)); m.closePath(); m.fill();
  g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'destination-over'; shadow(g, cx, foot + 2, 520, 74, 0.6, 0.6); shadow(g, cx + 130, foot - 8, 640, 130, 0.4); g.globalCompositeOperation = 'source-over';
  return { label: { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y }, foot: { x: cx, y: foot } };
}); };

// ------------------------------------------------------------------ things that lie on it
/** The egg timer, wound up to so many minutes. */
const timer = minutes => { const b = PROPS['timer-body'], d = PROPS['timer-dial']; return piece(b.fw, b.fh, g => { g.drawImage(IM['timer-body'], 0, 0); g.translate(...b.anchor); g.rotate(minutes * 6 * Math.PI / 180); g.drawImage(IM['timer-dial'], -d.anchor[0], -d.anchor[1]); g.setTransform(1, 0, 0, 1, 0, 0); return { middle: { x: b.anchor[0], y: b.anchor[1] } }; }); };
/** The tea towel, folded into a strip that hides one question: 58 px under its upper hem and 58 px above its lower one, with a soft seam between them. In its picture the towel lies between y = 113 and y = 1053. */
const strip = piece(1724, 420, g => {
  const hem = 58, seam = 40, from = 1053 - hem - seam, c = Object.assign(document.createElement('canvas'), { width: 1724, height: 420 }), q = c.getContext('2d'), fade = q.createLinearGradient(0, 0, 0, seam); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000');
  q.drawImage(IM.towel, 0, from, 1724, 1213 - from, 0, 0, 1724, 1213 - from); q.globalCompositeOperation = 'destination-in'; q.fillStyle = fade; q.fillRect(0, 0, 1724, 420);
  g.drawImage(IM.towel, 0, 93, 1724, 20 + hem + seam, 0, 0, 1724, 20 + hem + seam); g.drawImage(c, 0, 20 + hem);
});
/** So many people as small oranges, seen from above. right: the ones who are not crossed out. */
const crowd = (n, right, cols) => piece(cols * 150 + 260, Math.ceil(n / cols) * 150 + 260, g => { const o = PROPS['orange-roll'], sh = PROPS['orange-shadow'], r = 62, k = r / o.R; for (let i = 0; i < n; i++) {
  const x = 90 + i % cols * 150, y = 90 + Math.floor(i / cols) * 150, f = i * 7 % o.n; g.drawImage(IM['orange-shadow'], x - sh.origin[0] * k, y - sh.origin[1] * k, sh.fw * k, sh.fh * k); g.drawImage(IM['orange-roll'], f % o.cols * o.fw, Math.floor(f / o.cols) * o.fh, o.fw, o.fh, x - o.origin[0] * k, y - o.origin[1] * k, o.fw * k, o.fh * k);
  if (right.includes(i)) continue; g.strokeStyle = '#16244a'; g.lineWidth = 13; g.lineCap = 'round'; const w = 36 + i * 5 % 7, h = 35 + i * 3 % 8, b = i * 11 % 9 - 4; g.beginPath(); g.moveTo(x - w, y - h); g.quadraticCurveTo(x + b, y - b, x + w, y + h - 3); g.moveTo(x + w - 3, y - h + 4); g.quadraticCurveTo(x - b, y + b, x - w + 2, y + h); g.stroke();
} });
/** After the talk: the orange is peeled. */
const peeled = piece(2000, 1700, g => { g.save(); g.translate(1010, 250); g.rotate(0.16); g.drawImage(IM.peel, -560, -300, 1756 * 0.68, 1220 * 0.68); g.restore(); g.drawImage(IM['orange-peeled'], -60, 160, 1588 * 0.98, 1586 * 0.98); g.save(); g.translate(1290, 1180); g.rotate(0.3); g.drawImage(IM.segment, -460, -430, 1088 * 0.86, 1019 * 0.86); g.restore(); });

const ALL = {
  table: [table(350), 2667, 'jpg'], band: [table(190), 2667, 'jpg'], orange: [orange(false), 1500], winter: [orange(true), 1500], skewer: [skewer, 1500], june: [lit('june', 60, 'london'), 1300], december: [lit('december', 290, 'london'), 1300], lamp: [lamp, 900],
  full: [jar('full'), 860], empty: [jar('empty'), 860], book: [alone('book', 'label'), 900], pencil: [alone('pencil-top'), 900], plate: [alone('plate'), 1000], timer: [timer(4), 1000], thick: [alone('toast-thick'), 600, 'png'], thin: [alone('toast-thin'), 600, 'png'], cutter: [alone('cutter'), 1200],
  torch: [piece(390, 754, g => { g.drawImage(IM.torch, 0, 0); const d = ORANGE.torch; return { lens: { x: d.foot[0], y: d.foot[1] } }; }), 390], strip: [strip, 1500], crowd: [crowd(23, [10, 13], 8), 1200], peeled: [peeled, 900, 'png'],
};
/** build.mjs fetches the canvases here: name -> [picture, how many px wide it is kept at most, kind]. jpg: it has no holes. png: every tone of its soft shadow is kept. Otherwise a png with 256 colours. */
window.__pictures = ALL;
const scene = n => s => { const A = shot(s, 0, null), a = ALL[n][0](), k = Math.min(1, 1700 / a.w, 960 / a.h), e = div(`position:absolute;left:${960 - a.w * k / 2}px;top:${540 - a.h * k / 2}px`, A); a.c.style.width = a.w * k + 'px'; e.appendChild(a.c); };
export default kitchen({ voiceLabel: false, scenes: Object.fromEntries(Object.keys(ALL).map(n => [n, scene(n)])) });
