#!/bin/sh
# Take refs/locks/landing on githost (collab-model, 2026-12-10; simplified by lead, 2026-12-12).
#   take-lock.sh <githost clone> <program clone> <holder> <gate description> <LANDING entry>
#   e.g. take-lock.sh ../githost . collab-model "full gate" proposal/x/y
# Refuses (exit 2) if someone holds the lock; otherwise pushes the lock commit
# "holder | tip | gate (LANDING #entry) | start" and prints its SHA. Which change goes first is the
# landers' judgment, said in their LANDING rows, not this script's: it used to enforce the table's
# order and wait on other rows' "green on" notes, and stale rows blocked everyone.
# --check (first argument): says whether the lock is free, without taking it.
# Tests: LOCK_MSG="" stands for a free lock, any other value for a held one.
# Release afterwards with: git -C <githost clone> push origin :refs/locks/landing
set -eu
CHECK=
if [ "${1:-}" = --check ]; then CHECK=1; shift; fi
G=$1 HOLDER=$3 GATE=$4 ENTRY=$5

held() {
  if [ -n "${LOCK_MSG+set}" ]; then [ -n "$LOCK_MSG" ]; return; fi
  git -C "$G" ls-remote origin refs/locks/landing | grep -q .
}

if held; then echo "lock held: ${LOCK_MSG:-$(git -C "$G" ls-remote origin refs/locks/landing)}"; exit 2; fi
if [ -n "$CHECK" ]; then echo "lock is free: would take it for #$ENTRY"; exit 0; fi

tip=$(git -C "$G" rev-parse HEAD)
lc=$(git -C "$G" commit-tree "$(git -C "$G" rev-parse 'HEAD^{tree}')" -p "$tip" -m "$HOLDER | $tip | $GATE (LANDING #$ENTRY) | $(date -u +%Y-%m-%dT%H:%MZ)")
git -C "$G" push origin "${lc}:refs/locks/landing"
echo "lock $lc on tip $tip"
