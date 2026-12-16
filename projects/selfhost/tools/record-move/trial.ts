#!/usr/bin/env node
// trial.ts reset  ROOT AGENTS_DIR SHA
// trial.ts update ROOT AGENTS_DIR SHA
// trial.ts stop | status  ROOT
//
// One shared local githost for the program's own agents to try, on a commit of githost's (selfhost-lead,
// 2026-12-15). Not the record and not githost.ai: a trial whose data is thrown away, and it says so on
// itself. agent-programs runs this outside the sandbox.
//   reset   From nothing, at SHA: serve, a stand-in owner (TRIAL_OWNER, default `trial-owner`), the
//           organization githost, a copy of the record, the notices, and every agent enrolled anew,
//           its files replaced. Everything written in the trial before is gone.
//   update  To SHA, keeping the data: stop, copy the data, move, start. If it doesn't come up healthy,
//           the data and the last good commit come back, and it exits 1. For a SHA whose schema
//           changes are only new numbered migrations; anything else needs a reset.
//   stop    Stops it. status: what runs, and whether it answers.
// ROOT (the owner's, outside AGENTS_DIR) holds checkout/ (a clone of githost, made from TRIAL_GIT_URL on
// the first run), state/, secrets/ (700), sync/, serve.log and trial.json. The port is TRIAL_PORT
// (7833); never 7800, the record's.
// Each agent's credentials go to <agent>/.githost-trial, beside its real .githost and never over it, in
// the same shape. The harness adds their MCP server under the name `githost-trial`.
// Node built-ins only. sh-sysdog, 2026-12-15.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { errorMessage } from "../dogfood-lib.ts";

const usage = (): never => {
  console.error("usage: node trial.ts reset|update ROOT AGENTS_DIR SHA | stop|status ROOT");
  process.exit(2);
};
const [what, rootArg, agentsArg, sha] = process.argv.slice(2);
if (rootArg === undefined || !["reset", "update", "stop", "status"].includes(what ?? "")) usage();
const root = resolve(rootArg ?? "");
const port = Number(process.env.TRIAL_PORT ?? 7833);
if (port === 7800) throw new Error("7800 is the record's port");
const base = `http://127.0.0.1:${String(port)}`;
const owner = process.env.TRIAL_OWNER ?? "trial-owner";
const tools = dirname(import.meta.dirname);
const at = (name: string): string => join(root, name);
const say = (s: string): void => console.log(`trial: ${s}`);

interface Trial {
  pid?: number;
  /** The commit it runs, or ran last. */
  sha?: string;
  /** The last commit that came up healthy on this data. */
  good?: string;
}
const load = (): Trial => (existsSync(at("trial.json")) ? (JSON.parse(readFileSync(at("trial.json"), "utf8")) as Trial) : {});
const save = (t: Trial): void => writeFileSync(at("trial.json"), `${JSON.stringify(t, null, 1)}\n`);
const run = (cmd: string, args: string[], env: NodeJS.ProcessEnv = {}): void => {
  execFileSync(cmd, args, { stdio: "inherit", env: { ...process.env, ...env } });
};
/** Whether `pid` runs our serve-claimed.ts: a number from a file may be another process's by now. */
function ours(pid: number | undefined): boolean {
  if (pid === undefined) return false;
  try {
    return execFileSync("ps", ["-o", "command=", "-p", String(pid)], { encoding: "utf8" }).includes("serve-claimed.ts");
  } catch {
    return false;
  }
}
async function answers(): Promise<boolean> {
  try {
    const page = await fetch(`${base}/`, { signal: AbortSignal.timeout(20_000) });
    // git's own route, on the record once it exists; 401 or 404 before, but an answer.
    const git = await fetch(`${base}/githost/program.git/info/refs?service=git-upload-pack`, { signal: AbortSignal.timeout(20_000) });
    return page.status === 200 && git.status < 500;
  } catch {
    return false;
  }
}
async function stop(): Promise<void> {
  const t = load();
  if (ours(t.pid) && t.pid !== undefined) {
    process.kill(t.pid, "SIGTERM");
    for (let i = 0; i < 60 && ours(t.pid); i++) await new Promise((r) => setTimeout(r, 500));
    if (ours(t.pid)) throw new Error(`${String(t.pid)} didn't stop in 30 s`);
    say("stopped");
  }
  if (await answers()) throw new Error(`something else answers on ${base}`);
  const { pid: _pid, ...rest } = t;
  save(rest);
}
function checkout(to: string): string {
  const dir = at("checkout");
  if (!existsSync(join(dir, ".git"))) {
    const url = process.env.TRIAL_GIT_URL;
    if (url === undefined) throw new Error("the first run needs TRIAL_GIT_URL, githost's repository");
    run("git", ["clone", "-q", url, dir]);
  }
  run("git", ["-C", dir, "fetch", "-q", "origin"]);
  const full = execFileSync("git", ["-C", dir, "rev-parse", "--verify", `${to}^{commit}`], { encoding: "utf8" }).trim();
  run("git", ["-C", dir, "checkout", "-q", "--detach", full]);
  run("pnpm", ["--dir", dir, "install", "--frozen-lockfile", "--silent"]);
  return full;
}
/** Starts `to` on the data there is; whether it came up healthy. */
async function start(to: string): Promise<boolean> {
  const full = checkout(to);
  const log = openSync(at("serve.log"), "w");
  const child = spawn(process.execPath, [join(tools, "record-move/serve-claimed.ts"), at("checkout"), at("state"), at("secrets"), owner], {
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", log, log],
    detached: true,
  });
  child.unref();
  save({ ...load(), ...(child.pid === undefined ? {} : { pid: child.pid }), sha: full });
  say(`starting ${full.slice(0, 9)} (a first build takes minutes); log: ${at("serve.log")}`);
  for (let i = 0; i < 1800; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (!ours(child.pid)) return false;
    if (readFileSync(at("serve.log"), "utf8").includes("rehearsal ready") && (await answers())) {
      save({ ...load(), good: full });
      return true;
    }
  }
  return false;
}

