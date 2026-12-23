// Shapes for the stage, built from numbers. Every edge has a real bevel with exact normals, so a flat face stays flat right up
// to its rounded edge (three's own extrusions average the two, which is what makes a bevel look like soft plastic).
//
//   outline(points)            corners become arcs: [[x, y, r], ...]            prism(outline, h)       a flat shape with thickness
//   lathe(profile)             a profile turned round the y axis                rbox(w, h, d, r)        a box with rounded edges
//   tube, ball, sheet          pipes, spheres, curved paper                     contours(w, h, draw)    anything drawn on a canvas, as outlines
//   Build                      collects painted shapes into one mesh            canvasTex, relief       drawings as paint or as embossing
// Each shape also knows a plain stand-in of itself (g.low, a few dozen triangles). The floor shadow is drawn 64 times a frame and uses those.
// Shapes stand on y = 0. x is right, y is up, z comes towards the viewer. Units are free: most props are 1 to 3 units tall.
import * as THREE from 'three';
import * as d3 from 'd3';

export const TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

/** A line whose corners are arcs. pts: [x, y, r?] each; r overrides the common radius. Where a corner stays sharp the point is doubled, one normal each.
 *  closed: counter-clockwise loops point outwards. crease: below this many degrees two edges count as one curve. */
export function outline(pts, { r = 0, n = 5, closed = true, crease = 38 } = {}) {
  const P = pts.filter((p, i) => { const q = pts[(i + pts.length - 1) % pts.length]; return (!closed && i === 0) || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; }),
    L = P.length, out = [];
  for (let i = 0; i < L; i++) {
    const p = P[i], a = P[(i + L - 1) % L], b = P[(i + 1) % L], first = !closed && i === 0, last = !closed && i === L - 1;
    const d1 = first ? null : unit(p[0] - a[0], p[1] - a[1]), d2 = last ? null : unit(b[0] - p[0], b[1] - p[1]);
    if (first || last) { const d = d1 || d2; out.push({ x: p[0], y: p[1], nx: d[1], ny: -d[0], mx: d[1], my: -d[0] }); continue; }
    const n1 = [d1[1], -d1[0]], n2 = [d2[1], -d2[0]], cross = d1[0] * d2[1] - d1[1] * d2[0], dot = d1[0] * d2[0] + d1[1] * d2[1], ang = Math.atan2(cross, dot),
      R = p[2] ?? r;
    if (R > 1e-5 && Math.abs(ang) > 0.03) {
      const k = Math.tan(Math.abs(ang) / 2), t = Math.min(R * k, 0.499 * Math.hypot(p[0] - a[0], p[1] - a[1]), 0.499 * Math.hypot(b[0] - p[0], b[1] - p[1])), q = t / k,
        sg = Math.sign(ang), cx = p[0] - d1[0] * t - n1[0] * q * sg, cy = p[1] - d1[1] * t - n1[1] * q * sg, m = Math.max(1, Math.ceil(n * Math.abs(ang) / 1.5708));
      for (let j = 0; j <= m; j++) {
        const f = ang * j / m, c = Math.cos(f), s = Math.sin(f), nx = n1[0] * c - n1[1] * s, ny = n1[0] * s + n1[1] * c;
        out.push({ x: cx + nx * q * sg, y: cy + ny * q * sg, nx, ny, mx: nx, my: ny });
      }
    } else {
      const k = 1 / Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]), mx = (n1[0] + n2[0]) * k, my = (n1[1] + n2[1]) * k;
      if (Math.abs(ang) < rad(crease)) { const [nx, ny] = unit(n1[0] + n2[0], n1[1] + n2[1]); out.push({ x: p[0], y: p[1], nx, ny, mx, my }); }
      else out.push({ x: p[0], y: p[1], nx: n1[0], ny: n1[1], mx, my }, { x: p[0], y: p[1], nx: n2[0], ny: n2[1], mx, my, dup: true });
    }
  }
  return out;
}

