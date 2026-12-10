#!/bin/sh
# May LANDING.md entry <entry> push to githost main now? (collab-model, 2026-12-10)
#   may-push.sh <program clone> <entry> [<githost clone>] [<holder>]   (githost defaults to <program>/../githost)
# Exit 0: it may. Exit 1: not now (says why). Checks:
# - the landing lock (refs/locks/landing) is free, or held for this entry (below);
# - lead's exclusive order, a line `exclusive: 9c, 20, 13, 24, 10` in LANDING.md on program main
#   (also as a list item or bold): if <entry> is in it, every entry before it there is marked
#   landed; if it isn't, every entry in the line is (nobody else pushes meanwhile). A missing or
#   empty line means no holds. An entry's state is that of the first row with its number
#   (numbers repeat in the table).
# take-lock.sh runs this first, so the logic lives here only.
# A held lock passes only if it's for this entry: its commit message contains
# "(LANDING #<entry>)", as take-lock.sh writes it ("<holder> | <tip> | <gate> (LANDING #<entry>) |
# <start>"), and, when <holder> is given, starts with "<holder> |". So a lock entry pushes under
# its own lock, and nobody passes someone else's.
# Tests only: LANDING_FILE=<path> reads that file instead of program main's; LOCK_MSG=<message>
# stands for a held lock's commit message ("" for a free lock); NO_LOCK_CHECK=1 skips the lock.
set -eu
P=$1 ENTRY=$2 G=${3:-$1/../githost} HOLDER=${4:-}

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
  if [ -n "${LOCK_MSG+set}" ]; then
    msg=$LOCK_MSG
  elif [ -n "$(git -C "$G" ls-remote origin refs/locks/landing)" ]; then
    git -C "$G" fetch -q origin refs/locks/landing
    msg=$(git -C "$G" log -1 --format=%s FETCH_HEAD)
  else
    msg=
  fi
  if [ -n "$msg" ]; then
    case "$msg" in
      *"(LANDING #$ENTRY)"*) ;;
      *) echo "lock held, not for #$ENTRY: $msg"; exit 1 ;;
    esac
    if [ -n "$HOLDER" ]; then
      case "$msg" in
        "$HOLDER |"*) ;;
        *) echo "lock for #$ENTRY isn't $HOLDER's: $msg"; exit 1 ;;
      esac
    fi
    echo "lock held for #$ENTRY${HOLDER:+ by $HOLDER}: passes"
  fi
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
