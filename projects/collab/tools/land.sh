#!/bin/sh
# Push the githost clone's HEAD to main for LANDING.md entry <entry>, if HEAD is a fast-forward of
# main. (collab-model, 2026-12-10; the lock check is gone with the lock, lead 2026-12-13)
#   land.sh <githost clone> <program clone> <entry>
set -eu
G=$1 ENTRY=$3
git -C "$G" fetch -q origin main
git -C "$G" merge-base --is-ancestor origin/main HEAD || { echo "HEAD isn't on origin/main: rebase, judge what you rebased over, and rerun"; exit 1; }
git -C "$G" push origin HEAD:main
echo "landed #$ENTRY: $(git -C "$G" rev-parse HEAD)"
