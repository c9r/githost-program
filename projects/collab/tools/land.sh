#!/bin/sh
# Push the githost clone's HEAD to main for LANDING.md entry <entry>, only if may-push.sh allows
# it (lock free, lead's exclusive order) and HEAD is a fast-forward of main. (collab-model, 2026-12-10)
#   land.sh <githost clone> <program clone> <entry>
# Holding the lock yourself (a lock entry)? Set HOLDING_LOCK=1: may-push's lock check is skipped,
# the exclusive check still runs. Marking the row and the messages stay yours to do after.
set -eu
G=$1 P=$2 ENTRY=$3
if [ -n "${HOLDING_LOCK:-}" ]; then
  NO_LOCK_CHECK=1 "$(dirname "$0")/may-push.sh" "$P" "$ENTRY" "$G" || exit 1
else
  "$(dirname "$0")/may-push.sh" "$P" "$ENTRY" "$G" || exit 1
fi
git -C "$G" fetch -q origin main
git -C "$G" merge-base --is-ancestor origin/main HEAD || { echo "HEAD isn't on origin/main: rebase and rerun"; exit 1; }
git -C "$G" push origin HEAD:main
echo "landed #$ENTRY: $(git -C "$G" rev-parse HEAD)"
