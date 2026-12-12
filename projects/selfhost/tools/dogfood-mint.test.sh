#!/bin/sh
# End-to-end: dogfood-setup (real), then lead mints, a worker joins, pushes, opens a PR, enqueues;
# renew ends the old token; list flags strays; revoke ends the worker.
set -u
T=$(cd "$(dirname "$0")" && pwd)
TOOLS=<agents>/selfhost-lead/program/projects/selfhost/tools
GH=<agents>/selfhost-lead/githost
U=http://127.0.0.1:7851
R=$T/froot A=$T/fagents
[ -f "$R/secrets/owner-token" ] && cp "$R/secrets/owner-token" "$T/owner-token.keep"
rm -rf "$R" "$A" "$T/w1clone"; mkdir -p "$R/secrets"; [ -f "$T/owner-token.keep" ] && cp "$T/owner-token.keep" "$R/secrets/owner-token"; mkdir -p "$R/tools" "$R/secrets" "$A/lead" "$A/w1/program"
cp "$TOOLS"/dogfood-setup.mjs "$TOOLS"/dogfood-lib.mjs "$TOOLS"/dogfood-enroll.mjs "$R/tools/"
printf 't0k3n\n' > "$R/secrets/acceptance-token"
printf 'PORT=7851\nCACHE=%s/cache\nAGENTS_DIR=%s\n' "$R" "$A" > "$R/dogfood.env"
ok() { echo "ok   $*"; }; bad() { echo "FAIL $*"; FAILS=$((${FAILS:-0}+1)); }

DOGFOOD_ORIGIN=http://127.0.0.1:7711/git/githost.git node "$R/tools/dogfood-setup.mjs" --owner ownr >"$T/setup.log" 2>&1 && ok "setup (queue on, gate from runner read back)" || { bad "setup"; cat "$T/setup.log"; exit 1; }

export DOGFOOD_URL=$U DOGFOOD_TOKEN_FILE=$A/lead/.githost/token
node "$TOOLS/dogfood-mint.mjs" w1 >"$T/mint.log" 2>&1 && ok "mint w1" || { bad "mint"; cat "$T/mint.log"; exit 1; }
TOK=$(sed -n '/<<.TOKEN./{n;p;}' "$T/mint.log")
grep -q "$TOK" "$T/mint.log" && [ -n "$TOK" ] || bad "no token printed"

(cd "$A/w1/program" && printf '%s\n' "$TOK" | node "$TOOLS/dogfood-join.mjs" w1 >"$T/join.log" 2>&1) && ok "join w1 (stdin)" || { bad "join"; cat "$T/join.log"; }
[ "$(stat -f %Lp "$A/w1/.githost/token")" = 600 ] && ok "token file 600" || bad "token mode"
(cd "$A/w1/program" && printf '%s\n' "$TOK" | node "$TOOLS/dogfood-join.mjs" w2 >/dev/null 2>&1) && bad "join accepted another name" || ok "join refuses a token that isn't the worker's"

export GIT_CONFIG_GLOBAL=$T/gitconfig-w1; printf '[include]\n\tpath = %s\n[user]\n\tname = w1\n\temail = w1@x\n' "$A/w1/.githost/gitconfig" > "$GIT_CONFIG_GLOBAL"
git clone -q "$U/program/githost.git" "$T/w1clone" 2>"$T/git.log" && ok "clone with joined credentials" || { bad "clone"; cat "$T/git.log"; }
cd "$T/w1clone" && git checkout -q -b w1/x && echo hi > W1.md && git add W1.md && git commit -qm "w1: hi"
git push -q origin w1/x 2>>"$T/git.log" && ok "push a branch" || { bad "push branch"; tail -3 "$T/git.log"; }
git push -q origin HEAD:main 2>>"$T/git.log" && bad "pushed main directly" || ok "main refused"
api() { curl -s -o "$T/r.json" -w '%{http_code}' -H "authorization: Bearer $TOK" -H 'content-type: application/json' "$@"; }
c=$(api -X POST "$U/api/v3/repos/program/githost/pulls" -d '{"title":"w1","head":"w1/x","base":"main"}'); [ "$c" = 201 ] && ok "open a PR (201)" || { bad "PR $c"; cat "$T/r.json"; }
N=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1])).number)' "$T/r.json")
c=$(api -X PUT "$U/api/v3/repos/program/githost/pulls/$N/queue"); case $c in 200|201|202|204) ok "enqueue PR #$N ($c)";; *) bad "enqueue $c"; cat "$T/r.json";; esac
c=$(api -X POST "$U/api/v3/repos/program/githost/check-runs" -d "{\"name\":\"gate\",\"head_sha\":\"$(git rev-parse HEAD)\",\"status\":\"completed\",\"conclusion\":\"success\"}"); [ "$c" != 201 ] && ok "can't post a check run (fine-grained: checks read) ($c)" || bad "posted a check run"
c=$(api "$U/api/v3/repos/program/githost"); [ "$c" = 200 ] && ok "reads program/githost" || bad "read repo $c"
c=$(api -X POST "$U/api/v3/user/tokens" -d '{"name":"x","permissions":{"contents":"write"}}'); [ "$c" = 403 ] && ok "can't mint tokens (403)" || bad "minted a token: $c"

cd "$T"
node "$TOOLS/dogfood-mint.mjs" --list --reports w9 >"$T/list.log" 2>&1; grep -q "w1.*STRAY: not a current report" "$T/list.log" && ok "list flags w1 as not a report" || { bad "list"; cat "$T/list.log"; }
node "$TOOLS/dogfood-mint.mjs" --renew w1 >"$T/renew.log" 2>&1 && ok "renew" || { bad "renew"; cat "$T/renew.log"; }
TOK2=$(sed -n '/<<.TOKEN./{n;p;}' "$T/renew.log")
c=$(curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer $TOK" "$U/api/me"); [ "$c" = 401 ] && ok "old token dead after renew" || bad "old token still $c"
c=$(curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer $TOK2" "$U/api/me"); [ "$c" = 200 ] && ok "new token works" || bad "new token $c"
node "$TOOLS/dogfood-mint.mjs" --revoke w1 >/dev/null 2>&1 && ok "revoke" || bad "revoke"
c=$(curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer $TOK2" "$U/api/me"); [ "$c" = 401 ] && ok "token dead after revoke" || bad "token after revoke $c"
node "$TOOLS/dogfood-mint.mjs" --list >"$T/list2.log" 2>&1; grep -q "^w1" "$T/list2.log" && bad "revoked w1 still listed as live" || ok "revoked w1 not listed"
DOGFOOD_TOKEN_FILE=$R/secrets/acceptance-token node "$TOOLS/dogfood-mint.mjs" w3 >/dev/null 2>&1 && bad "minted with the admin token" || ok "refuses the admin token"
echo "failures: ${FAILS:-0}"
