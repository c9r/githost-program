#!/bin/sh
# The owner's upgrade, end to end: dogfood at FROM_TAG with a real record and real use (the owner,
# lead enrolled, a worker lead made, its branch and pull request), stopped with Ctrl-C, then
# `dogfood.sh start ROOT TO_TAG TO_SHA` on the same ROOT. Everything must survive and still work:
# tokens, the private record, the worker's branch and pull request, staffing, the mirror. The
# state as it was is copied for the length of the upgrade and removed once the new release serves, and
# a start refuses to move the release under a running one.
# Usage: sh dogfood-upgrade.test.sh FROM_TAG FROM_SHA TO_TAG TO_SHA. selfhost (selfhost-lead), 2026-12-12.
set -u
FROM_TAG=${1:?FROM_TAG}; FROM_SHA=${2:?FROM_SHA}; TO_TAG=${3:?TO_TAG}; TO_SHA=${4:?TO_SHA}
TOOLS=$(cd "$(dirname "$0")" && pwd)
T=${TMPDIR:?}/dogfood-upgrade; R=$T/root; A=$T/agents; PORT=${DOGFOOD_PORT:-7853}
export DOGFOOD_PORT=$PORT DOGFOOD_ALLOW_AGENT_ROOT=1
export DOGFOOD_CARGO_TARGET_DIR=${DOGFOOD_CARGO_TARGET_DIR:-$TMPDIR/dogfood-build/target} DOGFOOD_CACHE=${DOGFOOD_CACHE:-$TMPDIR/dogfood-build/cache}
U=http://127.0.0.1:$PORT
ok() { echo "ok   $*"; }; bad() { echo "FAIL $*"; FAILS=$((${FAILS:-0}+1)); }
J() { node "$TOOLS/json-field.ts" "$@"; }
rm -rf "$T"; mkdir -p "$T" "$A/lead" "$A/w1/program"
# Stops whatever this test started, however it ends: dogfood.sh's group, then every serve group
# its logs name (dogfood.sh starts githost in a group of its own, so killing dogfood.sh's group
# alone would leave the serve holding ports).
serve_groups() { sed -n 's/^dogfood: serve pid \([0-9][0-9]*\)$/\1/p' "$T"/*.log 2>/dev/null | sort -u; }
reap() {
  [ -z "${PG:-}" ] || { kill -INT -"$PG" 2>/dev/null; sleep 5; kill -KILL -"$PG" 2>/dev/null; }
  for g in $(serve_groups); do kill -KILL -"$g" 2>/dev/null; done
}
trap 'reap; [ "${KEEP:-0}" = 1 ] || rm -rf "$T"' EXIT   # the instance goes when the result is in (KEEP=1 keeps it)
git clone -q --bare http://127.0.0.1:7711/git/program.git "$T/record.git" || { echo "can't copy the record from 7711"; exit 1; }
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1

run() { # LOG ARGS...: start in its own process group, as a terminal would, and wait for ready
  log=$1; shift
  perl -e '$SIG{INT}="DEFAULT"; setpgrp(0,0); exec @ARGV' sh "$@" >"$log" 2>&1 &
  PG=$!; t0=$(date +%s)
  until grep -q "dogfood: ready" "$log"; do kill -0 "$PG" 2>/dev/null || return 1; sleep 3; done
  echo "     (ready in $(( $(date +%s) - t0 )) s)"
}
ctrl_c() { # LOG
  kill -INT -"$PG"; t0=$(date +%s)
  while kill -0 "$PG" 2>/dev/null; do [ $(( $(date +%s) - t0 )) -lt 60 ] || { bad "still running 60 s after Ctrl-C"; return; }; sleep 1; done
  sleep 2
  kill -0 -"$PG" 2>/dev/null && bad "processes left after Ctrl-C" || ok "Ctrl-C: stopped, nothing left ($(( $(date +%s) - t0 )) s)"
  sg=$(sed -n 's/^dogfood: serve pid \([0-9][0-9]*\)$/\1/p' "$1" | tail -1)
  [ -n "$sg" ] && ! kill -0 -"$sg" 2>/dev/null && ok "Ctrl-C: nothing left in the serve's own group" || bad "the serve's group (${sg:-no serve pid in the log}) outlived dogfood"
}
adm() { curl -s -H "authorization: Bearer $(cat "$R/secrets/acceptance-token")" "$@"; }
as() { tok=$1; shift; curl -s -H "authorization: Bearer $tok" "$@"; }
code() { tok=$1; shift; curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer $tok" "$@"; }

# ---- FROM: start, and use it ----
run "$T/from.log" "$TOOLS/dogfood.sh" start "$R" "$FROM_TAG" "$FROM_SHA" --owner ownr --record "$T/record.git" --checkout "$T/Code/githost" \
  && ok "$FROM_TAG: started, record made" || { bad "$FROM_TAG start"; tail -30 "$T/from.log"; exit 1; }
sed -i '' 's/^MIRROR=.*/MIRROR=off/' "$R/dogfood.env"   # the worker's branch isn't on the source; the mirror would prune it
OWNER_TOK=$(cat "$R/secrets/owner-token")
DOGFOOD_AGENTS_DIR=$A node "$R/tools/dogfood-setup.ts" --owner ownr --enroll >"$T/enroll.log" 2>&1 && ok "lead enrolled" || { bad "enroll"; tail -5 "$T/enroll.log"; }
LEAD_TOK=$(cat "$A/lead/.githost/token")
DOGFOOD_URL=$U DOGFOOD_TOKEN_FILE=$A/lead/.githost/token node "$TOOLS/dogfood-mint.ts" w1 >"$T/mint.log" 2>&1 && ok "lead made w1" || { bad "mint"; cat "$T/mint.log"; }
W1_TOK=$(sed -n '/<<.TOKEN./{n;p;}' "$T/mint.log")
(cd "$A/w1/program" && printf '%s\n' "$W1_TOK" | DOGFOOD_URL=$U node "$TOOLS/dogfood-join.ts" w1 >"$T/join.log" 2>&1) || bad "join"
W1C="http.$U/.extraHeader=Authorization: Basic $(printf 'w1:%s' "$W1_TOK" | base64 | tr -d '\n')"
git -c "$W1C" clone -q "$U/githost/program.git" "$A/w1/program/rec" 2>>"$T/git.log" && cd "$A/w1/program/rec" \
  && git checkout -q -b w1/before && echo before > W1.md && git add W1.md && git -c user.name=w1 -c user.email=w1@agents.invalid commit -qm "w1: before the upgrade" \
  && git -c "$W1C" push -q origin w1/before 2>>"$T/git.log" && ok "w1 pushed a branch" || bad "w1 push"
W1_SHA=$(git rev-parse HEAD); cd "$T"
PR=$(as "$W1_TOK" -X POST -H 'content-type: application/json' "$U/api/v3/repos/githost/program/pulls" -d '{"title":"w1 before","head":"w1/before","base":"main"}' | J number)
[ "$PR" -gt 0 ] 2>/dev/null && ok "w1 opened PR #$PR" || bad "PR: $PR"
MAIN=$(adm "$U/api/v3/repos/githost/program/branches/main" | J commit.sha)

# A start that would move the release under the running instance refuses.
sh "$TOOLS/dogfood.sh" start "$R" "$TO_TAG" "$TO_SHA" >"$T/busy.log" 2>&1 && bad "moved the release under a running instance" \
  || { grep -q "something answers on" "$T/busy.log" && ok "refuses to upgrade while it runs" || { bad "busy"; cat "$T/busy.log"; }; }
[ "$(git -C "$R/release" rev-parse HEAD)" = "$FROM_SHA" ] && ok "the running release wasn't touched" || bad "release moved"
ctrl_c "$T/from.log"

# ---- TO: the upgrade ----
run "$T/to.log" "$TOOLS/dogfood.sh" start "$R" "$TO_TAG" "$TO_SHA" && ok "$TO_TAG: upgraded and ready" || { bad "$TO_TAG start"; tail -40 "$T/to.log"; exit 1; }
grep -q "serving githost $TO_TAG ($TO_SHA)" "$T/to.log" && [ "$(git -C "$R/release" rev-parse HEAD)" = "$TO_SHA" ] && ok "serves $TO_TAG at its SHA" || bad "not serving $TO_TAG"
grep -q "building githost" "$T/to.log" && ok "rebuilt for the new release" || bad "didn't rebuild"
# The upgrade copied the state for its own length, and removed the copy once the new release served.
grep -q "the state as it was is in $R/state.before-upgrade until" "$T/to.log" && ok "the upgrade kept a copy of the state while it ran" || bad "no state copy during the upgrade"
[ ! -e "$R/state.before-upgrade" ] && [ ! -e "$R/state.before-upgrade.release" ] && grep -q "the upgrade's copy of the old state is removed" "$T/to.log" \
  && ok "the copy is gone once $TO_TAG serves" || bad "the upgrade's copy outlived the upgrade"
[ "$(as "$OWNER_TOK" "$U/api/me" | J login)" = ownr ] && ok "the owner's token still works" || bad "owner token"
[ "$(adm "$U/api/v3/repos/githost/program" | J private)" = true ] && ok "githost/program still private" || bad "not private"
[ "$(adm "$U/api/v3/repos/githost/program/branches/main" | J commit.sha)" = "$MAIN" ] && ok "main unchanged" || bad "main moved"
[ "$(adm "$U/api/v3/repos/githost/program/branches/w1%2Fbefore" | J commit.sha)" = "$W1_SHA" ] && ok "w1's branch survived" || bad "w1 branch"
[ "$(adm "$U/api/v3/repos/githost/program/pulls/$PR" | J state)" = open ] && ok "w1's PR #$PR still open" || bad "PR state"
W1_ME=$(as "$W1_TOK" -w '\nHTTP %{http_code}' "$U/api/me")
case "$(printf '%s' "$W1_ME" | sed '$d' | J login)" in w1|githost/w1) true;; *) false;; esac && ok "w1's token still works" || { bad "w1 token"; printf '%s\n' "$W1_ME" | head -c 600; echo; }
cd "$A/w1/program/rec" && echo after >> W1.md && git -c user.name=w1 -c user.email=w1@agents.invalid commit -qam "w1: after" \
  && git -c "$W1C" push -q origin w1/before 2>>"$T/git.log" && ok "w1 pushes after the upgrade" || bad "w1 push after"; cd "$T"
