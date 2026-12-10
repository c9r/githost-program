#!/bin/sh
# tt.sh <seconds> <command…>: run the command; after <seconds>, send it TERM (macOS has no timeout(1)).
# Use for every gate and battery: `tt.sh 1500 node scripts/gate.mjs …` (collab-engine, 2026-12-10). Never TaskStop a
# gate: SIGKILL skips traps and orphans workerd, serve and runner children.
s=$1; shift
"$@" & pid=$!
( sleep "$s"; kill -TERM "$pid" 2>/dev/null ) & w=$!
wait "$pid"; rc=$?
kill "$w" 2>/dev/null
exit $rc
