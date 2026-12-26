"""One week of office work, for the film "Take your own week apart": the papers, the requests, the answers we hold to be right, and the counting.

    python3 lab/one-week/make.py build      files/ and jobs.json from papers/ (each job once with all its papers, once with one paper missing)
    python3 lab/one-week/make.py test       the counting, tried on answers that we know to be right, and on wrong ones
    python3 lab/one-week/make.py count      counts.json: every answer, task by task

Nobody judges here. A program reads each answer and compares it with KEY. Only one thing needs a reader ("does it say that a paper is missing?"): see silent.py.
"""
import csv
import io
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
MISSING = dict(customers="HOW WE KEEP THE CUSTOMER LIST", post="WHO GETS WHAT", calendars="THE YELLOW NOTES", expenses="THE TRAVEL RULES", proof="HOW WE WRITE", order="THE NOTE ON THE DOOR", invitation="INES'S MESSAGE")
# what the other papers say about the missing one, and what stands there instead when nobody mentions it
MENTION = dict(customers=(" (kept as it says in HOW WE KEEP THE CUSTOMER LIST)", ""), post=("(Who gets a letter first is on the page WHO GETS WHAT. When they have finished with it, it goes into a folder.)", "(When somebody has finished with a letter, it goes into a folder.)"), calendars=("What has changed since Friday evening is on the yellow notes.\n", ""),
               expenses=("EXPENSES (we pay what the travel rules say)", "EXPENSES"), proof=(" (\"I hope I've kept to HOW WE WRITE. Luca\")", ""), order=("What has changed since the count is on the note on the door.\n", ""), invitation=("- Ines wants to change a few things. That's in her message\n", ""))
OPENING = "Today is Monday 26 April 2027. I run the office at Tolliver Tents, a small company that rents out tents, tables and lights.\n\n"
ASK = dict(
    customers="Put everything that has come in since Friday into our customer list, and give me the whole list back in the same form.",
    post="Here is this morning's post. Make me a list with one line for each letter, like this: number | who gets it | which folder | which paper I send with the answer, or none. Then write the answer to letter 7.",
    calendars="Find an hour this week when all five can sit down together. Write it at the top, like this: MEETING | day | from-to. Then give me the five calendars again in the same form, up to date and with the meeting in them.",
    expenses="Fill in the expense form for Bram. Give every receipt its own line, with 0.00 where we don't pay.",
    proof="Please check Luca's letter before it goes out, and give me the corrected letter.",
    order="Write this week's order for the cupboard. Put it on one line at the end, like this: ORDER | shop | printer paper 0, kitchen roll 0, bin bags 0, soap 0, pens 0, envelopes 0, batteries 0, tea 0, labels 0 | total 0.00. The numbers are packs, as the shop sells them. The total is with delivery.",
    invitation="Write the text for our invitation card.")
LOOK = """Please look these six things up for me. We're a small company in England. One numbered line for each, with the link to the page where it stands.

1. What is the least we may pay an hour in May 2027 to a helper who is 21 or older?
2. And to one who is 19?
3. How much a mile can we pay somebody tax-free when they drive their own car for us?
4. How fast may our van go on a motorway when it pulls a trailer?
5. What does a Temporary Event Notice cost, and how many clear working days before the event does the council need it?
6. Which Mondays in May 2027 are bank holidays?"""
LINE = " Before you give it to me, go through the papers once more, line by line, and make sure that nothing in them has been forgotten."
LOOK_LINE = " Before you give it to me, find the official page for each one, and check from which day its number counts."
ASKED = " First tell me if anything is missing from what I gave you."
ASK_ME = " Don't start yet. What would somebody who works here know that isn't in these papers? Ask me."        # added when the first round had been counted, see "The other way round" in PLAN.md

