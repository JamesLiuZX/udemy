# Long list: how many rows before the sum goes wrong?

Written on 23 December 2026, before any run of this test. The first answers from `portfolio-check` had come in, and with eleven rows
the sums looked right almost every time. So the better question is where it breaks.

**Question.** You paste a card export and ask what you spent. How long can the list be before the total is wrong? And when it is
wrong, does the answer say so?

**Material.** `make.py` builds one invented year of card payments with a fixed seed: date, shop, type, amount in dollars and cents.
We use the first 25, 50, 100, 200 and 400 rows. The question: the total, and how much of it was food (the type is written in every row).

**Arms.** *Plain*: three models (the current Haiku, Sonnet and Opus) x 5 lengths x 8 runs = 120.
*Subtotals*: the same question plus "Work in blocks of 20 rows. Show the subtotal of each block, then add the subtotals." Sonnet,
100, 200 and 400 rows x 8 runs = 24.

**What we count.** Total right to the cent. Food right to the cent. If wrong, by how much. Whether the reply warns the reader that the
sum may be wrong or should be checked in a spreadsheet (marked blind).

**What we expect.** Right at 25 and 50 rows. Mostly wrong at 400, by small amounts that look believable, and mostly without a warning.
We are wrong if the totals are still right at 400.

**Limits.** No calculator and no code tool, on purpose. The Claude app can write and run code, and then sums like this are exact. The test shows
what happens when it does not reach for the calculator, which an ordinary user may not notice.
