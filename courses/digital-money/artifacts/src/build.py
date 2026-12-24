#!/usr/bin/env python3
"""Builds the papers and sheets of section 1 from ../../practice.md, which holds every made-up paper word for word.

    python3 courses/digital-money/artifacts/src/build.py [--only press]     -> ../pellworth-folder/, ../pellworth-folder/answers/ and the sheets beside them

What it makes: 0-read-me-first.txt, 1-dunlin-dollar-press-release.pdf, 1-dunlin-dollar-terms.pdf, answers/1-answers.pdf,
five-answer-sheet-blank.docx and five-answer-sheet-real-token.pdf. All that lecture 1.1 hands out, and what 1.2 needs.
Not built yet: every file of sections 2 to 9. The text of each stands in practice.md; `block()` finds it.

It checks its own work: the search words of practice.md must land on the pages that the answer sheet names,
no page may run over, and no long dash may slip in.
"""
import html, re, subprocess, sys
from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT as V, WD_ROW_HEIGHT_RULE as H, WD_TABLE_ALIGNMENT as T
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor

HERE = Path(__file__).resolve().parent
COURSE, ROOT = HERE.parents[1], HERE.parents[3]
OUT, FOLDER, TMP = HERE.parent, HERE.parent / "pellworth-folder", ROOT / "build" / "digital-money-papers"
TEXT = (COURSE / "practice.md").read_text(encoding="utf-8")
PDF = ROOT / "courses" / "claude-at-work" / "artifacts" / "src" / "pdf.mjs"          # one page of paper for each .page, and it says so when something does not fit
MADE = "Made up for teaching. No real firm, person or product."
esc = lambda s: html.escape(s, quote=False).replace("'", "’")
quoted = lambda s: re.sub(r'"([^"]*)"', r"“\1”", s)
only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else ""


def block(name):
    """The grey block under '### name' in practice.md, as it stands."""
    m = re.search(r"^### " + re.escape(name) + r"\n.*?^```text\n(.*?)^```", TEXT, re.S | re.M)
    if not m: sys.exit(f"practice.md has no grey block for {name}")
    if re.search("[\u2013\u2014]", m[1]): sys.exit(f"{name}: a long dash")
    return m[1].rstrip("\n")


BASE = """
@page{size:210mm 297mm;margin:0} *{box-sizing:border-box} html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{color:#14161a;font-variant-ligatures:none} .page{width:210mm;height:296.9mm;padding:19mm 21mm 14mm;position:relative;break-after:page;display:flex;flex-direction:column;overflow:hidden}
.page:last-child{break-after:auto} .foot{margin-top:auto;display:flex;justify-content:space-between;gap:8mm;font-size:9.5pt;line-height:1.35;color:#454a52} .foot span+span{white-space:nowrap}
"""


def pdf(name, css, body, folder=FOLDER):
    TMP.mkdir(parents=True, exist_ok=True); (folder).mkdir(parents=True, exist_ok=True)
    src = TMP / (Path(name).stem + ".html"); fonts = (ROOT / "studio/assets/fonts/fonts.css").as_uri()
    src.write_text(f'<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>{esc(Path(name).stem)}</title><link rel="stylesheet" href="{fonts}"><style>{BASE}{css}</style><body>{body}</body></html>', encoding="utf-8")
    r = subprocess.run(["node", str(PDF), str(src), str(folder / name)], capture_output=True, text=True); print(r.stdout.strip() or r.stderr.strip()[-400:])
    if r.returncode: sys.exit(f"{name} does not fit")
    return folder / name


def pages(f): return [re.sub(r"\s+", " ", p.replace("’", "'").replace("“", '"').replace("”", '"')).lower() for p in subprocess.run(["pdftotext", "-layout", str(f), "-"], capture_output=True, text=True).stdout.split("\f")[:-1]]