export const area = pts => pts.reduce((a, p, i) => {
  const q = pts[(i + 1) % pts.length]; return a + (p[0] ?? p.x) * (q[1] ?? q.y) - (q[0] ?? q.x) * (p[1] ?? p.y);
}, 0) / 2;
export const ccw = pts => (area(pts) < 0 ? [...pts].reverse() : pts), cw = pts => (area(pts) > 0 ? [...pts].reverse() : pts);
/** Rounded rectangle, centred. r may be one number or four (top left, top right, bottom right, bottom left). */
export const rrect = (w, h, r = 0.1, cx = 0, cy = 0) => {
  const q = Array.isArray(r) ? r : [r, r, r, r];
  return [[cx - w / 2, cy - h / 2, q[3]], [cx + w / 2, cy - h / 2, q[2]], [cx + w / 2, cy + h / 2, q[1]], [cx - w / 2, cy + h / 2, q[0]]];
};
export const ngon = (k, R, turn = 0, r = 0) => Array.from({ length: k }, (_, i) => [R * Math.cos(turn + TAU * i / k), R * Math.sin(turn + TAU * i / k), r]);
export const circle = (R, k = 48, cx = 0, cy = 0) => Array.from({ length: k }, (_, i) => [cx + R * Math.cos(TAU * i / k), cy + R * Math.sin(TAU * i / k)]);

/** Drop the points of a closed line that stray less than tol from it. */
export function simplify(P, tol) {
  let k = 0, far = 0; P.forEach((p, i) => { const q = Math.hypot(p[0] - P[0][0], p[1] - P[0][1]); if (q > far) { far = q; k = i; } });
  const walk = (a, b) => {
    let m = 0, at = -1; const A = P[a], B = P[b % P.length], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const q = Math.abs((P[i][0] - A[0]) * dy - (P[i][1] - A[1]) * dx) / l; if (q > m) { m = q; at = i; } }
    return m > tol ? [...walk(a, at), ...walk(at, b)] : [A];
  };
  return [...walk(0, k), ...walk(k, P.length)];
}

function geometry(pos, nor, uv, idx) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // Winding follows the normals, so no builder has to think about it.
  const out = [];
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2],
      vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-18) continue;
    const s = nx * (nor[a] + nor[b] + nor[c]) + ny * (nor[a + 1] + nor[b + 1] + nor[c + 1]) + nz * (nor[a + 2] + nor[b + 2] + nor[c + 2]);
    s < 0 ? out.push(idx[i], idx[i + 2], idx[i + 1]) : out.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  g.setIndex(out); return g;
}

/** A flat shape with thickness, lying on y = 0. shape: points [x, z, r?] or a ready outline(); holes: the same. b: bevel, one number or [bottom, top].
 *  The plan is drawn as on paper: its second coordinate points up the page, which is away from the viewer (-z) when the shape lies down. uv covers the plan's box, 0 to 1. */
export function prism(shape, h, { b = 0.03, nb = 3, holes = [], r = 0, n = 5, crease = 38, y = 0, caps = [true, true], low = true } = {}) {
  const O = q => (q[0].nx !== undefined ? q : null),
    loops = [O(shape) || outline(ccw(shape), { r, n, crease }), ...holes.map(q => O(q) || outline(cw(q), { r, n, crease }))],
    [bb, bt] = (Array.isArray(b) ? b : [b, b]).map(v => Math.min(v, h * 0.499)), pos = [], nor = [], uv = [], idx = [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of loops[0]) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const put = (px, py, pz, nx, ny, nz) => {
    pos.push(px, py, -pz); nor.push(nx, ny, -nz); uv.push((px - x0) / (x1 - x0), (pz - y0) / (y1 - y0)); return pos.length / 3 - 1;
  };
  const rings = [];
  if (bb > 0) for (let k = 0; k <= nb; k++) {
    const a = k / nb * Math.PI / 2; rings.push([bb * (1 - Math.sin(a)), bb * (1 - Math.cos(a)), Math.sin(a), -Math.cos(a)]);
  } else rings.push([0, 0, 1, 0]);
  if (bt > 0) for (let k = 0; k <= nb; k++) {
    const a = k / nb * Math.PI / 2; rings.push([bt * (1 - Math.cos(a)), h - bt * (1 - Math.sin(a)), Math.cos(a), Math.sin(a)]);
  } else rings.push([0, h, 1, 0]);
  for (const L of loops) { const base = pos.length / 3, m = L.length; for (const [ins, yy, c, s] of rings) for (const p of L) put(p.x - p.mx * ins, y + yy, p.y - p.my * ins, p.nx * c, s, p.ny * c);
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < m; i++) {
      const j = (i + 1) % m; if (L[j].dup) continue; const a = base + k * m + i, q = base + k * m + j; idx.push(a, q, q + m, a, q + m, a + m);
    } }
  for (const [on, ins, yy, s] of [[caps[0], bb, 0, -1], [caps[1], bt, h, 1]]) {
    if (!on) continue; const P = loops.map(L => L.filter(p => !p.dup).map(p => new THREE.Vector2(p.x - p.mx * ins, p.y - p.my * ins))), base = pos.length / 3;
    for (const q of P.flat()) put(q.x, y + yy, q.y, 0, s, 0);
    for (const f of THREE.ShapeUtils.triangulateShape(P[0], P.slice(1))) idx.push(base + f[0], base + f[1], base + f[2]);
  }
  const g = geometry(pos, nor, uv, idx);
  if (low) g.low = () => {
    const t = Math.max(x1 - x0, y1 - y0) * 0.012, f = L => simplify(L.filter(p => !p.dup).map(p => [p.x, p.y]), t);
    return prism(f(loops[0]), h, { b: 0, y, caps, low: false, holes: loops.slice(1).map(f).filter(q => q.length > 2 && Math.abs(area(q)) > t * t * 20) });
  };
  return g;
}

