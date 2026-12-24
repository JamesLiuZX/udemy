// What an amount really is: mass, volume, height and count from published figures, so that a set can be true and a caption can say what it used.
// Pure numbers, no picture: trueScale3d() in ../stage3d.js builds the set from them.

/** kg per cubic metre at room temperature. Metals: CRC Handbook of Chemistry and Physics. Steel and concrete: usual design values. */
export const DENSITY = {
  gold: 19300, silver: 10500, platinum: 21500, copper: 8960, aluminium: 2700, lithium: 534, uranium: 19100, nickel: 8900, cobalt: 8860, steel: 7850, concrete: 2400,
  water: 1000
};
/** Sheets, in mm and g. usd: every US note is 6.14 x 2.61 x 0.0043 inches and weighs about 1 g (Bureau of Engraving and Printing). a4: 80 g office paper, whose makers give 98 to 104 microns. */
export const SHEET = { usd: { w: 155.956, d: 66.294, t: 0.10922, g: 1, strap: 100, name: 'US note,' }, a4: { w: 210, d: 297, t: 0.1, g: 4.99, strap: 500, name: 'A4 sheet of 80 g paper,' } };
export const PALLET = { w: 1.219, d: 1.016, base: 0.14, cols: 7, rows: 15 };                    // the 48 by 40 inch pallet; one US note lies 7 times across it and 15 times deep
export const PERSON = 1.75, BARREL = 158.987, FLOOR = 3;                                       // metres, litres, metres per storey

const sig = (v, n = 3) => {
  const k = 10 ** Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v) || 1))), q = Math.round(v * k) / k;
  return (Math.abs(q) >= 1000 ? Math.round(q) : q).toLocaleString('en-GB', { maximumFractionDigits: 6 });
};
/** 22.4 m, 37.3 cm, 1.09 km */
export const metres = m => (m >= 1000 ? sig(m / 1000) + ' km' : m >= 1 ? sig(m) + ' m' : m >= 0.01 ? sig(m * 100) + ' cm' : sig(m * 1000, 2) + ' mm');
export const mass = kg => (kg >= 1e9 ? big(kg / 1000) + ' tonnes' : kg >= 1000 ? sig(kg / 1000, kg >= 1e6 ? 6 : 3) + (kg === 1000 ? ' tonne' : ' tonnes') : kg >= 1 ? sig(kg) + ' kg' : sig(kg * 1000) + ' g');
export const volume = v => (v >= 1e6 ? big(v) + ' cubic metres' : v >= 1 ? sig(v, v >= 1000 ? 5 : 3) + (v === 1 ? ' cubic metre' : ' cubic metres') : sig(v * 1000) + (Math.round(v * 1e6) === 1000 ? ' litre' : ' litres'));
/** 1 billion, 250 million, 12,500 */
export const big = n => {
  for (const [k, w] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (n >= k) return sig(n / k, 4) + ' ' + w;
  return n.toLocaleString('en-GB', { maximumFractionDigits: 2 });
};

/** The figures behind a set.
 *    { of: 'gold', kg | tonnes | litres | m3 | barrels, density }     a solid cube. density: your own, for anything not in DENSITY
 *    { of: 'notes', amount, note: 100, currency: 'dollars', sheet }   bank notes: one stack, or pallets when that is higher than `tall` (4 m)
 *    { of: 'paper', pages | sheets, sides: 2, sheet }                 printed pages: one stack
 *  Gives { kind: 'cube' | 'stack' | 'pallets', kg, m3, count, w, h, d (metres), size (words), caption, basis, ... } */
export function measureUp({ of = 'gold', kg, tonnes, litres, m3, barrels, density, amount, note = 100, currency = 'dollars', pages, sheets, sides = 2, sheet, tall = 4 } = {}) {
  if (of === 'notes' || of === 'paper') {
    const S = { ...SHEET[of === 'notes' ? 'usd' : 'a4'], ...sheet }, count = Math.ceil(of === 'notes' ? amount / note : sheets ?? pages / sides),
      one = S.w * S.d * S.t / 1e9, high = count * S.t / 1000, f = { of, count, kg: count * S.g / 1000, m3: count * one, stack: high, sheet: S };
    if (!(count > 0)) throw new Error(`trueScale3d: ${of} needs an amount above zero`);
    const what = of === 'notes' ? `${big(amount)} ${currency} in ${note} ${currency.replace(/s$/, '')} notes` : pages ? `${big(pages)} pages` : `${big(count)} sheets of paper`,
      basis = `${S.name} ${sig(S.w)} x ${sig(S.d)} mm, ${sig(S.t)} mm thick, about ${sig(S.g)} g`;
    if (of === 'paper' || high <= tall) return {
      ...f, kind: 'stack', w: S.w / 1000, d: S.d / 1000, h: high, size: metres(high),
      caption: `${what}: ${of === 'paper' && !pages ? '' : big(count) + (of === 'notes' ? ' notes, ' : ' sheets, ')}${metres(high)} high, ${mass(f.kg)}`, basis
    };
    const per = PALLET.cols * PALLET.rows, load = 1e6 / per * S.t / 1000, pallets = Math.ceil(count / 1e6 - 1e-9), up = pallets > 40 ? 2 : 1,
      spots = Math.ceil(pallets / up), cols = Math.min(spots, Math.ceil(Math.sqrt(spots * 1.9))), rows = Math.ceil(spots / cols), gap = 0.12;
    return {
      ...f, kind: 'pallets', pallets, up, cols, rows, gap, load, w: cols * (PALLET.w + gap) - gap, d: rows * (PALLET.d + gap) - gap, h: up * (load + PALLET.base),
      size: metres(up * (load + PALLET.base)), caption: `${what}: ${big(pallets)} pallet${pallets > 1 ? 's' : ''}, ${mass(f.kg)}`,
      basis: basis + `; 1 million notes on a pallet of 1.22 x 1.02 m${up > 1 ? ', stacked two high' : ''}`
    };
  }
  const D = density ?? DENSITY[of], V = m3 ?? (litres !== undefined ? litres / 1000 : barrels !== undefined ? barrels * BARREL / 1000 : (kg ?? tonnes * 1000) / D),
    M = kg ?? (tonnes !== undefined ? tonnes * 1000 : D ? V * D : undefined), side = Math.cbrt(V), byMass = kg !== undefined || tonnes !== undefined;
  if (!(V > 0)) throw new Error(`trueScale3d: ${D ? 'give kg, tonnes, litres, m3 or barrels' : `no density for "${of}", pass density in kg per cubic metre`}`);
  return {
    of, kind: 'cube', kg: M, m3: V, side, w: side, h: side, d: side, density: D, size: metres(side),
    caption: `${byMass ? mass(M) : barrels !== undefined ? big(barrels) + ' barrels' : volume(V)} of ${of}: a cube ${metres(side)} on each side`,
    basis: byMass ? `Density ${sig(D, 5)} kg per cubic metre, ${volume(V)}` : barrels !== undefined ? `1 barrel is 159 litres, ${volume(V)}` : volume(V)
  };
}
