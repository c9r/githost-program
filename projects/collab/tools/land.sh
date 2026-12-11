#!/bin/sh
# Push the githost clone's HEAD to main for LANDING.md entry <entry>, only if may-push.sh allows
# it (lock free, lead's exclusive order) and HEAD is a fast-forward of main. (collab-model, 2026-12-10)
#   land.sh <githost clone> <program clone> <entry> [<holder>]
# Pushing a lock entry under your own lock? Give <holder>: may-push.sh passes the lock only if
# its commit names this entry and starts "<holder> |". Marking the row and the messages stay yours.
set -eu
G=$1 P=$2 ENTRY=$3 HOLDER=${4:-}
"$(dirname "$0")/may-push.sh" "$P" "$ENTRY" "$G" "$HOLDER" || exit 1
git -C "$G" fetch -q origin main
git -C "$G" merge-base --is-ancestor origin/main HEAD || { echo "HEAD isn't on origin/main: rebase and rerun"; exit 1; }
git -C "$G" push origin HEAD:main
echo "landed #$ENTRY: $(git -C "$G" rev-parse HEAD)"
