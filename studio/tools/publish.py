#!/usr/bin/env python3
"""The words around a piece: who made it, what we own, what it is not, chapters, sources. One source for all of them: studio/channel.yaml.

    python3 studio/tools/publish.py episodes/<slug> [more]     writes build/upload.md: titles, description, chapters, pinned comment, what to tick on YouTube
    from publish import opening, closing, slots                article.py uses these for the lines at the start and the end of an article

What a film promises "under this video" is in its front matter too: copy: {title, text} for words to paste, files: "what is in the zip" for a download (its address: the film's own page on our website, or files_page in channel.yaml while the website has no address).
A film's chapters are in its script's front matter:   chapters: {coin: "A coin that made 44%", rule: "Fifty accounts"}   (scene id: title; the first must start at 0:00)
"""
from __future__ import annotations

import json, re, sys
from datetime import date
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
CHANNEL = yaml.safe_load((ROOT / "studio/channel.yaml").read_text(encoding="utf-8"))
SLOT = re.compile(r"\[INSTRUCTOR-INPUT[^\]]*\]")
ADDRESS = str(yaml.safe_load((ROOT / "studio/site/site.yaml").read_text(encoding="utf-8")).get("address") or "").rstrip("/")      # our own website, once it stands somewhere: files and sources are there then
for k, p in (("files_page", "files.html"), ("sources_page", "index.html")):
    if ADDRESS and SLOT.search(str(CHANNEL.get(k, ""))): CHANNEL[k] = f"{ADDRESS}/{p}"
LANES = {"money": "money", "investing": "money", "crypto": "crypto", "career": "career"}
INDEPENDENT = "Independent: not made, sponsored or approved by any company named here."

WHAT_IT_IS = {   # section 4.3 to 4.6: (one line, whole paragraph)
    "money": ("General education, not financial advice. It does not take your situation into account, and it is not a recommendation to buy, sell or hold anything. Investments can fall in value.",
              "This is general education. It does not take your situation into account, and it is not a recommendation to buy, sell or hold anything. Investments can fall in value, and you can lose money. Past results do not predict the future. AI tools make mistakes: check every number at the source. {licences} Facts were checked in {checked} and may have changed."),
    "crypto": ("General education about how digital assets work. It is not an offer, and not an invitation to buy, sell or trade. You can lose everything you put in.",
               "This is general education about how digital assets work. It is not an offer, an advertisement for any service, or an invitation to buy, sell or trade. Prices can fall to zero. If a firm that holds your assets fails, there may be no scheme that pays you back. Rules differ by country: check your regulator's own list before you deal with any firm. Nobody named here paid for this, saw it first or approved it. {licences}"),
    "career": ("The candidates are invented. The scores come from our own test. No result is promised.",
               "The people in this film are invented. The scores come from our own test: how we tested stands below, under Sources. No company named here took part, paid or approved. We can't promise a job, an interview or a pay rise."),
    "ai": ("Invented company, invented people. Real answers, from our own test.", "The company and the people in this film are invented. The answers are real, from our own test: how we tested stands below, under Sources. AI tools change quickly and make mistakes: check before you send."),
    "law": ("General information, not legal advice. Laws differ by country and by contract, and rulings can be changed on appeal.",
            "This is general information, checked in {checked}. It is not legal advice. Laws differ by country and by contract, and rulings can be changed on appeal. The rulings are linked, so that you can read them yourself."),
}


def kind(meta): return LANES.get(str(meta.get("lane", "")).lower(), "ai")
def checked(meta): return str(meta.get("checked") or "December 2026")
def tidy(t): return t.replace("..", ".")
def lines(meta):
    k = kind(meta); own = [WHAT_IT_IS[k]] if k in ("money", "crypto") else []
    return k, own + ([WHAT_IT_IS["law"]] if meta.get("law") else [])


