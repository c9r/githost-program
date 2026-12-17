// One full gate on githost main's latest tip, recorded in the program repository.
// sh-suites, 2026-12-14. projects/selfhost/gate/README.md says what the records are and who reads them.
//
//   node gate-main.ts <githost checkout> [--sha <commit>]
//
// It runs what githost's CI runs for its nightly gate (.github/workflows/gate.yml): an offline
// `pnpm install --frozen-lockfile`, then `node scripts/gate.ts --all`, with GATE_JOBS=1 so the
// machine it shares with every agent holds one suite at a time. The checkout is detached at
// origin/main (or --sha); nothing is pushed to githost, and nothing waits on the run.
//
// Then it writes projects/selfhost/gate/runs/<started>-<sha12>.json beside this folder: the commit,
// each suite's result and time, and for each failed suite the key lines of its log. It names the
// commits since the last green run (the suspects for a failure) with their authors and files, and
// commits and pushes the record on the branch checked out here (project/selfhost). Its stdout's
// last line is the record's path. Exit status: 0 iff every suite passed.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** One suite's outcome, as gate.ts's summary prints it. */
interface Suite {
  name: string;
  ok: boolean;
  secs: number;
  /** For a failed suite: its FAIL lines, then its log's last lines. */
  lines?: string[];
}

/** A commit the run took that the last green run didn't. */
interface Suspect {
  sha: string;
  author: string;
  subject: string;
  files: string[];
}

/** A run's record: the shape a CI job's run would take over (event, commit, jobs, steps). */
export interface Run {
  /** Always "gate": the workflow job it stands in for (.github/workflows/gate.yml). */
  job: "gate";
  /** "schedule" in CI terms: the full gate on main, not a landing's. */
  event: "main";
  command: string;
  sha: string;
  subject: string;
  started: string;
  ended: string;
  secs: number;
  ok: boolean;
  /** gate.ts suites this run left out on purpose, and why. */
  dropped?: { name: string; why: string }[] | undefined;
  /** The install, then gate.ts's own stages (build, then each suite), in its order. */
  steps: Suite[];
  /** The last green run's commit, if any, and the commits since it. */
  green?: string | undefined;
  suspects: Suspect[];
  /** Machine load (1-minute average) when the run started and ended: the times depend on it. */
  load: [number, number];
}

const here = dirname(fileURLToPath(import.meta.url));
const runsDir = join(here, "../gate/runs");
const args = process.argv.slice(2);
const githost = resolve(args[0] ?? "");
if (!existsSync(join(githost, "scripts/gate.ts"))) {
  console.error("usage: node gate-main.ts <githost checkout> [--sha <commit>]");
  process.exit(2);
}
const shaArg = args.includes("--sha") ? args[args.indexOf("--sha") + 1] : undefined;

const git = (cwd: string, ...a: string[]): string =>
  execFileSync("git", a, { cwd, encoding: "utf8", maxBuffer: 1 << 26 }).trim();
const load = (): number =>
  Number(execFileSync("sysctl", ["-n", "vm.loadavg"], { encoding: "utf8" }).split(" ")[1]);

/** An unfinished run, saved as each suite ends: the next start finishes it. */
interface Progress {
  sha: string;
  started: string;
  gateBase: string;
  steps: Suite[];
}
const PROGRESS = join(tmpdir(), "gate-main-progress.json");
const resumed: Progress | undefined =
  shaArg === undefined && existsSync(PROGRESS)
    ? (JSON.parse(readFileSync(PROGRESS, "utf8")) as Progress)
    : undefined;

/** A suite's result; a failed one keeps its FAIL lines and its log's last lines. */
function suiteResult(name: string, ok: boolean, secs: number, log: string | undefined): Suite {
  if (ok) return { name, ok, secs };
  if (log === undefined || !existsSync(log)) return { name, ok, secs, lines: [String(log)] };
  const all = readFileSync(log, "utf8").split("\n");
  // Each FAIL line with the 8 lines after it, where tests print what they saw (at most 160).
  const keep = new Set<number>();
  all.forEach((x, i) => {
    if (/^\s*(FAIL|not ok|✖)\b|\bFAIL\b/.test(x))
      for (let j = i; j < Math.min(i + 9, all.length); j++) keep.add(j);
  });
  const fails = [...keep].slice(0, 160).map((i) => all[i] ?? "");
  return {
    name,
    ok,
    secs,
    lines: [...fails, "----", ...all.slice(-60)].map((x) => x.slice(0, 400)),
  };
}

