#!/usr/bin/env python3
"""Builds the private gallery: one page on which James compares every version and picks.

    python3 studio/tools/gallery.py                 # everything that exists -> build/gallery/ (nothing is published)
    python3 studio/tools/gallery.py --check         # what would be in it, and what is still missing
    python3 studio/tools/gallery.py --only films    # looks | voices | films | clips | course | next | deck | articles | channel
    python3 studio/tools/gallery.py --sharp         # full HD copies of the films in a newer format, for browsers that can play it (about an hour a film)

What stands in it is listed in studio/gallery/gallery.yaml. A thing whose file does not exist yet is left out and named at the
end, so the page can be built at any time. Films are made small (720p, under 30 MB each), pictures become WebP, and only what
changed since the last run is made again. Publishing is a separate step: the folder goes to a private artifact, file by file
(limits of one call: 256 files, 32 MB a file, 64 MB in all; build/gallery/calls.json holds a division into calls).
"""
import argparse, hashlib, html, importlib.util, json, re, shutil, subprocess, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / "studio/gallery", ROOT / "build/gallery"
LIMIT = 30e6
missing, files = [], []
_spec = importlib.util.spec_from_file_location("studio_gate", ROOT / "studio/tools/qc.py")
gate = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gate)                   # its parse() knows how a script is written


def run(*cmd):
    subprocess.run([str(c) for c in cmd], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True).stdout
    try:
        return float(out)
    except ValueError:
        return 0.0                               # a file that was cut off while it was written


def fresh(src, dst, *more):
    """True when dst is newer than everything it is made from."""
    return dst.exists() and dst.stat().st_size > 0 and (dst.suffix not in (".mp4", ".mp3") or probe(dst) > 0) and all(dst.stat().st_mtime >= Path(p).stat().st_mtime for p in (src, *more))


def keep(dst):
    files.append(dst.relative_to(OUT).as_posix())
    return dst.relative_to(OUT).as_posix()


def board(src, dst, rate):
    """720p in two passes at a fixed rate: a white board with little on it needs very little, and quiet moments pay for the busy ones."""
    if fresh(src, dst):
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp, log = dst.with_suffix(".part.mp4"), str(dst.with_suffix(".pass"))
    head = ["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", "scale=-2:720:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-tune", "animation",
            "-b:v", int(rate), "-maxrate", int(rate * 6), "-bufsize", int(rate * 24), "-pix_fmt", "yuv420p", "-passlogfile", log]
    run(*head, "-pass", 1, "-an", "-f", "null", "/dev/null")
    run(*head, "-pass", 2, "-ac", "1", "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", tmp)
    for q in dst.parent.glob(dst.stem + ".pass*"):
        q.unlink()
    tmp.replace(dst)


def film(src, name, height=720, tries=(23, 27), most=LIMIT, lesson=False, mb=None):
    """A small copy that every browser plays. Tries good quality first and only squeezes when the file would be too big.
    mb: the size that this one may have (a row's own wish in gallery.yaml: the page holds 256 MiB in all)."""
    src = ROOT / src
    if not src.exists():
        missing.append(str(src.relative_to(ROOT)))
        return None
    dst, most = OUT / "media" / f"{name}.mp4", mb * 1e6 if mb else most
    if not fresh(src, dst) or (mb and dst.stat().st_size > most * 1.06):
        dst.parent.mkdir(parents=True, exist_ok=True)
        long, tmp = probe(src), dst.with_suffix(".part.mp4")
        rate = int(min(2600e3, (most * 8 / long - 112e3) * 0.96)); heavy = src.stat().st_size * 8 / long > 4e6
        if lesson:      # a white board
            board(src, tmp2 := dst.with_suffix(".lesson.mp4"), min(250e3, (most * 8 / long - 52e3) * 0.98)); tmp2.replace(tmp); tries = ()
        elif heavy or mb:     # a film with printed grain: two passes, so that quiet scenes give their bits to the busy ones
            rate, log = int(min(1900e3, (most * 8 / long - 88e3) * 0.97)), str(dst.with_suffix(".pass")); head = ["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", f"{'hqdn3d=4:3:6:6,' if heavy else ''}scale=-2:{height}:flags=lanczos", "-c:v", "libx264", "-preset", "slow",
                "-tune", "animation", "-b:v", rate, "-maxrate", max(rate * 5, 1500e3), "-bufsize", 6e6, "-pix_fmt", "yuv420p", "-passlogfile", log]
            run(*head, "-pass", 1, "-an", "-f", "null", "/dev/null"); run(*head, "-pass", 2, "-c:a", "aac", "-b:a", "88k", "-movflags", "+faststart", tmp); [q.unlink() for q in dst.parent.glob(dst.stem + ".pass*")]
        for crf in () if heavy or mb else tries:
            run("ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", f"scale=-2:{height}:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-tune", "animation", "-crf", crf,
                "-maxrate", rate, "-bufsize", rate * 4, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "112k", "-movflags", "+faststart", tmp)
            if tmp.stat().st_size <= most:
                break
        if tmp.stat().st_size > 32e6:
            sys.exit(f"{name}: {tmp.stat().st_size / 1e6:.0f} MB, more than one file may have")
        tmp.replace(dst)
    hd = OUT / "media" / f"{name}-hd.mp4"
    return {"file": keep(dst), "seconds": round(probe(dst), 1), "mb": round(dst.stat().st_size / 1e6, 1), **({"hd": keep(hd)} if fresh(src, hd) else {})}


