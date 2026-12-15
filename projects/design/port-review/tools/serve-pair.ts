// serve-pair.ts: serve today's main and a port side by side, seed both the same way, run one command
// against them, then stop both (SIGTERM, and wait). One script starts and stops both servers.
//
//   node serve-pair.ts --main <githost tree> --port <port tree> --out <dir> [--seed <script>] [--seed-args '<flags>'] [--stand-in | --demo-system] [--no-seed-port] [--hold] -- <cmd...>
//
// Without --main, only the port is served (to check its seed alone). main serves with scripts/serve.ts, the port with `scripts/serve-system.ts`, each on a free port and its own
// state dir under <out>. --stand-in serves the port with apps/web/test/review-serve.ts (web's build beside the
// mocked services; build web first), its session as ada, its fixture as the port's data. Each is seeded with its own tree's scripts/seed-demo.ts into <out>/{main,port}/seed.
// The command runs with MAIN_BASE, PORT_BASE, MAIN_SEED, PORT_SEED, ACCEPTANCE_TOKEN set. With --hold and no
// command, it waits until <out>/stop exists. Server output goes to <out>/{main,port}/serve.log.
import { type ChildProcess, spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

const argv = process.argv.slice(2);
const dash = argv.indexOf("--");
const opts = dash >= 0 ? argv.slice(0, dash) : argv;
const cmd = dash >= 0 ? argv.slice(dash + 1) : [];
const opt = (k: string) => {
  const i = opts.indexOf(k);
  return i >= 0 ? opts[i + 1] : undefined;
};
const MAIN = resolve(opt("--main") ?? "");
const PORT = resolve(opt("--port") ?? "");
const OUT = resolve(opt("--out") ?? "");
const TOKEN = "port-review-admin";
const say = (s: string) => console.error(`[pair] ${s}`);

const freePort = () =>
  new Promise<number>((ok) => {
    const s = createServer().listen(0, "127.0.0.1", () => {
      const p = (s.address() as AddressInfo).port;
      s.close(() => ok(p));
    });
  });

interface Server {
  name: string;
  child: ChildProcess;
  base: string;
  exited: Promise<number | null>;
}

/** The stand-in's session cookie (apps/web/test/review-serve.ts prints it), once it has said so. */
let standInSession: string | undefined;

async function start(name: string, tree: string, script: string, argv: string[] = []): Promise<Server> {
  const dir = join(OUT, name);
  rmSync(join(dir, "state"), { recursive: true, force: true });
  mkdirSync(join(dir, "state"), { recursive: true });
  const port = await freePort();
  const review = script.endsWith("review-serve.ts");
  // demo-system.ts serves the system and seeds it (seed-system.ts, its mock SSO) in one process: ready once seeded.
  const demo = script.endsWith("demo-system.ts");
  const log = createWriteStream(join(dir, "serve.log"));
  const child = spawn(process.execPath, [join(tree, script), ...(review ? [String(port)] : argv)], {
    cwd: tree,
    env: {
      ...process.env,
      PORT: String(port),
      ACCEPTANCE_TOKEN: TOKEN,
      GITHOST_STATE_DIR: join(dir, "state"),
      GITHOST_DEV_CLOCK: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
    // Its own process group: stop() signals the whole tree (serve-system, workerd, the engine), which outlives a
    // leader that exits by itself (demo-system when its seed fails).
    detached: true,
  });
  const exited = new Promise<number | null>((ok) => child.on("exit", (c) => ok(c)));
  child.stderr!.pipe(log);
  const base = `http://127.0.0.1:${port}`;
  await new Promise<void>((ok, bad) => {
    createInterface({ input: child.stdout! }).on("line", (l) => {
      log.write(l + "\n");
      const m = /githost_session=(\S+)/.exec(l);
      if (m) { standInSession = m[1]; ok(); }
      else if (demo ? l.includes("is seeded") : l.includes("ready") && !review) ok();
    });
    void exited.then((c) => bad(new Error(`${name} serve exited (${c}); see ${dir}/serve.log`)));
  });
  for (let i = 0; i < 30; i++) {
    if (await fetch(base + "/").then((r) => r.status < 500, () => false)) break;
    await new Promise((ok) => setTimeout(ok, 500));
  }
  say(`${name} ready at ${base}`);
  return { name, child, base, exited };
}

async function stop(s: Server | undefined) {
  if (s === undefined) return;
  const gone = s.child.exitCode !== null || s.child.signalCode !== null;
  try { process.kill(-s.child.pid!, "SIGTERM"); } catch { /* the group is already empty */ }
  const c = gone ? s.child.exitCode : await s.exited;
  // Wait for the rest of the group to end too (signal 0 throws once nobody's left), up to 30 s.
  for (let i = 0; i < 60; i++) {
    try { process.kill(-s.child.pid!, 0); } catch { break; }
    await new Promise((ok) => setTimeout(ok, 500));
  }
  say(`${s.name} stopped (${c})`);
}

function run(c: string[], env: NodeJS.ProcessEnv, cwd?: string) {
  return new Promise<number | null>((ok) => {
    const p = spawn(c[0]!, c.slice(1), { env: { ...process.env, ...env }, stdio: "inherit", cwd });
    p.on("exit", (code) => ok(code));
  });
}

let main: Server | undefined, port: Server | undefined;
let code = 1;
const onSignal = () => void Promise.all([stop(main), stop(port)]).then(() => process.exit(130));
process.on("SIGTERM", onSignal);
process.on("SIGINT", onSignal);
try {
  // Each side is kept as soon as it's up, so a failed start of one still stops the other in finally.
  const started = await Promise.allSettled([
    opt("--main") === undefined ? Promise.resolve(undefined) : start("main", MAIN, "scripts/serve.ts").then((s) => (main = s)),
    (opts.includes("--demo-system")
      ? start("port", PORT, "scripts/demo-system.ts", [join(OUT, "port", "seed")])
      : start("port", PORT, opts.includes("--stand-in") ? "apps/web/test/review-serve.ts" : "scripts/serve-system.ts")).then((s) => (port = s)),
  ]);
  for (const r of started) if (r.status === "rejected") throw r.reason;
  if (port === undefined) throw new Error("port didn't start");
  const seeds: Record<string, string> = {};
  for (const s of [main, port]) {
    if (s === undefined) continue;
    if (s.name === "port" && opts.includes("--stand-in")) {
      // The stand-in is its own fixture: its one session, as ada, is the port's seed.
      mkdirSync(join(OUT, "port", "seed"), { recursive: true });
      writeFileSync(join(OUT, "port", "seed", "seed.json"), JSON.stringify({ base: s.base, human: "ada", sessions: { ada: standInSession }, repos: { atlas: `${s.base}/acceptance/atlas.git` },
        // The stand-in fixture's own ids (apps/web/test/mock), where main's seed records its own.
        runners: { mine: "r1", org: "r2" }, logins: { builder: "ada/builder-1" }, ci: { run: "11", queued: "12", job: "22", check: "30" }, threads: { pull: "41", message: "42", mention: "43", notice: "44" } }, null, 2));
      seeds.port = join(OUT, "port", "seed", "seed.json");
      continue;
    }
    if (s.name === "port" && opts.includes("--demo-system")) { seeds.port = join(OUT, "port", "seed", "seed.json"); continue; }
    if (s.name === "port" && opts.includes("--no-seed-port")) continue;
    const into = join(OUT, s.name, "seed");
    const tree = s.name === "main" ? MAIN : PORT;
    const script = opt("--seed") !== undefined ? resolve(opt("--seed")!) : join(tree, "scripts/seed-demo.ts");
    const extra = (opt("--seed-args") ?? "").split(" ").filter((a) => a !== "");
    const c = await run([process.execPath, script, ...extra, into], {
      BASE: s.base,
      ACCEPTANCE_TOKEN: TOKEN,
    }, tree);
    say(`${s.name} seed exit ${c}`);
    if (c === 0) seeds[s.name] = join(into, "seed.json");
  }
  const env = {
    MAIN_BASE: main?.base ?? "",
    PORT_BASE: port.base,
    MAIN_SEED: seeds.main ?? "",
    PORT_SEED: seeds.port ?? "",
    ACCEPTANCE_TOKEN: TOKEN,
  };
  if (cmd.length > 0) code = (await run(cmd, env)) ?? 1;
  if (opts.includes("--hold")) {
    say(`holding: ${JSON.stringify(env)}; touch ${OUT}/stop to end`);
    while (!existsSync(join(OUT, "stop"))) await new Promise((ok) => setTimeout(ok, 1000));
    rmSync(join(OUT, "stop"));
    code = 0;
  }
} catch (e) {
  say(String(e));
} finally {
  await Promise.all([stop(main), stop(port)]);
}
process.exit(code);
