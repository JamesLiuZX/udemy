// Makes assets/maps.json: the lower forty-eight states, Colorado and the Philippines as outlines for the print shop.
// Run: node episodes/ai-interview/map.mjs   (Natural Earth, public domain, from studio/assets)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const need = createRequire(new URL('../../studio/package.json', import.meta.url)), at = p => new URL(p, import.meta.url);
const { geoAlbers, geoMercator, geoPath, geoArea, geoCentroid } = await import(need.resolve('d3-geo')), { feature } = await import(need.resolve('topojson-client'));
const world = JSON.parse(readFileSync(at('../../studio/assets/countries-50m.json'))), land = id => feature(world, world.objects.countries.geometries.find(g => +g.id === id)).geometry, short = d => d.replace(/\d+\.\d+/g, n => (+n).toFixed(1).replace(/\.0$/, ''));
const parts = (g, keep) => ({ type: 'MultiPolygon', coordinates: (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).filter(keep) }), size = c => geoArea({ type: 'Polygon', coordinates: c }) * 6371 ** 2;
// the states without Alaska and Hawaii, without islands that would only be crumbs in a print
const states = parts(land(840), c => { const [x, y] = geoCentroid({ type: 'Polygon', coordinates: c }); return x > -126 && x < -66 && y > 24 && y < 50 && size(c) > 900; });
const usa = geoAlbers().fitExtent([[0, 0], [1500, 930]], states), box = (a, b, c, d, n = 24) => { const p = [], go = (x0, y0, x1, y1) => { for (let i = 0; i < n; i++) p.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); }; go(a, b, a, d); go(a, d, c, d); go(c, d, c, b); go(c, b, a, b); p.push([a, b]); return { type: 'LineString', coordinates: p }; };
const colorado = box(-109.05, 37, -102.05, 41), islands = parts(land(608), c => size(c) > 150), ph = geoMercator().fitExtent([[0, 0], [760, 1000]], islands);
const cut = (proj, g) => { const p = geoPath(proj), [[x0, y0], [x1, y1]] = p.bounds(g); return { d: short(p(g)), x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) }; };
const out = { from: 'Natural Earth, 1:50m, public domain (studio/assets/countries-50m.json). Colorado: 37 to 41 north, 102.05 to 109.05 west.', usa: cut(usa, states), colorado: cut(usa, colorado), philippines: cut(ph, islands) };
writeFileSync(at('./assets/maps.json'), JSON.stringify(out)); for (const k of ['usa', 'colorado', 'philippines']) console.log(k, out[k].d.length, out[k].x, out[k].y, out[k].w, out[k].h);
