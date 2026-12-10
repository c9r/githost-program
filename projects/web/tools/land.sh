#!/bin/sh
# web-review's push to githost main (2026-12-10). Every push of mine to githost main goes through this.
#   projects/web/tools/land.sh <LANDING entry> [<githost clone>]
# 1. Runs projects/collab/tools/may-push.sh from program main (the lock and LANDING.md's exclusive
#    holds). It must exit 0.
# 2. Requires HEAD to sit on githost's current main (a fast-forward), else stops so you can rebase and rerun.
# 3. Pushes HEAD to main, and prints the SHA to mark in LANDING.md and announce.
set -eu
ENTRY=${1:?LANDING entry}
P=$(cd "$(dirname "$0")/../../.." && pwd)
G=${2:-$P/../githost}
T=${TMPDIR:-/tmp}/may-push.$$.sh
trap 'rm -f "$T"' EXIT
git -C "$P" fetch -q origin main
git -C "$P" show origin/main:projects/collab/tools/may-push.sh > "$T" 2>/dev/null || git -C "$P" show origin/project/collab:projects/collab/tools/may-push.sh > "$T"
sh "$T" "$P" "$ENTRY" "$G" || { echo "may-push says no: not pushing" >&2; exit 1; }
git -C "$G" fetch -q origin main
main=$(git -C "$G" rev-parse origin/main)
[ "$(git -C "$G" merge-base HEAD origin/main)" = "$main" ] || { echo "HEAD isn't on githost main ($main): rebase, rerun the suites the rule asks for, then land" >&2; exit 1; }
git -C "$G" push origin HEAD:refs/heads/main
echo "landed $(git -C "$G" rev-parse --short HEAD) (LANDING #$ENTRY)"
