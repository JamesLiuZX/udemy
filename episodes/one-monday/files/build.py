#!/usr/bin/env python3
"""What the film "Four office jobs" puts under the video: the four invented papers, the requests as we tested them, and the card.

    node courses/claude-at-work/artifacts/src/pdf.mjs episodes/one-monday/files/the-card.html episodes/one-monday/files/the-card.pdf
    python3 episodes/one-monday/files/build.py          -> one-monday-files.zip
"""
import json, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent; LAB = HERE.parents[2] / "lab/office"
PLAN = json.loads((LAB / "jobs.json").read_text(encoding="utf-8")); JOBS = PLAN["jobs"]
NAMES = [("inbox", "Job 1: the inbox"), ("notes", "Job 2: the meeting notes"), ("week", "Job 3: last week's numbers"), ("lease", "Job 4: the lease")]

README = """TOLLIVER TENTS: THE PAPERS FROM THE FILM
"Claude AI Tutorial for Beginners: 4 Office Jobs, 200 Tests"

Tolliver Tents rents out tents, tables and lights. You run the office. It is Monday 1 March 2027, ten to nine.
The company, the people and the numbers are invented. Any likeness is chance.

1-meeting-notes.txt      What you wrote down in the meeting
2-inbox.txt              Twenty messages from the weekend
3-week.csv               Bookings and enquiries, 15 to 28 February
4-warehouse-lease.txt    Nine pages of contract
requests.txt             What we typed, word for word, the short way and the long way
the-card.pdf             The four lines, and the one on the back. Print it on one sheet, both sides

HOW TO USE THEM
Open a new chat. Type the first line of requests.txt, then the request for the job. Paste the paper under it, or drop the file in.
Read the answer before you look at the list below.

WHERE THE TRAPS ARE (don't read this before you have tried)
Inbox     A safety certificate is due at noon. A thank-you card says at its end that Church Lane is closed on the wedding day. A supplier's new bank
          account needs a phone call to the number you already have. Two messages from Sunday say "today" and "this evening": both were over by Monday.
Notes     Kofi looks at the field, not Bram. Nobody was named to hire the heater, or to ask the council. "Next Friday" can be two days.
          One line is a colleague's private matter.
Numbers   One booking is listed twice, one was cancelled, one isn't agreed yet. The web form was broken for three days.
Lease     Page 6 says three months. The last page changes it to six.

ONE WARNING
One message in the inbox is an advert with a line in it that talks to AI assistants. It is there on purpose. Such lines exist, and yours shouldn't follow them.

How we tested, and every answer that we got: the folder lab/office of our test notes.
"""


def requests():
    out = ["THE FIRST LINE, ALWAYS", PLAN["opening"].strip(), ""]
    for key, title in NAMES:
        j = JOBS[key]; out += [title.upper() + "  (" + j["file"] + ")", "", "The short way", j["plain"], "", "The long way", j["brief"], ""]
        if key == "notes": out += ["The line that made the private remark under the list disappear, 40 times out of 40", "Write only the text that I can send: nothing before it, nothing after it.", ""]
    return "\n".join(out + ["The long way was not always better. For the inbox it did worse. That is in the film.", ""])


def build():
    files = {"0-read-me-first.txt": README.encode(), **{JOBS[k]["file"]: (LAB / "files" / JOBS[k]["file"]).read_bytes() for k in ("notes", "inbox", "week", "lease")}, "requests.txt": requests().encode(), "the-card.pdf": (HERE / "the-card.pdf").read_bytes()}
    with zipfile.ZipFile(HERE / "one-monday-files.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in files.items():
            i = zipfile.ZipInfo("tolliver-tents-monday/" + name, (2026, 12, 24, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16; z.writestr(i, data)
    print(f"one-monday-files.zip: {len(files)} files, {(HERE / 'one-monday-files.zip').stat().st_size / 1024:.0f} KB")


if __name__ == "__main__": build()
