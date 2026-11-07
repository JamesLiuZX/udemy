"""Opt-in motion build (docs/10-motion-and-katana.md section 8, Option A).

The still build is untouched. With `build.py --motion`, slides that carry
`@cue` lines in their narration get short reveal transitions: list items, cards
and figure elements appear in step with the voice. Everything else holds still.

How a frame is made
-------------------
Every revealable element is tagged `class="rv ..." style="--at:<seconds>"`, and
`theme/motion.css` pauses its animation with a delay of (at - now). A frame is
the slide page with `--now` set, screenshotted by the existing `render_png`
(same virtual-time budget, so Mermaid, KaTeX and the figure SVG have finished
drawing). No JavaScript runs and no timers are involved, so the pixels are
deterministic. Only the 200 to 400 ms transitions are rendered frame by frame;
between reveals the last frame is held, exactly as the still build holds a PNG.
"""

from __future__ import annotations

import math
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import yaml

import figures
import tts
import video as vid
from render import render_png
from slides import THEME_DIR

DUR = 0.3                      # one reveal transition, seconds
PRE = -10.0                    # --now before anything has started


# ---------------------------------------------------------------------------
# cue timing
# ---------------------------------------------------------------------------

def cue_times(slide, seconds: float, offset: float) -> list[float]:
    """Slide-clock time of each cue: pauses add their fixed silence, the rest of
    the audio is shared out by character count (spaces excluded). `offset` is
    when the voice starts. Measured against separately synthesised prefixes on
    lecture 0.3 this was within about 0.9 s everywhere (mean 0.4 s); word count
    ran up to 2 s early."""
    text = slide.narration

    def size(s: str) -> int:
        return len(re.sub(r"\s", "", tts.strip_pause(s)))

    n_pause = len(tts.PAUSE_MARK.findall(text))
    speech = max(seconds - n_pause * tts.PAUSE_SECONDS, 0.1)
    total = max(size(text), 1)
    out = []
    for _name, off in slide.cues:
        pre = text[:off]
        out.append(offset + len(tts.PAUSE_MARK.findall(pre)) * tts.PAUSE_SECONDS
                   + size(pre) / total * speech)
    return out


# ---------------------------------------------------------------------------
# tagging
# ---------------------------------------------------------------------------

def _tag(open_tag: str, at: float, cls: str) -> str:
    """Add `rv <cls>` and --at to an opening tag."""
    style = f"--at:{at:.3f}"
    if re.search(r'\sclass="', open_tag):
        open_tag = re.sub(r'\sclass="([^"]*)"',
                          lambda m: f' class="{m.group(1).rstrip()} rv {cls}"', open_tag, 1)
    else:
        open_tag = re.sub(r"^<(\w+)", rf'<\1 class="rv {cls}"', open_tag, 1)
    if re.search(r'\sstyle="', open_tag):
        return re.sub(r'\sstyle="([^"]*)"', lambda m: f' style="{m.group(1)};{style}"', open_tag, 1)
    return re.sub(r"^<(\w+)", rf'<\1 style="{style}"', open_tag, 1)


def _retag_all(html: str, pattern: str, times: list[float], cls: str) -> str:
    it = iter(times)

    def sub(m: re.Match) -> str:
        try:
            return _tag(m.group(0), next(it), cls)
        except StopIteration:
            return m.group(0)

    return re.sub(pattern, sub, html)


def _step_time(ct: list[float], k: int) -> float:
    return ct[min(k, len(ct) - 1)]


def _spread(c0: float, c1: float | None, n: int) -> list[float]:
    """n start times from c0, ending early enough that the last one finishes
    before the next cue. Spacing is kept between 0.15 and 1.0 seconds."""
    if n <= 1:
        return [c0]
    room = (c1 - c0 - DUR - 0.3) if c1 is not None else 0.6 * n
    step = min(max(room / (n - 1), 0.15), 1.0)
    return [c0 + i * step for i in range(n)]


def _fig_spec(slide) -> dict:
    m = re.search(r"```figure\n(.*?)```", slide.body, re.S)
    return yaml.safe_load(m.group(1)) if m else {}


