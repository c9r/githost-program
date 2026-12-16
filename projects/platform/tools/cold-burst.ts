// cold-burst.ts GITHOST_CHECKOUT STATE_DIR BASE_CLONE PHASE...
//
// How long pushes take right after the engine starts with an empty cache, and after. Serves the
// checkout's system (scripts/serve-system.ts) over STATE_DIR once per phase, then 25 agents push an
// empty commit each, to a branch of their own, all at once:
//   seed  a new instance: 25 agents and one repository, filled from BASE_CLONE's origin/main in 60
//         pushes along its first parents (so it has many packs), up to the first past the
//         host's largest push; run again, it goes on from there
//   cold  the engine's directory removed first (it's only a cache of R2), then one burst
//   warm  no restart: another burst on the same serve
// Prints each burst's median and worst, and the engine's fill and receive lines that say why.
// The method is sh-sysdog's (projects/selfhost/notebooks/record-move.md). plat-pack, 2026-12-15.
import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

const [checkoutArg, stateArg, cloneArg, ...phases] = process.argv.slice(2);
if (checkoutArg === undefined || stateArg === undefined || cloneArg === undefined || phases.length === 0) {
  console.error("usage: node cold-burst.ts GITHOST_CHECKOUT STATE_DIR BASE_CLONE seed|cold|warm...");
  process.exit(2);
}
const [checkout, state, clone] = [resolve(checkoutArg), resolve(stateArg), resolve(cloneArg)];
const PORT = Number(process.env.PORT ?? 7842);
const N = 25;
const base = `http://127.0.0.1:${String(PORT)}`;
interface Agent {
  name: string;
  token: string;
}
interface Saved {
  token: string;
  agents: Agent[];
}
const savedAt = join(state, "burst.json");
mkdirSync(state, { recursive: true });
const saved: Saved = existsSync(savedAt)
  ? (JSON.parse(readFileSync(savedAt, "utf8")) as Saved)
  : { token: randomBytes(32).toString("base64url"), agents: [] };

const lines: string[] = [];
let serve: ChildProcess | undefined;
async function start(): Promise<void> {
  const child = spawn(process.execPath, [join(checkout, "scripts/serve-system.ts")], {
    cwd: checkout,
    env: { ...process.env, PORT: String(PORT), GITHOST_STATE_DIR: join(state, "state"), ACCEPTANCE_TOKEN: saved.token },
    stdio: ["ignore", "pipe", "pipe"],
  });
  serve = child;
  createInterface({ input: child.stderr }).on("line", (l) => lines.push(l));
  await new Promise<void>((ok, fail) => {
    createInterface({ input: child.stdout }).on("line", (l) => {
      if (l.includes("ready")) ok();
    });
    child.on("exit", (c) => fail(new Error(`serve exited ${String(c)}\n${lines.slice(-20).join("\n")}`)));
  });
}
async function stop(): Promise<void> {
  const child = serve;
  if (child === undefined) return;
  serve = undefined;
  await new Promise<void>((done) => {
    child.on("exit", () => done());
    child.kill("SIGTERM");
  });
}

