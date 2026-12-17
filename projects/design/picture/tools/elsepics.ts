import { createRequire } from "node:module";
const tmp=process.env.TMPDIR!;const {webkit}=createRequire(tmp+"/pw-webkit/")(tmp+"/pw-webkit/node_modules/playwright-core");
const dir=process.argv[2]!;const b=await webkit.connect(process.env.PROGRAM_WEBKIT);
for(const id of ["link","both"]){const p=await b.newPage({viewport:{width:390,height:700},deviceScaleFactor:2});
 await p.goto(`file://${dir}/pages/issues-elsewhere.html`);
 await p.evaluate((id)=>{document.querySelector("nav.days")?.remove();document.querySelector("header.top")?.remove();for(const s of document.querySelectorAll("section.ie")){if(s.id!==id)s.remove();else{s.querySelector("h2")!.remove();(s as HTMLElement).style.marginTop="0"}}},id);
 await p.waitForTimeout(300);await p.screenshot({path:`${dir}/issues-${id}-phone.png`,fullPage:true});await p.close();}
await b.close();
