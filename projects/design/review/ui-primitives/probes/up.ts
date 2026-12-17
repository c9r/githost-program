// Serve githost, seed it, write $TMPDIR/audit/base.json, and serve until $TMPDIR/audit/STOP appears.
// serve.ts runs in its own process group and writes straight to a log file (never through this
// process), so its own shutdown, which stops its children's groups, finishes even if this process
// is gone. Every exit path signals the whole group and waits for serve to exit.
import { spawn } from "node:child_process";
import { existsSync, writeFileSync, rmSync, readFileSync, openSync } from "node:fs";
import { join } from "node:path";
const root = process.argv[2]!;
const dir = join(process.env.TMPDIR!, "audit");
rmSync(join(dir, "STOP"), { force: true });
rmSync(join(dir, "base.json"), { force: true });
const port = 41000 + Math.floor(Math.random() * 2000);
const BASE = `http://127.0.0.1:${port}`;
const TOKEN = `audit-${process.pid}`;
const logPath = join(dir, "serve.log");
const fd = openSync(logPath, "w");
const server = spawn(process.execPath, [join(root, "scripts/serve.ts")], { cwd: root, env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: TOKEN, GITHOST_DEV_CLOCK: "1" }, stdio: ["ignore", fd, fd], detached: true });
let exited = false;
const gone = new Promise<void>((r) => server.once("exit", () => { exited = true; r(); }));
const signal = (sig: NodeJS.Signals) => { try { process.kill(-server.pid!, sig); } catch {} };
async function shutdown(code: number) {
  if (!exited) {
    signal("SIGTERM");
    await Promise.race([gone, new Promise((r) => setTimeout(r, 30000))]);
    if (!exited) signal("SIGKILL");
  }
  console.log("stopped serve");
  process.exit(code);
}
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.once(s, () => void shutdown(1));
try {
  for (let i = 0; ; i++) {
    if (exited) throw new Error("serve exited before ready");
    if (/^githost ready on /m.test(readFileSync(logPath, "utf8"))) break;
    if (i > 600) throw new Error("serve not ready after 10 min");
    await new Promise((r) => setTimeout(r, 1000));
  }
  for (let i = 0; i < 30; i++) { if (await fetch(`${BASE}/signin`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 1000)); }
  console.log("serving", BASE);
  const work = join(dir, "seed"); rmSync(work, { recursive: true, force: true });
  const status = await new Promise<number | null>((done) => spawn(process.execPath, [join(root, "scripts/seed-demo.ts"), work], { env: { ...process.env, BASE, ACCEPTANCE_TOKEN: TOKEN }, stdio: ["ignore", "inherit", "inherit"] }).on("close", done));
  if (status !== 0) throw new Error(`seed failed (${status})`);
  console.log("seeded");
  const seed = JSON.parse(readFileSync(join(work, "seed.json"), "utf8"));
  const s = await fetch(`${BASE}/api/session`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: seed.human, token: seed.token }) }).then((x) => x.json() as Promise<{ session: string }>);
  writeFileSync(join(dir, "base.json"), JSON.stringify({ base: BASE, session: s.session, human: seed.human }));
  console.log("ready for audit");
  while (!existsSync(join(dir, "STOP")) && !exited) await new Promise((r) => setTimeout(r, 1000));
  await shutdown(0);
} catch (e) {
  console.log("error:", (e as Error).message);
  await shutdown(1);
}