async function acceptance(path: string, body: unknown): Promise<unknown> {
  const r = await fetch(`${base}/acceptance/${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${saved.token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  if (r.status !== 201) throw new Error(`${path}: ${String(r.status)} ${text}`);
  return JSON.parse(text);
}

/** git with the agent's credential sent up front, through the environment. */
function git(dir: string, args: string[], a?: Agent): Promise<string> {
  const auth = a === undefined ? "" : Buffer.from(`${a.name}:${a.token}`).toString("base64");
  const env = {
    ...process.env,
    GIT_TERMINAL_PROMPT: "0",
    ...(a === undefined ? {} : { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "http.extraHeader", GIT_CONFIG_VALUE_0: `Authorization: Basic ${auth}` }),
  };
  return new Promise((ok, fail) => {
    const c = spawn("git", ["-C", dir, "-c", "user.name=burst", "-c", "user.email=burst@load.invalid", ...args], { env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    c.stdout.on("data", (d: Buffer) => (out += d.toString()));
    c.stderr.on("data", (d: Buffer) => (out += d.toString()));
    c.on("close", (code) => (code === 0 ? ok(out.trim()) : fail(new Error(`git ${args[0] ?? ""}: ${out.slice(-600)}`))));
  });
}
const url = `${base}/acceptance/burst.git`;

async function seed(): Promise<void> {
  const fresh = saved.agents.length === 0;
  const made = Array.from({ length: N }, (_, i) => `w${String(i + 1)}`);
  if (fresh) for (const name of made) saved.agents.push((await acceptance("agents", { name })) as Agent);
  if (fresh) await acceptance("repos", { name: "burst", writers: made, readers: [] });
  writeFileSync(savedAt, JSON.stringify(saved), { mode: 0o600 });
  const chain = (await git(clone, ["rev-list", "--first-parent", "--reverse", "origin/main"])).split("\n");
  const step = Math.ceil(chain.length / 60);
  const at = chain.filter((_, i) => i % step === step - 1 || i === chain.length - 1);
  const t = performance.now();
  const done = (await git(clone, ["ls-remote", url, "refs/heads/main"], saved.agents[0])).split("\t")[0] ?? "";
  let tip = done;
  for (const c of at.slice(at.indexOf(done) + 1)) {
    try {
      await git(clone, ["push", "-q", url, `${c}:refs/heads/main`], saved.agents[0]);
    } catch (e) {
      // A step over the host's largest push: what went before is the repository.
      if (!String(e).includes("413")) throw e;
      break;
    }
    tip = c;
  }
  console.log(`seed: main at step ${String(at.indexOf(tip) + 1)} of ${String(at.length)}, in ${((performance.now() - t) / 1000).toFixed(0)} s`);
  for (const a of saved.agents) {
    const dir = join(state, "clones", a.name.replace("/", "_"));
    rmSync(dir, { recursive: true, force: true });
    await git(state, ["clone", "-q", "--shared", "--no-checkout", clone, dir]);
    await git(dir, ["update-ref", "--no-deref", "HEAD", tip]);
  }
}

async function burst(phase: string): Promise<void> {
  const from = lines.length;
  const dirs = saved.agents.map((a) => join(state, "clones", a.name.replace("/", "_")));
  const heads = await Promise.all(dirs.map((d) => git(d, ["commit-tree", "HEAD^{tree}", "-p", "HEAD", "-m", `${phase} ${randomBytes(4).toString("hex")}`])));
  const ms = await Promise.all(
    saved.agents.map(async (a, i) => {
      const t = performance.now();
      await git(dirs[i] ?? "", ["push", "-q", "--force", url, `${heads[i] ?? ""}:refs/heads/load/${a.name.replace("/", "-")}`], a);
      return performance.now() - t;
    }),
  );
  ms.sort((a, b) => a - b);
  const s = (n: number | undefined): string => `${((n ?? 0) / 1000).toFixed(2)} s`;
  console.log(`${phase}: ${String(N)} pushes at once: median ${s(ms[Math.floor(N / 2)])}, worst ${s(ms.at(-1))}`);
  const why = lines.slice(from).filter((l) => /fill |ranged gets|by range|no index/.test(l));
  for (const l of [...why.slice(0, 3), ...why.slice(-3)]) console.log(`  ${l}`);
}

try {
  for (const p of phases) {
    if (p === "cold") {
      await stop();
      rmSync(join(state, "state", "engine"), { recursive: true, force: true });
    }
    if (serve === undefined) await start();
    if (p === "seed") await seed();
    else await burst(p);
  }
} finally {
  await stop();
  writeFileSync(join(state, "serve.log"), lines.join("\n"));
}
