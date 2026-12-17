#!/bin/sh
# The owner's terminal program, end to end: `dogfood.sh start ROOT TAG SHA --owner LOGIN` builds,
# serves, makes the record and mirrors; Ctrl-C (SIGINT to the terminal's process group) stops it
# all, leaving no process in the group and every port it opened closed; `ROOT/tools/dogfood.sh
# start` starts it again without a rebuild, and Ctrl-C stops that too. ROOT under $TMPDIR is inside
# the agents' area, so the test sets DOGFOOD_ALLOW_AGENT_ROOT=1; the refusal is checked first.
# Usage: sh dogfood-start.test.sh TAG SHA [GITHOST_ORIGIN]. selfhost (selfhost-lead), 2026-12-12.
set -u
TAG=${1:?TAG}; SHA=${2:?SHA}
TOOLS=$(cd "$(dirname "$0")" && pwd)
T=${TMPDIR:?}/dogfood-start; R=$T/root; PORT=${DOGFOOD_PORT:-7852}
export DOGFOOD_PORT=$PORT
[ -n "${3:-}" ] && export DOGFOOD_ORIGIN=$3   # else dogfood.sh's default, GitHub
REC7711=http://127.0.0.1:7711/git/program.git
ok() { echo "ok   $*"; }; bad() { echo "FAIL $*"; FAILS=$((${FAILS:-0}+1)); }
# One build cache shared by every test instance (outside each ROOT, so it outlives them); each
# instance itself is deleted when its result is in (KEEP=1 keeps it).
export DOGFOOD_CARGO_TARGET_DIR=${DOGFOOD_CARGO_TARGET_DIR:-$TMPDIR/dogfood-build/target} DOGFOOD_CACHE=${DOGFOOD_CACHE:-$TMPDIR/dogfood-build/cache}
rm -rf "$T"; mkdir -p "$T"
# Stops whatever this test started, however it ends: dogfood.sh's group, then every serve group
# its logs name (dogfood.sh starts githost in a group of its own, so killing dogfood.sh's group
# alone would leave the serve holding ports).
serve_groups() { sed -n 's/^dogfood: serve pid \([0-9][0-9]*\)$/\1/p' "$T"/*.log 2>/dev/null | sort -u; }
reap() {
  [ -z "${PG:-}" ] || { kill -INT -"$PG" 2>/dev/null; sleep 5; kill -KILL -"$PG" 2>/dev/null; }
  for g in $(serve_groups); do kill -KILL -"$g" 2>/dev/null; done
}
trap 'reap; [ "${KEEP:-0}" = 1 ] || rm -rf "$T"' EXIT   # the instance goes when the result is in (KEEP=1 keeps it)
# The record as a path (the platform's on-disk repository, as the owner may give it): a bare copy,
# made while this session still has its 7711 credential. Its header too, for the URL case below.
git clone -q --bare "$REC7711" "$T/record.git" || { echo "can't copy the record from 7711"; exit 1; }
AUTH=$(git config --get "http.http://127.0.0.1:7711/git/.extraheader")
# From here on, nothing of this session's git configuration: the owner's terminal has none.
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
# GitHub sign-in on, with a made-up Dev app (nothing here talks to GitHub): the owner has no linked
# identity, so start issues a one-time sign-in link. DOGFOOD_NO_OPEN: no browser from a test.
mkdir -p "$T/secrets"; printf 'GITHUB_CLIENT_ID=test-id\nGITHUB_CLIENT_SECRET=test-secret\n' > "$T/secrets/githost-auth.dev.env"
export DOGFOOD_SECRETS_DIR=$T/secrets DOGFOOD_NO_OPEN=1

sh "$TOOLS/dogfood.sh" start "$R" "$TAG" "$SHA" --owner ownr >"$T/refuse.log" 2>&1 && bad "a ROOT in the agents' area was accepted" || { grep -q "refusing ROOT" "$T/refuse.log" && ok "refuses a ROOT inside the agents' area" || { bad "refusal"; cat "$T/refuse.log"; }; }
export DOGFOOD_ALLOW_AGENT_ROOT=1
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
  sg=$(sed -n 's/^dogfood: serve pid \([0-9][0-9]*\)$/\1/p' "$1" | tail -1)
  [ -n "$sg" ] && ! kill -0 -"$sg" 2>/dev/null && ok "Ctrl-C: nothing left in the serve's own group" || bad "the serve's group (${sg:-no serve pid in the log}) outlived dogfood"
  open=; for p in $(ports "$1"); do curl -s -m 2 -o /dev/null "http://127.0.0.1:$p/" && open="$open $p"; done
  [ -z "$open" ] && ok "Ctrl-C: every port it opened is closed ($(ports "$1" | tr '\n' ' '))" || bad "ports still open:$open"
}

run "$T/first.log" "$TOOLS/dogfood.sh" start "$R" "$TAG" "$SHA" --owner ownr --record "$T/record.git" --checkout "$T/Code/githost" && ok "first start: built, served, record made, ready" || { bad "first start"; tail -30 "$T/first.log"; exit 1; }
grep -q "sign in as ownr with the sign-in link" "$T/first.log" && ok "ready line names the URL and the sign-in link" || bad "ready line: $(grep 'dogfood: ready' "$T/first.log")"
# The link: only in ROOT/secrets/signin.html (0600), never in a log; following it names the owner.
L=$(sed -n 's/.*url=\([^"]*\)".*/\1/p' "$R/secrets/signin.html" 2>/dev/null | sed 's/&amp;/\&/g')
case "$L" in *"/signin/link?code="*) ok "start issued a sign-in link, in ROOT/secrets/signin.html" ;; *) bad "no sign-in link in $R/secrets/signin.html"; grep -i "link" "$T/first.log" ;; esac
[ "$(stat -f %Lp "$R/secrets/signin.html" 2>/dev/null)" = 600 ] && ok "signin.html is the owner's alone (0600)" || bad "signin.html mode: $(stat -f %Lp "$R/secrets/signin.html" 2>/dev/null)"
C=${L##*code=}
[ -n "$C" ] && ! grep -rqF "$C" "$T"/*.log && ok "the link's code appears in no log" || bad "the link's code is in a log (or empty)"
H=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "http://127.0.0.1:$PORT/signin/link?code=$C")
case "$H" in "303 "*"/signin/link?for=ownr") ok "following the link: the page to sign in as ownr" ;; *) bad "following the link: $H" ;; esac
v=$(curl -s -H "authorization: Bearer $(cat "$R/secrets/acceptance-token")" "http://127.0.0.1:$PORT/api/v3/repos/githost/program" | node "$TOOLS/json-field.ts" private)
[ "$v" = true ] && ok "githost/program is private" || bad "private: $v"
until [ -f "$R/logs/mirror.last" ]; do sleep 2; done; ok "the mirror ran its first pass"
[ -s "$R/tools/dogfood.sh" ] && [ "$(git -C "$R/release" rev-parse HEAD)" = "$SHA" ] && ok "ROOT/release is at the SHA, and ROOT has its own tools" || bad "ROOT tools/release"
[ "$(git -C "$T/Code/githost" symbolic-ref -q --short HEAD)" = main ] && ok "the owner's checkout was cloned and left on its own branch (main), not the release" || bad "owner checkout: $(git -C "$T/Code/githost" rev-parse --abbrev-ref HEAD)"
grep -q "serving githost $TAG ($SHA) from $R/release.*your edits in $T/Code/githost do not change what runs" "$T/first.log" && ok "it says plainly what runs" || bad "no 'serving … from release' line"
ctrl_c "$T/first.log"

# The owner works in their checkout: edits, another branch. What runs doesn't move.
( cd "$T/Code/githost" && git checkout -q -b mine && echo edit >> README.md )
run "$T/again.log" "$R/tools/dogfood.sh" start && ok "start again from ROOT's copy" || { bad "start again"; tail -30 "$T/again.log"; }
grep -q "building githost" "$T/again.log" && bad "rebuilt on a plain start" || ok "no rebuild on a plain start; the owner's edits and branch didn't touch ROOT/release"
# The record from 7711 by URL with a credential file: import it again through setup, then mirror.
ADM="authorization: Bearer $(cat "$R/secrets/acceptance-token")"; U=http://127.0.0.1:$PORT
curl -s -o /dev/null -X DELETE -H "$ADM" "$U/api/v3/repos/githost/program"
sed -i '' 's|^RECORD_ORIGIN=.*|RECORD_ORIGIN='"$REC7711"'|' "$R/dogfood.env"
node "$R/tools/dogfood-setup.ts" --owner ownr >"$T/noauth.log" 2>&1 && bad "imported from 7711 with no credential" || { grep -q "403\|unknown agent" "$T/noauth.log" && ok "7711 without a credential: refused, and says so" || { bad "no-credential case"; tail -5 "$T/noauth.log"; }; }
curl -s -o /dev/null -X DELETE -H "$ADM" "$U/api/v3/repos/githost/program"
(umask 077; printf '%s\n' "${AUTH#Authorization: }" > "$R/secrets/record-auth")
node "$R/tools/dogfood-setup.ts" --owner ownr >"$T/auth.log" 2>&1 && grep -q "imported .* from $REC7711" "$T/auth.log" && ok "setup imports from 7711 with secrets/record-auth" || { bad "import with credential"; tail -5 "$T/auth.log"; }
# A pass already under way raced the delete and reimport above, and may be refused; wait for a clean pass after it.
: > "$T/since"; t0=$(date +%s)
until { [ "$R/logs/mirror.last" -nt "$T/since" ] && ! grep -q '^!\|error' "$R/logs/mirror.last"; } || [ $(( $(date +%s) - t0 )) -gt 300 ]; do sleep 3; done
[ "$R/logs/mirror.last" -nt "$T/since" ] && ! grep -q '^!\|error' "$R/logs/mirror.last" && ! grep -q "mirror in: fetch from" "$T/again.log" && ok "the mirror reads 7711 with secrets/record-auth" || { bad "mirror with credential"; tail -5 "$T/again.log"; }
grep -rq "$(cut -c1-24 "$R/secrets/record-auth" | sed 's/^Bearer //')" "$T"/*.log && bad "the credential appears in a log" || ok "the credential appears in no log"
ctrl_c "$T/again.log"

# Something moved the checkout: a start refuses to run it.
git -C "$R/release" -c advice.detachedHead=false checkout -q HEAD~1 && sh "$R/tools/dogfood.sh" start >"$T/moved.log" 2>&1 && bad "ran a moved checkout" || { grep -q "refusing to build or run it" "$T/moved.log" && ok "refuses a checkout that isn't the release" || { bad "moved"; cat "$T/moved.log"; }; }
echo "failures: ${FAILS:-0}"
