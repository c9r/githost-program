#!/bin/sh
# May LANDING.md entry <entry> push to githost main now? (collab-model, 2026-12-10)
#   may-push.sh <program clone> <entry> [<githost clone>] [<holder>]   (githost defaults to <program>/../githost)
# Exit 0: it may. Exit 1: not now (says why). Checks:
# - the landing lock (refs/locks/landing) is free, or held for this entry (below).
# (The lead's `exclusive:` order it once also enforced is gone: landers judge their order.)
# take-lock.sh runs this first, so the logic lives here only.
# A held lock passes only if it's for this entry: its commit message contains
# "(LANDING #<entry>)", as take-lock.sh writes it ("<holder> | <tip> | <gate> (LANDING #<entry>) |
# <start>"), and, when <holder> is given, starts with "<holder> |". So a lock entry pushes under
# its own lock, and nobody passes someone else's.
# Tests only: LOCK_MSG=<message>
# stands for a held lock's commit message ("" for a free lock); NO_LOCK_CHECK=1 skips the lock.
set -eu
P=$1 ENTRY=$2 G=${3:-$1/../githost} HOLDER=${4:-}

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

echo "#$ENTRY may push"