def sharp(src, name):
    """The same film in full HD, in a newer format (AV1) that keeps printed grain at a third of the size. Browsers that cannot play it take the small copy."""
    src, dst = ROOT / src, OUT / "media" / f"{name}-hd.mp4"
    if not src.exists() or fresh(src, dst):
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    long, tmp = probe(src), dst.with_suffix(".part.mp4")
    grain = src.stat().st_size * 8 / long > 4e6
    rate = int(min(1500e3, (LIMIT * 8 / long - 72e3) * 0.95))
    run("ffmpeg", "-y", "-loglevel", "error", "-i", src, "-c:v", "libsvtav1", "-preset", 6 if grain else 8, "-b:v", rate, "-g", 300, "-pix_fmt", "yuv420p10le", "-svtav1-params",
        "tune=0:rc=1" + (":film-grain=10:film-grain-denoise=1" if grain else ""), "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", tmp)
    if tmp.stat().st_size > 32e6:
        return print(f"{name}: the sharp copy has {tmp.stat().st_size / 1e6:.0f} MB, too much for the page")
    tmp.replace(dst)
    print(f"{name}: sharp copy, {dst.stat().st_size / 1e6:.0f} MB")


def sound(src, name, seconds=None):
    src = ROOT / src
    if not src.exists():
        missing.append(str(src.relative_to(ROOT)))
        return None
    dst = OUT / "media" / f"{name}.mp3"
    if not fresh(src, dst):
        dst.parent.mkdir(parents=True, exist_ok=True)
        run("ffmpeg", "-y", "-loglevel", "error", "-i", src, *(["-t", seconds] if seconds else []), "-c:a", "libmp3lame", "-b:a", "128k", dst)
    return {"file": keep(dst), "seconds": round(probe(dst), 1)}


def picture(src, name, width=1400, quality=84):
    src = ROOT / src
    if not src.exists():
        missing.append(str(src.relative_to(ROOT)))
        return None
    dst = OUT / "img" / f"{name}.webp"
    if not fresh(src, dst):
        dst.parent.mkdir(parents=True, exist_ok=True)
        run("convert", src, "-resize", f"{width}x>", "-quality", quality, dst)
    return keep(dst)


def poster(video, name, second):
    """One frame of a film as its still picture."""
    src = ROOT / video
    if not src.exists():
        return None
    dst = OUT / "img" / f"{name}.webp"
    if not fresh(src, dst):
        dst.parent.mkdir(parents=True, exist_ok=True)
        tmp = dst.with_suffix(".png")
        run("ffmpeg", "-y", "-loglevel", "error", "-ss", second, "-i", src, "-frames:v", "1", tmp)
        run("convert", tmp, "-resize", "1280x>", "-quality", "84", dst)
        tmp.unlink()
    return keep(dst)


def front(path):
    m = re.match(r"---\n(.*?)\n---\s*\n", (ROOT / path).read_text(encoding="utf-8"), re.S)
    return (yaml.safe_load(m.group(1)) if m else None) or {}


