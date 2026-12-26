#!/bin/bash
# Everything the studio needs on a fresh machine. It installs only what is missing, so a second run costs seconds.
#
#   bash studio/setup.sh             pictures, voice and sound, then a film of fifteen seconds as a proof
#   bash studio/setup.sh pictures    enough to draw, to write articles and slides, and to run the gates. No voice, no sound
#   bash studio/setup.sh check       say what is there and what is missing. Installs nothing
#
# Another place for the voice environment: STUDIO_VENV=/some/folder (then give make.py STUDIO_PY=/some/folder/bin/python).
# Not installed, because it is only needed when a person's own recording is timed: torchaudio's aligner (1.2 GB, for
# non-commercial use only). voice.py fetches it by itself on that day. Read decisions.md in the private HQ repository first.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1
WHAT=${1:-all}; VENV=${STUDIO_VENV:-/home/user/.venvs/audio}; LACK=0; START=$SECONDS
case $WHAT in all|pictures|check) ;; *) sed -n '2,7p' "$0"; exit 2;; esac
ok()   { printf '  ok       %s\n' "$1"; }
lack() { printf '  MISSING  %s\n' "$1"; LACK=$((LACK + 1)); }
root() { if [ "$(id -u)" = 0 ]; then "$@"; else sudo "$@"; fi; }

echo "Programs"
declare -A PACKAGE=([ffmpeg]=ffmpeg [hunspell]=hunspell [pngquant]=pngquant [pdftotext]=poppler-utils [convert]=imagemagick [soffice]=libreoffice-impress [espeak-ng]=espeak-ng)
WANT=()
for p in ffmpeg hunspell pngquant pdftotext convert soffice espeak-ng; do command -v $p > /dev/null || WANT+=("${PACKAGE[$p]}"); done
british() { [[ "$(hunspell -D < /dev/null 2>&1)" == *en_GB* ]]; }
british || WANT+=(hunspell-en-gb)
if [ ${#WANT[@]} -gt 0 ] && [ "$WHAT" != check ]; then
  export DEBIAN_FRONTEND=noninteractive; root apt-get update -qq; root apt-get install -y -qq "${WANT[@]}" > /dev/null || echo "  apt-get could not install: ${WANT[*]}"
fi
for p in ffmpeg hunspell pngquant pdftotext convert soffice espeak-ng; do if command -v $p > /dev/null; then ok $p; else lack "$p (package ${PACKAGE[$p]})"; fi; done
if british; then ok "British spelling"; else lack "British spelling (package hunspell-en-gb)"; fi

echo "Python packages for the tools"
MODS="yaml:pyyaml numpy:numpy PIL:pillow docx:python-docx openpyxl:openpyxl"; NEED=()
for m in $MODS; do python3 -c "import ${m%%:*}" 2> /dev/null || NEED+=("${m##*:}"); done
if [ ${#NEED[@]} -gt 0 ] && [ "$WHAT" != check ]; then python3 -m pip install -q "${NEED[@]}" 2> /dev/null || python3 -m pip install -q --break-system-packages "${NEED[@]}"; fi
for m in $MODS; do if python3 -c "import ${m%%:*}" 2> /dev/null; then ok "${m##*:}"; else lack "${m##*:}"; fi; done

echo "Drawing"
if [ ! -d studio/node_modules/gsap ] && [ "$WHAT" != check ]; then (cd studio && npm ci --silent --no-audit --no-fund); fi
if [ -d studio/node_modules/gsap ] && [ -d studio/node_modules/three ]; then ok "studio/node_modules"; else lack "studio/node_modules (cd studio && npm ci)"; fi
if (cd studio/engine && node -e "
const path = require('path'), { execFileSync } = require('child_process'); let p;
try { p = require('playwright') } catch { p = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')) }
p.chromium.launch().then(b => b.close())" 2> /dev/null); then ok "browser for the drawing"
else lack "browser for the drawing (npm install -g playwright && npx playwright install --with-deps chromium)"; fi

if [ "$WHAT" != pictures ]; then
  echo "Voice and sound ($VENV)"
  if [ "$WHAT" = all ] && ! "$VENV/bin/python" -c "import kokoro, faster_whisper, pedalboard, pyloudnorm, num2words" 2> /dev/null; then
    if command -v uv > /dev/null; then
      [ -x "$VENV/bin/python" ] || uv venv -q --python 3.12 "$VENV"
      uv pip install -q --python "$VENV/bin/python" --index-strategy unsafe-best-match -r studio/audio/requirements.txt
    else
      [ -x "$VENV/bin/python" ] || python3.12 -m venv "$VENV"
      "$VENV/bin/python" -m pip install -q -r studio/audio/requirements.txt
    fi
  fi
  if "$VENV/bin/python" -c "import kokoro, faster_whisper, pedalboard, pyloudnorm, num2words" 2> /dev/null; then ok "packages"; else lack "packages (studio/audio/requirements.txt)"; fi
  MODELS='
import os, sys, warnings; warnings.filterwarnings("ignore")
if sys.argv[1] == "check": os.environ["HF_HUB_OFFLINE"] = "1"
from huggingface_hub import hf_hub_download as get
from faster_whisper import download_model
bad = 0
for what, fetch in [("the voice, Kokoro (330 MB, Apache-2.0)", lambda: [get("hexgrad/Kokoro-82M", f) for f in ("config.json", "kokoro-v1_0.pth", *(f"voices/{v}.pt" for v in ("af_heart", "af_bella", "am_michael", "bf_emma", "bm_george")))]),
                    ("the ears of voice.py --check, whisper small.en (480 MB, MIT)", lambda: download_model("small.en", local_files_only=sys.argv[1] == "check"))]:
    try: fetch(); print("  ok      ", what)
    except Exception as e: bad += 1; print("  MISSING ", what, "" if sys.argv[1] == "check" else f"[{type(e).__name__}: {str(e).splitlines()[0][:140]}]")
sys.exit(bad)'
  "$VENV/bin/python" -W ignore -c "$MODELS" "$WHAT" 2> /dev/null; LACK=$((LACK + $?))
fi

if [ $LACK -gt 0 ]; then echo; echo "$LACK missing."; exit 1; fi
if [ "$WHAT" = all ]; then
  echo "Proof: a film of fifteen seconds, from the script to the picture"
  T=$(mktemp -d episodes/_setup-XXXX); cp episodes/_smoke/script.md episodes/_smoke/scenes.js "$T/"
  if STUDIO_PY="$VENV/bin/python" python3 studio/tools/make.py "$T" --draft --force > "$T/log.txt" 2>&1 && ls "$T"/build/*.mp4 > /dev/null 2>&1; then
    ok "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T"/build/*.mp4 | cut -c1-4) seconds of film"; rm -rf "$T"
  else lack "the film. What happened stands in $T/log.txt (delete the folder afterwards)"; tail -5 "$T/log.txt"; exit 1; fi
fi
echo; echo "Ready, after $((SECONDS - START)) seconds."