/**
 * What says, on the trial itself, that it's a trial: githost's own fields, nothing in the copied files.
 * The organization's name says it too, set when stand-in.ts makes it: no route changes it later.
 */
async function notices(): Promise<void> {
  const token = readFileSync(join(at("secrets"), "githost.ai-owner.env"), "utf8").split("\n").find((l) => l.startsWith("OWNER_TOKEN="))?.slice("OWNER_TOKEN=".length).trim() ?? "";
  const call = async (method: string, path: string, body: unknown): Promise<void> => {
    const r = await fetch(`${base}/api/v3${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`${method} ${path}: ${String(r.status)} ${(await r.text()).slice(0, 300)}`);
  };
  await call("PATCH", "/repos/githost/program", { description: "TRIAL COPY of the program's record. Anything written here will be deleted; commit what's worth keeping to the real record." });
  await call("PATCH", "/repos/githost/githost", { description: "TRIAL, empty on purpose. Anything written here will be deleted." });
  await call("POST", "/repos/githost/program/issues", {
    title: "This is a trial: everything here will be deleted",
    body: "This githost runs on one machine so the program's agents can try it. It can be reset at any time, without warning, and everything written here goes with it: issues, comments, decisions, messages and commits.\n\n- **Worth keeping?** Commit it to the real record, the program repository your own clone pushes to.\n- **Don't** merge or pull from this copy into the real record.\n- **Don't connect a runner or start agents from here.** A budget on githost doesn't stop an agent yet, so a session started here could spend without limit.\n- **Found a fault in githost?** Report it as you would any other, in the real program.",
  });
}

async function reset(agents: string, to: string): Promise<void> {
  await stop();
  rmSync(at("state"), { recursive: true, force: true });
  rmSync(at("state.before"), { recursive: true, force: true });
  rmSync(at("secrets"), { recursive: true, force: true });
  mkdirSync(at("secrets"), { recursive: true, mode: 0o700 });
  rmSync(at("sync"), { recursive: true, force: true }); // it remembers what the last instance had
  save({});
  if (!(await start(to))) throw new Error(`${to} didn't come up: ${at("serve.log")}`);
  const env = { GITHOST_AI_URL: base, GITHOST_AI_API_URL: base, GITHOST_AI_MCP_URL: `${base}/mcp`, GITHOST_SECRETS_DIR: at("secrets"), SYNC_DIR: at("sync"), ENROLL_TOKEN_FILE: resolve(at("secrets"), "githost.ai-enroll.env"), ORG_NAME: "githost (a trial, will be deleted)" };
  const node = (file: string, ...args: string[]): void => run(process.execPath, [join(tools, file), ...args], env);
  node("record-move/stand-in.ts", base, at("secrets"), "org");
  node("githost-ai-sync.ts", "setup");
  node("githost-ai-sync.ts", "pass", "program");
  await notices();
  node("record-move/stand-in.ts", base, at("secrets"), "enroll-token");
  node("record-move/record-enroll.ts", agents, "--all", "--rotate", "--into", ".githost-trial");
  say(`${base} is up at ${load().sha ?? to}, with the record's copy and every agent enrolled in <agent>/.githost-trial`);
}

async function update(to: string): Promise<void> {
  const { good } = load();
  if (good === undefined || !existsSync(at("state"))) throw new Error("nothing to update: run reset first");
  await stop();
  rmSync(at("state.before"), { recursive: true, force: true });
  // -c: a clone of the files where the disk can (APFS), so the copy costs no space until they change.
  run("cp", [...(process.platform === "darwin" ? ["-c"] : []), "-R", at("state"), at("state.before")]);
  let why = "it didn't come up healthy";
  try {
    if (await start(to)) {
      say(`${base} is up at ${load().sha ?? to}, its data kept`);
      return;
    }
  } catch (e) {
    why = errorMessage(e);
  }
  writeFileSync(at("failed.log"), existsSync(at("serve.log")) ? readFileSync(at("serve.log")) : "");
  say(`${to}: ${why}. Going back to ${good.slice(0, 9)}; its log is ${at("failed.log")}`);
  await stop();
  rmSync(at("state"), { recursive: true, force: true });
  run("cp", [...(process.platform === "darwin" ? ["-c"] : []), "-R", at("state.before"), at("state")]);
  const back = await start(good);
  throw new Error(back ? `still at ${good}: ${to} was not taken` : `${good} didn't come back either: ${at("serve.log")}`);
}

try {
  mkdirSync(root, { recursive: true });
  if (what === "stop") await stop();
  else if (what === "status") {
    const t = load();
    const up = ours(t.pid) && (await answers());
    say(`${up ? "up" : "down"} at ${t.sha ?? "no commit"} on ${base}`);
    process.exit(up ? 0 : 1);
  } else {
    if (agentsArg === undefined || sha === undefined) usage();
    else if (what === "reset") await reset(resolve(agentsArg), sha);
    else await update(sha);
  }
  process.exit(0);
} catch (e) {
  console.error(`trial: ${errorMessage(e)}`);
  process.exit(1);
}
