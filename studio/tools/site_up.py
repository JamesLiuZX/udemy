#!/usr/bin/env python3
"""Puts the finished website up, as one folder of plain files on James's own hosting account (Vercel). Needs his yes, and refuses without it.

    python3 studio/tools/site_up.py          what would go up: how many files, how large, under which name. Nothing is sent
    python3 studio/tools/site_up.py --go     builds the public site and sends it. Refuses while studio/site/site.yaml says may_go_up: false

The yes is may_go_up in studio/site/site.yaml, and only James turns that switch. In a cloud session the key for api.vercel.com is added on the way
(the header here is a placeholder); elsewhere set VERCEL_TOKEN. Afterwards write the printed address into site.yaml under address, and run this once more:
only then do the pages know where they stand. For jamesliuzx.com/<name>, the portfolio passes the address on (its vercel.json does so for "Would You Let AI ____?").
State on 26 December 2026: looked at with the dry run only. The sending itself has never been tried, because that would have put something in his account.
"""
import argparse, hashlib, json, mimetypes, os, subprocess, sys, urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
SITE, OUT, API = ROOT / "studio/site/site.yaml", ROOT / "build/site-public", "https://api.vercel.com"
KEY = {"Authorization": f"Bearer {os.environ.get('VERCEL_TOKEN') or 'added-by-the-proxy'}"}


def ask(method, path, body=None, head=None):
    r = urllib.request.Request(API + path, data=body, method=method, headers={**KEY, **(head or {})})
    with urllib.request.urlopen(r, timeout=120) as a:
        return json.loads(a.read() or b"{}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--go", action="store_true"), p.add_argument("--name", default="tested-on-a-tuesday")
    o = p.parse_args()
    may = yaml.safe_load(SITE.read_text(encoding="utf-8")).get("may_go_up") is True
    if o.go and not may:
        sys.exit("Nothing sent. studio/site/site.yaml says may_go_up: false, and only James turns that switch.")
    if may:                                                       # the public build has its own list of what is still open, and stops there
        subprocess.run([sys.executable, "studio/tools/site.py", "--public"], cwd=ROOT, check=True)
    folder = OUT if may else ROOT / "build/site"
    if not folder.exists():
        sys.exit("Nothing built yet: python3 studio/tools/site.py")
    files = [f for f in sorted(folder.rglob("*")) if f.is_file()]
    total = sum(f.stat().st_size for f in files)
    print(f"{o.name}: {len(files)} files, {total / 1e6:.1f} MB, from {folder.relative_to(ROOT)}" + ("" if may else " (the private preview, only to show the size)"))
    if total > 100e6 or len(files) > 15000:
        sys.exit("Too much for the free plan: 100 MB and 15,000 files in one go.")
    if not o.go:
        return print("Nothing sent. With --go, and James's yes, it goes up.")
    listed = []
    for f in files:
        b = f.read_bytes(); d = hashlib.sha1(b).hexdigest()
        ask("POST", "/v2/files", b, {"Content-Type": mimetypes.guess_type(f.name)[0] or "application/octet-stream", "x-vercel-digest": d, "Content-Length": str(len(b))})
        listed.append({"file": f.relative_to(folder).as_posix(), "sha": d, "size": len(b)})
    r = ask("POST", "/v13/deployments?skipAutoDetectionConfirmation=1", json.dumps({"name": o.name, "target": "production", "files": listed, "projectSettings": {"framework": None, "buildCommand": None, "outputDirectory": None}}).encode(), {"Content-Type": "application/json"})
    print(f"Sent. State: {r.get('readyState')}. Address: https://{(r.get('alias') or [r.get('url')])[0]}")


if __name__ == "__main__":
    main()
