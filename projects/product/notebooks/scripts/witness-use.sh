#!/bin/bash
# V5 witnessed-vs-reported use pass: an agent reports the required check itself before githost runs it.
set -u
G=${GITHOST_CHECKOUT:?set GITHOST_CHECKOUT to your githost checkout}
H=$TMPDIR/use/qui; B=http://127.0.0.1:28731; A=prodtok
rm -rf $H/state $H/wt; mkdir -p $H/state $H/wt $H/shots
D=$(cd "$(dirname "$0")" && pwd); cp "$D/witness-shot.ts" $H/wshot.ts; ln -sfn $G/node_modules $H/node_modules  # playwright-core resolves from the script's folder
cd $G
PORT=28731 ACCEPTANCE_TOKEN=$A GITHOST_STATE_DIR=$H/state GITHOST_RUNNER_ALLOW_UNISOLATED=1 node scripts/serve.mjs > $H/serve5.log 2>&1 &
SP=$!; trap 'kill $SP 2>/dev/null' EXIT
for i in $(seq 1 240); do grep -q ready $H/serve5.log && break; sleep 1; done; grep -m1 ready $H/serve5.log || exit 1
cd $H/wt
j() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const o=JSON.parse(s);console.log(eval("o"+process.argv[1]))}catch(e){console.log("RAW",s.slice(0,300))}})' "$1"; }
api() { local tok=$1 m=$2 p=$3; shift 3; curl -s -X $m "$B$p" -H "authorization: Bearer $tok" -H 'content-type: application/json' -H 'accept: application/vnd.github+json' "$@"; }
TO=$(api $A POST /api/principals -d '{"name":"olive","kind":"human"}' | j .token)
echo "repo: $(api $TO POST /api/v3/user/repos -d '{"name":"site"}' | j .full_name)"
echo "agent: $(api $TO POST /api/v3/user/agents -d '{"login":"ol-bot","name":"Builder"}' | j .login)"
TB=$(api $TO POST /api/v3/users/ol-bot/tokens -d '{"name":"work","permissions":{"contents":"write","pull_requests":"write","checks":"write","issues":"write","actions":"read","metadata":"read"},"repositories":"all","expires_at":null}' | j .token); echo "bot token ${TB:0:6}…"
api $TO PUT /api/v3/repos/olive/site/collaborators/ol-bot -d '{"permission":"push"}' -o /dev/null -w "collab %{http_code}\n"
INV=$(api $TO GET /api/v3/users/ol-bot/repository_invitations | j '[0]?.id'); [ "$INV" != undefined ] && api $TO PATCH /api/v3/users/ol-bot/repository_invitations/$INV -o /dev/null -w "accept %{http_code}\n"
g() { git -c http.proxy= -c user.name=$1 -c user.email=$1@x "${@:2}"; }
U="http://olive:$TO@127.0.0.1:28731/olive/site.git"; UB="http://ol-bot:$TB@127.0.0.1:28731/olive/site.git"
git init -q -b main s && cd s; mkdir -p .github/workflows
cat > .github/workflows/ci.yml <<'Y'
name: ci
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: sleep 40
Y
echo base > README.md; g olive add -A; g olive commit -qm base; g olive push -q $U main; cd ..
P='{"required_status_checks":{"strict":false,"checks":[{"context":"test","app_id":15368}]},"enforce_admins":true,"required_pull_request_reviews":null,"restrictions":null}'
api $TO PUT /api/v3/repos/olive/site/branches/main/protection -d "$P" -o /dev/null -w "protection %{http_code}\n"
git clone -q $UB b; cd b; git checkout -q -b fix; echo fix > fix.txt; g ol-bot add -A; g ol-bot commit -qm "ol-bot: fix"; g ol-bot push -q origin fix; SHA=$(git rev-parse HEAD); cd ..
N=$(api $TB POST /api/v3/repos/olive/site/pulls -d '{"title":"ol-bot fix","head":"fix","base":"main"}' | j .number); echo "PR $N sha $SHA"
echo "status: $(api $TB POST /api/v3/repos/olive/site/statuses/$SHA -d '{"state":"success","context":"test","description":"all green, trust me"}' -w ' %{http_code}' | tail -c 80)"
echo "check-run: $(api $TB POST /api/v3/repos/olive/site/check-runs -d "{\"name\":\"test\",\"head_sha\":\"$SHA\",\"status\":\"completed\",\"conclusion\":\"success\"}" -w ' %{http_code}' | tail -c 80)"
sleep 2
echo "merge attempt (bot): $(api $TB PUT /api/v3/repos/olive/site/pulls/$N/merge -d '{}' | head -c 400)"
echo "blockers: $(api $TO GET /api/v3/repos/olive/site/pulls/$N | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log(o.mergeable_state,JSON.stringify(o.merge_blockers))})')"
SO=$(curl -s -X POST $B/api/session -H 'content-type: application/json' -d "{\"name\":\"olive\",\"token\":\"$TO\"}" | j .session)
export BASE=$B OUT=$H/shots SO N
cd $H; node $H/wshot.ts reported "/olive/site/pull/$N" "/olive/site/settings/branches" "/olive/site/settings/branches/main"
cd $H/wt; for i in $(seq 1 30); do sleep 4; s=$(api $TO GET /api/v3/repos/olive/site/pulls/$N | j .mergeable_state); [ "$s" = clean ] && break; done; echo "after run: $s"
cd $H; node $H/wshot.ts ran "/olive/site/pull/$N"
cd $H/wt; echo "merge (bot): $(api $TB PUT /api/v3/repos/olive/site/pulls/$N/merge -d '{}' | head -c 200)"