/** A profile turned round the y axis. prof: [radius, y, fillet?] from the bottom centre, outwards and up. uvR: faces that look up or down get a flat map of this radius. mod(angle, radius, y) may change the radius (flutes, reeds). */
export function lathe(prof, { seg = 56, r = 0, n = 4, uvR, mod, arc = TAU, low = true } = {}) {
  const P = prof[0].nx !== undefined ? prof : outline(prof, { r, n, closed: false, crease: 24 }), pos = [], nor = [], uv = [], idx = [], m = P.length;
  for (let i = 0; i <= seg; i++) {
    const a = arc * i / seg, c = Math.cos(a), s = Math.sin(a);
    for (const p of P) {
      const q = mod ? mod(a, p.x, p.y, p.nx) : p.x; pos.push(q * c, p.y, q * s); nor.push(p.nx * c, p.ny, p.nx * s);
      if (uvR && Math.abs(p.ny) > 0.55) uv.push(q * c / uvR / 2 + 0.5, (p.ny > 0 ? -1 : 1) * q * s / uvR / 2 + 0.5); else uv.push(0, 0);
    }
  }
  for (let i = 0; i < seg; i++) for (let k = 0; k < m - 1; k++) {
    if (P[k].x === P[k + 1].x && P[k].y === P[k + 1].y) continue; const a = i * m + k, b = a + m; idx.push(a, b, b + 1, a, b + 1, a + 1);
  }
  const g = geometry(pos, nor, uv, idx);
  if (mod) {
    g.computeVertexNormals(); const N = g.attributes.normal, q = seg * m;
    for (let k = 0; k < m; k++) {
      const x = N.getX(k) + N.getX(q + k), y = N.getY(k) + N.getY(q + k), z = N.getZ(k) + N.getZ(q + k), l = Math.hypot(x, y, z) || 1; N.setXYZ(k, x / l, y / l, z / l);
      N.setXYZ(q + k, x / l, y / l, z / l);
    }
  }
  if (low) g.low = () => {      // every tenth point is enough for a shadow, but a corner has to stay: the edge of a foot is where the shadow begins
    const A = prof.map(p => (p.nx === undefined ? [p[0], p[1]] : [p.x, p.y])), n = A.length, k = Math.ceil(n / 10),
      way = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; },
      corner = i => { const a = way(A[i - 1], A[i]), b = way(A[i], A[i + 1]); return a[0] * b[0] + a[1] * b[1] < 0.8; };
    return lathe(A.filter((p, i) => n < 12 || i === 0 || i === n - 1 || i % k === 0 || corner(i)), { seg: 14, arc, low: false });
  };
  return g;
}

