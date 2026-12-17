// Codespaces secrets at the three levels: frames for design-head, and a check that no response carries the value.
// node cs.ts <width> <light|dark> <login> <owner/repo> <org>
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = process.env.BASE ?? "http://127.0.0.1:8941";
const SHOTS = process.env.SHOTS ?? "shots";
const CHROME = process.env.CHROME!;
const FAKE = "sk-ant-stand-in-cswalk-" + "7f3a9c";
mkdirSync(SHOTS, { recursive: true });
const width = Number(process.argv[2] ?? 1440);
const scheme = (process.argv[3] ?? "light") as "light" | "dark";
const login = process.argv[4] ?? "ines";
const repo = process.argv[5] ?? "ines/orbit-site";
const org = process.argv[6] ?? "";
const tag = `${String(width)}-${scheme}`;

async function session(): Promise<string> {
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
p.on("response", async (r) => {
  const t = await r.text().catch(() => "");
  if (t.includes(FAKE)) console.log("LEAK in", r.url());
  if (r.url().includes(FAKE)) console.log("LEAK in url", r.url());
});
const shot = async (n: string) => {
  await p.screenshot({ path: `${SHOTS}/cs-${n}-${tag}-view.png` });
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: `${SHOTS}/cs-${n}-${tag}.png`, fullPage: true });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(n, p.url().replace(BASE, ""), "| overflow", over, "|", (await p.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 500));
};
const submit = async () => { await Promise.all([p.waitForLoadState(), p.locator("form .btn-primary").last().click()]); await p.waitForTimeout(400); };

if ((await p.goto(`${BASE}/${repo}`))?.status() === 404) {
  await p.goto(`${BASE}/new`);
  await p.fill("#repo-name", repo.split("/")[1]!);
  await Promise.all([p.waitForLoadState(), p.locator("form button[type=submit]").last().click()]);
  console.log("repo", p.url());
}
const user = `${BASE}/settings/codespaces`;
if (process.env.ONLY_ORG === undefined) {
await p.goto(user); await shot("01-user-empty");
await p.goto(`${user}?new=1`);
await p.fill("#cs-name", "anthropic_api_key");
await p.fill("#cs-value", FAKE);
await p.fill("#cs-repos", repo);
await shot("02-user-new");
await submit(); await shot("03-user-saved");
await p.goto(`${user}?new=1`);
await p.fill("#cs-name", "DELIVERIES_TOKEN");
await p.fill("#cs-value", FAKE);
await p.check("input[name=limited][value='1']");
await p.fill("[name=hosts]", "api.example.com");
await p.check("input[name=use][value=any]");
await shot("04-user-where");
await submit(); await shot("05-user-two");
// A refusal: a name taken, the value asked again, never refilled.
await p.goto(`${user}?new=1`);
await p.fill("#cs-name", "ANTHROPIC_API_KEY");
await p.fill("#cs-value", FAKE);
await submit(); await shot("06-user-refused");
await p.goto(`${user}?name=ANTHROPIC_API_KEY`); await shot("07-user-update");
await p.goto(`${user}?confirm=delete&name=DELIVERIES_TOKEN`); await shot("08-user-delete");

const r = `${BASE}/${repo}/settings/secrets/codespaces`;
await p.goto(`${r}?new=1`);
await p.fill("#cs-name", "DEPLOY_TOKEN");
await p.fill("#cs-value", FAKE);
await submit(); await shot("10-repo");
}
if (org !== "") {
  if ((await p.goto(`${BASE}/${org}`))?.status() === 404) {
    await p.goto(`${BASE}/organizations/new`);
    await p.fill("#org-login", org);
    await Promise.all([p.waitForLoadState(), p.locator("form button[type=submit]").last().click()]);
    console.log("org", p.url());
  }
  const o = `${BASE}/orgs/${org}/settings/secrets/codespaces`;
  await p.goto(`${o}?new=1`);
  await p.fill("#cs-name", "NPM_TOKEN");
  await p.fill("#cs-value", FAKE);
  await p.check("input[name=visibility][value=selected]");
  await p.fill("#cs-repos", process.env.ORG_REPO ?? "");
  await shot("20-org-new");
  await submit(); await shot("21-org");
}
await b.close();
