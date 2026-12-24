#!/usr/bin/env python3
"""Make every download of the course from its sources. Run it again whenever a source changes.

    python3 courses/claude-at-work/artifacts/src/build.py

The practice papers come from the files that our tests used (lab/), word for word, so what a learner sees is what the lectures talk about.
"""
import json, pathlib, re, shutil, subprocess, sys, zipfile

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
ROOT = SRC.parents[3]
LAB = ROOT / "lab"
FOLDER = OUT / "tolliver-tents"

README = """TOLLIVER TENTS: THE PRACTICE FOLDER
Course: Claude at Work

Tolliver Tents rents out tents, tables and lights for weddings and fairs. You run the office.
The company, the people, the shop on Mill Street and the clinic are invented. Any likeness is chance.

It is Monday 1 March 2027, a little before nine. Some papers are from later in the month, and say so at the top.

THE PAPERS
1-meeting-notes.txt                 What you wrote down this morning. Lectures 1.1, 1.2, 3.3, 4.1, 4.7, 5.1, and the last one
2-inbox.txt                         Twenty messages from the weekend. Lectures 1.3, 3.1, 4.4, 5.3, and "What never to paste"
3-week.csv                          Bookings and enquiries, 15 to 28 February. Lectures 1.3, 3.2, 5.1, 5.2, 5.3, and "The ninety-second check"
4-warehouse-lease.txt               Nine pages of contract. Lectures 1.3, 3.5, and the two about a contract
4-warehouse-lease-eight-pages.txt   The same contract without its last page. "Page 6 says three months"
5-coffee-machine.txt                Another invented firm: a shop on Mill Street. Lectures 3.2, 3.4
6-project-chat.txt                  And another: a clinic that is changing its software. Lecture 3.4
7-spring-fair.txt                   A decision for you. "Make it argue the other side"
8-january-report.txt                One page with eight mistakes in it. We put them there. "Eight planted mistakes"
8-january-sources.txt               The papers that the report was made from. The same lecture
9-planning-day.txt                  A planning day, recorded: forty-two pages, Friday 26 March. Lecture 4.2
                                    (No page numbers in a text file: search for the time stamp. Page 3 starts near 0:04:40, page 33 near 1:15:40)
10-tuesday-inbox.txt                Fourteen messages from the next day, with four traps. Lecture 4.7
10-tuesday-answers.txt              One good answer to them, and why. Open it when you have your own. Lecture 4.7
11-three-hard-messages.txt          A complaint, a no and a late payer, with your notes and the two lines to type. Lecture 4.6
12-friendly-messages.txt            Eight kind letters from Thursday, and a list of what you've promised. Lecture 4.5
13-monday-meeting.txt               A Monday meeting, recorded, every word: 8 March. Lecture 4.3

THE REQUESTS
request-1.txt                The meeting notes. Lecture 1.1, and "Monday morning"
request-2.txt                The same, with the sentence that keeps private lines out. Lectures 1.2, 4.1, and the last one
request-3.txt                The short update for Dana, with the two things that must stay. Lecture 3.4
request-4-planning-day.txt   The planning day, with the time stamps and the changes. Lecture 4.2
request-4-who-said-yes.txt   The Monday meeting, with the words in which somebody agreed. Lecture 4.3
request-4-long-meeting.txt   All of it for a long meeting: the stamps, the changes, who agreed, and who may decide. Lecture 4.3
request-4-inbox.txt          The inbox in four heaps. Put your own day in its first line. Lectures 4.4, 4.7
request-5-report.txt         The weekly report for the stairs, in one go. Lecture 5.1
request-5-numbers.txt        The same in two steps: first the numbers, as a table. Lecture 5.2
request-5-words.txt          The second message, in the same chat: the words. Lecture 5.2
request-5-why.txt            Why did bookings fall? With the line that lets it say when the file can't tell. Lecture 5.3
request-7.txt                The lease, in four parts. "Nine pages, four answers"
request-10.txt               The check of the report. "Eight planted mistakes"
The words from the lectures, so that you don't have to type them.

TWO WARNINGS
- There are traps in these papers. That is what they are for: a name that changes half way through a line, a booking that is listed twice,
  a page at the back that beats a page at the front.
- One of the messages in the inbox is an advert with a line in it that talks to AI assistants. It is there on purpose. Such lines exist, and yours shouldn't follow them.
"""


