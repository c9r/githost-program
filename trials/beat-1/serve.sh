#!/bin/sh
# Serves githost on 8843 with a little made-up data. sh serve.sh <githost clone> <empty folder>
# The build takes its turn on the shared machine; serving doesn't hold it. Run it in the background.
set -eu
H=$(cd "$1" && pwd); mkdir -p "$2"; W=$(cd "$2" && pwd); cd "$H"; : > "$W/log"
node "$CARGO_HOME/../turn.ts" -- sh -c "touch '$W/got'; while [ ! -e '$W/done' ]; do sleep 2; done" &
while [ ! -e "$W/got" ]; do sleep 2; done
( while ! grep -qi "seeded\|failed\|exited" "$W/log"; do sleep 2; done; touch "$W/done" ) &
PORT=8843 GITHOST_STATE_DIR="$W/state" node scripts/demo-system.ts "$W/data" > "$W/log" 2>&1 || true
touch "$W/done"
