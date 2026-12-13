#!/bin/bash
# Serve githost, put three agents' PRs through a slow-check merge queue, and capture the PR and queue pages mid-flight.
set -u
G=${GITHOST_CHECKOUT:?set GITHOST_CHECKOUT to your githost checkout}
H=$TMPDIR/use/qui; B=http://127.0.0.1:28731; A=prodtok
rm -rf $H/state $H/w $H/shots; mkdir -p $H/state $H/w $H/shots
D=$(cd "$(dirname "$0")" && pwd); cp "$D/queue-ui-walk.ts" $H/walk.ts; ln -sfn $G/node_modules $H/node_modules  # playwright-core resolves from the script's folder
cd $G
PORT=28731 ACCEPTANCE_TOKEN=$A GITHOST_STATE_DIR=$H/state GITHOST_RUNNER_ALLOW_UNISOLATED=1 node scripts/serve.mjs > $H/serve.log 2>&1 &
SP=$!
trap 'kill $SP 2>/dev/null; sleep 2; pkill -P $SP 2>/dev/null; kill $SP 2>/dev/null' EXIT
for i in $(seq 1 240); do grep -q ready $H/serve.log && break; sleep 1; done
grep -m1 ready $H/serve.log || { echo "no ready"; tail -20 $H/serve.log; exit 1; }
cd $H/w
j() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log(eval("o"+process.argv[1]))})' "$1"; }
api() { local tok=$1 m=$2 p=$3; shift 3; curl -s -X $m "$B$p" -H "authorization: Bearer $tok" -H 'content-type: application/json' -H 'accept: application/vnd.github+json' "$@"; }
mk() { curl -s -X POST $B/acceptance/agents -H "authorization: Bearer $A" -H 'content-type: application/json' -d "{\"name\":\"$1\"}" | j .token; }
sess() { curl -s -X POST $B/api/session -H 'content-type: application/json' -d "{\"name\":\"$1\",\"token\":\"$2\"}" | j .session; }
T1=$(mk qa1); T2=$(mk qa2); T3=$(mk qa3); TR=$(mk qr)
curl -s -X POST $B/acceptance/repos -H "authorization: Bearer $A" -H 'content-type: application/json' -d '{"name":"q","writers":["qa1","qa2","qa3"],"readers":["qr"]}'; echo
g() { git -c http.proxy= -c user.name=$1 -c user.email=$1@x "${@:2}"; }
git init -q -b main seed && cd seed; mkdir -p .github/workflows
cat > .github/workflows/ci.yml <<'Y'
name: ci
on: [pull_request, merge_group]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: if [ "$GITHUB_EVENT_NAME" = merge_group ]; then sleep 45; else sleep 2; fi; test ! -f FAIL
Y
echo base > README.md; g qa1 add -A; g qa1 commit -qm base; g qa1 push -q http://qa1:$T1@127.0.0.1:28731/acceptance/q.git main 2>&1 | tail -1; cd ..
P='{"required_status_checks":{"strict":false,"contexts":["test"]},"enforce_admins":false,"required_pull_request_reviews":null,"restrictions":null,"merge_queue":{"check_response_timeout_minutes":10,"grouping_strategy":"ALLGREEN","max_entries_to_build":5,"max_entries_to_merge":5,"min_entries_to_merge":1,"min_entries_to_merge_wait_minutes":0,"merge_method":"SQUASH"}}'
api $A PUT /api/v3/repos/acceptance/q/branches/main/protection -d "$P" -o /dev/null -w 'protection %{http_code}\n'
pr() { local n=$1 tok=$2 br=$3 file=$4; git clone -q http://$n:$tok@127.0.0.1:28731/acceptance/q.git c-$n 2>/dev/null; cd c-$n; git checkout -q -b $br; echo "$n" > $file; g $n add -A; g $n commit -qm "$n: add $file"; g $n push -q origin $br 2>&1 | tail -1; cd ..
  api $tok POST /api/v3/repos/acceptance/q/pulls -d "{\"title\":\"$n adds $file\",\"head\":\"$br\",\"base\":\"main\"}" | j .number; }
N1=$(pr qa1 $T1 a1 one.txt); N2=$(pr qa2 $T2 a2 two.txt); N3=$(pr qa3 $T3 a3 FAIL); echo "PRs $N1 $N2 $N3"
for i in $(seq 1 20); do sleep 3; s=$(api $T1 GET /api/v3/repos/acceptance/q/pulls/$N2 | j .mergeable_state); [ "$s" = clean ] && break; done; echo "#2 $s"
S1=$(sess qa1 $T1); S2=$(sess qa2 $T2); SR=$(sess qr $TR)
export BASE=$B OUT=$H/shots N1 N2 N3 S1 S2 SR
cd $G; node $H/walk.ts before
cd $H/w
for pair in "$N3 $T3" "$N1 $T1" "$N2 $T2"; do set -- $pair; api $2 PUT /api/v3/repos/acceptance/q/pulls/$1/auto-merge -d '{}' -o /dev/null -w "auto-merge #$1 %{http_code}\n"; done
sleep 6
cd $G; node $H/walk.ts during
cd $H/w
for i in $(seq 1 30); do sleep 4; s=$(api $T1 GET "/api/v3/repos/acceptance/q/merge-queue?branch=main" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log((o.entries||[]).map(e=>"#"+e.pull_number+":"+e.state).join(" ")||"empty")})'); echo "t=$((i*4))s queue: $s"; [ "$s" = empty ] && break; done
cd $G; node $H/walk.ts after
cd $H/w; git clone -q http://qa1:$T1@127.0.0.1:28731/acceptance/q.git final 2>/dev/null; git -C final log --oneline main
curl -s $B/acceptance/repos/q/log -H "authorization: Bearer $A"; echo
