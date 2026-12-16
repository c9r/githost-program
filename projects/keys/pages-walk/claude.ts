// Walk Where agents run's Claude key as ines: none, each refusal, saved, replace, remove; screenshots,
// and every answer searched for the made-up keys.
import { mkdirSync } from "node:fs";
import { BASE, SHOTS, frame, open, session } from "./lib.ts";
mkdirSync(SHOTS, { recursive: true });
const engine = (process.argv[2] ?? "webkit") as "webkit" | "chromium";
const [width, scheme] = [Number(process.argv[3] ?? 1440), (process.argv[4] ?? "light") as "light" | "dark"];
const PAGE = process.argv[5] ?? "/settings/runners";
const tag = `${PAGE.includes("orgs") ? "org-" : ""}${width}-${scheme}`;
const KEYS = { sub: "sk-ant-oat01-made-up-sub", bad: "sk-ant-stand-in-bad-made-up", away: "sk-ant-stand-in-away-made-up", ok: "sk-ant-stand-in-ok-made-up", ok2: "sk-ant-stand-in-ok-made-up-two" };
const b = await open(engine);
const ctx = await b.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: scheme });
await ctx.addCookies([{ name: "githost_session", value: await session(), url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
let leaks = 0, checks = 0; const waits: Promise<unknown>[] = [];
p.on("response", (r) => waits.push((async () => { const all = r.url() + JSON.stringify(r.headers()) + (await r.text().catch(() => "")); checks++; for (const k of Object.values(KEYS)) if (all.includes(k.slice(0, 22)) && all.includes(k)) { leaks++; console.log("LEAK", r.url()); } })()));
p.on("pageerror", (e) => console.log("pageerror", e.message));
const shot = async (name: string) => {
  if (engine === "webkit") await p.screenshot({ path: `${SHOTS}/claude-${name}-${tag}.png`, fullPage: true }); else await frame(p, `${SHOTS}/chrome-claude-${name}-${tag}.png`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const f = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + "#" + a.id : ""; });
  const typed = await p.evaluate(() => [...document.querySelectorAll<HTMLInputElement>("#claude-key")].map((i) => [i.value.length, i.type, getComputedStyle(i).getPropertyValue("-webkit-text-security")]));
  console.log(name, "|", new URL(p.url()).pathname + new URL(p.url()).search, "| overflow", over, "| focus", f, "| field", JSON.stringify(typed), "|", (await p.locator("#claude .key-why, #claude .ck-away").allTextContents()).join(" / "));
};
const submit = async (sel: string) => { await p.locator(sel).first().focus(); await Promise.all([p.waitForNavigation(), p.keyboard.press("Enter")]); };
const give = async (k: string) => { await p.fill("#claude-key", k); await submit('#claude button[value="claude-key"]'); };
await p.goto(BASE + PAGE);
if ((await p.locator("#claude").count()) === 0) { console.log("no On githost section: containers off?"); process.exit(1); }
if ((await p.locator("#claude-key").count()) === 0) { await p.goto(BASE + PAGE + "?confirm=claude-remove"); await submit("#claude .confirm button[type=submit]"); }
await shot("01-none");
await give(KEYS.sub); await shot("02-subscription");
await give(KEYS.bad); await shot("03-refused");
await give(KEYS.away); await shot("04-away");
await give(KEYS.ok); await shot("05-saved");
await p.goto(BASE + PAGE + "?claude=replace#claude"); await shot("06-replace");
await give(KEYS.ok2); await shot("07-replaced");
await p.goto(BASE + PAGE + "?confirm=claude-remove#claude"); await shot("08-remove");
await submit("#claude .confirm button[type=submit]"); await shot("09-removed");
await Promise.all(waits);
console.log(`responses searched ${checks}, leaks ${leaks}`);
await b.close();
