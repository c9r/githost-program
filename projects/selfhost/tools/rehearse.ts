// The owner's sitting, rehearsed on a local serve of one commit, in a real browser, by the same clicks:
//   node rehearse.ts <githost checkout>     (PORT, default 8951; REHEARSE_DIR for its state and secrets)
// claim → organization githost → agent mirror, its token saved → then it serves until TERM.
// Prints each page's heading and the control used; never the claim code or a token.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");

const root = resolve(process.argv[2]!);
const { startMockIdp } = await import(join(root, "tests/signin/mock-idp.ts"));
const port = Number(process.env.PORT ?? 8951);
const base = `http://127.0.0.1:${port}`;
const dir = process.env.REHEARSE_DIR ?? join(homedir(), ".config/githost/rehearsal");
const secrets = join(dir, "secrets");
rmSync(dir, { recursive: true, force: true });
mkdirSync(secrets, { recursive: true, mode: 0o700 });

const code = randomBytes(16).toString("hex");
// githost.ai offers GitHub and Google. The serve takes a mock GitHub but not a mock Google, so the
// generic provider stands in for Google, under its name; the pages read the same.
const callback = (x: string) => `${base}/signin/${x}/callback`;
const mock = await startMockIdp({
  users: { c9r: { sub: "00u-c9r", githubId: 1001, login: "c9r", email: "c9r@claim.test" } },
  clients: {
    github: { id: "gh-client", secret: "gh-secret", redirect: callback("github") },
    google: { id: "g-client", secret: "g-secret", redirect: callback("google") },
    oidc: { id: "o-client", secret: "o-secret", redirect: callback("oidc") },
  },
});
const idp = { close: mock.close, env: { ...Object.fromEntries(Object.entries(mock.env() as Record<string, string>).filter(([k]) => !k.includes("GOOGLE"))), AUTH_OIDC_NAME: "Google" } };
const serve = spawn(process.execPath, [join(root, "scripts/serve-system.ts")], {
  cwd: root, stdio: ["ignore", "pipe", "ignore"],
  env: { ...process.env, PORT: String(port), ADMIN_CLAIM: code, GITHOST_STATE_DIR: join(dir, "state"), ...idp.env },
});
const stop = () => { serve.kill("SIGTERM"); void idp.close(); };
process.on("SIGTERM", stop); process.on("SIGINT", stop);
serve.on("exit", (c) => { console.log(`serve exited ${c}`); process.exit(c ?? 1); });
await new Promise<void>((r) => createInterface({ input: serve.stdout! }).on("line", (l) => { if (l.includes("ready")) r(); }));
console.log(`serving on ${base}`);

const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const p = await (await b.newContext()).newPage();
p.setDefaultTimeout(30_000);
/** Where we are, without a query (it may hold the claim code). */
const at = async (what: string) => console.log(`${what}: ${new URL(p.url()).pathname} "${(await p.locator("h1, h2").first().innerText()).trim()}"`);
const click = async (name: string | RegExp) => {
  const c = p.getByRole("button", { name }).or(p.getByRole("link", { name })).first();
  console.log(`  click "${(await c.innerText()).trim()}"`);
  await Promise.all([p.waitForLoadState("load"), c.click()]);
  await p.waitForLoadState("networkidle");
};
try {
  await p.goto(`${base}/join/claim?code=${code}`); await at("claim");
  console.log(`  offers: ${(await p.getByRole("button", { name: /^Continue with/ }).allInnerTexts()).map((x: string) => x.trim()).join(", ")}`);
  await click("Continue with Google");
  await click("Continue as c9r"); await at("username");
  await p.getByLabel("Username").fill("c9r");
  await click(/^Create account/); await at("after the account");
  if (p.url().includes("/join/claim")) { await click(/^Claim as/); await at("after the claim"); }

  await p.goto(`${base}/settings/sign-in`); await at("sign-in methods");
  await click("Link GitHub"); await click("Continue as c9r"); await at("after linking");
  console.log(`  says: ${(await p.locator("[role=status], .flash").first().innerText().catch(() => "nothing")).trim().replace(/\s+/g, " ")}`);

  await p.goto(`${base}/organizations/new`); await at("organization");
  await p.getByLabel("Organization name").fill("githost");
  console.log(`  base role as it comes: ${(await p.locator("label:has(input[name=base]:checked)").innerText()).trim().replace(/\s+/g, " ")}`);
  await click("Create organization"); await at("after the organization");

  await p.goto(`${base}/orgs/githost/agents?new=1`); await at("agents");
  await p.getByLabel("Login").fill("mirror");
  await click("Create agent");
  console.log(`  says: ${(await p.getByText(/is created/).first().innerText()).trim()}`);
  console.log(`  copy button: ${await p.getByRole("button", { name: "Copy token" }).count()}`);
  const shown = p.locator("#agent-token");
  const token = (await shown.evaluate((e: HTMLElement) => (e as HTMLInputElement).value ?? e.textContent ?? "")).trim();
  if (!/^\S{20,}$/.test(token)) throw new Error("the shown token doesn't read as one");
  writeFileSync(join(secrets, "githost.ai-mirror.env"), `GITHOST_MIRROR_TOKEN=${token}\n`, { mode: 0o600 });
  console.log("the mirror's token is saved; rehearsal ready, serving until TERM");
} catch (e) {
  console.log(`FAILED at ${new URL(p.url()).pathname}: ${String(e).split("\n")[0]!.replaceAll(code, "<code>")}`);
  console.log((await p.locator("main").innerText().catch(() => "")).slice(0, 600).replaceAll(code, "<code>"));
}
await b.close();
