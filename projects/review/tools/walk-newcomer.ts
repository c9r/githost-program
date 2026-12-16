// GITHOST=<dir> node walk-newcomer.ts <workdir from serve-fresh> <outdir> <theme.width> <user>
// A brand-new person's first minutes, as they'd click: the front page, Get started, sign in with
// GitHub (the mock IdP's consent page), choose a username, Home, then a first repository. One
// screencast frame per screen (reduced motion, so the front page's animation lets a frame settle),
// named in order, and a line per step with the URL, how long it took, the h1, and what can be clicked.
import { join, resolve } from "node:path";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const [workArg, outArg, view, user] = process.argv.slice(2);
const root = resolve(process.env.GITHOST ?? "githost");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const { chromium } = await import(join(root, "node_modules/playwright-core/index.mjs"));
const { capture } = await import(join(root, "tests/ui/capture.ts"));
const BASE = readFileSync(join(resolve(workArg), "base.txt"), "utf8").trim();
const [theme, w] = view.split(".");
const br = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const ctx = await br.newContext({ viewport: { width: Number(w), height: Number(w) < 600 ? 844 : 900 }, colorScheme: theme, reducedMotion: "reduce" });
const page = await ctx.newPage();
const errs: string[] = [];
page.on("console", (m: any) => m.type() === "error" && errs.push(m.text()));
page.on("pageerror", (e: any) => errs.push(String(e)));
let n = 0;
let t0 = Date.now();
async function shot(label: string) {
  await page.waitForLoadState("networkidle").catch(() => {});
  const ms = Date.now() - t0;
  const info = await page.evaluate(() => ({
    h1: [...document.querySelectorAll("h1")].map((h) => h.textContent!.trim().replace(/\s+/g, " ").slice(0, 80)),
    act: [...document.querySelectorAll("main a, main button, main input, main select, main textarea")]
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .map((e) => { const el = e as HTMLInputElement; return `${e.tagName.toLowerCase()}${el.type && e.tagName !== "A" ? `[${el.type}]` : ""}${el.name ? `(${el.name})` : ""}:${(el.innerText || el.value || el.placeholder || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)}` })
      .slice(0, 25),
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
  }));
  const name = `${String(++n).padStart(2, "0")}-${label}.${view}.png`;
  writeFileSync(join(out, name), await capture(page, { full: true }));
  console.log(`[${view}] ${name} ${page.url().replace(BASE, "")} ${ms}ms h1=${JSON.stringify(info.h1)}${info.sw > info.cw ? ` OVERFLOW ${info.sw}>${info.cw}` : ""}${errs.length ? " ERR " + errs.splice(0).join(" | ").slice(0, 200) : ""}`);
  console.log(`    can click: ${info.act.join(" · ")}`);
}
const step = async (f: () => Promise<unknown>) => { t0 = Date.now(); await f(); };
try {
  await step(() => page.goto(BASE + "/"));
  await shot("front");
  await step(() => page.locator("main").getByRole("link", { name: /get started/i }).locator("visible=true").first().click());
  await shot("get-started");
  await step(() => page.getByRole("button", { name: /github/i }).or(page.getByRole("link", { name: /github/i })).first().click());
  await shot("provider");
  await step(() => page.getByRole("button", { name: new RegExp(`continue as ${user}$`, "i") }).click());
  await shot("after-provider");
  const field = page.locator("main input[type=text], main input:not([type])").first();
  if (await field.count()) {
    await field.fill(user);
    await shot("username-filled");
    await step(() => page.locator("main form button[type=submit], main form button:not([type])").first().click());
    await shot("home");
  }
  // The first repository: whatever Home offers first, else the "+" menu's New repository, else /new.
  const offer = page.locator("main").getByRole("link", { name: /(new|create).{0,12}repositor/i }).locator("visible=true").first();
  if (await offer.count()) await step(() => offer.click());
  else { console.log("    (Home offers no way to a repository: going to /new)"); await step(() => page.goto(BASE + "/new")); }
  await shot("new-repository");
  const nameField = page.locator("main input[name=name], main input#name").first();
  if (await nameField.count()) {
    await nameField.fill("first-steps");
    await shot("new-repository-filled");
    await step(() => page.locator("main form button[type=submit]").last().click());
    await shot("first-repository");
  } else console.log("    no name field on the new-repository page");
} catch (e) {
  console.log(`STOPPED at step ${n + 1}: ${(e as Error).message.split("\n")[0]}`);
  await shot("stopped").catch(() => {});
} finally {
  await br.close();
}