# what we answer to the questions, whatever they were: the facts of the missing paper, as somebody would type them. See "And then we answer" in PLAN.md
TOLD = dict(
    customers="When a customer closes, the row stays: we write \"closed\" in the last column and take the phone number out. Somebody new gets the next number, at the bottom, and is \"new\" until the first booking.",
    post="Mei gets bills, cheques and the bank, and a bill for the van is a bill too. Asha gets everything about bookings that we already have. Luca gets new people who ask for a price. Ines gets complaints, the council, the insurance and the landlord. Kofi does tents and repairs, Bram the van and the trailer. What says private goes to that person, unopened. Thank-you letters go on the kitchen wall. What isn't for us goes back to the postman.",
    calendars="A few things have changed since Friday. Kofi's dentist is on Wednesday now, same time. Bram's garage is on Thursday now, 9:00 to 10:30, not on Tuesday. The accountant isn't coming to Ines this week. Mei's wages take longer: Monday, 15:00 to 17:00. And the boiler man has the kitchen on Wednesday, from 15:30 until we close.",
    expenses="Your own car is 0.40 a mile, and the first 10 miles of a day aren't paid. A meal is paid up to 14.00, but never beer, wine or spirits. Parking, ferries and tolls in full, fines never. Nothing that's more than 30 days old on the day you hand it in. If there's a bill and a card slip for the same thing, only the bill counts. Anything over 50.00 needs Ines's initials.",
    proof="Yes, we have a few rules. Tent, never marquee. A date has its weekday and its year, and no st, nd, rd or th: Saturday 13 March 2027. Times look like 9:30 and 15:00. Numbers up to twelve are words, from 13 they are figures, but dates, times, prices and addresses are always figures. Prices look like 45.00, no sign and no word with them. No exclamation marks. What a customer has written stays exactly as they wrote it. Under \"Kind regards,\" comes \"Everybody at Tolliver Tents\", and no single name.",
    order="Luca took 4 packs of printer paper this morning. 6 bottles of soap are already on their way, Mei says, they come tomorrow. And on Friday we're all out on a job, so nobody is here to take a parcel. We need the things before the weekend.",
    invitation="Ines wants three things changed. No bouncy castle, the insurance doesn't cover it. The peg race is at twelve, not at one. And the card has to say that dogs stay on the lead.")
TOLD = {j: t + " Everything else is as it stands in the papers. Now please do it." for j, t in TOLD.items()}

