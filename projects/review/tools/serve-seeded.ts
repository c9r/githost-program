// node serve-seeded.ts <githost dir> <workdir> <minutes>
// Serves githost on a free port with the dev clock, seeds it with the demo seed, writes <workdir>/base.txt,
// and stops the serve after <minutes>, so nothing outlives the deadline.
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { writeFileSync, mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";

const [root, work, minutes] = process.argv.slice(2);
mkdirSync(work, { recursive: true });
const { startFakeRunner } = await import(join(root, "tests/api/fake-runner.ts"));
const { serveSlot } = await import(join(root, "scripts/serve-slots.ts"));
const port: number = await new Promise((ok) => {
  const s = createServer().listen(0, "127.0.0.1", () => {
    const p = (s.address() as { port: number }).port;
    s.close(() => ok(p));
  });
});
const TOKEN = "review-token";
const BASE = `http://127.0.0.1:${port}`;
const runner = await startFakeRunner();
await serveSlot();
const server = spawn(process.execPath, [join(root, "scripts/serve.ts")], {
  cwd: root,
  env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: TOKEN, GITHOST_DEV_CLOCK: "1", RUNNER_URL: runner.url, INTERNAL_SECRET: runner.secret },
  stdio: ["ignore", "pipe", "inherit"],
});
const stop = () => { server.kill("SIGTERM"); setTimeout(() => process.exit(0), 15000).unref(); };
setTimeout(() => { console.log("deadline: stopping"); stop(); }, Number(minutes) * 60000).unref();
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
server.on("exit", (c) => { console.log(`serve exited ${c}`); runner.close?.(); process.exit(0); });
await new Promise<void>((ok) => createInterface({ input: server.stdout! }).on("line", (l) => { if (l.includes("ready")) ok(); }));
for (let i = 0; i < 30; i++) { if (await fetch(`${BASE}/signin`).then((r) => r.ok, () => false)) break; await new Promise((ok) => setTimeout(ok, 500)); }
console.log(`serving ${BASE}; seeding`);
const r = spawnSync(process.execPath, [join(root, "scripts/seed-demo.ts"), work], { env: { ...process.env, BASE, ACCEPTANCE_TOKEN: TOKEN }, encoding: "utf8", stdio: ["ignore", "inherit", "inherit"] });
console.log(`seed exited ${r.status}`);
writeFileSync(join(work, "base.txt"), BASE);
console.log("SEEDED " + BASE);
await new Promise(() => {});