def article(slug):
    """The article as a page of its own, with small pictures, and its three covers."""
    d = ROOT / "articles" / slug
    if not (d / "index.html").exists():
        missing.append(f"articles/{slug}/index.html")
        return None
    page, meta = (d / "index.html").read_text(encoding="utf-8"), front(f"articles/{slug}/article.md")
    small = {}
    for name in sorted(set(re.findall(r'src="pictures/([^"]+)"', page))):
        got = picture(f"articles/{slug}/pictures/{name}", f"{slug}-{Path(name).stem}", 1500)
        if got:
            small[name] = got
    for name, got in small.items():
        page = page.replace(f'src="pictures/{name}"', f'src="../{got}" loading="lazy"')
    dst = OUT / "read" / f"{slug}.html"
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists() or dst.read_text(encoding="utf-8") != page:
        dst.write_text(page, encoding="utf-8")
    keep(dst)
    order = [n for n in re.findall(r'src="pictures/(cover-[^"]+)"', page0(d))]
    seen, covers = set(), []
    for n in order:
        if n not in seen and n in small:
            seen.add(n)
            covers.append({"id": Path(n).stem.replace("cover-", ""), "img": small[n]})
    said = re.search(r"([\d,]+) words, (\d+) min read", page)
    dek = re.search(r'<p class="dek">(.*?)</p>', page, re.S)
    return {"slug": slug, "title": meta.get("title"), "lane": meta.get("lane"), "dek": html.unescape(re.sub(r"<[^>]+>", "", dek.group(1))) if dek else "", "words": said and said.group(1), "minutes": said and int(said.group(2)), "page": f"read/{slug}.html", "covers": covers}


def page0(d):
    return (d / "index.html").read_text(encoding="utf-8")


def deck(d):
    """The slides as pictures, through LibreOffice."""
    src = ROOT / d["file"]
    if not src.exists():
        missing.append(d["file"])
        return None
    stamp, pages = OUT / "img" / f"{d['id']}.stamp", sorted((OUT / "img").glob(f"{d['id']}-*.webp"))
    if not (pages and fresh(src, stamp)):
        work = ROOT / "build/gallery-work" / d["id"]
        shutil.rmtree(work, ignore_errors=True)
        work.mkdir(parents=True)
        run("soffice", "--headless", f"-env:UserInstallation=file://{work}/lo", "--convert-to", "pdf", "--outdir", work, src)
        run("pdftoppm", "-png", "-r", "110", work / (src.stem + ".pdf"), work / "s")
        (OUT / "img").mkdir(parents=True, exist_ok=True)
        for p in pages:
            p.unlink()
        for i, p in enumerate(sorted(work.glob("s-*.png")), 1):
            run("convert", p, "-resize", "1200x>", "-quality", "86", OUT / "img" / f"{d['id']}-{i:02d}.webp")
        stamp.write_text("made")
        shutil.rmtree(work, ignore_errors=True)
        pages = sorted((OUT / "img").glob(f"{d['id']}-*.webp"))
    return {**{k: v for k, v in d.items() if k != "file"}, "slides": [keep(p) for p in pages]}


def choice(rows, kind, width):
    """Pictures to choose from: id, name and a small copy."""
    return [{"id": r["id"], "name": r["name"], "img": q} for r in rows if (q := picture(r["img"], f"{kind}-{r['id']}", width, 90))]


def upload_sheet(slug):
    """Udemy's form, filled in, as a page of its own (studio/tools/udemy.py)."""
    if subprocess.run([sys.executable, ROOT / "studio/tools/udemy.py", ROOT / "courses" / slug, "--first"], stdout=subprocess.DEVNULL).returncode:
        return None
    page = (ROOT / f"build/udemy/{slug}-first/index.html").read_text(encoding="utf-8")
    dst = OUT / "read" / f"{slug}-upload.html"
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists() or dst.read_text(encoding="utf-8") != page:
        dst.write_text(page, encoding="utf-8")
    return keep(dst)


WORDS_CSS = """body{margin:0;background:#fff;color:#17191e;font:450 18px/1.55 "Schibsted Grotesk",system-ui,sans-serif}main{max-width:720px;margin:0 auto;padding:26px 20px 60px}
h1{font-size:30px;line-height:1.12;letter-spacing:-.02em;margin:0 0 10px;text-wrap:balance}h2{font-size:19px;line-height:1.25;margin:0 0 6px}p{margin:0 0 12px;text-wrap:pretty}.soft{color:#5a616b;font-size:15px}
section{display:grid;grid-template-columns:58px minmax(0,1fr);gap:4px 14px;padding:18px 0;border-top:1px solid #d9dce0}section>b{font-size:15px;font-variant-numeric:tabular-nums;padding-top:3px;color:#5a616b}
section .soft{margin:0;line-height:1.4}.open{background:#ffe45c;padding:12px 14px;border-radius:6px;margin:10px 0}ol{padding-left:26px}li{margin-bottom:10px;font-size:16px;line-height:1.45;overflow-wrap:anywhere}a{color:#1d62c9}.who{font-weight:700}
@media(max-width:480px){section{grid-template-columns:minmax(0,1fr)}}"""


