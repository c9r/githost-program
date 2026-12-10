#!/bin/sh
# May LANDING.md entry <entry> push to githost main now? (collab-model, 2026-12-10)
#   may-push.sh <program clone> <entry> [<githost clone>]   (githost defaults to <program>/../githost)
# Exit 0: it may. Exit 1: not now (says why). Checks:
# - the landing lock (refs/locks/landing) is free;
# - lead's exclusive order, a line `exclusive: 9c, 20, 13, 24, 10` in LANDING.md on program main
#   (also as a list item or bold): if <entry> is in it, every entry before it there is marked
#   landed; if it isn't, every entry in the line is (nobody else pushes meanwhile). A missing or
#   empty line means no holds. An entry's state is that of the first row with its number
#   (numbers repeat in the table).
# take-lock.sh runs this first, so the logic lives here only.
# LANDING_FILE=<path> reads that file instead of program main's; NO_LOCK_CHECK=1 skips the lock
# (both for testing).
set -eu
P=$1 ENTRY=$2 G=${3:-$1/../githost}

if [ -n "${LANDING_FILE:-}" ]; then
  landing() { cat "$LANDING_FILE"; }
else
  git -C "$P" fetch -q origin main
  landing() { git -C "$P" show origin/main:LANDING.md; }
fi
state_of() {
  landing | awk -F'|' -v e="$1" '/^\| *[0-9]+[a-z]? *\|/ { n=$2; gsub(/ /, "", n); if (n == e) { print $5; exit } }'
}

if [ -z "${NO_LOCK_CHECK:-}" ]; then
  held=$(git -C "$G" ls-remote origin refs/locks/landing)
  if [ -n "$held" ]; then echo "lock held: $held"; exit 1; fi
fi

excl=$(landing | sed -nE 's/^[-* ]*(\*\*)?[Ee]xclusive(\*\*)?:(\*\*)? *//p' | head -1 | tr ',`' '  ' | tr -s ' ')
if [ -n "$(printf %s "$excl" | tr -d ' ')" ]; then
  mine= waiting=
  for x in $excl; do
    if [ "$x" = "$ENTRY" ]; then mine=1; break; fi
    case "$(state_of "$x")" in *landed*) ;; *) waiting="$waiting #$x" ;; esac
  done
  if [ -n "$waiting" ]; then
    if [ -n "$mine" ]; then echo "exclusive order ($excl): before #$ENTRY, not landed:$waiting"
    else echo "exclusive order ($excl) is open and #$ENTRY isn't in it; not landed:$waiting"; fi
    exit 1
  fi
fi
echo "#$ENTRY may push"
