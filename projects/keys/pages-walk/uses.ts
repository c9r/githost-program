// A key nothing has used: the list and its page say so, and asking for the record loads nothing.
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
const list = `${REPO}/settings/keys`;
const name = `USES_${Date.now().toString(36).slice(-4).toUpperCase()}`;
await p.goto(BASE + `${list}/new`);
await p.fill("#key-name", name); await p.fill("#key-key", "made-up-value-for-a-walk"); await p.fill("#key-hosts", "api.example.com");
await p.locator("[value=named]").first().evaluate((e) => (e as HTMLInputElement).click()); await p.fill("[name=requests]", "GET /v1/**");
await p.locator(".set-foot .btn-primary").focus(); await Promise.all([p.waitForNavigation(), p.keyboard.press("Enter")]);
const at = new URL(p.url()).pathname;
console.log("saved", at);
const shot = async (n: string) => {
  if (engine === "webkit") await p.screenshot({ path: `${SHOTS}/uses-${n}-${tag}.png`, fullPage: true }); else await frame(p, `${SHOTS}/chrome-uses-${n}-${tag}.png`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(n, p.url(), "| overflow", over, "|", (await p.locator("#uses").allTextContents()).join(" ").replace(/\s+/g, " ").slice(0, 160));
};
await p.goto(BASE + list); await shot("01-list");
if (/\/keys\/\d+$/.test(at)) { await p.goto(BASE + at + "#uses"); await shot("02-key"); await p.goto(BASE + at + "?uses=1#uses"); await shot("03-asked"); }
await b.close();
