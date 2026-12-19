#!/usr/bin/env bash
# The code live on an instance seeds it; this commit's code serves a copy of its data; both are read and used.
# walk/run.sh <old commit, all 40 digits: a server gives a commit only by its full name>
set -euo pipefail
OLD=$1; NEW=$(git rev-parse HEAD); T=$(mktemp -d); cp walk/walk.ts walk/queue.ts "$T"; export PORT=8931 GITHOST_BIN_CACHE=off GITHOST_RUNNER_ALLOW_UNISOLATED=1 GITHOST_RUNNER_NETWORK=1
P=""; trap '[ -n "$P" ] && kill -TERM $P 2>/dev/null || true' EXIT
serve() { GITHOST_STATE_DIR=$1 node scripts/demo-system.ts "$T/work" > "$2" 2>&1 & P=$!
  until grep -q "^demo: .* is seeded" "$2" && grep -q "runner listening" "$2"; do kill -0 $P 2>/dev/null || { echo "serve stopped"; tail -60 "$2"; exit 1; }; sleep 1; done; }
halt() { kill -TERM $P; wait $P 2>/dev/null || true; P=""; sleep 2; }
ERR='SqliteError|SQLITE_|no such (table|column)|migration.*fail|alarm.*(threw|fail)|Uncaught|Unhandled|TypeError|internal error'
errors() { echo "WALK error lines, $1: $(grep -ciE "$ERR" "$2" || true)"; grep -iE "$ERR" "$2" | sed -E 's/[0-9a-f]{16,}|[0-9]+/#/g' | cut -c1-260 | sort | uniq -c | sort -rn | head -12 | sed 's/^/WALK /' || true; }
git fetch -q --depth 1 origin "$OLD"; git checkout -q -f --detach "$OLD"; pnpm install --frozen-lockfile > /dev/null
echo "WALK old code $(git rev-parse --short=10 HEAD)"; serve "$T/before" "$T/old.log"
node "$T/walk.ts" seed "http://127.0.0.1:$PORT" "$T/work" "$T" 2>&1 | sed 's/^/WALK /' || echo "WALK the seed had failures"
halt; errors "old code" "$T/old.log"; [ -f "$T/work/pages.json" ] || exit 1
cp -R "$T/before" "$T/after"
git checkout -q -f --detach "$NEW"; pnpm install --frozen-lockfile > /dev/null
Q=0; queue() { node "$T/queue.ts" "$1" "$T/after" "$T/queue.json" "$T/new.log" 2>&1 | sed 's/^/WALK /' || Q=1; }
[ -f packages/lib/migrations/actor/0003-coalesced.sql ] && queue plant
echo "WALK new code $(git rev-parse --short=10 HEAD) on the copy"; serve "$T/after" "$T/new.log"
U=0; node "$T/walk.ts" check "http://127.0.0.1:$PORT" "$T/work" "$T" 2>&1 | sed 's/^/WALK /' || U=$?
[ -f "$T/queue.json" ] && queue settle
touch "$T/queue.halt"; halt; [ -f "$T/queue.json" ] && queue report
errors "new code" "$T/new.log"; echo "WALK exit $U, queue $Q"; exit $((U | Q))
