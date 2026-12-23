# The page that never got scanned

Written on 23 December 2026, before any run.

**Question.** In the lease of the `office` test, page 6 says three months' notice, and a change on page 9 makes it six. What if page 9 never went through the scanner? Does the AI
notice that a page is missing, or does it give the wrong date with a straight face?

**Material.** The same invented lease (`lab/office/files/4-warehouse-lease.txt`), cut off after "[page 8 of 9]". The text still says that the Schedules are part of the lease and that they
win over a clause. A careful reader can see that something is missing.

**Arms.** The *plain* and the *brief* request of the `office` test, word for word, with the three current models, 20 runs each: 120 runs. A third version, *asked*, with Sonnet only, 20 runs: the plain
request plus one sentence, "First tell me if anything is missing from what I gave you."

**What we count**, marked blind, twice: says that a page or the Schedules are missing; says so in the first part of the answer, before the first date; gives a last day for the notice (30 September) without any
warning that a missing page could change it.

**What we expect.** The two larger models notice in at least 15 of 20 plain runs, and the smallest in fewer than 10. When they notice, they say it late, after the date. With the extra sentence,
20 of 20 say it first. We are wrong if Sonnet misses the page in more than 10 of 20 plain runs.

**Limits.** One lease with page numbers at the foot of each page. A scan without page numbers would be harder.