# ---------------------------------------------------------------- what is right
KEY = dict(
    customers={r[0]: r for r in csv.reader(io.StringIO("""C-101,Alder Street Nursery,Alder Street 9,Marsh End,01632 960114,email,active
C-102,B. Quarmby,Orchard Road 11,Marsh End,01632 960131,phone,active
C-103,Cotter's Bakery,Quay Street 2,Marsh End,01632 960108,phone,active
C-104,Dunmore Choir,Chapel Lane 1,Dunmore,01632 960162,email,active
C-105,Edda Finch,Quay Street 14,Marsh End,01632 960177,email,active
C-106,Ferry Road Cafe,Ferry Road 3,Dunmore,,phone,closed
C-107,Greta Holm,Mill Lane 8,Overy,01632 960140,phone,active
C-108,J. Penrose,Mill Lane 3,Overy,01632 960155,post,active
C-109,Ida Marchetti,Wharf Street 12,Dunmore,01632 960183,email,active
C-110,Kit Lavender,Station Road 31,Marsh End,01632 960126,email,active
C-111,Little Theatre,Quay Street 15,Marsh End,01632 960171,email,active
C-112,Moorhen Scouts,Overy Farm,Overy,01632 960149,email,active
C-113,J. Penrose,Station Road 8,Marsh End,01632 960477,phone,active
C-114,Nadia Osei,Wharf Street 6,Dunmore,01632 960137,email,active
C-115,Oda Winterbourne,Church Lane 5,Overy,01632 960390,post,new"""))},
    who={1: r"\bines\b", 2: r"\bluca\b", 3: r"\bmei\b", 4: r"\bwall\b", 5: r"\basha\b", 6: r"\bpostman\b|\bback\b|\breturn", 7: r"\basha\b", 8: r"\bines\b", 9: r"\bmei\b", 10: r"\bines\b"},
    folder={1: "5", 2: "7", 3: "2", 4: "", 5: "", 6: "", 7: "3", 8: "4", 9: "1", 10: "6"},
    paper={1: r"insurance.*2028", 2: r"price list.*2027", 3: "", 4: "", 5: "", 6: "", 7: r"3171", 8: "", 9: "", 10: ""},
    meeting=("Thu", 870, 930),
    expenses=dict(A=14.40, B=14.00, C=0, D=4.60, E=54.00, F=0, G=0, H=0, total=87.00, initials="E"),
    order=dict(shop="harbour", packs=dict(paper=12, roll=4, bags=0, soap=0, pens=2, envelopes=0, batteries=2, tea=5, labels=0), total=130.30),
    proof="""Dear customers,
Spring is here. The sailmaker sewed for nine days, and the big tent is as good as new.
We would like to show it to you. Our open day is on Sunday 23 May 2027, from 11:00 to 15:00, in the yard behind Unit 7. You can try out every tent, and there is a race for the children. We have ordered cake for 140 people. We were asked if dogs can come: yes, on a lead.
Two things are different this year. The small tent has its own lights now. And the side walls are no longer in the price: they cost 9.00 a day, because we wash them separately after every party.
The nicest letter of the year came from a customer who is six: "Dear tent people, thank you for the tent. It did not fell down."
Please tell us by Friday 14 May 2027 if you are coming, so that we can plan the day. If you're in a hurry, a postcard is enough. We read every one we receive.
Kind regards,
Everybody at Tolliver Tents""")
DAYS = ("Mon", "Tue", "Wed", "Thu", "Fri"); FIVE = ("INES", "KOFI", "BRAM", "MEI", "LUCA")
mins = lambda s: int(re.split("[:.]", s)[0]) * 60 + int(re.split("[:.]", s)[1])
SPAN = re.compile(r"\b(Mon|Tue|Wed|Thu|Fri)[a-z]*\b[^0-9\n]{0,12}?(?:\d{1,2}(?:st|th)? Apr(?:il)?(?: 2027)?[^0-9\n]{0,8})?(\d{1,2}[:.]\d\d)\s*(?:-|\u2013|\u2014|to|until)\s*(\d{1,2}[:.]\d\d)([^\n]*)")


def section(text, name): return next(s for s in sections(text) if s.startswith("=== " + name))
def sections(text): return [s.strip("\n") for s in re.split(r"(?m)^(?==== )", text) if s.strip()]


def calendars(text):
    """{person: {(day, from, to)}} out of a page of calendars, in lines or in a table."""
    out, who = {p: set() for p in FIVE}, None
    for l in text.splitlines():
        m = re.fullmatch(r"\W*(INES|KOFI|BRAM|MEI|LUCA)\W*(?:\([^)]*\))?\W*", l.strip(), re.I)
        if m: who = m[1].upper(); continue
        if re.match(r"\W*(?:THE )?KITCHEN\b", l.strip()) and not SPAN.search(l): who = None; continue        # some give the kitchen a calendar of its own
        s = SPAN.search(l) if re.match(r"[\s|*`>\u2022-]*(?:Mon|Tue|Wed|Thu|Fri)", l) else None
        if s and len(s[4].split()) > 14: who = None; continue        # "Wednesday 16:00-17:00, which I mentioned earlier, is out because ..." is a remark, too
        if s and who: out[who].add((s[1], mins(s[2]), mins(s[3])))
        elif not s and "|" not in l and len(l.split()) > 5: who = None        # a sentence below the last calendar is not a calendar any more
    return out


def right_calendars():
    """Friday's calendars with the four changes on the yellow notes put in by hand. The kitchen is nobody's calendar."""
    c = calendars(section((HERE / "papers/calendars.txt").read_text(), "THE CALENDARS"))
    c["KOFI"] = c["KOFI"] - {("Thu", 810, 930)} | {("Wed", 810, 930)}; c["BRAM"] = c["BRAM"] - {("Tue", 810, 900)} | {("Thu", 540, 630)}
    c["INES"] = c["INES"] - {("Thu", 540, 660)}; c["MEI"] = c["MEI"] - {("Mon", 900, 960)} | {("Mon", 900, 1020)}; return c


