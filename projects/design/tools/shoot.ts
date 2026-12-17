// A stopgap until plat-pack fixes the receive/repack race that makes seeding fail or hang about one
// run in two ("remote unpack failed: No such file or directory"). It serves githost, seeds the demo
// (300 s at most), and on a failed seed starts over on a fresh server, up to 4 times. Then it runs
// ui-shots against that server (--base, --seed) with whatever arguments you pass, and stops
// everything it started: it signals serve.ts itself, which stops its own children.
//
// Run it from a githost checkout, with no bounded.sh around it (a SIGTERM from outside leaves
// ui-shots' children running; this script's own timeouts end every wait):
//   node <program>/projects/design/tools/shoot.ts "$PWD" --views light.1440,dark.390 --out "$TMPDIR/x" --only issue,pull-radius
// The serve log goes to $TMPDIR/shoot-serve.log. Exits 0 only when ui-shots did.
//
// SHOOT_PREP, optional: a JSON array of API calls made after the seed, as the acceptance admin, to
// put a page in a state the seed doesn't (a draft pull request):
//   SHOOT_PREP='[{"method":"PATCH","path":"/api/v3/repos/acceptance/atlas/pulls/21","body":{"draft":true}}]'
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, rmSync, createWriteStream } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const [root = "", ...shotArgs] = process.argv.slice(2);
const token = `shoot-${process.pid}`;
const kids: ChildProcess[] = [];
const stop = async (): Promise<void> => {
  for (const k of kids.splice(0)) {
    if (k.pid === undefined) continue;
    const gone = new Promise<void>((r) => { k.on("exit", () => r()); setTimeout(r, 30_000); });
    // Each child leads its own process group: signal the group, so what serve started goes too.
    try { process.kill(-(k.pid ?? 0), "SIGTERM"); } catch {}
    await gone;
    try { process.kill(-(k.pid ?? 0), "SIGKILL"); } catch {}
  }
};
// A crash still stops what this started.
for (const ev of ["uncaughtException", "unhandledRejection"] as const) process.on(ev, (e) => { console.log("crash", String(e)); void stop().then(() => process.exit(1)); });
for (const sig of ["SIGTERM", "SIGINT", "SIGHUP"] as const) process.on(sig, () => { void stop().then(() => process.exit(1)); });
const log = createWriteStream(join(tmpdir(), "shoot-serve.log"));
const run = (cmd: string, args: string[], env: NodeJS.ProcessEnv, ms: number): Promise<number | string> => {
  const c = spawn(cmd, args, { cwd: root, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  kids.push(c);
  c.stdout.on("data", (b: Buffer) => process.stdout.write(b)); c.stderr.on("data", (b: Buffer) => process.stdout.write(b));
  return new Promise((res) => { c.on("exit", (x) => res(x ?? "signal")); setTimeout(() => res("timeout"), ms); });
};
let code: number | string = "none";
for (let i = 1; i <= 4; i++) {
  const port = 62000 + Math.floor(Math.random() * 900);
  const env = { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: token, GITHOST_DEV_CLOCK: "1", ASTRO_TELEMETRY_DISABLED: "1" };
  const srv = spawn(process.execPath, ["scripts/serve.ts"], { cwd: root, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  kids.push(srv);
  let ready = false;
  await new Promise<void>((res) => {
    const on = (b: Buffer): void => { log.write(b); if (!ready && b.toString().includes("ready")) { ready = true; res(); } };
    srv.stdout.on("data", on); srv.stderr.on("data", on);
    setTimeout(res, 3_000_000);
  });
  if (!ready) { console.log("never ready"); break; }
  const work = mkdtempSync(join(tmpdir(), "shoot-seed-"));
  const base = `http://127.0.0.1:${port}`;
  const s = await run(process.execPath, ["scripts/seed-demo.ts", work], { ...env, BASE: base }, 300_000);
  console.log(`seed try ${i}: ${String(s)}`);
  if (s === 0) {
    type Call = { method: string; path: string; body?: unknown };
    const prep: Call[] = JSON.parse(process.env.SHOOT_PREP ?? "[]");
    for (const c of prep) {
      const r = await fetch(base + c.path, {
        method: c.method,
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        ...(c.body === undefined ? {} : { body: JSON.stringify(c.body) }),
      });
      console.log(`prep ${c.method} ${c.path}: ${r.status}`);
    }
    code = await run(process.execPath, ["scripts/ui-shots.ts", "--shoot", "--base", base, "--seed", join(work, "seed.json"), ...shotArgs], env, 1_200_000);
    console.log(`ui-shots: ${String(code)}`);
    await stop(); rmSync(work, { recursive: true, force: true });
    break;
  }
  await stop(); rmSync(work, { recursive: true, force: true });
}
process.exit(code === 0 ? 0 : 1);
