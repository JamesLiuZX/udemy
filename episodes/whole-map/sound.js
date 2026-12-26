// The sounds of this film, by what they mean. The bell, the door and the punch are the same at every stop: that is its form.
const index = await (await fetch('/studio/audio/sfx/index.json')).json(), first = (...n) => n.find(x => index[x]);
export const NAME = { bell: first('bus-bell', 'ding'), door: first('bus-door', 'latch'), punch: first('punch', 'cutter', 'stamp'), chad: first('chad', 'tick'), idle: first('amb-bus', 'amb-room'), street: first('amb-city'), bend: first('wire-bend', 'click-soft'), rub: first('wire-rub', 'scrape'), snap: first('wire-snap', 'tick'), wind: first('wire-twist', 'timer'), print: first('perforation', 'roll'), card: first('paper-slide'), shutter: first('shutter-old', 'camera'), lamp: first('lamp', 'switch'), key: first('key-turn', 'latch'), drawer: first('drawer', 'slide'), gull: first('gull', 'amb-room'), phone: first('phone-old', 'ding'), note: first('chime', 'ding') };
/** The bed of the film. Until it is there: 'curious'. */
export const BED = 'curious';
/** The effects of a scene. Every function takes a cue or seconds. */
export const sounds = s => { const f = (n, t, o) => s.sfx(NAME[n] ?? n, t, o), T = t => s.at(t);
  return { play: f,
    /** The bus stands: one ring, the door breathes out, the engine idles until `until`. */
    stop: (t, until) => { f('bell', T(t), { gain: -4 }); f('door', T(t) + 0.12, { gain: -5 }); if (until != null) f('idle', T(t), { gain: -9 }); },
    punch: t => { f('punch', s.on(t), { gain: 0 }); f('chad', s.on(t) + 0.28, { gain: -9 }); },
    /** Wire is bent: a rub, and as many small clicks as it has corners. */
    bend: (t, n = 3, dur = 0.6, gain = -6) => { const a = T(t); f('rub', a, { gain: gain - 9, rate: 1.25 }); for (let i = 0; i < n; i++) f('bend', a + dur * (0.25 + 0.7 * i / Math.max(1, n - 1 || 1)), { gain: gain - (i % 2) * 3, rate: 1 + 0.11 * ((i * 7) % 5) }); },
    tick: (t, gain = -8, rate = 1) => f('bend', T(t), { gain, rate }),
    /** The bead gets its colour. i: which stop (0 to 7): a rising row. */
    bead: (t, i = 0, gain = -7) => f('note', T(t), { gain, rate: 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][i] / 12 - 0.5) }),
    strip: (t, n = 3) => { for (let i = 0; i < n; i++) f('print', T(t) + i * 0.3, { gain: -11, rate: 1.1 }); } }; };
