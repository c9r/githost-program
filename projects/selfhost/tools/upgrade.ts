// The live instance's history, in small: an owner claims on an older commit and makes a token, then a
// newer commit starts on the same state, and the owner goes on from there in a real browser.
//   node upgrade.ts <older checkout> <newer checkout>     (PORT 8952; state under REHEARSE_DIR)
// THEN=<script> runs that script against the newer serve before it ends (live-proof.ts). Prints pages and statuses; never a token or the claim code.
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");
const [older, newer] = process.argv.slice(2).map((p) => resolve(p)) as [string, string];
const tools = process.env.SYNC_TOOLS ?? dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT ?? 8952), base = `http://127.0.0.1:${port}`;
const dir = process.env.REHEARSE_DIR ?? join(homedir(), ".config/githost/rehearsal-upgrade");
const secrets = join(dir, "secrets");
rmSync(dir, { recursive: true, force: true });
mkdirSync(secrets, { recursive: true, mode: 0o700 });
const { startMockIdp } = await import(join(newer, "tests/signin/mock-idp.ts"));
const cb = (x: string) => `${base}/signin/${x}/callback`;
const mock = await startMockIdp({
  users: { c9r: { sub: "00u-c9r", githubId: 1001, login: "c9r", email: "c9r@claim.test" } },
  clients: { github: { id: "gh", secret: "gh-secret", redirect: cb("github") }, google: { id: "g", secret: "g-secret", redirect: cb("google") }, oidc: { id: "o", secret: "o-secret", redirect: cb("oidc") } },
});
const idp = Object.fromEntries(Object.entries(mock.env() as Record<string, string>).filter(([k]) => k.startsWith("AUTH_GITHUB")));
const code = randomBytes(16).toString("hex"), acceptance = randomBytes(32).toString("hex");
writeFileSync(join(secrets, "githost-system.env"), `ACCEPTANCE_TOKEN=${acceptance}\n`, { mode: 0o600 });
let child: ChildProcess | undefined;
// A deploy keeps its keys; a local serve makes new ones each start. So each side runs a copy of its
// own serve-system.ts that keeps the first start's keys, adding only names the newer code adds.
const copy = (root: string) => join(root, "scripts/serve-system-kept.ts");
for (const root of [older, newer]) {
  const from = readFileSync(join(root, "scripts/serve-system.ts"), "utf8"), line = "const keys = makeKeys();";
  if (from.split(line).length !== 2) throw new Error(`${root}: serve-system.ts makes its keys another way`);
  const keys = JSON.stringify(join(secrets, "keys.json"));
  writeFileSync(copy(root), `import * as keepFs from "node:fs";\n` + from.replace(line, `const keys = (() => { const fresh = makeKeys(); const kept = keepFs.existsSync(${keys}) ? JSON.parse(keepFs.readFileSync(${keys}, "utf8")) : undefined; const all = kept === undefined ? fresh : { ...fresh, ...kept, shared: { ...fresh.shared, ...kept.shared } }; keepFs.writeFileSync(${keys}, JSON.stringify(all), { mode: 0o600 }); return all as typeof fresh; })();`));
}
process.on("exit", () => { for (const root of [older, newer]) rmSync(copy(root), { force: true }); });
const serve = (root: string) => new Promise<void>((ready, fail) => {
  child = spawn(process.execPath, [copy(root)], { cwd: root, stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, PORT: String(port), ADMIN_CLAIM: code, ACCEPTANCE_TOKEN: acceptance, GITHOST_STATE_DIR: join(dir, "state"), ...idp } });
  child.once("exit", (c) => fail(new Error(`serve exited ${c}`)));
  createInterface({ input: child.stdout! }).on("line", (l) => { if (l.includes("ready")) ready(); });
});
const end = () => new Promise<void>((r) => { child!.removeAllListeners("exit"); child!.once("exit", () => r()); child!.kill("SIGTERM"); });
process.on("SIGTERM", () => { void end().then(() => process.exit(0)); });
const sha = (root: string) => execFileSync("git", ["-C", root, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const person = async () => { const p = await (await b.newContext()).newPage(); p.setDefaultTimeout(60_000); return p; };
let p = await person();
const at = async (what: string) => console.log(`${what}: ${new URL(p.url()).pathname} "${(await p.locator("h1, h2").first().innerText()).trim()}"`);
const click = async (name: string | RegExp) => { await Promise.all([p.waitForLoadState("load"), p.getByRole("button", { name }).or(p.getByRole("link", { name })).first().click()]); await p.waitForLoadState("networkidle"); };
const shown = async (id: string) => { const t = (await p.locator(id).evaluate((e: HTMLElement) => (e as HTMLInputElement).value ?? e.textContent ?? "")).trim(); if (!/^\S{20,}$/.test(t)) throw new Error(`${id} shows no token`); return t as string; };
const me = async (t: string) => { const r = await fetch(`${base}/api/me`, { headers: { authorization: `Bearer ${t}` } }); return `${r.status} ${r.ok ? ((await r.json()) as { login?: string }).login : ""}`; };
try {
  await serve(older); console.log(`serving the older, ${sha(older)}`);
  await p.goto(`${base}/join/claim?code=${code}`); await click("Continue with GitHub"); await click("Continue as c9r");
  await p.getByLabel("Username").fill("c9r"); await click(/^Create account/);
  if (p.url().includes("/join/claim")) await click(/^Claim as/);
  await at("claimed");
  await p.goto(`${base}/settings/tokens?new=1`); await p.getByLabel("Name", { exact: true }).fill("owner");
  await p.locator("#perm-administration").selectOption("write"); await p.locator("#perm-contents").selectOption("write");
  await click("Generate token");
  const token = await shown("#new-token"); console.log(`the owner's token: ${await me(token)}`);
  await end();

  await serve(newer); console.log(`serving the newer, ${sha(newer)}, on the same state`);
  console.log(`the owner's older token: ${await me(token)}`);
  const made = await fetch(`${base}/api/v3/user/repos`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ name: "kept", private: true }) });
  console.log(`it makes a repository: ${made.status}`);
  await p.goto(`${base}/settings`); await at("the older session opens Settings");
  p = await person(); await p.goto(`${base}/signin`); await click("Continue with GitHub"); await click("Continue as c9r"); await at("signed in anew");
  for (const u of ["/settings", "/settings/sign-in", "/settings/tokens", "/settings/instance/sign-in", "/c9r"]) { const r = await p.goto(base + u); console.log(`  ${u} ${r?.status()}`); }
  await p.goto(`${base}/settings/tokens`); console.log(`  its older token is listed: ${await p.getByText("owner", { exact: true }).count() > 0}`);
  await p.goto(`${base}/organizations/new`); await p.getByLabel("Organization name").fill("githost"); await click("Create organization"); await at("organization");
  await p.goto(`${base}/orgs/githost/agents?new=1`); await p.getByLabel("Login").fill("mirror"); await click("Create agent");
  writeFileSync(join(secrets, "githost.ai-mirror.env"), `GITHOST_MIRROR_TOKEN=${await shown("#agent-token")}\n`, { mode: 0o600 });
  console.log(execFileSync(process.execPath, [join(tools, "githost-ai-sync.ts"), "setup"], { env: { ...process.env, GITHOST_SECRETS_DIR: secrets, GITHOST_AI_URL: base, GITHOST_AI_API_URL: base }, encoding: "utf8" }).trim().split(dir).join("<rehearsal>"));
  console.log("UPGRADE OK");
  if (process.env.THEN !== undefined) { console.log(`then ${process.env.THEN}`); await new Promise<void>((r) => { spawn(process.execPath, [resolve(process.env.THEN!)], { stdio: "inherit", env: { ...process.env, BASE: base, API: base, SECRETS_ENV: join(secrets, "githost-system.env") } }).once("exit", (c) => { console.log(`it exited ${c}`); r(); }); }); }
} catch (e) {
  console.log(`FAILED at ${new URL(p.url()).pathname}: ${String(e).split("\n")[0]!.replaceAll(code, "<code>")}`);
  process.exitCode = 1;
}
await b.close(); await end(); process.exit();
