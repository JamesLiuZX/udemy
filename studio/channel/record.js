// The studio's own record, read from the table in lab/README.md, so that a banner is never older than the tests.
// Each test: { name, answers, verdict: 'right' | 'partly' | 'wrong' }.
export const record = async () => {
  const rows = (await (await fetch('/lab/README.md')).text()).split('\n').filter(l => l.startsWith('| [`')).map(l => l.split('|').map(c => c.trim()));
  return rows.map(c => ({ name: c[1].match(/`(.+?)`/)[1], answers: +c[3].match(/[\d,]+/)[0].replace(/,/g, ''), verdict: /^yes/i.test(c[5]) ? 'right' : /^no\b/i.test(c[5]) ? 'wrong' : 'partly' }));
};
export const count = (all, v) => all.filter(x => x.verdict === v).length;
/** What may be seen of a banner, on a stage of 1920 x 1080: phones show SAFE, a computer the whole width at the height of SAFE, a television everything. */
export const SAFE = { x: 380, y: 381, w: 1160, h: 318 };
