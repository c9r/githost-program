// away.ts on githost itself: runs githost's suites for a commit on githost's own Actions, from any
// clone of githost/githost, including an agent's in a githost.ai container where there's no `gh`.
//
//   node <program clone>/projects/platform/tools/onhost.ts [--ref <commit>] -- '<command>' ['<command>' ...]
//
// It pushes the commit to a branch of its own (try/<who>-<sha>-<time>), starts
// .github/workflows/suites.yml's workflow_dispatch there with the commands, waits, says how each
// command went, and keeps each failed job's log in $TMPDIR/onhost, printing its last lines. The
// branch goes when it ends. Interrupted, it cancels the run, so nobody's machines run for no one.
//
// It asks githost as you: the token is the one git already uses for the clone's origin. Where origin
// isn't githost (an agent here, whose origin is the program's git server), ONHOST_ORIGIN names it, such
// as https://githost.ai/githost/githost.git, and git needs a credential for that host. In a sandbox
// whose network goes through a proxy, run it with NODE_USE_ENV_PROXY=1, since node's fetch skips it.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const LOGS = join(tmpdir(), "onhost");
const POLL_MS = 20_000;

const stop = (why: string): never => {
  console.error(`onhost: ${why}`);
  process.exit(2);
};
const git = (...args: string[]): string => execFileSync("git", args, { encoding: "utf8" }).trim();

const argv = process.argv.slice(2);
const dashes = argv.indexOf("--");
const options = dashes < 0 ? argv : argv.slice(0, dashes);
const commands = dashes < 0 ? [] : argv.slice(dashes + 1);
if (commands.length === 0) stop("usage: onhost.ts [--ref <commit>] -- '<command>' ...");
const refAt = options.indexOf("--ref");
const ref = refAt < 0 ? "HEAD" : (options[refAt + 1] ?? stop("--ref needs a commit"));
const sha = git("rev-parse", `${ref}^{commit}`);

// The origin says which githost and which repository; git's credential for it is the token.
const origin = new URL(process.env.ONHOST_ORIGIN ?? git("remote", "get-url", "origin"));
const repo = origin.pathname.replace(/^\//, "").replace(/\.git$/, "");
const api = `${origin.origin}/api/v3/repos/${repo}`;
const filled = spawnSync("git", ["credential", "fill"], {
  input: `protocol=${origin.protocol.replace(":", "")}\nhost=${origin.host}\npath=${origin.pathname.replace(/^\//, "")}\n\n`,
  encoding: "utf8",
  env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
});
const token = /^password=(.*)$/m.exec(filled.stdout)?.[1] ?? stop(`git has no credential for ${origin.host}`);

interface Answer {
  status: number;
  body: unknown;
  text: string;
}
const ask = async (method: string, path: string, body?: unknown): Promise<Answer> => {
  const res = await fetch(path.startsWith("http") ? path : `${api}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await res.text();
  let parsed: unknown = undefined;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = undefined;
  }
  return { status: res.status, body: parsed, text };
};

const who = /\/agents\/([^/]+)\//.exec(`${process.cwd()}/`)?.[1] ?? process.env.USER ?? "someone";
const branch = `try/${who}-${sha.slice(0, 10)}-${Date.now().toString(36)}`;
const title = `${who}: ${sha.slice(0, 10)} ${branch.slice(-8)}`;

git("push", "-q", origin.href, `${sha}:refs/heads/${branch}`);
let going: number | undefined;
const leave = (): void => {
  spawnSync("git", ["push", "-q", origin.href, `:refs/heads/${branch}`]);
};
process.on("exit", leave);
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.on(signal, () => {
    const cancel = going === undefined ? Promise.resolve() : ask("POST", `/actions/runs/${going}/cancel`);
    void cancel.finally(() => process.exit(1));
  });

const started = await ask("POST", "/actions/workflows/suites.yml/dispatches", {
  ref: branch,
  inputs: { title, sha, commands: JSON.stringify(commands) },
});
if (started.status !== 204) stop(`the dispatch was refused: ${started.status} ${started.text}`);

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
interface Run {
  id: number;
  display_title: string;
  html_url: string;
  status: string;
  conclusion: string | null;
}
interface Step {
  name: string;
  conclusion: string | null;
}
interface Job {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  started_at: string | null;
  completed_at: string | null;
  steps?: Step[];
}

let run: Run | undefined;
for (let tries = 0; run === undefined; tries++) {
  if (tries > 30) stop("the run never showed");
  await wait(tries === 0 ? 3_000 : POLL_MS);
  const runs = await ask("GET", `/actions/workflows/suites.yml/runs?branch=${encodeURIComponent(branch)}&per_page=20`);
  const list = (runs.body as { workflow_runs?: Run[] } | undefined)?.workflow_runs ?? [];
  // Named after the file until the runner reads it, then after its run-name.
  run = list.find((r) => r.display_title === title) ?? (list.length === 1 ? list[0] : undefined);
}
going = run.id;
console.log(`onhost: ${run.html_url}`);

let jobs: Job[] = [];
for (;;) {
  const now = await ask("GET", `/actions/runs/${run.id}`);
  const r = now.body as Run;
  const listed = await ask("GET", `/actions/runs/${run.id}/jobs?per_page=100`);
  jobs = (listed.body as { jobs?: Job[] } | undefined)?.jobs ?? [];
  if (r.status === "completed") break;
  await wait(POLL_MS);
}
going = undefined;

mkdirSync(LOGS, { recursive: true });
const seconds = (j: Job): string =>
  j.started_at !== null && j.completed_at !== null
    ? `${Math.round((Date.parse(j.completed_at) - Date.parse(j.started_at)) / 1000)} s`
    : "";
let failed = 0;
for (const j of jobs) {
  const ok = j.conclusion === "success";
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${seconds(j).padStart(6)}  ${j.name}`);
  if (ok) continue;
  const log = await ask("GET", `/actions/jobs/${j.id}/logs`);
  const file = join(LOGS, `${sha.slice(0, 10)}-${j.id}.log`);
  writeFileSync(file, log.text);
  const step = j.steps?.find((s) => s.conclusion === "failure")?.name ?? "?";
  console.log(`      failed at "${step}"; the whole log: ${file}`);
  for (const line of log.text.trimEnd().split("\n").slice(-25)) console.log(`      ${line}`);
}
console.log(failed === 0 ? `onhost: all ${jobs.length} passed` : `onhost: ${failed} of ${jobs.length} failed`);
process.exit(failed === 0 ? 0 : 1);
