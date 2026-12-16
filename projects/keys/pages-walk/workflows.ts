// "Workflows in this repository" as one of a key's users: the save page's unticked choice, the key's page
// with its row first, the confirmation, the row once given, and the list. A made-up key only.
import { mkdirSync } from "node:fs";
import { BASE, SHOTS, frame, open, session } from "./lib.ts";
mkdirSync(SHOTS, { recursive: true });
const engine = (process.argv[2] ?? "chromium") as "webkit" | "chromium";
const [width, scheme] = [Number(process.argv[3] ?? 1440), (process.argv[4] ?? "light") as "light" | "dark"];
const REPO = process.argv[5] ?? "/geo/orbit";
const tag = `${width}-${scheme}`;
const b = await open(engine);
const ctx = await b.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: scheme });
await ctx.addCookies([{ name: "githost_session", value: await session(), url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
p.on("pageerror", (e) => console.log("pageerror", e.message));
const shot = async (n: string, sel?: string) => {
  if (sel !== undefined) await p.locator(sel).first().scrollIntoViewIfNeeded();
  if (engine === "webkit") await p.screenshot({ path: `${SHOTS}/wf-${n}-${tag}.png`, fullPage: true }); else await frame(p, `${SHOTS}/chrome-wf-${n}-${tag}.png`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const leak = (await p.content()).includes("made-up-value-for-a-walk");
  console.log(n, new URL(p.url()).pathname + new URL(p.url()).search, "| overflow", over, "| leak", leak, "|", (await p.locator("#who, fieldset:has(input[name=workflows])").allTextContents()).join(" ").replace(/\s+/g, " ").slice(0, 200));
};
const list = `${REPO}/settings/keys`;
const name = `WF_${Date.now().toString(36).slice(-4).toUpperCase()}`;
await p.goto(BASE + `${list}/new`);
await shot("01-save", "input[name=workflows]");
console.log("workflows ticked at first:", await p.locator("input[name=workflows]").isChecked());
await p.fill("#key-name", name); await p.fill("#key-key", "made-up-value-for-a-walk"); await p.fill("#key-hosts", "api.example.com");
await p.locator("[value=named]").first().evaluate((e) => (e as HTMLInputElement).click()); await p.fill("[name=requests]", "GET /v1/**");
await p.locator(".set-foot .btn-primary").focus(); await Promise.all([p.waitForNavigation(), p.keyboard.press("Enter")]);
const at = new URL(p.url()).pathname;
await p.goto(BASE + at + "#who"); await shot("02-key", "#who");
await p.goto(BASE + at + "?confirm=workflows#wf"); await shot("03-confirm", "#wf");
await p.locator("#wf button[type=submit]").focus(); await Promise.all([p.waitForNavigation(), p.keyboard.press("Enter")]);
await shot("04-given", "#who");
await p.goto(BASE + list); await shot("05-list");
await b.close();
