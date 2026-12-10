#!/usr/bin/env bash
# Take githost's landing lock (refs/locks/landing) for a full gate, the way LANDING.md asks.
#   projects/web/tools/take-lock.sh <githost clone> <holder>
# 1. If a row of LANDING.md on program main says "green on <main's current sha>", wait (up to 10 min)
#    for it to land: it goes first.
# 2. Take the lock only if it is free, with a lock commit naming holder, tip and start time.
# Prints the lock commit's SHA; exits 1 if the lock is held or can't be taken.
# web-review, 2026-12-10.
set -euo pipefail
clone=${1:?githost clone}; holder=${2:?holder name}
program=$(cd "$(dirname "$0")/../../.." && pwd)

for i in $(seq 60); do
  git -C "$program" fetch -q origin main
  git -C "$clone" fetch -q origin main
  main=$(git -C "$clone" rev-parse origin/main)
  # Any "green on <sha>" whose sha is a prefix of main's current tip (7+ hex digits).
  waiting=$(git -C "$program" show origin/main:LANDING.md | grep -oE "green on [0-9a-f]{7,40}" | awk '{print $3}' | while read -r s; do [[ $main == "$s"* ]] && echo "$s"; done || true)
  [ -z "$waiting" ] && break
  [ "$i" = 1 ] && echo "LANDING.md: green on ${waiting} (main's tip): waiting up to 10 min for it to land" >&2
  [ "$i" = 60 ] && echo "still green and unlanded after 10 min; going ahead" >&2 && break
  sleep 10
done

[ -n "$(git -C "$clone" ls-remote origin refs/locks/landing)" ] && { echo "lock held: $(git -C "$clone" ls-remote origin refs/locks/landing)" >&2; exit 1; }
tip=$(git -C "$clone" rev-parse HEAD)
lock=$(git -C "$clone" commit-tree "$tip^{tree}" -p "$tip" -m "landing lock: holder $holder, tip $tip, start $(date -u +%Y-%m-%dT%H:%MZ)")
git -C "$clone" push -q origin "$lock:refs/locks/landing"
echo "$lock"
