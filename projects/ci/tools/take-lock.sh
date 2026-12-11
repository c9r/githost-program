#!/usr/bin/env bash
# Take githost's landing lock (refs/locks/landing) for a LANDING.md lock entry, by the rules on
# program main's LANDING.md. ci-runner, 2026-12-10.
#
#   take-lock.sh <githost clone> <program clone> <holder> <entry> [<what>]
#   e.g. take-lock.sh ../githost . ci-runner 14 job-token
#
# Refuses (exit 1) when:
#   - the lock is already held (prints the holder from the lock commit);
#   - a quick entry's row says "green on <main's tip>" (it lands first; wait ≤ 10 min for it);
#   - an entry above <entry> is a lock entry not yet marked landed.
# Otherwise pushes a lock commit whose message names holder, entry, tip and start time. Release
# with: git -C <githost> push origin :refs/locks/landing
set -euo pipefail
gh=${1:?githost clone}; prog=${2:?program clone}; who=${3:?holder}; entry=${4:?LANDING entry}; what=${5:-}

git -C "$gh" fetch -q origin
held=$(git -C "$gh" ls-remote origin refs/locks/landing | cut -f1)
if [ -n "$held" ]; then
  git -C "$gh" fetch -q origin refs/locks/landing
  echo "lock held:"; git -C "$gh" log -1 --format='  %h %s (%an, %ar)' FETCH_HEAD
  exit 1
fi

tip=$(git -C "$gh" ls-remote origin refs/heads/main | cut -f1)
git -C "$prog" fetch -q origin
landing=$(git -C "$prog" show origin/main:LANDING.md)
if grep -n "green on ${tip:0:7}" <<<"$landing"; then
  echo "a quick entry is green on main's tip ${tip:0:7}: it lands first; wait ≤ 10 min for that row"
  exit 1
fi

# Lock entries above ours must have landed (rows: | # | change | gate | state |).
above=$(awk -F'|' -v e="$entry" '
  /^\| *[0-9]+[a-z]? *\|/ {
    n=$2; gsub(/ /, "", n)
    if (n == e) exit
    gate=$4; state=$5; gsub(/ /, "", gate)
    if (gate == "lock" && state !~ /landed/) print "  #" n ":" $3
  }' <<<"$landing")
if [ -n "$above" ]; then
  echo "lock entries above #$entry haven't landed:"; echo "$above"
  exit 1
fi

start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
msg="lock: $who, LANDING #$entry${what:+ ($what)}, tip ${tip:0:7}, from $start"
lock=$(git -C "$gh" commit-tree "$tip^{tree}" -p "$tip" -m "$msg")
# No force: if someone took it meanwhile, this push is refused.
git -C "$gh" push -q origin "$lock:refs/locks/landing"
echo "$msg"
