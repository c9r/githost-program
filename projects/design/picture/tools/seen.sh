#!/bin/sh
cd "$1" && pnpm install --frozen-lockfile > $TMPDIR/ap-install.log 2>&1
W=$TMPDIR/demo-work11; rm -rf $TMPDIR/demo-work11 $TMPDIR/demo-state-11
PORT=8807 GITHOST_STATE_DIR=$TMPDIR/demo-state-11 node scripts/demo-system.ts $W > $TMPDIR/demo11.log 2>&1 &
D=$!
i=0; until grep -q -i "is seeded" $TMPDIR/demo11.log || ! kill -0 $D 2>/dev/null || [ $i -gt 240 ]; do sleep 5; i=$((i+1)); done
tail -3 $TMPDIR/demo11.log
node $TMPDIR/front/seen.ts http://127.0.0.1:8807
kill -TERM $D; wait $D; echo "demo ended"