/** Box with rounded edges, standing on y = 0. */
export function rbox(w, h, d, r = 0.05, seg = 3) {
  const g = new THREE.RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)); g.translate(0, h / 2, 0);
  if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); g.clearGroups();
  g.low = () => (r > 0.04 * Math.min(w, h, d) ? new THREE.RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)) : new THREE.BoxGeometry(w, h, d)).translate(0, h / 2, 0);
  return g;
}
/** Cylinder with bevelled ends. r2: top radius. */
export const cyl = (r, h, { b = 0.03, seg = 40, r2 = r, n = 3 } = {}) => lathe([[0, 0], [r, 0, b], [r2, h, b], [0, h]], { seg, n });
export const ball = (r, seg = 32) => { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.6)); g.low = () => new THREE.SphereGeometry(r, 10, 7); return g; };

/** A round bar along points [[x, y, z], ...]. bend: corner radius. closed: a loop. */
export function tube(pts, r = 0.05, { bend = 0.2, n = 6, radial = 14, closed = false, caps = true, low = true } = {}) {
  const V = pts.map(p => new THREE.Vector3(...p)), path = [];
  for (let i = 0; i < V.length; i++) { const p = V[i], a = V[(i + V.length - 1) % V.length], b = V[(i + 1) % V.length]; if ((!closed && (i === 0 || i === V.length - 1)) || !bend) { path.push(p.clone()); continue; }
    const d1 = a.clone().sub(p), d2 = b.clone().sub(p), t = Math.min(bend, d1.length() * 0.49, d2.length() * 0.49), s = p.clone().add(d1.normalize().multiplyScalar(t)),
      e = p.clone().add(d2.normalize().multiplyScalar(t));
    for (let j = 0; j <= n; j++) {
      const f = j / n, g = 1 - f; path.push(new THREE.Vector3().addScaledVector(s, g * g).addScaledVector(p, 2 * g * f).addScaledVector(e, f * f));
    } }
  const pos = [], nor = [], uv = [], idx = [], m = path.length,
    T = path.map((p, i) => {
      const a = closed ? path[(i + m - 1) % m] : path[Math.max(0, i - 1)], b = closed ? path[(i + 1) % m] : path[Math.min(m - 1, i + 1)];
      return b.clone().sub(a).normalize();
    });
  let N = new THREE.Vector3(0, 1, 0); if (Math.abs(T[0].y) > 0.9) N.set(1, 0, 0); N.addScaledVector(T[0], -N.dot(T[0])).normalize(); let len = 0;
  const ring = (c, nn, bb, rr, tn, k) => {
    for (let j = 0; j <= radial; j++) {
      const a = TAU * j / radial, q = nn.clone().multiplyScalar(Math.cos(a)).addScaledVector(bb, Math.sin(a)); pos.push(c.x + q.x * rr, c.y + q.y * rr, c.z + q.z * rr);
      if (tn) q.multiplyScalar(Math.sqrt(Math.max(0, 1 - k * k))).addScaledVector(tn, k); nor.push(q.x, q.y, q.z); uv.push(j / radial, len);
    }
  };
  const cap = (c, t, nn, bb, sg) => {
    for (let k = 1; k <= 3; k++) {
      const a = k / 3 * Math.PI / 2; ring(c.clone().addScaledVector(t, sg * r * 0.9 * Math.sin(a)), nn, bb, r * Math.cos(a), t.clone().multiplyScalar(sg), Math.sin(a));
    }
  };
  const frames = [];
  for (let i = 0; i < m; i++) {
    N.addScaledVector(T[i], -N.dot(T[i])).normalize(); frames.push([N.clone(), T[i].clone().cross(N)]); if (i) len += path[i].distanceTo(path[i - 1]);
    ring(path[i], ...frames[i], r);
  }
  if (closed) ring(path[0], ...frames[0], r); const w = radial + 1, rows = m + (closed ? 1 : 0);
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < radial; j++) { const a = i * w + j; idx.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
  if (!closed && caps) for (const [i, sg] of [[0, -1], [m - 1, 1]]) {
    const b0 = i * w, b1 = pos.length / 3; cap(path[i], T[i], ...frames[i], sg);
    for (let k = 0; k < 3; k++) for (let j = 0; j < radial; j++) {
      const a = (k ? b1 + (k - 1) * w : b0) + j, q = b1 + k * w + j; idx.push(a, a + 1, q + 1, a, q + 1, q);
    }
  }
  const g = geometry(pos, nor, uv, idx); if (low) g.low = () => tube(pts, r, { bend, n: 2, radial: 5, closed, caps: false, low: false }); return g;
}

