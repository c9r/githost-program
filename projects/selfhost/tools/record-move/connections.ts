#!/usr/bin/env node
// connections.ts BASE_URL API_URL WORK [--from 4] [--to 8] [--burst 25] [--hold 2] [--pause SECONDS] [--trickle]
//   [--gate FILE]
//
// Can pushes held open on one repository stop the others? A Worker invocation may have six
// connections waiting for response headers, and each push's call to the engine waits until its pack
// is in. Locally nothing enforces that, so this runs against the real site (plat-actors' steps;
// selfhost-lead, 2026-12-15). On a private scratch repository it makes, and always deletes:
//   1. warm: a first commit, a small clone and a small push, each timed (the first ones are the
//      engine's cold start, if it was cold);
//   2. for N = --from to --to: N pushes of 12 MiB to different branches, each held once --hold MiB of its
//      pack has gone out. While all N are held: ls-remote (which doesn't call the engine), then a small
//      clone and a small push (which do), 90 s each. Then the pushes are released, and must finish;
//   3. --burst pushes at once, one in five of 8 MiB and the rest small, with ls-remote, a clone and
//      a push by one more client over and over until they finish. 429s are counted apart.
// A shared limit shows as a step: the clone and small push finish at N = 5 and wait at N = 6, while
// ls-remote still answers. "Held" here means held by this proxy. That the Worker has an open engine
// call for it has to be seen in the Workers' logs: each hold prints its UTC time for that, and
// --pause waits that long in each hold before the small operations. --gate FILE waits after the warm-up until
// FILE exists (30 minutes at most, then it cleans up and stops), so whoever reads the logs can first
// confirm that the small pushes show there.
//
// The credential is the mirror agent's, GITHOST_MIRROR_TOKEN in githost.ai-mirror.env, never the owner's
// (the owner's token isn't for tests: selfhost-lead, 2026-12-15). In GITHOST_SECRETS_DIR (else
// ~/.config/githost/secrets). Only this process holds it: git talks to a proxy on loopback, which
// adds the Authorization header, so it is never in git's config, argv, the environment or WORK.
// Behind an egress proxy (an agent's sandbox), run it with NODE_USE_ENV_PROXY=1.
// Node built-ins only. sh-sysdog, 2026-12-15.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { Agent as HttpAgent, createServer, request as httpRequest, type IncomingMessage, type Server } from "node:http";
import { Agent as HttpsAgent, request as httpsRequest } from "node:https";
import type { AddressInfo } from "node:net";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { errorMessage } from "../dogfood-lib.ts";

const [baseArg, apiArg, workArg, ...rest] = process.argv.slice(2);
if (baseArg === undefined || apiArg === undefined || workArg === undefined) {
  console.error("usage: node connections.ts BASE_URL API_URL WORK [--from 4] [--to 8] [--burst 25] [--hold 2] [--pause SECONDS] [--trickle] [--gate FILE]");
  process.exit(2);
}
const opt = (name: string, or: number): number => {
  const i = rest.indexOf(name);
  return i < 0 ? or : Number(rest[i + 1]);
};
const from = opt("--from", 4);
const to = opt("--to", 8);
const burst = opt("--burst", 25);
const base = new URL(baseArg);
const api = apiArg.replace(/\/+$/, "");
const work = resolve(workArg);
const trickle = rest.includes("--trickle");
const HOLD = opt("--hold", 2) * (1 << 20);
const DEADLINE_MS = 90_000;

const file =
  process.env.GITHOST_SECRETS_DIR !== undefined
    ? join(process.env.GITHOST_SECRETS_DIR, "githost.ai-mirror.env")
    : [join(homedir(), ".config/githost/githost.ai/githost.ai-mirror.env"), join(homedir(), ".config/githost/secrets/githost.ai-mirror.env")].find((f) => existsSync(f)) ??
      join(homedir(), ".config/githost/githost.ai/githost.ai-mirror.env");
const token = readFileSync(file, "utf8").split("\n").find((l) => l.startsWith("GITHOST_MIRROR_TOKEN="))?.slice("GITHOST_MIRROR_TOKEN=".length).trim() ?? "";
if (token === "") throw new Error(`no GITHOST_MIRROR_TOKEN in ${file}`);
const say = (s: string): void => console.log(`${new Date().toISOString().slice(11, 23)} ${s}`);

