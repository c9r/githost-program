#!/bin/sh
# Take refs/locks/landing on githost, following LANDING.md's rules (collab-model, 2026-12-10).
#   take-lock.sh <githost clone> <program clone> <holder> <gate description> <LANDING entry>
#   e.g. take-lock.sh ../githost . collab-model "full gate" 16
# 1. Refuses (exit 1) unless may-push.sh (beside this script) says <entry> may push: the lock is
#    free and lead's `exclusive:` order in LANDING.md allows it. While that line is empty, it also
#    refuses if a lock entry above <entry> in the table hasn't landed (exit 1; lists them); a
#    non-empty `exclusive:` line is the order instead (may-push.sh checks it). Numbers repeat in
#    the table (two 19s): the first row with <entry> is ours. (Order check from ci-runner.)
# 2. With no `exclusive:` line, reads LANDING.md on program main: if any other row (not <entry>'s)
#    says "green on <main's current SHA>" (full or short), waits up to 10 min (polling every 30 s)
#    for main to move, then exits 3 so the caller rebases; if the row stays, it goes ahead. Under
#    an exclusive line there's no wait: entries ahead have landed, entries behind wait their turn.
# --check (first argument): steps 1 and 2 only, without waiting or taking the lock; says what it
# would do. Tests: LANDING_FILE=<path> reads that file instead of program main's; LOCK_MSG=""
# stands for a free lock (as in may-push.sh).
# 3. Pushes the lock commit "holder | tip | gate | start" and prints its SHA.
# Release afterwards with: git -C <githost clone> push origin :refs/locks/landing
set -eu
CHECK=
if [ "${1:-}" = --check ]; then CHECK=1; shift; fi
G=$1 P=$2 HOLDER=$3 GATE=$4 ENTRY=$5
landing() {
  if [ -n "${LANDING_FILE:-}" ]; then cat "$LANDING_FILE"; else git -C "$P" show origin/main:LANDING.md; fi
}

held() {
  if [ -n "${LOCK_MSG+set}" ]; then [ -n "$LOCK_MSG" ]; return; fi # tests: LOCK_MSG stands for the lock
  git -C "$G" ls-remote origin refs/locks/landing | grep -q .
}
main_sha() { git -C "$G" ls-remote origin refs/heads/main | cut -f1; }
green_on_main() {
  [ -n "${LANDING_FILE:-}" ] || git -C "$P" fetch -q origin main
  m=$(main_sha); s=$(printf %s "$m" | cut -c1-7)
  # Not under an exclusive line: everything behind us there waits anyway, and what's ahead has landed.
  [ -z "$excl" ] || return 1
  # Other rows only: our own "green on" mustn't make us wait on ourselves.
  # Only rows not yet landed: a landed row's state often says "green on" the SHA it landed as,
  # which is main itself after a fast-forward, and waiting on it waited 10 minutes for nothing.
  landing | grep -vE "^\| *$ENTRY *\|" | awk -F'|' 'NF > 5 && $(NF-1) !~ /^ *landed/' | grep -E "green on ($m|$s)" || return 1
}

if held; then echo "lock held: ${LOCK_MSG:-$(git -C "$G" ls-remote origin refs/locks/landing)}"; exit 2; fi
"$(dirname "$0")/may-push.sh" "$P" "$ENTRY" "$G" || exit 1

[ -n "${LANDING_FILE:-}" ] || git -C "$P" fetch -q origin main
landing | grep -qE "^\| *$ENTRY *\|" || { echo "no row #$ENTRY in LANDING.md"; exit 1; }
# Lock entries above ours must have landed (rows: | # | change | gate | state |), unless lead's
# exclusive line sets the order (may-push.sh enforced it above).
excl=$(landing | sed -nE 's/^[-* ]*(\*\*)?[Ee]xclusive(\*\*)?:(\*\*)? *//p' | head -1 | tr -d ' ,`')
above=
[ -n "$excl" ] || above=$(landing | awk -F'|' -v e="$ENTRY" '
  # Every row, numbered or named by branch; not the header or the separator.
  /^\| *[^ |-]/ {
    n=$2; gsub(/ /, "", n)
    if (n == "Row" || n == "#") next
    if (n == e) exit
    gate=$4; state=$5; gsub(/ /, "", gate)
    if (gate == "lock" && state !~ /landed/) print "  #" n ":" $3
  }')
if [ -n "$above" ]; then
  echo "lock entries above #$ENTRY haven't landed:"; echo "$above"
  exit 1
fi

start=$(main_sha)
if [ -n "$CHECK" ]; then
  if rows=$(green_on_main); then echo "would wait (up to 10 min) for:"; echo "$rows"; else echo "would take the lock for #$ENTRY on $start"; fi
  exit 0
fi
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