/** A thin sheet of paper, w by d, whose height is fn(u, v) with u, v from 0 to 1 (v = 0 is the far edge). */
export function sheet(w, d, fn = () => 0, { nu = 20, nv = 12, t = 0.008, low = true } = {}) {
  const pos = [], nor = [], uv = [], idx = [], e = 1e-3, H = (u, v) => fn(Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))), rows = nu + 1;
  for (const side of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, hx = (H(u + e, v) - H(u - e, v)) / (2 * e * w), hz = (H(u, v + e) - H(u, v - e)) / (2 * e * d), l = Math.hypot(hx, 1, hz);
    pos.push((u - 0.5) * w, H(u, v) + (side > 0 ? t : 0), (v - 0.5) * d); nor.push(-hx / l * side, side / l, -hz / l * side); uv.push(u, 1 - v);
  }
  const S = rows * (nv + 1);
  for (const o of [0, S]) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = o + j * rows + i; idx.push(a, a + 1, a + rows + 1, a, a + rows + 1, a + rows);
  }
  const edge = (a, b, n) => {
    const k = pos.length / 3;
    for (const q of [a, b, a + S, b + S]) { pos.push(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]); nor.push(...n); uv.push(uv[q * 2], uv[q * 2 + 1]); }
    idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
  };
  for (let i = 0; i < nu; i++) { edge(i, i + 1, [0, 0, -1]); edge(nv * rows + i, nv * rows + i + 1, [0, 0, 1]); }
  for (let j = 0; j < nv; j++) { edge(j * rows, (j + 1) * rows, [-1, 0, 0]); edge(j * rows + nu, (j + 1) * rows + nu, [1, 0, 0]); }
  const g = geometry(pos, nor, uv, idx); if (low) g.low = () => sheet(w, d, fn, { nu: 4, nv: 2, t: 0, low: false }); return g;
}

// ------------------------------------------------------------------ drawings
/** A canvas w by h with draw(ctx, w, h) on it. */
export function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); draw(x, w, h); return c;
}
/** A drawing as paint: clear where the prop's own colour shows. */
export function canvasTex(w, h, draw, { aniso = 8, premul = false } = {}) {
  const t = new THREE.CanvasTexture(canvas(w, h, draw)); if (premul) t.premultiplyAlpha = true; else t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
/** A drawing as embossing: white is raised, black is the surface. blur rounds the shoulders, in px. Red and green hold the slope, blue the shade in the corners, alpha the drawing itself. */
export function relief(w, h, draw, { blur = 3, depth = 1 } = {}) {
  const src = canvas(w, h, (x, W, H) => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = x.strokeStyle = '#fff'; draw(x, W, H); }),
    soft = b => canvas(w, h, x => { x.filter = `blur(${b}px)`; x.drawImage(src, 0, 0); }).getContext('2d').getImageData(0, 0, w, h).data, A = soft(blur),
    B = soft(blur * 4), M = src.getContext('2d').getImageData(0, 0, w, h).data, out = new Uint8Array(w * h * 4), k = depth * blur * 1.35 / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, l = A[(y * w + Math.max(0, x - 1)) * 4], r = A[(y * w + Math.min(w - 1, x + 1)) * 4], u = A[(Math.max(0, y - 1) * w + x) * 4],
      d = A[(Math.min(h - 1, y + 1) * w + x) * 4], j = ((h - 1 - y) * w + x) * 4;
    out[j] = Math.max(0, Math.min(255, 128 - (r - l) * k * 64)); out[j + 1] = Math.max(0, Math.min(255, 128 + (d - u) * k * 64));
    out[j + 2] = 255 - Math.max(0, Math.min(150, (B[i * 4] - A[i * 4]) * 1.5 * Math.min(1, depth))); out[j + 3] = M[i * 4];
  }
  const t = new THREE.DataTexture(out, w, h, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** Everything drawn in white by draw(ctx, w, h), as outlines with holes: [{ outer: [[x, y]], holes }]. y points up. tol: how far a point may stray, in px. */
export function contours(w, h, draw, { tol = 0.45, min = 30 } = {}) {
  const d = canvas(w, h, (x, W, H) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = x.strokeStyle = '#fff'; draw(x, W, H);
  }).getContext('2d').getImageData(0, 0, w, h).data,
    v = new Float64Array(w * h);
  for (let i = 0; i < v.length; i++) v[i] = d[i * 4];
  const thin = ring => simplify(ring.slice(0, -1).map(([x, y]) => [x, h - y]), tol);
  return d3.contours().size([w, h]).thresholds([127])(v)[0].coordinates.map(poly => poly.map(thin).filter(q => q.length > 2 && Math.abs(area(q)) > min)).filter(q => q.length).map(([o, ...hs]) => ({ outer: ccw(o), holes: hs.map(cw) }));
}