def motionize(html: str, slide, ct: list[float]) -> tuple[str, list[float]]:
    """Tag the slide's revealable elements. Returns (html, start times)."""
    if not ct:
        return html, []
    starts: list[float] = []
    lay = slide.layout

    if lay == "figure":
        spec = _fig_spec(slide)
        kind = spec.get("kind")
        if kind == "sampling":
            draws = re.findall(r'<circle [^>]*fill-opacity="0\.85"[^>]*/>', html)
            times = _spread(ct[0], ct[1] if len(ct) > 1 else None, len(draws))
            it = iter(times)
            html = re.sub(r'<circle [^>]*fill-opacity="0\.85"[^>]*/>',
                          lambda m: _tag(m.group(0), next(it), "rv-pop"), html)
            # The function side lands on the same point every time: a ring
            # pulses on that one dot as each draw arrives on the other side.
            dot = re.search(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="17"[^>]*/>', html)
            if dot:
                rings = "".join(
                    _tag(f'<circle cx="{dot.group(1)}" cy="{dot.group(2)}" r="17" '
                         f'fill="none" stroke="{figures.S1}" stroke-width="3"/>',
                         t, "rv-ring") for t in times)
                html = html.replace(dot.group(0), dot.group(0) + rings, 1)
            starts += times
        elif kind == "histogram":
            bins = spec.get("bins", [])
            n = len(bins)
            bar_t = _spread(_step_time(ct, 0), ct[1] if len(ct) > 1 else None, n)
            bars = list(re.finditer(
                r'<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" '
                r'rx="4" fill="([^"]*)"/>', html))
            out, last = [], 0
            for i, m in enumerate(bars):
                out.append(html[last:m.start()])
                out.append(_tag(m.group(0), bar_t[i], "rv-bar"))
                x, y, w, h = (float(m.group(k)) for k in (1, 2, 3, 4))
                # Tall bars carry the value inside; short ones above. Above the
                # tallest bar it would sit on the threshold label.
                if h >= 70:
                    ink = "#FFFFFF" if m.group(5) == figures.S1 else figures.INK
                    ly = y + 38
                else:
                    ink, ly = figures.INK, y - 12
                label = figures._txt(x + w / 2, ly, f"{bins[i]['value']:g}",
                                     size=28, fill=ink, weight=600,
                                     anchor="middle")
                out.append(_tag(label, bar_t[i] + 0.2, "rv-fade"))
                starts += [bar_t[i], bar_t[i] + 0.2]
                last = m.end()
            out.append(html[last:])
            html = "".join(out)
            t_line = _step_time(ct, 1)
            html = re.sub(r'<line [^>]*stroke-width="2"/>',
                          lambda m: _tag(m.group(0), t_line, "rv-drop"), html, 1)
            tl = spec.get("threshold_label")
            if tl:
                html = re.sub(rf'<text [^>]*>{re.escape(figures._esc(tl))}</text>',
                              lambda m: _tag(m.group(0), t_line + 0.1, "rv-fade"), html, 1)
                starts.append(t_line + 0.1)
            starts.append(t_line)
            note = spec.get("note")
            if note:
                t_note = _step_time(ct, 2)
                html = re.sub(rf'<text [^>]*>{re.escape(figures._esc(note))}</text>',
                              lambda m: _tag(m.group(0), t_note, "rv-fade"), html, 1)
                starts.append(t_note)

    elif lay == "bullets":
        n = len(re.findall(r"<li>", html))
        times = [_step_time(ct, k) for k in range(n)]
        html = _retag_all(html, r"<li>", times, "")
        starts += times

    elif lay == "sidenote":
        n = len(re.findall(r"<li>", html))
        times = [_step_time(ct, k) for k in range(n)]
        html = _retag_all(html, r"<li>", times, "")
        t_aside = _step_time(ct, 1) + 0.1
        html = re.sub(r"<aside [^>]*>", lambda m: _tag(m.group(0), t_aside, ""), html, 1)
        starts += times + [t_aside]

    elif lay == "two-col":
        n = len(re.findall(r'<div class="card[^"]*"', html))
        times = [_step_time(ct, k) for k in range(n)]
        html = _retag_all(html, r'<div class="card[^"]*">', times, "")
        starts += times

    elif lay == "definition":
        html = re.sub(r'<div class="definition">',
                      lambda m: _tag(m.group(0), _step_time(ct, 0), ""), html, 1)
        html = re.sub(r'<div class="example">',
                      lambda m: _tag(m.group(0), _step_time(ct, 1), ""), html, 1)
        starts += [_step_time(ct, 0), _step_time(ct, 1)]

    html = html.replace('class="rv "', 'class="rv"')
    return html, starts


# ---------------------------------------------------------------------------
# frames
# ---------------------------------------------------------------------------

def _grid(t: float, fps: int) -> float:
    return round(t * fps) / fps


def frame_times(starts: list[float], fps: int) -> list[float]:
    """Frame-grid times covering every transition, merged where they overlap.
    The first entry is PRE (nothing revealed yet)."""
    spans = sorted((_grid(s, fps), _grid(s + DUR, fps)) for s in set(starts))
    merged: list[list[float]] = []
    for a, b in spans:
        if merged and a <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], b)
        else:
            merged.append([a, b])
    times = [PRE]
    for a, b in merged:
        k = 0
        while True:
            t = _grid(a + k / fps, fps)
            if t >= b:
                break
            times.append(t)
            k += 1
        times.append(b)          # end state, also the hold until the next span
    return times