def aloud(scenes, meta, timing, chapters):
    """The passages for the reading desk (studio/gallery/aloud.html): what one person reads, in large type. Other voices (@who) and, with me: [...], the scenes of the computer voice stay out."""
    out, e = [], lambda x: html.escape(str(x), quote=False)
    said = {s["id"]: s["words"] for s in timing}
    for s in scenes:
        n, w = 0, said.get(s["id"], [])
        for x in re.split(r"\n\s*\n", re.sub(r"\[\[[\w-]+\]\]", " ", "\n".join(s["text"]))):
            shown = re.sub(r"\[pause [\d.]+\]|\[beat\]", " ", re.sub(r"\{([^|{}]*)\|[^{}]*\}", r"\1", x))
            k = len(re.sub(r"^\s*@\w+:", "", shown).split())
            if not k:
                continue
            a, b, n = n, n + k, n + k
            if x.strip().startswith("@") or (meta.get("me") and s["id"] not in meta["me"]):
                continue
            h = re.sub(r"\s*(\[pause [\d.]+\]|\[beat\])\s*", " <i>‖</i> ", re.sub(r"\{([^|{}]*)\|([^{}]*)\}", r"\1 <small>(say: \2)</small>", " ".join(e(x).split())))
            out.append({"c": e(chapters.get(s["id"], "")) if a == 0 else "", "h": h.strip(), "t": round(w[b - 1]["e"] - w[a]["s"], 1) if len(w) >= b else round(k / 2.9, 1)})
    return out


def words(path, name):
    """What a film or a lecture says, word for word, as a page that can be read and signed off on a telephone, or read aloud into one."""
    f = ROOT / path
    raw, meta, scenes = gate.parse(f)
    e = lambda x: html.escape(str(x), quote=False)
    timing = json.loads((f.parent / "build/timing.json").read_text(encoding="utf-8"))["scenes"] if (f.parent / "build/timing.json").exists() else []
    at = {s["id"]: s["start"] for s in timing}
    src, chapters = meta.get("sources") or {}, meta.get("chapters") or {}
    no, out, count = {k: i for i, k in enumerate(src, 1)}, [], 0
    slot = lambda x: re.sub(r"\[INSTRUCTOR-INPUT:\s*(.*?)\]", r"\1", x, flags=re.S)
    for s in scenes:
        text = re.sub(r"\[\[[\w-]+\]\]|\[pause [\d.]+\]|\[beat\]", " ", "\n".join(s["text"]))
        text = re.sub(r"\{([^|{}]*)\|[^{}]*\}", r"\1", text)
        paras = [" ".join(x.split()) for x in re.split(r"\n\s*\n", text) if x.strip()]
        count += sum(len(re.sub(r"^@\w+:", "", x).split()) for x in paras)
        body = "".join("<p>" + re.sub(r"^@(\w+):\s*", lambda m: f'<span class="who">{m.group(1).title()}:</span> ', e(x)) + "</p>" for x in paras) or '<p class="soft">No words here, only pictures.</p>'
        refs = [no[k] for n in s["notes"] if n.startswith("source:") for k in re.findall(r"\b[A-Z]{1,2}\d+\b", n) if k in no]
        small = [f"Source {', '.join(map(str, dict.fromkeys(refs)))}"] if refs else []
        small += ["Invented for the example"] if any(n.startswith("made-up data") for n in s["notes"]) else []
        opens = "".join(f'<p class="open"><b>Open for you:</b> {e(slot(n[6:].strip()))}</p>' for n in s["notes"] if n.startswith("james:"))
        t = at.get(s["id"])
        out.append(f"<section><b>{'' if t is None else f'{int(t // 60)}:{int(t % 60):02d}'}</b><div>{f'<h2>{e(chapters[s['id']])}</h2>' if s['id'] in chapters else ''}{body}{opens}{f'<p class={chr(34)}soft{chr(34)}>' + '. '.join(small) + '.</p>' if small else ''}</div></section>")
    link = lambda v: f' <a href="{html.escape(v["url"])}" target="_blank" rel="noopener">{e(v["url"].split("//")[-1].split("/")[0])}</a>' if v.get("url") else ""
    rows = "".join(f"<li>{e(slot(v.get('what', '')) if isinstance(v, dict) else v)}{link(v) if isinstance(v, dict) else ''}</li>" for v in src.values())
    where = f"https://github.com/JamesLiuZX/udemy/blob/main/{path}"
    say, yours = aloud(scenes, meta, timing, chapters), sum(n.startswith("james:") for s in scenes for n in s["notes"])
    desk = (ROOT / "studio/gallery/aloud.html").read_text(encoding="utf-8").replace("/*PASSAGES*/[]", json.dumps(say, ensure_ascii=False).replace("</", "<\\/")).replace("/*OPEN*/0", str(yours)).replace("/*KEY*/'aloud'", json.dumps(f"aloud.{name}")) if say else ""
    page = (f'<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(meta.get("title", name))}</title>'
            f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@450;700;800&display=swap"><style>{WORDS_CSS}</style></head><body><main><h1>{e(meta.get("title", name))}</h1>'
            f'<p class="soft">{count:,} words, every one that is spoken. {len(src)} sources stand at the end.</p>{f'<button class="aloud">Read it aloud</button>' if say else ""}{"".join(out)}<section><b></b><div><h2>Sources</h2><ol>{rows}</ol></div></section>'
            f'<section><b></b><div><h2>To sign it</h2><p>If every line is true and you stand behind it, change <b>verified: false</b> to <b>verified: true</b> at the top of <a href="{where}" target="_blank" rel="noopener">the script</a>. Nobody else may do that, Claude included.</p></div></section></main>{desk}</body></html>')
    dst = OUT / "read" / f"words-{name}.html"
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists() or dst.read_text(encoding="utf-8") != page:
        dst.write_text(page, encoding="utf-8")
    return keep(dst)


