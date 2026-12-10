#!/bin/sh
# Take refs/locks/landing on githost, following LANDING.md's rules (collab-model, 2026-12-10).
#   take-lock.sh <githost clone> <program clone> <holder> <gate description>
# 1. Refuses if the lock is already held.
# 2. Reads LANDING.md on program main. If any row says "green on <main's current SHA>" (full or
#    short), waits up to 10 min (polling every 30 s) for main to move, then exits 3 so the caller
#    rebases. If the row stays, it goes ahead.
# 3. Pushes the lock commit "holder | tip | gate | start" and prints its SHA.
# Release afterwards with: git -C <githost clone> push origin :refs/locks/landing
set -eu
G=$1 P=$2 HOLDER=$3 GATE=$4

held() { git -C "$G" ls-remote origin refs/locks/landing | grep -q .; }
main_sha() { git -C "$G" ls-remote origin refs/heads/main | cut -f1; }
green_on_main() {
  git -C "$P" fetch -q origin main
  m=$(main_sha); s=$(printf %s "$m" | cut -c1-7)
  git -C "$P" show origin/main:LANDING.md | grep -E "green on ($m|$s)" || return 1
}

if held; then echo "lock held: $(git -C "$G" ls-remote origin refs/locks/landing)"; exit 2; fi

start=$(main_sha)
if rows=$(green_on_main); then
  echo "waiting (up to 10 min) for a row green on main $start:"; echo "$rows"
  i=0
  while [ $i -lt 20 ]; do
    sleep 30; i=$((i + 1))
    if [ "$(main_sha)" != "$start" ]; then echo "main moved to $(main_sha): rebase and rerun"; exit 3; fi
    green_on_main >/dev/null || break
  done
  if held; then echo "lock taken meanwhile"; exit 2; fi
fi

tip=$(git -C "$G" rev-parse HEAD)
lc=$(git -C "$G" commit-tree "$(git -C "$G" rev-parse 'HEAD^{tree}')" -p "$tip" -m "$HOLDER | $tip | $GATE | $(date -u +%Y-%m-%dT%H:%MZ)")
git -C "$G" push origin "${lc}:refs/locks/landing"
echo "lock $lc on tip $tip"