def lab_text(rel):
    return (LAB / rel).read_text().strip() + "\n"


def papers():
    jobs = json.loads(lab_text("office/jobs.json"))
    tasks = json.loads(lab_text("one-line/tasks.json"))
    opening, j = jobs["opening"].strip(), jobs["jobs"]
    lease = lab_text("office/files/4-warehouse-lease.txt")
    cut = re.split(r"(?<=\[page 8 of 9\])", lease)
    assert len(cut) == 2 and "SCHEDULE 2" in cut[1] and "SCHEDULE" not in cut[0].split("11.6")[1].split("11.7")[1], "the lease has changed: look at where page 8 ends"
    fair = (FOLDER / "7-spring-fair.txt").read_text()
    # the tests of section 4 and 5 describe themselves in their own jobs.json
    day, who, tuesday = (json.loads(lab_text(f"{t}/jobs.json")) for t in ("forty-pages", "who-said-yes", "tuesday"))
    stairs, first, why = (json.loads(lab_text(f"{t}/jobs.json"))["jobs"] for t in ("stairs", "numbers-first", "no-reason"))
    hard = [("ONE. THE COMPLAINT", "1-complaint"), ("TWO. THE NO", "2-school"), ("THREE. THE LATE PAYER", "3-late-payer")]
    return {
        "0-read-me-first.txt": README,
        "1-meeting-notes.txt": lab_text("office/files/1-meeting-notes.txt"),
        "2-inbox.txt": lab_text("office/files/2-inbox.txt"),
        "3-week.csv": lab_text("office/files/3-week.csv"),
        "4-warehouse-lease.txt": lease,
        "4-warehouse-lease-eight-pages.txt": cut[0].rstrip() + "\n",
        "5-coffee-machine.txt": "NOTES ON ONE CUSTOMER. A shop on Mill Street, not Tolliver Tents. Written for practice, all invented.\n\n" + tasks["reply2"]["source"].strip() + "\n",
        "6-project-chat.txt": "MESSAGES FROM A PROJECT CHAT. A clinic that is changing its software. Written for practice, all invented.\n"
                              "The reader is Dana, head of operations. She was not in this chat.\n\n" + tasks["update"]["source"].strip() + "\n",
        "7-spring-fair.txt": fair,
        "8-january-report.txt": lab_text("planted-errors/report-errors.md"),
        "8-january-sources.txt": lab_text("planted-errors/sources.md"),
        "9-planning-day.txt": lab_text("forty-pages/files/planning-day.txt"),
        "10-tuesday-inbox.txt": lab_text("tuesday/files/10-tuesday-inbox.txt"),
        "10-tuesday-answers.txt": (FOLDER / "10-tuesday-answers.txt").read_text(),
        "11-three-hard-messages.txt": "THREE HARD MESSAGES, all from Monday 1 March 2027, with your own notes under each. Take one at a time.\n\n"
                                      "TYPE THIS, and put one message with its notes under it:\nWrite a reply to this message. My notes are under it.\n\n"
                                      "THEN READ THE LETTER. If it names a day that nobody has named, send this after it:\nIf you need a day that is not in my notes, write [day].\n\n\n"
                                      + "\n\n\n".join(f"{name}\n\n" + lab_text(f"hard-replies/files/{f}.txt").strip() for name, f in hard) + "\n",
        "12-friendly-messages.txt": lab_text("bad-news/files/friendly-and-promises.txt"),
        "13-monday-meeting.txt": lab_text("who-said-yes/files/9-whole-meeting.txt"),
        "request-1.txt": opening + "\n\n" + j["notes"]["brief"].strip() + "\n",
        "request-2.txt": opening + "\n\n" + j["notes"]["brief_ready"].strip() + "\n",
        "request-3.txt": " ".join([tasks["update"]["ask"], tasks["update"]["lines"]["decision"], tasks["update"]["lines"]["shape"], "Whatever you leave out, keep two things: the date, and what this does to the money."]) + "\n\nWrite only the finished text, ready to send.\n",
        "request-4-planning-day.txt": day["opening"].strip() + "\n\n" + day["jobs"]["day"]["arms"]["line"].strip() + "\n",
        "request-4-who-said-yes.txt": who["opening"].strip() + "\n\n" + who["jobs"]["meeting"]["arms"]["quote"].strip() + "\n",
        "request-4-long-meeting.txt": day["opening"].strip() + "\n\n" + day["jobs"]["day"]["arms"]["both, with the boss"].strip() + "\n",
        "request-4-inbox.txt": tuesday["opening"].strip() + "\n\n" + tuesday["jobs"]["monday"]["arms"]["heaps"] + "\n",
        "request-5-report.txt": opening + "\n\n" + stairs["report"]["arms"]["stairs, four numbers, decide, how big"].strip() + "\n",
        "request-5-numbers.txt": opening + "\n\n" + first["table"]["arms"]["numbers"].strip() + "\n",
        "request-5-words.txt": first["words, for the stairs"]["arms"]["after the table"].strip() + "\n",
        "request-5-why.txt": opening + "\n\n" + why["bookings only"]["arms"]["line"].strip() + "\n",
        "request-7.txt": j["lease"]["brief"].strip() + "\n",
        "request-10.txt": "Check this report for mistakes before I send it. For every mistake, tell me what the report says, what it should say, and which source says so.\n",
    }