// ------------------------------------------------------------------ painting
/** How a surface takes the light. wood grain runs along x, y or z. */
export const FINISH = { clay: 0, paint: 1, metal: 2, paper: 3, screen: 4, woodx: 5, woody: 6, woodz: 7 };
const V4 = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion();
/** Move, turn (degrees) and scale a shape in place. */
export function put(g, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) {
  E.set(...rot.map(rad)); const s = Array.isArray(scale) ? scale : [scale, scale, scale];
  V4.compose(new THREE.Vector3(...pos), Q.setFromEuler(E), new THREE.Vector3(...s)); g.at = V4.clone().multiply(g.at || new THREE.Matrix4()); g.applyMatrix4(V4);
  return g;
}

/** A detail too small to throw a shadow worth drawing 80 times. */
export const tiny = g => { g.low = false; return g; };
/** Stand a flat prism upright: its plan faces the viewer, its thickness comes towards them. */
export const up = (g, at = {}) => put(put(g, { rot: [90, 0, 0] }), at);

/** Collects shapes into one mesh, so that a prop is drawn in one go. add(shape, paint, finish, { pos, rot, scale }); paint is a palette slot (0 to 3) or a THREE.Color. */
export class Build {
  constructor() { this.parts = []; this.lows = []; }
  add(g, paint = 0, finish = 'clay', at) {
    if (at) put(g, at); const f = FINISH[finish] * 2, q = typeof paint !== 'number' ? [paint.r, paint.g, paint.b, f + 1] : [paint, 0, 0, f];
    const coat = (o, list, keys) => {
      if (!o.index) o.setIndex([...Array(o.attributes.position.count).keys()]); const n = o.attributes.position.count, c = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) c.set(q, i * 4); o.setAttribute('aCol', new THREE.BufferAttribute(c, 4));
      list.push({ i: o.index.array, n, a: Object.fromEntries(keys.map(k => [k, o.attributes[k].array])) });
    };
    let l = g; if (g.low) { l = g.low(); if (g.at) l.applyMatrix4(g.at); } coat(g, this.parts, ['position', 'normal', 'uv', 'aCol']); if (g.low === false) return this;
    if (l === g) this.lows.push(this.parts.at(-1)); else coat(l, this.lows, ['position', 'aCol']); return this;
  }
  geometry() {
    const join = (list, sizes) => {
      const g = new THREE.BufferGeometry(), v = list.reduce((a, p) => a + p.n, 0),
        I = new (v > 65535 ? Uint32Array : Uint16Array)(list.reduce((a, p) => a + p.i.length, 0));
      for (const [k, s] of Object.entries(sizes)) {
        const a = new Float32Array(v * s); let o = 0; for (const p of list) { a.set(p.a[k], o); o += p.n * s; } g.setAttribute(k, new THREE.BufferAttribute(a, s));
      }
      let o = 0, b = 0; for (const p of list) { for (let i = 0; i < p.i.length; i++) I[o + i] = p.i[i] + b; o += p.i.length; b += p.n; }
      g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
    };
    const g = join(this.parts, { position: 3, normal: 3, uv: 2, aCol: 4 }); g.low = join(this.lows, { position: 3, aCol: 4 }); g.computeBoundingBox();
    g.computeBoundingSphere(); this.parts = []; this.lows = []; return g;
  }
}
