// Every mark on each page: the name beside it, its shape, and a fingerprint of the creature drawn. usage: marks.ts <base> <path...>
import { createRequire } from "node:module"; import { createHash } from "node:crypto";
const tmp=process.env.TMPDIR!; const {webkit}=createRequire(tmp+"/pw-webkit/")(tmp+"/pw-webkit/node_modules/playwright-core");
const [base,...paths]=process.argv.slice(2); const b=await webkit.connect(process.env.PROGRAM_WEBKIT); const ctx=await b.newContext(); const p=await ctx.newPage();
const jar:string[]=[]; const keep=(r:Response)=>{for(const c of r.headers.getSetCookie())jar.push(c.split(";")[0]!)};
const s=await fetch(base+"/signin/oidc",{method:"POST",redirect:"manual",headers:{origin:base!,"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({intent:"signin"})});keep(s);
const i=await fetch(s.headers.get("location")!+"&mock_user=ines",{redirect:"manual"});const cb=await fetch(new URL(i.headers.get("location")!,base),{redirect:"manual",headers:{cookie:jar.join("; ")}});
await ctx.addCookies([{name:"githost_session",value:/githost_session=([^;]+)/.exec(cb.headers.getSetCookie().join("\n"))![1],url:base!}]);
for(const path of paths){await p.goto(base+path,{waitUntil:"networkidle"});
 const m=await p.evaluate(()=>[...document.querySelectorAll("main .mark.critter")].map(e=>({n:(e.parentElement?.getAttribute("title")||e.parentElement?.textContent||"").replace(/\s+/g," ").trim().slice(0,40),s:e.classList.contains("round")?"round":"square",w:(e as HTMLElement).style.getPropertyValue("--size"),d:(e.querySelector("svg.cr-day")?.innerHTML||"").replace(/\bcr[\w]+|#[\w-]*cr[\w-]*/g,"")})));
 const seen=new Set<string>(); for(const x of m){const k=`${x.s} ${x.w} ${createHash("sha1").update(x.d).digest("hex").slice(0,6)} ${x.n}`; if(!seen.has(k)){seen.add(k);console.log(path,k)}}}
await b.close();