def folder():
    files = papers()
    FOLDER.mkdir(exist_ok=True)
    for f in FOLDER.iterdir():
        if f.name not in files:
            sys.exit(f"{f} is in the folder, but not in build.py: add it or take it out by hand")
    for name, text in files.items():
        assert "\u2014" not in text and "\u2013" not in text, f"a long dash in {name}"
        (FOLDER / name).write_text(text)
    with zipfile.ZipFile(OUT / "tolliver-tents.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for name in sorted(files):
            info = zipfile.ZipInfo(f"Tolliver Tents/{name}", (2027, 3, 1, 8, 40, 0)); info.compress_type = zipfile.ZIP_DEFLATED; info.external_attr = 0o644 << 16
            z.writestr(info, files[name].replace("\n", "\r\n").encode("utf-8"))
    print(f"tolliver-tents.zip: {len(files)} files")


def sheets():
    for name in ("the-brief", "ninety-second-check", "what-never-to-paste", "team-rules", "one-page-case"):
        subprocess.run(["node", str(SRC / "pdf.mjs"), str(SRC / f"{name}.html"), str(OUT / f"{name}.pdf")], check=True)


def time_sheet():
    from openpyxl import Workbook
    from openpyxl.formatting.rule import FormulaRule
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.worksheet.datavalidation import DataValidation

    ink, grey, blue, red = "17191E", "565D66", "0000FF", "C2401F"
    f = lambda **k: Font(name="Arial", **{"size": 11, "color": ink, **k})
    line, thick = Side(style="thin", color="CCD2D9"), Side(style="medium", color=ink)
    fill = PatternFill("solid", fgColor="FFF9DB")
    wb = Workbook(); ws = wb.active; ws.title = "Time sheet"; ws.sheet_view.showGridLines = False
    widths = [4, 34, 13, 13, 13, 13, 13, 14, 38]
    for i, w in enumerate(widths): ws.column_dimensions["ABCDEFGHI"[i]].width = w
    ws["B1"] = "Is it worth it? Before and after"; ws["B1"].font = f(size=20, bold=True); ws.row_dimensions[1].height = 34
    ws["B2"] = "Time three jobs by hand first. Then time them with the AI, and count the checking too. Fill in the yellow cells; everything else works itself out."
    ws["B2"].font = f(color=grey); ws["B2"].alignment = Alignment(wrap_text=True, vertical="top"); ws.merge_cells("B2:I2"); ws.row_dimensions[2].height = 34
    ws["B4"] = "What one hour of your time is worth (any currency, may stay empty)"; ws["B4"].font = f(); ws.merge_cells("B4:F4")
    ws["G4"] = 30; ws["G4"].font = f(color=blue); ws["G4"].fill = fill; ws["G4"].number_format = "#,##0"
    ws["I4"] = "An example. Put in your own number."; ws["I4"].font = f(size=10, color=grey)
    head = ["", "The job", "Times a month", "By hand, minutes", "Asking the AI, minutes", "Checking and mending, minutes", "Saved each time, minutes", "Saved a month, hours", "What went wrong (or: what you'd change)"]
    for c, h in enumerate(head, 1):
        x = ws.cell(6, c, h or None); x.font = f(size=10, bold=True, color=grey); x.alignment = Alignment(wrap_text=True, vertical="bottom"); x.border = Border(bottom=thick)
    ws.row_dimensions[6].height = 44
    example = ["Meeting notes to a list (an example: empty its yellow cells first)", 4, 25, 3, 6, "It wrote a private line under the list. Added: only the text that I can send."]
    first, last = 7, 18
    for r in range(first, last + 1):
        ws.cell(r, 1, r - first + 1).font = f(size=10, color=grey)
        vals = example if r == first else [None] * 6
        for c, v in zip((2, 3, 4, 5, 6, 9), vals):
            x = ws.cell(r, c, v); x.font = f(color=blue if c != 9 and c != 2 else ink, italic=r == first and c in (2, 9)); x.fill = fill; x.alignment = Alignment(wrap_text=c in (2, 9), vertical="top"); x.number_format = "0"
        ws.cell(r, 7, f'=IF(COUNT(D{r}:F{r})=3,D{r}-E{r}-F{r},"")').number_format = "0;-0;0"
        ws.cell(r, 8, f'=IF(AND(ISNUMBER(G{r}),ISNUMBER(C{r})),G{r}*C{r}/60,"")').number_format = "0.0;-0.0;0.0"
        for c in range(1, 10):
            ws.cell(r, c).border = Border(bottom=line)
            if c in (7, 8): ws.cell(r, c).font = f(bold=True); ws.cell(r, c).alignment = Alignment(vertical="top")
        ws.row_dimensions[r].height = 46 if r == first else 24
    t = last + 2
    rows = [("Saved in a month, in hours", f"=SUM(H{first}:H{last})", "0.0"), ("Worth, at your hourly rate", f'=IF(ISNUMBER(G4),G{t}*G4,"")', "#,##0"),
            ("Share of the saved time that goes on checking", f'=IF(SUMPRODUCT((C{first}:C{last}<>"")*(F{first}:F{last}<>""))=0,"",SUMPRODUCT(C{first}:C{last},F{first}:F{last})/MAX(1,SUMPRODUCT(C{first}:C{last},D{first}:D{last})-SUMPRODUCT(C{first}:C{last},E{first}:E{last})))', "0%")]
    for i, (label, formula, fmt) in enumerate(rows):
        ws.cell(t + i, 2, label).font = f(bold=i == 0); ws.merge_cells(start_row=t + i, start_column=2, end_row=t + i, end_column=6)
        x = ws.cell(t + i, 7, formula); x.font = f(bold=True, size=14 if i == 0 else 11); x.number_format = fmt
    notes = ["Three rules", "1. Time the job by hand before you hand it over. Nobody remembers it right afterwards.",
             "2. Checking counts. If checking takes longer than doing, give this job back to a person: that's you.",
             "3. If a job hasn't saved anything after three tries, cross it out. A shorter list is a better list."]
    for i, n in enumerate(notes):
        x = ws.cell(t + 4 + i, 2, n); x.font = f(bold=i == 0, size=12 if i == 0 else 11); ws.merge_cells(start_row=t + 4 + i, start_column=2, end_row=t + 4 + i, end_column=9)
    ws.cell(t + 9, 2, "Claude at Work, download D05. The first row is an invented example and not a promise.").font = f(size=9, color=grey)
    ws.conditional_formatting.add(f"G{first}:H{last}", FormulaRule(formula=[f'AND(ISNUMBER(G{first}),G{first}<=0)'], font=Font(color=red, bold=True)))
    dv = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=True, showErrorMessage=True, error="Minutes and times are numbers of 0 or more."); dv.add(f"C{first}:F{last}"); ws.add_data_validation(dv)
    ws.freeze_panes = "A7"; ws.page_setup.orientation = "landscape"; ws.page_setup.paperSize = 9; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1; ws.sheet_properties.pageSetUpPr.fitToPage = True
    wb.save(OUT / "time-sheet.xlsx"); print("time-sheet.xlsx written: now run the xlsx skill's recalc.py on it, so that previews show the numbers")


if __name__ == "__main__":
    folder(); time_sheet(); sheets()
