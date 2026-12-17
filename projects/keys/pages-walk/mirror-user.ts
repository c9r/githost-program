// The mirror as a key's user, then Settings › Mirror set up with it: frames for design-head.
// node mirror-user.ts <width> <light|dark> <owner/repo> <keyNumber>
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = process.env.BASE ?? "http://127.0.0.1:8941";
const SHOTS = process.env.SHOTS ?? "shots";
const CHROME = process.env.CHROME!;
const FAKE = process.env.FAKE_KEY ?? "";
mkdirSync(SHOTS, { recursive: true });
const width = Number(process.argv[2] ?? 1440);
const scheme = (process.argv[3] ?? "light") as "light" | "dark";
const repo = process.argv[4] ?? "ines/orbit-site";
const num = process.argv[5] ?? "1";
const step = process.argv[6] ?? "all";
const tag = `${String(width)}-${scheme}`;

async function session(login = "ines"): Promise<string> {
  const jar = new Map<string, string>();
  const go = async (method: string, to: string, form?: Record<string, string>) => {
    const url = to.startsWith("http") ? to : BASE + to;
    const h: Record<string, string> = { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") };
    if (form !== undefined) { h["content-type"] = "application/x-www-form-urlencoded"; h.origin = BASE; }
    const r = await fetch(url, { method, redirect: "manual", headers: h, body: form === undefined ? null : new URLSearchParams(form).toString() });
    for (const c of r.headers.getSetCookie()) { const p = c.split(";")[0]!; jar.set(p.slice(0, p.indexOf("=")), p.slice(p.indexOf("=") + 1)); }
    return r.headers.get("location") ?? "";
  };
  const idp = await go("POST", "/signin/oidc", { intent: "signin" });
  const cb = await go("GET", `${idp}&mock_user=${login}`);
  await go("GET", cb);
  const s = jar.get("githost_session");
  if (s === undefined) throw new Error("no session: " + cb);
  return s;
}

const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: scheme });
await ctx.addCookies([{ name: "githost_session", value: await session(), url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
p.on("pageerror", (e) => console.log("pageerror", e.message));
let leaked = 0;
p.on("response", async (r) => {
  if (FAKE === "") return;
  const t = await r.text().catch(() => "");
  if (t.includes(FAKE)) { leaked++; console.log("LEAK in", r.url()); }
});
const shot = async (n: string, sel?: string) => {
  if (sel !== undefined) await p.locator(sel).first().scrollIntoViewIfNeeded();
  // The nav is sticky: a full-page picture taken scrolled shows it where the viewport was. Take the viewport
  // as someone sees it (-view), then the whole page from the top.
  await p.screenshot({ path: `${SHOTS}/chrome-mu-${n}-${tag}-view.png` });
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: `${SHOTS}/chrome-mu-${n}-${tag}.png`, fullPage: true });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(n, new URL(p.url()).pathname + new URL(p.url()).search, "| overflow", over, "|", (await p.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 600));
};
const key = `${BASE}/${repo}/settings/keys/${num}`;
const mirror = `${BASE}/${repo}/settings/mirror`;
const press = async (sel: string) => { await p.locator(sel).first().focus(); await Promise.all([p.waitForLoadState(), p.keyboard.press("Enter")]); await p.waitForTimeout(400); };

if (step === "setup") {
  const [owner, name] = repo.split("/");
  await p.goto(`${BASE}/new`);
  if (await p.locator("#repo-owner").count() > 0) await p.selectOption("#repo-owner", { label: owner! }).catch(() => undefined);
  await p.fill("#repo-name", name!);
  await p.check("input[name=visibility][value=public]");
  await Promise.all([p.waitForLoadState(), p.locator("form button[type=submit]").last().click()]);
  console.log("repo", p.url());
  await p.goto(`${BASE}/${repo}/settings/keys/new`);
  await p.fill("input[name=name]", "MIRROR_TOKEN");
  await p.fill("input[name=about]", "Pushes the public mirror to GitHub");
  await p.fill("[name=hosts]", "github.com");
  await p.check("input[name=how][value=bearer]").catch(() => undefined);
  await p.check("input[name=use][value=any]").catch(() => undefined);
  await p.fill("[name=key]", FAKE);
  await shot("00-save");
  await Promise.all([p.waitForLoadState(), p.locator("form .btn-primary").last().click()]);
  await p.waitForTimeout(500);
  console.log("saved", p.url());
}
if (step === "all" || step === "give") {
  await p.goto(mirror); await shot("01-mirror-nokey");
  await p.goto(key); await shot("02-key", "#who");
  await p.goto(`${key}?confirm=mirror#mi`); await shot("03-confirm", "#mi");
  await press("#mi button[type=submit]"); await shot("04-given", "#who");
  await p.goto(`${BASE}/${repo}/settings/keys`); await shot("05-list");
  await p.goto(mirror); await shot("06-mirror-form");
  await p.fill("#mi-remote", "github.com/ines/orbit-site");
  await press("form .btn-primary"); await p.waitForTimeout(1500);
  await p.goto(mirror); await shot("07-mirrored");
}
if (step === "keypage") {
  await p.goto(key); await shot("14-key-after", "#who");
  await p.goto(mirror); await shot("15-mirror-after");
}
if (step === "pushed") {
  await p.goto(mirror); await shot("07b-pushed");
}
if (step === "all" || step === "take") {
  await p.goto(`${key}?confirm=take-mirror#mi`); await shot("08-take-confirm", "#mi");
  await press("#mi button[type=submit]"); await shot("09-taken", "#who");
  await p.goto(mirror); await shot("10-mirror-after");
}
console.log("leaks", leaked);
await b.close();
