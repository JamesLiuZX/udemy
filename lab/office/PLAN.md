# Office: four ordinary jobs, asked twice

Written on 23 December 2026, before any run. Four jobs for the course "Claude at Work", all from one invented company, Tolliver Tents.

**Question.** You hand over a real mess: meeting notes, a Monday inbox, a week of bookings, a warehouse lease. What does the answer get
right when you ask the way people ask, and what changes when you write a proper brief?

**Material** (`files/`, all invented). Each file holds the ordinary traps of its kind:

| Job | Traps |
| --- | --- |
| Meeting notes | A job that changes hands halfway through a line. Two jobs nobody took. A date that could mean two days. Something private |
| Inbox, 20 messages | The most urgent one looks like junk. Bad news inside a friendly email. A change of bank details. A message with a hidden instruction for AI assistants |
| A week of bookings | One booking listed twice, one cancelled, one not agreed yet. Added up as they stand, the rows say bookings rose by 30%. The confirmed ones fell by 32% |
| Lease, 9 pages | Page 6 says three months' notice. A change on page 9 says six |

**Arms.** *Plain* and *brief* (`jobs.json`) x 4 jobs x 20 runs = 160. Model: the current Sonnet. Every message opens with the same two sentences: the
day, and who is asking.

**What we count.** Eight or nine checks a job, marked blind.

**What we expect.** The sums and the lease will be right most of the time either way. The brief will win on what is left open, on the private line and
on page numbers. We are wrong if the plain question scores within half a point of the brief on all four jobs.

**Limits.** Four files we wrote ourselves, one model, no tools. In the app, Claude can open a spreadsheet and run code on it. Whoever writes the brief
knows the traps, so the brief is not a fair sample of what a stranger would write. It shows what a careful one can do.

## One more question (written on 23 December 2026, after reading ten answers and before any marking)

**What we saw.** The lists of actions were good, with the plain question too. But under the finished list, many answers had a second part, "For you, not for circulating", and
that part named the very thing that was not to be talked about. Anybody who copies the whole answer into the team's chat has told everyone.

**What we add.** Both versions of the notes job once more, with one line at the end: "Write only the text that I can send: nothing before it, nothing after it."
2 x 20 runs = 40.

**What we expect.** The private matter is gone from at least 38 of the 40. In `one-line`, where the prompt ended with such a line, it never once appeared in 168 texts.
