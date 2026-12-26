#!/usr/bin/env python3
"""Joins finished films, and the short pieces between them, into one long video: the free course.

    python3 studio/tools/join.py episodes/whole-map --plan      says what comes when, and what is still missing
    python3 studio/tools/join.py episodes/whole-map             build/whole-map-full.mp4, whole-map-full.srt and upload-full.md

The order stands in the front matter of the piece that holds the joints:

    join:
      - own: [open, line]                                        its own scenes, one after the other
      - {film: one-monday, title: "1. Ask: four office jobs"}    a finished film without its receipt. drop: [receipt] is the default; from: <scene> begins later
      - own: [ask-check]

Every film has to be rendered first (studio/tools/make.py). Each one is mastered to the same loudness, so nothing is done to the sound except a very short fade at each cut.
The pictures are not encoded again: the renderer puts a key frame at the start of every scene, so a film can be cut there and copied. A hundred minutes take two or three
instead of hours, and nothing gets worse on the way. The result is counted, frame by frame. If a film was made with other settings, or the count is wrong, everything is encoded (or ask for it: --encode).
"""
from __future__ import annotations

import argparse, json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "studio/tools"))
import publish

FPS = 30
clock = lambda s: f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{int(s % 60):02d}"
snap = lambda s: round(s * FPS) / FPS
srt = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
secs = lambda t: sum(float(x) * m for x, m in zip(re.split("[:,]", t.strip()), (3600, 60, 1, .001)))


def piece(d):
    """(video, captions, scenes, length) of a rendered folder, or what is missing."""
    b = d / "build"; v, t = b / f"{d.name}.mp4", b / "timing.json"
    if not v.exists() or not t.exists(): return None
    t = json.loads(t.read_text()); at = {s["id"]: s["start"] for s in t["scenes"]}; order = [s["id"] for s in t["scenes"]]; return dict(video=v, srt=b / "captions.srt", at=at, order=order, end=t["duration"])


def plan(d, meta):
    """[(video, captions, from, to, title or None, film or None)] and the list of what is missing."""
    own, out, missing = piece(d), [], []
    if not own: missing.append(f"{d.relative_to(ROOT)} isn't rendered yet")
    for x in meta["join"]:
        if "own" in x:
            ids = x["own"] if isinstance(x["own"], list) else [x["own"]]
            if not own: continue
            if lost := [i for i in ids if i not in own["at"]]: missing.append(f"no such scene: {', '.join(lost)}"); continue
            k = [own["order"].index(i) for i in ids]
            if k != list(range(k[0], k[0] + len(k))): missing.append(f"these scenes don't follow each other: {', '.join(ids)}"); continue
            nxt = own["order"][k[-1] + 1] if k[-1] + 1 < len(own["order"]) else None; out.append((own["video"], own["srt"], own["at"][ids[0]], own["at"][nxt] if nxt else own["end"], x.get("title"), None))
        else:
            f = ROOT / "episodes" / x["film"]; p = piece(f)
            if not p: missing.append(f"episodes/{x['film']} isn't rendered yet"); continue
            drop = x.get("drop", ["receipt"]); a = p["at"][x["from"]] if x.get("from") else 0.0; ends = [p["at"][i] for i in drop if i in p["at"]]; out.append((p["video"], p["srt"], a, min(ends) if ends else p["end"], x.get("title"), x["film"]))
    return [(v, s, snap(a), snap(b), t, f) for v, s, a, b, t, f in out], missing


def captions(parts):
    out, base = [], 0.0
    for _, f, a, b, *_ in parts:
        for m in re.finditer(r"(?m)^\d+\s*\n(\S+) --> (\S+)[^\n]*\n(.*?)(?=\n\s*\n|\Z)", f.read_text(encoding="utf-8"), re.S):
            s, e = secs(m.group(1)), secs(m.group(2))
            if a <= s < b - .05: out.append((s - a + base, min(e, b) - a + base, m.group(3).strip()))
        base += b - a
    return "\n".join(f"{i}\n{srt(s)} --> {srt(e)}\n{t}\n" for i, (s, e, t) in enumerate(out, 1))


def chapters(parts):
    """One for each stop, and under it the questions of that film. YouTube wants the first at 0:00 and none shorter than ten seconds."""
    big, small, base = [], [], 0.0
    for _, _, a, b, title, film in parts:
        if title: big.append((base, title)); small.append((base, title))
        if film:
            meta, _ = front(ROOT / "episodes" / film / "script.md"); at = piece(ROOT / "episodes" / film)["at"]
            for i, (sid, t) in enumerate((meta.get("chapters") or {}).items()):
                if i and sid in at and a <= at[sid] < b: small.append((base + at[sid] - a, t))
        base += b - a
    keep = lambda L: [c for i, c in enumerate(L) if i == 0 or c[0] - L[i - 1][0] >= 10]
    for L in (big, small):
        if L and L[0][0] > 0: L.insert(0, (0.0, "The whole line"))
    return keep(big), keep(small)


