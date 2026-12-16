// The agents' image, run as githost runs it but on this machine's Docker: the real Claude Code and
// githostd, with gateway.ts in githost's and Claude's place. No key, no model, no githost.
//
//   docker build -f crates/githostd/Dockerfile -t githost-agent:dev .
//   node tests/runner/container/run.ts [image] [key|token]
//
// Each container is thrown away, its disk with it, so whatever the agent still has came back from
// where it was saved.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const IMAGE = process.argv[2] ?? "githost-agent:dev";
/** What Claude Code is told it runs on (the engine's agent-start.ts): `key` or `token`. */
const CLAUDE = process.argv[3] ?? "key";
const HERE = dirname(fileURLToPath(import.meta.url));
const NAME = `githost-agent-test-${String(process.pid)}`;
const GATEWAY = `${NAME}-gateway`;

function docker(args: string[], ok = true): string {
  const r = spawnSync("docker", args, { encoding: "utf8" });
  if (ok) assert.equal(r.status, 0, `docker ${args.join(" ")}: ${r.stderr}`);
  return `${r.stdout}${r.stderr}`.trim();
}
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

type State = {
  acks: Record<string, { ok: boolean; resumed?: boolean; error?: string; why?: string }>;
  states: { session: string; state: string; saves: number }[];
  saves: number;
  disk: Record<string, number>;
  transcripts: Record<string, number>;
  answers: { text?: string; command?: string; model: string; tools: string[]; messages: number }[];
  sent: { runner: string[]; claude: string[]; disk: string[] };
};

/** Asked from inside the gateway's own container, so nothing has to be published. */
function ask(path: string, body?: unknown): unknown {
  const code = `fetch("http://127.0.0.1${path}", ${
    body === undefined ? "{}" : JSON.stringify({ method: "POST", body: JSON.stringify(body) })
  }).then(async (r) => console.log(await r.text()))`;
  return JSON.parse(docker(["exec", GATEWAY, "node", "-e", code])) as unknown;
}
const state = (): State => ask("/test/state") as State;
async function until(what: string, f: (s: State) => boolean, secs = 60): Promise<State> {
  for (let i = 0; i < secs * 2; i++) {
    const s = state();
    if (f(s)) return s;
    await sleep(500);
  }
  console.error(docker(["logs", NAME], false));
  console.error(
    docker(["exec", NAME, "sh", "-c", "claude agents --json --all; tail -n 12 ~/.claude/projects/*/*.jsonl | cut -c1-700"], false),
  );
  console.error(JSON.stringify(state(), null, 1));
  throw new Error(`never: ${what}`);
}

const agent = { login: "a1", name: "a1", email: "1+a1@noreply.example" };
const job = (id: string, kind: string, session: string, more: object = {}): void => {
  ask("/test/job", { id, kind, session, agent, repos: [], by: "maya", ...more });
};
function boot(saveSecs = 3): void {
  docker([
    ...["run", "-d", "--name", NAME, "--network", NAME, "--memory", "4g", "--cpus", "0.5"],
    ...["-e", "GITHOST_URL=http://gateway.internal", "-e", "GITHOST_GATEWAY=http://gateway.internal"],
    ...["-e", "GITHOSTD_TOKEN=placeholder", "-e", "GITHOSTD_IDLE_SECS=20", "-e", "GITHOSTD_TICK_SECS=2"],
    ...["-e", `GITHOST_CLAUDE=${CLAUDE}`, "-e", "GITHOSTD_REPORT_SECS=20", "-e", `GITHOSTD_SAVE_SECS=${String(saveSecs)}`, IMAGE],
  ]);
}
/** The container ends by itself, with nothing to do; then it's gone. */
async function ends(): Promise<string> {
  for (let i = 0; i < 120; i++) {
    const [running, code] = docker(["inspect", "-f", "{{.State.Running}} {{.State.ExitCode}}", NAME]).split(" ");
    if (running === "false") {
      const log = docker(["logs", NAME]);
      docker(["rm", "-f", NAME]);
      assert.equal(code, "0", log);
      return log;
    }
    await sleep(500);
  }
  throw new Error(`the container never ended: ${docker(["logs", NAME])}`);
}
const said = (s: State, text: RegExp): boolean => s.answers.some((a) => text.test(a.text ?? ""));
const step = (t: string): void => console.log(`ok  ${t}`);

try {
  docker(["network", "create", NAME]);
  docker([
    ...["run", "-d", "--name", GATEWAY, "--network", NAME, "--network-alias", "gateway.internal"],
    ...["-v", `${HERE}:/repo/tests/runner/container:ro`],
    ...["-v", `${join(HERE, "../../../plugins/githost/test")}:/repo/plugins/githost/test:ro`],
    ...["node:24-trixie-slim", "node", "/repo/tests/runner/container/gateway.ts"],
  ]);
  await sleep(1500);


  const MIN = Number(process.env.AWAY_MIN);
  const t0 = Date.now();
  const at = (): string => `${((Date.now() - t0) / 1000).toFixed(0)}s`;
  job("j1", "start", "s1", { message: "RUN sleep 20 && echo first-done > work.txt && cat work.txt" });
  boot();
  await until("its command is asked for", (x) => x.answers.some((a) => a.command !== undefined));
  ask("/test/away", { away: process.env.AWAY_PATH ?? "/", status: Number(process.env.AWAY_STATUS ?? 503) });
  console.log(at(), "githost away for", MIN, "min, its command still running");
  for (let k = 0; k < MIN * 2; k++) {
    await sleep(30_000);
    console.log(at(), docker(["exec", NAME, "sh", "-c", "claude agents --json --all | tr -d '\\n '"], false).slice(0, 330));
  }
  console.log(docker(["exec", NAME, "sh", "-c", "grep -h isApiErrorMessage ~/.claude/projects/*/*.jsonl | tail -n 2 | cut -c1-1500; claude agents --json --all"], false));
  ask("/test/away", { away: null });
  console.log(at(), "githost back");
  for (let k = 0; k < 24; k++) {
    await sleep(10_000);
    const x = state();
    const done = said(x, /first-done/), asleep = x.states.map((y) => y.state).join();
    console.log(at(), "turn finished:", done, "states:", asleep, docker(["inspect", "-f", "{{.State.Running}} {{.State.ExitCode}}", NAME], false));
    if (asleep.endsWith("asleep")) break;
  }
  const x = state() as unknown as { warnings: unknown; states: unknown };
  console.log("warnings", JSON.stringify(x.warnings), "states", JSON.stringify(x.states));
  const refusedAt = (state() as unknown as { refused: string[] }).refused;
  console.log("claude asked at", refusedAt.filter((r) => r.includes("/claude/v1/messages")).map((r) => r.slice(0, 8)).join(" "));
  console.log("take asked at", refusedAt.filter((r) => r.includes("/take")).map((r) => r.slice(0, 8)).join(" "));
  console.log(docker(["logs", NAME], false).split("\n").slice(-12).join("\n"));
} finally {
  docker(["rm", "-f", NAME, GATEWAY], false);
  docker(["network", "rm", NAME], false);
}
