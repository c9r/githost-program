#!/bin/sh
# Take refs/locks/landing on githost, following LANDING.md's rules (collab-model, 2026-12-10).
#   take-lock.sh <githost clone> <program clone> <holder> <gate description> <LANDING entry>
#   e.g. take-lock.sh ../githost . collab-model "full gate" 16
# 1. Refuses (exit 1) unless may-push.sh (beside this script) says <entry> may push: the lock is
#    free and lead's `exclusive:` order in LANDING.md allows it. Also refuses if a lock entry above <entry> in LANDING.md on
#    program main hasn't landed (exit 1; lists them). Numbers repeat in the table (two 19s):
#    the first row with <entry> is ours. (Order check from ci-runner, program project/ci 4ee33f2.)
# 2. Reads LANDING.md on program main. If any row says "green on <main's current SHA>" (full or
#    short), waits up to 10 min (polling every 30 s) for main to move, then exits 3 so the caller
#    rebases. If the row stays, it goes ahead.
# 3. Pushes the lock commit "holder | tip | gate | start" and prints its SHA.
# Release afterwards with: git -C <githost clone> push origin :refs/locks/landing
set -eu
G=$1 P=$2 HOLDER=$3 GATE=$4 ENTRY=$5

held() { git -C "$G" ls-remote origin refs/locks/landing | grep -q .; }
main_sha() { git -C "$G" ls-remote origin refs/heads/main | cut -f1; }
green_on_main() {
  git -C "$P" fetch -q origin main
  m=$(main_sha); s=$(printf %s "$m" | cut -c1-7)
  git -C "$P" show origin/main:LANDING.md | grep -E "green on ($m|$s)" || return 1
}

if held; then echo "lock held: $(git -C "$G" ls-remote origin refs/locks/landing)"; exit 2; fi
"$(dirname "$0")/may-push.sh" "$P" "$ENTRY" "$G" || exit 1

# Lock entries above ours must have landed (rows: | # | change | gate | state |).
git -C "$P" fetch -q origin main
git -C "$P" show origin/main:LANDING.md | grep -qE "^\| *$ENTRY *\|" || { echo "no row #$ENTRY in LANDING.md"; exit 1; }
above=$(git -C "$P" show origin/main:LANDING.md | awk -F'|' -v e="$ENTRY" '
  /^\| *[0-9]+[a-z]? *\|/ {
    n=$2; gsub(/ /, "", n)
    if (n == e) exit
    gate=$4; state=$5; gsub(/ /, "", gate)
    if (gate == "lock" && state !~ /landed/) print "  #" n ":" $3
  }')
if [ -n "$above" ]; then
  echo "lock entries above #$ENTRY haven't landed:"; echo "$above"
  exit 1
fi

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
lc=$(git -C "$G" commit-tree "$(git -C "$G" rev-parse 'HEAD^{tree}')" -p "$tip" -m "$HOLDER | $tip | $GATE (LANDING #$ENTRY) | $(date -u +%Y-%m-%dT%H:%MZ)")
git -C "$G" push origin "${lc}:refs/locks/landing"
echo "lock $lc on tip $tip"
