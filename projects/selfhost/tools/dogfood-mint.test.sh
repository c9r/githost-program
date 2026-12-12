#!/bin/sh
# End-to-end against a local githost (v0.3.1 or later) on $U with ACCEPTANCE_TOKEN t0k3n:
# dogfood-setup (real) brings the program repository in as githost/program; lead mints a worker
# from its own sandbox; the worker joins, commits to its project branch and to main, opens a PR;
# renew, list and revoke; the mirror in (exact) and out (never forced)
# (against local bare copies only: never 7711). selfhost (selfhost-lead), 2026-12-12.
set -u
T=${TMPDIR:?}/dogfood-test
TOOLS=$(cd "$(dirname "$0")" && pwd)
U=${U:-http://127.0.0.1:7851}; PORT=${U##*:}
ORIGIN=${ORIGIN:-http://127.0.0.1:7711/git/program.git}
R=$T/froot A=$T/fagents
rm -rf "$T"; mkdir -p "$R/tools" "$R/secrets" "$R/logs" "$A/lead" "$A/w1/program"
cp "$TOOLS"/dogfood.sh "$TOOLS"/dogfood-setup.mjs "$TOOLS"/dogfood-lib.mjs "$TOOLS"/dogfood-enroll.mjs "$R/tools/"
printf 't0k3n\n' > "$R/secrets/acceptance-token"
printf 'PORT=%s\nCACHE=%s/cache\nAGENTS_DIR=%s\nMIRROR=in\n' "$PORT" "$R" "$A" > "$R/dogfood.env"
ok() { echo "ok   $*"; }; bad() { echo "FAIL $*"; FAILS=$((${FAILS:-0}+1)); }
# The program repository as a local bare copy: the mirror's other side.
git clone -q --bare "$ORIGIN" "$T/old.git" || { echo "can't clone $ORIGIN"; exit 1; }

DOGFOOD_RECORD_ORIGIN=$T/old.git node "$R/tools/dogfood-setup.mjs" --owner ownr --enroll >"$T/setup.log" 2>&1 && ok "setup: githost/program imported, private; the mirror agent made" || { bad "setup"; cat "$T/setup.log"; exit 1; }
v=$(curl -s -H "authorization: Bearer t0k3n" "$U/api/v3/repos/githost/program" | node -e 'const j=JSON.parse(require("fs").readFileSync(0));console.log(j.private,j.visibility)')
[ "$v" = "true private" ] && ok "repository is private" || bad "visibility: $v"
c=$(curl -s -o /dev/null -w '%{http_code}' "$U/githost/program"); [ "$c" != 200 ] && ok "not readable signed out ($c)" || bad "readable signed out"

# Mirror in, exactly: a new branch arrives, a rewritten one follows, a deleted one goes; pushed as `mirror`.
git clone -q "$T/old.git" "$T/oldw" && cd "$T/oldw"
git checkout -q -b project/mirrortest && echo m > M.md && git add M.md && git -c user.name=agent-x -c user.email=x@agents.invalid commit -qm "on 7711's side" && git push -q origin project/mirrortest
git checkout -q -b project/gone && git push -q origin project/gone
MIRROR_ORIGIN=$T/old.git sh "$R/tools/dogfood.sh" mirror >"$T/mirror.log" 2>&1 || { bad "mirror in"; cat "$T/mirror.log"; }
br() { curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer t0k3n" "$U/api/v3/repos/githost/program/branches/$(node -e 'console.log(encodeURIComponent(process.argv[1]))' "$1")"; }
[ "$(br project/mirrortest)" = 200 ] && ok "mirror in: a new branch arrives" || bad "mirror in: new branch"
git checkout -q project/mirrortest && git commit -q --amend -m "rewritten on 7711" && git push -q --force origin project/mirrortest && git push -q origin :project/gone
t0=$(date +%s); MIRROR_ORIGIN=$T/old.git sh "$R/tools/dogfood.sh" mirror >"$T/mirror.log" 2>&1 || { bad "mirror in (2)"; cat "$T/mirror.log"; }; echo "     (a mirror pass: $(( $(date +%s) - t0 )) s)"
sha=$(curl -s -H "authorization: Bearer t0k3n" "$U/api/v3/repos/githost/program/branches/project%2Fmirrortest" | node -e 'console.log(JSON.parse(require("fs").readFileSync(0)).commit.sha)')
[ "$sha" = "$(git rev-parse HEAD)" ] && ok "mirror in: a rewritten branch follows" || bad "mirror in: rewrite ($sha)"
[ "$(br project/gone)" = 404 ] && ok "mirror in: a deleted branch goes" || bad "mirror in: deletion"
a=$(curl -s -H "authorization: Bearer t0k3n" "$U/api/v3/repos/githost/program/commits/project%2Fmirrortest" | node -e 'const j=JSON.parse(require("fs").readFileSync(0));console.log(j.commit.author.name)')
[ "$a" = agent-x ] && ok "commits keep their authors ($a)" || bad "author: $a"
cd "$T"

export DOGFOOD_URL=$U DOGFOOD_TOKEN_FILE=$A/lead/.githost/token
node "$TOOLS/dogfood-mint.mjs" w1 >"$T/mint.log" 2>&1 && ok "lead mints w1 from its own token" || { bad "mint"; cat "$T/mint.log"; exit 1; }
TOK=$(sed -n '/<<.TOKEN./{n;p;}' "$T/mint.log")
(cd "$A/w1/program" && printf '%s\n' "$TOK" | DOGFOOD_URL=$U node "$TOOLS/dogfood-join.mjs" w1 >"$T/join.log" 2>&1) && ok "w1 joins (token on stdin)" || { bad "join"; cat "$T/join.log"; }
(cd "$A/w1/program" && printf '%s\n' "$TOK" | DOGFOOD_URL=$U node "$TOOLS/dogfood-join.mjs" w2 >/dev/null 2>&1) && bad "join accepted another name" || ok "join refuses a token that isn't the worker's"

export GIT_CONFIG_GLOBAL=$T/gitconfig-w1; printf '[include]\n\tpath = %s\n[user]\n\tname = w1\n\temail = w1@x\n' "$A/w1/.githost/gitconfig" > "$GIT_CONFIG_GLOBAL"
git clone -q "$U/githost/program.git" "$T/w1" 2>"$T/git.log" && ok "w1 clones the record" || { bad "clone"; cat "$T/git.log"; exit 1; }
cd "$T/w1"
git checkout -q -b project/w1test && echo note > W1.md && git add W1.md && git commit -qm "w1: a note"
git push -q origin project/w1test 2>>"$T/git.log" && ok "commits to its project branch" || bad "push project branch"
git checkout -q main && echo row >> W1-ROW.md && git add W1-ROW.md && git commit -qm "w1: a status row"
git push -q origin main 2>>"$T/git.log" && ok "commits to main directly" || { bad "push main"; tail -2 "$T/git.log"; }
git checkout -q -b w1/side && echo s > S.md && git add S.md && git commit -qm "w1: side"; git push -q origin w1/side 2>>"$T/git.log"
api() { curl -s -o "$T/r.json" -w '%{http_code}' -H "authorization: Bearer $TOK" -H 'content-type: application/json' "$@"; }
c=$(api -X POST "$U/api/v3/repos/githost/program/pulls" -d '{"title":"w1","head":"w1/side","base":"main"}'); [ "$c" = 201 ] && ok "opens a PR" || { bad "PR $c"; cat "$T/r.json"; }
c=$(api -X POST "$U/api/v3/user/tokens" -d '{"name":"x","permissions":{"contents":"write"}}'); [ "$c" = 403 ] && ok "can't mint tokens" || bad "minted: $c"
c=$(api -X PATCH "$U/api/v3/repos/githost/program" -d '{"private":false}'); [ "$c" = 403 ] || [ "$c" = 404 ] && ok "can't make the record public ($c)" || bad "visibility change: $c"

cd "$T"
node "$TOOLS/dogfood-mint.mjs" --list --reports w9 >"$T/list.log" 2>&1; grep -q "w1.*STRAY: not a current report" "$T/list.log" && ok "list flags w1 as not a report" || { bad "list"; cat "$T/list.log"; }
node "$TOOLS/dogfood-mint.mjs" --renew w1 >"$T/renew.log" 2>&1 && ok "renew" || { bad "renew"; cat "$T/renew.log"; }
TOK2=$(sed -n '/<<.TOKEN./{n;p;}' "$T/renew.log")
c=$(curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer $TOK" "$U/api/me"); [ "$c" = 401 ] && ok "old token dead after renew" || bad "old token $c"
node "$TOOLS/dogfood-mint.mjs" --revoke w1 >/dev/null 2>&1 && ok "revoke" || bad "revoke"
c=$(curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer $TOK2" "$U/api/me"); [ "$c" = 401 ] && ok "token dead after revoke" || bad "token after revoke $c"
DOGFOOD_TOKEN_FILE=$R/secrets/acceptance-token node "$TOOLS/dogfood-mint.mjs" w3 >/dev/null 2>&1 && bad "minted with the admin token" || ok "refuses the admin token"

# Mirror out (after cutover): dogfood's branches, w1's included, reach the old side; never forced.
export GIT_CONFIG_GLOBAL=/dev/null
sed -i '' 's/^MIRROR=in/MIRROR=out/' "$R/dogfood.env"
MIRROR_ORIGIN=$T/old.git sh "$R/tools/dogfood.sh" mirror >"$T/mirror2.log" 2>&1 || { bad "mirror out"; cat "$T/mirror2.log"; }
git -C "$T/old.git" rev-parse -q --verify refs/heads/w1/side >/dev/null && ok "mirror out: dogfood's branches reach the old side" || bad "mirror out: branch"
git -C "$T/old.git" log -1 --format=%s main | grep -q "status row" && ok "mirror out: main follows" || bad "mirror out: main"
echo "failures: ${FAILS:-0}"