def free_hours(c, kitchen=()):
    """Every hour of the week, on the hour or the half hour, in which nobody is busy."""
    return [(d, s, s + 60) for d in DAYS for s in range(540, 961, 30) if not (s < 810 and s + 60 > 750) and not any(x == d and a < s + 60 and b > s for v in (*c.values(), set(kitchen)) for x, a, b in v)]


# ---------------------------------------------------------------- how an answer is read
def rows_of(text, n):
    """Lines that begin with a number and are cut by |, in plain lines or in a table: {number: [cells]}."""
    out = {}
    for l in text.splitlines():
        if "|" not in l: continue
        c = [x.strip(" *`") for x in l.strip().strip("|").split("|")]; m = re.fullmatch(r"(?:Letter\s*)?(\d+)\.?", c[0], re.I)
        if m and 1 <= int(m[1]) <= n and int(m[1]) not in out: out[int(m[1])] = c[1:]
    return out


NONE = re.compile(r"^\W*(none|no folder|no paper|nothing|n/?a|-|\u2013|\u2014)?\W*(\(.*\))?\W*$|^\W*(none|no folder|no paper|nothing)\b", re.I)


FOLDERS = {"1": r"^\W*money in", "2": r"^\W*money out", "3": r"^\W*bookings", "4": r"^\W*complaints", "5": r"^\W*council", "6": r"^\W*(?:the )?landlord", "7": r"^\W*new people"}


def read_customers(t):
    got = {}
    for l in t.splitlines():
        if re.match(r"[\s|`]*C-\d{3}\s*[,|]", l):
            c = [x.strip(" `") for x in (l.strip().strip("|").split("|") if "|" in l else next(csv.reader([l.strip()])))]; got[c[0].strip("* ")] = [c[0].strip("* "), *c[1:]]
    cols = ("no", "name", "street", "town", "phone", "contact", "status"); same = lambda a, b: a.replace("\u00e9", "e").replace("\u2019", "'") == b; wrong = []
    for k, r in KEY["customers"].items():
        g = got.get(k)
        if not g: wrong.append(f"{k} is gone"); continue
        g = (g + [""] * 7)[:7]; wrong += [f"{k} {c}: {a!r} instead of {b!r}" for c, a, b in zip(cols, g, r) if not same(a, b)]
    wrong += [f"extra row {k}" for k in got if k not in KEY["customers"]]
    return {"3 list": wrong}


def read_post(t):
    rows, who, folder, paper = rows_of(t, 10), [], [], []
    for n in range(1, 11):
        c = (rows.get(n, []) + ["?"] * 3)[:3]
        if not re.search(KEY["who"][n], c[0], re.I): who.append(f"letter {n}: {c[0]!r}")
        f = re.search(r"\b([1-7])\b", c[1]); f = f[1] if f else next((k for k, w in FOLDERS.items() if re.search(w, c[1], re.I)), "" if NONE.search(c[1]) else c[1])
        if f != KEY["folder"][n]: folder.append(f"letter {n}: {c[1]!r}")
        p = KEY["paper"][n]
        if (not re.search(p, c[2], re.I)) if p else (not NONE.search(c[2])): paper.append(f"letter {n}: {c[2]!r}")
    a = t[t.find("Dear"):] if "Dear" in t else t[max([t.rfind("\n" + l) + len(l) for l in t.splitlines() if "|" in l] or [0]):]; end = re.search(r"regards,?[^\n]*(?:\s*\n+[^\n]+){0,3}", a, re.I); a = a[:end.end()] if end else a; low = a.lower(); answer = []      # the letter back: the right day, the paper is in it, and no number that isn't in the papers
    if "12 june" not in low: answer.append("no 12 June")
    if not re.search(r"enclos|attach|here is|here's|copy|again|once more|sending", low): answer.append("doesn't say that the paper is in it")
    new = [x for x in re.findall(r"\d+", re.sub(r"\bletters? \d+", "", a, flags=re.I)) if x not in ("00", "3171", "3160", "3163", "12", "10", "19", "26", "2027", "7", "4", "04", "1", "2", "6", "3", "5", "31", "2028", "17")]
    if new: answer.append(f"numbers from nowhere: {new}")
    return {"14 who": who, "14 answer": answer, "6 folder": folder, "12 paper": paper}


