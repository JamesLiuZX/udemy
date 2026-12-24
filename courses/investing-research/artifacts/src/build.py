#!/usr/bin/env python3
"""Builds the practice folder of the course from ../../practice.md, which holds every file word for word.

    python3 courses/investing-research/artifacts/src/build.py        -> ../practice-files/ and ../practice-files.zip
    python3 courses/investing-research/artifacts/src/build.py --zip  only the zip, after 10-fifty-coins.xlsx has been opened, calculated and saved once
                                                                     (or run scripts/recalc.py of the xlsx skill on it), so that every viewer shows numbers in it

Three files are copies from lab/ (their scores belong to those bytes), one is a spreadsheet, all others are the grey blocks of practice.md.
Not built here yet: answers.pdf and the downloads D01, D03 to D11. They need a layout, and D03 and number 15 need a lawyer first.
"""
import csv, importlib.util, io, json, re, shutil, sys, zipfile
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HERE = Path(__file__).resolve().parent
COURSE, ROOT = HERE.parents[1], HERE.parents[3]
OUT = HERE.parent / "practice-files"
TEXT = (COURSE / "practice.md").read_text(encoding="utf-8")


def lab(folder):
    spec = importlib.util.spec_from_file_location("made", ROOT / "lab" / folder / "make.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def put(name, text):
    f = OUT / name
    f.parent.mkdir(parents=True, exist_ok=True)
    if re.search("[\u2013\u2014\r]", text):
        sys.exit(f"{name}: a long dash or a Windows line end")
    f.write_text(text.rstrip("\n") + "\n", encoding="utf-8")


def coins():
    """Fifty coins, two years. Sheet 1 flips again with every recalculation, sheet 2 is the run of our film, sheet 3 the two thousand repeats."""
    r = json.loads((ROOT / "lab/coin-flips/results.json").read_text(encoding="utf-8"))
    wb, bold, note, soft = Workbook(), Font(name="Arial", bold=True), Font(name="Arial", color="5A616B"), PatternFill("solid", fgColor="FFF3B0")
    ws = wb.active
    ws.title = "Flip"
    ws["A1"] = "Heads: up 1 per cent. Tails: down 1 per cent. 252 working days. No skill anywhere in this sheet. Press F9 (or change any cell) to flip again."
    for i, h in enumerate(["Coin", "Heads in year one", "Year one", "Place", "Heads in year two", "Year two", "Place"], 1):
        ws.cell(3, i, h)
    for n in range(1, 51):
        q = n + 3
        for c, v in zip("ABCDEFG", [n, "=CRITBINOM(252,0.5,RAND())", f"=1.01^B{q}*0.99^(252-B{q})-1", f"=RANK(C{q},C$4:C$53)", "=CRITBINOM(252,0.5,RAND())", f"=1.01^E{q}*0.99^(252-E{q})-1", f"=RANK(F{q},F$4:F$53)"]):
            ws[f"{c}{q}"] = v
        ws[f"C{q}"].number_format = ws[f"F{q}"].number_format = "+0.0%;-0.0%;0.0%"
    for q, (label, v, f) in {3: ("The winner of year one", "=MATCH(MAX(C4:C53),C4:C53,0)", "0"), 4: ("made", "=MAX(C4:C53)", "+0.0%;-0.0%"), 5: ("and the year after", "=INDEX(F4:F53,J3)", "+0.0%;-0.0%;0.0%"), 6: ("place", "=INDEX(G4:G53,J3)", "0"),
                             8: ("Coins ahead after year one", '=COUNTIF(C4:C53,">0")', "0"), 9: ("Coins above 20 per cent", '=COUNTIF(C4:C53,">0.2")', "0"), 10: ("Coins behind", '=COUNTIF(C4:C53,"<0")', "0")}.items():
        ws[f"I{q}"], ws[f"J{q}"] = label, v
        ws[f"J{q}"].number_format, ws[f"J{q}"].fill, ws[f"J{q}"].font = f, soft, bold
    ws["L3"] = "One coin, day by day"
    for q in range(4, 256):
        ws[f"L{q}"] = "=IF(RAND()<0.5,-0.01,0.01)"
        ws[f"L{q}"].number_format = "+0%;-0%"

    # our run: the number of heads in a year is worked out from the saved paths, so that two coins with the same year have the same number
    heads = lambda x: min(range(253), key=lambda h: abs(1.01 ** h * 0.99 ** (252 - h) - x))
    year = lambda h: 1.01 ** h * 0.99 ** (252 - h) - 1
    one, two = [], []
    for p in r["shown"]["paths"]:
        a = heads(p[63])
        one.append(year(a))
        two.append(year(heads(p[-1] / p[63])))
    place = lambda v, x: 1 + sum(y > x + 1e-12 for y in v)
    s2 = wb.create_sheet("Our run")
    s2["A1"] = "The run in our film, flipped on 23 December 2026. The rule was fixed before the first flip. Past results. They do not predict the future."
    for i, h in enumerate(["Coin", "Year one", "Place", "Year two", "Place"], 1):
        s2.cell(3, i, h)
    for n in range(50):
        row = n if n else 50                       # row 0 of the data is called coin 50, as in the film
        for c, v in zip("ABCDE", [row, one[n], place(one, one[n]), two[n], place(two, two[n])]):
            s2[f"{c}{row + 3}"] = v
        s2[f"B{row + 3}"].number_format = s2[f"D{row + 3}"].number_format = "+0.0%;-0.0%;0.0%"
        if n == r["shown"]["winner"]:
            for c in "ABCDE":
                s2[f"{c}{row + 3}"].fill = soft
            print(f"  coin {row}: {one[n]:+.1%}, place {place(one, one[n])}; the year after {two[n]:+.2%}, place {place(two, two[n])}")

    s3 = wb.create_sheet("Two thousand times")
    s3["A1"] = "Two thousand repeats, the middle one of each. The coins didn't get better. There were more of them."
    table = re.search(r"### Answer sheet 10\n.*?\n(\| You try.*?)\n\n", TEXT, re.S).group(1).splitlines()
    for i, line in enumerate(x for x in table if not re.match(r"^\| *---", x)):
        for j, v in enumerate(line.strip("| ").split(" | ")):
            s3.cell(3 + i, 1 + j, v)

    small = "Education only. Made-up numbers. Not advice. Made with help from Claude, an AI model. Investing Research With Claude, December 2026."
    for w, last in ((ws, 258), (s2, 55), (s3, 9)):
        w.cell(last, 1, small)
        for row in w.iter_rows():
            for c in row:
                if c.value is not None and not c.font.bold:
                    c.font = note if c.row in (1, last) else bold if c.row == 3 and c.column_letter not in "IJ" else Font(name="Arial")
        for c in range(1, 13):
            w.column_dimensions[get_column_letter(c)].width = {9: 27}.get(c, 19 if w is not s3 else 32)
        for c in w[3]:
            c.alignment = Alignment(wrap_text=True, vertical="top")
        w.freeze_panes = "A4"
    wb.save(OUT / "10-fifty-coins.xlsx")


def pack():
    files = sorted(f.relative_to(OUT).as_posix() for f in OUT.rglob("*") if f.is_file())
    with zipfile.ZipFile(HERE.parent / "practice-files.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in files:
            z.write(OUT / f, f"practice-files/{f}")
    return files


def main():
    if "--zip" in sys.argv:
        return print(len(pack()), "files packed")
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    names = []
    for name, body in re.findall(r"^### ([\w./-]+\.(?:txt|csv))\n(.*?)(?=^### |^## |\Z)", TEXT, re.S | re.M):
        block = re.search(r"```(?:text|csv)\n(.*?)```", body, re.S)
        if block:
            put(name, block.group(1))
            names.append(name)
    inside = lab("look-inside")
    put("2-seven-holdings.csv", inside.table())
    put("2-seven-holdings-one-gap.csv", inside.table(gap=True))
    put("6-fund-pages/fund-c-with-a-note.txt", inside.PAGE)
    coins()
    files = pack()
    listed = set(re.findall(r"^([\w-]+\.(?:csv|txt|xlsx|pdf))\s", re.search(r"### 0-read-me-first.txt.*?```text\n(.*?)```", TEXT, re.S).group(1), re.M))
    missing = sorted(x for x in listed if x not in {Path(f).name for f in files})
    for f in OUT.rglob("*.csv"):                                      # every list opens, and every row is as long as its header
        if f.name.startswith("3-"):                                   # a statement: lines about the client stand above and below the table, on purpose
            continue
        rows = list(csv.reader(io.StringIO(f.read_text(encoding="utf-8"))))
        if len({len(x) for x in rows}) != 1:
            sys.exit(f"{f.name}: rows of different length")
    print(f"{len(files)} files in {OUT.relative_to(ROOT)}; named in the read-me and not there yet: {', '.join(missing) or 'none'}")


if __name__ == "__main__":
    main()
