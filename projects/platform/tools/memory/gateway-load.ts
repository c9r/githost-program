// Scratch: the gateway serve under rounds of a push plus concurrent real git clones, sampling the
// RSS of every process the serve started (workerd, the engine, node). Not part of any repository.
// Args: <githost dir> <rounds> <clones> <blobs of 64 KiB>
import { spawn, execFileSync, type ChildProcess } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

const [dir, roundsArg, clonesArg, blobsArg] = process.argv.slice(2);
const rounds = Number(roundsArg), clones = Number(clonesArg), blobs = Number(blobsArg);
const port = 8899;
const token = randomBytes(16).toString("hex");
const base = `http://127.0.0.1:${port}`;
const work = join(process.env.TMPDIR!, "gw", "work");
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

const serve: ChildProcess = spawn("pnpm", ["-s", "acceptance:serve"], {
  cwd: dir,
  env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: token },
  detached: true,
  stdio: ["ignore", "pipe", "pipe"],
});
const stop = () => { try { process.kill(-serve.pid!, "SIGTERM"); } catch {} };
process.on("exit", stop);
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(s, () => { stop(); process.exit(1); });
process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });

await new Promise<void>((res, rej) => {
  serve.stdout!.on("data", (d: Buffer) => { if (d.toString().includes("ready")) res(); });
  serve.stderr!.on("data", () => {});
  serve.on("exit", (c) => rej(new Error("serve exited " + c)));
});

/** Every process under the serve: name and physical footprint (MiB), from ./rss (libproc). */
function tree(): Map<string, number> {
  const out = execFileSync(join(process.env.TMPDIR!, "gw", "rss"), [String(serve.pid!)]).toString();
  const by = new Map<string, number>();
  for (const l of out.trim().split("\n")) {
    const [, name, , foot] = l.split(" ");
    by.set(name, Math.max(by.get(name) ?? 0, Number(foot)));
  }
  return by;
}
const peak = new Map<string, number>();
const sampler = setInterval(() => { for (const [k, v] of tree()) peak.set(k, Math.max(peak.get(k) ?? 0, v)); }, 500);

async function admin(path: string, body: unknown): Promise<any> {
  const r = await fetch(base + path, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
  return await r.json();
}
const names = Array.from({ length: clones + 1 }, (_, i) => `a${i}`);
const creds = new Map<string, string>();
for (const n of names) creds.set(n, (await admin("/acceptance/agents", { name: n })).token);
const { url } = await admin("/acceptance/repos", { name: "big", writers: ["a0"], readers: names.slice(1) });
const at = (n: string) => url.replace("://", `://${n}:${creds.get(n)}@`);

const g = (cwd: string, ...args: string[]) => execFileSync("git", ["-C", cwd, ...args], { env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@x", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@x" }, maxBuffer: 1 << 30 });
const src = join(work, "src");
mkdirSync(src);
g(src, "init", "-q", "-b", "main");
for (let i = 0; i < blobs; i++) writeFileSync(join(src, `${i}.bin`), randomBytes(64 << 10));
g(src, "add", "-A"); g(src, "commit", "-q", "-m", "base");
g(src, "push", "-q", at("a0"), "main");
const show = () => [...tree()].filter(([k]) => /workerd|engine|node/.test(k)).map(([k, v]) => `${k}=${v}`).join(" ");
console.log(`after base push: ${show()}`);

const run = (args: string[]) => new Promise<void>((res, rej) => {
  const c = spawn("git", args, { stdio: "ignore" });
  c.on("exit", (code) => (code === 0 ? res() : rej(new Error(`git ${args.join(" ")}: ${code}`))));
});
const readers = names.slice(1);
await Promise.all(readers.map((n) => run(["clone", "-q", "--bare", at(n), join(work, `c-${n}`)])));
console.log(`after clones: ${show()}`);
for (let r = 1; r <= rounds; r++) {
  const t = Date.now();
  writeFileSync(join(src, `push-${r}.bin`), randomBytes(4096));
  g(src, "add", "-A"); g(src, "commit", "-q", "-m", `r${r}`);
  await run(["-C", src, "push", "-q", at("a0"), "main"]);
  const full = readers[r % readers.length];
  await Promise.all([
    run(["clone", "-q", "--bare", at(full), join(work, `full-${r}`)]),
    ...readers.map((n) => run(["-C", join(work, `c-${n}`), "fetch", "-q", at(n), "+refs/heads/*:refs/heads/*"])),
  ]);
  rmSync(join(work, `full-${r}`), { recursive: true, force: true });
  console.log(`round ${r} ${((Date.now() - t) / 1000).toFixed(1)}s: ${show()} | peak ${[...peak].filter(([k]) => /workerd|engine/.test(k)).map(([k, v]) => `${k}=${v}`).join(" ")}`);
}
clearInterval(sampler);
stop();
rmSync(work, { recursive: true, force: true });
process.exit(0);