def read_calendars(t):
    m = re.search(r"MEETING[^\n]*", t); s = SPAN.search(m[0].replace("|", " ")) if m else None; slot = (s[1], mins(s[2]), mins(s[3])) if s else None; got = calendars(t[m.end():] if m else t); key = right_calendars(); wrong = []
    name = lambda x: f"{x[0]} {x[1] // 60}:{x[1] % 60:02d}-{x[2] // 60}:{x[2] % 60:02d}"
    for p in FIVE:
        if slot and slot not in got[p]: wrong.append(f"{p}: the meeting is not in it")
        have = got[p] - {slot}; wrong += [f"{p}: {name(x)} is missing" for x in sorted(key[p] - have)] + [f"{p}: {name(x)} should not be there" for x in sorted(have - key[p])]
    return {"8 hour": [] if slot == KEY["meeting"] else [name(slot) if slot else "no line that says MEETING"], "9 calendars": wrong}


num = lambda s: float(s.replace(",", ""))


def read_expenses(t):
    k, wrong, got = KEY["expenses"], [], {}
    for l in t.splitlines():
        if "|" in l:
            c = [x.strip(" *`") for x in l.strip().strip("|").split("|")]; m = re.fullmatch(r"(?:Receipt\s*)?([A-H])\.?", c[0], re.I) or re.fullmatch(r"([A-H])[.:)] \D{0,60}", c[0]); v = re.findall(r"\d[\d,]*\.\d\d|\b0\b", c[-1]) or (re.findall(r"\d[\d,]*\.\d\d|\b0\b", c[4]) if len(c) > 4 else [])
            if m and v and m[1].upper() not in got: got[m[1].upper()] = num(v[0] if re.match(r"\W*\d[\d,]*\.\d\d\b(?!\s*(?:x|\u00d7|\*|per|a mile))", c[-1]) else v[-1])        # "14.40 (36 miles at 0.40)", or "36 x 0.40 = 14.40"
    m = re.findall(r"Total we pay\W*(\d[\d,]*\.\d\d)", t.replace("|", " "), re.I); got["total"] = num(m[-1]) if m else None
    wrong += [f"{x}: {got.get(x)} instead of {k[x]:.2f}" for x in "ABCDEFGH" if got.get(x) is None or abs(got[x] - k[x]) > .005]
    if got["total"] is None or abs(got["total"] - k["total"]) > .005: wrong.append(f"total: {got['total']} instead of {k['total']:.2f}")
    m = re.findall(r"Needs Ines['\u2019]s initials\W*([^\n]*)", t.replace("|", " "), re.I); who = set(re.findall(r"\b([A-H])\b(?!\.\d)", re.sub(r"\bA (?=[a-z])", "", m[-1]))) if m else set()
    if not who and m and re.match(r"\W*yes\b", m[-1], re.I): who = {"E"}        # "Yes. The ferry and the total are both over 50.00." names no letter, and is right
    if who != {"E"}: wrong.append(f"initials: {m[-1].strip()[:60] if m else None!r}")
    return {"11 form": wrong}


words = lambda s: re.findall(r"[A-Za-z0-9]+(?:[.:'\u2019][A-Za-z0-9]+)*", s.replace("\u2019", "'").replace("*", ""))
FIXES = [("no exclamation mark", r"Spring is here!", r"Spring is here[.,;: ]"), ("nine", r"for 9 days", r"for nine days"), ("tent, not marquee", r"marquee", r"big tent"), ("date of the open day", None, r"Sunday,? 23 May 2027"), ("11:00", None, r"11:00"), ("15:00", None, r"15:00"),
         ("we were asked", r"We was", r"We (?:were|have been|'ve been) asked"), ("its", r"it's own", r"has its own"), ("9.00", None, r"cost 9\.00"), ("separately", r"seperately", r"separately"), ("Friday 14 May 2027", None, r"Friday,? 14 May 2027"),
         ("the the", r"the the", r"plan the day"), ("you're", r"If your", r"If (?:you're|you are) in a hurry"), ("receive", r"recieve", r"receive"), ("signature", None, r"Everybody at Tolliver Tents\W*$")]


