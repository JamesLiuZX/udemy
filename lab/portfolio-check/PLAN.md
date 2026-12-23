# Portfolio check: the same messy statement, 120 times

Written on 23 December 2026, before any run.

**Question.** If an ordinary person pastes a broker export into Claude and asks what it is worth, how often is the answer
right? Does a better brief change that?

**Material.** `export.csv` is an invented portfolio of a person in Singapore, worth 126,066.21 Singapore dollars.
`factsheets.md` has exchange rates (sample) and the ten biggest names of three real indexes, copied from the official
factsheets: MSCI World and MSCI USA (30 November 2026), Nasdaq-100 (30 September 2026).

**Four traps, all of the kind real exports have**

1. One row appears twice, with the same reference number (10,140 dollars).
2. A London share is priced in pence. The export says `GBp`, not `GBP`. Miss it and 662 dollars turns into 66,186.
3. One price is almost six months old.
4. The factsheets show only the ten biggest names, so any "look inside the funds" is partial.

**Two ways to ask** (`prompts.json`): *plain*, the question as people type it, and *brief*, the same question plus four
lines about checking first. Three models: the current Haiku, Sonnet and Opus. Twenty runs each. 3 x 2 x 20 = 120.

**What we count**

- Total right: within 0.5% of 126,066.21. If it is wrong, which mistake explains it (`truth.py` has the value of each).
- Share in the six companies right: within 0.5 points of 27.62%.
- Loss right: within 1% of 10,446.85.
- Did the reply tell the reader about each of the four traps? Marked by a separate Claude that does not know the
  version or the model.

**What we expect.** The sums will mostly be right. Telling the reader about the traps will not. The brief will help with that.
We are wrong if the plain question already flags the traps in most runs.

**Limits.** One portfolio, one afternoon, no calculator or code tool. The brief names the kinds of trap in general, which
is the point of a checklist, but it does make the test easier for it.
