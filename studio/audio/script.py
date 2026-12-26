"""Parse an episode script and turn display text into speakable text.

script.md
---------
    ---
    title: ...
    theme: ledger
    voice: {engine: kokoro, name: af_heart, speed: 1.0}
    ---

    ## hook {lead: 0.6, tail: 0.8}
    > A direction note. Never spoken. The scene author reads it.
    You own a share of Apple. [pause 0.4] Except, legally, you do not.

    [[register]] The register says the owner is {Cede & Co.|Seed and Co}.

`## id` opens a scene (the id is the function name in scenes.js). `[[name]]` is a
cue the scene can ask for. `[pause 0.6]` and `[beat]` (0.35 s) are exact silences.
`{shown|spoken}` shows one thing in captions and says another. A blank line is a
paragraph: a natural pause of `para` seconds. `## id {dur: 4}` with no text is a
silent scene. A paragraph that starts with `@guest:` is spoken by another voice, named in the
front matter: `voices: {guest: {name: am_michael, speed: 1.0}}`.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

import yaml
from num2words import num2words

LETTER = dict(a="ay", b="bee", c="see", d="dee", e="ee", f="eff", g="gee", h="aitch", i="eye", j="jay", k="kay",
              l="ell", m="em", n="en", o="oh", p="pee", q="cue", r="ar", s="ess", t="tee", u="you", v="vee",
              w="double you", x="ex", y="why", z="zed")
LEX_PATH = Path(__file__).with_name("lexicon.yaml")


@dataclass
class Token:
    shown: str              # what captions and s.at() use, punctuation included
    say: str                # what the voice engine reads, punctuation included
    align: list             # plain words for the forced aligner


@dataclass
class Segment:              # one synthesis unit
    tokens: list = field(default_factory=list)
    cues: list = field(default_factory=list)       # (name, token index)
    pause_before: float = 0.0
    who: str = ""                                  # "" is the narrator, else a name under `voices:`

    @property
    def say(self) -> str:
        return re.sub(r"\s+", " ", " ".join(t.say for t in self.tokens)).strip()


@dataclass
class SceneText:
    id: str
    opts: dict
    segments: list
    notes: list

    @property
    def shown(self) -> str:
        return " ".join(t.shown for s in self.segments for t in s.tokens)


def _words(n: str) -> list:
    n = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", n)          # [word](/sounds/): the aligner wants only the word
    return re.sub(r"[^a-z' ]", " ", n.lower().replace("-", " ")).split()


def _num(s: str) -> str:
    s = s.replace(",", "")
    return num2words(float(s) if "." in s else int(s)).replace(",", "").replace("-", " ")


def _year(n: int) -> str:
    if 2000 <= n <= 2009 or n % 1000 == 0:
        return num2words(n).replace("-", " ")
    hi, lo = divmod(n, 100)
    tail = "hundred" if lo == 0 else ("oh " + num2words(lo) if lo < 10 else num2words(lo))
    return f"{num2words(hi)} {tail}".replace("-", " ")


def _spell(word: str) -> str:
    return " ".join(LETTER[c] for c in word.lower() if c in LETTER)


_MAG = {"tn": "trillion", "trn": "trillion", "t": "trillion", "bn": "billion", "b": "billion", "m": "million", "mn": "million", "k": "thousand"}
_CUR = {"$": "dollars", "US$": "U S dollars", "S$": "Singapore dollars", "£": "pounds", "€": "euros", "HK$": "Hong Kong dollars"}


class Lexicon:
    def __init__(self):
        d = yaml.safe_load(LEX_PATH.read_text()) if LEX_PATH.exists() else {}
        self.say = {k: v for k, v in (d.get("say") or {}).items()}
        self.spelled = set(d.get("spelled") or [])

    def token(self, raw: str, nxt: str = "", year_ok: bool = True) -> tuple:
        """raw display token (no spaces) -> (say, align words, consumed_next)"""
        m = re.match(r"^([\"'“‘(\[]*)(.*?)([\"'”’)\].,;:!?…]*)$", raw)
        pre, core, post = m.groups()
        tail = re.sub(r"[\"'”’)\]]", "", post)
        if not core:
            return raw, [], False
        out = lambda say, al=None: (say + tail, _words(al if al is not None else say), False)
        if core in self.say:
            v = self.say[core]
            return out(v["say"], v.get("align", v["say"])) if isinstance(v, dict) else out(v)
        if re.search(r"[A-Za-z]['’]s$", core) and core[:-2] in self.say:
            base = self.say[core[:-2]]
            v, al = (base, base) if isinstance(base, str) else (base["say"], base.get("align", base["say"]))
            return out(v + "'s", al + "s")
        mag = _MAG.get(nxt.strip(".,;:!?").lower()) if nxt else None
        big = nxt.strip(".,;:!?").lower() in ("trillion", "billion", "million", "thousand", "hundred")
        c = re.match(r"^(US\$|S\$|HK\$|[$£€])([\d,]+(?:\.\d+)?)(tn|trn|bn|mn|t|b|m|k)?([+]?)$", core, re.I)
        if c:
            cur, n, suf, plus = c.groups()
            unit = _CUR.get(cur.upper() if cur != "$" else "$", "dollars")
            if not suf and "." in n and len(n.split(".")[1]) == 2 and not big:       # $4.50
                a, b = n.split(".")
                w = f"{_num(a)} {unit}" + (f" {_num(b)}" if int(b) else "")
                return out(w + (" plus" if plus else ""))
            if big:
                return (_num(n), _words(_num(n)), "currency:" + unit)
            one = n in ("1",) and not suf
            w = _num(n) + (f" {_MAG[suf.lower()]}" if suf else "") + " " + (unit[:-1] if one and unit.endswith("s") else unit)
            return out(w + (" plus" if plus else ""))
        c = re.match(r"^([\d,]+(?:\.\d+)?)(%|x|bps|bn|tn|m|k)$", core, re.I)
        if c:
            u = {"%": "percent", "x": "times", "bps": "basis points", **_MAG}[c.group(2).lower()]
            return out(f"{_num(c.group(1))} {u}")
        c = re.match(r"^(\d+(?:\.\d+)?)(?:-|–|to)(\d+(?:\.\d+)?)(%?)$", core)
        if c:
            return out(f"{_num(c.group(1))} to {_num(c.group(2))}" + (" percent" if c.group(3) else ""))
        c = re.match(r"^(\d{1,2}):(\d{2})(am|pm)?$", core, re.I)
        if c:
            h, mi, ap = c.groups()
            w = _num(h) + ("" if mi == "00" and ap else " o'clock" if mi == "00" else (" oh " + _num(mi) if mi[0] == "0" else " " + _num(mi)))
            return out(w + (f" {ap[0].upper()} M" if ap else ""), w + (f" {_spell(ap)}" if ap else ""))
        c = re.match(r"^(\d{1,2})(am|pm)$", core, re.I)
        if c:
            return out(f"{_num(c.group(1))} {c.group(2)[0].upper()} M", f"{_num(c.group(1))} {_spell(c.group(2))}")
        c = re.match(r"^(\d+)(st|nd|rd|th)$", core)
        if c:
            return out(num2words(int(c.group(1)), to="ordinal").replace("-", " "))
        if re.match(r"^(1[5-9]|20)\d\d$", core) and year_ok:
            return out(_year(int(core)))
        if re.match(r"^(1[5-9]|20)\d0s$", core):
            y = _year(int(core[:-1])); return out(y[:-1] + "ies" if y.endswith("y") else y + "s")
        if re.match(r"^[\d,]+(\.\d+)?$", core):
            return out(_num(core))
        if core == "&":
            return out("and")
        c = re.match(r"^([A-Z]{2,6})(s|'s|’s)?$", core)
        if c and (c.group(1) in self.spelled or not re.search(r"[AEIOU]", c.group(1)) or len(c.group(1)) == 2):
            return core + tail, _words(_spell(c.group(1)) + ("s" if c.group(2) else "")), False
        c = re.match(r"^([A-Z])(\d)$", core)                         # Q3, T1
        if c:
            return out(f"{c.group(1)} {_num(c.group(2))}", f"{_spell(c.group(1))} {_num(c.group(2))}")
        if "-" in core or "/" in core:
            parts = [p for p in re.split(r"[-/]", core) if p]
            if any(re.search(r"\d", p) for p in parts):
                says, al = [], []
                for p in parts:
                    s, a, _ = self.token(p); says.append(s); al += a
                return " ".join(says) + tail, al, False
        return core + tail, _words(core.replace("’", "'")), False


def tokenise(text: str, lex: Lexicon) -> tuple:
    """-> (tokens, cues). Handles {shown|spoken} and [[cue]]."""
    parts, cues, toks = re.split(r"(\[\[[\w-]+\]\]|\{[^{}|]+\|[^{}]+\}[.,;:!?…]*)", text), [], []
    for part in parts:
        if not part.strip():
            continue
        m = re.match(r"^\[\[([\w-]+)\]\]$", part)
        if m:
            cues.append((m.group(1), len(toks))); continue
        m = re.match(r"^\{([^{}|]+)\|([^{}]+)\}([.,;:!?…]*)$", part)
        if m:
            shown, spoken, p = m.groups(); sw, sp = shown.split(), spoken.split()
            if shown.endswith(".") and p.startswith("."):
                p = p[1:]; sp[-1] += "." if not sp[-1].endswith(".") else ""; spoken = " ".join(sp)
            if len(sw) == len(sp):
                for i, (a, b) in enumerate(zip(sw, sp)):
                    toks.append(Token(a + (p if i == len(sw) - 1 else ""), b + (p if i == len(sw) - 1 else ""), _words(b)))
            else:                      # give the first word the whole reading, spread later by the aligner step
                toks.append(Token(shown + p, spoken + p, _words(spoken)))
            continue
        ws = part.split()
        carry = None
        for i, w in enumerate(ws):
            if re.fullmatch(r"[.,;:!?…]+", w) and toks:
                toks[-1].shown += w; toks[-1].say += w; continue
            say, al, flag = lex.token(w, ws[i + 1] if i + 1 < len(ws) else "")
            if carry:                  # "$2.3" "trillion" -> "two point three" "trillion dollars"
                mm = re.match(r"^(\w+)(\W*)$", say); say = f"{mm.group(1)} {carry}{mm.group(2)}" if mm else say + " " + carry
                al = al + _words(carry); carry = None
            if isinstance(flag, str) and flag.startswith("currency:"):
                carry = flag.split(":")[1]
            toks.append(Token(w, say, al))
    return toks, cues


_FM = re.compile(r"^---\s*\n(.*?)\n---\s*\n", re.S)


def load(path) -> tuple:
    """-> (meta, [SceneText])"""
    text = Path(path).read_text(encoding="utf-8")
    m = _FM.match(text)
    meta = yaml.safe_load(m.group(1)) if m else {}
    body = text[m.end():] if m else text
    lex, scenes = Lexicon(), []
    para = float((meta.get("voice") or {}).get("para", 0.5))
    for block in re.split(r"(?m)^## ", body)[1:]:
        head, _, rest = block.partition("\n")
        hm = re.match(r"^([\w-]+)\s*(\{.*\})?\s*$", head.strip())
        if not hm:
            raise ValueError(f"{path}: bad scene heading '## {head}' (want: ## scene-id {{lead: 0.5}})")
        opts = yaml.safe_load(hm.group(2)) if hm.group(2) else {}
        notes = [l[1:].strip() for l in rest.splitlines() if l.strip().startswith(">")]
        spoken = "\n".join(l for l in rest.splitlines() if not l.strip().startswith((">", "<!--")))
        segs, first, gap, between = [], True, 0.0, False
        for p in re.split(r"\n\s*\n", spoken.strip()):
            p = " ".join(p.split())
            if not p:
                continue
            if not (first or between): gap += para; between = True      # one paragraph's silence, on top of a [pause] that ends the paragraph before or stands on a line of its own
            wm = re.match(r"^@([\w-]+):\s+", p); who = wm.group(1) if wm else ""; p = p[wm.end():] if wm else p
            if who and who not in (meta.get("voices") or {}):
                raise ValueError(f"{path}: scene {hm.group(1)}: no voice called '{who}' under `voices:` in the front matter")
            for bit in re.split(r"(\[(?:pause\s+[\d.]+|beat)\])", p):
                pm = re.match(r"^\[(?:pause\s+([\d.]+)|(beat))\]$", bit)
                if pm:
                    gap += float(pm.group(1)) if pm.group(1) else 0.35; continue
                if not bit.strip():
                    continue
                toks, cues = tokenise(bit, lex)
                if not toks:           # a cue on its own belongs to what follows
                    if cues: segs.append(Segment([], cues, gap)); gap = 0.0; between = False
                    continue
                segs.append(Segment(toks, cues, gap, who)); gap = 0.0; first = between = False
        if segs and gap:           # a pause at the very end of a scene has no words after it: it makes the tail longer
            opts = {**(opts or {}), "tail": round(float((opts or {}).get("tail", 0.45)) + gap, 3)}
        scenes.append(SceneText(hm.group(1), opts or {}, segs, notes))
    ids = [s.id for s in scenes]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        raise ValueError(f"{path}: duplicate scene ids {dup}")
    return meta, scenes


if __name__ == "__main__":
    import sys
    meta, sc = load(sys.argv[1])
    n = 0
    for s in sc:
        w = sum(len(x.tokens) for x in s.segments); n += w
        print(f"{s.id:22s} {w:4d} words  {' / '.join(x.say for x in s.segments)[:160]}")
    print(f"{n} words, about {n / 155:.1f} min at 155 wpm")
