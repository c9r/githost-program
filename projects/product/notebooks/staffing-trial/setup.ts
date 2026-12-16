// One run of the staffing trial: a githost of its own, one person, one repository, one agent with a
// budget, and a runner. It stays up, printing what each agent has spent, until Ctrl-C.
//
//   node setup.ts <githost clone> <empty folder for this run> team|solo [port]
//
// `solo` is the same in everything except that Claude Code isn't offered start_agent.
// TRIAL_CLAUDE: another `claude` to run (the rehearsal's stand-in). TRIAL_NO_TRUST=1: don't mark the
// agents' folder trusted in ~/.claude.json.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

const [hostArg, workArg, arm, portArg] = process.argv.slice(2);
if (hostArg === undefined || workArg === undefined || (arm !== "team" && arm !== "solo"))
  throw new Error("usage: node setup.ts <githost clone> <folder> team|solo [port]");
const host = resolve(hostArg);
const work = resolve(workArg);
const port = portArg ?? "8787";
const base = `http://127.0.0.1:${port}`;
const PERSON = "ines";
const AGENT = "robin";
const REPO = `${PERSON}/tool-library`;
const BUDGET_USD = 25;
const githostd = join(host, "target/release/githostd");
if (!existsSync(githostd)) throw new Error(`build it first: ${githostd}`);
if (existsSync(work) && readdirSync(work).length > 0) throw new Error(`${work} isn't empty`);
mkdirSync(work, { recursive: true, mode: 0o700 });

interface Claim {
  claimIdp(base: string, logins: readonly string[]): Promise<{
    readonly env: Readonly<Record<string, string>>;
    readonly close: () => Promise<unknown>;
  }>;
  claimFirstAdmin(base: string, code: string, login: string): Promise<string>;
}
const { claimIdp, claimFirstAdmin } = (await import(join(host, "tests/signin/claim.ts"))) as Claim;

const children: ChildProcess[] = [];
const idp = await claimIdp(base, [PERSON]);
let stopping = false;
async function stop(code: number): Promise<never> {
  if (!stopping) {
    stopping = true;
    for (const c of children.toReversed()) c.kill("SIGTERM");
    await new Promise((done) => setTimeout(done, 3000));
    await idp.close();
  }
  process.exit(code);
}
process.on("SIGTERM", () => void stop(0));
process.on("SIGINT", () => void stop(0));

const code = randomBytes(16).toString("hex");
const serve = spawn(process.execPath, [join(host, "scripts/serve-system.ts")], {
  cwd: host,
  env: { ...process.env, PORT: port, ADMIN_CLAIM: code, GITHOST_STATE_DIR: join(work, "state"), ...idp.env },
  stdio: ["ignore", "pipe", "inherit"],
});
children.push(serve);
await new Promise<void>((ready, fail) => {
  serve.on("exit", (c) => fail(new Error(`githost exited ${String(c)}`)));
  createInterface({ input: serve.stdout }).on("line", (l) => {
    if (l.includes("ready")) ready();
  });
});