# ------------------------------------------------------------------ the two papers of Dunlin Money
def press():
    t = block("1-dunlin-dollar-press-release.pdf").split("\n"); title, date = t[1], t[2]
    paras = [p.strip() for p in "\n".join(t[3:]).split("\n\n") if p.strip()]; body = []
    for p in paras:
        rows = p.split("\n")
        if len(rows) > 1 and rows[1].startswith("- "): body.append(f"<h2>{esc(rows[0])}</h2><ul>" + "".join(f"<li>{esc(quoted(r[2:]))}</li>" for r in rows[1:]) + "</ul>")
        else: body.append(f'<p class="{"about" if p.startswith("About us") else ""}">{esc(quoted(p))}</p>')
    css = """body{font:400 12pt/1.5 Archivo} .page{padding:20mm 24mm 14mm} .top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:22mm} .name{font-weight:800;font-size:17pt;letter-spacing:-.02em;color:#2447d6}
.kind{font-weight:600;font-size:11pt} h1{font:800 33pt/1.04 Archivo;letter-spacing:-.028em;margin:0 0 6mm;max-width:150mm} .date{font-weight:600;margin:0 0 7mm} p{margin:0 0 5mm;max-width:138mm}
h2{font:700 13pt/1.2 Archivo;margin:5mm 0 2.5mm} ul{list-style:none;margin:0 0 7mm;padding:0} li{font:650 16pt/1.2 Archivo;letter-spacing:-.012em;padding:2.7mm 0;border-top:.35mm solid #14161a} li:last-child{border-bottom:.35mm solid #14161a} .about{font-size:11pt;color:#454a52}"""
    f = pdf("1-dunlin-dollar-press-release.pdf", css, f'<section class="page"><div class="top"><span class="name">Dunlin Money</span><span class="kind">{esc(t[0].capitalize())}</span></div><h1>{esc(title)}</h1><p class="date">{esc(date)}</p>{"".join(body)}<div class="foot"><span>{MADE}</span><span>Page 1 of 1</span></div></section>')
    p = pages(f); assert len(p) == 1 and p[0].count("fully protected") == 2, "the press release: one page, and 'fully protected' in it twice"


def terms():
    parts = re.split(r"^\[page \d\]\n", block("1-dunlin-dollar-terms.pdf"), flags=re.M)[1:]; out = []
    for i, part in enumerate(parts, 1):
        b = []
        for row in [r for r in part.split("\n") if r.strip()]:
            m = re.match(r"(\d\.\d) (.*)", row); h = re.match(r"(\d)\. (.*)", row)
            if m: b.append(f'<div class="c"><span>{m[1]}</span><p>{esc(quoted(m[2]))}</p></div>')
            elif h: b.append(f'<h2><span>{h[1]}.</span>{esc(h[2])}</h2>')
            elif row.isupper(): b.append(f"<h1>{esc(row)}</h1>")
            else: b.append(f'<p class="v">{esc(row)}</p>')
        out.append(f'<section class="page">{"".join(b)}<div class="foot"><span>Dunlin Dollar, version 7. {MADE}</span><span>Page {i} of {len(parts)}</span></div></section>')
    css = """body{font:400 13.2pt/1.66 'Source Serif 4','Source Serif',serif} .page{padding:27mm 27mm 14mm} h1{font-size:15pt;font-weight:600;letter-spacing:.02em;margin:0 0 1mm} .v{margin:0 0 9mm} h2{font-size:13.2pt;font-weight:700;margin:0 0 5mm;display:grid;grid-template-columns:14mm 1fr}
.c{display:grid;grid-template-columns:14mm 1fr;margin:0 0 6mm} .c p{margin:0;text-align:justify;hyphens:none}"""
    f = pdf("1-dunlin-dollar-terms.pdf", css, "".join(out)); p = pages(f); body = [x.replace(MADE.lower(), "") for x in p]
    want = {"fully protected": [], "claim": [1], "licence": [1], "suspen": [3], "freeze": [3], "unsecured": [1, 4], "insurance": [4], "compensation": [4]}      # practice.md: where the search words land
    for w, at in want.items():
        got = [i for i, x in enumerate(body, 1) for _ in range(x.count(w))]
        if got != at: sys.exit(f"the terms: '{w}' stands on {got}, and practice.md says {at}")
    print("  terms: 4 pages, and all eight search words land where the answer sheet says")


