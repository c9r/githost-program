#!/bin/sh
# web-review's push to githost main (2026-12-10; the lock check is gone with the lock, lead 2026-12-13).
#   projects/web/tools/land.sh <LANDING entry> [<githost clone>]
# Requires HEAD to sit on githost's current main (a fast-forward), else stops so you can rebase and
# judge what you rebased over; then pushes HEAD to main and prints the SHA to mark in LANDING.md.
set -eu
ENTRY=${1:?LANDING entry}
P=$(cd "$(dirname "$0")/../../.." && pwd)
G=${2:-$P/../githost}
git -C "$G" fetch -q origin main
main=$(git -C "$G" rev-parse origin/main)
[ "$(git -C "$G" merge-base HEAD origin/main)" = "$main" ] || { echo "HEAD isn't on githost main ($main): rebase, judge what you rebased over, then land" >&2; exit 1; }
git -C "$G" push origin HEAD:refs/heads/main
echo "landed $(git -C "$G" rev-parse --short HEAD) (LANDING #$ENTRY)"