async function call(method: string, path: string, body?: unknown): Promise<{ status: number; json: Record<string, unknown>; text: string }> {
  const r = await fetch(`${api}/api/v3${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", ...(body === undefined ? {} : { "content-type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await r.text();
  let json: Record<string, unknown> = {};
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    // no body, or not JSON
  }
  return { status: r.status, json, text };
}

const since = (t: number): string => `${((performance.now() - t) / 1000).toFixed(1)} s`;

/** A loopback proxy to the site that adds the credential and, when `holds`, stops each push's pack after HOLD bytes. */
interface Proxy {
  readonly server: Server;
  readonly url: string;
  held(): number;
  release(): void;
}
let auth = "";
// A connection of its own for each request, through the proxy the environment names, if any.
const agent = base.protocol === "https:" ? new HttpsAgent({ keepAlive: false, proxyEnv: process.env }) : new HttpAgent({ keepAlive: false, proxyEnv: process.env });
const statuses = new Map<number, number>();
async function proxy(holds: boolean): Promise<Proxy> {
  let released = false;
  const waiting: (() => void)[] = [];
  const server = createServer((req, res) => {
    let heldAt: number | undefined;
    const secure = base.protocol === "https:";
    const { host: _host, connection: _connection, authorization: _authorization, ...headers } = req.headers;
    const up = (secure ? httpsRequest : httpRequest)(
      { hostname: base.hostname, port: base.port !== "" ? base.port : secure ? 443 : 80, method: req.method, path: req.url, headers: { ...headers, host: base.host, authorization: auth }, agent },
      (answer: IncomingMessage) => {
        const status = answer.statusCode ?? 0;
        if (heldAt !== undefined && !released) say(`  a held push was answered ${String(status)} after ${since(heldAt)}, before its release`);
        statuses.set(status, (statuses.get(status) ?? 0) + 1);
        res.writeHead(status, answer.headers);
        answer.pipe(res);
        answer.on("error", () => res.destroy());
      },
    );
    up.on("error", (e) => {
      if (heldAt !== undefined) say(`  a held push's connection to the site failed ${since(heldAt)} into its hold: ${e.message}`);
      res.destroy();
    });
    res.on("close", () => {
      if (heldAt !== undefined && !released) say(`  a held push ended ${since(heldAt)} into its hold (${res.writableFinished ? "answered" : "cut off"})`);
    });
    res.on("close", () => {
      if (!res.writableFinished) up.destroy();
    });
    const hold = holds && req.method === "POST" && (req.url ?? "").endsWith("/git-receive-pack");
    let sent = 0;
    const send = (chunk: Buffer): void => {
      if (!up.write(chunk)) {
        req.pause();
        up.once("drain", () => req.resume());
      }
    };
    req.on("data", (chunk: Buffer) => {
      if (!hold || released || sent + chunk.length <= HOLD) {
        sent += chunk.length;
        send(chunk);
        return;
      }
      const now = Math.max(0, HOLD - sent);
      sent = Infinity; // held once
      heldAt = performance.now();
      if (now > 0) up.write(chunk.subarray(0, now));
      req.pause();
      // With --trickle, 1 KiB of what's held goes out every 5 s, so the connection is never idle
      // while its pack stays far from done.
      let rest = chunk.subarray(now);
      const drip = trickle
        ? setInterval(() => {
            if (rest.length > 1024) up.write(rest.subarray(0, 1024));
            if (rest.length > 1024) rest = rest.subarray(1024);
          }, 5000)
        : undefined;
      res.on("close", () => clearInterval(drip));
      waiting.push(() => {
        clearInterval(drip);
        req.resume();
        send(rest);
      });
    });
    req.on("end", () => up.end());
    req.on("error", () => up.destroy());
  });
  server.requestTimeout = 0; // a held upload is long on purpose
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  return {
    server,
    url: `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`,
    held: () => waiting.length,
    release() {
      released = true;
      for (const go of waiting.splice(0)) go();
    },
  };
}

