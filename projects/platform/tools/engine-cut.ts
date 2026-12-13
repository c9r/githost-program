// What a client sees when its engine stops under it (plat-record, 2026-12-13; notebooks/
// engine-ceiling.md, "A stop under calls in flight"). In production the Engine DO stops a container
// to restart it larger or fresh, and a call still in flight past the stop's deadline is cut off.
// Locally the engine is one native process: this kills it partway through a clone the engine
// serves and a push, then makes a code read and a push with it gone, and prints what git and the
// API said.
//
//   bounded.sh 900 node engine-cut.ts <githost checkout> <githost-engine binary> [ms, default 400]
//
// The sandbox can't list processes, so serve runs prebuilt (GITHOST_PREBUILT) with a wrapper for
// the engine that starts the real one as its child, writes its pid, and outlives it: serve stops
// everything when its engine exits, and the gateway has to stay up for the client to see the cut.
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [checkoutArg, engineArg, delayArg] = process.argv.slice(2);
if (checkoutArg === undefined || engineArg === undefined)
  throw new Error("usage: engine-cut.ts <checkout> <githost-engine> [ms]");
const checkout = resolve(checkoutArg);
const engine = resolve(engineArg);
const delay = Number(delayArg ?? 400);
const work = mkdtempSync(join(tmpdir(), "engine-cut-"));
const prebuilt = join(work, "prebuilt");
const pidFile = join(work, "engine.pid");
mkdirSync(prebuilt);
symlinkSync(join(checkout, "apps/web/dist"), join(prebuilt, "web"));
writeFileSync(
  join(prebuilt, "githost-engine"),
  [
    "#!/bin/sh",
    `if [ "$1" = "--source-hash" ]; then exec '${engine}' "$@"; fi`,
    `'${engine}' "$@" &`,
    `echo $! > '${pidFile}'`,
    "wait",
    "exec sleep 3600",
    "",
  ].join("\n"),
);
chmodSync(join(prebuilt, "githost-engine"), 0o755);

const PORT = await new Promise<number>((done, fail) => {
  const s = createServer();
  s.listen(0, "127.0.0.1", () => {
    const a = s.address();
    s.close(() => (typeof a === "object" && a !== null ? done(a.port) : fail(new Error("no port"))));
  });
});
const TOKEN = `cut-${Date.now()}`;
const BASE = `http://127.0.0.1:${PORT}`;
const serve = spawn(process.execPath, [join(checkout, "scripts/serve.ts")], {
  cwd: checkout,
  env: {
    ...process.env,
    PORT: String(PORT),
    ACCEPTANCE_TOKEN: TOKEN,
    GITHOST_PREBUILT: prebuilt,
  },
  stdio: ["ignore", "pipe", "pipe"],
  detached: true,
});
process.on("exit", () => {
  try {
    if (serve.pid !== undefined) process.kill(-serve.pid, "SIGTERM");
  } catch {
    // already gone
  }
});
await new Promise<void>((ready, fail) => {
  const t = setTimeout(() => fail(new Error("no ready line")), 600_000);
  serve.stdout.on("data", (b: Buffer) => {
    if (b.toString().includes("ready")) {
      clearTimeout(t);
      ready();
    }
  });
});

const admin = async (path: string, body: unknown): Promise<Record<string, string>> => {
  const r = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await r.json()) as Record<string, string>;
};
const agent = await admin("/acceptance/agents", { name: `cut${Date.now()}` });
const name = `cut${Date.now()}`;
const { url } = await admin("/acceptance/repos", { name, writers: [agent.name], readers: [] });
const authed = (u: string): string =>
  u.replace("://", `://${agent.name}:${agent.token}@`);

// 40 commits of a 1 MB random file each: enough for a clone the engine serves to take a while.
const src = join(work, "src");
const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
execFileSync("git", ["init", "-q", "-b", "main", src]);
for (let i = 0; i < 40; i++) {
  writeFileSync(join(src, `f${i}`), randomBytes(1 << 20));
  git(src, "add", ".");
  git(src, "-c", "user.name=cut", "-c", "user.email=cut@example.com", "commit", "-qm", `c${i}`);
}
git(src, "push", "-q", authed(url ?? ""), "main");

const run = (args: string[]): Promise<{ code: number | null; err: string; ms: number }> =>
  new Promise((done) => {
    const t0 = Date.now();
    const c = spawn("git", args, { cwd: work, stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    c.stderr.on("data", (b: Buffer) => (err += b.toString()));
    c.on("close", (code) => done({ code, err: err.trim(), ms: Date.now() - t0 }));
  });

// In flight at the kill: a filtered clone (served by the engine; a plain full clone streams from
// R2) and a push of 20 MB.
for (let i = 0; i < 20; i++) writeFileSync(join(src, `g${i}`), randomBytes(1 << 20));
git(src, "add", ".");
git(src, "-c", "user.name=cut", "-c", "user.email=cut@example.com", "commit", "-qm", "in flight");
const clone = run(["clone", "-q", "--filter=blob:limit=1k", authed(url ?? ""), join(work, "clone")]);
const pushing = run(["-C", src, "push", "-q", authed(url ?? ""), "main"]);
await new Promise((r) => setTimeout(r, delay));
const pid = Number(readFileSync(pidFile, "utf8").trim());
process.kill(pid, "SIGKILL");
const c = await clone;
console.log(`clone, engine killed after ${delay} ms: exit ${c.code} in ${c.ms} ms\n${c.err}\n`);
const pf = await pushing;
console.log(`push, engine killed after ${delay} ms: exit ${pf.code} in ${pf.ms} ms\n${pf.err}\n`);

const read = await fetch(`${BASE}/api/v3/repos/acceptance/${name}/contents/f0`, {
  headers: { authorization: `Basic ${btoa(`${agent.name}:${agent.token}`)}` },
});
console.log(`code read, engine gone: ${read.status}\n${(await read.text()).slice(0, 300)}\n`);

writeFileSync(join(src, "after"), "after\n");
git(src, "add", ".");
git(src, "-c", "user.name=cut", "-c", "user.email=cut@example.com", "commit", "-qm", "after");
const p = await run(["-C", src, "push", "-q", authed(url ?? ""), "main"]);
console.log(`push, engine gone: exit ${p.code} in ${p.ms} ms\n${p.err}`);
const log = await fetch(`${BASE}/acceptance/repos/${name}/log`, {
  headers: { authorization: `Bearer ${TOKEN}` },
});
console.log(`ref updates: ${JSON.stringify(await log.json())} (the first push only: nothing half-applied)`);
process.exit(0);