[ "$(as "$LEAD_TOK" "$U/api/me" | J login)" = lead ] && ok "lead's token still works" || bad "lead token"
DOGFOOD_URL=$U DOGFOOD_TOKEN_FILE=$A/lead/.githost/token node "$TOOLS/dogfood-mint.ts" w2 >"$T/mint2.log" 2>&1 && ok "lead makes w2 on $TO_TAG" || { bad "mint w2"; cat "$T/mint2.log"; }
W2_TOK=$(sed -n '/<<.TOKEN./{n;p;}' "$T/mint2.log")
[ "$(code "$W2_TOK" "$U/api/v3/repos/githost/program")" = 200 ] && ok "w2 reads the record" || bad "w2 read"
DOGFOOD_URL=$U DOGFOOD_TOKEN_FILE=$A/lead/.githost/token node "$TOOLS/dogfood-mint.ts" --revoke w2 >/dev/null 2>&1 && [ "$(code "$W2_TOK" "$U/api/me")" = 401 ] && ok "lead revokes w2" || bad "revoke w2"
sed -i '' 's/^MIRROR=.*/MIRROR=in/' "$R/dogfood.env"
sh "$R/tools/dogfood.sh" mirror >"$T/mirror.log" 2>&1 && ! grep -q "refused\|failed" "$T/mirror.log" && ok "the mirror passes on $TO_TAG" || { bad "mirror"; cat "$T/mirror.log"; }
ctrl_c "$T/to.log"

# A plain start afterwards: no rebuild, still the new release.
run "$T/again.log" "$R/tools/dogfood.sh" start && ! grep -q "building githost" "$T/again.log" && grep -q "serving githost $TO_TAG" "$T/again.log" && ok "a plain start runs $TO_TAG without a rebuild" || bad "plain start"
ctrl_c "$T/again.log"
echo "failures: ${FAILS:-0}"