git(githost, "fetch", "-q", "origin");
const sha = git(githost, "rev-parse", resumed?.sha ?? shaArg ?? "origin/main");
git(githost, "checkout", "-q", "--detach", sha);
const subject = git(githost, "log", "-1", "--format=%s", sha);
const started = resumed !== undefined ? new Date(resumed.started) : new Date();
const load0 = load();
const say = (s: string) => console.log(`[gate-main] ${s}`);
say(
  `${sha.slice(0, 12)} ${subject}${resumed !== undefined ? ` (finishing an interrupted run: ${resumed.steps.map((x) => x.name).join(", ")} done)` : ""}`,
);

const steps: Suite[] =
  resumed?.steps.filter((x) => x.name !== "install" && x.name !== "build") ?? [];
// The install, as CI's: offline, from the lockfile.
{
  const ti = performance.now();
  let ok = true;
  let lines: string[] = [];
  try {
    execFileSync("pnpm", ["install", "--frozen-lockfile", "--offline"], {
      cwd: githost,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 1 << 26,
    });
  } catch (e) {
    ok = false;
    const err = e as { stdout?: string; stderr?: string };
    lines = `${err.stdout ?? ""}\n${err.stderr ?? ""}`.split("\n").slice(-40);
  }
  steps.unshift({
    name: "install",
    ok,
    secs: Math.round((performance.now() - ti) / 1000),
    ...(ok ? {} : { lines }),
  });
}

// The gate, every suite, one at a time. Each suite's result is saved as it ends (PROGRESS), so a
// run the platform stops (a restart ends running commands) is finished by the next start, which
// runs only the suites still to go, on the same commit, rather than starting over.
// GATE_BASE is the last recorded run's commit: gate.ts turns its browser passes (web, signin,
// apps/web's axe) on when pages changed since then. With no record yet, the last 20 commits.
mkdirSync(runsDir, { recursive: true });
const previous = readdirSync(runsDir)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(readFileSync(join(runsDir, f), "utf8")) as Run);
const gateBase =
  resumed?.gateBase ?? previous.at(-1)?.sha ?? git(githost, "rev-parse", `${sha}~20`);
const saveProgress = () =>
  writeFileSync(
    PROGRESS,
    JSON.stringify({ sha, started: started.toISOString(), gateBase, steps } satisfies Progress),
  );
saveProgress();
// Suites gate-main leaves out, and why (each record says so in `dropped`).
const DROPPED: Record<string, string> = {
  upgrade:
    "the owner's rule (2026-12-15): no migration or upgrade-path work; githost.ai is redeployed from scratch",
};
const listed = execFileSync(process.execPath, ["scripts/gate.ts", "--list"], {
  cwd: githost,
  encoding: "utf8",
})
  .split("\n")
  .map((l) => l.split("\t")[0] ?? "")
  .filter((n) => n !== "");