def moving(kind, x):
    """A film, a lecture or an opener: the small copy, a still picture and what the list says about it."""
    v = film(x["video"], f"{kind}-{x['id']}", x.get("height", 720), most=9e6 if kind == "look" else LIMIT, lesson=kind == "lecture", mb=x.get("mb"))      # one page holds 256 MiB in all
    out = {k: v2 for k, v2 in x.items() if k not in ("video", "poster", "still", "script", "thumbs", "height")}
    if x.get("script") and (ROOT / x["script"]).exists():
        m = front(x["script"])
        out.setdefault("title", m.get("title"))
        out.setdefault("titles", m.get("titles") or [])
        out.setdefault("promise", m.get("promise"))
        out["words"] = words(x["script"], f"{kind}-{x['id']}")
        out["folder"] = str(Path(x["script"]).parent)      # what a signature on the page stands for
    if x.get("thumbs"):
        out["thumbs"] = [{"id": Path(p).stem.replace("thumb-", ""), "img": q} for p in x["thumbs"] if (q := picture(p, f"{x['id']}-{Path(p).stem}", 1100))]
    out["video"] = v
    out["poster"] = picture(x["still"], f"{kind}-{x['id']}-still", 1280) if x.get("still") else (poster(x["video"], f"{kind}-{x['id']}-poster", x.get("poster", 2)) if v else None)
    if not v and not out.get("poster") and out.get("thumbs"):
        out["poster"] = out["thumbs"][0]["img"]
    return out


