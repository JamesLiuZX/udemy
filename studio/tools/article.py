#!/usr/bin/env python3
"""Long X articles: Markdown in; a review page with a paste-ready copy, pictures and the posting kit out. Also the gate for articles.

    python3 studio/tools/article.py articles/<slug> [more] [--pictures] [--sheet]     --pictures also renders figures.js
    python3 studio/tools/article.py --all                                             every article plus an index page
    python3 studio/tools/article.py articles/<slug> --check                           checks only

articles/<slug>/article.md has front matter (what works on X, with the evidence: docs/research-2026-12/07-x-articles.md):
    title, titles: [other titles to test], dek (one line under the title on Substack and LinkedIn), lane, shape (guide, essay, case, test, steps, question),
    verified: false, cover, covers: [others]   scenes in covers.js, 5:2, one drawn object, no words or up to four
    portrait: fig-name                         the upright figure (figures-tall.js, 4:5) that goes out with the LinkedIn version
    sheet: file.pdf                            a page to print or to post as a document, made by a program in the folder (example: ten-sentences/poster.mjs)
    teaser: the short post three hours before the launch (the launch itself is a bare card)
    quotes: [{kind, text, picture}]   the five follow-ups: proof, idea, news, limit, praise
    allow: [words], sources: {S1: {what, url, accessed}}
Body: ## and ### headings (X has two levels), short paragraphs, - lists, 1. lists, > quotes, **bold**, *italic*, [words](S3) links a claim to a source,
      ![caption](fig-name) places pictures/fig-name.png (figures.js 16:9 or figures-tall.js 4:5, text 72 px or more), ``` blocks are things to copy.
      Tables do not survive on X: draw them as a picture.
The lines about who answers for the piece, what we own and what it is not come from studio/channel.yaml (publish.py): don't write them into the article.
A paragraph with a number needs a link to a source, or the word "example", "made up", "simulated" or "our run" in it. linkedin.md, if present, is shown next to it.
"""
from __future__ import annotations

import argparse, html, json, re, statistics, subprocess, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "studio/tools"), str(ROOT / "pipeline"), str(ROOT / "studio/audio")]
import importlib.util                                                # noqa: E402
_s = importlib.util.spec_from_file_location("studio_qc", ROOT / "studio/tools/qc.py"); sq = importlib.util.module_from_spec(_s); _s.loader.exec_module(sq)
old, cap = sq.old, sq.cap
import publish                                                       # noqa: E402


def load(d: Path):
    raw = (d / "article.md").read_text(encoding="utf-8"); m = re.match(r"^---\s*\n(.*?)\n---\s*\n", raw, re.S)
    return yaml.safe_load(m.group(1)) or {}, raw[m.end():], raw


def inline(t, src, plain=False):
    t = html.escape(t, quote=False)
    def link(m):
        u = src.get(m.group(2), {}).get("url") if re.fullmatch(r"S\d+", m.group(2)) else m.group(2)
        return m.group(1) if plain or not u else f'<a href="{html.escape(u)}">{m.group(1)}</a>'
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, t); t = re.sub(r"\*\*(.+?)\*\*", r"\1" if plain else r"<strong>\1</strong>", t)
    return re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"\1" if plain else r"<em>\1</em>", t)


