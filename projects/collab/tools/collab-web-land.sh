#!/bin/zsh
# collab-web-land.sh <entry> "<suites: api web battery cargo unit>" — collab-web's landing script: rebase onto main, run the suites,
# mark "green on" in LANDING.md, then push through land.sh (may-push.sh + fast-forward check).
ENTRY=$1; SUITES=$2
G=/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/collab-web/githost
P=/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/collab-web/program
trap 'exit 143' TERM INT HUP
# bounded <secs> <cmd…>: run a long command that ends itself. After <secs> it gets SIGTERM, which
# gate.mjs and serve.mjs handle by stopping their process groups, so no workerd, serve or runner
# is orphaned. This script's own TERM/INT/HUP is passed on the same way. Never stop a gate with
# TaskStop: that's SIGKILL, which skips the traps and orphans the children (lead, 2026-12-10).
bounded() {
  setopt local_options no_bg_nice no_notify no_monitor
  local secs=$1; shift
  "$@" & local pid=$!
  ( sleep $secs; kill -TERM $pid 2>/dev/null ) & local dog=$!
  trap "kill -TERM $pid 2>/dev/null; kill $dog 2>/dev/null; exit 143" TERM INT HUP
  wait $pid; local rc=$?
  kill $dog 2>/dev/null; trap 'exit 143' TERM INT HUP
  return $rc
}
unset CARGO_TARGET_DIR PORT ACCEPTANCE_TOKEN
cd $G && git fetch -q origin && git rebase -q origin/main || { echo "REBASE FAILED"; exit 1; }
TIP=$(git rev-parse --short HEAD); BASE=$(git rev-parse --short origin/main); echo "$TIP on $BASE"
D=$(mktemp -d "$TMPDIR/collab-web-XXXX"); echo "dir $D"
# The suites through scripts/gate.mjs (githost >= 2476be7): one build, suites in parallel.
TMPDIR=$D bounded 600 npx pnpm install --frozen-lockfile >$D/install.log 2>&1 \
  && TMPDIR=$D bounded 1800 node scripts/gate.mjs --only ${SUITES// /,} >$D/gate.log 2>&1
R=$?; tail -15 $D/gate.log 2>/dev/null; rm -rf "$D"
[ $R = 0 ] || { echo "GATE RED"; exit 1; }
git fetch -q origin; M=$(git rev-parse --short origin/main); [ "$M" = "$BASE" ] || { echo "MAIN MOVED to $M: NOT PUSHING"; exit 1; }
$P/projects/collab/tools/may-push.sh $P $ENTRY $G || { echo "may-push refused: NOT PUSHING"; exit 1; }
cd $P && git checkout -q main && git pull -q --ff-only origin main && L=$(grep -n "^| $ENTRY " LANDING.md | cut -d: -f1) && sed -i '' -E "${L}s/\\| (quick[^|]*) \\| .*\\|\$/| \\1 | green on $BASE ($TIP: ${SUITES// /, }) |/" LANDING.md && git commit -qam "LANDING: #$ENTRY green on $BASE" && git push -q origin main; git checkout -q project/collab
$P/projects/collab/tools/land.sh $G $P $ENTRY || { echo "land.sh refused: NOT LANDED"; exit 1; }
# Landed: mark the row and take only our own number off the exclusive line.
NEW=$(git -C $G rev-parse --short HEAD)
cd $P && git checkout -q main && git pull -q --ff-only origin main \
  && sed -i '' -E "/^\\| $ENTRY \\|/s/\\| (quick[^|]*) \\| .*\\|\$/| \\1 | landed $NEW (${SUITES// /, } on $BASE) |/" LANDING.md \
  && sed -i '' -E "/^exclusive:/{s/, *$ENTRY(,|\$)/\\1/;s/: *$ENTRY, */: /;s/: *$ENTRY\$/:/;}" LANDING.md \
  && grep -n "^| $ENTRY \\|\|^exclusive:" LANDING.md && git commit -qam "LANDING: #$ENTRY landed $NEW" && git push -q origin main; git checkout -q project/collab
echo "LANDED #$ENTRY $NEW"
