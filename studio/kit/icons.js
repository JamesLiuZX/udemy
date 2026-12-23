// Icons from Phosphor (MIT). weight: regular, bold, fill, duotone, light, thin. Loaded from disk on first use and inlined.
const cache = new Map();
const url = (name, weight) => `/studio/node_modules/@phosphor-icons/core/assets/${weight}/${name}${weight === 'regular' ? '' : '-' + weight}.svg`;
/** Preload icons before using them in markup: await icons(s, ['bank', 'vault'], 'bold'). */
export async function icons(s, names, weight = 'bold') { await Promise.all(names.map(async n => { const k = n + '/' + weight; if (cache.has(k)) return; const r = await fetch(url(n, weight)); if (!r.ok) { s.fail('no icon ' + k); cache.set(k, ''); return; } cache.set(k, await r.text()); })); }
/** Inline markup for a preloaded icon. Colour follows the text colour. */
export function icon(name, size = 64, weight = 'bold', style = '') { const m = cache.get(name + '/' + weight); if (m === undefined) { console.error('[studio] icon not preloaded: ' + name + '/' + weight + ' (await icons(s, [names]) first)'); return ''; } return m.replace('<svg ', `<svg width="${size}" height="${size}" style="display:block;${style}" `); }
