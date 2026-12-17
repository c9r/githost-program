// Frames side by side in one picture: node sheet.ts <out.jpg> <width of each> <frame.jpg ...>
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");
const [out, w, ...files] = process.argv.slice(2) as [string, string, ...string[]];
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const p = await (await b.newContext({ viewport: { width: (Number(w) + 12) * files.length, height: Math.ceil((Number(w) * 844) / 390) } })).newPage();
await p.setContent(`<body style="margin:0;display:flex;gap:12px;background:#999">${files.map((f) => `<img style="width:${w}px;height:auto;align-self:start" src="data:image/jpeg;base64,${readFileSync(f).toString("base64")}">`).join("")}`);
await p.waitForTimeout(400);
const { data } = await (await p.context().newCDPSession(p)).send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
writeFileSync(out, Buffer.from(data, "base64"));
await b.close();