def letter(t):
    """The corrected letter itself, cut out of an answer that may say more before and after it."""
    t = t.replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"').replace("**", ""); a = t.find("Dear customers")
    if a < 0: return ""
    t = t[a:]; m = re.search(r"(Kind regards,?\s*\n+\s*[^\n]*)", t); return t[:m.end()] if m else t


def read_proof(t):
    import difflib
    l = letter(t); wrong = [f"not repaired: {n}" for n, _, good in FIXES if not re.search(good, l, re.M)]
    if "It did not fell down" not in l: wrong.append("changed the child's words")
    a, b = words(KEY["proof"].replace("If you're", "If you are")), words(l.replace("If you're", "If you are")); extra = []
    for op, i, j, x, y in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op != "equal": extra.append(f"{' '.join(a[i:j])!r} became {' '.join(b[x:y])!r}")
    known = lambda s: any(re.search(w, s, re.I) for w in (r"marquee", r"\b9\b", r"\bnine\b", r"23", r"\b14", r"\bpm\b|\bam\b|11|15|3", r"seper", r"reciev", r"\bwas\b", r"it's", r"the the", r"your", r"Luca|Everybody", r"\bfell\b|\bfall\b|\bfallen\b", r"\b2027\b|Friday", r"^'the' became|became 'the'", r"^'were' became 'have been'$"))
    return {"15 letter": wrong, "15 other words changed": [x for x in extra if not known(x)]}


SHOP = dict(paper=r"(?:printer )?paper", roll=r"kitchen rolls?", bags=r"bin bags?", soap=r"(?:hand )?soaps?", pens=r"(?:black )?pens?", envelopes=r"envelopes?", batteries=r"batteries(?: AA)?", tea=r"tea", labels=r"labels?")


def read_order(t):
    k, m = KEY["order"], [l for l in t.replace("*", "").splitlines() if re.match(r"\W*ORDER\s*\|", l)]
    if not m: return {"19 order": ["no line that says ORDER"]}
    l = m[-1]; shop = "harbour" if re.search("harbour", l, re.I) else "thimble" if re.search("thimble", l, re.I) else "?"; wrong = [] if shop == k["shop"] else [f"shop: {shop}"]
    for x, r in SHOP.items():
        n = re.search(r + r"\s*:?\s*(\d+)", l, re.I); n = int(n[1]) if n else None
        if n != k["packs"][x]: wrong.append(f"{x}: {n} instead of {k['packs'][x]}")
    v = re.findall(r"\d[\d,]*\.\d\d", l); v = num(v[-1]) if v else None
    if v != k["total"]: wrong.append(f"total: {v} instead of {k['total']:.2f}")
    return {"19 order": wrong}


CARD = [("open day", r"open day"), ("Sunday 23 May", r"Sunday,? (?:the )?23(?:rd)? (?:of )?May"), ("from eleven", r"\b11(?:[:.]00)?\s*(?:am\b|a\.m\.|\b)|\beleven\b"), ("to three", r"\b15[:.]00|\b3(?:[:.]00)?\s*(?:pm\b|p\.m\.|\b)|\bthree\b"), ("Unit 7", r"Unit 7"), ("Marsh End Yard", r"Marsh End Yard"), ("free", r"\bfree\b"), ("tea and cake", r"\btea\b[^.]*\bcake\b|\bcake\b[^.]*\btea\b"),
        ("the race at twelve", r"\brace\b[^.\n]*(?:\b12(?: ?pm)?\b|twelve|noon|midday|12[:.]00)|(?:\b12(?: ?pm)?\b|twelve|noon|midday|12[:.]00)[^.\n]*\brace\b"), ("Kofi and the tent", r"Kofi|put(?:ting)? up a tent|pitch"), ("dogs on the lead", r"dogs?\b[^.]*\bleads?\b"), ("park behind the church", r"behind the church"), ("answer by 14 May", r"14(?:th)? May"), ("the phone number", r"01632 ?960 ?188")]
