#!/bin/bash
# V3 use pass: two agents change one file on two branches; a rule file changes on main.
set -u
G=${GITHOST_CHECKOUT:?set GITHOST_CHECKOUT to your githost checkout}
H=$TMPDIR/use/qui; B=http://127.0.0.1:28731; A=prodtok
rm -rf $H/state $H/v3; mkdir -p $H/state $H/v3 $H/shots
cd $G
PORT=28731 ACCEPTANCE_TOKEN=$A GITHOST_STATE_DIR=$H/state GITHOST_RUNNER_ALLOW_UNISOLATED=1 node scripts/serve.mjs > $H/serve3.log 2>&1 &
SP=$!; trap 'kill $SP 2>/dev/null' EXIT
for i in $(seq 1 240); do grep -q ready $H/serve3.log && break; sleep 1; done; grep -m1 ready $H/serve3.log || exit 1
cd $H/v3
j() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log(eval("o"+process.argv[1]))})' "$1"; }
api() { local tok=$1 m=$2 p=$3; shift 3; curl -s -X $m "$B$p" -H "authorization: Bearer $tok" -H 'content-type: application/json' -H 'accept: application/vnd.github+json' "$@"; }
mk() { curl -s -X POST $B/acceptance/agents -H "authorization: Bearer $A" -H 'content-type: application/json' -d "{\"name\":\"$1\"}" | j .token; }
T1=$(mk ova); T2=$(mk ovb)
curl -s -X POST $B/acceptance/repos -H "authorization: Bearer $A" -H 'content-type: application/json' -d '{"name":"ov","writers":["ova","ovb"],"readers":[]}'; echo
g() { git -c http.proxy= -c user.name=$1 -c user.email=$1@x "${@:2}"; }
U() { echo "http://$1:$2@127.0.0.1:28731/acceptance/ov.git"; }
git init -q -b main s && cd s; mkdir src; printf 'a\nb\nc\n' > src/geo.ts; echo rules > AGENTS.md; echo x > other.ts; g ova add -A; g ova commit -qm base; g ova push -q $(U ova $T1) main; cd ..
git clone -q $(U ova $T1) a; git clone -q $(U ovb $T2) b
cd a; git checkout -q -b fix/geo; echo A >> src/geo.ts; g ova commit -qam "ova: geo"; echo "=== ova push (first)"; g ova push origin fix/geo 2>&1 | grep -i remote; cd ..
sleep 4
cd b; git checkout -q -b feat/geo; echo B >> src/geo.ts; echo y >> other.ts; g ovb commit -qam "ovb: geo"; echo "=== ovb push (second)"; g ovb push origin feat/geo 2>&1 | grep -i remote | tee ../ovb-remote.txt; cd ..
L=$(grep -o "http://[^ ]*" ovb-remote.txt | tail -1); echo "link $L"; curl -s -o /dev/null -w "link (as ovb, cookie-less, bearer) %{http_code} %{content_type}\n" -H "authorization: Bearer $T2" "$L"
sleep 4
N=$(api $T2 POST /api/v3/repos/acceptance/ov/pulls -d '{"title":"ovb geo","head":"feat/geo","base":"main"}' | j .number); echo "PR $N"
echo "=== ova pushes again"; cd a; echo A2 >> src/geo.ts; g ova commit -qam "ova: geo 2"; g ova push origin fix/geo 2>&1 | grep -i remote; cd ..
sleep 4
echo "=== overlaps ?ref=refs/heads/fix/geo"; api $T1 GET "/api/v3/repos/acceptance/ov/overlaps?ref=refs/heads/fix/geo"; echo
echo "=== overlaps ?path=src/geo.ts"; api $T1 GET "/api/v3/repos/acceptance/ov/overlaps?path=src/geo.ts"; echo
echo "=== ova notifications"; api $T1 GET /api/v3/notifications | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{for(const n of JSON.parse(s))console.log(n.reason,"|",n.subject&&n.subject.title,"|",n.subject&&n.subject.url)})'
echo "=== ovb notifications"; api $T2 GET /api/v3/notifications | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{for(const n of JSON.parse(s))console.log(n.reason,"|",n.subject&&n.subject.title,"|",n.subject&&n.subject.url)})'
echo "=== AGENTS.md changes on main"; cd s; git pull -q $(U ova $T1) main; echo "new rule" >> AGENTS.md; g ova commit -qam "rules: new"; g ova push -q $(U ova $T1) main 2>&1 | grep -i remote; cd ..
sleep 6
echo "=== ovb notifications after"; api $T2 GET /api/v3/notifications | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{for(const n of JSON.parse(s))console.log(n.reason,"|",n.subject&&n.subject.title,"|",n.subject&&n.subject.type)})'
echo "=== events"; api $A GET /api/repos/ov/events 2>/dev/null | head -c 2000; echo
S2=$(curl -s -X POST $B/api/session -H 'content-type: application/json' -d "{\"name\":\"ovb\",\"token\":\"$T2\"}" | j .session)
cd $H; BASE=$B OUT=$H/shots S=$S2 N=$N node -e '
const { chromium } = require("playwright-core"); const fs=require("fs");
(async()=>{ const b=await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
for (const [w,sc] of [[1440,"light"],[390,"dark"]]) {
const ctx=await b.newContext({viewport:{width:w,height:1000},colorScheme:sc}); await ctx.addCookies([{name:"githost_session",value:process.env.S,url:process.env.BASE}]);
const p=await ctx.newPage(); const cdp=await ctx.newCDPSession(p); await p.goto(process.env.BASE+"/acceptance/ov/pull/"+process.env.N); await p.waitForTimeout(500);
const h=await p.evaluate(()=>document.documentElement.scrollHeight); await p.setViewportSize({width:w,height:Math.min(h,2600)}); await p.waitForTimeout(300);
const d=await new Promise(async r=>{cdp.once("Page.screencastFrame",async f=>{await cdp.send("Page.screencastFrameAck",{sessionId:f.sessionId});r(f.data)}); await cdp.send("Page.startScreencast",{format:"png",maxWidth:w,maxHeight:2600})});
fs.writeFileSync(process.env.OUT+"/v3-pr-"+w+".png",Buffer.from(d,"base64"));
const t=await p.locator("main").innerText(); const i=t.indexOf("Also changing"); console.log("PR page",w,":",i<0?"(no overlap row)":t.slice(i,i+300).replace(/\n+/g," | ")); await ctx.close(); }
await b.close(); })();'
cd $H/v3
echo "=== merge ovb PR, then overlaps"; api $T2 PUT /api/v3/repos/acceptance/ov/pulls/$N/merge -d '{}' | head -c 200; echo; sleep 4
api $T1 GET "/api/v3/repos/acceptance/ov/overlaps?path=src/geo.ts"; echo
