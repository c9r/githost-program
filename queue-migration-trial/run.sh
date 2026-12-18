#!/bin/zsh
# old code seeds; stop; a copy of its data; new code serves the copy; use it; compare. <old sha> <new sha>
set -e
T=$TMPDIR/trial; G=$PWD; export CARGO_TARGET_DIR=$1; OLD=$2; NEW=$3; export PORT=8931
P=""; trap 'cd $G; [ -n "$P" ] && kill -TERM $P 2>/dev/null; git checkout -q platform/floor-queue' EXIT
serve() { GITHOST_STATE_DIR=$1 node scripts/demo-system.ts $T/work > $2 2>&1 & P=$!
  until grep -q "^demo: .* is seeded" $2; do kill -0 $P 2>/dev/null || { echo "serve stopped"; tail -20 $2; exit 1; }; sleep 1; done }
halt() { kill -TERM $P; wait $P 2>/dev/null || true; P=""; }
git checkout -q --detach $OLD; echo "old code $(git rev-parse --short=10 HEAD)"; serve $T/before $T/old.log; halt
cp -R $T/before $T/after
git checkout -q platform/floor-queue; [ "$(git rev-parse HEAD)" = "$(git rev-parse $NEW)" ] || { echo "branch moved"; exit 1; }
echo "== migration alone, on a copy of every object"; python3 $T/check.py offline $T/before packages/lib/migrations/actor/0003-coalesced.sql
echo "== new code $(git rev-parse --short=10 HEAD) on the copy"; serve $T/after $T/new.log
U=0; node $T/use.ts http://127.0.0.1:$PORT $T/work $T || U=$?; echo "use exit $U"
Q=$(date +%s); until [ $(( $(date +%s) - $(stat -f %m $T/new.log) )) -ge 5 ] || [ $(( $(date +%s) - Q )) -ge 60 ]; do sleep 1; done
halt; echo "== after"; python3 $T/check.py after $T/before $T/after
echo "== errors in the new serve"; grep -ciE "SqliteError|SQLITE_|no such (table|column)|migration.*fail|alarm.*(threw|fail)" $T/new.log || true
