#!/bin/sh
# The record's master moving to githost and back (dogfood.sh master on|off), with an agent pushing
# as itself throughout, against a stand-in for 7711 (a local bare repository, as RECORD_ORIGIN).
#   1. mirror in: the stand-in is master; a worker's push to it reaches githost.
#   2. master on refuses while its last pass in fails, changing nothing; then enroll --all and the flip.
#   2b. an agent not yet repointed pushes to the stand-in after the flip: carried to githost, not lost;
#       then it repoints itself (dogfood-repoint.sh) and pushes to githost as itself.
#   3. master: the worker pushes to githost as itself (the events name it), and the stand-in follows.
#   4. master off: the stand-in is master again, holding everything written on githost.
# Also: the LaunchAgent renders and lints (it isn't loaded: DOGFOOD_NO_LAUNCHCTL), and scheduled
# backups run while githost is the master.
# Usage: sh dogfood-cutover.test.sh TAG SHA. selfhost (selfhost-lead), 2026-12-14.
set -u
TAG=${1:?TAG}; SHA=${2:?SHA}
TOOLS=$(cd "$(dirname "$0")" && pwd)
T=${TMPDIR:?}/dogfood-cutover; R=$T/root; A=$T/agents; PORT=${DOGFOOD_PORT:-7855}; U=http://127.0.0.1:$PORT
export DOGFOOD_PORT=$PORT DOGFOOD_ALLOW_AGENT_ROOT=1
export DOGFOOD_CARGO_TARGET_DIR=${DOGFOOD_CARGO_TARGET_DIR:-$TMPDIR/dogfood-build/target} DOGFOOD_CACHE=${DOGFOOD_CACHE:-$TMPDIR/dogfood-build/cache}
ok() { echo "ok   $*"; }; bad() { echo "FAIL $*"; FAILS=$((${FAILS:-0}+1)); }
rm -rf "$T"; mkdir -p "$T" "$A/lead" "$A/w1/program"
PG=
# Stops whatever this test started, however it ends: dogfood.sh's group, then every serve group
# its logs name (dogfood.sh starts githost in a group of its own, so killing dogfood.sh's group
# alone would leave the serve holding ports).
serve_groups() { sed -n 's/^dogfood: serve pid \([0-9][0-9]*\)$/\1/p' "$T"/*.log 2>/dev/null | sort -u; }
reap() {
  [ -z "${PG:-}" ] || { kill -INT -"$PG" 2>/dev/null; sleep 5; kill -KILL -"$PG" 2>/dev/null; }
  for g in $(serve_groups); do kill -KILL -"$g" 2>/dev/null; done
}
cleanup() { reap; [ "${KEEP:-0}" = 1 ] || rm -rf "$T"; }
trap cleanup EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
G() { n=$1; shift; git -c user.name="$n" -c user.email="$n@agents.invalid" "$@"; }

# The stand-in for 7711: a bare repository with main and one branch.
O=$T/origin.git; git init -q --bare -b main "$O"
git clone -q "$O" "$T/seed" 2>/dev/null; (cd "$T/seed" && echo start > README.md && git add README.md && G seed commit -qm start && git push -q origin main && git checkout -qb proj/a && echo a > A.md && git add A.md && G seed commit -qm a && git push -q origin proj/a) || { echo "seed failed"; exit 1; }

run() { log=$1; shift
  perl -e '$SIG{INT}="DEFAULT"; setpgrp(0,0); exec @ARGV' sh "$@" >"$log" 2>&1 &
  PG=$!; until grep -q "dogfood: ready" "$log"; do kill -0 "$PG" 2>/dev/null || return 1; sleep 3; done; }
stop() { kill -INT -"$PG"; while kill -0 "$PG" 2>/dev/null; do sleep 1; done; PG=
  [ -n "$(serve_groups)" ] || bad "no serve pid in the logs, so nothing checks the serve's group"
  for g in $(serve_groups); do kill -0 -"$g" 2>/dev/null && bad "the serve's group $g outlived dogfood"; done; }
J() { node "$TOOLS/json-field.ts" "$1"; }
adm() { curl -s -H "authorization: Bearer $(cat "$R/secrets/acceptance-token")" "$@"; }
# A pass now, rather than waiting a minute: the loop's and ours never overlap (the lock).
pass() { i=0; until sh "$R/tools/dogfood.sh" mirror >>"$T/pass.log" 2>&1; do i=$((i+1)); [ $i -lt 30 ] || return 1; sleep 2; done; }

run "$T/start.log" "$TOOLS/dogfood.sh" start "$R" "$TAG" "$SHA" --owner ownr --record "$O" && ok "started, the record imported from the stand-in" || { bad "start"; tail -30 "$T/start.log"; exit 1; }
DOGFOOD_AGENTS_DIR=$A node "$R/tools/dogfood-setup.ts" --owner ownr --enroll >"$T/enroll.log" 2>&1 && ok "lead enrolled" || { bad "enroll"; tail -5 "$T/enroll.log"; }
DOGFOOD_URL=$U DOGFOOD_TOKEN_FILE=$A/lead/.githost/token node "$TOOLS/dogfood-mint.ts" w1 >"$T/mint.log" 2>&1 && ok "lead made w1" || { bad "mint"; cat "$T/mint.log"; }
W1_TOK=$(sed -n '/<<.TOKEN./{n;p;}' "$T/mint.log")
W1C="http.$U/.extraHeader=Authorization: Basic $(printf 'w1:%s' "$W1_TOK" | base64 | tr -d '\n')"

# 1. The stand-in is master: w1 writes there; the mirror carries it in.
git clone -q "$O" "$A/w1/program/old" && cd "$A/w1/program/old" && git checkout -qb w1/one && echo one > W1.md && git add W1.md && G w1 commit -qm "w1: on the old master" && git push -q origin w1/one && ok "w1 pushed to the old master" || bad "w1 push to old"
cd "$T"; pass || bad "pass"
[ "$(adm "$U/api/v3/repos/githost/program/branches/w1%2Fone" | J commit.sha)" = "$(git -C "$O" rev-parse w1/one)" ] && ok "the mirror carried it into githost" || bad "w1/one not mirrored in"

# 2. master on refuses unless its last pass in the old direction succeeds and leaves both sides
# matching. Here the old master moves while the pass can't carry it (the mirror's token broken for
# the moment), so it must refuse and change nothing.
git clone -q -c "$W1C" "$U/githost/program.git" "$A/w1/program/new" 2>>"$T/git.log" || bad "clone from githost"
cp "$R/secrets/mirror-token" "$T/mirror-token.keep"; echo nope > "$R/secrets/mirror-token"
(cd "$A/w1/program/old" && echo two >> W1.md && G w1 commit -qam "w1: written while the pass can't carry it" && git push -q origin w1/one)
sh "$R/tools/dogfood.sh" master on >"$T/refuse.log" 2>&1 && bad "master on flipped though its last pass failed" || { grep -q "nothing changed" "$T/refuse.log" && ok "master on refuses while its last pass fails, and changes nothing" || { bad "refusal"; cat "$T/refuse.log"; }; }
grep -q '^MIRROR=out' "$R/dogfood.env" && bad "MIRROR flipped despite the refusal" || ok "still a mirror after the refusal"
cp "$T/mirror-token.keep" "$R/secrets/mirror-token"

# w2, as the platform makes an agent: a program clone of the old master in its folder. enroll --all
# gives it credentials beside the clone (w1's folder has no clone at program/, so it's skipped).
git clone -q "$O" "$A/w2/program"
DOGFOOD_AGENTS_DIR=$A node "$R/tools/dogfood-enroll.ts" --all >"$T/enroll-all.log" 2>&1 && [ -s "$A/w2/.githost/gitconfig" ] && grep -q "enrolled 1 of 1" "$T/enroll-all.log" \
  && ok "enroll --all: w2 (the one folder with a clone), credentials beside it" || { bad "enroll --all"; cat "$T/enroll-all.log"; }
sh "$R/tools/dogfood.sh" master on >"$T/on.log" 2>&1 && ok "master on" || { bad "master on"; cat "$T/on.log"; }
grep -q '^MIRROR=out' "$R/dogfood.env" && ok "flipped" || bad "flip"
grep -q "next session start" "$T/on.log" && ok "it says how agents come over" || bad "agents line"

# 2b. w2 hasn't repointed: it pushes to the stand-in. The next pass carries it to githost.
(cd "$A/w2/program" && git checkout -qb w2/late && echo late > W2L.md && git add W2L.md && G w2 commit -qm "w2: pushed to the old master after the flip" && git push -q origin w2/late) || bad "w2 push to old"
pass || bad "carry pass"
[ "$(adm "$U/api/v3/repos/githost/program/branches/w2%2Flate" | J commit.sha)" = "$(git -C "$O" rev-parse w2/late)" ] && ok "a push to the old master after the flip is carried to githost" || { bad "not carried"; tail -5 "$T/pass.log"; }
(cd "$A/w2/program" && DOGFOOD_URL=$U sh "$TOOLS/dogfood-repoint.sh") >"$T/repoint.log" 2>&1 && ok "w2 repoints itself" || { bad "repoint"; cat "$T/repoint.log"; }
(cd "$A/w2/program" && echo more >> W2L.md && G w2 commit -qam "w2: on githost" && git push -q origin w2/late) 2>>"$T/git.log" && ok "w2 pushes to githost with its enrolled credentials" || bad "w2 push to githost"
adm "$U/api/v3/repos/githost/program/events?per_page=30" > "$T/events2.json"
node -e 'const e=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); const hit=e.find(x=>x.payload&&String(x.payload.ref).endsWith("w2/late")&&x.actor.login!=="mirror"); process.exit(hit&&/^(githost\/)?w2$/.test(hit.actor.login)?0:1)' "$T/events2.json" \
  && ok "githost credits w2's push to w2, not mirror" || bad "w2 events"

# 3. githost is master: w1 pushes there as itself; the events name it; the stand-in follows.
cd "$A/w1/program/new" && git -c "$W1C" fetch -q origin 2>>"$T/git.log" && git checkout -qb w1/two origin/main && echo two > W2.md && git add W2.md && G w1 commit -qm "w1: on githost as master" \
  && git -c "$W1C" push -q origin w1/two 2>>"$T/git.log" && ok "w1 pushed to githost as master" || bad "w1 push to githost"
cd "$T"
adm "$U/api/v3/repos/githost/program/events?per_page=30" > "$T/events.json"
node -e 'const e=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); const hit=e.find(x=>x.payload&&String(x.payload.ref).endsWith("w1/two")); process.exit(hit&&/^(githost\/)?w1$/.test(hit.actor.login)?0:1)' "$T/events.json" \
  && ok "githost's events attribute the push to w1 (githost/w1 where agents are scoped)" || bad "events: $(head -c 300 "$T/events.json")"
pass || bad "out pass"
[ "$(git -C "$O" rev-parse w1/two 2>/dev/null)" = "$(adm "$U/api/v3/repos/githost/program/branches/w1%2Ftwo" | J commit.sha)" ] && ok "the stand-in follows githost (mirror out)" || bad "w1/two not mirrored out"

# Scheduled backups run while githost is master (BACKUP_HOURS defaults to 24 then; there's none yet).
t0=$(date +%s); until [ -e "$R/backups/latest" ] || [ $(( $(date +%s) - t0 )) -gt 400 ]; do sleep 5; done
[ -e "$R/backups/latest" ] && ok "a backup ran on the master's schedule" || bad "no scheduled backup in 400 s"

# 4. master off: the stand-in is master again, with everything written on githost.
sh "$R/tools/dogfood.sh" master off >"$T/off.log" 2>&1 && grep -q '^MIRROR=in' "$R/dogfood.env" && ok "master off" || { bad "master off"; cat "$T/off.log"; }
[ "$(git -C "$O" rev-parse w1/two)" = "$(git -C "$A/w1/program/new" rev-parse HEAD)" ] && ok "the stand-in holds what was written on githost" || bad "w1/two missing on the stand-in"
(cd "$A/w1/program/old" && git fetch -q origin && git checkout -q -b w1/three origin/w1/two && echo three > W3.md && git add W3.md && G w1 commit -qm "w1: back on the old master" && git push -q origin w1/three) && pass \
  && [ "$(adm "$U/api/v3/repos/githost/program/branches/w1%2Fthree" | J commit.sha)" = "$(git -C "$O" rev-parse w1/three)" ] && ok "back to mirror in: a push to the stand-in reaches githost" || bad "after master off"
stop

# The service, rendered and linted but not loaded.
mkdir -p "$T/LaunchAgents"
DOGFOOD_LAUNCHAGENTS_DIR=$T/LaunchAgents DOGFOOD_NO_LAUNCHCTL=1 sh "$R/tools/dogfood.sh" service install >"$T/svc.log" 2>&1 && ok "service install" || { bad "service install"; cat "$T/svc.log"; }
P=$T/LaunchAgents/ai.githost.dogfood.plist
plutil -lint -s "$P" && ok "the LaunchAgent lints" || bad "plist lint"
[ "$(plutil -extract ProgramArguments.1 raw "$P")" = "$R/tools/dogfood.sh" ] && [ "$(plutil -extract KeepAlive raw "$P")" = true ] && ok "it runs ROOT's dogfood.sh start, kept alive" || bad "plist content"
[ "$(plutil -extract ProcessType raw "$P")" = Interactive ] && ok "launchd doesn't throttle it" || bad "plist ProcessType"
DOGFOOD_LAUNCHAGENTS_DIR=$T/LaunchAgents DOGFOOD_NO_LAUNCHCTL=1 sh "$R/tools/dogfood.sh" service remove >>"$T/svc.log" 2>&1; [ ! -e "$P" ] && ok "service remove" || bad "service remove"
echo "failures: ${FAILS:-0}"
[ "${FAILS:-0}" = 0 ]
