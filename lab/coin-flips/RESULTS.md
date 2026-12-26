# Fifty coins: what came out

No AI in this one. A program flips coins, and the coins play at being fund managers. Every "manager" wins or loses 1% on every trading day, and a fair coin decides which. Nobody has any skill. After one year of 252 days we pick the best. Then we watch what the best one does in the year after.

The rules stood in the program before the first run (`run.py`). The table shows 2,000 repeats for each row. The numbers are the middle ones: half of the repeats came out higher, half lower.

| How many coins | The best one after year one | The same one in the year after | It loses money in the year after | Coins that made more than 20% in year one |
| --- | --- | --- | --- | --- |
| 10 | +25.5% | -1.25% | in 52% of the repeats | 1.2 |
| 50 | **+38.7%** | **-1.25%** | in 54% | 5.7 |
| 500 | +59.6% | -1.25% | in 53% | 57.8 |

## What we can say

- **Ask fifty coins, and one of them looks brilliant.** Nearly 39% in a year, with no idea of anything.
- **Ask more coins, and the best one looks better still.** The number at the top of a list tells you how long the list was.
- **The year after, the best one is a coin again.** Its middling result is just below zero, whatever it did before.
- Picking the best five instead of the best one doesn't help. Of fifty, the top five made +29.4% together in year one, and -0.3% in the year after.

Why -1.25% and not zero? A gain of 1% and a loss of 1% don't cancel out: 1.01 times 0.99 is a little less than one. Over 252 days that adds up.

**Were we right?** Yes. This is a sum, and other people have done it before us. We ran it so that we could draw it.

## What it does not say

Real managers are not coins. Some may well have skill. The test only shows how good pure luck looks when many people try at once, and that one good year is no proof of anything else.

The run that we draw is number 2027, chosen in advance and not because it looked nice.

Files: `run.py`, `results.json`.