def opening(meta):
    """What we own stands near the start of anything about money. After the first paragraphs, so that the first line stays the story's."""
    k = kind(meta); return f"*{CHANNEL['interests'][k]} {'Education, not advice.' if k == 'money' else 'I won’t tell you to buy any of it.'}*" if k in ("money", "crypto") else ""


def closing(meta):
    """The last lines of an article."""
    k, own = lines(meta); n, out = CHANNEL["name"], []
    out.append(f"**Who answers for this.** {n} read every line of this article and answers for what it says. Claude, an AI model, did most of the research and wrote the draft. The sources are linked where they are used, so that you can check them too. If you find a mistake, write to {CHANNEL['contact']}. We correct in public and say what changed.")
    out.append(tidy(" ".join([*([CHANNEL["interests"][k]] if k in ("ai", "career") else []), INDEPENDENT, *(a for a, _ in own), f"Facts checked in {checked(meta)}."])))
    return out


def closing_linkedin(meta):
    """The last lines of a LinkedIn post: whose views these are, what the AI did and, about money, what he owns. A post stands alone, without the article's last lines."""
    k = kind(meta); own = f" {CHANNEL['interests'][k]} Education, not advice." if k in ("money", "crypto") else ""
    return f"These are my own views.{own} Claude, an AI model, did most of the research and wrote the first draft. I read every line, and I answer for it."


def slots(text): return sorted(set(SLOT.findall(text)))


