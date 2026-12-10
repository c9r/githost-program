#!/bin/zsh
# land.sh <entry> "<suites>" — collab-web's landing script: rebase onto main, run the suites,
# mark "green on" in LANDING.md, then push through land.sh (may-push.sh + fast-forward check).
ENTRY=$1; SUITES=$2
G=/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/collab-web/githost
P=/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/collab-web/program
trap 'exit 143' TERM INT HUP
unset CARGO_TARGET_DIR PORT ACCEPTANCE_TOKEN
cd $G && git fetch -q origin && git rebase -q origin/main || { echo "REBASE FAILED"; exit 1; }
TIP=$(git rev-parse --short HEAD); BASE=$(git rev-parse --short origin/main); echo "$TIP on $BASE"
D=$(mktemp -d "$TMPDIR/collab-web-XXXX"); echo "dir $D"
( export TMPDIR=$D; set -e; npx pnpm install --frozen-lockfile >$D/install.log 2>&1
  for s in ${=SUITES}; do case $s in
    api) npx pnpm test:api >$D/api.log 2>&1;; web) npx pnpm test:web >$D/web.log 2>&1;;
    battery) BATTERY_SKIP_LARGE=1 node tests/battery/run.mjs --serve >$D/battery.log 2>&1;;
    cargo) cargo test --locked -q >$D/cargo.log 2>&1;; unit) npx pnpm -r test >$D/unit.log 2>&1;; esac; echo "$s ok"; done )
R=$?; for f in $D/*.log; do grep -E "^FAIL" $f | head -3; done; tail -1 $D/battery.log 2>/dev/null; rm -rf "$D"
[ $R = 0 ] || { echo "GATE RED"; exit 1; }
git fetch -q origin; M=$(git rev-parse --short origin/main); [ "$M" = "$BASE" ] || { echo "MAIN MOVED to $M: NOT PUSHING"; exit 1; }
$P/projects/collab/tools/may-push.sh $P $ENTRY $G || { echo "may-push refused: NOT PUSHING"; exit 1; }
cd $P && git checkout -q main && git pull -q --ff-only origin main && L=$(grep -n "^| $ENTRY " LANDING.md | cut -d: -f1) && sed -i '' "${L}s/| quick | .*|\$/| quick | green on $BASE ($TIP: ${SUITES// /, }) |/" LANDING.md && git commit -qam "LANDING: #$ENTRY green on $BASE" && git push -q origin main; git checkout -q project/collab
$P/projects/collab/tools/land.sh $G $P $ENTRY
