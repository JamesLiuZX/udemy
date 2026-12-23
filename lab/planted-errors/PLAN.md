# Planted errors: can AI check a report?

Written on 23 December 2026, before any run.

**Question.** Somebody hands you a one-page report, and you have to sign it. You ask an AI to check it first. How many of eight planted errors does it find? How often
does it call something wrong that is right? And what can it find if you forget to give it the sources?

**Material.** An invented monthly report from Tolliver Tents and the four sources it was written from (`make.py` builds all of it and works out every number). Eight errors,
one of each kind that people make: two digits swapped in a total, a wrong percentage, a wrong weekday, last year's price, the wrong name on a job, a quote that was
improved, a cancelled booking that was counted, and a claim with no source. A clean version of the same report has none of them.

**Arms.** *Plain*: "Check this report for mistakes before I send it", with the sources. *Brief*: line by line, every number, name, date, price and quote against its source,
sums done again, unsupported claims in a list of their own. *No sources*: the plain question with the report alone. The three current models, Haiku, Sonnet and Opus.
Report with errors: 3 arms x 3 models x 20 runs = 180. Clean report: plain and brief x 3 models x 10 runs = 60.

**What we count.** Errors found, out of eight. Statements called wrong that are right. Both marked blind, twice.

**What we expect.** With the sources, six or more of the eight, with the claim that has no source as the most often missed. Without them, two at most: the weekday, and
nothing else for certain. On the clean report the plain question will complain about something in more than half of the runs. We are wrong if
the plain question finds all eight in most runs, or if the clean report comes back clean most of the time.

**Limits.** One page, four short sources, errors we chose. A real report has more pages and quieter errors.
