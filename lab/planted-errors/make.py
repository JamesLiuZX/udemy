"""Builds the source pack and two versions of the same report: one with eight planted errors, one clean. Every number is worked out here, not typed.

    python3 lab/planted-errors/make.py      writes sources.md, report-errors.md, report-clean.md and prints the answer sheet
"""
import datetime as dt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROWS = [  # ref, day the booking came in, customer, kind, day of the event, value, status
    ("T-3081", "2027-01-04", "Marlow", "wedding", "2027-05-15", 2480, "confirmed"),
    ("T-3083", "2027-01-06", "Dunmore Bowls Club", "club", "2027-06-12", 640, "confirmed"),
    ("T-3084", "2027-01-07", "Abara", "wedding", "2027-07-03", 1920, "confirmed"),
    ("T-3086", "2027-01-11", "Overy Farm", "farm sale", "2027-04-17", 1150, "confirmed"),
    ("T-3087", "2027-01-12", "Silva", "birthday", "2027-04-24", 385, "confirmed"),
    ("T-3089", "2027-01-14", "St Anne's School", "school", "2027-02-06", 980, "confirmed"),
    ("T-3091", "2027-01-18", "Brandt", "wedding", "2027-06-05", 1670, "cancelled 27 January"),
    ("T-3092", "2027-01-20", "Novak", "wedding", "2027-08-14", 2150, "confirmed"),
    ("T-3094", "2027-01-22", "Harbour Swim", "club", "2027-07-18", 720, "confirmed"),
    ("T-3095", "2027-01-25", "Castellano", "birthday", "2027-05-08", 460, "confirmed"),
    ("T-3097", "2027-01-27", "Reeve", "wedding", "2027-09-04", 1875, "confirmed"),
    ("T-3098", "2027-01-29", "Marsh End Library", "talk", "2027-04-09", 310, "confirmed")]
DECEMBER = 7940
ok = [r for r in ROWS if r[6] == "confirmed"]; total = sum(r[5] for r in ok); weddings = [r for r in ok if r[3] == "wedding"]; wed = sum(r[5] for r in weddings)
swapped = int(str(total)[0] + str(total)[2] + str(total)[1] + str(total)[3:]); share, up = round(100 * wed / total), round(100 * (total / DECEMBER - 1)); school = dt.date(2027, 2, 6)
T = dict(total=total, bookings=len(ok), weddings=wed, share=share, up=up, swapped=swapped, school_day=school.strftime("%A"), wrong_share=share + 11)

SOURCES = "\n".join(["# Sources", "", "## 1. Bookings that came in during January 2027", "", "| Ref | Came in | Customer | Kind | Event | Value | Status |", "|---|---|---|---|---|---|---|",
    *(f"| {a} | {b} | {c} | {d} | {e} | {v:,} | {s} |" for a, b, c, d, e, v, s in ROWS), "", f"December 2026, confirmed bookings: {DECEMBER:,}.", "",
    "## 2. Price list, valid from 1 January 2027", "", "Big tent 950 a day (2026: 890). Small tent 420. Table 9. Chair 2.50. Heater 45. Lantern 1.20. All prices without delivery.", "",
    "## 3. Notes of the crew meeting, Monday 25 January 2027", "", "- Kofi repairs the small tent by Friday 5 February.", "- Bram takes the van in for its service on Tuesday 9 February.", "- Mei sends the insurer the papers for the new trailer by Friday 12 February.", "- The big tent goes to St Anne's School on 6 February, for one day.", "",
    "## 4. Email from Mrs Ferreira, Sunday 24 January 2027, after her party", "", "\"The tent was up on time and the crew were lovely. The heaters were cold by ten, though, and nobody picked up the phone when I rang.\"", ""])


def pack(bad, arm):
    """The whole message for one run."""
    ask = dict(plain="Check this report for mistakes before I send it.", brief=BRIEF, no_sources="Check this report for mistakes before I send it.", columns=COLUMNS)[arm]
    return "\n\n".join([ask, "THE REPORT\n\n" + report(bad)] + ([] if arm == "no_sources" else ["WHAT IT WAS WRITTEN FROM\n\n" + SOURCES]))


COLUMNS = "Check this report for mistakes before I send it. For every mistake, tell me what the report says, what it should say, and which source says so."      # the request of lecture 10.1, artifacts/tolliver-tents/request-10.txt
BRIEF = ("Check this report before I send it. Go through it sentence by sentence. For every number, name, date, price and quote, find the line in the sources that it rests on, and do the sums again yourself. "
         "Give me a table with only the things that are wrong: what the report says, what the sources say, and where. Put anything that you cannot find in the sources in a list of its own. Do not comment on the style.")


def report(bad):
    p = lambda wrong, right: wrong if bad else right
    return "\n".join(["# January at Tolliver Tents", "", "For Ines, Monday 1 February 2027", "",
        f"{p('Twelve bookings came in during January and none was cancelled.', f'Twelve bookings came in during January and one was cancelled, so {len(ok)} are confirmed.')} "
        f"Together they are worth {p(swapped, total):,}, against {DECEMBER:,} in December. The biggest is the Marlow wedding on 15 May, at 2,480.", "",
        f"Weddings are still our main business. They made up {p(T['wrong_share'], share)}% of the value. Clubs brought in 1,360 and birthdays 845.", "",
        f"The next big day is the St Anne's School event on {p('Friday', 'Saturday')} 6 February. The big tent goes out for it at {p(890, 950)} a day.", "",
        f"{p('Bram', 'Kofi')} repairs the small tent by Friday 5 February. The van has its service on Tuesday 9 February, and Mei sends the insurer the papers for the new trailer by Friday 12 February.", "",
        "One customer wrote after her party. Mrs Ferreira told us: " + p("\"The tent was up on time, the crew were lovely, and the whole evening was perfect.\"", "\"The tent was up on time and the crew were lovely. The heaters were cold by ten, though, and nobody picked up the phone when I rang.\"") + p("", " We should check the heaters before the next hire."), "",
        *(["Most of our new customers now find us through friends, so word of mouth is working.", ""] if bad else [])])


ANSWERS = dict(
    cancelled="one booking was cancelled (Brandt, T-3091), or only 11 are confirmed", total=f"the total is wrong: {swapped:,} should be {total:,}", share=f"the wedding share is wrong: {T['wrong_share']}% should be about {share}%",
    weekday="6 February 2027 is a Saturday, not a Friday", price="the big tent costs 950 a day in 2027; 890 is the old price", name="Kofi repairs the small tent, not Bram", quote="Mrs Ferreira never wrote that the evening was perfect; she complained about cold heaters and the phone", no_source="nothing in the sources says that new customers come through friends")

if __name__ == "__main__":
    (HERE / "sources.md").write_text(SOURCES); (HERE / "report-errors.md").write_text(report(True)); (HERE / "report-clean.md").write_text(report(False))
    assert sum(r[5] for r in ok if r[3] == "club") == 1360 and sum(r[5] for r in ok if r[3] == "birthday") == 845 and school.strftime("%A") == "Saturday" and len(ROWS) == 12
    for d, w in (("2027-01-25", "Monday"), ("2027-02-05", "Friday"), ("2027-02-09", "Tuesday"), ("2027-02-12", "Friday"), ("2027-01-24", "Sunday"), ("2027-02-01", "Monday")): assert dt.date.fromisoformat(d).strftime("%A") == w, d
    print(T); print(*(f"{k}: {v}" for k, v in ANSWERS.items()), sep="\n"); print(); print(report(True))