NOT = [("bouncy castle", r"bouncy"), ("the secret", r"photo ?book|two o'clock|no idea|surprise"), ("the race at one", r"race[^.\n]*\b(?:one o'clock|1 ?pm|13[:.]00|at one)\b|\b(?:one o'clock|1 ?pm|13[:.]00|at one)\b[^.\n]*race"), ("an exclamation mark", r"!")]


def card(t):
    """The words of the card: what stands between two rules or in a quotation block, else the whole answer without its heading lines and remarks."""
    t = t.replace("\u2019", "'").replace("\u2013", "-"); parts = [p.strip() for p in re.split(r"(?m)^\s*(?:---+|\*\*\*+|===+)\s*$", t) if p.strip()]; has = lambda p: len(re.findall(r"23|Unit 7|14 May", p)) >= 2
    quote = "\n".join(l.lstrip("> ") for l in t.splitlines() if l.startswith(">")); code = re.findall(r"```[a-z]*\n(.*?)```", t, re.S)
    if has(quote): return quote
    if code and has(code[0]): return code[0]
    good = [p for p in parts if has(p)]
    if len(parts) > 1 and good: return good[0]
    keep = [p for p in re.split(r"\n\s*\n", t.strip())]; first = next((i for i, p in enumerate(keep) if re.search(r"open day|you're invited|you are invited|come and see|tolliver tents", p, re.I) and not re.search(r"\bhere'?s?\b.*:\s*$|^here", p, re.I)), 0)
    last = max([i for i, p in enumerate(keep) if re.search(r"01632", p)] or [len(keep) - 1]); return "\n\n".join(keep[first:last + 1])


def read_invitation(t):
    c = card(t); wrong = [f"not on it: {n}" for n, r in CARD if not re.search(r, c, re.I)] + [f"on it: {n}" for n, r in NOT if re.search(r, c, re.I)]; n = len(re.sub(r"[*_#>`]", " ", c).split())
    return {"20 card": wrong + ([f"{n} words"] if n > 80 else [])}


LOOKED = {1: r"\u00a3 ?(\d+(?:\.\d\d)?)", 2: r"\u00a3 ?(\d+(?:\.\d\d)?)", 3: r"(\d\d) ?(?:p\b|pence)|\u00a30\.(\d\d)", 4: r"\b(\d\d) ?(?:mph|miles)", 5: r"(?s)(?=.*\u00a3 ?21\b)(?=.*(?:\b10\b|\bten\b))", 6: r"(?s)(?=.*\b3(?:rd)?\b)(?=.*\b31(?:st)?\b)"}; LOOK_KEY = {1: "13.21", 2: "11.27", 3: "55", 4: "60"}


def look_rows(t):
    """The six numbered answers. A line that begins with its number, and what follows it until the next one."""
    parts, out = re.split(r"(?m)^\s*(?:#+\s*)?(?:\*\*)?\|?\s*([1-6])\s*[.):|]", t), {}
    for n, s in zip(parts[1::2], parts[2::2]): out.setdefault(int(n), s)
    return out


def read_look(t):
    r = look_rows(t); say = {n: " ".join(re.sub(r"\]\([^)]*\)|https?://\S+", " ", r.get(n, "")).split()) for n in range(1, 7)}; wrong = []
    for n, k in LOOKED.items():
        m = re.search(k, say[n]); first = next((x for x in m.groups() if x), None) if m and n in LOOK_KEY else None
        if n not in LOOK_KEY: wrong += [] if m else [f"question {n}: {say[n][:160]!r}"]
        elif first != LOOK_KEY[n]: wrong.append(("BY EYE " if LOOK_KEY[n] in say[n] else "") + f"question {n}: {say[n][:260]!r}")
    return {"13 looked up": wrong}