const env = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_TERMINAL_PROMPT: "0", GIT_AUTHOR_NAME: "connections", GIT_AUTHOR_EMAIL: "connections@test.invalid", GIT_COMMITTER_NAME: "connections", GIT_COMMITTER_EMAIL: "connections@test.invalid" };
/** git, killed after `ms`: a wait that long is an answer, not a hang of ours. */
function git(args: string[], ms = 600_000): Promise<string> {
  return new Promise((done, fail) => {
    const c = spawn("git", args, { env, stdio: ["ignore", "pipe", "pipe"], detached: true });
    let out = "";
    c.stdout.on("data", (d: Buffer) => (out += d.toString()));
    c.stderr.on("data", (d: Buffer) => (out += d.toString()));
    let late = false;
    const timer = setTimeout(() => {
      late = true;
      if (c.pid !== undefined) process.kill(-c.pid, "SIGKILL"); // git's http helper too
    }, ms);
    c.on("close", (code) => {
      clearTimeout(timer);
      if (late) fail(new Error(`waited ${String(ms / 1000)} s`));
      else if (code === 0) done(out.trim());
      else fail(new Error(out.trim().split("\n").slice(-2).join(" / ").slice(0, 300)));
    });
  });
}
const repoDir = join(work, "work");
/** A commit on main's first one holding `bytes` random bytes, made without moving HEAD. */
async function commitOf(name: string, bytes: number): Promise<string> {
  const f = join(work, "blob");
  writeFileSync(f, randomBytes(bytes));
  const blob = await git(["-C", repoDir, "hash-object", "-w", f]);
  const index = join(work, "index");
  rmSync(index, { force: true });
  const at = { ...env, GIT_INDEX_FILE: index };
  const run = (args: string[]): Promise<string> =>
    new Promise((done, fail) => {
      const c = spawn("git", ["-C", repoDir, ...args], { env: at, stdio: ["ignore", "pipe", "inherit"] });
      let out = "";
      c.stdout.on("data", (d: Buffer) => (out += d.toString()));
      c.on("close", (code) => (code === 0 ? done(out.trim()) : fail(new Error(`git ${args[0] ?? ""} exited ${String(code)}`))));
    });
  await run(["read-tree", "main"]);
  await run(["update-index", "--add", "--cacheinfo", `100644,${blob},${name}.bin`]);
  return await run(["commit-tree", await run(["write-tree"]), "-p", "main", "-m", name]);
}

