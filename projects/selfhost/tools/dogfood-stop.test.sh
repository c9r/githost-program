#!/bin/sh
# `dogfood.sh service stop` leaves nothing answering on PORT, however the serve was started: here a
# stand-in serve (node running ROOT/release/scripts/serve.ts, in a process group of its own) whose
# start script is gone (parent: launchd, as after a killed `service start`), with an engine stand-in
# on ROOT's state, and no logs/serve.pgid naming either. The stop must find both, free the port, and
# only then say stopped. Run it in a terminal of your own: an agent's sandbox can't see or signal
# other processes (the stop refuses there, and this test says so and stops). Needs node, nc, curl, lsof.
# Usage: sh dogfood-stop.test.sh. selfhost (selfhost-lead), 2026-12-15.
set -u
HERE=$(cd "$(dirname "$0")" && pwd -P)
T=$(mktemp -d "${TMPDIR:-/tmp}/dogfood-stop.XXXXXX"); T=$(cd "$T" && pwd -P)
PORT=${DOGFOOD_TEST_PORT:-7890}
fail() { echo "FAIL $*"; exit 1; }
pass() { echo "PASS $*"; }
cleanup() {
  [ -s "$T/pids" ] && for p in $(cat "$T/pids"); do kill -KILL -"$p" 2>/dev/null; kill -KILL "$p" 2>/dev/null; done
  pkill -KILL -f "githost-engine --listen x --data $T/" 2>/dev/null
  rm -rf "$T"
}
trap cleanup EXIT

R="$T/root"; mkdir -p "$R/tools" "$R/release/scripts" "$R/state/engine" "$R/logs" "$T/bin"
cp "$HERE/dogfood.sh" "$R/tools/"
printf 'PORT=%s\n' "$PORT" > "$R/dogfood.env"
cat > "$R/release/scripts/serve.ts" <<'EOF'
import { createServer } from "node:http";
import { spawn } from "node:child_process";
// A githost serve as far as stopping it goes: the port, and an engine in a group of its own.
const engine = spawn(process.argv[2]!, ["--listen", "x", "--data", process.argv[3]!], { detached: true, stdio: "ignore" });
engine.unref();
createServer((_, res) => res.end("ok")).listen(Number(process.env.PORT), "127.0.0.1");
EOF
# A script, not an exec of sleep: its command line has to keep the engine's name and --data.
printf '#!/usr/bin/env node\nsetTimeout(() => {}, 600000);\n' > "$T/bin/githost-engine"; chmod +x "$T/bin/githost-engine"

pgrep -u "$(id -u)" -f . >/dev/null 2>&1; [ $? -le 1 ] || { echo "SKIP this shell can't list processes (an agent's sandbox?): run it in a terminal of your own"; exit 2; }
nc -z -G 2 127.0.0.1 "$PORT" 2>/dev/null && fail "127.0.0.1:$PORT is already in use: set DOGFOOD_TEST_PORT"

# Started the way a killed `service start` leaves it: its own group, its parent gone.
( cd "$R/release" || exit 1; set -m; PORT=$PORT node scripts/serve.ts "$T/bin/githost-engine" "$R/state/engine" >/dev/null 2>&1 & echo $! > "$T/pids" )
i=0; until nc -z -G 1 127.0.0.1 "$PORT" 2>/dev/null; do i=$((i + 1)); [ $i -lt 20 ] || fail "the stand-in serve didn't listen"; sleep 0.5; done
[ -e "$R/logs/serve.pgid" ] && fail "a pgid file exists before the stop"
pgrep -f "githost-engine --listen x --data $R/state/" >/dev/null || fail "the engine stand-in isn't running"
pass "a serve of ROOT answers on :$PORT with no pgid file, and an engine on its state"

DOGFOOD_NO_LAUNCHCTL=1 sh "$R/tools/dogfood.sh" service stop > "$T/stop.log" 2>&1; rc=$?
sed 's/^/  | /' "$T/stop.log"
[ $rc -eq 0 ] || fail "service stop exited $rc"
grep -q "found a serve of $R that logs/serve.pgid doesn't name" "$T/stop.log" || fail "the stop didn't find the serve"
grep -q "stopping an engine or runner left from an earlier serve" "$T/stop.log" || fail "the stop didn't find the engine"
grep -q "stopped; 127.0.0.1:$PORT is free" "$T/stop.log" || fail "the stop didn't say the port is free"
nc -z -G 2 127.0.0.1 "$PORT" 2>/dev/null && fail "127.0.0.1:$PORT still answers after the stop"
pgrep -f "githost-engine --listen x --data $R/state/" >/dev/null && fail "the engine stand-in outlived the stop"
pass "service stop found both, freed :$PORT, and said stopped only then"