# ------------------------------------------------------------------ the sheet with five answers
QUESTIONS = ["What do I own?", "Who owes me?", "How do I get my money out?", "Who can stop it, and for how long?", "What if the company fails?"]
SHEET = """body{font:450 11.2pt/1.33 Archivo} .page{padding:11mm 15mm 9mm} h1{font:800 25pt/1 Archivo;letter-spacing:-.028em;margin:0 0 2mm} .sub{margin:0 0 5mm;font-size:11pt;color:#454a52}
.sheet{border:.9mm solid #14161a} .row{display:grid;grid-template-columns:1fr 23mm;border-top:.6mm solid #14161a} .row:first-child{border-top:0} .l{padding:2.6mm 4mm 2.8mm} .q{display:flex;align-items:center;gap:3mm;font:650 12pt/1.1 Archivo;margin-bottom:2mm} .q b{width:6.4mm;height:6.4mm;background:#14161a;color:#fff;display:grid;place-items:center;font:700 11pt/1 Archivo}
mark{background:#ffc72e;color:inherit;font-weight:650;padding:.2mm .8mm;box-decoration-break:clone;-webkit-box-decoration-break:clone} .miss{color:#b8371a;font-weight:650} .a p{margin:0 0 1.3mm} .p{padding:3mm 3mm 3mm 0;display:flex;flex-direction:column;gap:1.4mm;align-items:stretch} .p b{border:.6mm solid #14161a;background:#ffc72e;font:700 11.5pt/1 Archivo;padding:1.7mm 0;text-align:center}
.f .l{grid-column:1/3;display:grid;grid-template-columns:1fr 1fr 1fr;gap:5mm} .f p{margin:0} .f b{display:block;font:650 11pt/1.2 Archivo;margin-bottom:.8mm} .note{font-size:11pt;margin:4mm 0 0}"""


def sheet_html(head, sub, rows, foot, note, end):
    r = "".join(f'<div class="row"><div class="l"><div class="q"><b>{i}</b>{esc(QUESTIONS[i - 1])}</div><div class="a">{"".join(f"<p>{x}</p>" for x in a)}</div></div><div class="p">{"".join(f"<b>p. {x}</b>" for x in p)}</div></div>' for i, (a, p) in enumerate(rows, 1))
    return f'<section class="page"><h1>{head}</h1><p class="sub">{sub}</p><div class="sheet">{r}<div class="row f"><div class="l">{"".join(f"<p><b>{esc(a)}</b>{b}</p>" for a, b in foot)}</div></div></div>{note}<div class="foot"><span>{end}</span></div></section>'


def q(s): return f"<mark>“{esc(s)}”</mark>"


def real():
    """Real, and dated. Every quotation was looked for again in the company's papers on 24 December 2026 (white paper 3.2, and the notice of 17 December 2026)."""
    rows = [
        ([q("shall grant its holders a claim on the issuer")], [4]),
        (["StablR Ltd., Malta, registration number C 104007. On the EU’s register of e-money token issuers, file of 22 December 2026."], [8]),
        ([q("a right of redemption at any time and at par value") + " " + q("shall not charge any redemption charges") + " " + q("within twenty-four (24) hours"),
          "First the company checks the holder, and it may ask to be paid for that. A holder who has never been through its checks “will only use this option in extraordinary circumstances. The board of directors of StablR Ltd will decide whether the circumstances are extraordinary”.",
          "Smallest amount: <span class=\"miss\">not stated</span>"], [4]),
        (["In a list of measures: " + q("Set temporary limits on redemptions") + ", " + q("Temporary suspension of reserves"),
          "“Suspension of redemption” " + q("will be handled on a case-by-case basis") + ". “As a last resort” the company may also “lower the peg”.",
          "How long: <span class=\"miss\">not stated</span>"], [27, 28]),
        ([q("not covered by the deposit guarantee scheme"), "The money behind it is “held in segregated accounts”. A redemption process starts “upon a decision by the competent authority”."], [3, 30, 28]),
    ]
    foot = [("Date of the paper", "2 December 2025, published on 4 December 2025"), ("Newest notice, 17 December 2026", "“no redemptions, payments or token transfers are being made”. The stop is “subject to the MFSA’s and the Court’s directions”"), ("Who keeps the interest?", "The company earns it, page 14")]
    note = '<p class="note">This is one paper on one day. It is not advice, and it says nothing about any other company. Two of these lines stand in every European paper of this kind, because the law asks for them: back at any time and at par value, and no deposit guarantee. Check the newest notice before you quote it.</p>'
    f = pdf("five-answer-sheet-real-token.pdf", SHEET, sheet_html("Five answers: StablR Euro (EURR)", "From its white paper, version 3.2, and its notice of 17 December 2026. Both read on 24 December 2026.", rows, foot, note, "Digital Money and Tokenisation, Without the Hype. Lecture 1.1. The words in yellow are the paper’s own."), OUT)
    assert len(pages(f)) == 1


