import { fileURLToPath } from 'node:url';
export default { url: 'file://' + fileURLToPath(new URL('./todo.html', import.meta.url)), title: 'invoice-desk.local', viewport: [1280, 720], async run(r) { await r.snap('start'); await r.type('#t', 'Email Priya the receipt', 'write'); await r.click('#b', 'add'); await r.mark('li:last-child', 'new'); await r.scroll(600, 'down'); } };