def pack(limit=256 * 1048576):
    """Every file of the page, divided into calls that the server accepts (OUT/calls.json). Only what changed since --sent is in them."""
    every = [f.relative_to(OUT).as_posix() for f in sorted(OUT.rglob("*")) if f.is_file() and f.name not in ("calls.json", "sent.json") and f.suffix not in (".stamp",) and ".part" not in f.name and ".pass" not in f.name]
    sent = json.loads((OUT / "sent.json").read_text()) if (OUT / "sent.json").exists() else {}
    digest = {f: hashlib.sha256((OUT / f).read_bytes()).hexdigest() for f in every}
    calls, now, size = [], [], 0
    for f in sorted((f for f in every if sent.get(f) != digest[f]), key=lambda f: (f not in ("index.html", "data.json"), (OUT / f).stat().st_size)):
        n = (OUT / f).stat().st_size
        if now and (size + n > 60e6 or len(now) >= 240):
            calls.append(now)
            now, size = [], 0
        now.append(f)
        size += n
    calls += [now] if now else []
    (OUT / "calls.json").write_text(json.dumps({"calls": calls, "digest": digest, "gone": [f for f in sent if f not in digest]}, indent=1))
    total = sum((OUT / f).stat().st_size for f in every)
    print(f"{OUT.relative_to(ROOT)}: {len(every)} files, {total / 1e6:.0f} MB. To send: {sum(map(len, calls))} files in {len(calls)} calls.")
    if total > limit:
        print(f"  too much: one page holds {limit / 1e6:.0f} MB in all")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--only"), p.add_argument("--check", action="store_true"), p.add_argument("--sent", action="store_true", help="after publishing: remember what the page now holds"), p.add_argument("--sharp", action="store_true", help="only make the full HD copies of the films (slow); the next run puts them on the page")
    o = p.parse_args()
    if o.sent:
        d = json.loads((OUT / "calls.json").read_text())["digest"]
        (OUT / "sent.json").write_text(json.dumps(d, indent=1))
        return print(f"{len(d)} files marked as sent.")
    G = yaml.safe_load((SRC / "gallery.yaml").read_text(encoding="utf-8"))
    if o.check:
        want = [x["video"] for k in ("trailer", "looks", "films", "clips", "lectures", "next", "older") for x in G.get(k, [])] + [x["sound"] for x in G.get("voices", [])] + [f"articles/{a}/index.html" for a in G.get("articles", [])] + [d["file"] for d in G.get("decks", [])]
        for w in want:
            print("  there " if (ROOT / w).exists() else "  MISSING", w)
        return
    if o.sharp:
        for x in G.get("trailer", []) + G.get("films", []):
            sharp(x["video"], f"film-{x['id']}")
        return
    OUT.mkdir(parents=True, exist_ok=True)
    old = json.loads((OUT / "data.json").read_text(encoding="utf-8")) if (OUT / "data.json").exists() else {}
    do = lambda k: not o.only or o.only == k
    data = {k: v for k, v in G.items() if k in ("date", "todo", "money", "first", "newer")}
    data["looks"] = [y for x in G.get("looks", []) if (y := moving("look", x))["video"]] if do("looks") else old.get("looks", [])
    data["voices"] = [{**{k: v for k, v in x.items() if k != "sound"}, "sound": s} for x in G.get("voices", []) if (s := sound(x["sound"], f"voice-{x['id']}", 30))] if do("voices") else old.get("voices", [])
    data["films"] = [moving("film", x) for x in G.get("films", [])] if do("films") else old.get("films", [])
    data["trailer"] = [y for x in G.get("trailer", []) if (y := moving("film", x))["video"]] if do("films") else old.get("trailer", [])
    for k in ("next", "older"):       # the first lectures of the planned courses, and what can become of the older ones
        data[k] = [y for x in G.get(k, []) if (y := moving("lecture", x))["video"]] if do("next") else old.get(k, [])
    data["clips"] = [y for x in G.get("clips", []) if (y := moving("clip", x))["video"]] if do("clips") else old.get("clips", [])
    data["lectures"] = [y for x in G.get("lectures", []) if (y := moving("lecture", x))["video"]] if do("course") else old.get("lectures", [])
    data["sheets"] = [{**x, "img": q} for x in G.get("sheets", []) if (q := picture(x["img"], f"sheet-{x['id']}", 1300))] if do("next") else old.get("sheets", [])
    ch, first = G.get("channel") or {}, (yaml.safe_load((ROOT / "courses/claude-at-work/course.yaml").read_text(encoding="utf-8")).get("first_edition") or {}).get("lectures", [])
    data["channel"] = {"names": ch.get("names", []), "banners": choice(ch.get("banners", []), "banner", 2000), "signs": choice(ch.get("signs", []), "sign", 196)} if do("channel") else old.get("channel")
    data["pictures"] = choice(G.get("course_pictures", []), "course", 900) if do("course") else old.get("pictures", [])
    data["sheet"] = upload_sheet("claude-at-work") if do("course") else old.get("sheet")
    room = ROOT / "build/classroom/claude-at-work/course.json"      # the whole course has a page of its own (studio/tools/classroom.py); this one links to it
    shown = sum(bool(i.get("video")) for s in json.loads(room.read_text(encoding="utf-8"))["sections"] for i in s["items"]) if room.exists() else 0
    data["course"] = {"first": len(first), "shown": shown, "room": G.get("classroom")}
    data["decks"] = [y for d in G.get("decks", []) if (y := deck(d))] if do("deck") else old.get("decks", [])
    data["articles"] = [y for a in G.get("articles", []) if (y := article(a))] if do("articles") else old.get("articles", [])
    (OUT / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    shutil.copyfile(SRC / "index.html", OUT / "index.html")
    pack()
    for m in missing:
        print("  not there yet:", m)


if __name__ == "__main__":
    main()