def stamp(s): return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{int(s % 60):02d}" if s >= 3600 else f"{int(s // 60)}:{int(s % 60):02d}"


def describe(d: Path, given=None, name="upload.md"):
    """given: the chapters of a longer video that this piece is a part of (join.py), as [(second, title)]."""
    raw = (d / "script.md").read_text(encoding="utf-8"); meta = yaml.safe_load(re.match(r"^---\s*\n(.*?)\n---", raw, re.S).group(1)); n = CHANNEL["name"]; t = d / "build/timing.json"
    spoken = (json.loads(t.read_text()).get("voice") if t.exists() else None) or meta.get("voice") or {}; own = spoken.get("engine") == "recorded" and not spoken.get("mixed"); k = kind(meta); mine = meta.get("what_this_is") if k in ("ai", "career") else None      # a film without invented people writes its own paragraph; the ones about money stay as they are
    what = [("", mine) if mine else WHAT_IT_IS[k], *([WHAT_IT_IS["law"]] if meta.get("law") else [])]; problems = []
    made = (f"The voice in this film is {n}'s own, and {n} answers for every line. Claude, an AI model, did most of the research, the script and the drawings. The music was written as computer code by an AI model." if own else
            f"The voice in this film is computer generated. {n} read every line of it and answers for the film. Claude, an AI model, did most of the research, the script and the drawings. The music was written as computer code by an AI model.")
    if not own and k in ("money", "crypto"): problems.append("a computer voice on a money or crypto film: this is a draft until James records it (studio/audio/recorded.py)")
    ch, tm = [], json.loads(t.read_text()) if t.exists() else {}; short_one = 0 < tm.get("duration", 0) < 180      # a clip or a trailer: no chapters, no thumbnails to test
    if given: ch = list(given)
    elif tm and meta.get("chapters"):
        at = {s["id"]: s["start"] for s in tm["scenes"]}
        for i, (sid, title) in enumerate(meta["chapters"].items()):
            if sid not in at: problems.append(f"chapter for a scene that isn't there: {sid}"); continue
            ch.append((0 if i == 0 else at[sid], title))
        short = [b for (a, _), (c, b) in zip(ch, ch[1:]) if c - a < 10]
        if len(ch) < 3: problems.append("YouTube shows chapters from three on")
        if short: problems.append(f"chapters closer than ten seconds: {', '.join(short)}")
        if tm.get("estimated"): problems.append("the times are estimates: record the narration first")
    elif not short_one: problems.append("no chapters: add chapters: {scene: title} to the front matter")
    fill = lambda s: tidy(s.format(licences=CHANNEL["licences"], checked=checked(meta)))
    src = "\n".join(f"{i}. {v['what']}" + (f"\n   {v['url']}" if v.get("url") else "") for i, v in enumerate((meta.get("sources") or {}).values(), 1))
    page = f"{ADDRESS}/films/{d.name}/index.html" if ADDRESS and d.parent.name == "episodes" and not short_one else ""
    copy = meta.get("copy") or {}      # words that the film shows and people want to paste: copy: {title: ..., text: ...}
    desc = "\n\n".join(x for x in [meta.get("promise", ""), f"{copy['title'].upper()}\n{str(copy['text']).strip()}" if copy else "", f"FILES\n{str(meta['files']).strip()}\n{page or CHANNEL['files_page']}" if meta.get("files") else "", "HOW THIS WAS MADE\n" + made, "INTERESTS\n" + CHANNEL["interests"][k], "WHAT THIS IS\n" + "\n".join(fill(b) for _, b in what), "CHAPTERS\n" + "\n".join(f"{stamp(a)} {b}" for a, b in ch) if ch else "", "SOURCES\n" + src + (f"\nOur own tests, with every answer: {page}" if page and any("lab/" in str(v.get("where", "")) for v in (meta.get("sources") or {}).values()) else "") if src else "",
                                   f"CORRECTIONS\nNone so far. Found one? {CHANNEL['contact']}", INDEPENDENT + " Product names belong to their owners. We use them only to say which product we mean.", "I never message viewers first, I have no trading group, and I never sell a coin. Anybody who says so is not me." if k in ("money", "crypto") else ""] if x)
    pinned = ("Two things. I never message anybody first, and I don't sell signals, coins or places in a group: anybody who does is not me. And I don't answer questions about your own money here, because I don't know you. General questions are welcome."
              if k in ("money", "crypto") else str(meta.get("pinned") or "Every source is in the description. If you find a mistake, tell us: we correct in public and say what changed."))
    if len(desc) > 5000: problems.append(f"the description has {len(desc)} characters; YouTube stops at 5,000. Shorten the sources' texts")
    for b in ("<", ">"):
        if b in desc: problems.append(f"YouTube refuses the character {b} in a description")
    open_ = slots(desc)
    out = [f"# {meta['title']}\n", "## Titles to test\n", *(f"- {x} ({len(x)} characters)" for x in meta.get("titles") or [meta["title"]]), "\n## Description\n\n```", desc, "```\n", "## Pinned comment\n\n```", pinned, "```\n", "## On YouTube's upload page\n",
           "- [ ] Altered or synthetic content: **yes**. (The studio's rule: always tick it. It costs no reach.)", "- [ ] Paid promotion: no", "- [ ] Not made for children", "- [ ] Captions: upload build/captions.srt, language English", *(["- [ ] Thumbnails: put all three from build/thumbs into Test and compare"] if not short_one else ["- [ ] Related video: the film that this belongs to"] if meta.get("format") == "9:16" else []), "- [ ] Do not register the music with Content ID", *(["- [ ] End screen for the last 8 seconds: one video (Best for viewer) on the drawn frame, the subscribe button on the round sign"] if any(s["id"] == "receipt" for s in tm.get("scenes", [])) and not short_one else []), "- [ ] The highest quality that was rendered (4K if there is one)"]
    if open_: out += ["\n## Still open: only James can fill these in (studio/channel.yaml)\n", *(f"- {x}" for x in open_)]
    if problems: out += ["\n## To fix\n", *(f"- {x}" for x in problems)]
    (d / "build").mkdir(exist_ok=True); (d / "build" / name).write_text("\n".join(out) + "\n", encoding="utf-8"); print(f"{d.name}: {len(desc)} characters, {len(ch)} chapters, {len(open_)} open slots" + "".join(f"\n  fix: {p}" for p in problems))


if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    for x in sys.argv[1:]: describe(Path(x).resolve())