const all = listed.filter((n) => DROPPED[n] === undefined);
const dropped = listed.filter((n) => DROPPED[n] !== undefined).map((name) => ({ name, why: DROPPED[name] ?? "" }));
const todo = all.filter((n) => !steps.some((s) => s.name === n));
let out = "";
if (steps[0]?.ok === true && todo.length > 0) {
  const logs = new Map<string, string>();
  out = await new Promise<string>((done) => {
    let buf = "";
    const c = spawn(
      process.execPath,
      ["scripts/gate.ts", "--only", todo.join(",")],
      {
        cwd: githost,
        env: { ...process.env, GATE_JOBS: "1", GATE_BASE: gateBase },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let partial = "";
    c.stdout.on("data", (d: Buffer) => {
      buf += d.toString();
      process.stdout.write(d);
      const lines = (partial + d.toString()).split("\n");
      partial = lines.pop() ?? "";
      for (const l of lines) {
        const st = /\] (\S+) started \(log (\S+)\)$/.exec(l);
        if (st !== null) logs.set(st[1] ?? "", st[2] ?? "");
        const end = /\] (\S+) (passed|FAILED.*) in (\d+)s$/.exec(l);
        const name = end?.[1];
        if (end === null || name === undefined || name === "build") continue;
        steps.push(suiteResult(name, end[2] === "passed", Number(end[3]), logs.get(name)));
        saveProgress();
      }
    });
    c.stderr.on("data", (d: Buffer) => (buf += d.toString()));
    c.on("close", () => done(buf));
  });
  const build = /build (done|FAILED) in (\d+)s/.exec(out);
  if (build !== null)
    steps.push({ name: "build", ok: build[1] === "done", secs: Number(build[2]) });
  if (!steps.some((s) => todo.includes(s.name)))
    steps.push({ name: "gate", ok: false, secs: 0, lines: out.split("\n").slice(-60) });
}
const ok = steps.every((s) => s.ok);

// The suspects: commits since the last green run, else since the last run (none before the first).
const green = previous.filter((r) => r.ok).at(-1)?.sha;
const since = green ?? previous.at(-1)?.sha;
const suspects: Suspect[] = [];
if (since !== undefined && since !== sha) {
  for (const c of git(githost, "log", "--no-merges", "--format=%H%x09%an%x09%s", `${since}..${sha}`)
    .split("\n")
    .filter((l) => l !== "")) {
    const [h = "", author = "", subj = ""] = c.split("\t");
    const files = git(githost, "show", "--name-only", "--format=", h)
      .split("\n")
      .filter((f) => f !== "");
    suspects.push({ sha: h, author, subject: subj, files });
  }
}

const ended = new Date();
const run: Run = {
  job: "gate",
  event: "main",
  command: `pnpm install --frozen-lockfile --offline && GATE_JOBS=1 GATE_BASE=${gateBase} node scripts/gate.ts --only ${all.join(",")}`,
  dropped,
  sha,
  subject,
  started: started.toISOString(),
  ended: ended.toISOString(),
  secs: Math.round((ended.getTime() - started.getTime()) / 1000),
  ok,
  steps,
  green,
  suspects,
  load: [load0, load()],
};
const stamp = run.started.replace(/[:.]/g, "-").replace(/-\d+Z$/, "Z");
const file = join(runsDir, `${stamp}-${sha.slice(0, 12)}.json`);
writeFileSync(file, `${JSON.stringify(run, null, 2)}\n`);

// gate.ts keeps a run's logs (a day) in $TMPDIR/githost-gate-*; what's needed is in the record now.
rmSync(PROGRESS, { force: true });
// A green run's logs go; a failed run's stay for triage (gate.ts removes run dirs a day old).
const runDir = /run dir (\S+)/.exec(out)?.[1];
if (runDir !== undefined && ok) rmSync(runDir, { recursive: true, force: true });

const program = git(here, "rev-parse", "--show-toplevel");
const rel = relative(program, file);
git(program, "add", rel);
git(
  program,
  "-c",
  "user.name=sh-suites",
  "-c",
  "user.email=sh-suites@agents.invalid",
  "commit",
  "-qm",
  `gate on main ${sha.slice(0, 12)}: ${
    ok
      ? "green"
      : `FAILED ${steps
          .filter((s) => !s.ok)
          .map((s) => s.name)
          .join(", ")}`
  } in ${run.secs}s\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`,
  "--",
  rel,
);
try {
  git(program, "pull", "-q", "--rebase", "origin", git(program, "branch", "--show-current"));
  git(program, "push", "-q", "origin", "HEAD");
} catch (e) {
  say(`recorded but not pushed: ${(e as Error).message.split("\n")[0]}`);
}
say(`${ok ? "green" : "FAILED"} in ${run.secs}s`);
console.log(file);
process.exit(ok ? 0 : 1);
