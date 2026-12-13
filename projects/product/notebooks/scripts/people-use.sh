#!/bin/bash
# People page use pass: an org with an owner, a team member, a member's agent, and an outside reader.
set -u
G=${GITHOST_CHECKOUT:?set GITHOST_CHECKOUT to your githost checkout}
H=$TMPDIR/use/qui; B=http://127.0.0.1:28731; A=prodtok
rm -rf $H/state; mkdir -p $H/state $H/shots
cd $G
PORT=28731 ACCEPTANCE_TOKEN=$A GITHOST_STATE_DIR=$H/state GITHOST_RUNNER_ALLOW_UNISOLATED=1 node scripts/serve.mjs > $H/serve4.log 2>&1 &
SP=$!; trap 'kill $SP 2>/dev/null' EXIT
for i in $(seq 1 240); do grep -q ready $H/serve4.log && break; sleep 1; done; grep -m1 ready $H/serve4.log || exit 1
j() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const o=JSON.parse(s);console.log(eval("o"+process.argv[1]))}catch(e){console.log("RAW",s.slice(0,300))}})' "$1"; }
api() { local tok=$1 m=$2 p=$3; shift 3; curl -s -X $m "$B$p" -H "authorization: Bearer $tok" -H 'content-type: application/json' -H 'accept: application/vnd.github+json' "$@"; }
human() { api $A POST /api/principals -d "{\"name\":\"$1\",\"kind\":\"human\"}" | j .token; }
TO=$(human olive); TM=$(human mia); TX=$(human omar); TN=$(human nell)
echo "org: $(api $TO POST /api/orgs -d '{"login":"lab"}' | head -c 200)"
echo "repo: $(api $TO POST /api/v3/orgs/lab/repos -d '{"name":"site"}' | j .full_name)"
for who in mia nell; do echo "invite $who: $(api $TO PUT /api/v3/orgs/lab/memberships/$who -d '{"role":"member"}' | j .state)"; done
echo "mia accepts: $(api $TM PATCH /api/v3/user/memberships/orgs/lab -d '{"state":"active"}' | j .state)"
TN2=$TN; echo "nell accepts: $(api $TN PATCH /api/v3/user/memberships/orgs/lab -d '{"state":"active"}' | j .state)"
echo "team: $(api $TO POST /api/v3/orgs/lab/teams -d '{"name":"release"}' | j .slug)"
echo "mia in team: $(api $TO PUT /api/v3/orgs/lab/teams/release/memberships/mia -d '{}' | head -c 120)"
api $TO PUT /api/v3/orgs/lab/teams/release/repos/lab/site -d '{"permission":"maintain"}' -o /dev/null -w "team grant %{http_code}\n"
echo "mia's agent: $(api $TM POST /api/v3/user/agents -d '{"login":"mia-builder","name":"Builder"}' | j .login)"
echo "agent direct write: $(api $TO PUT /api/v3/repos/lab/site/collaborators/mia-builder -d '{"permission":"push"}' -w ' %{http_code}' | tail -c 200)"
INV=$(api $TM GET /api/v3/users/mia-builder/repository_invitations | j '[0]?.id'); echo "agent inv $INV"; [ "$INV" != undefined ] && api $TM PATCH /api/v3/users/mia-builder/repository_invitations/$INV -o /dev/null -w "agent accepts %{http_code}\n"
echo "omar direct read: $(api $TO PUT /api/v3/repos/lab/site/collaborators/omar -d '{"permission":"pull"}' -w ' %{http_code}' | tail -c 120)"
INV=$(api $TX GET /api/v3/user/repository_invitations | j '[0].id'); api $TX PATCH /api/v3/user/repository_invitations/$INV -o /dev/null -w "omar accepts %{http_code}\n"
for t in "olive $TO" "omar $TX" "nell $TN"; do set -- $t; echo "=== API as $1"; api $2 GET "/api/v3/repos/lab/site/collaborators" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);if(!Array.isArray(o))return console.log(s.slice(0,300));for(const c of o)console.log(c.login,c.type,c.role_name,JSON.stringify(c.sources),c.agent_owner?"owner="+c.agent_owner.login:"")})'; done
echo "=== anonymous"; curl -s -o /dev/null -w "%{http_code}\n" $B/api/v3/repos/lab/site/collaborators
sess() { curl -s -X POST $B/api/session -H 'content-type: application/json' -d "{\"name\":\"$1\",\"token\":\"$2\"}" | j .session; }
export BASE=$B OUT=$H/shots SO=$(sess olive $TO) SX=$(sess omar $TX) SN=$(sess nell $TN)
cd $H; node -e '
const { chromium } = require("playwright-core"); const fs=require("fs");
(async()=>{ const b=await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
for (const [who,ck,w,sc] of [["olive",process.env.SO,1440,"light"],["omar",process.env.SX,1440,"light"],["nell",process.env.SN,1440,"light"],["olive",process.env.SO,390,"dark"]]) {
const ctx=await b.newContext({viewport:{width:w,height:1000},colorScheme:sc}); await ctx.addCookies([{name:"githost_session",value:ck,url:process.env.BASE}]);
const p=await ctx.newPage(); const cdp=await ctx.newCDPSession(p);
for (const [n,path] of [["code","/lab/site"],["people","/lab/site/people"]]) {
const r=await p.goto(process.env.BASE+path); await p.waitForTimeout(500);
const h=await p.evaluate(()=>document.documentElement.scrollHeight); await p.setViewportSize({width:w,height:Math.min(h,2600)}); await p.waitForTimeout(300);
const d=await new Promise(async res=>{cdp.once("Page.screencastFrame",async f=>{await cdp.send("Page.screencastFrameAck",{sessionId:f.sessionId});res(f.data)}); await cdp.send("Page.startScreencast",{format:"png",maxWidth:w,maxHeight:2600})});
await cdp.send("Page.stopScreencast"); fs.writeFileSync(`${process.env.OUT}/people-${who}-${n}-${w}${sc==="dark"?"d":""}.png`,Buffer.from(d,"base64"));
let t=await p.locator("main").innerText(); if(n==="code"){const i=t.indexOf("Who has access"); t=i<0?"(no Who has access)":t.slice(i,i+400);} else t=t.slice(0,1200);
console.log(`== ${who} ${n} ${w} ${r.status()} ${p.url()}\n${t.replace(/\n+/g," | ")}`); await p.setViewportSize({width:w,height:1000}); }
await ctx.close(); }
await b.close(); })();'
