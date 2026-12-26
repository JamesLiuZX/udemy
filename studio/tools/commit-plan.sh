#!/usr/bin/env bash
# The plan of a test goes on record before its runs, so that anybody can check the order later.
#   bash studio/tools/commit-plan.sh lab/<test> "Plan for <test>, before its runs" ["lines for the foot of the message, for example Co-Authored-By: ..."]
# Commits that one folder and nothing else, whatever other work lies open in the tree. It doesn't push.
# Several helpers may call it at the same time: a lock lets them through one after the other.
set -euo pipefail
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
folder="${1:-}"; line="${2:-}"
case "$folder" in lab/?*) ;; *) echo 'Which test? For example: bash studio/tools/commit-plan.sh lab/tell-the-boss "Plan for tell-the-boss, before its runs"'; exit 2;; esac
[ -f "$folder/PLAN.md" ] || { echo "$folder/PLAN.md is missing: the plan is what this is for"; exit 2; }
[ -n "$line" ] || { echo "say in one line what this plan is for"; exit 2; }
exec 9>"$(git rev-parse --git-dir)/commit-plan.lock"; flock 9
git add -- "$folder"
if [ -n "${3:-}" ]; then git commit -q -m "$line" -m "$3" -- "$folder"; else git commit -q -m "$line" -- "$folder"; fi
git log --oneline -1