def blocks(body):
    """[(kind, value)]: h2, h3, p, ul, ol, quote, copy, pic (name, caption), table (rows), rule"""
    out, buf = [], []
    def flush():
        if buf: out.append(("p", " ".join(x.strip() for x in buf))); buf.clear()
    lines = body.splitlines(); i = 0
    while i < len(lines):
        l = lines[i]; s = l.strip()
        if not s: flush()
        elif s.startswith("```"):
            flush(); i += 1; keep = []
            while i < len(lines) and not lines[i].strip().startswith("```"): keep.append(lines[i]); i += 1
            out.append(("copy", "\n".join(keep)))
        elif s.startswith("### "): flush(); out.append(("h3", s[4:]))
        elif s.startswith("## "): flush(); out.append(("h2", s[3:]))
        elif m := re.fullmatch(r"!\[(.*?)\]\(([\w./-]+)\)", s): flush(); out.append(("pic", (m.group(2), m.group(1))))
        elif re.fullmatch(r"-{3,}", s): flush(); out.append(("rule", ""))
        elif s.startswith("|"):
            flush(); rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                r = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c) for c in r): rows.append(r)
                i += 1
            out.append(("table", rows)); continue
        elif re.match(r"(- |\d+\. |> )", s):
            flush(); kind = "ul" if s[0] == "-" else "quote" if s[0] == ">" else "ol"; items = []
            while i < len(lines) and lines[i].strip():
                x = lines[i].strip()
                if m := re.match(r"(- |\d+\. |> ?)(.*)", x): items.append(m.group(2)) if kind != "quote" or not items else items.__setitem__(-1, items[-1] + " " + m.group(2))
                else: items[-1] += " " + x
                i += 1
            out.append((kind, items)); continue
        else: buf.append(l)
        i += 1
    flush(); return out


