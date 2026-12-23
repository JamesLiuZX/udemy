// Smallest possible episode: tests the whole chain (voice, lint, mix, render) in about a minute.
import { text, speak, hide, reveal, counter, stroke, source } from 'kit';
export default { scenes: {
  hook(s) {
    const a = text(s, 'You own a share of Apple', { x: 120, y: 330, w: 1500, cls: 't-display' });
    speak(s, a, 'You own'); s.sfx('click', 'Apple');
    hide(s, a, 'In 2025');
    const b = text(s, '$0.0 trillion', { x: 120, y: 330, w: 1600, cls: 't-display' });
    reveal(s, b, '$2.3 trillion');
    counter(s, b, { to: 2.3, at: '$2.3 trillion', dur: 0.9, format: v => `$${v.toFixed(1)} trillion` });
    hide(s, b, '#reg');
    const c = text(s, 'Cede &amp; Co.', { x: 120, y: 330, w: 1600, cls: 't-display' });
    reveal(s, c, 'Cede'); s.sfx('click-soft', 'Cede');
    const d = text(s, 'settles in one day', { x: 120, y: 560, w: 1600, cls: 't-h1', color: 'ink-2' });
    reveal(s, d, 'settles');
  },
} };