def _page(html: str, now: float) -> str:
    css = f'<link rel="stylesheet" href="{THEME_DIR.as_uri()}/motion.css">'
    html = html.replace("</head>", css + "\n</head>", 1)
    return html.replace("<body>", f'<body style="--now:{now:.4f}">', 1)


def build_motion_video(lec, segments, audio_wav: Path, out_mp4: Path,
                       work: Path, html_dir: Path, png_paths: list[Path], *,
                       fps: int, width: int, height: int, jobs: int = 4) -> dict:
    """Same encode as `video.build_video`, but animated slides contribute their
    transition frames. Returns frame statistics for the pilot report."""
    mdir = work / "motion"
    mdir.mkdir(parents=True, exist_ok=True)
    entries: list[tuple[Path, float]] = []
    stats = {"animated_slides": 0, "frames_rendered": 0, "transition_elements": 0}
    jobs_list = []                                 # (html_path, png_path)

    plans = []
    for i, (slide, seg) in enumerate(zip(lec.slides, segments), start=1):
        hold = seg.seconds + vid.SLIDE_TAIL_SECONDS
        offset = 0.0
        if i == 1:
            hold += vid.LEAD_IN_SECONDS
            offset = vid.LEAD_IN_SECONDS
        src = html_dir / f"slide-{i:03d}.html"
        html, starts = motionize(src.read_text(encoding="utf-8"), slide,
                                 cue_times(slide, seg.seconds, offset))
        if not starts:
            plans.append((i, seg.png, hold, None))
            continue
        times = frame_times(starts, fps)
        frames = []
        for k, t in enumerate(times):
            h = mdir / f"slide-{i:03d}-f{k:04d}.html"
            h.write_text(_page(html, t), encoding="utf-8")
            frames.append((t, h, mdir / f"slide-{i:03d}-f{k:04d}.png"))
            jobs_list.append((h, mdir / f"slide-{i:03d}-f{k:04d}.png"))
        plans.append((i, seg.png, hold, frames))
        stats["animated_slides"] += 1
        stats["transition_elements"] += len(starts)

    def render(job):
        h, p = job
        if not p.exists():
            render_png(h, p, width=width, height=height)
        return p

    with ThreadPoolExecutor(max_workers=jobs) as pool:
        list(pool.map(render, jobs_list))
    stats["frames_rendered"] = len(jobs_list)

    for i, still, hold, frames in plans:
        if frames is None:
            entries.append((still, hold))
            continue
        for k, (t, _h, png) in enumerate(frames):
            start = 0.0 if k == 0 else t
            end = hold if k + 1 == len(frames) else frames[k + 1][0]
            entries.append((png, max(end - start, 1 / fps)))

    listing = work / "motion_image_concat.txt"
    lines = [f"file '{p.resolve()}'\nduration {d:.4f}\n" for p, d in entries]
    lines.append(f"file '{entries[-1][0].resolve()}'\n")
    listing.write_text("".join(lines), encoding="utf-8")

    vid._run([
        "-f", "concat", "-safe", "0", "-i", str(listing),
        "-i", str(audio_wav),
        "-vf", f"scale={width}:{height}:flags=lanczos,format=yuv420p,fps={fps}",
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.1",
        "-preset", "medium", "-crf", "19",
        "-x264-params", "keyint=60:min-keyint=30:scenecut=0",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest", str(out_mp4),
    ])
    stats["entries"] = len(entries)
    return stats