def to_html(bs, src, pics="file", d=None):
    """pics: 'file' shows the picture, 'slot' leaves a marker line that says which file to upload there."""
    o, n = [], 0
    for k, v in bs:
        if k in ("h2", "h3"): o.append(f"<{k}>{inline(v, src)}</{k}>")
        elif k == "p": o.append(f"<p>{inline(v, src)}</p>")
        elif k in ("ul", "ol"): o.append(f"<{k}>" + "".join(f"<li>{inline(x, src)}</li>" for x in v) + f"</{k}>")
        elif k == "quote": o.append("<blockquote>" + "".join(f"<p>{inline(x, src)}</p>" for x in v) + "</blockquote>")
        elif k == "copy": o.append(f'<div class="copy"><button onclick="cpt(this.nextElementSibling.textContent,this)">Copy</button><pre>{html.escape(v)}</pre></div>' if pics == "file" else "<blockquote>" + "<br>".join(html.escape(x) or "&nbsp;" for x in v.splitlines()) + "</blockquote>")
        elif k == "rule": o.append("<hr>")
        elif k == "table":
            o.append("<table><thead><tr>" + "".join(f"<th>{inline(c, src)}</th>" for c in v[0]) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{inline(c, src)}</td>" for c in r) + "</tr>" for r in v[1:]) + "</tbody></table>" if pics == "file" else "".join(f"<p>{' : '.join(inline(c, src) for c in r)}</p>" for r in v[1:]))
        elif k == "pic":
            n += 1; name, capn = v
            o.append(f'<figure><img src="pictures/{name}.png" alt="{html.escape(capn)}"><figcaption>{inline(capn, src)}</figcaption></figure>' if pics == "file" else f"<p>[[ upload picture {n} here: {name}.png. Caption: {inline(capn, src, True)} ]]</p>")
    return "\n".join(o)


def check(d: Path, meta, body, bs, rep):
    tag = f"[{d.name}]"; src = meta.get("sources") or {}; text = [inline(x, src, True) for k, v in bs if k in ("p", "ul", "ol", "quote", "h2", "h3") for x in (v if isinstance(v, list) else [v])]; say = html.unescape(" ".join(text)); words = say.split()
    if not meta.get("verified"): rep.fail(f"{tag} verified: false. James has not signed this off.")
    everything = " ".join([str(meta.get("title")), *map(str, meta.get("titles") or []), str(meta.get("dek", "")), str(meta.get("teaser", "")), *(str(q.get("text", "")) for q in meta.get("quotes") or []), say])
    if sq.DASH.search(everything): rep.fail(f"{tag} long dash. Use a full stop, a colon or brackets.")
    for rx, what in ((old.FILLER, "filler"), (sq.TELLS, "stock phrase")):
        hit = sorted({m.group(0).lower() for m in rx.finditer(everything)})
        if hit: rep.warn(f"{tag} {what}: {', '.join(hit)}")
    n = len(sq.NOT_BUT.findall(say))
    if n > 1: rep.warn(f"{tag} 'it is not X, it is Y' appears {n} times.")
    if len(str(meta.get("title", ""))) > 70 or len(str(meta.get("title", "")).split()) > 11: rep.warn(f"{tag} title is {len(meta['title'])} characters, {len(str(meta['title']).split())} words. Ten words and 70 characters read best.")
    if not 1200 <= len(words) <= 2800: rep.warn(f"{tag} {len(words)} words; 1,500 to 2,500 had the best save rate.")
    if "[INSTRUCTOR-INPUT" in body: rep.fail(f"{tag} has {body.count('[INSTRUCTOR-INPUT')} open [INSTRUCTOR-INPUT] marker(s).")
    first = " ".join(words[:60])
    if re.match(r"(most people|in this article|in today)", first, re.I): rep.warn(f"{tag} opens with a worn-out line.")
    if not re.search(r"\d", first): rep.warn(f"{tag} no number or date in the first 60 words. Proof first.")
    heads = [i for i, (k, _) in enumerate(bs) if k == "h2"]
    if len(heads) < 5: rep.warn(f"{tag} only {len(heads)} headings. About one every 200 words.")
    paras = [len(x.split()) for k, x in bs if k == "p"]; fat = [x for k, x in bs if k == "p" and len(x.split()) > 60]
    if fat: rep.warn(f"{tag} {len(fat)} paragraph(s) over 60 words. First: \"{fat[0][:70]}...\"")
    if paras and statistics.mean(paras) > 32: rep.warn(f"{tag} paragraphs average {statistics.mean(paras):.0f} words; about 20 works.")
    size = [sum(len(str(v).split()) for k, v in bs[a + 1:b]) for a, b in zip(heads, heads[1:] + [len(bs)])]
    if len(size) > 4 and statistics.pstdev(size) / max(1, statistics.mean(size)) < 0.22: rep.warn(f"{tag} the sections are all the same size. That is how readers spot generated text.")
    if any(k == "table" for k, _ in bs): rep.warn(f"{tag} a table: draw it as a picture, X may drop it.")
    sent = [len(q.split()) for q in cap.split_sentences(say) if q.split()]
    if len(sent) > 8 and statistics.stdev(sent) < old.MIN_SENTENCE_STDEV: rep.warn(f"{tag} sentence lengths hardly vary.")
    OWN = r"\bexample|made.up|imagine|suppose|say you|worked sum|simulated|our (own |[\d,]+ )?(runs?|tests?|counts?)\b"; part = []   # a section that names its own test or example covers every number in it
    for k, v in [*bs, ("h2", "")]:
        if k != "h2": part += [(k, x) for x in (v if isinstance(v, list) else [v])] if k in ("p", "ul", "ol") else []; continue
        if not any(re.search(OWN, x, re.I) for _, x in part):
            for _, x in part:
                t = re.sub(r"\b(number|S&P|page|row|column|clause|lecture)s? \d+|\b(19|20)\d\d\b|\b[A-Z]{1,2}\d+\b", " ", html.unescape(inline(x, src, True)))
                if [m for m in sq.NUMBER.finditer(t) if re.search(r"\d{2,}|%|per cent|million|billion|trillion", m.group(0))] and "](" not in x: rep.warn(f"{tag} number without a source link: \"{x[:90]}...\"")
        part = []
    for r in re.findall(r"\]\((S\d+)\)", body):
        if r not in src: rep.fail(f"{tag} links to {r}, which is not in the front matter.")
    for k, v in src.items():
        if not (isinstance(v, dict) and v.get("what") and v.get("url")): rep.fail(f"{tag} source {k} needs `what` and `url`.")
    unused = [k for k in src if f"]({k})" not in body]
    if unused: rep.warn(f"{tag} sources listed but never linked: {', '.join(unused)}")
    pics = [v[0] for k, v in bs if k == "pic"]
    if len(pics) < 2: rep.warn(f"{tag} {len(pics)} picture(s) in the body. Two to five carry a long article.")
    if meta.get("sheet") and not (d / meta["sheet"]).exists(): rep.fail(f"{tag} sheet: {meta['sheet']} is not in the folder.")
    if (d / "linkedin.md").exists() and not meta.get("portrait"): rep.warn(f"{tag} no upright picture for the LinkedIn version (portrait: fig-name, drawn in figures-tall.js).")
    for p in [*pics, *(filter(None, [meta.get("cover"), meta.get("portrait"), *(meta.get("covers") or [])]))]:
        if not (d / "pictures" / f"{p}.png").exists(): rep.fail(f"{tag} picture not rendered: {p}")
    for q in [{"kind": "teaser", "text": meta.get("teaser") or ""}, *(meta.get("quotes") or [])]:
        if len(q["text"]) > 280: rep.warn(f"{tag} {q['kind']} post is {len(q['text'])} characters; the fold is near 280.")
    allow = {str(w).lower() for w in meta.get("allow") or []}; bad = {w for w in old._spellcheck([everything], "en_GB") if w.lower() not in allow and not w[:1].isupper()}
    if bad: rep.fail(f"{tag} spelling [en_GB] (fix, or list under allow:): {', '.join(sorted(bad)[:20])}")
    return len(words)


PAGE = """<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><style>
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0f1419;font:19px/1.55 "Public Sans",-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}}main{{max-width:660px;margin:0 auto;padding:0 20px 90px}}.cover{{width:100%;max-width:1000px;display:block;margin:0 auto}}
h1{{font-size:clamp(30px,5.4vw,42px);line-height:1.14;letter-spacing:-.02em;margin:34px 0 10px;text-wrap:balance}}h2{{font-size:27px;line-height:1.22;letter-spacing:-.012em;margin:44px 0 10px;text-wrap:balance}}h3{{font-size:20px;margin:28px 0 6px}}p{{margin:0 0 18px;text-wrap:pretty}}.dek{{color:#536471;font-size:20px;margin-bottom:18px}}
a{{color:#1257a8;text-underline-offset:3px;text-decoration-thickness:1px}}ul,ol{{padding-left:24px;margin:0 0 20px}}li{{margin:0 0 9px}}blockquote{{margin:24px 0;padding:0 0 0 20px;border-left:3px solid #cfd9de;font-size:21px}}blockquote p{{margin:0}}figure{{margin:30px 0}}figure img{{width:100%;display:block;border:1px solid #e3e8eb}}figcaption{{color:#536471;font-size:15px;line-height:1.45;margin-top:9px}}
table{{border-collapse:collapse;width:100%;font-size:16px;margin:0 0 24px}}th,td{{text-align:left;padding:9px 10px 9px 0;border-bottom:1px solid #dfe5e8;vertical-align:top}}hr{{border:0;border-top:1px solid #dfe5e8;margin:34px 0}}.src{{font-size:15px;color:#3c4a54}}.src li{{margin-bottom:7px}}
.copy{{position:relative;margin:0 0 24px}}.copy pre{{margin:0;white-space:pre-wrap;font:15px/1.5 "IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;background:#f4f6f7;border:1px solid #dfe5e8;padding:16px 84px 16px 16px}}.copy button{{position:absolute;right:10px;top:10px}}.two{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}.bar{{position:sticky;top:0;background:#fff;border-bottom:1px solid #dfe5e8;z-index:2}}.bar div{{max-width:1000px;margin:auto;padding:10px 20px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:14px;color:#536471}}button{{font:600 14px/1 inherit;font-family:inherit;padding:10px 14px;border:1px solid #b9c6ce;background:#fff;color:#0f1419;border-radius:4px;cursor:pointer}}button:hover{{background:#f2f5f7}}button:focus-visible{{outline:3px solid #1257a8;outline-offset:2px}}
.kit{{border-top:3px solid #0f1419;margin-top:60px;padding-top:22px}}.kit h2{{margin-top:20px;font-size:22px}}.post{{white-space:pre-wrap;border:1px solid #dfe5e8;padding:14px 16px;margin:0 0 12px;font-size:16px;line-height:1.45}}.covers{{display:grid;grid-template-columns:1fr;gap:12px}}.covers img{{width:100%;border:1px solid #e3e8eb}}</style>
<div class="bar"><div><button onclick="cp('paste',this)">Copy the article for X</button><button onclick="cpt({title_js},this)">Copy the title</button><span>{words} words, {mins} min read. Pictures are uploaded by hand where the copy says so.</span></div></div>
{cover}<main><h1>{title}</h1><p class="dek">{dek}</p>{body}<hr><h3>Sources</h3><ol class="src">{sources}</ol>
<section class="kit"><h2>Posting kit</h2><p>Launch: Tuesday or Wednesday, about 21:00 in Singapore. The launch post is the bare card. Then quote it the next morning, at 24 hours and at 48 hours.</p><h3>Other titles</h3><ul>{titles}</ul><h3>Three hours before</h3>{teaser}<h3>Follow-up quotes</h3>{quotes}{covers}{linkedin}</section></main>
<div id="paste" hidden>{paste}</div>
<script>
async function cp(id,b){{const n=document.getElementById(id),h=n.innerHTML,t=n.textContent;try{{await navigator.clipboard.write([new ClipboardItem({{'text/html':new Blob([h],{{type:'text/html'}}),'text/plain':new Blob([t],{{type:'text/plain'}})}})])}}catch(e){{n.hidden=false;const r=document.createRange();r.selectNodeContents(n);const s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy');s.removeAllRanges();n.hidden=true}}flash(b)}}
async function cpt(t,b){{try{{await navigator.clipboard.writeText(t)}}catch(e){{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}}flash(b)}}
function flash(b){{const o=b.textContent;b.textContent='Copied';setTimeout(()=>b.textContent=o,1400)}}
</script></html>"""


def build(d: Path, a, rep):
    meta, body, _ = load(d); src = meta.get("sources") or {}; out = d; (d / "pictures").mkdir(parents=True, exist_ok=True); (d / "build").mkdir(exist_ok=True); bs = blocks(body)
    covers = [c for c in [meta.get("cover"), *(meta.get("covers") or [])] if c]
    if a.pictures:
        for f, args in (("figures.js", ["--png", "--scale", "1.25"]), ("figures-tall.js", ["--format", "4:5", "--png", "--width", "2000"]), ("covers.js", ["--format", "5:2", "--png", "--scale", "1.5"])):
            if (d / f).exists(): subprocess.run(["node", "studio/tools/stills.mjs", d, "--scenes", f, *args, "--out", out / "pictures", *(["--sheet"] if a.sheet else [])], cwd=ROOT, check=True)
    n = check(d, meta, body, bs, rep); first = next((i for i, (k, _) in enumerate(bs) if k == "h2"), 1); begin, end = publish.opening(meta), publish.closing(meta)
    for x in publish.slots(" ".join([begin, *end])): rep.fail(f"[{d.name}] open slot in studio/channel.yaml: {x}")
    bs = [*bs[:first], *([("p", begin)] if begin else []), *bs[first:], ("rule", ""), *(("p", x) for x in end)]
    if a.check: return dict(slug=d.name, title=meta["title"], words=n, lane=meta.get("lane", ""), dek=meta.get("dek", ""), cover=meta.get("cover"))
    used = [k for k in src if f"]({k})" in body] + [k for k in src if f"]({k})" not in body]
    sources = "".join(f'<li><a href="{html.escape(src[k]["url"])}">{html.escape(src[k]["what"])}</a></li>' for k in used)
    post = lambda t: f'<div class="post">{html.escape(str(t).strip())}</div>'
    quote = lambda q: f'<p><strong>{html.escape(q["kind"].capitalize())}</strong>{(" with " + html.escape(str(q["picture"])) + ".png") if q.get("picture") else ""}</p>' + post(q["text"])
    li = (d / "linkedin.md").read_text(encoding="utf-8").strip() if (d / "linkedin.md").exists() else ""; up = meta.get("portrait"); li = f"{li}\n\n{publish.closing_linkedin(meta)}" if li else ""
    paste = to_html(bs, src, "slot") + "<h3>Sources</h3><ul>" + sources + "</ul>"
    (out / "index.html").write_text(PAGE.format(title=html.escape(meta["title"]), title_js=html.escape(json.dumps(meta["title"])), words=f"{n:,}", mins=max(1, round(n / 230)), dek=html.escape(str(meta.get("dek", ""))), cover=f'<img class="cover" src="pictures/{covers[0]}.png" alt="">' if covers else "",
        body=to_html(bs, src), sources=sources, titles="".join(f"<li>{html.escape(str(t))}</li>" for t in meta.get("titles") or []), teaser=post(meta.get("teaser", "")), quotes="".join(quote(q) for q in meta.get("quotes") or []),
        linkedin=((f"<h3>LinkedIn version (two or three days later, link in the first comment{', with ' + str(up) + '.png' if up else ''})</h3>{post(li)}" + (f'<img src="pictures/{up}.png" alt="" style="max-width:360px;border:1px solid #e3e8eb">' if up else "")) if li else "") + (f'<h3>The sheet to print, or to post as a document</h3><p><a href="{html.escape(meta["sheet"])}">{html.escape(meta["sheet"])}</a></p>' if meta.get("sheet") else ""), covers='<h3>Other covers</h3><div class="covers">' + "".join(f'<img src="pictures/{c}.png" alt="">' for c in covers[1:]) + "</div>" if covers[1:] else "", paste=paste), encoding="utf-8")
    clean = re.sub(r"\]\((S\d+)\)", lambda m: f"]({src[m.group(1)]['url']})", body); clean = re.sub(r"!\[(.*?)\]\(([\w-]+)\)", r"![\1](pictures/\2.png)", clean)
    at = clean.find("\n## "); clean = f"{clean[:at]}\n{begin}\n{clean[at:]}" if begin and at > 0 else clean; clean = clean.rstrip() + "\n\n---\n\n" + "\n\n".join(end)
    (out / "build/article.md").write_text(f"# {meta['title']}\n\n*{meta.get('dek', '')}*\n\n{clean.strip()}\n\n### Sources\n\n" + "\n".join(f"{i}. [{src[k]['what']}]({src[k]['url']})" for i, k in enumerate(used, 1)) + "\n", encoding="utf-8")
    print(f"  {d.name}: {n} words, {sum(k == 'pic' for k, _ in bs)} pictures, {len(src)} sources -> {(out / 'index.html').relative_to(ROOT)}")
    return dict(slug=d.name, title=meta["title"], words=n, lane=meta.get("lane", ""), dek=meta.get("dek", ""), cover=covers[0] if covers else None)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("folders", nargs="*"); ap.add_argument("--all", action="store_true"); ap.add_argument("--pictures", action="store_true"); ap.add_argument("--sheet", action="store_true"); ap.add_argument("--check", action="store_true"); a = ap.parse_args()
    ds = [Path(f).resolve() for f in a.folders] or (sorted(p.parent.resolve() for p in (ROOT / "articles").glob("*/article.md")) if a.all else []); rep = old.Report()
    made = [build(d, a, rep) for d in ds]
    if a.all and not a.check:
        (ROOT / "articles/index.html").write_text("<!doctype html><html lang=en-GB><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>X articles</title><style>body{font:18px/1.5 'Public Sans',-apple-system,'Segoe UI',Arial,sans-serif;max-width:1080px;margin:40px auto;padding:0 20px;color:#0f1419}a{color:inherit;text-decoration:none}a:hover h2{text-decoration:underline}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:34px 26px}img{width:100%;display:block;border:1px solid #e3e8eb}h2{font-size:21px;line-height:1.25;margin:12px 0 4px}p{margin:0;color:#536471;font-size:15px}</style><h1>X articles</h1><div class=g>" +
            "".join(f"<a href='{m['slug']}/index.html'><img src='{m['slug']}/pictures/{m['cover']}.png' alt=''><h2>{html.escape(m['title'])}</h2><p>{html.escape(str(m['dek']))}</p><p>{m['words']:,} words</p></a>" for m in made) + "</div></html>", encoding="utf-8")
    return sq.report(rep)


if __name__ == "__main__":
    raise SystemExit(main())