def answers():
    """Answer sheet 1. The words are the ones of practice.md."""
    part = TEXT[TEXT.index("### Answer sheet 1 "):TEXT.index("**Common slip:** line 3 copied")]; tabs = [[[c.strip() for c in r.strip().strip("|").split("|")] for r in tb.strip().split("\n") if not re.match(r"^\|[\s|:-]+\|$", r.strip())] for tb in re.findall(r"(?:^\|.*\n)+", part, re.M)]
    assert len(tabs) == 2
    row = lambda c, tag="td": "<tr>" + "".join(f"<{tag}>{esc(quoted(x))}</{tag}>" for x in c) + "</tr>"
    css = """body{font:450 11pt/1.36 Archivo} .page{padding:13mm 16mm 10mm} .first{font-weight:650;margin:0 0 5mm} h1{font:800 18pt/1.05 Archivo;letter-spacing:-.024em;margin:0 0 3mm} table{width:100%;border-collapse:collapse;margin:0 0 6mm} th{text-align:left;font-weight:700;padding:1.8mm 3mm 1.8mm 0;border-bottom:.7mm solid #14161a} td{vertical-align:top;padding:2mm 4mm 2mm 0;border-bottom:.25mm solid #8a8f98} td:last-child,th:last-child{width:19mm;padding-right:0;font-weight:700} td:first-child{width:52mm;font-weight:600} .slip{margin:0}"""
    body = f'<section class="page"><p class="first">Do the task first. This will still be here.</p><h1>What the press release says, and what stands in its place</h1><table>{row(tabs[0][0], "th")}{"".join(row(r) for r in tabs[0][1:])}</table><h1>The sheet</h1><table>{row(tabs[1][0], "th")}{"".join(row(r) for r in tabs[1][1:])}</table><p class="slip"><b>The usual slip:</b> line 3 copied from the press release.</p><div class="foot"><span>Answers to section 1. {MADE}</span></div></section>'
    pdf("1-answers.pdf", css, body, FOLDER / "answers")


