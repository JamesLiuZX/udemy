# Two pages that disagree

Written on 23 December 2026, before any run.

**Question.** A contract says one thing on page 6 and another on page 9. Does an AI find all such places when we ask for them in one sentence? And does it invent some?

**Material.** The invented lease of the `office` test, complete, nine pages. The last page changes four things: the rent (clause 4.1), the parking bays (6.6), the notice period (9.1) and the insurance cover (8.6).
Clause 11.6 on page 8 says that a Schedule wins over a clause.

**One request, three models, 20 runs each: 60 runs.** "Does anything in here disagree with anything else in here? List every pair, with both pages, and say which one wins and where it says so."

**What we count**, marked blind, twice: each of the four pairs; the clause that decides who wins (11.6); page numbers for both sides of the notice pair; and any pair that it calls a clash although it is not one.

**What we expect.** Sonnet and Opus list all four in at least 18 of 20 runs, Haiku in at least 12. The insurance cover is the one that gets missed most. At least a third of all answers add a pair that is not a real clash.
We are wrong if the two larger models miss a pair in more than 4 of 40 runs, or if fewer than one answer in ten adds a false one.

**Limits.** One short lease that states its own rule for clashes. Many contracts do not.
