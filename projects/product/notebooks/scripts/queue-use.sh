#!/bin/bash
# Merge-queue use pass: two agents' PRs and one failing PR through a queue with a required check.
set -u
B=http://127.0.0.1:8797; A=prodtok; W=$TMPDIR/use/q; rm -rf $W; mkdir -p $W; cd $W
j() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log(eval("o"+process.argv[1]))})' "$1"; }
api() { local tok=$1 m=$2 p=$3; shift 3; curl -s -X $m "$B$p" -H "authorization: Bearer $tok" -H 'content-type: application/json' -H 'accept: application/vnd.github+json' "$@"; }
mk() { curl -s -X POST $B/acceptance/agents -H "authorization: Bearer $A" -H 'content-type: application/json' -d "{\"name\":\"$1\"}" | j .token; }
T1=$(mk qa1); T2=$(mk qa2); T3=$(mk qa3)
URL=$(curl -s -X POST $B/acceptance/repos -H "authorization: Bearer $A" -H 'content-type: application/json' -d '{"name":"q","writers":["qa1","qa2","qa3"],"readers":[]}' | j .url); echo "repo $URL"
RHEA=$(node -e 'console.log(require(process.argv[1]).token)' $TMPDIR/use/work/seed.json 2>/dev/null)
g() { git -c http.proxy= -c user.name=$1 -c user.email=$1@x "${@:2}"; }
git init -q -b main seed && cd seed
mkdir -p .github/workflows
cat > .github/workflows/ci.yml <<'Y'
name: ci
on: [pull_request, merge_group]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: sleep 2; test ! -f FAIL
Y
echo base > README.md; g qa1 add -A; g qa1 commit -qm base
g qa1 push -q http://qa1:$T1@127.0.0.1:8797/acceptance/q.git main 2>&1 | tail -1; cd ..
echo "--- protection (as rhea, then as admin token)"
P='{"required_status_checks":{"strict":false,"contexts":["test"]},"enforce_admins":false,"required_pull_request_reviews":null,"restrictions":null,"merge_queue":{"check_response_timeout_minutes":10,"grouping_strategy":"ALLGREEN","max_entries_to_build":5,"max_entries_to_merge":5,"min_entries_to_merge":1,"min_entries_to_merge_wait_minutes":0,"merge_method":"SQUASH"}}'
for tok in "$RHEA" "$A"; do r=$(api "$tok" PUT /api/v3/repos/acceptance/q/branches/main/protection -d "$P" -o /dev/null -w '%{http_code}'); echo "protection $r"; [ "$r" = 200 ] && break; done
pr() { local n=$1 tok=$2 br=$3 file=$4; git clone -q http://$n:$tok@127.0.0.1:8797/acceptance/q.git c-$n 2>/dev/null; cd c-$n; git checkout -q -b $br; echo "$n" > $file; g $n add -A; g $n commit -qm "$n: add $file"; g $n push -q origin $br 2>&1 | tail -1; cd ..
  api $tok POST /api/v3/repos/acceptance/q/pulls -d "{\"title\":\"$n adds $file\",\"head\":\"$br\",\"base\":\"main\"}" | j .number; }
N1=$(pr qa1 $T1 a1 one.txt); N2=$(pr qa2 $T2 a2 two.txt); N3=$(pr qa3 $T3 a3 FAIL); echo "PRs $N1 $N2 $N3"
sleep 20
for n in $N1 $N2 $N3; do api $T1 GET /api/v3/repos/acceptance/q/pulls/$n | j '.mergeable_state'; done
echo "--- merge directly as qa1 (should be blocked by the queue)"
api $T1 PUT /api/v3/repos/acceptance/q/pulls/$N1/merge -d '{}' | head -c 300; echo
echo "--- enqueue: qa3 (failing) first, then qa1, qa2, all via auto-merge"
for pair in "$N3 $T3" "$N1 $T1" "$N2 $T2"; do set -- $pair; api $2 PUT /api/v3/repos/acceptance/q/pulls/$1/auto-merge -d '{}' -o /dev/null -w "auto-merge #$1 %{http_code}\n"; done
for i in $(seq 1 30); do sleep 4; s=$(api $T1 GET "/api/v3/repos/acceptance/q/merge-queue?branch=main" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log((o.entries||[]).map(e=>"#"+e.pull_number+":"+e.state).join(" ")||"empty")})'); echo "t=$((i*4))s queue: $s"; [ "$s" = empty ] && [ $i -gt 3 ] && break; done
for n in $N1 $N2 $N3; do echo "#$n $(api $T1 GET /api/v3/repos/acceptance/q/pulls/$n | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log(o.state,"merged="+o.merged,"by",o.merged_by&&o.merged_by.login)})')"; done
echo "--- main history"; git clone -q http://qa1:$T1@127.0.0.1:8797/acceptance/q.git final 2>/dev/null; git -C final log --oneline main
echo "--- acceptance log"; curl -s $B/acceptance/repos/q/log -H "authorization: Bearer $A" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>JSON.parse(s).forEach(e=>console.log(e.agent,e.ref,e.old.slice(0,7),e.new.slice(0,7))))'
echo "--- #$N3 timeline tail"; api $T3 GET /api/v3/repos/acceptance/q/issues/$N3/timeline | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>JSON.parse(s).slice(-4).forEach(e=>console.log(e.event, e.reason||"")))'
