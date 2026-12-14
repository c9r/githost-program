// node serve-fresh.ts <githost dir> <workdir> <minutes> [join: open|invite|domains]
// A brand-new githost: no seed. GitHub sign-in is played by tests/signin's mock IdP (a real OAuth flow:
// its consent page lists users as buttons). The administrator (the acceptance token) sets the join
// policy, open by default, so a stranger can sign up. Writes <workdir>/base.txt and stops itself after
// <minutes>.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { writeFileSync, mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";

const [rootArg, workArg, minutes, joinPolicy = "open"] = process.argv.slice(2);
const root = resolve(rootArg), work = resolve(workArg);
mkdirSync(work, { recursive: true });
const { startMockIdp } = await import(join(root, "tests/signin/mock-idp.ts"));
const { serveSlot } = await import(join(root, "scripts/serve-slots.ts"));
const port: number = await new Promise((ok) => {
  const s = createServer().listen(0, "127.0.0.1", () => {
    const p = (s.address() as { port: number }).port;
    s.close(() => ok(p));
  });
});
const TOKEN = "review-token";
const BASE = `http://127.0.0.1:${port}`;
const cb = (p: string) => `${BASE}/signin/${p}/callback`;
// Newcomers, one per walk (each signs up once), with verified addresses.
const users = Object.fromEntries(
  ["noor", "kai", "lena", "omar", "pia", "raf"].map((n, i) => [n, { sub: `00u-${n}`, login: `${n}-gh`, githubId: 700 + i, email: `${n}@example.test`, name: n[0]!.toUpperCase() + n.slice(1) }]),
);
const idp = await startMockIdp({
  clients: {
    github: { id: "gh-client", secret: "gh-secret", redirect: cb("github") },
    google: { id: "google-client.apps.example", secret: "google-secret", redirect: cb("google") },
    oidc: { id: "acme-client", secret: "acme-secret", redirect: cb("oidc") },
  },
  users,
});
// GitHub only, as the owner's host would most likely start.
const authEnv = Object.fromEntries(Object.entries(idp.env() as Record<string, string>).filter(([k]) => k.startsWith("AUTH_GITHUB_")));
await serveSlot();
const server = spawn(process.execPath, [join(root, "scripts/serve.ts")], {
  cwd: root,
  env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: TOKEN, ...authEnv },
  stdio: ["ignore", "pipe", "inherit"],
});
const stop = () => { server.kill("SIGTERM"); idp.close?.(); setTimeout(() => process.exit(0), 15000).unref(); };
setTimeout(() => { console.log("deadline: stopping"); stop(); }, Number(minutes) * 60000).unref();
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
server.on("exit", (c) => { console.log(`serve exited ${c}`); process.exit(0); });
await new Promise<void>((ok) => createInterface({ input: server.stdout! }).on("line", (l) => { if (l.includes("ready")) ok(); }));
for (let i = 0; i < 30; i++) { if (await fetch(`${BASE}/signin`).then((r) => r.ok, () => false)) break; await new Promise((ok) => setTimeout(ok, 500)); }
const r = await fetch(`${BASE}/api/admin/signin`, { method: "PUT", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: JSON.stringify({ join: joinPolicy }) });
console.log(`join policy ${joinPolicy}: ${r.status} ${(await r.text()).slice(0, 200)}`);
console.log(`instance: ${JSON.stringify(await (await fetch(`${BASE}/api/instance`)).json())}`);
writeFileSync(join(work, "base.txt"), BASE);
writeFileSync(join(work, "users.json"), JSON.stringify(Object.keys(users)));
console.log("FRESH " + BASE);
await new Promise(() => {});
