// Every word and number of a real paper that this lecture puts on the screen, in one place, so that it can be checked against script.md.
// S1 to S7 and T1 are the sources named there. Quotations are letter for letter, read again in the white paper and in the notices on 24 December 2026.
const day = d => Date.parse(d + 'T00:00:00Z') / 864e5;

export const SMALL = "Drawn for teaching. Words: StablR Ltd's own papers, read 24 December 2026.";
export const RISK = 'Education only. High risk: you can lose everything you put in, and there may be nobody who has to pay you back.';
export const MADE = 'Made up for teaching. No real firm, person or product.';

/** S1: the white paper. */
export const PAPER = { head: ['StablR Euro, white paper, version 3.2', '2 December 2025'], short: 'Version 3.2, 2 December 2025', pages: 58, token: 'StablR Euro', firm: 'StablR Ltd', state: 'Malta' };
export const SAYS = {
  claim: ['shall grant its holders\na <em>claim</em> on the <u>issuer</u>', 'p. 4'],
  issuer: [['Name of Issuer', 'StablR Ltd.'], ['Legal Form', 'Limited Liability Company'], ['Home Member State', 'Malta']], issuerPage: 'p. 8',
  par: ['at any time and at <em>par value</em>', 'p. 4'], fee: 'shall not charge any redemption charges', hours: 'within twenty-four (24) hours',
  temporary: ['<em>Temporary</em> suspension of reserves', 'p. 27'], stop: ['will be handled on a <em>case-by-case</em> basis', 'p. 28'],
  scheme: ['not covered by the\ndeposit <em>guarantee</em> scheme', 'p. 3'], apart: ['held in segregated accounts', 'p. 30'], queue: ['upon a decision by the competent authority', 'p. 28'],
};
/** The three claims of the slide, with the pages on which the paper makes them: licence of 30 June 2024, "fully backed", "within twenty-four (24) hours". */
export const SLIDE = [['Licensed', 'p. 15'], ['Backed 1 to 1', 'p. 27'], ['Paid in 24 hours', 'p. 4']];
/** T1, and for each word the pages of its hits, counted in the PDF of S1 on 24 December 2026 (pdftotext and pypdf agree). */
export const HITS = { claim: [4, 4, 10, 29, 30], 'name of issuer': [8], suspen: [27, 28, 28], guarantee: [3, 27, 27, 31], redemption: [[4, 6], [5, 2], [6, 1], [20, 1], [26, 3], [27, 4], [28, 13], [30, 1], [32, 1], [45, 3], [46, 1], [47, 1], [50, 1]].flatMap(([p, n]) => Array(n).fill(p)), 'how long': [] };
export const hits = w => `${HITS[w].length} ${HITS[w].length === 1 ? 'hit' : 'hits'}`;

/** S3 and S7: redemption stopped on Sunday 24 May 2026, still stopped on 17 December 2026. */
export const SHUT_DAYS = day('2026-12-17') - day('2026-05-24');
/** S4 to S7: what each notice says about redemption. */
export const NOTICES = [['25 August 2026', 'temporarily'], ['19 October 2026', 'temporarily'], ['6 November 2026', 'temporarily'], ['17 December 2026', '']];
/** S4, about the assets behind the tokens that were paid for: "these safeguarded assets were not affected by the incident and remain intact". */
export const INTACT = ['25 August 2026', 'remain', 'intact'];
export const COURT = 'Application to wind up, 6 November 2026', MADE_TOKENS = '6.41 million euro tokens and 14.33 million dollar tokens, StablR, 25 August 2026';

/** S2: the EU's register of e-money token issuers. The length of each name in its order, and the row of StablR Ltd (docs/research-2026-12/data/13-mica-emt-issuers.csv). */
export const REGISTER = { head: 'EU register, file of 22 December 2026', from: "Drafted using material downloaded from ESMA's website", names: [22, 13, 14, 24, 36, 24, 6, 12, 9, 14, 12, 15, 13, 19, 26, 20, 11, 10, 15, 25, 20, 14, 12, 20, 16, 69], row: 18 };

/** Made up: the press release and the terms in the folder of this lecture (practice.md). */
export const DUNLIN = { name: 'Dunlin Dollar', head: ['Dunlin Money', '1 December 2026'], title: 'Dunlin Money brings the dollar into the weekend', line: 'With the Dunlin Dollar, your money is <em>fully protected</em>.', word: 'fully protected', terms: ['What a Dunlin Dollar is', 'Getting Dunlin Dollars, and handing them back', 'What we may do', 'If something goes wrong'], version: 'Version 7, 3 November 2026' };
