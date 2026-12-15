#!/bin/sh
# `service stop` stops githost's serve even when the start script that ran it is gone: launchd kills
# a start blocked on a wedged githost before its trap can stop the serve, which leads a process group
# of its own and so lived on with ppid 1, holding the port (2026-12-15). Stop takes the recorded
# group, TERM then KILL, and reports success only with the port free. A stand-in serve that ignores
# SIGTERM, with a child in its group, holds the port; no githost build or launchd is needed.
# sh dogfood-stop.test.sh (from this folder).
set -u
HERE=$(cd "$(dirname "$0")" && pwd -P)
T=${TMPDIR:?}/dogfood-stop; rm -rf "$T"; mkdir -p "$T"
R=$T/root; mkdir -p "$R/tools" "$R/logs" "$R/release"; R=$(cd "$R" && pwd -P)
cp "$HERE/dogfood.sh" "$R/tools/"
PORT=${DOGFOOD_TEST_PORT:-7897}
printf 'PORT=%s\nMIRROR=out\n' "$PORT" > "$R/dogfood.env"
export DOGFOOD_NO_LAUNCHCTL=1 DOGFOOD_STOP_GRACE=2
FAILS=0
ok() { echo "ok   $1"; }
bad() { echo "FAIL $1"; FAILS=$((FAILS + 1)); }
held() { nc -z -G 2 127.0.0.1 "$1" >/dev/null 2>&1; }
alive() { kill -0 -"$1" 2>/dev/null; }

# The stand-in: listens on PORT, ignores SIGTERM if asked, and starts a child that stays in its group.
cat > "$R/release/hold.ts" <<'TS'
import { createServer } from "node:net";
import { spawn } from "node:child_process";
const [port, deaf] = process.argv.slice(2);
if (deaf === "deaf") process.on("SIGTERM", () => {});
spawn("sleep", ["600"], { stdio: "ignore" });
createServer(() => {}).listen(Number(port), "127.0.0.1", () => console.log("listening"));
TS
HOLDERS=
serve() { # DEAF -> starts a stand-in serve in a group of its own, recorded as start records it
  set -m
  (cd "$R/release" && exec node hold.ts "$PORT" "$1") > "$T/hold.log" 2>&1 &
  G=$!
  set +m
  HOLDERS="$HOLDERS $G"
  echo "$G" > "$R/logs/serve.pgid"
  i=0; until held "$PORT" || [ $i -ge 50 ]; do sleep 0.1; i=$((i + 1)); done
}
trap 'for g in $HOLDERS; do kill -KILL -"$g" 2>/dev/null; done; [ "${KEEP:-0}" = 1 ] || rm -rf "$T"' EXIT

# 1. A serve that ignores SIGTERM, its start script long gone: stop kills the group and frees the port.
serve deaf
held "$PORT" && alive "$G" && ok "a deaf serve holds 127.0.0.1:$PORT (group $G)" || bad "stand-in didn't start"
t0=$(date +%s)
sh "$R/tools/dogfood.sh" service stop > "$T/stop.log" 2>&1; rc=$?
[ $rc = 0 ] && ok "service stop succeeds" || { bad "service stop failed ($rc)"; cat "$T/stop.log"; }
alive "$G" && bad "group $G still alive" || ok "the whole group is gone, child included"
held "$PORT" && bad "port still held" || ok "127.0.0.1:$PORT is free"
grep -q "didn't stop in 2 s" "$T/stop.log" && ok "it said TERM wasn't enough" || bad "no KILL notice"
grep -q "127.0.0.1:$PORT is free" "$T/stop.log" && ok "it says the port is free" || bad "no free-port line"
[ -f "$R/logs/serve.pgid" ] && bad "serve.pgid left behind" || ok "the record of the group is cleared"
echo "     ($(( $(date +%s) - t0 )) s)"

# 2. A serve that stops on TERM: stopped within the grace, no KILL.
serve polite
sh "$R/tools/dogfood.sh" service stop > "$T/stop2.log" 2>&1 && ! alive "$G" && ! held "$PORT" && ! grep -q "didn't stop" "$T/stop2.log" \
  && ok "a serve that stops on TERM is stopped without KILL" || { bad "polite stop"; cat "$T/stop2.log"; }

# 3. Nothing recorded, but something else holds the port: stop fails, names it, and leaves it alone.
serve polite; rm -f "$R/logs/serve.pgid"
sh "$R/tools/dogfood.sh" service stop > "$T/stop3.log" 2>&1; rc=$?
[ $rc != 0 ] && ok "stop refuses to report success with the port held" || bad "stop said success with the port held"
grep -q "still in use (node pid" "$T/stop3.log" && ok "it names who holds the port" || { bad "no holder named"; cat "$T/stop3.log"; }
alive "$G" && ok "a holder it didn't start is left alone" || bad "it killed something it didn't start"
kill -TERM -"$G" 2>/dev/null; i=0; while held "$PORT" && [ $i -lt 50 ]; do sleep 0.1; i=$((i + 1)); done

# 4. A stale record whose id now belongs to a group with nothing of ROOT's in it: left alone.
set -m; sleep 600 & S=$!; set +m; HOLDERS="$HOLDERS $S"
echo "$S" > "$R/logs/serve.pgid"
sh "$R/tools/dogfood.sh" service stop > "$T/stop4.log" 2>&1 && alive "$S" && [ ! -f "$R/logs/serve.pgid" ] \
  && ok "a reused group id is left alone, and the stale record dropped" || { bad "stale record"; cat "$T/stop4.log"; }
kill -KILL -"$S" 2>/dev/null

# 5. The start script backgrounds its minute's work and records the serve's group.
grep -q 'echo "$SERVE" > "$R/logs/serve.pgid"' "$R/tools/dogfood.sh" && grep -q ') & WORK=$!; wait "$WORK"' "$R/tools/dogfood.sh" \
  && ok "start records the group and waits on its minute's work in the background" || bad "start's wiring"

echo "failures: $FAILS"
[ "$FAILS" = 0 ]