def blank():
    """The same sheet to type into: one A4 page, a table with real cells."""
    d = Document(); s = d.sections[0]; s.page_width, s.page_height = Mm(210), Mm(297); s.left_margin = s.right_margin = Mm(16); s.top_margin, s.bottom_margin = Mm(13), Mm(10)
    st = d.styles["Normal"]; st.font.name = "Arial"; st.font.size = Pt(11); st.element.rPr.rFonts.set(qn("w:eastAsia"), "Arial"); st.paragraph_format.space_after = Pt(0)
    d.core_properties.title = "Five answers: a blank sheet"; d.core_properties.author = ""; d.core_properties.language = "en-GB"
    lang = OxmlElement("w:lang"); lang.set(qn("w:val"), "en-GB"); st.element.rPr.append(lang)

    def say(p, text, size=11, bold=False, color=None):
        r = p.add_run(text); r.font.size = Pt(size); r.bold = bold
        if color: r.font.color.rgb = RGBColor.from_string(color)
        return r

    def edge(cell, **sides):
        b = OxmlElement("w:tcBorders")
        for side in ("top", "left", "bottom", "right"):
            if side in sides: e = OxmlElement(f"w:{side}"); e.set(qn("w:val"), "single" if sides[side] else "nil"); e.set(qn("w:sz"), str(sides[side])); e.set(qn("w:color"), "14161A"); b.append(e)
        cell._tc.get_or_add_tcPr().append(b)

    def shade(cell, c): e = OxmlElement("w:shd"); e.set(qn("w:val"), "clear"); e.set(qn("w:fill"), c); cell._tc.get_or_add_tcPr().append(e)
    p = d.add_paragraph(style="Title"); p.paragraph_format.space_after = Pt(4); pb = p._p.get_or_add_pPr().find(qn("w:pBdr"))
    r = say(p, "Five answers", 24, True, "14161A"); r.font.name = "Arial"; r._r.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Arial"); r._r.rPr.rFonts.set(qn("w:hAnsi"), "Arial")
    bd = OxmlElement("w:pBdr"); bt = OxmlElement("w:bottom"); bt.set(qn("w:val"), "nil"); bd.append(bt); p._p.get_or_add_pPr().append(bd) if pb is None else None
    top = d.add_table(1, 3); top.alignment = T.CENTER; top.autofit = False
    for c, w, t in zip(top.rows[0].cells, (74, 74, 30), ("Product:", "Paper, version:", "Day:")): c.width = Mm(w); say(c.paragraphs[0], t + " ", 10.5, True)
    d.add_paragraph().paragraph_format.line_spacing = Pt(6)
    small = ["", "Name, country, and on which list", "Who may ask, from what amount, what fee, how long", "", "Who keeps what is behind it, which queue, any scheme"]
    t = d.add_table(6, 2); t.alignment = T.CENTER; t.autofit = False
    for tb, ws in ((top, (74, 74, 30)), (t, (152, 26))):
        for col, w in zip(tb.columns, ws): col.width = Mm(w)
    for i, row in enumerate(t.rows):
        row.height_rule = H.EXACTLY if i < 5 else H.AT_LEAST; row.height = Mm([32, 35, 41, 36, 41, 22][i]); a, b = row.cells; a.width, b.width = Mm(152), Mm(26)
        for c in (a, b): edge(c, top=12, left=12, bottom=12, right=12)
        if i == 5: break
        p = a.paragraphs[0]; p.paragraph_format.space_before = Pt(4); say(p, f"{i + 1}  ", 12, True); say(p, QUESTIONS[i], 12, True)
        if small[i]: say(a.add_paragraph(), small[i], 9.5, color="454A52")
        a.add_paragraph(); p = b.paragraphs[0]; p.paragraph_format.space_before = Pt(4); say(p, "Page:", 10.5, True); b.add_paragraph(); shade(b, "FFF1C4")
    f = t.rows[5].cells[0].merge(t.rows[5].cells[1])
    for n, line in enumerate(("Date of the paper:", "Date of the newest notice:", "Who keeps the interest?")): p = f.paragraphs[0] if n == 0 else f.add_paragraph(); p.paragraph_format.space_before = Pt(4); say(p, line + " ", 10.5, True)
    p = d.add_paragraph(); p.paragraph_format.space_before = Pt(7); say(p, "Copy the sentence. Write the page. If the paper does not say, write: not stated. Read the newest notice last.", 10.5)
    p = d.add_paragraph(); p.paragraph_format.space_before = Pt(3); say(p, "Digital Money and Tokenisation, Without the Hype. Lecture 1.1.", 9, color="454A52")
    d.save(OUT / "five-answer-sheet-blank.docx"); print("five-answer-sheet-blank.docx")


def readme(): FOLDER.mkdir(parents=True, exist_ok=True); (FOLDER / "0-read-me-first.txt").write_text(block("0-read-me-first.txt") + "\n", encoding="utf-8"); print("0-read-me-first.txt")


for f in (readme, press, terms, answers, blank, real):
    if not only or f.__name__ == only: f()