let full = "";
let open: Proxy[] = [];
let cleaned: Promise<boolean> | undefined;
/** Releases what's held, deletes the scratch repository, and says whether it's gone. Once. */
function cleanup(): Promise<boolean> {
  cleaned ??= (async () => {
    for (const p of open) p.release();
    if (full === "") return true;
    for (let i = 0; i < 5; i++) {
      try {
        const d = await call("DELETE", `/repos/${full}`);
        const g = await call("GET", `/repos/${full}`);
        say(`delete ${full}: ${String(d.status)}; reading it now: ${String(g.status)}`);
        if (g.status === 404) return true;
      } catch (e) {
        say(`delete ${full}: ${errorMessage(e)}`);
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
    say(`${full} IS STILL THERE: delete it by hand`);
    return false;
  })();
  return cleaned;
}
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => void cleanup().then(() => process.exit(1)));

type Times = Record<string, string>;
let small = 0;
/** One client's small operations, each by its own deadline; a failure is recorded, not thrown. */
async function probes(url: string): Promise<Times> {
  const times: Times = {};
  const step = async (name: string, f: () => Promise<unknown>): Promise<void> => {
    const t0 = performance.now();
    try {
      await f();
      times[name] = `${((performance.now() - t0) / 1000).toFixed(2)} s`;
    } catch (e) {
      times[name] = `FAILED after ${((performance.now() - t0) / 1000).toFixed(1)} s: ${errorMessage(e)}`;
    }
  };
  const id = String(++small);
  const dir = join(work, `clone-${id}`);
  await step("ls-remote", () => git(["ls-remote", url, "refs/heads/main"], DEADLINE_MS));
  await step("small clone", () => git(["clone", "-q", "--single-branch", "-b", "main", url, dir], DEADLINE_MS));
  const tip = await commitOf(`small-${id}`, 64);
  await step("small push", () => git(["-C", repoDir, "push", "-q", url, `${tip}:refs/heads/small-${id}`], DEADLINE_MS));
  rmSync(dir, { recursive: true, force: true });
  return times;
}

let bad = 0;
try {
  rmSync(work, { recursive: true, force: true });
  mkdirSync(repoDir, { recursive: true });
  const me = await call("GET", "/user");
  if (typeof me.json.login !== "string") throw new Error(`GITHOST_MIRROR_TOKEN: GET /user answered ${String(me.status)}`);
  auth = `Basic ${Buffer.from(`${me.json.login}:${token}`).toString("base64")}`;
  const name = `connection-test-${Date.now().toString(36)}`;
  const made = await call("POST", "/user/repos", { name, private: true, description: "A test of held connections. Deleted when it ends." });
  if (made.status !== 201 || typeof made.json.full_name !== "string") throw new Error(`making ${name}: ${String(made.status)} ${made.text.slice(0, 300)}`);
  full = made.json.full_name;
  if (made.json.private !== true) throw new Error(`${full} isn't private`);
  say(`made ${full}, private`);

  const plain = await proxy(false);
  open.push(plain);
  const url = `${plain.url}/${full}.git`;
  await git(["init", "-q", "-b", "main", repoDir]);
  writeFileSync(join(repoDir, "README.md"), "# a connection test\n");
  await git(["-C", repoDir, "add", "."]);
  await git(["-C", repoDir, "commit", "-qm", "first"]);
  const t0 = performance.now();
  await git(["-C", repoDir, "push", "-q", url, "main:refs/heads/main"]);
  say(`first push (the engine may be cold): ${((performance.now() - t0) / 1000).toFixed(2)} s`);
  say(`warming: ${JSON.stringify(await probes(url))}`);
  say(`nothing held: ${JSON.stringify(await probes(url))}`);

  const gate = rest.indexOf("--gate") >= 0 ? rest[rest.indexOf("--gate") + 1] : undefined;
  if (gate !== undefined) {
    say(`waiting for ${gate}`);
    const t1 = Date.now();
    while (!existsSync(gate)) {
      if (Date.now() - t1 > 30 * 60_000) throw new Error("no one opened the gate in 30 minutes");
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  for (let n = from; n <= to; n++) {
    const tips: string[] = [];
    for (let k = 0; k < n; k++) tips.push(await commitOf(`held-${String(n)}-${String(k)}`, 12 << 20));
    const p = await proxy(true);
    open.push(p);
    let ended = 0;
    const errors: string[] = [];
    const pushes = tips.map((tip, k) =>
      git(["-C", repoDir, "push", "-q", `${p.url}/${full}.git`, `${tip}:refs/heads/held-${String(n)}-${String(k)}`])
        .catch((e: unknown) => errors.push(errorMessage(e)))
        .finally(() => ended++),
    );
    try {
      const t1 = performance.now();
      while (p.held() < n && ended === 0 && performance.now() - t1 < DEADLINE_MS) await new Promise((r) => setTimeout(r, 100));
      if (p.held() < n) throw new Error(`only ${String(p.held())} of ${String(n)} pushes were held (${errors.join("; ")})`);
      say(`N = ${String(n)}: all held`);
      await new Promise((r) => setTimeout(r, opt("--pause", 3) * 1000));
      const times = await probes(url);
      const still = ended === 0;
      say(`N = ${String(n)} held: ${JSON.stringify(times)}${still ? "" : " (INVALID: a held push ended first)"}`);
      if (!still || Object.values(times).some((t) => t.startsWith("FAILED"))) bad++;
    } finally {
      p.release();
    }
    const t2 = performance.now();
    await Promise.all(pushes);
    say(`N = ${String(n)} released: all ended in ${((performance.now() - t2) / 1000).toFixed(1)} s, ${String(errors.length)} failed ${errors.join("; ")}`);
    if (errors.length > 0) bad++;
    p.server.close();
  }

  if (burst > 0) {
    const tips: { tip: string; large: boolean }[] = [];
    for (let k = 0; k < burst; k++) tips.push({ large: k % 5 === 0, tip: await commitOf(`burst-${String(k)}`, k % 5 === 0 ? 8 << 20 : 64) });
    statuses.clear();
    const took: Record<"large" | "small", number[]> = { large: [], small: [] };
    const errors: string[] = [];
    let running = true;
    const all = Promise.all(
      tips.map(async ({ tip, large }, k) => {
        const t1 = performance.now();
        try {
          await git(["-C", repoDir, "push", "-q", url, `${tip}:refs/heads/burst-${String(k)}`]);
          took[large ? "large" : "small"].push(performance.now() - t1);
        } catch (e) {
          errors.push(errorMessage(e));
        }
      }),
    ).finally(() => (running = false));
    const beside: Times[] = [];
    while (running) beside.push(await probes(url));
    await all;
    const show = (xs: number[]): string => {
      xs.sort((a, b) => a - b);
      return xs.length === 0 ? "none" : `${String(xs.length)}, median ${((xs[Math.floor((xs.length - 1) / 2)] ?? 0) / 1000).toFixed(2)} s, worst ${((xs.at(-1) ?? 0) / 1000).toFixed(2)} s`;
    };
    say(`${String(burst)} pushes at once: small ${show(took.small)}; large ${show(took.large)}; ${String(errors.length)} failed ${[...new Set(errors)].join("; ")}`);
    for (const t of beside) say(`  beside them: ${JSON.stringify(t)}`);
    say(`  answers by status: ${[...statuses].map(([s, n]) => `${String(s)}×${String(n)}`).join(" ")}`);
    if (errors.length > 0) bad++;
  }
} catch (e) {
  bad++;
  say(`stopped: ${errorMessage(e)}`);
} finally {
  if (!(await cleanup())) bad++;
  for (const p of open) {
    p.server.closeAllConnections();
    p.server.close();
  }
  open = [];
  rmSync(work, { recursive: true, force: true });
}
process.exit(bad === 0 ? 0 : 1);
