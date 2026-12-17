// Looks at the folded groups, the board moves (by tap, in WebKit) and the standing page, as ines.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const tmp = process.env.TMPDIR!, B = process.argv[2]!, out = tmp + "/front/seen";
mkdirSync(out, { recursive: true });
const { webkit } = createRequire(tmp + "/pw-webkit/")(tmp + "/pw-webkit/node_modules/playwright-core");
const jar: string[] = [];
const keep = (r: Response) => { for (const c of r.headers.getSetCookie()) jar.push(c.split(";")[0]!); };
const s = await fetch(B + "/signin/oidc", { method: "POST", redirect: "manual", headers: { origin: B, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ intent: "signin" }) });
keep(s);
const i = await fetch(s.headers.get("location")! + "&mock_user=ines", { redirect: "manual" });
const cb = await fetch(new URL(i.headers.get("location")!, B), { redirect: "manual", headers: { cookie: jar.join("; ") } });
const v = /githost_session=([^;]+)/.exec(cb.headers.getSetCookie().join("\n"))![1];

const post=async(u:string,f:Record<string,string>)=>{const r=await fetch(B+u,{method:"POST",redirect:"manual",headers:{origin:B,cookie:"githost_session="+v,"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams(f)});console.log("post",f.name,r.status);};
const P={"perm-contents":"write","perm-pull_requests":"write","perm-issues":"write","perm-checks":"write","perm-actions":"write","perm-repository_hooks":"write","perm-administration":"write","perm-metadata":"read"};
await post("/settings/tokens",{action:"create",name:"phone setup",access:"fine-grained",repositories:"all",org:"geo",expires:"90",checked:"1",...P});
await post("/settings/tokens",{action:"create",name:"release bot",access:"fine-grained",repositories:"selected",repos:"geo/orbit\ngeo/atlas",expires:"7","perm-contents":"write","perm-metadata":"read"});
await post("/settings/tokens",{action:"create",name:"laptop",access:"full",expires:"30"});
const b = await webkit.connect(process.env.PROGRAM_WEBKIT);
for (const [w, c] of [[390, "light"],[1440, "light"],[390,"dark"]] as const) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: c, hasTouch: true });
  await ctx.addCookies([{ name: "githost_session", value: v, url: B }]);
  const p = await ctx.newPage();
  for (const [n,u] of [["tokens","/settings/tokens"],["connections","/settings/connections"],["home","/"],["table","/geo/orbit/projects?layout=table&group=state"],["orgtokens","/settings/tokens?new=1"]] as const) {
    const r = await p.goto(B+u); await p.waitForTimeout(1200);
    await p.screenshot({ path: `${out}/${n}-${w}-${c}.png`, fullPage: true });
    console.log(n, w, c, r!.status(), "overflow", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    if (n==="tokens") { const d=p.locator("details.token-can summary").first(); if(await d.count()){await d.tap();await p.waitForTimeout(300);await p.screenshot({path:`${out}/tokens-open-${w}-${c}.png`,fullPage:true});} else console.log("no details"); }
  }
  await ctx.close();
}
await b.close();
