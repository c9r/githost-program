import { BASE, SHOTS, frame, open, session } from "./lib.ts";
const width = Number(process.argv[2] ?? 390);
const b = await open("chromium");
const ctx = await b.newContext({ viewport: { width, height: width < 600 ? 844 : 900 } });
await ctx.addCookies([{ name: "githost_session", value: await session(), url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
const key = process.argv[3] ?? "/geo/orbit/settings/keys/1";
await p.goto(BASE + key + "?confirm=take-workflows#wf");
if (await p.locator("#wf button[type=submit]").count() > 0) { await p.locator("#wf button[type=submit]").focus(); await Promise.all([p.waitForNavigation(), p.keyboard.press("Enter")]); }
await p.locator("#who").scrollIntoViewIfNeeded();
await frame(p, `${SHOTS}/chrome-wf-06-taken-${width}-light.png`);
console.log((await p.locator("#who").innerText()).replace(/\s+/g, " ").slice(0, 300));
await b.close();
