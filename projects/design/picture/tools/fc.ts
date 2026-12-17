import { createRequire } from "node:module";
const tmp=process.env.TMPDIR!;const {webkit}=createRequire(tmp+"/pw-webkit/")(tmp+"/pw-webkit/node_modules/playwright-core");
const b=await webkit.connect(process.env.PROGRAM_WEBKIT);
for(const w of [1440,390]){const p=await b.newPage({viewport:{width:w,height:900}});await p.goto("file://"+process.argv[2]);await p.waitForTimeout(400);
for(const s of process.argv.slice(3)){await p.locator(s).first().screenshot({path:`${tmp}/front/fc-${w}-${s.replace(/\W/g,"")}.png`});}}
await b.close();