def copied(parts, out):
    """The quick way: cut every part at its key frames, copy the pictures, make only the sound new. Says what is wrong, or None."""
    tmp = out.parent / "join"; shutil.rmtree(tmp, ignore_errors=True); tmp.mkdir(parents=True); ff = ["nice", "-n", "5", "ffmpeg", "-y", "-loglevel", "error"]
    probe = lambda f, *w: subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", *w, "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout.split("\n")
    heads, want, lines = set(), 0, []
    for i, (v, _, a, b, *_) in enumerate(parts):
        p, n = tmp / f"{i:02d}.mp4", round((b - a) * FPS); want += n       # half a frame of room on both sides, so that rounding never catches the neighbour
        if subprocess.run([*ff, "-ss", f"{a + .004:.5f}", "-i", str(v), "-map", "0:v:0", "-c", "copy", "-bsf:v", f"noise=drop='gte(pts*tb,{b - a - .02:.5f})'", "-avoid_negative_ts", "make_zero", "-video_track_timescale", "90000", str(p)]).returncode: return f"{v.name} could not be cut"
        if (got := int(probe(p, "-count_packets", "-show_entries", "stream=nb_read_packets")[0].strip(",") or 0)) != n: return f"{v.name}: {got} pictures instead of {n} between {a:.2f} and {b:.2f}"
        heads.add(probe(p, "-show_data_hash", "md5", "-show_entries", "stream=width,height,extradata_hash")[0]); lines.append(f"file '{p}'\nduration {n / FPS:.6f}\n")
    if len(heads) > 1: return "the films were made with different settings"
    (tmp / "list.txt").write_text("".join(lines)); cmd, fl = [*ff, "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt")], []
    for i, (v, _, a, b, *_) in enumerate(parts, 1): cmd += ["-ss", f"{a:.5f}", "-t", f"{b - a:.5f}", "-vn", "-i", str(v)]; fl.append(sound(i, b - a))
    fl.append("".join(f"[a{i}]" for i in range(1, len(parts) + 1)) + f"concat=n={len(parts)}:v=0:a=1[a]")
    if subprocess.run([*cmd, "-filter_complex", ";".join(fl), "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", *SOUND, "-movflags", "+faststart", str(out)]).returncode: return "ffmpeg could not put the parts together"
    at = sorted(float(x.strip(",")) for x in probe(out, "-show_entries", "packet=pts_time") if x.strip(","))
    if len(at) != want: return f"{len(at)} pictures instead of {want}"
    if (gap := max(b - a for a, b in zip(at, at[1:]))) > 1.5 / FPS or min(b - a for a, b in zip(at, at[1:])) < .5 / FPS: return f"the pictures don't follow each other evenly (longest gap {gap:.3f}s)"
    shutil.rmtree(tmp); return None


SOUND = ["-c:a", "aac", "-b:a", "320k", "-ar", "48000"]
def sound(i, n): return f"[{i}:a]aresample=48000,asetpts=PTS-STARTPTS,apad,atrim=0:{n:.5f},afade=t=in:d=0.02,afade=t=out:st={n - .2:.5f}:d=0.2[a{i}]"


def encoded(parts, out, draft):
    """The long way: everything decoded and encoded again."""
    n, cmd, fl = len(parts), ["nice", "-n", "5", "ffmpeg", "-y", "-loglevel", "error", "-stats"], []
    for i, (v, _, x, y, *_) in enumerate(parts):
        cmd += ["-ss", f"{x:.5f}", "-t", f"{y - x:.5f}", "-i", str(v)]; fl += [f"[{i}:v]fps={FPS},setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v{i}]", sound(i, y - x)]
    fl.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]")
    return subprocess.run([*cmd, "-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast" if draft else "medium", "-crf", "24" if draft else "18", "-tune", "animation", "-colorspace", "bt709",
                           "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-g", str(FPS * 2), *SOUND, "-movflags", "+faststart", str(out)]).returncode


def front(f):
    import yaml
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", f.read_text(encoding="utf-8"), re.S); return yaml.safe_load(m.group(1)), m


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("folder"); a.add_argument("--plan", action="store_true"); a.add_argument("--draft", action="store_true", help="encoded fast and smaller, to look at"); a.add_argument("--encode", action="store_true", help="encode everything again instead of copying"); o = a.parse_args()
    d = Path(o.folder).resolve(); meta, _ = front(d / "script.md"); parts, missing = plan(d, meta); t = 0.0
    for v, _, x, y, title, film in parts: print(f"  {clock(t)}  {y - x:6.1f}s  {title or '':46.46s} {film or 'joint'}"); t += y - x
    print(f"  {clock(t)}  in all")
    if missing: print("\n".join("  missing: " + m for m in dict.fromkeys(missing))); return 1
    if o.plan: return 0
    out = d / "build" / f"{d.name}-full.mp4"; why = "asked for" if o.encode or o.draft else copied(parts, out)
    if why:
        if why != "asked for": print(f"  copying didn't work ({why}), so everything is encoded again: this takes a while")
        if encoded(parts, out, o.draft): return "ffmpeg failed"
    (d / "build" / f"{d.name}-full.srt").write_text(captions(parts), encoding="utf-8"); big, small = chapters(parts)
    publish.describe(d, small, "upload-full.md") or None; text = (d / "build/upload-full.md").read_text(encoding="utf-8"); desc = text.split("```")[1]
    if len(desc) > 5000: publish.describe(d, big, "upload-full.md"); print("  the questions of each film didn't fit into YouTube's 5,000 characters: only the stops are chapters")
    print(f"  {out.relative_to(ROOT)}  {out.stat().st_size / 1e6:.0f} MB, {clock(t)}, {len(small)} chapters"); return 0


if __name__ == "__main__":
    sys.exit(main())
