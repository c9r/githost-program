// Settings › Mirror with no mirror: the form, a refusal shown in place, and keyboard focus.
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
  if (engine === "webkit") await p.screenshot({ path: `${SHOTS}/mi-${n}-${tag}.png`, fullPage: true }); else await frame(p, `${SHOTS}/chrome-mi-${n}-${tag}.png`);
  const m = await p.evaluate(() => ({ inner: innerWidth, client: document.documentElement.clientWidth, body: document.body.getBoundingClientRect().width, right: Math.max(...[...document.querySelectorAll("body *")].map((e) => e.getBoundingClientRect().right)) }));
  const png = engine === "webkit" ? null : (await import("node:fs")).readFileSync(`${SHOTS}/chrome-mi-${n}-${tag}.png`);
  console.log("measure", JSON.stringify(m), "frame", png === null ? "-" : `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(n, new URL(p.url()).pathname, "| overflow", over, "|", (await p.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 400));
};
const r = await p.goto(BASE + REPO + "/settings/mirror"); console.log("status", r?.status());
await shot("01-none");
if (await p.locator("#mi-remote").count()) {
  await p.fill("#mi-remote", "not a place");
  await p.locator("form .btn-primary").first().focus();
  await Promise.all([p.waitForLoadState(), p.keyboard.press("Enter")]);
  await p.waitForTimeout(500);
  await shot("02-refused", "#mi-remote");
}
await b.close();