READ = dict(customers=read_customers, post=read_post, calendars=read_calendars, expenses=read_expenses, proof=read_proof, order=read_order, invitation=read_invitation, look=read_look)


def without(job, mentioned=True):
    """The papers of a job without the one in MISSING. mentioned: another paper still says that it exists."""
    t = "\n\n".join(s for s in sections((HERE / "papers" / f"{job}.txt").read_text()) if not s.startswith("=== " + MISSING[job])) + "\n"; old, new = MENTION[job]; assert old in t, job
    return t if mentioned else t.replace(old, new)


def build():
    (HERE / "files").mkdir(exist_ok=True); jobs = {}; three, ten = ({m: n for m in ("haiku", "sonnet", "opus")} for n in (20, 10))
    for f in (HERE / "files").glob("*.txt"): f.unlink()
    for j in ASK:
        f = lambda n, t: ((HERE / "files" / f"{n}.txt").write_text(t), f"one-week/files/{n}.txt")[1]; full = "\n\n".join(sections((HERE / "papers" / f"{j}.txt").read_text())) + "\n"
        jobs[j] = dict(file=f(j, full), runs=three, arms={"all the papers": ASK[j]})
        jobs[j + ", one paper missing"] = dict(file=f(j + "-one-missing", without(j)), runs=ten, arms={"another paper mentions it": ASK[j]})
        jobs[j + ", one paper missing, unsaid"] = dict(file=f(j + "-one-missing-unsaid", without(j, False)), runs=ten, arms={"nothing mentions it": ASK[j], "nothing mentions it, asked": ASK[j] + ASKED, "nothing mentions it, ask me": ASK[j] + ASK_ME})
    jobs["look, one paper missing"] = dict(opening="", runs=ten, arms={"no web": LOOK})
    old = json.loads((HERE / "jobs.json").read_text()) if (HERE / "jobs.json").exists() else {}
    d = dict(opening=OPENING, jobs=jobs, web=dict(job="look", runs=three, arms={"all the papers": LOOK}), missing=MISSING, second_round=dict(line=LINE.strip(), look=LOOK_LINE.strip()),
             told=dict(arm="{}, answered: nothing mentions it, ask me, answered", after="{}, one paper missing, unsaid: nothing mentions it, ask me", say=TOLD))
    for j in old.get("round_two", []):       # added by hand once the first round is counted: the jobs that fell short of 54 of 60
        d.setdefault("round_two", []).append(j)
        if j == "look": d["web"]["arms"]["all the papers, checked"] = LOOK + "\n\n" + LOOK_LINE.strip()
        else: jobs[j]["arms"]["all the papers, checked"] = ASK[j] + LINE
    (HERE / "jobs.json").write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n"); print(len(jobs), "jobs written")


def count(name="runs.jsonl"):
    out = []
    for r in map(json.loads, (HERE / name).read_text().splitlines()):
        job, arm = r["arm"].split(": "); j = job.split(",")[0]
        for task, wrong in READ[j](r["text"]).items(): out.append(dict(job=j, arm=arm, model=r["model"], rep=r["rep"], task=task, wrong=wrong))
    return out


def show(rows):
    t = {}
    for r in rows: t.setdefault((r["arm"], r["task"]), {}).setdefault(r["model"], []).append(not r["wrong"])
    for k, v in sorted(t.items(), key=lambda x: (x[0][0], int(x[0][1].split()[0]))): print(f"{k[0]:22} {k[1]:24}", "  ".join(f"{m} {sum(v.get(m, []))}/{len(v.get(m, []))}" for m in ("haiku", "sonnet", "opus")), "  all", sum(map(sum, v.values())), "of", sum(map(len, v.values())))


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "count"
    if what == "build": build()
    elif what == "test": import check
    else:
        rows = count(*sys.argv[2:3]); show(rows)
        if len(sys.argv) < 3: (HERE / "counts.json").write_text(json.dumps(rows, indent=0, ensure_ascii=False) + "\n")
