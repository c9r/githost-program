import { createRequire } from "node:module";import {readFileSync,writeFileSync} from "node:fs";
const tmp=process.env.TMPDIR!;const {webkit}=createRequire(tmp+"/pw-webkit/")(tmp+"/pw-webkit/node_modules/playwright-core");
let h=readFileSync(process.argv[2]!,"utf8");const i=h.indexOf('<section class="fm-l">');h=h.slice(0,i)+"</main></html>";h=h.replace(/<nav class="days"[\s\S]*?<\/nav>/,"");
writeFileSync(tmp+"/front/first.html",h);
const b=await webkit.connect(process.env.PROGRAM_WEBKIT);const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});await p.goto("file://"+tmp+"/front/first.html");await p.waitForTimeout(400);await p.screenshot({path:process.argv[3]!,fullPage:true});await b.close();
