#!/bin/sh
# Push a gated commit to githost main, by LANDING.md's rules (ci-runner, 2026-12-10).
#   push-main.sh <githost clone> <program clone> <entry> <holder> <sha> <main it was gated on>
# 1. main must still be <main it was gated on> (else rebase and gate again);
# 2. collab's may-push.sh (program main) must exit 0. If the lock is held by *this* holder for
#    *this* entry (a lock entry pushing its own full gate), the lock check is skipped and
#    everything else still applies;
# 3. then: git push origin <sha>:main. Release a lock you hold afterwards yourself.
set -eu
G=$1 P=$2 ENTRY=$3 HOLDER=$4 SHA=$5 GATED_ON=$6

git -C "$G" fetch -q origin
main=$(git -C "$G" rev-parse origin/main)
if [ "$main" != "$(git -C "$G" rev-parse "$GATED_ON")" ]; then
  echo "main moved to $(git -C "$G" rev-parse --short origin/main) since the gate on $GATED_ON: rebase and gate again"; exit 1
fi

git -C "$P" fetch -q origin main
tmp=$(mktemp "${TMPDIR:-/tmp}/may-push-XXXX")
trap 'rm -f "$tmp"' EXIT
trap 'exit 143' TERM INT HUP
git -C "$P" show origin/main:projects/collab/tools/may-push.sh > "$tmp"

mine=
if [ -n "$(git -C "$G" ls-remote origin refs/locks/landing)" ]; then
  git -C "$G" fetch -q origin refs/locks/landing
  msg=$(git -C "$G" log -1 --format=%s FETCH_HEAD)
  case "$msg" in *"$HOLDER"*) case "$msg" in *"#$ENTRY"*|*"entry $ENTRY"*|*"LANDING $ENTRY"*) mine=1 ;; esac ;; esac
  if [ -n "$mine" ]; then echo "the lock is mine ($msg)"; fi
fi

if [ -n "$mine" ]; then NO_LOCK_CHECK=1 sh "$tmp" "$P" "$ENTRY" "$G"; else sh "$tmp" "$P" "$ENTRY" "$G"; fi
git -C "$G" push origin "$SHA:main"
