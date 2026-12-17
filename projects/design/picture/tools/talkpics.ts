import { createRequire } from "node:module";
const tmp=process.env.TMPDIR!;const {webkit}=createRequire(tmp+"/pw-webkit/")(tmp+"/pw-webkit/node_modules/playwright-core");
const dir=process.argv[2]!;const b=await webkit.connect(process.env.PROGRAM_WEBKIT);
for(const [n,h1,out] of [[1,"What do you have in mind?","talk-start-phone.png"],[2,"Talk it through first","talk-after-phone.png"]] as const){
 const p=await b.newPage({viewport:{width:390,height:700},deviceScaleFactor:2});
 await p.goto(`file://${dir}/pages/talk.html`);
 await p.evaluate(([n,h1])=>{document.querySelector("nav.days")?.remove();document.querySelector("main h1, h1")!.textContent=h1 as string;
  [...document.querySelectorAll("section")].forEach((s,i)=>{if(i!==(n as number)-1)s.remove();else{s.querySelector("h2")!.remove();s.querySelector(".cap")!.remove();(s as HTMLElement).style.marginTop="1.25rem"}});
  if(n===1){const l=document.querySelector("label")!;const t=l.querySelector("textarea")!;t.setAttribute("aria-label",h1 as string);l.replaceChildren(t);t.style.marginTop='0';(l.parentElement as HTMLElement).style.marginTop='0';}
  for(const x of document.querySelectorAll("button"))if(x.textContent==="Open in the Claude app")x.remove();
 },[n,h1]);
 await p.waitForTimeout(400);await p.screenshot({path:`${dir}/${out}`,fullPage:true});await p.close();}
await b.close();
