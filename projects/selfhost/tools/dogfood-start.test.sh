#!/bin/sh
# The owner's terminal program, end to end: `dogfood.sh start ROOT TAG SHA --owner LOGIN` builds,
# serves, makes the record and mirrors; Ctrl-C (SIGINT to the terminal's process group) stops it
# all, leaving no process in the group and every port it opened closed; `ROOT/tools/dogfood.sh
# start` starts it again without a rebuild, and Ctrl-C stops that too. ROOT under $TMPDIR is inside
# <platform>, so the test sets DOGFOOD_ALLOW_AGENT_ROOT=1; the refusal is checked first.
# Usage: sh dogfood-start.test.sh TAG SHA [GITHOST_ORIGIN]. selfhost (selfhost-lead), 2026-12-12.
set -u
TAG=${1:?TAG}; SHA=${2:?SHA}
TOOLS=$(cd "$(dirname "$0")" && pwd)
T=${TMPDIR:?}/dogfood-start; R=$T/root; PORT=${DOGFOOD_PORT:-7852}
export DOGFOOD_PORT=$PORT DOGFOOD_ORIGIN=${3:-http://127.0.0.1:7711/git/githost.git}
ok() { echo "ok   $*"; }; bad() { echo "FAIL $*"; FAILS=$((${FAILS:-0}+1)); }
# Keep the build between runs (KEEP_BUILD=0 for a from-scratch run); everything else starts fresh.
if [ "${KEEP_BUILD:-1}" = 1 ] && [ -d "$R/target" ]; then mkdir -p "$T.keep"; mv "$R/target" "$R/cache" "$T.keep/" 2>/dev/null; fi
rm -rf "$T"; mkdir -p "$T"

sh "$TOOLS/dogfood.sh" start "$R" "$TAG" "$SHA" --owner ownr >"$T/refuse.log" 2>&1 && bad "a ROOT in <platform> was accepted" || { grep -q "refusing ROOT" "$T/refuse.log" && ok "refuses a ROOT inside <platform>" || { bad "refusal"; cat "$T/refuse.log"; }; }
export DOGFOOD_ALLOW_AGENT_ROOT=1
[ -d "$T.keep" ] && { mkdir -p "$R"; mv "$T.keep"/* "$R/"; rmdir "$T.keep"; }
sh "$TOOLS/dogfood.sh" start "$R" "$TAG" "${SHA%????????}" --owner ownr >"$T/short.log" 2>&1 && bad "a short SHA was accepted" || { grep -q "full 40-hex" "$T/short.log" && ok "refuses a short SHA" || { bad "short SHA"; cat "$T/short.log"; }; }

# Run in its own process group, as a terminal would; Ctrl-C is SIGINT to that group.
run() { # LOG ARGS...: start and wait for ready (or for it to end)
  log=$1; shift
  # SIGINT back to default first: started with & from a script, it arrives ignored, and a shell
  # can't trap a signal ignored on entry. A terminal leaves it at default.
  perl -e '$SIG{INT}="DEFAULT"; setpgrp(0,0); exec @ARGV' sh "$@" >"$log" 2>&1 &
  PG=$!
  t0=$(date +%s)
  until grep -q "dogfood: ready" "$log"; do kill -0 "$PG" 2>/dev/null || return 1; sleep 3; done
  echo "     (ready in $(( $(date +%s) - t0 )) s)"
}
# The ports it opened, from its log; 7711 is the platform's own server (the mirror's source), not ours.
ports() { grep -oE '127\.0\.0\.1:[0-9]{4,5}' "$1" | sort -u | cut -d: -f2 | grep -vx 7711; }
ctrl_c() { # LOG: SIGINT the group; nothing may remain
  kill -INT -"$PG"; t0=$(date +%s)
  while kill -0 "$PG" 2>/dev/null; do [ $(( $(date +%s) - t0 )) -lt 60 ] || { bad "still running 60 s after Ctrl-C"; return; }; sleep 1; done
  sleep 2
  grep -q "stopped; nothing left running" "$1" && ok "Ctrl-C: it says it stopped ($(( $(date +%s) - t0 )) s)" || bad "no stop line"
  kill -0 -"$PG" 2>/dev/null && bad "processes left in the group" || ok "Ctrl-C: no process left in the group"
  open=; for p in $(ports "$1"); do curl -s -m 2 -o /dev/null "http://127.0.0.1:$p/" && open="$open $p"; done
  [ -z "$open" ] && ok "Ctrl-C: every port it opened is closed ($(ports "$1" | tr '\n' ' '))" || bad "ports still open:$open"
}

run "$T/first.log" "$TOOLS/dogfood.sh" start "$R" "$TAG" "$SHA" --owner ownr && ok "first start: built, served, record made, ready" || { bad "first start"; tail -30 "$T/first.log"; exit 1; }
grep -q "sign in as ownr" "$T/first.log" && ok "ready line names the URL and the token" || bad "ready line"
v=$(curl -s -H "authorization: Bearer $(cat "$R/secrets/acceptance-token")" "http://127.0.0.1:$PORT/api/v3/repos/githost/program" | node -e 'const j=JSON.parse(require("fs").readFileSync(0));console.log(j.private)')
[ "$v" = true ] && ok "githost/program is private" || bad "private: $v"
until [ -f "$R/logs/mirror.last" ]; do sleep 2; done; ok "the mirror ran its first pass"
[ -s "$R/tools/dogfood.sh" ] && [ "$(cat "$R/release")" = "$SHA" ] && ok "ROOT has its own tools and the release" || bad "ROOT tools/release"
ctrl_c "$T/first.log"

run "$T/again.log" "$R/tools/dogfood.sh" start && ok "start again from ROOT's copy" || { bad "start again"; tail -30 "$T/again.log"; }
grep -q "building githost" "$T/again.log" && bad "rebuilt on a plain start" || ok "no rebuild on a plain start"
ctrl_c "$T/again.log"

# Something moved the checkout: a start refuses to run it.
git -C "$R/githost" -c advice.detachedHead=false checkout -q HEAD~1 && sh "$R/tools/dogfood.sh" start >"$T/moved.log" 2>&1 && bad "ran a moved checkout" || { grep -q "refusing to build or run it" "$T/moved.log" && ok "refuses a checkout that isn't the release" || { bad "moved"; cat "$T/moved.log"; }; }
echo "failures: ${FAILS:-0}"