const token = await claimFirstAdmin(base, code, PERSON);
writeFileSync(join(work, "token"), token, { mode: 0o600 });
async function rest(method: string, path: string, body?: unknown): Promise<unknown> {
  const r = await fetch(base + path, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body === undefined ? null : JSON.stringify(body),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} -> ${String(r.status)} ${text}`);
  return text === "" ? null : JSON.parse(text);
}

await rest("POST", "/api/v3/user/repos", { name: "tool-library", private: true });
const seed = join(work, "seed");
cpSync(join(import.meta.dirname, "seed"), seed, { recursive: true });
const git = (...args: string[]): void => {
  execFileSync(
    "git",
    ["-c", `user.name=${PERSON}`, "-c", `user.email=${PERSON}@claim.test`, "-c", "credential.helper=", ...args],
    { cwd: seed, stdio: "ignore" },
  );
};
git("init", "-b", "main");
git("add", "-A");
git("commit", "-m", "Our three spreadsheets");
git("push", `http://${PERSON}:${token}@127.0.0.1:${port}/${REPO}.git`, "main");

await rest("POST", "/api/v3/user/agents", {
  name: AGENT,
  grant: {
    permissions: {
      contents: "write",
      issues: "write",
      pull_requests: "write",
      metadata: "read",
      // What lets an agent make agents and start them.
      ...(arm === "team" ? { agents: "write" } : {}),
    },
    repositories: [REPO],
    budget_usd: BUDGET_USD,
  },
});
await rest("PUT", `/api/v3/repos/${REPO}/collaborators/${PERSON}%2F${AGENT}`, { permission: "push" });

const home = join(work, "githostd");
execFileSync(
  githostd,
  ["register", "--home", home, "--host", base, "--name", "this-machine", "--capacity", "8"],
  { env: { ...process.env, GITHOST_TOKEN: token }, stdio: "inherit" },
);
const configPath = join(home, "config.json");
let claude = process.env.TRIAL_CLAUDE ?? "claude";
if (arm === "solo") {
  // Only a first start takes the flag: `claude stop` and `claude agents` don't know it, and a resume
  // carries the flags it was started with.
  const real = claude.includes("/") ? claude : execFileSync("which", [claude], { encoding: "utf8" }).trim();
  claude = join(work, "claude-solo");
  writeFileSync(
    claude,
    `#!/bin/sh\nif [ "$1" = --bg ]; then\n  exec "${real}" "$@" --disallowedTools mcp__githost__start_agent\nfi\nexec "${real}" "$@"\n`,
    { mode: 0o755 },
  );
}
writeFileSync(
  configPath,
  JSON.stringify(
    {
      ...(JSON.parse(readFileSync(configPath, "utf8")) as object),
      plugin_dir: join(host, "plugins/githost"),
      permission_mode: "auto",
      // A port, because a Unix socket's path has to be short and this folder's may not be.
      helper: "tcp:127.0.0.1:0",
      // Only the rehearsal sets this, to keep git from a file its sandbox can't read.
      // The status reminder runs in half the sessions (those whose id ends in an even hex digit),
      // so the record can compare how current statuses stay with it and without it.
      pass_env: ["GITHOST_STATUS_REMINDER", ...(process.env.TRIAL_PASS_ENV?.split(",") ?? [])],
      claude,
    },
    null,
    2,
  ),
);
const runner = spawn(githostd, ["run", "--home", home], {
  env: { ...process.env, GITHOST_STATUS_REMINDER: process.env.GITHOST_STATUS_REMINDER ?? "half" },
  stdio: "inherit",
});
children.push(runner);
runner.on("exit", (c) => {
  if (stopping) return;
  console.error(`The runner stopped (${String(c)}), so no agent can start. Its last words are above.`);
  void stop(1);
});
await new Promise((done) => setTimeout(done, 3000));

const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: host, encoding: "utf8" }).trim();
writeFileSync(
  join(work, "run.json"),
  JSON.stringify({ arm, base, person: PERSON, agent: `${PERSON}/${AGENT}`, repo: REPO, budget_usd: BUDGET_USD, githost: sha, started: new Date().toISOString() }, null, 2),
);
console.log(`\nReady (${arm}). Sign in at ${base} with "Orbit SSO" as ${PERSON}.\n`);

// /user/agents lists who the person's agents are, and nothing of their spend: each one's
// /users/<agent>/budget has that (docs/api/runners.md, Budgets). The first run read session and
// budget fields off the list, which it never had, and printed $0.00 throughout.
interface AgentRow {
  readonly login: string;
}
interface Budget {
  readonly spent_usd: number;
  readonly budget_usd: number;
}
for (;;) {
  await new Promise((done) => setTimeout(done, 60_000));
  try {
    const rows = (await rest("GET", "/api/v3/user/agents?per_page=100")) as readonly AgentRow[];
    const budgets = await Promise.all(
      rows.map(async (r) => (await rest("GET", `/api/v3/users/${encodeURIComponent(r.login)}/budget`)) as Budget),
    );
    const spent = budgets.reduce((sum, b) => sum + b.spent_usd, 0);
    console.log(
      `${new Date().toISOString().slice(11, 19)}  $${spent.toFixed(2)} in all  ` +
        rows.map((r, i) => `${r.login} $${budgets[i]!.spent_usd.toFixed(2)} of $${budgets[i]!.budget_usd.toFixed(2)}`).join("  "),
    );
  } catch (error) {
    console.log(error instanceof Error ? error.message : String(error));
  }
}
